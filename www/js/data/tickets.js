/* הכרטיסים שלי: נשמרים רק במכשיר (IndexedDB). כרטיס למשחק נשמר עד סוף היום שאחרי המשחק, מנוי – עד שמוחקים */
import { D, jsLoad, idle, fmt } from '../core/env.js';
import { DB } from './store.js';
export const TIX_TTL = 7 * D;
let p = null;
const db = () => p || (p = new Promise((ok, no) => { const r = indexedDB.open('hpj-tix', 1); r.onupgradeneeded = () => r.result.createObjectStore('t', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => { p = null; no(r.error); }; }));
const tx = (m, f) => db().then(d => new Promise((ok, no) => { const t = d.transaction('t', m), r = f(t.objectStore('t')); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => no(t.error); }));
export const TIX = { all: () => tx('readonly', s => s.getAll()), put: v => tx('readwrite', s => s.put(v)), del: id => tx('readwrite', s => s.delete(id)) };
/* עד מתי הכרטיס נשמר: סוף היום שאחרי המשחק, לפי המועד המעודכן בלוח (גם אם נדחה). gt – המועד השמור, למקרה שהמשחק כבר לא בלוח. משחק שלא זוהה – שבוע מההעלאה */
export const keepTo = x => { const g = x.gid && DB.F.find(f => String(f.id) === String(x.gid)), t = g ? g.t : x.gid && x.gt; if (!t) return x.gid ? x.at + 60 * D : x.exp; const d = new Date(t); d.setHours(48, 0, 0, 0); return Math.max(d.getTime(), x.at + D); };
/* בלי תוצאה (נדחה, או שהלוח בטלפון עוד לא התעדכן) מחכים עוד שבוע, כדי לא למחוק כרטיס למשחק שלא התקיים */
export const expired = x => { if (x.kind === 'season') return false; const to = keepTo(x), g = x.gid && DB.F.find(f => String(f.id) === String(x.gid)); return !!to && to + (x.gid && !(g && g.r) ? 7 * D : 0) <= Date.now(); };
export const purge = () => window.indexedDB ? TIX.all().then(a => Promise.all((a || []).filter(expired).map(x => TIX.del(x.id)))).catch(() => { }) : Promise.resolve();
idle(() => purge(), 4000);
/* PDF → תמונות (עד 4 עמודים) */
export async function pdfPages(file) {
  await jsLoad('vendor/pdfjs/pdf.min.js'); const L = window.pdfjsLib; if (!L) throw new Error('pdf.js');
  L.GlobalWorkerOptions.workerSrc = 'vendor/pdfjs/pdf.worker.min.js';
  const doc = await L.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise, out = [];
  for (let i = 1; i <= Math.min(doc.numPages, 4); i++) {
    const pg = await doc.getPage(i), v1 = pg.getViewport({ scale: 1 });
    /* הטקסט שבתוך ה-PDF מדויק יותר מכל קריאה של תמונה. המיקום נשמר כחלק מהעמוד (0–1) */
    if (i === 1) { const tc = await pg.getTextContent().catch(() => ({ items: [] })), [ox, oy] = v1.viewBox; out.lines = tc.items.filter(t => t.str && t.str.trim()).map(t => ({ s: t.str.trim(), x0: (t.transform[4] - ox) / v1.width, x1: (t.transform[4] - ox + t.width) / v1.width, y: 1 - (t.transform[5] - oy) / v1.height, h: (t.height || 8) / v1.height })); }
    const sc = Math.min(3, 1400 / v1.width), vp = pg.getViewport({ scale: sc });
    const c = document.createElement('canvas'); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    await pg.render({ canvasContext: x, viewport: vp }).promise; out.push(await new Promise(r => c.toBlob(r, 'image/png')));
  }
  return out;
}
const qrLibs = () => Promise.all([jsLoad('vendor/qr/jsQR.js'), jsLoad('vendor/qr/qrcode.js')]);
/* קוד ה-QR מתוך הקובץ (jsQR) */
export async function findQR(blobs) {
  await qrLibs(); const J = window.jsQR; if (!J) return '';
  for (const b of blobs) {
    let bm = null; try { bm = await createImageBitmap(b); } catch (e) { continue; }
    for (const w of [1600, 900, 600]) {
      const k = Math.min(1, w / bm.width), c = document.createElement('canvas'); c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k);
      const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(bm, 0, 0, c.width, c.height);
      const r = J(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height, { inversionAttempts: 'attemptBoth' }); if (r && r.data) return r.data;
    }
  }
  return '';
}
/* ציור מחדש נקי (qrcode-generator): מספר המודולים ונתיב SVG */
export async function qrPath(text) {
  await qrLibs(); const Q = window.qrcode; if (!Q) return null;
  const q = Q(0, 'M'); if (/[^\x00-\x7f]/.test(text) && Q.stringToBytesFuncs && Q.stringToBytesFuncs['UTF-8']) Q.stringToBytes = Q.stringToBytesFuncs['UTF-8'];
  q.addData(text); q.make(); const n = q.getModuleCount(); let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += 'M' + c + ' ' + r + 'h1v1h-1z';
  return { n, d };
}

/* ---------- קריאת הכרטיס: הכל במכשיר, שום דבר לא נשלח ---------- */
const later = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);
/* ברקוד שאינו QR (פסים, PDF417, Aztec): zxing-wasm. נטען רק כשצריך */
let zx = null;
const zxing = () => zx || (zx = jsLoad('vendor/zx/zxing.js').then(() => { const Z = window.ZXingWASM; if (!Z) throw new Error('zxing'); return Z.prepareZXingModule({ overrides: { locateFile: f => /\.wasm$/.test(f) ? new URL('vendor/zx/zxing_full.wasm', document.baseURI).href : f }, fireImmediately: true }).then(() => Z); }).catch(e => { zx = null; throw e; }));
export async function findCode(blobs) {
  const qr = await findQR(blobs).catch(() => ''); if (qr) return { qr, fmt: 'QRCode' };
  try { const Z = await later(zxing(), 15000); for (const b of blobs) { const r = (await Z.readBarcodes(b, { tryHarder: true, maxNumberOfSymbols: 4 })).filter(x => x.isValid && x.text).sort((a, z) => z.text.length - a.text.length)[0]; if (r) return { qr: r.text, fmt: r.format }; } } catch (e) { console.warn('barcode', e); }
  return { qr: '', fmt: '' };
}
/* אותו קוד מצויר מחדש, נקי וחד */
export async function codeSvg(text, fmt) { const Z = await zxing(), r = await Z.writeBarcode(text, { format: fmt, scale: 4, addHRT: false, addQuietZones: true }); if (!r.svg) throw new Error(r.error || 'svg'); return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(r.svg); }
/* הכרטיס של המועדון (PDF): הכותרות יציע, שער, גוש, שורה ומושב הן חלק מתמונת הרקע, והערכים הם טקסט בשורה שמתחתן. העמודות כחלק מרוחב העמוד */
const CLUB = { stand: [.741, .867], gate: [.614, .74], block: [.537, .612], row: [.457, .536], seat: [.376, .455] };
const isClub = c => { if (Math.abs(c.height / c.width - 1.414) > .03) return false; const x = c.getContext('2d'), red = q => { const d = x.getImageData(Math.round(q * c.width), Math.round(.392 * c.height), 1, 1).data; return d[0] > 170 && d[1] < 90 && d[2] < 100; }; return [.38, .46, .54, .617, .745].every(red); };
const clubLines = L => { const o = {}; for (const [k, [a, b]] of Object.entries(CLUB)) { const v = L.filter(t => t.y > .41 && t.y < .455 && (t.x0 + t.x1) / 2 > a && (t.x0 + t.x1) / 2 < b).sort((m, n) => n.x0 - m.x0).map(t => t.s).join(' '); if (v) o[k] = v; } return o; };
/* "שער 6" מתחת לכותרת "שער" – מספיק 6 */
const tidy = i => { if (i.gate) i.gate = i.gate.replace(/^(?:שער|כניסה)\s+(?=\S)/, ''); return i; };
/* PDF שגם הכותרות בו הן טקסט: הערך שמתחת לכותרת, באותה עמודה */
const boxLines = L => { const o = {}, H = L.map(t => ({ t, k: Object.keys(LAB).find(k => new RegExp('^(?:' + LAB[k] + '):?$').test(t.s)) })).filter(x => x.k); if (H.length < 2) return o; for (const { t, k } of H) { const mid = (t.x0 + t.x1) / 2, v = L.filter(z => z.y > t.y && z.y < t.y + t.h * 4 && !H.some(q => q.t === z) && H.every(q => q.t === t || Math.abs(q.t.y - t.y) > t.h || Math.abs((q.t.x0 + q.t.x1) / 2 - (z.x0 + z.x1) / 2) > Math.abs(mid - (z.x0 + z.x1) / 2)) && Math.abs(mid - (z.x0 + z.x1) / 2) < .12).sort((m, n) => m.y - n.y)[0]; if (v && !o[k] && v.s.length < 20) o[k] = v.s; } return o; };
/* מילים שמופיעות כאזור או ככניסה. מילה שנקראה כמעט נכון מתוקנת אליהן */
const AREAS = ['אולם', 'יציע', 'טריבונה', 'פרקט', 'מערב', 'מזרח', 'צפון', 'דרום', 'תחתון', 'עליון', 'מרכזי', 'כללי', 'עמידה'];
const off1 = (a, b) => { if (Math.abs(a.length - b.length) > 1) return false; let i = 0, j = 0, e = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; } else { if (++e > 1) return false; if (a.length >= b.length) i++; if (b.length >= a.length) j++; } } return e + (a.length - i) + (b.length - j) < 2; };
/* ערך שכתוב גם בעברית וגם באנגלית ("שער 6 Gate 6", "F מערב / F West"): נשאר רק החלק בשפת האפליקציה. אות או מספר שייכים לשתי השפות */
const HEW = /[א-ת]{2,}/, ENW = /^(?!VIP$)[A-Za-z]{2,}$/;
export const langPart = (v, en) => {
  const T = String(v || '').split(/[\s/|\\:,()]+|\s[-–]\s/).filter(w => w && !/^[-–]$/.test(w)); if (!T.some(w => HEW.test(w)) || !T.some(w => ENW.test(w))) return String(v || '');
  const o = T.filter(w => !(en ? HEW : ENW).test(w)), key = w => w.toLowerCase(); return o.filter((w, i) => o.findIndex(q => key(q) === key(w)) === i).join(' '); };
/* "אולם" לבדה היא גם שם של קבוצה (Ulm), ולכן אולם, יציע ופרקט מתורגמים כאן, לשני הכיוונים (ערך שנשמר בעריכה באנגלית) */
const HALL = [['אולם', 'Hall'], ['יציע', 'Stand'], ['פרקט', 'Courtside']];
const hallWord = (v, en) => HALL.reduce((t, [h, e]) => en ? t.replace(new RegExp('(^|\\s)ה?' + h + '(?=\\s|$)', 'g'), '$1' + e) : t.replace(new RegExp('\\b' + e + '\\b', 'gi'), h), v);
/* מה שמוצג בכרטיס למשחק: מהגוש רק המספר (המילה אולם או יציע עוברת לשדה היציע אם הוא ריק), ומהשער רק הערך עצמו */
export const seatView = (info, kind, en) => {
  const o = { ...(info || {}) }; for (const k of ['stand', 'gate', 'block']) if (o[k]) o[k] = langPart(o[k], en); if (kind === 'season') { if (o.block) o.block = hallWord(o.block, en); return o; }
  const drop = (v, re) => { const w = v.split(/\s+/), r = w.filter(x => !re.test(x)); return r.length && r.length < w.length ? [r.join(' '), w.find(x => re.test(x))] : null; };
  const g = o.gate && drop(o.gate, /^(שער|כניסה|gate|entrance)$/i), b = o.block && drop(o.block, /^(אולם|יציע|hall|stand)$/i);
  if (g) o.gate = g[0]; if (b) { o.block = b[0]; if (!o.stand) o.stand = b[1]; }
  for (const k of ['stand', 'block']) if (o[k]) o[k] = hallWord(o[k], en);
  return o; };
const areaWord = (t, conf) => { const s = t.replace(/[^א-ת]/g, ''); return s.length < 3 ? '' : AREAS.includes(s) ? s : AREAS.find(a => off1(a, s)) || (conf > 80 ? s : ''); };
/* הטקסט שעל הכרטיס (Tesseract, עברית ומספרים) */
let chain = Promise.resolve();
const tone = (x, l, t) => { const d = x.getImageData(l, t, 1, 1).data; return `rgb(${d[0]},${d[1]},${d[2]})`; };
/* ערך עם אות (שורה 5א) לא נקרא בקריאת הספרות, ולכן הוא נלקח מהטקסט */
const only = (inl, info, labs) => Object.fromEntries(Object.entries(inl).filter(([k, v]) => !info[k] && (/^[א-ח]?[׳']?\d+[א-ח]?$/.test(v) && /[א-ח]/.test(v) || !labs.some(l => l.k === k))));
export const readText = (blob, lines = []) => { const run = async () => {
  const at = f => new URL('vendor/ocr' + f, document.baseURI).href;
  /* צילום קטן מוגדל, וצילום ענק מוקטן: כך הקריאה מדויקת ומהירה */
  const bm = await createImageBitmap(blob), k = Math.min(2.5, Math.max(1500 / bm.width, .25)), c = document.createElement('canvas'); c.width = Math.round(bm.width * k); c.height = Math.min(6000, Math.round(bm.height * k)); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(bm, 0, 0, bm.width * k, bm.height * k);
  const club = isClub(c), ltx = lines.map(l => l.s).join('\n');
  if (lines.length) { const i = tidy({ ...parseTicket(ltx), ...boxLines(lines), ...(club ? clubLines(lines) : {}) }); if (i.row && i.seat) return { text: ltx, info: i }; }
  await jsLoad('vendor/ocr/tesseract.min.js'); const T = window.Tesseract; if (!T) throw new Error('ocr');
  const w = await T.createWorker('heb', 1, { workerPath: at('/worker.min.js'), corePath: at('/core.wasm.js'), langPath: at(''), gzip: false, workerBlobURL: false, cacheMethod: 'none' });
  try {
    const words = [], texts = [];
    /* כרטיס צבעוני: ההפרש מהרקע המקומי הופך כל כתב, בהיר או כהה, לשחור על לבן */
    const ink = () => { const z = document.createElement('canvas'); z.width = c.width; z.height = c.height; const g = z.getContext('2d'); g.filter = 'grayscale(1)'; g.drawImage(c, 0, 0); g.globalCompositeOperation = 'difference'; g.filter = 'grayscale(1) blur(' + Math.round(c.width / 45) + 'px)'; g.drawImage(c, 0, 0); const y = document.createElement('canvas'); y.width = c.width; y.height = c.height; const q = y.getContext('2d'); q.filter = 'invert(1) contrast(2.2)'; q.drawImage(z, 0, 0); return y; };
    const isLab = t => Object.keys(LAB).find(k => new RegExp('^(?:' + LAB[k] + ')\\d*[:.]?\\d*$').test(t.replace(/[^א-ת\d:.]/g, '')));
    for (const [m, dark] of [['11'], ['6'], ['11', 1], ['6', 1]]) { if (dark && new Set(words.map(v => isLab(v.text)).filter(Boolean)).size > 1) break; await w.setParameters({ tessedit_pageseg_mode: m, tessedit_char_whitelist: '' }); const d = (await w.recognize(dark ? ink() : c, {}, { text: true, blocks: true })).data; texts.push(d.text); (d.blocks || []).forEach(b => b.paragraphs.forEach(q => q.lines.forEach(l => words.push(...l.words)))); }
    /* צילום של עמוד הכרטיס של המועדון: הספרות בו קטנות וצרות ונקראות לפעמים לא נכון, ולכן מזהים ממנו רק את המשחק והמקום נשאר לעריכה. מה-PDF עצמו הכל נקרא במדויק */
    if (club) return { text: texts.join('\n\f\n'), info: {} };
    /* מודל העברית טועה בספרות, ולכן הן נקראות במודל הלטיני */
    await w.reinitialize('eng', 1);
    /* כל מספר נקרא שוב לבדו, רק ספרות, משמאל לכותרת שלו או מתחתיה. ערך שלא נקרא בביטחון נשאר ריק: עדיף חסר ממושב שגוי */
    await w.setParameters({ tessedit_pageseg_mode: '7', tessedit_char_whitelist: '0123456789' });
    const all = words.map(v => ({ k: isLab(v.text), b: v.bbox })).filter(v => v.k), info = {};
    /* "יציע" הוא כותרת רק כשהוא באותה שורה עם כותרות אחרות; אחרת הוא הערך של האזור */
    const labs = all.filter(v => v.k !== 'stand' || new Set(all.filter(o => o.k !== 'stand' && Math.abs(o.b.y0 - v.b.y0) < v.b.y1 - v.b.y0).map(o => o.k)).size > 1);
    /* המילים בשורה לפי הכתב עצמו: רצפים של כתב שביניהם רווח של מילה. התיבות של הקריאה לא מדויקות מספיק ("אולם 1|1") */
    const runs = (l, t, r, b, gap) => { l = Math.max(0, Math.round(l)); t = Math.max(0, Math.round(t)); r = Math.min(c.width, Math.round(r)); b = Math.min(c.height, Math.round(b)); if (r - l < 4 || b - t < 4) return []; const W = r - l, d = x.getImageData(l, t, W, b - t).data, g = i => d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11, bg = g(0), col = new Uint16Array(W); for (let i = 0; i < d.length; i += 4) if (Math.abs(g(i) - bg) > 70) col[(i / 4) % W]++; const o = []; let last = -1e9; for (let q = 0; q < W; q++) if (col[q] > 1) { if (q - last > gap) o.push([l + q, l + q]); o[o.length - 1][1] = l + q + 1; last = q; } return o; };
    const read = async (l, t, r, b, ok = /^\d{1,4}$/) => { l = Math.max(0, Math.round(l)); t = Math.max(0, Math.round(t)); r = Math.min(c.width, Math.round(r)); b = Math.min(c.height, Math.round(b)); if (r - l < 12 || b - t < 12) return ''; const got = [];
      /* שתי קריאות בגדלים שונים צריכות להסכים, ואף אחת לא סותרת */
      for (const h of [60, 90, 120]) { if (h === 120 && got[0] && got[0] === got[1]) break; const z = document.createElement('canvas'), q = h / (b - t); z.width = Math.round((r - l)* q) + 60; z.height = h + 40; const g = z.getContext('2d'); g.fillStyle = tone(x, l, t); g.fillRect(0, 0, z.width, z.height); g.drawImage(c, l, t, r - l, b - t, 30, 20, (r - l)* q, h); const d = (await w.recognize(z)).data; got.push(d.confidence > 55 ? d.text.trim() : ''); }
      const v = got.filter(Boolean), one = v.length > 1 && new Set(v).size === 1 && ok.test(v[0]) ? v[0] : ''; if (!/\d/.test(one) && !ok.test('0')) return one;
      /* המודל מפספס לפעמים ספרה כפולה ("11" נקרא "1"). סופרים את הספרות לפי הכתב, ואם המספר לא תואם קוראים אחת-אחת; נדרשות שתי קריאות זהות */
      const gl = runs(l, t, r, b, 1).filter(m => m[1] - m[0] > 1); if (one && gl.length <= one.length) return one; if (gl.length < 1 || gl.length > 4) return one;
      let by = ''; await w.setParameters({ tessedit_pageseg_mode: '10' }); for (const [a, e] of gl) { const col = x.getImageData(a, t, Math.max(1, e - a), b - t), bw = col.width, bg = x.getImageData(l, t, 1, 1).data; let y0 = 1e9, y1 = 0; for (let i = 0; i < col.data.length; i += 4) if (Math.abs(col.data[i + 1] - bg[1]) > 70) { const q = (i / 4 / bw) | 0; y0 = Math.min(y0, q); y1 = Math.max(y1, q); } /* ספרה צרה כל כך היא רק 1 */ if ((e - a) / (y1 - y0 + 1) < .42) { by += '1'; continue; } const z = document.createElement('canvas'), q = 90 / (b - t); z.width = Math.round((e - a) * q) + 80; z.height = 130; const g = z.getContext('2d'); g.fillStyle = tone(x, l, t); g.fillRect(0, 0, z.width, z.height); g.drawImage(c, a - 1, t, e - a + 2, b - t, 40, 20, (e - a + 2) * q, 90); const m = /\d/.exec((await w.recognize(z)).data.text); by += m ? m[0] : '?'; } await w.setParameters({ tessedit_pageseg_mode: '7' });
      const near = words.filter(m => { const u = (m.bbox.x0 + m.bbox.x1) / 2, h = (m.bbox.y0 + m.bbox.y1) / 2; return u > l && u < r && h > t && h < b && ok.test(m.text.trim()); }).map(m => m.text.trim()), votes = [one, by, ...near].filter(m => ok.test(m));
      return votes.find((m, i) => votes.indexOf(m) !== i && m.length === gl.length) || (one && near.includes(one) && !near.includes(by) ? one : ''); };
    for (const { k, b } of labs) { if (info[k]) continue; const h = b.y1 - b.y0, near = labs.filter(o => o.k !== k && Math.abs(o.b.y0 - b.y0) < h);
      /* ליד: עד הכותרת הבאה באותה שורה */
      const stop = Math.max(b.x0 - h * 4.5, ...near.filter(o => o.b.x1 <= b.x0).map(o => o.b.x1 + h * .3)), wd = words.filter(v => /\d/.test(v.text) && !/[./]\d/.test(v.text)), mid = (b.x0 + b.x1) / 2;
      const side = wd.filter(v => v.bbox.x1 <= b.x0 + h && v.bbox.x0 >= stop - h * .3 && Math.abs((v.bbox.y0 + v.bbox.y1) / 2 - (b.y0 + b.y1) / 2) < h * .7)[0];
      if (side) info[k] = await read(side.bbox.x0 - h * .25, side.bbox.y0 - h * .25, Math.min(side.bbox.x1 + h * .25, b.x0), side.bbox.y1 + h * .25);
      if (!info[k]) { const below = wd.filter(v => v.bbox.y0 > b.y1 - h * .2 && v.bbox.y0 < b.y1 + h * 3 && Math.abs((v.bbox.x0 + v.bbox.x1) / 2 - mid) < Math.max(h * 1.6, (b.x1 - b.x0) * .8)).sort((m, n) => m.bbox.y0 - n.bbox.y0)[0]; if (below) { const vh = below.bbox.y1 - below.bbox.y0; info[k] = await read(mid - Math.max(vh * 1.8, (b.x1 - b.x0) * .6), below.bbox.y0 - vh * .25, mid + Math.max(vh * 1.8, (b.x1 - b.x0) * .6), below.bbox.y1 + vh * .25); } }
      /* הספרה לא זוהתה כמילה נפרדת: קוראים את כל הרווח שעד הכותרת הבאה */
      if (!info[k] && b.x0 - stop > h) info[k] = await read(stop, b.y0 - h * .25, b.x0 - h * .1, b.y1 + h * .25);
      if (!info[k]) delete info[k]; }
    /* אזור או כניסה עם מילה ("אולם 11", "F מערב"): כל המילים שבעמודה של הכותרת, מימין לשמאל. המילים מהקריאה בעברית, והמספר או האות מקריאה נפרדת */
    for (const { k, b } of labs.filter(o => o.k === 'block' || o.k === 'gate' || o.k === 'stand')) { if (/[א-ת]/.test(info[k] || '')) continue; const h = b.y1 - b.y0, cx0 = q => (q.x0 + q.x1) / 2, cy = q => (q.y0 + q.y1) / 2, mid = cx0(b);
      const heads = words.filter(v => Math.abs(cy(v.bbox) - cy(b)) < h * .6 && (v.bbox.x0 > b.x1 + h || v.bbox.x1 < b.x0 - h) && /[א-ת]{2}/.test(v.text)).map(v => cx0(v.bbox));
      const under = words.filter(v => cy(v.bbox) > b.y1 && cy(v.bbox) < b.y1 + h * 2.6 && (/יציע/.test(v.text) || !isLab(v.text)) && heads.every(q => Math.abs(q - cx0(v.bbox)) > Math.abs(mid - cx0(v.bbox))) && Math.abs(mid - cx0(v.bbox)) < h * 6);
      const heb = under.map(v => ({ v, s: areaWord(v.text, v.confidence) })).filter(q => q.s).sort((m, n) => n.v.confidence - m.v.confidence).filter((q, i, a) => a.findIndex(z => Math.min(z.v.bbox.x1, q.v.bbox.x1) - Math.max(z.v.bbox.x0, q.v.bbox.x0) > 0) === i); if (!heb.length) continue;
      /* המספר או האות שליד המילה: כל הרווח נקרא יחד, כדי ש"11" לא ייקרא "1" */
      const y0 = Math.min(...heb.map(q => q.v.bbox.y0)), y1 = Math.max(...heb.map(q => q.v.bbox.y1)), hx0 = Math.min(...heb.map(q => q.v.bbox.x0)), hx1 = Math.max(...heb.map(q => q.v.bbox.x1)), H = y1 - y0, parts = heb.map(q => ({ x: q.v.bbox.x0, s: q.s })); let bad = false;
      const lim = (d, far) => { const n = heads.filter(q => (q - mid) * d > 0).sort((m, n) => (m - n) * d)[0]; return n === undefined ? far : d < 0 ? Math.max(far, (n + mid) / 2) : Math.min(far, (n + mid) / 2); };
      for (const [l, r] of runs(lim(-1, hx0 - H * 4.5), y0 - H * .1, lim(1, hx1 + H * 4.5), y1 + H * .1, H * .3)) { if (heb.some(q => { const m = cx0(q.v.bbox); return m > l && m < r; })) continue; const box4 = [l - H * .15, y0 - H * .3, r + H * .15, y1 + H * .3];
        let s = await read(...box4); if (!s) { await w.setParameters({ tessedit_pageseg_mode: '10', tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' }); s = await read(...box4, /^[A-Z]$/); await w.setParameters({ tessedit_pageseg_mode: '7', tessedit_char_whitelist: '0123456789' }); }
        if (s) parts.push({ x: l, s }); else bad = true; }
      if (!bad) info[k] = parts.sort((m, n) => n.x - m.x).map(q => q.s).join(' '); else delete info[k]; }
    const text = [ltx, ...texts].filter(Boolean).join('\n\f\n'), inl = parseTicket(text); return { text, info: tidy(labs.length ? { ...only(inl, info, labs), ...info } : inl) };
  } finally { w.terminate(); }
}; const r = chain.then(() => later(run(), 45000)); chain = r.catch(() => { }); return r; };
/* שער, גוש, שורה ומושב: הערך ליד הכותרת שלו, או בטבלה – בשורה שמתחת לכותרות */
const LAB = { stand: 'יציע', gate: 'שער|כניסה', block: 'גוש|אי?זור', row: 'שורה', seat: 'מושב|כיסא|כסא|מקום' }, VAL = '([א-ת]?[-׳\']?\\d{1,4}[א-ת]?)(?![\\d.:/])';
export function parseTicket(text) {
  const o = {}, ls = String(text || '').replace(/[\u200e\u200f|]/g, ' ').split('\n').map(s => s.trim()).filter(Boolean);
  for (const [k, l] of Object.entries(LAB)) for (const s of ls) { const m = new RegExp('(?:^|[^א-ת])(?:' + l + ')(?![א-ת])\\s*(?:מס[׳\']?)?\\s*[:.\\-]?\\s*' + VAL).exec(s); if (m) { o[k] = m[1]; break; } }
  /* "גוש: יציע 6" – כאן יציע הוא חלק מהערך */
  if (o.block && o.stand && !/יציע\s*:/.test(text)) delete o.stand;
  /* טבלה: "שער שורה מושב" ובשורה הבאה "5 12 8" */
  ls.forEach((s, i) => { const w = s.split(/\s+/).map(x => Object.keys(LAB).find(k => new RegExp('^(?:' + LAB[k] + ')[:.]?$').test(x))); if (w.length < 2 || w.some(x => !x)) return; const v = (ls[i + 1] || '').split(/\s+/); if (v.length === w.length && v.every(x => /^[א-ת]?\d{1,4}[א-ת]?$/.test(x))) w.forEach((k, j) => { if (!o[k]) o[k] = v[j]; }); });
  /* כל תא בנפרד: הכותרת בשורה אחת והערך לבדו בשורה שאחריה */
  ls.forEach((s, i) => { const k = Object.keys(LAB).find(q => new RegExp('^(?:' + LAB[q] + ')[:.]?$').test(s)); if (k && !o[k] && new RegExp('^' + VAL + '$').test(ls[i + 1] || '')) o[k] = ls[i + 1]; });
  return o;
}
/* המשחק לפי התאריך שמודפס על הכרטיס */
const MON = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];
export const gameOf = text => {
  const T = String(text || ''), ds = [...T.matchAll(/(\d{1,2})[./-](\d{1,2})(?:[./-](\d{2,4}))?/g)].map(m => [+m[1], +m[2], m[3]]);
  /* "14 לנובמבר" */
  for (const m of T.matchAll(new RegExp('(\\d{1,2})\\s*[לב]?(' + MON.join('|') + ')(?:\\s+(\\d{4}))?', 'g'))) ds.push([+m[1], MON.indexOf(m[2]) + 1, m[3]]);
  /* קודם משחק שעוד לא היה; כרטיס למשחק שכבר היה מוצג גם הוא עם הפרטים שלו */
  for (const L of [DB.F.filter(g => !g.r), DB.F.filter(g => g.r)]) for (const [a, b, c] of ds) { const f = L.find(g => { const [d, mo, y] = fmt.dmy(g.t).split('.').map(Number); return d === a && mo === b && (!c || y % 100 === +c % 100); }); if (f) return String(f.id); }
  return '';
};
