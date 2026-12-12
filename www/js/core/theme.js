import { plug } from './env.js';
/* מצב כהה / בהיר לפי המכשיר */
const mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
/* העיצוב: קלאסי, Material 3 Expressive, One UI 9 או קלאסי חדש (קלאסי + Liquid Glass) (הגדרות › עיצוב) */
const DESIGNS = ['classic', 'm3', 'oneui', 'lg'];
export const getDesign = () => { try { let v = localStorage.getItem('hpj-design'); if (v === 'ios') v = 'lg'; return DESIGNS.includes(v) ? v : 'classic'; } catch (e) { return 'classic'; } };
/* הווידג'טים במסך הבית מקבלים את אותו העיצוב (נשמר גם ברכיב הנייטיב) */
const toWidgets = () => { const P = plug('LiveActivity'); if (P) P.design({ d: getDesign() }).catch(() => { }); };
export const setDesign = v => { try { localStorage.setItem('hpj-design', v); } catch (e) { } applyTheme(); toWidgets(); };
const BAR = { classic: ['#FFFFFF', '#282828'], m3: ['#FFF8F7', '#1F0F0D'], oneui: ['#F2F2F2', '#000000'], lg: ['#FFFFFF', '#282828'] };
const applyTheme = () => {
  const d = !!(mq && mq.matches), ds = getDesign(), c = document.documentElement.classList;
  c.toggle('dark', d); c.toggle('m3', ds === 'm3'); c.toggle('oneui', ds === 'oneui'); c.toggle('lg', ds === 'lg');
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = BAR[ds][d ? 1 : 0];
};
applyTheme(); setTimeout(toWidgets, 1500); if (mq) (mq.addEventListener ? mq.addEventListener('change', applyTheme) : mq.addListener(applyTheme));
