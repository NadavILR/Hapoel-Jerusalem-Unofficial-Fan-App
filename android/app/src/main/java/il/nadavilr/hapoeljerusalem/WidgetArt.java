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
 * fit (a long team name) is made smaller – nothing is ever cut. A home screen never loads an app's fonts (it inflates a
 * widget in a restricted context), so the texts are drawn here in the design's fonts and sent as images; only the clock
 * and the countdown, which tick by themselves, are live text, in the phone's own font. Even there the digits are the design's own when the phone lets the app redraw the widget every minute (own()). Day and night colours follow the phone (values-night).
 */
final class WidgetArt {

    /** The kinds of layout: the one-row game widget, the clock, and the clock when it is narrow (three or four columns). */
    static final int ROW = 0, CLOCK = 1, CLOCK_SMALL = 2;
    /** The base size (dp) each kind is drawn for – as in scripts/gen-widgets.py. */
    private static final float[][] BASE = {{362, 88}, {362, 195}, {230, 195}};
    /** Narrower than this (width : height) the clock takes its small layout. */
    private static final float NARROW = 1.7f;

    private static final String[] DESIGNS = {"classic", "flat", "album", "studio"};
    /** Until a design is chosen in the app – as in www/js/core/design.js. */
    private static final int DEFAULT = 3;
    private static final int[][] LAYOUTS = {
        {R.layout.w_classic_row, R.layout.w_classic_clock, R.layout.w_classic_clock_s},
        {R.layout.w_flat_row, R.layout.w_flat_clock, R.layout.w_flat_clock_s},
        {R.layout.w_album_row, R.layout.w_album_clock, R.layout.w_album_clock_s},
        {R.layout.w_studio_row, R.layout.w_studio_clock, R.layout.w_studio_clock_s}};

    /** The same with the design's own digits everywhere, the clock and the countdown included (own()). */
    private static final int[][] OWN = {
        {R.layout.w_classic_row_o, R.layout.w_classic_clock_o, R.layout.w_classic_clock_s_o},
        {R.layout.w_flat_row_o, R.layout.w_flat_clock_o, R.layout.w_flat_clock_s_o},
        {R.layout.w_album_row_o, R.layout.w_album_clock_o, R.layout.w_album_clock_s_o},
        {R.layout.w_studio_row_o, R.layout.w_studio_clock_o, R.layout.w_studio_clock_s_o}};

    private static final int[] DIGITS = {R.font.hpj_num_classic, R.font.hpj_num_classic, R.font.hpj_num_album, R.font.hpj_num_studio};

    private static final long MIN = 60_000L, HOUR = 3_600_000L, DAY = 24 * HOUR;
    private static final TimeZone IL = TimeZone.getTimeZone("Asia/Jerusalem");
    private static final String[] DAY_LETTER = {"א'", "ב'", "ג'", "ד'", "ה'", "ו'", "ש'"};
    private static final String RLM = "\u200F";
    private static final int DP = TypedValue.COMPLEX_UNIT_DIP, PX = TypedValue.COMPLEX_UNIT_PX;

    private final Context c;
    private final int kind;
    /** The widget's size against the layout's base size. */
    private float k = 1;
    final RemoteViews v;
    /** The texts set by the game and the date; every other text is in its view's tag. */
    private final java.util.Map<Integer, String> texts = new java.util.HashMap<>();

    private static final int[] NAMES = {R.id.k_l1, R.id.k_l2, R.id.k_l3, R.id.k_l4, R.id.k_l5};
    private NextGameWidget.Model strip;
    private Bitmap[] crests;
    private final boolean own, studio, en;
    /** The digits that are images, and the wheels of seconds: their size now (px). */
    private final java.util.Map<Integer, Float> sizes = new java.util.LinkedHashMap<>();

    WidgetArt(Context c, int kind) {
        this.c = c;
        this.kind = kind;
        own = own(c);
        studio = design(c) == 3;
        en = En.load(c);
        v = new RemoteViews(c.getPackageName(), (own ? OWN : LAYOUTS)[design(c)][kind]);
        // in English the whole widget is mirrored (every value below is set in both languages: a redraw is applied onto the last one)
        v.setInt(R.id.n_root, "setLayoutDirection", en ? View.LAYOUT_DIRECTION_LTR : View.LAYOUT_DIRECTION_RTL);
    }

    // ---------- the design chosen in the app ----------

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("hpj-ui", Context.MODE_PRIVATE);
    }

    /** The sticker album: its titles are gold on burgundy stickers, by day too. */
    static boolean album(Context c) {
        return DESIGNS[design(c)].equals("album");
    }

    static int design(Context c) {
        String d = prefs(c).getString("design", DESIGNS[DEFAULT]);
        for (int i = 0; i < DESIGNS.length; i++) if (DESIGNS[i].equals(d)) return i;
        return DEFAULT;
    }

    /** From the app: the design that is on. True when it changed (the widgets are then redrawn). */
    static boolean setDesign(Context c, String d) {
        if (d == null || d.equals(prefs(c).getString("design", DESIGNS[DEFAULT]))) return false;
        prefs(c).edit().putString("design", d).apply();
        return true;
    }

    /**
     * Can the widgets show the clock and the countdown in the design's own digits? A home screen has no font of the app, so these are
     * images that the app redraws at every turn of a minute (WidgetTick) – only where Android promises to run it on time:
     * exact alarms, and no battery restriction (which the app asks for on its first run). Otherwise the clock would stand
     * still, so it stays the system's live text (and in studio all the other digits then take that font too, to look the same).
     */
    static boolean own(Context c) {
        android.os.PowerManager p = (android.os.PowerManager) c.getSystemService(Context.POWER_SERVICE);
        android.app.AlarmManager a = (android.app.AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        return p != null && a != null && p.isIgnoringBatteryOptimizations(c.getPackageName()) && a.canScheduleExactAlarms();
    }

    /** The minute that has begun (an alarm may come a moment early). */
    static long minute(long now) { return (now + 500) / MIN * MIN; }

    // ---------- the widget for one size ----------

    /** Portrait: the narrowest width and the tallest height the launcher reports; lying down: the widest and the lowest. */
    static float[] size(Bundle o, boolean land, int kind) {
        float w = o == null ? 0 : o.getInt(land ? android.appwidget.AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH : android.appwidget.AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH);
        float h = o == null ? 0 : o.getInt(land ? android.appwidget.AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT : android.appwidget.AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT);
        if (w < 100 || h < 30) { w = BASE[kind][0]; h = BASE[kind][1]; }
        return new float[] {w, h, land ? 1 : 0};
    }

    static int clockKind(float w, float h) { return w / h < NARROW ? CLOCK_SMALL : CLOCK; }

    /**
     * The game's part, the same in both widgets: the countdown, the live score, "the game started" or "no games".
     * Every visibility is set on every redraw – the launcher applies a redraw onto the views it already shows.
     */
    void game(NextGameWidget.Model d, Bitmap[] cr) {
        boolean live = d != null && d.live, started = d != null && d.started && !live, count = d != null && !live && !started;
        if (kind == CLOCK_SMALL) for (int id : NAMES) show(id, false);
        show(R.id.n_none, d == null);
        show(R.id.n_live, live);
        show(R.id.n_next, d != null && !live);
        show(R.id.n_count, count);
        show(R.id.n_plate, count);
        show(R.id.n_msg, started);
        if (kind == ROW) v.setOnClickPendingIntent(R.id.n_root, LiveGame.tap(c, d == null ? 0 : d.t));
        else LiveGame.clockTaps(c, v, R.id.n_root, R.id.l_titles, R.id.n_box, d == null ? 0 : d.t);
        if (d == null) return;
        String[] cs = compStage(d.comp);
        if (cs[0].isEmpty()) for (int i = 0; i < ClockWidget.COMP.length; i += 2) if (ClockWidget.COMP[i].equals(d.code)) cs[0] = ClockWidget.COMP[i + 1];
        String comp = cs[1].isEmpty() ? cs[0] : cs[0] + " · " + cs[1];
        if (live) {
            // the app's compact score strip, drawn in fit() when its real size is known
            strip = d;
            crests = cr;
            return;
        }
        crest(R.id.n_hc, cr[0], d.home);
        crest(R.id.n_ac, cr[1], d.away);
        if (studio) {
            tile(R.id.n_hc, d.meHome, true);
            tile(R.id.n_ac, !d.meHome, false);
        }
        Calendar t = Calendar.getInstance(IL);
        t.setTimeInMillis(d.t);
        String wd = "יום " + DAY_LETTER[t.get(Calendar.DAY_OF_WEEK) - 1];
        String dm = String.format(Locale.ROOT, "%d.%d", t.get(Calendar.DAY_OF_MONTH), t.get(Calendar.MONTH) + 1);
        String hm = String.format(Locale.ROOT, "%02d:%02d", t.get(Calendar.HOUR_OF_DAY), t.get(Calendar.MINUTE));
        text(R.id.n_name, d.meHome ? d.away : d.home);
        text(R.id.n_cs, comp);
        text(R.id.n_day, wd + " · " + dm);
        num(R.id.n_time, hm);
        text(R.id.n_when, wd + " · " + dm + " · " + hm);
        text(R.id.n_all, (comp.isEmpty() ? "" : comp + " · ") + wd + " " + dm + " · " + hm);
        if (!count) return;
        if (own) {
            down = countdown(d.t, System.currentTimeMillis());
            return;
        }
        // days and hours are set here (redrawn when the hour turns); minutes and seconds: one ticking "MM:SS" in both
        // places, each cropped to its own two digits
        long now = System.currentTimeMillis(), left = NextGameWidget.left(d.t, now), base = NextGameWidget.base(now, left % HOUR);
        v.setTextViewText(R.id.n_dd, String.format(Locale.US, "%02d", left / DAY));
        v.setTextViewText(R.id.n_hh, String.format(Locale.US, "%02d", left % DAY / HOUR));
        for (int id : new int[] {R.id.n_mm, R.id.n_ss}) {
            v.setChronometer(id, base, null, true);
            v.setChronometerCountDown(id, true);
        }
    }

    private static final int[][] DOWN = {{R.id.n_dd, R.id.n_ddw}, {R.id.n_hh, R.id.n_hhw}, {R.id.n_mm, R.id.n_mmw}, {R.id.n_ss, R.id.n_ssw}};
    private String[][] down;

    /**
     * The days, hours, minutes and seconds left, for each second of the phone's clock. At second 0 a whole number of
     * minutes is left ("05:00"), and one second later the minute goes down ("04:59") – so these are wheels too. The
     * widget is redrawn at the turn of the minute and in its middle (WidgetTick): from the middle on, the first 25
     * seconds of the wheels are already the next minute's, so it is right also when the next redraw comes late.
     */
    static String[][] countdown(long t, long now) {
        long at = (t + MIN - 1) / MIN * MIN - minute(now);
        boolean later = (now + 500) % MIN >= MIN / 2;
        String[][] o = new String[4][60];
        for (int s = 0; s < 60; s++) {
            long l = Math.max(0, at - (later && s < 25 ? MIN : 0) - s * 1000L);
            o[0][s] = String.format(Locale.US, "%02d", l / DAY);
            o[1][s] = String.format(Locale.US, "%02d", l % DAY / HOUR);
            o[2][s] = String.format(Locale.US, "%02d", l % HOUR / MIN);
            o[3][s] = String.format(Locale.US, "%02d", (60 - s) % 60);
        }
        return o;
    }

    /** Digits that are an image of their own ("dig|" in the layout). */
    void texts(int id, String s) { texts.put(id, s); }

    void show(int id, boolean on) { v.setViewVisibility(id, on ? View.VISIBLE : View.GONE); }

    /** A Hebrew text; an empty one takes no room. */
    void text(int id, String s) { num(id, s.isEmpty() ? "" : RLM + s); }

    /** A number or a time. */
    void num(int id, String s) {
        texts.put(id, s);
        show(id, !s.isEmpty());
    }

    private void crest(int id, Bitmap b, String name) {
        if (b != null) v.setImageViewBitmap(id, b); else v.setImageViewResource(id, android.R.color.transparent);
        v.setContentDescription(id, En.out(name));
    }

    /** Studio: a crest's tile, Hapoel's in red. Its corners that lie in the widget's own round corners follow them (the game widget: both tiles; the clock: the home team's). */
    private void tile(int id, boolean me, boolean home) {
        tiles.put(id, new boolean[] {me, home});
    }

    /** The crests' tiles: Hapoel's, the home team's. */
    private final java.util.Map<Integer, boolean[]> tiles = new java.util.HashMap<>();

    /**
     * The widget's own round corner (dp), as the phone rounds widgets, and Studio's margin in it at the base size. On a
     * Samsung phone that lies down the home screen shows the widget smaller but rounds it as much as upright, so in the
     * widget's own measure the corner is larger (both measured on the screen).
     */
    private static final float CORNER = 28.5f, CORNER_LAND = 38.5f, MARGIN = 8;
    private boolean land;

    /** From size(): the width, the height, and is it for a phone that lies down. */
    void fit(float[] size) {
        land = size.length > 2 && size[2] > 0 && "samsung".equalsIgnoreCase(android.os.Build.MANUFACTURER) && c.getResources().getConfiguration().smallestScreenWidthDp < 600;
        fit(size[0], size[1]);
    }

    /** The corner of a slab that lies in the widget's own corner: round about the same point, so the margin is the same all along it. */
    private float corner() { return land ? Math.max(25, Math.min(31, CORNER_LAND - MARGIN * k)) : Math.max(16, Math.min(22, CORNER - MARGIN * k)); }

    private int shape(String name) {
        return c.getResources().getIdentifier("ws_" + name + "_" + Math.round(corner()), "drawable", R.class.getPackage().getName());
    }

    /** Once the size is known: every slab in a corner of the widget follows it. */
    private void corners() {
        if (!studio) {
            if (design(c) == 0) {
                int red = land ? R.drawable.wc_red_land : R.drawable.wc_red;
                v.setInt(R.id.n_edge, "setBackgroundResource", land ? R.drawable.wc_edge_land : R.drawable.wc_edge);
                v.setInt(kind == ROW ? R.id.n_card : R.id.n_next, "setBackgroundResource", red);
                if (kind != ROW) v.setInt(R.id.n_none, "setBackgroundResource", red);
                else {
                    v.setInt(R.id.n_c1, "setBackgroundResource", en ? R.drawable.wc_glass_s : land ? R.drawable.wc_glass_l_land : R.drawable.wc_glass_l);
                    v.setInt(R.id.n_c4, "setBackgroundResource", !en ? R.drawable.wc_glass_s : land ? R.drawable.wc_glass_r_land : R.drawable.wc_glass_r);
                }
            } else if (design(c) == 1 && kind != ROW) v.setInt(R.id.n_card, "setBackgroundResource", land ? R.drawable.wf_red_land : R.drawable.wf_red);
            return;
        }
        if (kind == CLOCK) v.setInt(R.id.c_crest, "setBackgroundResource", shape(en ? "red_tl" : "red_tr"));
        if (kind != ROW) {
            boolean small = kind == CLOCK_SMALL; // its countdown goes from side to side
            v.setInt(R.id.n_c1, "setBackgroundResource", en && !small ? R.drawable.ws_slab : shape("slab_l"));
            v.setInt(R.id.n_c4, "setBackgroundResource", en || small ? shape("red_r") : R.drawable.ws_red_s);
        }
        for (java.util.Map.Entry<Integer, boolean[]> x : tiles.entrySet()) tileOf(x.getKey(), x.getValue()[0], x.getValue()[1]);
    }

    private void tileOf(int id, boolean me, boolean home) {
        boolean right = home != en;
        String color = me ? "red" : "white";
        int bg = kind == ROW ? shape(color + (right ? "_rr" : "_ll"))
            : kind == CLOCK && home ? shape(color + (right ? "_r" : "_l"))
            : me ? R.drawable.ws_red_s : R.drawable.ws_white;
        v.setInt(id, "setBackgroundResource", bg);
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
     * Scales the filled layout to w × h (dp), draws its texts, and makes smaller what would not fit. The layout is laid
     * out here, off the screen, exactly as the launcher will lay it out: first as written (its sizes are the base
     * sizes), then scaled.
     */
    private void fit(float w, float h) {
        try {
            float px = density();
            k = Math.max(0.35f, Math.min(Math.min(w / BASE[kind][0], h / BASE[kind][1]), 2.2f));
            corners();
            scale(lay(w, h), k, true);
            // a very wide row (lying down): its content stays together in the middle
            int side = kind == ROW ? Math.max(0, Math.round((w - BASE[ROW][0] * k * 1.3f) / 2 * px)) : 0;
            if (kind == ROW) v.setViewPadding(R.id.n_in, side, 0, side, 0);
            if (land && kind == ROW && design(c) == 2) { // the stickers' square corners stay inside the larger round one
                int in = Math.round(20 * px);
                v.setViewPadding(R.id.n_next, in, 0, in, 0);
            }
            View r = lay(w, h);
            if (strip != null && kind != ROW && spread(r)) r = lay(w, h);
            clock(r);
            count(r);
            shrink(r);
            String[] up = new String[60];
            for (int s = 0; s < 60; s++) up[s] = String.format(Locale.US, "%02d", s);
            wheel(r, R.id.c_sec, R.id.c_secw, up);
            for (int i = 0; down != null && i < 4; i++) wheel(r, DOWN[i][0], DOWN[i][1], down[i]);
            if (strip != null) live(r.findViewById(R.id.n_live));
        } catch (Exception e) {
            android.util.Log.w("HPJ", "widget fit", e); // as written, at its base size
        }
    }

    /** In the clock widget the strip may need less height than its place: what is left goes to the rows above it. */
    private boolean spread(View r) {
        View x = r.findViewById(R.id.n_live), box = r.findViewById(R.id.n_box);
        int w = x.getWidth() - x.getPaddingLeft() - x.getPaddingRight(), h = x.getHeight() - x.getPaddingTop() - x.getPaddingBottom();
        if (w <= 0 || h <= 0) return false;
        int left = h - LiveStrip.height(c, design(c), strip, w, h, studio && !own);
        if (left < 2) return false;
        // the row with the clock takes the rest by itself
        v.setViewLayoutHeight(R.id.n_box, box.getHeight() - left, PX);
        if (kind == CLOCK_SMALL) {
            // room for the names of the titles, which this size has only now
            View titles = r.findViewById(R.id.l_titles), name = r.findViewById(R.id.k_l1);
            float line = ((android.widget.ImageView) name).getDrawable().getIntrinsicHeight() * 1.25f;
            if (left > line * 1.3f) {
                for (int id : NAMES) show(id, true);
                v.setViewLayoutHeight(R.id.l_titles, titles.getHeight() + line + (left - line) * 0.45f, PX);
            }
        }
        return true;
    }

    /** The live score strip, by day and by night (the phone takes the one it needs, also when its mode changes later). */
    private void live(View x) {
        int w = x.getWidth() - x.getPaddingLeft() - x.getPaddingRight(), h = x.getHeight() - x.getPaddingTop() - x.getPaddingBottom(), ds = design(c);
        boolean sys = studio && !own && kind != ROW; // beside a clock in the phone's font
        float corner = studio ? corner() * density() : 0;
        if (w <= 0 || h <= 0) return;
        Bitmap day = LiveStrip.draw(c, ds, strip, crests, w, h, false, sys, corner, kind == ROW);
        if (ds == 3) v.setIcon(R.id.n_live, "setImageIcon", android.graphics.drawable.Icon.createWithBitmap(day), android.graphics.drawable.Icon.createWithBitmap(LiveStrip.draw(c, ds, strip, crests, w, h, true, sys, corner, kind == ROW)));
        else v.setImageViewBitmap(R.id.n_live, day);
        v.setContentDescription(R.id.n_live, LiveStrip.say(strip));
    }

    private float density() { return c.getResources().getDisplayMetrics().density; }

    private View lay(float w, float h) {
        int pw = Math.round(w * density()), ph = Math.round(h * density());
        FrameLayout host = new FrameLayout(c);
        View r = v.apply(c, host);
        // off the screen a TextClock is empty: a time, so that it takes its room (all digits are equally wide)
        for (int id : new int[] {R.id.c_time, R.id.c_sec}) {
            View t = r.findViewById(id);
            if (t instanceof TextClock) ((TextView) t).setText(id == R.id.c_time ? "00:00" : "00");
        }
        host.addView(r, new FrameLayout.LayoutParams(pw, ph));
        lay(host, pw, ph);
        return r;
    }

    private static void lay(View host, int pw, int ph) {
        host.measure(View.MeasureSpec.makeMeasureSpec(pw, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(ph, View.MeasureSpec.EXACTLY));
        host.layout(0, 0, pw, ph);
    }

    private void scale(View x, float k, boolean root) {
        int id = x.getId();
        if (id != View.NO_ID) {
            ViewGroup.MarginLayoutParams p = (ViewGroup.MarginLayoutParams) x.getLayoutParams();
            if (!root) {
                // a hairline stays at least one pixel
                if (p.width > 0) v.setViewLayoutWidth(id, Math.max(1, p.width * k), PX);
                if (p.height > 0) v.setViewLayoutHeight(id, Math.max(1, p.height * k), PX);
                if (id == R.id.n_count) {
                    // its margins follow its own direction, always left to right: they change sides with the widget
                    v.setViewLayoutMargin(id, RemoteViews.MARGIN_START, (en ? p.getMarginEnd() : p.getMarginStart()) * k, PX);
                    v.setViewLayoutMargin(id, RemoteViews.MARGIN_END, (en ? p.getMarginStart() : p.getMarginEnd()) * k, PX);
                } else if (p.getMarginStart() != 0) v.setViewLayoutMargin(id, RemoteViews.MARGIN_START, p.getMarginStart() * k, PX);
                if (id != R.id.n_count && p.getMarginEnd() != 0) v.setViewLayoutMargin(id, RemoteViews.MARGIN_END, p.getMarginEnd() * k, PX);
                if (p.topMargin != 0) v.setViewLayoutMargin(id, RemoteViews.MARGIN_TOP, p.topMargin * k, PX);
                if (p.bottomMargin != 0) v.setViewLayoutMargin(id, RemoteViews.MARGIN_BOTTOM, p.bottomMargin * k, PX);
            }
            if ((x.getPaddingLeft() | x.getPaddingTop() | x.getPaddingRight() | x.getPaddingBottom()) != 0)
                v.setViewPadding(id, Math.round(x.getPaddingLeft() * k), Math.round(x.getPaddingTop() * k), Math.round(x.getPaddingRight() * k), Math.round(x.getPaddingBottom() * k));
            if (x instanceof TextView) digits((TextView) x, ((TextView) x).getTextSize() * k);
            String how = x.getTag() instanceof String ? (String) x.getTag() : "";
            if (how.startsWith("dig|")) {
                String[] part = how.split("\\|", 3);
                if (!texts.containsKey(id)) texts.put(id, part[2]);
                dig(id, Float.parseFloat(part[1]) * density() * k);
            } else if (how.startsWith("wheel|")) sizes.put(id, Float.parseFloat(how.substring(6)) * density() * k);
            Text t = Text.of(x);
            if (t != null) {
                String s = texts.containsKey(id) ? texts.get(id) : t.text;
                if (!s.isEmpty()) draw(id, view(t, s, t.size * density() * k), 0);
            }
        }
        if (x instanceof ViewGroup) for (int i = 0; i < ((ViewGroup) x).getChildCount(); i++) scale(((ViewGroup) x).getChildAt(i), k, false);
    }

    // ---------- live digits: the clock and the countdown, in the phone's font ----------

    /** Their size, without the font's empty room above and below them; minutes and seconds are cropped to two digits. */
    private void digits(TextView t, float size) {
        int id = t.getId();
        t.setTextSize(PX, size);
        v.setTextViewTextSize(id, PX, size);
        if ("digits".equals(t.getTag())) {
            android.graphics.Rect ink = new android.graphics.Rect();
            t.getPaint().getTextBounds("0", 0, 1, ink);
            android.graphics.Paint.FontMetricsInt m = t.getPaint().getFontMetricsInt();
            ViewGroup.MarginLayoutParams p = (ViewGroup.MarginLayoutParams) t.getLayoutParams();
            p.topMargin = Math.min(0, m.ascent - ink.top + 1);
            p.bottomMargin = Math.min(0, ink.bottom - m.descent + 1);
            v.setViewLayoutMargin(id, RemoteViews.MARGIN_TOP, p.topMargin, PX);
            v.setViewLayoutMargin(id, RemoteViews.MARGIN_BOTTOM, p.bottomMargin, PX);
        }
        if (t instanceof Chronometer) {
            // exactly two digits of the font, less a little of their own empty side (no sliver of the ":")
            float two = t.getPaint().measureText("00");
            v.setViewLayoutWidth(id == R.id.n_mm ? R.id.n_mmc : R.id.n_ssc, (float) Math.floor(two - Math.max(1f, two * 0.02f)), PX);
        }
    }

    // ---------- the design's own digits ----------

    private android.graphics.Paint paint(float size) {
        android.graphics.Paint p = new android.graphics.Paint(android.graphics.Paint.ANTI_ALIAS_FLAG);
        p.setTypeface(androidx.core.content.res.ResourcesCompat.getFont(c, DIGITS[design(c)]));
        p.setTextSize(size);
        p.setColor(android.graphics.Color.WHITE); // the layout's tint colours it
        return p;
    }

    /** Digits as an image exactly as high as they are. */
    private void dig(int id, float size) {
        sizes.put(id, size);
        android.graphics.Paint p = paint(size);
        android.graphics.Rect ink = new android.graphics.Rect();
        p.getTextBounds("0", 0, 1, ink);
        String s = texts.get(id);
        android.graphics.Rect all = new android.graphics.Rect();
        if (id == R.id.c_time) p.getTextBounds(s, 0, s.length(), all); // the clock begins exactly at the line of what is under it
        int cut = Math.max(0, all.left);
        Bitmap b = Bitmap.createBitmap(c.getResources().getDisplayMetrics(), (int) Math.ceil(p.measureText(s)) - cut, ink.height() + 2, Bitmap.Config.ARGB_8888);
        new android.graphics.Canvas(b).drawText(s, -cut, 1 - ink.top, p);
        v.setImageViewBitmap(id, b);
        v.setContentDescription(id, s);
    }

    /**
     * The seconds: the sixty numbers stand round a big wheel, which is the second hand of an AnalogClock – so the system
     * itself turns it, a number a second, always by the phone's clock. A window as big as one number shows only the one at
     * the wheel's right side, where it stands straight. {@code num}: what to show at each second.
     */
    private void wheel(View root, int win, int clock, String[] num) {
        if (!own || !sizes.containsKey(win) || root.findViewById(win) == null) return;
        android.graphics.Paint p = paint(sizes.get(win));
        android.graphics.Rect ink = new android.graphics.Rect();
        p.getTextBounds("0", 0, 1, ink);
        p.setTextAlign(android.graphics.Paint.Align.CENTER);
        float two = Math.max(p.measureText("00"), Math.max(p.measureText(num[0]), p.measureText(num[1]))), r = (ink.height() * 1.15f + 6) * 30 / (float) Math.PI; // the next number is out of the window
        int d = 2 * (int) Math.ceil(r + two / 2 + 2);
        Bitmap b = Bitmap.createBitmap(c.getResources().getDisplayMetrics(), d, d, Bitmap.Config.ALPHA_8);
        numbers(new android.graphics.Canvas(b), num, d / 2f, r, (ink.top + ink.bottom) / 2f, p);
        v.setIcon(clock, "setSecondHand", android.graphics.drawable.Icon.createWithBitmap(b));
        v.setViewLayoutWidth(win, (float) Math.ceil(two) + 2, PX);
        v.setViewLayoutHeight(win, ink.height() + 2, PX);
        v.setViewLayoutWidth(clock, d, PX);
        v.setViewLayoutHeight(clock, d, PX);
        v.setViewLayoutMargin(clock, RemoteViews.MARGIN_RIGHT, r, PX); // centred, less this: the wheel's right side is in the middle
    }

    /**
     * The sixty numbers round the wheel. They are drawn as shapes and not as text: text is put on whole pixels, and at each
     * angle of the wheel that moves it another way – so the digits trembled by up to a pixel from one second to the next.
     * {@code p}: aligned to the centre; {@code mid}: the middle of the digits, from their base line.
     */
    static void numbers(android.graphics.Canvas cv, String[] num, float centre, float r, float mid, android.graphics.Paint p) {
        android.graphics.Path one = new android.graphics.Path();
        for (int s = 0; s < 60; s++) {
            p.getTextPath(num[s], 0, num[s].length(), 0, 0, one); // at 0, 0 the shape is the same for every second
            one.offset(centre + r, centre - mid);
            cv.save();
            cv.rotate(-6 * s, centre, centre);
            cv.drawPath(one, p);
            cv.restore();
        }
    }

    /** The clock is made smaller until it and the seconds beside it have all the room they need. */
    private void clock(View root) {
        View s = root.findViewById(R.id.c_sec), x = root.findViewById(R.id.c_time);
        if (x == null || s == null) return;
        if (own) s = (View) s.getParent(); // the wheel's window is in a slab / a sticker
        android.graphics.Paint t = own ? paint(sizes.get(R.id.c_time)) : ((TextView) x).getPaint();
        float size = t.getTextSize(), was = size;
        View row = (View) x.getParent().getParent(); // the clock is in a box of its own
        ViewGroup.MarginLayoutParams p = (ViewGroup.MarginLayoutParams) s.getLayoutParams();
        // the widest the row may be: up to the first parent whose width does not follow its content
        View wide = row;
        int pad = row.getPaddingLeft() + row.getPaddingRight();
        while (wide.getLayoutParams().width == ViewGroup.LayoutParams.WRAP_CONTENT && wide.getParent() instanceof View) {
            wide = (View) wide.getParent();
            pad += wide.getPaddingLeft() + wide.getPaddingRight();
        }
        int others = 0;
        if (wide != row && ((View) row.getParent()) instanceof android.widget.LinearLayout && ((android.widget.LinearLayout) row.getParent()).getOrientation() == android.widget.LinearLayout.HORIZONTAL) {
            // beside other things (the crest and the dates): they keep the room they need
            ViewGroup g = (ViewGroup) row.getParent();
            for (int i = 0; i < g.getChildCount(); i++) if (g.getChildAt(i) != row) others += need(g.getChildAt(i));
        }
        float sec = Math.max(p.width, own ? 0 : ((TextView) s).getPaint().measureText("00")) + p.getMarginStart() + p.getMarginEnd();
        float room = wide.getWidth() - pad - others - sec;
        while (size > was * 0.4f && t.measureText("00:00") * 1.02f > room) t.setTextSize(size *= 0.98f);
        if (size < was && own) dig(R.id.c_time, size);
        else if (size < was) digits((TextView) x, size);
    }

    /** The room a view needs for its content, its margins included. */
    private static int need(View x) {
        ViewGroup.MarginLayoutParams p = (ViewGroup.MarginLayoutParams) x.getLayoutParams();
        int w;
        if (p.width > 0) w = p.width;
        else {
            x.measure(0, 0);
            w = x.getMeasuredWidth();
        }
        return w + p.getMarginStart() + p.getMarginEnd();
    }

    /** The four numbers of the countdown keep a little room at both sides of their boxes – all four at one size. */
    private void count(View root) {
        int[] ids = {R.id.n_dd, R.id.n_hh, R.id.n_mm, R.id.n_ss};
        View d = root.findViewById(ids[0]);
        if (d == null || root.findViewById(R.id.n_count).getVisibility() != View.VISIBLE) return;
        float room = ((View) d.getParent()).getWidth() * 0.88f, two = own ? paint(sizes.get(ids[0])).measureText("00") : ((TextView) d).getPaint().measureText("00");
        if (room <= 0 || two <= room) return;
        for (int id : ids) {
            if (own) {
                sizes.put(id, sizes.get(id) * room / two);
                continue;
            }
            TextView t = root.findViewById(id);
            digits(t, t.getTextSize() * room / two);
        }
    }

    // ---------- texts, drawn here in the design's fonts ----------

    /** How a text is drawn, as gen-widgets.py wrote it in the view's tag: "text|font|size|lines|alignment|the text". */
    private static final class Text {
        String font, text;
        float size;
        int lines;
        boolean center;

        static Text of(View x) {
            if (!(x instanceof android.widget.ImageView) || !(x.getTag() instanceof String) || !((String) x.getTag()).startsWith("text|")) return null;
            String[] p = ((String) x.getTag()).split("\\|", 6);
            Text t = new Text();
            t.font = p[1];
            t.size = Float.parseFloat(p[2]);
            t.lines = Integer.parseInt(p[3]);
            t.center = "c".equals(p[4]);
            t.text = p[5];
            return t;
        }
    }

    private static final Object[][] FONTS = {{"noto_sans_hebrew_regular", R.font.noto_sans_hebrew_regular}, {"noto_sans_hebrew_bold", R.font.noto_sans_hebrew_bold},
        {"hpj_album", R.font.hpj_album}, {"hpj_studio", R.font.hpj_studio}, {"hpj_studio_bold", R.font.hpj_studio_bold},
        {"hpj_num_classic", R.font.hpj_num_classic}, {"hpj_num_album", R.font.hpj_num_album}, {"hpj_num_studio", R.font.hpj_num_studio}};

    private TextView view(Text t, String s, float size) {
        s = En.out(s);
        TextView x = new TextView(c);
        for (Object[] f : FONTS) if (f[0].equals(t.font)) x.setTypeface(androidx.core.content.res.ResourcesCompat.getFont(c, (Integer) f[1]));
        x.setIncludeFontPadding(false);
        x.setTextColor(android.graphics.Color.WHITE); // the layout's tint colours it
        x.setTextSize(PX, size);
        x.setMaxLines(t.lines);
        x.setTextDirection(s.startsWith(RLM) || s.matches("(?s)[\\u0590-\\u05FF].*") ? View.TEXT_DIRECTION_RTL : View.TEXT_DIRECTION_LTR);
        x.setTextAlignment(t.center ? View.TEXT_ALIGNMENT_CENTER : View.TEXT_ALIGNMENT_TEXT_START);
        if (t.lines > 1) {
            x.setLineSpacing(0, 0.86f);
            x.setBreakStrategy(Layout.BREAK_STRATEGY_BALANCED);
        }
        x.setText(studio && !own ? phoneDigits(s, !t.font.equals("hpj_studio")) : s);
        return x;
    }

    /** The digits of a text in the same font as the live clock beside it. */
    private static CharSequence phoneDigits(String s, boolean bold) {
        android.text.SpannableString x = new android.text.SpannableString(s);
        java.util.regex.Matcher m = java.util.regex.Pattern.compile("\\d+(?:[.:]\\d+)*").matcher(s);
        while (m.find()) {
            x.setSpan(new android.text.style.TypefaceSpan(LiveStrip.phone(bold)), m.start(), m.end(), 0);
            x.setSpan(new android.text.style.ScaleXSpan(0.86f), m.start(), m.end(), 0);
            x.setSpan(new android.text.style.RelativeSizeSpan(bold ? 0.95f : 0.92f), m.start(), m.end(), 0);
        }
        return x;
    }

    /** Draws the text into its image; room – the widest it may be (0: as wide as it is). */
    private void draw(int id, TextView x, int room) {
        x.measure(room > 0 ? View.MeasureSpec.makeMeasureSpec(room, View.MeasureSpec.AT_MOST) : 0, 0);
        int w = x.getMeasuredWidth(), h = x.getMeasuredHeight();
        Layout l = x.getLayout();
        if (l != null && l.getLineCount() > 1) {
            // a text on two lines is as wide as its longer line, not as all the room it was given
            float line = 0;
            for (int i = 0; i < l.getLineCount(); i++) line = Math.max(line, l.getLineMax(i));
            w = Math.min(w, (int) Math.ceil(line) + 1);
            x.measure(View.MeasureSpec.makeMeasureSpec(w, View.MeasureSpec.EXACTLY), 0);
            h = x.getMeasuredHeight();
        }
        if (w <= 0 || h <= 0) return;
        x.layout(0, 0, w, h);
        Bitmap b = Bitmap.createBitmap(c.getResources().getDisplayMetrics(), w, h, Bitmap.Config.ARGB_8888);
        x.draw(new android.graphics.Canvas(b));
        v.setImageViewBitmap(id, b);
        v.setContentDescription(id, x.getText());
    }

    /** Texts that are wider than their place: on two lines where they may be, and a smaller size. */
    private void shrink(View x) {
        if (x.getVisibility() != View.VISIBLE) return;
        if (x instanceof ViewGroup) for (int i = 0; i < ((ViewGroup) x).getChildCount(); i++) shrink(((ViewGroup) x).getChildAt(i));
        Text t = Text.of(x);
        if (t == null) return;
        android.graphics.drawable.Drawable d = ((android.widget.ImageView) x).getDrawable();
        int room = x.getWidth() - x.getPaddingLeft() - x.getPaddingRight();
        if (d == null || room <= 0 || d.getIntrinsicWidth() <= room) return;
        String s = texts.containsKey(x.getId()) ? texts.get(x.getId()) : t.text;
        // the size it was drawn at: the base size at this widget's scale
        float size = t.size * density() * k, was = size;
        TextView q = view(t, s, size);
        while (size > was * 0.45f && !fits(q, room)) q.setTextSize(PX, size *= 0.97f);
        draw(x.getId(), q, room);
    }

    private static boolean fits(TextView t, int room) {
        String s = t.getText().toString();
        if (t.getMaxLines() == 1) return Math.ceil(Layout.getDesiredWidth(t.getText(), t.getPaint())) <= room;
        for (String word : s.split("[ \n]")) if (t.getPaint().measureText(word) > room) return false; // no word is broken in two
        Layout l = android.text.StaticLayout.Builder.obtain(s, 0, s.length(), t.getPaint(), room).build();
        return l.getLineCount() <= t.getMaxLines();
    }
}
