package il.nadavilr.hapoeljerusalem;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import java.time.DateTimeException;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZonedDateTime;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.TimeZone;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * "A new game or a changed time in the schedule" notifications. Part of LiveFixtures' background check (every 6 hours,
 * and when the app is opened): reads the schedule on the club's official site and compares it with what it saw the last
 * time. As in the app, a Winner League game's date, time and round come first from the league administration's site
 * (basket.co.il). 365scores is not used for this: it shows a made-up 20:00 / 21:00 for games whose time was not set yet.
 */
final class ScheduleWatch {

    /** One game on the club's page. {@code time} is "" while the time is not final. */
    static final class Game {
        String id, date, time = "", comp = "", label = "", home = "", away = "";
        boolean played;

        String key() {
            return time.isEmpty() ? date : date + " " + time;
        }
    }

    /** One of Hapoel's games on the league administration's site. {@code time} is "" while it says "לא סופי". */
    private static final class Row {
        String date, time, home, away, round = "";
        boolean league;
    }

    /** One thing to tell the user. {@code was}: the date / time before ("" for a new game or a time set for the first time). */
    static final class Change {
        final Game g;
        final String title, was;

        Change(Game g, String title, String was) {
            this.g = g;
            this.title = title;
            this.was = was;
        }
    }

    static final String T_NEW = "משחק חדש בלוח המשחקים", T_SET = "נקבעה שעת המשחק", T_TIME = "שעת המשחק השתנתה",
        T_DATE = "מועד המשחק השתנה", T_MANY = "עדכונים בלוח המשחקים";
    private static final String PREFS = "hpj-live", SEEN = "schedSeen2", RLM = "\u200F";
    private static final int MANY_ID = 63450, ONE_ID = 63500, MAX_GAMES = 4;
    /** Tells the app to open the schedule page (instead of a game's tip-off time). */
    private static final long OPEN_SCHEDULE = 1;
    private static final TimeZone IL = TimeZone.getTimeZone("Asia/Jerusalem");
    private static final String[] DAYS = {"ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"};
    /** The club site's short names → the names the app shows (as on 365scores). */
    private static final Map<String, String> NAMES = new HashMap<>();

    static {
        String[][] n = {
            {"הפועל י-ם", LiveGame.TEAM}, {"הפועל ת\"א", "הפועל תל אביב"}, {"מכבי ת\"א", "מכבי תל אביב"},
            {"מכבי ר\"ג", "מכבי עירוני רמת גן"}, {"מכבי רמת גן", "מכבי עירוני רמת גן"}, {"הפועל ב\"ש", "הפועל באר שבע/דימונה"},
            {"נס ציונה", "עירוני נס ציונה"}, {"קריית אתא", "עירוני קרית אתא"}, {"ראשון לציון", "מכבי ראשון לציון"},
            {"גליל עליון", "הפועל גליל עליון"}, {"הפועל באר שבע", "הפועל באר שבע/דימונה"}, {"עירוני קריית אתא", "עירוני קרית אתא"}, {"הפועל אילת", "הפועל עירוני אילת"}, {"דרטונה", "טרטונה"}, {"ריגה זלי", "ריגה"},
            {"בורגוס", "סאן פאבלו בורגוס"}, {"צדביטה אולימפיה", "אולימפיה לובליאנה"}, {"בורג", "בורג אן-ברס"},
            // EuroCup teams Hapoel may still meet, as the club has written them in other seasons
            {"אריס", "אריס סלוניקי"}, {"ריגאס זלי", "ריגה"}, {"סן פבלו בורגוס", "סאן פאבלו בורגוס"},
            {"בורג-אן-ברס", "בורג אן-ברס"}, {"לה לגונה טנריפה", "טנריפה"}, {"רומא באסקט", "רומא"},
            {"מקסימה רומא", "Maxima Roma"}, {"שיאוליאי", "שאולאי"}, {"פרנקפורט", "סקיליינרס פרנקפורט"},
            {"טורק טלקום", "טלקום אנקרה"}, {"קלוז' נפוקה", "נאפוקה"}, {"קלוז'-נאפוקה", "נאפוקה"}, {"קלוז'", "נאפוקה"},
            {"טופאש", "טופאס"}, {"כמניץ", "חמקאטס חמניץ"}, {"נפטונאס", "נפטונס"}, {"ורוצלאב", "וורוצלאב"},
            {"שלונסק", "וורוצלאב"}, {"שלונסק ורוצלאב", "וורוצלאב"}, {"בחצ'שהיר", "באצ'שהיר"}, {"בהצ'שהיר", "באצ'שהיר"},
            {"צדביטה אולימפיה ליובליאנה", "אולימפיה לובליאנה"}, {"סאן פבלו בורגוס", "סאן פאבלו בורגוס"}, {"דרטונה באסקט", "טרטונה"},
            {"רוסטוק סיוולוס", "רוסטוק סיוולבס"}, {"פאוק", "פאוק סלוניקי"}, {"PAOK", "פאוק סלוניקי"}, {"בוסנה", "KK בוסנה"}, {"בוטבגרד", "בלקן"}};
        for (String[] x : n) NAMES.put(x[0], x[1]);
    }

    private ScheduleWatch() {
    }

    // ---------- the page ----------

    private static final Pattern START = Pattern.compile("data-start=\"([^\"]+)\""), SEASON = Pattern.compile("data-season-year=\"([^\"]*)\""),
        STATUS = Pattern.compile("data-event-status=\"([^\"]*)\""), META = Pattern.compile("class=\"schedule-row__meta\"[^>]*>(.*?)</div>", Pattern.DOTALL),
        SPAN = Pattern.compile("<span[^>]*>(.*?)</span>", Pattern.DOTALL),
        TEAM = Pattern.compile("class=\"schedule-row__team-name\"[^>]*>(.*?)</span>", Pattern.DOTALL),
        CELL = Pattern.compile("<td[^>]*>(.*?)</td>", Pattern.DOTALL), DATE = Pattern.compile("^(\\d\\d)/(\\d\\d)/(\\d{4})(?:\\s+(\\d\\d:\\d\\d))?"),
        ROUND = Pattern.compile("^ליגת[^,]*,\\s*(מחזור \\d+)$");
    /** The time the club's page shows for an Israeli game whose time was not set yet. */
    static final String SOFT = "18:00";

    /**
     * All of Hapoel's games on the club's page (hapoel.co.il/schedule) in the season that opens in {@code year}. The page
     * has no game number, so a game's id is its competition, the two teams, and which of their games it is this season.
     * {@code league}: Hapoel's page on the league administration's site. It decides the date, the time and the round of the
     * league games ({@link #official}), and tells a real 18:00 from the club's "not set yet" 18:00 in the cups.
     */
    static List<Game> parse(String html, String league, int year) {
        List<Game> out = new ArrayList<>();
        String season = year + "/" + two((year + 1) % 100);
        Map<String, Integer> nth = new HashMap<>();
        Set<String> real = new HashSet<>();
        List<Row> rows = rows(league);
        for (Row r : rows) real.add(r.date + " " + r.time);
        String[] parts = html.split("<div class=\"schedule-row\"");
        for (int i = 1; i < parts.length; i++) {
            String p = parts[i];
            Matcher se = SEASON.matcher(p), w = START.matcher(p), st = STATUS.matcher(p), me = META.matcher(p), tm = TEAM.matcher(p);
            if (!se.find() || !season.equals(se.group(1)) || !w.find() || !me.find() || !tm.find()) continue;
            String status = st.find() ? st.group(1) : "", home = text(tm.group(1));
            if (!tm.find() || status.matches("(?i).*(cancel|postpon|abandon).*")) continue;
            Game g = new Game();
            try {
                ZonedDateTime z = OffsetDateTime.parse(w.group(1)).atZoneSameInstant(IL.toZoneId());
                g.date = z.toLocalDate().toString();
                g.time = two(z.getHour()) + ":" + two(z.getMinute());
            } catch (DateTimeException e) {
                continue;
            }
            g.home = name(home);
            g.away = name(tm.group(1));
            if (g.home.equals(LiveGame.TEAM) == g.away.equals(LiveGame.TEAM)) continue;
            List<String> meta = new ArrayList<>();
            for (Matcher m = SPAN.matcher(me.group(1)); m.find(); ) meta.add(text(m.group(1)));
            g.played = status.matches("(?i).*(finish|ended|closed).*");
            g.comp = comp(meta.isEmpty() ? "" : meta.get(0));
            g.label = label(g.comp, meta, g.played);
            if (!g.played && SOFT.equals(g.time) && !g.comp.equals("euro") && !g.comp.equals("prep") && !real.contains(g.key())) g.time = "";
            String pair = g.comp + "|" + g.home + "|" + g.away;
            Integer n = nth.get(pair);
            nth.put(pair, n == null ? 1 : n + 1);
            g.id = pair + "|" + (n == null ? 1 : n + 1);
            out.add(g);
        }
        official(out, rows);
        return out;
    }

    /** Hapoel's games on the league administration's site (basket.co.il/team.asp). */
    private static List<Row> rows(String page) {
        List<Row> out = new ArrayList<>();
        for (String p : page.split("<tr")) {
            List<String> c = new ArrayList<>();
            for (Matcher m = CELL.matcher(p); m.find(); ) c.add(text(m.group(1)));
            Matcher d = c.size() < 5 ? null : DATE.matcher(c.get(0));
            if (d == null || !d.find()) continue;
            Row r = new Row();
            r.date = d.group(3) + "-" + d.group(2) + "-" + d.group(1);
            r.time = d.group(4) == null ? "" : d.group(4);
            r.league = c.get(2).startsWith("ליגת");
            Matcher n = ROUND.matcher(c.get(2));
            if (n.find()) r.round = n.group(1);
            r.home = name(c.get(3));
            r.away = name(c.get(4));
            out.add(r);
        }
        return out;
    }

    static boolean hasRows(String page) {
        return !rows(page).isEmpty();
    }

    /**
     * The league games by the administration's site: its date, time and round. The club's time is used only while the
     * administration's is not final and the club has a real time on the same day; another day on the club's page is the
     * old one, which was not updated there yet.
     */
    private static void official(List<Game> games, List<Row> rows) {
        Set<Row> used = new HashSet<>();
        for (Game g : games) {
            if (!g.comp.equals("league")) continue;
            Row best = null;
            for (Row r : rows)
                if (r.league && !used.contains(r) && r.home.equals(g.home) && r.away.equals(g.away) && (best == null || days(r.date, g.date) < days(best.date, g.date))) best = r;
            if (best == null) continue;
            used.add(best);
            if (!best.round.isEmpty() && g.label.equals("ליגת ווינר")) g.label += ", " + best.round;
            if (g.played) continue;
            if (!best.time.isEmpty()) g.time = best.time;
            else if (!best.date.equals(g.date)) g.time = "";
            g.date = best.date;
        }
    }

    private static long days(String a, String b) {
        return Math.abs(LocalDate.parse(a).toEpochDay() - LocalDate.parse(b).toEpochDay());
    }

    /**
     * The administration's site didn't answer: a league game we already know keeps what we know, except for a time the
     * club has set on the same day. So an old date on the club's page is not reported as a change.
     */
    static List<Game> clubOnly(List<Game> games, Map<String, String> seen) {
        List<Game> out = new ArrayList<>();
        for (Game g : games) {
            String was = seen.get(g.id);
            if (!g.comp.equals("league") || was == null || was.equals(g.date)) out.add(g);
        }
        return out;
    }

    /**
     * Tip-off of an upcoming league game for the alarms and the widget: 0 – not in the list, -1 – the time is not set yet.
     * {@code t}: the time 365scores shows.
     */
    static long leagueTip(List<Game> games, String home, String away, long t) {
        Game best = null;
        for (Game g : games)
            if (g.comp.equals("league") && !g.played && g.home.equals(name(home)) && g.away.equals(name(away)) && (best == null || Math.abs(tip(g) - t) < Math.abs(tip(best) - t))) best = g;
        return best == null ? 0 : best.time.isEmpty() ? -1 : tip(best);
    }

    /** "ליגת ווינר" (the names the app uses), with the stage when it is not the regular season. */
    private static String label(String comp, List<String> meta, boolean played) {
        String n = comp.equals("league") ? "ליגת ווינר" : comp.equals("wcup") ? "גביע ווינר" : comp.equals("euro") ? "יורוקאפ" : comp.equals("prep") ? "משחק הכנה"
            : meta.isEmpty() ? "" : meta.get(0);
        String stage = played || meta.size() < 2 ? "" : meta.get(1);
        return stage.isEmpty() || stage.equals("העונה הסדירה") || !stage.matches(".*[א-ת].*") ? n : n + ", " + stage;
    }

    private static String two(int n) {
        return n < 10 ? "0" + n : String.valueOf(n);
    }

    private static String text(String s) {
        return s.replaceAll("<[^>]+>", " ").replace("&quot;", "\"").replace("&#39;", "'").replace("&nbsp;", " ").replace('\u00A0', ' ').replace("&#8217;", "'").replace("&amp;", "&")
            .replaceAll("\\s+", " ").trim();
    }

    private static String name(String s) {
        String n = text(s), v = NAMES.get(n);
        return v != null ? v : n;
    }

    /** The app's competition key (its per-competition notification setting). */
    private static String comp(String l) {
        String e = l.toLowerCase(Locale.ROOT);
        return l.contains("יורוקאפ") || e.matches("euro ?cup.*") ? "euro" : l.contains("סופר") || e.contains("super cup") ? "super"
            : l.contains("הכנה") || l.contains("ידידות") || e.contains("friendl") ? "prep" : l.contains("גביע המדינה") || e.contains("state cup") ? "cup"
            : l.contains("גביע") || e.contains("league cup") || e.contains("winner cup") ? "wcup" : l.contains("ליגת") || e.contains("super league") ? "league" : "";
    }

    // ---------- what changed ----------

    /**
     * Compares the page with {@code seen} (game id → date and time, updated here). The first time (nothing seen yet)
     * nothing is reported. Games that were played or are in the past are never reported. A game that is missing from
     * the page keeps its last date, so a page that loaded partly doesn't bring "new" games the next time.
     */
    static List<Change> diff(Map<String, String> seen, List<Game> now, long at) {
        boolean first = seen.isEmpty();
        List<Change> out = new ArrayList<>();
        for (Game g : now) {
            String was = seen.get(g.id), is = g.key();
            if (is.equals(was)) continue;
            // the time was taken off the page but the day is the same: keep the time we know, so that when it comes back
            // it is not reported again
            if (was != null && g.time.isEmpty() && was.startsWith(g.date)) continue;
            seen.put(g.id, is);
            if (first || g.played || end(g) < at) continue;
            if (was == null) out.add(new Change(g, T_NEW, ""));
            else if (!was.startsWith(g.date)) out.add(new Change(g, T_DATE, was));
            else if (was.length() <= 10) out.add(new Change(g, T_SET, ""));
            else out.add(new Change(g, T_TIME, was));
        }
        return out;
    }

    private static Calendar cal(Game g) {
        Calendar c = Calendar.getInstance(IL);
        c.clear();
        int h = g.time.isEmpty() ? 12 : Integer.parseInt(g.time.substring(0, 2)), m = g.time.isEmpty() ? 0 : Integer.parseInt(g.time.substring(3));
        c.set(Integer.parseInt(g.date.substring(0, 4)), Integer.parseInt(g.date.substring(5, 7)) - 1, Integer.parseInt(g.date.substring(8)), h, m);
        return c;
    }

    /** Tip-off; for a game without a time, noon – as in the app. */
    static long tip(Game g) {
        return cal(g).getTimeInMillis();
    }

    private static long end(Game g) {
        return g.time.isEmpty() ? tip(g) + 12 * 3_600_000L : tip(g);
    }

    // ---------- the wording ----------

    static String matchup(Game g) {
        return g.home + " מול " + g.away;
    }

    private static String dm(String key) {
        return Integer.parseInt(key.substring(8, 10)) + "." + Integer.parseInt(key.substring(5, 7));
    }

    /** "יום ראשון 17.1 בשעה 20:55 (במקום 20:00)". */
    static String when(Change x) {
        int d = cal(x.g).get(Calendar.DAY_OF_WEEK) - 1;
        String s = (d == 6 ? "" : "יום ") + DAYS[d] + " " + dm(x.g.date) + (x.g.time.isEmpty() ? ", השעה טרם נקבעה" : " בשעה " + x.g.time);
        if (x.was.isEmpty()) return s;
        boolean sameDay = x.was.startsWith(x.g.date);
        return s + " (במקום " + (sameDay ? x.was.substring(11) : dm(x.was)) + ")";
    }

    // ---------- the check ----------

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    static void setOn(Context c, Boolean on) {
        if (on != null) prefs(c).edit().putBoolean("sched", on).apply();
    }

    /** The app was opened: check now, but not more than once in 30 minutes. */
    static void opened(Context c) {
        long now = System.currentTimeMillis(), last = prefs(c).getLong("schedAt", 0);
        if (last <= now && now - last < 30 * 60_000L) return;
        prefs(c).edit().putLong("schedAt", now).apply();
        LiveFixtures.runNow(c);
    }

    private static final long LEAGUE_OUT = 3 * 24 * 3_600_000L;

    /**
     * In the background. The list is kept up to date also when the setting is off, so turning it on starts from now.
     * Returns the games, for the alarms (empty if the schedule couldn't be read).
     */
    static synchronized List<Game> check(Context c) throws Exception {
        int year = Integer.parseInt(LivePlay.season().substring(1));
        String league = "";
        try {
            league = LivePlay.get("https://basket.co.il/team.asp?TeamId=2114");
        } catch (Exception ignored) { // then what we know about the league games stays (clubOnly), and an 18:00 is "not set yet"
        }
        long at = System.currentTimeMillis();
        boolean official = hasRows(league);
        if (official) prefs(c).edit().putLong("leagueAt", at).apply();
        List<Game> games = parse(LivePlay.get("https://hapoel.co.il/schedule/"), league, year);
        if (games.isEmpty()) return games;
        Map<String, String> seen = new LinkedHashMap<>();
        JSONObject o = new JSONObject(prefs(c).getString(SEEN, "{}"));
        for (Iterator<String> k = o.keys(); k.hasNext(); ) {
            String id = k.next();
            seen.put(id, o.optString(id));
        }
        if (!official && at - prefs(c).getLong("leagueAt", 0) < LEAGUE_OUT) games = clubOnly(games, seen);
        List<Change> all = diff(seen, games, at), out = new ArrayList<>();
        prefs(c).edit().remove("schedSeen").putString(SEEN, new JSONObject(seen).toString()).commit();
        if (!prefs(c).getBoolean("sched", true) || !NotificationManagerCompat.from(c).areNotificationsEnabled()) return games;
        for (Change x : all) if (LiveScheduler.compOn(c, x.g.comp)) out.add(x);
        post(c, out);
        note(c, out);
        return games;
    }

    static int noteId(Game g) {
        return ONE_ID + Math.floorMod(g.id.hashCode(), 400);
    }

    /** One game – its own notification; several at once (the league sets a few rounds together) – one with a line for each. */
    static void post(Context c, List<Change> list) {
        if (list.isEmpty()) return;
        Change a = list.get(0);
        if (list.size() == 1) {
            String l = a.g.label.isEmpty() ? "" : RLM + a.g.label + "\n";
            show(c, noteId(a.g), a.title, matchup(a.g) + "\n" + RLM + when(a), l + RLM + matchup(a.g) + "\n" + RLM + when(a), tip(a.g));
            return;
        }
        StringBuilder b = new StringBuilder();
        for (int i = 0; i < list.size() && i < MAX_GAMES; i++) {
            Change x = list.get(i);
            b.append(i > 0 ? "\n" : "").append(RLM).append("• ").append(T_NEW.equals(x.title) ? "חדש: " : "").append(matchup(x.g)).append("\n").append(RLM).append(when(x));
        }
        if (list.size() > MAX_GAMES) b.append("\n").append(RLM).append("ועוד ").append(list.size() - MAX_GAMES).append(" משחקים");
        show(c, MANY_ID, T_MANY, list.size() + " משחקים נוספו או עודכנו", b.toString(), OPEN_SCHEDULE);
    }

    private static void show(Context c, int id, String title, String line, String big, long open) {
        En.load(c);
        LiveScoreService.ensureScheduleChannel(c);
        Intent i = new Intent(c, MainActivity.class).setAction("il.nadavilr.hapoeljerusalem.SCHED." + id)
            .addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP).putExtra(LiveGame.EXTRA_OPEN, open);
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, LiveScoreService.SCHED_CHANNEL)
            .setSmallIcon(R.drawable.ic_stat_hpj)
            .setColor(Color.parseColor("#D21919"))
            .setContentTitle(En.out(RLM + title))
            .setContentText(En.out(RLM + line))
            .setStyle(new NotificationCompat.BigTextStyle().bigText(En.out(big)))
            .setContentIntent(PendingIntent.getActivity(c, 0, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT))
            .setAutoCancel(true)
            .setGroup(NotifGroup.KEY)
            .setSortKey("2")
            .setPriority(NotificationCompat.PRIORITY_DEFAULT);
        try {
            NotificationManagerCompat.from(c).notify(id, b.build());
        } catch (SecurityException ignored) {
        }
        NotifGroup.refresh(c);
    }

    /** Keeps the same updates for the app's own notification centre, until the app takes them. */
    private static synchronized void note(Context c, List<Change> list) throws Exception {
        if (list.isEmpty()) return;
        JSONArray a = new JSONArray(prefs(c).getString("schedNotes", "[]"));
        for (int i = 0; i < list.size() && i < 12; i++) {
            Change x = list.get(i);
            a.put(new JSONObject().put("t", x.title + " · " + matchup(x.g) + " · " + when(x)).put("ts", System.currentTimeMillis()));
        }
        prefs(c).edit().putString("schedNotes", a.toString()).commit();
    }

    static synchronized String takeNotes(Context c) {
        String s = prefs(c).getString("schedNotes", "[]");
        prefs(c).edit().remove("schedNotes").commit();
        return s;
    }
}
