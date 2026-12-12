/* מצב כהה / בהיר לפי המכשיר */
const mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
/* העיצוב: קלאסי או Material 3 Expressive (הגדרות › עיצוב) */
export const getDesign = () => { try { return localStorage.getItem('hpj-design') === 'm3' ? 'm3' : 'classic'; } catch (e) { return 'classic'; } };
export const setDesign = v => { try { localStorage.setItem('hpj-design', v); } catch (e) { } applyTheme(); };
const applyTheme = () => { const d = !!(mq && mq.matches), m3 = getDesign() === 'm3'; document.documentElement.classList.toggle('dark', d); document.documentElement.classList.toggle('m3', m3); const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = m3 ? (d ? '#1F0F0D' : '#FFF8F7') : d ? '#282828' : '#FFFFFF'; };
applyTheme(); if (mq) (mq.addEventListener ? mq.addEventListener('change', applyTheme) : mq.addListener(applyTheme));
