package il.nadavilr.hapoeljerusalem;

import static org.junit.Assert.assertTrue;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Rect;
import android.graphics.drawable.BitmapDrawable;
import java.util.Arrays;
import java.util.Locale;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.annotation.Config;
import org.robolectric.annotation.GraphicsMode;

/**
 * The widgets' seconds and countdown in the design's own digits: the same number must stand on the same spot at every
 * second. The wheel is turned here as AnalogClock turns its second hand, and the middle of the ink is measured.
 */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
public class WheelTest {

    /** How far the number moves between the sixty seconds: across and down (px). */
    private static float[] moves(Context c, int font, float size, boolean asText) {
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setTypeface(androidx.core.content.res.ResourcesCompat.getFont(c, font));
        p.setTextSize(size);
        Rect ink = new Rect();
        p.getTextBounds("0", 0, 1, ink);
        p.setTextAlign(Paint.Align.CENTER);
        float two = p.measureText("00"), r = (ink.height() * 1.15f + 6) * 30 / (float) Math.PI, mid = (ink.top + ink.bottom) / 2f;
        int d = 2 * (int) Math.ceil(r + two / 2 + 2), w = (int) Math.ceil(two) + 2, h = ink.height() + 2;
        String[] num = new String[60];
        Arrays.fill(num, "04");
        Bitmap wheel = Bitmap.createBitmap(d, d, Bitmap.Config.ALPHA_8);
        Canvas cv = new Canvas(wheel);
        if (!asText) WidgetArt.numbers(cv, num, d / 2f, r, mid, p);
        else for (int s = 0; s < 60; s++) { // as it was
            cv.save();
            cv.rotate(-6 * s, d / 2f, d / 2f);
            cv.drawText(num[s], d / 2f + r, d / 2f - mid, p);
            cv.restore();
        }
        BitmapDrawable hand = new BitmapDrawable(c.getResources(), wheel);
        hand.setBounds(0, 0, d, d);
        float x0 = 1e9f, x1 = -1e9f, y0 = 1e9f, y1 = -1e9f;
        int[] px = new int[w * h];
        for (int s = 0; s < 60; s++) {
            Bitmap win = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
            Canvas o = new Canvas(win);
            o.translate(Math.round(w / 2f - d / 2f - r), Math.round(h / 2f - d / 2f)); // a view stands on whole pixels
            o.rotate(6 * s, d / 2f, d / 2f);
            hand.draw(o);
            win.getPixels(px, 0, w, 0, 0, w, h);
            double n = 0, x = 0, y = 0;
            for (int i = 0; i < px.length; i++) {
                int a = px[i] >>> 24;
                n += a;
                x += a * (i % w);
                y += a * (i / w);
            }
            assertTrue("nothing at second " + s, n > 0);
            x0 = Math.min(x0, (float) (x / n));
            x1 = Math.max(x1, (float) (x / n));
            y0 = Math.min(y0, (float) (y / n));
            y1 = Math.max(y1, (float) (y / n));
        }
        return new float[] {x1 - x0, y1 - y0};
    }

    @Test public void digitsStandStill() {
        Context c = RuntimeEnvironment.getApplication();
        for (int font : new int[] {R.font.hpj_num_studio, R.font.hpj_num_album, R.font.hpj_num_classic})
            for (float size : new float[] {38, 52.5f, 61, 77}) {
                float[] now = moves(c, font, size, false), was = moves(c, font, size, true);
                String m = String.format(Locale.US, "%s %.1fpx: now %.2f / %.2f, as text %.2f / %.2f", c.getResources().getResourceEntryName(font), size, now[0], now[1], was[0], was[1]);
                System.out.println("WHEEL " + m);
                assertTrue(m, now[0] < 0.2f && now[1] < 0.2f);
            }
    }
}
