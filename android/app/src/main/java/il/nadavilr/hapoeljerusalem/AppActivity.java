package il.nadavilr.hapoeljerusalem;

import android.annotation.SuppressLint;
import android.content.Context;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.text.TextUtils;
import android.view.Display;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.LinearLayout;
import android.widget.TextView;
import androidx.activity.OnBackPressedCallback;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.PowerManager;
import android.provider.Settings;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebViewClient;

/**
 * The app window (opened by MainActivity, which every launch and notification goes through).
 * - Web links to other sites open in a window over the app (top bar with "חזרה"); the device Back button
 *   goes back inside that site first, then closes it and returns to the exact screen underneath.
 * - Device Back inside the app follows the page's own screens (window.hpjBack) and closes the app at home.
 * - Transparent status bar: the app's glass header continues underneath it (height passed to the page as --sat).
 */
public class AppActivity extends BridgeActivity {

    static final int RED = 0xFFD21919, INK = 0xFF282828;

    private LinearLayout extLayer;
    private WebView extWeb;
    private OnBackPressedCallback extBack;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(TicketsPlugin.class);
        registerPlugin(UpdaterPlugin.class);
        registerPlugin(LiveActivityPlugin.class);
        alive++;
        boolean play = savedInstanceState == null && OpeningView.wanted(this, getIntent());
        toPage = getIntent().getLongExtra(LiveGame.EXTRA_OPEN, 0) > 0 && getIntent().getLongExtra(LiveGame.EXTRA_OPEN, 0) != LiveGame.OPEN_HOME;
        super.onCreate(savedInstanceState);
        LiveActivityPlugin.fromIntent(getIntent());
        startOpening(play && bridge != null);
        LiveFixtures.schedule(this);
        preferHighRefreshRate();
        getWindow().setStatusBarColor(Color.TRANSPARENT);
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
        applyStatusBarIcons();
        try { UpdateCheckWorker.cancel(this); } catch (Exception ignored) { }
        if (bridge == null) return;

        WebView app = bridge.getWebView();
        app.setOverScrollMode(View.OVER_SCROLL_NEVER);
        app.setVerticalScrollBarEnabled(false); app.setHorizontalScrollBarEnabled(false); // no side scroll bar (it showed in dark mode)
        app.setBackgroundColor(ground());
        bridge.setWebViewClient(new BridgeWebViewClient(bridge) {
            @Override public void onPageStarted(WebView v, String url, android.graphics.Bitmap icon) { super.onPageStarted(v, url, icon); passStatusBar(v); }
            @Override public void onPageFinished(WebView v, String url) { super.onPageFinished(v, url); passStatusBar(v); }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
                Uri u = req.getUrl();
                if (UpdaterPlugin.isRelease(u.toString())) { UpdaterPlugin.browser(AppActivity.this, u); return true; }
                if (isWebPage(u) && req.isForMainFrame()) { openExternal(u.toString()); return true; }
                return super.shouldOverrideUrlLoading(v, req);
            }
        });

        firstRunPermissions();
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override public void handleOnBackPressed() {
                app.evaluateJavascript("(function(){try{return !!(window.hpjBack&&window.hpjBack())}catch(e){return false}})()", r -> {
                    if (!"true".equals(r)) { setEnabled(false); getOnBackPressedDispatcher().onBackPressed(); setEnabled(true); }
                });
            }
        });
    }

    /* ---------- First launch: notifications, then running in the background ----------
       Once per installation (by the install time – Android's backup restores the app's own data after a reinstall,
       but not this), Android asks to allow notifications; right after it, to let the app run in the background
       (no battery optimisation) so the live score keeps updating when the app is closed. The page is told the result
       (window.hpjFirstRun) and turns its notifications and background tracking on. */
    private static final int REQ_NOTIF = 7101;
    private boolean firstRun;

    private void firstRunPermissions() {
        try {
            long installed = getPackageManager().getPackageInfo(getPackageName(), 0).firstInstallTime;
            SharedPreferences p = getSharedPreferences("hpj_first_run", MODE_PRIVATE);
            if (p.getLong("asked", 0) == installed) return;
            p.edit().putLong("asked", installed).apply();
        } catch (Exception e) { return; }
        firstRun = true;
        if (ContextCompat.checkSelfPermission(this, android.Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
            ActivityCompat.requestPermissions(this, new String[]{android.Manifest.permission.POST_NOTIFICATIONS}, REQ_NOTIF);
        else afterNotifications(true);
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        super.onRequestPermissionsResult(code, perms, res);
        if (code == REQ_NOTIF && firstRun) afterNotifications(res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED);
    }

    private void afterNotifications(boolean granted) {
        firstRun = false;
        tellPage(granted);
        if (!granted) return;
        try {
            PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
            if (pm != null && !pm.isIgnoringBatteryOptimizations(getPackageName()))
                startActivity(new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + getPackageName())));
        } catch (Exception ignored) { }
    }

    /** The page may still be loading: try for a few seconds. */
    private void tellPage(boolean granted) {
        if (bridge == null) return;
        String js = "(function(){if(window.hpjFirstRun){window.hpjFirstRun(" + granted + ");return true}return false})()";
        final int[] tries = {0};
        Runnable[] r = new Runnable[1];
        r[0] = () -> bridge.getWebView().evaluateJavascript(js, v -> { if (!"true".equals(v) && ++tries[0] < 20) bridge.getWebView().postDelayed(r[0], 500); });
        bridge.getWebView().post(r[0]);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        LiveActivityPlugin.fromIntent(intent);
    }

    static int statusBarPx(Context c) {
        int id = c.getResources().getIdentifier("status_bar_height", "dimen", "android");
        return id > 0 ? c.getResources().getDimensionPixelSize(id) : (int) (24 * c.getResources().getDisplayMetrics().density);
    }

    private void passStatusBar(WebView v) {
        float css = statusBarPx(this) / getResources().getDisplayMetrics().density;
        v.evaluateJavascript("document.documentElement.style.setProperty('--sat','" + css + "px')", null);
    }

    /** The app's mode: chosen in its settings (www/js/core/theme.js), or else the phone's. The widgets and the notifications follow the phone. */
    static boolean isDark(Context c) {
        String mode = c.getSharedPreferences("hpj-ui", MODE_PRIVATE).getString("theme", "auto");
        if ("light".equals(mode) || "dark".equals(mode)) return "dark".equals(mode);
        return (c.getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
    }

    private boolean isDark() { return isDark(this); }

    /** The mode is changed in the app's settings. */
    void setTheme(String mode) {
        SharedPreferences p = getSharedPreferences("hpj-ui", MODE_PRIVATE);
        if (mode == null || mode.equals(p.getString("theme", "auto"))) return;
        p.edit().putString("theme", mode).apply();
        modeChanged();
    }

    private void modeChanged() {
        applyStatusBarIcons();
        if (bridge == null) return;
        bridge.getWebView().setBackgroundColor(ground());
        com.getcapacitor.PluginHandle h = bridge.getPlugin("Tickets");
        if (h != null) ((TicketsPlugin) h.getInstance()).modeChanged(isDark());
    }

    /* Dark status bar icons only over a light page: not in the dark mode, and not under an app design that is
       always dark (the page says so through LiveActivityPlugin.statusBar) */
    void applyStatusBarIcons() {
        boolean darkDesign = getSharedPreferences("hpj-ui", MODE_PRIVATE).getBoolean("darkBars", false);
        new WindowInsetsControllerCompat(getWindow(), getWindow().getDecorView()).setAppearanceLightStatusBars(!isDark() && (opening != null || !darkDesign)); // the opening animation has the mode's own ground
    }

    /* ---------- The opening animation ----------
       MainActivity is already showing it while this window loads; here it goes on from the same moment, above the page,
       until it is over and the page is drawn. */
    static int alive;
    private OpeningView opening;
    private int appBar;

    private int ground() { return isDark() ? INK : Color.WHITE; }

    private void startOpening(boolean play) {
        View decor = getWindow().getDecorView();
        if (!play) {
            decor.getViewTreeObserver().registerFrameCommitCallback(() -> runOnUiThread(this::covered));
            return;
        }
        appBar = getWindow().getNavigationBarColor();
        OpeningView.bars(getWindow(), isDark());
        opening = new OpeningView(this, this::covered, this::openingEnded);
        ((ViewGroup) findViewById(android.R.id.content)).addView(opening, new ViewGroup.LayoutParams(-1, -1));
        decor.postDelayed(() -> pageReady(true), 8000); // whatever happens, the app does not stay covered
    }

    /** This window is on the screen: nothing has to be seen behind it any more. */
    private void covered() {
        MainActivity.handedOver();
        try { setTranslucent(false); } catch (Exception ignored) { }
    }

    void pageReady(boolean skip) {
        if (opening == null) { tellPageOpeningOver(); return; }
        if (skip) opening.skip();
        else if (toPage) { // not the home page first and then a jump; but without a connection not for long
            opening.postDelayed(this::pageOpened, 5000);
            return;
        }
        opening.ready();
    }

    /** Opened from a widget on a game or on the club's page: the page moves there once it has its data (LiveActivityPlugin.takeOpen). */
    private boolean toPage;

    void pageOpened() {
        toPage = false;
        if (opening != null) opening.ready();
    }

    /** It starts to fade out: the page's own entrance begins. */
    private void openingEnded() {
        OpeningView o = opening;
        if (o == null) return;
        opening = null;
        getWindow().setNavigationBarColor(appBar);
        new WindowInsetsControllerCompat(getWindow(), getWindow().getDecorView()).setAppearanceLightNavigationBars(false);
        applyStatusBarIcons();
        tellPageOpeningOver();
        o.postDelayed(() -> { if (o.getParent() != null) ((ViewGroup) o.getParent()).removeView(o); }, 500);
    }

    private void tellPageOpeningOver() {
        if (bridge != null) bridge.getWebView().evaluateJavascript("window.hpjOpening&&hpjOpening.end()", null);
    }

    void setOpening(boolean on) { getSharedPreferences("hpj-ui", MODE_PRIVATE).edit().putBoolean("opening", on).apply(); }

    @Override
    public void onStart() {
        super.onStart();
        if (opening != null) opening.onResume();
    }

    @Override
    public void onStop() {
        super.onStop();
        if (opening != null) opening.onPause();
    }

    @Override
    public void onDestroy() {
        alive--;
        super.onDestroy();
    }

    @Override
    public void onConfigurationChanged(Configuration c) {
        super.onConfigurationChanged(c);
        modeChanged();
    }

    private static boolean isWebPage(Uri u) {
        if (u == null) return false;
        String s = u.getScheme(), h = u.getHost();
        return ("https".equals(s) || "http".equals(s)) && h != null && !h.equals("localhost");
    }

    /** Another site, in a window over the app: a glass-like top bar ("חזרה" + page title) with a thin red line. */
    @SuppressLint("SetJavaScriptEnabled")
    private void openExternal(String url) {
        if (extLayer != null) { extWeb.loadUrl(url); return; }
        float d = getResources().getDisplayMetrics().density;
        boolean dark = isDark();
        int bg = dark ? INK : Color.WHITE, fg = dark ? Color.WHITE : INK;

        LinearLayout layer = new LinearLayout(this);
        layer.setOrientation(LinearLayout.VERTICAL);
        layer.setBackgroundColor(bg);
        layer.setClickable(true);
        layer.setPadding(0, statusBarPx(this), 0, 0);

        LinearLayout bar = new LinearLayout(this);
        bar.setOrientation(LinearLayout.HORIZONTAL);
        bar.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        bar.setGravity(Gravity.CENTER_VERTICAL);
        bar.setBackgroundColor(bg);
        bar.setPadding((int) (10 * d), 0, (int) (10 * d), 0);

        TextView back = new TextView(this);
        En.load(this);
        back.setText(En.out("→  חזרה"));
        back.setTextColor(fg);
        back.setTextSize(15);
        back.setTypeface(Typeface.DEFAULT_BOLD);
        back.setGravity(Gravity.CENTER);
        back.setPadding((int) (14 * d), 0, (int) (14 * d), 0);
        GradientDrawable pill = new GradientDrawable();
        pill.setCornerRadius(999 * d);
        pill.setColor(dark ? 0x1FFFFFFF : 0x0F282828);
        back.setBackground(pill);
        back.setContentDescription(En.out("חזרה"));
        back.setOnClickListener(v -> closeExternal());
        bar.addView(back, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, (int) (38 * d)));

        TextView title = new TextView(this);
        title.setTextColor(dark ? 0xB3FFFFFF : 0xB3282828);
        title.setTextSize(13);
        title.setSingleLine(true);
        title.setEllipsize(TextUtils.TruncateAt.END);
        title.setGravity(Gravity.CENTER_VERTICAL | Gravity.START);
        title.setPadding((int) (12 * d), 0, (int) (6 * d), 0);
        title.setText(Uri.parse(url).getHost());
        bar.addView(title, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.MATCH_PARENT, 1f));
        layer.addView(bar, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, (int) (56 * d)));

        View line = new View(this);
        line.setBackgroundColor(RED);
        layer.addView(line, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, Math.max(1, (int) (2 * d))));

        WebView web = new WebView(this);
        web.setVerticalScrollBarEnabled(false); web.setHorizontalScrollBarEnabled(false);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, true);
        web.setDownloadListener((link, agent, disposition, type, size) -> { if (isWebPage(Uri.parse(link))) UpdaterPlugin.browser(this, Uri.parse(link)); });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onReceivedTitle(WebView v, String t) { if (t != null && !t.isEmpty() && !t.startsWith("http")) title.setText(t); }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
                Uri u = req.getUrl(); String sc = u.getScheme();
                if ("http".equals(sc) || "https".equals(sc)) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) { }
                return true;
            }
        });
        layer.addView(web, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));

        ViewGroup parent = (ViewGroup) bridge.getWebView().getParent();
        parent.addView(layer, new ViewGroup.MarginLayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        layer.bringToFront();
        extLayer = layer;
        extWeb = web;
        web.loadUrl(url);

        extBack = new OnBackPressedCallback(true) {
            @Override public void handleOnBackPressed() { if (extWeb != null && extWeb.canGoBack()) extWeb.goBack(); else closeExternal(); }
        };
        getOnBackPressedDispatcher().addCallback(this, extBack);
    }

    private void closeExternal() {
        if (extLayer == null) return;
        ViewGroup p = (ViewGroup) extLayer.getParent();
        if (p != null) p.removeView(extLayer);
        if (extWeb != null) { extWeb.stopLoading(); extWeb.destroy(); }
        extLayer = null;
        extWeb = null;
        if (extBack != null) { extBack.remove(); extBack = null; }
    }

    /** The screen's highest refresh rate (e.g. 120Hz) for smooth scrolling. */
    private void preferHighRefreshRate() {
        try {
            Display dsp = getWindowManager().getDefaultDisplay();
            Display.Mode cur = dsp.getMode(), best = cur;
            for (Display.Mode m : dsp.getSupportedModes())
                if (m.getPhysicalWidth() == cur.getPhysicalWidth() && m.getPhysicalHeight() == cur.getPhysicalHeight() && m.getRefreshRate() > best.getRefreshRate()) best = m;
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.preferredDisplayModeId = best.getModeId();
            getWindow().setAttributes(lp);
        } catch (Exception ignored) { }
    }
}
