package il.nadavilr.hapoeljerusalem;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;

import android.app.Notification;
import android.app.NotificationManager;
import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.TextView;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.nio.file.Files;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.After;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.annotation.Config;
import org.robolectric.annotation.GraphicsMode;

/** Every notification in English when the app is in English, and as before when it is in Hebrew. */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34, qualifiers = "w412dp-h915dp-xhdpi")
@GraphicsMode(GraphicsMode.Mode.NATIVE)
public class EnglishNotifyTest {

    private Context c;

    @Before public void setUp() throws Exception {
        c = RuntimeEnvironment.getApplication();
        lang("en");
    }

    @After public void tearDown() throws Exception {
        lang("he"); // the language is static: other tests in the same process expect Hebrew
    }

    private void lang(String l) throws Exception {
        En.save(c, l, new JSONObject().put("מכבי אשדוד", "Maccabi Ashdod").put("אולם", "Ratiopharm Ulm").put("ג׳ארד הארפר", "Jared Harper"));
    }

    private Notification posted(int id) {
        for (android.service.notification.StatusBarNotification s : c.getSystemService(NotificationManager.class).getActiveNotifications())
            if (s.getId() == id) return s.getNotification();
        throw new AssertionError("not posted: " + id);
    }

    private static String get(Notification n, String k) {
        return String.valueOf(n.extras.getCharSequence(k));
    }

    private static LiveGame game() {
        LiveGame g = new LiveGame();
        g.homeName = LiveGame.TEAM;
        g.awayName = "מכבי אשדוד";
        g.comp = "ליגת ווינר, מחזור 13";
        g.status = "רבע 3";
        g.clock = "04:12";
        g.play = "04:15 · ג׳ארד הארפר – שלשה";
        g.hs = 66;
        g.as = 61;
        g.popHome = 3;
        return g;
    }

    @Test public void gameAlerts() {
        LiveGame g = game();
        GameAlerts.start(c, g, 0, false);
        Notification n = posted(GameAlerts.ID);
        assertEquals("Game started", get(n, Notification.EXTRA_TITLE));
        assertEquals("Winner League, Round 13\nHapoel Jerusalem vs Maccabi Ashdod", get(n, Notification.EXTRA_BIG_TEXT));
        String[] end = {"End of 1st quarter", "Halftime", "End of 3rd quarter", "End of 4th quarter", "End of overtime 1", "End of overtime 2"};
        for (int q = 1; q <= 6; q++) {
            GameAlerts.quarter(c, g, q, 0, false);
            assertEquals(end[q - 1], get(posted(GameAlerts.ID), Notification.EXTRA_TITLE));
            assertEquals("Hapoel Jerusalem 66 - 61 Maccabi Ashdod", get(posted(GameAlerts.ID), Notification.EXTRA_TEXT));
        }
        String[] st = {"Start of 2nd quarter", "Start of 3rd quarter", "Start of 4th quarter", "Start of overtime 1"};
        for (int q = 2; q <= 5; q++) {
            GameAlerts.quarterStart(c, g, q, 0, false);
            assertEquals(st[q - 2], get(posted(GameAlerts.ID), Notification.EXTRA_TITLE));
        }
        GameAlerts.fin(c, g, false, 0, false);
        assertEquals("Final – win", get(posted(GameAlerts.ID), Notification.EXTRA_TITLE));
        g.hs = 60;
        GameAlerts.fin(c, g, true, 0, false);
        assertEquals("Final (after overtime) – loss", get(posted(GameAlerts.ID), Notification.EXTRA_TITLE));
    }

    @Test public void schedule() {
        ScheduleWatch.Game g = new ScheduleWatch.Game();
        g.id = "26707";
        g.date = "2027-01-17";
        g.time = "20:55";
        g.label = "ליגת ווינר, מחזור 14";
        g.home = "אולם";
        g.away = LiveGame.TEAM;
        String[][] kinds = {{ScheduleWatch.T_NEW, "New game on the schedule"}, {ScheduleWatch.T_SET, "Game time set"}, {ScheduleWatch.T_TIME, "Game time changed"}, {ScheduleWatch.T_DATE, "Game date changed"}};
        for (String[] k : kinds) {
            ScheduleWatch.post(c, Collections.singletonList(new ScheduleWatch.Change(g, k[0], ScheduleWatch.T_TIME.equals(k[0]) ? "2027-01-17 20:00" : ScheduleWatch.T_DATE.equals(k[0]) ? "2027-01-16 20:55" : "")));
            Notification n = posted(ScheduleWatch.noteId(g));
            assertEquals(k[1], get(n, Notification.EXTRA_TITLE));
            String t = get(n, Notification.EXTRA_BIG_TEXT);
            System.out.println(t.replace("\n", " | "));
            assertEquals("Winner League, Round 14\nRatiopharm Ulm vs Hapoel Jerusalem\nSunday 17.1 at 20:55", t.replaceAll(" \\(was .*\\)", ""));
        }
        List<ScheduleWatch.Change> l = new ArrayList<>();
        for (int i = 0; i < 9; i++) l.add(new ScheduleWatch.Change(g, i == 0 ? ScheduleWatch.T_NEW : ScheduleWatch.T_SET, ""));
        ScheduleWatch.post(c, l);
        Notification n = posted(63450);
        assertEquals("Schedule updates", get(n, Notification.EXTRA_TITLE));
        assertEquals("9 games added or updated", get(n, Notification.EXTRA_TEXT));
        System.out.println(get(n, Notification.EXTRA_BIG_TEXT));
        noHebrew(get(n, Notification.EXTRA_BIG_TEXT));
    }

    @Test public void channelsFollowTheLanguage() throws Exception {
        LiveScoreService.ensureChannel(c);
        LiveScoreService.ensureGameChannel(c);
        LiveScoreService.ensureScheduleChannel(c);
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        assertEquals("Live score", String.valueOf(nm.getNotificationChannel(LiveScoreService.CHANNEL).getName()));
        lang("he");
        assertEquals("תוצאה בלייב", String.valueOf(nm.getNotificationChannel(LiveScoreService.CHANNEL).getName()));
        assertEquals("עדכוני משחק", String.valueOf(nm.getNotificationChannel(LiveScoreService.GAME_CHANNEL).getName()));
        lang("en");
        assertEquals("Game updates", String.valueOf(nm.getNotificationChannel(LiveScoreService.GAME_CHANNEL).getName()));
        assertEquals("Schedule", String.valueOf(nm.getNotificationChannel(LiveScoreService.SCHED_CHANNEL).getName()));
        noHebrew(nm.getNotificationChannel(LiveScoreService.CHANNEL).getDescription() + nm.getNotificationChannel(LiveScoreService.GAME_CHANNEL).getDescription()
            + nm.getNotificationChannel(LiveScoreService.SCHED_CHANNEL).getDescription());
    }

    private static void noHebrew(String s) {
        assertFalse(s, Pattern.compile("[א-ת\u200F]").matcher(s).find());
    }

    /** Every Hebrew text the play-by-play and the statuses are made of has an English wording (not a spelled-out one). */
    @Test public void everyPlayIsTranslated() throws Exception {
        String src = new String(Files.readAllBytes(new File("src/main/java/il/nadavilr/hapoeljerusalem/LivePlay.java").toPath()), "UTF-8");
        Matcher m = Pattern.compile("\"([^\"\\n]*[א-ת][^\"\\n]*)\"").matcher(src.replaceAll("(?m)^\\s*(//|\\*).*$", ""));
        int k = 0;
        while (m.find()) {
            String s = m.group(1);
            if (s.equals("ירושלים")) continue;
            if (s.endsWith(" ")) s += s.startsWith("רבע") ? "2" : "Q2";
            String o = En.out(s);
            noHebrew(o);
            System.out.println(s + " = " + o);
            for (String w : new String[] {"Kli", "Hht", "Sls", "Rib", "Abi", "Psk", "Atg", "Shr", "Siom", "Thi", "Hrb"}) assertFalse(s + " = " + o, o.startsWith(w));
            k++;
        }
        assertFalse(k < 20);
    }

    @Test public void playersInEnglish() throws Exception {
        JSONObject p = new JSONObject().put("firstName", "JARED").put("lastName", "HARPER").put("firstNameLocal", "ג'ארד").put("lastNameLocal", "הארפר").put("jerseyNumber", "1");
        JSONObject d = new JSONObject().put("gameInfo", new JSONObject().put("homeTeam", new JSONObject().put("name", "HAPOEL JERUSALEM").put("players", new JSONArray().put(p))).put("awayTeam", new JSONObject()))
            .put("actions", new JSONObject().put("actions", new JSONArray().put(new JSONObject().put("type", "shot").put("quarter", 2).put("quarterTime", "04:15")
                .put("parameters", new JSONObject().put("team", 1).put("player", "1").put("made", "made").put("points", 3)))));
        assertEquals("04:15 · Jared Harper – Three-pointer made", En.out(LivePlay.segevLine(d, game())));
        lang("he");
        assertEquals("04:15 · ג'ארד הארפר – שלשה", En.out(LivePlay.segevLine(d, game())));
    }

    @Test public void liveCard() throws Exception {
        Bitmap opp;
        try (InputStream in = getClass().getClassLoader().getResourceAsStream("opp.png")) { opp = BitmapFactory.decodeStream(in); }
        for (String l : new String[] {"en", "he"}) {
            lang(l);
            Notification n = LiveGame.card(c, game(), LiveGame.hapoelCrest(c), opp, false, null);
            View v = n.contentView.apply(c, new FrameLayout(c));
            int w = 760;
            v.measure(View.MeasureSpec.makeMeasureSpec(w, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(0, View.MeasureSpec.UNSPECIFIED));
            v.layout(0, 0, w, v.getMeasuredHeight());
            // a one-line text scrolls itself into place just before it is drawn
            for (int id : new int[] {R.id.status, R.id.info, R.id.play}) ((TextView) v.findViewById(id)).onPreDraw();
            Bitmap b = Bitmap.createBitmap(w, v.getMeasuredHeight(), Bitmap.Config.ARGB_8888);
            Canvas k = new Canvas(b);
            k.drawColor(Color.WHITE);
            v.draw(k);
            File f = new File("build/widget-renders/live-" + l + ".png");
            f.getParentFile().mkdirs();
            try (FileOutputStream o = new FileOutputStream(f)) { b.compress(Bitmap.CompressFormat.PNG, 100, o); }
            boolean en = "en".equals(l);
            assertEquals(en, x(v, R.id.home_crest) < x(v, R.id.away_crest));
            assertEquals(en ? "Q3 • 04:12" : "רבע 3 • 04:12", text(v, R.id.status));
            assertEquals(en ? "Winner League, Round 13" : "ליגת ווינר, מחזור 13", text(v, R.id.info));
            assertEquals(en ? "04:15 · J. Harper – 3-pointer made" : "04:15 · ג׳ארד הארפר – שלשה", text(v, R.id.play));
            if (en) noHebrew(get(n, Notification.EXTRA_TITLE) + get(n, Notification.EXTRA_TEXT));
        }
    }

    /** The longest lines, also with three-digit scores: shrunk to fit, never cut. */
    @Test public void longLinesFit() {
        String[][] l = {{"ליגת ווינר – רבע גמר, משחק 3", "04:15 · Gabriel Chachashvili – ריבאונד הגנה"}, {"יורוקאפ – בית א', מחזור 10", "10:00 · Kenneth Lofton Jr. – החטאה מהעונשין"},
            {"גביע המדינה – שמינית גמר", "04:15 · Maccabi Rishon Lezion – פסק זמן"}, {"הסופרקאפ הישראלי", "00:15 · Derthona Basket Tortona – פסק זמן"}, {"ליגת ווינר – פלייאין", "סיום הארכה 1"}};
        for (int w : new int[] {760, 656}) for (String[] s : l) {
            LiveGame g = game();
            g.hs = 104;
            g.as = 101;
            g.comp = s[0];
            g.play = s[1];
            View v = LiveGame.card(c, g, LiveGame.hapoelCrest(c), LiveGame.hapoelCrest(c), false, null).contentView.apply(c, new FrameLayout(c));
            for (int i = 0; i < 2; i++) {
                v.measure(View.MeasureSpec.makeMeasureSpec(w, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(0, View.MeasureSpec.UNSPECIFIED));
                v.layout(0, 0, w, v.getMeasuredHeight());
            }
            for (int id : new int[] {R.id.info, R.id.play}) {
                TextView t = v.findViewById(id);
                System.out.println(w + " " + t.getText() + " : " + t.getTextSize() / 2 + "sp");
                assertEquals(t.getText().toString(), 0, t.getLayout().getEllipsisCount(0));
                assertEquals(1, t.getLineCount());
            }
        }
    }

    private static int x(View root, int id) {
        View v = root.findViewById(id);
        int x = 0;
        for (; v != root; v = (View) v.getParent()) x += v.getLeft();
        return x;
    }

    private static String text(View v, int id) {
        return ((TextView) v.findViewById(id)).getText().toString().replace("\u200F", "");
    }
}
