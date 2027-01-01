package il.nadavilr.hapoeljerusalem;

import android.content.Context;
import android.content.Intent;
import androidx.core.app.NotificationManagerCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * The live score card from the app's side:
 * - sync({on, games:[{t, c, eg}], jer:{shirt: name}}) – live-score setting, the next games and Hapoel's roster;
 *   if a game is on right now, the card starts immediately;
 * - demoGame({game}) – test mode (three taps on the home button): plays the simulated game; demo({...}) – the test screen: the card once;
 * - takeOpen() – the game whose card was tapped ({t}: its tip-off), once, so the app opens that game's page.
 */
@CapacitorPlugin(name = "LiveActivity")
public class LiveActivityPlugin extends Plugin {

    private static long pendingOpen;

    /** From AppActivity: the app was opened from the live score card. */
    static void fromIntent(Intent i) {
        if (i == null) return;
        long t = i.getLongExtra(LiveGame.EXTRA_OPEN, 0);
        if (t > 0) {
            pendingOpen = t;
            i.removeExtra(LiveGame.EXTRA_OPEN);
        }
    }

    /** After the app posted a notification (with the group key "hpj-all"): keep the app's notifications one group. */
    /** The app design is dark at the top of the screen: white status bar icons, also in the phone's light theme. */
    @PluginMethod
    public void statusBar(PluginCall call) {
        boolean dark = call.getBoolean("dark", false);
        getContext().getSharedPreferences("hpj-ui", Context.MODE_PRIVATE).edit().putBoolean("darkBars", dark).apply();
        // the home-screen widgets take the design that is on in the app
        if (WidgetArt.setDesign(getContext(), call.getString("design"))) NextGameWidget.refresh(getContext());
        if (getActivity() instanceof AppActivity) getActivity().runOnUiThread(() -> ((AppActivity) getActivity()).applyStatusBarIcons());
        call.resolve();
    }

    /** The app's mode (www/js/core/theme.js): {@code mode} – auto, light or dark. */
    @PluginMethod
    public void theme(PluginCall call) {
        String mode = call.getString("mode", "auto");
        if (getActivity() instanceof AppActivity) getActivity().runOnUiThread(() -> ((AppActivity) getActivity()).setTheme(mode));
        call.resolve();
    }

    /** The opening animation (www/js/opening.js): {@code ready} – the page is drawn; {@code skip} – end it now; {@code on} – turned on or off in the settings. */
    @PluginMethod
    public void opening(PluginCall call) {
        Boolean on = call.getBoolean("on");
        if (getActivity() instanceof AppActivity) getActivity().runOnUiThread(() -> {
            if (on != null) ((AppActivity) getActivity()).setOpening(on);
            else ((AppActivity) getActivity()).pageReady(Boolean.TRUE.equals(call.getBoolean("skip")));
        });
        call.resolve();
    }

    @PluginMethod
    public void group(PluginCall call) {
        NotifGroup.refresh(getContext());
        call.resolve();
    }

    /**
     * Notification test screen: posts an in-game notification exactly as the live score service does (GameAlerts).
     * testAlert({kind: hour | start | quarter | qstart | final, q, ot, comp, t, meHome, home:{name, score}, away:{name, score}})
     */
    @PluginMethod
    public void testAlert(PluginCall call) {
        Context c = getContext();
        JSObject home = call.getObject("home"), away = call.getObject("away");
        LiveGame g = new LiveGame();
        g.comp = call.getString("comp", "");
        g.meHome = Boolean.TRUE.equals(call.getBoolean("meHome", true));
        g.homeName = home != null ? home.optString("name", "") : "";
        g.awayName = away != null ? away.optString("name", "") : "";
        g.hs = home != null ? home.optInt("score", 0) : 0;
        g.as = away != null ? away.optInt("score", 0) : 0;
        Long t = call.getLong("t");
        long tipOff = t != null ? t : 0L;
        String kind = call.getString("kind", "");
        if ("hour".equals(kind)) GameAlerts.reminder(c, g, tipOff, true);
        else if ("start".equals(kind)) GameAlerts.start(c, g, tipOff, true);
        else if ("quarter".equals(kind)) GameAlerts.quarter(c, g, call.getInt("q", 1), tipOff, true);
        else if ("qstart".equals(kind)) GameAlerts.quarterStart(c, g, call.getInt("q", 2), tipOff, true);
        else if ("final".equals(kind)) GameAlerts.fin(c, g, Boolean.TRUE.equals(call.getBoolean("ot", false)), tipOff, true);
        JSObject r = new JSObject();
        r.put("notifications", NotificationManagerCompat.from(c).areNotificationsEnabled());
        call.resolve(r);
    }

    /** Schedule updates found while the app was closed, for its notification centre: {notes: [{t, ts}]}. */
    @PluginMethod
    public void takeNotes(PluginCall call) {
        JSObject r = new JSObject();
        try {
            r.put("notes", new JSArray(ScheduleWatch.takeNotes(getContext())));
        } catch (Exception e) {
            r.put("notes", new JSArray());
        }
        call.resolve(r);
    }

    /** Notification test screen: posts a schedule notification. testSchedule({kind: new | time, date, time, was, comp, home, away}) */
    @PluginMethod
    public void testSchedule(PluginCall call) {
        ScheduleWatch.Game g = new ScheduleWatch.Game();
        boolean isNew = "new".equals(call.getString("kind"));
        g.id = isNew ? "1" : "2";
        g.date = call.getString("date", "");
        g.time = call.getString("time", "");
        g.label = call.getString("comp", "");
        g.home = call.getString("home", "");
        g.away = call.getString("away", "");
        ScheduleWatch.post(getContext(), java.util.Collections.singletonList(
            new ScheduleWatch.Change(g, isNew ? ScheduleWatch.T_NEW : ScheduleWatch.T_TIME, isNew ? "" : g.date + " " + call.getString("was", ""))));
        call.resolve();
    }

    /** Notification test screen: the live card's state on the phone (settings, the game on now, running or not). */
    @PluginMethod
    public void state(PluginCall call) {
        Context c = getContext();
        JSObject r = new JSObject();
        try {
            org.json.JSONObject o = LiveScheduler.state(c);
            java.util.Iterator<String> k = o.keys();
            while (k.hasNext()) {
                String n = k.next();
                r.put(n, o.get(n));
            }
            boolean shown = false;
            for (android.service.notification.StatusBarNotification s : c.getSystemService(android.app.NotificationManager.class).getActiveNotifications())
                if (s.getId() == LiveScoreService.NOTIF_ID) shown = true;
            r.put("shown", shown);
            android.app.NotificationChannel ch = c.getSystemService(android.app.NotificationManager.class).getNotificationChannel(LiveScoreService.CHANNEL);
            r.put("channel", ch == null ? -1 : ch.getImportance());
        } catch (Exception e) {
            r.put("error", String.valueOf(e));
        }
        call.resolve(r);
    }

    /**
     * Share to a story: shareImage({data: base64 file, text, mime?, name?}) – a PNG image or an MP4 video (default PNG) – saves the image in the app's cache and opens Android's
     * share sheet (Instagram / Facebook / WhatsApp story or status, and any other app).
     */
    @PluginMethod
    public void shareImage(PluginCall call) {
        Context c = getContext();
        try {
            byte[] png = android.util.Base64.decode(call.getString("data", ""), android.util.Base64.DEFAULT);
            String mime = call.getString("mime", "image/png");
            if (!"video/mp4".equals(mime)) mime = "image/png";
            String name = "video/mp4".equals(mime) ? "hapoel-story.mp4" : "hapoel-story.png";
            java.io.File dir = new java.io.File(c.getCacheDir(), "share");
            dir.mkdirs();
            java.io.File f = new java.io.File(dir, name);
            try (java.io.FileOutputStream o = new java.io.FileOutputStream(f)) {
                o.write(png);
            }
            android.net.Uri u = androidx.core.content.FileProvider.getUriForFile(c, c.getPackageName() + ".fileprovider", f);
            Intent send = new Intent(Intent.ACTION_SEND).setType(mime).putExtra(Intent.EXTRA_STREAM, u)
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            String text = call.getString("text", "");
            if (text != null && !text.isEmpty()) send.putExtra(Intent.EXTRA_TEXT, text);
            En.load(c);
            Intent ch = Intent.createChooser(send, En.out("שיתוף לסטורי")).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_GRANT_READ_URI_PERMISSION);
            if (getActivity() != null) getActivity().startActivity(ch);
            else c.startActivity(ch);
            call.resolve();
        } catch (Exception e) {
            call.reject("share failed", e);
        }
    }

    /** Opens the app's notification settings screen (for when notifications were blocked) */
    @PluginMethod
    public void openNotifSettings(PluginCall call) {
        Context c = getContext();
        try {
            Intent i;
            i = new Intent(android.provider.Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                .putExtra(android.provider.Settings.EXTRA_APP_PACKAGE, c.getPackageName());
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            c.startActivity(i);
            call.resolve();
        } catch (Exception e) {
            call.reject("cannot open settings", e);
        }
    }

    @PluginMethod
    public void takeOpen(PluginCall call) {
        JSObject r = new JSObject();
        if (pendingOpen > 0) r.put("t", pendingOpen);
        pendingOpen = 0;
        call.resolve(r);
        // the page goes there now: a moment to draw it, under the opening animation
        if (getActivity() instanceof AppActivity) getActivity().getWindow().getDecorView().postDelayed(((AppActivity) getActivity())::pageOpened, 300);
    }

    @PluginMethod
    public void reminders(PluginCall call) {
        Reminders.save(getContext(), call.getArray("list"));
        call.resolve();
    }

    /** The settings, the next games and the players, whenever one of them changes in the app. */
    @PluginMethod
    public void sync(PluginCall call) {
        boolean on = Boolean.TRUE.equals(call.getBoolean("on", false));
        JSArray games = call.getArray("games");
        JSObject jer = call.getObject("jer");
        Boolean bg = call.getBoolean("bg");
        if (bg != null) LiveScheduler.setBackground(getContext(), bg);
        En.save(getContext(), call.getString("lang"), call.getObject("names"));
        LiveScheduler.saveSettings(getContext(), call.getBoolean("quarter"), call.getObject("comps"));
        LiveScheduler.save(getContext(), on, games, jer);
        ScheduleWatch.setOn(getContext(), call.getBoolean("sched"));
        ScheduleWatch.opened(getContext());
        // The app is open: a game on now gets its live card back, even if it was swiped away earlier in the game
        LiveScheduler.undone(getContext());
        NextGameWidget.refresh(getContext());
        JSObject r = new JSObject();
        long now = LiveScheduler.current(getContext());
        if (LiveScheduler.allowed(getContext()) && now > 0) {
            try {
                LiveScoreService.start(getContext(), now);
                r.put("started", true);
            } catch (Exception e) {
                r.put("started", false);
            }
        } else if (!LiveScheduler.allowed(getContext())) {
            LiveScoreService.stop(getContext());
        }
        call.resolve(r);
    }

    /**
     * Background mode on: asks Android to let the app run without battery optimization (the system dialog), so the
     * live card keeps going when the app is closed. Returns {ignoring: whether the app is already exempt}.
     */
    @PluginMethod
    public void background(PluginCall call) {
        Context c = getContext();
        JSObject r = new JSObject();
        boolean ignoring = true;
        android.os.PowerManager pm = (android.os.PowerManager) c.getSystemService(Context.POWER_SERVICE);
        ignoring = pm != null && pm.isIgnoringBatteryOptimizations(c.getPackageName());
        if (!ignoring && Boolean.TRUE.equals(call.getBoolean("ask", true))) {
            try {
                Intent i = new Intent(android.provider.Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS,
                    android.net.Uri.parse("package:" + c.getPackageName())).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                c.startActivity(i);
            } catch (Exception e) {
                try {
                    c.startActivity(new Intent(android.provider.Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)
                        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
                } catch (Exception ignored) {
                }
            }
        }
        r.put("ignoring", ignoring);
        call.resolve(r);
    }

    /** Test mode: the whole simulated game (DemoService.play), or – without one – turns it off. Returns {shown, alerts}. */
    @PluginMethod
    public void demoGame(PluginCall call) {
        Context c = getContext();
        JSObject r = new JSObject(), g = call.getObject("game");
        if (g == null) {
            DemoService.stop(c);
            r.put("shown", false);
        } else {
            // with the notifications off the game is played too: the home-screen widgets show it
            DemoService.play(c, g);
            boolean on = NotificationManagerCompat.from(c).areNotificationsEnabled();
            r.put("shown", on);
            if (!on) r.put("reason", "notifications-off");
            r.put("alerts", GameWatch.on(c, g.optString("c", "")));
        }
        call.resolve(r);
    }

    /**
     * The notification test screen: demo({t, comp, status, clock, play, home:{name, score, img}, away:{name, score, img}})
     * shows the live card once; demo({}) removes it. Runs on Capacitor's plugin thread, so the crests can be downloaded here.
     */
    @PluginMethod
    public void demo(PluginCall call) {
        Context c = getContext();
        JSObject r = new JSObject();
        JSObject home = call.getObject("home"), away = call.getObject("away");
        NotificationManagerCompat nm = NotificationManagerCompat.from(c);
        r.put("shown", false);
        if (home == null || away == null) {
            nm.cancel(LiveScoreService.NOTIF_ID);
            NotifGroup.refresh(c);
        } else if (!nm.areNotificationsEnabled()) {
            r.put("reason", "notifications-off");
        } else {
            LiveGame g = new LiveGame();
            Long t = call.getLong("t");
            g.t = t != null ? t : 0L;
            g.comp = call.getString("comp", "");
            g.status = call.getString("status", "");
            g.clock = call.getString("clock", "");
            g.play = call.getString("play", "");
            g.homeName = home.optString("name", "");
            g.awayName = away.optString("name", "");
            g.hs = home.optInt("score", 0);
            g.as = away.optInt("score", 0);
            g.homeImg = home.optString("img", null);
            g.awayImg = away.optString("img", null);
            g.meHome = g.homeName.contains(LiveGame.TEAM);
            LiveScoreService.ensureChannel(c);
            try {
                nm.notify(LiveScoreService.NOTIF_ID, LiveGame.card(c, g, LiveGame.crestFor(c, g.homeName, g.homeImg), LiveGame.crestFor(c, g.awayName, g.awayImg), false, null));
                NotifGroup.refresh(c);
                r.put("shown", true);
            } catch (SecurityException e) {
                r.put("reason", "notifications-off");
            }
        }
        call.resolve(r);
    }
}
