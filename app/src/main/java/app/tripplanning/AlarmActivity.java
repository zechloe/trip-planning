package app.tripplanning;

import android.app.Activity;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.text.util.Linkify;
import android.view.Gravity;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

import org.json.JSONObject;

import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

/** The full-screen alarm, over the lock screen. */
public class AlarmActivity extends Activity {
    private int dp(int n) {
        return Math.round(n * getResources().getDisplayMetrics().density);
    }

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        setShowWhenLocked(true);
        setTurnScreenOn(true);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        show();
    }

    @Override
    protected void onNewIntent(android.content.Intent i) {
        super.onNewIntent(i);
        setIntent(i);
        show();
    }

    private void show() {
        JSONObject o;
        try {
            o = new JSONObject(getIntent().getStringExtra("alarm"));
        } catch (Exception e) {
            finish();
            return;
        }
        String id = o.optString("id");
        int bg = Look.get(this, "bg"), ink = Look.get(this, "ink");
        LinearLayout all = new LinearLayout(this);
        all.setOrientation(LinearLayout.VERTICAL);
        all.setBackgroundColor(bg);
        all.setPadding(dp(24), dp(48), dp(24), dp(56));
        all.setFitsSystemWindows(false);
        LinearLayout mid = new LinearLayout(this);
        mid.setOrientation(LinearLayout.VERTICAL);
        mid.setGravity(Gravity.CENTER);
        mid.addView(text("Trip Planning", 15, ink, false));
        mid.addView(text(LocalTime.now().format(DateTimeFormatter.ofPattern("h:mm", Locale.CANADA)), 72, ink, true));
        mid.addView(text(o.optString("name"), 26, ink, true));
        if (!o.optString("text").isEmpty()) mid.addView(text(o.optString("text"), 17, ink, false));
        if (!o.optString("note").isEmpty()) {
            TextView note = text(o.optString("note"), 16, ink, false);
            note.setAlpha(.75f);
            Linkify.addLinks(note, Linkify.WEB_URLS);
            note.setLinkTextColor(0xFF8AB4F8);
            mid.addView(note);
        }
        ScrollView scroll = new ScrollView(this);
        scroll.setFillViewport(true);
        scroll.addView(mid);
        all.addView(scroll, new LinearLayout.LayoutParams(-1, 0, 1));
        LinearLayout row = new LinearLayout(this);
        Button snooze = button("Snooze", Look.get(this, "card"), ink);
        Button stop = button("Stop", Look.get(this, "acc"), Look.get(this, "on"));
        snooze.setOnClickListener(v -> {
            Alarms.snooze(this, id);
            finish();
        });
        stop.setOnClickListener(v -> {
            Alarms.stop(this, id);
            finish();
        });
        LinearLayout.LayoutParams half = new LinearLayout.LayoutParams(0, dp(64), 1);
        half.setMargins(dp(6), dp(12), dp(6), 0);
        row.addView(snooze, half);
        row.addView(stop, half);
        all.addView(row);
        setContentView(all);
    }

    private TextView text(String s, int size, int color, boolean bold) {
        TextView t = new TextView(this);
        t.setText(s);
        t.setTextSize(size);
        t.setTextColor(color);
        t.setGravity(Gravity.CENTER);
        t.setPadding(0, dp(6), 0, dp(6));
        if (bold) t.setTypeface(Typeface.DEFAULT_BOLD);
        return t;
    }

    private Button button(String s, int fill, int color) {
        Button b = new Button(this);
        b.setText(s);
        b.setAllCaps(false);
        b.setTextSize(18);
        b.setTypeface(Typeface.DEFAULT_BOLD);
        b.setTextColor(color);
        GradientDrawable d = new GradientDrawable();
        d.setColor(fill);
        d.setCornerRadius(dp(32));
        b.setBackground(d);
        b.setStateListAnimator(null);
        return b;
    }
}
