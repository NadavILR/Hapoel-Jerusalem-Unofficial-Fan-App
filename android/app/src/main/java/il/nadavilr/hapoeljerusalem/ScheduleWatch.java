package il.nadavilr.hapoeljerusalem;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.HashMap;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TimeZone;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * "A new game or a changed time in the schedule" notifications. Part of LiveFixtures' background check (every 6 hours,
 * and when the app is opened): reads the schedule on the club's official site – the source that decides the dates and
 * times in the app too – and compares it with what it saw the last time. 365scores is not used for this: it shows a
 * made-up 20:00 / 21:00 for games whose time was not set yet.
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
    private static final String PREFS = "hpj-live", RLM = "\u200F";
    private static final int MANY_ID = 63450, ONE_ID = 63500, MAX_GAMES = 4;
    /** Tells the app to open the schedule page (instead of a game's tip-off time). */
    private static final long OPEN_SCHEDULE = 1;
    private static final TimeZone IL = TimeZone.getTimeZone("Asia/Jerusalem");
    private static final String[] MONTHS = {"ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"};
    private static final String[] DAYS = {"ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"};
    /** The club site's short names → the names the app shows (as on 365scores). */
    private static final Map<String, String> NAMES = new HashMap<>();

    static {
        String[][] n = {
            {"הפועל י-ם", LiveGame.TEAM}, {"הפועל ת\"א", "הפועל תל אביב"}, {"מכבי ת\"א", "מכבי תל אביב"},
            {"מכבי ר\"ג", "מכבי עירוני רמת גן"}, {"מכבי רמת גן", "מכבי עירוני רמת גן"}, {"הפועל ב\"ש", "הפועל באר שבע/דימונה"},
            {"נס ציונה", "עירוני נס ציונה"}, {"קריית אתא", "עירוני קרית אתא"}, {"ראשון לציון", "מכבי ראשון לציון"},
            {"גליל עליון", "הפועל גליל עליון"}, {"הפועל אילת", "הפועל עירוני אילת"}, {"דרטונה", "טרטונה"}, {"ריגה זלי", "ריגה"},
            {"בורגוס", "סאן פאבלו בורגוס"}, {"צדביטה אולימפיה", "אולימפיה לובליאנה"}, {"בורג", "בורג אן-ברס"},
            // EuroCup teams Hapoel may still meet, as the club has written them in other seasons
            {"אריס", "אריס סלוניקי"}, {"ריגאס זלי", "ריגה"}, {"סן פבלו בורגוס", "סאן פאבלו בורגוס"},
            {"בורג-אן-ברס", "בורג אן-ברס"}, {"לה לגונה טנריפה", "טנריפה"}, {"רומא באסקט", "רומא"},
            {"מקסימה רומא", "Maxima Roma"}, {"שיאוליאי", "שאולאי"}, {"פרנקפורט", "סקיליינרס פרנקפורט"},
            {"טורק טלקום", "טלקום אנקרה"}, {"קלוז' נפוקה", "נאפוקה"}, {"קלוז'-נאפוקה", "נאפוקה"}, {"קלוז'", "נאפוקה"},
            {"טופאש", "טופאס"}, {"כמניץ", "חמקאטס חמניץ"}, {"נפטונאס", "נפטונס"}, {"ורוצלאב", "וורוצלאב"},
            {"שלונסק", "וורוצלאב"}, {"שלונסק ורוצלאב", "וורוצלאב"}, {"בחצ'שהיר", "באצ'שהיר"}, {"בהצ'שהיר", "באצ'שהיר"},
            {"פאוק", "פאוק סלוניקי"}, {"PAOK", "פאוק סלוניקי"}, {"בוסנה", "KK בוסנה"}, {"בוטבגרד", "בלקן"}};
        for (String[] x : n) NAMES.put(x[0], x[1]);
    }

    private ScheduleWatch() {
    }

    // ---------- the page ----------

    private static final Pattern WHEN = Pattern.compile("class=\"date-time[^\"]*\"[^>]*>(.*?)</div>", Pattern.DOTALL),
        ID = Pattern.compile("GameId=(\\d+)"), DAY = Pattern.compile("(\\d{1,2})\\s+ב([א-ת]+)"), TIME = Pattern.compile("(\\d{1,2}):(\\d\\d)"),
        CYCLE = Pattern.compile("class=\"cycle[^\"]*\"[^>]*>(.*?)</div>", Pattern.DOTALL),
        TEAMS = Pattern.compile("<a[^>]*>([^<]*)<span>\\s*נגד\\s*</span>([^<]*)</a>"),
        SCORE = Pattern.compile("class=\"score\"[^>]*>(.*?)</div>", Pattern.DOTALL);

    /** All of Hapoel's games on the page of the season that opens in {@code year}. */
    static List<Game> parse(String html, int year) {
        List<Game> out = new ArrayList<>();
        String[] parts = html.split("<div class=\"game\\s*\">");
        for (int i = 1; i < parts.length; i++) {
            String p = parts[i];
            Matcher w = WHEN.matcher(p), id = ID.matcher(p), tm = TEAMS.matcher(p);
            if (!w.find() || !id.find() || !tm.find()) continue;
            String when = text(w.group(1));
            Matcher d = DAY.matcher(when), t = TIME.matcher(when);
            if (!d.find()) continue;
            int mo = 0;
            for (int m = 0; m < 12; m++) if (MONTHS[m].equals(d.group(2))) mo = m + 1;
            if (mo == 0) continue;
            Game g = new Game();
            g.id = id.group(1);
            g.date = (mo >= 8 ? year : year + 1) + "-" + two(mo) + "-" + two(Integer.parseInt(d.group(1)));
            if (t.find()) g.time = two(Integer.parseInt(t.group(1))) + ":" + t.group(2);
            Matcher c = CYCLE.matcher(p);
            while (c.find()) {
                String x = text(c.group(1));
                if (!x.isEmpty() && !x.startsWith("(")) g.label = x.replace("Winner", "ווינר").replace("ווינר סל", "ווינר");
            }
            g.comp = comp(g.label);
            g.home = name(tm.group(1));
            g.away = name(tm.group(2));
            Matcher s = SCORE.matcher(p);
            String sc = s.find() ? text(s.group(1)) : "";
            g.played = sc.matches("\\d+:\\d+") && !"0:0".equals(sc);
            out.add(g);
        }
        return out;
    }

    private static String two(int n) {
        return n < 10 ? "0" + n : String.valueOf(n);
    }

    private static String text(String s) {
        return s.replaceAll("<[^>]+>", " ").replace("&quot;", "\"").replace("&#39;", "'").replace("&nbsp;", " ").replace("&amp;", "&")
            .replaceAll("\\s+", " ").trim();
    }

    private static String name(String s) {
        String n = text(s), v = NAMES.get(n);
        return v != null ? v : n;
    }

    /** The app's competition key (its per-competition notification setting). */
    private static String comp(String l) {
        return l.contains("יורוקאפ") ? "euro" : l.contains("סופר") ? "super" : l.contains("הכנה") ? "prep" : l.contains("גביע המדינה") ? "cup"
            : l.contains("גביע") ? "wcup" : l.contains("ליגת") ? "league" : "";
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

    /** In the background. The list is kept up to date also when the setting is off, so turning it on starts from now. */
    static synchronized void check(Context c) throws Exception {
        int year = Integer.parseInt(LivePlay.season().substring(1));
        List<Game> games = parse(LivePlay.get("https://hapoel.co.il/games?cYear=" + (year + 1) + "&cMode=2"), year);
        if (games.isEmpty()) return;
        Map<String, String> seen = new LinkedHashMap<>();
        JSONObject o = new JSONObject(prefs(c).getString("schedSeen", "{}"));
        for (Iterator<String> k = o.keys(); k.hasNext(); ) {
            String id = k.next();
            seen.put(id, o.optString(id));
        }
        List<Change> all = diff(seen, games, System.currentTimeMillis()), out = new ArrayList<>();
        prefs(c).edit().putString("schedSeen", new JSONObject(seen).toString()).commit();
        if (!prefs(c).getBoolean("sched", true) || !NotificationManagerCompat.from(c).areNotificationsEnabled()) return;
        for (Change x : all) if (LiveScheduler.compOn(c, x.g.comp)) out.add(x);
        post(c, out);
        note(c, out);
    }

    /** One game – its own notification; several at once (the league sets a few rounds together) – one with a line for each. */
    static void post(Context c, List<Change> list) {
        if (list.isEmpty()) return;
        Change a = list.get(0);
        if (list.size() == 1) {
            String l = a.g.label.isEmpty() ? "" : RLM + a.g.label + "\n";
            show(c, ONE_ID + (int) (Long.parseLong(a.g.id) % 400), a.title, matchup(a.g) + "\n" + RLM + when(a), l + RLM + matchup(a.g) + "\n" + RLM + when(a), tip(a.g));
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
