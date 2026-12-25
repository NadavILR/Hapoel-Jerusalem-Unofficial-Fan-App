/* הכרטיסים שלי: נשמרים רק במכשיר (IndexedDB). כרטיס למשחק נשמר עד סוף היום שאחרי המשחק, מנוי – עד שמוחקים */
import { D, jsLoad, idle, fmt } from '../core/env.js';
import { DB } from './store.js';
export const TIX_TTL = 7 * D;
let p = null;
const db = () => p || (p = new Promise((ok, no) => { const r = indexedDB.open('hpj-tix', 1); r.onupgradeneeded = () => r.result.createObjectStore('t', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => { p = null; no(r.error); }; }));
const tx = (m, f) => db().then(d => new Promise((ok, no) => { const t = d.transaction('t', m), r = f(t.objectStore('t')); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => no(t.error); }));
export const TIX = { all: () => tx('readonly', s => s.getAll()), put: v => tx('readwrite', s => s.put(v)), del: id => tx('readwrite', s => s.delete(id)) };
/* עד מתי הכרטיס נשמר: סוף היום שאחרי המשחק, לפי המועד המעודכן בלוח (גם אם נדחה). gt – המועד השמור, למקרה שהמשחק כבר לא בלוח. משחק שלא זוהה – שבוע מההעלאה */
export const keepTo = x => { const g = x.gid && DB.F.find(f => String(f.id) === String(x.gid)), t = g ? g.t : x.gid && x.gt; if (!t) return x.gid ? x.at + 60 * D : x.exp; const d = new Date(t); d.setHours(48, 0, 0, 0); return d.getTime(); };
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
    const pg = await doc.getPage(i), v1 = pg.getViewport({ scale: 1 }), sc = Math.min(3, 1400 / v1.width), vp = pg.getViewport({ scale: sc });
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
/* הטקסט שעל הכרטיס (Tesseract, עברית ומספרים) */
let chain = Promise.resolve();
const tone = (x, l, t) => { const d = x.getImageData(l, t, 1, 1).data; return `rgb(${d[0]},${d[1]},${d[2]})`; };
/* ערך עם אות (שורה 5א) לא נקרא בקריאת הספרות, ולכן הוא נלקח מהטקסט */
const only = (inl, info, labs) => Object.fromEntries(Object.entries(inl).filter(([k, v]) => !info[k] && (/[א-ת]/.test(v) || !labs.some(l => l.k === k))));
export const readText = blob => { const run = async () => {
  await jsLoad('vendor/ocr/tesseract.min.js'); const T = window.Tesseract; if (!T) throw new Error('ocr'); const at = f => new URL('vendor/ocr' + f, document.baseURI).href;
  /* צילום קטן מוגדל, וצילום ענק מוקטן: כך הקריאה מדויקת ומהירה */
  const bm = await createImageBitmap(blob), k = Math.min(2.5, Math.max(1500 / bm.width, .25)), c = document.createElement('canvas'); c.width = Math.round(bm.width * k); c.height = Math.min(6000, Math.round(bm.height * k)); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(bm, 0, 0, bm.width * k, bm.height * k);
  const w = await T.createWorker('heb', 1, { workerPath: at('/worker.min.js'), corePath: at('/core.wasm.js'), langPath: at(''), gzip: false, workerBlobURL: false, cacheMethod: 'none' });
  try {
    const words = [], texts = [];
    /* כרטיס צבעוני: ההפרש מהרקע המקומי הופך כל כתב, בהיר או כהה, לשחור על לבן */
    const ink = () => { const z = document.createElement('canvas'); z.width = c.width; z.height = c.height; const g = z.getContext('2d'); g.filter = 'grayscale(1)'; g.drawImage(c, 0, 0); g.globalCompositeOperation = 'difference'; g.filter = 'grayscale(1) blur(' + Math.round(c.width / 45) + 'px)'; g.drawImage(c, 0, 0); const y = document.createElement('canvas'); y.width = c.width; y.height = c.height; const q = y.getContext('2d'); q.filter = 'invert(1) contrast(2.2)'; q.drawImage(z, 0, 0); return y; };
    const isLab = t => Object.keys(LAB).find(k => new RegExp('^(?:' + LAB[k] + ')\\d*[:.]?\\d*$').test(t.replace(/[^א-ת\d:.]/g, '')));
    for (const [m, dark] of [['11'], ['6'], ['11', 1], ['6', 1]]) { if (dark && new Set(words.map(v => isLab(v.text)).filter(Boolean)).size > 1) break; await w.setParameters({ tessedit_pageseg_mode: m, tessedit_char_whitelist: '' }); const d = (await w.recognize(dark ? ink() : c, {}, { text: true, blocks: true })).data; texts.push(d.text); (d.blocks || []).forEach(b => b.paragraphs.forEach(q => q.lines.forEach(l => words.push(...l.words)))); }
    /* מודל העברית טועה בספרות, ולכן הן נקראות במודל הלטיני */
    await w.reinitialize('eng', 1);
    /* כל מספר נקרא שוב לבדו, רק ספרות, משמאל לכותרת שלו או מתחתיה. ערך שלא נקרא בביטחון נשאר ריק: עדיף חסר ממושב שגוי */
    await w.setParameters({ tessedit_pageseg_mode: '7', tessedit_char_whitelist: '0123456789' });
    const labs = words.map(v => ({ k: isLab(v.text), b: v.bbox })).filter(v => v.k), info = {};
    const read = async (l, t, r, b) => { l = Math.max(0, Math.round(l)); t = Math.max(0, Math.round(t)); r = Math.min(c.width, Math.round(r)); b = Math.min(c.height, Math.round(b)); if (r - l < 12 || b - t < 12) return ''; const got = [];
      /* שתי קריאות בגדלים שונים צריכות להסכים, ואף אחת לא סותרת */
      for (const h of [60, 90, 120]) { if (h === 120 && got[0] && got[0] === got[1]) break; const z = document.createElement('canvas'), q = h / (b - t); z.width = Math.round((r - l) * q) + 60; z.height = h + 40; const g = z.getContext('2d'); g.fillStyle = tone(x, l, t); g.fillRect(0, 0, z.width, z.height); g.drawImage(c, l, t, r - l, b - t, 30, 20, (r - l) * q, h); const d = (await w.recognize(z)).data; got.push(d.confidence > 55 ? d.text.trim() : ''); }
      const v = got.filter(Boolean); return v.length > 1 && new Set(v).size === 1 && /^\d{1,4}$/.test(v[0]) ? v[0] : ''; };
    for (const { k, b } of labs) { if (info[k]) continue; const h = b.y1 - b.y0, near = labs.filter(o => o.k !== k && Math.abs(o.b.y0 - b.y0) < h);
      /* ליד: עד הכותרת הבאה באותה שורה */
      const stop = Math.max(b.x0 - h * 4.5, ...near.filter(o => o.b.x1 <= b.x0).map(o => o.b.x1 + h * .3)), wd = words.filter(v => /\d/.test(v.text) && !/[./]\d/.test(v.text)), mid = (b.x0 + b.x1) / 2;
      const side = wd.filter(v => v.bbox.x1 <= b.x0 + h && v.bbox.x0 >= stop - h * .3 && Math.abs((v.bbox.y0 + v.bbox.y1) / 2 - (b.y0 + b.y1) / 2) < h * .7)[0];
      if (side) info[k] = await read(side.bbox.x0 - h * .25, side.bbox.y0 - h * .25, Math.min(side.bbox.x1 + h * .25, b.x0), side.bbox.y1 + h * .25);
      if (!info[k]) { const below = wd.filter(v => v.bbox.y0 > b.y1 - h * .2 && v.bbox.y0 < b.y1 + h * 3 && Math.abs((v.bbox.x0 + v.bbox.x1) / 2 - mid) < Math.max(h * 1.6, (b.x1 - b.x0) * .8)).sort((m, n) => m.bbox.y0 - n.bbox.y0)[0]; if (below) { const vh = below.bbox.y1 - below.bbox.y0; info[k] = await read(mid - Math.max(vh * 1.8, (b.x1 - b.x0) * .6), below.bbox.y0 - vh * .25, mid + Math.max(vh * 1.8, (b.x1 - b.x0) * .6), below.bbox.y1 + vh * .25); } }
      /* הספרה לא זוהתה כמילה נפרדת: קוראים את כל הרווח שעד הכותרת הבאה */
      if (!info[k] && b.x0 - stop > h) info[k] = await read(stop, b.y0 - h * .25, b.x0 - h * .1, b.y1 + h * .25);
      if (!info[k]) delete info[k]; }
    const text = texts.join('\n\f\n'), inl = parseTicket(text); return { text, info: labs.length ? { ...only(inl, info, labs), ...info } : inl };
  } finally { w.terminate(); }
}; const r = chain.then(() => later(run(), 45000)); chain = r.catch(() => { }); return r; };
/* שער, גוש, שורה ומושב: הערך ליד הכותרת שלו, או בטבלה – בשורה שמתחת לכותרות */
const LAB = { gate: 'שער|כניסה', block: 'גוש|יציע|אזור', row: 'שורה', seat: 'מושב|כיסא|כסא|מקום' }, VAL = '([א-ת]?[-׳\']?\\d{1,4}[א-ת]?)(?![\\d.:/])';
export function parseTicket(text) {
  const o = {}, ls = String(text || '').replace(/[\u200e\u200f|]/g, ' ').split('\n').map(s => s.trim()).filter(Boolean);
  for (const [k, l] of Object.entries(LAB)) for (const s of ls) { const m = new RegExp('(?:^|[^א-ת])(?:' + l + ')(?![א-ת])\\s*(?:מס[׳\']?)?\\s*[:.\\-]?\\s*' + VAL).exec(s); if (m) { o[k] = m[1]; break; } }
  /* טבלה: "שער שורה מושב" ובשורה הבאה "5 12 8" */
  ls.forEach((s, i) => { const w = s.split(/\s+/).map(x => Object.keys(LAB).find(k => new RegExp('^(?:' + LAB[k] + ')[:.]?$').test(x))); if (w.length < 2 || w.some(x => !x)) return; const v = (ls[i + 1] || '').split(/\s+/); if (v.length === w.length && v.every(x => /^[א-ת]?\d{1,4}[א-ת]?$/.test(x))) w.forEach((k, j) => { if (!o[k]) o[k] = v[j]; }); });
  /* כל תא בנפרד: הכותרת בשורה אחת והערך לבדו בשורה שאחריה */
  ls.forEach((s, i) => { const k = Object.keys(LAB).find(q => new RegExp('^(?:' + LAB[q] + ')[:.]?$').test(s)); if (k && !o[k] && new RegExp('^' + VAL + '$').test(ls[i + 1] || '')) o[k] = ls[i + 1]; });
  return o;
}
/* המשחק לפי התאריך שמודפס על הכרטיס */
export const gameOf = text => { for (const m of String(text || '').matchAll(/(\d{1,2})[./-](\d{1,2})(?:[./-](\d{2,4}))?/g)) { const f = DB.F.filter(g => !g.r).find(g => { const [d, mo, y] = fmt.dmy(g.t).split('.').map(Number); return d === +m[1] && mo === +m[2] && (!m[3] || y % 100 === +m[3] % 100); }); if (f) return String(f.id); } return ''; };
