package il.nadavilr.hapoeljerusalem;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.graphics.Bitmap;
import android.os.Build;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.IBinder;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.app.ServiceCompat;
import androidx.core.content.ContextCompat;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Test mode: plays the simulated game – its live score card, notifications and widget – by the phone's clock.
 *
 * The app makes the whole game in advance and hands it over ({@link #play}): {t0: when it began, every: ms between
 * steps, t, c, comp, home: {name, img}, away: {name, img}, steps: [[status, clock, play, home score, away score,
 * minutes since tip-off, 1 at the end], ...]}. The step shown is always the one for the time that has passed since t0, in
 * the app's page and here alike. So the game goes on when the app is not on screen (Android slows down and freezes its
 * page) and after it is closed, as a real game does with LiveScoreService.
 */
public class DemoService extends Service {

    private static final String PREFS = "hpj-demo";
    private static Notification first;
    /** The time now (the tests move it). */
    static java.util.function.LongSupplier clock = System::currentTimeMillis;

    Handler handler;
    private HandlerThread thread;
    private Awake awake;
    private GameWatch watch = new GameWatch();
    private long game;
    private int last = -1, hs, as;
    private Notification current;

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    private static JSONObject saved(Context c) {
        try {
            String s = prefs(c).getString("game", "");
            return s.isEmpty() ? null : new JSONObject(s);
        } catch (Exception e) {
            return null;
        }
    }

    /** Starts the game, or goes on with it when it is the one already on (its players' names arrived, the app was reopened). */
    static void play(Context c, JSONObject g) {
        synchronized (DemoService.class) {
            JSONObject was = saved(c);
            SharedPreferences.Editor e = prefs(c).edit().putString("game", g.toString());
            if (was == null || was.optLong("t0") != g.optLong("t0")) {
                e.putString("sent", "");
                GameAlerts.forget(c, 100, true); // nothing left from an earlier test
            }
            e.commit();
        }
        // The crests are downloaded here, off the main thread, so the service begins with the full card
        int i = index(g, clock.getAsLong());
        LiveGame x = at(g, i);
        first = x == null ? null : card(c, x, ended(g, i));
        start(c);
    }

    static void start(Context c) {
        try {
            ContextCompat.startForegroundService(c, new Intent(c, DemoService.class));
        } catch (Exception ignored) { // not allowed right now
        }
    }

    /** The test was turned off, or its end was seen in the app: the card goes, the notification of a game that ended stays. */
    static void stop(Context c) {
        synchronized (DemoService.class) {
            NotificationManagerCompat nm = NotificationManagerCompat.from(c);
            if (!sent(c).contains("end")) nm.cancel(GameAlerts.TEST_ID);
            prefs(c).edit().clear().commit();
            first = null;
            c.stopService(new Intent(c, DemoService.class));
            nm.cancel(LiveScoreService.NOTIF_ID);
        }
        NotifGroup.refresh(c);
        NextGameWidget.clearLive(c);
    }

    private static Set<String> sent(Context c) {
        return new HashSet<>(Arrays.asList(prefs(c).getString("sent", "").split(",")));
    }

    private boolean once(String key) {
        Set<String> s = sent(this);
        if (!s.add(key)) return false;
        prefs(this).edit().putString("sent", String.join(",", s)).commit();
        return true;
    }

    // ---------- the game at a given moment ----------

    private static int index(JSONObject g, long now) {
        JSONArray a = g.optJSONArray("steps");
        int n = a == null ? 0 : a.length();
        return (int) Math.max(0, Math.min(n - 1, (now - g.optLong("t0")) / Math.max(500, g.optLong("every", 4000))));
    }

    private static JSONArray step(JSONObject g, int i) {
        JSONArray a = g.optJSONArray("steps");
        return a == null ? null : a.optJSONArray(i);
    }

    private static boolean ended(JSONObject g, int i) {
        JSONArray s = step(g, i);
        return s != null && s.optInt(6) == 1;
    }

    private static LiveGame at(JSONObject g, int i) {
        JSONArray s = step(g, i);
        JSONObject h = g.optJSONObject("home"), a = g.optJSONObject("away");
        if (s == null || h == null || a == null) return null;
        LiveGame x = new LiveGame();
        x.t = g.optLong("t");
        x.comp = g.optString("comp", "");
        x.homeName = h.optString("name", "");
        x.awayName = a.optString("name", "");
        x.homeImg = h.optString("img", null);
        x.awayImg = a.optString("img", null);
        x.meHome = x.homeName.contains(LiveGame.TEAM);
        x.status = s.optString(0, "");
        x.clock = s.optString(1, "");
        x.play = s.optString(2, "");
        x.hs = s.optInt(3);
        x.as = s.optInt(4);
        return x;
    }

    private static Notification card(Context c, LiveGame x, boolean end) {
        Bitmap h = LiveGame.crestFor(c, x.homeName, x.homeImg), a = LiveGame.crestFor(c, x.awayName, x.awayImg);
        LiveScoreService.ensureChannel(c);
        return LiveGame.card(c, x, h, a, end, null);
    }

    // ---------- the service ----------

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        LiveScoreService.ensureChannel(this);
        Notification n = current != null ? current : first != null ? first : LiveScoreService.base(this, LiveGame.TEAM, "").setOngoing(true).build();
        try {
            ServiceCompat.startForeground(this, LiveScoreService.NOTIF_ID, n, Build.VERSION.SDK_INT >= 34 ? ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE : 0);
        } catch (Exception e) {
            stopSelf();
            return START_NOT_STICKY;
        }
        if (saved(this) == null) { // already over
            ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_REMOVE);
            stopSelf();
            return START_NOT_STICKY;
        }
        if (handler == null) {
            awake = new Awake(this, "test");
            thread = new HandlerThread("hpj-test");
            thread.start();
            handler = new Handler(thread.getLooper());
        }
        handler.removeCallbacks(tick);
        handler.post(tick);
        return LiveScheduler.background(this) ? START_STICKY : START_NOT_STICKY;
    }

    private final Runnable tick = this::tick;

    private void tick() {
        Handler h = handler;
        JSONObject g = saved(this);
        if (h == null || g == null) return;
        long t0 = g.optLong("t0"), every = Math.max(500, g.optLong("every", 4000)), now = clock.getAsLong();
        awake.more(every + 30_000L);
        if (t0 != game) { // another test began
            game = t0;
            last = -1;
            watch = new GameWatch();
        }
        int i = index(g, now);
        LiveGame x = at(g, i);
        if (x == null) {
            stop(this);
            return;
        }
        boolean end = ended(g, i);
        if (i != last) {
            if (last >= 0) {
                x.popHome = LiveGame.delta(x.hs, hs);
                x.popAway = LiveGame.delta(x.as, as);
            }
            hs = x.hs;
            as = x.as;
            last = i;
            if (!show(x, end, t0)) return;
            JSONArray s = step(g, i);
            String comp = g.optString("c", "");
            if (end) watch.end(this, x, x.t, comp, this::once, true);
            else watch.live(this, x, x.t, x.t + (long) (s.optDouble(5, 0) * 60_000L), comp, this::once, true);
            // Remove the +N badge once it has faded
            if (!end && (x.popHome > 0 || x.popAway > 0)) h.postDelayed(() -> {
                if (last != i) return;
                x.popHome = 0;
                x.popAway = 0;
                show(x, false, t0);
            }, Math.min(3_500L, every - 300));
        }
        if (end) {
            // The game is over: the service ends, and its card (the final score) stays
            cancelAlarm(this);
            ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_DETACH);
            stopSelf();
            return;
        }
        h.postDelayed(tick, Math.max(50, t0 + (i + 1) * every - clock.getAsLong()));
    }

    /** Posts the card, unless the test was turned off meanwhile. */
    @SuppressWarnings("MissingPermission")
    private boolean show(LiveGame x, boolean end, long t0) {
        Notification n = card(this, x, end);
        synchronized (DemoService.class) {
            JSONObject g = saved(this);
            if (g == null || g.optLong("t0") != t0) return g != null;
            current = n;
            try {
                NotificationManagerCompat.from(this).notify(LiveScoreService.NOTIF_ID, n);
            } catch (Exception ignored) {
            }
            // The home-screen widget shows the simulated game too
            if (end) NextGameWidget.clearLive(this);
            else NextGameWidget.live(this, x);
        }
        NotifGroup.refresh(this);
        return true;
    }

    /** The app was closed: as in a real game, in background mode the game comes back even if the phone stops the service. */
    @Override
    public void onTaskRemoved(Intent rootIntent) {
        super.onTaskRemoved(rootIntent);
        if (!LiveScheduler.background(this) || saved(this) == null) return;
        AlarmManager am = (AlarmManager) getSystemService(Context.ALARM_SERVICE);
        try {
            if (am != null) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, System.currentTimeMillis() + 2_000L, alarm(this));
        } catch (Exception ignored) {
        }
    }

    /** The alarm of {@link #onTaskRemoved}. */
    static void resume(Context c) {
        JSONObject g = saved(c);
        if (g != null && !ended(g, index(g, clock.getAsLong()))) start(c);
    }

    private static PendingIntent alarm(Context c) {
        return PendingIntent.getBroadcast(c, 898, new Intent(c, LiveAlarmReceiver.class).setAction(LiveAlarmReceiver.ACTION_TEST),
            PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    private static void cancelAlarm(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am != null) am.cancel(alarm(c));
    }

    @Override
    public void onDestroy() {
        if (handler != null) handler.removeCallbacksAndMessages(null);
        if (thread != null) thread.quitSafely();
        if (awake != null) awake.off();
        handler = null;
        thread = null;
        super.onDestroy();
    }
}
