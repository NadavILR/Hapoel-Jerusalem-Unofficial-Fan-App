package il.nadavilr.hapoeljerusalem;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;

import android.app.Notification;
import android.app.NotificationManager;
import android.content.Context;
import java.util.ArrayList;
import java.util.List;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.annotation.Config;

/** The schedule notification as Android gets it: one game, and several games together. */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34)
public class ScheduleNotifyTest {

    private static ScheduleWatch.Change change(int id) {
        ScheduleWatch.Game g = new ScheduleWatch.Game();
        g.id = String.valueOf(26700 + id);
        g.date = "2027-01-" + (10 + id);
        g.time = "20:55";
        g.label = "ליגת ווינר, מחזור 14";
        g.home = "מכבי אשדוד";
        g.away = LiveGame.TEAM;
        return new ScheduleWatch.Change(g, ScheduleWatch.T_SET, "");
    }

    private static Notification posted(Context c, int id) {
        for (android.service.notification.StatusBarNotification s : c.getSystemService(NotificationManager.class).getActiveNotifications())
            if (s.getId() == id) return s.getNotification();
        throw new AssertionError("not posted: " + id);
    }

    private static String get(Notification n, String k) {
        return String.valueOf(n.extras.getCharSequence(k)).replace("\u200F", "");
    }

    @Test public void posts() {
        Context c = RuntimeEnvironment.getApplication();
        List<ScheduleWatch.Change> l = new ArrayList<>();
        ScheduleWatch.post(c, l);
        assertEquals(0, c.getSystemService(NotificationManager.class).getActiveNotifications().length);
        l.add(change(7));
        ScheduleWatch.post(c, l);
        Notification n = posted(c, ScheduleWatch.noteId(change(7).g));
        assertEquals("נקבעה שעת המשחק", get(n, Notification.EXTRA_TITLE));
        assertEquals("ליגת ווינר, מחזור 14\nמכבי אשדוד מול הפועל ירושלים\nיום ראשון 17.1 בשעה 20:55", get(n, Notification.EXTRA_BIG_TEXT));
        assertEquals("מכבי אשדוד מול הפועל ירושלים\nיום ראשון 17.1 בשעה 20:55", get(n, Notification.EXTRA_TEXT));
        assertEquals("hpj-sched", n.getChannelId());
        for (int i = 0; i < 8; i++) l.add(change(i));
        ScheduleWatch.post(c, l);
        n = posted(c, 63450);
        assertEquals("9 משחקים נוספו או עודכנו", get(n, Notification.EXTRA_TEXT));
        String[] lines = get(n, Notification.EXTRA_BIG_TEXT).split("\n");
        assertEquals(9, lines.length);
        assertEquals("ועוד 5 משחקים", lines[8]);
        assertEquals("• מכבי אשדוד מול הפועל ירושלים", lines[0]);
        assertEquals("יום ראשון 17.1 בשעה 20:55", lines[1]);
    }
}
