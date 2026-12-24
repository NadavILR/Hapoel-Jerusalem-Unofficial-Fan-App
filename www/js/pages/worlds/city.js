/* "ירושלים": שלטי רחוב מקרמיקה על קיר אבן. הספירה היא מספר בית, לוח המשחקים – מדרגות, והטבלה – מדרון של טרסות */
import { html, cx, useApp, Icon, Crest, Photo, ME, compLabel, won, fmt, fdLong, count, isCd, Score, End, Acts, Quarters, where, split, name, tap, isPend, isEn, useGames, Gate, places, useStar, statLine, news, NewsList, useSched, useStand, Full, plus, useSeason, avgOf, Avgs, bio, NAVS, Dot, useLinks, NoSquad, Staff, DB, finalOf, LiveSc, liveCap } from './base.js';

const fs = (s, w, max) => ({ fontSize: `min(${(w / (Math.max(...name(s).split(' ').map(x => x.length)) * (isEn() ? .56 : .54))).toFixed(1)}vw, ${max}px)` });
export const Nav = ({ on, go }) => html`<div class="ci-nav">${NAVS.map(([k, l, ic]) => html`<button key=${k} class=${on === k ? 'on' : ''} aria-current=${on === k ? 'page' : undefined} onClick=${() => go(k)}><span><${Icon} n=${ic} s=${23}/></span>${l}${k === 'more' ? html`<${Dot}/>` : null}</button>`)}</div>`;
const Sign = ({ g, L, v, l, small, one }) => html`<section class="ci-sg"><div class="ci-tl sign"><i>${g.h ? 'הפועל מארחת את' : 'הפועל מתארחת אצל'}</i><${one ? 'h1' : 'h2'} style=${fs(g.o, 72, 62)}>${g.o}<//><p>${where(g)}</p>${isCd(v) ? html`<${Crest} n=${g.o} s=${76}/>` : null}</div>
  <div class=${isCd(v) ? 'one' : 'two'}><div class="ci-tl num0"><b class=${cx('num ltr', small && 's')}>${v}</b><i>${l}</i></div>${isCd(v) ? null : html`<div class="ci-tl cr"><${Crest} n=${g.o} s=${88}/></div>`}</div>
  <div class="ci-w"><p>${L ? html`<span class="live-pill">לייב</span> ` : null}<b>${fdLong(g)}</b><br/>${compLabel(g)}</p><${Quarters} L=${L} g=${g}/><${Acts} g=${g} L=${L} kind=${g.r ? 'prev' : 'next'} finalOf=${finalOf} go=${!one}/></div></section>`;
export function Home() {
  const G = useGames(), star = useStar(G.ls), l = G.ls, P = places(), w = star && star.rows[0];
  return html`<${Gate} g=${G}><div class="ci">${G.nx ? html`<${Sign} g=${G.nx} L=${G.L} v=${G.v} l=${G.l} small=${G.small}/>` : null}
    ${P.length ? html`<section class="ci-rk">${P.map(p => html`<button key=${p.k} class="ci-tl" onClick=${() => G.A.go('stand', p.k)}><i>${p.n}</i><b class="num">${p.i}</b><span class="num">${p.w} נצ׳ · ${p.l} הפ׳</span></button>`)}</section>` : null}
    ${l ? html`<section class="ci-ls" ...${tap(() => G.A.openGame(l))}><div class="ci-arch">${w ? html`<${Photo} u=${w.p[6]} k=${w.p[9]} fallback=""/>` : html`<${Crest} n=${l.o} s=${70}/>`}</div><div><i>${won(l) ? 'ניצחון' : 'הפסד'} · ${fmt.wd(l.t)} ${fmt.dm(l.t)}</i><h2>${l.o}</h2><${Score} r=${l.r} h=${l.h}/>${w ? html`<p><b>${w.p[1]}</b><br/><span class="num">${statLine(w.w)}</span></p>` : null}</div></section>` : null}
    ${G.up[1] ? html`<section class="ci-nxs"><h2>בהמשך הדרך</h2>${G.up.slice(1, 4).map((f, i) => html`<div key=${f.id} style=${{ marginInlineStart: i * 22 + 'px' }} class="ci-sp" ...${tap(() => G.A.openGame(f))}><b class="d num">${fmt.day(f.t)}</b><span><b>${f.o}</b><i>${fmt.wd(f.t)} · ${f.h ? 'בית' : 'חוץ'}</i></span><${End} g=${f} bell=${false}/></div>`)}</section>` : null}
    ${news().length ? html`<section class="ci-w nw"><h2>מודעות על הקיר</h2><${NewsList}/><button class="mr" onClick=${() => G.A.go('news')}>לכל הכתבות</button></section>` : null}</div><//>`;
}
const stair = i => { const k = i % 8; return (k < 5 ? k : 8 - k) * 15; };
export function Sched() {
  const S = useSched(); let n = -1;
  return html`<div class="ci">${S.bar}${S.none || S.cal || S.ms.map(([m, a]) => { const r = S.rec(a); return html`<section key=${m} class="ci-m"><h2 class="ci-tl">${m}${r ? html`<i class="num">${r.w} נצ׳ · ${r.l} הפ׳</i>` : null}</h2>${a.map(f => { n++; const s = stair(n); return html`<div key=${f.id} ref=${f === S.nx ? S.ref : null} class=${cx('ci-sp', f.h ? 'h' : 'a', f === S.nx && 'nx')} style=${{ marginInlineStart: s + 'px', marginInlineEnd: 60 - s + 'px' }} ...${tap(() => S.open(f))}><b class="d num">${fmt.day(f.t)}</b><span><b>${f.o}</b><i>${fmt.wd(f.t)} · ${f.h ? 'בית' : 'חוץ'} · ${compLabel(f)}</i></span><${End} g=${f} lv=${S.lv(f)} now=${S.now}/></div>`; })}</section>`; })}</div>`;
}
/* טרסות: כל מקום נוסף הוא טרסה רחבה יותר במורד ההר */
export function Stand({ arg }) {
  const S = useStand(arg);
  return S.none || html`<div class="ci" key=${S.k}>${S.bar}<${Full} S=${S}/>${S.foot}</div>`;
}
export function Squad() {
  const A = useApp(), s = useSeason();
  if (!DB.PL.length) return html`<${NoSquad}/>`;
  return html`<div class="ci"><div class="ci-sq">${DB.PL.map((p, i) => { const [a, b] = split(p[1]), x = avgOf(s, p); return html`<button key=${p[0] + p[1]} class=${cx(['st', 'dm', 'ar'][i % 3])} onClick=${() => A.openPlayer(p)}><span class="im"><${Photo} u=${p[6]} k=${p[9]} fallback=${p[0]} cls="abs-fill"/></span><span class="ci-tl"><b class="no num">${p[0]}</b><span><i>${a}</i><b>${b || a}</b></span></span><i class="num">${x ? html`${x.avg.pts.toFixed(1)} נק׳` : p[2]}</i></button>`; })}</div><${Staff} cls="ci-w"/></div>`;
}
export const Guide = () => html`<div class="ci"><div class="ci-gd">${useLinks().map(([l, ic, fn, , n]) => html`<button key=${l} onClick=${fn}><span><${Icon} n=${ic} s=${34}/></span><b class="ci-tl">${l}</b>${n ? html`<em class="w-dot num">${n}</em>` : null}</button>`)}</div></div>`;
export function GameHero({ g, L }) {
  const now = Date.now(), c = count(g.t, now), p = isPend(g, now);
  return html`<div class="ci">${html`<${Sign} g=${g} L=${L} one=${1} small=${!!(L || g.r || p)} v=${L ? html`<${LiveSc} L=${L}/>` : g.r ? html`<${Score} r=${g.r} h=${g.h}/>` : p ? '?' : c.v} l=${L ? liveCap(L) : g.r ? (won(g) ? 'ניצחון' : 'הפסד') : p ? 'ממתין לתוצאה' : c.l}/>`}</div>`;
}
export const PlayerHero = ({ p }) => { const s = useSeason(); return html`<div class="ci ci-ph"><div class="ci-arch"><${Photo} u=${p[6]} k=${p[9]} fallback=${p[0]}/></div><div class="ci-tl sign"><b class="no num">${p[0]}</b><h1 style=${fs(p[1], 60, 44)}>${p[1]}</h1><p>${bio(p)}</p></div><div class="ci-w"><${Avgs} x=${avgOf(s, p)}/></div></div>`; };
export const Stats = ({ s }) => html`<section class="ci-rk s0"><div class="ci-tl"><i>ניצחונות</i><b class="num">${s.w}</b></div><div class="ci-tl"><i>הפסדים</i><b class="num">${s.l}</b></div></section>`;
