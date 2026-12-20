/* עדכוני האפליקציה (אנדרואיד): הגרסה האחרונה ב-GitHub Releases לפי ערוץ העדכונים */
import { getText } from '../core/net.js';
import { NATIVE, LS, VERSION, plug } from '../core/env.js';
import { REPO } from './constants.js';
const DL = 'https://github.com/' + REPO + '/releases/download/';
export const vcmp = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); return 0; };
const relVer = tag => String(tag || '').replace(/^v/, '').replace(/-(beta|alpha)$/, '').replace(/^(\d+\.\d{2,})\.0$/, '$1');
/* 0 – רשמיות בלבד, 1 – גם בטא (אין יותר ערוץ אלפא: מי שבחר בו בעבר מקבל בטא) */
export const channel = () => +LS.get('hpj-beta', 0) >= 1 ? 1 : 0;
/* הבחירה נשמרת גם באחסון של האפליקציה באנדרואיד (נכתב מיד), כי האחסון של הדף לפעמים לא הספיק להישמר לפני שההתקנה של
   העדכון סגרה את האפליקציה – והבחירה בבטא אבדה. בפתיחה: הערך של האנדרואיד קובע */
export const setChannel = v => { LS.set('hpj-beta', v); const U = plug('Updater'); if (U && U.setBeta) U.setBeta({ on: v >= 1 }).catch(() => { }); };
const ready = (() => { const U = plug('Updater'); if (!U || !U.getBeta) return Promise.resolve();
  return Promise.race([U.getBeta().then(r => { if (r && r.known) LS.set('hpj-beta', r.on ? 1 : 0); else if (channel()) U.setBeta({ on: true }).catch(() => { }); }).catch(() => { }), new Promise(r => setTimeout(r, 1500))]); })();
export const channelReady = () => ready;
/* הערות הגרסה מטקסט ה-release: שורות "- " / "* " (גם בתוך ההערה המוסתרת של @app); שורת "en: …" – הגרסה האנגלית.
   גרסה בלי שום רשימה (פסקה רגילה) – הפסקה עצמה */
const notesOf = t => {
  const src = String(t || ''), lines = src.split('\n'), clean = x => x.replace(/`|\*\*/g, '').trim();
  const en = lines.map(l => /^\s*en:\s+(.+)/.exec(l)).filter(Boolean).map(m => clean(m[1]));
  let he = lines.map(l => /^\s*[-*]\s+(.+)/.exec(l)).filter(Boolean).map(m => clean(m[1]));
  /* עם @app: שורת האפליקציה בהערה המוסתרת ("- ") קודמת לרשימה המלאה ("* ") */
  const hid = /<!--([\s\S]*?)-->/.exec(src);
  if (hid) { const h = hid[1].split('\n').map(l => /^\s*-\s+(.+)/.exec(l)).filter(Boolean).map(m => clean(m[1])); if (h.length) he = h; }
  if (!he.length) he = src.replace(/<!--[\s\S]*?-->/g, '').split('\n').map(l => l.trim()).filter(l => l && !/^(#|---|להתקנה)/.test(l)).map(clean);
  return { he: he.filter(x => !/^להתקנה/.test(x)).slice(0, 60), en: en.slice(0, 60) };
};
const unHtml = t => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
async function fromApi() {
  await ready;
  const ch = channel(), u = 'https://api.github.com/repos/' + REPO + '/releases' + (ch ? '?per_page=15' : '/latest');
  const raw = NATIVE ? await getText(u) : await (async () => { const r = await fetch(u, { cache: 'no-store', headers: { Accept: 'application/vnd.github+json' } }); if (!r.ok) throw new Error('http ' + r.status); return r.text(); })();
  const one = j => {
    const alpha = /-alpha$/.test(j.tag_name || ''); if (alpha) return null;
    const v = relVer(j.tag_name), a = (j.assets || []).find(x => /\.apk$/i.test(x.name || ''));
    if (j.draft || !/^\d+\.\d+(\.\d+)?$/.test(v) || !a || typeof a.browser_download_url !== 'string' || !a.browser_download_url.startsWith(DL)) return null;
    const nn = notesOf(j.body);
    return { v, url: a.browser_download_url, notes: nn.he, notesEn: nn.en, pre: !!j.prerelease, alpha };
  };
  const d = JSON.parse(raw); if (!ch) return one(d);
  let best = null; for (const j of Array.isArray(d) ? d : []) { const r = one(j); if (r && (!best || vcmp(r.v, best.v) > 0)) best = r; }
  return best;
}
/* גיבוי: פיד ה-releases הציבורי (בלי מגבלת הבקשות של ה-API) */
async function fromAtom() {
  await ready;
  const ch = channel(), t = await getText('https://github.com/' + REPO + '/releases.atom?t=' + Date.now()); let best = null;
  const re = ch ? /\/releases\/tag\/(v\d+\.\d+(?:\.\d+)?(?:-beta)?)["<]/g : /\/releases\/tag\/(v\d+\.\d+(?:\.\d+)?)["<]/g;
  for (const m of t.matchAll(re)) { const v = relVer(m[1]); if (!best || vcmp(v, best.v) > 0) best = { v, tag: m[1] }; }
  if (!best) return null; let notes = [];
  try { const e = t.split('<entry>').find(x => x.includes('/releases/tag/' + best.tag + '"')), c = e && /<content[^>]*>([\s\S]*?)<\/content>/.exec(e); if (c) notes = [...unHtml(c[1]).matchAll(/<li>([\s\S]*?)<\/li>/g)].map(m => unHtml(m[1].replace(/<[^>]+>/g, '')).trim()).filter(x => x && !/^להתקנה/.test(x)).slice(0, 60); } catch (_) { }
  return { v: best.v, url: DL + best.tag + '/hapoel-jerusalem-v' + best.v + '.apk', notes, pre: /-(beta|alpha)$/.test(best.tag), alpha: /-alpha$/.test(best.tag) };
}
export async function latestRelease() { try { const r = await fromApi(); if (r) return r; } catch (e) { } return fromAtom(); }
/* 'new' + הגרסה, 'none', או 'fail' */
export async function checkUpdate() {
  if (!NATIVE) return { s: 'none' };
  try { const r = await latestRelease(); return r && vcmp(r.v, VERSION() || '0.0.0') > 0 ? { s: 'new', r } : { s: 'none' }; } catch (e) { return { s: 'fail' }; }
}
