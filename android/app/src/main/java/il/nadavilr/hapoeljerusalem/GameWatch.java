package il.nadavilr.hapoeljerusalem;

import android.content.Context;

/**
 * Watches a game's updates and sends its notification (GameAlerts) at the tip-off, the end and start of every quarter
 * and the final buzzer. One instance follows one game: the live score service's, or the test mode's simulated one –
 * the same detection for both, so the test mode shows what a real game does.
 */
final class GameWatch {

    private static final long MIN = 60_000L;

    /** True the first time it is asked about a key (start / q1.. / s2.. / end): each event is sent once. */
    interface Once {
        boolean first(String key);
    }

    private int lastQuarter;

    /** Quarter in progress from 365scores' status ("רבע 3" → 3, overtime → 5+), 0 during a break. */
    private static int quarter(String status) {
        if (status == null) return 0;
        java.util.regex.Matcher m = java.util.regex.Pattern.compile("רבע\\s*(\\d)").matcher(status);
        if (m.find()) return Integer.parseInt(m.group(1));
        m = java.util.regex.Pattern.compile("(?i)^Q(\\d)").matcher(status.trim());
        if (m.find()) return Integer.parseInt(m.group(1));
        if (status.contains("הארכה") || status.toUpperCase(java.util.Locale.ROOT).startsWith("OT")) {
            m = java.util.regex.Pattern.compile("(\\d)").matcher(status);
            return 4 + (m.find() ? Integer.parseInt(m.group(1)) : 1);
        }
        return 0;
    }

    /** Whether the app's settings let this competition's game notifications out. */
    static boolean on(Context c, String comp) {
        return LiveScheduler.allowed(c) && LiveScheduler.quarterAlerts(c) && LiveScheduler.compOn(c, comp);
    }

    private int maxQuarter;
    private boolean sawBreak;

    /** An update during the game: sends what has just happened, if anything. {@code now}: the time it is. */
    void live(Context c, LiveGame x, long tipOff, long now, String comp, Once once, boolean test) {
        if (x == null || !on(c, comp)) return;
        String st = x.status == null ? "" : x.status;
        // "המשחק התחיל" only around the tip-off – in the 1st quarter, up to 45 minutes after the scheduled time (a late
        // start included): opening the app in the middle of the game shows the live card, not that the game started
        int q0 = quarter(st);
        if (q0 <= 1 && now < tipOff + 45 * MIN) {
            if (once.first("start")) GameAlerts.start(c, x, tipOff, test);
        } else once.first("start"); // late: marked as sent, never sent
        // A break is announced only when the status says so ("סיום רבע 1", "מחצית", "End of …"); any other status the
        // app does not know (e.g. "פסק זמן" from 365scores during a timeout) changes nothing – it once announced the
        // end of the 1st quarter a minute into the game
        boolean brk = st.contains("סיום") || st.contains("סוף") || st.contains("מחצית") || st.contains("הפסקה") || st.matches("(?i).*\\b(end|half|break)\\b.*");
        int q = quarter(st);
        // The play-by-play line says it too: "סיום Q2" (the quarter just ended) / "תחילת Q3" (the quarter just began)
        String play = x.play == null ? "" : x.play;
        int playEnd = playQuarter(END_PLAY, play), playStart = playQuarter(START_PLAY, play);
        String clock = x.clock == null ? "" : x.clock;
        // the game clock came back and runs: it shows (it is empty at a break) and differs from the previous check
        boolean clockRuns = !clock.isEmpty() && !"00:00".equals(clock) && !clock.equals(prevClock);
        prevClock = clock;
        if (q == 0 && !brk && playEnd == 0 && playStart == 0) return;
        // THE END of a quarter. The official play-by-play (EuroCup, Winner League / Cup) is the only one that says it: a
        // quarter is over when its "end of quarter" line is there – never by the clock or the quarter's number
        int ended;
        if (x.over >= 0) {
            ended = x.over;
            // the app began to follow in the middle of a later quarter: what ended before is not news
            if (ended > 0 && overBefore < 0 && !brk) once.first("q" + ended);
            overBefore = ended;
        } else {
            ended = guess(x, st, q, brk, playEnd, now, tipOff);
            if (ended == 0 && brk && q == 0 && playStart == 0) return;
        }
        // After the 4th quarter / an overtime only when the score is tied (another overtime follows); otherwise the
        // game is over and the final notification says it
        boolean announce = ended > 0 && (ended < 4 || x.hs == x.as || q > ended);
        if (announce && once.first("q" + ended)) GameAlerts.quarter(c, x, ended, tipOff, test);
        // THE START of a quarter / an overtime (2nd and on – the 1st is the tip-off notification), apart from the end:
        // when the play-by-play says "תחילת Q#", or the quarter is on and the game clock is back and running. Only when
        // the previous quarter (or the break after it) was seen in this game, and never earlier than (N-1)×10 minutes
        // from tip-off
        int startQ = playStart >= 2 && (q == 0 || playStart >= q) ? playStart : (q >= 2 && !brk && clockRuns ? q : 0);
        if (x.over >= 0 && startQ > x.over + 1) startQ = 0; // not before the one before it ended
        if (startQ >= 2 && startQ > ended && (lastQuarter > 0 && lastQuarter < startQ || sawBreak) && now >= tipOff + (startQ - 1) * 10L * MIN
            && once.first("s" + startQ)) GameAlerts.quarterStart(c, x, startQ, tipOff, test);
        int at = Math.max(ended, q > 0 && !brk ? q : 0);
        if (at > reached) {
            reachedAt = reached > 0 ? now : 0; // the first update may be in the middle of a quarter
            reached = at;
        }
        if (at > 0) lastSeen = now;
        if (brk) sawBreak = true;
        if (q > 0 && !brk) {
            lastQuarter = q;
            maxQuarter = Math.max(maxQuarter, q);
        }
    }

    /** A source without "end of quarter" lines (365scores – cups and friendlies; the test mode): the quarter that ended, by its status. */
    private int guess(LiveGame x, String st, int q, boolean brk, int playEnd, long now, long tipOff) {
        int ended = brk ? (q > 0 ? q : st.contains("מחצית") || st.toLowerCase(java.util.Locale.ROOT).contains("half") ? 2 : 0) : 0;
        if (ended == 0 && brk) ended = playQuarter(END_PLAY, st); // "סיום Q1"
        if (ended == 0 && playEnd > 0) ended = playEnd;
        // only when neither said so (a missed check): the quarter number moved on, so the earlier one is over
        if (ended == 0 && !brk && lastQuarter > 0 && q > lastQuarter) ended = lastQuarter;
        // a quarter takes at least 10 minutes: never an end of quarter N before N×10 minutes from the scheduled tip-off
        if (ended > 0 && now < tipOff + ended * 10L * MIN) ended = 0;
        // ...and never sooner than a quarter can be played since the one before it was last on (or since it began): what
        // the source says for a moment in between is not an end – and once sent, the real end would not be sent again
        long least = (ended <= 4 ? 8 : 4) * MIN;
        if (ended > 0 && reached > 0 && (ended > reached ? now - lastSeen < least : ended == reached && reachedAt > 0 && now - reachedAt < least)) {
            return 0;
        }
        return ended;
    }

    /** x.over of the previous update; -1: none yet. */
    private int overBefore = -1;
    /** The latest quarter seen (on, or over), since when, and when the game was last seen in a known quarter. */
    private int reached;
    private long reachedAt, lastSeen;
    private String prevClock = "";
    private static final java.util.regex.Pattern END_PLAY = java.util.regex.Pattern.compile("סיום\\s*(Q|OT|רבע|הארכה)\\s*(\\d)?"),
        START_PLAY = java.util.regex.Pattern.compile("תחילת\\s*(Q|OT|רבע|הארכה)\\s*(\\d)?");

    /** The quarter named in a play line ("05:00 · סיום Q2" → 2, "תחילת OT1" → 5), 0 when the line names none. */
    private static int playQuarter(java.util.regex.Pattern p, String play) {
        java.util.regex.Matcher m = p.matcher(play);
        if (!m.find()) return 0;
        int n = m.group(2) == null ? 1 : Integer.parseInt(m.group(2));
        return "Q".equals(m.group(1)) || "רבע".equals(m.group(1)) ? n : 4 + n;
    }

    /** The final buzzer. */
    void end(Context c, LiveGame x, long tipOff, String comp, Once once, boolean test) {
        if (!on(c, comp) || !once.first("end")) return;
        GameAlerts.fin(c, x, maxQuarter >= 5, tipOff, test);
    }
}
