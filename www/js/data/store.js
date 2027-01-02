/* מאגר הנתונים של העונה: נטען מ-data.json, מתעדכן מהמקורות החיים, ומודיע למסכים על כל שינוי */
import { isEn } from '../core/i18n.js';
import { LS, H, SEASON } from '../core/env.js';
import { ME, COMPS, CN, OFFICIAL, isClubNews } from './constants.js';
import { CREST_PATHS, CREST_LOCAL, CREST_DARK } from './crest-map.js';

export const DB = {
  ok: false, shape: false, ASOF: '—', updated: '', F: [], LG: [], PL: [], ST: [], OF: [], TP: '', M365: {}, PBP: {}, GP: {}, GS: {},
  FACTS: {}, LAST: {}, AVG: {}, EC: [], WC: { G: [], KO: null }, BR: { euro: [], league: [], cup: [] }, NEWS: [],
  CR: { ...CREST_PATHS }, labels: LS.get('hpj-365lbl', { l: [] }).l || [],
};
/* מנויים: כל שינוי בנתונים מעלה את המונה, ורכיבי React שמאזינים מתרנדרים מחדש */
const subs = new Set(); let ver = 0;
export const changed = () => { ver++; subs.forEach(f => f(ver)); };
export const subscribe = f => { subs.add(f); return () => subs.delete(f); };
export const version = () => ver;

/* ---------- בדיקת data.json: רק העונה הנוכחית, וכל שדה מהסוג הנכון ---------- */
const A = (x, d) => Array.isArray(x) ? x : d, O = (x, d) => x && typeof x === 'object' && !Array.isArray(x) ? x : d;
const num = x => typeof x === 'number' && isFinite(x), pair = x => Array.isArray(x) && x.length === 2 && num(x[0]) && num(x[1]);
const https = x => typeof x === 'string' && /^https:\/\//.test(x);
export function applyData(j) {
  if (!j || j.season !== SEASON || !Array.isArray(j.F)) return false;
  const w = O(j.WC, {}), br = O(j.BR, {}), BN = {};
  for (const k of ['euro', 'league', 'cup']) BN[k] = A(br[k], []).map(r => A(r, []).map(m => O(m, null)));
  const GN = {};
  for (const [k, v] of Object.entries(O(j.GS, {}))) {
    const e = O(v, {}), r = { q: A(e.q, []).filter(pair) };
    for (const t of ['fg', 'p3', 'ft']) { const a = A(e[t], []); r[t] = a.length === 2 && pair(a[0]) && pair(a[1]) ? a : null; }
    const tt = O(e.t, {}); r.t = {}; for (const x of ['ast', 'reb', 'or', 'dr', 'stl', 'blk', 'to', 'pf']) if (pair(tt[x])) r.t[x] = tt[x];
    const pl = A(e.pl, []);
    r.pl = pl.length === 2 ? pl.map(sd => A(sd, []).filter(w => Array.isArray(w) && (w.length === 19 || w.length === 20) && typeof w[0] === 'string' && w.slice(4, 19).every(num))
      .map(w => [w[0], num(w[1]) ? w[1] : null, w[2] ? 1 : 0, String(w[3]), ...w.slice(4, 19), num(w[19]) ? w[19] : null])) : null;
    if (r.q.length || r.fg || r.p3 || r.ft || Object.keys(r.t).length || (r.pl && (r.pl[0].length || r.pl[1].length))) GN[k] = r;
  }
  const s = x => typeof x === 'string' ? x : num(x) ? String(x) : '';
  Object.assign(DB, {
    ok: true, shape: false, ASOF: String(j.ASOF || '—'), updated: String(j.updated || ''),
    F: A(j.F, []).filter(f => f && num(f.t) && f.id != null && typeof f.o === 'string'),
    LG: A(j.LG, []).filter(r => r && typeof r.n === 'string'),
    PL: A(j.PL, []).filter(p => Array.isArray(p) && p.length >= 9 && typeof p[1] === 'string')
      .map(p => [num(p[0]) ? p[0] : '', p[1], s(p[2]), s(p[3]), s(p[4]), s(p[5]), https(p[6]) ? p[6] : '', num(p[7]) && p[7] > 0 ? p[7] : 0, typeof p[8] === 'string' && /^[\w-]+$/.test(p[8]) ? p[8] : '', num(p[9]) && p[9] > 0 ? p[9] : 0]),
    ST: A(j.ST, []).filter(x => Array.isArray(x) && typeof x[0] === 'string' && typeof x[1] === 'string'),
    OF: A(j.OF, []).filter(x => Array.isArray(x) && typeof x[0] === 'string' && typeof x[1] === 'string'),
    TP: https(j.TP) ? j.TP : '', M365: O(j.M365, {}), PBP: O(j.PBP, {}), GP: O(j.GP, {}), GS: GN,
    FACTS: O(j.FACTS, {}), LAST: O(j.LAST, {}), AVG: O(j.AVG, {}), EC: A(j.EC, []),
    WC: { G: A(w.G, []), KO: O(w.KO, null) }, BR: BN,
    /* חדשות המועדון: רק מה שנקרא עכשיו מהאתר הרשמי (hapoel.co.il/news), אף פעם לא מקובץ הנתונים */
    NEWS: DB.NEWS,
  });
  Object.assign(DB.CR, O(j.CR, {}));
  keepResults();
  return true;
}

/* ---------- עותק אחרון שנקלט ברשת: כשאין קליטה, האפליקציה מציגה אותו ולא את קובץ הנתונים שהותקן עם האפליקציה ----------
   נשמר רק אחרי רענון שהצליח, ורק בגרסה הנוכחית של האפליקציה (אחרי עדכון האפליקציה קובץ הנתונים שבתוכה חדש יותר) */
export function saveSnap(ver) {
  if (!DB.ok) return;
  const o = { season: SEASON, ver, at: Date.now() }, was = LS.get('hpj-snap', null);
  /* כל שדה במאגר נשמר, גם כזה שיתווסף בעתיד. הסטטיסטיקה המלאה (GS) כבדה: רק של המשחקים האחרונים, ורק בשביל צורת השלד */
  for (const k of Object.keys(DB)) if (!['ok', 'shape', 'GS', 'labels'].includes(k)) o[k] = DB[k];
  if (!DB.NEWS.length && was && Array.isArray(was.NEWS)) o.NEWS = was.NEWS;
  o.sg = Object.fromEntries(DB.F.filter(f => f.r && DB.GS[f.id]).sort((a, b) => b.t - a.t).slice(0, 3).map(f => [f.id, DB.GS[f.id]]));
  LS.set('hpj-snap', o);
}
/* ---------- צורת העמודים לשלד של הפתיחה ----------
   לפני שהנתונים נטענו, המאגר מתמלא בעותק האחרון שנשמר (מכל גרסה), והעמוד האמיתי נבנה ממנו כשהוא מוסתר. השלד נוצר מהעמוד הזה, ולכן כל דבר
   שמתווסף לעמוד הבית מופיע גם בשלד. DB.ok נשאר false: שום דבר מהעותק לא מוצג, ולא נשלח להתראות, לתזכורות או לווידג'טים */
const EMPTY = { ...DB }; let news0 = null;
export function primeShape(j) {
  if (DB.ok || DB.shape) return false; const o = j || LS.get('hpj-snap', null);
  try {
    if (!o || !applyData({ ...o, season: o.season ?? SEASON, GS: o.sg || o.GS })) { DB.ok = false; return false; }
    for (const k of Object.keys(o)) if (k in EMPTY && JSON.stringify(DB[k]) === JSON.stringify(EMPTY[k]) && !['ok', 'shape', 'labels', 'CR'].includes(k)) DB[k] = o[k];
    DB.NEWS = news0 = Array.isArray(o.NEWS) ? o.NEWS.filter(x => x && typeof x.t === 'string' && isClubNews(x.u)) : []; DB.ok = false; DB.shape = true; return true;
  } catch (e) { Object.assign(DB, EMPTY); return false; }
}
/* סוף הטעינה: מה שנשאר מהעותק ולא הוחלף בנתונים אמיתיים יורד */
export function dropShape() { if (DB.shape) Object.assign(DB, EMPTY, { CR: DB.CR, labels: DB.labels }); if (news0 && DB.NEWS === news0) DB.NEWS = []; news0 = null; }
/* קובץ הנתונים מהרשת יכול להיות ישן יותר ממה שכבר נקלט במכשיר. מה שחדש יותר נשאר, כדי שמקור שלא עונה לא יחזיר טבלה או תוצאות ישנות:
   טבלה – לפי מספר המשחקים ששוחקו בה. המשחקים – מהעותק השמור, אם הוא של הגרסה הזו ונשמר אחרי שהקובץ עודכן */
const nLG = a => a.reduce((s, r) => s + (r.g ?? ((r.w || 0) + (r.l || 0))), 0), nGr = a => a.reduce((s, g) => s + (g[1] || []).reduce((x, r) => x + (r[1] || 0) + (r[2] || 0), 0), 0);
const nBr = a => (a || []).reduce((s, st) => s + (st || []).filter(m => m && m.a).length, 0);
export function keepNewer(ver) {
  const o = LS.get('hpj-snap', null); if (!o || o.season !== SEASON) return;
  try {
    if (Array.isArray(o.LG) && nLG(o.LG) > nLG(DB.LG)) DB.LG = o.LG;
    if (Array.isArray(o.EC) && nGr(o.EC) > nGr(DB.EC)) DB.EC = o.EC;
    if (o.WC && Array.isArray(o.WC.G) && nGr(o.WC.G) > nGr(DB.WC.G)) DB.WC = o.WC;
    for (const k of ['euro', 'league', 'cup']) if (o.BR && nBr(o.BR[k]) > nBr(DB.BR[k])) DB.BR = { ...DB.BR, [k]: o.BR[k] };
    if (o.ver === ver && Array.isArray(o.F) && o.at > (Date.parse(DB.updated) || 0)) {
      const N = new Map(DB.F.map(f => [f.id, f])), old = new Set(o.F.map(f => f.id));
      DB.F = o.F.map(f => { const n = N.get(f.id); return n && n.r && !f.r ? n : f; }).concat(DB.F.filter(f => !old.has(f.id)));
    }
  } catch (e) { }
}
export const loadSnap = ver => { const o = LS.get('hpj-snap', null); return o && o.season === SEASON && o.ver === ver && Array.isArray(o.F) ? o : null; };

/* ---------- תוצאות סיום מהלייב: נשמרות עד שמגיעות גם בקובץ הנתונים ---------- */
export function keepResults() {
  const rs = LS.get('hpj-res', {}); if (!Object.keys(rs).length) return;
  DB.F = DB.F.map(f => !f.r && Array.isArray(rs[f.id]) ? { ...f, r: rs[f.id] } : f);
}
export function markResult(id, r) {
  const rs = LS.get('hpj-res', {}); rs[id] = r; LS.set('hpj-res', Object.fromEntries(Object.entries(rs).slice(-20)));
  let ch = false; DB.F = DB.F.map(f => { if (f.id === id && !f.r) { ch = true; return { ...f, r }; } return f; });
  if (ch) changed();
}

/* ---------- עזרים למשחקים ---------- */
export const byTime = (a, b) => a.t - b.t;
export const upcoming = () => DB.F.filter(f => !f.r).sort(byTime);
/* במצב בדיקה: המשחק שנבחר ראשון, כאילו הוא הבא */
export const demoFirst = (up, L) => { const g = L && L.demo && up.find(f => f.id === L.app); return g ? [g, ...up.filter(f => f !== g)] : up; };
export const nextGame = () => upcoming()[0] || null;
export const won = f => f.r && f.r[0] > f.r[1];
export const egCode = f => { if (f && f.ec > 0) return +f.ec; const m = /\/U\d{4}\/(\d+)$/.exec((f && f.ou) || ''); return m ? +m[1] : null; };
export const bgId = f => { const m = /GameId=(\d+)/.exec(f.ou || ''); return m ? m[1] : null; };
export const id365 = f => f && (/#id=(\d+)/.exec(DB.M365[f.id] || '') || [])[1];
export const url365 = f => f && DB.M365[f.id] ? 'https://www.365scores.com/he/basketball/match/' + DB.M365[f.id] : 'https://www.365scores.com/basketball/team/hapoel-jerusalem-634';
export const officialUrl = f => f && typeof f.ou === 'string' && /^https:\/\/[^\s"'<>]+$/.test(f.ou) ? f.ou : (f && OFFICIAL[f.c]) || '';
export const homeName = f => f.h ? ME : f.o, awayName = f => f.h ? f.o : ME;
/* המפעל והמחזור/השלב: קודם לפי 365scores, אחרת לפי הנתונים. בליגת ווינר המחזור הוא של מנהלת הליגה (rd); שלב בפלייאוף ("רבע גמר") נשאר */
export const compLabel = f => {
  const m = f && f.t && DB.labels.find(x => Math.abs(x[0] - f.t) < 3 * H), l = m ? m[1] : f.cl ? String(f.cl).replace(/ - /g, ' – ') : '';
  if (f.c === 'league' && f.rd && (!l || /^[^–,]*, מחזור \d+$/.test(l))) return CN.league + ', ' + f.rd;
  return l || (CN[f.c] || COMPS[f.c] || '') + (f.rd && f.c !== 'prep' ? ', ' + f.rd : '');
};
export const setLabels = l => { DB.labels = l; LS.set('hpj-365lbl', { at: Date.now(), l }); changed(); };

/* ---------- סטטיסטיקות משחק: הקובץ, ואחריו מה שהאפליקציה הורידה בעצמה ---------- */
const SFX = isEn() ? '-en' : '';
let GSX = null;
export const gsCache = () => GSX || (GSX = LS.get('hpj-gs365' + SFX, {}));
export const saveGsCache = () => LS.set('hpj-gs365' + SFX, Object.fromEntries(Object.entries(gsCache()).slice(-40)));
let LGS = null;
export const liveGsCache = () => LGS || (LGS = LS.get('hpj-livegs' + SFX, {}));
/* האם יש בסטטיסטיקה את ה-PIR של ה-API של היורוליג (עמודה 20 של כל שחקן) */
export const hasPir = gs => !!(gs && gs.pl && gs.pl[0] && gs.pl[0].some(w => typeof w[20] === 'number'));
/* הנקודות של שחקני הפועל יחד. סטטיסטיקה שמורה שהנקודות בה הן לא התוצאה הסופית (נשמרה מעותק מאמצע המשחק) מוחלפת בנכונה */
export const gsPts = gs => gs && gs.pl && gs.pl[0] ? gs.pl[0].reduce((s, w) => s + w[4], 0) : 0;
const gsBad = (id, gs) => { const f = DB.F.find(x => x.id === id); return !!(f && f.r && gsPts(gs) !== f.r[0]); };
/* סטטיסטיקה סופית של משחק שהסתיים, מהמקור הרשמי: נשמרת במכשיר, ומוצגת מיד וגם בלי קליטה */
export const saveFinalGs = (id, gs) => { const c = liveGsCache(); if (!gs || !gs.pl || !gs.pl[0] || !gs.pl[0].length || (c[id] && c[id].fin && !(hasPir(gs) && !hasPir(c[id])) && !(gsBad(id, c[id]) && !gsBad(id, gs)))) return; c[id] = { ...gs, fin: 1 }; LS.set('hpj-livegs' + SFX, c); };
export const finalGs = id => { const x = liveGsCache()[id]; return x && x.fin ? x : null; };
/* ליגת ווינר / גביע ווינר: הסטטיסטיקה רק מ-LiveStats (מה ששמור מהמשחק בלייב), לא מ-365Scores */
export const lsOnly = c => c === 'league' || c === 'wcup';
export const gsOfG = f => lsOnly(f.c) ? (liveGsCache()[f.id] && liveGsCache()[f.id].src === 'ls' ? liveGsCache()[f.id] : null) : gsOf(f.id);
export const gsOf = id => DB.GS[id] && DB.GS[id].pl ? DB.GS[id] : gsCache()[id] || liveGsCache()[id] || DB.GS[id] || null;

/* ---------- סמלי קבוצות ---------- */
export const CBASE = 'https://imagecache.365scores.com/image/upload/f_png,c_limit,q_auto:eco,dpr_2,d_Competitors:default1.png/';
/* עד 320 פיקסלים: חלק מהסמלים במקור הם בגודל 3000 פיקסלים ונטענים לאט */
export const crestNet = n => { const v = DB.CR[n]; if (!v) return []; const a = v.startsWith('http') ? v : CBASE + v, o = [a.replace('/f_png,c_limit,', '/f_png,w_160,h_160,c_limit,')]; if (a.startsWith(CBASE)) o.push(a.replace('f_png,c_limit', 'f_png,w_64,h_64,c_limit')); return o; };
/* הסמל שבאפליקציה (ולרקע כהה הגרסה שלו), ואחריו הקישורים. לצד הנייטיב נשלח תמיד הקישור (crestNet): הוא מוצא לפיו את אותם קבצים */
const crestId = n => { const m = /\/Competitors\/(\d+)$/.exec(DB.CR[n] || ''); return m ? +m[1] : 0; };
export const hasDark = n => CREST_DARK.has(crestId(n));
export const crestSrcs = (n, dark) => { const id = crestId(n); return (CREST_LOCAL.has(id) ? ['crests/' + id + (dark && CREST_DARK.has(id) ? '-d' : '') + '.webp'] : []).concat(crestNet(n)); };
export const crestUrl = n => n === ME ? 'icons/club-logo.png' : crestSrcs(n)[0] || '';
/* שמות שחקני הפועל לפי מספר החולצה (לכרטיס הלייב הנייטיב) */
export const jerseyMap = () => { const o = {}; DB.PL.forEach(r => { if (r && r[0] !== '' && r[1]) o[String(r[0])] = String(r[1]); }); return o; };
/* קבוצות לפי עמדה */
/* הצוות לפי קבוצות, כמו באתר המועדון: [כותרת, [[תפקיד, שם]…]] */
export const staffGroups = () => [['צוות האימון', DB.ST.filter(x => !x[2])], ['צוות הקבוצה והצוות הרפואי', DB.ST.filter(x => x[2])], ['צוות המועדון', DB.OF]].filter(g => g[1].length);
export const posGroups = p => { const t = String(p[2]), r = []; if (/גארד|רכז/.test(t)) r.push('G'); if (/פורוורד/.test(t)) r.push('F'); if (/סנטר/.test(t)) r.push('C'); return r; };
/* גיבוי לסמלים: עותקים מקומיים (crests.json) כשהקישור של 365scores חסום */
let CRP = null;
export const crestBackup = () => CRP || (CRP = fetch('crests.json').then(r => r.ok ? r.json() : {}).catch(() => ({})));
export const crestDataOk = v => typeof v === 'string' && /^data:image\/png;base64,[A-Za-z0-9+\/=]+$/.test(v);
