const M = Modifier, P = ColorProvider, { Normal, SemiBold, Bold } = FontWeight, middle = Alignment.CenterVertically;
const K = { ground: P("#B3202A", "#5E0F16"), ink: P("#FFFFFF", "#FFFFFF"), soft: P("#F6DCDE", "#E3C3C6"), box: P("#8E161F", "#450A10"), gold: P("#FFE08A", "#FFE08A"), line: P("#D4545C", "#8A2A32") };
const TEAM = 634, HOUR = 3600000, DAYMS = 24 * HOUR;
const TITLES = [["אליפויות", 2], ["גביע המדינה", 8], ["גביע ווינר", 7], ["גביע יול\"ב", 1], ["סופרקאפ", 1]];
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
    ctx.state.g = x && { t: Date.parse(x.startTime), home: x.homeCompetitor.id === TEAM, opp: (x.homeCompetitor.id === TEAM ? x.awayCompetitor : x.homeCompetitor).name, comp: x.competitionDisplayName || "", round: x.roundNum ? (x.roundName || "מחזור") + " " + x.roundNum : "", live: x.statusGroup === 3, hs: x.homeCompetitor.score, as: x.awayCompetitor.score };
  },
  timeline(ctx) {
    const g = ctx.state.g, out = [];
    if (g && g.t > ctx.now) for (let k = 1; k <= 48 && out.length < 40; k++) { const at = g.t - Math.floor((g.t - ctx.now) / HOUR) * HOUR + (k - 1) * HOUR + 1000; if (at < g.t) out.push({ at, state: {} }); }
    return out;
  },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.size, E = ctx.width < 150 || ctx.height < 130 ? 16 : 20, g = ctx.state.g, now = ctx.now;
    const d = new Date(now), left = g ? g.t - now : 0;
    const day = fmt("he", { weekday: "long" }, d), greg = fmt("en-GB", { day: "numeric", month: "numeric", year: "numeric" }, d).replace(/\//g, ".");
    let heb = ""; try { heb = fmt("he-u-ca-hebrew", { day: "numeric", month: "long", year: "numeric" }, d); } catch (e) { }
    const compact = W - 2 * E < 300, tallish = H >= 330 && f !== "wide", sideTitles = f === "wide" && W >= 330 && H >= 160, flat = f !== "small" && (H < 190 || (f === "wide" && W - 2 * E < 300)), tiny = (f === "small" && H < 190) || H < 120;
    const days = Math.floor(left / DAYMS), hours = Math.floor((left % DAYMS) / HOUR), base = now + (left % HOUR);
    const when = g ? fmt("he", compact ? { day: "numeric", month: "numeric" } : { weekday: "short", day: "numeric", month: "numeric" }, new Date(g.t)) + " · " + fmt("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false }, new Date(g.t)) : "";
    const head = Column(M.fillMaxWidth(), { verticalArrangement: Arrangement.spacedBy(2) }, say(day, 15, Bold, K.ink), say(greg + (heb && !compact ? " · " + heb : ""), 13, Normal, K.soft, M, { maxLines: 2 }));
    const game = !g ? say("אין משחקים קרובים", 15, SemiBold, K.ink) : Column(M.fillMaxWidth(), { verticalArrangement: Arrangement.spacedBy(2) },
      say(g.opp, H < 120 ? 15 : 17, Bold, K.ink, M, { maxLines: 2 }), tiny && f === "small" ? null : say(g.comp + (g.round ? " · " + g.round : ""), 13, Normal, K.soft, M, { maxLines: 2 }), tiny && f === "small" ? null : say(when, 13, Normal, K.soft, M, { maxLines: 2 }));
    const unit = (n, label, m) => Column(m.background(K.box, RoundedCornerShape(12)).padding({ vertical: 8 }), { horizontalAlignment: Alignment.CenterHorizontally }, say(n, 28, Bold, K.ink, M, { fontFeatureSettings: "tnum" }), say(label, 13, Normal, K.soft));
    const chrono = (label, m) => Column(m.background(K.box, RoundedCornerShape(12)).padding({ vertical: 8 }), { horizontalAlignment: Alignment.CenterHorizontally },
      Chronometer({ base, countDown: true, color: K.ink, fontSize: 28, fontWeight: Bold, textAlign: TextAlign.Center }), say(label, 13, Normal, K.soft));
    const boxes = !g ? null : left <= 0 ? say(g.live ? g.hs + " : " + g.as + " · בלייב" : "המשחק התחיל", 15, Bold, K.gold, M, { maxLines: 2 })
      : compact ? Column(M.fillMaxWidth().background(K.box, RoundedCornerShape(12)).padding(8), { horizontalAlignment: Alignment.CenterHorizontally },
          say(days + " ימים · " + hours + " שעות", 13, SemiBold, K.soft, M, { maxLines: H < 120 ? 1 : 2 }), Chronometer({ base, countDown: true, color: K.ink, fontSize: 20, fontWeight: Bold, textAlign: TextAlign.Center }))
      : Row(M.fillMaxWidth(), { horizontalArrangement: Arrangement.spacedBy(6) }, unit(two(days), "ימים", M.weight(1)), unit(two(hours), "שעות", M.weight(1)), chrono("דקות · שניות", M.weight(2)));
    const k = 5, pitch = sideTitles ? Math.floor((H - 2 * 16) / 5) : 34, bar = n => LinearProgressIndicator(M.width(40).height(6), { progress: n / 8, color: K.gold, trackColor: K.box });
    const titles = LazyColumn(M.weight(1).fillMaxWidth(), items(TITLES, { key: t => t[0] }, t => Row(M.fillMaxWidth().fillParentMaxHeight(1 / k), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(8) },
      say(t[0], 13, Normal, K.ink, M.weight(1), { maxLines: 2 }), (compact || sideTitles ? null : bar(t[1])), say(t[1], 15, Bold, K.gold, M.width(24), { textAlign: TextAlign.End }))));
    const main = Column(M.fillMaxSize().padding({ horizontal: E, vertical: H < 120 ? 8 : 16 }), { verticalArrangement: Arrangement.spacedBy(8) }, f === "small" ? null : flat ? Row(M.fillMaxWidth(), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(8) }, Column(M.weight(1), game), boxes ? Box(M.weight(1), boxes) : null) : head, flat ? null : game, flat ? null : boxes, tallish && !sideTitles ? titles : null);
    const body = sideTitles ? Row(M.fillMaxSize(), Column(M.weight(1).fillMaxHeight().padding({ start: E, top: 16, bottom: 16, end: 8 }), { verticalArrangement: Arrangement.spacedBy(8) }, H >= 190 ? head : null, game, boxes),
      Column(M.width(Math.round(W * 0.42)).fillMaxHeight().padding({ end: E, top: 16, bottom: 16, start: 8 }), titles)) : main;
    return Surface({ color: K.ground, contentColor: K.ink }, CompositionLocalProvider(LocalLayoutDirection.provides(LayoutDirection.Rtl), body));
  },
};
