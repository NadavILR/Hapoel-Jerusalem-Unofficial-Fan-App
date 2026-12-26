/* מנוע התנועה. צופה בשינויים במסך, מבין מה קרה (מעבר עמוד, כניסה לפרט וחזרה, החלפת לשונית, סל, תקתוק של שעון, פתיחה וסגירה של חלון),
   ומפעיל את התנועה שמתאימה לאלמנט. לכל עיצוב אופי משלו:
   קלאסי – פיזי, כמו כדור: קפיץ קל. ללא רקע – שקט וקצר, בלי קפיצים. אלבום – נייר: דפים מתהפכים ומדבקות מודבקות. סטודיו – חיתוך חד: לוחות ומסכות.
   ביצועים: כל תנועה גדולה היא רק translate / scale / rotate / opacity (רצה על המעבד הגרפי), וכל המדידות נעשות לפני שמתחילים להזיז.
   התוכן אף פעם לא תלוי באנימציה: אם היא לא רצה, הוא פשוט מוצג. "הפחתת תנועה" במכשיר מכבה הכל */
import { isEn } from '../core/i18n.js';
import { getDesign } from '../core/design.js';

export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || !document.body.animate;
const FEEL = {
  classic: { e: 'cubic-bezier(.22, 1.2, .36, 1)', t: 1, st: 32, x: 26 },
  flat: { e: 'cubic-bezier(.2, 0, 0, 1)', t: .72, st: 16, x: 12 },
  album: { e: 'cubic-bezier(.3, 1.45, .5, 1)', t: 1.05, st: 42, x: 18 },
  studio: { e: 'cubic-bezier(.16, 1, .3, 1)', t: .9, st: 24, x: 40, cap: 7 },
};
const OUT = 'cubic-bezier(.16, 1, .3, 1)', INN = 'cubic-bezier(.5, 0, .9, .4)', FLIP = 'cubic-bezier(.35, .1, .35, 1)';
let D = 'classic', F = FEEL.classic;
const feel = () => { D = getDesign(); F = FEEL[D]; };
/* הכיוון שבו ממשיכים קדימה: בעברית שמאלה */
const fw = () => isEn() ? 1 : -1;
const an = (el, k, d = 300, delay = 0, easing = F.e, o) => { try { return el.animate(k, { duration: d * F.t, delay, easing, fill: 'backwards', ...o }); } catch (e) { return null; } };
const after = (a, fn) => { let ok = false; const f = () => { if (!ok) { ok = true; fn(); } }; if (a && a.finished) a.finished.then(f, f); else f(); };
const box = el => el.getBoundingClientRect(), on = r => r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > -innerWidth && r.left < innerWidth * 2;
const all = (r, s) => [...(r.matches && r.matches(s) ? [r] : []), ...r.querySelectorAll(s)];

/* ---------- תנועות לפי סוג האלמנט ---------- */
/* שורה או כרטיס ברשימה. dir – הכיוון שממנו באו (לשונית, חודש), 0 – כניסה רגילה */
function row(el, delay = 0, dir = 0, i = 0) {
  if (D === 'studio') return an(el, [{ opacity: 0, translate: (dir || fw()) * F.x * 1.6 + 'px 0' }, { opacity: 1, offset: .22 }, { translate: '0 0' }], 420, delay);
  /* שורת טבלה לא נוטה: רוחב השמות נמדד בזמן הכניסה */
  if (D === 'album' && el.matches('.fr, tr')) return an(el, [{ opacity: 0, translate: (dir * F.x || fw() * 14) + 'px 0' }, { opacity: 1, translate: '0 0' }], 300, delay, OUT);
  if (D === 'album') return an(el, [{ opacity: 0, scale: '1.09', rotate: (i % 2 ? 2.4 : -2.4) + 'deg', translate: dir * F.x + 'px 0' }, { opacity: 1, offset: .5 }, { scale: '1', rotate: '0deg', translate: '0 0' }], 340, delay);
  if (D === 'flat') return an(el, [{ opacity: 0, translate: dir * F.x + 'px 0' }, { opacity: 1, translate: '0 0' }], 260, delay);
  return an(el, dir ? [{ opacity: 0, translate: dir * F.x + 'px 0' }, { opacity: 1, translate: '0 0' }] : [{ opacity: 0, translate: '0 18px', scale: '.98' }, { opacity: 1, translate: '0 0', scale: '1' }], 380, delay);
}
/* תמונה: נחשפת. שחקן גזור עולה מאחורי הלוח */
function pic(el, delay = 0) {
  if (D === 'studio') return el.closest('.cu') ? an(el, [{ translate: '0 9%', opacity: 0 }, { opacity: 1, offset: .35 }, { translate: '0 0' }], 620, delay) : an(el, [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], 560, delay);
  if (D === 'flat') return an(el, [{ opacity: .4 }, { opacity: 1 }], 320, delay);
  return an(el, [{ scale: '1.09' }, { scale: '1' }], 560, delay, OUT);
}
/* שם או מספר ענק בסטודיו: עולה מתוך השורה שלו */
const head = (el, delay = 0) => an(el, [{ clipPath: 'inset(0 -4% 100% -4%)', translate: '0 45%' }, { clipPath: 'inset(-12% -4% -20% -4%)', translate: '0 0' }], 480, delay, OUT);
/* עמודה או פס: גדל מהבסיס שלו. barM מודד, bar מזיז */
function barM(el) {
  const s = getComputedStyle(el), P = el.parentElement, up = !!el.closest('.bars, .fm'), first = s.direction === 'rtl', opp = P.classList.contains('bar2') && el === P.lastElementChild;
  return { up, w: el.offsetWidth, from: up ? 'inset(100% 0 0 0)' : (first !== opp) ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' };
}
function bar(el, delay, m) { if (m.w) an(el, [{ clipPath: m.from }, { clipPath: 'inset(-40px -40px 0 -40px)' }], m.up ? 620 : 760, delay, m.up && D !== 'flat' && D !== 'studio' ? 'cubic-bezier(.25, 1.25, .4, 1)' : OUT); }
/* מספר: סופר עד הערך. מיקום בטבלה מטפס אל המקום */
const own = new WeakMap();
/* שעון אחד לכל המספרים: כולם נכתבים יחד, פעם בשני פריימים, ורק מה שהשתנה – כך הפריסה מחושבת פעם אחת לכולם */
let runs = [], clock = 0, lastW = 0;
const put = (x, t) => { if (x.n.nodeValue !== t) { own.set(x.n, t); x.n.nodeValue = t; } };
function beat(t) {
  clock = 0; if (t - lastW < 30) { clock = requestAnimationFrame(beat); return; } lastW = t;
  runs = runs.filter(x => {
    if (x.n.nodeValue !== own.get(x.n)) { own.delete(x.n); return false; }
    x.t0 = x.t0 || t; const p = Math.min(1, Math.max(0, (t - x.t0 - x.delay) / x.T)); if (p < 1) { put(x, x.f(x.a + (x.v - x.a) * (x.lin ? p : 1 - Math.pow(1 - p, 3)))); return true; }
    put(x, x.s); setTimeout(() => own.delete(x.n), 60); return false;
  });
  if (runs.length) clock = requestAnimationFrame(beat);
}
function num(el, delay = 0, climb) {
  const n = el.childNodes.length === 1 && el.firstChild; if (!n || n.nodeType !== 3 || own.has(n)) return; const s = n.nodeValue, m = /\d+(\.\d+)?/.exec(s); if (!m) return;
  const v = +m[0], dec = m[1] ? 1 : 0, a = climb ? v + Math.min(5, v + 2) : 0; if (!climb && !dec && v < 2) return;
  const x = { n, s, v, a, delay, T: Math.min(900, 420 + v * 8) * F.t, lin: D === 'flat', t0: 0, f: q => s.slice(0, m.index) + q.toFixed(dec) + s.slice(m.index + m[0].length) };
  own.set(n, s); put(x, x.f(a)); runs.push(x); if (!clock) clock = requestAnimationFrame(beat);
  /* לשונית שעברה לרקע באמצע: הערך הסופי נכתב בכל מקרה */
  setTimeout(() => { if (own.has(n) && n.nodeValue === own.get(n) && n.nodeValue !== s) { own.delete(n); n.nodeValue = s; } }, delay + x.T + 500);
}
/* הטבעת של אחוז ההצלחה */
const ring = (el, delay = 0) => an(el, [{ strokeDashoffset: el.getAttribute('stroke-dasharray') }, { strokeDashoffset: el.getAttribute('stroke-dashoffset') }], 1000, delay, OUT);
/* ניצחון או הפסד: ניצחון נחתם, הפסד רק מופיע */
const stamp = (el, delay = 0) => /ניצחון|Win|W/.test(el.textContent) && D !== 'flat' ? an(el, [{ opacity: 0, scale: '1.9', rotate: '-9deg' }, { opacity: 1, scale: '.94', offset: .7 }, { scale: '1', rotate: '0deg' }], 340, delay, 'cubic-bezier(.5, 0, .7, .4)') : an(el, [{ opacity: 0 }, { opacity: 1 }], 260, delay);

/* ---------- מה זז כשהוא נכנס למסך, פעם אחת ---------- */
const ONCE = [
  ['.sx-vs em, .sx-p em, .bar2 > i, .sx-q .bars i, .air-s .fm span > i, .al-pk .pr u', (e, d, i, m) => bar(e, d, m), barM],
  ['.sx-ring .v', ring],
  ['.air-nm b, .sx-vs b .num, .sx-vs i .num, .sx-3 b, .sx-ring .rg b, .sx-p .v .num, .al-ph dd, .al-s0 strong, .sx-r em b .num, .pcard .num, .ch .stats strong', (e, d) => num(e, d)],
  ['.air-s .rk > b.num, .al-pg .rk > strong, .grid3 > .press > .t-xl', (e, d) => num(e, d, 1)],
  ['.air-pl .ph, .tph img, .air-im img, .w-nimg, .sx-v .th img, .sx-a .ph img, .pl-hd .im img', pic],
  ['.air-s .wd, .air-s > .pn > h2, .air-ss > b', head],
  ['.air-pl .no', (e, d) => an(e, [{ translate: fw() * 26 + '% 0', opacity: 0 }, { translate: '0 0', opacity: 1 }], 700, d, OUT)],
  ['.air-s .pn > .k, .air-s .pn > .sp, .air-s .pn > ul > li, .air-s .rk, .air-s .op', (e, d) => row(e, d + 90)],
  ['.lk-end em.w, .al-g em.w, .fmb', (e, d) => stamp(e, d + 160)],
  ['.brk .stage', (e, d, i) => row(e, d + i * 110, fw(), i)],
  ['.sx-ring .fm i', (e, d, i) => row(e, d + 260 + i * 55, 0, i)],
];
let seen = new WeakSet(), io = null;
const later = () => io || (io = new IntersectionObserver(es => { feel(); es.forEach(x => { if (!x.isIntersecting) return; io.unobserve(x.target); const f = fns.get(x.target); if (f) f(); }); }, { rootMargin: '0px 0px 6% 0px' })), fns = new WeakMap();
/* קודם מודדים את כולם ורק אז מזיזים. מחזיר פונקציה שמפעילה את התנועה */
function plan(root) {
  const J = [];
  ONCE.forEach(([s, fn, pre]) => { let i = 0; all(root, s).forEach(e => { if (seen.has(e)) return; seen.add(e); const sib = [...e.parentElement.children].indexOf(e), v = on(box(e)); J.push({ e, fn, pre, sib, v, i: v ? i++ : 0, m: v && pre ? pre(e) : null }); }); });
  return base => J.forEach(({ e, fn, pre, sib, v, i, m }) => { if (v) return fn(e, base + Math.min(i, 10) * 28, sib, m); fns.set(e, () => fn(e, 0, sib, pre && pre(e))); later().observe(e); });
}
const watch = (root, base = 0) => plan(root)(base);

/* ---------- כניסה של תוכן: הרשימה שעל המסך, שורה אחרי שורה ---------- */
const ROWS = '.pod .al-k, .al-pl, .fr, .tbl.st tr, .air-g, .air-now, .al-g, .al-k, .air-gd button, .al-gd > button, .al-pg, .al-du, .sx-v, .sx-a, .sx-b, .w-staff p, .sf p, .sf h2, .roster-grid > *, .stg > *, .li, .mc-p, .pbp-row, .sx-p, .box .r, .ab-t li, .ab-tl li, .tix, .glass, .stack > *';
export function scene(root, dir = 0, base = 0) {
  if (!root || still()) return; feel();
  const C = all(root, ROWS).filter(e => !e.closest('.air-home, .sl, .mc, .cd') && on(box(e))), S = new Set(C);
  /* הכי פנימי: כרטיס שיש בו שורות מפנה להן את התנועה */
  const L = C.filter(e => !e.matches('.sr') && ![...S].some(x => x !== e && e.contains(x) && !e.matches('.li, .al-k, .air-g, .fr, tr, .sx-p'))).filter((e, i, a) => !a.some(x => x !== e && x.contains(e)));
  const pod = L.filter(e => e.closest('.pod')), me0 = root.querySelector('.fr.me, tr.me'), me = me0 && on(box(me0)) && me0, go = plan(root);
  L.filter(e => !pod.includes(e)).slice(0, 26).forEach((e, i) => row(e, base + Math.min(i, F.cap || 12) * F.st, dir, i));
  /* הפודיום נבנה מהמקום השלישי לראשון */
  pod.forEach(e => an(e, [{ opacity: 0, translate: '0 70%' }, { opacity: 1, offset: .4 }, { translate: '0 0' }], 520, base + (e.classList.contains('p1') ? 300 : e.classList.contains('p2') ? 150 : 0)));
  if (me) an(me, D === 'flat' || D === 'studio' ? [{ filter: 'brightness(1)' }, { filter: 'brightness(1.35)', offset: .4 }, { filter: 'brightness(1)' }] : [{ scale: '1' }, { scale: '1.02', offset: .4 }, { scale: '1' }], 420, base + 620, 'ease-in-out', { fill: 'none' });
  all(root, '.mc-g').forEach(g => month(g, 0, base)); go(base + 80);
}
/* לוח שנה: הימים נפתחים כמו גל, מהצד שממנו באו */
function month(g, dir = 0, base = 0) {
  if (D === 'album' && dir) return an(g, [{ opacity: .3 }, { opacity: 1 }], 260, base, OUT);
  [...g.children].forEach((c, i) => { if (c.className === 'mc-e') return; const x = i % 7, y = i / 7 | 0, k = dir * fw() < 0 ? 6 - x : x;
    an(c, D === 'studio' ? [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }] : D === 'flat' ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, scale: '.82' }, { opacity: 1, scale: '1' }], 280, base + (k + y) * 16); });
}

/* ---------- שכבות זמניות ---------- */
const mine = new WeakSet();
function layer(tag, cls, css, at = document.body) { const e = document.createElement(tag); e.className = cls; e.setAttribute('aria-hidden', 'true'); e.inert = true; Object.assign(e.style, css); mine.add(e); at.appendChild(e); return e; }
const drop = (a, e) => after(a, () => e.remove());
/* הנקודה האחרונה שנגעו בה: משם נפתחים חלונות, ומשם יוצאת התמונה אל עמוד השחקן */
let TAP = null, lastY = 0; const HT = new WeakMap(), SC = new WeakMap();
addEventListener('scroll', e => { if (e.target === document) lastY = scrollY; else if (e.target.scrollTop != null) SC.set(e.target, [e.target.scrollTop, e.target.scrollLeft]); }, { capture: true, passive: true });
addEventListener('pointerdown', e => { const n = e.target.closest && e.target.closest('.nc-l'); if (n) [...n.children].forEach(c => HT.set(c, c.offsetHeight)); }, { capture: true, passive: true });
const tapped = max => TAP && performance.now() - TAP.at < max ? TAP : null;
/* תמונה של שחקן שלחצו עליה עוברת למקום שלה בעמוד שנפתח. סמל של קבוצה לא עף: עמוד משחק נפתח ב-match */
function morph(root) {
  const T = tapped(700); if (!T || !T.im) return; const t = [...root.querySelectorAll('img')].find(x => x.src === T.im.src && x.src && !x.matches('.crest')); if (!t) return;
  const r = box(t), s = T.im.r; if (!on(r) || r.width < s.width * 1.05) return; const g = t.cloneNode(); g.removeAttribute('width'); g.removeAttribute('height');
  const c = getComputedStyle(t); Object.assign(g.style, { position: 'absolute', inset: 0, width: '100%', height: '100%', maxWidth: 'none', margin: 0, transform: 'none', objectFit: c.objectFit, objectPosition: c.objectPosition, opacity: 1 });
  const l = layer('div', 'mo-gh', { position: 'fixed', zIndex: 35, left: s.left + 'px', top: s.top + 'px', width: s.width + 'px', height: s.height + 'px', transformOrigin: '0 0', pointerEvents: 'none' }), h = t.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 3000 }), end = () => { h.cancel(); l.remove(); }; l.appendChild(g);
  l.style.mixBlendMode = c.mixBlendMode;
  /* גובה הכותרת מתעדכן רגע אחרי המעבר ומזיז את העמוד: מודדים את היעד אחרי שהוא התייצב, ומנכים את ההזזה של העמוד עצמו */
  const wait = n => requestAnimationFrame(() => { if (n) return wait(n - 1); if (!t.isConnected) return end(); feel(); const q = box(t), x = parseFloat(getComputedStyle(root).translate) || 0, L = q.left - x, W = q.width;
    Object.assign(l.style, { left: L + 'px', top: q.top + 'px', width: W + 'px', height: q.height + 'px' });
    after(an(l, [{ translate: `${s.left - L}px ${s.top - q.top}px`, scale: String(s.width / W), rotate: D === 'album' ? fw() * 14 + 'deg' : '0deg' }, { translate: '0 0', scale: '1', rotate: '0deg' }], 420, 0, D === 'classic' ? 'cubic-bezier(.3, 1.12, .4, 1)' : OUT), end); });
  wait(2); return t;
}

/* ---------- מעבר בין עמודים ---------- */
const ORD = ['home', 'sched', 'stand', 'roster', 'more', 'stats', 'clips', 'news', 'about', 'stick', 'mytix', 'tix', 'shop', 'mem'];
const lvl = k => /^[gp]:/.test(k) ? 2 : ORD.indexOf(k) > 4 ? 1 : 0;
/* סטודיו: הלוח האדום מכסה את המסך בזמן שהעמוד מתחלף (pages/air.js), ולכן אין צורך בתנועה של העמוד הישן */
export const cover = { on: false };
function page(old, nw, main) {
  const a = old.dataset.k || '', b = nw.dataset.k || '', la = lvl(a), lb = lvl(b), push = lb > la, pop = lb < la, f = fw(), d = (push || !pop && ORD.indexOf(b) >= ORD.indexOf(a) ? 1 : -1) * f, busy = !!nw.querySelector('.sk-src, .sk');
  const hd = document.getElementById('hd'), nav = document.getElementById('nav'), H = hd ? box(hd).bottom : 0, Y = old.__y ?? lastY; lastY = scrollY;
  hd && hd.querySelectorAll('.ttl, .hd-in .sub, .unofficial').forEach((e, i) => D === 'studio' ? an(e, [{ clipPath: 'inset(0 0 100% 0)', translate: '0 60%' }, { clipPath: 'inset(-10% 0 -10% 0)', translate: '0 0' }], 340, i * 50, OUT) : an(e, [{ opacity: 0, translate: d * (D === 'flat' ? 8 : 18) + 'px 0' }, { opacity: 1, translate: '0 0' }], 300, i * 40, OUT));
  const bk = hd && hd.querySelector('.hd-bk'); if (bk && push && !la) an(bk, [{ opacity: 0, translate: -f * 26 + 'px 0' }, { opacity: 1, translate: '0 0' }], 320, 60);
  const gm = !pop && /^g:/.test(b); if (gm) { land = performance.now() + LAND[D]; crests(nw); } else land = 0;
  if (cover.on) { if (!busy) scene(nw, 0, 30); return; }
  if (nw.className !== 'pg-in' || !main.isConnected) return;
  /* העמוד הישן נשאר לרגע מתחת לכותרת ויוצא */
  /* הפריסה של עמוד תלויה בשם העמוד שבכותרת (#hd[data-pg] ~ main), וזו כבר התחלפה: סמן נסתר עם השם הקודם שומר לעמוד היוצא את הפריסה שלו */
  const mk = layer('div', '', { display: 'none' }, main.parentElement); mk.id = 'hd'; mk.dataset.pg = a[1] === ':' ? a[0] === 'g' ? 'game' : 'player' : a;
  const m = box(main), lay = layer('main', 'wrap mo-out', { position: 'fixed', top: H + 'px', left: m.left + 'px', width: m.width + 'px', height: Math.max(0, innerHeight - H) + 'px', minHeight: 0, margin: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: D === 'album' ? 6 : -1 }, main.parentElement);
  const gone = lay.remove.bind(lay); lay.remove = () => { gone(); mk.remove(); };
  old.querySelectorAll('iframe, video').forEach(x => x.remove()); old.style.marginTop = -Y + 'px'; old.style.flex = '1 0 auto'; lay.appendChild(old); rescroll(old);
  if (push && lb === 2 && !gm && !busy) morph(nw);
  /* בזמן המעבר הטשטוש שמאחורי הכרטיסים כבוי: הוא ממילא לא נראה כשהעמוד שקוף, והוא הדבר היקר ביותר לצייר */
  lay.classList.add('mo-mv'); nw.classList.add('mo-mv'); setTimeout(() => nw.classList.remove('mo-mv'), 480 * F.t);
  if (D === 'album' && !push && !pop) {
    /* דף של אלבום: הישן מתהפך סביב הכריכה, קדימה או אחורה, והחדש כבר מתחתיו */
    const o = d < 0 ? 'right' : 'left', s = d < 0 ? 1 : -1; lay.classList.add('mo-leaf'); lay.style.transformOrigin = o + ' center';
    drop(an(lay, [{ transform: 'perspective(1500px) rotateY(0deg)', filter: 'brightness(1)' }, { transform: `perspective(1500px) rotateY(${s * 60}deg)`, filter: 'brightness(.86)', offset: .6 }, { transform: `perspective(1500px) rotateY(${s * 92}deg)`, filter: 'brightness(.7)' }], 430, 0, FLIP, { fill: 'both' }), lay);
  } else if (D === 'album') {
    /* מדבקה או משחק: העמוד החדש מונח מעל, ובחזרה הישן נשמט */
    lay.classList.add('mo-leaf'); if (push) { lay.style.zIndex = -1; nw.classList.add('mo-leaf'); after(an(nw, [{ opacity: 0, translate: `${d * 46}px 0`, rotate: -d * 1.6 + 'deg' }, { opacity: 1, offset: .45 }, { translate: '0 0', rotate: '0deg' }], 380, 0, OUT), () => { nw.classList.remove('mo-leaf'); lay.remove(); }); }
    else drop(an(lay, [{ opacity: 1 }, { opacity: 1, offset: .5 }, { opacity: 0, translate: `${f * 30}% 0`, rotate: f * -5 + 'deg' }], 320, 0, INN, { fill: 'both' }), lay);
  } else if (D === 'studio') {
    /* חיתוך: העמוד הישן מעל, והקצה שלו חוצה את המסך ומגלה את החדש. החלון זז לצד אחד והתוכן שבתוכו לצד השני, ולכן התוכן עומד במקום */
    const k = pop ? d : -d, E = 'cubic-bezier(.6, 0, .15, 1)', T = pop ? 340 : 400, o = { fill: 'both' }; lay.style.zIndex = 6; lay.classList.add('mo-leaf');
    an(old, [{ translate: '0 0' }, { translate: -k * m.width + 'px 0' }], T, 0, E, o); if (!pop) an(nw, [{ translate: d * 60 + 'px 0' }, { translate: '0 0' }], T, 0, E); drop(an(lay, [{ translate: '0 0' }, { translate: k * m.width + 'px 0' }], T, 0, E, o), lay);
  } else if (D === 'flat') {
    drop(an(lay, [{ opacity: 1 }, { opacity: 0 }], 130, 0, 'linear', { fill: 'both' }), lay); an(nw, [{ opacity: 0, translate: d * (push || pop ? 20 : 10) + 'px 0' }, { opacity: 1, translate: '0 0' }], 300, 70);
  } else {
    drop(an(lay, [{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: -d * (push || pop ? 60 : 32) + 'px 0' }], 110, 0, 'linear', { fill: 'both' }), lay); an(nw, [{ opacity: 0, translate: d * (push || pop ? 120 : 54) + 'px 0' }, { opacity: 1, translate: '0 0' }], 400, 70, OUT);
  }
  /* בחזרה הכל כבר נראה פעם אחת, ולכן העמוד חוזר שלם */
  if (busy || pop) return; if (push) { if (gm) match(nw); else watch(nw, 160); if (lb === 1) scene(nw, 0, 90); } else scene(nw, 0, D === 'album' ? 60 : 40);
}
/* עמוד משחק. קודם המעבר מהעמוד הקודם, ובו סמלי הקבוצות מוסתרים. ברגע שהעמוד עומד (LAND) מתחילה הפתיחה שלו:
   שני הסמלים נכנסים כל אחד מהצד שלו, התוצאה נפתחת ביניהם, והכרטיסים שמתחת עולים אחד אחרי השני */
const LAND = { classic: 500, flat: 320, album: 450, studio: 410 };
/* קלאסי – מתגלגלים כמו כדור ונעצרים. ללא רקע – מחליקים בשקט. אלבום – מדבקות שמודבקות אחת אחרי השנייה. סטודיו – נכנסים חד מהצד */
const enter = (e, k, i, ms) => D === 'flat' ? an(e, [{ opacity: 0, translate: k * 24 + 'px 0' }, { opacity: 1, translate: '0 0' }], 360, ms)
  : D === 'studio' ? an(e, [{ opacity: 0, translate: k * 70 + 'px 0' }, { opacity: 1, offset: .25 }, { translate: '0 0' }], 460, ms, OUT)
  : D === 'album' ? an(e, [{ opacity: 0, scale: '1.55', rotate: k * 16 + 'deg' }, { opacity: 1, offset: .35 }, { scale: '.95', rotate: k * -2 + 'deg', offset: .72 }, { opacity: 1, scale: '1', rotate: '0deg' }], 360, ms + i * 130, 'cubic-bezier(.4, 0, .5, 1)')
  : an(e, [{ opacity: 0, translate: k * 36 + 'px 0', rotate: k * 120 + 'deg' }, { opacity: 1, offset: .3 }, { translate: k * -5 + 'px 0', rotate: k * -8 + 'deg', offset: .72 }, { opacity: 1, translate: '0 0', rotate: '0deg' }], 560, ms, 'cubic-bezier(.3, 0, .3, 1)');
/* גם תוכן שנטען באמצע המעבר (טבלת הרבעים) מחכה: land – הרגע שבו העמוד עומד */
let land = 0;
const HERO = '.hero-x, .glass-red';
function crests(root, ms = LAND[D]) {
  const L = all(root, 'img.crest'), H = L.filter(e => e.closest(HERO)).slice(0, 2), x = H.map(e => { const r = box(e); return r.left + r.width / 2; });
  L.forEach(e => { const i = H.indexOf(e); if (i >= 0 && H.length === 2) enter(e, Math.sign(x[i] - x[1 - i]) || 1, i, ms); else an(e, [{ opacity: 0 }, { opacity: 1 }], 220, ms, 'linear'); });
}
function match(root) {
  const go = plan(root), M = root.querySelector('.al-du .mm, .hero-x .in .gc') || [...root.querySelectorAll('.gm-hd > .num, .gm-hd > .xb')][0], S = [...root.querySelectorAll('.stack > *')].slice(1, 8).filter(e => on(box(e)));
  if (M) an(M, D === 'flat' || D === 'studio' ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, scale: '.5' }, { opacity: 1, scale: '1' }], 320, LAND[D] + (D === 'flat' ? 60 : D === 'studio' ? 110 : 200), OUT);
  S.forEach((e, i) => row(e, LAND[D] - 60 + i * F.st * 1.5, 0, i)); go(LAND[D]);
}

/* ---------- חלונות: נפתחים ונסגרים לפי מה שהם ---------- */
const OV = '.full, .nc, .sheet, .scrim, .vid, .gate';
function over(e, out) {
  const go = (k, d, z, o) => { const A = out ? k.slice().reverse() : k; return an(e, A, d * (out ? .72 : 1), 0, out ? INN : z || OUT, { fill: 'both', ...o }); }, f = fw();
  if (e.matches('.scrim')) return go([{ opacity: 0 }, { opacity: 1 }], 240, 'linear');
  if (e.matches('.vid')) { const T = tapped(1200), fr = e.querySelector('.fr'); if (!out && fr && T && T.r) { const r = box(fr); if (r.width) an(fr, [{ translate: `${T.r.left + T.r.width / 2 - r.left - r.width / 2}px ${T.r.top + T.r.height / 2 - r.top - r.height / 2}px`, scale: String(Math.max(.12, Math.min(1, T.r.width / r.width))) }, { translate: '0 0', scale: '1' }], 420, 0, OUT); } else if (fr) an(fr, [{ scale: '1' }, { scale: '.9' }], 180, 0, INN, { fill: 'both' }); return go([{ opacity: 0 }, { opacity: 1 }], 220, 'linear'); }
  if (e.matches('.sheet')) return go([{ translate: '0 100%' }, { translate: '0 0' }], 380);
  if (e.matches('.nc')) {
    /* מרכז ההתראות יורד מהפעמון שבכותרת */
    if (!out) all(e, '.nc-r, .nc-e, .nc-f > button').slice(0, 9).forEach((r, i) => row(r, 110 + i * F.st, 0, i));
    return D === 'album' ? go([{ transform: 'perspective(1300px) rotateX(-84deg)', transformOrigin: 'top' }, { transform: 'perspective(1300px) rotateX(0deg)', transformOrigin: 'top' }], 420) : D === 'studio' ? go([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], 400) : D === 'flat' ? go([{ opacity: 0, translate: '0 -24px' }, { opacity: 1, translate: '0 0' }], 280) : go([{ translate: '0 -100%' }, { translate: '0 0' }], 420);
  }
  const qr = e.querySelector('.qr-box'); if (qr) { const T = tapped(1200), r = box(qr); if (!out && T && T.r && r.width) an(qr, [{ translate: `${T.r.left + T.r.width / 2 - r.left - r.width / 2}px ${T.r.top + T.r.height / 2 - r.top - r.height / 2}px`, scale: String(Math.min(1, T.r.width / r.width)) }, { translate: '0 0', scale: '1' }], 440, 0, OUT); return go([{ opacity: 0 }, { opacity: 1 }], 200, 'linear'); }
  if (!out && !e.matches('.gate')) all(e, '.full .stack > section, .full .stack > div').slice(0, 7).forEach((r, i) => row(r, 120 + i * F.st, 0, i));
  if (e.matches('.gate')) return go([{ opacity: 0 }, { opacity: 1 }], 260, 'linear');
  return D === 'album' ? go([{ transform: `perspective(1500px) rotateY(${f * 88}deg)`, transformOrigin: f < 0 ? 'right' : 'left' }, { transform: 'perspective(1500px) rotateY(0deg)', transformOrigin: f < 0 ? 'right' : 'left' }], 460) : D === 'studio' ? go([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], 440) : D === 'flat' ? go([{ opacity: 0, translate: '0 14px' }, { opacity: 1, translate: '0 0' }], 280) : go([{ translate: f * 100 + '% 0' }, { translate: '0 0' }], 420);
}
/* אלמנט שיצא מהעמוד מאבד את מקום הגלילה שלו: מחזירים אותו */
const rescroll = e => [e, ...e.querySelectorAll('*')].forEach(x => { if (SC.has(x)) { const [t, l] = SC.get(x); x.scrollTop = t; x.scrollLeft = l; } });
/* React כבר הוריד את החלון: מחזירים אותו לרגע, רק כדי שייצא */
function leave(e) { if (mine.has(e) || document.hidden) return; mine.add(e); e.querySelectorAll('iframe, video').forEach(x => x.remove()); e.inert = true; e.setAttribute('aria-hidden', 'true'); e.style.pointerEvents = 'none'; document.body.appendChild(e); rescroll(e); drop(over(e, true), e); }

/* ---------- אייקון עושה את מה שהוא מייצג ---------- */
const spring = 'cubic-bezier(.3, 1.6, .5, 1)', swing = [0, 18, -15, 11, -7, 3, 0].map(x => ({ rotate: x + 'deg', transformOrigin: '50% 8%' })), hop = [{ translate: '0 0' }, { translate: '0 -6px', offset: .4, easing: 'ease-in' }, { translate: '0 0', scale: '1.12 .86', offset: .75 }, { translate: '0 0', scale: '1' }];
const ICON = {
  bell: e => an(e, swing, 620, 0, 'ease-in-out'), bellOn: e => an(e, swing, 620, 0, 'ease-in-out'),
  cog: e => an(e, [{ rotate: '0deg' }, { rotate: '150deg' }], 560, 0, OUT), sync: e => an(e, [{ rotate: '0deg' }, { rotate: '360deg' }], 600, 0, OUT),
  back: e => an(e, [{ translate: '0 0' }, { translate: -fw() * 7 + 'px 0', offset: .4 }, { translate: '0 0' }], 320, 0, 'ease-out'), fwd: e => an(e, [{ translate: '0 0' }, { translate: fw() * 7 + 'px 0', offset: .4 }, { translate: '0 0' }], 320, 0, 'ease-out'),
  share: e => an(e, [{ translate: '0 0' }, { translate: '0 -8px', offset: .45 }, { translate: '0 0' }], 400, 0, 'ease-out'), upload: e => an(e, [{ translate: '0 0' }, { translate: '0 -8px', offset: .45 }, { translate: '0 0' }], 400, 0, 'ease-out'),
  ext: e => an(e, [{ translate: '0 0' }, { translate: '5px -5px', offset: .45 }, { translate: '0 0' }], 340, 0, 'ease-out'), play: e => an(e, [{ scale: '1' }, { scale: '.7', offset: .3 }, { scale: '1' }], 360, 0, spring),
  x: e => an(e, [{ rotate: '0deg' }, { rotate: '90deg' }], 240, 0, OUT), check: e => an(e, [{ clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0)' }], 320, 0, OUT), ball: e => an(e, hop.map((k, i) => ({ ...k, rotate: i * 60 + 'deg' })), 460, 0, 'ease-out'),
  home: e => an(e, hop, 420, 0, 'ease-out'), pin: e => an(e, hop, 420, 0, 'ease-out'), cal: e => an(e, [{ transform: 'perspective(90px) rotateX(-80deg)', transformOrigin: 'top' }, { transform: 'perspective(90px) rotateX(0deg)', transformOrigin: 'top' }], 420, 0, spring),
  table: e => an(e, [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], 380, 0, 'steps(3, end)'), list: e => an(e, [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], 380, 0, 'steps(3, end)'), users: e => an(e, [{ translate: '0 0' }, { translate: '-3px 0', rotate: '-7deg', offset: .3 }, { translate: '3px 0', rotate: '7deg', offset: .65 }, { translate: '0 0', rotate: '0deg' }], 440, 0, 'ease-in-out'),
  more: e => an(e, [{ scale: '1' }, { scale: '.45 1', offset: .35 }, { scale: '1' }], 380, 0, spring), chart: e => an(e, [{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], 420, 0, OUT), news: e => an(e, [{ transform: 'perspective(90px) rotateY(70deg)' }, { transform: 'perspective(90px) rotateY(0deg)' }], 400, 0, OUT),
  tix: e => an(e, [{ rotate: '0deg' }, { rotate: '-16deg', offset: .35 }, { rotate: '0deg' }], 420, 0, spring), card: e => an(e, [{ translate: '0 0' }, { translate: '0 -5px', rotate: '-6deg', offset: .4 }, { translate: '0 0', rotate: '0deg' }], 420, 0, spring), bag: e => an(e, swing.slice(0, 5), 460, 0, 'ease-in-out'), qr: e => an(e, [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], 440, 0, 'linear'), trash: e => an(e, swing.map(k => ({ rotate: k.rotate })), 380, 0, 'linear'),
};
const icon = v => { const n = v.dataset && v.dataset.ic; if (ICON[n]) ICON[n](v); };

/* ---------- לחיצות ---------- */
let TAB = null;
addEventListener('click', e => {
  if (still()) return; feel(); const b = e.target.closest && e.target.closest('button, a, [role=button]'); if (!b) return;
  const im = e.target.closest('img') || b.querySelector('.air-pl img, img.ph'); TAP = { at: performance.now(), r: box(b), im: im && im.src ? { src: im.src, r: box(im) } : null, tix: b.closest('.tix') && box(b.closest('.tix')) };
  /* אחרי שהמצב התחלף: פעמון שהודלק מצלצל, פעמון שכבה רק נרגע */
  /* רק האייקון של הכפתור עצמו. בכרטיס לחיץ האייקונים הם מידע (מיקום) או כפתור אחר (פעמון), והם לא זזים */
  if (!b.matches('[role=button], .cv')) requestAnimationFrame(() => { const v = b.querySelector('svg[data-ic]'); if (!v || !v.isConnected) return; if (/^bell/.test(v.dataset.ic) && b.getAttribute('aria-pressed') === 'false') an(v, [{ opacity: .3, scale: '.85' }, { opacity: 1, scale: '1' }], 260, 0, OUT); else icon(v); });
  const T = b.closest('.chips, .seg, .tb, .mc-h, .rl'), k = T && [...T.querySelectorAll('button')]; if (!T || T.matches('.rl')) return;
  const was = k.findIndex(x => x.matches('.on, [aria-selected=true]')), at = k.indexOf(b), dir = T.matches('.mc-h') ? (at ? 1 : -1) : at === was ? 0 : at > was ? 1 : -1; if (!dir) return;
  if (b.matches('.chip')) an(b, D === 'studio' ? [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }] : D === 'flat' ? [{ opacity: .5 }, { opacity: 1 }] : D === 'album' ? [{ scale: '1.16', rotate: '-4deg' }, { scale: '1', rotate: '0deg' }] : [{ scale: '.9' }, { scale: '1' }], 300);
  const t = TAB = { dir: dir * fw(), done: false, at: performance.now() }, host = T.closest('main') ? T.closest('.glass, section') : T.closest('#hd') ? document.querySelector('#root main > div') : null;
  /* תוכן שהוחלף באלמנטים חדשים כבר זז (ראו watchDom). אם רק התעדכן במקום – מזיזים את השורות שלו */
  if (!T.matches('.mc-h')) requestAnimationFrame(() => { if (t.done || !host || !host.isConnected) return; t.done = true; scene(host, t.dir); });
}, true);
/* כל שינוי ערך של כרטיס או כפתור בלי מגע (מקלדת) נשאר בלי תנועה */

/* ---------- ערך שמשתנה במקום: שניות בשעון, ותוצאה בלייב ---------- */
const TICK = '.lk-cd .n, .cd .tick', PTS = '.pts';
function tick(el) {
  if (!on(box(el))) return;
  an(el, D === 'album' ? [{ transform: 'perspective(160px) rotateX(-85deg)', transformOrigin: 'top' }, { transform: 'perspective(160px) rotateX(0deg)', transformOrigin: 'top' }] : D === 'studio' ? [{ translate: '0 -34%', clipPath: 'inset(34% 0 0 0)' }, { translate: '0 0', clipPath: 'inset(-10% -10% -10% -10%)' }] : D === 'flat' ? [{ opacity: .35 }, { opacity: 1 }] : [{ opacity: 0, translate: '0 -45%' }, { opacity: 1, translate: '0 0' }], 240, 0, OUT);
}
/* קבוצה קלעה: התוצאה הישנה נעלמת, במקומה +X, ואז התוצאה המעודכנת. הכול באותו מספר עצמו, כך שהגופן, הצבע והמקום שלו נשמרים */
const SW = new WeakMap(), SOFT = [{ opacity: 0 }, { opacity: 1 }];
const IN = { classic: [[{ opacity: 0, translate: '0 -45%' }, { opacity: 1, translate: '0 6%', offset: .6 }, { opacity: 1, translate: '0 0' }], 320], flat: [SOFT, 200], album: [[{ opacity: 0, scale: '1.6', rotate: '-10deg' }, { opacity: 1, scale: '.94', rotate: '0deg', offset: .7 }, { opacity: 1, scale: '1', rotate: '0deg' }], 300], studio: [[{ clipPath: 'inset(100% -10% 0 -10%)', translate: '0 60%' }, { clipPath: 'inset(-10% -10% -10% -10%)', translate: '0 0' }], 300] };
const GO = { classic: [{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '0 45%' }], flat: [{ opacity: 1 }, { opacity: 0 }], album: [{ opacity: 1, scale: '1', rotate: '0deg' }, { opacity: 0, scale: '.6', rotate: '8deg' }], studio: [{ clipPath: 'inset(-10% -10% -10% -10%)', translate: '0 0' }, { clipPath: 'inset(0 -10% 100% -10%)', translate: '0 -60%' }] };
function scored(el, n, a, b) {
  let x = SW.get(n);
  /* סל נוסף באמצע: ה-+X גדל, ואם התוצאה החדשה כבר מוצגת מתחילים ממנה */
  if (x) { x.b = b; if (x.on) x.txt = plus(x); n.nodeValue = x.txt; return; }
  if (!on(box(el)) || el.closest('.sk-src')) return;
  const calm = still(), d = calm ? 'flat' : D, w = el.offsetWidth; x = { a, b, on: false, txt: String(a) }; SW.set(n, x);
  const put = t => { x.txt = t; n.nodeValue = t; }, show = () => calm ? null : an(el, IN[d][0], IN[d][1], 0, OUT);
  const hide = f => { const g = calm ? null : an(el, GO[d], 170, 0, 'ease-in', { fill: 'both' }); setTimeout(() => { f(); if (g) g.cancel(); }, g ? 170 * F.t : 0); };
  el.style.minWidth = w + 'px'; put(x.txt);
  hide(() => { x.on = true; put(plus(x)); show(); setTimeout(() => hide(() => { SW.delete(n); el.style.minWidth = ''; n.nodeValue = String(x.b); show(); }), 1000); });
}
/* התו הסמוי שומר על הפלוס משמאל למספר גם בעברית */
const plus = x => '\u200e+' + (x.b - x.a);

/* ---------- הצופה ---------- */
const NEW = '.stg, .fade-in, .sx-col, .sx-vids, .air-st, .box, .roster-grid, .mc-g, .mc-ps > .mc-p, .g3, .sf, .sl, .stack';
function score(m) {
  if (m.type !== 'characterData') return; const n = m.target, p = n.parentElement, x = SW.get(n); if (!p || !p.matches(PTS) || own.has(n) || (x && n.nodeValue === x.txt)) return;
  const v = n.nodeValue.trim(), a = x ? x.a : /^\d+$/.test(m.oldValue) ? +m.oldValue : NaN, b = /^\d+$/.test(v) ? +v : NaN; if (b > a && b - a < 40) scored(p, n, a, b); else if (x) { SW.delete(n); }
}
function watchDom(recs) {
  /* התוצאה בלייב מתחלפת גם כשהאנימציות כבויות, רק בלי תנועה */
  if (document.hidden) return; feel(); recs.forEach(score); if (still()) return; const main = document.querySelector('#root main'); let paged = false; const T = TAB && performance.now() - TAB.at < 400 ? TAB : null, plays = [];
  const hold = land - performance.now();
  for (const m of recs) {
    if (m.type === 'characterData') {
      const n = m.target, p = n.parentElement; if (!p || own.has(n)) continue; if (p.matches(TICK)) { tick(p); continue; }
      const a = parseInt(m.oldValue, 10), b = parseInt(n.nodeValue, 10); if (p.matches('#hd .badge') && b > a) ring2(); continue;
    }
    const t = m.target; if (t.nodeType !== 1 || t.classList.contains('sk-bars')) continue;
    if (t === main) { const o = [...m.removedNodes].find(x => x.dataset && x.dataset.k), w = [...m.addedNodes].find(x => x.dataset && x.dataset.k) || main.querySelector(':scope > [data-k]'); if (o && w && !paged) { paged = true; page(o, w, main); } continue; }
    if (t === document.body) { m.addedNodes.forEach(x => { if (x.nodeType !== 1 || mine.has(x)) return; if (x.matches(OV)) over(x, false); else if (x.matches('.more-grid')) [...x.children].forEach((c, i) => row(c, 50 + i * F.st, 0, i)); }); m.removedNodes.forEach(x => { if (x.nodeType === 1 && x.matches(OV)) leave(x); }); continue; }
    if (t.matches('.nc-l')) { m.removedNodes.forEach(x => { const h = HT.get(x); if (!h || m.addedNodes.length) return; for (let s = m.nextSibling; s; s = s.nextSibling) if (s.nodeType === 1) an(s, [{ translate: `0 ${h + 8}px` }, { translate: '0 0' }], 280, 0, OUT); }); continue; }
    m.removedNodes.forEach(x => {
      if (x.nodeType !== 1) return;
      /* כרטיס שנמחק: נתלש ונופל */
      if (x.matches('.tix') && TAP && TAP.tix && !paged) { const r = TAP.tix, l = layer('div', 'mo-gh', { position: 'fixed', zIndex: 20, left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', pointerEvents: 'none' }); l.appendChild(x); drop(an(l, [{ translate: '0 0', rotate: '0deg', opacity: 1 }, { translate: '0 70vh', rotate: '9deg', opacity: 0 }], 520, 0, INN, { fill: 'both' }), l); }
      /* אלבום: הדף של החודש נתלש למעלה */
      if (D === 'album' && x.matches('.mc-g') && T && t.isConnected) { const n = t.querySelector('.mc-g'); if (n && n !== x) { const r = box(n), l = layer('div', 'mo-cal al', { position: 'fixed', zIndex: 20, left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', pointerEvents: 'none', transformOrigin: 'top' }); l.appendChild(x); drop(an(l, [{ transform: 'perspective(900px) rotateX(0deg)', opacity: 1 }, { opacity: 1, offset: .7 }, { transform: 'perspective(900px) rotateX(75deg) translateY(-20px)', opacity: 0 }], 360, 0, 'ease-in', { fill: 'both' }), l); } }
    });
    m.addedNodes.forEach(x => {
      if (x.nodeType !== 1 || mine.has(x) || !x.isConnected) return; if (hold > 0 && main && main.contains(x)) crests(x, hold + 40);
      if (x.matches('.tick')) { tick(x); return; } if (x.matches('#hd .badge')) { ring2(); return; }
      if (x.matches('.pbp-row')) { plays.push(x); return; }
      if (paged || !main || !t.closest('main, .full')) return; if (x.closest('.sk-src')) return;
      if (x.matches('.tix')) { an(x, [{ clipPath: 'inset(0 0 100% 0)', translate: '0 -40px' }, { clipPath: 'inset(0 0 0 0)', translate: '0 0' }], 760, 0, D === 'studio' ? 'steps(9, end)' : 'cubic-bezier(.3, 0, .2, 1)'); return; }
      if (x.matches('.mc-g')) { if (T) T.done = true; month(x, T ? T.dir : 0); const h = t.querySelector('.mc-t'); if (h && T) an(h, [{ opacity: 0, translate: T.dir * 22 + 'px 0' }, { opacity: 1, translate: '0 0' }], 300, 0, OUT); return; }
      if (T && x.matches(NEW)) { T.done = true; x.matches('.mc-p, .box') ? row(x, 0, D === 'classic' && x.matches('.mc-p') ? 0 : T.dir) : scene(x, T.dir); return; }
      if (x.matches('.mc-p')) { row(x, 0, 0); return; }
      if (t.closest('.full') && x.matches('.li, section, .pad-x, .btn')) { row(x, 0); return; }
      watch(x, 60);
    });
  }
  /* מהלך חדש בלייב נכנס בראש הרשימה ודוחף את השאר למטה */
  if (plays.length && plays.length < 4) plays.forEach(x => { const h = x.offsetHeight; an(x, [{ marginTop: -h + 'px', opacity: 0 }, { marginTop: '0px', opacity: 1 }], 360, 0, OUT); });
}
const ring2 = () => { const b = document.querySelector('#hd [data-ic=bell]'), g = document.querySelector('#hd .badge'); if (b) ICON.bell(b); if (g) an(g, [{ scale: '0' }, { scale: '1' }], 360, 0, spring); };
/* עד שהשלד יורד אין מה להזיז; ui/skeleton.js קורא ל-scene כשהתוכן מוכן */
new MutationObserver(watchDom).observe(document.body, { childList: true, subtree: true, characterData: true, characterDataOldValue: true });
