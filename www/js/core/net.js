import { NATIVE, CAP } from './env.js';
/* בקשות רשת: באנדרואיד דרך הרכיב הנייטיב (לא חסום ע"י CORS), בדפדפן fetch רגיל */
export async function getText(url) {
  const http = NATIVE && CAP.Plugins && CAP.Plugins.CapacitorHttp;
  /* שרתים שמתירים CORS (ה-API של היורוליג): קודם דרך הרשת של ה-WebView, ורק אם נכשל – דרך הרכיב הנייטיב */
  if (http && WEB_OK.test(url)) {
    const k = (/api\/(\w+)/.exec(url) || [])[1] || 'x', t0 = Date.now();
    try { const r = await fetch(url, { cache: 'no-store' }); if (r.ok) { const t = await r.text(); NETERR[k] = 'web ok ' + t.length + ' ' + (Date.now() - t0) + 'ms'; return t; } NETERR[k] = 'web http ' + r.status; } catch (e) { NETERR[k] = 'web ' + String(e && e.message || e).slice(0, 50); }
    try { const t = await nativeGet(http, url); NETERR[k] += ' · nat ok ' + t.length; return t; } catch (e) { NETERR[k] += ' · nat ' + String(e && e.message || e).slice(0, 50); NETERR.at = Date.now(); throw e; }
  }
  if (http) return nativeGet(http, url);
  const r = await fetch(url, { cache: 'no-store' });
  if (!r.ok) throw new Error('http ' + r.status);
  return r.text();
}
const WEB_OK = /^https:\/\/(live|api-live)\.euroleague\.net\//;
/* מה החזירה הבקשה האחרונה לכל סוג נתונים ב-API של היורוליג באפליקציה – מוצג כשהנתונים לא נטענו, כדי לאבחן */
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
/* שורת אבחון: התוצאה של כל בקשה ליורוליג ושגיאת עיבוד אם הייתה */
export const netDiag = () => ['Header', 'Boxscore', 'PlayByPlay', 'proc'].filter(k => NETERR[k]).map(k => k + ': ' + NETERR[k]).join(' | ') || 'no request';
