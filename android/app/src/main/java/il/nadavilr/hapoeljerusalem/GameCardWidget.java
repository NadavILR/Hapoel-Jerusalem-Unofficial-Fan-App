package il.nadavilr.hapoeljerusalem;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.os.Bundle;

/** New home-screen widget "GameCard" – see W2 (drawing, data and the alarm are shared with the other new widget). */
public class GameCardWidget extends AppWidgetProvider {

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        W2.refreshAsync(c, goAsync());
    }

    /** Resized, or the launcher measured it: pick the layout for the new size. */
    @Override
    public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle o) {
        W2.refreshAsync(c, goAsync());
    }
}
