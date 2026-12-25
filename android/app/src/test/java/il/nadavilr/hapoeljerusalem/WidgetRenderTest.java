package il.nadavilr.hapoeljerusalem;

import static org.junit.Assert.assertTrue;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Rect;
import android.text.Layout;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Chronometer;
import android.widget.FrameLayout;
import android.widget.RemoteViews;
import android.widget.TextView;
import org.robolectric.RuntimeEnvironment;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.annotation.Config;
import org.robolectric.annotation.GraphicsMode;

/**
 * Renders the two home-screen widgets that take the app's design, in each of the designs, by day and by night, in every state (countdown, started, no game, live with a clock, at a break, in
 * overtime, three-digit scores), with short and long names, at every size the launcher can give them – and fails if
 * any text is cut: ellipsized, wider or taller than its view, or outside the widget. The renders are written to
 * build/widget-renders for a look.
 */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34, qualifiers = "w412dp-h915dp-xhdpi")
@GraphicsMode(GraphicsMode.Mode.NATIVE)
public abstract class WidgetRenderTest {

    private static final String OPP_URL = "https://example.invalid/opp.png";
    private final List<String> problems = new ArrayList<>();
    private Context c;
    private File out;

    private static final String[][] TEAMS = {{"מכבי אשדוד", "ליגת ווינר, מחזור 7"}, {"צדביטה אולימפיה בלגרד", "יורוקאפ – בית א', מחזור 10"},
        {"עירוני נס ציונה", "גביע ווינר – חצי גמר"}};

    private static final String[] DESIGNS = {"classic", "flat", "album", "studio"};
    // clock widget: 5×2, 4×2, 3×2, bigger and shorter; next-game widget: 5×1, 4×1, bigger, low, and lying down
    private static final int[][] CLOCK = {{362, 195}, {290, 195}, {215, 195}, {440, 240}, {362, 170}, {300, 160}, {215, 150}, {180, 110}, {800, 180}};
    private static final int[][] ROW = {{362, 88}, {290, 88}, {250, 70}, {440, 100}, {362, 60}, {700, 60}, {600, 50}, {800, 72}};
    // live: a quarter with a clock, a break, overtime with three-digit scores
    private static final String[][] LIVE = {{"רבע 3", "04:12", "47", "41"}, {"מחצית", "", "38", "40"}, {"הארכה 2", "04:59", "112", "108"}, {"סיום רבע 1", "", "9", "100"}};

    // one class for each design, so that they can run at the same time
    public static class Classic extends WidgetRenderTest { @Test public void classic() throws Exception { design("classic"); } }
    public static class Flat extends WidgetRenderTest { @Test public void flat() throws Exception { design("flat"); } }
    public static class Album extends WidgetRenderTest { @Test public void album() throws Exception { design("album"); } }
    public static class Studio extends WidgetRenderTest { @Test public void studio() throws Exception { design("studio"); } }

    /** Every state, team, side and size of one design, by day; and one of each by night. */
    void design(String design) throws Exception {
        c = RuntimeEnvironment.getApplication();
        out = new File("build/widget-renders");
        out.mkdirs();
        // the opponent's crest, as if it had been downloaded before
        try (InputStream in = getClass().getClassLoader().getResourceAsStream("opp.png")) {
            Bitmap b = BitmapFactory.decodeStream(in);
            File f = new File(c.getFilesDir(), "wcrest2_" + Integer.toHexString(OPP_URL.hashCode()) + ".png");
            try (FileOutputStream o = new FileOutputStream(f)) { b.compress(Bitmap.CompressFormat.PNG, 100, o); }
        }
        WidgetArt.setDesign(c, design);
        for (int night = 0; night < 2; night++) {
            if (night == 1) RuntimeEnvironment.setQualifiers("+night");
            for (int ti = 0; ti < (night == 1 ? 1 : TEAMS.length); ti++) for (int home = night; home < 2; home++) {
                String tag = design + (night == 1 ? "-night" : "") + "-t" + ti + (home == 1 ? "h" : "a");
                both(tag + "-count", model(TEAMS[ti], home == 1, false, null), night == 1 || ti < 2 && home == 1);
                if (ti == 0 && home == 1) both(tag + "-none", null, night == 0);
                if (home == 1) both(tag + "-started", model(TEAMS[ti], true, true, null), ti == 0 && night == 0);
                for (int k = 0; k < (night == 1 ? 1 : LIVE.length); k++) both(tag + "-live" + k, model(TEAMS[ti], home == 1, true, LIVE[k]), night == 1 || ti < 2 && home == 1 && k % 2 == 0);
            }
        }
        assertTrue(problems.size() + " problems\n" + String.join("\n", problems.subList(0, Math.min(40, problems.size()))), problems.isEmpty());
    }

    private void both(String name, NextGameWidget.Model d, boolean save) throws Exception {
        Bitmap[] cr = d == null ? new Bitmap[2] : NextGameWidget.crests(c, d);
        for (int[] s : CLOCK) render(name + "-clock-" + s[0] + "x" + s[1], DesignClockWidget.clock(c, System.currentTimeMillis(), d, cr, new float[] {s[0], s[1]}), s[0], s[1], save);
        for (int[] s : ROW) render(name + "-row-" + s[0] + "x" + s[1], DesignGameWidget.row(c, d, cr, new float[] {s[0], s[1]}), s[0], s[1], save);
    }

    private static NextGameWidget.Model model(String[] team, boolean home, boolean started, String[] live) {
        NextGameWidget.Model d = new NextGameWidget.Model();
        d.t = System.currentTimeMillis() + (started ? -600_000L : 2 * 86_400_000L + 3_723_000L);
        d.meHome = home;
        d.started = started;
        d.live = live != null;
        d.home = home ? LiveGame.TEAM : team[0];
        d.away = home ? team[0] : LiveGame.TEAM;
        d.homeImg = home ? "" : OPP_URL;
        d.awayImg = home ? OPP_URL : "";
        d.comp = team[1];
        if (live != null) { d.status = live[0]; d.clock = live[1]; d.hs = Integer.parseInt(live[2]); d.as = Integer.parseInt(live[3]); }
        return d;
    }

    // ---------- rendering and checking ----------

    private void render(String name, RemoteViews rv, int wDp, int hDp, boolean save) throws Exception {
        float px = c.getResources().getDisplayMetrics().density;
        int w = Math.round(wDp * px), h = Math.round(hDp * px);
        FrameLayout host = new FrameLayout(c);
        View v = rv.apply(homeScreen(c), host);
        clocks(v);
        host.addView(v, new FrameLayout.LayoutParams(w, h));
        host.measure(View.MeasureSpec.makeMeasureSpec(w, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(h, View.MeasureSpec.EXACTLY));
        host.layout(0, 0, w, h);
        if (save) {
            Bitmap b = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
            Canvas cv = new Canvas(b);
            cv.drawColor(Color.rgb(90, 110, 140));
            predraw(v);
            android.graphics.Path clip = new android.graphics.Path(); // the launcher's rounded corners
            clip.addRoundRect(0, 0, w, h, 24 * px, 24 * px, android.graphics.Path.Direction.CW);
            cv.clipPath(clip);
            host.draw(cv);
            try (FileOutputStream o = new FileOutputStream(new File(out, name + ".png"))) { b.compress(Bitmap.CompressFormat.PNG, 100, o); }
        }
        straight(v);
        check(name, v, v, px);
    }

    /** As a home screen inflates a widget: in a restricted context, which never loads the app's fonts. */
    static Context homeScreen(Context c) {
        return new android.content.ContextWrapper(c) {
            @Override public boolean isRestricted() { return true; }
        };
    }

    /** A TextClock shows the time only once it is in a window: a time with wide digits, to check its room. */
    static void clocks(View v) {
        if (v instanceof android.widget.TextClock) ((TextView) v).setText(v.getId() == R.id.c_sec || v.getId() == R.id.k_sec ? "48" : "20:48");
        if (v instanceof ViewGroup) for (int i = 0; i < ((ViewGroup) v).getChildCount(); i++) clocks(((ViewGroup) v).getChildAt(i));
    }

    /** What happens on the screen before a frame is drawn: a single line aligned to its end scrolls into view. */
    static void predraw(View v) {
        if (v instanceof TextView) ((TextView) v).onPreDraw();
        if (v instanceof ViewGroup) for (int i = 0; i < ((ViewGroup) v).getChildCount(); i++) predraw(((ViewGroup) v).getChildAt(i));
    }

    /** The image is drawn already: the tilted stickers are set straight, to measure what is cut. */
    private static void straight(View v) {
        v.setRotation(0);
        if (v instanceof ViewGroup) for (int i = 0; i < ((ViewGroup) v).getChildCount(); i++) straight(((ViewGroup) v).getChildAt(i));
    }

    private void check(String name, View root, View v, float px) {
        if (v.getVisibility() != View.VISIBLE) return;
        if (v instanceof Chronometer) return; // the countdown's minutes / seconds are clipped on purpose to two digits
        if (v instanceof ViewGroup) {
            ViewGroup g = (ViewGroup) v;
            for (int i = 0; i < g.getChildCount(); i++) check(name, root, g.getChildAt(i), px);
        }
        if (v instanceof TextView && "digits".equals(v.getTag())) {
            // live digits: their font's empty room is trimmed, so what matters is that no parent cuts the digits themselves
            TextView t = (TextView) v;
            Rect ink = new Rect(), seen = new Rect();
            t.getPaint().getTextBounds("0", 0, 1, ink);
            Rect at = new Rect();
            ((ViewGroup) v.getRootView()).offsetDescendantRectToMyCoords(v, at);
            int top = at.top + t.getBaseline() + ink.top, bottom = at.top + t.getBaseline() + ink.bottom;
            if (!v.getGlobalVisibleRect(seen) || seen.top > top || seen.bottom < bottom)
                problems.add(name + " " + c.getResources().getResourceEntryName(v.getId()) + ": digits " + top + "-" + bottom + ", seen " + seen.top + "-" + seen.bottom);
        }
        if (v instanceof android.widget.ImageView && v.getTag() instanceof String) {
            // a text drawn as an image: all of it in its view, and its view inside every parent
            android.graphics.drawable.Drawable d = ((android.widget.ImageView) v).getDrawable();
            String what = name + " " + c.getResources().getResourceEntryName(v.getId()) + " \"" + v.getContentDescription() + "\"";
            if (d == null) { problems.add(what + ": not drawn"); return; }
            int w = v.getWidth() - v.getPaddingLeft() - v.getPaddingRight(), h = v.getHeight() - v.getPaddingTop() - v.getPaddingBottom();
            if (d.getIntrinsicWidth() > w + 1 || d.getIntrinsicHeight() > h + 1) problems.add(what + ": " + d.getIntrinsicWidth() + "x" + d.getIntrinsicHeight() + " px in " + w + "x" + h);
            Rect r = new Rect();
            if (!v.getGlobalVisibleRect(r)) problems.add(what + ": not visible");
            else if (r.width() < v.getWidth() - 2 || r.height() < v.getHeight() * 0.8f) problems.add(what + ": cut, " + r.width() + "x" + r.height() + " of " + v.getWidth() + "x" + v.getHeight() + " px");
            return;
        }
        if (!(v instanceof TextView)) return;
        TextView t = (TextView) v;
        CharSequence s = t.getText();
        if (s == null || s.toString().trim().isEmpty()) return;
        String id = v.getId() != View.NO_ID ? c.getResources().getResourceEntryName(v.getId()) : "?";
        String what = name + " " + id + " \"" + s.toString().replace("\n", "⏎").replace("‏", "") + "\"";
        Layout l = t.getLayout();
        if (l == null) { problems.add(what + ": no layout"); return; }
        for (int i = 0; i < l.getLineCount(); i++) if (l.getEllipsisCount(i) > 0) problems.add(what + ": ellipsized");
        int availW = t.getWidth() - t.getTotalPaddingLeft() - t.getTotalPaddingRight();
        int availH = t.getHeight() - t.getTotalPaddingTop() - t.getTotalPaddingBottom();
        float lw = 0;
        for (int i = 0; i < l.getLineCount(); i++) lw = Math.max(lw, l.getLineMax(i));
        if (lw > availW + 1) problems.add(what + ": wider than its view (" + Math.round(lw / px) + " > " + Math.round(availW / px) + " dp)");
        if (l.getHeight() > availH + 1) problems.add(what + ": taller than its view (" + Math.round(l.getHeight() / px) + " > " + Math.round(availH / px) + " dp)");
        if (t.getMaxLines() > 0 && l.getLineCount() > t.getMaxLines()) problems.add(what + ": more lines than allowed");
        // the text's ink (the glyphs themselves, not the view's empty room above and below them) inside the widget and
        // inside every parent – nothing cut off by a smaller parent
        Rect r = new Rect();
        if (!t.getGlobalVisibleRect(r)) { problems.add(what + ": not visible"); return; }
        // the view's position in the same coordinates as getGlobalVisibleRect (the views are not in a window here)
        int[] at = new int[2];
        for (View p = t; p != null; p = p.getParent() instanceof View ? (View) p.getParent() : null) { at[0] += p.getLeft() - p.getScrollX(); at[1] += p.getTop() - p.getScrollY(); }
        for (int i = 0; i < l.getLineCount(); i++) {
            String line = s.subSequence(l.getLineStart(i), l.getLineEnd(i)).toString().replace("\n", "");
            if (line.trim().isEmpty()) continue;
            Rect ink = new Rect();
            t.getPaint().getTextBounds(line, 0, line.length(), ink);
            int top = at[1] + t.getTotalPaddingTop() + l.getLineBaseline(i) + ink.top, bottom = at[1] + t.getTotalPaddingTop() + l.getLineBaseline(i) + ink.bottom;
            if (top < r.top - 1 || bottom > r.bottom + 1) // across: the width check above
                problems.add(what + ": ink cut (" + (r.top - top) + "/" + (bottom - r.bottom) + " px over top/bottom)");
        }
    }
}
