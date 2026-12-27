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
 * and the countdown, which tick by themselves, are live text, in the phone's own font. Day and night colours follow the phone (values-night).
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

    private static final long HOUR = 3_600_000L, DAY = 24 * HOUR;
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

    WidgetArt(Context c, int kind) {
        this.c = c;
        this.kind = kind;
        v = new RemoteViews(c.getPackageName(), LAYOUTS[design(c)][kind]);
    }

    // ---------- the design chosen in the app ----------

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("hpj-ui", Context.MODE_PRIVATE);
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

    // ---------- the widget for one size ----------

    /** Portrait: the narrowest width and the tallest height the launcher reports; lying down: the widest and the lowest. */
    static float[] size(Bundle o, boolean land, int kind) {
        float w = o == null ? 0 : o.getInt(land ? android.appwidget.AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH : android.appwidget.AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH);
        float h = o == null ? 0 : o.getInt(land ? android.appwidget.AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT : android.appwidget.AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT);
        return w < 100 || h < 30 ? BASE[kind].clone() : new float[] {w, h};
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
        v.setOnClickPendingIntent(R.id.n_root, LiveGame.open(c, d == null ? 0 : d.t));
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
        crest(R.id.n_ac_opp, d.meHome ? cr[1] : cr[0], d.meHome ? d.away : d.home);
        Calendar t = Calendar.getInstance(IL);
        t.setTimeInMillis(d.t);
        String wd = "יום " + DAY_LETTER[t.get(Calendar.DAY_OF_WEEK) - 1];
        String dm = String.format(Locale.ROOT, "%d.%d", t.get(Calendar.DAY_OF_MONTH), t.get(Calendar.MONTH) + 1);
        String hm = String.format(Locale.ROOT, "%02d:%02d", t.get(Calendar.HOUR_OF_DAY), t.get(Calendar.MINUTE));
        text(R.id.n_name, d.meHome ? d.away : d.home);
        text(R.id.n_cs, comp);
        text(R.id.n_day, wd + " · " + dm);
        text(R.id.n_wd, wd);
        num(R.id.n_dm, dm);
        num(R.id.n_time, hm);
        text(R.id.n_when, wd + " · " + dm + " · " + hm);
        text(R.id.n_all, (comp.isEmpty() ? "" : comp + " · ") + wd + " " + dm + " · " + hm);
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
     * Scales the filled layout to w × h (dp), draws its texts, and makes smaller what would not fit. The layout is laid
     * out here, off the screen, exactly as the launcher will lay it out: first as written (its sizes are the base
     * sizes), then scaled.
     */
    void fit(float w, float h) {
        try {
            float px = density();
            k = Math.max(0.35f, Math.min(Math.min(w / BASE[kind][0], h / BASE[kind][1]), 2.2f));
            scale(lay(w, h), k, true);
            // a very wide row (lying down): its content stays together in the middle
            int side = kind == ROW ? Math.max(0, Math.round((w - BASE[ROW][0] * k * 1.3f) / 2 * px)) : 0;
            if (kind == ROW) v.setViewPadding(R.id.n_in, side, 0, side, 0);
            View r = lay(w, h);
            if (strip != null && kind != ROW && spread(r)) r = lay(w, h);
            clock(r);
            count(r);
            shrink(r);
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
        int left = h - LiveStrip.height(c, design(c), strip, w, h);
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
        if (w <= 0 || h <= 0) return;
        Bitmap day = LiveStrip.draw(c, ds, strip, crests, w, h, false);
        if (ds == 3) v.setIcon(R.id.n_live, "setImageIcon", android.graphics.drawable.Icon.createWithBitmap(day), android.graphics.drawable.Icon.createWithBitmap(LiveStrip.draw(c, ds, strip, crests, w, h, true)));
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
                if (p.getMarginStart() != 0) v.setViewLayoutMargin(id, RemoteViews.MARGIN_START, p.getMarginStart() * k, PX);
                if (p.getMarginEnd() != 0) v.setViewLayoutMargin(id, RemoteViews.MARGIN_END, p.getMarginEnd() * k, PX);
                if (p.topMargin != 0) v.setViewLayoutMargin(id, RemoteViews.MARGIN_TOP, p.topMargin * k, PX);
                if (p.bottomMargin != 0) v.setViewLayoutMargin(id, RemoteViews.MARGIN_BOTTOM, p.bottomMargin * k, PX);
            }
            if ((x.getPaddingLeft() | x.getPaddingTop() | x.getPaddingRight() | x.getPaddingBottom()) != 0)
                v.setViewPadding(id, Math.round(x.getPaddingLeft() * k), Math.round(x.getPaddingTop() * k), Math.round(x.getPaddingRight() * k), Math.round(x.getPaddingBottom() * k));
            if (x instanceof TextView) digits((TextView) x, ((TextView) x).getTextSize() * k);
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

    /** The clock is made smaller until it and the seconds beside it have all the room they need. */
    private void clock(View root) {
        View s = root.findViewById(R.id.c_sec), x = root.findViewById(R.id.c_time);
        if (!(x instanceof TextView) || !(s instanceof TextView)) return;
        TextView t = (TextView) x;
        float size = t.getTextSize(), was = size;
        View row = (View) t.getParent().getParent(); // the clock is in a box of its own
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
        float sec = Math.max(p.width, ((TextView) s).getPaint().measureText("00")) + p.getMarginStart() + p.getMarginEnd();
        float room = wide.getWidth() - pad - others - sec;
        while (size > was * 0.4f && t.getPaint().measureText("00:00") * 1.02f > room) t.setTextSize(PX, size *= 0.98f);
        if (size < was) digits(t, size);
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
        TextView d = root.findViewById(ids[0]);
        if (d == null || root.findViewById(R.id.n_count).getVisibility() != View.VISIBLE) return;
        float room = ((View) d.getParent()).getWidth() * 0.88f, two = d.getPaint().measureText("00");
        if (room <= 0 || two <= room) return;
        for (int id : ids) {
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
        x.setText(s);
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
        if (t.getMaxLines() == 1) return Math.ceil(t.getPaint().measureText(s)) <= room;
        for (String word : s.split("[ \n]")) if (t.getPaint().measureText(word) > room) return false; // no word is broken in two
        Layout l = android.text.StaticLayout.Builder.obtain(s, 0, s.length(), t.getPaint(), room).build();
        return l.getLineCount() <= t.getMaxLines();
    }
}
