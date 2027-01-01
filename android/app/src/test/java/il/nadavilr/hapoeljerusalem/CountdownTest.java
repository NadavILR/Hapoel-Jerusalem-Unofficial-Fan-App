package il.nadavilr.hapoeljerusalem;

import static org.junit.Assert.assertEquals;

import android.content.Context;
import android.graphics.Bitmap;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.TextView;
import java.util.Locale;
import org.json.JSONObject;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.annotation.Config;

/** The countdown beside a clock: the seconds of both make a whole minute, and the minute, hour and day turn with them. */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34, qualifiers = "w412dp-h915dp-xhdpi")
public class CountdownTest {
    private static final long MIN = 60_000L, HOUR = 60 * MIN, DAY = 24 * HOUR;
    private final Context c = RuntimeEnvironment.getApplication();

    /** What must be on the screen: the whole seconds left, the one that has begun included. */
    private static String want(long left) {
        long s = (left + 999) / 1000;
        return String.format(Locale.US, "%02d %02d %02d:%02d", s / 86400, s % 86400 / 3600, s % 3600 / 60, s % 60);
    }

    /** The digits tick by the real time: right for a moment between {@code from} and now (a busy computer draws slowly). */
    private static void same(String what, long t, long from, String shown) {
        long now = System.currentTimeMillis();
        for (long at = from; at < now; at += 10) if (want(t - at).equals(shown)) return;
        assertEquals(what, want(t - now), shown);
    }

    private static String text(View v, int id) { return ((TextView) v.findViewById(id)).getText().toString(); }

    /** The phone's own ticking digits, in the original widgets and in the designs'. */
    @Test public void ticking() throws Exception {
        for (long left : new long[] {3 * DAY + 5 * HOUR + 49_500, 49_020, 2 * HOUR + 200, 2 * HOUR + 1_000 - 300, 2 * HOUR - 300, DAY - 400, 5 * MIN + 100, 5 * MIN - 400, 900}) {
            long now = System.currentTimeMillis(), t = now + left;
            View v = ClockWidget.build(c, now, new JSONObject().put("t", t).put("h", 1).put("o", "מכבי אשדוד")).apply(c, new FrameLayout(c));
            same("original " + left, t, now, text(v, R.id.k_dd) + " " + text(v, R.id.k_hh) + " " + text(v, R.id.k_ss));
            NextGameWidget.Model d = new NextGameWidget.Model();
            d.t = t;
            d.away = "מכבי אשדוד";
            for (String x : new String[] {"studio", "flat"}) {
                WidgetArt.setDesign(c, x);
                now = System.currentTimeMillis();
                d.t = now + left;
                v = DesignClockWidget.clock(c, now, d, new Bitmap[2], new float[] {362, 195}).apply(c, new FrameLayout(c));
                same(x + " " + left, d.t, now, text(v, R.id.n_dd) + " " + text(v, R.id.n_hh) + " " + text(v, R.id.n_ss));
            }
        }
    }

    /** The designs' own digits turn with the phone's second hand: right at every second until well after the next redraw. */
    @Test public void drawn() {
        long t = 1798395300000L; // a whole minute
        for (long before : new long[] {MIN, 2 * MIN, 5 * MIN, HOUR, HOUR + MIN, 2 * HOUR, DAY, DAY + MIN, 3 * DAY + 7 * HOUR + 15 * MIN})
            for (long redraw : new long[] {-400, 0, 700, 29_600, 30_000, 31_200}) {
                String[][] w = WidgetArt.countdown(t, t - before + redraw);
                for (long now = Math.max(redraw, 0) + 1; now < redraw + 30_000 + 24_000 && now < before; now += 250) {
                    if (redraw < 15_000 && now >= MIN) break;
                    int s = (int) (now / 1000 % 60);
                    // on the phone the clock's second and the whole seconds left make a minute
                    long left = (before - now) / 1000 * 1000 + (now % 1000 == 0 ? 0 : 1000);
                    assertEquals(before + " " + redraw + " " + now, want(left), w[0][s] + " " + w[1][s] + " " + w[2][s] + ":" + w[3][s]);
                    assertEquals(0, (s + Integer.parseInt(w[3][s])) % 60);
                }
            }
    }
}
