package il.nadavilr.hapoeljerusalem;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.os.Bundle;
import android.widget.RemoteViews;
import java.io.File;
import java.io.FileOutputStream;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Home-screen widget (one row): the next game with a countdown (days, hours, minutes and seconds), and while the game is
 * on – the score live (from the live score service). Its look is the design chosen in the app (WidgetArt). Home team on
 * the right.
 * Tapping it opens the game's page in the app.
 */
public class NextGameWidget extends AppWidgetProvider {

    private static final String PREFS = "hpj-widget";
    private static final long MIN = 60_000L, HOUR = 60 * MIN, DAY = 24 * HOUR;
    /** The live snapshot is used while it is fresh (the service updates it every few seconds during a game). */
    private static final long LIVE_FRESH = 10 * MIN;

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        async(c);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle o) {
        async(c);
    }

    private void async(Context c) {
        final PendingResult pr = goAsync();
        final Context app = c.getApplicationContext();
        ONE.execute(() -> {
            try {
                update(app);
                ClockWidget.update(app); // one alarm redraws both widgets (see ClockWidget.onUpdate)
            } finally {
                pr.finish();
            }
        });
    }

    /** Refresh the widgets from any thread (the app's sync, the live score service). */
    /** Redraws one at a time, in order (see ClockWidget.ONE). */
    private static final java.util.concurrent.ExecutorService ONE = java.util.concurrent.Executors.newSingleThreadExecutor();

    static void refresh(Context c) {
        final Context app = c.getApplicationContext();
        ONE.execute(() -> update(app));
        ClockWidget.refresh(app); // the clock widget shows the next game too
    }

    // ---------- the live game (from LiveScoreService) ----------

    static void live(Context c, LiveGame x) {
        try {
            JSONObject o = new JSONObject().put("t", x.t).put("hs", x.hs).put("as", x.as).put("home", x.homeName)
                .put("away", x.awayName).put("status", x.status).put("clock", x.clock).put("comp", x.comp)
                .put("homeImg", x.homeImg == null ? "" : x.homeImg).put("awayImg", x.awayImg == null ? "" : x.awayImg)
                .put("meHome", x.meHome).put("ts", System.currentTimeMillis());
            prefs(c).edit().putString("live", o.toString()).apply();
        } catch (Exception ignored) {
        }
        final Context app = c.getApplicationContext();
        if (has(c)) ONE.execute(() -> update(app));
        ClockWidget.refresh(c); // the clock widget shows the live score too
    }

    static void clearLive(Context c) {
        prefs(c).edit().remove("live").apply();
        if (has(c)) refresh(c); else ClockWidget.refresh(c);
    }

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    private static boolean has(Context c) {
        try {
            return AppWidgetManager.getInstance(c).getAppWidgetIds(new ComponentName(c, NextGameWidget.class)).length > 0;
        } catch (Exception e) {
            return false;
        }
    }

    // ---------- building the widget ----------

    static synchronized void update(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        int[] ids;
        try {
            ids = m.getAppWidgetIds(new ComponentName(c, NextGameWidget.class));
        } catch (Exception e) {
            return;
        }
        if (ids == null || ids.length == 0) return;
        Model d = model(c);
        Bitmap[] crests = d != null ? crests(c, d) : new Bitmap[2];
        for (int id : ids) {
            try {
                // lying down (landscape) the row is wide and low: Android picks the one for the current orientation
                Bundle o = m.getAppWidgetOptions(id);
                m.updateAppWidget(id, new RemoteViews(row(c, d, crests, WidgetArt.size(o, true, WidgetArt.ROW)), row(c, d, crests, WidgetArt.size(o, false, WidgetArt.ROW))));
            } catch (Exception ignored) {
            }
        }
        try { schedule(c, d); } catch (Exception ignored) { }
    }

    /** The widget at one size (dp), in the design that is on in the app. */
    static RemoteViews row(Context c, Model d, Bitmap[] cr, float[] size) {
        RemoteViews v = WidgetArt.create(c, WidgetArt.design(c), WidgetArt.ROW);
        WidgetArt.game(c, v, d, cr);
        WidgetArt.fit(c, v, WidgetArt.ROW, size[0], size[1]);
        return v;
    }

    /** What the widget shows: the game (next or live). */
    static final class Model {
        long t;
        boolean meHome = true, live, started;
        String home = LiveGame.TEAM, away = "", comp = "", venue = "", homeImg, awayImg, status = "", clock = "";
        int hs, as;
    }

    private static final String[] COMP = {"league", "ליגת ווינר", "euro", "יורוקאפ", "wcup", "גביע ווינר", "cup", "גביע המדינה", "super", "סופרקאפ", "prep", "משחק הכנה"};

    /** A game on now, or the next one in the app's list; null when there is none. */
    static Model model(Context c) {
        long now = System.currentTimeMillis();
        // A game on now (fresh snapshot from the live score service)
        try {
            JSONObject l = new JSONObject(prefs(c).getString("live", "{}"));
            if (l.has("t") && now - l.optLong("ts") < LIVE_FRESH) {
                Model d = new Model();
                d.t = l.optLong("t");
                d.live = d.started = true;
                d.home = l.optString("home");
                d.away = l.optString("away");
                d.hs = l.optInt("hs");
                d.as = l.optInt("as");
                d.status = l.optString("status");
                d.clock = l.optString("clock");
                d.comp = l.optString("comp");
                d.homeImg = l.optString("homeImg", "");
                d.awayImg = l.optString("awayImg", "");
                d.meHome = l.optBoolean("meHome", true);
                /* the opponent's crest, if the live snapshot has none: the one in the app's game list */
                String oi = LiveScheduler.game(c, d.t).optString("img", "");
                if (!oi.isEmpty()) { if (d.meHome) { if (d.awayImg.isEmpty()) d.awayImg = oi; } else if (d.homeImg.isEmpty()) d.homeImg = oi; }
                return d;
            }
        } catch (Exception ignored) {
        }
        // The next game from the app's list (kept until 3 hours after its tip-off)
        try {
            JSONArray a = new JSONArray(LiveScheduler.gamesJson(c));
            JSONObject best = null;
            for (int i = 0; i < a.length(); i++) {
                JSONObject g = a.optJSONObject(i);
                if (g == null || g.optLong("t") <= 0 || g.optLong("t") < now - 3 * HOUR) continue;
                if (best == null || g.optLong("t") < best.optLong("t")) best = g;
            }
            if (best == null) return null;
            Model d = new Model();
            d.t = best.optLong("t");
            d.started = now >= d.t;
            d.meHome = best.optInt("h", 1) == 1;
            String opp = best.optString("o", "");
            d.home = d.meHome ? LiveGame.TEAM : opp;
            d.away = d.meHome ? opp : LiveGame.TEAM;
            String img = best.optString("img", "");
            d.homeImg = d.meHome ? "" : img;
            d.awayImg = d.meHome ? img : "";
            d.comp = best.optString("l", "");
            if (d.comp.isEmpty()) for (int i = 0; i < COMP.length; i += 2) if (COMP[i].equals(best.optString("c", ""))) d.comp = COMP[i + 1];
            d.venue = best.optString("v", "");
            return d;
        } catch (Exception e) {
            return null;
        }
    }

    // ---------- crests: Hapoel's from the app, the opponent's from 365scores (kept as a file for the widget) ----------

    static Bitmap[] crests(Context c, Model d) {
        Bitmap me = LiveGame.hapoelCrest(c);
        Bitmap h = d.meHome ? me : crest(c, d.homeImg), a = d.meHome ? crest(c, d.awayImg) : me;
        return new Bitmap[] {h, a};
    }

    static Bitmap crest(Context c, String url) {
        if (url == null || url.isEmpty()) return null;
        File f = new File(c.getFilesDir(), "wcrest2_" + Integer.toHexString(url.hashCode()) + ".png");
        try {
            if (f.exists()) {
                Bitmap b = BitmapFactory.decodeFile(f.getPath());
                if (b != null) return b;
            }
            Bitmap b = LiveGame.crest(url);
            if (b != null) {
                try (FileOutputStream o = new FileOutputStream(f)) {
                    b.compress(Bitmap.CompressFormat.PNG, 100, o);
                }
            }
            return b;
        } catch (Exception e) {
            return null;
        }
    }

    // ---------- the next refresh: the day changes in the countdown, tip-off, and every 30 minutes ----------

    private static void schedule(Context c, Model d) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        long now = System.currentTimeMillis(), at = now + 30 * MIN;
        if (d != null && !d.live) {
            long left = d.t - now;
            if (left > 0) {
                long rest = left % HOUR;
                at = Math.min(at, now + (rest > 0 ? rest : HOUR) + 300L); // the hours (and days) go down – right at the turn
                at = Math.min(at, d.t + 1_000L);
            }
        }
        Intent i = new Intent(c, NextGameWidget.class).setAction(AppWidgetManager.ACTION_APPWIDGET_UPDATE);
        try {
            i.putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS,
                AppWidgetManager.getInstance(c).getAppWidgetIds(new ComponentName(c, NextGameWidget.class)));
        } catch (Exception ignored) {
        }
        PendingIntent pi = PendingIntent.getBroadcast(c, 7301, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        try {
            // exact: the minutes and seconds count down by themselves and run past zero ("−00:17") if the redraw at the
            // turn of the hour comes late – an inexact alarm can be minutes late while the phone sleeps
            if (am.canScheduleExactAlarms()) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
            else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
        } catch (Exception ignored) {
        }
    }
}
