package app.tripplanning;

import android.content.Context;
import android.graphics.Color;

/** The chosen colours, remembered for the alarm screen. */
final class Look {
    static int get(Context c, String key) {
        String def = key.equals("bg") ? "#131315" : key.equals("card") ? "#202024" : key.equals("acc") ? "#e2cb8f"
                : key.equals("on") ? "#0f0f11" : "#fcf9f2";
        return Color.parseColor(c.getSharedPreferences("look", 0).getString(key, def));
    }

    static void set(Context c, String bg, String card, String acc, String on, String ink) {
        c.getSharedPreferences("look", 0).edit().putString("bg", bg).putString("card", card)
                .putString("acc", acc).putString("on", on).putString("ink", ink).apply();
    }
}
