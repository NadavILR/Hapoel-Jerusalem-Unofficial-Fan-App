package il.nadavilr.hapoeljerusalem;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.Typeface;
import android.text.SpannableStringBuilder;
import android.text.Spanned;
import android.text.style.StyleSpan;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * The in-game notification (not the live score card) – its wording and how it is posted. Used by the live score
 * service during a game and by the app's notification test screen, so both show exactly the same thing.
 *
 * One notification for the whole game: every event replaces the one before it (and makes a sound again). Collapsed it
 * shows the last event and the score; expanded, under them, also what happened before, the newest first:
 *
 *   התחלת רבע שלישי
 *   הפועל ירושלים 45 - 40 מכבי אשדוד
 *   מחצית · 45 - 40
 *   סיום רבע ראשון · 24 - 20
 *   המשחק התחיל
 *
 * It begins with the reminder an hour before the game (Reminders), when there is one.
 *
 * The start of a quarter is shown only while it is the last event: the quarter's end takes its place. What happened is
 * kept on the phone until the notification is swiped away: then it starts over, and from the next event on it tells only
 * what came after that. (Tapping it opens the game and is not a swipe: nothing is forgotten.)
 *
 *   tip-off              title "המשחק התחיל"                      text  competition, round/stage ⏎ home מול away
 *   end of quarter 1     "סיום רבע ראשון"                          home 00 - 00 away
 *   end of quarter 2     "מחצית"
 *   end of quarter 3     "סיום רבע שלישי"
 *   end of quarter 4     "סיום רבע רביעי"           (only when overtime follows)
 *   end of overtime N    "סיום הארכה N"             (only when another overtime follows)
 *   final                "סיום המשחק – ניצחון/הפסד"  or "סיום המשחק (לאחר הארכה) - ניצחון/הפסד"
 */
final class GameAlerts {

    static final int ID = 63420, TEST_ID = 63421;
    private static final int REMINDER = -2, TIP_OFF = 0, END = 100;
    private static final String RLM = "‏";

    private GameAlerts() {
    }

    static String quarterTitle(int q) {
        switch (q) {
            case 1: return "סיום רבע ראשון";
            case 2: return "מחצית";
            case 3: return "סיום רבע שלישי";
            case 4: return "סיום רבע רביעי";
            default: return "סיום הארכה " + (q - 4);
        }
    }

    /** The start of a quarter / an overtime (the 1st quarter is the tip-off notification). */
    static String quarterStartTitle(int q) {
        switch (q) {
            case 2: return "התחלת רבע שני";
            case 3: return "התחלת רבע שלישי";
            case 4: return "התחלת רבע רביעי";
            default: return "התחלת הארכה " + (q - 4);
        }
    }

    static String finalTitle(boolean win, boolean overtime) {
        return overtime ? "סיום המשחק (לאחר הארכה) - " + (win ? "ניצחון" : "הפסד") : "סיום המשחק – " + (win ? "ניצחון" : "הפסד");
    }

    /** "home 00 - 00 away" (home team and its score on the right). */
    static String score(LiveGame x) {
        return x.homeName + " " + x.hs + " - " + x.as + " " + x.awayName;
    }

    /** "home מול away". */
    static String matchup(LiveGame x) {
        return x.homeName + " מול " + x.awayName;
    }

    static boolean hapoelWins(LiveGame x) {
        return x.meHome ? x.hs > x.as : x.as > x.hs;
    }

    /** An hour before the game. */
    static void reminder(Context c, LiveGame x, long tipOff, boolean test) {
        post(c, x, REMINDER, "יושב סופר את הדקות... עוד שעה מתחילים!!!", tipOff, test);
    }

    /** Tip-off: the competition and round/stage on the first line, the teams on the second. */
    static void start(Context c, LiveGame x, long tipOff, boolean test) {
        post(c, x, TIP_OFF, "המשחק התחיל", tipOff, test);
    }

    static void quarter(Context c, LiveGame x, int q, long tipOff, boolean test) {
        post(c, x, 2 * q, quarterTitle(q), tipOff, test);
    }

    static void quarterStart(Context c, LiveGame x, int q, long tipOff, boolean test) {
        post(c, x, 2 * q - 1, quarterStartTitle(q), tipOff, test);
    }

    static void fin(Context c, LiveGame x, boolean overtime, long tipOff, boolean test) {
        post(c, x, END, finalTitle(hapoelWins(x), overtime), tipOff, test);
    }

    /**
     * Adds the event to the game's list and returns what came before it, the newest first. {@code at}: the event's place
     * in the game (-2 the reminder, 0 tip-off, 2q-1 / 2q the start / end of quarter q, 100 final). Events from this place on are dropped
     * (only the test screen goes back), and so are starts of quarters. The words are kept in Hebrew.
     */
    private static synchronized String before(Context c, int at, String line, long game, boolean test) {
        SharedPreferences p = c.getSharedPreferences("hpj-game", Context.MODE_PRIVATE);
        String key = test ? "test" : "log";
        StringBuilder out = new StringBuilder();
        JSONArray keep = new JSONArray();
        long was = game;
        try {
            JSONObject o = new JSONObject(p.getString(key, "{}"));
            // the same game even if its time moved a little (as in LiveScheduler.alertOnce)
            if (Math.abs(o.optLong("t") - game) < 6 * 3_600_000L) {
                was = o.optLong("t");
                JSONArray a = o.optJSONArray("ev");
                for (int i = 0; a != null && i < a.length(); i++) {
                    JSONObject e = a.getJSONObject(i);
                    int n = e.getInt("at");
                    if (n < at && n % 2 == 0) keep.put(e);
                }
            }
        } catch (Exception ignored) {
        }
        try {
            for (int i = keep.length() - 1; i >= 0; i--) out.append("\n").append(RLM).append(keep.getJSONObject(i).getString("s"));
            keep.put(new JSONObject().put("at", at).put("s", line));
            p.edit().putString(key, new JSONObject().put("t", was).put("ev", keep).toString()).commit();
        } catch (Exception ignored) {
        }
        return out.toString();
    }

    /** The notification was swiped away when its last event was {@code at}: that event and those before it are forgotten. */
    static synchronized void forget(Context c, int at, boolean test) {
        SharedPreferences p = c.getSharedPreferences("hpj-game", Context.MODE_PRIVATE);
        String key = test ? "test" : "log";
        try {
            JSONObject o = new JSONObject(p.getString(key, "{}"));
            JSONArray a = o.optJSONArray("ev"), keep = new JSONArray();
            for (int i = 0; a != null && i < a.length(); i++) if (a.getJSONObject(i).getInt("at") > at) keep.put(a.getJSONObject(i));
            p.edit().putString(key, o.put("ev", keep).toString()).commit();
        } catch (Exception e) {
            p.edit().remove(key).commit();
        }
    }

    private static PendingIntent swiped(Context c, int at, boolean test) {
        Intent i = new Intent(c, LiveAlarmReceiver.class).setAction(LiveAlarmReceiver.ACTION_SWIPED).putExtra("at", at).putExtra("test", test);
        return PendingIntent.getBroadcast(c, test ? TEST_ID : ID, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    private static void post(Context c, LiveGame x, int at, String title, long tipOff, boolean test) {
        En.load(c);
        LiveScoreService.ensureGameChannel(c);
        boolean tip = at <= TIP_OFF; // no score yet: the competition and the teams
        String main = tip ? matchup(x) : score(x);
        String past = before(c, at, at == REMINDER ? "תזכורת שעה לפני המשחק" : tip ? title : title + " · " + x.hs + " - " + x.as, test ? System.currentTimeMillis() : tipOff, test);
        SpannableStringBuilder big = new SpannableStringBuilder();
        if (tip && x.comp != null && !x.comp.isEmpty()) big.append(En.out(RLM + x.comp)).append("\n");
        big.append(En.out(RLM + main));
        if (!past.isEmpty()) {
            big.setSpan(new StyleSpan(Typeface.BOLD), 0, big.length(), Spanned.SPAN_EXCLUSIVE_EXCLUSIVE); // the score now, above the earlier ones
            big.append(En.out(past));
        }
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, LiveScoreService.GAME_CHANNEL)
            .setSmallIcon(R.drawable.ic_stat_hpj)
            .setColor(Color.parseColor("#D21919"))
            .setContentTitle(En.out(RLM + title))
            .setContentText(En.out(RLM + main))
            .setStyle(new NotificationCompat.BigTextStyle().bigText(big))
            .setContentIntent(LiveGame.open(c, tipOff))
            .setDeleteIntent(swiped(c, at, test))
            .setAutoCancel(true)
            .setGroup(NotifGroup.KEY)
            .setSortKey("1")
            .setPriority(NotificationCompat.PRIORITY_DEFAULT);
        try {
            NotificationManagerCompat.from(c).notify(test ? TEST_ID : ID, b.build());
        } catch (SecurityException ignored) {
        }
        NotifGroup.refresh(c);
    }
}
