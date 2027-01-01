package il.nadavilr.hapoeljerusalem;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

import android.app.Activity;
import android.content.Context;
import android.graphics.Color;
import android.view.View;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.annotation.Config;

/** Light or dark: the choice in the app's settings comes before the phone's mode, and the opening animation takes the same one. */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34)
public class AppModeTest {
    private final Context c = RuntimeEnvironment.getApplication();

    private void choose(String mode) { c.getSharedPreferences("hpj-ui", Context.MODE_PRIVATE).edit().putString("theme", mode).apply(); }

    private void all(boolean phoneDark) {
        assertEquals("not chosen", phoneDark, AppActivity.isDark(c));
        choose("light");
        assertFalse(AppActivity.isDark(c));
        opening(false);
        choose("dark");
        assertTrue(AppActivity.isDark(c));
        opening(true);
        choose("auto");
        assertEquals(phoneDark, AppActivity.isDark(c));
        opening(phoneDark);
    }

    /** The phone's bars over the animation: dark signs on white, white signs on black. */
    private void opening(boolean dark) {
        AppActivity.alive = 0;
        Activity a = Robolectric.buildActivity(MainActivity.class).create().get();
        assertEquals(dark ? Color.BLACK : Color.WHITE, a.getWindow().getNavigationBarColor());
        boolean darkSigns = (a.getWindow().getDecorView().getSystemUiVisibility() & View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR) != 0
            || (a.getWindow().getInsetsController() != null && (a.getWindow().getInsetsController().getSystemBarsAppearance() & android.view.WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS) != 0);
        assertEquals(!dark, darkSigns);
    }

    @Test @Config(qualifiers = "notnight") public void lightPhone() { all(false); }

    @Test @Config(qualifiers = "night") public void darkPhone() { all(true); }
}
