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
        try (InputStream in = getClass().getResourceAsStream("/club-schedule.html")) {
            byte[] b = new byte[8192];
            for (int n; (n = in.read(b)) > 0; ) o.write(b, 0, n);
        }
        page = o.toString("UTF-8");
        now = new SimpleDateFormat("yyyy-MM-dd HH:mm Z", Locale.US).parse("2026-12-29 12:00 +0200").getTime();
    }

    private List<ScheduleWatch.Change> run(String p) {
        return ScheduleWatch.diff(seen, ScheduleWatch.parse(p, "", 2026), now);
    }

    /** The page with one game (by its start time) moved to another time. */
    private String move(String from, String to) {
        return swap("data-start=\"" + from + "+00:00\"", "data-start=\"" + to + "+00:00\"");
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
        List<ScheduleWatch.Game> l = ScheduleWatch.parse(page, "", 2026);
        assertEquals(46, l.size());
        int tbd = 0, played = 0;
        java.util.Set<String> ids = new java.util.HashSet<>();
        for (ScheduleWatch.Game g : l) {
            assertFalse(g.id, g.comp.isEmpty());
            assertTrue(g.id, ids.add(g.id));
            assertTrue(g.home + g.away, g.home.equals(LiveGame.TEAM) != g.away.equals(LiveGame.TEAM));
            if (g.time.isEmpty()) tbd++;
            if (g.played) played++;
        }
        assertEquals(13, tbd);
        assertEquals(28, played);
        assertEquals(14, ScheduleWatch.parse(page, "", 2025).size());
    }

    /** The club's spellings come out as the names on 365scores. */
    @Test public void namesAsOn365() {
        java.util.Set<String> all = new java.util.TreeSet<>();
        for (ScheduleWatch.Game g : ScheduleWatch.parse(page, "", 2026)) {
            all.add(g.home);
            all.add(g.away);
        }
        for (String n : new String[]{"הפועל באר שבע/דימונה", "עירוני קרית אתא", "הפועל עירוני אילת", "אולימפיה לובליאנה", "סאן פאבלו בורגוס", "טרטונה",
            "רוסטוק סיוולבס", "ריגה", "אריס סלוניקי", "מכבי עירוני רמת גן", "הפועל גליל עליון", "בורג אן-ברס"}) assertTrue(n + " " + all, all.contains(n));
    }

    @Test public void firstTimeAndNoChangeAreSilent() {
        assertEquals(0, run(page).size());
        assertEquals(0, run(page).size());
    }

    @Test public void timeSet() {
        run(page);
        String p = move("2027-01-17T16:00:00", "2027-01-17T18:55:00");
        assertEquals("נקבעה שעת המשחק | ליגת ווינר | מכבי אשדוד מול הפועל ירושלים | יום ראשון 17.1 בשעה 20:55", one(run(p)));
        assertEquals(0, run(p).size());
    }

    /** 18:00 on the club's page is "not set yet", unless the league's site shows 18:00 too. */
    @Test public void sixIsRealOnlyWhenTheLeagueSaysSo() {
        run(page);
        String league = "<td>17/01/2027 18:00</td><td>24/01/2027 לא סופי</td>";
        assertEquals("נקבעה שעת המשחק | ליגת ווינר | מכבי אשדוד מול הפועל ירושלים | יום ראשון 17.1 בשעה 18:00",
            one(ScheduleWatch.diff(seen, ScheduleWatch.parse(page, league, 2026), now)));
        // the league's site is down the next time
        assertEquals(0, run(page).size());
    }

    @Test public void timeChanged() {
        run(page);
        assertEquals("שעת המשחק השתנתה | ליגת ווינר | הפועל ירושלים מול הפועל גליל עליון | יום ראשון 10.1 בשעה 20:15 (במקום 18:30)",
            one(run(move("2027-01-10T16:30:00", "2027-01-10T18:15:00"))));
    }

    @Test public void dateChanged() {
        run(page);
        assertEquals("מועד המשחק השתנה | ליגת ווינר | מכבי אשדוד מול הפועל ירושלים | שבת 16.1 בשעה 19:00 (במקום 17.1)",
            one(run(move("2027-01-17T16:00:00", "2027-01-16T17:00:00"))));
        seen.clear();
        run(page);
        assertEquals("מועד המשחק השתנה | יורוקאפ | הפועל ירושלים מול טרטונה | יום חמישי 14.1 בשעה 21:00 (במקום 13.1)",
            one(run(move("2027-01-13T19:00:00", "2027-01-14T19:00:00"))));
    }

    @Test public void timeRemovedAndBackIsSilent() {
        run(page);
        assertEquals(0, run(move("2027-01-10T16:30:00", "2027-01-10T16:00:00")).size());
        assertEquals(0, run(page).size());
    }

    @Test public void newGame() {
        String without = page.replaceFirst("(?s)<div class=\"schedule-row\"(?:(?!<div class=\"schedule-row\").)*2027-01-17T16.*?(?=<div class=\"schedule-row\")", "");
        assertEquals(45, ScheduleWatch.parse(without, "", 2026).size());
        run(without);
        assertEquals("משחק חדש בלוח המשחקים | ליגת ווינר | מכבי אשדוד מול הפועל ירושלים | יום ראשון 17.1, השעה טרם נקבעה", one(run(page)));
        // a page that lost the game for a while doesn't make it new again
        assertEquals(0, run(without).size());
        assertEquals(0, run(page).size());
    }

    @Test public void playedAndPastGamesAreSilent() {
        run(page);
        assertEquals(0, run(move("2026-12-23T17:00:00", "2026-12-23T17:30:00")).size());
    }

    @Test public void brokenPageIsEmpty() {
        assertEquals(0, ScheduleWatch.parse("<html>error</html>", "", 2026).size());
        assertEquals(0, ScheduleWatch.parse("", "", 2026).size());
    }
}
