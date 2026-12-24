/* עיצוב "שידור": האפליקציה כשידור טלוויזיה. אין כותרת, אין לשוניות ואין כרטיסים: "ערוצים" שעוברים ביניהם בפס שלמטה,
   מסך הבית הוא רצף שוטים על כל המסך, כל המשחקים על ציר אחד, והסגל הוא הצגת שחקנים. העיצוב עצמו ב-css/air.css */
import { useEffect, useLayoutEffect, useRef, useMemo } from '../ui/html.js';
import { html, useState, cx, useApp, Icon, Crest, Photo, usePhoto, ME, DB, compLabel, won, isPend, D, fmt, fdLong, two, left, count, liveCap, Score, Bell, End, Acts, Quarters, where, months, split, name, tap, stop, isEn, venueName } from './looks/common.js';
import { useNow, Chips, HeaderSlot, Empty, Src, ExtLink, VideoPop } from '../ui/kit.js';
import { hasHeb, teamName, t } from '../core/i18n.js';
import { COMPS, CN, LINKS } from '../data/constants.js';
import { gsOf } from '../data/store.js';
import { pastEl } from '../data/live.js';
import { ytId } from '../data/media.js';
import { season, played, f1 } from '../data/season.js';
import { SEASON } from '../core/env.js';
import { useStand, Full } from './worlds/base.js';
import { finalOf } from './home.js';
import { useView, ViewBar, Calendar } from './looks/cal.js';
import { Bracket, hasBracket } from './standings.js';

const CH = [['stats', 'סטטיסטיקה'], ['clips', 'תקצירים'], ['news', 'חדשות']];
/* קרנטינה צרה: fitK – המילה הארוכה נכנסת לרוחב w והשם כולו בשתי שורות לכל היותר; fit1 – שורה אחת */
/* לפי השם שמוצג בפועל */
/* האות רחבה יותר בכל המראות חוץ מ"שידור" המקורי; הקצה האלכסוני של המעבר בין העמודים שייך ל"שידור" ול"פריים טיים" */
const has = k => document.documentElement.classList.contains(k), wd = () => ['prime', 'three', 'mono', 'studio'].some(has) ? 1.1 : 1;
const len = n => teamName(n).length, fitK = (n, w, max) => Math.floor(Math.min(max, w / (Math.max(...teamName(n).split(' ').map(x => x.length)) * .43 * wd()), 1.3 * w / (len(n) * .3 * wd()))) + 'px';
const fit1 = (n, w, max) => Math.floor(Math.min(max, w / (len(n) * .3 * wd()))) + 'px', vh = (s, v) => `min(${s}, ${v}vh)`;
const ageOf = b => { const m = /^(\d+)\/(\d+)\/(\d{4})$/.exec(b || ''); return m ? Math.floor((Date.now() - Date.UTC(+m[3], m[2] - 1, +m[1])) / (365.25 * D)) : 0; };
const nextOf = now => DB.F.filter(f => !f.r && !isPend(f, now)).sort((a, b) => a.t - b.t);
const liveScore = L => html`<${Score} r=${[L.jh ? L.hs : L.as, L.jh ? L.as : L.hs]} h=${L.jh}/>`;

/* ---------- פס הערוצים: חמישה ערוצים גלויים ולוחית אדומה שמחליקה לערוץ הפתוח. בלייב נוספת מעליו שורת תוצאה ---------- */
const TABS = [['home', 'בית', 'home'], ['sched', 'משחקים', 'cal'], ['stand', 'טבלאות', 'table'], ['roster', 'סגל', 'users'], ['more', 'עוד', 'more']];
/* מעבר בין עמודים: פאנל אדום מכסה את המסך, העמוד מתחלף מתחתיו, והפאנל ממשיך באותו כיוון – לפי הסדר בפס הניווט */
const ORD = ['home', 'sched', 'stand', 'roster', 'more', 'stats', 'clips', 'news', 'mytix'], still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let WP = null;
export function wipe(fn, to, from) {
  if (still() || document.hidden || !document.body.animate) return fn();
  const nm = name((TABS.concat(CH).find(x => x[0] === to) || ['', to === 'mytix' ? 'הכרטיסים שלי' : ''])[1]);
  if (WP && !WP.open) { WP.fn = fn; WP.tx.textContent = nm; return; }
  if (WP) { WP.el.remove(); WP = null; }
  const el = document.createElement('div'), [a, b, tx] = ['i', 'i', 'span'].map(t => el.appendChild(document.createElement(t))), dir = (ORD.indexOf(to) >= ORD.indexOf(from) ? -1 : 1) * (isEn() ? -1 : 1);
  el.className = 'air-wipe'; el.setAttribute('aria-hidden', 'true'); tx.textContent = nm; document.body.appendChild(el);
  const sk = ['three', 'mono', 'studio'].some(has) ? '' : ' skewX(-12deg)', x = p => `translateX(${p}%)${sk}`, o = (duration, delay, easing) => ({ duration, delay, easing, fill: 'both' }), IN = 'cubic-bezier(.3, 0, .15, 1)', OUT = 'cubic-bezier(.6, 0, .4, 1)', W = WP = { el, tx, fn };
  a.animate([{ transform: x(dir * 105) }, { transform: x(0) }], o(230, 0, IN)); b.animate([{ transform: x(dir * 105) }, { transform: x(0) }], o(230, 50, IN));
  tx.animate([{ opacity: 0, transform: `translateX(${dir * 60}px)` }, { opacity: 1, transform: 'none' }], o(200, 110, IN));
  setTimeout(() => { W.open = 1; W.fn(); setTimeout(() => requestAnimationFrame(() => {
    b.animate([{ transform: x(0) }, { transform: x(-dir * 105) }], o(270, 0, OUT)); a.animate([{ transform: x(0) }, { transform: x(-dir * 105) }], o(270, 50, OUT));
    tx.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 90}px)` }], o(170, 0, OUT));
    setTimeout(() => { el.remove(); if (WP === W) WP = null; }, 340); }), 90); }, 290);
}
export function Remote({ pg, sub, L }) {
  const A = useApp(), on = sub === 'g' ? 'sched' : sub === 'p' ? 'roster' : TABS.some(t => t[0] === pg) ? pg : 'more', i = TABS.findIndex(t => t[0] === on), g = L && DB.F.find(f => f.id === L.app), un = A.notes.filter(n => !n.r).length;
  const [tg, setTg] = useState(null), at = tg == null ? i : tg, at0 = pg + sub, was = useRef(at0), dp = useRef(!!sub);
  /* הלוחית זזה מיד בלחיצה; פתיחה של משחק או שחקן וחזרה ממנו: הזזה קצרה לכיוון הנכון */
  useEffect(() => { if (tg == null) return; const t = setTimeout(() => setTg(null), 700); return () => clearTimeout(t); }, [tg]);
  useLayoutEffect(() => { if (was.current === at0) return; was.current = at0; setTg(null); const d = !!sub, back = dp.current && !d; dp.current = d; const e = document.querySelector('main .pg-in'); if (WP || still() || !e || !e.animate) return; e.animate([{ opacity: 0, transform: `translateX(${(back ? 32 : -32) * (isEn() ? -1 : 1)}px)` }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2, .8, .2, 1)' }); }, [at0]);
  return html`${g && sub !== 'g' && pg !== 'home' ? html`<button class="air-lv" onClick=${() => A.openGame(g)}><span class="live-pill">לייב</span><${Crest} n=${g.o} s=${26}/><b>${g.o}</b><i>${liveCap(L)}</i><em class="num">${liveScore(L)}</em></button>` : null}
    <div class="air-tb"><span class="pl" style=${{ transform: `translateX(${at * (isEn() ? 100 : -100)}%)` }} aria-hidden="true"></span>${TABS.map(([k, l, ic], j) => html`<button key=${k} class=${at === j ? 'on' : ''} aria-current=${on === k ? 'page' : undefined} onClick=${() => { setTg(j); A.go(k); if (k === 'home') A.tapDemo(); }}><${Icon} n=${ic} s=${21}/><span>${l}</span>${k === 'more' && un ? html`<em class="num">${un}</em>` : null}</button>`)}</div>`;
}

/* ---------- "סטודיו": שם או מספר שממלא בדיוק את רוחב הלוח ----------
   כל שורה (.wl) נמדדת ומקבלת את הגודל שממלא את הרוחב, עד max אחוזים מגובה המסך לכל השם */
const big = () => has('studio');
const lines = (s, two) => { const w = s.split(' '); if (!two || w.length < 2 || w.length === 2 && /^[A-Z][a-z]?\.$/.test(w[1])) return [s]; let b = null; for (let i = 1; i < w.length; i++) { const l = [w.slice(0, i).join(' '), w.slice(i).join(' ')], m = Math.max(l[0].length, l[1].length); if (!b || m < b.m) b = { l, m }; } return b.l; };
function Wide({ s, two = true, max = 32, tag = 'h2', cls = '', kids }) {
  const ref = useRef(null), L = kids ? null : lines(String(s || ''), two);
  useLayoutEffect(() => {
    const e = ref.current; if (!e) return; let W0 = 0;
    const f = () => { const W = e.clientWidth, a = [...e.querySelectorAll('.wl')]; if (!W) return; W0 = W; const cap = innerHeight * max / 100 / a.length / .74; a.forEach(x => { x.style.fontSize = '100px'; const r = document.createRange(); r.selectNodeContents(x); const w = r.getBoundingClientRect().width; x.style.fontSize = Math.floor(Math.min(cap, 100 * W / Math.max(1, w)) * 10) / 10 + 'px'; }); };
    f(); try { document.fonts.ready.then(f); } catch (x) { } addEventListener('resize', f); let ro = null; try { ro = new ResizeObserver(() => { if (e.clientWidth !== W0) f(); }); ro.observe(e); } catch (x) { }
    return () => { removeEventListener('resize', f); ro && ro.disconnect(); };
  }, [s, kids && kids.key, isEn()]);
  return html`<${tag} ref=${ref} class=${cx('wd', cls)}>${kids ? html`<span class="wl">${kids.v}</span>` : L.map((l, i) => html`<span class="wl" key=${i}>${l}${i < L.length - 1 ? ' ' : ''}</span>`)}<//>`;
}
/* שחקנים גזורים מהרקע (cut/), רק ל"סטודיו". שם הקובץ באתר נבדק: תמונה שהמועדון החליף, או שחקן חדש, מוצגים מהתמונה הרגילה */
const CUT = { 26046: 'cacok.jpg', 26038: 'harper.jpg', 26048: 'lofton.jpg', 26045: 'smith.jpg', 27222: 'לורנזו copy.png', 26156: 'luberbuim.jpg', 26042: 'hanochi.jpg', 26049: 'miltonred.jpg', 26132: 'miletic.jpg', 26040: 'huber.jpg', 26041: 'levi.jpg', 26047: 'rooddy.jpg', 26039: 'chachshvili.jpg', 26044: 'burg.jpg', 26043: 'zoosman.jpg' };
const cutOf = p => { try { return CUT[p[9]] && decodeURIComponent(p[6] || '').split('/').pop() === CUT[p[9]] ? 'cut/' + p[9] + '.webp' : ''; } catch (e) { return ''; } };
const CutPl = ({ p, no }) => { const [bad, setBad] = useState(false), u = !bad && cutOf(p); useEffect(() => setBad(false), [p[9]]); return u ? html`<div class="air-pl cu">${no ? html`<b class="no num" aria-hidden="true">${p[0]}</b>` : null}<img class="ph" src=${u} alt="" decoding="async" onError=${() => setBad(true)}/></div>` : html`<div class="air-pl"><${Photo} u=${p[6]} k=${p[9]} fallback=""/></div>`; };

/* ---------- תמונות ---------- */
const Pl = ({ p, no = true }) => big() ? html`<${CutPl} p=${p} no=${no}/>` : html`<div class="air-pl">${no ? html`<b class="no num" aria-hidden="true">${p[0]}</b>` : null}<${Photo} u=${p[6]} k=${p[9]} fallback=""/></div>`;
/* תמונת התקציר באיכות מלאה; כשאין כזו יוטיוב מחזיר תמונה אפורה קטנה – ואז האיכות הרגילה */
export function Still({ g }) {
  const id = ytId(g), [q, setQ] = useState('maxresdefault'), [tp, err] = usePhoto(DB.TP, 'team'), low = () => setQ(q === 'maxresdefault' ? 'hqdefault' : '');
  return html`<div class="air-im">${id && q ? html`<img src=${'https://i.ytimg.com/vi/' + id + '/' + q + '.jpg'} alt="" referrerPolicy="no-referrer" onError=${low} onLoad=${e => { if (e.target.naturalWidth < 200) low(); }}/>` : tp ? html`<img src=${tp} alt="" referrerPolicy="no-referrer" onError=${err}/>` : null}</div>`;
}
/* תמונת הקבוצה, מעל המיקום בטבלאות ב"סטודיו" */
const Team = () => { const [tp, err] = usePhoto(DB.TP, 'team'); return tp ? html`<div class="tph"><img src=${tp} alt="" referrerPolicy="no-referrer" onError=${err}/></div>` : null; };
const Img = ({ u }) => { const [bad, setBad] = useState(!u); return html`<div class="air-im">${bad ? null : html`<img src=${u} alt="" referrerPolicy="no-referrer" onError=${() => setBad(true)}/>`}</div>`; };

/* ---------- בית: רצף שוטים ---------- */
/* הסטטיסטיקה של המשחק האחרון; ביורוקאפ היא נטענת מה-API. אין – המשחק האחרון שיש לו */
export function useStar(ls) {
  const [el, setEl] = useState(null), k = ls && ls.id;
  useEffect(() => { setEl(null); if (!ls || ls.c !== 'euro' || (gsOf(k) && gsOf(k).pl)) return; let on = true; Promise.resolve(pastEl(ls)).then(d => { if (on && d && d.gs) setEl(d.gs); }).catch(() => { }); return () => { on = false; }; }, [k]);
  const ok = e => e && e.pl && e.pl[0] && e.pl[0].length, own = el || (ls && gsOf(k)), g = ok(own) ? ls : played().find(f => ok(gsOf(f.id))), e = ok(own) ? own : g && gsOf(g.id);
  if (!g) return null;
  /* מדד יעילות: מה שהשחקן הוסיף, פחות החטאות ואיבודים */
  const ef = w => w[4] + w[5] + w[6] + w[7] + w[17] - (w[10] - w[9]) - (w[14] - w[13]) - w[8], rows = e.pl[0].map(w => ({ w, v: ef(w), p: DB.PL.find(p => p[7] && p[7] === w[19]) })).filter(x => x.p).sort((a, b) => b.v - a.v);
  return rows.length ? { g, rows, own: g === ls } : null;
}
function Ticks({ n }) {
  const [i, setI] = useState(0);
  useEffect(() => { const f = () => { const h = document.querySelector('.air-s'); if (h) setI(Math.min(n - 1, Math.round(scrollY / h.offsetHeight))); }; f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, [n]);
  return html`<div class="air-tk" aria-hidden="true">${Array.from({ length: n }, (_, k) => html`<i key=${k} class=${k === i ? 'on' : ''}></i>`)}</div>`;
}
/* הגלילה בבית: כל החלקה, גם הקטנה ביותר, מעבירה בדיוק חלק אחד. העמוד הולך עם האצבע, ובשחרור ממשיך עד הסוף; אף פעם לא נעצרים באמצע.
   חלק שגבוה מהמסך (טלפון נמוך מאוד) מקבל שתי עצירות: ראשו וסופו. */
function usePager(ref, ready) {
  useEffect(() => {
    const el = ref.current, main = el && el.closest('main'); if (!main) return;
    const max = () => document.documentElement.scrollHeight - innerHeight, set = y => window.scrollTo({ top: y, behavior: 'instant' });
    const stops = () => { const m = max(), nav = document.getElementById('nav'), hd = document.getElementById('hd'), hh = hd ? hd.offsetHeight : 0, view = innerHeight - (nav ? nav.offsetHeight : 0) - hh, o = []; [...el.querySelectorAll(':scope > .air-s')].forEach(x => { const t = x.getBoundingClientRect().top + scrollY - hh; o.push(t); if (x.offsetHeight > view + 8) o.push(t + x.offsetHeight - view); }); o.push(m); return o.map(y => Math.max(0, Math.min(m, Math.round(y)))).sort((a, b) => a - b).filter((y, i, a) => !i || y - a[i - 1] > 8); };
    const near = S => S.reduce((b, y, i) => Math.abs(y - scrollY) < Math.abs(S[b] - scrollY) ? i : b, 0);
    let S = stops(), at = near(S), raf = 0, st = null, moved = false, lastW = 0;
    const go = i => {
      cancelAnimationFrame(raf); at = Math.max(0, Math.min(S.length - 1, i)); const a = scrollY, b = S[at]; if (Math.abs(b - a) < 1 || still()) { raf = 0; set(b); return; }
      const t0 = performance.now(), T = 220 + 160 * Math.min(1, Math.abs(b - a) / innerHeight), f = t => { const p = Math.min(1, Math.max(0, (t - t0) / T)); set(a + (b - a) * (1 - Math.pow(1 - p, 3))); raf = p < 1 ? requestAnimationFrame(f) : 0; }; raf = requestAnimationFrame(f);
    };
    const sync = () => { const run = !!raf, n = S.length; S = stops(); if (!run && !(st && st.on) || n !== S.length) at = n === S.length ? at : near(S); at = Math.min(at, S.length - 1); };
    const start = e => { moved = false; if (e.touches.length !== 1) { if (st) { st = null; go(at); } return; } sync(); if (!raf) at = near(S); cancelAnimationFrame(raf); const t = e.touches[0]; st = { x: t.clientX, y: t.clientY, y0: scrollY, run: !!raf, on: false, h: [[e.timeStamp, t.clientY]] }; raf = 0; };
    const move = e => {
      if (!st) return; const t = e.touches[0], dy = t.clientY - st.y, dx = t.clientX - st.x;
      if (!st.on) { if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { const r = st.run; st = null; if (r) go(at); return; } if (Math.abs(dy) < 6) return; if (dy > 0 && scrollY <= 0) { st = null; return; } /* משיכה לרענון */ st.on = moved = true; }
      if (e.cancelable) e.preventDefault(); st.h.push([e.timeStamp, t.clientY]); while (st.h.length > 2 && e.timeStamp - st.h[0][0] > 100) st.h.shift();
      set(Math.max(S[Math.max(0, at - 1)], Math.min(S[Math.min(S.length - 1, at + 1)], st.y0 - dy)));
    };
    /* הכיוון קובע, לא המרחק. רק מי שהחזיר את האצבע לכיוון ההפוך נשאר במקום */
    const end = () => { const s = st; st = null; if (!s) return; if (!s.on) { if (s.run) go(at); return; } const a = s.h[0], b = s.h[s.h.length - 1], d = s.y - b[1], v = (a[1] - b[1]) / Math.max(1, b[0] - a[0]); go(Math.abs(d) < 6 || v * d < 0 && Math.abs(v) > .15 ? at : at + Math.sign(d)); };
    const click = e => { if (moved) { moved = false; e.preventDefault(); e.stopPropagation(); } };
    const wheel = e => { if (e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; e.preventDefault(); const gap = e.timeStamp - lastW; lastW = e.timeStamp; if (raf || gap < 90) return; sync(); go(near(S) + Math.sign(e.deltaY)); };
    const key = e => { const d = { ArrowDown: 1, PageDown: 1, ' ': e.shiftKey ? -1 : 1, ArrowUp: -1, PageUp: -1 }[e.key]; if (!d || e.target !== document.body) return; e.preventDefault(); if (raf) return; sync(); go(near(S) + d); };
    /* המסך או תוכן העמוד שינו גובה: נשארים על אותו חלק */
    const fit = () => { if (st && st.on || raf) return; const k = S.length, i = at; S = stops(); at = S.length === k ? i : near(S); if (Math.abs(S[at] - scrollY) > 1) set(S[at]); };
    main.addEventListener('touchstart', start, { passive: true }); main.addEventListener('touchmove', move, { passive: false }); main.addEventListener('touchend', end); main.addEventListener('touchcancel', end); main.addEventListener('click', click, true); main.addEventListener('wheel', wheel, { passive: false }); addEventListener('keydown', key);
    let ro = null; try { ro = new ResizeObserver(fit); ro.observe(el); } catch (e) { } addEventListener('resize', fit);
    return () => { cancelAnimationFrame(raf); ro && ro.disconnect(); removeEventListener('resize', fit); removeEventListener('keydown', key); main.removeEventListener('touchstart', start); main.removeEventListener('touchmove', move); main.removeEventListener('touchend', end); main.removeEventListener('touchcancel', end); main.removeEventListener('click', click, true); main.removeEventListener('wheel', wheel); };
  }, [ready]);
}
export function Home() {
  const A = useApp(), now = useNow(15000), [vid, setVid] = useState(null), up = nextOf(now), nx = up[0], ls = DB.F.filter(f => f.r).sort((a, b) => b.t - a.t)[0], pd = DB.F.filter(f => isPend(f, now)).sort((a, b) => b.t - a.t)[0];
  const L = A.live && nx && A.live.app === nx.id && (A.live.status !== 'pre' || now >= nx.t) && A.live.status !== 'end' ? A.live : null, star = useStar(ls);
  const top = useMemo(() => season('all').pl.sort((a, b) => b.avg.pts - a.avg.pts).slice(0, 5), [ls && ls.id, DB.PL.length]), face = top.length ? top[Math.floor(now / D) % top.length].p : DB.PL[0];
  const li = DB.LG.findIndex(r => r.n === ME), lg = DB.LG[li], eg = DB.EC.find(([, t]) => t.some(r => r[0] === ME)), ei = eg ? eg[1].findIndex(r => r[0] === ME) : -1, ec = ei >= 0 ? eg[1][ei] : null;
  const last = played().slice(0, 10).reverse(), mx = Math.max(1, ...last.map(f => Math.abs(f.r[0] - f.r[1]))), NW = isEn() ? DB.NEWS.filter(n => !hasHeb(n.t)) : DB.NEWS;
  /* במסך נמוך שם היריבה בשורה אחת, בגודל הכי גדול שנכנס, כדי שהפאנל לא יכסה את פני השחקן */
  const oneR = useRef(null); useLayoutEffect(() => { const e = oneR.current; if (!e) return; const f = () => { e.style.setProperty('--h1', ''); if (innerHeight > 880) return; e.style.setProperty('--h1', '50px'); const r = document.createRange(); r.selectNodeContents(e); const w = r.getBoundingClientRect().width; e.style.setProperty('--h1', Math.floor(Math.min(innerHeight > 760 ? 60 : 44, 50 * e.clientWidth / Math.max(1, w))) + 'px'); }; f(); addEventListener('resize', f); try { document.fonts.ready.then(f); } catch (x) { } const mo = new MutationObserver(f); mo.observe(e, { childList: true, characterData: true, subtree: true }); return () => { mo.disconnect(); removeEventListener('resize', f); }; }, [nx && nx.o, isEn()]);
  const box = useRef(null); usePager(box, !!(nx || ls));
  if (!nx && !ls) return html`<${Empty} title=${'עונת ' + SEASON} sub="משחקי העונה עוד לא נטענו לאפליקציה."/>`;
  const c = nx && count(nx.t, now), rank = (i, l, w, ls2, x) => html`<button class="rk" onClick=${() => A.go('stand', x)}><b class="num">${i + 1}</b><span>${big() ? html`<${Wide} cls="in" tag="em" two=${false} max=${5} s=${t(l)}/>` : html`<em>${l}</em>`}<i class="num">${w} נצ׳ · ${ls2} הפ׳</i></span></button>`;
  const S = [
    nx && html`<section key="nx" class="air-s nx">${face ? html`<${Pl} p=${face} no=${false}/>` : null}
      <div class="cn"><b class=${cx('num', L ? 's' : 'ltr')}>${L ? liveScore(L) : c.v}</b><i>${L ? liveCap(L) : c.l}</i></div><span class="cr"><b>VS</b><${Crest} n=${nx.o} s=${big() ? 132 : 76}/></span>
      <div class="pn"><p class="k">${L ? html`<span class="live-pill">לייב</span>` : nx.h ? 'הפועל מארחת את' : 'הפועל מתארחת אצל'}</p>${big() ? html`<${Wide} two=${false} max=${8.5} s=${teamName(nx.o)}/>` : html`<h2 ref=${oneR} style=${{ fontSize: vh(fitK(nx.o, 322, 104), 12) }}>${nx.o}</h2>`}
        <div class="sp r">${fdLong(nx)}</div><div class="sp">${where(nx)} · ${compLabel(nx)}</div><${Quarters} L=${L} g=${nx}/><${Acts} g=${nx} L=${L} finalOf=${finalOf}/></div></section>`,
    ls && html`<section key="ls" class="air-s ls"><${Still} g=${ls}/>${ytId(ls) ? html`<button class="play" onClick=${() => setVid(ls)} aria-label="לתקציר המשחק"><${Icon} n="play" s=${34}/></button>` : null}
      <div class="pn"><p class="k">${won(ls) ? 'ניצחון' : 'הפסד'} · ${fmt.wd(ls.t)} ${fmt.dm(ls.t)}</p>${big() ? html`<${Wide} cls="in num sc" tag="div" max=${14} kids=${{ key: ls.id, v: html`<${Score} r=${ls.r} h=${ls.h}/>` }}/><div class="op"><${Crest} n=${ls.o} s=${46}/><${Wide} cls="in" two=${false} max=${5.6} s=${t(ls.h ? 'מול' : 'אצל') + ' ' + teamName(ls.o)}/></div>` : html`<div class="big num"><${Score} r=${ls.r} h=${ls.h}/></div><h2 style=${{ fontSize: fitK(ls.o, 330, 60) }}>${ls.h ? 'מול' : 'אצל'} ${ls.o}</h2>`}
        ${star && star.own ? html`<ul>${star.rows.slice(0, 3).map(({ w, p }) => html`<li key=${p[7]} ...${tap(() => A.openPlayer(p))}><b>${p[1]}</b><span class="num">${w[4]} נק׳ · ${w[5]} ריב׳ · ${w[6]} אס׳</span></li>`)}</ul>` : html`<div class="sp">${compLabel(ls)}</div>`}
        ${pd && pd.t > ls.t ? html`<div class="sp">${pd.o}: ממתין לתוצאה</div>` : null}<${Acts} g=${ls} kind="prev" finalOf=${finalOf}/></div></section>`,
    star && html`<section key="st" class="air-s pr" ...${tap(() => A.openPlayer(star.rows[0].p))}><${Pl} p=${star.rows[0].p}/>
      <div class="pn"><p class="k">שחקן המשחק · ${star.g.h ? 'מול' : 'אצל'} ${star.g.o} · ${fmt.dm(star.g.t)}</p><${Name} p=${star.rows[0].p}/><${Nums} a=${[['נקודות', star.rows[0].w[4]], ['ריבאונדים', star.rows[0].w[5]], ['אסיסטים', star.rows[0].w[6]], ['יעילות', star.rows[0].v]]}/></div></section>`,
    (lg || ec) && html`<section key="rk" class="air-s rks">${big() ? html`<${Team}/>` : null}${lg ? rank(li, 'ליגת ווינר', lg.w, lg.l, 'league') : null}${ec ? rank(ei, 'יורוקאפ', ec[1], ec[2], 'euro') : null}
      ${last.length > 2 ? html`<div class="fm"><p>הפרש הנקודות במשחקים האחרונים</p><div>${last.map(f => { const d = f.r[0] - f.r[1]; return html`<span key=${f.id} class=${d > 0 ? 'w' : 'l'}><b class="num ltr">${d > 0 ? '+' : '−'}${Math.abs(d)}</b><i style=${{ height: 8 + Math.abs(d) / mx * 78 + 'px' }}></i><${Crest} n=${f.o} s=${22}/></span>`; })}</div></div>` : null}</section>`,
    NW.length > 0 && html`<section key="nw" class="air-s nw"><${Img} u=${NW[0].i}/><div class="pn"><p class="k">חדשות המועדון</p><a href=${NW[0].u} target="_blank" rel="noopener noreferrer"><h2>${NW[0].t}</h2></a>
      <ul>${NW.slice(1, 4).map(n => html`<li key=${n.u || n.t}><a href=${n.u} target="_blank" rel="noopener noreferrer">${n.t}</a></li>`)}</ul><button class="mr" onClick=${() => A.go('news')}>לכל החדשות</button></div></section>`,
    up.length > 1 && html`<section key="up" class="air-s up">${big() ? html`<${Wide} cls="in" max=${10} two=${false} s=${t('בהמשך')}/>` : html`<h2>בהמשך</h2>`}<div>${up.slice(1, 6).map(f => html`<${Row} key=${f.id} f=${f} now=${now} mid open=${() => A.openGame(f)}/>`)}</div><button class="mr" onClick=${() => A.go('sched')}>לכל המשחקים</button></section>`].filter(Boolean);
  return html`<div class="air-home" ref=${box}>${S}<${Ticks} n=${S.length}/>${vid ? html`<${VideoPop} id=${ytId(vid)} title=${vid.h ? ME + ' – ' + vid.o : vid.o + ' – ' + ME} onClose=${() => setVid(null)}/>` : null}</div>`;
}
const Name = ({ p, h = 'h2' }) => { const [a, b] = split(p[1]); return big() ? html`<p class="fn">${b ? a : ''}</p><${Wide} tag=${h} two=${false} max=${10} s=${b || a}/>` : html`<${h} class="nm"><small>${a}</small><span style=${{ fontSize: vh(fitK(b || a, 322, 112), 13.5) }}>${b || a}</span><//>`; };
const Nums = ({ a }) => html`<div class="air-nm">${a.map(([l, v]) => html`<div key=${l}><b class="num ltr">${v}</b><i>${l}</i></div>`)}</div>`;

/* ---------- משחקים: כל העונה על ציר אחד, נפתח על "עכשיו" ---------- */
const Row = ({ f, open, now, lv, big, mid }) => html`<div class=${cx('air-g', f.h ? 'h' : 'a', big && 'big', f.r && 'done')} ...${tap(open)}><span class="d"><b class="num">${fmt.day(f.t)}</b><i>${fmt.wd(f.t)}</i></span><${Crest} n=${f.o} s=${big ? 56 : mid ? 40 : 34}/><span class="m"><b style=${{ fontSize: mid ? fit1(f.o, Math.min(158, innerWidth - 244), 38) : big && !isEn() ? fit1(f.o, Math.min(150, innerWidth - 250), 46) : fitK(f.o, big ? 120 : 140, big ? 46 : 31) }}>${f.o}</b><i>${f.h ? 'בית' : 'חוץ'} · ${compLabel(f)}</i></span><${End} g=${f} lv=${lv} now=${now}/></div>`;
const MEM = { fl: 'all', y: 0, k: 'league', p: 0, sf: false };
export function Sched() {
  const A = useApp(), now = useNow(30000), [fl, setFl0] = useState(MEM.fl), [vw, setVw] = useView(), nr = useRef(null), setFl = k => { MEM.fl = k; setFl0(k); }, done = useRef(false);
  const LV = A.live && A.live.status === 'live' && A.live.r ? A.live : null, ls = DB.F.filter(f => fl === 'all' || f.c === fl).sort((a, b) => a.t - b.t), nx = ls.find(f => !f.r && !isPend(f, now)), monthOf = t => fmt.month(t) + ' ' + fmt.dmy(t).slice(-4);
  const jump = () => { if (vw === 'cal') { window.scrollTo(0, 0); return true; } const e = nr.current; if (e && e.offsetHeight) { const hd = document.querySelector('.air-sc h2'), lim = (parseFloat(getComputedStyle(hd).top) || 0) + hd.offsetHeight, y = e.getBoundingClientRect().top + scrollY - innerHeight * .34, G = [...document.querySelectorAll('.air-sc .air-g')].map(x => x.getBoundingClientRect().top + scrollY - lim); window.scrollTo(0, G.reduce((b, v) => Math.abs(v - y) < Math.abs(b - y) ? v : b, G[0])); return true; } window.scrollTo(0, 0); return false; };
  useEffect(() => { const y = A.returning() && MEM.y; MEM.y = 0; let n = 0; const go = () => { if (done.current) return true; if (y && document.body.scrollHeight > y) { window.scrollTo(0, y); return done.current = true; } if (!jump()) return false; /* השמות והגופן מתייצבים רגע אחרי הפתיחה; מי שכבר גולל נשאר במקומו */ let mv = false; const hit = () => { mv = true; }; ['touchstart', 'wheel', 'keydown'].forEach(k => addEventListener(k, hit, { once: true, passive: true })); setTimeout(() => { if (!mv && document.querySelector('.air-sc')) jump(); ['touchstart', 'wheel', 'keydown'].forEach(k => removeEventListener(k, hit)); }, 200); return done.current = true; }; if (go()) return; const t = setInterval(() => { if (go() || ++n > 20) clearInterval(t); }, 150); return () => clearInterval(t); }, []);
  const was = useRef(fl); useEffect(() => { if (was.current !== fl) { was.current = fl; jump(); } }, [fl]); const wv = useRef(vw); useEffect(() => { if (wv.current !== vw) { wv.current = vw; jump(); } }, [vw]);
  const open = f => { MEM.y = scrollY; A.openGame(f); };
  return html`<div class="air-sc"><${HeaderSlot}><${ViewBar} items=${[['all', 'הכל'], ...Object.keys(COMPS).filter(k => DB.F.some(f => f.c === k)).map(k => [k, CN[k] || COMPS[k]])]} val=${fl} set=${setFl} view=${vw} setView=${setVw}/><//>
    ${!ls.length ? html`<${Empty} title=${'עונת ' + SEASON} sub="לוח המשחקים עוד לא נטען לאפליקציה."/>` : vw === 'cal' ? html`<${Calendar} ls=${ls} nx=${nx} lv=${f => LV && LV.app === f.id ? LV : null} now=${now} open=${open}/>` : months(ls, monthOf).map(([m, a]) => { const r = a.filter(f => f.r), w = r.filter(won).length; return html`<section key=${m}><h2><span>${m}</span>${r.length ? html`<i class="num">${w} נצ׳ · ${r.length - w} הפ׳</i>` : null}</h2>
      ${a.map(f => html`${f === nx ? html`<div key="now" ref=${nr} class="air-now"><span>עכשיו</span></div>` : null}<${Row} key=${f.id} f=${f} now=${now} big=${f === nx} lv=${LV && LV.app === f.id ? LV : null} open=${() => open(f)}/>`)}</section>`; })}</div>`;
}

/* ---------- טבלאות: הרקע של כל שורה הוא פס באורך אחוז הניצחונות ---------- */
export function Stand({ arg }) {
  const S = useStand(arg);
  return S.none || html`<div class="air-st" key=${S.k}>${S.bar}<${Full} S=${S}/>${S.foot}</div>`;
}

/* ---------- סגל: הצגת שחקנים, אחד בכל מסך ---------- */
const Slide = ({ p, s, h }) => { const x = s.pl.find(y => y.p === p), ag = ageOf(p[5]); return html`<${Pl} p=${p}/><div class="pn"><p class="k">${[p[2], p[3] && p[3] + ' מ׳', p[4], ag ? 'גיל ' + ag : ''].filter(Boolean).join(' · ')}</p><${Name} p=${p} h=${h}/>${x ? html`<${Nums} a=${[['נקודות', f1(x.avg.pts)], ['ריבאונדים', f1(x.avg.reb)], ['אסיסטים', f1(x.avg.ast)], ['דקות', f1(x.avg.min)]]}/>` : null}</div>`; };
export function Squad() {
  const A = useApp(), sc = useRef(null), rl = useRef(null), [i, setI] = useState(MEM.p), s = useMemo(() => season('all'), [DB.PL.length, DB.F.filter(f => f.r).length]), n = DB.PL.length, [sf, setSf0] = useState(MEM.sf), setSf = v => { MEM.sf = v; setSf0(v); };
  const to = (k, smooth) => { const e = sc.current && sc.current.children[k]; if (e) sc.current.scrollTo({ left: e.offsetLeft - sc.current.children[0].offsetLeft, behavior: smooth ? 'smooth' : 'instant' }); };
  useEffect(() => { if (MEM.p) to(MEM.p); }, [n > 0, sf]);
  useEffect(() => { MEM.p = i; const e = rl.current && rl.current.children[i]; if (e) rl.current.scrollTo({ left: e.offsetLeft - rl.current.clientWidth / 2 + e.offsetWidth / 2, behavior: 'smooth' }); }, [i, sf]);
  if (!n && DB.ok) return html`<${Empty} title=${'עונת ' + SEASON} sub="הסגל עוד לא נטען לאפליקציה."><${ExtLink} href=${LINKS.club + '/team'}>הסגל באתר הרשמי<//><//>`;
  const tabs = html`<div class="tb" role="tablist" aria-label="סגל">${[[false, 'שחקנים'], [true, 'צוות']].map(([v, l]) => html`<button key=${l} role="tab" aria-selected=${String(sf === v)} class=${sf === v ? 'on' : ''} onClick=${() => setSf(v)}>${l}</button>`)}</div>`;
  if (sf) return html`<div class="air-sq">${tabs}<section class="air-s sf"><div><h2>צוות האימון</h2>${DB.ST.map((x, j) => html`<p key=${j}><b>${x[1]}</b><i>${x[0]}</i></p>`)}${DB.OF.length ? html`<h2>בעלי תפקידים</h2>${DB.OF.map((x, j) => html`<p key=${j}><b>${x[1]}</b><i>${x[0]}</i></p>`)}` : null}</div></section></div>`;
  return html`<div class="air-sq">${tabs}<div class="rl" ref=${rl}>${DB.PL.map((p, j) => html`<button key=${p[0] + p[1]} class=${cx('num', j === i && 'on')} onClick=${() => to(j, 1)} aria-label=${p[1]}>${p[0]}</button>`)}</div>
    <div class="sl" ref=${sc} onScroll=${e => { const w = e.currentTarget.clientWidth; if (w) setI(Math.min(n - 1, Math.round(Math.abs(e.currentTarget.scrollLeft) / w))); }}>
      ${DB.PL.map(p => html`<section key=${p[0] + p[1]} class="air-s pr" aria-label=${p[1]} ...${tap(() => A.openPlayer(p))}><${Slide} p=${p} s=${s}/></section>`)}</div></div>`;
}
export const PlayerHero = ({ p }) => { const s = useMemo(() => season('all'), [p[7]]); return html`<section class="air-s pr one"><${Slide} p=${p} s=${s} h="h1"/></section>`; };

/* ---------- עמוד משחק ---------- */
/* "שידור" ו"פריים טיים": תמונה (התקציר, או שחקן מול סמל היריבה), ומתחתיה לוח של שתי שורות.
   גודל השמות והתוצאה מכוון כך שהאותיות והספרות ייראו בגובה של "שידור חוזר" (17 ו-34 פיקסלים). הגופנים כמו ב"סטודיו". שאר המראות: שני לוחות גדולים */
function GameCard({ g, L }) {
  const now = useNow(15000), [v, setV] = useState(false), id = g.r && ytId(g), hm = g.h ? ME : g.o, aw = g.h ? g.o : ME, s = L ? [L.hs, L.as] : g.r ? (g.h ? g.r : [g.r[1], g.r[0]]) : null, c = count(g.t, now), wait = !g.r && !L && isPend(g, now);
  /* שחקן אחר מהמובילים בכל משחק */
  const T = useMemo(() => season('all').pl.sort((a, b) => b.avg.pts - a.avg.pts).slice(0, 6), [DB.PL.length, DB.F.length]), p = T.length ? T[DB.F.filter(x => x.t < g.t).length % T.length].p : DB.PL[0];
  return html`<section class=${cx('air-gx', id && 'vd')}><div class="gxp">${id ? html`<${Still} key=${g.id} g=${g}/><button class="play" onClick=${() => setV(true)} aria-label="לתקציר המשחק"><${Icon} n="play" s=${28}/></button>` : html`${p ? html`<${CutPl} p=${p}/>` : null}<span class="vs"><b>VS</b><${Crest} n=${g.o} s=${112}/></span>`}</div>
    <div class="in"><p class="k"><b>${L ? html`<span class="live-pill">לייב</span> ${liveCap(L)}` : g.r ? won(g) ? 'ניצחון' : 'הפסד' : wait ? 'ממתין לתוצאה' : c.l}</b><span>${fdLong(g)}</span></p>
      ${!s && !wait ? html`<div class="gc">${c.v}</div>` : null}
      <div class="ts">${[hm, aw].map((n, i) => html`<div key=${i} class=${cx('tm', n === ME && 'me', s && s[i] < s[1 - i] && 'lo')}><${Crest} n=${n} s=${38}/><b style=${{ fontSize: Math.min(isEn() ? 29 : 36, (innerWidth - (s ? 190 : 100)) / (len(n) * (isEn() ? .33 : .36))) + 'px' }}>${n}</b>${s ? html`<strong class="num">${s[i]}</strong>` : null}</div>`)}</div>
      <p class="wh">${where(g)} · ${compLabel(g)}</p><${Quarters} L=${L} g=${g}/><${Acts} g=${g} L=${L} kind=${g.r ? 'prev' : 'next'} finalOf=${finalOf} go=${false}/></div>${v ? html`<${VideoPop} id=${id} title=${hm + ' – ' + aw} onClose=${() => setV(false)}/>` : null}</section>`;
}
export const GameHero = q => ['three', 'mono', 'studio'].some(has) ? html`<${GameDuel} ...${q}/>` : html`<${GameCard} ...${q}/>`;
function GameDuel({ g, L }) {
  const now = useNow(15000), hm = g.h ? ME : g.o, aw = g.h ? g.o : ME, s = L ? [L.hs, L.as] : g.r ? (g.h ? g.r : [g.r[1], g.r[0]]) : null, c = count(g.t, now);
  return html`<section class="air-gh">${[hm, aw].map((n, i) => html`<div key=${i} class=${cx('tm', n === ME && 'me', s && s[i] < s[1 - i] && 'lo')}><${Crest} n=${n} s=${58}/><b style=${{ fontSize: fitK(n, s ? 160 : 230, 54) }}>${n}</b>${s ? html`<strong class="num">${s[i]}</strong>` : null}</div>`)}
    <div class="in">${L ? html`<p><span class="live-pill">לייב</span> ${liveCap(L)}</p>` : !g.r && !isPend(g, now) ? html`<div class="gc"><i>${c.l}</i>${c.v}</div>` : null}<p><b>${fdLong(g)}</b></p><p>${where(g)} · ${compLabel(g)}</p><${Quarters} L=${L} g=${g}/><${Acts} g=${g} L=${L} kind=${g.r ? 'prev' : 'next'} finalOf=${finalOf} go=${false}/></div></section>`;
}
export const AirStats = ({ s }) => html`<section class="air-ss"><b class="num ltr">${isEn() ? s.w : s.l}<i>–</i>${isEn() ? s.l : s.w}</b><p>ניצחונות והפסדים · <span class="ltr num">${s.pct}%</span></p></section>`;

/* ---------- מדריך הערוצים, במקום עמוד "עוד": כל שורה מספרת מה יש בפנים ---------- */
export function Guide() {
  const A = useApp(), s = season('all'), nc = played().filter(ytId).length, NW = isEn() ? DB.NEWS.filter(n => !hasHeb(n.t)) : DB.NEWS, un = A.notes.filter(n => !n.r).length;
  /* רק מה שאין בפס הניווט */
  const lv = played().find(ytId), sub = { stats: 'המאזן, הממוצעים והמובילים', clips: nc + ' סרטונים', news: NW[0] ? NW[0].t : '' }, art = { stats: html`<strong class="num ltr">${isEn() ? s.w + '–' + s.l : s.l + '–' + s.w}</strong>`, clips: lv && html`<${Still} g=${lv}/>`, news: DB.NEWS.length > 0 && html`<${Img} u=${(NW[0] || DB.NEWS[0]).i}/>` };
  return html`<div class="air-gd"><div class="ch">${CH.map(([k, l]) => html`<button key=${k} class=${k} onClick=${() => A.go(k)}><span class="im">${art[k]}</span>${big() ? html`<${Wide} cls="in" tag="b" two=${false} max=${k === 'stats' ? 8 : 5.5} s=${t(l)}/>` : html`<b>${l}</b>`}<i>${sub[k]}</i></button>`)}</div>
    <div class="ot">${[['הכרטיסים שלי', 'qr', () => A.go('mytix')], ['כרטיסים', 'tix', () => A.go('tix')], ['חנות', 'bag', () => A.go('shop')], ['מנוי', 'card', () => A.go('mem')], ['התראות', 'bell', A.openDrawer, un], ['הגדרות', 'cog', A.openSettings]].map(([l, ic, fn, n]) => html`<button key=${l} onClick=${fn}><${Icon} n=${ic} s=${22}/>${l}${n ? html`<em class="num">${n}</em>` : null}</button>`)}</div></div>`;
}
