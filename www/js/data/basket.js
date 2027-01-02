/* basket.co.il, אתר מנהלת הליגה (באנדרואיד בלבד – האתר חוסם גישה מדפדפן): מועדים, מחזורים ותוצאות של הפועל, וטבלת ליגת ווינר */
import { getText, cellsOf, rowsOf } from '../core/net.js';
import { ilToUtc } from '../core/env.js';
import { bName, CN, ME } from './constants.js';
import { DB, bgId, byTime } from './store.js';
/* BK.tbl: הטבלה נטענה מהאתר הרשמי בפעם האחרונה. BK.g: משחקי הפועל באתר המנהלת (parseTeam) */
export const BK = { tbl: 0, g: [] };
/* עמוד הקבוצה: לכל משחק מספר, ליגה או לא (lg), יריבה, ביתיות, מועד, האם השעה סופית (tm), מחזור ותוצאה. שעה שעוד לא נקבעה ("לא סופי") – t הוא 12:00 באותו יום */
export function parseTeam(page) {
  const out = [], ids = new Set();
  for (const r of rowsOf(page)) {
    const id = (/GameId=(\d+)/.exec(r) || [])[1]; if (!id || ids.has(id)) continue;
    const c = cellsOf(r), txt = c.join(' | '), d = /(\d\d)\/(\d\d)\/(\d{4})/.exec(txt); if (!d) continue;
    const tm = /(\d\d):(\d\d)/.exec(txt), sc = /(\d{2,3})-(\d{2,3})\s*$/.exec(c[c.length - 1] || ''), a = bName(c[3]), h = a === ME ? 1 : 0; ids.add(id);
    out.push({ id, lg: /ליגת/.test(c[2] || '') ? 1 : 0, o: h ? bName(c[4]) : a, h, t: ilToUtc(+d[3], +d[2], +d[1], tm ? +tm[1] : 12, tm ? +tm[2] : 0), tm: tm ? 1 : 0, rd: (/^[^,]*,\s*(מחזור \d+)$/.exec(c[2] || '') || [])[1] || '', sc: sc ? [+sc[1], +sc[2]] : null });
  }
  return out;
}
/* המשחק באתר המנהלת: לפי המספר שלו. משחק ליגה בלי מספר (נוסף מהאתר של הפועל) או שהמספר שלו הוחלף – לפי היריבה והביתיות, הקרוב ביותר בתאריך */
export const near = (G, o, h, t) => G.filter(g => g.lg && g.o === o && g.h === (h ? 1 : 0)).sort((a, b) => Math.abs(a.t - t) - Math.abs(b.t - t))[0];
export function applyTeam(F, G) {
  const used = new Set(F.map(bgId).filter(id => G.some(g => g.id === id))), seen = new Set(); let n = 0;
  const L = F.map(f => {
    /* עותק בלי מספר של משחק שכבר נמצא ברשימה עם המספר שלו (המועד הישן שלו מהאתר של הפועל): יורד */
    if (!bgId(f) && f.c === 'league' && !f.r && near(G, f.o, f.h, f.t) && !near(G.filter(x => !used.has(x.id)), f.o, f.h, f.t)) return null;
    const id = bgId(f), g = id && G.find(x => x.id === id) || (f.c === 'league' && !f.r ? near(G.filter(x => !used.has(x.id)), f.o, f.h, f.t) : null); if (!g) return f;
    const o = { ...f, t: g.t }; if (g.tm) delete o.tbd; else o.tbd = 1;
    if (g.id !== id) { used.add(g.id); o.ou = 'https://basket.co.il/game-zone.asp?GameId=' + g.id; }
    if (f.c === 'league' && g.rd) { o.rd = g.rd; o.cl = CN.league + ', ' + g.rd; }
    /* התוצאה באתר מופיעה כ"אורחת-מארחת" */
    if (g.sc) o.r = f.h ? [g.sc[1], g.sc[0]] : [g.sc[0], g.sc[1]];
    n++; return o;
  }).filter(f => { if (!f) return false; const id = bgId(f); if (!id) return true; if (seen.has(id)) return false; seen.add(id); return true; });
  return { F: L.sort(byTime), n };
}
export async function loadIsrael() {
  BK.tbl = 0; BK.g = [];
  BK.g = parseTeam(await getText('https://basket.co.il/team.asp?TeamId=2114'));
  const a = applyTeam(DB.F, BK.g), n = a.n; DB.F = a.F;
  const tbl = await getText('https://basket.co.il/table.asp'), rows = [];
  const t = (tbl.match(/<table[^>]*>[\s\S]*?<\/table>/g) || []).find(x => x.includes('שם הקבוצה'));
  if (t) for (const r of rowsOf(t)) {
    const c = cellsOf(r);
    if (/^\d+$/.test(c[0]) && c.length >= 6 && /^\d+$/.test(c[3])) rows.push({ n: bName(c[1]), g: +c[3], w: +c[4], l: +c[5], p: +c[2], d: /^[+-]?\d+$/.test(c[6] || '') ? parseInt(c[6], 10) : null, s: /^[+-]\d+$/.test(c[21] || '') ? parseInt(c[21], 10) : null });
  }
  if (rows.length >= 8) { DB.LG = rows; BK.tbl = 1; }
  return n;
}
