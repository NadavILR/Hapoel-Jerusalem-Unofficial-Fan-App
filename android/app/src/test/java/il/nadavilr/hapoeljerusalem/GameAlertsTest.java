package il.nadavilr.hapoeljerusalem;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;

import android.app.Notification;
import android.app.NotificationManager;
import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.service.notification.StatusBarNotification;
import android.view.View;
import android.widget.FrameLayout;
import java.io.File;
import java.io.FileOutputStream;
import org.json.JSONObject;
import org.junit.After;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.annotation.Config;
import org.robolectric.annotation.GraphicsMode;

/** One notification for the whole game: what it says after every event. */
@RunWith(RobolectricTestRunner.class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = 34, qualifiers = "iw-ldrtl-w411dp-h891dp-xxhdpi")
public class GameAlertsTest {
    private static final long T = 1798395300000L;
    private Context c;
    private final LiveGame g = new LiveGame();

    @Before public void up() throws Exception {
        c = RuntimeEnvironment.getApplication();
        En.save(c, "he", new JSONObject());
        g.homeName = LiveGame.TEAM;
        g.awayName = "מכבי אשדוד";
        g.meHome = true;
        g.comp = "ליגת ווינר, מחזור 13";
    }

    @After public void down() throws Exception {
        En.save(c, "he", new JSONObject());
    }

    private LiveGame at(int h, int a) {
        g.hs = h;
        g.as = a;
        return g;
    }

    private Notification only(int id) {
        Notification n = null;
        int k = 0;
        for (StatusBarNotification s : c.getSystemService(NotificationManager.class).getActiveNotifications()) {
            if (s.getId() == NotifGroup.SUMMARY_ID) continue;
            k++;
            if (s.getId() == id) n = s.getNotification();
        }
        assertEquals(1, k);
        assertTrue(n != null);
        assertEquals(0, n.flags & Notification.FLAG_ONLY_ALERT_ONCE); // every event is heard
        return n;
    }

    private String said(int id) {
        Notification n = only(id);
        return (n.extras.getCharSequence(Notification.EXTRA_TITLE) + "\n" + n.extras.getCharSequence(Notification.EXTRA_BIG_TEXT)).replace("\u200F", "");
    }

    private void shot(String name, int lines) throws Exception {
        Notification.Builder b = Notification.Builder.recoverBuilder(c, only(GameAlerts.ID));
        for (int i = 0; i < 2; i++) {
            View v = (i == 0 ? b.createContentView() : b.createBigContentView()).apply(c, new FrameLayout(c));
            v.measure(View.MeasureSpec.makeMeasureSpec(1140, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(3 * (i == 0 ? 92 : 256), View.MeasureSpec.AT_MOST)); // the tallest Android lets it be
            if (i == 1) assertTrue("all of it is shown", ((android.widget.TextView) v.findViewById(c.getResources().getIdentifier("big_text", "id", "android"))).getLineCount() >= lines);
            v.layout(0, 0, 1140, v.getMeasuredHeight());
            Bitmap m = Bitmap.createBitmap(1140, Math.max(1, v.getMeasuredHeight()), Bitmap.Config.ARGB_8888);
            Canvas k = new Canvas(m);
            k.drawColor(Color.WHITE);
            v.draw(k);
            File f = new File("build/widget-renders/game-" + name + (i == 0 ? "-small" : "-big") + ".png");
            f.getParentFile().mkdirs();
            try (FileOutputStream o = new FileOutputStream(f)) { m.compress(Bitmap.CompressFormat.PNG, 100, o); }
        }
    }

    @Test public void oneNotificationForTheGame() throws Exception {
        GameAlerts.start(c, at(0, 0), T, false);
        assertEquals("המשחק התחיל\nליגת ווינר, מחזור 13\nהפועל ירושלים מול מכבי אשדוד", said(GameAlerts.ID));
        shot("1", 2);
        GameAlerts.quarter(c, at(24, 20), 1, T, false);
        assertEquals("סיום רבע ראשון\nהפועל ירושלים 24 - 20 מכבי אשדוד\nהמשחק התחיל", said(GameAlerts.ID));
        GameAlerts.quarterStart(c, at(24, 20), 2, T, false);
        assertEquals("התחלת רבע שני\nהפועל ירושלים 24 - 20 מכבי אשדוד\nסיום רבע ראשון · 24 - 20\nהמשחק התחיל", said(GameAlerts.ID));
        shot("2", 3);
        // tapped, and the tip-off time was corrected by a few minutes: the next event brings all of it back
        c.getSystemService(NotificationManager.class).cancelAll();
        GameAlerts.quarter(c, at(45, 40), 2, T + 300000, false);
        assertEquals("מחצית\nהפועל ירושלים 45 - 40 מכבי אשדוד\nסיום רבע ראשון · 24 - 20\nהמשחק התחיל", said(GameAlerts.ID));
        GameAlerts.quarterStart(c, at(45, 40), 3, T, false);
        GameAlerts.quarter(c, at(66, 61), 3, T, false);
        GameAlerts.quarterStart(c, at(66, 61), 4, T, false);
        GameAlerts.quarter(c, at(80, 80), 4, T, false);
        GameAlerts.quarterStart(c, at(80, 80), 5, T, false);
        GameAlerts.quarter(c, at(90, 90), 5, T, false);
        GameAlerts.fin(c, at(101, 97), true, T, false);
        assertEquals("סיום המשחק (לאחר הארכה) - ניצחון\nהפועל ירושלים 101 - 97 מכבי אשדוד\nסיום הארכה 1 · 90 - 90\nסיום רבע רביעי · 80 - 80\n"
            + "סיום רבע שלישי · 66 - 61\nמחצית · 45 - 40\nסיום רבע ראשון · 24 - 20\nהמשחק התחיל", said(GameAlerts.ID));
        shot("3", 7);
        En.save(c, "en", new JSONObject().put("מכבי אשדוד", "Maccabi Ashdod"));
        GameAlerts.fin(c, at(101, 97), true, T, false);
        assertEquals("Final (after overtime) – win\nHapoel Jerusalem 101 - 97 Maccabi Ashdod\nEnd of overtime 1 · 90 - 90\nEnd of 4th quarter · 80 - 80\n"
            + "End of 3rd quarter · 66 - 61\nHalftime · 45 - 40\nEnd of 1st quarter · 24 - 20\nGame started", said(GameAlerts.ID));
        En.save(c, "he", new JSONObject());
        // the next game starts from nothing
        GameAlerts.start(c, at(0, 0), T + 3 * 86400000L, false);
        assertEquals("המשחק התחיל\nליגת ווינר, מחזור 13\nהפועל ירושלים מול מכבי אשדוד", said(GameAlerts.ID));
    }

    /** The test screen: its own notification and list, in any order, never mixed with the real game's. */
    @Test public void testScreen() {
        GameAlerts.start(c, at(0, 0), T, true);
        GameAlerts.quarter(c, at(45, 40), 2, T, true);
        GameAlerts.fin(c, at(80, 88), false, T, true);
        assertEquals("סיום המשחק – הפסד\nהפועל ירושלים 80 - 88 מכבי אשדוד\nמחצית · 45 - 40\nהמשחק התחיל", said(GameAlerts.TEST_ID));
        GameAlerts.quarter(c, at(22, 18), 1, T, true);
        assertEquals("סיום רבע ראשון\nהפועל ירושלים 22 - 18 מכבי אשדוד\nהמשחק התחיל", said(GameAlerts.TEST_ID));
        c.getSystemService(NotificationManager.class).cancelAll();
        GameAlerts.quarter(c, at(20, 18), 1, T, false);
        assertEquals("סיום רבע ראשון\nהפועל ירושלים 20 - 18 מכבי אשדוד", said(GameAlerts.ID));
    }

    /** A whole game as the app's test mode plays it, through the detection a real game goes through. */
    private String play(String kind, boolean test) throws Exception {
        java.io.ByteArrayOutputStream o = new java.io.ByteArrayOutputStream();
        try (java.io.InputStream in = getClass().getResourceAsStream("/demo-game.json")) {
            byte[] b = new byte[8192];
            for (int n; (n = in.read(b)) > 0; ) o.write(b, 0, n);
        }
        org.json.JSONArray a = new JSONObject(o.toString("UTF-8")).getJSONArray(kind);
        GameWatch w = new GameWatch();
        java.util.Set<String> sent = new java.util.HashSet<>();
        StringBuilder titles = new StringBuilder();
        String was = "";
        for (int i = 0; i < a.length(); i++) {
            org.json.JSONArray x = a.getJSONArray(i);
            LiveGame l = at(x.getInt(3), x.getInt(4));
            l.status = x.getString(0);
            l.clock = x.getString(1);
            l.play = x.getString(2);
            if (x.getInt(6) == 1) w.end(c, l, T, "league", sent::add, test);
            else w.live(c, l, T, T + (long) (x.getDouble(5) * 60000), "league", sent::add, test);
            String t = said(test ? GameAlerts.TEST_ID : GameAlerts.ID).split("\n")[0];
            if (!t.equals(was)) titles.append(titles.length() > 0 ? " | " : "").append(was = t);
        }
        return titles.toString();
    }

    @Test public void theTestModesGame() throws Exception {
        assertTrue(play("regular", true).matches("המשחק התחיל \\| סיום רבע ראשון \\| התחלת רבע שני \\| מחצית \\| התחלת רבע שלישי \\| סיום רבע שלישי \\| התחלת רבע רביעי \\| סיום המשחק – (ניצחון|הפסד)"));
        String ot = play("overtime", true);
        String three = play("three", true);
        assertTrue(three, three.matches(".*\\| סיום רבע רביעי \\| התחלת הארכה 1 \\| סיום הארכה 1 \\| התחלת הארכה 2 \\| סיום הארכה 2 \\| התחלת הארכה 3 \\| סיום המשחק \\(לאחר הארכה\\) - (ניצחון|הפסד)"));
        assertTrue(ot, ot.matches(".*התחלת רבע רביעי \\| סיום רבע רביעי \\| התחלת הארכה 1 \\| סיום המשחק \\(לאחר הארכה\\) - (ניצחון|הפסד)"));
    }

    /** The settings hold in the test mode too, as in a real game. */
    @Test public void settingsHold() {
        assertTrue(GameWatch.on(c, "league"));
        LiveScheduler.saveSettings(c, false, null);
        assertTrue(!GameWatch.on(c, "league"));
        LiveScheduler.saveSettings(c, true, null);
    }

    private void swipe(int id) throws Exception {
        Notification n = only(id);
        c.getSystemService(NotificationManager.class).cancel(id);
        n.deleteIntent.send();
        org.robolectric.shadows.ShadowLooper.idleMainLooper();
    }

    /** The reminder opens the notification; once it is swiped away only what comes next is told. */
    @Test public void reminderAndSwipe() throws Exception {
        long t = System.currentTimeMillis() + 3600000 + 60000;
        Reminders.save(c, new org.json.JSONArray().put(new JSONObject().put("t", t).put("comp", g.comp).put("home", g.homeName).put("away", g.awayName)));
        android.app.AlarmManager am = c.getSystemService(android.app.AlarmManager.class);
        assertEquals(t - 3600000, org.robolectric.Shadows.shadowOf(am).peekNextScheduledAlarm().getTriggerAtMs());
        Reminders.fire(c, t);
        assertEquals("יושב סופר את הדקות... עוד שעה מתחילים!!!\nליגת ווינר, מחזור 13\nהפועל ירושלים מול מכבי אשדוד", said(GameAlerts.ID));
        shot("4", 2);
        GameAlerts.start(c, at(0, 0), t, false);
        assertEquals("המשחק התחיל\nליגת ווינר, מחזור 13\nהפועל ירושלים מול מכבי אשדוד\nתזכורת שעה לפני המשחק", said(GameAlerts.ID));
        shot("5", 3);
        GameAlerts.quarter(c, at(24, 20), 1, t, false);
        assertEquals("סיום רבע ראשון\nהפועל ירושלים 24 - 20 מכבי אשדוד\nהמשחק התחיל\nתזכורת שעה לפני המשחק", said(GameAlerts.ID));
        swipe(GameAlerts.ID);
        GameAlerts.quarterStart(c, at(24, 20), 2, t, false);
        assertEquals("התחלת רבע שני\nהפועל ירושלים 24 - 20 מכבי אשדוד", said(GameAlerts.ID));
        shot("6", 1);
        GameAlerts.quarter(c, at(45, 40), 2, t, false);
        GameAlerts.quarter(c, at(66, 61), 3, t, false);
        assertEquals("סיום רבע שלישי\nהפועל ירושלים 66 - 61 מכבי אשדוד\nמחצית · 45 - 40", said(GameAlerts.ID));
        Reminders.fire(c, t); // only once
        assertTrue(said(GameAlerts.ID).startsWith("סיום רבע שלישי"));
        En.save(c, "en", new JSONObject().put("מכבי אשדוד", "Maccabi Ashdod"));
        c.getSystemService(NotificationManager.class).cancelAll();
        GameAlerts.reminder(c, at(0, 0), T, true);
        GameAlerts.start(c, at(0, 0), T, true);
        assertEquals("Game started\nWinner League, Round 13\nHapoel Jerusalem vs Maccabi Ashdod\nReminder one hour before the game", said(GameAlerts.TEST_ID));
        swipe(GameAlerts.TEST_ID);
        GameAlerts.quarter(c, at(20, 18), 1, T, true);
        assertEquals("End of 1st quarter\nHapoel Jerusalem 20 - 18 Maccabi Ashdod", said(GameAlerts.TEST_ID));
    }

    /** A cancelled reminder, or one whose game moved, leaves no alarm behind. */
    @Test public void remindersFollowTheList() throws Exception {
        long t = System.currentTimeMillis() + 5 * 3600000L;
        org.robolectric.shadows.ShadowAlarmManager am = org.robolectric.Shadows.shadowOf(c.getSystemService(android.app.AlarmManager.class));
        Reminders.save(c, new org.json.JSONArray().put(new JSONObject().put("t", t)).put(new JSONObject().put("t", t + 86400000L)));
        assertEquals(2, am.getScheduledAlarms().size());
        Reminders.save(c, new org.json.JSONArray().put(new JSONObject().put("t", t + 1800000)));
        assertEquals(1, am.getScheduledAlarms().size());
        assertEquals(t + 1800000 - 3600000, am.peekNextScheduledAlarm().getTriggerAtMs());
        Reminders.save(c, new org.json.JSONArray());
        assertEquals(0, am.getScheduledAlarms().size());
        Reminders.fire(c, t + 1800000);
        assertEquals(0, c.getSystemService(NotificationManager.class).getActiveNotifications().length);
    }
}
