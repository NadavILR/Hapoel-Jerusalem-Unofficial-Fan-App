/* עיצוב האפליקציה (הגדרות › עיצוב): קלאסי, ללא רקע מונפש, "אלבום מדבקות" (pages/worlds, css/worlds.css)
   ו"סטודיו" (pages/air.js; css/air.css הוא הבסיס ו-css/studio.css המראה, ולכן על <html> יש גם air). הכיתות על <html> מוחלות כבר ב-index.html.
   ברירת המחדל היא סטודיו: כשלא נבחר עיצוב, או כשהעיצוב שנשמר כבר הוסר (אותו כלל גם ב-index.html וב-WidgetArt.java) */
const KEY = 'hpj-design', DESIGNS = ['studio', 'album', 'classic', 'flat'], DEFAULT = DESIGNS[0];
/* עיצובים שחלקם העליון כהה תמיד: בנייטיב סמלי שורת הסטטוס לבנים */
const DARK_TOP = ['album'];
const apply = v => { const c = document.documentElement.classList;
  try { const P = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LiveActivity; if (P && P.statusBar) P.statusBar({ dark: DARK_TOP.includes(v), design: v }).catch(() => { }); } catch (e) { } ['flat', 'album', 'studio'].forEach(k => c.toggle(k, k === v)); c.toggle('air', v === 'studio'); c.toggle('wd', v === 'album'); };
export const getDesign = () => { try { const v = localStorage.getItem(KEY); return DESIGNS.includes(v) ? v : DEFAULT; } catch (e) { return DEFAULT; } };
export const isAir = () => getDesign() === 'studio';
export const setDesign = v => { try { localStorage.setItem(KEY, v); } catch (e) { } apply(v); };
/* תצוגה בלבד, בלי לשמור ובלי לעדכן את הווידג'טים (מסך הבדיקה של העדכון) */
export const showDesign = v => { const c = document.documentElement.classList; ['flat', 'album', 'studio'].forEach(k => c.toggle(k, k === v)); c.toggle('air', v === 'studio'); c.toggle('wd', v === 'album'); };
apply(getDesign());
