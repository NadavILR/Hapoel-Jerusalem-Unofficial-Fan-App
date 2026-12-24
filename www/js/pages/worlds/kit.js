/* "מדים": המשחק הבא הוא גופייה על כל המסך, עם שם היריבה על הגב. לוח המשחקים הוא ארון תלייה, והסגל – גופיות שמסתובבות */
import { html, cx, useApp, useState, Icon, Crest, Photo, ME, compLabel, won, fmt, fdLong, count, Score, End, Acts, Quarters, where, split, name, tap, isPend, useGames, Gate, places, useStar, statLine, news, NewsList, useSched, useStand, plus, useSeason, avgOf, Avgs, bio, NAVS, Dot, useLinks, NoSquad, Staff, DB, finalOf, LiveSc, liveCap, whenT } from './base.js';

/* גב של גופייה: k – h אדומה (בית), a כהה (חוץ), g אפורה */
export const Jersey = ({ k = 'h', n, no, sm, children }) => html`<div class=${cx('ki-j', k)}><svg viewBox="0 0 200 240" preserveAspectRatio="none" aria-hidden="true"><path class="b" d="M60 5C72 21 128 21 140 5L167 11C160 52 170 86 195 99V236Q100 245 5 236V99C30 86 40 52 33 11Z"/><path class="t" d="M60 5C72 21 128 21 140 5M167 11C160 52 170 86 195 99M33 11C40 52 30 86 5 99"/><path class="t s" d="M5 226Q100 235 195 226"/></svg>
  ${n != null ? html`<span class="nm" style=${{ fontSize: `calc(var(--w) * ${Math.min(sm ? .13 : .115, .62 / (Math.max(...name(n).split(' ').reduce((a, x) => { const l = a[a.length - 1]; if (l != null && (l + ' ' + x).length <= 14) a[a.length - 1] = l + ' ' + x; else a.push(x); return a; }, []).map(x => x.length)) * .56)).toFixed(3)})` }}>${n}</span>` : null}${no != null ? html`<b class=${cx('no num ltr', String(no).length > 2 && 'w', String(no).length > 4 && 'xw')}>${no}</b>` : null}${children}</div>`;
export const Nav = ({ on, go }) => html`<div class="ki-nav">${NAVS.map(([k, l, ic]) => html`<button key=${k} class=${on === k ? 'on' : ''} aria-current=${on === k ? 'page' : undefined} onClick=${() => go(k)}><${Icon} n=${ic} s=${21}/>${l}${k === 'more' ? html`<${Dot}/>` : null}</button>`)}</div>`;
const Label = ({ rows, t }) => html`<div class="ki-lb">${t ? html`<h2>${t}</h2>` : null}${rows.map(([a, b, fn], i) => html`<p key=${i} ...${fn ? tap(fn) : {}}><span>${a}</span><b>${b}</b></p>`)}</div>`;
export function Home() {
  const G = useGames(), star = useStar(G.ls), g = G.nx, l = G.ls, P = places(), w = star && star.rows[0];
  return html`<${Gate} g=${G}><div class="ki">${g ? html`<section class="ki-hero"><${Jersey} k=${g.h ? 'h' : 'a'} n=${g.o}><div class=${cx('no big', G.small && 's')}><b class="num ltr">${G.v}</b></div><p class="cp">${G.L ? html`<span class="live-pill">לייב</span> ` : null}${G.l}</p><span class="cr"><${Crest} n=${g.o} s=${50}/></span><//>
      <${Label} rows=${[[g.h ? 'מדי בית' : 'מדי חוץ', fdLong(g)], [compLabel(g), where(g)]]}/><${Quarters} L=${G.L} g=${g}/><${Acts} g=${g} L=${G.L} finalOf=${finalOf}/></section>` : null}
    <h2 class="ki-t">הטלאים</h2><section class="ki-ps">${l ? html`<div class="ki-p r" ...${tap(() => G.A.openGame(l))}><i>${won(l) ? 'ניצחון' : 'הפסד'} · ${fmt.dm(l.t)}</i><${Score} r=${l.r} h=${l.h}/><b>${l.o}</b></div>` : null}
      ${w ? html`<div class="ki-p im" ...${tap(() => G.A.openPlayer(w.p))}><${Photo} u=${w.p[6]} k=${w.p[9]} fallback=""/><span><b>${w.p[1]}</b><i class="num">${statLine(w.w)}</i></span></div>` : null}
      ${P.map(p => html`<button key=${p.k} class="ki-p o" onClick=${() => G.A.go('stand', p.k)}><i>${p.n}</i><strong class="num">${p.i}</strong><span class="num">${p.w} נצ׳ · ${p.l} הפ׳</span></button>`)}</section>
    <${Label} t="בסל הכביסה" rows=${G.up.slice(1, 5).map(f => [html`${fmt.wd(f.t)} ${fmt.dm(f.t)} · ${f.h ? 'בית' : 'חוץ'}`, f.o, () => G.A.openGame(f)])}/>
    ${news().length ? html`<section class="ki-nw"><h2 class="ki-t">חדשות המועדון</h2><${NewsList}/><button class="mr" onClick=${() => G.A.go('news')}>לכל הכתבות</button></section>` : null}</div><//>`;
}
/* ארון: מוט לכל חודש, וגופייה לכל משחק. המוט נגלל לצד */
export function Sched() {
  const S = useSched({ at: .16 }), slide = f => e => { if (e && f === S.nx && !e.dataset.s) { e.dataset.s = 1; const r = e.parentElement; r.scrollLeft += e.getBoundingClientRect().left + e.offsetWidth / 2 - r.getBoundingClientRect().left - r.offsetWidth / 2; } };
  return html`<div class="ki">${S.bar}${S.none || S.ms.map(([m, a]) => { const r = S.rec(a); return html`<section key=${m} class="ki-m" ref=${a.includes(S.nx) ? S.ref : null}><h2 class="ki-t">${m}${r ? html`<i class="num">${r.w} נצ׳ · ${r.l} הפ׳</i>` : null}</h2><div class="ki-rail" data-x>${a.map(f => html`<div key=${f.id} ref=${slide(f)} class=${cx('ki-g', f === S.nx && 'nx', f.r && 'dn')} ...${tap(() => S.open(f))}><${Jersey} sm=${1} k=${f.h ? 'h' : 'a'} n=${f.o} no=${fmt.day(f.t)}/><p>${fmt.wd(f.t)} · ${f.h ? 'בית' : 'חוץ'}<br/>${compLabel(f)}</p><div class="tg-l"><${End} g=${f} lv=${S.lv(f)} now=${S.now}/></div></div>`)}</div></section>`; })}</div>`;
}
/* כל קבוצה היא סרט של שם על גב של גופייה, והמספר הוא המקום */
export function Stand({ arg }) {
  const S = useStand(arg);
  return S.none || html`<div class="ki" key=${S.k}>${S.bar}${S.G.map(([t, R, cut]) => html`<section key=${t} class="ki-st">${t ? html`<h2 class="ki-t">${t}</h2>` : null}${R.map((r, i) => html`<div key=${r.n} class=${cx('r', r.n === ME && 'me')}><b class="i num">${r.i}</b><span class="tp"><${Crest} n=${r.n} s=${26}/><b>${r.n}</b></span><span class="v"><b class="num ltr">${r.w ?? '—'}–${r.l ?? '—'}</b><i class="num ltr">${r.d == null ? '' : plus(r.d)}</i></span></div>${cut[i + 1] && R.length > i + 1 ? html`<p class="cut" key=${'c' + i}><span>${cut[i + 1]}</span></p>` : null}`)}</section>`)}${S.foot}</div>`;
}
export function Squad() {
  const A = useApp(), s = useSeason(), [on, setOn] = useState({});
  if (!DB.PL.length) return html`<${NoSquad}/>`;
  return html`<div class="ki"><p class="ki-hint">לחיצה הופכת את הגופייה</p><div class="ki-sq">${DB.PL.map(p => { const x = avgOf(s, p), k = p[0] + p[1], f = on[k]; return html`<div key=${k} class=${cx('ki-f', f && 'on')}><button class="bk" tabIndex=${f ? -1 : 0} aria-hidden=${f ? 'true' : undefined} onClick=${() => setOn(o => ({ ...o, [k]: 1 }))} aria-label=${p[1]}><${Jersey} sm=${1} n=${split(p[1])[1] || p[1]} no=${p[0]}/></button>
    <div class="fr" aria-hidden=${f ? undefined : 'true'}><button class="fl0" tabIndex=${f ? 0 : -1} onClick=${() => setOn(o => ({ ...o, [k]: 0 }))} aria-label="להפוך בחזרה"><${Photo} u=${p[6]} k=${p[9]} fallback=${p[0]}/></button><div><b>${p[1]}</b><i>${p[2]}${x ? html`<br/><span class="num">${x.avg.pts.toFixed(1)} נק׳ · ${x.avg.reb.toFixed(1)} ריב׳</span>` : null}</i><button tabIndex=${f ? 0 : -1} onClick=${() => A.openPlayer(p)}>לעמוד השחקן</button></div></div></div>`; })}</div><${Staff} cls="ki-lb"/></div>`;
}
export const Guide = () => html`<div class="ki"><div class="ki-lb gd"><h2>תווית המוצר</h2>${useLinks().map(([l, ic, fn, sub, n]) => html`<button key=${l} onClick=${fn}><span><${Icon} n=${ic} s=${25}/></span><b>${l}</b>${sub ? html`<i>${sub}</i>` : null}${n ? html`<em class="w-dot num">${n}</em>` : null}</button>`)}</div></div>`;
export function GameHero({ g, L }) {
  const now = Date.now(), c = count(g.t, now), T = [[g.h ? ME : g.o, 0], [g.h ? g.o : ME, 1]], up = !L && !g.r && !isPend(g, now);
  const v = i => L ? (i ? L.as : L.hs) : g.r ? (g.h ? g.r[i] : g.r[1 - i]) : '';
  return html`<div class="ki ki-gh"><div class="tw">${T.map(([n, i]) => html`<div key=${n}><${Jersey} sm=${1} k=${n === ME ? 'h' : 'a'} n=${n} no=${v(i)}>${up ? html`<span class="cr"><${Crest} n=${n} s=${56}/></span>` : null}<//></div>`)}</div>
    ${up ? html`<p class="cd0"><b class="num ltr">${c.v}</b> ${c.l}</p>` : null}<${Label} rows=${[[L ? html`<span class="live-pill">לייב</span> ${liveCap(L)}` : g.h ? 'מדי בית' : 'מדי חוץ', fdLong(g)], [compLabel(g), where(g)]]}/><${Quarters} L=${L} g=${g}/><${Acts} g=${g} L=${L} kind=${g.r ? 'prev' : 'next'} finalOf=${finalOf} go=${false}/></div>`;
}
export const PlayerHero = ({ p }) => { const s = useSeason(); return html`<div class="ki ki-ph"><div class="tw"><${Jersey} sm=${1} n=${split(p[1])[1] || p[1]} no=${p[0]}/><${Photo} u=${p[6]} k=${p[9]} fallback=${p[0]}/></div><div class="ki-lb"><h1>${p[1]}</h1><p><span>${bio(p)}</span></p><${Avgs} x=${avgOf(s, p)}/></div></div>`; };
export const Stats = ({ s }) => html`<section class="ki-s0"><${Jersey} sm=${1} n="ניצחונות" no=${s.w}/><${Jersey} sm=${1} k="a" n="הפסדים" no=${s.l}/></section>`;
