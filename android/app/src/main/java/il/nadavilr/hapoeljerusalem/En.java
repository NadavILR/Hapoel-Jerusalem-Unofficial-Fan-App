package il.nadavilr.hapoeljerusalem;

import android.content.Context;
import android.content.SharedPreferences;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.json.JSONObject;

/**
 * Notifications in the app's language. The app sends its language and its English names of teams and players (sync);
 * the native code works in Hebrew all through (365scores' and the league's texts, the quarter detection), and only the
 * text that goes into a notification passes through {@link #out}: unchanged in Hebrew, translated in English.
 * The wording is the same as in the app (www/js/core/i18n.js, and EN_PT in data/live.js for the plays).
 */
final class En {

    private static final String PREFS = "hpj-live", EDGE1 = "(?<![א-ת])(?:", EDGE2 = ")(?![א-ת])";
    private static final Pattern HEB = Pattern.compile("[א-ת]+(?:[\"'׳״][א-ת]+)*[׳']?");
    /** {pattern, English}: before the words, the longer ones first. */
    private static final List<Object[]> RULES = new ArrayList<>();
    private static final Map<String, String> WORDS = new HashMap<>();
    private static final Pattern WORDS_RE;

    private static volatile boolean on;
    private static volatile String namesJson = "";
    private static volatile Map<String, String> names = new HashMap<>();
    private static volatile Pattern namesRe;

    static {
        String[][] r = {
            {"סיום המשחק \\(לאחר הארכה\\) - ניצחון", "Final (after overtime) – win"}, {"סיום המשחק \\(לאחר הארכה\\) - הפסד", "Final (after overtime) – loss"},
            {"סיום הארכה (\\d)", "End of overtime $1"}, {"התחלת הארכה (\\d)", "Start of overtime $1"}, {"סיום (?:Q|רבע )(\\d)", "End of Q$1"},
            {"סיום OT(\\d)", "End of OT$1"}, {"תחילת (Q|OT)(\\d)", "Start of $1$2"}, {"סיום:", "Final:"}, {"הארכה (\\d)", "OT$1"}, {"רבע (\\d)", "Q$1"},
            {"מחזור (\\d+)", "Round $1"}, {"משחק (\\d+)", "Game $1"}, {"בית א['׳]", "Group A"}, {"בית ב['׳]", "Group B"}, {"בית ג['׳]", "Group C"}, {"בית ד['׳]", "Group D"},
            {" בשעה (\\d\\d:\\d\\d)", " at $1"}, {"\\(במקום ([\\d.:]+)\\)", "(was $1)"}, {"חדש: ", "New: "}, {"ועוד (\\d+) משחקים", "and $1 more"},
            {"(\\d+) משחקים נוספו או עודכנו", "$1 games added or updated"}, {"→  חזרה", "←  Back"}};
        for (String[] x : r) RULES.add(new Object[] {Pattern.compile("(?<![א-ת])" + x[0]), x[1]});
        String[][] w = {
            {"הפועל ירושלים", "Hapoel Jerusalem"}, {"מול", "vs"},
            // tip-off, quarters, final
            {"יושב סופר את הדקות... עוד שעה מתחילים!!!", "Counting the minutes... one hour to go!!!"}, {"תזכורת שעה לפני המשחק", "Reminder one hour before the game"},
            {"המשחק התחיל", "Game started"}, {"סיום רבע ראשון", "End of 1st quarter"}, {"מחצית", "Halftime"}, {"סיום רבע שלישי", "End of 3rd quarter"},
            {"סיום רבע רביעי", "End of 4th quarter"}, {"התחלת רבע שני", "Start of 2nd quarter"}, {"התחלת רבע שלישי", "Start of 3rd quarter"},
            {"התחלת רבע רביעי", "Start of 4th quarter"}, {"סיום המשחק – ניצחון", "Final – win"}, {"סיום המשחק – הפסד", "Final – loss"},
            {"סיום", "Final"}, {"הסתיים", "Final"}, {"לייב", "Live"}, {"הארכה", "Overtime"}, {"הפסקה", "Break"}, {"טרם החל", "Not started"},
            {"שריקת הפתיחה בקרוב", "Tip-off soon"},
            // competitions and stages
            {"ליגת ווינר סל", "Winner League"}, {"ליגת ווינר", "Winner League"}, {"גביע ווינר סל", "Winner Cup"}, {"גביע ווינר", "Winner Cup"},
            {"גביע המדינה", "State Cup"}, {"יורוקאפ", "EuroCup"}, {"משחקי הכנה", "Friendlies"}, {"משחק הכנה", "Friendly"}, {"הסופרקאפ הישראלי", "Israeli Super Cup"},
            {"סופרקאפ", "Super Cup"}, {"שלב הבתים", "Group stage"}, {"שמינית גמר", "Round of 16"}, {"רבע גמר", "Quarter-final"}, {"חצי גמר", "Semi-final"},
            {"גמר", "Final"}, {"פיינל פור", "Final Four"}, {"פלייאוף", "Playoffs"}, {"פלייאין", "Play-in"}, {"סיבוב", "Round"}, {"מחזור", "Round"}, {"משחק", "Game"},
            // plays
            {"שריקת פתיחה", "Tip-off"}, {"סיום המשחק", "Game over"}, {"קליעה ל-2", "2-pointer made"}, {"החטאה ל-2", "2-pointer missed"},
            {"שלשה", "Three-pointer made"}, {"החטאה לשלוש", "Three-pointer missed"}, {"קליעה מהעונשין", "Free throw made"}, {"החטאה מהעונשין", "Free throw missed"},
            {"ריבאונד הגנה", "Defensive rebound"}, {"ריבאונד התקפה", "Offensive rebound"}, {"אסיסט", "Assist"}, {"חטיפה", "Steal"}, {"חסימה", "Block"},
            {"איבוד", "Turnover"}, {"עבירה", "Foul"}, {"עבירת התקפה", "Offensive foul"}, {"עבירה טכנית למאמן", "Coach technical foul"},
            {"עבירה טכנית", "Technical foul"}, {"עבירה בוטה", "Flagrant foul"}, {"פסק זמן טלוויזיוני", "TV timeout"}, {"פסק זמן", "Timeout"}, {"אתגר מאמן", "Coach challenge"},
            // the schedule
            {"משחק חדש בלוח המשחקים", "New game on the schedule"}, {"נקבעה שעת המשחק", "Game time set"}, {"שעת המשחק השתנתה", "Game time changed"},
            {"מועד המשחק השתנה", "Game date changed"}, {"עדכונים בלוח המשחקים", "Schedule updates"}, {"השעה טרם נקבעה", "time not set yet"},
            {"יום ראשון", "Sunday"}, {"יום שני", "Monday"}, {"יום שלישי", "Tuesday"}, {"יום רביעי", "Wednesday"}, {"יום חמישי", "Thursday"}, {"יום שישי", "Friday"}, {"שבת", "Saturday"},
            // the channels in the phone's settings
            {"תוצאה בלייב", "Live score"}, {"התוצאה של המשחק בזמן אמת, בזמן שהפועל ירושלים משחקת", "The score in real time while Hapoel Jerusalem is playing"},
            {"עדכוני משחק", "Game updates"}, {"שריקת הפתיחה, התחלה וסיום של כל רבע, וסיום המשחק", "Tip-off, the start and end of every quarter, and the final score"},
            {"לוח המשחקים", "Schedule"}, {"משחק חדש בלוח המשחקים, או שינוי במועד של משחק", "A new game on the schedule, or a change in a game's date or time"},
            // around the notifications
            {"שיתוף לסטורי", "Share to story"},
            // the widgets
            {"אין משחקים קרובים", "No upcoming games"}, {"לחצו לתוצאה", "Tap for the score"}, {"ימים", "Days"}, {"שעות", "Hours"}, {"דקות", "Min"}, {"שניות", "Sec"},
            {"אליפויות", "Leagues"}, {"גביע יול\"ב", "ULEB Cup"}, {"יום שבת", "Saturday"}, {"יום א'", "Sun"}, {"יום ב'", "Mon"}, {"יום ג'", "Tue"}, {"יום ד'", "Wed"},
            {"יום ה'", "Thu"}, {"יום ו'", "Fri"}, {"יום ש'", "Sat"}, {"חזרה", "Back"}, {"סגירה", "Close"}};
        for (String[] x : w) WORDS.put(x[0], x[1]);
        WORDS_RE = any(WORDS);
    }

    private En() {
    }

    private static Pattern any(Map<String, String> m) {
        List<String> k = new ArrayList<>(m.keySet());
        Collections.sort(k, (a, b) -> b.length() - a.length());
        StringBuilder b = new StringBuilder();
        for (String s : k) b.append(b.length() > 0 ? "|" : "").append(Pattern.quote(s));
        return Pattern.compile(EDGE1 + b + EDGE2);
    }

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    /** From the app: its language ("he" / "en") and {Hebrew name: English name}. */
    static void save(Context c, String lang, JSONObject n) {
        if (lang == null) return;
        boolean changed = !lang.equals(prefs(c).getString("lang", "he"));
        if (n != null && "en".equals(lang) && !n.toString().equals(prefs(c).getString("names", ""))) changed = true;
        SharedPreferences.Editor e = prefs(c).edit().putString("lang", lang);
        if (n != null) e.putString("names", n.toString());
        e.commit();
        load(c);
        if (!changed) return;
        LiveScoreService.renameChannels(c);
        NextGameWidget.refresh(c); // the widgets that follow the app are in its language too
    }

    /** Reads the language. Called before any notification is built (the app itself may not be running). */
    static boolean load(Context c) {
        on = "en".equals(prefs(c).getString("lang", "he"));
        if (!on) return false;
        String j = prefs(c).getString("names", "{}");
        if (!j.equals(namesJson)) {
            Map<String, String> m = new HashMap<>();
            try {
                JSONObject o = new JSONObject(j);
                for (Iterator<String> k = o.keys(); k.hasNext(); ) {
                    String s = k.next();
                    if (!s.isEmpty()) m.put(s, o.optString(s));
                }
            } catch (Exception ignored) {
            }
            names = m;
            namesRe = m.isEmpty() ? null : any(m);
            namesJson = j;
        }
        return true;
    }

    static boolean on() {
        return on;
    }

    /** The text as the user should see it. In English also without the right-to-left marks. */
    static String out(String s) {
        if (!on || s == null) return s;
        String o = s.replace("\u200F", "");
        if (!HEB.matcher(o).find()) return o;
        Pattern n = namesRe;
        if (n != null) o = swap(o, n, names);
        for (Object[] r : RULES) o = ((Pattern) r[0]).matcher(o).replaceAll((String) r[1]);
        o = swap(o, WORDS_RE, WORDS);
        // a name nobody has sent an English form of (a new opponent, a player of the other team)
        Matcher m = HEB.matcher(o);
        StringBuffer b = new StringBuffer();
        while (m.find()) m.appendReplacement(b, Matcher.quoteReplacement(latin(m.group())));
        return m.appendTail(b).toString();
    }

    /** The competition line of the live card: "Winner League – Quarter-final, G3". */
    static String comp(String s) {
        String o = out(s);
        return on && o != null ? o.replace(", Game ", ", G") : o;
    }

    private static final Pattern PLAY = Pattern.compile("^(\\d\\d:\\d\\d · )?(.+) – (.+)$");

    /**
     * The play-by-play line of the live card, which is narrow: "04:15 · J. Harper – 3-pointer made". A long line goes
     * without the play's time (the game clock is right above it).
     */
    static String play(String s) {
        String o = out(s);
        if (!on || o == null) return o;
        o = o.replace("Three-pointer", "3-pointer").replace("Defensive", "Def.").replace("Offensive rebound", "Off. rebound");
        Matcher m = PLAY.matcher(o);
        if (!m.matches()) return o;
        String who = m.group(2), time = m.group(1) == null ? "" : m.group(1);
        int k = who.indexOf(' ');
        if (k > 1 && !m.group(3).endsWith("imeout")) who = who.charAt(0) + "." + who.substring(k); // a timeout: a team's name
        String line = who + " – " + m.group(3);
        return time.length() + line.length() > 34 ? line : time + line;
    }

    private static String swap(String s, Pattern p, Map<String, String> m) {
        Matcher x = p.matcher(s);
        StringBuffer b = new StringBuffer();
        while (x.find()) {
            String v = m.get(x.group());
            x.appendReplacement(b, Matcher.quoteReplacement(v == null ? x.group() : v));
        }
        return x.appendTail(b).toString();
    }

    private static final String ABC = "אבגדהוזחטיךכלםמןנסעףפץצקרשת";
    private static final String[] LAT = {"a", "b", "g", "d", "h", "v", "z", "h", "t", "y", "k", "k", "l", "m", "m", "n", "n", "s", "a", "f", "p", "ts", "ts", "k", "r", "sh", "t"};

    /** A rough Latin spelling, as in the app for names it does not know. */
    private static String latin(String w) {
        StringBuilder b = new StringBuilder();
        for (int i = 0; i < w.length(); i++) {
            char ch = w.charAt(i);
            int k = ABC.indexOf(ch);
            if (k < 0) continue;
            boolean mid = i > 0 && i < w.length() - 1;
            b.append(mid && ch == 'ו' ? "o" : mid && ch == 'י' ? "i" : LAT[k]);
        }
        if (b.length() > 0) b.setCharAt(0, Character.toUpperCase(b.charAt(0)));
        return b.toString();
    }
}
