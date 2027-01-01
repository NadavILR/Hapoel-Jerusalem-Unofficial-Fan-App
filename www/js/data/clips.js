/* התאמת תקצירים ביוטיוב למשחקים: קוד משותף לאפליקציה ול-scripts/highlights.mjs (הרענון הלילי), בלי DOM ובלי רשת.
   סדר הערוצים: ערוץ הפועל ירושלים, אחריו ערוץ מנהלת הליגה (ליגת ווינר, גביע ווינר, גביע המדינה, סופרקאפ) או היורוליג/יורוקאפ */
const D = 864e5;
export const YTC = { club: 'UCM2ng9CAAebh7NIK_CmcsxA', il: 'UCNWMa_pdt1GIWH_zwbTldEQ', euro: 'UCpFqOv5z4WKps64GlQS4ytw' };
const IL = ['league', 'wcup', 'cup', 'super'], HE = { league: 'ליגת ווינר', euro: 'יורוקאפ', wcup: 'גביע ווינר', cup: 'גביע המדינה', super: 'סופרקאפ', prep: 'משחק הכנה' }, EN = { league: /winner (basket )?league/i, euro: /eurocup/i };
export const chansOf = g => ['club', ...(g.c === 'euro' ? ['euro'] : IL.includes(g.c) ? ['il'] : [])];
export const chanUrl = (k, q) => `https://www.youtube.com/channel/${YTC[k]}/search?query=${encodeURIComponent(q)}&hl=he&gl=IL`;
export const watch = v => 'https://www.youtube.com/watch?v=' + v;
const nrm = x => String(x || '').replace(/ב[״"]ש/g, 'באר שבע').replace(/ת[״"]א/g, 'תל אביב').replace(/ר[״"]ג/g, 'רמת גן').replace(/י(?:-ם|[״"]ם)/g, 'ירושלים').replace(/קריית/g, 'קרית').replace(/[״"׳']/g, '').replace(/[–—]/g, '-');
const SKIP = ['הפועל', 'מכבי', 'בני', 'עירוני', 'אליצור'];
const words = o => nrm(o).split(/[\s/-]+/).filter(w => w.length >= 3 && !SKIP.includes(w));
const round = s => { const m = /(?:מחזור|מח)\s*(\d+)|\b(?:round|r)\s*(\d+)\b/i.exec(nrm(s)); return m ? +(m[1] || m[2]) : 0; };
/* שלב בגביע: כדי שרבע גמר וחצי גמר מול אותה יריבה לא יתחלפו */
const stage = s => { s = nrm(s); return /רבע גמר/.test(s) ? 'q' : /חצי גמר/.test(s) ? 's' : /גמר/.test(s) ? 'f' : /בית|בתים/.test(s) ? 'g' : ''; };
const slug = u => (/game-center\/[^/]+\/([a-z0-9-]+)\//.exec(u || '') || [])[1] || '';

/* "לפני 3 שבועות" או "3 weeks ago" ← טווח הזמנים שבו הסרטון עלה [מ, עד]. יוטיוב מעגל כלפי מטה, ועונה בשפה ששמורה בטלפון גם כשמבקשים עברית */
export function agoRange(s, now) {
  s = String(s || ''); const n = +(/\d+/.exec(s) || [1])[0], two = /יומיים|שבועיים|חודשיים|שנתיים|שעתיים/.test(s), k = two ? 2 : n;
  const en = /(\d+)\s*(y|mo|w|d|h|mi|s)[a-z]*\s+ago/i.exec(s);
  const u = en ? { y: 365, mo: 30, w: 7, d: 1 }[en[2].toLowerCase()] || 0 : /שנ/.test(s) ? 365 : /חוד/.test(s) ? 30 : /שבוע|שב[׳']/.test(s) ? 7 : /יום|יומיים|ימים/.test(s) ? 1 : /שע|דק|שני/.test(s) ? 0 : -1;
  if (u < 0) return null; return u ? [now - (k + 1) * u * D - D, now - k * u * D + D] : [now - 2 * D, now + D];
}
/* עמוד חיפוש בתוך ערוץ ← [{v, t, a: [מ, עד]}]. רק סרטונים של הערוץ עצמו */
export function parsePage(html, k, now = Date.now()) {
  /* שלוש צורות שבהן יוטיוב שולח את הנתונים: משתנה בעמוד, אלמנט JSON נפרד, או מחרוזת מקודדת (האתר לנייד) */
  const at = (a, b) => { const i = html.indexOf(a); if (i < 0) return ''; const s = a.endsWith('"yt-initial-data"') ? html.indexOf('>', i) + 1 : i + a.length, e = html.indexOf(b, s); return e < 0 ? '' : html.slice(s, e); };
  let js = at('var ytInitialData = {', ';</script>'); if (js) js = '{' + js; else js = at('id="yt-initial-data"', '</script>') || at("var ytInitialData = '", "';").replace(/\\x([0-9a-f]{2})/gi, (x, h) => String.fromCharCode(parseInt(h, 16))).replace(/\\\\/g, '\\');
  if (!js) return null;
  const out = [], run = r => r ? r.simpleText || (r.runs || []).map(x => x.text).join('') : '';
  (function go(o) {
    if (!o || typeof o !== 'object') return;
    const r = o.videoRenderer || o.compactVideoRenderer || o.videoWithContextRenderer;
    if (r && r.videoId) { const by = JSON.stringify(r.longBylineText || r.ownerText || r.shortBylineText || ''); if (!by || by === '""' || by.includes(YTC[k])) out.push({ v: r.videoId, t: run(r.title || r.headline), a: agoRange(run(r.publishedTimeText), now) }); return; }
    for (const x in o) go(o[x]);
  })(JSON.parse(js));
  return out;
}
export function parseFeed(xml, decode) {
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => { const v = /<yt:videoId>([\w-]{11})</.exec(e), t = /<title>([\s\S]*?)<\/title>/.exec(e), p = Date.parse((/<published>([^<]+)</.exec(e) || [])[1]); return v && t && p ? { v: v[1], t: decode(t[1]), a: [p, p] } : null; }).filter(Boolean);
}
/* עלה בין המשחק לבין n ימים אחריו */
const inTime = (v, g, n) => !!v.a && v.a[1] >= g.t && v.a[0] <= g.t + n * D;
const score = (t, r) => { const S = [...t.matchAll(/(?<!\d)(\d{2,3})\s*[-–:]\s*(\d{2,3})(?!\d)/g)], a = [...r].sort((x, y) => x - y).join(); return S.length ? S.some(m => [+m[1], +m[2]].sort((x, y) => x - y).join() === a) : null; };

/* הסרטון של המשחק מתוך רשימה של ערוץ אחד */
export function pick(g, k, L) {
  const r = g.r || [], tk = words(g.o), rd = round(g.cl || g.rd), st = stage(g.cl);
  if (k === 'club') {
    const C = L.filter(v => /נגד|\bvs\b/i.test(v.t) && !/highlights|press/i.test(v.t) && inTime(v, g, 14));
    /* לפי התוצאה; ואם יש בכותרת טעות בתוצאה – לפי המפעל, המחזור והיריבה */
    return C.find(v => score(v.t, r)) || C.find(v => { const t = nrm(v.t); return rd && round(t) === rd && (t.includes(HE[g.c]) && tk.some(w => t.includes(w)) || EN[g.c] && EN[g.c].test(t)); });
  }
  const good = v => {
    const t = nrm(v.t); if (!inTime(v, g, 14)) return false;
    if (k === 'il') {
      if (!/תקציר/.test(t) || !/ירושלים/.test(t) || !tk.some(w => t.includes(w))) return false;
      const c = /גביע ווינר/.test(t) ? 'wcup' : /גביע המדינה/.test(t) ? 'cup' : /סופרקאפ|סופר קאפ/.test(t) ? 'super' : 'league'; if (c !== g.c) return false;
      const n = round(t), s = stage(t); return !(n && rd && n !== rd) && !(c !== 'league' && s && st && s !== st) && score(v.t, r) !== false;
    }
    /* היורוקאפ: "קבוצת הבית - קבוצת החוץ | Round N | ...", כמו בכתובת של עמוד המשחק באתר הרשמי */
    if (!/jerusalem/i.test(t) || !/ - | vs\.? /i.test(t) || !/round|\br\d|game|playoff|final/i.test(t) || /top \d|mvp|resumen|full game|press/i.test(t)) return false;
    const n = round(t), s = slug(g.ou).replace(/hapoel|midtown|jerusalem/g, '').split('-').filter(w => w.length >= 4), low = t.toLowerCase();
    return !(n && rd && n !== rd) && (!s.length || s.some(w => low.includes(w)));
  };
  return L.find(good);
}
/* מה לחפש בערוץ כדי למצוא את המשחק */
export function queryOf(g, k, season) {
  const rd = round(g.cl || g.rd), st = { q: 'רבע גמר', s: 'חצי גמר', f: 'גמר', g: '' }[stage(g.cl)] || '';
  if (k === 'club') return `עונת ${season} ${HE[g.c] || ''} ${rd ? 'מחזור ' + rd : st}`.replace(/\s+/g, ' ').trim();
  if (k === 'il') return `תקציר ${g.c === 'league' ? 'מחזור ' + (rd || '') : HE[g.c] + ' ' + st} הפועל ירושלים ${g.o}`.replace(/\s+/g, ' ');
  return `Hapoel Midtown Jerusalem ${slug(g.ou).replace(/hapoel|midtown|jerusalem/g, '').replace(/-+/g, ' ').trim()} ${rd ? 'Round ' + rd : ''} ${season.replace('/', '-').slice(0, 7)}`.replace(/\s+/g, ' ');
}
/* השאילתה שמחזירה את רוב תקצירי העונה בבת אחת */
export const allQuery = season => `עונת ${season} הפועל ירושלים נגד`;
/* load(url) ← טקסט. מחזיר { [id]: { u, o } } – o: 0 ערוץ הפועל, 1 ערוץ המפעל. miss: המשחקים שנבדקו ולא נמצא להם */
export async function search(games, season, load) {
  const now = Date.now(), got = {}, seen = { club: [], il: [], euro: [] }, miss = [];
  const ask = async (k, q) => { const L = parsePage(await load(chanUrl(k, q)), k, now); if (!L) throw new Error('youtube page'); seen[k].push(...L); };
  const hit = (g, k) => { const v = pick(g, k, seen[k]); if (v) got[g.id] = { u: watch(v.v), o: k === 'club' ? 0 : 1 }; return !!v; };
  if (games.length > 1) await ask('club', allQuery(season)).catch(() => { });
  for (const g of games) {
    let ok = false, fail = false;
    for (const k of chansOf(g)) { if (hit(g, k)) { ok = true; break; } try { await ask(k, queryOf(g, k, season)); } catch (e) { fail = true; continue; } if (hit(g, k)) { ok = true; break; } }
    if (!ok && !fail) miss.push(g.id);
  }
  return { got, miss };
}
