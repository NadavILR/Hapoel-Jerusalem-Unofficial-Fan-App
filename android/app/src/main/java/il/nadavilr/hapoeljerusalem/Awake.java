package il.nadavilr.hapoeljerusalem;

import android.content.Context;
import android.os.PowerManager;

/**
 * Keeps the phone's processor awake while a game is followed. A foreground service alone does not: with the screen off
 * the phone falls asleep, and the next check of the score waits until something else wakes it.
 * {@link #more} is called at every check and holds only a little longer than the wait until the next one, so nothing is
 * left behind if the service dies.
 */
final class Awake {
    private final PowerManager.WakeLock lock;

    Awake(Context c, String name) {
        PowerManager pm = (PowerManager) c.getSystemService(Context.POWER_SERVICE);
        lock = pm != null ? pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "hpj:" + name) : null;
        if (lock != null) lock.setReferenceCounted(false);
    }

    void more(long ms) {
        try {
            if (lock != null) lock.acquire(ms);
        } catch (Exception ignored) {
        }
    }

    void off() {
        try {
            if (lock != null && lock.isHeld()) lock.release();
        } catch (Exception ignored) {
        }
    }

    boolean held() {
        return lock != null && lock.isHeld();
    }
}
