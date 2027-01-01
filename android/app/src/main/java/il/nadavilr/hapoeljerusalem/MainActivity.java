package il.nadavilr.hapoeljerusalem;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.View;

/**
 * What the phone opens: the app's icon, the widgets and the notifications. Its theme is see-through, and for such a window
 * Android shows no launch screen of its own. It draws the opening animation at once – creating the page's window takes a while
 * and blocks drawing – and opens AppActivity, which goes on with the same animation from the same moment. With nothing to
 * show (the app is open already, the animation is off, from a notification straight to a game) it only passes the request on.
 */
public class MainActivity extends Activity {
    private static MainActivity waiting;
    private OpeningView view;
    private boolean passed;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        if (AppActivity.alive > 0 || !OpeningView.wanted(this, getIntent())) {
            pass();
            finish();
            overridePendingTransition(0, 0);
            return;
        }
        waiting = this;
        OpeningView.restart();
        getWindow().setStatusBarColor(Color.TRANSPARENT);
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
        OpeningView.bars(getWindow(), AppActivity.isDark(this));
        view = new OpeningView(this, this::pass, null);
        setContentView(view);
        new Handler(Looper.getMainLooper()).postDelayed(this::pass, 1200); // also when nothing could be drawn
    }

    /** The same request, to the app's window. */
    private void pass() {
        if (passed || isFinishing()) return;
        passed = true;
        startActivity(new Intent(getIntent()).setClass(this, AppActivity.class)
            .setFlags(Intent.FLAG_ACTIVITY_NO_ANIMATION | Intent.FLAG_ACTIVITY_SINGLE_TOP));
        overridePendingTransition(0, 0);
    }

    /** The app's window covers this one. */
    static void handedOver() {
        MainActivity a = waiting;
        waiting = null;
        if (a == null) return;
        a.finish();
        a.overridePendingTransition(0, 0);
    }

    @Override
    protected void onStop() {
        super.onStop();
        if (view != null) view.onPause();
        if (!isFinishing()) finish(); // covered, or left before it was over: never comes back by itself
    }

    @Override
    protected void onDestroy() {
        if (waiting == this) waiting = null;
        super.onDestroy();
    }
}
