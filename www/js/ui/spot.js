/* חזרה מעמוד משחק לרשימה: בדיוק למקום שבו היו. נשמר המקום של השורה שנלחצה על המסך, ולא רק כמה גללו:
   הכפתורים שבכותרת נכנסים רגע אחרי הרשימה, ושורות שעוד לא צוירו מקבלות גובה משוער, ולכן אותו מספר גלילה מראה מקום אחר */
const MAIN = 'main:not(.mo-out) ';
/* offsetTop ולא getBoundingClientRect: השורה יכולה להיות עוד בתנועת הכניסה שלה */
const topOf = e => { let y = 0; for (; e; e = e.offsetParent) y += e.offsetTop; return y; };
const all = () => [...document.querySelectorAll(MAIN + '.sx *')];
const find = s => s.id != null ? document.querySelector(`${MAIN}[data-gid="${s.id}"]`) : s.n ? (l => l.length === s.n ? l[s.i] : null)(all()) : null;
/* id: המשחק שנלחץ (data-gid על השורה). בלי id – האלמנט הראשון שנראה מתחת לכותרת */
export function mark(id) {
  const s = { y: scrollY };
  if (id != null) s.id = id; else { const l = all(), i = l.findIndex(e => !e.firstElementChild && e.offsetParent && e.getBoundingClientRect().top > innerHeight * .3); if (i >= 0) { s.i = i; s.n = l.length; } }
  const e = find(s); if (e) s.top = topOf(e) - scrollY;
  return s;
}
/* מחזיר למקום, ושומר עליו עד שהעמוד מתייצב או עד שנוגעים במסך */
export function restore(s) {
  const t0 = performance.now(), EV = ['touchstart', 'wheel', 'keydown']; let on = true;
  const end = () => { on = false; EV.forEach(k => removeEventListener(k, end)); };
  const step = () => {
    if (!on) return;
    const e = s.top != null && find(s), y = Math.max(0, e ? topOf(e) - s.top : s.y);
    if (Math.abs(scrollY - y) > .5) window.scrollTo({ top: y, behavior: 'instant' });
    if (performance.now() - t0 < 900) requestAnimationFrame(step); else end();
  };
  EV.forEach(k => addEventListener(k, end, { passive: true })); step();
  return end;
}
