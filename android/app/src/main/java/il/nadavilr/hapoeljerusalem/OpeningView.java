package il.nadavilr.hapoeljerusalem;

import android.annotation.SuppressLint;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.opengl.GLES30;
import android.opengl.GLSurfaceView;
import android.opengl.GLUtils;
import android.os.SystemClock;
import android.provider.Settings;
import android.util.Log;
import android.view.MotionEvent;
import android.view.Window;
import androidx.core.view.WindowInsetsControllerCompat;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.charset.StandardCharsets;
import javax.microedition.khronos.egl.EGLConfig;
import javax.microedition.khronos.opengles.GL10;

/**
 * The opening animation: runs www/js/opening.frag (the same file as in the browser) on a surface and a thread of its own, so
 * it stays smooth while the page loads. On white in the light mode, on black in the dark one (AppActivity.isDark). The time is shared by all its views: a second one goes on exactly where the first is.
 */
@SuppressLint("ViewConstructor")
class OpeningView extends GLSurfaceView implements GLSurfaceView.Renderer {
    /** Seconds until the app begins to show, and how long it takes (T: as in opening-gl.js). */
    private static final float T = 3.1f, LEAVE = 0.4f;
    private static volatile long start;
    private static volatile boolean skipped;

    private final Runnable shown, over;
    private final float dp;
    private volatile boolean ready;
    private boolean failed, told;
    private int frames, uT, uS, uDp, uLeave, w, h;
    private final boolean light;
    private long leaving;
    private ByteBuffer corners; // kept: it is read at every frame

    /** It is on, the phone does not ask for less motion, and this is not the way from a notification straight to a game. */
    static boolean wanted(Context c, Intent i) {
        return c.getSharedPreferences("hpj-ui", Context.MODE_PRIVATE).getBoolean("opening", true)
            && Settings.Global.getFloat(c.getContentResolver(), Settings.Global.ANIMATOR_DURATION_SCALE, 1) > 0
            && (i == null || i.getBooleanExtra(LiveGame.EXTRA_WIDGET, false) || i.getLongExtra(LiveGame.EXTRA_OPEN, 0) <= LiveGame.OPEN_ABOUT);
    }

    /** The phone's own bars, in the colours of the animation. */
    static void bars(Window w, boolean dark) {
        w.setNavigationBarColor(dark ? Color.BLACK : Color.WHITE);
        WindowInsetsControllerCompat k = new WindowInsetsControllerCompat(w, w.getDecorView());
        k.setAppearanceLightStatusBars(!dark);
        k.setAppearanceLightNavigationBars(!dark);
    }

    /** From the beginning, with the next frame. */
    static void restart() { start = 0; skipped = false; }

    /** {@code shown}: it is on the screen (or cannot be); {@code over}: it begins to fade out. Both on the main thread. */
    OpeningView(Context c, Runnable shown, Runnable over) {
        super(c);
        this.shown = shown;
        this.over = over;
        light = !AppActivity.isDark(c);
        if (over != null && SystemClock.elapsedRealtime() - start > 5000) restart(); // no MainActivity before it
        float d = c.getResources().getDisplayMetrics().density;
        dp = Math.min(d, 2);
        setEGLContextClientVersion(3);
        setEGLConfigChooser(8, 8, 8, 8, 0, 0);
        getHolder().setFormat(PixelFormat.TRANSLUCENT);
        setZOrderOnTop(true);
        setRenderer(this);
    }

    @Override
    protected void onSizeChanged(int nw, int nh, int ow, int oh) {
        super.onSizeChanged(nw, nh, ow, oh);
        float q = dp / getResources().getDisplayMetrics().density; // no more pixels than can be seen in motion
        if (nw > 0 && nh > 0) getHolder().setFixedSize(Math.round(nw * q), Math.round(nh * q));
    }

    /** The page is drawn. */
    void ready() { ready = true; }

    void skip() { skipped = true; }

    @SuppressLint("ClickableViewAccessibility")
    @Override
    public boolean onTouchEvent(MotionEvent e) {
        skipped = true;
        return true;
    }

    // ---------- on the drawing thread ----------

    @Override
    public void onSurfaceCreated(GL10 gl, EGLConfig config) {
        try {
            int p = GLES30.glCreateProgram();
            GLES30.glAttachShader(p, shader(GLES30.GL_VERTEX_SHADER, "#version 300 es\nin vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }"));
            GLES30.glAttachShader(p, shader(GLES30.GL_FRAGMENT_SHADER, new String(asset("js/opening.frag"), StandardCharsets.UTF_8)));
            GLES30.glLinkProgram(p);
            int[] ok = new int[1];
            GLES30.glGetProgramiv(p, GLES30.GL_LINK_STATUS, ok, 0);
            if (ok[0] == 0) throw new IllegalStateException(GLES30.glGetProgramInfoLog(p));
            GLES30.glUseProgram(p);
            corners = ByteBuffer.allocateDirect(24).order(ByteOrder.nativeOrder());
            corners.asFloatBuffer().put(new float[] {-1, -1, 3, -1, -1, 3});
            int at = GLES30.glGetAttribLocation(p, "p");
            GLES30.glEnableVertexAttribArray(at);
            GLES30.glVertexAttribPointer(at, 2, GLES30.GL_FLOAT, false, 0, corners);
            texture(0, "icons/opening-color.png", GLES30.glGetUniformLocation(p, "M"));
            texture(1, "icons/opening-height.png", GLES30.glGetUniformLocation(p, "G"));
            uT = GLES30.glGetUniformLocation(p, "t");
            uS = GLES30.glGetUniformLocation(p, "S");
            uDp = GLES30.glGetUniformLocation(p, "dp");
            uLeave = GLES30.glGetUniformLocation(p, "leave");
            GLES30.glUniform1f(GLES30.glGetUniformLocation(p, "light"), light ? 1 : 0);
        } catch (Exception e) {
            Log.w("HPJ", "opening", e);
            failed = true;
        }
    }

    @Override
    public void onSurfaceChanged(GL10 gl, int nw, int nh) {
        w = nw;
        h = nh;
        GLES30.glViewport(0, 0, w, h);
    }

    @Override
    public void onDrawFrame(GL10 gl) {
        long now = SystemClock.elapsedRealtime();
        if (start == 0) start = now;
        float t = (now - start) / 1000f;
        if (leaving == 0 && over != null && ready && (t >= T || skipped || failed)) {
            leaving = now;
            post(over);
        }
        float leave = leaving == 0 ? 0 : Math.min(1, (now - leaving) / 1000f / LEAVE);
        if (failed) {
            float v = light && leaving == 0 ? 1 : 0;
            GLES30.glClearColor(v, v, v, leaving == 0 ? 1 : 0);
            GLES30.glClear(GLES30.GL_COLOR_BUFFER_BIT);
        } else {
            GLES30.glUniform2f(uS, w, h);
            GLES30.glUniform1f(uDp, dp);
            GLES30.glUniform1f(uT, t);
            GLES30.glUniform1f(uLeave, leave);
            GLES30.glDrawArrays(GLES30.GL_TRIANGLES, 0, 3);
        }
        // the frame before this one has reached the screen
        if (++frames >= 3 && !told) {
            told = true;
            post(shown);
        }
    }

    private static int shader(int type, String src) {
        int s = GLES30.glCreateShader(type);
        GLES30.glShaderSource(s, src);
        GLES30.glCompileShader(s);
        int[] ok = new int[1];
        GLES30.glGetShaderiv(s, GLES30.GL_COMPILE_STATUS, ok, 0);
        if (ok[0] == 0) throw new IllegalStateException(GLES30.glGetShaderInfoLog(s));
        return s;
    }

    private void texture(int unit, String file, int uniform) throws IOException {
        byte[] d = asset(file);
        Bitmap b = BitmapFactory.decodeByteArray(d, 0, d.length);
        int[] id = new int[1];
        GLES30.glGenTextures(1, id, 0);
        GLES30.glActiveTexture(GLES30.GL_TEXTURE0 + unit);
        GLES30.glBindTexture(GLES30.GL_TEXTURE_2D, id[0]);
        GLUtils.texImage2D(GLES30.GL_TEXTURE_2D, 0, b, 0);
        b.recycle();
        GLES30.glGenerateMipmap(GLES30.GL_TEXTURE_2D);
        GLES30.glTexParameteri(GLES30.GL_TEXTURE_2D, GLES30.GL_TEXTURE_MIN_FILTER, GLES30.GL_LINEAR_MIPMAP_LINEAR);
        GLES30.glTexParameteri(GLES30.GL_TEXTURE_2D, GLES30.GL_TEXTURE_WRAP_S, GLES30.GL_CLAMP_TO_EDGE);
        GLES30.glTexParameteri(GLES30.GL_TEXTURE_2D, GLES30.GL_TEXTURE_WRAP_T, GLES30.GL_CLAMP_TO_EDGE);
        GLES30.glUniform1i(uniform, unit);
    }

    private byte[] asset(String file) throws IOException {
        try (InputStream in = getContext().getAssets().open("public/" + file)) {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] b = new byte[16384];
            for (int n; (n = in.read(b)) > 0; ) o.write(b, 0, n);
            return o.toByteArray();
        }
    }
}
