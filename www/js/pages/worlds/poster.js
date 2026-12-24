/* "כרזה": קיר של אותיות. כל מילה נמתחת לרוחב, כל מסך הוא גיליון בצבע אחד, והתפריט כתוב לאורך השוליים */
import { html, cx, useApp, useState, Crest, Photo, ME, compLabel, won, fmt, fdLong, count, Score, End, Acts, Quarters, where, split, name, tap, isEn, isPend, useGames, Gate, places, useStar, statLine, news, NewsList, useSched, useStand, plus, useSeason, avgOf, Avgs, bio, NAVS, Dot, useLinks, NoSquad, Staff, DB, finalOf, LiveSc, liveCap } from './base.js';

/* כל מילה בשורה משלה, ברוחב המלא */
const Wall = ({ t, w = 78, cap = 30, vh = 14, h: H = 'h2' }) => html`<${H} class="po-w">${name(t).split(' ').map((x, i) => html`<span key=${i} style=${{ fontSize: `min(${Math.min(cap, w / (x.length * (isEn() ? .69 : .63))).toFixed(1)}vw, ${vh}vh)` }}>${x}</span>`)}<//>`;
export const Nav = ({ on, go }) => html`<div class="po-rail">${NAVS.map(([k, l]) => html`<button key=${k} class=${on === k ? 'on' : ''} aria-current=${on === k ? 'page' : undefined} onClick=${() => go(k)}><span>${l}</span>${k === 'more' ? html`<${Dot}/>` : null}</button>`)}</div>`;
function Next({ g, L, v, l, small, one }) {
  return html`<section class="po-s red"><p class="k">${L ? html`<span class="live-pill">לייב</span>` : g.h ? 'הפועל מארחת את' : 'הפועל מתארחת אצל'}</p><${Wall} t=${g.o} h=${one ? 'h1' : 'h2'}/>
    <div class="ct"><b class=${cx('num ltr', small && 's')}>${v}</b><span>${l}<${Crest} n=${g.o} s=${54}/></span></div><p class="i"><b>${fdLong(g)}</b><br/>${where(g)} · ${compLabel(g)}</p><${Quarters} L=${L} g=${g}/><${Acts} g=${g} L=${L} finalOf=${finalOf} go=${!one}/></section>`;
}
function Last({ g, star, one }) {
  const A = useApp();
  return html`<section class="po-s ink"><p class="k">${won(g) ? 'ניצחון' : 'הפסד'} · ${fmt.wd(g.t)} ${fmt.dm(g.t)}</p><div class="sc num"><b>${g.r[0]}</b><b class="o">${g.r[1]}</b></div><h2 class="vs">${g.h ? 'מול' : 'אצל'} ${g.o}</h2>
    ${star && star.own ? html`<div class="pf">${star.rows.slice(0, 3).map(({ w, p }) => html`<p key=${p[7]} ...${tap(() => A.openPlayer(p))}><b>${p[1]}</b><i class="num">${statLine(w)}</i></p>`)}</div>` : html`<p class="i">${where(g)} · ${compLabel(g)}</p>`}<${Acts} g=${g} kind="prev" finalOf=${finalOf} go=${!one}/></section>`;
}
export function Home() {
  const G = useGames(), star = useStar(G.ls), P = places(), N = news();
  return html`<${Gate} g=${G}><div class="po">${G.nx ? html`<${Next} g=${G.nx} L=${G.L} v=${G.v} l=${G.l} small=${G.small}/>` : null}${G.ls ? html`<${Last} g=${G.ls} star=${star}/>` : null}
    ${P.length ? html`<section class="po-s pl">${P.map(p => html`<button key=${p.k} onClick=${() => G.A.go('stand', p.k)}><span>מקום</span><b class="num">${p.i}</b><i>${p.n}<br/><span class="num">${p.w} נצ׳ · ${p.l} הפ׳</span></i></button>`)}</section>` : null}
    ${star ? html`<section class="po-s red st" ...${tap(() => G.A.openPlayer(star.rows[0].p))}><p class="k">הבולט מול ${star.g.o}</p><${Wall} t=${split(star.rows[0].p[1])[1] || star.rows[0].p[1]} cap=${40}/><${Photo} u=${star.rows[0].p[6]} k=${star.rows[0].p[9]} fallback=""/><p class="i num"><b>${statLine(star.rows[0].w)}</b></p></section>` : null}
    ${N.length ? html`<section class="po-s nw"><h2 class="vs">חדשות</h2><${NewsList} n=${5}/><button class="mr" onClick=${() => G.A.go('news')}>לכל הכתבות</button></section>` : null}</div><//>`;
}
export function Sched() {
  const S = useSched();
  return html`<div class="po">${S.bar}${S.none || S.ms.map(([m, a]) => { const r = S.rec(a); return html`<section key=${m} class="po-m"><h2>${m}${r ? html`<i class="num">${r.w} נצ׳ · ${r.l} הפ׳</i>` : null}</h2>${a.map(f => html`<div key=${f.id} ref=${f === S.nx ? S.ref : null} class=${cx('po-g', f.h ? 'h' : 'a', f === S.nx && 'nx', f.r && 'dn')} ...${tap(() => S.open(f))}><b class="d num">${fmt.day(f.t)}</b><span class="n" style=${{ fontSize: `min(${(56 / (name(f.o).length * .6)).toFixed(1)}vw, 38px)` }}>${f.o}</span><span class="m">${fmt.wd(f.t)} · ${f.h ? 'בית' : 'חוץ'} · ${compLabel(f)}</span><${End} g=${f} lv=${S.lv(f)} now=${S.now}/></div>`)}</section>`; })}</div>`;
}
/* גודל האות הוא המקום בטבלה */
export function Stand({ arg }) {
  const S = useStand(arg);
  return S.none || html`<div class="po" key=${S.k}>${S.bar}${S.G.map(([t, R, cut]) => html`<section key=${t} class="po-t">${t ? html`<h2>${t}</h2>` : null}${R.map((r, i) => html`<div key=${r.n} class=${cx('r', r.n === ME && 'me')} style=${{ '--f': `min(${Math.max(18, 54 - i * 4.5)}px, ${((i ? 50 : 62) / (name(r.n).length * .62)).toFixed(1)}vw)` }}><b class="p num">${r.i}</b><span class="n">${r.n}</span><span class="v num ltr">${r.w ?? '—'}–${r.l ?? '—'}<i>${r.d == null ? '' : plus(r.d)}</i></span></div>${cut[i + 1] && R.length > i + 1 ? html`<p class="cut" key=${'c' + i}>${cut[i + 1]}</p>` : null}`)}</section>`)}${S.foot}</div>`;
}
const MEM = { p: 0 };
export function Squad() {
  const A = useApp(), s = useSeason(), [i, setI0] = useState(MEM.p), setI = v => { MEM.p = v; setI0(v); };
  if (!DB.PL.length) return html`<${NoSquad}/>`;
  return html`<div class="po sq">${DB.PL.map((p, j) => { const [a, b] = split(p[1]), on = i === j, t = b || a; return html`<section key=${p[0] + p[1]} class=${cx('po-p', on && 'on')}><button onClick=${() => setI(on ? -1 : j)} aria-expanded=${String(on)}><b class="num">${p[0]}</b><span style=${{ fontSize: `min(${(62 / (t.length * (isEn() ? .68 : .62))).toFixed(1)}vw, 62px)` }}>${t}</span></button>
    ${on ? html`<div class="op fade-in"><${Photo} u=${p[6]} k=${p[9]} fallback=${p[0]}/><div><p>${p[1]}</p><p>${bio(p)}</p><${Avgs} x=${avgOf(s, p)}/><button onClick=${() => A.openPlayer(p)}>לעמוד השחקן</button></div></div>` : null}</section>`; })}<${Staff}/></div>`;
}
export const Guide = () => html`<div class="po po-gd">${useLinks().map(([l, , fn, sub, n]) => html`<button key=${l} onClick=${fn}><span style=${{ fontSize: `min(${(74 / (name(l).length * .62)).toFixed(1)}vw, 60px)` }}>${l}</span>${sub ? html`<i>${sub}</i>` : null}${n ? html`<em class="num">${n}</em>` : null}</button>`)}</div>`;
export function GameHero({ g, L }) { const c = count(g.t, Date.now()), star = useStar(null); return html`<div class="po">${g.r && !L ? html`<${Last} g=${g} star=${star} one=${1}/>` : html`<${Next} g=${g} L=${L} one=${1} v=${L ? html`<${LiveSc} L=${L}/>` : isPend(g, Date.now()) ? '?' : c.v} l=${L ? liveCap(L) : isPend(g, Date.now()) ? 'ממתין לתוצאה' : c.l} small=${!!(L || c.hm)}/>`}</div>`; }
export const PlayerHero = ({ p }) => { const s = useSeason(), [a, b] = split(p[1]); return html`<section class="po-s red st pl1"><p class="k">${bio(p)}</p><${Wall} t=${b || a} cap=${40} h="h1"/><b class="no num">${p[0]}</b><${Photo} u=${p[6]} k=${p[9]} fallback=""/><${Avgs} x=${avgOf(s, p)}/></section>`; };
export const Stats = ({ s }) => html`<section class="po-s red wl"><b class="num">${s.w}</b><span>ניצחונות</span><b class="num o">${s.l}</b><span>הפסדים</span></section>`;
