/* טאבלטים: html.tab הוא מסך של 700 נקודות ומעלה, html.land הוא טאבלט לרוחב. העיצוב ב-css/wide.css.
   טלפון לרוחב (מסך נמוך) נשאר עם המבנה של טלפון. אותו חישוב נעשה גם ב-index.html, לפני הציור הראשון */
const set = () => { const w = innerWidth, h = innerHeight, t = w >= 700 && h >= 520, c = document.documentElement.classList; c.toggle('tab', t); c.toggle('land', t && w >= 960 && w > h); };
set(); addEventListener('resize', set);
export const isTab = () => document.documentElement.classList.contains('tab');
export const isLand = () => document.documentElement.classList.contains('land');
