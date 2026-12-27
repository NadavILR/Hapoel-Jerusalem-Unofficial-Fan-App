package il.nadavilr.hapoeljerusalem;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotSame;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertSame;
import static org.junit.Assume.assumeTrue;

import android.content.Context;
import android.graphics.Bitmap;
import java.util.ArrayList;
import java.util.List;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.annotation.Config;
import org.robolectric.annotation.GraphicsMode;

/** The EuroCup crests that come with the app: found by the 365scores link, and the version for dark is as big as the usual one. */
@RunWith(RobolectricTestRunner.class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = 34)
public class CrestTest {
    private static final String URL = "https://imagecache.365scores.com/image/upload/f_png,w_96,h_96,c_limit/v3/Competitors/";

    @Test public void bothVersionsHaveTheSameSize() throws Exception {
        Context c = RuntimeEnvironment.getApplication();
        String[] all = c.getAssets().list("public/crests"); // copied from www by "npx cap sync"
        assumeTrue(all != null && all.length > 0);
        List<String> bad = new ArrayList<>();
        int two = 0;
        for (String f : all) {
            if (!f.endsWith("-d.webp")) continue;
            two++;
            Bitmap b = LiveGame.appCrest(c, URL + f.replace("-d.webp", "")), d = LiveGame.onDark(b);
            assertNotSame(f, b, d);
            int[] x = ink(b), y = ink(d);
            if (Math.abs(Math.max(x[0], x[1]) - Math.max(y[0], y[1])) > 2 || Math.abs(x[0] - y[0]) > 9 || Math.abs(x[1] - y[1]) > 9) bad.add(f + " " + x[0] + "x" + x[1] + " / " + y[0] + "x" + y[1]);
        }
        assertEquals(20, two);
        assertEquals(new ArrayList<String>(), bad);
        Bitmap one = LiveGame.appCrest(c, URL + "542"); // one file for both modes
        assertSame(one, LiveGame.onDark(one));
        assertNull(LiveGame.appCrest(c, URL + "631")); // Maccabi Tel Aviv: still from 365scores
        assertNull(LiveGame.appCrest(c, null));
    }

    /** The width and the height of what is drawn, without the empty edges. */
    private static int[] ink(Bitmap b) {
        int l = b.getWidth(), t = b.getHeight(), r = 0, m = 0;
        for (int y = 0; y < b.getHeight(); y++) for (int x = 0; x < b.getWidth(); x++) if ((b.getPixel(x, y) >>> 24) > 40) {
            l = Math.min(l, x); r = Math.max(r, x + 1); t = Math.min(t, y); m = Math.max(m, y + 1);
        }
        return new int[] {r - l, m - t};
    }
}
