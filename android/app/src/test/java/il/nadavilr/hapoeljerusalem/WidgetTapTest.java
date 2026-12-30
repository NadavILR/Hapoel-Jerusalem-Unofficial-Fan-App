package il.nadavilr.hapoeljerusalem;

import static org.junit.Assert.assertEquals;

import android.app.Application;
import android.content.Intent;
import android.graphics.Bitmap;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.RemoteViews;
import org.json.JSONObject;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.Shadows;
import org.robolectric.annotation.Config;

/** Where a tap on the clock widgets leads: the game's area – its page, the titles – the club's page, the rest – the home page. */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34, qualifiers = "w412dp-h915dp-xhdpi")
public class WidgetTapTest {

    private final Application c = RuntimeEnvironment.getApplication();
    private final long tip = System.currentTimeMillis() + 50 * 3_600_000L;

    private void tap(String what, View root, int id, long want) {
        View v = root.findViewById(id);
        while (!v.hasOnClickListeners()) v = (View) v.getParent(); // as a touch: the nearest view that takes it
        v.performClick();
        Shadows.shadowOf(android.os.Looper.getMainLooper()).idle();
        Intent i = Shadows.shadowOf(c).getNextStartedActivity();
        assertEquals(what, want, i == null ? -1 : i.getLongExtra(LiveGame.EXTRA_OPEN, -2));
    }

    private View show(RemoteViews v) {
        LiveGame.open(c, tip + 9 * 86_400_000L); // a later notification of another game must not change the widget's
        return v.apply(c, new FrameLayout(c));
    }

    @Test public void designs() {
        NextGameWidget.Model next = new NextGameWidget.Model(), live = new NextGameWidget.Model();
        next.t = live.t = tip;
        next.away = live.away = "מכבי אשדוד";
        live.live = live.started = true;
        live.status = "רבע 3";
        live.clock = "04:12";
        for (String d : new String[] {"classic", "flat", "album", "studio"}) for (float[] z : new float[][] {{362, 195}, {215, 195}}) {
            WidgetArt.setDesign(c, d);
            for (NextGameWidget.Model m : new NextGameWidget.Model[] {next, live, null}) {
                String s = d + " " + z[0] + (m == null ? " none" : m.live ? " live" : " next");
                View r = show(DesignClockWidget.clock(c, System.currentTimeMillis(), m, new Bitmap[2], z));
                tap(s, r, m == null ? R.id.n_none : m.live ? R.id.n_live : R.id.n_count, m == null ? LiveGame.OPEN_HOME : tip);
                tap(s, r, R.id.n_box, m == null ? LiveGame.OPEN_HOME : tip);
                tap(s, r, R.id.k_i3, LiveGame.OPEN_ABOUT);
                tap(s, r, R.id.c_time, LiveGame.OPEN_HOME);
                tap(s, r, R.id.c_day, LiveGame.OPEN_HOME);
            }
        }
    }

    @Test public void original() throws Exception {
        for (JSONObject g : new JSONObject[] {new JSONObject().put("t", tip).put("h", 1).put("o", "מכבי אשדוד").put("l", "ליגת ווינר, מחזור 7"), null}) {
            View r = show(ClockWidget.build(c, System.currentTimeMillis(), g));
            tap("game", r, R.id.k_head, g == null ? LiveGame.OPEN_HOME : tip);
            tap("count", r, R.id.k_count, g == null ? LiveGame.OPEN_HOME : tip);
            tap("titles", r, R.id.k_i3, LiveGame.OPEN_ABOUT);
            tap("clock", r, R.id.k_time, LiveGame.OPEN_HOME);
            tap("crest", r, R.id.k_crest, LiveGame.OPEN_HOME);
        }
    }
}
