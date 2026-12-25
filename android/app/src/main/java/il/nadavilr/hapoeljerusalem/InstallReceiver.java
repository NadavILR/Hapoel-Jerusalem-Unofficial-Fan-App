package il.nadavilr.hapoeljerusalem;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;

/**
 * The result of an in-app update installed through PackageInstaller (UpdaterPlugin). When Android needs the user to
 * confirm, it hands over the confirmation screen here; any other result than success is told to the update screen.
 */
public class InstallReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent intent) {
        int status = intent.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
        if (intent.getIntExtra(PackageInstaller.EXTRA_SESSION_ID, -1) != UpdaterPlugin.session) return; // an older try
        if (status == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            Intent confirm = intent.getParcelableExtra(Intent.EXTRA_INTENT, Intent.class);
            if (confirm != null) UpdaterPlugin.confirm(c, confirm);
        } else if (status != PackageInstaller.STATUS_SUCCESS) {
            UpdaterPlugin.failed(status, intent.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE));
        }
    }
}
