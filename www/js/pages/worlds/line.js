/* "הקו האדום": העונה היא קו של הרכבת הקלה. מסך הבית הוא הקו עצמו, הטבלה היא מסילות, והסגל יושב בקרונות */
import { html, cx, useApp, Icon, Crest, Photo, ME, compLabel, won, fmt, fdLong, count, Score, End, Acts, Quarters, where, split, name, tap, isPend, isEn, useGames, Gate, places, useStar, statLine, news, NewsList, useSched, useStand, plus, pct, useSeason, avgOf, Avgs, bio, NAVS, Dot, useLinks, NoSquad, Staff, DB, finalOf, LiveSc, liveCap, whenT, tt } from './base.js';

export const Nav = ({ on, go }) => html`<div class="ra-nav"><div class="tr">${NAVS.map(([k, l, ic]) => html`<button key=${k} class=${on === k ? 'on' : ''} aria-current=${on === k ? 'page' : undefined} onClick=${() => go(k)}><span><${Icon} n=${ic} s=${22}/></span>${l}${k === 'more' ? html`<${Dot}/>` : null}</button>`)}</div></div>`;
/* שלט תחנה */
const Sign = ({ g, k, v, l, small, L, one }) => html`<section class="ra-sg"><header><b>1</b><span>${k}</span></header><${one ? 'h1' : 'h2'} style=${{ fontSize: Math.min(54, 330 / (Math.max(...name(g.o).split(' ').map(x => x.length)) * .56)) + 'px' }}>${g.o}<//><p>${fdLong(g)}<br/>${where(g)} · ${compLabel(g)}</p><footer><b class=${cx('num ltr', small && 's')}>${v}</b><i>${l}</i><${Crest} n=${g.o} s=${58}/></footer></section>`;
const Stop = ({ cls, children, big, onClick }) => html`<div class=${cx('ra-st', cls, big && 'big')} ...${onClick ? tap(onClick) : {}}><u></u><div>${children}</div></div>`;
export function Home() {
  const G = useGames(), star = useStar(G.ls), l = G.ls, g = G.nx, P = places(), w = star && star.rows[0];
  return html`<${Gate} g=${G}><div class="ra"><div class="ra-ln">
    ${l ? html`<${Stop} cls="dn" onClick=${() => G.A.openGame(l)}><i>התחנה הקודמת · ${fmt.wd(l.t)} ${fmt.dm(l.t)}</i><div class="rw"><h2>${l.o}</h2><${End} g=${l}/></div>${w ? html`<p><b>${w.p[1]}</b> <span class="num">${statLine(w.w)}</span></p>` : null}<//>` : null}
    <div class="ra-now"><span class="tm"><${Icon} n="live" s=${18}/></span><b>${G.L ? 'הרכבת בתחנה' : 'אתם כאן'}</b></div>
    ${g ? html`<${Stop} big=${1}><${Sign} g=${g} L=${G.L} k=${G.L ? html`<span class="live-pill">לייב</span>` : 'התחנה הבאה'} v=${G.v} l=${G.l} small=${G.small}/><${Quarters} L=${G.L} g=${g}/><${Acts} g=${g} L=${G.L} finalOf=${finalOf}/><//>` : null}
    ${G.up.slice(1, 4).map(f => html`<${Stop} key=${f.id} onClick=${() => G.A.openGame(f)}><div class="rw"><h2>${f.o}</h2><b class="num">${whenT(f)}</b></div><i>${fmt.wd(f.t)} ${fmt.dm(f.t)} · ${f.h ? 'בית' : 'חוץ'} · ${compLabel(f)}</i><//>`)}
    ${P.length ? html`<${Stop} cls="xc"><i>תחנות מעבר</i><div class="ra-xc">${P.map(p => html`<button key=${p.k} onClick=${() => G.A.go('stand', p.k)}><b class="num">${p.i}</b><span>${p.n}<i class="num">${p.w} נצ׳ · ${p.l} הפ׳</i></span></button>`)}</div><//>` : null}
    ${news().length ? html`<${Stop} cls="end"><i>עדכוני נוסעים</i><${NewsList}/><button class="mr" onClick=${() => G.A.go('news')}>לכל הכתבות</button><//>` : null}</div></div><//>`;
}
/* לוח זמנים: שעה, יעד, רציף */
export function Sched() {
  const S = useSched();
  return html`<div class="ra">${S.bar}${S.none || S.ms.map(([m, a]) => { const r = S.rec(a); return html`<section key=${m} class="ra-m"><h2>${m}${r ? html`<i class="num">${r.w} נצ׳ · ${r.l} הפ׳</i>` : null}</h2>${a.map(f => html`<div key=${f.id} ref=${f === S.nx ? S.ref : null} class=${cx('ra-g', f === S.nx && 'nx', (f.r || isPend(f, S.now)) && 'dn')} ...${tap(() => S.open(f))}><span class="d"><b class="num">${fmt.day(f.t)}</b><i>${fmt.wd(f.t)}</i></span><u></u><span class="n"><b>${f.o}</b><i>${compLabel(f)}</i></span><span class="pf">${f.h ? 'בית' : 'חוץ'}</span><${End} g=${f} lv=${S.lv(f)} now=${S.now}/></div>`)}</section>`; })}</div>`;
}
/* כל קבוצה היא רכבת, והיא התקדמה במסילה לפי אחוז הניצחונות */
export function Stand({ arg }) {
  const S = useStand(arg);
  return S.none || html`<div class="ra" key=${S.k}>${S.bar}${S.G.map(([t, R, cut]) => html`<section key=${t} class="ra-t">${t ? html`<h2>${t}</h2>` : null}${R.map((r, i) => html`<div key=${r.n} class=${cx('r', r.n === ME && 'me')}><b class="i num">${r.i}</b><div class="tk"><div class="trn" style=${{ width: 62 + pct(r) * 38 + '%' }}><${Crest} n=${r.n} s=${24}/><b>${r.n}</b></div></div><span class="v"><b class="num ltr">${r.w ?? '—'}–${r.l ?? '—'}</b><i class="num ltr">${r.d == null ? '' : plus(r.d)}</i></span></div>${cut[i + 1] && R.length > i + 1 ? html`<p class="cut" key=${'c' + i}>${cut[i + 1]}</p>` : null}`)}</section>`)}${S.foot}</div>`;
}
export function Squad() {
  const A = useApp(), s = useSeason(), C = []; DB.PL.forEach((p, i) => { if (i % 3) C[C.length - 1].push(p); else C.push([p]); });
  if (!DB.PL.length) return html`<${NoSquad}/>`;
  return html`<div class="ra ra-sq">${C.map((c, i) => html`<section key=${i} class=${cx('cr', !i && 'fst', i === C.length - 1 && 'lst')}><p>קרון <b class="num">${i + 1}</b></p><div class="ws">${c.map(p => { const x = avgOf(s, p); return html`<button key=${p[0] + p[1]} onClick=${() => A.openPlayer(p)}><span class="im"><${Photo} u=${p[6]} k=${p[9]} fallback=${p[0]} cls="abs-fill"/><b class="num">${p[0]}</b></span><b>${split(p[1])[1] || p[1]}</b><i class="num">${x ? html`${x.avg.pts.toFixed(1)} נק׳` : p[2]}</i></button>`; })}</div></section>`)}<${Staff}/></div>`;
}
export const Guide = () => html`<div class="ra ra-gd"><h1>יציאות ומעברים</h1>${useLinks().map(([l, ic, fn, sub, n], i) => html`<button key=${l} onClick=${fn}><span class="p"><${Icon} n=${ic} s=${27}/></span><span><b>${l}</b>${sub ? html`<i>${sub}</i>` : null}</span>${n ? html`<em class="w-dot num">${n}</em>` : null}<${Icon} n="fwd" s=${22}/></button>`)}</div>`;
export function GameHero({ g, L }) { const now = Date.now(), c = count(g.t, now), p = isPend(g, now); return html`<div class="ra ra-gh"><${Sign} g=${g} one=${1} L=${L} k=${L ? html`<span class="live-pill">לייב</span>` : g.r ? 'תחנה שעברנו' : 'התחנה הבאה'} small=${!!(L || g.r || p || c.hm)} v=${L ? html`<${LiveSc} L=${L}/>` : g.r ? html`<${Score} r=${g.r} h=${g.h}/>` : p ? '?' : c.v} l=${L ? liveCap(L) : g.r ? (won(g) ? 'ניצחון' : 'הפסד') : p ? 'ממתין לתוצאה' : c.l}/><${Quarters} L=${L} g=${g}/><${Acts} g=${g} L=${L} kind=${g.r ? 'prev' : 'next'} finalOf=${finalOf} go=${false}/></div>`; }
export const PlayerHero = ({ p }) => { const s = useSeason(); return html`<div class="ra ra-ph ra-sq"><section class="cr fst lst"><div class="ws one"><span class="im"><${Photo} u=${p[6]} k=${p[9]} fallback=${p[0]} cls="abs-fill"/><b class="num">${p[0]}</b></span></div><h1>${p[1]}</h1><p>${bio(p)}</p></section><${Avgs} x=${avgOf(s, p)}/></div>`; };
export const Stats = ({ s }) => { const G = s.G.slice(0, 12).reverse(); return html`<section class="ra-s0"><p><b class="num">${s.w}</b> ניצחונות <b class="num o">${s.l}</b> הפסדים</p><div>${G.map(f => html`<span key=${f.id} class=${won(f) ? 'w' : 'l'}><u></u><${Crest} n=${f.o} s=${18}/></span>`)}</div></section>`; };
