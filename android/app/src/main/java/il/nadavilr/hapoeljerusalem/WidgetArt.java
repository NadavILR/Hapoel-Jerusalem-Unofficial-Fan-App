package il.nadavilr.hapoeljerusalem;

import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.os.Bundle;
import android.os.SystemClock;
import android.text.Layout;
import android.util.TypedValue;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Chronometer;
import android.widget.FrameLayout;
import android.widget.RemoteViews;
import android.widget.TextClock;
import android.widget.TextView;
import java.util.Calendar;
import java.util.Locale;
import java.util.TimeZone;

/**
 * The look of the two home-screen widgets that take the app's design (DesignGameWidget, DesignClockWidget): every design of the app (classic, flat, sticker album, studio) has its own
 * layouts, and the widgets take the design that is chosen in the app. The layouts are written by scripts/gen-widgets.py
 * for one base size; here they are filled with the game, scaled to the widget's real size, and any text that would not
 * fit (a long team name) is made smaller – nothing is ever cut. Day and night colours follow the phone (values-night).
 */
final class WidgetArt {

    /** The kinds of layout: the one-row game widget, the clock, and the clock when it is narrow (three or four columns). */
    static final int ROW = 0, CLOCK = 1, CLOCK_SMALL = 2;
    /** The base size (dp) each kind is drawn for – as in scripts/gen-widgets.py. */
    private static final float[][] BASE = {{362, 88}, {362, 195}, {230, 195}};
    /** Narrower than this (width : height) the clock takes its small layout. */
    private static final float NARROW = 1.7f;

    private static final String[] DESIGNS = {"classic", "flat", "album", "studio"};
    private static final int[][] LAYOUTS = {
        {R.layout.w_classic_row, R.layout.w_classic_clock, R.layout.w_classic_clock_s},
        {R.layout.w_flat_row, R.layout.w_flat_clock, R.layout.w_flat_clock_s},
        {R.layout.w_album_row, R.layout.w_album_clock, R.layout.w_album_clock_s},
        {R.layout.w_studio_row, R.layout.w_studio_clock, R.layout.w_studio_clock_s}};

    private static final long HOUR = 3_600_000L, DAY = 24 * HOUR;
    private static final TimeZone IL = TimeZone.getTimeZone("Asia/Jerusalem");
    private static final String[] DAY_LETTER = {"א'", "ב'", "ג'", "ד'", "ה'", "ו'", "ש'"};
    private static final String RLM = "\u200F";
    private static final int DP = TypedValue.COMPLEX_UNIT_DIP, PX = TypedValue.COMPLEX_UNIT_PX;

    private WidgetArt() { }

    // ---------- the design chosen in the app ----------

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("hpj-ui", Context.MODE_PRIVATE);
    }

    static int design(Context c) {
        String d = prefs(c).getString("design", DESIGNS[0]);
        for (int i = 0; i < DESIGNS.length; i++) if (DESIGNS[i].equals(d)) return i;
        return 0;
    }

    /** From the app: the design that is on. True when it changed (the widgets are then redrawn). */
    static boolean setDesign(Context c, String d) {
        if (d == null || d.equals(prefs(c).getString("design", DESIGNS[0]))) return false;
        prefs(c).edit().putString("design", d).apply();
        return true;
    }

    // ---------- the widget for one size ----------

    /** Portrait: the narrowest width and the tallest height the launcher reports; lying down: the widest and the lowest. */
    static float[] size(Bundle o, boolean land, int kind) {
        float w = o == null ? 0 : o.getInt(land ? android.appwidget.AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH : android.appwidget.AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH);
        float h = o == null ? 0 : o.getInt(land ? android.appwidget.AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT : android.appwidget.AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT);
        return w < 100 || h < 30 ? BASE[kind].clone() : new float[] {w, h};
    }

    static int clockKind(float w, float h) { return w / h < NARROW ? CLOCK_SMALL : CLOCK; }

    static RemoteViews create(Context c, int design, int kind) {
        return new RemoteViews(c.getPackageName(), LAYOUTS[design][kind]);
    }

    /**
     * The game's part, the same in both widgets: the countdown, the live score, "the game started" or "no games".
     * Every visibility is set on every redraw – the launcher applies a redraw onto the views it already shows.
     */
    static void game(Context c, RemoteViews v, NextGameWidget.Model d, Bitmap[] cr) {
        boolean live = d != null && d.live, started = d != null && d.started && !live, count = d != null && !live && !started;
        show(v, R.id.n_none, d == null);
        show(v, R.id.n_live, live);
        show(v, R.id.n_next, d != null && !live);
        show(v, R.id.n_count, count);
        show(v, R.id.n_plate, count);
        show(v, R.id.n_msg, started);
        v.setOnClickPendingIntent(R.id.n_root, LiveGame.open(c, d == null ? 0 : d.t));
        if (d == null) return;
        String[] cs = compStage(d.comp);
        if (cs[0].isEmpty()) for (int i = 0; i < ClockWidget.COMP.length; i += 2) if (ClockWidget.COMP[i].equals(d.code)) cs[0] = ClockWidget.COMP[i + 1];
        String comp = cs[1].isEmpty() ? cs[0] : cs[0] + " · " + cs[1];
        if (live) {
            crest(v, R.id.n_lhc, cr[0], d.home);
            crest(v, R.id.n_lac, cr[1], d.away);
            v.setTextViewText(R.id.n_hs, String.valueOf(d.hs));
            v.setTextViewText(R.id.n_as, String.valueOf(d.as));
            v.setTextViewText(R.id.n_hn, RLM + d.home);
            v.setTextViewText(R.id.n_an, RLM + d.away);
            text(v, R.id.n_lcomp, cs[0]);
            text(v, R.id.n_q, d.status);
            v.setTextViewText(R.id.n_ck, d.clock);
            show(v, R.id.n_ck, !d.clock.isEmpty());
            return;
        }
        crest(v, R.id.n_hc, cr[0], d.home);
        crest(v, R.id.n_ac, cr[1], d.away);
        crest(v, R.id.n_ac_opp, d.meHome ? cr[1] : cr[0], d.meHome ? d.away : d.home);
        Calendar t = Calendar.getInstance(IL);
        t.setTimeInMillis(d.t);
        String wd = "יום " + DAY_LETTER[t.get(Calendar.DAY_OF_WEEK) - 1];
        String dm = String.format(Locale.ROOT, "%d.%d", t.get(Calendar.DAY_OF_MONTH), t.get(Calendar.MONTH) + 1);
        String hm = String.format(Locale.ROOT, "%02d:%02d", t.get(Calendar.HOUR_OF_DAY), t.get(Calendar.MINUTE));
        text(v, R.id.n_name, d.meHome ? d.away : d.home);
        text(v, R.id.n_cs, comp);
        text(v, R.id.n_day, wd + " · " + dm);
        text(v, R.id.n_wd, wd);
        v.setTextViewText(R.id.n_dm, dm);
        v.setTextViewText(R.id.n_time, hm);
        text(v, R.id.n_when, wd + " · " + dm + " · " + hm);
        text(v, R.id.n_all, (comp.isEmpty() ? "" : comp + " · ") + wd + " " + dm + " · " + hm);
        if (!count) return;
        // days and hours are set here (redrawn when the hour turns); minutes and seconds: one ticking "MM:SS" in both
        // places, each cropped to its own two digits
        long left = Math.max(0, d.t - System.currentTimeMillis()), base = SystemClock.elapsedRealtime() + left % HOUR;
        v.setTextViewText(R.id.n_dd, String.format(Locale.US, "%02d", left / DAY));
        v.setTextViewText(R.id.n_hh, String.format(Locale.US, "%02d", left % DAY / HOUR));
        for (int id : new int[] {R.id.n_mm, R.id.n_ss}) {
            v.setChronometer(id, base, null, true);
            v.setChronometerCountDown(id, true);
        }
    }

    private static void show(RemoteViews v, int id, boolean on) { v.setViewVisibility(id, on ? View.VISIBLE : View.GONE); }

    private static void text(RemoteViews v, int id, String s) {
        v.setTextViewText(id, s.isEmpty() ? "" : RLM + s);
        show(v, id, !s.isEmpty());
    }

    private static void crest(RemoteViews v, int id, Bitmap b, String name) {
        if (b != null) v.setImageViewBitmap(id, b); else v.setImageViewResource(id, android.R.color.transparent);
        v.setContentDescription(id, name);
    }

    /** "ליגת ווינר, מחזור 7" → {"ליגת ווינר", "מחזור 7"}; "יורוקאפ – בית א', מחזור 10" → {"יורוקאפ", "מחזור 10"}. */
    static String[] compStage(String l) {
        l = l == null ? "" : l.trim();
        if (l.isEmpty()) return new String[] {"", ""};
        String[] p = l.split("\\s*(,|–| - )\\s*");
        String c0 = p[0].trim(), last = p.length > 1 ? p[p.length - 1].trim() : "";
        return new String[] {c0, last.equals(c0) ? "" : last};
    }

    // ---------- fitting to the widget's real size ----------

    /**
     * Scales the filled layout to w × h (dp) and makes long texts smaller. The layout is laid out here, off the screen,
     * exactly as the launcher will lay it out: first as written (its sizes are the base sizes), then scaled.
     */
    static void fit(Context c, RemoteViews v, int kind, float w, float h) {
        try {
            float k = Math.min(w / BASE[kind][0], h / BASE[kind][1]);
            View base = lay(c, v, w, h);
            scale(v, base, Math.max(0.35f, Math.min(k, 2.2f)), c.getResources().getDisplayMetrics().density, true);
            // a very wide row (lying down): its content stays together in the middle
            float px = c.getResources().getDisplayMetrics().density, spare = kind == ROW ? w - BASE[ROW][0] * k * 1.3f : 0;
            int side = Math.max(0, Math.round(spare / 2 * px));
            if (kind == ROW) v.setViewPadding(R.id.n_in, side, 0, side, 0);
            shrink(v, lay(c, v, w, h));
        } catch (Exception e) {
            android.util.Log.w("HPJ", "widget fit", e); // as written, at its base size
        }
    }

    private static View lay(Context c, RemoteViews v, float w, float h) {
        float px = c.getResources().getDisplayMetrics().density;
        int pw = Math.round(w * px), ph = Math.round(h * px);
        FrameLayout host = new FrameLayout(c);
        View r = v.apply(c, host);
        host.addView(r, new FrameLayout.LayoutParams(pw, ph));
        host.measure(View.MeasureSpec.makeMeasureSpec(pw, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(ph, View.MeasureSpec.EXACTLY));
        host.layout(0, 0, pw, ph);
        return r;
    }

    private static void scale(RemoteViews v, View x, float k, float px, boolean root) {
        int id = x.getId();
        if (id != View.NO_ID) {
            ViewGroup.MarginLayoutParams p = (ViewGroup.MarginLayoutParams) x.getLayoutParams();
            if (!root) {
                // a hairline stays at least one pixel
                if (p.width > 0) v.setViewLayoutWidth(id, Math.max(1, p.width * k), PX);
                if (p.height > 0) v.setViewLayoutHeight(id, Math.max(1, p.height * k), PX);
                if (p.getMarginStart() != 0) v.setViewLayoutMargin(id, RemoteViews.MARGIN_START, p.getMarginStart() * k, PX);
                if (p.getMarginEnd() != 0) v.setViewLayoutMargin(id, RemoteViews.MARGIN_END, p.getMarginEnd() * k, PX);
                if (p.topMargin != 0) v.setViewLayoutMargin(id, RemoteViews.MARGIN_TOP, p.topMargin * k, PX);
                if (p.bottomMargin != 0) v.setViewLayoutMargin(id, RemoteViews.MARGIN_BOTTOM, p.bottomMargin * k, PX);
            }
            if ((x.getPaddingLeft() | x.getPaddingTop() | x.getPaddingRight() | x.getPaddingBottom()) != 0)
                v.setViewPadding(id, Math.round(x.getPaddingLeft() * k), Math.round(x.getPaddingTop() * k), Math.round(x.getPaddingRight() * k), Math.round(x.getPaddingBottom() * k));
            if (x instanceof TextView) v.setTextViewTextSize(id, DP, ((TextView) x).getTextSize() / px * k);
            if (x instanceof Chronometer) {
                // the crop: exactly two digits of the font, less a little of their own empty side (no sliver of the ":")
                android.graphics.Paint q = new android.graphics.Paint(((TextView) x).getPaint());
                q.setTextSize(((TextView) x).getTextSize() * k);
                float two = q.measureText("00");
                v.setViewLayoutWidth(id == R.id.n_mm ? R.id.n_mmc : R.id.n_ssc, (float) Math.floor(two - Math.max(1f, two * 0.02f)), PX);
            }
        }
        if (x instanceof ViewGroup) for (int i = 0; i < ((ViewGroup) x).getChildCount(); i++) scale(v, ((ViewGroup) x).getChildAt(i), k, px, false);
    }

    /** Texts that are wider than their place, or take more lines than they may: a smaller size. */
    private static void shrink(RemoteViews v, View x) {
        if (x.getVisibility() != View.VISIBLE) return;
        if (x instanceof ViewGroup) for (int i = 0; i < ((ViewGroup) x).getChildCount(); i++) shrink(v, ((ViewGroup) x).getChildAt(i));
        if (!(x instanceof TextView) || x instanceof Chronometer || x instanceof TextClock || x.getId() == View.NO_ID) return;
        TextView t = (TextView) x;
        float size = t.getTextSize(), was = size;
        int room = t.getWidth() - t.getPaddingLeft() - t.getPaddingRight();
        if (room <= 0 || t.getText().length() == 0) return;
        while (size > was * 0.45f && !fits(t, room)) t.setTextSize(PX, size *= 0.97f);
        if (size < was) v.setTextViewTextSize(x.getId(), PX, size);
    }

    private static boolean fits(TextView t, int room) {
        String s = t.getText().toString();
        if (t.getMaxLines() == 1) return t.getPaint().measureText(s) <= room;
        for (String word : s.split("[ \n]")) if (t.getPaint().measureText(word) > room) return false; // no word is broken in two
        Layout l = android.text.StaticLayout.Builder.obtain(s, 0, s.length(), t.getPaint(), room).build();
        return l.getLineCount() <= t.getMaxLines();
    }
}
