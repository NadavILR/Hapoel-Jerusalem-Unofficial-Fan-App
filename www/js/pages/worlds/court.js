/* "פרקט": האפליקציה היא המגרש. היריבה מתחת לסל אחד, החמישייה שבחרת מתחת לשני, והעונה היא מפת זריקות */
import { html, cx, useApp, useState, Icon, Crest, Photo, ME, compLabel, won, fmt, fdLong, count, Score, End, Acts, Quarters, where, split, tap, isPend, useGames, Gate, places, news, NewsList, useSched, useStand, plus, useSeason, avgOf, Avgs, bio, NAVS, Dot, useLinks, NoSquad, Staff, DB, finalOf, LiveSc, liveCap, store, f1, whenT } from './base.js';

const Lines = ({ half }) => html`<svg class="ct-l" viewBox=${half ? '0 0 390 330' : '0 0 390 620'} preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3">
  <rect x="135" y="-4" width="120" height="146" class="pt"/><path d="M147 142a48 48 0 0 0 96 0M165 26H225M183 40a12 12 0 1 0 24 0a12 12 0 1 0-24 0M34-4V62A172 172 0 0 0 356 62V-4"/>
  ${half ? html`<path d="M0 328H390M135 328a60 60 0 0 1 120 0"/>` : html`<path d="M-4 310H394"/><circle cx="195" cy="310" r="66" class="pt"/><rect x="135" y="478" width="120" height="146" class="pt"/><path d="M147 478a48 48 0 0 1 96 0M34 624V558A172 172 0 0 1 356 558V624M165 594H225M183 580a12 12 0 1 0 24 0a12 12 0 1 0-24 0"/>`}</g></svg>`;
/* החמישייה: ברירת המחדל – חמשת השחקנים עם הכי הרבה דקות. נשמרת במכשיר */
const KEY = 'hpj-five', SP = [[50, 78], [17, 58], [83, 58], [28, 24], [72, 24]];
function useFive() {
  const s = useSeason(), def = s.pl.slice().sort((a, b) => b.avg.min - a.avg.min).slice(0, 5).map(x => x.p[7]), [v, setV] = useState(() => store.get(KEY, null)), ids = (Array.isArray(v) ? v : def).filter(i => DB.PL.some(p => p[7] === i));
  return { s, ids, five: ids.map(i => DB.PL.find(p => p[7] === i)), tog: p => { const n = ids.includes(p[7]) ? ids.filter(i => i !== p[7]) : ids.length < 5 ? [...ids, p[7]] : ids; store.set(KEY, n); setV(n); } };
}
const Token = ({ p, onClick, s }) => html`<button class="ct-k" onClick=${onClick} aria-label=${p[1]}><span class="im"><${Photo} u=${p[6]} k=${p[9]} fallback=${p[0]} cls="abs-fill"/></span><b>${split(p[1])[1] || p[1]}</b>${s ? html`<i class="num">${s}</i>` : null}</button>`;
const Five = ({ five, click, sub, flip }) => html`${SP.map(([x, y], i) => html`<div key=${i} class="ct-p" style=${{ left: x + '%', [flip ? 'bottom' : 'top']: y * (flip ? .86 : 1) + '%' }}>${five[i] ? html`<${Token} p=${five[i]} s=${sub && sub(five[i])} onClick=${() => click(five[i])}/>` : html`<span class="ct-k e"><span class="im">+</span></span>`}</div>`)}`;
export const Nav = ({ on, go }) => html`<div class="ct-nav">${NAVS.map(([k, l, ic], i) => html`<button key=${k} class=${on === k ? 'on' : ''} style=${{ '--y': [13, 4, 0, 4, 13][i] + 'px' }} aria-current=${on === k ? 'page' : undefined} onClick=${() => go(k)}><span><${Icon} n=${ic} s=${22}/></span>${l}${k === 'more' ? html`<${Dot}/>` : null}</button>`)}</div>`;
const Top = ({ g, L, v, l, small }) => html`<div class="ct-op"><${Crest} n=${g.o} s=${74}/><b>${g.o}</b></div><div class=${cx('ct-c', small && 's')}><b class="num ltr">${v}</b><i>${l}</i></div>`;
export function Home() {
  const G = useGames(), F = useFive(), g = G.nx, P = places();
  return html`<${Gate} g=${G}><div class="ct">${g ? html`<div class="ct-f"><${Lines}/><${Top} g=${g} v=${G.v} l=${G.l} small=${G.small}/><div class="ct-h"><${Five} five=${F.five} click=${G.A.openPlayer} flip=${1}/></div></div>
      <section class="ct-b red"><p>${G.L ? html`<span class="live-pill">לייב</span> ` : null}<b>${fdLong(g)}</b><br/>${where(g)} · ${compLabel(g)}</p><${Quarters} L=${G.L} g=${g}/><${Acts} g=${g} L=${G.L} finalOf=${finalOf}/></section>` : null}
    <section class="ct-bn">${G.ls ? html`<div class="ct-b" ...${tap(() => G.A.openGame(G.ls))}><i>המשחק הקודם</i><${Crest} n=${G.ls.o} s=${44}/><b>${G.ls.o}</b><${End} g=${G.ls}/></div>` : null}${G.up[1] ? html`<div class="ct-b" ...${tap(() => G.A.openGame(G.up[1]))}><i>המשחק שאחריו</i><${Crest} n=${G.up[1].o} s=${44}/><b>${G.up[1].o}</b><span class="num">${fmt.dm(G.up[1].t)} · ${whenT(G.up[1])}</span></div>` : null}
      ${P.map(p => html`<button key=${p.k} class="ct-b rk" onClick=${() => G.A.go('stand', p.k)}><i>${p.n}</i><strong class="num">${p.i}</strong><span class="num">${p.w} נצ׳ · ${p.l} הפ׳</span></button>`)}</section>
    ${news().length ? html`<section class="ct-b nw"><h2>חדשות המועדון</h2><${NewsList}/><button class="mr" onClick=${() => G.A.go('news')}>לכל הכתבות</button></section>` : null}</div><//>`;
}
/* כל חודש הוא מפת זריקות: סל – ניצחון, איקס – הפסד, עיגול ריק – עוד לא שוחק. לחיצה על זריקה פותחת אותה מתחת למגרש */
const arc = (n, i) => { const o = Math.min(n, n > 6 ? 5 : n), inn = n - o, out = i < o, k = out ? i : i - o, m = out ? o : inn, a = m === 1 ? .5 : k / (m - 1), th = (out ? 12 : 40) + a * (out ? 156 : 100), R = out ? [41, 78] : [23, 44]; return { right: 50 + R[0] * Math.cos(th * Math.PI / 180) - 0 + '%', top: 7 + R[1] * Math.sin(th * Math.PI / 180) + '%' }; };
const SEL = {};
export function Sched() {
  const S = useSched({ at: .07 }), [, re] = useState(0);
  return html`<div class="ct">${S.bar}${S.none || S.ms.map(([m, a]) => { const r = S.rec(a), has = a.includes(S.nx), f = a.find(x => x.id === SEL[m]) || (has ? S.nx : a.filter(x => x.r).pop() || a[0]); return html`<section key=${m} class="ct-m" ref=${has ? S.ref : null}><h2>${m}${r ? html`<i class="num">${r.w} נצ׳ · ${r.l} הפ׳</i>` : null}</h2>
    <div class="ct-f half"><${Lines} half=${1}/>${a.map((x, i) => html`<button key=${x.id} class=${cx('ct-g', x === f && 'on', x.r ? won(x) ? 'w' : 'l' : 'u')} style=${arc(a.length, i)} onClick=${() => { SEL[m] = x.id; re(n => n + 1); }} aria-label=${x.o + ' ' + fmt.dm(x.t)}><${Crest} n=${x.o} s=${30}/><b class="num">${fmt.day(x.t)}</b></button>`)}</div>
    <div class=${cx('ct-b sl', f.h && 'red')} ...${tap(() => S.open(f))}><span><b>${f.o}</b><i>${fmt.wd(f.t)} ${fmt.dm(f.t)} · ${f.h ? 'בית' : 'חוץ'} · ${compLabel(f)}</i></span><${End} g=${f} lv=${S.lv(f)} now=${S.now}/></div></section>`; })}</div>`;
}
/* הצבע: הקבוצות מסתדרות משני צידי הרחבה כמו לזריקת עונשין */
export function Stand({ arg }) {
  const S = useStand(arg);
  return S.none || html`<div class="ct" key=${S.k}>${S.bar}${S.G.map(([t, R, cut]) => html`<section key=${t} class="ct-t">${t ? html`<h2>${t}</h2>` : null}<div class="ln">${R.map((r, i) => html`<div key=${r.n} class=${cx('r', r.n === ME && 'me', i % 2 && 'o', cut[i + 1] && 'ct')}><span class="n"><${Crest} n=${r.n} s=${28}/><b>${r.n}</b></span><b class="i num">${r.i}</b><span class="v"><b class="num ltr">${r.w ?? '—'}–${r.l ?? '—'}</b><i class="num ltr">${r.d == null ? '' : plus(r.d)}</i></span>${cut[i + 1] && R.length > i + 1 ? html`<em>${cut[i + 1]}</em>` : null}</div>`)}</div></section>`)}${S.foot}</div>`;
}
export function Squad() {
  const A = useApp(), F = useFive(), sum = k => f1(F.five.reduce((t, p) => t + ((avgOf(F.s, p) || { avg: {} }).avg[k] || 0), 0));
  if (!DB.PL.length) return html`<${NoSquad}/>`;
  return html`<div class="ct"><div class="ct-f half five"><${Lines} half=${1}/><${Five} five=${F.five} click=${F.tog}/></div>
    <section class="ct-b red sm"><b>החמישייה שלי</b><p>${F.ids.length < 5 ? 'בחרו שחקנים מהספסל' : 'לחיצה על שחקן מחזירה אותו לספסל'}</p><div class="w-avg">${[['נק׳', 'pts'], ['ריב׳', 'reb'], ['אס׳', 'ast'], ['חט׳', 'stl']].map(([l, k]) => html`<span key=${k}><b class="num">${sum(k)}</b><i>${l}</i></span>`)}</div></section>
    <section class="ct-bench"><h2>הספסל</h2>${DB.PL.map(p => { const x = avgOf(F.s, p), on = F.ids.includes(p[7]); return html`<div key=${p[0] + p[1]} class=${cx('r', on && 'on')}><button class="m" onClick=${() => A.openPlayer(p)}><span class="im"><${Photo} u=${p[6]} k=${p[9]} fallback=${p[0]} cls="abs-fill"/></span><b class="no num">${p[0]}</b><span><b>${p[1]}</b><i>${p[2]}${x ? html` · <span class="num">${f1(x.avg.pts)} נק׳</span>` : null}</i></span></button>${p[7] ? html`<button class="ad" disabled=${!on && F.ids.length > 4} onClick=${() => F.tog(p)} aria-label=${on ? 'להוציא מהחמישייה' : 'להכניס לחמישייה'} aria-pressed=${String(on)}>${on ? '−' : '+'}</button>` : null}</div>`; })}</section><${Staff} cls="ct-b"/></div>`;
}
export const Guide = () => html`<div class="ct ct-gd"><div class="ct-f"><${Lines}/><div class="gr">${useLinks().map(([l, ic, fn, , n]) => html`<button key=${l} onClick=${fn}><span><${Icon} n=${ic} s=${27}/>${n ? html`<em class="w-dot num">${n}</em>` : null}</span>${l}</button>`)}</div></div></div>`;
export function GameHero({ g, L }) {
  const now = Date.now(), c = count(g.t, now), p = isPend(g, now);
  return html`<div class="ct ct-gh"><div class="ct-f half"><${Lines} half=${1}/><div class="tm"><${Crest} n=${g.h ? ME : g.o} s=${70}/><b>${g.h ? ME : g.o}</b></div><div class="md">${L ? html`<${LiveSc} L=${L}/>` : g.r ? html`<${Score} r=${g.r} h=${g.h}/>` : p ? 'ממתין לתוצאה' : html`<b class="num ltr">${c.v}</b><i>${c.l}</i>`}</div><div class="tm"><${Crest} n=${g.h ? g.o : ME} s=${70}/><b>${g.h ? g.o : ME}</b></div></div>
    <section class="ct-b red"><p>${L ? html`<span class="live-pill">לייב</span> ${liveCap(L)}<br/>` : null}<b>${fdLong(g)}</b><br/>${where(g)} · ${compLabel(g)}</p><${Quarters} L=${L} g=${g}/><${Acts} g=${g} L=${L} kind=${g.r ? 'prev' : 'next'} finalOf=${finalOf} go=${false}/></section></div>`;
}
export const PlayerHero = ({ p }) => { const F = useFive(), on = F.ids.includes(p[7]); return html`<div class="ct ct-ph"><div class="ct-f half"><${Lines} half=${1}/><${Photo} u=${p[6]} k=${p[9]} fallback=""/></div><section class="ct-b red"><h1><b class="num">${p[0]}</b>${p[1]}</h1><p>${bio(p)}</p><${Avgs} x=${avgOf(F.s, p)}/>${p[7] ? html`<button class="ad" disabled=${!on && F.ids.length > 4} onClick=${() => F.tog(p)}>${on ? 'להוציא מהחמישייה' : F.ids.length > 4 ? 'החמישייה מלאה' : 'להכניס לחמישייה'}</button>` : null}</section></div>`; };
export const Stats = ({ s }) => html`<section class="ct-st"><div class="ct-f half"><${Lines} half=${1}/>${s.G.slice(0, 18).reverse().map((f, i, a) => html`<i key=${f.id} class=${won(f) ? 'w' : 'l'} style=${{ left: 8 + (i % 6) * 16.8 + '%', top: 14 + (i / 6 | 0) * 25 + '%' }}><${Crest} n=${f.o} s=${26}/></i>`)}</div><div class="ct-b red"><b class="num ltr">${s.w}–${s.l}</b><span>ניצחונות והפסדים</span><em class="num">${s.pct}%</em></div></section>`;
