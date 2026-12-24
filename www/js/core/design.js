/* עיצוב האפליקציה (הגדרות › עיצוב): קלאסי, ללא רקע מונפש, שידור (pages/air.js, css/air.css),
   ו"אלבום מדבקות" ו"שידור חוזר", שלכל אחד מהם עולם משלו (pages/worlds, css/worlds.css). הכיתות על <html> מוחלות כבר ב-index.html.
   "פריים טיים" (css/prime.css), "שלשה" (css/three.css), "רק אדום" (css/mono.css) ו"סטודיו" (css/studio.css) הם "שידור" במראה אחר, ולכן על <html> יש גם air.
   עיצוב שהוסר ונשאר שמור אצל המשתמש: חוזרים לקלאסי */
const KEY = 'hpj-design', DESIGNS = ['classic', 'flat', 'album', 'air', 'prime', 'three', 'mono', 'studio', 'replay'];
/* עיצובים שחלקם העליון כהה תמיד: בנייטיב סמלי שורת הסטטוס לבנים */
const DARK_TOP = ['album', 'air'];
const apply = v => { const c = document.documentElement.classList;
  try { const P = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LiveActivity; if (P && P.statusBar) P.statusBar({ dark: DARK_TOP.includes(v) }).catch(() => { }); } catch (e) { } DESIGNS.forEach(k => c.toggle(k, k !== 'classic' && (k === v || k === 'air' && ['prime', 'three', 'mono', 'studio'].includes(v)))); c.toggle('wd', !['classic', 'flat', 'air', 'prime', 'three', 'mono', 'studio'].includes(v)); };
export const getDesign = () => { try { const v = localStorage.getItem(KEY); return DESIGNS.includes(v) ? v : 'classic'; } catch (e) { return 'classic'; } };
/* "שידור", "פריים טיים", "שלשה", "רק אדום" ו"סטודיו" הם אותם עמודים (pages/air.js) בחמישה מראות */
export const isAir = () => ['air', 'prime', 'three', 'mono', 'studio'].includes(getDesign());
export const setDesign = v => { try { localStorage.setItem(KEY, v); } catch (e) { } apply(v); };
apply(getDesign());
