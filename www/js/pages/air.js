/* עיצוב "שידור": האפליקציה כשידור טלוויזיה. אין כותרת, אין לשוניות ואין כרטיסים: "ערוצים" שעוברים ביניהם בשלט שלמטה,
   מסך הבית הוא רצף שוטים על כל המסך, כל המשחקים על ציר אחד, והסגל הוא הצגת שחקנים. העיצוב עצמו ב-css/air.css */
import { useEffect, useRef, useMemo } from '../ui/html.js';
import { html, useState, cx, useApp, Icon, Crest, Photo, usePhoto, ME, DB, compLabel, won, isPend, D, fmt, fdLong, two, left, count, liveCap, Score, Bell, End, Acts, Quarters, where, months, split, name, tap, stop, isEn, venueName } from './looks/common.js';
import { useNow, Chips, HeaderSlot, Empty, Src, ExtLink, VideoPop } from '../ui/kit.js';
import { hasHeb } from '../core/i18n.js';
import { COMPS, CN, LINKS } from '../data/constants.js';
import { gsOf } from '../data/store.js';
import { pastEl } from '../data/live.js';
import { ytId } from '../data/media.js';
import { season, played, f1 } from '../data/season.js';
import { SEASON } from '../core/env.js';
import { finalOf } from './home.js';
import { Bracket, hasBracket } from './standings.js';

const CH = [['home', 'בית'], ['sched', 'משחקים'], ['stand', 'טבלאות'], ['roster', 'סגל'], ['stats', 'סטטיסטיקה'], ['clips', 'תקצירים'], ['news', 'חדשות']];
/* קרנטינה צרה: fitK – המילה הארוכה נכנסת לרוחב w והשם כולו בשתי שורות לכל היותר; fit1 – שורה אחת */
const len = n => name(n).length, fitK = (n, w, max) => Math.floor(Math.min(max, w / (Math.max(...name(n).split(' ').map(x => x.length)) * .43), 1.3 * w / (len(n) * .3))) + 'px';
const fit1 = (n, w, max) => Math.floor(Math.min(max, w / (len(n) * .3))) + 'px', vh = (s, v) => `min(${s}, ${v}vh)`;
const ageOf = b => { const m = /^(\d+)\/(\d+)\/(\d{4})$/.exec(b || ''); return m ? Math.floor((Date.now() - Date.UTC(+m[3], m[2] - 1, +m[1])) / (365.25 * D)) : 0; };
const nextOf = now => DB.F.filter(f => !f.r && !isPend(f, now)).sort((a, b) => a.t - b.t);
const liveScore = L => html`<${Score} r=${[L.jh ? L.hs : L.as, L.jh ? L.as : L.hs]} h=${L.jh}/>`;

/* ---------- השלט: מדריך, המשחק הבא (או התוצאה בלייב), ומעבר ערוצים ---------- */
export function Remote({ pg, sub, L }) {
  const A = useApp(), now = useNow(15000), i = sub === 'g' ? 1 : sub === 'p' ? 3 : CH.findIndex(c => c[0] === pg), g = L ? DB.F.find(f => f.id === L.app) : nextOf(now)[0], c = g && count(g.t, now);
  const step = d => A.go(CH[((i < 0 ? 0 : i) + d + CH.length) % CH.length][0]), was = useRef(pg), first = was.current === pg; useEffect(() => { was.current = pg; }, [pg]);
  const [w, setW] = useState(null); useEffect(() => { if (first) return; setW(pg); const t = setTimeout(() => setW(null), 620); return () => clearTimeout(t); }, [pg]);
  const wi = CH.findIndex(x => x[0] === w);
  return html`<div class="air-rm"><button class=${cx('gd', pg === 'more' && 'on')} onClick=${() => A.go(pg === 'more' ? 'home' : 'more')} aria-label="מדריך הערוצים"><i></i><i></i><i></i></button>
    ${g ? html`<button class="bug" onClick=${() => A.openGame(g)}><${Crest} n=${g.o} s=${34}/><span><i>${L ? html`<span class="live-pill">לייב</span>` : 'המשחק הבא'}</i><b style=${{ fontSize: L ? 18 : len(g.o) > 16 ? 19 : 24 }}>${g.o}</b></span><em class=${cx('num', (L || c.hm) && 'ltr')}>${L ? liveScore(L) : html`${c.v}${c.hm || c.v === '0' ? null : html`<small>${c.v === '1' ? 'יום' : 'ימים'}</small>`}`}</em></button>` : html`<span class="bug"><b>${ME}</b></span>`}
    <button onClick=${() => step(-1)} aria-label="הערוץ הקודם" class="st"><${Icon} n="back" s=${22}/></button><button onClick=${() => step(1)} aria-label="הערוץ הבא" class="st nx"><${Icon} n="back" s=${22}/></button></div>
    ${w && wi >= 0 ? html`<div class="air-wipe" key=${w} aria-hidden="true"><span><b class="num">${wi + 1}</b>${CH[wi][1]}</span></div>` : null}`;
}

/* ---------- תמונות ---------- */
const Pl = ({ p, no = true }) => html`<div class="air-pl">${no ? html`<b class="no num" aria-hidden="true">${p[0]}</b>` : null}<${Photo} u=${p[6]} k=${p[9]} fallback=""/></div>`;
/* תמונת התקציר באיכות מלאה; כשאין כזו יוטיוב מחזיר תמונה אפורה קטנה – ואז האיכות הרגילה */
function Still({ g }) {
  const id = ytId(g), [q, setQ] = useState('maxresdefault'), [tp, err] = usePhoto(DB.TP, 'team'), low = () => setQ(q === 'maxresdefault' ? 'hqdefault' : '');
  return html`<div class="air-im">${id && q ? html`<img src=${'https://i.ytimg.com/vi/' + id + '/' + q + '.jpg'} alt="" referrerPolicy="no-referrer" onError=${low} onLoad=${e => { if (e.target.naturalWidth < 200) low(); }}/>` : tp ? html`<img src=${tp} alt="" referrerPolicy="no-referrer" onError=${err}/>` : null}</div>`;
}
const Img = ({ u }) => { const [bad, setBad] = useState(!u); return html`<div class="air-im">${bad ? null : html`<img src=${u} alt="" referrerPolicy="no-referrer" onError=${() => setBad(true)}/>`}</div>`; };

/* ---------- בית: רצף שוטים ---------- */
/* הסטטיסטיקה של המשחק האחרון; ביורוקאפ היא נטענת מה-API. אין – המשחק האחרון שיש לו */
export function useStar(ls) {
  const [el, setEl] = useState(null), k = ls && ls.id;
  useEffect(() => { setEl(null); if (!ls || ls.c !== 'euro' || (gsOf(k) && gsOf(k).pl)) return; let on = true; Promise.resolve(pastEl(ls)).then(d => { if (on && d && d.gs) setEl(d.gs); }).catch(() => { }); return () => { on = false; }; }, [k]);
  const ok = e => e && e.pl && e.pl[0] && e.pl[0].length, own = el || (ls && gsOf(k)), g = ok(own) ? ls : played().find(f => ok(gsOf(f.id))), e = ok(own) ? own : g && gsOf(g.id);
  if (!g) return null;
  /* מדד יעילות: מה שהשחקן הוסיף, פחות החטאות ואיבודים */
  const ef = w => w[4] + w[5] + w[6] + w[7] + w[17] - (w[10] - w[9]) - (w[14] - w[13]) - w[8], rows = e.pl[0].map(w => ({ w, v: ef(w), p: DB.PL.find(p => p[7] && p[7] === w[19]) })).filter(x => x.p).sort((a, b) => b.v - a.v);
  return rows.length ? { g, rows, own: g === ls } : null;
}
function Ticks({ n }) {
  const [i, setI] = useState(0);
  useEffect(() => { const f = () => { const h = document.querySelector('.air-s'); if (h) setI(Math.min(n - 1, Math.round(scrollY / h.offsetHeight))); }; f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, [n]);
  return html`<div class="air-tk" aria-hidden="true">${Array.from({ length: n }, (_, k) => html`<i key=${k} class=${k === i ? 'on' : ''}></i>`)}</div>`;
}
export function Home() {
  const A = useApp(), now = useNow(15000), [vid, setVid] = useState(null), up = nextOf(now), nx = up[0], ls = DB.F.filter(f => f.r).sort((a, b) => b.t - a.t)[0], pd = DB.F.filter(f => isPend(f, now)).sort((a, b) => b.t - a.t)[0];
  const L = A.live && nx && A.live.app === nx.id && (A.live.status !== 'pre' || now >= nx.t) && A.live.status !== 'end' ? A.live : null, star = useStar(ls);
  const top = useMemo(() => season('all').pl.sort((a, b) => b.avg.pts - a.avg.pts).slice(0, 5), [ls && ls.id, DB.PL.length]), face = top.length ? top[Math.floor(now / D) % top.length].p : DB.PL[0];
  const li = DB.LG.findIndex(r => r.n === ME), lg = DB.LG[li], eg = DB.EC.find(([, t]) => t.some(r => r[0] === ME)), ei = eg ? eg[1].findIndex(r => r[0] === ME) : -1, ec = ei >= 0 ? eg[1][ei] : null;
  const last = played().slice(0, 10).reverse(), mx = Math.max(1, ...last.map(f => Math.abs(f.r[0] - f.r[1]))), NW = isEn() ? DB.NEWS.filter(n => !hasHeb(n.t)) : DB.NEWS;
  if (!nx && !ls) return html`<${Empty} title=${'עונת ' + SEASON} sub="משחקי העונה עוד לא נטענו לאפליקציה."/>`;
  const c = nx && count(nx.t, now), rank = (i, l, w, ls2, x) => html`<button class="rk" onClick=${() => A.go('stand', x)}><b class="num">${i + 1}</b><span><em>${`מקום ${i + 1}`}</em>${l}<i class="num">${w} נצ׳ · ${ls2} הפ׳</i></span></button>`;
  const S = [
    nx && html`<section key="nx" class="air-s nx">${face ? html`<${Pl} p=${face} no=${false}/>` : null}
      <div class="cn"><b class=${cx('num ltr', (L || c.hm) && 's')}>${L ? liveScore(L) : c.v}</b><i>${L ? liveCap(L) : c.l}</i></div><span class="cr"><${Crest} n=${nx.o} s=${76}/></span>
      <div class="pn"><p class="k">${L ? html`<span class="live-pill">לייב</span>` : nx.h ? 'הפועל מארחת את' : 'הפועל מתארחת אצל'}</p><h2 style=${{ fontSize: vh(fitK(nx.o, 322, 104), 12) }}>${nx.o}</h2>
        <div class="sp r">${fdLong(nx)}</div><div class="sp">${where(nx)} · ${compLabel(nx)}</div><${Quarters} L=${L} g=${nx}/><${Acts} g=${nx} L=${L} finalOf=${finalOf}/></div></section>`,
    ls && html`<section key="ls" class="air-s ls"><${Still} g=${ls}/>${ytId(ls) ? html`<button class="play" onClick=${() => setVid(ls)} aria-label="לתקציר המשחק"><${Icon} n="play" s=${34}/></button>` : null}
      <div class="pn"><p class="k">${won(ls) ? 'ניצחון' : 'הפסד'} · ${fmt.wd(ls.t)} ${fmt.dm(ls.t)}</p><div class="big num"><${Score} r=${ls.r} h=${ls.h}/></div><h2 style=${{ fontSize: fitK(ls.o, 330, 60) }}>${ls.h ? 'מול' : 'אצל'} ${ls.o}</h2>
        ${star && star.own ? html`<ul>${star.rows.slice(0, 3).map(({ w, p }) => html`<li key=${p[7]} ...${tap(() => A.openPlayer(p))}><b>${p[1]}</b><span class="num">${w[4]} נק׳ · ${w[5]} ריב׳ · ${w[6]} אס׳</span></li>`)}</ul>` : html`<div class="sp">${compLabel(ls)}</div>`}
        ${pd && pd.t > ls.t ? html`<div class="sp">${pd.o}: ממתין לתוצאה</div>` : null}<${Acts} g=${ls} kind="prev" finalOf=${finalOf}/></div></section>`,
    (lg || ec) && html`<section key="rk" class="air-s rks">${lg ? rank(li, 'ליגת ווינר', lg.w, lg.l, 'league') : null}${ec ? rank(ei, 'יורוקאפ', ec[1], ec[2], 'euro') : null}
      ${last.length > 2 ? html`<div class="fm"><p>הפרש הנקודות במשחקים האחרונים</p><div>${last.map(f => { const d = f.r[0] - f.r[1]; return html`<span key=${f.id} class=${d > 0 ? 'w' : 'l'}><b class="num ltr">${d > 0 ? '+' : '−'}${Math.abs(d)}</b><i style=${{ height: 8 + Math.abs(d) / mx * 78 + 'px' }}></i><${Crest} n=${f.o} s=${22}/></span>`; })}</div></div>` : null}</section>`,
    star && html`<section key="st" class="air-s pr" ...${tap(() => A.openPlayer(star.rows[0].p))}><${Pl} p=${star.rows[0].p}/>
      <div class="pn"><p class="k">שחקן המשחק · ${star.g.h ? 'מול' : 'אצל'} ${star.g.o} · ${fmt.dm(star.g.t)}</p><${Name} p=${star.rows[0].p}/><${Nums} a=${[['נקודות', star.rows[0].w[4]], ['ריבאונדים', star.rows[0].w[5]], ['אסיסטים', star.rows[0].w[6]], ['יעילות', star.rows[0].v]]}/></div></section>`,
    NW.length > 0 && html`<section key="nw" class="air-s nw"><${Img} u=${NW[0].i}/><div class="pn"><p class="k">חדשות המועדון</p><a href=${NW[0].u} target="_blank" rel="noopener noreferrer"><h2>${NW[0].t}</h2></a>
      <ul>${NW.slice(1, 4).map(n => html`<li key=${n.u || n.t}><a href=${n.u} target="_blank" rel="noopener noreferrer">${n.t}</a></li>`)}</ul><button class="mr" onClick=${() => A.go('news')}>לכל החדשות</button></div></section>`,
    up.length > 1 && html`<section key="up" class="air-s up"><h2>בהמשך</h2><div>${up.slice(1, 6).map(f => html`<${Row} key=${f.id} f=${f} now=${now} open=${() => A.openGame(f)}/>`)}</div><button class="mr" onClick=${() => A.go('sched')}>לכל המשחקים</button></section>`].filter(Boolean);
  return html`<div class="air-home">${S}<${Ticks} n=${S.length}/>${vid ? html`<${VideoPop} id=${ytId(vid)} title=${vid.h ? ME + ' – ' + vid.o : vid.o + ' – ' + ME} onClose=${() => setVid(null)}/>` : null}</div>`;
}
const Name = ({ p, h = 'h2' }) => { const [a, b] = split(p[1]); return html`<${h} class="nm"><small>${a}</small><span style=${{ fontSize: vh(fitK(b || a, 322, 112), 13.5) }}>${b || a}</span><//>`; };
const Nums = ({ a }) => html`<div class="air-nm">${a.map(([l, v]) => html`<div key=${l}><b class="num ltr">${v}</b><i>${l}</i></div>`)}</div>`;

/* ---------- משחקים: כל העונה על ציר אחד, נפתח על "עכשיו" ---------- */
const Row = ({ f, open, now, lv, big }) => html`<div class=${cx('air-g', f.h ? 'h' : 'a', big && 'big', f.r && 'done')} ...${tap(open)}><span class="d"><b class="num">${fmt.day(f.t)}</b><i>${fmt.wd(f.t)}</i></span><${Crest} n=${f.o} s=${big ? 56 : 34}/><span class="m"><b style=${{ fontSize: fitK(f.o, big ? 120 : 140, big ? 46 : 31) }}>${f.o}</b><i>${f.h ? 'בית' : 'חוץ'} · ${compLabel(f)}</i></span><${End} g=${f} lv=${lv} now=${now}/></div>`;
const MEM = { fl: 'all', y: 0, k: 'league', p: 0 };
export function Sched() {
  const A = useApp(), now = useNow(30000), [fl, setFl0] = useState(MEM.fl), nr = useRef(null), setFl = k => { MEM.fl = k; setFl0(k); }, done = useRef(false);
  const LV = A.live && A.live.status === 'live' && A.live.r ? A.live : null, ls = DB.F.filter(f => fl === 'all' || f.c === fl).sort((a, b) => a.t - b.t), nx = ls.find(f => !f.r && !isPend(f, now)), monthOf = t => fmt.month(t) + ' ' + fmt.dmy(t).slice(-4);
  const jump = () => { const e = nr.current; if (e && e.offsetHeight) { window.scrollTo(0, e.getBoundingClientRect().top + scrollY - innerHeight * .34); return true; } window.scrollTo(0, 0); return false; };
  useEffect(() => { const y = A.returning() && MEM.y; MEM.y = 0; let n = 0; const go = () => { if (done.current) return true; if (y && document.body.scrollHeight > y) { window.scrollTo(0, y); return done.current = true; } return done.current = jump(); }; if (go()) return; const t = setInterval(() => { if (go() || ++n > 20) clearInterval(t); }, 150); return () => clearInterval(t); }, []);
  const was = useRef(fl); useEffect(() => { if (was.current !== fl) { was.current = fl; jump(); } }, [fl]);
  const open = f => { MEM.y = scrollY; A.openGame(f); };
  return html`<div class="air-sc"><${HeaderSlot}><${Chips} items=${[['all', 'הכל'], ...Object.keys(COMPS).filter(k => DB.F.some(f => f.c === k)).map(k => [k, CN[k] || COMPS[k]])]} val=${fl} set=${setFl} label="מפעל"/><//>
    ${!ls.length ? html`<${Empty} title=${'עונת ' + SEASON} sub="לוח המשחקים עוד לא נטען לאפליקציה."/>` : months(ls, monthOf).map(([m, a]) => { const r = a.filter(f => f.r), w = r.filter(won).length; return html`<section key=${m}><h2><span>${m}</span>${r.length ? html`<i class="num">${w} נצ׳ · ${r.length - w} הפ׳</i>` : null}</h2>
      ${a.map(f => html`${f === nx ? html`<div key="now" ref=${nr} class="air-now"><span>עכשיו</span></div>` : null}<${Row} key=${f.id} f=${f} now=${now} big=${f === nx} lv=${LV && LV.app === f.id ? LV : null} open=${() => open(f)}/>`)}</section>`; })}</div>`;
}

/* ---------- טבלאות: כל שורה היא פס באורך אחוז הניצחונות. הכל נכנס לרוחב, בלי גלילה לצד ---------- */
const run = s => s > 1 ? s + ' ניצחונות ברצף' : s < -1 ? -s + ' הפסדים ברצף' : '';
function Race({ t, rows, cut = {} }) {
  return html`<section class="air-rc">${t ? html`<h2>${t}</h2>` : null}${rows.map((r, i) => html`<div key=${r.n} class=${cx('r', r.n === ME && 'me')}><u style=${{ width: (r.w + r.l ? r.w / (r.w + r.l) * 100 : 0) + '%' }}></u><b class="i num">${i + 1}</b><${Crest} n=${r.n} s=${r.n === ME ? 40 : 28}/><span class="m"><b style=${{ fontSize: fit1(r.n, r.n === ME ? 126 : 172, r.n === ME ? 38 : 28) }}>${r.n}</b>${r.x ? html`<i>${r.x}</i>` : null}</span><span class="v"><b class="num ltr">${r.w ?? '—'}–${r.l ?? '—'}</b><i class="num ltr">${r.d == null ? '' : (r.d > 0 ? '+' : r.d < 0 ? '−' : '') + Math.abs(r.d)}</i></span></div>${cut[i + 1] && rows.length > i + 1 ? html`<p key=${'c' + i} class="cut"><span>${cut[i + 1]}</span></p>` : null}`)}</section>`;
}
const grp = t => t.map(r => ({ n: r[0], w: r[1], l: r[2], d: r[3], x: r[4] || '' })), mine = G => G.slice().sort((a, b) => b[1].some(r => r[0] === ME) - a[1].some(r => r[0] === ME));
export function Stand({ arg }) {
  const [k0, setK0] = useState(arg || MEM.k), setK = v => { MEM.k = v; setK0(v); window.scrollTo(0, 0); };
  const has = { league: DB.LG.length, euro: DB.EC.length, wcup: DB.WC.G.length || hasBracket('wcup'), cup: hasBracket('cup') }, ks = Object.keys(has).filter(k => has[k]), k = ks.includes(k0) ? k0 : ks[0];
  if (!k) return html`<${Empty} title="אין עדיין נתונים" sub=${'עונת ' + SEASON}/>`;
  return html`<div class="air-st"><${HeaderSlot}><${Chips} items=${ks.map(x => [x, CN[x] || COMPS[x]])} val=${k} set=${setK} label="מפעל"/><//><div key=${k}>
    ${k === 'league' ? html`<${Race} rows=${DB.LG.map(r => ({ ...r, x: run(r.s) }))} cut=${{ 6: 'עד כאן פלייאוף', 10: 'עד כאן פליי-אין' }}/>` : k === 'euro' ? mine(DB.EC).map(([n, t]) => html`<${Race} key=${n} t=${n} rows=${grp(t)} cut=${{ 4: 'עד כאן השלב הבא' }}/>`) : k === 'wcup' ? mine(DB.WC.G).map(([n, t]) => html`<${Race} key=${n} t=${n} rows=${grp(t)}/>`) : null}
    ${hasBracket(k) ? html`<div class="air-br"><${Bracket} k=${k}/></div>` : null}
    <p class="air-src">אורך הפס: אחוז הניצחונות · המספר הקטן: הפרש הסלים</p><${Src}>הנתונים: הטבלאות הרשמיות של המפעלים ו-365Scores<//></div></div>`;
}

/* ---------- סגל: הצגת שחקנים, אחד בכל מסך ---------- */
const Slide = ({ p, s, h }) => { const x = s.pl.find(y => y.p === p), ag = ageOf(p[5]); return html`<${Pl} p=${p}/><div class="pn"><p class="k">${[p[2], p[3] && p[3] + ' מ׳', p[4], ag ? 'גיל ' + ag : ''].filter(Boolean).join(' · ')}</p><${Name} p=${p} h=${h}/>${x ? html`<${Nums} a=${[['נקודות', f1(x.avg.pts)], ['ריבאונדים', f1(x.avg.reb)], ['אסיסטים', f1(x.avg.ast)], ['דקות', f1(x.avg.min)]]}/>` : null}</div>`; };
export function Squad() {
  const A = useApp(), sc = useRef(null), rl = useRef(null), [i, setI] = useState(MEM.p), s = useMemo(() => season('all'), [DB.PL.length, DB.F.filter(f => f.r).length]), n = DB.PL.length;
  const to = (k, smooth) => { const e = sc.current && sc.current.children[k]; if (e) sc.current.scrollTo({ left: e.offsetLeft - sc.current.children[0].offsetLeft, behavior: smooth ? 'smooth' : 'instant' }); };
  useEffect(() => { if (MEM.p) to(MEM.p); }, [n > 0]);
  useEffect(() => { MEM.p = i; const e = rl.current && rl.current.children[i]; if (e) rl.current.scrollTo({ left: e.offsetLeft - rl.current.clientWidth / 2 + e.offsetWidth / 2, behavior: 'smooth' }); }, [i]);
  if (!n && DB.ok) return html`<${Empty} title=${'עונת ' + SEASON} sub="הסגל עוד לא נטען לאפליקציה."><${ExtLink} href=${LINKS.club + '/team'}>הסגל באתר הרשמי<//><//>`;
  return html`<div class="air-sq"><div class="sl" ref=${sc} onScroll=${e => { const w = e.currentTarget.clientWidth; if (w) setI(Math.min(n, Math.round(Math.abs(e.currentTarget.scrollLeft) / w))); }}>
      ${DB.PL.map(p => html`<section key=${p[0] + p[1]} class="air-s pr" aria-label=${p[1]} ...${tap(() => A.openPlayer(p))}><${Slide} p=${p} s=${s}/></section>`)}
      <section class="air-s sf"><div><h2>צוות האימון</h2>${DB.ST.map((x, j) => html`<p key=${j}><b>${x[1]}</b><i>${x[0]}</i></p>`)}${DB.OF.length ? html`<h2>בעלי תפקידים</h2>${DB.OF.map((x, j) => html`<p key=${j}><b>${x[1]}</b><i>${x[0]}</i></p>`)}` : null}</div></section></div>
    <div class="rl" ref=${rl}>${DB.PL.map((p, j) => html`<button key=${p[0] + p[1]} class=${cx('num', j === i && 'on')} onClick=${() => to(j, 1)} aria-label=${p[1]}>${p[0]}</button>`)}<button class=${cx('tx', i === n && 'on')} onClick=${() => to(n, 1)}>הצוות</button></div></div>`;
}
export const PlayerHero = ({ p }) => { const s = useMemo(() => season('all'), [p[7]]); return html`<section class="air-s pr one"><${Slide} p=${p} s=${s} h="h1"/></section>`; };

/* ---------- עמוד משחק ---------- */
export function GameHero({ g, L }) {
  const now = useNow(15000), hm = g.h ? ME : g.o, aw = g.h ? g.o : ME, s = L ? [L.hs, L.as] : g.r ? (g.h ? g.r : [g.r[1], g.r[0]]) : null, c = count(g.t, now);
  return html`<section class="air-gh">${[hm, aw].map((n, i) => html`<div key=${i} class=${cx('tm', n === ME && 'me', s && s[i] < s[1 - i] && 'lo')}><${Crest} n=${n} s=${58}/><b style=${{ fontSize: fitK(n, s ? 160 : 230, 54) }}>${n}</b>${s ? html`<strong class="num">${s[i]}</strong>` : null}</div>`)}
    <div class="in">${L ? html`<p><span class="live-pill">לייב</span> ${liveCap(L)}</p>` : !g.r && !isPend(g, now) ? html`<div class="cd"><b class="num ltr">${c.v}</b><span>${c.l}</span></div>` : null}<p><b>${fdLong(g)}</b></p><p>${where(g)} · ${compLabel(g)}</p><${Quarters} L=${L} g=${g}/><${Acts} g=${g} L=${L} kind=${g.r ? 'prev' : 'next'} finalOf=${finalOf} go=${false}/></div></section>`;
}
export const AirStats = ({ s }) => html`<section class="air-ss"><b class="num ltr">${s.w}<i>–</i>${s.l}</b><p>ניצחונות והפסדים · <span class="ltr num">${s.pct}%</span></p></section>`;

/* ---------- מדריך הערוצים, במקום עמוד "עוד": כל שורה מספרת מה יש בפנים ---------- */
export function Guide() {
  const A = useApp(), now = Date.now(), nx = nextOf(now)[0], li = DB.LG.findIndex(r => r.n === ME), s = season('all'), nc = played().filter(ytId).length, NW = isEn() ? DB.NEWS.filter(n => !hasHeb(n.t)) : DB.NEWS, un = A.notes.filter(n => !n.r).length;
  const sub = { home: 'השידור המרכזי', sched: nx ? html`${fmt.wd(nx.t)} ${fmt.dm(nx.t)} · ${nx.o}` : '', stand: li >= 0 ? html`${`מקום ${li + 1}`} · ליגת ווינר` : '', roster: DB.PL.length + ' שחקנים', stats: html`${s.w} נצ׳ · ${s.l} הפ׳`, clips: nc + ' סרטונים', news: NW[0] ? NW[0].t : '' };
  return html`<div class="air-gd"><div class="ch">${CH.map(([k, l], i) => html`<button key=${k} onClick=${() => A.go(k)}><b class="num">${i + 1}</b><span>${l}</span><i>${sub[k]}</i></button>`)}</div>
    <div class="ot">${[['הכרטיסים שלי', 'qr', () => A.go('mytix')], ['כרטיסים', 'tix', () => A.go('tix')], ['חנות', 'bag', () => A.go('shop')], ['מנוי', 'card', () => A.go('mem')], ['התראות', 'bell', A.openDrawer, un], ['הגדרות', 'cog', A.openSettings]].map(([l, ic, fn, n]) => html`<button key=${l} onClick=${fn}><${Icon} n=${ic} s=${22}/>${l}${n ? html`<em class="num">${n}</em>` : null}</button>`)}</div></div>`;
}
