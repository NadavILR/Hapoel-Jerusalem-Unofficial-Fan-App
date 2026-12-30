package il.nadavilr.hapoeljerusalem;

import static org.junit.Assert.assertEquals;

import android.app.NotificationManager;
import android.content.Context;
import android.service.notification.StatusBarNotification;
import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.annotation.Config;

/** The moments around a quarter's end and start, as the official feeds tell them: every notification once, in its time. */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34)
public class QuarterEndTest {
    private static final long T = 1798395300000L, MIN = 60_000L;
    private Context c;
    private GameWatch w;
    private final java.util.Set<String> sent = new java.util.HashSet<>();
    private final StringBuilder told = new StringBuilder();
    private String was = "";

    @Before public void up() throws Exception {
        c = RuntimeEnvironment.getApplication();
        En.save(c, "he", new JSONObject());
        w = new GameWatch();
    }

    private void tell(LiveGame x, double min) {
        x.homeName = LiveGame.TEAM;
        x.awayName = "לה מאן";
        w.live(c, x, T, T + (long) (min * MIN), "euro", sent::add, false);
        for (StatusBarNotification s : c.getSystemService(NotificationManager.class).getActiveNotifications()) {
            if (s.getId() != GameAlerts.ID) continue;
            String t = s.getNotification().extras.getCharSequence("android.title").toString().replace("\u200F", "");
            if (!t.equals(was)) told.append(told.length() > 0 ? " | " : "").append(was = t).append(" ").append(x.hs).append("-").append(x.as);
        }
    }

    /** The play-by-play lists, with so many "Begin Period" and "End Period" lines; substitutions come before the beginning. */
    private static JSONObject lines(int begun, int over) throws Exception {
        String[] k = {"FirstQuarter", "SecondQuarter", "ThirdQuarter", "ForthQuarter", "ExtraTime"};
        JSONObject d = new JSONObject();
        for (String q : k) d.put(q, new JSONArray());
        for (int i = 1; i <= Math.max(begun, over); i++) {
            JSONArray a = d.getJSONArray(k[Math.min(i, 5) - 1]).put(new JSONObject().put("PLAYTYPE", "IN "));
            if (begun >= i) a.put(new JSONObject().put("PLAYTYPE", "BP")).put(new JSONObject().put("PLAYTYPE", "2FGM"));
            if (over >= i) a.put(new JSONObject().put("PLAYTYPE", "EP"));
        }
        return d;
    }

    /** A EuroCup header, {@code min} minutes after the tip-off, and what the play-by-play has by then. */
    private String euro(double min, String quarter, String left, String played, int a, int b, int begun, int over) throws Exception {
        LiveGame x = new LiveGame();
        LivePlay.applyEuro(new JSONObject().put("Live", true).put("CodeTeamA", "JER").put("Quarter", quarter).put("RemainingPartialTime", left)
            .put("GameTime", played).put("ScoreA", "" + a).put("ScoreB", "" + b), x);
        LivePlay.euroQuarters(lines(begun, over), x);
        assertEquals(over, x.over);
        assertEquals(begun, x.begun);
        LivePlay.settle(x, x.quarter);
        tell(x, min);
        return x.status + (x.clock.isEmpty() ? "" : " " + x.clock);
    }

    @Test public void euroCup() throws Exception {
        assertEquals("רבע 1", euro(12, "1", "00:00", "00:00", 0, 0, 0, 0));
        assertEquals("רבע 1 09:58", euro(12.1, "1", "09:58", "00:02", 0, 0, 1, 0));
        assertEquals("רבע 1 00:01", euro(33, "1", "00:01", "09:59", 29, 14, 1, 0));
        // the clock is at zero, the quarter is not over yet (a free throw, a review): only its line in the play-by-play ends it
        assertEquals("רבע 1", euro(33.1, "1", "00:00", "10:00", 29, 14, 1, 0));
        assertEquals("רבע 1", euro(33.2, "", "00:00", "10:00", 30, 14, 1, 0));
        assertEquals("סיום Q1", euro(33.3, "", "00:00", "10:00", 31, 14, 1, 1));
        // the 2nd quarter is about to begin: its number is there, the clock is not yet
        assertEquals("סיום Q1", euro(35.5, "2", "00:00", "10:00", 31, 14, 1, 1));
        assertEquals("סיום Q1", euro(35.5, "2", "00:00", "20:00", 31, 14, 1, 1));
        assertEquals("רבע 2", euro(35.5, "2", "00:00", "10:00", 31, 14, 2, 1));
        assertEquals("רבע 2 10:00", euro(35.6, "2", "10:00", "10:00", 31, 14, 2, 1));
        assertEquals("רבע 2 09:41", euro(36, "2", "09:41", "10:19", 31, 14, 2, 1));
        assertEquals("רבע 2", euro(40, "2", "", "14:10", 40, 20, 2, 1)); // a moment without a clock
        assertEquals("רבע 2 00:05", euro(59, "2", "00:05", "19:55", 60, 37, 2, 1));
        assertEquals("מחצית", euro(59.2, "2", "00:01", "19:59", 60, 37, 2, 2)); // the line came before the clock
        assertEquals("מחצית", euro(73, "3", "00:00", "20:00", 60, 37, 2, 2));
        // as recorded at half-time on 30.12.2026: the clock jumps to 10:00 and back before the quarter begins, and the
        // game's time stays at 20:00 also when it is on
        assertEquals("מחצית", euro(73.1, "", "10:00", "20:00", 60, 37, 2, 2));
        assertEquals("מחצית", euro(73.2, "", "00:00", "20:00", 60, 37, 2, 2));
        assertEquals("מחצית", euro(73.3, "3", "10:00", "20:00", 60, 37, 2, 2));
        assertEquals("רבע 3 09:43", euro(74, "3", "09:43", "20:00", 60, 37, 2, 2));
        assertEquals("רבע 3 09:19", euro(74.5, "3", "09:19", "20:00", 60, 37, 3, 2));
        assertEquals("סיום Q3", euro(97, "", "00:00", "30:00", 80, 60, 3, 3));
        assertEquals("רבע 4 09:50", euro(100, "4", "09:50", "30:10", 80, 60, 4, 3));
        assertEquals("סיום Q4", euro(125, "", "00:00", "40:00", 90, 90, 4, 4));
        assertEquals("סיום Q4", euro(127, "5", "00:00", "40:00", 90, 90, 4, 4));
        assertEquals("הארכה 04:50", euro(128, "5", "04:50", "40:10", 90, 90, 5, 4));
        assertEquals("סיום OT1", euro(138, "", "00:00", "45:00", 99, 99, 5, 5));
        assertEquals("הארכה 2 04:50", euro(140, "6", "04:50", "45:10", 99, 99, 6, 5));
        assertEquals("המשחק התחיל 0-0 | סיום רבע ראשון 31-14 | התחלת רבע שני 31-14 | מחצית 60-37 | התחלת רבע שלישי 60-37 | סיום רבע שלישי 80-60"
            + " | התחלת רבע רביעי 80-60 | סיום רבע רביעי 90-90 | התחלת הארכה 1 90-90 | סיום הארכה 1 99-99 | התחלת הארכה 2 99-99", told.toString());
    }

    /** The app starts to follow in the middle of the 3rd quarter: half-time is not news, the end of this quarter is. */
    @Test public void joinedLate() throws Exception {
        euro(80, "3", "05:00", "25:00", 70, 50, 3, 2);
        euro(80.1, "3", "04:58", "25:02", 70, 50, 3, 2);
        euro(95, "", "00:00", "30:00", 80, 60, 3, 3);
        assertEquals("סיום רבע שלישי 80-60", told.toString());
    }

    private static JSONObject act(String type, String sub, int q) throws Exception {
        return new JSONObject().put("type", type).put("quarter", q).put("parameters", new JSONObject().put("type", sub));
    }

    /** The league's live stats: the current quarter is already the next one, the last action is still the end of this one. */
    @Test public void league() throws Exception {
        for (int q : new int[] {1, 2, 3}) for (int cur = q; cur <= q + 1; cur++) {
            JSONObject d = new JSONObject().put("gameInfo", new JSONObject().put("homeTeam", new JSONObject().put("name", "JERUSALEM")).put("currentQuarter", cur))
                .put("actions", new JSONObject().put("actions", new JSONArray().put(act("shot", "", q)).put(act("quarter", "end-of-quarter", q)).put(act("clock", "", cur))));
            LiveGame x = new LiveGame();
            assertEquals(LivePlay.LIVE, LivePlay.applyLive(d, x));
            assertEquals(q + "/" + cur, q == 2 ? "מחצית" : "סיום Q" + q, x.status);
            assertEquals(q, x.over);
        }
    }

    /** Whatever a source says for a moment: no end of a quarter that has just begun, and the real one is still told. */
    @Test public void aWrongMoment() {
        String[][] s = {{"5", "רבע 1", "05:00"}, {"26", "סיום Q1", ""}, {"28", "מחצית", ""}, {"28.1", "רבע 2", "09:50"}, {"28.2", "מחצית", ""}, {"30", "רבע 2", "08:50"}, {"52", "מחצית", ""}};
        for (String[] a : s) {
            LiveGame x = new LiveGame();
            x.meHome = true;
            x.status = a[1];
            x.clock = a[2];
            x.hs = (int) Double.parseDouble(a[0]);
            tell(x, Double.parseDouble(a[0]));
        }
        assertEquals("המשחק התחיל 5-0 | סיום רבע ראשון 26-0 | התחלת רבע שני 28-0 | מחצית 52-0", told.toString());
    }
}
