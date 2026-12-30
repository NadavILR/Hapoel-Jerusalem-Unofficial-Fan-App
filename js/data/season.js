/* העונה במספרים: המאזן מהטבלאות הרשמיות, והשאר מחושב מתוצאות המשחקים ומהסטטיסטיקה המלאה שלהם. בלי משחקי הכנה */
import { ME } from './constants.js';
import { DB, gsOf, won, hasPir, finalGs, saveFinalGs, lsOnly } from './store.js';
import { pastEl, pastLs, gsLs } from './live.js';

const secOf = t => { const m = /^(\d+):(\d+)$/.exec(String(t)); return m ? +m[1] * 60 + +m[2] : 0; };
export const f1 = x => { const t = x.toFixed(1); return t.endsWith('.0') ? t.slice(0, -2) : t; };
/* הקטגוריות של דירוג השחקנים: [מפתח, שם, קיצור, הערך בשורה של שחקן] */
export const CATS = [['pts', 'נקודות', w => w[4]], ['reb', 'ריבאונדים', w => w[5]], ['ast', 'אסיסטים', w => w[6]], ['stl', 'חטיפות', w => w[7]], ['blk', 'חסימות', w => w[8]], ['p3', 'שלשות', w => w[11]], ['min', 'דקות', w => secOf(w[3]) / 60]];
const comps = c => c === 'all' ? ['league', 'euro', 'wcup', 'cup', 'super'] : [c];
/* המאזן הרשמי: ליגה ויורוקאפ מהטבלה (גם משחקים שהתוצאה שלהם עוד לא נקלטה), שאר המפעלים מהתוצאות */
function record(c, games) {
  const a = games.filter(f => f.c === c), own = [a.filter(won).length, a.filter(f => !won(f)).length];
  let t = null;
  if (c === 'league') { const r = DB.LG.find(x => x.n === ME); if (r) t = [r.w, r.l]; }
  if (c === 'euro') { const g = DB.EC.find(([, x]) => x.some(r => r[0] === ME)), r = g && g[1].find(x => x[0] === ME); if (r && r[1] != null) t = [r[1], r[2]]; }
  /* טבלה שמפגרת אחרי התוצאות (המקור שלה לא ענה): קובעות התוצאות */
  return t && t[0] + t[1] >= a.length ? t : own;
}
export const played = () => DB.F.filter(f => f.r && f.c !== 'prep').sort((a, b) => b.t - a.t);
const mean = (a, fn) => a.length ? a.reduce((s, x) => s + fn(x), 0) / a.length : 0;
export function season(c) {
  const cs = comps(c), G = played().filter(f => cs.includes(f.c));
  const [w, l] = cs.map(k => record(k, G)).reduce((s, r) => [s[0] + r[0], s[1] + r[1]], [0, 0]);
  const S = G.map(f => [f, gsOf(f.id)]).filter(([, e]) => e && e.pl && e.pl[0] && e.pl[0].length);
  /* קליעה: סך הקליעות חלקי סך הזריקות, של הפועל (0) ושל היריבות (1) */
  const sh = k => [0, 1].map(i => { const a = S.map(([, e]) => e[k] && e[k][i]).filter(Boolean), t = a.reduce((s, x) => s + x[1], 0); return t ? Math.round(a.reduce((s, x) => s + x[0], 0) / t * 100) : null; });
  const tm = k => { const a = S.map(([, e]) => e.t && e.t[k]).filter(Boolean); return a.length ? [mean(a, x => x[0]), mean(a, x => x[1])] : null; };
  const Q = G.map(f => gsOf(f.id)).filter(e => e && e.q && e.q.length >= 4);
  const pl = DB.PL.filter(p => p[7]).map(p => { const a = S.map(([f, e]) => [f, e.pl[0].find(r => r[19] === p[7])]).filter(x => x[1]); return { p, a, n: a.length, avg: Object.fromEntries(CATS.map(([k, , v]) => [k, mean(a, x => v(x[1]))])) }; }).filter(x => x.n);
  const top = (a, fn) => a.reduce((m, x) => !m || fn(x) > fn(m) ? x : m, null), rows = pl.flatMap(x => x.a.map(([f, r]) => ({ f, r, p: x.p })));
  const side = h => { const a = G.filter(f => !!f.h === h); return { n: a.length, w: a.filter(won).length, pf: mean(a, f => f.r[0]), pa: mean(a, f => f.r[1]) }; };
  return { G, n: G.length, sn: S.length, w, l, pct: w + l ? Math.round(w / (w + l) * 100) : 0, pf: mean(G, f => f.r[0]), pa: mean(G, f => f.r[1]),
    home: side(true), away: side(false), fg: sh('fg'), p3: sh('p3'), ft: sh('ft'), reb: tm('reb'), ast: tm('ast'), to: tm('to'), stl: tm('stl'),
    q: Q.length ? [0, 1, 2, 3].map(i => [mean(Q, e => e.q[i][0]), mean(Q, e => e.q[i][1])]) : null, pl,
    big: top(G, f => f.r[0] - f.r[1]), most: top(G, f => f.r[0]), least: top(G, f => -f.r[1]),
    ip: top(rows, x => x.r[4]), ir: top(rows, x => x.r[5]), ia: top(rows, x => x.r[6]) };
}

/* ---------- השחקן המצטיין של משחק ----------
   יורוקאפ: ה-PIR הגבוה ביותר לפי ה-API של היורוליג. ליגת ווינר, גביע ווינר ושאר המפעלים: הכי הרבה נקודות.
   בשוויון קובעות הנקודות (ביורוקאפ), ואחריהן מה שהשחקן הוסיף בשאר הקטגוריות */
const eff = w => w[4] + w[5] + w[6] + w[7] + w[8] - w[17] - (w[10] - w[9]) - (w[14] - w[13]);
const who = w => DB.PL.find(p => p[7] && p[7] === w[19]) || DB.PL.find(p => p[0] !== '' && String(p[0]) === String(w[1])) || null;
export function stars(f, gs) {
  const euro = f.c === 'euro'; if (!gs || !gs.pl || !gs.pl[0] || (euro && !hasPir(gs))) return [];
  return gs.pl[0].filter(w => w[3] !== '0:00' || w[4]).map(w => ({ w, p: who(w), pir: euro ? w[20] || 0 : null, v: euro ? w[20] || 0 : w[4] })).sort((a, b) => b.v - a.v || b.w[4] - a.w[4] || eff(b.w) - eff(a.w));
}
/* הסטטיסטיקה הסופית שכבר במכשיר. ליגת ווינר וגביע ווינר: רק מ-LiveStats */
export const doneGs = f => { const x = finalGs(f.id); return x && (f.c !== 'euro' || hasPir(x)) ? x : f.c === 'euro' || lsOnly(f.c) ? null : gsOf(f.id); };
/* הסטטיסטיקה הסופית מהמקור הרשמי; נשמרת במכשיר */
export async function loadGs(f) {
  let gs = null;
  try { if (f.c === 'euro') { const d = await pastEl(f); gs = d && d.gs; } else { const d = await pastLs(f); gs = d ? { ...gsLs(d), src: 'ls' } : null; } } catch (e) { }
  if (gs) saveFinalGs(f.id, gs); return gs || null;
}
