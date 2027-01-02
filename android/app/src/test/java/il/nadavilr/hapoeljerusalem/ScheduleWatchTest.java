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
    private String page, league;
    private long now;
    private final Map<String, String> seen = new HashMap<>();

    @Before public void up() throws Exception {
        page = read("/club-schedule.html");
        league = read("/league-team.html");
        now = new SimpleDateFormat("yyyy-MM-dd HH:mm Z", Locale.US).parse("2026-12-29 12:00 +0200").getTime();
    }

    private String read(String name) throws Exception {
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        try (InputStream in = getClass().getResourceAsStream(name)) {
            byte[] b = new byte[8192];
            for (int n; (n = in.read(b)) > 0; ) o.write(b, 0, n);
        }
        return o.toString("UTF-8");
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
        ScheduleWatch.diff(seen, ScheduleWatch.parse(page, row("17/01/2027", "18:30", "לא סופי"), 2026), now);
        assertEquals("נקבעה שעת המשחק | ליגת ווינר, מחזור 14 | מכבי אשדוד מול הפועל ירושלים | יום ראשון 17.1 בשעה 18:00",
            one(ScheduleWatch.diff(seen, ScheduleWatch.parse(page, row("17/01/2027", "18:30", "18:00"), 2026), now)));
        // the league's site is down the next time
        assertEquals(0, ScheduleWatch.diff(seen, ScheduleWatch.clubOnly(ScheduleWatch.parse(page, "", 2026), seen), now).size());
    }

    // ---------- the league administration's site comes first ----------

    /** Hapoel's page on the administration's site, with the time of the game on {@code date} replaced. */
    private String row(String date, String from, String to) {
        int a = league.indexOf(date), b = league.indexOf("</tr>", a);
        assertTrue(date, a > 0);
        String r = league.substring(a, b);
        assertTrue(from, r.contains(from));
        return league.substring(0, a) + r.replace(from, to) + league.substring(b);
    }

    private static ScheduleWatch.Game find(List<ScheduleWatch.Game> l, String home, String away) {
        for (ScheduleWatch.Game g : l) if (g.comp.equals("league") && g.home.equals(home) && g.away.equals(away)) return g;
        throw new AssertionError(home + " " + away);
    }

    @Test public void leagueDecidesDateTimeAndRound() {
        List<ScheduleWatch.Game> l = ScheduleWatch.parse(page, league, 2026);
        assertEquals(46, l.size());
        java.util.Set<String> rounds = new java.util.HashSet<>();
        for (ScheduleWatch.Game g : l) if (g.comp.equals("league")) assertTrue(g.key() + " " + g.id + " " + g.label, g.label.matches("ליגת ווינר, מחזור \\d+") && rounds.add(g.label));
        assertEquals(26, rounds.size());
        // the club still has 18:00 ("not set yet"), the administration 18:30
        ScheduleWatch.Game g = find(l, "מכבי אשדוד", LiveGame.TEAM);
        assertEquals("2027-01-17 18:30 ליגת ווינר, מחזור 14", g.key() + " " + g.label);
        // postponed by the administration, the club still has 2.1 at 19:15
        g = find(l, "מכבי ראשון לציון", LiveGame.TEAM);
        assertEquals("2027-05-01 ליגת ווינר, מחזור 12", g.key() + " " + g.label);
        // the EuroCup games stay as on the club's page
        for (int i = 0; i < l.size(); i++) if (!l.get(i).comp.equals("league")) assertEquals(ScheduleWatch.parse(page, "", 2026).get(i).key(), l.get(i).key());
    }

    @Test public void postponedByTheLeague() {
        run(page);
        List<ScheduleWatch.Change> c = ScheduleWatch.diff(seen, ScheduleWatch.parse(page, league, 2026), now);
        assertEquals(2, c.size());
        assertEquals("מועד המשחק השתנה | שבת 1.5, השעה טרם נקבעה (במקום 2.1)", c.get(0).title + " | " + ScheduleWatch.when(c.get(0)));
        assertEquals("נקבעה שעת המשחק | יום ראשון 17.1 בשעה 18:30", c.get(1).title + " | " + ScheduleWatch.when(c.get(1)));
        assertEquals(0, ScheduleWatch.diff(seen, ScheduleWatch.parse(page, league, 2026), now).size());
    }

    /** The club's time counts only while the administration's is not final, and only on the same day. */
    @Test public void clubTimeOnlyAfterTheLeague() {
        String open = row("17/01/2027", "18:30", "לא סופי"), set = move("2027-01-17T16:00:00", "2027-01-17T18:55:00"), old = move("2027-01-17T16:00:00", "2027-01-16T18:55:00");
        assertEquals("2027-01-17 20:55", find(ScheduleWatch.parse(set, open, 2026), "מכבי אשדוד", LiveGame.TEAM).key());
        assertEquals("2027-01-17 18:30", find(ScheduleWatch.parse(set, league, 2026), "מכבי אשדוד", LiveGame.TEAM).key());
        assertEquals("2027-01-17", find(ScheduleWatch.parse(old, open, 2026), "מכבי אשדוד", LiveGame.TEAM).key());
    }

    /** The administration's site doesn't answer: an old date on the club's page is not a change. */
    @Test public void leagueSiteDown() {
        assertTrue(ScheduleWatch.hasRows(league));
        assertFalse(ScheduleWatch.hasRows("<html>error</html>"));
        ScheduleWatch.diff(seen, ScheduleWatch.parse(page, row("17/01/2027", "18:30", "לא סופי"), 2026), now);
        assertEquals(0, ScheduleWatch.diff(seen, ScheduleWatch.clubOnly(ScheduleWatch.parse(page, "", 2026), seen), now).size());
        String p = move("2027-01-17T16:00:00", "2027-01-17T18:55:00");
        assertEquals("נקבעה שעת המשחק | ליגת ווינר | מכבי אשדוד מול הפועל ירושלים | יום ראשון 17.1 בשעה 20:55",
            one(ScheduleWatch.diff(seen, ScheduleWatch.clubOnly(ScheduleWatch.parse(p, "", 2026), seen), now)));
        assertEquals(0, ScheduleWatch.diff(seen, ScheduleWatch.parse(page, league, 2026), now).stream().filter(c -> !c.g.date.equals("2027-01-17")).count());
    }

    /** The alarms and the widget: the same times, by the names of 365scores. */
    @Test public void leagueTip() {
        List<ScheduleWatch.Game> l = ScheduleWatch.parse(page, league, 2026);
        long t = now + 19L * 24 * 3_600_000;
        assertEquals("2027-01-17 18:30", new SimpleDateFormat("yyyy-MM-dd HH:mm", Locale.US) {{ setTimeZone(java.util.TimeZone.getTimeZone("Asia/Jerusalem")); }}
            .format(new java.util.Date(ScheduleWatch.leagueTip(l, "מכבי אשדוד", LiveGame.TEAM, t))));
        assertEquals(-1, ScheduleWatch.leagueTip(l, "מכבי ראשון לציון", LiveGame.TEAM, t));
        assertEquals(-1, ScheduleWatch.leagueTip(l, "הפועל עירוני אילת", LiveGame.TEAM, t));
        assertEquals(0, ScheduleWatch.leagueTip(l, "קבוצה אחרת", LiveGame.TEAM, t));
        assertEquals(0, ScheduleWatch.leagueTip(new java.util.ArrayList<>(), "מכבי אשדוד", LiveGame.TEAM, t));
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
