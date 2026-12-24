/* "תפאורה": היציע מדבר. קיר קלפים שמתחלף בין מסרים, כרטיסי משחק ותמונות שחקנים שמתפוררים לקלפים */
import { useNow } from '../../ui/kit.js';
import { html, cx, useApp, useState, useEffect, useRef, Icon, Crest, Photo, ME, CN, compLabel, won, fmt, fdLong, count, two, left, Score, End, Acts, Quarters, where, split, name, tap, isPend, isEn, useGames, Gate, places, useStar, statLine, news, NewsList, useSched, useStand, Full, plus, useSeason, avgOf, Avgs, bio, NAVS, Dot, useLinks, NoSquad, Staff, DB, finalOf, liveCap, streak } from './base.js';

/* ---------- הפסיפס ---------- */
const FONT = { 0: '01110100011000110001100011000101110', 1: '00100011000010000100001000010001110', 2: '01110100010000100110010001000011111', 3: '01110100010000100110000011000101110', 4: '00010001100101010010111110001000010', 5: '11111100001111000001000011000101110', 6: '00110010001000011110100011000101110', 7: '11111000010001000100010000100001000', 8: '01110100011000101110100011000101110', 9: '01110100011000101111000010001001100' };
const REDS = ['#C81616', '#D01A1A', '#BD1212', '#D52222'], WHITES = ['#FFFFFF', '#F6F1F1', '#FFFFFF', '#EFE9E9'];
const shade = i => (i * 7919 >> 3) % 4;
const wOf = c => c === ':' ? 1 : c === '-' ? 3 : 5;
/* איזה קלפים לבנים: הספרות במרכז, מוגדלות פי 2 כשיש מקום */
const wide = text => [...text].reduce((s, c) => s + wOf(c) + 1, -1);
function cells(text, rows, COLS, ky0) {
  const on = new Uint8Array(COLS * rows), one = wide(text), k = one * 2 <= COLS - 2 && rows >= 16 ? 2 : 1, ky = ky0 || k;
  let x = Math.floor((COLS - one * k) / 2); const y = Math.floor((rows - 7 * ky) / 2), put = (cx, cy) => { for (let a = 0; a < k; a++) for (let b = 0; b < ky; b++) { const X = cx + a, Y = cy + b; if (X >= 0 && X < COLS && Y >= 0 && Y < rows) on[Y * COLS + X] = 1; } };
  for (const c of text) { const w = wOf(c);
    for (let r = 0; r < 7; r++) for (let i = 0; i < w; i++) if (c === ':' ? r === 2 || r === 4 : c === '-' ? r === 3 : FONT[c] && FONT[c][r * 5 + i] === '1') put(x + i * k, y + r * ky);
    x += (w + 1) * k; }
  return on;
}
/* tick – ספירה: רק הקלפים שהשתנו מתהפכים, ובבת אחת */
function Mosaic({ text, rows = 20, cols: COLS = 36, ky, tick }) {
  const ref = useRef(null), st = useRef({ cur: null, raf: 0 });
  useEffect(() => {
    const cv = ref.current, S = st.current; if (!cv) return;
    const next = cells(text, rows, COLS, ky), was = S.cur && S.cur.length === next.length, prev = S.cur && S.cur.length === next.length ? S.cur : new Uint8Array(COLS * rows), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    S.cur = next;
    const draw = el => { const W = cv.clientWidth, d = Math.min(3, window.devicePixelRatio || 1), c = W / COLS; if (!W) return true;
      if (cv.width !== Math.round(W * d) || cv.height !== Math.round(c * rows * d)) { cv.width = Math.round(W * d); cv.height = Math.round(c * rows * d); }
      const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, c * rows); let busy = false;
      for (let i = 0; i < next.length; i++) { const x = i % COLS, y = i / COLS | 0; let v = next[i], s = 1;
        if (prev[i] !== v) { const p = Math.max(0, Math.min(1, (el - (tick && was ? 0 : x * 22 + y * 9)) / (tick && was ? 260 : 340))); if (p < 1) busy = true; if (p < .5) v = prev[i]; s = Math.abs(Math.cos(p * Math.PI)); }
        g.fillStyle = (v ? WHITES : REDS)[shade(i)]; const h = (c - 1.4) * s; g.fillRect(x * c + .7, y * c + c / 2 - h / 2, c - 1.4, h); }
      return busy; };
    cancelAnimationFrame(S.raf); const t0 = performance.now(), end = 1e6;
    const loop = t => { if (draw(still ? end : t - t0)) S.raf = requestAnimationFrame(loop); }; S.raf = requestAnimationFrame(loop);
    let ro = null; try { ro = new ResizeObserver(() => draw(performance.now() - t0)); ro.observe(cv); } catch (e) { }
    return () => { cancelAnimationFrame(S.raf); ro && ro.disconnect(); };
  }, [text, rows, COLS]);
  return html`<canvas ref=${ref} class="ti-mo" style=${{ aspectRatio: COLS + ' / ' + rows }} aria-hidden="true"></canvas>`;
}

export const Nav = ({ on, go }) => html`<div class="ti-nav">${NAVS.map(([k, l, ic], i) => html`<button key=${k} class=${cx('c' + i % 2, on === k && 'on')} aria-current=${on === k ? 'page' : undefined} onClick=${() => go(k)}><${Icon} n=${ic} s=${21}/><span>${l}</span>${k === 'more' ? html`<${Dot}/>` : null}</button>`)}</div>`;
const hv = (h, a) => isEn() ? h + '-' + a : a + '-' + h, sc = f => f.h ? hv(f.r[0], f.r[1]) : hv(f.r[1], f.r[0]);
/* המסרים שהקיר מתחלף ביניהם: ספירה, מקום בטבלה, תוצאה אחרונה ורצף */
/* הספירה על הקיר: ימים, שעות, דקות ושניות, והשמות מתחת לספרות */
function WallCd({ t, rows }) {
  const l = left(t, useNow()), text = [l.d, l.h, l.m, l.sec].map(two).join(':'), w = wide(text), cols = Math.max(56, w + 3), x0 = Math.floor((cols - w) / 2), ky = rows > 20 ? 3 : 2, R = Math.round(rows * cols / 36), y = (Math.floor((R - 7 * ky) / 2) + 7 * ky + 1) / R * 100;
  return html`<div class="ti-cd"><${Mosaic} text=${text} rows=${R} cols=${cols} ky=${ky} tick=${1}/>${['ימים', 'שעות', 'דקות', 'שניות'].map((n, i) => html`<span key=${n} style=${{ left: (x0 + w - 5.5 - 14 * (3 - i)) / cols * 100 + '%', top: y + '%' }}>${n}</span>`)}</div>`;
}
function Wall({ M, rows = 26 }) {
  const [i, setI] = useState(0), n = M.length; useEffect(() => { if (n < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const t = setInterval(() => { if (document.visibilityState === 'visible') setI(x => x + 1); }, 5200); return () => clearInterval(t); }, [n]);
  const m = M[i % n]; return html`<div class="ti-wl" ...${tap(() => setI(x => x + 1))}>${m[3] ? html`<${WallCd} t=${m[3]} rows=${rows}/>` : html`<${Mosaic} text=${m[0]} rows=${rows}/>`}<p key=${m[1]} class="fade-in">${m[2]}</p>${n > 1 ? html`<span class="dots">${M.map((x, j) => html`<i key=${j} class=${j === i % n ? 'on' : ''}></i>`)}</span>` : null}</div>`;
}
/* כרטיס משחק: אדום בבית, שחור בחוץ. התאריך מתפורר לקלפים קטנים, והמשחק הבא צבוע כולו */
const Px = () => html`<span class="px" aria-hidden="true"></span>`;
const Game = ({ f, open, cls, r, lv, now = Date.now() }) => html`<div ref=${r} class=${cx('ti-gm', !f.h && 'b', cls)} ...${tap(() => open(f))}><span class="d"><b class="num">${fmt.day(f.t)}</b><i>${fmt.wd(f.t)}</i><${Px}/></span><div class="in"><${Crest} n=${f.o} s=${34}/><span class="nm"><b>${f.o}</b><i>${f.h ? 'בית' : 'חוץ'} · ${CN[f.c] || compLabel(f)}</i></span><${End} g=${f} lv=${lv} now=${now}/></div></div>`;
export function Home() {
  const G = useGames(), star = useStar(G.ls), g = G.nx, l = G.ls, L = G.L, P = places(), sk = streak(), w = star && star.rows[0];
  const M = [g && (L ? [hv(L.hs, L.as), 'l', liveCap(L)] : ['0', 'n', count(g.t, G.now).l, g.t > G.now && g.t]), !L && P[0] && [String(P[0].i), 'p', html`מקום ${P[0].i} · ${P[0].n}`], !L && l && [sc(l), 's', html`${won(l) ? 'ניצחון' : 'הפסד'} · ${l.o}`], !L && sk.n > 2 && [String(sk.n), 'k', sk.w ? 'ניצחונות ברצף' : 'הפסדים ברצף']].filter(Boolean);
  return html`<${Gate} g=${G}><div class="ti"><${Wall} M=${M}/>${g ? html`<section class="ti-nx"><p>${L ? html`<span class="live-pill">לייב</span> ` : null}${g.h ? 'הפועל מארחת את' : 'הפועל מתארחת אצל'}</p><h2 style=${{ fontSize: `min(${(86 / (Math.max(...name(g.o).split(' ').map(x => x.length)) * .62)).toFixed(1)}vw, 72px)` }}>${g.o}</h2><p>${fdLong(g)}<br/>${where(g)} · ${compLabel(g)}</p><${Quarters} L=${L} g=${g}/><${Acts} g=${g} L=${L} finalOf=${finalOf}/></section>` : null}
    <section class="ti-ss"><h2>לאורך העונה</h2>${l ? html`<${Game} f=${l} open=${f => G.A.openGame(f)}/>` : null}${G.up.slice(1, 3).map(f => html`<${Game} key=${f.id} f=${f} open=${f => G.A.openGame(f)}/>`)}</section>
    ${w ? html`<button class="ti-p star" onClick=${() => G.A.openPlayer(w.p)}><span class="im"><${Photo} u=${w.p[6]} k=${w.p[9]} fallback=""/></span><span class="tx"><i>מצטיין המשחק האחרון</i><b>${w.p[1]}</b><i class="num">${statLine(w.w)}</i></span></button>` : null}
    ${P.length ? html`<section class="ti-pls"><h2>טבלאות</h2>${P.map(p => html`<button key=${p.k} class="ti-gm pl" onClick=${() => G.A.go('stand', p.k)}><span class="d"><b class="num">${p.i}</b><${Px}/></span><span class="in"><span class="nm"><b>${p.n}</b><i class="num">${p.w} נצ׳ · ${p.l} הפ׳</i></span></span></button>`)}</section>` : null}
    ${news().length ? html`<section class="ti-nw"><h2>חדשות המועדון</h2><${NewsList}/><button class="mr" onClick=${() => G.A.go('news')}>לכל הכתבות</button></section>` : null}</div><//>`;
}
export function Sched() {
  const S = useSched();
  return html`<div class="ti">${S.bar}${S.none || S.cal || S.ms.map(([m, a]) => { const r = S.rec(a); return html`<section key=${m} class="ti-m"><header><h2>${m}</h2>${r ? html`<i class="num">${r.w} נצ׳ · ${r.l} הפ׳</i>` : null}<div class="cs" aria-hidden="true">${a.map(f => html`<i key=${f.id} class=${f.r ? won(f) ? 'w' : 'l' : ''}></i>`)}</div></header>${a.map(f => html`<${Game} key=${f.id} f=${f} r=${f === S.nx ? S.ref : null} cls=${f === S.nx ? 'nx' : ''} open=${S.open} lv=${S.lv(f)} now=${S.now}/>`)}</section>`; })}</div>`;
}
/* כל קבוצה היא שורת קלפים: אדום לכל ניצחון, אפור לכל הפסד */
const Seats = ({ r }) => { const w = r.w || 0, l = r.l || 0; return html`<span class="st" aria-hidden="true">${Array.from({ length: w + l }, (_, i) => html`<i key=${i} class=${i < w ? 'w' : ''}></i>`)}</span>`; };
export function Stand({ arg }) {
  const S = useStand(arg);
  return S.none || html`<div class="ti" key=${S.k}>${S.bar}<${Full} S=${S} x=${r => html`<${Seats} r=${r}/>`}/>${S.foot}</div>`;
}
export function Squad() {
  const A = useApp(), s = useSeason();
  if (!DB.PL.length) return html`<${NoSquad}/>`;
  return html`<div class="ti"><div class="ti-sq">${DB.PL.map(p => { const x = avgOf(s, p); return html`<button key=${p[0] + p[1]} class="ti-p" onClick=${() => A.openPlayer(p)}><span class="im"><${Photo} u=${p[6]} k=${p[9]} fallback=${p[0]}/></span><span class="tx"><strong class="num">${p[0]}</strong><b>${split(p[1])[1] || p[1]}</b><i>${p[2]}${x ? html` · <span class="num">${x.avg.pts.toFixed(1)} נק׳</span>` : null}</i></span></button>`; })}</div><${Staff}/></div>`;
}
export const Guide = () => html`<div class="ti ti-gd">${useLinks().map(([l, ic, fn, , n]) => html`<button key=${l} onClick=${fn}><${Icon} n=${ic} s=${36}/><b>${l}</b>${n ? html`<em class="num">${n}</em>` : null}</button>`)}</div>`;
export function GameHero({ g, L }) {
  const now = Date.now(), c = count(g.t, now), p = isPend(g, now), T = [g.h ? ME : g.o, g.h ? g.o : ME];
  return html`<div class="ti ti-gh"><${Wall} rows=${15} M=${[L ? [hv(L.hs, L.as), 'l', liveCap(L)] : g.r ? [sc(g), 'r', won(g) ? 'ניצחון' : 'הפסד'] : p ? ['-', 'p', 'ממתין לתוצאה'] : ['0', 'c', c.l, g.t > now && g.t]]}/>${T.map((n, i) => html`<div key=${n} class=${cx('ti-gm tm', n !== ME && 'b')}><${Px}/><div class="in"><${Crest} n=${n} s=${36}/><span class="nm"><b>${n}</b></span>${L ? html`<strong class="num">${i ? L.as : L.hs}</strong>` : g.r ? html`<strong class="num">${g.h ? g.r[i] : g.r[1 - i]}</strong>` : null}</div></div>`)}
    <section class="ti-nx"><p>${L ? html`<span class="live-pill">לייב</span> ` : null}${fdLong(g)}<br/>${where(g)} · ${compLabel(g)}</p><${Quarters} L=${L} g=${g}/><${Acts} g=${g} L=${L} kind=${g.r ? 'prev' : 'next'} finalOf=${finalOf} go=${false}/></section></div>`;
}
export const PlayerHero = ({ p }) => { const s = useSeason(); return html`<div class="ti ti-ph"><div class="ti-p big"><span class="im"><${Photo} u=${p[6]} k=${p[9]} fallback=""/></span><div class="tx"><strong class="num">${p[0]}</strong><h1>${p[1]}</h1><i>${bio(p)}</i><${Avgs} x=${avgOf(s, p)}/></div></div></div>`; };
export const Stats = ({ s }) => html`<section class="ti-s0"><${Wall} rows=${18} M=${[[String(s.w) + '-' + s.l, 'a', html`${s.w} ניצחונות · ${s.l === 1 ? 'הפסד אחד' : s.l + ' הפסדים'}`]]}/></section>`;
