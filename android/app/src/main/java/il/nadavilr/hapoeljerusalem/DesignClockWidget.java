package il.nadavilr.hapoeljerusalem;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.view.View;
import android.widget.RemoteViews;
import java.util.Calendar;
import java.util.Locale;
import java.util.TimeZone;

/**
 * The clock widget that takes the app's design (ClockWidget is the original, with one fixed look). 5×2, down to three
 * columns: a big clock (the system's TextClock – it ticks on its own), the day, the date
 * (changes at midnight) and the Hebrew date (changes at sunset in Jerusalem, as the Hebrew calendar does), the club's
 * crest and titles, and the next game: a countdown, or the live score. Its look is the design chosen in the app
 * (WidgetArt). Refreshed at midnight, when an hour of the countdown runs out, at tip-off, and whenever the app syncs.
 */
public class DesignClockWidget extends AppWidgetProvider {

    private static final long MIN = 60_000L, HOUR = 60 * MIN, DAY = 24 * HOUR;
    private static final TimeZone IL = TimeZone.getTimeZone("Asia/Jerusalem");

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        final PendingResult pr = goAsync();
        final Context app = c.getApplicationContext();
        NextGameWidget.ONE.execute(() -> {
            try {
                NextGameWidget.all(app); // one alarm redraws all the widgets (see ClockWidget.onUpdate)
            } finally { pr.finish(); }
        });
    }

    /** The widget was resized, or the launcher measured it (e.g. after a screen-resolution change): fit it again. */
    @Override
    public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, android.os.Bundle o) {
        onUpdate(c, m, new int[] {id});
    }

    static void update(Context c) {
        long now = System.currentTimeMillis();
        NextGameWidget.Model d = null;
        try {
            AppWidgetManager m = AppWidgetManager.getInstance(c);
            int[] ids = m.getAppWidgetIds(new ComponentName(c, DesignClockWidget.class));
            if (ids == null || ids.length == 0) return;
            d = NextGameWidget.model(c);
            Bitmap[] cr = d != null ? NextGameWidget.crests(c, d) : new Bitmap[2];
            for (int id : ids) {
                try {
                    android.os.Bundle o = m.getAppWidgetOptions(id);
                    m.updateAppWidget(id, new RemoteViews(clock(c, now, d, cr, WidgetArt.size(o, true, WidgetArt.CLOCK)), clock(c, now, d, cr, WidgetArt.size(o, false, WidgetArt.CLOCK))));
                } catch (Exception ignored) {
                }
            }
        } catch (Exception ignored) {
        } finally {
            // always the next redraw – a redraw that failed once must never leave the countdown running past zero
            try { schedule(c, now, d); } catch (Exception ignored) { }
        }
    }

    /** The widget at one size (dp), in the design that is on in the app. */
    static RemoteViews clock(Context c, long now, NextGameWidget.Model d, Bitmap[] cr, float[] size) {
        int kind = WidgetArt.clockKind(size[0], size[1]);
        RemoteViews v = WidgetArt.create(c, WidgetArt.design(c), kind);
        if (ClockWidget.EUROCUP_WINS > 0) {
            v.setImageViewResource(R.id.k_i4, R.drawable.cw_t_eurocup);
            v.setTextViewText(R.id.k_l4, "יורוקאפ");
            v.setTextViewText(R.id.k_n4, String.valueOf(1 + ClockWidget.EUROCUP_WINS));
        }
        Calendar cal = Calendar.getInstance(IL);
        cal.setTimeInMillis(now);
        v.setTextViewText(R.id.c_day, "\u200Fיום " + ClockWidget.DAYS[cal.get(Calendar.DAY_OF_WEEK) - 1]);
        v.setTextViewText(R.id.c_greg, String.format(Locale.ROOT, "%d.%d.%d", cal.get(Calendar.DAY_OF_MONTH), cal.get(Calendar.MONTH) + 1, cal.get(Calendar.YEAR)));
        String heb = ClockWidget.hebrewDate(now >= ClockWidget.sunset(now) ? now + DAY : now); // the Hebrew day begins at sunset
        v.setTextViewText(R.id.c_heb, "\u200F" + heb);
        v.setViewVisibility(R.id.c_heb, heb.isEmpty() ? View.GONE : View.VISIBLE);
        v.setViewVisibility(R.id.c_l2, heb.isEmpty() ? View.GONE : View.VISIBLE);
        WidgetArt.game(c, v, d, cr);
        WidgetArt.fit(c, v, kind, size[0], size[1]);
        return v;
    }

    // ---------- the next refresh: midnight (dates), the end of a day of the countdown, tip-off ----------

    private static void schedule(Context c, long now, NextGameWidget.Model g) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        Calendar mid = Calendar.getInstance(IL);
        mid.setTimeInMillis(now);
        mid.add(Calendar.DAY_OF_MONTH, 1);
        mid.set(Calendar.HOUR_OF_DAY, 0);
        mid.set(Calendar.MINUTE, 0);
        mid.set(Calendar.SECOND, 5);
        mid.set(Calendar.MILLISECOND, 0);
        long at = Math.min(mid.getTimeInMillis(), now + 30 * MIN), ss = ClockWidget.sunset(now);
        if (ss > now) at = Math.min(at, ss + 5_000L); // the Hebrew date changes at sunset
        if (g != null) {
            long left = g.t - now;
            if (left > 0) {
                long rest = left % HOUR;
                at = Math.min(at, now + (rest > 0 ? rest : HOUR) + 300L); // the hours (and days) go down – right at the turn
            } else at = Math.min(at, g.t + 3 * HOUR + 60_000L);
        }
        Intent i = new Intent(c, DesignClockWidget.class).setAction(AppWidgetManager.ACTION_APPWIDGET_UPDATE);
        try {
            i.putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, AppWidgetManager.getInstance(c).getAppWidgetIds(new ComponentName(c, DesignClockWidget.class)));
        } catch (Exception ignored) {
        }
        PendingIntent pi = PendingIntent.getBroadcast(c, 7304, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        try {
            // exact: the minutes and seconds count down by themselves and run past zero ("−00:17") if the redraw at the
            // turn of the hour comes late – an inexact alarm can be minutes late while the phone sleeps
            if (am.canScheduleExactAlarms()) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
            else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
        } catch (Exception ignored) {
        }
    }
}
