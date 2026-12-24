/* Neu: מכשיר אחד. צג שקוע למעלה, מקשים בולטים למטה, ומה שלוחצים מופיע בצג */
import { Hol } from '../looks/cal.js';
import { holidays } from '../../data/holidays.js';
import { html, cx, useApp, useState, Icon, Crest, Photo, ME, compLabel, won, fmt, fdLong, count, Score, End, Acts, Quarters, where, split, tap, isPend, useGames, Gate, places, useStar, statLine, news, NewsList, useSched, useStand, Full, plus, pct, useSeason, avgOf, Avgs, bio, NAVS, Dot, useLinks, NoSquad, Staff, DB, finalOf, LiveSc, liveCap, top, f1, streak, tt } from './base.js';

export const Nav = ({ on, go }) => html`<div class="ne-nav"><span class="kn" style=${{ '--p': NAVS.findIndex(x => x[0] === on) }}></span>${NAVS.map(([k, l, ic]) => html`<button key=${k} class=${on === k ? 'on' : ''} aria-current=${on === k ? 'page' : undefined} onClick=${() => go(k)}><${Icon} n=${ic} s=${22}/>${l}${k === 'more' ? html`<${Dot}/>` : null}</button>`)}</div>`;
/* משחק בתוך הצג */
const Scr = ({ g, v, l, small, L, one }) => html`<div class="sc"><p class="k">${L ? html`<span class="live-pill">לייב</span> ` : null}${compLabel(g)}</p><div class="m"><b class=${cx('num ltr', small && 's')}>${v}</b><${Crest} n=${g.o} s=${74}/></div><i>${l}</i><${one ? 'h1' : 'h2'}>${g.h ? 'מול' : 'אצל'} ${g.o}<//><p>${fdLong(g)}<br/>${where(g)}</p></div>`;
const res = g => ({ v: html`<${Score} r=${g.r} h=${g.h}/>`, l: won(g) ? 'ניצחון' : 'הפסד', small: 1 });
const MEM = { k: 'next', m: null, d: null, i: 0 };
export function Home() {
  const G = useGames(), star = useStar(G.ls), [k, setK0] = useState(MEM.k), setK = v => { MEM.k = v; setK0(v); }, P = places(), A = G.A, pts = top('pts')[0], sk = streak(), N = news();
  const T = [G.nx && ['next', 'הבא', 'live'], G.ls && ['last', 'הקודם', 'check'], G.up[1] && ['after', 'אחריו', 'cal'], ...P.map(p => [p.k, p.n, 'table']), star && ['star', 'הבולט', 'users'], pts && ['top', 'הקלע', 'ball'], sk.n > 1 && ['run', tt('רצף', 'Streak'), 'chart'], N.length && ['news', 'חדשות', 'news']].filter(Boolean), cur = T.some(x => x[0] === k) ? k : T[0] && T[0][0], p = P.find(x => x.k === cur), pl = cur === 'star' ? star.rows[0].p : cur === 'top' ? pts.p : null, g = { next: G.nx, last: G.ls, after: G.up[1] }[cur], c = g && !g.r && count(g.t, G.now);
  return html`<${Gate} g=${G}><div class="ne"><section class="ne-d" key=${cur}>${g ? html`<${Scr} g=${g} L=${cur === 'next' ? G.L : null} ...${g.r ? res(g) : cur === 'next' ? { v: G.v, l: G.l, small: G.small } : { v: c.v, l: c.l }}/>`
      : p ? html`<div class="sc"><p class="k">${p.n}</p><div class="m"><b class="num">${p.i}</b></div><i>המקום בטבלה מתוך ${p.of}</i><h2 class="num">${p.w} נצ׳ · ${p.l} הפ׳</h2></div>`
      : pl ? html`<div class="sc im"><${Photo} u=${pl[6]} k=${pl[9]} fallback=${pl[0]}/><div><p class="k">${cur === 'star' ? html`הבולט מול ${star.g.o}` : 'מוביל בנקודות'}</p><h2>${pl[1]}</h2><p class="num"><b>${cur === 'star' ? statLine(star.rows[0].w) : html`${f1(pts.avg.pts)} נקודות למשחק`}</b></p></div></div>`
      : cur === 'run' ? html`<div class="sc"><p class="k">כל המפעלים</p><div class="m"><b class="num">${sk.n}</b></div><i>${sk.w ? 'ניצחונות ברצף' : 'הפסדים ברצף'}</i></div>` : html`<div class="sc nw"><${NewsList} n=${3}/></div>`}</section>
    ${cur === 'next' ? html`<${Quarters} L=${G.L} g=${G.nx}/>` : null}${g ? html`<${Acts} g=${g} L=${cur === 'next' ? G.L : null} kind=${cur === 'last' ? 'prev' : cur} finalOf=${finalOf}/>` : html`<div class="lk-acts"><button class="go" onClick=${() => p ? A.go('stand', p.k) : pl ? A.openPlayer(pl) : A.go(cur === 'news' ? 'news' : 'stats')}>${p ? 'לטבלה המלאה' : pl ? 'לעמוד השחקן' : cur === 'news' ? 'לכל הכתבות' : 'לסטטיסטיקה'}</button></div>`}
    <div class="ne-kp">${T.map(([x, l, ic]) => html`<button key=${x} class=${cur === x ? 'on' : ''} aria-pressed=${String(cur === x)} onClick=${() => setK(x)}><${Icon} n=${ic} s=${22}/>${l}</button>`)}</div></div><//>`;
}
/* חודש אחד על המקשים: יום משחק הוא מקש בולט */
export function Sched() {
  const S = useSched({ def: 'cal' }), at = Math.max(0, S.ms.findIndex(x => x[1].includes(S.nx))), [m0, setM0] = useState(MEM.m), [d0, setD0] = useState(MEM.d), mi = m0 != null && S.ms[m0] ? m0 : at, M = S.ms[mi], setM = v => { MEM.m = v; MEM.d = null; setM0(v); setD0(null); }, setD = v => { MEM.d = v; setD0(v); };
  if (S.none || !M) return html`<div class="ne">${S.bar}${S.none || null}</div>`;
  if (S.vw === 'list') return html`<div class="ne">${S.bar}${S.ms.map(([m, a]) => { const r = S.rec(a); return html`<section key=${m} class="ne-l"><h2>${m}${r ? html`<i class="num">${r.w} נצ׳ · ${r.l} הפ׳</i>` : null}</h2>${a.map(f => html`<div key=${f.id} ref=${f === S.nx ? S.ref : null} class=${cx('ne-g', f.h && 'h', f.r && 'dn', f === S.nx && 'nx')} ...${tap(() => S.open(f))}><span class="d"><b class="num">${fmt.day(f.t)}</b><i>${fmt.wd(f.t)}</i></span><${Crest} n=${f.o} s=${34}/><span class="n"><b>${f.o}</b><i>${f.h ? 'בית' : 'חוץ'} · ${compLabel(f)}</i></span><${End} g=${f} lv=${S.lv(f)} now=${S.now}/></div>`)}</section>`; })}</div>`;
  const [, mo, yr] = fmt.dmy(M[1][0].t).split('.').map(Number), first = new Date(Date.UTC(yr, mo - 1, 1)).getUTCDay(), days = new Date(Date.UTC(yr, mo, 0)).getUTCDate(), by = {}, HD = holidays(yr, mo - 1); M[1].forEach(f => { by[fmt.day(f.t)] = f; });
  const g = M[1].find(f => f.id === d0) || (M[1].includes(S.nx) ? S.nx : M[1].filter(f => f.r).pop() || M[1][0]), r = S.rec(M[1]), c = count(g.t, S.now), lv = S.lv(g);
  return html`<div class="ne">${S.bar}<section class="ne-d" key=${g.id} ...${tap(() => S.open(g))}><${Scr} g=${g} L=${lv} ...${lv ? { v: html`<${LiveSc} L=${lv}/>`, l: liveCap(lv), small: 1 } : g.r ? res(g) : isPend(g, S.now) ? { v: '?', l: 'ממתין לתוצאה' } : { v: c.v, l: c.l }}/></section>
    <${Acts} g=${g} L=${lv} kind=${g.r ? 'prev' : 'next'} finalOf=${finalOf}/>
    <div class="ne-mo"><button disabled=${!mi} onClick=${() => setM(mi - 1)} aria-label="החודש הקודם"><${Icon} n="back" s=${22}/></button><h2>${M[0]}${r ? html`<i class="num">${r.w} נצ׳ · ${r.l} הפ׳</i>` : null}</h2><button disabled=${mi >= S.ms.length - 1} onClick=${() => setM(mi + 1)} aria-label="החודש הבא"><${Icon} n="fwd" s=${22}/></button></div>
    <div class="ne-cal">${tt(['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'], ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']).map(x => html`<i key=${x}>${x}</i>`)}${Array.from({ length: first }, (_, i) => html`<span key=${'e' + i}></span>`)}${Array.from({ length: days }, (_, i) => { const f = by[i + 1]; return f ? html`<button key=${i} class=${cx(f === g && 'on', f.r && (won(f) ? 'w' : 'l'), HD[i + 1] && 'hh')} aria-label=${f.o + ' ' + fmt.dm(f.t) + (HD[i + 1] ? ' · ' + tt(...HD[i + 1]) : '')} aria-pressed=${String(f === g)} onClick=${() => setD(f.id)}><${Crest} n=${f.o} s=${22}/><b class="num">${i + 1}</b><${Hol} h=${HD[i + 1]}/></button>` : html`<span key=${i} class="num">${i + 1}<${Hol} h=${HD[i + 1]}/></span>`; })}</div>
    <p class="ne-lg"><span><i class="w"></i>ניצחון</span><span><i class="l"></i>הפסד</span>${S.nx && mi !== at ? html`<button onClick=${() => { MEM.m = null; MEM.d = null; setM0(null); setD0(null); }}>המשחק הקרוב</button>` : null}</p></div>`;
}
/* מיקסר: הידית של כל קבוצה עומדת על אחוז הניצחונות שלה */
export function Stand({ arg }) {
  const S = useStand(arg);
  return S.none || html`<div class="ne" key=${S.k}>${S.bar}<${Full} S=${S}/>${S.foot}</div>`;
}
export function Squad() {
  const A = useApp(), s = useSeason(), [i, setI0] = useState(MEM.i), p = DB.PL[i] || DB.PL[0], setI = v => { MEM.i = v; setI0(v); };
  if (!p) return html`<${NoSquad}/>`;
  return html`<div class="ne"><section class="ne-d pl" key=${p[1]} ...${tap(() => A.openPlayer(p))}><div class="sc im"><${Photo} u=${p[6]} k=${p[9]} fallback=${p[0]}/><div><b class="no num">${p[0]}</b><h2>${p[1]}</h2><p>${bio(p)}</p></div></div><${Avgs} x=${avgOf(s, p)}/></section><div class="lk-acts"><button class="go" onClick=${() => A.openPlayer(p)}>לעמוד השחקן</button></div>
    <div class="ne-kp nb">${DB.PL.map((x, j) => html`<button key=${x[0] + x[1]} class=${i === j ? 'on' : ''} aria-pressed=${String(i === j)} onClick=${() => setI(j)}><b class="num">${x[0]}</b><span>${split(x[1])[1] || x[1]}</span></button>`)}</div><${Staff} cls="ne-c"/></div>`;
}
export const Guide = () => html`<div class="ne"><div class="ne-kp gd">${useLinks().map(([l, ic, fn, , n]) => html`<button key=${l} onClick=${fn}><${Icon} n=${ic} s=${32}/>${l}${n ? html`<em class="w-dot num">${n}</em>` : null}</button>`)}</div></div>`;
export function GameHero({ g, L }) { const now = Date.now(), c = count(g.t, now); return html`<div class="ne ne-gh"><section class="ne-d"><${Scr} g=${g} L=${L} one=${1} ...${L ? { v: html`<${LiveSc} L=${L}/>`, l: liveCap(L), small: 1 } : g.r ? res(g) : isPend(g, now) ? { v: '?', l: 'ממתין לתוצאה' } : { v: c.v, l: c.l }}/></section><${Quarters} L=${L} g=${g}/><${Acts} g=${g} L=${L} kind=${g.r ? 'prev' : 'next'} finalOf=${finalOf} go=${false}/></div>`; }
export const PlayerHero = ({ p }) => { const s = useSeason(); return html`<div class="ne ne-gh"><section class="ne-d pl"><div class="sc im"><${Photo} u=${p[6]} k=${p[9]} fallback=${p[0]}/><div><b class="no num">${p[0]}</b><h1>${p[1]}</h1><p>${bio(p)}</p></div></div><${Avgs} x=${avgOf(s, p)}/></section></div>`; };
/* חוגה */
export function Stats({ s }) { const a = -120 + s.pct * 2.4; return html`<section class="ne-dl"><div class="dl">${Array.from({ length: 25 }, (_, i) => html`<i key=${i} class=${-120 + i * 10 <= a ? 'on' : ''} style=${{ transform: `rotate(${-120 + i * 10}deg) translateY(-102px)` }}></i>`)}<span class="kb"><u style=${{ transform: `rotate(${a}deg)` }}></u><b class="num ltr">${s.pct}%</b></span></div><p><b class="num">${s.w}</b> ניצחונות<br/><b class="num">${s.l}</b> הפסדים</p></section>`; }
