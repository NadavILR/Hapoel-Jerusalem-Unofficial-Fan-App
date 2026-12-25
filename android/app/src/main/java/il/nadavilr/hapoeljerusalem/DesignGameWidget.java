package il.nadavilr.hapoeljerusalem;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.os.Bundle;
import android.widget.RemoteViews;

/**
 * The next-game widget that takes the design chosen in the app (WidgetArt); NextGameWidget is the original, with one
 * fixed look. One row: the next game with a countdown (days, hours, minutes and seconds), and while the game is on –
 * the score live (from the live score service). Home team on the right. Tapping it opens the game's page in the app.
 */
public class DesignGameWidget extends AppWidgetProvider {

    private static final long MIN = 60_000L, HOUR = 60 * MIN;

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
        NextGameWidget.ONE.execute(() -> {
            try {
                NextGameWidget.all(app); // one alarm redraws all the widgets (see ClockWidget.onUpdate)
            } finally {
                pr.finish();
            }
        });
    }

    // ---------- building the widget ----------

    static synchronized void update(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        int[] ids;
        try {
            ids = m.getAppWidgetIds(new ComponentName(c, DesignGameWidget.class));
        } catch (Exception e) {
            return;
        }
        if (ids == null || ids.length == 0) return;
        NextGameWidget.Model d = NextGameWidget.model(c);
        Bitmap[] crests = d != null ? NextGameWidget.crests(c, d) : new Bitmap[2];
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
    static RemoteViews row(Context c, NextGameWidget.Model d, Bitmap[] cr, float[] size) {
        RemoteViews v = WidgetArt.create(c, WidgetArt.design(c), WidgetArt.ROW);
        WidgetArt.game(c, v, d, cr);
        WidgetArt.fit(c, v, WidgetArt.ROW, size[0], size[1]);
        return v;
    }

    // ---------- the next refresh: the day changes in the countdown, tip-off, and every 30 minutes ----------

    private static void schedule(Context c, NextGameWidget.Model d) {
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
        Intent i = new Intent(c, DesignGameWidget.class).setAction(AppWidgetManager.ACTION_APPWIDGET_UPDATE);
        try {
            i.putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS,
                AppWidgetManager.getInstance(c).getAppWidgetIds(new ComponentName(c, DesignGameWidget.class)));
        } catch (Exception ignored) {
        }
        PendingIntent pi = PendingIntent.getBroadcast(c, 7303, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        try {
            // exact: the minutes and seconds count down by themselves and run past zero ("−00:17") if the redraw at the
            // turn of the hour comes late – an inexact alarm can be minutes late while the phone sleeps
            if (am.canScheduleExactAlarms()) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
            else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
        } catch (Exception ignored) {
        }
    }
}
