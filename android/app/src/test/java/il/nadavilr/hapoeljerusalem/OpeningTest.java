package il.nadavilr.hapoeljerusalem;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;
import static org.robolectric.Shadows.shadowOf;

import android.content.Context;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.os.Looper;
import java.time.Duration;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.android.controller.ActivityController;
import org.robolectric.annotation.Config;

/** How the app opens: no launch screen of Android's, the opening animation first, and every request reaches the app's window. */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34)
public class OpeningTest {
    private final Context c = RuntimeEnvironment.getApplication();

    @Before public void clean() { AppActivity.alive = 0; }

    private static Intent game(long t) { return new Intent(Intent.ACTION_MAIN).putExtra(LiveGame.EXTRA_OPEN, t).putExtra("LocalNotificationId", 7); }

    private void passes(Intent i) {
        MainActivity a = Robolectric.buildActivity(MainActivity.class, i).create().get();
        Intent to = shadowOf(a).getNextStartedActivity();
        assertNotNull("passed on at once", to);
        assertEquals(AppActivity.class.getName(), to.getComponent().getClassName());
        assertEquals(i.getLongExtra(LiveGame.EXTRA_OPEN, 0), to.getLongExtra(LiveGame.EXTRA_OPEN, 0));
        assertEquals(7, to.getIntExtra("LocalNotificationId", 0));
        assertTrue(a.isFinishing());
    }

    /** Every tap in a widget, also on a game: the animation first. */
    @Test public void widgets() {
        long t = 1798395300000L;
        for (long to : new long[] {0, LiveGame.OPEN_HOME, LiveGame.OPEN_ABOUT, t}) {
            Intent i = shadowOf(LiveGame.tap(c, to)).getSavedIntent(), n = shadowOf(LiveGame.open(c, to)).getSavedIntent();
            assertTrue("widget " + to, OpeningView.wanted(c, i));
            assertEquals(to, i.getLongExtra(LiveGame.EXTRA_OPEN, -1));
            assertEquals("notification " + to, to != t, OpeningView.wanted(c, n));
            assertTrue("the notification does not change the widget's", shadowOf(LiveGame.tap(c, to)).getSavedIntent().getBooleanExtra(LiveGame.EXTRA_WIDGET, false));
            MainActivity a = Robolectric.buildActivity(MainActivity.class, i).create().get();
            assertFalse(a.isFinishing());
        }
    }

    @Test public void straightToTheApp() {
        passes(game(1798395300000L)); // a game's notification
        AppActivity.alive = 1;
        passes(game(LiveGame.OPEN_HOME)); // the app is open
        AppActivity.alive = 0;
        c.getSharedPreferences("hpj-ui", Context.MODE_PRIVATE).edit().putBoolean("opening", false).apply();
        passes(game(0)); // turned off
    }

    @Test public void animationFirst() {
        ActivityController<MainActivity> k = Robolectric.buildActivity(MainActivity.class, game(LiveGame.OPEN_ABOUT)).create().start().resume();
        MainActivity a = k.get();
        assertFalse(a.isFinishing());
        assertNull("the animation is drawn before the app loads", shadowOf(a).getNextStartedActivity());
        shadowOf(Looper.getMainLooper()).idleFor(Duration.ofMillis(1300)); // nothing is drawn here: the app opens all the same
        assertEquals(LiveGame.OPEN_ABOUT, shadowOf(a).getNextStartedActivity().getLongExtra(LiveGame.EXTRA_OPEN, 0));
        assertFalse("stays until the app covers it", a.isFinishing());
        MainActivity.handedOver();
        assertTrue(a.isFinishing());
    }

    /** Android shows a launch screen only for a window that is not see-through. */
    @Test public void noLaunchScreen() throws Exception {
        for (Class<?> w : new Class<?>[] {MainActivity.class, AppActivity.class}) {
            ActivityInfo i = c.getPackageManager().getActivityInfo(new android.content.ComponentName(c, w), 0);
            android.content.res.Resources.Theme t = c.getResources().newTheme();
            t.applyStyle(i.getThemeResource(), true);
            android.content.res.TypedArray a = t.obtainStyledAttributes(new int[] {android.R.attr.windowIsTranslucent});
            assertTrue(w.getSimpleName(), a.getBoolean(0, false));
            a.recycle();
        }
    }
}
