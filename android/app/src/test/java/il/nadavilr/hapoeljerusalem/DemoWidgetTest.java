package il.nadavilr.hapoeljerusalem;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;

import android.app.NotificationManager;
import android.appwidget.AppWidgetManager;
import android.content.Context;
import android.graphics.Bitmap;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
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
import org.robolectric.annotation.Config;
import org.robolectric.annotation.GraphicsMode;
import org.robolectric.shadows.ShadowAppWidgetManager;

/** Test mode on the home screen: the widgets show every score of the simulated game, and the countdown again after it. */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34, qualifiers = "w412dp-h915dp-xhdpi")
@GraphicsMode(GraphicsMode.Mode.NATIVE)
public class DemoWidgetTest {
    private static final String[] DESIGNS = {"classic", "flat", "album", "studio"};
    private static final String OPP = "עירוני קרית אתא";
    private Context c;
    private ShadowAppWidgetManager m;
    private int clock, game, clock0, game0;

    @Before public void up() throws Exception {
        c = RuntimeEnvironment.getApplication();
        long zero = System.currentTimeMillis() - android.os.SystemClock.uptimeMillis();
        DemoService.clock = () -> zero + android.os.SystemClock.uptimeMillis();
        LiveScheduler.saveSettings(c, true, null);
        LiveScheduler.save(c, true, new JSONArray().put(new JSONObject().put("t", System.currentTimeMillis() + 2 * 86_400_000L + 3_723_000L).put("c", "league").put("o", OPP).put("l", "ליגת ווינר, מחזור 11").put("h", 1)), null);
        m = Shadows.shadowOf(AppWidgetManager.getInstance(c));
        clock = m.createWidget(DesignClockWidget.class, R.layout.w_classic_clock);
        game = m.createWidget(DesignGameWidget.class, R.layout.w_classic_row);
        clock0 = m.createWidget(ClockWidget.class, R.layout.widget_clock);
        game0 = m.createWidget(NextGameWidget.class, R.layout.widget_row);
        drawn();
    }

    @After public void down() throws Exception {
        DemoService.stop(c);
        drawn();
        DemoService.clock = System::currentTimeMillis;
    }

    /** Waits until every redraw that was asked for is on the home screen. */
    private static void drawn() throws Exception {
        NextGameWidget.ONE.submit(() -> { }).get();
        Shadows.shadowOf(android.os.Looper.getMainLooper()).idle();
    }

    private String strip(int id) {
        View v = m.getViewFor(id).findViewById(R.id.n_live);
        return v == null ? "no strip" : v.getVisibility() != View.VISIBLE ? "hidden" : String.valueOf(v.getContentDescription()).replaceAll("[\u200e\u200f]", "");
    }

    private static void texts(View v, List<String> to) {
        if (v.getVisibility() != View.VISIBLE) return;
        if (v instanceof TextView) to.add(((TextView) v).getText().toString().replaceAll("[\u200e\u200f]", ""));
        if (v.getContentDescription() != null) to.add(v.getContentDescription().toString().replaceAll("[\u200e\u200f]", ""));
        if (v instanceof ViewGroup) for (int i = 0; i < ((ViewGroup) v).getChildCount(); i++) texts(((ViewGroup) v).getChildAt(i), to);
    }

    private String all(int id) {
        List<String> a = new ArrayList<>();
        texts(m.getViewFor(id), a);
        return " " + String.join(" ", a).replaceAll("[–-]", " ") + " ";
    }

    @Test public void widgetsFollowTheTest() throws Exception {
        // with the phone's notifications off as well
        Shadows.shadowOf(c.getSystemService(NotificationManager.class)).setNotificationsEnabled(false);
        java.io.ByteArrayOutputStream o = new java.io.ByteArrayOutputStream();
        try (java.io.InputStream in = getClass().getResourceAsStream("/demo-game.json")) {
            byte[] b = new byte[8192];
            for (int k; (k = in.read(b)) > 0; ) o.write(b, 0, k);
        }
        JSONArray steps = new JSONObject(o.toString("UTF-8")).getJSONArray("overtime");
        JSONObject g = new JSONObject().put("t0", DemoService.clock.getAsLong()).put("every", 4000).put("t", 1798395300000L).put("c", "league").put("comp", "ליגת ווינר, מחזור 11")
            .put("home", new JSONObject().put("name", LiveGame.TEAM)).put("away", new JSONObject().put("name", OPP)).put("steps", steps);
        DemoService.play(c, g);
        DemoService s = Robolectric.buildService(DemoService.class).create().startCommand(0, 1).get();
        int seen = 0;
        for (int i = 0; i < steps.length(); i++) {
            WidgetArt.setDesign(c, DESIGNS[i / 8 % 4]); // the design is changed in the middle of the game too
            Shadows.shadowOf(s.handler.getLooper()).idleFor(Duration.ofMillis(i == 0 ? 500 : 4000));
            drawn();
            JSONArray x = steps.getJSONArray(i);
            if (x.getInt(6) == 1) break;
            String want = LiveGame.TEAM + " " + x.getInt(3) + ", " + OPP + " " + x.getInt(4) + ", " + x.getString(0) + (x.getString(1).isEmpty() ? "" : " " + x.getString(1));
            assertEquals("clock, step " + i, want, strip(clock));
            assertEquals("game, step " + i, want, strip(game));
            for (int id : new int[] {clock0, game0}) for (int k = 3; k < 5; k++)
                assertTrue("original " + (id == clock0 ? "clock" : "game") + ", step " + i + ": " + x.getInt(k) + " in " + all(id), all(id).contains(" " + x.getInt(k) + " "));
            seen++;
        }
        assertTrue("steps " + seen, seen > 80);
        assertEquals("hidden", strip(clock));
        assertEquals("hidden", strip(game));
        assertEquals(View.VISIBLE, m.getViewFor(clock).findViewById(R.id.n_count).getVisibility());
        assertEquals(View.VISIBLE, m.getViewFor(game).findViewById(R.id.n_count).getVisibility());
    }

    /** A home screen applies each redraw onto the views it already shows: nothing of one state may stay in the next. */
    @Test public void nothingStaysFromTheLastState() throws Exception {
        LiveGame x = new LiveGame();
        x.t = 1798395300000L;
        x.homeName = LiveGame.TEAM;
        x.awayName = OPP;
        x.comp = "ליגת ווינר, מחזור 11";
        x.meHome = true;
        x.status = "הארכה 2";
        x.clock = "04:59";
        x.hs = 112;
        x.as = 108;
        List<String> bad = new ArrayList<>();
        for (String d : DESIGNS) {
            WidgetArt.setDesign(c, d);
            for (int kind : new int[] {WidgetArt.CLOCK, WidgetArt.CLOCK_SMALL, WidgetArt.ROW}) {
                float[] size = kind == WidgetArt.CLOCK ? new float[] {362, 195} : kind == WidgetArt.CLOCK_SMALL ? new float[] {215, 195} : new float[] {362, 88};
                NextGameWidget.clearLive(c);
                drawn();
                NextGameWidget.Model count = NextGameWidget.model(c);
                NextGameWidget.live(c, x);
                drawn();
                NextGameWidget.Model live = NextGameWidget.model(c);
                long now = System.currentTimeMillis();
                View host = rv(kind, now, count, size).apply(c, null);
                rv(kind, now, live, size).reapply(c, host);
                if (!same(host, rv(kind, now, live, size).apply(c, null), size)) bad.add(d + " " + kind + " countdown to live");
                rv(kind, now, count, size).reapply(c, host);
                if (!same(host, rv(kind, now, count, size).apply(c, null), size)) bad.add(d + " " + kind + " live to countdown");
            }
        }
        NextGameWidget.clearLive(c);
        assertTrue(bad.toString(), bad.isEmpty());
    }

    private android.widget.RemoteViews rv(int kind, long now, NextGameWidget.Model d, float[] size) {
        Bitmap[] cr = NextGameWidget.crests(c, d);
        return kind == WidgetArt.ROW ? DesignGameWidget.row(c, d, cr, size) : DesignClockWidget.clock(c, now, d, cr, size);
    }

    /** The two look the same: where every visible view is (the ticking digits themselves are left out). */
    private boolean same(View a, View b, float[] size) {
        return places(a, size).equals(places(b, size));
    }

    private String places(View v, float[] size) {
        float px = c.getResources().getDisplayMetrics().density;
        int w = Math.round(size[0] * px), h = Math.round(size[1] * px);
        v.measure(View.MeasureSpec.makeMeasureSpec(w, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(h, View.MeasureSpec.EXACTLY));
        v.layout(0, 0, w, h);
        StringBuilder s = new StringBuilder();
        places(v, s);
        return s.toString();
    }

    private void places(View v, StringBuilder s) {
        if (v.getVisibility() != View.VISIBLE) return;
        s.append(v.getId()).append(' ').append(v.getLeft()).append(',').append(v.getTop()).append(',').append(v.getRight()).append(',').append(v.getBottom()).append('\n');
        if (v instanceof ViewGroup) for (int i = 0; i < ((ViewGroup) v).getChildCount(); i++) places(((ViewGroup) v).getChildAt(i), s);
    }
}
