import { NATIVE, CAP } from './env.js';
/* בקשות רשת: באנדרואיד דרך הרכיב הנייטיב (לא חסום ע"י CORS), בדפדפן fetch רגיל */
export async function getText(url) {
  const http = NATIVE && CAP.Plugins && CAP.Plugins.CapacitorHttp;
  /* שרתים שמתירים CORS (ה-API של היורוליג): קודם דרך הרשת של ה-WebView, ורק אם נכשל – דרך הרכיב הנייטיב */
  if (http && WEB_OK.test(url)) {
    try { const r = await fetch(url, { cache: 'no-store' }); if (r.ok) { NETERR.at = 0; return r.text(); } NETERR.web = 'http ' + r.status; } catch (e) { NETERR.web = String(e && e.message || e).slice(0, 60); }
    try { const t = await nativeGet(http, url); NETERR.at = 0; return t; } catch (e) { NETERR.nat = String(e && e.message || e).slice(0, 60); NETERR.at = Date.now(); throw e; }
  }
  if (http) return nativeGet(http, url);
  const r = await fetch(url, { cache: 'no-store' });
  if (!r.ok) throw new Error('http ' + r.status);
  return r.text();
}
const WEB_OK = /^https:\/\/(live|api-live)\.euroleague\.net\//;
/* השגיאה האחרונה מול ה-API של היורוליג באפליקציה – מוצגת בכרטיס הלייב כדי לאבחן */
export const NETERR = {};
async function nativeGet(http, url) {
  const r = await http.get({ url, headers: { 'User-Agent': 'Mozilla/5.0' }, responseType: 'text' });
  if (r.status !== 200) throw new Error('http ' + r.status);
  return typeof r.data === 'string' ? r.data : JSON.stringify(r.data);
}
export const getJSON = async u => JSON.parse((await getText(u)).replace(/^﻿/, ''));
/* HTML → טקסט נקי */
export const strip = h => String(h).replace(/<[^>]+>/g, ' ').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
export const cellsOf = r => [...r.matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map(m => strip(m[1]));
export const rowsOf = t => t.match(/<tr[^>]*>[\s\S]*?<\/tr>/g) || [];
export const decode = x => String(x).replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
