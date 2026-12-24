/* "יום / לילה": האפליקציה היא שמיים. כל משחק הוא ירח שהחלק המואר שלו הוא חלקה של הפועל בנקודות, והתפריט נפתח מכדור אחד */
import { html, cx, useApp, useState, useEffect, Icon, Crest, Photo, ME, compLabel, won, fmt, fdLong, count, Score, End, Acts, Quarters, where, split, tap, isPend, useGames, Gate, places, useStar, statLine, news, NewsList, useSched, useStand, plus, pct, useSeason, avgOf, Avgs, bio, NAVS, Dot, useLinks, NoSquad, Staff, DB, finalOf, LiveSc, liveCap, played, tt } from './base.js';

/* ירח שחלק f ממנו מואר */
export function Moon({ f = 1, s = 40, cls, children }) { const r = 50, k = Math.abs(1 - 2 * f) * r, d = f >= 1 ? '' : `M50 0A50 50 0 0 1 50 100A${k} 50 0 0 ${f > .5 ? 1 : 0} 50 0Z`;
  return html`<span class=${cx('ni-o', cls)} style=${{ width: s + 'px', height: s + 'px' }}><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" class="d"/>${f >= 1 ? html`<circle cx="50" cy="50" r="50" class="v"/>` : html`<path d=${d} class="v"/>`}</svg>${children}</span>`; }
const share = f => f.r[0] / (f.r[0] + f.r[1]);
/* חלק הנקודות תמיד קרוב לחצי, ולכן ההפרש מוגדל כדי שיראו אותו */
const phase = f => Math.max(.06, Math.min(.97, .5 + (share(f) - .5) * 4.2));
export function Nav({ on, go }) {
  const [op, setOp] = useState(false), cur = NAVS.find(x => x[0] === on) || NAVS[0];
  useEffect(() => { if (!op) return; const f = e => { if (e.key === 'Escape') setOp(false); }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, [op]);
  return html`${op ? html`<div class="ni-sc" onClick=${() => setOp(false)}></div>` : null}<div class=${cx('ni-nav', op && 'op')}>${NAVS.map(([k, l, ic], i) => { const a = (160 - i * 35) * Math.PI / 180; return html`<button key=${k} class=${cx('it', on === k && 'on')} tabIndex=${op ? 0 : -1} aria-hidden=${op ? undefined : 'true'} aria-current=${on === k ? 'page' : undefined} style=${{ '--x': Math.cos(a) * 146 * tt(-1, 1) + 'px', '--y': -Math.sin(a) * 132 - 12 + 'px', '--i': i }} onClick=${() => { setOp(false); go(k); }}><span><${Icon} n=${ic} s=${23}/></span>${l}</button>`; })}
    <button class="or" onClick=${() => setOp(o => !o)} aria-expanded=${String(op)} aria-label="תפריט"><${Icon} n=${op ? 'x' : cur[2]} s=${26}/>${op ? null : html`<${Dot}/>`}</button>${op ? null : html`<span class="cu">${cur[1]}</span>`}</div>`;
}
export function Home() {
  const G = useGames(), star = useStar(G.ls), g = G.nx, l = G.ls, P = places(), F = played().slice(0, 10), w = star && star.rows[0];
  return html`<${Gate} g=${G}><div class="ni"><div class="ni-sky" aria-hidden="true"></div>${g ? html`<section class="ni-h"><${Moon} s=${258} cls="big"><b class=${cx('num ltr', G.small && 's')}>${G.v}</b><i>${G.l}</i><//><span class="st"><${Crest} n=${g.o} s=${62}/></span>
      <h1>${g.h ? 'מול' : 'אצל'} ${g.o}</h1><p>${G.L ? html`<span class="live-pill">לייב</span> ` : null}${fdLong(g)}<br/>${where(g)} · ${compLabel(g)}</p><${Quarters} L=${G.L} g=${g}/><${Acts} g=${g} L=${G.L} finalOf=${finalOf}/></section>` : null}
    ${F.length ? html`<section class="ni-ph"><h2>עשרת המשחקים האחרונים</h2><div>${F.slice().reverse().map((f, i, a) => { const t = i / Math.max(1, a.length - 1); return html`<button key=${f.id} style=${{ '--u': Math.sin(t * Math.PI) * 54 + 'px' }} onClick=${() => G.A.openGame(f)} aria-label=${f.o}><${Moon} f=${phase(f)} s=${28}/><b class="num ltr">${plus(f.r[0] - f.r[1])}</b></button>`; })}</div><p>החלק המואר גדל עם ההפרש לטובת הפועל</p></section>` : null}
    ${l ? html`<section class="ni-l" ...${tap(() => G.A.openGame(l))}><${Moon} f=${phase(l)} s=${92}><${Crest} n=${l.o} s=${38}/><//><div><i>${won(l) ? 'ניצחון' : 'הפסד'} · ${fmt.dm(l.t)}</i><b>${l.o}</b><${Score} r=${l.r} h=${l.h}/></div></section>` : null}
    ${w ? html`<section class="ni-l" ...${tap(() => G.A.openPlayer(w.p))}><span class="fc"><${Photo} u=${w.p[6]} k=${w.p[9]} fallback="" cls="abs-fill"/></span><div><i>הבולט מול ${star.g.o}</i><b>${w.p[1]}</b><span class="num">${statLine(w.w)}</span></div></section>` : null}
    ${P.length ? html`<section class="ni-rk">${P.map(p => html`<button key=${p.k} onClick=${() => G.A.go('stand', p.k)}><b class="num">${p.i}</b><span>${p.n}<i class="num">${p.w} נצ׳ · ${p.l} הפ׳</i></span></button>`)}</section>` : null}
    ${news().length ? html`<section class="ni-nw"><h2>חדשות המועדון</h2><${NewsList}/><button class="mr" onClick=${() => G.A.go('news')}>לכל הכתבות</button></section>` : null}</div><//>`;
}
/* מסלול: הירחים מתנדנדים מצד לצד לאורך העונה */
export function Sched() {
  const S = useSched();
  return html`<div class="ni">${S.bar}${S.none || S.ms.map(([m, a]) => { const r = S.rec(a); return html`<section key=${m} class="ni-m"><h2>${m}${r ? html`<i class="num">${r.w} נצ׳ · ${r.l} הפ׳</i>` : null}</h2>${a.map((f, i) => html`<div key=${f.id} ref=${f === S.nx ? S.ref : null} class=${cx('ni-g', i % 2 && 'o', f === S.nx && 'nx')} ...${tap(() => S.open(f))}><${Moon} f=${f.r ? phase(f) : f === S.nx ? 1 : 0} s=${f === S.nx ? 104 : 74} cls=${f.r || f === S.nx ? '' : 'e'}><b class="num">${fmt.day(f.t)}</b><//><div><b>${f.o}</b><i>${fmt.wd(f.t)} · ${f.h ? 'בית' : 'חוץ'} · ${compLabel(f)}</i><${End} g=${f} lv=${S.lv(f)} now=${S.now}/></div></div>`)}</section>`; })}</div>`;
}
/* הגובה בשמיים: הרווח בין הקבוצות הוא הפרש הניצחונות */
export function Stand({ arg }) {
  const S = useStand(arg);
  return S.none || html`<div class="ni" key=${S.k}>${S.bar}${S.G.map(([t, R, cut]) => html`<section key=${t} class="ni-t">${t ? html`<h2>${t}</h2>` : null}<div class="hv">${R.map((r, i) => html`<div key=${r.n} class=${cx('r', r.n === ME && 'me', i % 2 && 'o')} style=${{ marginTop: i ? Math.max(0, Math.min(5, R[i - 1].w - r.w)) * 24 + 'px' : 0 }}><span class="s" style=${{ '--s': 30 + pct(r) * 26 + 'px' }}><${Crest} n=${r.n} s=${22 + Math.round(pct(r) * 14)}/></span><span class="n"><b>${r.n}</b><i class="num"><span class="ltr">${r.w ?? '—'}–${r.l ?? '—'}</span>${r.d == null ? '' : html` · <span class="ltr">${plus(r.d)}</span>`}</i></span><b class="i num">${r.i}</b></div>${cut[i + 1] && R.length > i + 1 ? html`<p class="cut" key=${'c' + i}>${cut[i + 1]}</p>` : null}`)}</div></section>`)}${S.foot}</div>`;
}
const MEM = { i: 0 };
export function Squad() {
  const A = useApp(), s = useSeason(), [i, setI0] = useState(MEM.i), n = DB.PL.length, p = DB.PL[i] || DB.PL[0], setI = v => { MEM.i = v; setI0(v); };
  if (!p) return html`<${NoSquad}/>`;
  return html`<div class="ni"><section class="ni-dl"><div class="dl"><button class="c" onClick=${() => A.openPlayer(p)} aria-label=${p[1]}><${Photo} key=${p[1]} u=${p[6]} k=${p[9]} fallback=${p[0]} cls="abs-fill"/></button>${DB.PL.map((x, j) => { const a = (j - i) / n * 360 - 90; return html`<button key=${x[0] + x[1]} class=${cx('f', i === j && 'on')} style=${{ transform: `translate(-50%, -50%) rotate(${a}deg) translateX(var(--rr)) rotate(${-a}deg)` }} onClick=${() => setI(j)} aria-label=${x[1]} aria-pressed=${String(i === j)}><${Photo} u=${x[6]} k=${x[9]} fallback=${x[0]} cls="abs-fill"/></button>`; })}</div>
    <h1><b class="num">${p[0]}</b> ${p[1]}</h1><p>${bio(p)}</p><${Avgs} x=${avgOf(s, p)}/><div class="lk-acts"><button class="go" onClick=${() => A.openPlayer(p)}>לעמוד השחקן</button><button class="ic nx" onClick=${() => setI((i + 1) % n)} aria-label="השחקן הבא"><${Icon} n="fwd" s=${22}/></button></div></section><${Staff}/></div>`;
}
export const Guide = () => html`<div class="ni"><div class="ni-gd">${useLinks().map(([l, ic, fn, sub, n], i) => html`<button key=${l} class=${i % 2 ? 'o' : ''} onClick=${fn}><span class="s"><${Icon} n=${ic} s=${26}/>${n ? html`<em class="w-dot num">${n}</em>` : null}</span><span><b>${l}</b>${sub ? html`<i>${sub}</i>` : null}</span></button>`)}</div></div>`;
export function GameHero({ g, L }) {
  const now = Date.now(), c = count(g.t, now), r = L && L.r ? L.r : g.r, up = !r && !isPend(g, now);
  return html`<div class="ni ni-gh"><${Moon} f=${r ? phase({ r }) : 1} s=${236} cls="big"><b class=${cx('num ltr', (r || c.hm) && 's')}>${L ? html`<${LiveSc} L=${L}/>` : g.r ? html`<${Score} r=${g.r} h=${g.h}/>` : up ? c.v : '?'}</b><i>${L ? liveCap(L) : g.r ? (won(g) ? 'ניצחון' : 'הפסד') : up ? c.l : 'ממתין לתוצאה'}</i><//>
    <div class="tm">${[g.h ? ME : g.o, g.h ? g.o : ME].map(n => html`<span key=${n}><${Crest} n=${n} s=${54}/><b>${n}</b></span>`)}</div><p>${L ? html`<span class="live-pill">לייב</span> ` : null}${fdLong(g)}<br/>${where(g)} · ${compLabel(g)}</p><${Quarters} L=${L} g=${g}/><${Acts} g=${g} L=${L} kind=${g.r ? 'prev' : 'next'} finalOf=${finalOf} go=${false}/></div>`;
}
export const PlayerHero = ({ p }) => { const s = useSeason(); return html`<div class="ni ni-dl one"><div class="dl"><span class="c"><${Photo} u=${p[6]} k=${p[9]} fallback=${p[0]} cls="abs-fill"/></span></div><h1><b class="num">${p[0]}</b> ${p[1]}</h1><p>${bio(p)}</p><${Avgs} x=${avgOf(s, p)}/></div>`; };
export const Stats = ({ s }) => html`<section class="ni-s0"><${Moon} f=${s.pct / 100} s=${230} cls="big"><b class="num ltr">${s.pct}%</b><i>${s.w} ניצחונות<br/>${s.l === 1 ? 'הפסד אחד' : s.l + ' הפסדים'}</i><//></section>`;
