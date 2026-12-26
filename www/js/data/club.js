/* לוח המשחקים לפי האתר הרשמי של הפועל (hapoel.co.il/games.asp): התאריך, השעה והמיקום של כל משחק.
   באנדרואיד בלבד (האתר חוסם גישה מדפדפן). משחקי ליגת ווינר וגביע ווינר מותאמים לפי מספר המשחק (זהה ל-basket.co.il),
   ושאר המשחקים (יורוקאפ, הכנה) לפי התאריך – משחק אחד ביום. "(לא סופי)" בלי שעה – המועד לא סופי */
import { getText } from '../core/net.js';
import { SEASON_Y, ilToUtc, fmt } from '../core/env.js';
import { DB, bgId } from './store.js';
import { api } from './s365.js';
import { TEAM365, ME, bName } from './constants.js';
import { appName } from './names.js';
import { isEn, addNames } from '../core/i18n.js';
const MONTHS_EN = { January: 1, February: 2, March: 3, April: 4, May: 5, June: 6, July: 7, August: 8, September: 9, October: 10, November: 11, December: 12 };
const MONTHS = { 'בינואר': 1, 'בפברואר': 2, 'במרץ': 3, 'באפריל': 4, 'במאי': 5, 'ביוני': 6, 'ביולי': 7, 'באוגוסט': 8, 'בספטמבר': 9, 'באוקטובר': 10, 'בנובמבר': 11, 'בדצמבר': 12 };
const D = 864e5;
/* משחק שהמועדון הוסיף ללוח ועוד לא נמצא בקובץ הנתונים (שמתעדכן פעם בלילה): נוסף מיד, באותו מזהה (התאריך) שיהיה לו שם.
   לא מוסיפים כשיש כבר משחק באותו יום, או משחק מול אותה יריבה באותו מפעל שהמועד שלו כבר לא מופיע בלוח – זה אותו משחק שהוזז */
const compOf = l => /יורוקאפ/.test(l) ? 'euro' : /סופר/.test(l) ? 'super' : /הכנה/.test(l) ? 'prep' : /גביע המדינה/.test(l) ? 'cup' : /גביע/.test(l) ? 'wcup' : /ליגת/.test(l) ? 'league' : '';
export function addGames(F, L) {
  const now = Date.now(), days = new Set(F.map(f => fmt.dm(f.t))), ids = new Set(F.map(bgId).filter(Boolean)), on = new Set(L.map(x => fmt.dm(x.t))), out = [];
  for (const x of L) {
    const d = fmt.dm(x.t); if (x.t < now || !x.c || !x.o || x.o === ME || ids.has(x.id) || days.has(d)) continue;
    if (F.some(f => !f.r && f.c === x.c && f.h === x.h && f.o === x.o && !on.has(fmt.dm(f.t)))) continue;
    const rd = (/מחזור \d+/.exec(x.l) || [])[0], f = { id: +fmt.dateKey(x.t).replace(/-/g, ''), c: x.c, o: x.o, h: x.h, t: x.t, v: x.v };
    if (x.tbd) f.tbd = 1; if (rd) f.rd = rd; if (x.c !== 'euro' && x.c !== 'prep') f.ou = 'https://basket.co.il/game-zone.asp?GameId=' + x.id;
    days.add(d); out.push(f);
  }
  return out;
}
const clubTeams = g => { const a = [...g.querySelectorAll('.game-data .text a')].find(x => x.querySelector('span')); if (!a) return null; const s = a.querySelector('span'), n = x => appName(bName((x ? x.textContent : '').trim())), h = n(s.previousSibling), w = n(s.nextSibling); return h === ME ? { h: 1, o: w } : w === ME ? { h: 0, o: h } : null; };
export async function loadClub() {
  const doc = new DOMParser().parseFromString(await getText('https://hapoel.co.il/games.asp?cYear=' + (SEASON_Y + 1) + '&cMode=2' + (isEn() ? '&lang=en' : '')), 'text/html'), byId = {}, byDay = {}, L = [];
  for (const g of doc.querySelectorAll('.games-container .game')) {
    const a = g.querySelector('.date-time a') || g.querySelector('.date-time'), txt = a ? a.textContent : '';
    /* עברית: "31 באוגוסט, שני 13:00"; אנגלית: "August 31,  13:00" */
    const me = /([A-Za-z]+)\s+(\d{1,2})/.exec(txt), m = me ? [me[0], me[2], me[1]] : /(\d{1,2})\s+([^\s,]+)/.exec(txt), mo = m && (me ? MONTHS_EN[m[2]] : MONTHS[m[2]]); if (!mo) continue;
    const tm = /(\d{1,2}):(\d\d)/.exec(txt), y = mo >= 8 ? SEASON_Y : SEASON_Y + 1;
    const v = ((g.querySelector('.game-type .text') || {}).textContent || '').replace(/\s+/g, ' ').trim().replace(/"/g, isEn() ? '"' : '״');
    const x = { t: tm ? ilToUtc(y, mo, +m[1], +tm[1], +tm[2]) : ilToUtc(y, mo, +m[1], 12, 0), tbd: !tm, v };
    const id = (/GameId=(\d+)/.exec(a && a.getAttribute ? a.getAttribute('href') || '' : '') || [])[1];
    if (id) byId[id] = x;
    byDay[(+m[1]) + '.' + mo] = x;
    /* שמות הקבוצות והמפעל נלקחים מהלוח בעברית, ובאנגלית משחק חדש מגיע מקובץ הנתונים */
    if (id && !isEn()) { const l = [...g.querySelectorAll('.cycle')].map(e => e.textContent.trim()).filter(s => s && s[0] !== '(').pop() || ''; L.push({ ...x, id, l, c: compOf(l), ...clubTeams(g) }); }
  }
  let n = 0;
  DB.F = DB.F.map(f => {
    const d = fmt.dm(f.t).split('.'), id = bgId(f), x = (id && byId[id]) || (!id && byDay[(+d[0]) + '.' + (+d[1])]);
    if (!x || Math.abs(x.t - f.t) > 90 * D) return f;
    const o = { ...f };
    /* תוצאה כבר ידועה: לא מזיזים את המועד של משחק שהסתיים */
    if (!f.r) { if (!x.tbd) { o.t = x.t; delete o.tbd; } else if (fmt.dm(x.t) !== fmt.dm(f.t) || f.tbd) { o.t = x.t; o.tbd = 1; } }
    if (x.v) o.v = x.v;
    if (o.t === f.t && o.v === f.v && !!o.tbd === !!f.tbd) return f;
    n++; return o;
  });
  const add = addGames(DB.F, L); if (add.length) { DB.F = [...DB.F, ...add].sort((a, b) => a.t - b.t); n += add.length; }
  return n;
}

/* הסגל לפי האתר הרשמי של הפועל (hapoel.co.il/team): שחקן חדש נוסף ושחקן ששוחרר יורד מיד, באנדרואיד בלבד.
   מה שכבר ידוע על שחקן (המזהה והכתובת שלו ב-365scores) נשמר; לשחקן חדש – לפי מספר החולצה בסגל של 365scores */
const heb = s => String(s || '').replace(/''/g, '״').replace(/'/g, '׳').replace(/\s+/g, ' ').trim();
export async function loadRoster() {
  const doc = new DOMParser().parseFromString(await getText('https://hapoel.co.il/team'), 'text/html'), out = [];
  /* באנגלית: אותו הסגל מהאתר באנגלית (לפי מזהה השחקן) – שמות השחקנים מתורגמים במסך */
  if (isEn()) try {
    const en = new DOMParser().parseFromString(await getText('https://hapoel.co.il/team?lang=en'), 'text/html'), eng = {};
    for (const p of en.querySelectorAll('.players-container .player')) {
      const id = (/PlayerId=(\d+)/.exec((p.querySelector('a[href*="PlayerId="]') || { getAttribute: () => '' }).getAttribute('href') || '') || [])[1], n = ((p.querySelector('.name') || {}).textContent || '').replace(/\s+/g, ' ').trim();
      if (id && n) eng[id] = n;
    }
    addNames([...doc.querySelectorAll('.players-container .player')].map(p => [heb((p.querySelector('.name') || {}).textContent), eng[(/PlayerId=(\d+)/.exec((p.querySelector('a[href*="PlayerId="]') || { getAttribute: () => '' }).getAttribute('href') || '') || [])[1]]]));
  } catch (e) { }
  for (const p of doc.querySelectorAll('.players-container .player')) {
    const id = +((/PlayerId=(\d+)/.exec((p.querySelector('a[href*="PlayerId="]') || { getAttribute: () => '' }).getAttribute('href') || '') || [])[1] || 0);
    const name = heb((p.querySelector('.name') || {}).textContent); if (!id || !name) continue;
    const num = parseInt((p.querySelector('.number') || {}).textContent, 10), st = {};
    for (const s of p.querySelectorAll('.one-stat')) { const d = s.querySelector('.data'); /* כמה אזרחויות מופרדות ב-<br> */ st[heb((s.querySelector('.title') || {}).textContent)] = d ? [...d.childNodes].map(n => heb(n.textContent)).filter(Boolean).join(', ') : ''; }
    const bg = p.querySelector('.player-pic'), img = (/url\(['"]?([^'")]+)/.exec((bg && bg.getAttribute('style')) || '') || [])[1] || '';
    out.push({ id, num: isNaN(num) ? '' : num, name, pos: st['עמדה'] || '', h: st['גובה'] || '', cit: st['אזרחות'] || '', bd: st['ת.לידה'] || '', img: /^https:\/\//.test(img) ? img : '' });
  }
  /* דף חלקי או שבור – לא נוגעים בסגל */
  if (out.length < 8) return 0;
  const old = {}; DB.PL.forEach(p => { if (p[9]) old[p[9]] = p; });
  let sq = null;
  if (out.some(x => !old[x.id])) sq = await api('squads/', '&competitors=' + TEAM365).then(j => ((j.squads || [])[0] || {}).athletes || []).catch(() => []);
  const PL = out.map(x => {
    const o = old[x.id], a = !o && sq && x.num !== '' && sq.find(s => s.jerseyNum === x.num);
    return [x.num, x.name, x.pos, x.h, x.cit, x.bd, x.img || (o && o[6]) || '', o ? o[7] : (a ? a.id : 0), o ? o[8] : (a && a.nameForURL ? a.nameForURL + '-' + a.id : ''), x.id];
  });
  if (JSON.stringify(PL) === JSON.stringify(DB.PL)) return 0;
  DB.PL = PL; return 1;
}
