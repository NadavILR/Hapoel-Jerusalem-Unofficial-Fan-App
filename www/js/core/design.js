/* עיצוב האפליקציה (הגדרות › עיצוב): קלאסי, ללא רקע מונפש, "אלבום מדבקות" (pages/worlds, css/worlds.css)
   ו"סטודיו" (pages/air.js; css/air.css הוא הבסיס ו-css/studio.css המראה, ולכן על <html> יש גם air). הכיתות על <html> מוחלות כבר ב-index.html.
   עיצוב שהוסר ונשאר שמור אצל המשתמש: חוזרים לקלאסי */
const KEY = 'hpj-design', DESIGNS = ['classic', 'flat', 'album', 'studio'];
/* עיצובים שחלקם העליון כהה תמיד: בנייטיב סמלי שורת הסטטוס לבנים */
const DARK_TOP = ['album'];
const apply = v => { const c = document.documentElement.classList;
  try { const P = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LiveActivity; if (P && P.statusBar) P.statusBar({ dark: DARK_TOP.includes(v), design: v }).catch(() => { }); } catch (e) { } ['flat', 'album', 'studio'].forEach(k => c.toggle(k, k === v)); c.toggle('air', v === 'studio'); c.toggle('wd', v === 'album'); };
export const getDesign = () => { try { const v = localStorage.getItem(KEY); return DESIGNS.includes(v) ? v : 'classic'; } catch (e) { return 'classic'; } };
export const isAir = () => getDesign() === 'studio';
export const setDesign = v => { try { localStorage.setItem(KEY, v); } catch (e) { } apply(v); };
apply(getDesign());
