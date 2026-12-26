package il.nadavilr.hapoeljerusalem;

import android.app.Notification;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;
import androidx.core.app.ServiceCompat;
import androidx.core.content.ContextCompat;

/**
 * Test mode: keeps the app running while the simulated game is on. Without it Android freezes the app shortly after it
 * leaves the screen, and the test would stop exactly when its notifications are looked at. It does nothing by itself:
 * the simulation runs in the app, and the service only holds its live score card.
 */
public class DemoService extends Service {

    private static final String ACTION_RELEASE = "il.nadavilr.hapoeljerusalem.DEMO_RELEASE";
    private static Notification card;

    static void start(Context c, Notification n) {
        card = n;
        try {
            ContextCompat.startForegroundService(c, new Intent(c, DemoService.class));
        } catch (Exception ignored) { // not allowed right now: the test goes on for as long as the app is open
        }
    }

    static void stop(Context c) {
        card = null;
        c.stopService(new Intent(c, DemoService.class));
    }

    /** The simulated game is over: the service ends, and its card (the final score) stays. */
    static void release(Context c) {
        try {
            c.startService(new Intent(c, DemoService.class).setAction(ACTION_RELEASE));
        } catch (Exception ignored) {
        }
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && ACTION_RELEASE.equals(intent.getAction())) {
            card = null;
            ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_DETACH);
            stopSelf();
            return START_NOT_STICKY;
        }
        Notification n = card != null ? card : LiveScoreService.base(this, LiveGame.TEAM, "").build();
        try {
            ServiceCompat.startForeground(this, LiveScoreService.NOTIF_ID, n, Build.VERSION.SDK_INT >= 34 ? ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE : 0);
        } catch (Exception e) {
            stopSelf();
            return START_NOT_STICKY;
        }
        if (card == null) stopSelf(); // already over
        return START_NOT_STICKY;
    }

    /** The app was closed: the simulated game is gone with it. */
    @Override
    public void onTaskRemoved(Intent rootIntent) {
        stopSelf();
    }
}
