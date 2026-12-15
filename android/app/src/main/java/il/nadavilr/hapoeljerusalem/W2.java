package il.nadavilr.hapoeljerusalem;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.util.SizeF;
import android.view.View;
import android.widget.RemoteViews;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.TimeZone;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * The two new home-screen widgets, written from scratch: the game card (GameCardWidget – the next game with a countdown,
 * the live score during a game) and the clock (ClockCardWidget – the clock, the dates and the next game). This class
 * holds what they share: the game they show, drawing them (each in a one-row layout and a full one, picked by the size
 * the launcher gives the widget) and the alarm that redraws them when something changes (the day, the hours of the
 * countdown, tip-off). They share the data of the older widgets (the games the app keeps, the live score snapshot).
 */
final class W2 {

    private static final long MIN = 60_000L, HOUR = 60 * MIN, DAY = 24 * HOUR;
    private static final String RLM = "‏";
    private static final TimeZone IL = TimeZone.getTimeZone("Asia/Jerusalem");
    private static final String[] DAYS = {"ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"};

    private W2() {
    }

    /** Redraws run one at a time, in order (a late redraw must never overwrite a newer one). */
    private static final ExecutorService ONE = Executors.newSingleThreadExecutor();

    /** From any thread: the app's sync, the live score service. */
    static void refresh(Context c) {
        final Context app = c.getApplicationContext();
        ONE.execute(() -> update(app));
    }

    /** From a widget's onUpdate / onAppWidgetOptionsChanged. */
    static void refreshAsync(Context c, android.content.BroadcastReceiver.PendingResult pr) {
        final Context app = c.getApplicationContext();
        ONE.execute(() -> {
            try {
                update(app);
            } finally {
                if (pr != null) pr.finish();
            }
        });
    }

    // ---------- what is shown: the live game, or the next one ----------

    static final class Model {
        long t;
        boolean live, started, meHome = true;
        String home = LiveGame.TEAM, away = "", comp = "", status = "", clock = "", homeImg = "", awayImg = "";
        int hs, as;

        String opp() {
            return meHome ? away : home;
        }
    }

    static Model model(Context c) {
        long now = System.currentTimeMillis();
        try {
            JSONObject l = NextGameWidget.liveNow(c);
            if (l != null) {
                Model d = new Model();
                d.t = l.optLong("t");
                d.live = d.started = true;
                d.home = l.optString("home", LiveGame.TEAM);
                d.away = l.optString("away", "");
                d.hs = l.optInt("hs");
                d.as = l.optInt("as");
                d.status = l.optString("status");
                d.clock = l.optString("clock");
                d.comp = l.optString("comp");
                d.homeImg = l.optString("homeImg", "");
                d.awayImg = l.optString("awayImg", "");
                d.meHome = l.optBoolean("meHome", true);
                String oi = LiveScheduler.game(c, d.t).optString("img", "");
                if (!oi.isEmpty()) {
                    if (d.meHome) { if (d.awayImg.isEmpty()) d.awayImg = oi; }
                    else if (d.homeImg.isEmpty()) d.homeImg = oi;
                }
                return d;
            }
        } catch (Exception ignored) {
        }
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
            return d;
        } catch (Exception e) {
            return null;
        }
    }

    /** {home crest, away crest}; Hapoel's from the app, the opponent's downloaded once and kept as a file. */
    private static Bitmap[] crests(Context c, Model d) {
        Bitmap me = LiveGame.hapoelCrest(c);
        Bitmap h = d.meHome ? me : NextGameWidget.crest(c, d.homeImg), a = d.meHome ? NextGameWidget.crest(c, d.awayImg) : me;
        return new Bitmap[] {h, a};
    }

    private static String when(long t) {
        SimpleDateFormat f = new SimpleDateFormat("EEE · d.M · HH:mm", new Locale("he"));
        f.setTimeZone(IL);
        return f.format(new Date(t));
    }

    private static String two(long n) {
        return String.format(Locale.US, "%02d", n);
    }

    private static int[] ids(AppWidgetManager m, Context c, Class<?> k) {
        try {
            int[] a = m.getAppWidgetIds(new ComponentName(c, k));
            return a == null ? new int[0] : a;
        } catch (Exception e) {
            return new int[0];
        }
    }

    // ---------- drawing ----------

    static synchronized void update(Context c) {
        long now = System.currentTimeMillis();
        Model d = null;
        int[] gi = new int[0], ci = new int[0];
        try {
            AppWidgetManager m = AppWidgetManager.getInstance(c);
            gi = ids(m, c, GameCardWidget.class);
            ci = ids(m, c, ClockCardWidget.class);
            if (gi.length == 0 && ci.length == 0) return;
            d = model(c);
            Bitmap[] cr = d != null ? crests(c, d) : new Bitmap[2];
            for (int id : gi) {
                try {
                    m.updateAppWidget(id, pickGame(c, m.getAppWidgetOptions(id), d, cr));
                } catch (Exception ignored) {
                }
            }
            for (int id : ci) {
                try {
                    m.updateAppWidget(id, pickClock(c, m.getAppWidgetOptions(id), d, cr, now));
                } catch (Exception ignored) {
                }
            }
        } catch (Exception ignored) {
        } finally {
            // always the next redraw – a redraw that failed once must never leave the countdown running past zero
            try {
                schedule(c, d, now, gi.length > 0 ? GameCardWidget.class : ClockCardWidget.class, gi.length > 0 ? gi : ci);
            } catch (Exception ignored) {
            }
        }
    }

    private static int minH(Bundle o) {
        return o != null ? o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 110) : 110;
    }

    private static RemoteViews pickGame(Context c, Bundle o, Model d, Bitmap[] cr) {
        RemoteViews slim = game(c, d, cr, true), full = game(c, d, cr, false);
        if (Build.VERSION.SDK_INT >= 31) {
            Map<SizeF, RemoteViews> mp = new HashMap<>();
            mp.put(new SizeF(110f, 40f), slim);
            mp.put(new SizeF(170f, 150f), full);
            return new RemoteViews(mp);
        }
        return minH(o) < 140 ? slim : full;
    }

    private static RemoteViews pickClock(Context c, Bundle o, Model d, Bitmap[] cr, long now) {
        RemoteViews slim = clock(c, d, cr, now, 0), base = clock(c, d, cr, now, 1), big = clock(c, d, cr, now, 2), tall = clock(c, d, cr, now, 3);
        if (Build.VERSION.SDK_INT >= 31) {
            Map<SizeF, RemoteViews> mp = new HashMap<>();
            mp.put(new SizeF(150f, 40f), slim);
            mp.put(new SizeF(170f, 126f), base);
            mp.put(new SizeF(170f, 200f), big);
            mp.put(new SizeF(170f, 250f), tall);
            return new RemoteViews(mp);
        }
        int h = minH(o);
        return h < 110 ? slim : h < 190 ? base : h < 240 ? big : tall;
    }

    /**
     * The countdown in four boxes: days, hours, minutes, seconds. Days and hours are text (redrawn when the hour turns);
     * the minutes and the seconds are two views of one ticking Chronometer ("MM:SS", counting down), each cropped to its
     * two digits – the minutes box shows the start of it, the seconds box the end. The crop is exactly two digits of the
     * device's font (Android 12+; before that the layout's own width, which is close).
     */
    private static void countdown(Context c, RemoteViews v, int[] id, float dp, long left) {
        long days = left / DAY, hours = (left % DAY) / HOUR, rest = left % HOUR;
        v.setTextViewText(id[0], two(days));
        v.setTextViewText(id[1], two(hours));
        long base = SystemClock.elapsedRealtime() + rest;
        v.setChronometer(id[2], base, null, true);
        v.setChronometer(id[3], base, null, true);
        if (Build.VERSION.SDK_INT >= 24) {
            v.setChronometerCountDown(id[2], true);
            v.setChronometerCountDown(id[3], true);
        }
        if (Build.VERSION.SDK_INT >= 31) {
            float w = ClockWidget.twoDigitsPx(c, dp);
            v.setViewLayoutWidth(id[4], w, android.util.TypedValue.COMPLEX_UNIT_PX);
            v.setViewLayoutWidth(id[5], w, android.util.TypedValue.COMPLEX_UNIT_PX);
        }
    }

    private static final int[] G2 = {R.id.g2_dd, R.id.g2_hh, R.id.g2_mm, R.id.g2_ss, R.id.g2_mmc, R.id.g2_ssc};
    private static final int[] C2 = {R.id.c2_dd, R.id.c2_hh, R.id.c2_mm, R.id.c2_ss, R.id.c2_mmc, R.id.c2_ssc};

    private static void crest(RemoteViews v, int id, Bitmap b) {
        if (b != null) v.setImageViewBitmap(id, b);
        else v.setImageViewResource(id, android.R.color.transparent);
    }

    // ---------- the game card ----------

    private static RemoteViews game(Context c, Model d, Bitmap[] cr, boolean slim) {
        RemoteViews v = new RemoteViews(c.getPackageName(), slim ? R.layout.w2_game_slim : R.layout.w2_game);
        v.setOnClickPendingIntent(R.id.g2_root, LiveGame.open(c, d == null ? 0 : d.t));
        // every visibility on every redraw: the launcher applies a redraw onto the views it already shows
        v.setViewVisibility(R.id.g2_live, View.GONE);
        v.setViewVisibility(R.id.g2_count, View.GONE);
        v.setViewVisibility(R.id.g2_scorebox, View.GONE);
        if (slim) v.setViewVisibility(R.id.g2_oc, View.VISIBLE);
        if (d == null) {
            v.setTextViewText(R.id.g2_comp, RLM + "אין משחקים קרובים");
            v.setTextViewText(R.id.g2_title, RLM + LiveGame.TEAM);
            return v;
        }
        String comp = ClockWidget.shortComp(d.comp);
        v.setTextViewText(R.id.g2_title, RLM + "נגד " + d.opp());
        long left = d.t - System.currentTimeMillis();
        if (d.live) {
            String st = d.status + (d.clock.isEmpty() ? "" : (d.status.isEmpty() ? "" : " · ") + d.clock);
            crest(v, R.id.g2_home_crest, cr[0]);   // the host on the right, the guest on the left
            crest(v, R.id.g2_away_crest, cr[1]);
            v.setTextViewText(R.id.g2_mid, RLM + d.hs + " – " + d.as);
            v.setViewVisibility(R.id.g2_scorebox, View.VISIBLE);
            if (slim) {
                v.setViewVisibility(R.id.g2_oc, View.GONE);
                v.setTextViewText(R.id.g2_comp, RLM + "● לייב" + (st.isEmpty() ? "" : " · " + st));
            } else {
                v.setViewVisibility(R.id.g2_live, View.VISIBLE);
                v.setTextViewText(R.id.g2_comp, comp.isEmpty() ? "" : RLM + comp);
                v.setTextViewText(R.id.g2_sub, RLM + st);
            }
        } else if (left <= 0) {
            v.setTextViewText(R.id.g2_comp, RLM + (comp.isEmpty() ? "" : comp + " · ") + "המשחק התחיל");
            v.setTextViewText(R.id.g2_mid, "VS");
            v.setViewVisibility(R.id.g2_scorebox, View.VISIBLE);
            crest(v, R.id.g2_home_crest, cr[0]);
            crest(v, R.id.g2_away_crest, cr[1]);
            if (!slim) v.setTextViewText(R.id.g2_sub, RLM + "התוצאה תופיע בקרוב");
        } else {
            v.setTextViewText(R.id.g2_comp, RLM + (comp.isEmpty() ? "" : comp + " · ") + when(d.t));
            v.setViewVisibility(R.id.g2_count, View.VISIBLE);
            countdown(c, v, G2, slim ? 17f : 28f, left);
        }
        return v;
    }

    // ---------- the clock ----------

    /** kind: 0 – one row, 1 – with the next game, 2 – taller (big time), 3 – also with the club's titles. */
    private static RemoteViews clock(Context c, Model d, Bitmap[] cr, long now, int kind) {
        int layout = kind == 0 ? R.layout.w2_clock_slim : kind == 1 ? R.layout.w2_clock : kind == 2 ? R.layout.w2_clock_big : R.layout.w2_clock_tall;
        RemoteViews v = new RemoteViews(c.getPackageName(), layout);
        v.setOnClickPendingIntent(R.id.c2_root, LiveGame.open(c, d == null ? 0 : d.t));
        Calendar cal = Calendar.getInstance(IL);
        cal.setTimeInMillis(now);
        v.setTextViewText(R.id.c2_day, RLM + "יום " + DAYS[cal.get(Calendar.DAY_OF_WEEK) - 1]);
        v.setTextViewText(R.id.c2_greg, String.format(Locale.ROOT, "%d.%d.%d", cal.get(Calendar.DAY_OF_MONTH),
            cal.get(Calendar.MONTH) + 1, cal.get(Calendar.YEAR)));
        String heb = ClockWidget.hebrewDate(now >= ClockWidget.sunset(now) ? now + DAY : now); // the Hebrew day begins at sunset
        v.setTextViewText(R.id.c2_heb, RLM + heb);
        v.setViewVisibility(R.id.c2_heb, heb.isEmpty() ? View.GONE : View.VISIBLE);
        if (kind == 0) return v;
        // the next game / the live score strip; every visibility on every redraw
        v.setViewVisibility(R.id.c2_game, d == null ? View.GONE : View.VISIBLE);
        v.setViewVisibility(R.id.c2_count, View.GONE);
        v.setViewVisibility(R.id.c2_score, View.GONE);
        if (d == null) return v;
        Bitmap opp = d.meHome ? cr[1] : cr[0];
        crest(v, R.id.c2_opp, opp);
        String comp = ClockWidget.shortComp(d.comp);
        long left = d.t - now;
        if (d.live) {
            String st = d.status + (d.clock.isEmpty() ? "" : (d.status.isEmpty() ? "" : " · ") + d.clock);
            v.setTextViewText(R.id.c2_op, RLM + d.home + " – " + d.away);
            v.setTextViewText(R.id.c2_when, RLM + "לייב" + (st.isEmpty() ? "" : " · " + st));
            v.setTextViewText(R.id.c2_score, RLM + d.hs + " – " + d.as);
            v.setViewVisibility(R.id.c2_score, View.VISIBLE);
        } else if (left <= 0) {
            v.setTextViewText(R.id.c2_op, RLM + d.home + " – " + d.away);
            v.setTextViewText(R.id.c2_when, RLM + "המשחק התחיל");
        } else {
            v.setTextViewText(R.id.c2_op, RLM + d.opp());
            v.setTextViewText(R.id.c2_when, RLM + (comp.isEmpty() ? "" : comp + " · ") + when(d.t));
            v.setViewVisibility(R.id.c2_count, View.VISIBLE);
            countdown(c, v, C2, 14f, left);
        }
        return v;
    }

    // ---------- the next redraw: midnight (dates), sunset (Hebrew date), the turn of an hour of the countdown, tip-off ----------

    private static void schedule(Context c, Model d, long now, Class<?> to, int[] ids) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null || ids.length == 0) return;
        Calendar mid = Calendar.getInstance(IL);
        mid.setTimeInMillis(now);
        mid.add(Calendar.DAY_OF_MONTH, 1);
        mid.set(Calendar.HOUR_OF_DAY, 0);
        mid.set(Calendar.MINUTE, 0);
        mid.set(Calendar.SECOND, 5);
        mid.set(Calendar.MILLISECOND, 0);
        long at = Math.min(mid.getTimeInMillis(), now + 30 * MIN), ss = ClockWidget.sunset(now);
        if (ss > now) at = Math.min(at, ss + 5_000L);
        if (d != null && !d.live) {
            long left = d.t - now;
            if (left > 0) {
                long rest = left % HOUR;
                at = Math.min(at, now + (rest > 0 ? rest : HOUR) + 300L); // the hours (and days) go down – right at the turn
                at = Math.min(at, d.t + 1_000L);
            }
        }
        Intent i = new Intent(c, to).setAction(AppWidgetManager.ACTION_APPWIDGET_UPDATE).putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, ids);
        PendingIntent pi = PendingIntent.getBroadcast(c, 7303, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        try {
            boolean exact = Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms();
            if (exact && Build.VERSION.SDK_INT >= 23) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
            else if (exact) am.setExact(AlarmManager.RTC_WAKEUP, at, pi);
            else if (Build.VERSION.SDK_INT >= 23) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
            else am.set(AlarmManager.RTC_WAKEUP, at, pi);
        } catch (Exception ignored) {
        }
    }
}
