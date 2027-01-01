/* מצב בהיר / כהה: לפי המכשיר (ברירת המחדל) או בחירה קבועה (הגדרות › מצב תצוגה). אותו כלל גם ב-index.html, לפני הציור הראשון,
   ובאנדרואיד ב-AppActivity.isDark (אנימציית הפתיחה, שורת הסטטוס, הרקע של אתרי הכרטיסים והחנות) */
const KEY = 'hpj-theme', MQ = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null, subs = new Set();
export const getTheme = () => { try { const v = localStorage.getItem(KEY); return v === 'light' || v === 'dark' ? v : 'auto'; } catch (e) { return 'auto'; } };
export const isDark = () => { const v = getTheme(); return v === 'auto' ? !!(MQ && MQ.matches) : v === 'dark'; };
/* פונקציה שרצה בכל החלפת מצב; מחזירה ביטול */
export const onTheme = f => { subs.add(f); return () => subs.delete(f); };
const native = () => { try { const P = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LiveActivity; if (P && P.theme) P.theme({ mode: getTheme() }).catch(() => { }); } catch (e) { } };
const apply = () => { const d = isDark(), m = document.querySelector('meta[name=theme-color]'); document.documentElement.classList.toggle('dark', d); if (m) m.content = d ? '#282828' : '#FFFFFF'; subs.forEach(f => f(d)); };
export const setTheme = v => { try { localStorage.setItem(KEY, v); } catch (e) { } native(); apply(); };
native(); apply(); if (MQ) MQ.addEventListener('change', apply);
