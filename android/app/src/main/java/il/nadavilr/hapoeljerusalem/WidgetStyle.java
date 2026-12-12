package il.nadavilr.hapoeljerusalem;

import android.content.Context;
import android.content.SharedPreferences;
import android.widget.RemoteViews;

/**
 * The widgets follow the design picked in the app (Settings › Design): classic (the layouts as they are), Material 3
 * Expressive, One UI or iOS. Only the surfaces change – the card and its boxes; the text, crests and the live tag stay.
 * A view a layout does not have is skipped by RemoteViews, so one list serves every layout.
 */
final class WidgetStyle {
    private static final String PREFS = "hpj_design";

    private WidgetStyle() { }

    static String get(Context c) {
        String d = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("d", "classic");
        return "m3".equals(d) || "oneui".equals(d) || "ios".equals(d) ? d : "classic";
    }

    /** Saves the design; true when it changed (then the widgets are redrawn). */
    static boolean set(Context c, String d) {
        if (!"m3".equals(d) && !"oneui".equals(d) && !"ios".equals(d)) d = "classic";
        SharedPreferences p = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        if (d.equals(p.getString("d", "classic"))) return false;
        p.edit().putString("d", d).apply();
        return true;
    }

    private static final int[] ROOTS = {R.id.k_root, R.id.w_root};
    private static final int[] BOXES = {R.id.k_b1, R.id.k_b2, R.id.k_b3, R.id.k_b4, R.id.k_hbox, R.id.k_abox,
        R.id.w_days_box, R.id.w_b2, R.id.w_b3, R.id.w_b4, R.id.w_status};
    private static final int[] SCORE_BOXES = {R.id.w_hbox, R.id.w_abox};
    private static final int[] CARDS = {R.id.k_card};

    static void apply(Context c, RemoteViews v) {
        String d = get(c);
        if ("classic".equals(d)) return;
        boolean m3 = "m3".equals(d), ios = "ios".equals(d);
        bg(v, ROOTS, m3 ? R.drawable.wd_m3_bg : ios ? R.drawable.wd_ios_bg : R.drawable.wd_ou_bg);
        bg(v, BOXES, m3 ? R.drawable.wd_m3_box : ios ? R.drawable.wd_ios_box : R.drawable.wd_ou_box);
        bg(v, SCORE_BOXES, m3 ? R.drawable.wd_m3_sbox : ios ? R.drawable.wd_ios_sbox : R.drawable.wd_ou_sbox);
        bg(v, CARDS, m3 ? R.drawable.wd_m3_card : ios ? R.drawable.wd_ios_card : R.drawable.wd_ou_card);
    }

    private static void bg(RemoteViews v, int[] ids, int res) {
        for (int id : ids) v.setInt(id, "setBackgroundResource", res);
    }
}
