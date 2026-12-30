/* היורוקאפ: מועדים ותוצאות של הפועל וטבלאות הבתים מה-API הרשמי של היורוליג */
import { getJSON } from '../core/net.js';
import { ECG, ME } from './constants.js';
import { EURO_TEAMS } from './crest-map.js';
import { DB, egCode } from './store.js';
import { SEASON } from '../core/env.js';
/* קוד העונה של היורוליג: "U" ושנת הפתיחה של העונה (2026/27 → U2026) */
export const EL_SEASON = 'U' + SEASON.slice(0, 4);
export async function loadEuro() {
  const j = await getJSON('https://feeds.incrowdsports.com/provider/euroleague-feeds/v2/competitions/U/seasons/' + EL_SEASON + '/games?teamCode=JER'), by = {};
  (j.data || []).forEach(g => { by[g.code] = g; });
  let n = 0, last = 0;
  DB.F = DB.F.map(f => {
    if (f.c !== 'euro') return f;
    /* קוד המשחק: מהקישור לאתר היורוקאפ, ואם אין – לפי היום (עד 36 שעות הפרש) מהפיד של היורוליג */
    const g = by[egCode(f)] || (j.data || []).find(x => Math.abs((Date.parse(x.date) || 0) - f.t) < 36 * 36e5); if (!g) return f;
    const home = g.home.code === 'JER', o = { ...f, t: Date.parse(g.date) || f.t, ec: g.code }; delete o.tbd;
    if (g.status === 'result') o.r = home ? [g.home.score, g.away.score] : [g.away.score, g.home.score];
    n++; return o;
  });
  (j.data || []).forEach(g => { if (g.status === 'result') last = Math.max(last, (g.round && g.round.round) || 0); });
  /* הטבלה העדכנית ביותר: גם של המחזור שמתנהל עכשיו */
  const stOf = r => getJSON('https://api-live.euroleague.net/v3/competitions/U/seasons/' + EL_SEASON + '/rounds/' + r + '/basicstandings');
  const st1 = r => stOf(r).catch(e => String(e && e.message).includes('404') ? null : stOf(r).catch(() => null));
  const gp = x => ((x && x.teams) || []).reduce((a, t) => a + (t.gamesWon || 0) + (t.gamesLost || 0), 0);
  /* 5 המשחקים האחרונים, האחרון בסוף. רצף של 5 ומעלה לא ידוע מכאן, ומגיע מ-365scores (loadStreaks) */
  const form = f => { if (!Array.isArray(f) || !f.length) return 0; const l = f[f.length - 1]; let n = 0; while (n < f.length && f[f.length - 1 - n] === l) n++; return n >= 5 ? 0 : l === 'W' ? n : -n; };
  const [a, b] = await Promise.all([last ? st1(last) : null, st1(last + 1)]), st = gp(b) > gp(a) ? b : a;
  if (st) {
    const G = {}; (st.teams || []).forEach(t => { (G[t.groupName] = G[t.groupName] || []).push(t); });
    const ec = Object.keys(G).sort().map(k => [ECG[k] || ('בית ' + k), G[k].sort((x, y) => x.position - y.position).map(t => [t.club.code === 'JER' ? ME : EURO_TEAMS[t.club.code] || t.club.name, t.gamesWon, t.gamesLost, parseInt(t.pointsDifference, 10) || 0, t.qualified ? 'העפילה לפלייאוף' : '', form(t.last5Form)])]);
    if (ec.length) DB.EC = ec;
  }
  return n;
}
