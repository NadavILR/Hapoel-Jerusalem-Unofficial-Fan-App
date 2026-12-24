/* "שידור חוזר": העונה כולה היא סרטון אחד שגוררים קדימה ואחורה. הבית הוא מסך אחד: פריים, פרטי המשחק וציר זמן של כל המשחקים;
   לוח המשחקים הוא רשימת פרקים, והסגל הוא רצועות פנים שנפתחות כשעוברים עליהן באצבע. העיצוב ב-css/replay.css */
import { html, cx, useApp, useState, useEffect, useRef, useMemo, Icon, Crest, Photo, ME, CN, compLabel, won, fmt, fdLong, count, Score, End, Acts, Quarters, where, split, name, tap, stop, isPend, isEn, useGames, Gate, places, useStar, statLine, news, useSched, useStand, Full, useSeason, avgOf, Avgs, bio, NAVS, Dot, useLinks, NoSquad, Staff, DB, finalOf, liveCap, LiveSc, top, ytId, played, NewsImg, VideoPop, tt, two } from './base.js';
import { Still } from '../air.js';

export const noFoot = true;
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/* שם בשורה אחת, בגודל הכי גדול שנכנס לרוחב w */
const fit1 = (n, w, max) => Math.floor(Math.min(max, w / (name(n).length * .57))) + 'px';
const vid = g => ({ id: ytId(g), title: g.h ? ME + ' – ' + g.o : g.o + ' – ' + ME });

/* ---------- ניווט: פס פרקים, הפרק הפתוח צבוע ---------- */
export function Nav({ on, go }) {
  const A = useApp(), i = NAVS.findIndex(x => x[0] === on);
  return html`<div class="rp-nav"><span class="hd" style=${{ transform: `translateX(${i * (isEn() ? 100 : -100)}%)` }} aria-hidden="true"></span>${NAVS.map(([k, l, ic]) => html`<button key=${k} class=${on === k ? 'on' : ''} aria-current=${on === k ? 'page' : undefined} onClick=${() => { go(k); if (k === 'home') A.tapDemo(); }}><${Icon} n=${ic} s=${22} w=${on === k ? 2.4 : 2}/><span>${l}</span>${k === 'more' ? html`<${Dot}/>` : null}</button>`)}</div>`;
}

/* ---------- הפריים: תמונת התקציר של משחק שנגמר, או שחקן על שדה אדום ומולו היריבה ---------- */
function Frame({ f, p, onPlay, children, cls }) {
  const id = f.r && ytId(f);
  return html`<div class=${cx('rp-fr', f.r ? 'past' : 'next', cls)}>${id ? html`<${Still} key=${f.id} g=${f}/>` : html`<span class="fd">${p ? html`<${Photo} key=${p[1]} u=${p[6]} k=${p[9]} fallback=""/>` : null}</span><span class="vs"><b>VS</b><${Crest} n=${f.o} s=${112}/></span>`}
    ${id && onPlay ? html`<button class="ply" onClick=${stop(onPlay)} aria-label="תקציר המשחק"><${Icon} n="play" s=${26}/></button>` : null}${children}</div>`;
}

/* ---------- ציר הזמן: פס לכל משחק. למעלה ניצחון, למטה הפסד, והגובה הוא ההפרש. הראש קבוע באמצע והעונה זזה תחתיו ---------- */
const W = 24, MEM = { id: null, sf: false, p: 0 };
function Scrub({ F, at, i, set }) {
  const ref = useRef(null), own = useRef(-1), mx = useMemo(() => Math.max(1, ...F.filter(f => f.r).map(f => Math.abs(f.r[0] - f.r[1]))), [F.length, F.filter(f => f.r).length]);
  const to = (k, smooth) => { const e = ref.current; if (e) e.scrollTo({ left: k * W * (isEn() ? 1 : -1), behavior: smooth && !still() ? 'smooth' : 'instant' }); };
  /* המשחק הוחלף מבחוץ (החלקה על הפריים, "למשחק הבא"): הציר מצטרף */
  useEffect(() => { if (own.current === i) return; const first = own.current < 0; own.current = i; to(i, !first); }, [i, F.length]);
  const sc = e => { const k = Math.max(0, Math.min(F.length - 1, Math.round(Math.abs(e.currentTarget.scrollLeft) / W))); if (own.current >= 0 && k !== i) { own.current = k; set(k); } };
  const f = F[i], key = e => { const d = { ArrowLeft: isEn() ? -1 : 1, ArrowRight: isEn() ? 1 : -1, Home: -999, End: 999 }[e.key]; if (d) { e.preventDefault(); own.current = -2; set(Math.max(0, Math.min(F.length - 1, i + d))); } };
  return html`<div class="rp-tl"><div class="cap"><b>${fmt.month(f.t)} <span class="num">${fmt.dmy(f.t).slice(-4)}</span></b>${i !== at ? html`<button onClick=${() => { own.current = -2; set(at); }}>${tt('למשחק הבא', 'To next game')}</button>` : null}</div>
    <div class="tr" ref=${ref} onScroll=${sc} tabindex="0" role="slider" aria-label=${tt('ציר העונה', 'Season timeline')} aria-valuemin="1" aria-valuemax=${F.length} aria-valuenow=${i + 1} aria-valuetext=${f.o + ' ' + fmt.dm(f.t)} onKeyDown=${key}>
      ${F.map((g, k) => { const d = g.r ? g.r[0] - g.r[1] : 0, m = !k || fmt.month(g.t) !== fmt.month(F[k - 1].t); return html`<span key=${g.id} class=${cx('c', g.r ? d > 0 ? 'w' : 'l' : 'u', k === at && 'nx', k === i && 'on', m && k && 'm')} onClick=${() => { own.current = -2; set(k); }}><i style=${g.r ? { height: 7 + Math.abs(d) / mx * 21 + 'px' } : null}></i></span>`; })}</div><span class="ph0" aria-hidden="true"></span></div>`;
}
/* פס המבזקים שרץ בתחתית הפריים */
function Ticker() {
  const A = useApp(), N = news().slice(0, 6), n = N.reduce((s, x) => s + x.t.length, 0);
  if (!N.length) return null;
  const run = k => html`<span key=${k} aria-hidden=${k ? 'true' : undefined}>${N.map(x => html`<b key=${x.u || x.t}>${x.t}</b>`)}</span>`;
  return html`<button class="rp-tk" onClick=${() => A.go('news')}><em>חדשות</em><span class="w"><span class="t" style=${{ animationDuration: Math.round(n / 7) + 's' }}>${run(0)}${run(1)}</span></span></button>`;
}
/* המקום של היריבה בטבלה של אותו מפעל, לפני משחק שעוד לא שוחק */
function rival(f) {
  const T = f.c === 'league' ? DB.LG.map(r => [r.n, r.w, r.l]) : f.c === 'euro' ? (DB.EC.map(g => g[1]).find(t => t.some(r => r[0] === f.o)) || []) : [], i = T.findIndex(r => r[0] === f.o);
  return i >= 0 && T[i][1] != null ? { i: i + 1, w: T[i][1], l: T[i][2] } : null;
}
export function Home() {
  const G = useGames(), A = G.A, F = useMemo(() => DB.F.slice().sort((a, b) => a.t - b.t), [DB.F, DB.F.length, DB.F.filter(f => f.r).length]), at = Math.max(0, G.nx ? F.findIndex(f => f.id === G.nx.id) : F.length - 1);
  const [id, setId] = useState(MEM.id), i0 = F.findIndex(f => f.id === id), i = i0 >= 0 ? i0 : at, f = F[i], set = k => { MEM.id = k === at ? null : F[k].id; setId(MEM.id); }, [pv, setPv] = useState(null);
  /* התמונה והמצטיין נטענים רק כשהגרירה נרגעת */
  const [st, setSt] = useState(f), T = top('pts'), sw = useRef(null); useEffect(() => { const t = setTimeout(() => setSt(f), 140); return () => clearTimeout(t); }, [f && f.id, f && !!f.r]);
  const ok = st && f && st.id === f.id, star = useStar(st && st.r ? st : null), w = ok && f.r && star && star.own && star.rows[0], P = places();
  if (!f) return html`<${Gate} g=${G}/>`;
  const L = G.L && G.nx.id === f.id ? G.L : null, pd = isPend(f, G.now), c = !f.r && !pd && count(f.t, G.now), d = f.r && f.r[0] - f.r[1];
  const rv = !f.r && !L && rival(f), s0 = e => { const t = e.touches[0]; sw.current = e.touches.length === 1 ? [t.clientX, t.clientY] : null; }, s1 = e => { const s = sw.current; sw.current = null; if (!s) return; const t = e.changedTouches[0], x = t.clientX - s[0]; if (Math.abs(x) > 40 && Math.abs(x) > 1.5 * Math.abs(t.clientY - s[1])) set(Math.max(0, Math.min(F.length - 1, i + (x > 0 === !isEn() ? 1 : -1)))); };
  return html`<div class=${cx('rp rp-h rp-fit', L && 'lv')}><div class="fw" onTouchStart=${s0} onTouchEnd=${s1}><${Frame} f=${ok || !f.r ? f : { ...f, r: null, id: f.id + '-' }} p=${T.length ? T[i % Math.min(6, T.length)].p : DB.PL[0]} onPlay=${() => setPv(f)}/></div><${Ticker}/>
    <section class="dtl" onTouchStart=${s0} onTouchEnd=${s1}><p class="k"><b>${L ? html`<span class="live-pill">לייב</span> ${liveCap(L)}` : f.r ? won(f) ? 'ניצחון' : 'הפסד' : pd ? 'ממתין לתוצאה' : i === at ? 'המשחק הבא' : 'בהמשך'}</b><span>${f.r || pd ? html`${fmt.weekday(f.t)} ${fmt.dm(f.t)}` : fdLong(f)}</span></p>
      <div class="bg num">${L ? html`<${LiveSc} L=${L}/>` : f.r ? html`<${Score} r=${f.r} h=${f.h}/><em class=${cx('ltr', d > 0 ? 'w' : 'l')}>${d > 0 ? '+' : '−'}${Math.abs(d)}</em>` : c ? c.v : null}</div>
      <h2 style=${{ fontSize: fit1((f.h ? 'מול ' : 'אצל ') + name(f.o), innerWidth - 40, 40) }}><small>${f.h ? 'מול' : 'אצל'}</small> ${f.o}</h2><p class="wh">${where(f)} · ${compLabel(f)}</p>
      ${w ? html`<button class="sb" onClick=${() => A.openPlayer(w.p)}><span class="im"><${Photo} u=${w.p[6]} k=${w.p[9]} fallback=""/></span><span><i>${tt('מצטיין המשחק', 'Player of the game')}</i><b>${w.p[1]}</b></span><em class="num">${statLine(w.w)}</em></button>` : null}
      ${rv ? html`<button class="sb" onClick=${() => A.go('stand', f.c)}><span class="im cr"><${Crest} n=${f.o} s=${26}/></span><span><i>${tt('היריבה בטבלה', 'Opponent in the table')}</i><b>${tt('מקום ' + rv.i, 'Position ' + rv.i)}</b></span><em class="num">${rv.w} נצ׳ · ${rv.l} הפ׳</em></button>` : null}
      <${Quarters} L=${L} g=${f}/><${Acts} g=${f} L=${L} kind=${f.r ? 'prev' : 'next'} finalOf=${finalOf}/></section>
    <${Scrub} F=${F} at=${at} i=${i} set=${set}/>
    ${P.length ? html`<div class="pl">${P.map(p => html`<button key=${p.k} onClick=${() => A.go('stand', p.k)}><b class="num">${p.i}</b><span><i>${p.n}</i><i class="num">${p.w} נצ׳ · ${p.l} הפ׳</i></span></button>`)}</div>` : null}
    ${pv ? html`<${VideoPop} ...${vid(pv)} onClose=${() => setPv(null)}/>` : null}</div>`;
}

/* ---------- משחקים: רשימת פרקים ---------- */
function Thumb({ f }) {
  const [bad, setBad] = useState(false), id = f.r && ytId(f);
  return html`<span class=${cx('th', !f.h && 'a')}>${id && !bad ? html`<img src=${'https://i.ytimg.com/vi/' + id + '/mqdefault.jpg'} alt="" loading="lazy" referrerPolicy="no-referrer" onError=${() => setBad(true)}/>` : html`<${Crest} n=${f.o} s=${42}/>`}<em>${fmt.wd(f.t)} <span class="num">${fmt.dm(f.t)}</span></em></span>`;
}
const Ep = ({ f, S }) => html`<div class="rp-ep" ...${tap(() => S.open(f))}><${Thumb} f=${f}/><span class="m"><b>${f.o}</b><i>${f.h ? 'בית' : 'חוץ'} · ${CN[f.c] || compLabel(f)}</i></span><${End} g=${f} lv=${S.lv(f)} now=${S.now}/></div>`;
export function Sched() {
  const S = useSched({ at: 90 / innerHeight }), T = top('pts');
  return html`<div class="rp rp-g">${S.bar}${S.none || S.cal || S.ms.map(([m, a]) => { const r = S.rec(a); return html`<section key=${m}><h2><span>${m}</span>${r ? html`<i class="num">${r.w} נצ׳ · ${r.l} הפ׳</i>` : null}</h2>
    ${a.map(f => f !== S.nx ? html`<${Ep} key=${f.id} f=${f} S=${S}/>` : html`<div key=${f.id} ref=${S.ref} class="rp-nx" ...${tap(() => S.open(f))}><${Frame} f=${f} p=${T.length ? T[DB.F.filter(g => g.t < f.t).length % Math.min(6, T.length)].p : DB.PL[0]}/><div class="tx"><p class="k"><b>${S.lv(f) ? html`<span class="live-pill">לייב</span>` : 'המשחק הבא'}</b><span>${fdLong(f)}</span></p><h3 style=${{ fontSize: fit1(f.o, innerWidth - 40, 34) }}>${f.o}</h3><p class="wh">${where(f)} · ${compLabel(f)}</p>${S.lv(f) ? html`<div class="bg num"><${Score} r=${S.lv(f).r} h=${f.h}/></div>` : null}<${Acts} g=${f} L=${S.lv(f)} finalOf=${finalOf}/></div></div>`)}</section>`; })}</div>`;
}
export function Stand({ arg }) { const S = useStand(arg); return S.none || html`<div class="rp rp-t" key=${S.k}>${S.bar}<${Full} S=${S}/>${S.foot}</div>`; }

/* ---------- סגל: רצועות. גרירה לאורך הרשימה פותחת את השחקן שמתחת לאצבע ---------- */
export function Squad() {
  const A = useApp(), s = useSeason(), n = DB.PL.length, [i, setI0] = useState(Math.min(MEM.p, Math.max(0, n - 1))), [sf, setSf0] = useState(MEM.sf), ref = useRef(null), at = useRef(i), mv = useRef(false);
  const setI = k => { if (k === at.current) return; at.current = MEM.p = k; setI0(k); }, setSf = v => { MEM.sf = v; setSf0(v); };
  useEffect(() => {
    const e = ref.current; if (!e) return; let on = null;
    const a = x => { mv.current = false; const b = x.target.closest('.rs'); on = x.touches.length === 1 && b && !b.classList.contains('on') && innerHeight >= 740 ? x.touches[0].clientY : null; if (on != null) x.stopPropagation(); };
    const m = x => { if (on == null) return; x.stopPropagation(); if (x.cancelable) x.preventDefault(); const y = x.touches[0].clientY, r = e.getBoundingClientRect(); if (!mv.current && Math.abs(y - on) < 6) return; mv.current = true; setI(Math.max(0, Math.min(n - 1, Math.floor((y - r.top) / r.height * n)))); };
    const z = x => { if (on != null) x.stopPropagation(); on = null; }; e.addEventListener('touchstart', a, { passive: true }); e.addEventListener('touchmove', m, { passive: false }); e.addEventListener('touchend', z);
    return () => { e.removeEventListener('touchstart', a); e.removeEventListener('touchmove', m); e.removeEventListener('touchend', z); };
  }, [n, sf]);
  if (!n) return html`<${NoSquad}/>`;
  const tabs = html`<div class="tb" role="tablist" aria-label="סגל">${[[false, 'שחקנים'], [true, 'צוות']].map(([v, l]) => html`<button key=${l} role="tab" aria-selected=${String(sf === v)} class=${sf === v ? 'on' : ''} onClick=${() => setSf(v)}>${l}</button>`)}</div>`;
  if (sf) return html`<div class="rp rp-q">${tabs}<${Staff}/></div>`;
  return html`<div class="rp rp-q rp-fit">${tabs}<div class="ls" ref=${ref}>${DB.PL.map((p, k) => { const x = avgOf(s, p), [a, b] = split(p[1]), on = k === i; return html`<div key=${p[0] + p[1]} class=${cx('rs', on && 'on')} aria-expanded=${String(on)} aria-label=${p[1]} ...${tap(() => { if (mv.current) { mv.current = false; return; } if (on) A.openPlayer(p); else setI(k); })}>
    <strong class="num">${p[0]}</strong><span class="nm">${on ? html`<small>${a}</small><b style=${{ fontSize: Math.min(38, Math.floor((innerWidth * .56 - 20) / ((b || a).length * .6))) + 'px' }}>${b || a}</b>` : html`<b>${p[1]}</b>`}</span><span class="im"><${Photo} u=${p[6]} k=${p[9]} fallback=""/></span>${on ? html`<div class="mo"><p>${bio(p)}</p><${Avgs} x=${x}/><em>${tt('לעמוד השחקן', 'Player page')}<${Icon} n="fwd" s=${16}/></em></div>` : null}</div>`; })}</div></div>`;
}
export const PlayerHero = ({ p }) => { const s = useSeason(), [a, b] = split(p[1]); return html`<div class="rp rp-ph"><div class="rp-fr next"><span class="fd"><${Photo} u=${p[6]} k=${p[9]} fallback=""/></span><strong class="num" aria-hidden="true">${p[0]}</strong></div><div class="tx"><h1><small>${a}</small>${b || a}</h1><p class="wh">${bio(p)}</p><${Avgs} x=${avgOf(s, p)}/></div></div>`; };

/* ---------- עמוד משחק: פריים ומתחתיו לוח תוצאה של שתי שורות ---------- */
export function GameHero({ g, L }) {
  const now = Date.now(), T = top('pts'), [v, setV] = useState(false), c = count(g.t, now), s = L ? [L.hs, L.as] : g.r ? g.h ? g.r : [g.r[1], g.r[0]] : null;
  return html`<div class="rp rp-gh"><${Frame} f=${g} p=${T.length ? T[DB.F.filter(x => x.t < g.t).length % Math.min(6, T.length)].p : DB.PL[0]} onPlay=${() => setV(true)}/><div class="tx"><p class="k"><b>${L ? html`<span class="live-pill">לייב</span> ${liveCap(L)}` : g.r ? won(g) ? 'ניצחון' : 'הפסד' : isPend(g, now) ? 'ממתין לתוצאה' : c.l}</b><span>${fdLong(g)}</span></p>
    ${!s && !isPend(g, now) ? html`<div class="bg num">${c.v}</div>` : null}${[g.h ? ME : g.o, g.h ? g.o : ME].map((n, k) => html`<div key=${n} class=${cx('tm', n === ME && 'me', s && s[k] < s[1 - k] && 'lo')}><${Crest} n=${n} s=${38}/><b style=${{ fontSize: fit1(n, innerWidth - (s ? 190 : 100), 27) }}>${n}</b>${s ? html`<strong class="num">${s[k]}</strong>` : null}</div>`)}
    <p class="wh">${where(g)} · ${compLabel(g)}</p><${Quarters} L=${L} g=${g}/><${Acts} g=${g} L=${L} kind=${g.r ? 'prev' : 'next'} finalOf=${finalOf} go=${false}/></div>${v ? html`<${VideoPop} ...${vid(g)} onClose=${() => setV(false)}/>` : null}</div>`;
}
/* המאזן, ומתחתיו כל המשחקים כפסים, כמו בציר של הבית */
export const Stats = ({ s }) => { const G = s.G.slice().reverse(), mx = Math.max(1, ...G.map(f => Math.abs(f.r[0] - f.r[1]))); return html`<section class="rp-s0"><b class="num ltr">${isEn() ? s.w : s.l}<i>–</i>${isEn() ? s.l : s.w}</b><p>ניצחונות והפסדים · <span class="num ltr">${s.pct}%</span></p><div class="br" aria-hidden="true">${G.map(f => { const d = f.r[0] - f.r[1]; return html`<span key=${f.id} class=${d > 0 ? 'w' : 'l'}><i style=${{ height: 7 + Math.abs(d) / mx * 26 + 'px' }}></i></span>`; })}</div></section>`; };

/* ---------- עוד: שלוש תמונות ראשיות ורשימה, על כל גובה המסך ---------- */
export function Guide() {
  const K = useLinks(), v = played().find(ytId), G = useSeason().G.slice(0, 12).reverse(), mx = Math.max(1, ...G.map(f => Math.abs(f.r[0] - f.r[1])));
  const art = [html`<span class="br">${G.map(f => { const d = f.r[0] - f.r[1]; return html`<span key=${f.id} class=${d > 0 ? 'w' : 'l'}><i style=${{ height: 5 + Math.abs(d) / mx * 18 + 'px' }}></i></span>`; })}</span>`, v ? html`<${Still} g=${v}/>` : null, html`<${NewsImg}/>`];
  return html`<div class="rp rp-m rp-fit">${K.map(([l, ic, fn, sub, n], i) => html`<button key=${l} class=${i < 3 ? 'big' : ''} onClick=${fn}><span class=${i < 3 ? 'th' : 'ic'}>${i < 3 ? art[i] : html`<${Icon} n=${ic} s=${24}/>`}</span><span class="m"><b>${l}</b>${i < 3 && sub ? html`<i>${sub}</i>` : null}</span>${n ? html`<em class="num">${n}</em>` : null}<${Icon} n="fwd" s=${18} cls="go"/></button>`)}</div>`;
}
