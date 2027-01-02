/* האתר הרשמי של הפועל (hapoel.co.il): לוח המשחקים, הסגל, הצוות המקצועי וצוות המועדון.
   באנדרואיד בלבד (האתר לא מאפשר לדפדפן לקרוא את העמודים האלה). עמוד חלקי או שבור – לא נוגעים במה שיש */
import { getText } from '../core/net.js';
import { SEASON, ilToUtc, fmt } from '../core/env.js';
import { DB, bgId } from './store.js';
import { BK, near } from './basket.js';
import { api } from './s365.js';
import { TEAM365, ME, CLUB_PAGES } from './constants.js';
import { appName, tblKey, keyScore } from './names.js';
import { isEn, addNames, hasHeb } from '../core/i18n.js';
import { TEAM_NAMES } from './team-names.js';
const D = 864e5;
const page = async u => new DOMParser().parseFromString(await getText(u), 'text/html');
const line = e => ((e || {}).textContent || '').replace(/\s+/g, ' ').trim();
const heb = s => String(s || '').replace(/''/g, '״').replace(/"/g, '״').replace(/'/g, '׳').replace(/\s+/g, ' ').trim();

/* ---------- לוח המשחקים (hapoel.co.il/schedule) ----------
   לכל משחק: עונה, מפעל, מצב, מועד מדויק (UTC), שתי הקבוצות והתוצאה. אין מספר משחק, ולכן ההתאמה לפי מפעל, יריבה ותאריך.
   האולם לא מופיע בעמוד – נשאר זה שבנתונים */
const compOf = l => /יורוקאפ|euro ?cup/i.test(l) ? 'euro' : /סופר|super ?cup/i.test(l) ? 'super' : /הכנה|ידידות|friendl/i.test(l) ? 'prep' : /גביע המדינה|state cup|israel(i)? cup/i.test(l) ? 'cup' : /גביע|league cup|winner cup/i.test(l) ? 'wcup' : /ליגת|super league|winner league/i.test(l) ? 'league' : '';
export function parseSchedule(doc, season = SEASON) {
  const out = [];
  for (const r of doc.querySelectorAll('.schedule-row')) {
    if (r.getAttribute('data-season-year') !== season) continue;
    const at = (r.querySelector('[data-start]') || { getAttribute: () => '' }).getAttribute('data-start'), time = Date.parse(at || ''), st = r.getAttribute('data-event-status') || '';
    const [a, b] = ['home', 'away'].map(k => line(r.querySelector('.schedule-row__team--' + k + ' .schedule-row__team-name'))), isJ = n => /הפועל ירושלים|hapoel( \w+)? jerusalem/i.test(n);
    if (!time || isJ(a) === isJ(b) || /cancel|postpon|abandon/i.test(st)) continue;
    const h = isJ(a) ? 1 : 0, sc = /finish|ended|closed/i.test(st) && /^(\d{2,3})\s*:\s*(\d{2,3})$/.exec(line(r.querySelector('.schedule-row__center')));
    out.push({ key: at + '|' + (r.getAttribute('data-competition-id') || ''), t: time, c: compOf(line(r.querySelector('.schedule-row__meta span'))), h, n: heb(h ? b : a), r: sc ? (h ? [+sc[1], +sc[2]] : [+sc[2], +sc[1]]) : null });
  }
  return out;
}
/* 18:00 במשחק ישראלי שעוד לא שוחק: כך האתר מציג משחק שהשעה שלו עוד לא נקבעה. השעה נחשבת סופית רק אם גם אתר המנהלת מציג שעה */
const IL_COMP = ['league', 'wcup', 'cup', 'super'];
export const softTime = x => !x.r && IL_COMP.includes(x.c) && fmt.time(x.t) === '18:00';
/* המועד של משחק בליגת ווינר: g – אתר המנהלת, x – האתר של הפועל. קודם המנהלת. השעה של הפועל נכנסת רק כשבמנהלת השעה עוד לא סופית, ובאתר
   של הפועל כבר יש שעה אמיתית באותו יום. תאריך אחר באתר של הפועל הוא מועד ישן שעוד לא עודכן שם */
export const leagueTime = (g, x) => !g.tm && !softTime(x) && fmt.dateKey(x.t) === fmt.dateKey(g.t) ? { t: x.t } : g.tm ? { t: g.t } : { t: g.t, tbd: 1 };
const inEn = o => TEAM_NAMES.some(q => q[0] === o || q[1] === o);
const sameOpp = (a, b) => a === b || keyScore(tblKey(a), tblKey(b)) > 0;
/* לכל משחק בנתונים – השורה שלו באתר: אותו מפעל ואותה יריבה, הקרובה ביותר בתאריך (קודם אותה ביתיות); ואם שם היריבה נכתב אחרת – אותו מפעל באותו יום.
   משחק ליגה שנדחה יכול להיות רחוק בחודשים מהמועד שבאתר: באותה ביתיות אין הגבלה על המרחק */
export function matchGames(F, L) {
  const pairs = [], by = new Map(), used = new Set();
  F.forEach(f => L.forEach(x => {
    if (x.c && x.c !== f.c) return; const d = Math.abs(x.t - f.t), day = fmt.dm(x.t) === fmt.dm(f.t);
    if ((d < 90 * D || f.c === 'league' && x.h === f.h) && sameOpp(x.n, f.o)) pairs.push([d / D + (day || x.h === f.h ? 0 : 200), f, x]); else if (day) pairs.push([1000, f, x]);
  }));
  pairs.sort((a, b) => a[0] - b[0]).forEach(([, f, x]) => { if (!by.has(f) && !used.has(x)) { by.set(f, x); used.add(x); } });
  return { by, rest: L.filter(x => !used.has(x)) };
}
/* משחק שהמועדון הוסיף ללוח ועוד לא נמצא בקובץ הנתונים (שמתעדכן פעם בלילה): נוסף מיד, באותו מזהה (התאריך) שיהיה לו שם. G – המשחקים באתר המנהלת */
export function addGames(F, rest, G = []) {
  const now = Date.now(), days = new Set(F.map(f => fmt.dateKey(f.t))), out = [], have = new Set(F.map(bgId)), left = G.filter(g => !have.has(g.id));
  for (const x of rest) {
    const o = appName(x.n); if (!x.c || !o || o === ME) continue;
    const b = x.c === 'league' && near(left, o, x.h, x.t) || (IL_COMP.includes(x.c) && left.find(g => fmt.dateKey(g.t) === fmt.dateKey(x.t))), w = b && x.c === 'league' ? leagueTime(b, x) : { t: x.t }, d = fmt.dateKey(w.t);
    if (w.t < now || days.has(d)) continue;
    const f = { id: +d.replace(/-/g, ''), c: x.c, o, h: x.h, v: '', ...w };
    if (!(b && (x.c === 'league' || b.tm)) && softTime(x)) { const [y, m, dd] = d.split('-'); f.t = ilToUtc(+y, +m, +dd, 12, 0); f.tbd = 1; }
    if (b) { left.splice(left.indexOf(b), 1); f.ou = 'https://basket.co.il/game-zone.asp?GameId=' + b.id; if (b.rd) f.rd = b.rd; }
    days.add(d); out.push(f);
  }
  return out;
}
export async function loadClub() {
  const L = parseSchedule(await page(CLUB_PAGES.schedule)); if (!L.length) return 0;
  const { by, rest } = matchGames(DB.F, L); let n = 0;
  DB.F = DB.F.map(f => {
    const x = by.get(f); if (!x) return f; const o = { ...f };
    /* תוצאה כבר ידועה: לא מזיזים את המועד של משחק שהסתיים */
    if (!f.r) {
      const day = fmt.dateKey(x.t) === fmt.dateKey(f.t), g = f.c === 'league' && bgId(f) && (BK.g.find(q => q.id === bgId(f)) || { t: f.t, tm: f.tbd ? 0 : 1 });
      /* כשאתר המנהלת לא עונה: במקומו המועד האחרון שנקרא ממנו (העותק השמור או קובץ הנתונים) */
      if (g) { const w = leagueTime(g, x); o.t = w.t; if (w.tbd) o.tbd = 1; else delete o.tbd; }
      else if (!softTime(x)) { o.t = x.t; delete o.tbd; }
      else if (f.tbd && !day) { const [y, m, d] = fmt.dateKey(x.t).split('-'); o.t = ilToUtc(+y, +m, +d, 12, 0); }
      if (x.r) o.r = x.r;
    }
    if (o.t === f.t && o.r === f.r && !!o.tbd === !!f.tbd) return f;
    n++; return o;
  });
  const add = addGames(DB.F, rest, BK.g); if (add.length) { DB.F = [...DB.F, ...add].sort((a, b) => a.t - b.t); n += add.length; }
  /* יריבה חדשה שאין לה שם באנגלית באפליקציה: כמו בלוח באנגלית */
  if (isEn() && add.some(f => !inEn(f.o))) try {
    const en = {}; for (const x of parseSchedule(await page(CLUB_PAGES.scheduleEn))) en[x.key] = x.n;
    addNames(rest.map(x => [appName(x.n), en[x.key]]).filter(([o]) => o && !inEn(o)));
  } catch (e) { }
  return n;
}

/* ---------- אנשים: הסגל והצוות המקצועי (hapoel.co.il/roster), צוות המועדון (hapoel.co.il/our-people) ---------- */
const img = c => { const i = c.querySelector('.team-card__photo img'), u = i ? i.getAttribute('src') || '' : ''; return /^https:\/\//.test(u) ? u : ''; };
const nameOf = c => line(c.querySelector('.team-card__name')), metaOf = c => line(c.querySelector('.team-card__meta')), coachOf = c => line(c.querySelector('.team-card__coach_type'));
/* אותו אדם בעמוד בעברית ובעמוד באנגלית: לפי התמונה, שזהה בשניהם */
const cap = s => s.replace(/(^|\s)([^\s])/g, (m, a, b) => a + b.toUpperCase());
async function english(u, cards, role) {
  const by = {}; for (const c of (await page(u)).querySelectorAll('.team-card')) { const k = img(c); if (k) by[k] = c; }
  const out = []; for (const c of cards) { const e = by[img(c)]; if (!e) continue; out.push([heb(nameOf(c)), cap(nameOf(e))]); if (role) out.push([heb(role(c)), role(e)]); }
  addNames(out.filter(([h, e]) => h && e && !hasHeb(e)));
}
const POS = { G: 'גארד', F: 'פורוורד', C: 'סנטר' };
const posOf = s => { const a = String(s).split(/[\/\-,\s]+/).filter(Boolean).map(x => POS[x.toUpperCase()] || heb(x)); return a.join('-'); };
const region = (c, l) => { try { return new Intl.DisplayNames([l], { type: 'region' }).of(c) || ''; } catch (e) { return ''; } };
const citOf = c => /^[A-Z]{2}$/.test(c) ? (c === 'US' ? 'ארה״ב' : region(c, 'he') || c) : heb(c);
/* מזהה קבוע לשחקן חדש (לתמונה השמורה במכשיר): מהתמונה או מהשם. לשחקנים הקיימים נשאר המזהה שלהם */
const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 9e8; return 1e8 + h; };
export function parseRoster(doc) {
  const out = [];
  for (const c of doc.querySelectorAll('.team-card--roster')) {
    const name = heb(nameOf(c)); if (!name) continue;
    const num = parseInt(line(c.querySelector('.team-card__number')), 10), m = metaOf(c).split('·').map(x => x.trim()), cm = m.map(x => /^\d{3}$/.test(x) ? +x : 0).find(Boolean);
    out.push({ num: isNaN(num) ? '' : num, name, pos: posOf(m.find(x => x && !/\d/.test(x)) || ''), h: cm ? (cm / 100).toFixed(2) : '', cc: line(c.querySelector('.team-card__nationality')), bd: (/\d\d\/\d\d\/\d{4}/.exec(line(c.querySelector('.team-card__birthday'))) || [''])[0], img: img(c) });
  }
  return out;
}
/* הצוות שבעמוד הסגל: צוות האימון, ואחריו צוות הקבוצה והצוות הרפואי (שם הקבוצה – האיבר השלישי) */
export function parseCoaches(doc) {
  const out = []; [...doc.querySelectorAll('.coaches-section')].forEach((s, i) => { for (const c of s.querySelectorAll('.team-card')) if (nameOf(c)) out.push(i ? [heb(coachOf(c)), heb(nameOf(c)), 1] : [heb(coachOf(c)), heb(nameOf(c))]); });
  return out;
}
export const parsePeople = doc => [...doc.querySelectorAll('.team-card--staff')].filter(nameOf).map(c => [heb(metaOf(c)), heb(nameOf(c))]);
const put = (k, v) => { if (JSON.stringify(v) === JSON.stringify(DB[k])) return 0; DB[k] = v; return 1; };
/* שחקן חדש נוסף ושחקן שעזב יורד מיד. שחקן שכבר מוכר (לפי תאריך הלידה, ואם אין – לפי המספר והשם) שומר על השם, התמונה, המזהה והכתובת שלו
   ב-365scores; לשחקן חדש – לפי מספר החולצה בסגל של 365scores */
export async function loadRoster() {
  const doc = await page(CLUB_PAGES.roster), out = parseRoster(doc), st = parseCoaches(doc); let n = 0;
  if (st.length >= 3) n += put('ST', st);
  if (out.length >= 8) {
    const words = s => heb(s).replace(/[׳״]/g, '').split(/[\s-]+/), left = [...DB.PL];
    const known = out.map(x => { let i = x.bd ? left.findIndex(p => p[5] === x.bd) : -1; if (i < 0) i = left.findIndex(p => p[0] === x.num && words(p[1]).some(w => words(x.name).includes(w))); return i < 0 ? null : left.splice(i, 1)[0]; });
    const sq = known.includes(null) ? await api('squads/', '&competitors=' + TEAM365).then(j => ((j.squads || [])[0] || {}).athletes || []).catch(() => []) : [];
    n += put('PL', out.map((x, i) => {
      const o = known[i], cit = citOf(x.cc);
      /* האתר כותב תפקיד אחד ואזרחות אחת: פירוט שכבר ידוע ומתאים להם נשאר */
      if (o) return [x.num, o[1], x.pos && !String(o[2]).includes(x.pos) && !(x.pos === POS.G && /רכז|גארד/.test(o[2])) ? x.pos : o[2], x.h || o[3], cit && !String(o[4]).includes(cit) ? cit : o[4], x.bd || o[5], x.img || o[6], o[7], o[8], o[9] || hash(x.img || x.name)];
      const a = x.num !== '' && sq.find(s => s.jerseyNum === x.num);
      return [x.num, x.name, x.pos, x.h, cit, x.bd, x.img, a ? a.id : 0, a && a.nameForURL ? a.nameForURL + '-' + a.id : '', hash(x.img || x.name)];
    }));
    if (isEn()) addNames(out.filter(x => /^[A-Z]{2}$/.test(x.cc) && x.cc !== 'US').map(x => [citOf(x.cc), region(x.cc, 'en')]));
  }
  /* השחקנים שכבר מוכרים: שמם באנגלית באפליקציה הוא כמו ב-365scores */
  if (isEn()) await english(CLUB_PAGES.rosterEn, [...doc.querySelectorAll('.team-card')].filter(c => { const p = c.classList.contains('team-card--roster') && DB.PL.find(q => q[1] === heb(nameOf(c))); return !p || p[9] >= 1e8; }), c => c.classList.contains('team-card--coach') ? coachOf(c) : '').catch(() => 0);
  return n;
}
export async function loadStaff() {
  const doc = await page(CLUB_PAGES.people), l = parsePeople(doc); if (l.length < 5) return 0;
  const n = put('OF', l);
  if (isEn()) await english(CLUB_PAGES.peopleEn, [...doc.querySelectorAll('.team-card--staff')], metaOf).catch(() => 0);
  return n;
}
