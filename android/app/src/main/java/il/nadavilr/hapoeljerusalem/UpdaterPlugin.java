package il.nadavilr.hapoeljerusalem;

import android.content.Context;
import android.app.PendingIntent;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.provider.Settings;
import android.view.WindowManager;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * In-app updates: downloads the APK of a release of this app's GitHub repository (no other URL is accepted)
 * and opens Android's installer. The first time Android asks to allow installing apps from this app.
 */
@CapacitorPlugin(name = "Updater")
public class UpdaterPlugin extends Plugin {

    private static final String ALLOWED = "https://github.com/NadavILR/Hapoel-Jerusalem-Unofficial-Fan-App/releases/download/";

    /* The beta choice is kept here, in the app's own storage, written at once (commit). In the page's storage it was
       sometimes lost: the choice is followed right away by an update, and installing it closes the app before the page's
       storage reached the disk */
    @PluginMethod
    public void getBeta(PluginCall call) {
        android.content.SharedPreferences p = getContext().getSharedPreferences("hpj_updates", android.content.Context.MODE_PRIVATE);
        JSObject r = new JSObject();
        r.put("known", p.contains("beta"));
        r.put("on", p.getBoolean("beta", false));
        call.resolve(r);
    }

    @PluginMethod
    public void setBeta(PluginCall call) {
        boolean on = Boolean.TRUE.equals(call.getBoolean("on", false));
        getContext().getSharedPreferences("hpj_updates", android.content.Context.MODE_PRIVATE).edit().putBoolean("beta", on).commit();
        call.resolve();
    }

    @PluginMethod
    public void canInstall(PluginCall call) {
        JSObject r = new JSObject();
        r.put("allowed", getContext().getPackageManager().canRequestPackageInstalls());
        call.resolve(r);
    }

    @PluginMethod
    public void openInstallSettings(PluginCall call) {
        try {
            Intent i = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getContext().getPackageName()));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
        } catch (Exception ignored) { }
        call.resolve();
    }

    /* The install session now waiting for the user (results of older ones are ignored), and its confirmation screen when
       it came while the app was not in front: Android does not let an app in the background open a screen, so it is
       opened when the user is back */
    static volatile int session = -1;
    private static Intent waiting;
    private static UpdaterPlugin live;
    private static boolean front;
    private static final AtomicBoolean busy = new AtomicBoolean();

    @Override public void load() { live = this; }
    @Override protected void handleOnResume() {
        super.handleOnResume();
        front = true;
        Intent w = waiting; waiting = null;
        if (w != null) confirm(getContext(), w);
    }
    @Override protected void handleOnPause() { super.handleOnPause(); front = false; }

    static void confirm(Context c, Intent screen) {
        UpdaterPlugin u = live;
        if (u == null || !front || u.getActivity() == null) { waiting = screen; return; }
        try { u.getActivity().startActivity(screen); }
        catch (Exception e) { failed(PackageInstaller.STATUS_FAILURE, e.getClass().getSimpleName()); }
    }

    static void failed(int status, String why) {
        UpdaterPlugin u = live;
        waiting = null;
        if (u == null) return;
        JSObject e = new JSObject();
        e.put("status", status);
        e.put("why", why == null ? "" : why);
        u.notifyListeners("install", e, true);
    }

    private static void installSession(Context ctx, File apk) throws Exception {
        PackageInstaller pi = ctx.getPackageManager().getPackageInstaller();
        session = -1;
        waiting = null;
        /* Tries that were never confirmed keep a copy of the APK each, and Android limits how many may be open */
        for (PackageInstaller.SessionInfo s : pi.getMySessions()) try { pi.abandonSession(s.getSessionId()); } catch (Exception ignored) { }
        PackageInstaller.SessionParams params = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        params.setAppPackageName(ctx.getPackageName());
        params.setSize(apk.length());
        int id = pi.createSession(params);
        try (PackageInstaller.Session s = pi.openSession(id)) {
            try (InputStream in = new java.io.FileInputStream(apk); OutputStream os = s.openWrite("app.apk", 0, apk.length())) {
                byte[] buf = new byte[65536];
                for (int n; (n = in.read(buf)) > 0; ) os.write(buf, 0, n);
                s.fsync(os);
            }
            session = id;
            Intent done = new Intent(ctx, InstallReceiver.class);
            int flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_MUTABLE;
            s.commit(PendingIntent.getBroadcast(ctx, id, done, flags).getIntentSender());
        }
    }

    /** A whole APK of this app, newer than the installed one ({@code same}: or the same one again, from the test screen). */
    static boolean usable(Context ctx, File apk, boolean same) {
        try {
            PackageManager pm = ctx.getPackageManager();
            PackageInfo n = apk.length() > 0 ? pm.getPackageArchiveInfo(apk.getPath(), 0) : null;
            return n != null && ctx.getPackageName().equals(n.packageName) && n.getLongVersionCode() + (same ? 1 : 0) > pm.getPackageInfo(ctx.getPackageName(), 0).getLongVersionCode();
        } catch (Exception e) { return false; }
    }

    private void keepScreenOn(boolean on) {
        android.app.Activity a = getActivity();
        if (a != null) a.runOnUiThread(() -> { if (on) a.getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else a.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); });
    }

    static boolean isRelease(String url) { return url != null && url.startsWith(ALLOWED) && url.endsWith(".apk"); }

    /** The device's own browser (Chrome and the like): the window inside the app cannot save files. */
    static void browser(Context c, Uri u) {
        Intent b = Intent.makeMainSelectorActivity(Intent.ACTION_MAIN, Intent.CATEGORY_APP_BROWSER);
        b.setData(u);
        b.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        try { c.startActivity(b); }
        catch (Exception e) { try { c.startActivity(new Intent(Intent.ACTION_VIEW, u).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (Exception ignored) { } }
    }

    @PluginMethod
    public void openBrowser(PluginCall call) {
        String url = call.getString("url");
        if (!isRelease(url)) { call.reject("bad url"); return; }
        browser(getActivity() != null ? getActivity() : getContext(), Uri.parse(url));
        call.resolve();
    }

    @PluginMethod
    public void downloadAndInstall(PluginCall call) {
        String url = call.getString("url");
        if (!isRelease(url)) { call.reject("bad url"); return; }
        boolean same = Boolean.TRUE.equals(call.getBoolean("same", false));
        if (!busy.compareAndSet(false, true)) { call.reject("busy"); return; }
        keepScreenOn(true);
        new Thread(() -> {
            try {
                Context ctx = getContext();
                File dir = new File(ctx.getCacheDir(), "updates");
                if (!dir.exists()) dir.mkdirs();
                /* The file is kept by its version: another tap installs it without downloading again */
                File out = new File(dir, url.substring(url.lastIndexOf('/') + 1));
                File[] old = dir.listFiles();
                if (old != null) for (File f : old) if (!f.getName().startsWith(out.getName())) f.delete();
                if (!usable(ctx, out, same)) {
                    out.delete();
                    ApkDownload.get(url, out, true, p -> { JSObject e = new JSObject(); e.put("p", p); notifyListeners("progress", e); });
                    if (!usable(ctx, out, same)) { out.delete(); throw new Exception("damaged file"); }
                }
                /* One tap is enough: the APK goes into an install session and Android's confirmation screen opens right
                   away (InstallReceiver). If the session cannot be used, the installer is opened with the file as before */
                try { installSession(ctx, out); }
                catch (Exception e) {
                    Uri uri = FileProvider.getUriForFile(ctx, ctx.getPackageName() + ".fileprovider", out);
                    Intent install = new Intent(Intent.ACTION_VIEW);
                    install.setDataAndType(uri, "application/vnd.android.package-archive");
                    install.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                    confirm(ctx, install);
                }
                call.resolve();
            } catch (Exception e) {
                call.reject("download failed: " + e.getClass().getSimpleName() + (e.getMessage() != null ? " " + e.getMessage() : ""));
            } finally {
                busy.set(false);
                keepScreenOn(false);
            }
        }).start();
    }
}
