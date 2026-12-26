/* מצב בדיקה: המשחק הבא כאילו הוא בלייב, משריקת הפתיחה ועד הסיום (כ-6 דקות). הסטטוסים, השעון ומהלך המשחק
   כתובים בדיוק כמו במקורות האמיתיים (applyLs), כדי שהאפליקציה וההתראות יעברו את אותה הדרך כמו במשחק אמיתי.
   כל המשחק נקבע מראש (demoRun): אותה התחלה נותנת תמיד את אותו משחק, ובכל רגע מוצג הצעד שמתאים לשעון. כך המשחק ממשיך
   גם כשהאפליקציה לא על המסך או סגורה (DemoService), והאפליקציה וההתראות מראות תמיד אותו דבר */
import { ME } from './constants.js';
import { DB, url365 } from './store.js';
import { PBQ, topOf } from './live.js';

/* עמודות השורה של שחקן בטבלת הסטטיסטיקה */
const PTS = 4, REB = 5, AST = 6, STL = 7, BLK = 8, FGM = 9, FGA = 10, TPM = 11, TPA = 12, FTM = 13, FTA = 14, OR = 15, DR = 16, TO = 17, PF = 18, ID = 19;
/* הגרלה עם זרע ששמור במצב המשחק (s) */
let seed = 0; const rand = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const rnd = n => rand() * n | 0, any = a => a[rnd(a.length)];
const mmss = s => String(s / 60 | 0).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
const mins = s => (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0');
const zero = (name, num, starter, id) => { const r = Array(20).fill(0); r[0] = name; r[1] = num; r[2] = starter; r[3] = '0:00'; r[ID] = id || 0; return r; };
const bare = L => ({ pl: L.gs ? L.gs.pl.map(t => t.map(r => r.slice())) : null, sec: L.sec.map(a => a.slice()), on: L.on.map(a => a.slice()) });

/* התוצאה, הרבעים והסטטיסטיקה הקבוצתית – תמיד מתוך השחקנים והרבעים, כדי שהכול יסתדר */
function done(L) {
  const r = [0, 1].map(k => L.qa.reduce((a, x) => a + x[k], 0)), hs = L.jh ? r[0] : r[1], as = L.jh ? r[1] : r[0], pl = L.gs && L.gs.pl;
  const S = (i, k) => pl[i].reduce((a, x) => a + x[k], 0), two = k => [S(0, k), S(1, k)], of = (m, a) => [[S(0, m), S(0, a)], [S(1, m), S(1, a)]];
  const gs = pl ? { q: L.qa, fg: of(FGM, FGA), p3: of(TPM, TPA), ft: of(FTM, FTA), t: { ast: two(AST), reb: two(REB), or: two(OR), dr: two(DR), stl: two(STL), blk: two(BLK), to: two(TO), pf: two(PF) }, pl, live: 1 } : null;
  return { ...L, r, hs, as, at: Date.now(), gs, top: topOf(gs, L.jh), q: L.qa.map((x, i) => ({ n: i < 4 ? 'Q' + (i + 1) : 'OT' + (i - 3), h: L.jh ? x[0] : x[1], a: L.jh ? x[1] : x[0] })) };
}
const stOf = q => q <= 4 ? 'רבע ' + q : 'הארכה' + (q > 5 ? ' ' + (q - 4) : '');
const mark = (q, clock, text) => ({ q, clock, side: null, text, big: 0, sc: null });

/* שריקת הפתיחה: 0:0, רבע ראשון, וכל הסטטיסטיקה מאפס. השחקנים – מהמשחק האחרון שיש לו סטטיסטיקה.
   ot – כמה הארכות יהיו: כל רבע רביעי / הארכה שלפני האחרונה נגמרים בשוויון, והאחרונה בהכרעה */
export function mkDemo(n, gsOf, ot = 0) {
  const src = DB.F.filter(f => f.r && gsOf(f.id) && gsOf(f.id).pl).sort((a, b) => b.t - a.t)[0], g0 = src ? gsOf(src.id) : null;
  const pl = g0 && g0.pl[0].length >= 5 && g0.pl[1].length >= 5 ? g0.pl.map((t, k) => t.map((r, i) => zero(!k && (DB.PL.find(x => String(x[0]) === String(r[1])) || [])[1] || r[0], r[1], i < 5 ? 1 : 0, r[ID]))) : null;
  return done({ app: n.id, id: 0, jh: !!n.h, status: 'live', st: stOf(1), clock: '10:00', url: url365(n), demo: 1, ot, qa: [[0, 0]], pbp: [mark(1, '10:00', 'תחילת ' + PBQ(1))],
    gs: pl ? { pl } : null, sec: pl ? pl.map(t => t.map(() => 0)) : [[], []], on: [[0, 1, 2, 3, 4], [0, 1, 2, 3, 4]], brk: 0, el: 0, s: Math.random() * 2 ** 31 | 0 });
}

/* צעד אחד. אחרי סיום המשחק – null */
export function demoTick(L) { if (L.status === 'end') return null; seed = L.s; const n = tick(L); return { ...n, s: seed }; }
/* כל המשחק, צעד אחרי צעד, והצעד של רגע מסוים (null – הבדיקה נגמרה, קצת אחרי סיום המשחק) */
export const STEP = 4000;
export const demoRun = L => { const a = []; for (; L; L = demoTick(L)) a.push(L); return a; };
export const demoAt = (d, now = Date.now()) => { const i = Math.max(0, Math.floor((now - d.t0) / STEP)); return i < d.run.length + 4 ? d.run[Math.min(i, d.run.length - 1)] : null; };
function tick(L) {
  const q = L.qa.length, pbp = L.pbp.slice();
  if (L.brk) {
    if (L.brk > 1) return { ...L, brk: L.brk - 1, at: Date.now() };
    const n = q + 1, clock = n <= 4 ? '10:00' : '05:00'; pbp.unshift(mark(n, clock, 'תחילת ' + PBQ(n)));
    return done({ ...L, brk: 0, st: stOf(n), clock, qa: [...L.qa, [0, 0]], pbp, el: L.el + (n === 3 ? 15 : 3) });
  }
  const [m, s] = L.clock.split(':').map(Number), was = m * 60 + s, sec = Math.max(0, was - 22 - rnd(22)), clock = mmss(sec), dt = was - sec;
  const { pl, sec: tm, on } = bare(L), qa = L.qa.map(x => x.slice()), el = L.el + dt / 60 * 1.8;
  const who = (i, not) => { const a = on[i].filter(k => k !== not); return pl ? any(a) : -1; }, add = (i, k, ...c) => { if (pl && k >= 0) c.forEach(x => { pl[i][k][x]++; }); };
  const say = (i, k, text, big) => pbp.unshift({ q, clock, side: i ? 'o' : 'j', text: (pl && k >= 0 ? pl[i][k][0] : i ? 'יריבה' : ME) + ' – ' + text, big: big || 0, sc: big ? [0, 1].map(z => qa.reduce((a, x) => a + x[z], 0)) : null });
  if (pl) on.forEach((a, i) => a.forEach(k => { tm[i][k] += dt; pl[i][k][3] = mins(tm[i][k]); }));
  /* לפני הסל: החטאה וריבאונד, איבוד או עבירה */
  const x = rand(), a = rnd(2);
  if (x < .5) {
    const k = who(a), three = rand() < .4, d = rand() < .75; add(a, k, FGA, ...(three ? [TPA] : [])); say(a, k, three ? 'החטאה לשלוש' : 'החטאה ל-2');
    const b = d ? 1 - a : a, z = who(b); add(b, z, REB, d ? DR : OR); say(b, z, d ? 'ריבאונד הגנה' : 'ריבאונד התקפה');
  } else if (x < .65) { const k = who(a), z = who(1 - a); add(a, k, TO); add(1 - a, z, STL); say(a, k, 'איבוד'); say(1 - a, z, 'חטיפה'); }
  else if (x < .8) { const k = who(a); add(a, k, PF); say(a, k, 'עבירה'); }
  const gap = () => qa.reduce((v, y) => v + y[0] - y[1], 0), basket = (i, p) => {
    const k = who(i); qa[q - 1][i] += p;
    if (pl) pl[i][k][PTS] += p; add(i, k, ...(p === 1 ? [FTM, FTA] : p === 3 ? [FGM, FGA, TPM, TPA] : [FGM, FGA]));
    if (p > 1 && rand() < .6) add(i, who(i, k), AST);
    say(i, k, p === 3 ? 'שלשה' : p === 2 ? 'קליעה ל-2' : 'קליעה מהעונשין', 1);
  };
  /* כשהרבע צריך להיגמר בשוויון (לפני הארכה) – הקבוצה שבפיגור מתקרבת ככל שנשאר פחות זמן, והסל האחרון משווה */
  const tie = L.ot > 0 && q >= 3 && q < 4 + L.ot, last = !sec && q >= 4, d = gap(), room = 2 + ((q === 3 ? 600 : 0) + sec) / 33 * .9;
  if (last && tie) for (let g = d; g; g = gap()) basket(g > 0 ? 1 : 0, Math.min(3, Math.abs(g)));
  else if (last && !d) basket(rnd(2), any([2, 3]));
  else if (tie && Math.abs(d) > room) basket(d > 0 ? 1 : 0, any([2, 2, 3]));
  else if (rand() < .93) { const i = rand() < .53 ? 0 : 1, p = any([2, 2, 2, 3, 3, 1]); if (!last || d + (i ? -p : p)) basket(i, p); }
  /* חילוף – אחרי הדקות הראשונות (עד אז כבר הגיעו שמות השחקנים של היריבה) */
  if (pl && L.el > 6) on.forEach((t, i) => { const b = pl[i].map((r, k) => k).filter(k => !t.includes(k) && k < 10); if (b.length && rand() < .4) t[rnd(5)] = any(b); });
  const o = { ...L, clock, qa, pbp, el, sec: tm, on, gs: pl ? { pl } : null };
  if (sec) return done(o);
  const over = q >= 4 && gap() !== 0;
  pbp.unshift(mark(q, '00:00', over ? 'סיום המשחק' : 'סיום ' + PBQ(q)));
  return done({ ...o, clock: '', status: over ? 'end' : 'live', st: over ? 'סיום' : q === 2 ? 'מחצית' : 'סיום ' + PBQ(q), brk: over ? 0 : q === 2 ? 4 : 3 });
}

/* שמות השחקנים הגיעו אחרי ההתחלה: אפשר להחליף אותם עד החילוף הראשון, בלי שהמשחק עצמו משתנה */
export const demoSoon = L => !!L && L.el <= 6;

/* שחקני היריבה האמיתית במקום השחקנים של המשחק שממנו נלקח הסגל */
export function demoNames(L, sq) {
  if (!L.gs || sq.length < 5) return L;
  const old = L.gs.pl[1], len = Math.min(12, sq.length), mp = {};
  if (old.slice(len).some(r => r[3] !== '0:00')) return L;
  const rows = sq.slice(0, len).map((a, i) => { const r = old[i] ? old[i].slice() : zero('', '', 0, 0); if (old[i]) mp[r[0]] = a.n; r[0] = a.n; r[1] = a.j; r[2] = i < 5 ? 1 : 0; r[ID] = a.id; return r; });
  const pbp = L.pbp.map(e => { if (e.side !== 'o') return e; const k = Object.keys(mp).find(n => e.text.startsWith(n + ' – ')); return k ? { ...e, text: mp[k] + e.text.slice(k.length) } : e; });
  return done({ ...L, pbp, sec: [L.sec[0], rows.map((r, i) => L.sec[1][i] || 0)], gs: { pl: [L.gs.pl[0], rows] } });
}
