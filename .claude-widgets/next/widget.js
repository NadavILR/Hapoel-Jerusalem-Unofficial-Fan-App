const M = Modifier, P = ColorProvider, { Normal, SemiBold, Bold } = FontWeight, middle = Alignment.CenterVertically;
const K = { ground: P("#B3202A", "#5E0F16"), ink: P("#FFFFFF", "#FFFFFF"), soft: P("#F6DCDE", "#E3C3C6"), box: P("#8E161F", "#450A10"), gold: P("#FFE08A", "#FFE08A") };
const TEAM = 634, HOUR = 3600000, DAYMS = 24 * HOUR;
const URL = "https://webws.365scores.com/web/games/fixtures/?appTypeId=5&langId=2&timezoneName=Asia/Jerusalem&userCountryId=6&competitors=" + TEAM;
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...more });
const fmt = (locale, o, d) => new Intl.DateTimeFormat(locale, { timeZone: "Asia/Jerusalem", ...o }).format(d);
const two = n => String(n).padStart(2, "0");

widget = {
  initialState: { g: null }, refreshMinutes: 60,
  async load(ctx) {
    const r = await fetch(URL, { headers: { "User-Agent": "HomeScreenWidget/1.0 (Android)" } });
    if (!r.ok) throw new Error("bad status " + r.status);
    const j = await r.json();
    const list = (j.games || []).filter(x => x.homeCompetitor && x.awayCompetitor && (x.homeCompetitor.id === TEAM || x.awayCompetitor.id === TEAM) && [2, 3].includes(x.statusGroup));
    list.sort((a, b) => Date.parse(a.startTime) - Date.parse(b.startTime));
    const x = list.find(y => Date.parse(y.startTime) > ctx.now - 3 * HOUR) || null;
        ctx.state.g = x && { t: Date.parse(x.startTime), home: x.homeCompetitor.name, away: x.awayCompetitor.name, comp: x.competitionDisplayName || "", round: x.roundNum ? (x.roundName || "מחזור") + " " + x.roundNum : "", live: x.statusGroup === 3, hs: x.homeCompetitor.score, as: x.awayCompetitor.score };
  },
  timeline(ctx) {
    const g = ctx.state.g, out = [];
    if (g && g.t > ctx.now) for (let k = 1; k <= 48 && out.length < 40; k++) { const at = g.t - Math.floor((g.t - ctx.now) / HOUR) * HOUR + (k - 1) * HOUR + 1000; if (at < g.t) out.push({ at, state: {} }); }
    return out;
  },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.size, E = W < 150 || H < 130 ? 16 : 20, g = ctx.state.g, now = ctx.now, left = g ? g.t - now : 0;
    const compact = W - 2 * E < 300, flat = f === "wide" && (H < 190 || compact), tiny = (f === "small" && H < 190) || H < 120, side = f === "wide" && !flat;
    const big = H >= 330, days = Math.floor(left / DAYMS), hours = Math.floor((left % DAYMS) / HOUR), base = now + (left % HOUR);
    const when = g ? fmt("he", compact ? { day: "numeric", month: "numeric" } : { weekday: "long", day: "numeric", month: "numeric" }, new Date(g.t)) + " · " + fmt("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false }, new Date(g.t)) : "";
    const game = !g ? say("אין משחקים קרובים", 15, SemiBold, K.ink) : Column(M.fillMaxWidth(), { verticalArrangement: Arrangement.spacedBy(2) },
      tiny && f === "small" ? say("מול " + (g.home.includes("ירושלים") ? g.away : g.home), 15, Bold, K.ink, M, { maxLines: 2 }) : Column(M.fillMaxWidth(), say(g.home, H < 120 ? 15 : big && !compact ? 28 : 17, Bold, K.ink, M, { maxLines: 2 }), say(g.away, H < 120 ? 15 : big && !compact ? 28 : 17, Bold, K.ink, M, { maxLines: 2 })), tiny ? null : say(g.comp + (g.round ? " · " + g.round : ""), 13, Normal, K.soft, M, { maxLines: 2 }), say(when, 13, Normal, K.soft, M, { maxLines: 2 }));
    const ns = big && !compact ? (H >= 480 ? 64 : 48) : 28;
    const unit = (n, label, m) => Column(m.background(K.box, RoundedCornerShape(12)).padding({ vertical: 8 }), { horizontalAlignment: Alignment.CenterHorizontally, verticalArrangement: Arrangement.Center }, say(n, ns, Bold, K.ink, M, { fontFeatureSettings: "tnum" }), say(label, 13, Normal, K.soft));
    const chrono = (m) => Column(m.background(K.box, RoundedCornerShape(12)).padding({ vertical: 8 }), { horizontalAlignment: Alignment.CenterHorizontally, verticalArrangement: Arrangement.Center },
      Chronometer({ base, countDown: true, color: K.ink, fontSize: ns, fontWeight: Bold, textAlign: TextAlign.Center }), say("דקות · שניות", 13, Normal, K.soft));
    const boxes = !g ? null : left <= 0 ? say(g.live ? g.hs + " : " + g.as + " · בלייב" : "המשחק התחיל", 15, Bold, K.gold, M, { maxLines: 2 })
      : compact && big ? Column(M.weight(1).fillMaxWidth(), { verticalArrangement: Arrangement.spacedBy(6) }, unit(two(days), "ימים", M.weight(1).fillMaxWidth()), unit(two(hours), "שעות", M.weight(1).fillMaxWidth()), chrono(M.weight(1).fillMaxWidth()))
      : compact ? Column(M.fillMaxWidth().background(K.box, RoundedCornerShape(12)).padding(8), { horizontalAlignment: Alignment.CenterHorizontally },
          say(H < 120 ? days * 24 + hours + " שעות" : days + " ימים · " + hours + " שעות", 13, SemiBold, K.soft, M, { maxLines: 2 }), Chronometer({ base, countDown: true, color: K.ink, fontSize: 20, fontWeight: Bold, textAlign: TextAlign.Center }))
      : Row(big ? M.weight(1).fillMaxWidth() : M.fillMaxWidth(), { horizontalArrangement: Arrangement.spacedBy(6) }, unit(two(days), "ימים", big ? M.weight(1).fillMaxHeight() : M.weight(1)), unit(two(hours), "שעות", big ? M.weight(1).fillMaxHeight() : M.weight(1)), chrono(big ? M.weight(2).fillMaxHeight() : M.weight(2)));
    const pad = { horizontal: E, vertical: H < 120 ? 8 : 16 };
    const body = flat ? Row(M.fillMaxSize().padding(pad), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(8) }, Column(M.weight(1), game), boxes ? Box(M.weight(1), boxes) : null)
      : Column(M.fillMaxSize().padding(pad), { verticalArrangement: Arrangement.spacedBy(10) }, game, big && !compact && g && left > 0 ? Column(M.fillMaxWidth(), { verticalArrangement: Arrangement.spacedBy(6) }, say("השבוע שלפני המשחק", 13, Normal, K.soft), LinearProgressIndicator(M.fillMaxWidth().height(10).clip(CircleShape), { progress: Math.min(1, Math.max(0, 1 - left / (7 * DAYMS))), color: K.gold, trackColor: K.box })) : null, boxes);
    return Surface({ color: K.ground, contentColor: K.ink }, CompositionLocalProvider(LocalLayoutDirection.provides(LayoutDirection.Rtl), body));
  },
};
