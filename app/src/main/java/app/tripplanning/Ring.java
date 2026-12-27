package app.tripplanning;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;

/** Rings reminders, answers their buttons, and sets them again after a restart, update or time zone change. */
public class Ring extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        String a = i.getAction();
        Uri d = i.getData();
        String id = d == null ? "" : d.getSchemeSpecificPart();
        if (Alarms.FIRE.equals(a)) Alarms.fire(c, id);
        else if (Alarms.SNOOZE.equals(a)) Alarms.snooze(c, id);
        else if (Alarms.STOP.equals(a)) Alarms.stop(c, id);
        else Alarms.schedule(c);
    }
}
