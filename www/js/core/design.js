/* עיצוב האפליקציה (הגדרות › עיצוב): קלאסי, ללא רקע מונפש, שידור (pages/air.js, css/air.css),
   ו-8 עיצובים שלכל אחד מהם עולם משלו (pages/worlds, css/worlds.css). הכיתות על <html> מוחלות כבר ב-index.html.
   "פריים טיים" (css/prime.css), "שלשה" (css/three.css), "רק אדום" (css/mono.css) ו"סטודיו" (css/studio.css) הם "שידור" במראה אחר, ולכן על <html> יש גם air.
   עיצוב שהוסר ונשאר שמור אצל המשתמש: חוזרים לקלאסי */
const KEY = 'hpj-design', DESIGNS = ['classic', 'flat', 'paper', 'night', 'neu', 'liquid', 'album', 'line', 'tifo', 'air', 'prime', 'three', 'mono', 'studio', 'replay'];
/* עיצובים שחלקם העליון כהה תמיד: בנייטיב סמלי שורת הסטטוס לבנים */
const DARK_TOP = ['album', 'tifo', 'air'];
let lq = false;
const apply = v => { const c = document.documentElement.classList;
  try { const P = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LiveActivity; if (P && P.statusBar) P.statusBar({ dark: DARK_TOP.includes(v) }).catch(() => { }); } catch (e) { } DESIGNS.forEach(k => c.toggle(k, k !== 'classic' && (k === v || k === 'air' && ['prime', 'three', 'mono', 'studio'].includes(v)))); c.toggle('wd', !['classic', 'flat', 'air', 'prime', 'three', 'mono', 'studio'].includes(v));
  if (v === 'liquid' || lq) import('../features/liquid.js').then(m => { lq = getDesign() === 'liquid'; if (lq) m.startLiquid(); else m.stopLiquid(); }).catch(() => { }); };
export const getDesign = () => { try { const v = localStorage.getItem(KEY); return DESIGNS.includes(v) ? v : 'classic'; } catch (e) { return 'classic'; } };
/* "שידור", "פריים טיים", "שלשה", "רק אדום" ו"סטודיו" הם אותם עמודים (pages/air.js) בחמישה מראות */
export const isAir = () => ['air', 'prime', 'three', 'mono', 'studio'].includes(getDesign());
export const setDesign = v => { try { localStorage.setItem(KEY, v); } catch (e) { } apply(v); };
/* כיוון האור של Neu במעלות, עם כיוון השעון מלמעלה (315 = שמאל למעלה). ה-CSS מקבל וקטור צל מוכן, כדי שיעבוד גם ב-WebView בלי sin/cos */
const LKEY = 'hpj-neu-light';
const applyLight = d => { const s = document.documentElement.style, r = d * Math.PI / 180; s.setProperty('--nx', (-Math.sin(r)).toFixed(3)); s.setProperty('--ny', Math.cos(r).toFixed(3)); s.setProperty('--na', d + 'deg'); };
export const getLight = () => { try { const v = parseInt(localStorage.getItem(LKEY), 10); return v >= 225 && v <= 495 ? v : 315; } catch (e) { return 315; } };
export const setLight = d => { try { localStorage.setItem(LKEY, String(d)); } catch (e) { } applyLight(d); };
applyLight(getLight());
apply(getDesign());
