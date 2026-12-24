/* "לוח תוצאות": לוח מתהפך כמו באולם נוסעים. כל אות היא קלף, וכשנתון משתנה הקלפים מתהפכים אליו */
import { html, cx, useApp, useState, useEffect, useRef, Icon, Crest, Photo, ME, compLabel, won, fmt, fdLong, left, two, count, Acts, Quarters, Bell, where, split, name, tap, isPend, isEn, useGames, Gate, places, useStar, news, NewsList, useSched, useStand, plus, useSeason, avgOf, Avgs, bio, NAVS, Dot, useLinks, NoSquad, Staff, DB, finalOf, liveCap, tt, played, f1, statLine } from './base.js';

/* שורת קלפים ברוחב n. התרגום קודם לפיצול לאותיות */
export function Flap({ t, n = 0, cls, w = 340, max = 22 }) {
  const s = name(String(t ?? '')), heb = /[א-ת]/.test(s), len = Math.max(n, s.length), pad = heb || isEn() ? s.padEnd(len) : s.padStart(len), was = useRef(''), old = was.current; useEffect(() => { was.current = pad; });
  const c = Math.min(max, Math.floor((w - (len - 1) * 2) / len));
  /* שם ארוך מדי לקלפים קריאים מופיע על לוחית אחת */
  if (c < 9 && len > 8) return html`<span class=${cx('fl one', !heb && 'ltr', cls)} style=${{ width: w, '--c': Math.min(max, w / s.length * 1.55) + 'px' }}><b>${s}</b></span>`;
  return html`<span class=${cx('fl', !heb && 'ltr', cls)} role="img" aria-label=${s} style=${{ '--c': c + 'px' }}>${[...pad].map((ch, i) => html`<i key=${i + ch + (old && old[i] === ch ? '' : pad)} aria-hidden="true" class=${old[i] === ch ? 'q' : ''} style=${{ '--d': i * 22 + 'ms' }}>${ch === ' ' ? '\u00a0' : ch}</i>`)}</span>`;
}
/* המארחת ראשונה: בעברית מימין, באנגלית משמאל */
const hv = (h, a) => isEn() ? h + '-' + a : a + '-' + h, sc = g => g.h ? hv(g.r[0], g.r[1]) : hv(g.r[1], g.r[0]), res = f => won(f) ? tt('ניצחון', 'Win') : tt('הפסד', 'Loss'), HA = f => f.h ? tt('בית', 'Home') : tt('חוץ', 'Away');
export const Nav = ({ on, go }) => html`<div class="bo-nav">${NAVS.map(([k, l]) => html`<button key=${k} class=${on === k ? 'on' : ''} aria-current=${on === k ? 'page' : undefined} onClick=${() => go(k)}><${Flap} t=${k === 'stand' ? tt('טבלאות', 'Table') : l} w=${isEn() ? 62 : 70} max=${14}/>${k === 'more' ? html`<${Dot}/>` : null}</button>`)}</div>`;
const Row = ({ l, children, onClick, cls }) => html`<div class=${cx('bo-r', cls)} ...${onClick ? tap(onClick) : {}}><span class="l">${l}</span>${children}</div>`;
function Clock({ g }) { const G = useGames(1000), l = left(g.t, G.now); return html`<div class="bo-ck">${[[l.d, 'ימים'], [l.h, 'שעות'], [l.m, 'דקות'], [l.sec, 'שניות']].map(([v, t]) => html`<span key=${t}><${Flap} t=${two(v)} max=${34} w=${72}/><i>${t}</i></span>`)}</div>`; }
export function Home() {
  const G = useGames(), g = G.nx, l = G.ls, L = G.L, star = useStar(l), P = places(), form = played().slice(0, 10).reverse();
  return html`<${Gate} g=${G}><div class="bo"><section class="bo-x">
    ${g ? html`<${Row} l=${L ? html`<span class="live-pill">לייב</span> ${liveCap(L)}` : g.h ? 'הפועל מארחת את' : 'הפועל מתארחת אצל'}><${Flap} t=${g.o} n=${isEn() ? 16 : 14} max=${26}/><//>${L ? html`<${Flap} t=${hv(L.hs, L.as)} max=${56} cls="big"/><${Quarters} L=${L} g=${g}/>` : html`<${Clock} g=${g}/>`}
    <p class="tx">${fdLong(g)}<br/>${where(g)} · ${compLabel(g)}</p><${Acts} g=${g} L=${L} finalOf=${finalOf}/>` : null}</section>
    <section class="bo-x">${l ? html`<${Row} l=${html`המשחק הקודם · ${fmt.dm(l.t)}`} onClick=${() => G.A.openGame(l)}><${Flap} t=${l.o} n=${isEn() ? 16 : 14} max=${22}/><div class="tw"><${Flap} t=${sc(l)} max=${26} w=${150}/><${Flap} t=${res(l)} max=${20} w=${150} cls=${won(l) ? 'r' : ''}/></div><//>` : null}
      ${star ? html`<${Row} l=${html`הבולט · ${statLine(star.rows[0].w)}`} onClick=${() => G.A.openPlayer(star.rows[0].p)}><${Flap} t=${star.rows[0].p[1]} n=${isEn() ? 16 : 14} max=${22}/><//>` : null}</section>
    <section class="bo-x tw">${P.map(p => html`<div key=${p.k} class="bo-r" ...${tap(() => G.A.go('stand', p.k))}><span class="l">${p.n}</span><${Flap} t=${two(p.i)} max=${60} w=${130} cls="r"/><${Flap} t=${p.w + '-' + p.l} max=${20} w=${130}/></div>`)}</section>
    ${form.length ? html`<section class="bo-x"><${Row} l="עשרת המשחקים האחרונים"><span class="bo-f">${form.map(f => html`<span key=${f.id} class=${won(f) ? 'w' : ''} ...${tap(() => G.A.openGame(f))}><b class="num ltr">${plus(f.r[0] - f.r[1])}</b><${Crest} n=${f.o} s=${20}/></span>`)}</span><//></section>` : null}
    ${news().length ? html`<section class="bo-x nw"><span class="l">חדשות המועדון</span><${NewsList}/><button class="mr" onClick=${() => G.A.go('news')}>לכל הכתבות</button></section>` : null}</div><//>`;
}
export function Sched() {
  const S = useSched();
  return html`<div class="bo">${S.bar}${S.none || S.ms.map(([m, a]) => { const r = S.rec(a); return html`<section key=${m} class="bo-x sd"><h2>${m}${r ? html`<i class="num">${r.w} נצ׳ · ${r.l} הפ׳</i>` : null}</h2>${a.map(f => { const v = S.lv(f); return html`<div key=${f.id} ref=${f === S.nx ? S.ref : null} class=${cx('bo-g', f === S.nx && 'nx')} ...${tap(() => S.open(f))}><${Flap} t=${two(fmt.day(f.t))} max=${22} w=${50} cls=${f.h ? 'r' : ''}/><div><${Flap} t=${f.o} n=${13} max=${17} w=${216}/><p>${fmt.wd(f.t)} · ${HA(f)} · ${compLabel(f)}</p></div>
    <div class="e">${v ? html`<${Flap} t=${hv(v.hs, v.as)} w=${72} max=${14} cls="r"/><span class="live-pill">לייב</span>` : f.r ? html`<${Flap} t=${sc(f)} w=${72} max=${14}/><p class=${won(f) ? 'w' : 'ls'}>${res(f)}</p>` : isPend(f, S.now) ? html`<p>ממתין <br/>לתוצאה</p>` : html`${f.tbd ? html`<p>לא סופי</p>` : html`<${Flap} t=${fmt.time(f.t)} w=${72} max=${14}/>`}<${Bell} g=${f}/>`}</div></div>`; })}</section>`; })}</div>`;
}
export function Stand({ arg }) {
  const S = useStand(arg);
  return S.none || html`<div class="bo" key=${S.k}>${S.bar}${S.G.map(([t, R, cut]) => html`<section key=${t} class="bo-x st">${t ? html`<h2>${t}</h2>` : null}${R.map((r, i) => html`<div key=${r.n} class=${cx('bo-g', r.n === ME && 'me')}><${Flap} t=${two(r.i)} max=${17} w=${40} cls=${r.n === ME ? 'r' : ''}/><${Crest} n=${r.n} s=${26}/><div><${Flap} t=${r.n} n=${13} max=${15} w=${190} cls=${r.n === ME ? 'r' : ''}/></div><div class="e"><${Flap} t=${(r.w ?? 0) + '-' + (r.l ?? 0)} n=${4} w=${60} max=${14}/><p class="num ltr">${r.d == null ? '' : plus(r.d)}</p></div></div>${cut[i + 1] && R.length > i + 1 ? html`<p class="cut" key=${'c' + i}>${cut[i + 1]}</p>` : null}`)}</section>`)}${S.foot}</div>`;
}
const MEM = { i: 0 };
/* מסך אחד גדול, ומתחתיו שורות. בחירת שורה מחליפה את השחקן שעל הלוח */
export function Squad() {
  const A = useApp(), s = useSeason(), [i, setI0] = useState(MEM.i), p = DB.PL[i] || DB.PL[0], setI = v => { MEM.i = v; setI0(v); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  if (!p) return html`<${NoSquad}/>`;
  const [a, b] = split(p[1]);
  return html`<div class="bo"><section class="bo-x bo-pl" ...${tap(() => A.openPlayer(p))}><span class="im"><${Photo} key=${p[1]} u=${p[6]} k=${p[9]} fallback=${p[0]} cls="abs-fill"/></span><div><${Flap} t=${two(p[0])} max=${54} w=${120} cls="r"/><${Flap} t=${a} n=${8} max=${17} w=${166}/><${Flap} t=${b || a} n=${8} max=${17} w=${166}/><p>${bio(p)}</p></div><${Avgs} x=${avgOf(s, p)}/></section>
    <section class="bo-x">${DB.PL.map((x, j) => { const v = avgOf(s, x); return html`<button key=${x[0] + x[1]} class=${cx('bo-g pr', i === j && 'on')} onClick=${() => setI(j)} aria-pressed=${String(i === j)}><${Flap} t=${two(x[0])} max=${17} w=${40} cls=${i === j ? 'r' : ''}/><div><${Flap} t=${split(x[1])[1] || x[1]} n=${11} max=${17} w=${205}/></div><div class="e">${v ? html`<${Flap} t=${f1(v.avg.pts)} n=${4} w=${60} max=${14}/><p>נק׳</p>` : null}</div></button>`; })}</section><${Staff} cls="bo-x"/></div>`;
}
export const Guide = () => html`<div class="bo"><section class="bo-x bo-gd">${useLinks().map(([l, ic, fn, sub, n]) => html`<button key=${l} class="bo-g" onClick=${fn}><${Icon} n=${ic} s=${22}/><div><${Flap} t=${l} n=${isEn() ? 13 : 12} max=${20} w=${274}/>${sub ? html`<p>${sub}</p>` : null}</div>${n ? html`<em class="w-dot num">${n}</em>` : null}</button>`)}</section></div>`;
export function GameHero({ g, L }) {
  const now = Date.now(), T = [[g.h ? ME : g.o, L ? L.hs : g.r && (g.h ? g.r[0] : g.r[1])], [g.h ? g.o : ME, L ? L.as : g.r && (g.h ? g.r[1] : g.r[0])]];
  return html`<section class="bo-x bo-gh">${T.map(([n, v]) => html`<div key=${n} class="tm"><${Crest} n=${n} s=${34}/><${Flap} t=${n} n=${isEn() ? 16 : 13} max=${17} w=${v == null ? 290 : 206} cls=${n === ME ? 'r' : ''}/>${v == null ? null : html`<${Flap} t=${v} n=${2} max=${28} w=${70}/>`}</div>`)}${!L && !g.r && !isPend(g, now) ? html`<${Clock} g=${g}/>` : null}
    <p class="tx">${L ? html`<span class="live-pill">לייב</span> ${liveCap(L)}<br/>` : null}${fdLong(g)}<br/>${where(g)} · ${compLabel(g)}</p><${Quarters} L=${L} g=${g}/><${Acts} g=${g} L=${L} kind=${g.r ? 'prev' : 'next'} finalOf=${finalOf} go=${false}/></section>`;
}
export const PlayerHero = ({ p }) => { const s = useSeason(), [a, b] = split(p[1]); return html`<section class="bo-x bo-pl one"><span class="im"><${Photo} u=${p[6]} k=${p[9]} fallback=${p[0]} cls="abs-fill"/></span><div><${Flap} t=${two(p[0])} max=${54} w=${120} cls="r"/><${Flap} t=${a} n=${8} max=${17} w=${166}/><${Flap} t=${b || a} n=${8} max=${17} w=${166}/><p>${bio(p)}</p></div><${Avgs} x=${avgOf(s, p)}/></section>`; };
export const Stats = ({ s }) => html`<section class="bo-x bo-s0"><div class="tw"><div class="bo-r"><span class="l">ניצחונות</span><${Flap} t=${two(s.w)} max=${64} w=${140} cls="r"/></div><div class="bo-r"><span class="l">הפסדים</span><${Flap} t=${two(s.l)} max=${64} w=${140}/></div></div></section>`;
