/* חדשות המועדון, תקצירי יוטיוב ומובילי הקבוצה */
import { getText, getJSON, decode } from '../core/net.js';
import { LS, D } from '../core/env.js';
import { isEn } from '../core/i18n.js';
import { ME, CLUB_NEWS, CLUB_NEWS_EN, isClubNews } from './constants.js';
import { DB } from './store.js';
import { norm, tokens } from './names.js';
import { S365, QL } from './s365.js';

/* ---------- חדשות המועדון: רק הכתבות של האתר הרשמי (https://hapoel.co.il/news/) ----------
   האתר בנוי על WordPress: הכתבות נקראות מה-API שלו (כותרת, כתובת, תאריך ותמונה). הכתבות בשתי השפות מגיעות יחד, והשפה היא לפי הכתובת.
   רק התאריך, כמו באתר: השעה שרשומה שם אינה שעת הפרסום. שום מקור אחר */
const WPAPI = 'https://hapoel.co.il/wp-json/wp/v2/';
const plain = h => (new DOMParser().parseFromString(String(h || ''), 'text/html').body.textContent || '').replace(/\s+/g, ' ').trim();
export const parseClubNews = (posts, en) => (Array.isArray(posts) ? posts : []).map(p => ({ t: plain(p && p.title && p.title.rendered), u: String(p && p.link || ''), d: (/^\d{4}-\d\d-\d\d/.exec(p && p.date || '') || [''])[0], h: '', i: '', m: p && p.featured_media || 0 }))
  .filter(x => x.t && isClubNews(x.u) && /\.co\.il\/en\//i.test(x.u) === !!en);
export const newsUrl = () => isEn() ? CLUB_NEWS_EN : CLUB_NEWS;
export async function loadNews() {
  const L = parseClubNews(await getJSON(WPAPI + 'posts?per_page=80&_fields=date,link,title.rendered,featured_media'), isEn()).slice(0, 30); if (!L.length) return 0;
  /* התמונות, בגודל שהאתר מציג ברשימת הכתבות. לא נטענו – הכתבות מוצגות עם התמונות שכבר ידועות */
  const im = {}; DB.NEWS.forEach(x => { if (x.i) im[x.u] = x.i; });
  try {
    const ids = [...new Set(L.map(x => x.m).filter(Boolean))], M = ids.length ? await getJSON(WPAPI + 'media?per_page=100&include=' + ids.join(',') + '&_fields=id,source_url,media_details') : [];
    const by = {}; M.forEach(m => { const z = (m.media_details || {}).sizes || {}, u = (z['news-featured'] || z.large || {}).source_url || m.source_url; if (/^https:\/\//.test(u || '')) by[m.id] = u; });
    L.forEach(x => { if (by[x.m]) im[x.u] = by[x.m]; });
  } catch (e) { }
  DB.NEWS = L.map(({ m, ...x }) => ({ ...x, i: im[x.u] || '' })); return L.length;
}

/* ---------- תקצירים ---------- */
const YTC = { il: 'UCNWMa_pdt1GIWH_zwbTldEQ', euro: 'UCpFqOv5z4WKps64GlQS4ytw', club: 'UCM2ng9CAAebh7NIK_CmcsxA' };
const HLN = { euro: 'יורוקאפ', league: 'ליגת ווינר', wcup: 'גביע ווינר', cup: 'גביע המדינה', super: '', prep: '' };
let HLC = null; const hlCache = () => HLC || (HLC = LS.get('hpj-hl', {}));
/* קודם התקציר מערוץ הפועל (o:0), אחריו הקישור מהנתונים, ואחריו ערוץ המפעל (o:1) */
export const hlOf = g => { const e = hlCache()[g.id]; if (e && e.o === 0 && e.u) return e.u; if (typeof g.hl === 'string' && g.hl) return g.hl; return (e && e.u) || ''; };
export const ytId = g => { const m = /^https:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/.exec(hlOf(g)); return m ? m[1] : ''; };
export const hlUrl = g => ytId(g) ? 'https://www.youtube.com/watch?v=' + ytId(g) : 'https://www.youtube.com/results?search_query=' + encodeURIComponent(('תקציר ' + (g.h ? ME + ' ' + g.o : g.o + ' ' + ME) + ' ' + (HLN[g.c] || '')).trim());
async function feed(ch) {
  const x = await getText('https://www.youtube.com/feeds/videos.xml?channel_id=' + ch), out = [];
  for (const m of x.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const e = m[1], v = /<yt:videoId>([\w-]{11})<\/yt:videoId>/.exec(e), t = /<title>([\s\S]*?)<\/title>/.exec(e), p = /<published>([^<]+)<\/published>/.exec(e);
    if (v && t) out.push({ v: v[1], t: decode(t[1]), p: p ? Date.parse(p[1]) : 0 });
  }
  return out;
}
function find(g, feeds, until) {
  const ok = (v, u) => v.p >= g.t && v.p <= u, tk = tokens(g.o || ''), r = g.r || [];
  const sc = t => { const m = /(\d{2,3})\s*[-–]\s*(\d{2,3})/.exec(t); return m && [+m[1], +m[2]].sort().join() === [r[0], r[1]].sort().join(); };
  /* ערוץ הפועל: "… הפועל ירושלים נגד היריבה 84-73" – לפי התוצאה, עד 10 ימים אחרי המשחק */
  const cl = (feeds.club || []).find(v => ok(v, g.t + 10 * D) && /נגד/.test(v.t) && sc(v.t));
  if (cl) return { u: 'https://www.youtube.com/watch?v=' + cl.v, o: 0 };
  const of = g.c === 'euro' ? (feeds.euro || []).find(v => ok(v, until) && /jerusalem/i.test(v.t) && / - /.test(v.t) && /round|game|playoff|final/i.test(v.t) && !/top \d|mvp/i.test(v.t))
    : ['league', 'wcup', 'cup', 'super'].includes(g.c) ? (feeds.il || []).find(v => { const t = norm(v.t); return ok(v, until) && /תקציר/.test(t) && /ירושלים/.test(t) && (!tk.length || tk.some(w => t.includes(w))); }) : null;
  return of ? { u: 'https://www.youtube.com/watch?v=' + of.v, o: 1 } : null;
}
let scannedAll = 0;
/* משחקים שהסתיימו ואין להם עדיין תקציר מערוץ הפועל: בפעם הראשונה – כל העונה, אחר כך – 10 הימים האחרונים */
export async function hlScan() {
  const now = Date.now(), m = hlCache(), club = f => m[f.id] && m[f.id].o === 0;
  const need = DB.F.filter(f => f.r && f.c !== 'prep' && now > f.t && !club(f) && (!scannedAll || now - f.t < 10 * D)); if (!need.length) return 0;
  const chs = new Set(['club']); need.forEach(f => { if (now - f.t < 7 * D && !(typeof f.hl === 'string' && f.hl) && !m[f.id]) chs.add(f.c === 'euro' ? 'euro' : 'il'); });
  const feeds = {}; await Promise.all([...chs].map(k => feed(YTC[k]).then(x => { feeds[k] = x; }).catch(() => { })));
  if (feeds.club) scannedAll = 1;
  let n = 0;
  for (const f of need) {
    const nx = DB.F.filter(x => x.t > f.t).sort((a, b) => a.t - b.t)[0], e = find(f, feeds, Math.min(f.t + 7 * D, nx ? nx.t : Infinity)), p = m[f.id];
    if (e && (!p || p.u !== e.u)) { m[f.id] = e; n++; }
  }
  if (n) LS.set('hpj-hl', Object.fromEntries(Object.entries(m).slice(-80)));
  return n;
}

/* ---------- מובילי הקבוצה לפי מפעל (365scores) ---------- */
export const LCAT = [[1, 'נקודות', 'נק׳'], [3, 'ריבאונדים', 'ריב׳'], [2, 'אסיסטים', 'אס׳']];
export async function loadLeaders() {
  const u = c => S365 + 'stats/?' + QL() + '&competitors=634' + (c ? '&competitions=' + c : '');
  const base = await getJSON(u(0)), cs = (base.competitions || []).map(c => [c.id, c.name]);
  /* 365scores מחזיר את הטבלאות בשתי צורות: athletesStats.tables או athletesStats כרשימה ישירה – שתיהן נקראות */
  const tables = j => { const a = j && j.stats && j.stats.athletesStats; return Array.isArray(a) ? a : (a && a.tables) || []; };
  const one = async ([id, name]) => {
    const j = tables(base).some(t => t.competitionId === id) ? base : await getJSON(u(id)), T = tables(j).filter(t => t.competitionId === id), cat = {};
    LCAT.forEach(([tid]) => { const t = T.find(x => x.id === tid); cat[tid] = t ? (t.rows || []).slice(0, 3).map(r => ({ id: r.entity.id, n: String(r.entity.name || '').replace(/'/g, '׳'), iv: r.entity.imageVersion || 1, v: (r.stats && r.stats[0] && r.stats[0].value) || '' })) : []; });
    return LCAT.some(([tid]) => cat[tid].length) ? { id, name, cat } : null;
  };
  const now = Date.now(), got = (await Promise.all(cs.map(c => one(c).catch(() => one(c)).catch(() => null)))).filter(Boolean);
  /* 365scores לא מחזיר תמיד את כל המפעלים (גביע ווינר, גביע המדינה) – מפעל שלא הגיע הפעם נשאר מהשמירה הקודמת,
     כך שהוא לא נעלם וחוזר; מפעל שלא הגיע 120 יום (עונה שהסתיימה) יורד */
  const sv = savedLeaders() || {}, prev = (sv.comps || []).filter(c => now - (c.seen || sv.at || 0) < 120 * D), map = new Map(prev.map(c => [c.id, c]));
  got.forEach(c => map.set(c.id, { ...c, seen: now }));
  const out = [...map.values()].sort((a, b) => lRank(a) - lRank(b));
  if (!out.length) return null;
  const d = { at: now, comps: out }; LS.set('hpj-ldr', d); return d;
}
/* סדר קבוע: ליגה, יורוקאפ, גביע ווינר, גביע המדינה, ואחריהם השאר – כדי שהלשוניות לא יקפצו */
const LORD = [/ליג|league/i, /יורו|euro/i, /ווינר|winner/i, /מדינה|state|israel cup/i];
const lRank = c => { const k = LORD.findIndex(r => r.test(c.name || '')); return k < 0 ? LORD.length : k; };
export const savedLeaders = () => LS.get('hpj-ldr', null);
/* תמונות השחקנים מאתר המועדון, מוכנות באפליקציה: pl/ – פלג הגוף העליון עם הרקע המקורי, cut/ – גזור בלי רקע (סטודיו).
   המפתח: מזהה השחקן, והערך: תחילת שם הקובץ באתר. תמונה שהמועדון החליף, או שחקן חדש, מוצגים ישירות מהאתר.
   כתובת מהאתר הישן (נתונים ישנים שנשמרו) או כתובת חסרה: מוצגת התמונה המוכנה */
const PICS = { 26038: '1794381039114', 26039: '1794319349532', 26040: '1794314435308', 26041: '1794318102845', 26042: '1794318755888', 26043: '1794313545145', 26044: '1794314606339', 26045: '1794381366830', 26046: '1794313005465', 26047: '1794382397057', 26048: '1794380058840', 26049: '1794381852893', 26132: '1794382137115', 26156: '1794308816148', 27222: '1794381489121' };
const known = (u, k) => !!PICS[k] && (!u || u.startsWith('https://basket.co.il/pics/') || u.includes('/teamMembers/' + PICS[k] + '_'));
/* המקורות לפי הסדר; תמונה שלא נטענה מהאתר מוחלפת בזו שבאפליקציה */
export const picsOf = (u, k) => known(u, k) ? ['pl/' + k + '.webp'] : [u, PICS[k] && 'pl/' + k + '.webp'].filter(Boolean);
export const cutOf = p => known(p[6], p[9]) ? 'cut/' + p[9] + '.webp' : '';
