package il.nadavilr.hapoeljerusalem;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.BroadcastReceiver;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;

/**
 * The widgets that follow the app's design, whose clock and countdown are images in the design's own digits (WidgetArt.own): redrawn at every turn
 * of a minute, and while a countdown shows also in its middle (WidgetArt.countdown). The alarm never wakes the phone – with the screen off nobody sees the clock, and Android runs it the moment
 * the screen is on again. Also when the phone's time or time zone is changed.
 */
public class WidgetTick extends BroadcastReceiver {

    @Override
    public void onReceive(Context c, Intent i) {
        final Context app = c.getApplicationContext();
        if (!WidgetArt.own(app) || !any(app)) return;
        final PendingResult pr = goAsync();
        NextGameWidget.ONE.execute(() -> {
            try {
                DesignGameWidget.update(app);
                DesignClockWidget.update(app);
            } catch (Exception ignored) {
            } finally {
                if (pr != null) pr.finish();
            }
        });
    }

    private static boolean any(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        return m != null && m.getAppWidgetIds(new ComponentName(c, DesignClockWidget.class)).length + m.getAppWidgetIds(new ComponentName(c, DesignGameWidget.class)).length > 0;
    }

    /** The next turn of a minute; none when they are the phone's live text, or when there is no such widget. */
    static void schedule(Context c) {
        try {
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            PendingIntent pi = PendingIntent.getBroadcast(c, 7305, new Intent(c, WidgetTick.class), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
            if (WidgetArt.own(c) && any(c)) {
                long now = System.currentTimeMillis(), min = WidgetArt.minute(now);
                NextGameWidget.Model d = NextGameWidget.model(c);
                boolean half = d != null && !d.live && !d.started && now + 500 < min + 30_000L;
                am.setExact(AlarmManager.RTC, min + (half ? 30_000L : 60_000L), pi);
            }
            else am.cancel(pi);
        } catch (Exception ignored) {
        }
    }
}
