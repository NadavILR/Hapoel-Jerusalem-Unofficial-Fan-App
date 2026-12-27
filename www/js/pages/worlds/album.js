/* "אלבום מדבקות": חבילה חדשה בכל יום. המדבקות שנפתחות נשמרות במכשיר ומודבקות בעמוד המדבקות (Stickers), שנפתח מ"עוד" */
import { html, cx, useApp, useState, Icon, Crest, Photo, ME, compLabel, won, fmt, fdLong, count, Score, End, Acts, Quarters, Bell, where, split, tap, isPend, useGames, Gate, places, news, NewsList, useSched, useStand, Full, plus, useSeason, avgOf, Avgs, bio, NAVS, Dot, useLinks, NoSquad, Staff, DB, finalOf, LiveSc, liveCap, store, whenT, f1, useEffect, HeaderSlot, Chips, posGroups, isEn, useSeen, periods } from './base.js';
import { t } from '../../core/i18n.js';
import { Seg } from '../../ui/kit.js';

const KEY = 'hpj-stickers', day = () => fmt.dmy(Date.now());
/* כל המדבקות באלבום: השחקנים, ואחריהם היריבות של העונה */
const all = () => [...DB.PL.map(p => ({ id: 'p' + (p[7] || p[1]), p })), ...[...new Set(DB.F.filter(f => f.c === 'league' || f.c === 'euro').map(f => f.o))].map(n => ({ id: 't' + n, n }))];
function useStickers() {
  const [v, setV] = useState(() => store.get(KEY, { got: [], day: '', last: [] })), S = all(), got = Array.isArray(v.got) ? v.got : [];
  return { S, has: id => got.includes(id), n: S.filter(x => got.includes(x.id)).length, today: v.day === day() ? (v.last || []).map(i => S.find(x => x.id === i)).filter(Boolean) : null, dup: v.dup || [],
    open: () => { const pool = S.slice(), last = []; while (last.length < 3 && pool.length) last.push(pool.splice(Math.random() * pool.length | 0, 1)[0].id); const n = { got: [...new Set([...got, ...last])], day: day(), last, dup: last.filter(i => got.includes(i)) }; store.set(KEY, n); setV(n); } };
}
const Stk = ({ s, no, off, onClick, cls, dup }) => html`<button class=${cx('al-k', off && 'off', cls)} onClick=${onClick}><span class="im">${s.p ? html`<${Photo} u=${s.p[6]} k=${s.p[9]} fallback=${s.p[0]} cls="abs-fill"/>` : html`<${Crest} n=${s.n} s=${54}/>`}</span><b>${s.p ? split(s.p[1])[1] || s.p[1] : s.n}</b><i class="num">${no}</i>${dup ? html`<em>כפולה</em>` : null}</button>`;
export const Nav = ({ on, go }) => html`<div class="al-nav">${NAVS.map(([k, l]) => html`<button key=${k} class=${on === k ? 'on' : ''} aria-current=${on === k ? 'page' : undefined} onClick=${() => go(k)}>${l}${k === 'more' ? html`<${Dot}/>` : null}</button>`)}</div>`;
function Pack() {
  const A = useApp(), K = useStickers(), [tear, setTear] = useState(false), T = K.today;
  if (!K.S.length) return null;
  return html`<section class="al-pk"><h2>${T ? 'המדבקות של היום' : 'חבילה חדשה מחכה לך'}</h2>${T ? html`<div class="g3">${T.map(s => html`<${Stk} key=${s.id} s=${s} no=${K.S.findIndex(x => x.id === s.id) + 1} dup=${K.dup.includes(s.id)} cls="pop" onClick=${() => s.p ? A.openPlayer(s.p) : A.go('stand')}/>`)}</div>`
    : html`<button class=${cx('pack', tear && 'tear')} onClick=${() => { if (tear) return; setTear(true); setTimeout(K.open, 620); }}><span class="tp"></span><span class="bd"><img src="icons/club-logo.png" alt=""/><b>שלוש מדבקות</b><i>לחיצה פותחת</i></span></button>`}
    <button class="pr" onClick=${() => A.go('stick')}><span><u style=${{ width: K.n / K.S.length * 100 + '%' }}></u></span><b><span class="num">${K.n}</span> מתוך <span class="num">${K.S.length}</span> באלבום</b></button></section>`;
}
const Duel = ({ g, L, v, l, small, one }) => html`<section class="al-du">${L || !one ? html`<p class="k">${L ? html`<span class="live-pill">לייב</span> ` : null}${one ? null : compLabel(g)}</p>` : null}<div class="tw">${[g.h ? ME : g.o, g.h ? g.o : ME].map(n => html`<div key=${n} class="al-k big"><span class="im"><${Crest} n=${n} s=${84}/></span><b>${n}</b></div>`)}<span class=${cx('mm', small && 's')}><b class="num ltr">${v}</b><i>${l}</i></span></div><p class="i"><b>${fdLong(g)}</b><br/>${where(g)}</p><${Quarters} L=${L} g=${g}/><${Acts} g=${g} L=${L} kind=${g.r ? 'prev' : 'next'} finalOf=${finalOf} go=${!one}/></section>`;
/* משחק חי במסך הבית: עמוד באלבום שמתמלא. הכותרת ממדבקות של אותיות, הקבוצות הן מדבקות פויל עם התוצאה,
   ולכל רבע משבצת: ריקה עד שהוא מתחיל, מדבקה שעוד לא הודבקה עד הסוף כשהוא משוחק, ומודבקת כשהוא נגמר */
function LiveDuel({ g, L }) {
  const el = useSeen(), on = L.status === 'live', P = periods(L), q = (L.q || []).filter(x => x && x.n), cur = on && L.clock ? P.findIndex(v => v < 1) : -1, title = t('הפועל לייב');
  const team = h => { const me = h === !!L.jh, n = me ? ME : g.o; return html`<div key=${h} class=${cx('al-k', 'fo', me && 'me')}><span class="im"><${Crest} n=${n} s=${96}/></span><span class="lk-sc num"><span class=${cx('pts', me && 'j')}>${h ? L.hs : L.as}</span></span><b>${n}</b></div>`; };
  return html`<section class="al-lv" ref=${el}><h2 class="lt" aria-label=${title}>${title.split(' ').map((w, i, a) => html`<span key=${i} aria-hidden="true">${[...w].map((c, k) => html`<i key=${k} style=${{ '--k': k + (i ? a[0].length : 0) }}>${c}</i>`)}</span>`)}</h2>
    <div class="fs">${team(true)}${team(false)}<span class="vs">VS</span></div>
    <div class="al-pg"><h2><span>${on ? L.st : 'ממתינים לשריקת הפתיחה'}</span>${on && L.clock ? html`<b class="num ltr">${L.clock}</b>` : null}</h2>
      <div class="qs" style=${{ '--n': P.length }}>${P.map((v, k) => { const x = q[k], n = k < 4 ? 'Q' + (k + 1) : 'OT' + (k - 3), s = v === 1 && x ? 'dn' : k === cur ? 'cu' : ''; return html`<div key=${k} class="q"><i class="num">${n}</i>${s ? html`<span key=${s} class=${cx('st num', s)}><em>${n}</em><b class=${L.jh ? 'j' : ''}>${x ? x.h : 0}</b><u>–</u><b class=${L.jh ? '' : 'j'}>${x ? x.a : 0}</b></span>` : null}</div>`; })}</div></div>
    <p class="i"><b>${fdLong(g)}</b><br/>${where(g)}<br/>${compLabel(g)}</p><${Acts} g=${g} L=${L} kind=${g.r ? 'prev' : 'next'} finalOf=${finalOf} go=${true}/></section>`;
}
export function Home() {
  const G = useGames(), P = places(), l = G.ls;
  return html`<${Gate} g=${G}><div class="al al-h">${G.nx && G.L ? html`<${LiveDuel} g=${G.nx} L=${G.L}/>` : G.nx ? html`<${Duel} g=${G.nx} L=${G.L} v=${G.v} l=${G.l} small=${G.small}/>` : null}<${Pack}/>
    <section class="al-pg"><h2>העונה עד כה</h2><div class="tw">${l ? html`<${GameStk} f=${l} open=${() => G.A.openGame(l)}/>` : null}${P.map(p => html`<button key=${p.k} class="al-k rk" onClick=${() => G.A.go('stand', p.k)}><i>${p.n}</i><strong class="num">${p.i}</strong><b class="num">${p.w} נצ׳ · ${p.l} הפ׳</b></button>`)}${G.up[1] ? html`<${GameStk} f=${G.up[1]} open=${() => G.A.openGame(G.up[1])}/>` : null}</div></section>
    ${news().length ? html`<section class="al-pg"><h2>חדשות המועדון</h2><${NewsList}/><button class="mr" onClick=${() => G.A.go('news')}>לכל הכתבות</button></section>` : null}</div><//>`;
}
/* משחק ששוחק – מדבקה. משחק עתידי – משבצת ריקה שמחכה לה */
const GameStk = ({ f, open, lv, nx, now = Date.now(), r }) => html`<div ref=${r} class=${cx('al-g', f.r || lv ? 'dn' : 'sl', nx && 'nx')} ...${tap(open)}><i class="num">${fmt.wd(f.t)} · ${fmt.dm(f.t)}</i><${Crest} n=${f.o} s=${46}/><b>${f.o}</b>${lv ? html`<${Score} r=${lv.r} h=${f.h} live/><span class="live-pill">לייב</span>` : f.r ? html`<${Score} r=${f.r} h=${f.h}/><em class=${won(f) ? 'w' : 'l'}>${won(f) ? 'ניצחון' : 'הפסד'}</em>` : html`<span class="num">${isPend(f, now) ? 'ממתין לתוצאה' : whenT(f)}</span><em>${f.h ? 'בית' : 'חוץ'}</em>`}</div>`;
export function Sched() {
  const S = useSched();
  return html`<div class="al">${S.bar}${S.none || S.cal || S.ms.map(([m, a]) => { const r = S.rec(a); return html`<section key=${m} class="al-pg"><h2>${m}${r ? html`<i class="num">${r.w} נצ׳ · ${r.l} הפ׳</i>` : null}</h2><div class="g3">${a.map(f => html`<${GameStk} key=${f.id} f=${f} nx=${f === S.nx} r=${f === S.nx ? S.ref : null} lv=${S.lv(f)} now=${S.now} open=${() => S.open(f)}/>`)}</div></section>`; })}</div>`;
}
export function Stand({ arg }) {
  const S = useStand(arg);
  /* הכפתורים מחוץ לתוכן שמתחלף: רק הטבלאות נכנסות מחדש, והכותרת נשארת במקום */
  return html`<${React.Fragment}>${S.bar}<div class="al tbs" key=${S.k}>${(R => R.length > 4 ? html`<div class="al-pg al-t"><div class="pod">${[1, 0, 2].map(i => R[i]).map(r => html`<div key=${r.n} class=${cx('al-k', 'p' + r.i, r.n === ME && 'me')}><span class="im"><${Crest} n=${r.n} s=${r.i === 1 ? 70 : 50}/></span><b>${r.n}</b><i class="num">${r.i}</i></div>`)}</div></div>` : null)(S.G[0] ? S.G[0][1] : [])}<${Full} S=${S}/>${S.foot}</div><//>`;
}
/* הסגל: שחקנים (עם סינון לפי עמדה) וצוות. המדבקות בעמוד משלהן */
const SQ = { v: 'pl', ps: 'all' };
export function Squad() {
  const A = useApp(), [v, setV0] = useState(SQ.v), [ps, setPs0] = useState(SQ.ps), setV = k => { SQ.v = k; setV0(k); }, setPs = k => { SQ.ps = k; setPs0(k); };
  if (!DB.PL.length) return html`<${NoSquad}/>`;
  return html`<div class="al al-sq"><${HeaderSlot}><div style=${{ paddingBottom: 8 }}><${Seg} items=${[['pl', 'שחקנים'], ['st', 'צוות']]} val=${v} set=${setV} label="קבוצה"/></div>
      <div class=${cx('fx-sub', v === 'pl' && 'on')}><div><${Chips} items=${[['all', 'כל העמדות'], ['G', 'גארדים'], ['F', 'פורוורדים'], ['C', 'סנטרים']]} val=${ps} set=${setPs} label="עמדה"/></div></div><//>
    ${v === 'pl' ? html`<div key=${ps} class="roster-grid">${DB.PL.filter(p => ps === 'all' || posGroups(p).includes(ps)).map(p => html`<button key=${p[0] + p[1]} class="al-pl" onClick=${() => A.openPlayer(p)}><span class="im"><${Photo} u=${p[6]} k=${p[9]} fallback=${p[0]} cls="abs-fill"/><i class="num">${p[0]}</i></span><b>${p[1]}</b><small><span>${p[2]}</span>${p[3] ? html`<span class="num">${p[3]} ${isEn() ? 'm' : 'מ׳'}</span>` : null}</small></button>`)}</div>` : html`<${Staff} key="st" cls="al-pg"/>`}</div>`;
}
/* אלבום המדבקות (מעמוד "עוד"): כל המדבקות, מה שכבר יצא מחבילה ומה שעוד חסר */
const SPOT = { y: 0 };
export function Stickers() {
  const A = useApp(), K = useStickers(), pl = K.S.filter(x => x.p), tm = K.S.filter(x => !x.p), n = a => a.filter(x => K.has(x.id)).length;
  useEffect(() => { if (SPOT.y && A.returning()) window.scrollTo(0, SPOT.y); SPOT.y = 0; }, []);
  if (!K.S.length) return html`<${NoSquad}/>`;
  const out = fn => () => { SPOT.y = scrollY; fn(); };
  return html`<div class="al"><section class="al-pg al-sum"><strong><span class="num">${K.n}</span> מתוך <span class="num">${K.S.length}</span></strong><span class="br"><u style=${{ width: K.n / K.S.length * 100 + '%' }}></u></span>
      <p class="nt">מדבקה שעוד לא יצאה מחבילה מופיעה בשחור-לבן. לחיצה פותחת את עמוד השחקן.</p>${K.today ? null : html`<button class="mr" onClick=${() => A.go('home')}>חבילה חדשה מחכה לך</button>`}</section>
    ${pl.length ? html`<section class="al-pg"><h2>שחקנים<i class="num ltr">${n(pl)}/${pl.length}</i></h2><div class="g3">${pl.map((s, i) => html`<${Stk} key=${s.id} s=${s} no=${s.p[0]} off=${!K.has(s.id)} cls=${'r' + i % 4} onClick=${out(() => A.openPlayer(s.p))}/>`)}</div></section>` : null}
    ${tm.length ? html`<section class="al-pg"><h2>היריבות<i class="num ltr">${n(tm)}/${tm.length}</i></h2><div class="g3 g4">${tm.map((s, i) => html`<${Stk} key=${s.id} s=${s} no=${pl.length + i + 1} off=${!K.has(s.id)} cls=${'r' + i % 4} onClick=${() => A.go('stand')}/>`)}</div></section>` : null}</div>`;
}
function withStickers(L) { const A = useApp(), K = useStickers(); return K.S.length ? [...L.slice(0, 3), ['אלבום המדבקות', 'stick', () => A.go('stick'), K.n + ' מתוך ' + K.S.length], ...L.slice(3)] : L; }
export const Guide = () => html`<div class="al"><section class="al-pg al-gd">${withStickers(useLinks()).map(([l, ic, fn, sub, n], i) => html`<button key=${l} onClick=${fn}><span class="c"><${Icon} n=${ic} s=${26}/></span><span><b>${l}</b>${sub ? html`<i>${sub}</i>` : null}</span>${n ? html`<em class="w-dot num">${n}</em>` : null}</button>`)}</section></div>`;
export function GameHero({ g, L }) { const now = Date.now(), c = count(g.t, now), p = isPend(g, now); return html`<div class="al"><${Duel} g=${g} L=${L} one=${1} small=${!!(L || g.r)} v=${L ? html`<${LiveSc} L=${L}/>` : g.r ? html`<${Score} r=${g.r} h=${g.h}/>` : p ? '?' : c.v} l=${L ? liveCap(L) : g.r ? (won(g) ? 'ניצחון' : 'הפסד') : p ? 'ממתין לתוצאה' : c.l}/></div>`; }
export const PlayerHero = ({ p }) => { const s = useSeason(), x = avgOf(s, p); return html`<div class="al al-ph"><div class="al-k huge"><span class="im"><${Photo} u=${p[6]} k=${p[9]} fallback=${p[0]} cls="abs-fill"/></span><b>${p[2] || p[1]}</b><i class="num">${p[0]}</i></div><div class="bk"><p>${bio([0, 0, '', ...p.slice(3)])}</p>${x ? html`<dl>${[['משחקים', x.n], ['נקודות', f1(x.avg.pts)], ['ריבאונדים', f1(x.avg.reb)], ['אסיסטים', f1(x.avg.ast)], ['דקות', f1(x.avg.min)]].map(([l, v]) => html`<div key=${l}><dt>${l}</dt><dd class="num">${v}</dd></div>`)}</dl>` : null}</div></div>`; };
export const Stats = ({ s }) => html`<section class="al-s0"><div class="al-k rk"><i>ניצחונות</i><strong class="num">${s.w}</strong><b class="num ltr">${s.pct}%</b></div><div class="al-k rk"><i>הפסדים</i><strong class="num">${s.l}</strong><b class="num ltr">${100 - s.pct}%</b></div></section>`;
