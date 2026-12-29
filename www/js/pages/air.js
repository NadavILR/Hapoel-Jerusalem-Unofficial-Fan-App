/* עיצוב "סטודיו": בלי כרטיסים. מסך הבית הוא רצף שוטים על כל המסך, כל המשחקים על ציר אחד, והסגל הוא הצגת שחקנים.
   הבסיס ב-css/air.css והמראה ב-css/studio.css */
import { CREST_PAD } from '../data/crest-map.js';
import { isLand } from '../core/wide.js';
import { cover } from '../ui/motion.js';
import { useEffect, useLayoutEffect, useRef, useMemo } from '../ui/html.js';
import { html, useState, cx, useApp, Icon, Crest, Photo, usePhoto, ME, DB, compLabel, won, isPend, D, fmt, fdLong, two, left, count, liveCap, Score, End, Acts, Quarters, where, months, split, name, tap, isEn } from './looks/common.js';
import { useNow, Chips, HeaderSlot, Empty, ExtLink, VideoPop, useSeen } from '../ui/kit.js';
import { periods } from '../ui/score.js';
import { hasHeb, teamName, t } from '../core/i18n.js';
import { COMPS, CN, LINKS } from '../data/constants.js';
import { demoFirst } from '../data/store.js';
import { ytId, cutOf } from '../data/media.js';
import { season, played, f1, stars, doneGs, loadGs } from '../data/season.js';
import { TITLES } from '../data/history.js';
import { Trophy } from '../ui/trophies.js';
import { SEASON } from '../core/env.js';
import { useStand, Full } from './worlds/base.js';
import { finalOf } from './home.js';
import { useView, ViewBtn, Calendar } from './looks/cal.js';

const CH = [['stats', 'סטטיסטיקה'], ['clips', 'תקצירים'], ['news', 'חדשות']];
/* האות צרה: fitK – המילה הארוכה נכנסת לרוחב w והשם כולו בשתי שורות לכל היותר; fit1 – שורה אחת */
/* לפי השם שמוצג בפועל */
const len = n => teamName(n).length, fitK = (n, w, max) => Math.floor(Math.min(max, w / (Math.max(...teamName(n).split(' ').map(x => x.length)) * .473), 1.3 * w / (len(n) * .33))) + 'px';
const fit1 = (n, w, max) => Math.floor(Math.min(max, w / (len(n) * .33))) + 'px';
const ageOf = b => { const m = /^(\d+)\/(\d+)\/(\d{4})$/.exec(b || ''); return m ? Math.floor((Date.now() - Date.UTC(+m[3], m[2] - 1, +m[1])) / (365.25 * D)) : 0; };
const nextOf = now => DB.F.filter(f => !f.r && !isPend(f, now)).sort((a, b) => a.t - b.t);

/* ---------- פס הערוצים: חמישה ערוצים גלויים ולוחית אדומה שמחליקה לערוץ הפתוח. ---------- */
const TABS = [['home', 'בית', 'home'], ['sched', 'משחקים', 'cal'], ['stand', 'טבלאות', 'table'], ['roster', 'סגל', 'users'], ['more', 'עוד', 'more']];
/* מעבר בין עמודים: פאנל אדום מכסה את המסך, העמוד מתחלף מתחתיו, והפאנל ממשיך באותו כיוון – לפי הסדר בפס הניווט */
const ORD = ['home', 'sched', 'stand', 'roster', 'more', 'stats', 'clips', 'news', 'about', 'mytix'], still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let WP = null;
export function wipe(fn, to, from) {
  if (still() || document.hidden || !document.body.animate) return fn();
  const nm = name((TABS.concat(CH).find(x => x[0] === to) || ['', to === 'mytix' ? 'הכרטיסים שלי' : to === 'about' ? 'אודות המועדון' : ''])[1]);
  if (WP && !WP.open) { WP.fn = fn; WP.tx.textContent = nm; return; }
  if (WP) { WP.el.remove(); WP = null; }
  const el = document.createElement('div'), [a, b, tx] = ['i', 'i', 'span'].map(t => el.appendChild(document.createElement(t))), dir = (ORD.indexOf(to) >= ORD.indexOf(from) ? -1 : 1) * (isEn() ? -1 : 1);
  el.className = 'air-wipe'; el.setAttribute('aria-hidden', 'true'); tx.textContent = nm; document.body.appendChild(el);
  /* הלוח נפתח מתוך הכפתור שלחצו עליו, מכסה את המסך, העמוד מתחלף מתחתיו, והוא ממשיך הלאה בכיוון של פס הניווט */
  const j = TABS.findIndex(t => t[0] === to), B = document.querySelectorAll('.air-tb button')[j < 0 ? 4 : j], r = B ? B.getBoundingClientRect() : { left: innerWidth / 2, right: innerWidth / 2, top: innerHeight, bottom: innerHeight };
  const o = (duration, delay, easing) => ({ duration, delay, easing, fill: 'both' }), IN = 'cubic-bezier(.6, 0, .1, 1)', OUT = 'cubic-bezier(.7, 0, .2, 1)', W = WP = { el, tx, fn }, Z = { transform: 'translate(0px, 0px) scale(1, 1)' }, from0 = { transform: `translate(${r.left}px, ${r.top}px) scale(${(r.right - r.left) / innerWidth}, ${Math.max(0, Math.min(r.bottom, innerHeight) - r.top) / innerHeight})` }, gone = { transform: `translate(${dir > 0 ? 100 : -100}%, 0px) scale(1, 1)` };
  cover.on = true; a.animate([from0, Z], o(250, 0, IN)); b.animate([from0, Z], o(250, 40, IN));
  tx.animate([{ opacity: 0, translate: '0 50px' }, { opacity: 1, translate: '0 0' }], o(210, 120, 'cubic-bezier(.16, 1, .3, 1)'));
  setTimeout(() => { W.open = 1; W.fn(); setTimeout(() => requestAnimationFrame(() => {
    cover.on = false; b.animate([Z, gone], o(300, 0, OUT)); a.animate([Z, gone], o(300, 55, OUT));
    tx.animate([{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '0 -50px' }], o(180, 0, OUT));
    setTimeout(() => { el.remove(); if (WP === W) WP = null; }, 370); }), 50); }, 290);
}
export function Remote({ pg, sub }) {
  const A = useApp(), on = sub === 'g' ? 'sched' : sub === 'p' ? 'roster' : TABS.some(t => t[0] === pg) ? pg : 'more', i = TABS.findIndex(t => t[0] === on), un = A.notes.filter(n => !n.r).length;
  const [tg, setTg] = useState(null), at = tg == null ? i : tg, at0 = pg + sub, was = useRef(at0);
  /* הלוחית זזה מיד בלחיצה; המעבר אל משחק או שחקן: ui/motion.js */
  useEffect(() => { if (tg == null) return; const t = setTimeout(() => setTg(null), 700); return () => clearTimeout(t); }, [tg]);
  useLayoutEffect(() => { if (was.current === at0) return; was.current = at0; setTg(null); }, [at0]);
  return html`<div class="air-tb"><span class="pl" style=${{ transform: `translateX(${at * (isEn() ? 100 : -100)}%)` }} aria-hidden="true"></span>${TABS.map(([k, l, ic], j) => html`<button key=${k} class=${at === j ? 'on' : ''} aria-current=${on === k ? 'page' : undefined} onClick=${() => { setTg(j); A.navGo(k); }}><${Icon} n=${ic} s=${21}/><span>${l}</span>${k === 'more' && un ? html`<em class="num">${un}</em>` : null}</button>`)}</div>`;
}

/* ---------- שם או מספר שממלא בדיוק את רוחב הלוח ----------
   כל שורה (.wl) נמדדת ומקבלת את הגודל שממלא את הרוחב, עד max אחוזים מגובה המסך לכל השם */
const lines = (s, two) => { const w = s.split(' '); if (!two || w.length < 2 || w.length === 2 && /^[A-Z][a-z]?\.$/.test(w[1])) return [s]; let b = null; for (let i = 1; i < w.length; i++) { const l = [w.slice(0, i).join(' '), w.slice(i).join(' ')], m = Math.max(l[0].length, l[1].length); if (!b || m < b.m) b = { l, m }; } return b.l; };
/* גודל שכבר נמדד נשמר: בכניסה חוזרת לעמוד אין מדידות בזמן המעבר */
const FIT = new Map(), ready = () => !document.fonts || document.fonts.status === 'loaded';
/* trim: רווח שווה מעל ומתחת לשם לפי הצורה של האותיות עצמן. גוף האותיות במרחק קבוע מהשורות השכנות,
   ואות שבולטת (ל׳, ק׳, y) אף פעם לא נצמדת אליהן */
let CV = null;
const trimTo = (x, [bt, it, bb, ib]) => {
  const c = getComputedStyle(x), g = CV || (CV = document.createElement('canvas').getContext('2d')); g.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`;
  const m = g.measureText(x.textContent.trim()), body = g.measureText(isEn() ? 'H' : 'ה').actualBoundingBoxAscent, A = m.fontBoundingBoxAscent, De = m.fontBoundingBoxDescent;
  const up = Math.max(body + bt, m.actualBoundingBoxAscent + it), dn = Math.max(bb, m.actualBoundingBoxDescent + ib), lh = 2 * up - (A - De);
  x.style.lineHeight = lh.toFixed(1) + 'px'; x.style.marginBottom = (up + dn - lh).toFixed(1) + 'px';
};
function Wide({ s, two = true, max = 32, tag = 'h2', cls = '', kids, trim }) {
  const ref = useRef(null), L = kids ? null : lines(String(s || ''), two);
  useLayoutEffect(() => {
    const e = ref.current; if (!e) return; let W0 = 0;
    const f = () => { const W = e.clientWidth, a = [...e.querySelectorAll('.wl')]; if (!W) return; W0 = W; const cap = innerHeight * (Array.isArray(max) ? max[isLand() ? 1 : 0] : max) / 100 / a.length / .74; a.forEach(x => { const k = [document.documentElement.className.replace(/\b(scrolled|pull\S*|refreshing|ld-on)\b/g, '').trim(), tag, cls, W, cap, x.textContent].join('|'); if (FIT.has(k)) { [x.style.fontSize, x.style.lineHeight, x.style.marginBottom] = FIT.get(k); return; } x.style.fontSize = '100px'; const r = document.createRange(); r.selectNodeContents(x); const w = r.getBoundingClientRect().width; x.style.fontSize = Math.floor(Math.min(cap, 100 * W / Math.max(1, w)) * 10) / 10 + 'px'; if (trim) trimTo(x, trim); if (ready()) FIT.set(k, [x.style.fontSize, x.style.lineHeight, x.style.marginBottom]); }); };
    f(); try { if (!ready()) document.fonts.ready.then(f); } catch (x) { } addEventListener('resize', f); let ro = null; try { ro = new ResizeObserver(() => { if (e.clientWidth !== W0) f(); }); ro.observe(e); } catch (x) { }
    return () => { removeEventListener('resize', f); ro && ro.disconnect(); };
  }, [s, kids && kids.key, isEn()]);
  return html`<${tag} ref=${ref} class=${cx('wd', cls)}>${kids ? html`<span class="wl">${kids.v}</span>` : L.map((l, i) => html`<span class="wl" key=${i}>${l}${i < L.length - 1 ? ' ' : ''}</span>`)}<//>`;
}
const Pl = ({ p, no = true }) => { const [bad, setBad] = useState(false), u = !bad && cutOf(p); useEffect(() => setBad(false), [p[9]]); return u ? html`<div class="air-pl cu">${no ? html`<b class="no num" aria-hidden="true">${p[0]}</b>` : null}<img class="ph" src=${u} alt="" decoding="async" onError=${() => setBad(true)}/></div>` : html`<div class="air-pl"><${Photo} u=${p[6]} k=${p[9]} fallback=${no && p[0] !== '' ? html`<b class="nf num" aria-hidden="true">${p[0]}</b>` : ''}/></div>`; };

/* ---------- תמונות ---------- */
/* תמונת התקציר באיכות מלאה; כשאין כזו יוטיוב מחזיר תמונה אפורה קטנה – ואז האיכות הרגילה */
export function Still({ g }) {
  const id = ytId(g), [q, setQ] = useState('maxresdefault'), [tp, err] = usePhoto(DB.TP, 'team'), low = () => setQ(q === 'maxresdefault' ? 'hqdefault' : '');
  return html`<div class="air-im">${id && q ? html`<img src=${'https://i.ytimg.com/vi/' + id + '/' + q + '.jpg'} alt="" referrerPolicy="no-referrer" onError=${low} onLoad=${e => { if (e.target.naturalWidth < 200) low(); }}/>` : tp ? html`<img src=${tp} alt="" referrerPolicy="no-referrer" onError=${err}/>` : null}</div>`;
}
/* תמונת הקבוצה, מעל המיקום בטבלאות */
const Team = () => { const [tp, err] = usePhoto(DB.TP, 'team'); return tp ? html`<div class="tph"><img src=${tp} alt="" referrerPolicy="no-referrer" onError=${err}/></div>` : null; };
const Img = ({ u }) => { const [bad, setBad] = useState(!u); return html`<div class="air-im">${bad ? null : html`<img src=${u} alt="" referrerPolicy="no-referrer" onError=${() => setBad(true)}/>`}</div>`; };

/* ---------- בית: רצף שוטים ---------- */
/* השחקן המצטיין של המשחק האחרון, מהסטטיסטיקה הרשמית שלו (הכלל: stars). אין – המשחק האחרון ששמורה שלו */
export function useStar(ls) {
  const [el, setEl] = useState(null), k = ls && ls.id, got = el && el.k === k ? el : null;
  useEffect(() => { if (!ls) return; let on = true; const f = () => loadGs(ls).then(gs => { if (on) setEl(e => gs || !e || e.k !== k ? { k, gs } : e); }); f(); window.addEventListener('online', f); return () => { on = false; window.removeEventListener('online', f); }; }, [k]);
  if (!ls) return null;
  const of = (g, gs) => { const rows = stars(g, gs).filter(x => x.p); return rows.length ? { g, rows, own: g === ls } : null; }, own = of(ls, (got && got.gs) || doneGs(ls)); if (own || !got) return own;
  for (const g of played()) { const x = of(g, doneGs(g)); if (x) return x; }
  return null;
}
function Ticks({ n }) {
  const [i, setI] = useState(0);
  useEffect(() => { const f = () => { const h = document.querySelector('.air-s'); if (h) setI(Math.min(n - 1, Math.round(scrollY / h.offsetHeight))); }; f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, [n]);
  return html`<div class="air-tk" aria-hidden="true">${Array.from({ length: n }, (_, k) => html`<i key=${k} class=${k === i ? 'on' : ''}></i>`)}</div>`;
}
/* הגלילה בבית: כל החלקה, גם הקטנה ביותר, מעבירה בדיוק חלק אחד. העמוד הולך עם האצבע, ובשחרור ממשיך עד הסוף; אף פעם לא נעצרים באמצע.
   חלק שגבוה מהמסך (טלפון נמוך מאוד) מקבל שתי עצירות: ראשו וסופו. */
/* החלק שממנו יצאו לעמוד אחר: "חזרה" מחזירה בדיוק אליו */
const LEFT = { c: '', end: false };
function usePager(ref, ready, back) {
  const want = useRef(back && LEFT.c ? { ...LEFT, till: performance.now() + 2500 } : null);
  useLayoutEffect(() => {
    const el = ref.current, main = el && el.closest('main'); if (!main) return;
    const max = () => document.documentElement.scrollHeight - innerHeight, set = y => window.scrollTo({ top: y, behavior: 'instant' });
    const stops = () => { const m = max(), nav = document.getElementById('nav'), hd = document.getElementById('hd'), hh = hd ? hd.offsetHeight : 0, view = innerHeight - (nav ? nav.offsetHeight : 0) - hh, o = []; [...el.querySelectorAll(':scope > .air-s')].forEach(x => { const t = x.getBoundingClientRect().top + scrollY - hh; o.push(t); if (x.offsetHeight > view + 8) o.push(t + x.offsetHeight - view); }); o.push(m); return o.map(y => Math.max(0, Math.min(m, Math.round(y)))).sort((a, b) => a - b).filter((y, i, a) => !i || y - a[i - 1] > 8); };
    const near = S => S.reduce((b, y, i) => Math.abs(y - scrollY) < Math.abs(S[b] - scrollY) ? i : b, 0);
    const top = x => x.getBoundingClientRect().top + scrollY - (document.getElementById('hd') || { offsetHeight: 0 }).offsetHeight;
    /* עד שהתוכן והכותרת מתייצבים (או עד הנגיעה הראשונה) נשארים צמודים לחלק הזה */
    const goal = () => { const w = want.current, x = w && el.querySelector(':scope > .' + w.c); if (!x || performance.now() > w.till) { want.current = null; return -1; } const y = top(x), i = S.reduce((b, v, k) => Math.abs(v - y) < Math.abs(S[b] - y) ? k : b, 0); return w.end && S[i + 1] < y + x.offsetHeight ? i + 1 : i; };
    let S = stops(), at = near(S), raf = 0, st = null, moved = false, lastW = 0; { const g = goal(); if (g >= 0) { at = g; set(S[at]); } }
    const go = i => {
      cancelAnimationFrame(raf); at = Math.max(0, Math.min(S.length - 1, i)); const a = scrollY, b = S[at]; if (Math.abs(b - a) < 1 || still()) { raf = 0; set(b); return; }
      const t0 = performance.now(), T = 220 + 160 * Math.min(1, Math.abs(b - a) / innerHeight), f = t => { const p = Math.min(1, Math.max(0, (t - t0) / T)); set(a + (b - a) * (1 - Math.pow(1 - p, 3))); raf = p < 1 ? requestAnimationFrame(f) : 0; }; raf = requestAnimationFrame(f);
    };
    const sync = () => { const run = !!raf, n = S.length; S = stops(); if (!run && !(st && st.on) || n !== S.length) at = n === S.length ? at : near(S); at = Math.min(at, S.length - 1); };
    const start = e => { moved = false; want.current = null; if (e.touches.length !== 1) { if (st) { st = null; go(at); } return; } sync(); if (!raf) at = near(S); cancelAnimationFrame(raf); const t = e.touches[0]; st = { x: t.clientX, y: t.clientY, y0: scrollY, run: !!raf, on: false, h: [[e.timeStamp, t.clientY]] }; raf = 0; };
    const move = e => {
      if (!st) return; const t = e.touches[0], dy = t.clientY - st.y, dx = t.clientX - st.x;
      if (!st.on) { if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { const r = st.run; st = null; if (r) go(at); return; } if (Math.abs(dy) < 6) return; if (dy > 0 && scrollY <= 0) { st = null; return; } /* משיכה לרענון */ st.on = moved = true; }
      if (e.cancelable) e.preventDefault(); st.h.push([e.timeStamp, t.clientY]); while (st.h.length > 2 && e.timeStamp - st.h[0][0] > 100) st.h.shift();
      set(Math.max(S[Math.max(0, at - 1)], Math.min(S[Math.min(S.length - 1, at + 1)], st.y0 - dy)));
    };
    /* הכיוון קובע, לא המרחק. רק מי שהחזיר את האצבע לכיוון ההפוך נשאר במקום */
    const end = () => { const s = st; st = null; if (!s) return; if (!s.on) { if (s.run) go(at); return; } const a = s.h[0], b = s.h[s.h.length - 1], d = s.y - b[1], v = (a[1] - b[1]) / Math.max(1, b[0] - a[0]); go(Math.abs(d) < 6 || v * d < 0 && Math.abs(v) > .15 ? at : at + Math.sign(d)); };
    const click = e => { if (moved) { moved = false; e.preventDefault(); e.stopPropagation(); return; } const x = e.target.closest('.air-s'); if (x) { LEFT.c = x.classList[1]; LEFT.end = scrollY > top(x) + 8; } };
    const wheel = e => { if (e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; e.preventDefault(); want.current = null; const gap = e.timeStamp - lastW; lastW = e.timeStamp; if (raf || gap < 90) return; sync(); go(near(S) + Math.sign(e.deltaY)); };
    const key = e => { const d = { ArrowDown: 1, PageDown: 1, ' ': e.shiftKey ? -1 : 1, ArrowUp: -1, PageUp: -1 }[e.key]; if (!d || e.target !== document.body) return; e.preventDefault(); want.current = null; if (raf) return; sync(); go(near(S) + d); };
    /* המסך או תוכן העמוד שינו גובה: נשארים על אותו חלק */
    const fit = () => { if (st && st.on || raf) return; const k = S.length, i = at; S = stops(); const g = goal(); at = g >= 0 ? g : S.length === k ? i : near(S); if (Math.abs(S[at] - scrollY) > 1) set(S[at]); };
    main.addEventListener('touchstart', start, { passive: true }); main.addEventListener('touchmove', move, { passive: false }); main.addEventListener('touchend', end); main.addEventListener('touchcancel', end); main.addEventListener('click', click, true); main.addEventListener('wheel', wheel, { passive: false }); addEventListener('keydown', key);
    let ro = null; try { ro = new ResizeObserver(fit); ro.observe(el); } catch (e) { } addEventListener('resize', fit);
    return () => { cancelAnimationFrame(raf); ro && ro.disconnect(); removeEventListener('resize', fit); removeEventListener('keydown', key); main.removeEventListener('touchstart', start); main.removeEventListener('touchmove', move); main.removeEventListener('touchend', end); main.removeEventListener('touchcancel', end); main.removeEventListener('click', click, true); main.removeEventListener('wheel', wheel); };
  }, [ready]);
}
/* לוח התוצאה בלייב: אריח לכל קבוצה (הפועל באדום), ובאמצע הרבע, השעון ופס לכל רבע שמתמלא עם הזמן */
/* בלייב, במקום תמונת השחקן: לוחות אלכסוניים שמתהפכים בגל משחור לאדום, מהצד של הפועל; כל סמל מעל אריח התוצאה שלו. נעצר כשהחלק לא על המסך */
const SLATS = 16;
function Stage({ L, o }) {
  const el = useSeen(), right = !!L.jh !== isEn();
  const cr = n => html`<span class="c"><${Crest} n=${n} s=${112}/></span>`;
  return html`<div class="stg-l" ref=${el}><div class="slt" aria-hidden="true">${Array.from({ length: SLATS }, (_, i) => { const k = right ? SLATS - 1 - i : i; return html`<i key=${i} class=${k < SLATS / 2 ? 'h' : ''} style=${{ '--k': k }}></i>`; })}</div>
    <${Wide} cls="hl" two=${false} max=${innerHeight < 800 ? 7 : 10} s=${t('הפועל לייב')}/><div class="vs">${cr(L.jh ? ME : o)}<b>VS</b>${cr(L.jh ? o : ME)}</div></div>`;
}
/* הפס שמעל שם היריבה: תאריך • שעה • מפעל ושלב, תמיד בשורה אחת – טקסט ארוך מוקטן לרוחב המסך */
function LiveInfo({ g }) {
  const ref = useRef(null), c = compLabel(g);
  useLayoutEffect(() => {
    const e = ref.current, f = () => { e.style.fontSize = ''; const k = (e.parentNode.clientWidth - 24) / e.offsetWidth; if (k < 1) e.style.fontSize = Math.floor(parseFloat(getComputedStyle(e).fontSize) * k * 10) / 10 + 'px'; };
    f(); document.fonts.ready.then(() => { if (ref.current) f(); }); addEventListener('resize', f); return () => removeEventListener('resize', f);
  }, [c, g.t, isEn()]);
  return html`<div class="lv-in"><div ref=${ref}><span class="num">${fmt.dmy(g.t)}</span><i>•</i>${g.tbd ? null : html`<span class="num">${fmt.time(g.t)}</span><i>•</i>`}<span>${c}</span></div></div>`;
}
function Board({ L }) {
  const on = L.status === 'live', side = j => html`<span class=${j ? 'j' : ''}><span class="pts">${j === !!L.jh ? L.hs : L.as}</span></span>`;
  return html`<div class="cn bd"><div class="lk-sc num">${side(!!L.jh)}
    <div class="tm"><i class=${on && L.clock ? '' : 'w'}>${on ? L.st : 'ממתינים לשריקת הפתיחה'}</i>${on && L.clock ? html`<b class="ltr">${L.clock}</b>` : null}<u aria-hidden="true">${periods(L).map((v, k) => html`<em key=${k}><s style=${{ width: v * 100 + '%' }}></s></em>`)}</u></div>
    ${side(!L.jh)}</div></div>`;
}
/* גוף מלמעלה, בליטה מלמעלה, גוף מלמטה, בליטה מלמטה */
const TRIM = [12, 6, 16, 8];
export function Home() {
  const A = useApp(), now = useNow(15000), [vid, setVid] = useState(null), up = demoFirst(nextOf(now), A.live), nx = up[0], ls = DB.F.filter(f => f.r).sort((a, b) => b.t - a.t)[0], pd = DB.F.filter(f => isPend(f, now)).sort((a, b) => b.t - a.t)[0];
  const L = A.live && nx && A.live.app === nx.id && (A.live.status !== 'pre' || now >= nx.t) && A.live.status !== 'end' ? A.live : null, star = useStar(ls);
  const top = useMemo(() => season('all').pl.sort((a, b) => b.avg.pts - a.avg.pts).slice(0, 5), [ls && ls.id, DB.PL.length]), face = top.length ? top[Math.floor(now / D) % top.length].p : DB.PL[0];
  const li = DB.LG.findIndex(r => r.n === ME), lg = DB.LG[li], eg = DB.EC.find(([, t]) => t.some(r => r[0] === ME)), ei = eg ? eg[1].findIndex(r => r[0] === ME) : -1, ec = ei >= 0 ? eg[1][ei] : null;
  const last = played().slice(0, 10).reverse(), mx = Math.max(1, ...last.map(f => Math.abs(f.r[0] - f.r[1]))), NW = isEn() ? DB.NEWS.filter(n => !hasHeb(n.t)) : DB.NEWS;
  const box = useRef(null); usePager(box, !!(nx || ls), A.returning());
  if (!nx && !ls) return html`<${Empty} title=${'עונת ' + SEASON} sub="משחקי העונה עוד לא נטענו לאפליקציה."/>`;
  const c = nx && count(nx.t, now), rank = (i, l, w, ls2, x) => html`<button class="rk" onClick=${() => A.go('stand', x)}><b class="num">${i + 1}</b><span><${Wide} cls="in" tag="em" two=${false} max=${5} s=${t(l)}/><i class="num">${w} נצ׳ · ${ls2} הפ׳</i></span></button>`;
  const S = [
    nx && html`<section key="nx" class="air-s nx">${L ? html`<${Stage} L=${L} o=${nx.o}/>` : face ? html`<${Pl} p=${face} no=${false}/>` : null}
      ${L ? null : html`<div class="cn"><b class="num ltr">${c.v}</b><i>${c.l}</i></div>`}${L ? null : html`<span class="cr" style=${{ '--pl': (CREST_PAD[nx.o] || [0])[0], '--pr': (CREST_PAD[nx.o] || [0, 0])[1] }}><b>VS</b><${Crest} n=${nx.o} s=${132}/></span>`}
      ${L ? html`<${LiveInfo} g=${nx}/>` : null}
      <div class="pn"><p class="k">${L ? nx.h ? 'הפועל ירושלים מארחת את' : 'הפועל ירושלים מתארחת אצל' : nx.h ? 'הפועל מארחת את' : 'הפועל מתארחת אצל'}</p><${Wide} cls="tn" two=${false} max=${[8.5, 17]} trim=${TRIM} s=${teamName(nx.o)}/>
        ${/* בלייב: מי נגד מי, התוצאה והזמן, הרבעים. התאריך, השעה והמפעל – בפס שמעל */ L ? html`<${Board} L=${L}/><${Quarters} L=${L} g=${nx}/>`
      : html`<div class="sp r">${fdLong(nx)}</div><div class="sp">${where(nx)}</div><div class="sp">${compLabel(nx)}</div>`}<${Acts} g=${nx} L=${L} finalOf=${finalOf}/></div></section>`,
    ls && html`<section key="ls" class="air-s ls"><${Still} g=${ls}/>${ytId(ls) ? html`<button class="play" onClick=${() => setVid(ls)} aria-label="לתקציר המשחק"><${Icon} n="play" s=${34}/></button>` : null}
      <div class="pn"><p class="k">${won(ls) ? 'ניצחון' : 'הפסד'} · ${fmt.wd(ls.t)} ${fmt.dm(ls.t)}</p><${Wide} cls="in num sc" tag="div" max=${[14, 25]} kids=${{ key: ls.id, v: html`<${Score} r=${ls.r} h=${ls.h}/>` }}/><div class="op"><${Crest} n=${ls.o} s=${46}/><${Wide} cls="in" two=${false} max=${[5.6, 9]} s=${t(ls.h ? 'מול' : 'אצל') + ' ' + teamName(ls.o)}/></div>
        ${star && star.own ? html`<ul>${star.rows.slice(0, 3).map(({ w, p, pir }) => html`<li key=${p[7]} ...${tap(() => A.openPlayer(p))}><b>${p[1]}</b><span class="num">${pir == null ? null : html`<bdi class="ltr">PIR ${pir}</bdi> · `}${w[4]} נק׳ · ${w[5]} ריב׳${pir == null ? ' · ' + w[6] + ' אס׳' : ''}</span></li>`)}</ul>` : html`<div class="sp">${compLabel(ls)}</div>`}
        ${pd && pd.t > ls.t ? html`<div class="sp">${pd.o}: ממתין לתוצאה</div>` : null}<${Acts} g=${ls} kind="prev" finalOf=${finalOf}/></div></section>`,
    star && html`<section key="st" class="air-s pr" ...${tap(() => A.openPlayer(star.rows[0].p))}><${Pl} p=${star.rows[0].p}/>
      <div class="pn"><p class="k">השחקן המצטיין · ${star.g.h ? 'מול' : 'אצל'} ${star.g.o} · ${fmt.dm(star.g.t)}</p><${Name} p=${star.rows[0].p}/><${Nums} a=${[...(star.rows[0].pir == null ? [] : [['PIR', star.rows[0].pir]]), ['נקודות', star.rows[0].w[4]], ['ריבאונדים', star.rows[0].w[5]], ['אסיסטים', star.rows[0].w[6]], ...(star.rows[0].pir == null ? [['חטיפות', star.rows[0].w[7]]] : [])]}/></div></section>`,
    (lg || ec) && html`<section key="rk" class="air-s rks"><${Team}/>${lg ? rank(li, 'ליגת ווינר', lg.w, lg.l, 'league') : null}${ec ? rank(ei, 'יורוקאפ', ec[1], ec[2], 'euro') : null}
      ${last.length > 2 ? html`<div class="fm"><p>הפרש הנקודות במשחקים האחרונים</p><div>${last.map(f => { const d = f.r[0] - f.r[1]; return html`<span key=${f.id} class=${d > 0 ? 'w' : 'l'}><b class="num ltr">${d > 0 ? '+' : '−'}${Math.abs(d)}</b><i style=${{ height: 8 + Math.abs(d) / mx * 78 + 'px' }}></i><${Crest} n=${f.o} s=${22}/></span>`; })}</div></div>` : null}</section>`,
    NW.length > 0 && html`<section key="nw" class="air-s nw"><${Img} u=${NW[0].i}/><div class="pn"><p class="k">חדשות המועדון</p><a href=${NW[0].u} target="_blank" rel="noopener noreferrer"><h2>${NW[0].t}</h2></a>
      <ul>${NW.slice(1, 9).map((n, i) => html`<li key=${n.u || n.t} class=${i > 2 ? 'w-only' : undefined}><a href=${n.u} target="_blank" rel="noopener noreferrer">${n.t}</a></li>`)}</ul><button class="mr" onClick=${() => A.go('news')}>לכל החדשות</button></div></section>`,
    up.length > 1 && html`<section key="up" class="air-s up"><${Wide} cls="in" max=${10} two=${false} s=${t('בהמשך')}/><div>${up.slice(1, 9).map((f, i) => html`<${Row} key=${f.id} f=${f} now=${now} mid cls=${i > 4 ? 'w-only' : ''} open=${() => A.openGame(f)}/>`)}</div><button class="mr" onClick=${() => A.go('sched')}>לכל המשחקים</button></section>`].filter(Boolean);
  return html`<div class="air-home" ref=${box}>${S}<${Ticks} n=${S.length}/>${vid ? html`<${VideoPop} id=${ytId(vid)} title=${vid.h ? ME + ' – ' + vid.o : vid.o + ' – ' + ME} onClose=${() => setVid(null)}/>` : null}</div>`;
}
/* השם המלא בשורה אחת, ברוחב של שורת הסטטיסטיקה שמתחתיו */
const Name = ({ p }) => html`<${Wide} cls="fnm" two=${false} max=${[16, 24]} s=${split(p[1]).filter(Boolean).join(' ')}/>`;
const Nums = ({ a }) => html`<div class="air-nm">${a.map(([l, v]) => html`<div key=${l}><b class="num ltr">${v}</b><i>${l}</i></div>`)}</div>`;

/* ---------- משחקים: כל העונה על ציר אחד, נפתח על "עכשיו" ---------- */
/* שתי שורות קבועות: בית או חוץ והמפעל, ומתחת השלב והמחזור. כך כל השורות באותו גובה */
const meta = f => { const l = compLabel(f), m = l.match(/^(.*?)(?: – |, )(.*)$/); return html`<i>${f.h ? 'בית' : 'חוץ'} · ${m ? m[1] : l}</i>${m ? html`<i class="m2">${m[2]}</i>` : null}`; };
/* שם ארוך מדי לשורה אחת קריאה יורד לשתי שורות ולא מתכווץ */
const rowFit = n => Math.max(19, parseInt(fit1(n, Math.min(150, innerWidth - 252), 31))) + 'px';
const Row = ({ f, open, now, lv, big, mid, cls }) => html`<div class=${cx('air-g', cls, f.h ? 'h' : 'a', big && 'big', f.r && 'done')} ...${tap(open)}><span class="d"><b class="num">${fmt.day(f.t)}</b><i>${fmt.wd(f.t)}</i></span><${Crest} n=${f.o} s=${big ? 56 : mid ? 40 : 34}/><span class="m"><b style=${{ fontSize: mid ? fit1(f.o, Math.min(158, innerWidth - 244), 38) : big && !isEn() ? fit1(f.o, Math.min(150, innerWidth - 250), 46) : big ? fitK(f.o, 120, 46) : rowFit(f.o) }}>${f.o}</b>${meta(f)}</span><${End} g=${f} lv=${lv} now=${now}/></div>`;
const MEM = { fl: 'all', y: 0, k: 'league', p: 0, sf: false };
export function Sched() {
  const A = useApp(), now = useNow(30000), [fl, setFl0] = useState(MEM.fl), [vw, setVw] = useView(), nr = useRef(null), setFl = k => { MEM.fl = k; setFl0(k); }, done = useRef(false);
  const LV = A.live && A.live.status === 'live' && A.live.r ? A.live : null, ls = DB.F.filter(f => fl === 'all' || f.c === fl).sort((a, b) => a.t - b.t), nx = ls.find(f => !f.r && !isPend(f, now)), monthOf = t => fmt.month(t) + ' ' + fmt.dmy(t).slice(-4);
  const jump = () => { if (vw === 'cal') { window.scrollTo(0, 0); return true; } const e = nr.current; if (e && e.offsetHeight) { const hd = document.querySelector('.air-sc h2'), lim = (parseFloat(getComputedStyle(hd).top) || 0) + hd.offsetHeight, y = e.getBoundingClientRect().top + scrollY - innerHeight * .34, G = [...document.querySelectorAll('.air-sc .air-g')].map(x => x.getBoundingClientRect().top + scrollY - lim); window.scrollTo(0, G.reduce((b, v) => Math.abs(v - y) < Math.abs(b - y) ? v : b, G[0])); return true; } window.scrollTo(0, 0); return false; };
  useEffect(() => { const y = A.returning() && MEM.y; MEM.y = 0; let n = 0; const go = () => { if (done.current) return true; if (y && document.body.scrollHeight > y) { window.scrollTo(0, y); return done.current = true; } if (!jump()) return false; /* השמות והגופן מתייצבים רגע אחרי הפתיחה; מי שכבר גולל נשאר במקומו */ let mv = false; const hit = () => { mv = true; }; ['touchstart', 'wheel', 'keydown'].forEach(k => addEventListener(k, hit, { once: true, passive: true })); setTimeout(() => { if (!mv && document.querySelector('.air-sc')) jump(); ['touchstart', 'wheel', 'keydown'].forEach(k => removeEventListener(k, hit)); }, 200); return done.current = true; }; if (go()) return; const t = setInterval(() => { if (go() || ++n > 20) clearInterval(t); }, 150); return () => clearInterval(t); }, []);
  const was = useRef(fl); useEffect(() => { if (was.current !== fl) { was.current = fl; jump(); } }, [fl]); const wv = useRef(vw); useEffect(() => { if (wv.current !== vw) { wv.current = vw; jump(); } }, [vw]);
  const open = f => { MEM.y = scrollY; A.openGame(f); };
  return html`<div class="air-sc"><${ViewBtn} view=${vw} setView=${setVw}/><${HeaderSlot}><${Chips} items=${[['all', 'הכל'], ...Object.keys(COMPS).filter(k => DB.F.some(f => f.c === k)).map(k => [k, CN[k] || COMPS[k]])]} val=${fl} set=${setFl} label="מפעל"/><//>
    ${!ls.length ? html`<${Empty} title=${'עונת ' + SEASON} sub="לוח המשחקים עוד לא נטען לאפליקציה."/>` : vw === 'cal' ? html`<${Calendar} ls=${ls} nx=${nx} lv=${f => LV && LV.app === f.id ? LV : null} now=${now} open=${open}/>` : months(ls, monthOf).map(([m, a]) => { const r = a.filter(f => f.r), w = r.filter(won).length; return html`<section key=${m}><h2><span>${m}</span>${r.length ? html`<i class="num">${w} נצ׳ · ${r.length - w} הפ׳</i>` : null}</h2>
      ${a.map(f => html`${f === nx ? html`<div key="now" ref=${nr} class="air-now"><span>עכשיו</span></div>` : null}<${Row} key=${f.id} f=${f} now=${now} big=${f === nx} lv=${LV && LV.app === f.id ? LV : null} open=${() => open(f)}/>`)}</section>`; })}</div>`;
}

/* ---------- טבלאות: הרקע של כל שורה הוא פס באורך אחוז הניצחונות ---------- */
export function Stand({ arg }) {
  const S = useStand(arg);
  /* הכפתורים מחוץ לתוכן שמתחלף: רק הטבלאות נכנסות מחדש, והכותרת נשארת במקום */
  return html`<${React.Fragment}>${S.bar}<div class=${cx('air-st', 'tbs')} key=${S.k}><${Full} S=${S}/>${S.foot}</div><//>`;
}

/* ---------- סגל: הצגת שחקנים, אחד בכל מסך ---------- */
/* bare: בעמוד השחקן השם כבר בכותרת */
const Slide = ({ p, s, bare }) => { const x = s.pl.find(y => y.p === p), ag = ageOf(p[5]); return html`<${Pl} p=${p}/><div class="pn"><p class="k">${[p[2], p[3] && p[3] + ' מ׳', p[4], ag ? 'גיל ' + ag : ''].filter(Boolean).join(' · ')}</p>${bare ? null : html`<${Name} p=${p}/>`}${x ? html`<${Nums} a=${[['נקודות', f1(x.avg.pts)], ['ריבאונדים', f1(x.avg.reb)], ['אסיסטים', f1(x.avg.ast)], ['דקות', f1(x.avg.min)]]}/>` : null}</div>`; };
export function Squad() {
  const A = useApp(), sc = useRef(null), rl = useRef(null), [i, setI] = useState(MEM.p), s = useMemo(() => season('all'), [DB.PL.length, DB.F.filter(f => f.r).length]), n = DB.PL.length, [sf, setSf0] = useState(MEM.sf), setSf = v => { MEM.sf = v; setSf0(v); };
  const to = (k, smooth) => { const e = sc.current && sc.current.children[k]; if (e) sc.current.scrollTo({ left: e.offsetLeft - sc.current.children[0].offsetLeft, behavior: smooth ? 'smooth' : 'instant' }); };
  useEffect(() => { if (MEM.p) to(MEM.p); }, [n > 0, sf]);
  useEffect(() => { MEM.p = i; const e = rl.current && rl.current.children[i]; if (e) rl.current.scrollTo({ left: e.offsetLeft - rl.current.clientWidth / 2 + e.offsetWidth / 2, behavior: 'smooth' }); }, [i, sf]);
  if (!n && DB.ok) return html`<${Empty} title=${'עונת ' + SEASON} sub="הסגל עוד לא נטען לאפליקציה."><${ExtLink} href=${LINKS.club + '/team'}>הסגל באתר הרשמי<//><//>`;
  const tabs = html`<div class="tb" role="tablist" aria-label="סגל">${[[false, 'שחקנים'], [true, 'צוות']].map(([v, l]) => html`<button key=${l} role="tab" aria-selected=${String(sf === v)} class=${sf === v ? 'on' : ''} onClick=${() => setSf(v)}>${l}</button>`)}</div>`;
  /* שחקנים / צוות והמספרים מחוברים לכותרת, כמו הסינון בשאר העמודים */
  const bar = html`<${HeaderSlot}>${tabs}${sf ? null : html`<div class="rl" ref=${rl} style=${{ '--n': n > 10 ? Math.ceil(n / 2) : n }}>${DB.PL.map((p, j) => html`<button key=${p[0] + p[1]} class=${cx('num', j === i && 'on')} onClick=${() => to(j, 1)} aria-label=${p[1]}>${p[0]}</button>`)}</div>`}<//>`;
  if (sf) return html`<div class="air-sq">${bar}<section class="air-s sf"><div><h2>צוות האימון</h2>${DB.ST.map((x, j) => html`<p key=${j}><b>${x[1]}</b><i>${x[0]}</i></p>`)}${DB.OF.length ? html`<h2>בעלי תפקידים</h2>${DB.OF.map((x, j) => html`<p key=${j}><b>${x[1]}</b><i>${x[0]}</i></p>`)}` : null}</div></section></div>`;
  return html`<div class="air-sq">${bar}
    <div class="sl" ref=${sc} onScroll=${e => { const w = e.currentTarget.clientWidth; if (w) setI(Math.min(n - 1, Math.round(Math.abs(e.currentTarget.scrollLeft) / w))); }}>
      ${DB.PL.map(p => html`<section key=${p[0] + p[1]} class="air-s pr" aria-label=${p[1]} ...${tap(() => A.openPlayer(p))}><${Slide} p=${p} s=${s}/></section>`)}</div></div>`;
}
export const PlayerHero = ({ p }) => { const s = useMemo(() => season('all'), [p[7]]); return html`<section class="air-s pr one"><${Slide} p=${p} s=${s} bare/></section>`; };

/* ---------- עמוד משחק ---------- */
export function GameHero({ g, L }) {
  const now = useNow(15000), hm = g.h ? ME : g.o, aw = g.h ? g.o : ME, s = L ? [L.hs, L.as] : g.r ? (g.h ? g.r : [g.r[1], g.r[0]]) : null, c = count(g.t, now);
  return html`<section class="air-gh">${[hm, aw].map((n, i) => html`<div key=${i} class=${cx('tm', n === ME && 'me', s && s[i] < s[1 - i] && 'lo')}><${Crest} n=${n} s=${58}/><b style=${{ fontSize: fitK(n, s ? 160 : 230, 54) }}>${n}</b>${s ? html`<strong class=${cx('num', L && 'pts')}>${s[i]}</strong>` : null}</div>`)}
    <div class="in">${L ? html`<p><span class="live-pill">לייב</span> ${liveCap(L)}</p>` : !g.r && !isPend(g, now) ? html`<div class="gc"><i>${c.l}</i>${c.v}</div>` : null}<p><b>${fdLong(g)}</b></p><p>${where(g)}</p><${Quarters} L=${L} g=${g}/><${Acts} g=${g} L=${L} kind=${g.r ? 'prev' : 'next'} finalOf=${finalOf} go=${false}/></div></section>`;
}
export const AirStats = ({ s }) => html`<section class="air-ss"><b class="num ltr">${isEn() ? s.w : s.l}<i>–</i>${isEn() ? s.l : s.w}</b><p>ניצחונות והפסדים · <span class="ltr num">${s.pct}%</span></p></section>`;

/* ---------- מדריך הערוצים, במקום עמוד "עוד": כל שורה מספרת מה יש בפנים ---------- */
export function Guide() {
  const A = useApp(), s = season('all'), nc = played().filter(ytId).length, NW = isEn() ? DB.NEWS.filter(n => !hasHeb(n.t)) : DB.NEWS, un = A.notes.filter(n => !n.r).length;
  /* רק מה שאין בפס הניווט */
  const lv = played().find(ytId), sub = { stats: 'המאזן, הממוצעים והמובילים', clips: nc + ' סרטונים', news: NW[0] ? NW[0].t : '' }, art = { stats: html`<strong class="num ltr">${isEn() ? s.w + '–' + s.l : s.l + '–' + s.w}</strong>`, clips: lv && html`<${Still} g=${lv}/>`, news: DB.NEWS.length > 0 && html`<${Img} u=${(NW[0] || DB.NEWS[0]).i}/>` };
  return html`<div class="air-gd"><div class="ch">${CH.map(([k, l]) => html`<button key=${k} class=${k} onClick=${() => A.go(k)}><span class="im">${art[k]}</span><${Wide} cls="in" tag="b" two=${false} max=${k === 'stats' ? 8 : 5.5} s=${t(l)}/><i>${sub[k]}</i></button>`)}</div>
    <div class="ot"><button class="abt" onClick=${() => A.go('about')}><b>אודות המועדון</b><span>${TITLES.map(x => html`<${Trophy} key=${x[0]} k=${x[0]} h=${30}/>`)}</span></button>${[['הכרטיסים שלי', 'qr', () => A.go('mytix')], ['כרטיסים', 'tix', () => A.go('tix')], ['חנות', 'bag', () => A.go('shop')], ['מנוי', 'card', () => A.go('mem')], ['התראות', 'bell', A.openDrawer, un], ['הגדרות', 'cog', A.openSettings]].map(([l, ic, fn, n]) => html`<button key=${l} onClick=${fn}><${Icon} n=${ic} s=${22}/>${l}${n ? html`<em class="num">${n}</em>` : null}</button>`)}</div></div>`;
}
