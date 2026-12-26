package il.nadavilr.hapoeljerusalem;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import java.util.HashSet;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * The reminders an hour before the games the user asked for: the list comes from the app, an exact alarm is set for
 * each one, and it opens the game's one notification (GameAlerts), which the tip-off then carries on.
 */
final class Reminders {

    private static final long HOUR = 3_600_000L, LATE = 10 * 60_000L;

    private Reminders() {
    }

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("hpj-game", Context.MODE_PRIVATE);
    }

    private static JSONArray list(Context c) {
        try {
            return new JSONArray(prefs(c).getString("reminders", "[]"));
        } catch (Exception e) {
            return new JSONArray();
        }
    }

    /** All of the reminders, instead of those before: [{t: tip-off ms, comp, home, away}]. */
    static synchronized void save(Context c, JSONArray games) {
        AlarmManager am = c.getSystemService(AlarmManager.class);
        long now = System.currentTimeMillis();
        JSONArray old = list(c), all = new JSONArray();
        Set<Long> has = new HashSet<>();
        for (int i = 0; games != null && i < games.length(); i++) {
            JSONObject g = games.optJSONObject(i);
            if (g != null && g.optLong("t") - HOUR > now && has.add(g.optLong("t"))) all.put(g);
        }
        for (int i = 0; i < old.length(); i++) {
            JSONObject g = old.optJSONObject(i);
            long t = g == null ? 0 : g.optLong("t"), at = t - HOUR;
            if (t == 0 || has.contains(t)) continue;
            if (at <= now && at > now - LATE) all.put(g); // due this very moment: the app no longer lists it, its alarm is on the way
            else if (am != null) am.cancel(alarm(c, t));
        }
        prefs(c).edit().putString("reminders", all.toString()).commit();
        arm(c);
    }

    /** Sets the alarms (also after a restart of the phone, which clears them). */
    static void arm(Context c) {
        AlarmManager am = c.getSystemService(AlarmManager.class);
        if (am == null) return;
        JSONArray a = list(c);
        for (int i = 0; i < a.length(); i++) {
            JSONObject g = a.optJSONObject(i);
            long t = g == null ? 0 : g.optLong("t");
            if (t - HOUR < System.currentTimeMillis() - LATE) continue;
            try {
                if (am.canScheduleExactAlarms()) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t - HOUR, alarm(c, t));
                else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t - HOUR, alarm(c, t));
            } catch (Exception ignored) {
            }
        }
    }

    /** The alarm of the game at {@code t} went off: once, and never after the game has begun. */
    static synchronized void fire(Context c, long t) {
        JSONArray a = list(c), left = new JSONArray();
        JSONObject g = null;
        for (int i = 0; i < a.length(); i++) {
            JSONObject x = a.optJSONObject(i);
            if (x == null) continue;
            if (x.optLong("t") == t) g = x;
            else left.put(x);
        }
        if (g == null) return;
        prefs(c).edit().putString("reminders", left.toString()).commit();
        if (System.currentTimeMillis() >= t) return;
        LiveGame x = new LiveGame();
        x.comp = g.optString("comp");
        x.homeName = g.optString("home");
        x.awayName = g.optString("away");
        GameAlerts.reminder(c, x, t, false);
    }

    private static PendingIntent alarm(Context c, long t) {
        Intent i = new Intent(c, LiveAlarmReceiver.class).setAction(LiveAlarmReceiver.ACTION_REMIND).setData(Uri.parse("hpj:remind/" + t)).putExtra("t", t);
        return PendingIntent.getBroadcast(c, 898, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }
}
