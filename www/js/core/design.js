/* עיצוב האפליקציה (הגדרות › עיצוב): קלאסי (הרקע המונפש), "ללא רקע מונפש" (רקע חלק, כותרת וניווט מטושטשים)
   ו"כרזה" (כמו כרזת משחק: משטחים אטומים, כותרת אדומה, מסגרות דיו, פינות חדות), ו"פרקט" (מגרש כדורסל: רצפת עץ עם קווי מגרש, משטחים עגולים, ניווט צף), ו"עיתון" (עמוד ספורט: בלי כרטיסים, קווי דפוס, כותרות סריף), ו"לוח תוצאות" (מסכי LED שחורים במסגרת מתכת, ספרות אדומות), ו"מדים" (רקע אדום מפוספס כמו חולצת המשחק, כרטיסים לבנים עם עיטור צווארון), ו"יום/לילה" (דשבורד עם זוהר באדום הפועל, בהיר או כהה לפי הטלפון), ו"ירושלים" (באנר מאויר של העיר והמגרש בראש כל מסך, כותרות סריף ואריחים צבעוניים), ו"Neu" (חומר אחד ואור אחד: בולט = אפשר ללחוץ, שקוע = פעיל), ו"זכוכית נוזלית" (קפסולות זכוכית צפות ששוברות את מה שמתחתן, features/liquid.js), ו"אלבום מדבקות" (גם פריסה אחרת לעמודים, pages/album.js), ו"הקו האדום" (העונה כקו רכבת, pages/line.js), ו"תפאורה" (פסי צבע ופסיפס קלפים כמו ביציע, pages/tifo.js). הכיתה על <html> מוחלת כבר ב-index.html */
const KEY = 'hpj-design', DESIGNS = ['classic', 'flat', 'poster', 'court', 'paper', 'board', 'kit', 'night', 'city', 'neu', 'liquid', 'album', 'line', 'tifo'];
/* עיצובים שחלקם העליון כהה תמיד: בנייטיב סמלי שורת הסטטוס לבנים */
const DARK_TOP = ['board', 'album', 'tifo'];
let lq = false;
const apply = v => { const c = document.documentElement.classList;
  try { const P = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LiveActivity; if (P && P.statusBar) P.statusBar({ dark: DARK_TOP.includes(v) }).catch(() => { }); } catch (e) { } c.toggle('flat', v === 'flat'); c.toggle('poster', v === 'poster'); c.toggle('court', v === 'court'); c.toggle('paper', v === 'paper'); c.toggle('board', v === 'board'); c.toggle('kit', v === 'kit'); c.toggle('night', v === 'night'); c.toggle('city', v === 'city'); c.toggle('neu', v === 'neu'); c.toggle('liquid', v === 'liquid'); c.toggle('album', v === 'album'); c.toggle('line', v === 'line'); c.toggle('tifo', v === 'tifo');
  if (v === 'liquid' || lq) import('../features/liquid.js').then(m => { lq = getDesign() === 'liquid'; if (lq) m.startLiquid(); else m.stopLiquid(); }).catch(() => { }); };
export const getDesign = () => { try { const v = localStorage.getItem(KEY); return DESIGNS.includes(v) ? v : 'classic'; } catch (e) { return 'classic'; } };
export const setDesign = v => { try { localStorage.setItem(KEY, v); } catch (e) { } apply(v); };
/* כיוון האור של Neu במעלות, עם כיוון השעון מלמעלה (315 = שמאל למעלה). ה-CSS מקבל וקטור צל מוכן, כדי שיעבוד גם ב-WebView בלי sin/cos */
const LKEY = 'hpj-neu-light';
const applyLight = d => { const s = document.documentElement.style, r = d * Math.PI / 180; s.setProperty('--nx', (-Math.sin(r)).toFixed(3)); s.setProperty('--ny', Math.cos(r).toFixed(3)); s.setProperty('--na', d + 'deg'); };
export const getLight = () => { try { const v = parseInt(localStorage.getItem(LKEY), 10); return v >= 225 && v <= 495 ? v : 315; } catch (e) { return 315; } };
export const setLight = d => { try { localStorage.setItem(LKEY, String(d)); } catch (e) { } applyLight(d); };
applyLight(getLight());
apply(getDesign());
