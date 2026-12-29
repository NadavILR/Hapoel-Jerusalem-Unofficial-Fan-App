package il.nadavilr.hapoeljerusalem;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.LinearGradient;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RadialGradient;
import android.graphics.Rect;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.SweepGradient;
import androidx.core.content.res.ResourcesCompat;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * The live score in the widgets that take the app's design: the same strip as the one that comes out of the header on the
 * app's game page (www/css/headscore.css, HeadScore in ui/score.js), drawn as one image. All the numbers here are that
 * file's CSS pixels; the drawing is scaled as a whole, so that everything in it always fits the place it is given.
 * The host is on the right, as in the app in Hebrew.
 */
final class LiveStrip {

    private static final int RED = 0xFFD21919, BURGUNDY = 0xFF96141E, BLACK = 0xFF282828, WHITE = 0xFFFFFFFF;
    private static final String RLM = "\u200F";

    private final Context c;
    private final NextGameWidget.Model d;
    private final Bitmap[] cr;
    private final boolean night;
    /** Studio's digits in the phone's font, as the live clock above them (WidgetArt.own). */
    private boolean sys;
    /** In English the home team is on the left, and the quarters start there. */
    private final boolean en = En.on();
    /** Studio in the clock widget: the lower outer corners follow the widget's own (px; 0: as in the app). */
    private float corner, scale = 1;
    /** Studio in the game widget: the strip fills its place, so that the room round it is even, and both outer corners of each side follow the widget's. */
    private boolean full;
    private final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
    private final float[] parts;
    private Canvas cv;
    private float used;

    private LiveStrip(Context c, NextGameWidget.Model d, Bitmap[] cr, boolean night) {
        this.c = c;
        this.d = d;
        this.cr = cr;
        this.night = night;
        parts = periods(d.status, d.clock);
    }

    /** The strip in a w × h (px) image, in the middle of it. {@code night} matters to studio alone: the others look the same. */
    static Bitmap draw(Context c, int design, NextGameWidget.Model d, Bitmap[] cr, int w, int h, boolean night, boolean sys, float corner, boolean full) {
        Bitmap b = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        LiveStrip s = new LiveStrip(c, d, cr, night);
        s.sys = sys;
        s.corner = corner;
        s.full = full;
        s.paint(design, new Canvas(b), w, h);
        return b;
    }

    /** The height the strip takes in a place of this size: all of it, or less when the place is narrow. */
    static int height(Context c, int design, NextGameWidget.Model d, int w, int h, boolean sys) {
        LiveStrip s = new LiveStrip(c, d, new Bitmap[2], false);
        s.sys = sys;
        s.paint(design, new Canvas(), w, h);
        return (int) Math.ceil(s.used);
    }

    private void paint(int design, Canvas canvas, int w, int h) {
        cv = canvas;
        switch (design) {
            case 1: flat(w, h); break;
            case 2: album(w, h); break;
            case 3: studio(w, h); break;
            default: classic(w, h);
        }
    }

    /** What a screen reader says. */
    static String say(NextGameWidget.Model d) {
        return En.out(RLM + d.home + " " + d.hs + ", " + d.away + " " + d.as + ", " + d.status) + (d.clock.isEmpty() ? "" : " " + d.clock);
    }

    // ---------- how much of the game has passed ----------

    private static final Pattern Q = Pattern.compile("(?:רבע|Q)\\s*(\\d)"), OT = Pattern.compile("(?:הארכה|OT)\\s*(\\d)?"), CLOCK = Pattern.compile("^(\\d+):(\\d+)");

    /** Every quarter / overtime of the game, 0 to 1 (as periods() in ui/score.js). */
    static float[] periods(String status, String clock) {
        String st = status == null ? "" : status;
        Matcher q = Q.matcher(st), o = OT.matcher(st), m = CLOCK.matcher(clock == null ? "" : clock);
        int i = q.find() ? Integer.parseInt(q.group(1)) : o.find() ? 4 + (o.group(1) == null ? 1 : Integer.parseInt(o.group(1))) : 0;
        boolean over = st.contains("סיום") || st.contains("סוף");
        int done = st.contains("מחצית") ? 2 : over ? (i > 0 ? i : 4) : Math.max(0, i - 1);
        float part = i > 0 && !over && m.find() ? 1 - (Integer.parseInt(m.group(1)) * 60 + Integer.parseInt(m.group(2))) / (i > 4 ? 300f : 600f) : 0;
        float[] a = new float[Math.max(4, Math.max(i, done))];
        for (int k = 0; k < a.length; k++) a[k] = k < done ? 1 : k == done ? Math.max(0, Math.min(1, part)) : 0;
        return a;
    }

    private float passed() {
        float t = 0;
        for (float x : parts) t += x;
        return t / parts.length;
    }

    // ---------- the four designs ----------

    /** Places the strip (hh high, at least need wide) in the middle of the image; returns its width. */
    private float place(float w, float h, float need, float hh) {
        float u = Math.min(h / hh, w / need), ww = w / u;
        used = hh * u;
        cv.translate(0, (h - hh * u) / 2);
        cv.scale(u, u);
        scale = u;
        return ww;
    }

    /** Studio: three tiles, Hapoel's in red. */
    private void studio(float w, float h) {
        int num = R.font.hpj_num_studio, txt = R.font.hpj_studio_bold, tile = night ? 0xFF3A3F47 : WHITE, tx = night ? 0xFFF5F5F5 : 0xFF15171A, mu = night ? 0xFFD0D0D0 : 0xFF4A4E55;
        boolean three = Math.max(d.hs, d.as) > 99;
        float g = 4, size = three ? 41 : 46, cs = three ? 33 : 36, pad = three ? 10 : 9, in = pad + cs + 7, digits = digits(num, size), mid = middle(txt, 12.5f, 17, num, 23) + 18, side = in + digits + pad + 1, H = 54;
        float need = 2 * side + mid + 2 * g;
        if (full) {
            // the crest has the same room above, below and beside it: its part of the tile is a square (in a narrow widget the crest is smaller)
            float rest = 2 * (digits + 11) + mid + 2 * g, u0 = Math.min(h / 54, w / need), u = Math.max(u0 * .88f, Math.min(h / 54, (w - 2 * h) / rest));
            H = h / u;
            in = Math.min(H, (w / u - rest) / 2);
            cs = in - 2 * pad;
            side = in + digits + 11;
            need = 2 * side + mid + 2 * g;
        }
        float W = place(w, h, need, H), y = H / 2, inner = full ? pad : 4; // the number: in the middle between the crest and the tile's end
        mid = Math.max(mid, Math.min((W - 2 * g) * 0.31f, W - 2 * g - 2 * side));
        side = (W - mid - 2 * g) / 2;
        for (int i = 0; i < 2; i++) {
            boolean host = i == 0, right = host != en, me = host == d.meHome;
            RectF r = right ? new RectF(W - side, 0, W, H) : new RectF(0, 0, side, H);
            slab(r, 3, Math.max(3, corner / scale), right, me ? RED : tile);
            crest(i, right ? r.right - pad - cs / 2 : r.left + pad + cs / 2, y, cs, night);
            number(score(i), num, size, right ? (r.left + r.right - in + inner) / 2 : (r.left + in - inner + r.right) / 2, y, me ? WHITE : tx);
        }
        RectF m = new RectF(side + g, 0, side + g + mid, H);
        round(m, 3, tile);
        text(m.centerX(), y - 2, txt, 12.5f, 17, num, 23, mu, tx, 3);
        bars(m.left + 10, m.right - 10, y + 19, 3, alpha(tx, .2f), RED);
    }

    /** Sticker album: two foil stickers with the score, and a black one with the clock stuck over them. */
    private void album(float w, float h) {
        int num = R.font.hpj_num_album, txt = R.font.noto_sans_hebrew_bold;
        float digits = digits(num, 31), mid = Math.max(86, middle(txt, 12.5f, 19, num, 21, R.font.hpj_album) + 28), side = 3 + 44 + 8 + digits + 8 + 7;
        float W = place(w, h, 2 * side + mid - 14 + 6, 64), l = 3, rr = W - 3;
        side = (rr - l - mid + 14) / 2;
        float cy = 31;
        for (int i = 0; i < 2; i++) {
            boolean host = i == 0, right = host != en, me = host == d.meHome;
            RectF r = right ? new RectF(rr - side, cy - 26, rr, cy + 26) : new RectF(l, cy - 26, l + side, cy + 26);
            cv.save();
            cv.rotate(right ? -1.5f : 1.5f, r.centerX(), cy);
            p.setShadowLayer(5, 0, 2, 0x52000000);
            round(r, 6, WHITE);
            p.clearShadowLayer();
            r.inset(3, 3);
            Path clip = new Path();
            clip.addRoundRect(r, 3, 3, Path.Direction.CW);
            cv.save();
            cv.clipPath(clip);
            float im = Math.max(42, Math.min(r.height() * 1.35f, r.width() * .46f));
            RectF foil = right ? new RectF(r.right - im, r.top, r.right, r.bottom) : new RectF(r.left, r.top, r.left + im, r.bottom);
            rays(foil, me);
            RectF n = right ? new RectF(r.left, r.top, foil.left, r.bottom) : new RectF(foil.right, r.top, r.right, r.bottom);
            fill(n, me ? RED : BLACK);
            cv.restore();
            crest(i, foil.centerX(), cy, 36, false);
            // the clock's sticker covers 7 px of the number's side
            number(score(i), num, 31, right ? (n.left + 4 + n.right) / 2 : (n.left + n.right - 4) / 2, cy, WHITE);
            cv.restore();
        }
        RectF m = new RectF(W / 2 - mid / 2, cy - 28, W / 2 + mid / 2, cy + 28);
        cv.save();
        cv.rotate(-2, W / 2, cy);
        p.setShadowLayer(7, 0, 3, 0x66000000);
        round(m, 13, WHITE);
        p.clearShadowLayer();
        m.inset(3, 3);
        round(m, 10, BLACK);
        text(W / 2, cy - 4, txt, 12.5f, 19, num, 21, WHITE, WHITE, 3, R.font.hpj_album);
        bars(m.left + 11, m.right - 11, cy + 16, 4, alpha(WHITE, .28f), WHITE);
        cv.restore();
    }

    /** The foil behind a sticker's crest: rays from the middle, and a soft light over them. */
    private void rays(RectF r, boolean me) {
        cv.save();
        cv.clipRect(r);
        fill(r, me ? 0xFFDC2A26 : 0xFFD0D0D0);
        p.setColor(me ? BURGUNDY : 0xFFAEB4BD);
        RectF big = new RectF(r.centerX() - 90, r.centerY() - 90, r.centerX() + 90, r.centerY() + 90);
        for (int a = 0; a < 360; a += 18) cv.drawArc(big, a - 86, 9, true, p);
        p.setShader(new RadialGradient(r.centerX(), r.centerY(), 34, me ? 0xB3FFBEB4 : 0xBFFFFFFF, me ? 0x00FFBEB4 : 0x00FFFFFF, Shader.TileMode.CLAMP));
        cv.drawRect(r, p);
        p.setShader(null);
        cv.restore();
    }

    /** Classic: a red glass capsule, the crests in glass discs, and round the clock a ring that fills up as the game goes on. */
    private void classic(float w, float h) {
        int num = R.font.hpj_num_classic, txt = R.font.noto_sans_hebrew_bold;
        float digits = digits(num, 29), mid = Math.max(86, middle(txt, 11.5f, 15, num, 17) + 32), side = 46 + 6 + digits + 7;
        float W = place(w, h, 2 * side + mid + 8, 54);
        side = (W - 8 - mid) / 2;
        RectF r = new RectF(0, 0, W, 54);
        double a = Math.toRadians(150 - 90);
        float len = (float) (Math.abs(W * Math.sin(Math.toRadians(150))) + Math.abs(54 * Math.cos(Math.toRadians(150)))) / 2, dx = (float) Math.cos(a) * len, dy = (float) Math.sin(a) * len;
        p.setShader(new LinearGradient(W / 2 - dx, 27 - dy, W / 2 + dx, 27 + dy, new int[] {0xFFE0302C, RED, BURGUNDY}, new float[] {0, .45f, 1}, Shader.TileMode.CLAMP));
        cv.drawRoundRect(r, 27, 27, p);
        p.setShader(new LinearGradient(0, 0, 0, 14, 0x73FFFFFF, 0x1FFFFFFF, Shader.TileMode.CLAMP));
        ring(new RectF(.5f, .5f, W - .5f, 53.5f), 26.5f, 1);
        p.setShader(null);
        for (int i = 0; i < 2; i++) {
            boolean host = i == 0, right = host != en;
            float x = right ? W - 4 - 23 : 4 + 23, in = right ? x - 23 : x + 23, out = right ? W / 2 + mid / 2 : W / 2 - mid / 2;
            p.setShader(new RadialGradient(x - 7, 27 - 11.5f, 38, new int[] {0x6BFFFFFF, 0x24FFFFFF}, new float[] {0, .7f}, Shader.TileMode.CLAMP));
            cv.drawCircle(x, 27, 23, p);
            p.setShader(null);
            p.setColor(0x4DFFFFFF);
            ring(new RectF(x - 22.5f, 4.5f, x + 22.5f, 49.5f), 22.5f, 1);
            crest(i, x, 27, 34, true);
            number(score(i), num, 29, (in + out) / 2, 27, WHITE);
        }
        RectF m = new RectF(W / 2 - mid / 2, 4, W / 2 + mid / 2, 50);
        round(m, 23, 0xFF5E0E15);
        SweepGradient s = new SweepGradient(W / 2, 27, new int[] {WHITE, WHITE, 0x47FFFFFF, 0x47FFFFFF}, new float[] {0, passed(), passed(), 1});
        Matrix q = new Matrix();
        q.setRotate(-90, W / 2, 27);
        s.setLocalMatrix(q);
        p.setShader(s);
        m.inset(1.5f, 1.5f);
        ring(m, 21.5f, 3);
        p.setShader(null);
        text(W / 2, 27, txt, 11.5f, 15, num, 17, WHITE, WHITE, 3);
    }

    /** No background: on a flat red card (the widget's own) Hapoel in white, the opponent in burgundy, and a ball that rolls along the game. */
    private void flat(float w, float h) {
        int num = R.font.hpj_num_classic, txt = R.font.noto_sans_hebrew_bold;
        float digits = digits(num, 29), mid = Math.max(80, middle(txt, 12.5f, 16, num, 19) + 16), side = 8 + 32 + 6 + digits + 8;
        float W = place(w, h, 2 * side + mid, 58);
        side = (W - mid) / 2;
        for (int i = 0; i < 2; i++) {
            boolean host = i == 0, right = host != en, me = host == d.meHome;
            RectF r = right ? new RectF(W - side, 0, W, 42) : new RectF(0, 0, side, 42);
            round(r, 11, me ? WHITE : BURGUNDY);
            crest(i, right ? r.right - 8 - 16 : r.left + 8 + 16, 21, 32, true);
            number(score(i), num, 29, right ? (r.left + r.right - 40) / 2 : (r.left + 40 + r.right) / 2, 21, me ? RED : WHITE);
        }
        text(W / 2, 21, txt, 12.5f, 16, num, 19, WHITE, WHITE, 3);
        float l = 9, r = W - 9, y = 50, x = en ? l + passed() * (r - l) : r - passed() * (r - l);
        bars(l, r, y, 4, BURGUNDY, WHITE);
        round(new RectF(x - 8, y - 8, x + 8, y + 8), 8, WHITE);
        cv.save();
        cv.translate(x - 8, y - 8);
        cv.scale(.4f, .4f);
        p.setColor(BLACK);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(3.4f);
        cv.drawCircle(20, 20, 18, p);
        Path b = new Path();
        b.moveTo(2, 20); b.lineTo(38, 20); b.moveTo(20, 2); b.lineTo(20, 38);
        b.moveTo(7, 7.5f); b.cubicTo(14, 14, 14, 26, 7, 32.5f); b.moveTo(33, 7.5f); b.cubicTo(26, 14, 26, 26, 33, 32.5f);
        cv.drawPath(b, p);
        p.setStyle(Paint.Style.FILL);
        cv.restore();
    }

    // ---------- pieces ----------

    private String status() { return En.out(RLM + d.status); }

    private String score(int i) { return String.valueOf(i == 0 ? d.hs : d.as); }

    private void font(int f, float size) {
        boolean x = sys && f == R.font.hpj_num_studio;
        p.setTypeface(x ? phone(true) : ResourcesCompat.getFont(c, f));
        p.setTextScaleX(x ? 0.86f : 1);
        p.setTextSize(x ? size * 0.95f : size);
    }

    /** The font of the live clock and countdown (gen-widgets.py). */
    static android.graphics.Typeface phone(boolean bold) {
        return android.graphics.Typeface.create("sans-serif-condensed", bold ? android.graphics.Typeface.BOLD : android.graphics.Typeface.NORMAL);
    }

    private float width(String s, int f, float size) {
        font(f, size);
        return p.measureText(s);
    }

    /** The room both scores need: at least two digits, so that the strip does not change its size with every basket. */
    private float digits(int f, float size) {
        return Math.max(width("00", f, size), Math.max(width(score(0), f, size), width(score(1), f, size)));
    }

    /** The width of the quarter and the clock; at a break – of the words alone, which are bigger. */
    private float middle(int txt, float small, float big, int num, float clock, int... alone) {
        return d.clock.isEmpty() ? width(status(), alone.length > 0 ? alone[0] : txt, big) : Math.max(width(status(), txt, small), width("00:00", num, clock));
    }

    private void text(float x, float y, int txt, float small, float big, int num, float clock, int sub, int main, float gap, int... alone) {
        if (d.clock.isEmpty()) {
            label(status(), alone.length > 0 ? alone[0] : txt, big, x, y, main);
            return;
        }
        Rect ink = new Rect();
        font(num, clock);
        p.getTextBounds("0", 0, 1, ink);
        float ch = ink.height(), th = small * .72f, top = y - (th + gap + 1 + ch) / 2;
        label(status(), txt, small, x, top + th / 2, sub);
        number(d.clock, num, clock, x, top + th + gap + 1 + ch / 2, main);
    }

    /** Words, the middle of their letters at y. */
    private void label(String s, int f, float size, float x, float y, int color) {
        font(f, size);
        Rect ink = new Rect();
        p.getTextBounds(en ? "H" : "ם", 0, 1, ink);
        put(s, x, y - (ink.top + ink.bottom) / 2f, color);
    }

    /** Digits, their middle at y. */
    private void number(String s, int f, float size, float x, float y, int color) {
        font(f, size);
        Rect ink = new Rect();
        p.getTextBounds("0", 0, 1, ink);
        put(s, x, y - (ink.top + ink.bottom) / 2f, color);
    }

    private void put(String s, float x, float y, int color) {
        p.setColor(color);
        p.setTextAlign(Paint.Align.CENTER);
        cv.drawText(s, x, y, p);
    }

    /** {@code dark}: what is under the crest. */
    private void crest(int i, float x, float y, float size, boolean dark) {
        Bitmap b = dark ? LiveGame.onDark(cr[i]) : cr[i];
        if (b == null) return;
        p.setColor(WHITE);
        float k = size / Math.max(b.getWidth(), b.getHeight()), w = b.getWidth() * k / 2, h = b.getHeight() * k / 2;
        cv.drawBitmap(b, null, new RectF(x - w, y - h, x + w, y + h), p);
    }

    /** The quarters, the first on the right (in English: on the left). */
    private void bars(float l, float r, float y, float h, int off, int on) {
        int n = parts.length;
        float w = (r - l - 3 * (n - 1)) / n;
        for (int i = 0; i < n; i++) {
            float x = en ? l + i * (w + 3) : r - i * (w + 3) - w;
            RectF b = new RectF(x, y - h / 2, x + w, y + h / 2);
            round(b, h / 2, off);
            if (parts[i] <= 0) continue;
            Path clip = new Path();
            clip.addRoundRect(b, h / 2, h / 2, Path.Direction.CW);
            cv.save();
            cv.clipPath(clip);
            if (en) b.right = b.left + w * parts[i]; else b.left = b.right - w * parts[i];
            fill(b, on);
            cv.restore();
        }
    }

    private void round(RectF r, float q, int color) {
        p.setColor(color);
        cv.drawRoundRect(r, q, q, p);
    }

    /** A tile whose lower outer corner is rounder. */
    private void slab(RectF r, float q, float out, boolean right, int color) {
        p.setColor(color);
        Path t = new Path();
        t.addRoundRect(r, new float[] {full && !right ? out : q, full && !right ? out : q, full && right ? out : q, full && right ? out : q, right ? out : q, right ? out : q, right ? q : out, right ? q : out}, Path.Direction.CW);
        cv.drawPath(t, p);
    }

    private void fill(RectF r, int color) {
        p.setColor(color);
        cv.drawRect(r, p);
    }

    private void ring(RectF r, float q, float w) {
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(w);
        cv.drawRoundRect(r, q, q, p);
        p.setStyle(Paint.Style.FILL);
    }

    private static int alpha(int color, float a) {
        return Color.argb(Math.round(255 * a), Color.red(color), Color.green(color), Color.blue(color));
    }
}
