package il.nadavilr.hapoeljerusalem;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.text.SimpleDateFormat;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.junit.Before;
import org.junit.Test;

/** Schedule notifications, on a saved copy of the club's schedule page. */
public class ScheduleWatchTest {
    private String page;
    private long now;
    private final Map<String, String> seen = new HashMap<>();

    @Before public void up() throws Exception {
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        try (InputStream in = getClass().getResourceAsStream("/club-games.html")) {
            byte[] b = new byte[8192];
            for (int n; (n = in.read(b)) > 0; ) o.write(b, 0, n);
        }
        page = o.toString("UTF-8");
        now = new SimpleDateFormat("yyyy-MM-dd HH:mm Z", Locale.US).parse("2026-12-26 22:00 +0200").getTime();
    }

    private List<ScheduleWatch.Change> run(String p) {
        return ScheduleWatch.diff(seen, ScheduleWatch.parse(p, 2026), now);
    }

    private static String one(List<ScheduleWatch.Change> l) {
        assertEquals(1, l.size());
        return l.get(0).title + " | " + l.get(0).g.label + " | " + ScheduleWatch.matchup(l.get(0).g) + " | " + ScheduleWatch.when(l.get(0));
    }

    private String swap(String a, String b) {
        assertTrue(a, page.contains(a));
        return page.replace(a, b);
    }

    @Test public void readsEveryGame() {
        List<ScheduleWatch.Game> l = ScheduleWatch.parse(page, 2026);
        assertEquals(48, l.size());
        int tbd = 0, played = 0;
        for (ScheduleWatch.Game g : l) {
            assertFalse(g.id, g.comp.isEmpty());
            assertTrue(g.home + g.away, g.home.equals(LiveGame.TEAM) != g.away.equals(LiveGame.TEAM));
            if (g.time.isEmpty()) tbd++;
            if (g.played) played++;
        }
        assertEquals(13, tbd);
        assertEquals(29, played);
    }

    /** The club's spellings (this season's and earlier ones) come out as the names on 365scores. */
    @Test public void namesAsOn365() {
        String[][] n = {{"בחצ'שהיר", "באצ'שהיר"}, {"ורוצלאב", "וורוצלאב"}, {"טורק טלקום", "טלקום אנקרה"}, {"נפטונאס", "נפטונס"}, {"קלוז' נפוקה", "נאפוקה"}};
        for (String[] x : n) {
            assertTrue(page.contains("לה מאן"));
            boolean found = false;
            for (ScheduleWatch.Game g : ScheduleWatch.parse(page.replace("לה מאן", x[0]), 2026)) found |= x[1].equals(g.home) || x[1].equals(g.away);
            assertTrue(x[0], found);
        }
    }

    @Test public void firstTimeAndNoChangeAreSilent() {
        assertEquals(0, run(page).size());
        assertEquals(0, run(page).size());
    }

    @Test public void timeSet() {
        run(page);
        assertEquals("נקבעה שעת המשחק | ליגת ווינר, מחזור 14 | מכבי אשדוד מול הפועל ירושלים | יום ראשון 17.1 בשעה 20:55",
            one(run(swap("17 בינואר, ראשון ", "17 בינואר, ראשון 20:55"))));
        assertEquals(0, run(swap("17 בינואר, ראשון ", "17 בינואר, ראשון 20:55")).size());
    }

    @Test public void timeChanged() {
        run(page);
        assertEquals("שעת המשחק השתנתה | ליגת ווינר, מחזור 13 | הפועל ירושלים מול הפועל גליל עליון | יום ראשון 10.1 בשעה 20:15 (במקום 18:30)",
            one(run(swap("10 בינואר, ראשון 18:30", "10 בינואר, ראשון 20:15"))));
    }

    @Test public void dateChanged() {
        run(page);
        assertEquals("מועד המשחק השתנה | ליגת ווינר, מחזור 14 | מכבי אשדוד מול הפועל ירושלים | שבת 16.1 בשעה 19:00 (במקום 17.1)",
            one(run(swap("17 בינואר, ראשון ", "16 בינואר, שבת 19:00"))));
        assertEquals("מועד המשחק השתנה | יורוקאפ | הפועל ירושלים מול טרטונה | יום חמישי 14.1, השעה טרם נקבעה (במקום 13.1)",
            one(run(swap("17 בינואר, ראשון ", "16 בינואר, שבת 19:00").replace("13 בינואר, רביעי 21:00", "14 בינואר, חמישי "))));
    }

    @Test public void timeRemovedAndBackIsSilent() {
        run(page);
        assertEquals(0, run(swap("10 בינואר, ראשון 18:30", "10 בינואר, ראשון ")).size());
        assertEquals(0, run(page).size());
    }

    @Test public void newGame() {
        String without = page.replaceFirst("(?s)<div class=\"game\">(?:(?!<div class=\"game\">).)*GameId=26743.*?(?=<div class=\"game\">)", "");
        assertEquals(47, ScheduleWatch.parse(without, 2026).size());
        run(without);
        assertEquals("משחק חדש בלוח המשחקים | ליגת ווינר, מחזור 14 | מכבי אשדוד מול הפועל ירושלים | יום ראשון 17.1, השעה טרם נקבעה", one(run(page)));
        // a page that lost the game for a while doesn't make it new again
        assertEquals(0, run(without).size());
        assertEquals(0, run(page).size());
    }

    @Test public void playedAndPastGamesAreSilent() {
        run(page);
        assertEquals(0, run(swap("23 בדצמבר, רביעי 19:00", "23 בדצמבר, רביעי 19:30")).size());
    }

    @Test public void brokenPageIsEmpty() {
        assertEquals(0, ScheduleWatch.parse("<html>error</html>", 2026).size());
        assertEquals(0, ScheduleWatch.parse("", 2026).size());
    }
}
