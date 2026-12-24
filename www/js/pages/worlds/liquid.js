/* "זכוכית נוזלית": מרכז בקרה. כל נתון הוא מודול זכוכית, המחוונים מתמלאים לפי אחוז הניצחונות, והמשחקים הם כרטיסים בארנק */
import { html, cx, useApp, useState, useEffect, useRef, Icon, Crest, Photo, ME, compLabel, won, fmt, fdLong, count, Score, End, Acts, Quarters, where, split, tap, isPend, useGames, Gate, places, useStar, statLine, news, NewsList, useSched, useStand, plus, pct, useSeason, avgOf, Avgs, bio, NAVS, Dot, useLinks, NoSquad, Staff, DB, finalOf, LiveSc, liveCap } from './base.js';

/* קפסולה אחת לארבעת העמודים; רק הפעיל מציג את השם שלו, בתוך העדשה. "עוד" הוא כפתור עגול לידה */
export const Nav = ({ on, go }) => html`<div class="lz-nav"><div class="nav-in">${NAVS.slice(0, 4).map(([k, l, ic]) => html`<button key=${k} class=${on === k ? 'on' : ''} aria-label=${l} aria-current=${on === k ? 'page' : undefined} onClick=${() => go(k)}><${Icon} n=${ic} s=${24}/><span>${l}</span></button>`)}</div>
  <button class=${cx('mo', on === 'more' && 'on')} aria-label="עוד" aria-current=${on === 'more' ? 'page' : undefined} onClick=${() => go('more')}><${Icon} n="more" s=${24}/><${Dot}/></button></div>`;
const Tank = ({ p, go }) => html`<button class="lz-m lz-tk" onClick=${go}><u style=${{ height: Math.max(10, pct(p) * 100) + '%' }}></u><i>${p.n}</i><b class="num">${p.i}</b><span class="num">${p.w} נצ׳ · ${p.l} הפ׳</span></button>`;
export function Home() {
  const G = useGames(), star = useStar(G.ls), g = G.nx, l = G.ls, P = places(), w = star && star.rows[0], A = G.A, f = G.up[1];
  return html`<${Gate} g=${G}><div class="lz">${g ? html`<section class="lz-m red hero"><p class="k">${G.L ? html`<span class="live-pill">לייב</span> ` : null}${compLabel(g)}</p><div class="md"><div><b class=${cx('num ltr', G.small && 's')}>${G.v}</b><i>${G.l}</i></div><${Crest} n=${g.o} s=${104}/></div><h2>${g.h ? 'מול' : 'אצל'} ${g.o}</h2><p>${fdLong(g)}<br/>${where(g)}</p><${Quarters} L=${G.L} g=${g}/><${Acts} g=${g} L=${G.L} finalOf=${finalOf}/></section>` : null}
    <div class="lz-gr">${P.map(p => html`<${Tank} key=${p.k} p=${p} go=${() => A.go('stand', p.k)}/>`)}
      <div class="qk">${[['תקצירים', 'play', () => A.go('clips')], ['סטטיסטיקה', 'chart', () => A.go('stats')], ['כרטיסים', 'tix', () => A.go('tix')], ['הכרטיסים שלי', 'qr', () => A.go('mytix')]].map(([t, ic, fn]) => html`<button key=${t} onClick=${fn} aria-label=${t}><${Icon} n=${ic} s=${25}/></button>`)}</div>
      ${l ? html`<div class="lz-m sq" ...${tap(() => A.openGame(l))}><i>${won(l) ? 'ניצחון' : 'הפסד'} · ${fmt.dm(l.t)}</i><${Crest} n=${l.o} s=${46}/><b>${l.o}</b><${Score} r=${l.r} h=${l.h}/></div>` : null}
      ${f ? html`<div class="lz-m sq" ...${tap(() => A.openGame(f))}><i>המשחק שאחריו</i><${Crest} n=${f.o} s=${46}/><b>${f.o}</b><span class="num">${fmt.wd(f.t)} · ${fmt.dm(f.t)}</span></div>` : null}
      ${w ? html`<div class="lz-m wd0" ...${tap(() => A.openPlayer(w.p))}><span class="im"><${Photo} u=${w.p[6]} k=${w.p[9]} fallback="" cls="abs-fill"/></span><div><i>הבולט מול ${star.g.o}</i><b>${w.p[1]}</b><span class="num">${statLine(w.w)}</span></div></div>` : null}
      ${news().length ? html`<div class="lz-m wd0 nw"><h2>חדשות המועדון</h2><${NewsList} n=${3}/><button class="mr" onClick=${() => A.go('news')}>לכל הכתבות</button></div>` : null}</div></div><//>`;
}
/* ארנק: הכרטיסים מונחים זה על זה, והנבחר נפתח */
const SEL = { id: null };
export function Sched() {
  const S = useSched({ at: .22 }), [sel, setSel0] = useState(SEL.id), set = v => { SEL.id = v; setSel0(v); }, cur = sel ?? (S.nx && S.nx.id);
  return html`<div class="lz">${S.bar}${S.none || S.ms.map(([m, a]) => { const r = S.rec(a); return html`<section key=${m} class="lz-w"><h2>${m}${r ? html`<i class="num">${r.w} נצ׳ · ${r.l} הפ׳</i>` : null}</h2>${a.map(f => { const on = cur === f.id; return html`<div key=${f.id} ref=${f === S.nx ? S.ref : null} class=${cx('p', f.h ? 'h' : 'a', on && 'on')}><div class="t" ...${tap(() => set(on ? 0 : f.id))} aria-expanded=${String(on)}><${Crest} n=${f.o} s=${38}/><span><b>${f.o}</b><i>${fmt.wd(f.t)} ${fmt.dm(f.t)} · ${f.h ? 'בית' : 'חוץ'}</i></span><${End} g=${f} lv=${S.lv(f)} now=${S.now} bell=${false}/></div>${on ? html`<div class="x fade-in"><p>${compLabel(f)}<br/>${where(f)}</p><${Acts} g=${f} L=${S.lv(f)} kind=${f.r ? 'prev' : 'next'} finalOf=${finalOf} go=${false}/><button class="gp" onClick=${() => S.open(f)}>לעמוד המשחק</button></div>` : null}</div>`; })}</section>`; })}</div>`;
}
/* מבחנות: הנוזל עולה לפי אחוז הניצחונות */
export function Stand({ arg }) {
  const S = useStand(arg);
  return S.none || html`<div class="lz" key=${S.k}>${S.bar}${S.G.map(([t, R, cut]) => html`<section key=${t} class="lz-t">${t ? html`<h2>${t}</h2>` : null}${R.map((r, i) => html`<div key=${r.n} class=${cx('r', r.n === ME && 'me')}><u style=${{ width: 10 + pct(r) * 90 + '%' }}></u><b class="i num">${r.i}</b><${Crest} n=${r.n} s=${28}/><span class="n">${r.n}</span><b class="num ltr">${r.w ?? '—'}–${r.l ?? '—'}</b><i class="num ltr">${r.d == null ? '' : plus(r.d)}</i></div>${cut[i + 1] && R.length > i + 1 ? html`<p class="cut" key=${'c' + i}>${cut[i + 1]}</p>` : null}`)}</section>`)}${S.foot}</div>`;
}
const MEM = { i: 0 };
/* קאבר-פלואו: הכרטיס שבמרכז ישר, והשאר מוטים לעומק */
export function Squad() {
  const A = useApp(), s = useSeason(), box = useRef(null), [i, setI0] = useState(MEM.i), n = DB.PL.length, p = DB.PL[i] || DB.PL[0], setI = v => { MEM.i = v; setI0(v); };
  const to = (j, smooth = true) => { const b = box.current, e = b && b.children[j]; if (e) b.scrollBy({ left: e.getBoundingClientRect().left + e.offsetWidth / 2 - b.getBoundingClientRect().left - b.offsetWidth / 2, behavior: smooth ? 'smooth' : 'instant' }); };
  const lay = () => { const b = box.current; if (!b) return; const q = b.getBoundingClientRect(), mid = q.left + q.width / 2; let best = 0, bd = 1e9; [...b.children].forEach((e, j) => { const c = b.offsetWidth ? e.offsetLeft + e.offsetWidth / 2 - b.scrollLeft + q.left - b.offsetLeft : 0, d = (c - mid) / e.offsetWidth, k = Math.max(-1, Math.min(1, d)); if (Math.abs(d) < bd) { bd = Math.abs(d); best = j; } e.firstChild.style.transform = `perspective(700px) translateX(${-k * 24}px) rotateY(${-k * 48}deg) scale(${1 - Math.abs(k) * .12})`; e.style.zIndex = 50 - Math.round(Math.abs(d) * 5); }); if (best !== MEM.i) setI(best); };
  useEffect(() => { let t = 0; const f = () => { const b = box.current; if (b && b.offsetWidth) { to(MEM.i, false); lay(); } else if (t++ < 30) setTimeout(f, 150); }; f(); }, [n]);
  if (!p) return html`<${NoSquad}/>`;
  return html`<div class="lz"><div class="lz-cf" ref=${box} onScroll=${() => requestAnimationFrame(lay)} data-x>${DB.PL.map((x, j) => html`<button key=${x[0] + x[1]} onClick=${() => j === i ? A.openPlayer(x) : to(j)} aria-label=${x[1]}><span><${Photo} u=${x[6]} k=${x[9]} fallback=${x[0]} cls="abs-fill"/><b class="num">${x[0]}</b></span></button>`)}</div>
    <section class="lz-m pl"><h1><b class="num">${p[0]}</b> ${p[1]}</h1><p>${bio(p)}</p><${Avgs} x=${avgOf(s, p)}/><div class="lk-acts"><button class="go" onClick=${() => A.openPlayer(p)}>לעמוד השחקן</button></div></section>
    <div class="lz-th">${DB.PL.map((x, j) => html`<button key=${x[0] + x[1]} class=${cx('num', j === i && 'on')} onClick=${() => to(j)} aria-label=${x[1]}>${x[0]}</button>`)}</div><${Staff} cls="lz-m"/></div>`;
}
export const Guide = () => html`<div class="lz lz-gd">${useLinks().map(([l, ic, fn, sub, n], i) => html`<button key=${l} class=${cx('lz-m', ['w2 red', 't2', '', '', 'w2', '', '', '', ''][i])} onClick=${fn}><${Icon} n=${ic} s=${30}/><b>${l}</b>${sub && [0, 1, 4].includes(i) ? html`<i>${sub}</i>` : null}${n ? html`<em class="w-dot num">${n}</em>` : null}</button>`)}</div>`;
export function GameHero({ g, L }) {
  const now = Date.now(), c = count(g.t, now), p = isPend(g, now), T = [g.h ? ME : g.o, g.h ? g.o : ME];
  return html`<div class="lz"><section class="lz-m red hero gh"><p class="k">${L ? html`<span class="live-pill">לייב</span> ` : null}${compLabel(g)}</p><div class="vs">${T.map((n, i) => html`${i ? html`<div key="m" class="mm"><b class=${cx('num ltr', (L || g.r || c.hm) && 's')}>${L ? html`<${LiveSc} L=${L}/>` : g.r ? html`<${Score} r=${g.r} h=${g.h}/>` : p ? '?' : c.v}</b><i>${L ? liveCap(L) : g.r ? (won(g) ? 'ניצחון' : 'הפסד') : p ? 'ממתין לתוצאה' : c.l}</i></div>` : null}<span key=${n}><${Crest} n=${n} s=${70}/><b>${n}</b></span>`)}</div><p>${fdLong(g)} · ${where(g)}</p><${Quarters} L=${L} g=${g}/><${Acts} g=${g} L=${L} kind=${g.r ? 'prev' : 'next'} finalOf=${finalOf} go=${false}/></section></div>`;
}
export const PlayerHero = ({ p }) => { const s = useSeason(); return html`<div class="lz li-ph"><div class="im"><${Photo} u=${p[6]} k=${p[9]} fallback=${p[0]} cls="abs-fill"/></div><section class="lz-m pl"><h1><b class="num">${p[0]}</b> ${p[1]}</h1><p>${bio(p)}</p><${Avgs} x=${avgOf(s, p)}/></section></div>`; };
export const Stats = ({ s }) => html`<section class="lz-gr s0"><div class="lz-m lz-tk"><u style=${{ height: s.pct + '%' }}></u><i>ניצחונות</i><b class="num">${s.w}</b><span class="num ltr">${s.pct}%</span></div><div class="lz-m lz-tk"><u style=${{ height: Math.max(6, 100 - s.pct) + '%' }}></u><i>הפסדים</i><b class="num">${s.l}</b><span class="num ltr">${100 - s.pct}%</span></div></section>`;
