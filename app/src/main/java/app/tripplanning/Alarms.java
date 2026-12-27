package app.tripplanning;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.drawable.Icon;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.HashSet;
import java.util.Set;

/**
 * Reminders are kept as local clock times ("2027-01-05T10:03"), so after a change of time zone
 * they still ring at that time on the phone's clock.
 */
final class Alarms {
    static final String FIRE = "app.tripplanning.FIRE", SNOOZE = "app.tripplanning.SNOOZE", STOP = "app.tripplanning.STOP";
    private static final long LATE = 6 * 3600_000L;

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("alarms", 0);
    }

    private static JSONArray array(Context c, String key) {
        try {
            return new JSONArray(prefs(c).getString(key, "[]"));
        } catch (JSONException e) {
            return new JSONArray();
        }
    }

    static long millis(String at) {
        try {
            return LocalDateTime.parse(at).atZone(ZoneId.systemDefault()).toInstant().toEpochMilli();
        } catch (Exception e) {
            return 0;
        }
    }

    static boolean exactAllowed(Context c) {
        return Build.VERSION.SDK_INT < 31 || c.getSystemService(AlarmManager.class).canScheduleExactAlarms();
    }

    static synchronized void set(Context c, String json) {
        try {
            JSONObject all = new JSONObject(json);
            Set<String> off = new HashSet<>(), trips = new HashSet<>();
            JSONArray a = all.getJSONArray("off"), t = all.getJSONArray("trips"), kept = new JSONArray();
            for (int n = 0; n < a.length(); n++) off.add(a.getString(n));
            for (int n = 0; n < t.length(); n++) trips.add(t.getString(n));
            JSONArray snoozed = array(c, "snoozed");
            for (int n = 0; n < snoozed.length(); n++) {
                JSONObject s = snoozed.getJSONObject(n);
                if (off.contains(s.optString("key")) || (!s.optString("trip").isEmpty() && !trips.contains(s.optString("trip")))) continue;
                kept.put(s);
            }
            cancel(c);
            prefs(c).edit().putString("list", all.getJSONArray("list").toString()).putString("snoozed", kept.toString()).apply();
            schedule(c);
        } catch (JSONException ignored) {
        }
    }

    private static PendingIntent pending(Context c, String id, int flags) {
        Intent i = new Intent(c, Ring.class).setAction(FIRE).setData(Uri.parse("trip-alarm:" + Uri.encode(id)));
        return PendingIntent.getBroadcast(c, 0, i, flags | PendingIntent.FLAG_IMMUTABLE);
    }

    private static void cancel(Context c) {
        AlarmManager am = c.getSystemService(AlarmManager.class);
        for (String key : new String[]{"list", "snoozed"}) {
            JSONArray a = array(c, key);
            for (int n = 0; n < a.length(); n++) {
                PendingIntent p = pending(c, a.optJSONObject(n).optString("id"), PendingIntent.FLAG_NO_CREATE);
                if (p != null) {
                    am.cancel(p);
                    p.cancel();
                }
            }
        }
    }

    /** Sets every alarm still to come. One missed while the phone was off rings now if it is recent. */
    static synchronized void schedule(Context c) {
        AlarmManager am = c.getSystemService(AlarmManager.class);
        long now = System.currentTimeMillis();
        Set<String> fired = prefs(c).getStringSet("fired", new HashSet<>());
        for (String key : new String[]{"list", "snoozed"}) {
            JSONArray a = array(c, key);
            for (int n = 0; n < a.length(); n++) {
                JSONObject o = a.optJSONObject(n);
                long at = millis(o.optString("at"));
                if (fired.contains(o.optString("id")) || at < now - LATE) continue;
                if (at < now) at = now + 2000;
                PendingIntent p = pending(c, o.optString("id"), PendingIntent.FLAG_UPDATE_CURRENT);
                if (!exactAllowed(c)) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p);
                else if (o.optBoolean("full")) {
                    PendingIntent open = PendingIntent.getActivity(c, 1, new Intent(c, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
                    am.setAlarmClock(new AlarmManager.AlarmClockInfo(at, open), p);
                } else am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p);
            }
        }
    }

    private static JSONObject find(Context c, String id) {
        for (String key : new String[]{"snoozed", "list"}) {
            JSONArray a = array(c, key);
            for (int n = 0; n < a.length(); n++)
                if (id.equals(a.optJSONObject(n).optString("id"))) return a.optJSONObject(n);
        }
        return null;
    }

    static synchronized void fire(Context c, String id) {
        JSONObject o = find(c, id);
        Set<String> fired = new HashSet<>(prefs(c).getStringSet("fired", new HashSet<>()));
        if (o == null || !fired.add(id)) return;
        if (fired.size() > 400) {
            fired.clear();
            fired.add(id);
        }
        prefs(c).edit().putStringSet("fired", fired).apply();
        show(c, o);
    }

    static void channels(Context c) {
        NotificationManager m = c.getSystemService(NotificationManager.class);
        AudioAttributes alarm = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).build();
        NotificationChannel pop = new NotificationChannel("pop", "Reminders", NotificationManager.IMPORTANCE_HIGH);
        NotificationChannel quiet = new NotificationChannel("pop_quiet", "Silent Reminders", NotificationManager.IMPORTANCE_HIGH);
        quiet.setSound(null, null);
        NotificationChannel ring = new NotificationChannel("alarm", "Full-Screen Alarms", NotificationManager.IMPORTANCE_HIGH);
        ring.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM), alarm);
        ring.enableVibration(true);
        ring.setVibrationPattern(new long[]{0, 800, 600});
        NotificationChannel hush = new NotificationChannel("alarm_quiet", "Silent Full-Screen Alarms", NotificationManager.IMPORTANCE_HIGH);
        hush.setSound(null, null);
        hush.enableVibration(true);
        for (NotificationChannel n : new NotificationChannel[]{pop, quiet, ring, hush}) m.createNotificationChannel(n);
    }

    static int noteId(String id) {
        return id.hashCode();
    }

    private static PendingIntent action(Context c, String action, String id) {
        Intent i = new Intent(c, Ring.class).setAction(action).setData(Uri.parse("trip-alarm:" + Uri.encode(id)));
        return PendingIntent.getBroadcast(c, 0, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    private static void show(Context c, JSONObject o) {
        channels(c);
        String id = o.optString("id"), name = o.optString("name"), text = o.optString("text"), note = o.optString("note");
        boolean full = o.optBoolean("full"), silent = o.optBoolean("silent");
        String body = note.isEmpty() ? text : text.isEmpty() ? note : text + "\n" + note;
        Intent open = full
                ? new Intent(c, AlarmActivity.class).setData(Uri.parse("trip-alarm:" + Uri.encode(id))).putExtra("alarm", o.toString())
                : new Intent(c, MainActivity.class);
        PendingIntent tap = PendingIntent.getActivity(c, noteId(id), open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        Notification.Builder b = new Notification.Builder(c, full ? (silent ? "alarm_quiet" : "alarm") : (silent ? "pop_quiet" : "pop"))
                .setSmallIcon(R.drawable.ic_note)
                .setContentTitle(name)
                .setContentText(text.isEmpty() ? note : text)
                .setStyle(new Notification.BigTextStyle().bigText(body))
                .setCategory(full ? Notification.CATEGORY_ALARM : Notification.CATEGORY_REMINDER)
                .setVisibility(Notification.VISIBILITY_PUBLIC)
                .setContentIntent(tap)
                .setAutoCancel(!full)
                .addAction(new Notification.Action.Builder((Icon) null, "Snooze", action(c, SNOOZE, id)).build())
                .addAction(new Notification.Action.Builder((Icon) null, full ? "Stop" : "Dismiss", action(c, STOP, id)).build());
        if (full) b.setFullScreenIntent(tap, true).setOngoing(true).setTimeoutAfter(10 * 60_000L);
        Notification n = b.build();
        if (full) n.flags |= Notification.FLAG_INSISTENT; // keeps ringing until answered
        c.getSystemService(NotificationManager.class).notify(noteId(id), n);
    }

    static void stop(Context c, String id) {
        c.getSystemService(NotificationManager.class).cancel(noteId(id));
    }

    static synchronized void snooze(Context c, String id) {
        JSONObject o = find(c, id);
        stop(c, id);
        if (o == null) return;
        try {
            JSONObject s = new JSONObject(o.toString());
            String base = id.replaceAll("#\\d+$", "");
            s.put("id", base + "#" + System.currentTimeMillis());
            s.put("at", LocalDateTime.now().plusMinutes(s.optInt("snooze", 5)).withNano(0).toString());
            JSONArray old = array(c, "snoozed"), next = new JSONArray();
            for (int n = 0; n < old.length(); n++)
                if (millis(old.getJSONObject(n).optString("at")) > System.currentTimeMillis()) next.put(old.getJSONObject(n));
            next.put(s);
            prefs(c).edit().putString("snoozed", next.toString()).apply();
            schedule(c);
        } catch (JSONException ignored) {
        }
    }
}
