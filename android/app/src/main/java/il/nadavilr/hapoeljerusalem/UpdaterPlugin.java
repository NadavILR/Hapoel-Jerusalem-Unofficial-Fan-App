package il.nadavilr.hapoeljerusalem;

import android.content.Context;
import android.app.PendingIntent;
import android.content.Intent;
import android.content.pm.PackageInstaller;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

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
        r.put("allowed", Build.VERSION.SDK_INT < Build.VERSION_CODES.O || getContext().getPackageManager().canRequestPackageInstalls());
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

    private static void installSession(Context ctx, File apk) throws Exception {
        PackageInstaller pi = ctx.getPackageManager().getPackageInstaller();
        PackageInstaller.SessionParams params = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        params.setAppPackageName(ctx.getPackageName());
        params.setSize(apk.length());
        int id = pi.createSession(params);
        try (PackageInstaller.Session session = pi.openSession(id)) {
            try (InputStream in = new java.io.FileInputStream(apk); OutputStream os = session.openWrite("app.apk", 0, apk.length())) {
                byte[] buf = new byte[65536];
                for (int n; (n = in.read(buf)) > 0; ) os.write(buf, 0, n);
                session.fsync(os);
            }
            Intent done = new Intent(ctx, InstallReceiver.class);
            int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
            session.commit(PendingIntent.getBroadcast(ctx, id, done, flags).getIntentSender());
        }
    }

    @PluginMethod
    public void downloadAndInstall(PluginCall call) {
        String url = call.getString("url");
        if (url == null || !url.startsWith(ALLOWED) || !url.endsWith(".apk")) { call.reject("bad url"); return; }
        new Thread(() -> {
            HttpURLConnection c = null;
            try {
                Context ctx = getContext();
                File dir = new File(ctx.getCacheDir(), "updates");
                if (!dir.exists()) dir.mkdirs();
                File[] old = dir.listFiles();
                if (old != null) for (File f : old) f.delete();
                File out = new File(dir, "update.apk");
                /* GitHub redirects to its file storage: follow up to 5 https redirects. A slow or broken connection gets two
                   more tries before the app says the download failed (with the reason) */
                for (int attempt = 1; ; attempt++) {
                try {
                String at = url;
                for (int hop = 0; ; hop++) {
                    if (hop >= 5) throw new Exception("too many redirects");
                    c = (HttpURLConnection) new URL(at).openConnection();
                    c.setInstanceFollowRedirects(false);
                    c.setConnectTimeout(20000);
                    c.setReadTimeout(60000);
                    int code = c.getResponseCode();
                    if (code >= 300 && code < 400) {
                        String loc = c.getHeaderField("Location");
                        c.disconnect();
                        if (loc == null || !loc.startsWith("https://")) throw new Exception("bad redirect");
                        at = loc;
                        continue;
                    }
                    if (code != 200) throw new Exception("http " + code);
                    break;
                }
                long total = android.os.Build.VERSION.SDK_INT >= 24 ? c.getContentLengthLong() : c.getContentLength(), done = 0;
                int last = -1;
                try (InputStream in = c.getInputStream(); OutputStream os = new FileOutputStream(out)) {
                    byte[] buf = new byte[65536];
                    for (int n; (n = in.read(buf)) > 0; ) {
                        os.write(buf, 0, n);
                        done += n;
                        if (total > 0) {
                            int p = (int) (done * 100 / total);
                            if (p != last) { last = p; JSObject e = new JSObject(); e.put("p", p); notifyListeners("progress", e); }
                        }
                    }
                }
                if (total > 0 && done < total) throw new java.io.IOException("incomplete " + done + "/" + total);
                break;
                } catch (Exception e) {
                    if (c != null) { c.disconnect(); c = null; }
                    if (attempt >= 3 || e.getMessage() != null && e.getMessage().startsWith("http 4")) throw e;
                    Thread.sleep(1500L * attempt);
                }
                }
                /* One tap is enough: the APK goes into an install session and Android's confirmation screen opens right
                   away (InstallReceiver). If the session cannot be used, the installer is opened with the file as before */
                try { installSession(ctx, out); }
                catch (Exception e) {
                    Uri uri = FileProvider.getUriForFile(ctx, ctx.getPackageName() + ".fileprovider", out);
                    Intent install = new Intent(Intent.ACTION_VIEW);
                    install.setDataAndType(uri, "application/vnd.android.package-archive");
                    install.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                    ctx.startActivity(install);
                }
                call.resolve();
            } catch (Exception e) {
                call.reject("download failed: " + e.getClass().getSimpleName() + (e.getMessage() != null ? " " + e.getMessage() : ""));
            } finally {
                if (c != null) c.disconnect();
            }
        }).start();
    }
}
