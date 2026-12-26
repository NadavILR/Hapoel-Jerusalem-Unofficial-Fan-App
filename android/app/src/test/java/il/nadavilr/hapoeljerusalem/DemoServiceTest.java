package il.nadavilr.hapoeljerusalem;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;

import android.app.AlarmManager;
import android.app.NotificationManager;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.service.notification.StatusBarNotification;
import java.time.Duration;
import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.After;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.Shadows;
import org.robolectric.android.controller.ServiceController;
import org.robolectric.annotation.Config;

/** The test mode's game is played by the phone alone: nothing here comes from the app's page after the start. */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34)
public class DemoServiceTest {
    private Context c;
    private JSONObject g;
    private int n;

    @Before public void up() throws Exception {
        c = RuntimeEnvironment.getApplication();
        long zero = System.currentTimeMillis() - android.os.SystemClock.uptimeMillis();
        DemoService.clock = () -> zero + android.os.SystemClock.uptimeMillis();
        En.save(c, "he", new JSONObject());
        LiveScheduler.saveSettings(c, true, null);
        java.io.ByteArrayOutputStream o = new java.io.ByteArrayOutputStream();
        try (java.io.InputStream in = getClass().getResourceAsStream("/demo-game.json")) {
            byte[] b = new byte[8192];
            for (int k; (k = in.read(b)) > 0; ) o.write(b, 0, k);
        }
        JSONArray all = new JSONObject(o.toString("UTF-8")).getJSONArray("overtime"), steps = new JSONArray();
        for (int i = 0; i < all.length(); i++) {
            steps.put(all.getJSONArray(i));
            if (all.getJSONArray(i).getInt(6) == 1) break;
        }
        n = steps.length();
        g = new JSONObject().put("t0", DemoService.clock.getAsLong()).put("every", 4000).put("t", 1798395300000L).put("c", "league").put("comp", "ליגת ווינר, מחזור 11")
            .put("home", new JSONObject().put("name", LiveGame.TEAM)).put("away", new JSONObject().put("name", "עירוני קרית אתא")).put("steps", steps);
    }

    @After public void down() {
        DemoService.stop(c);
        LiveScheduler.setBackground(c, false);
        DemoService.clock = System::currentTimeMillis;
    }

    private String title(int id) {
        for (StatusBarNotification s : c.getSystemService(NotificationManager.class).getActiveNotifications())
            if (s.getId() == id) return String.valueOf(s.getNotification().extras.getCharSequence("android.title")).replaceAll("[\u200e\u200f]", "");
        return null;
    }

    private void pass(DemoService s, long sec) {
        for (long i = 0; i < sec && s.handler != null; i++) Shadows.shadowOf(s.handler.getLooper()).idleFor(Duration.ofSeconds(1));
        Shadows.shadowOf(android.os.Looper.getMainLooper()).idle();
    }

    @Test public void playsToTheEndWithoutTheApp() throws Exception {
        DemoService.play(c, g);
        assertEquals(DemoService.class.getName(), Shadows.shadowOf(RuntimeEnvironment.getApplication()).getNextStartedService().getComponent().getClassName());
        ServiceController<DemoService> k = Robolectric.buildService(DemoService.class).create().startCommand(0, 1);
        DemoService s = k.get();
        pass(s, 1);
        assertEquals("המשחק התחיל", title(GameAlerts.TEST_ID));
        StringBuilder all = new StringBuilder();
        String was = "";
        for (int i = 0; i < n * 4 + 8 && !Shadows.shadowOf(s).isStoppedBySelf(); i++) {
            assertTrue("awake", org.robolectric.shadows.ShadowPowerManager.getLatestWakeLock().isHeld());
            pass(s, 1);
            String t = title(GameAlerts.TEST_ID);
            if (!was.equals(t)) all.append(was = t).append(" | ");
        }
        assertTrue(all.toString(), all.toString().matches("המשחק התחיל \\| סיום רבע ראשון \\| התחלת רבע שני \\| מחצית \\| התחלת רבע שלישי \\| סיום רבע שלישי \\| התחלת רבע רביעי \\| סיום רבע רביעי \\| התחלת הארכה 1 \\| סיום המשחק \\(לאחר הארכה\\) - (ניצחון|הפסד) \\| "));
        assertTrue(Shadows.shadowOf(s).isStoppedBySelf());
        k.destroy();
        assertFalse(org.robolectric.shadows.ShadowPowerManager.getLatestWakeLock().isHeld());
        assertNotNull(title(GameAlerts.TEST_ID));
        DemoService.stop(c); // the app was opened: the card goes, the final notification stays
        assertNull(title(LiveScoreService.NOTIF_ID));
        assertTrue(title(GameAlerts.TEST_ID).startsWith("סיום המשחק"));
    }

    /** The phone killed the service after the app was closed: it comes back to where the game is by now, and says nothing twice. */
    @Test public void comesBack() throws Exception {
        LiveScheduler.setBackground(c, true);
        DemoService.play(c, g);
        ServiceController<DemoService> k = Robolectric.buildService(DemoService.class).create();
        assertEquals(Service.START_STICKY, k.get().onStartCommand(new Intent(), 0, 1));
        pass(k.get(), 9);
        k.get().onTaskRemoved(null);
        assertNotNull(Shadows.shadowOf(c.getSystemService(AlarmManager.class)).peekNextScheduledAlarm());
        k.destroy();
        c.getSystemService(NotificationManager.class).cancelAll();
        Shadows.shadowOf(android.os.Looper.getMainLooper()).idleFor(Duration.ofSeconds(8));
        while (Shadows.shadowOf(RuntimeEnvironment.getApplication()).getNextStartedService() != null) ;
        new LiveAlarmReceiver().onReceive(c, new Intent(LiveAlarmReceiver.ACTION_TEST));
        assertNotNull(Shadows.shadowOf(RuntimeEnvironment.getApplication()).getNextStartedService());
        DemoService s = Robolectric.buildService(DemoService.class).create().startCommand(0, 2).get();
        pass(s, 1);
        assertNotNull(title(LiveScoreService.NOTIF_ID));
        assertNull("the tip-off again", title(GameAlerts.TEST_ID));
        DemoService.stop(c);
        pass(s, 6);
        assertNull(title(LiveScoreService.NOTIF_ID));
    }

    /** A real game: the phone stays awake for the checks while the screen is off, and is let go when the service ends. */
    @Test public void aRealGameKeepsThePhoneAwake() throws Exception {
        long t = System.currentTimeMillis();
        LiveScheduler.save(c, true, new JSONArray().put(new JSONObject().put("t", t).put("c", "league").put("o", "עירוני קרית אתא")), null);
        ServiceController<LiveScoreService> k = Robolectric.buildService(LiveScoreService.class, new Intent().putExtra("t", t)).create().startCommand(0, 1);
        android.os.PowerManager.WakeLock w = null;
        for (int i = 0; i < 100 && (w == null || !w.isHeld()); i++) {
            Thread.sleep(50);
            w = org.robolectric.shadows.ShadowPowerManager.getLatestWakeLock();
        }
        assertTrue(w != null && w.isHeld());
        k.destroy();
        assertFalse(w.isHeld());
    }
}
