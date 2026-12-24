/* עמודי הנתונים (מתוך "עוד" וממסך הבית): סטטיסטיקה, תקצירים וחדשות.
   הפתיח של הסטטיסטיקה (Stats) וצורת המספרים (Num) באים מהעיצוב עצמו; הסידור והצבעים ב-css/looks.css */
import { html, useState, cx, useApp, Crest, Photo, compLabel, won, fmt, tap, split, isEn, stop, Icon, Score, DB } from './common.js';
import { useEffect } from '../../ui/html.js';
import { Back, Chips, Empty, ExtLink, Src, VideoPop } from '../../ui/kit.js';
import { hasHeb } from '../../core/i18n.js';
import { ME, COMPS, CN, CLUB_NEWS } from '../../data/constants.js';
import { ytId } from '../../data/media.js';
import { season, played, f1, CATS } from '../../data/season.js';
import { SEASON } from '../../core/env.js';
import { getDesign } from '../../core/design.js';
import { AlbumStats } from '../album.js';
import { AirStats } from '../air.js';
import { TifoStats } from '../tifo.js';
import { look } from './index.js';

const MEM = { c: 'all', k: 'pts', v: 'all', y: {} };
/* חזרה מעמוד משחק או שחקן: למקום שבו היו */
function useSpot(id) {
  const A = useApp();
  useEffect(() => { const y = MEM.y[id]; if (y && A.returning()) window.scrollTo(0, y); MEM.y[id] = 0; }, []);
  return fn => { MEM.y[id] = window.scrollY; fn(); };
}
const Plain = ({ v }) => html`<span class="num ltr">${v}</span>`;
const Box = ({ t, cls, children }) => html`<section class=${cx('glass r-lg sx-b', cls)}><h2 class="sec-t">${t}</h2>${children}</section>`;
const compItems = G => [['all', 'הכל'], ...Object.keys(COMPS).filter(k => G.some(f => f.c === k)).map(k => [k, CN[k] || COMPS[k]])];

/* הפתיח של "קלאסי" ו"ללא רקע מונפש": טבעת שמתמלאת לפי אחוז ההצלחה, והמשחקים האחרונים */
function RingStats({ s }) {
  const C = 2 * Math.PI * 52;
  return html`<div class="glass-red r-lg sx-ring"><div class="rg"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="t"/><circle cx="60" cy="60" r="52" class="v" strokeDasharray=${C} strokeDashoffset=${C * (1 - s.pct / 100)}/></svg><b class="num ltr">${s.pct}%</b></div>
    <div class="tx"><h2>${s.w} ניצחונות<br/>${s.l === 1 ? 'הפסד אחד' : s.l + ' הפסדים'}</h2><p>המשחקים האחרונים</p><span class="fm">${s.G.slice(0, 6).reverse().map(f => html`<i key=${f.id} class=${won(f) ? 'w' : 'l'}><${Crest} n=${f.o} s=${22}/></i>`)}</span></div></div>`;
}
const HERO = { album: AlbumStats, tifo: TifoStats, air: AirStats };

/* ---------- סטטיסטיקה ---------- */
export function StatsPage() {
  const A = useApp(), X = look() || {}, N = X.Num || Plain, Hero = X.Stats || HERO[getDesign()] || RingStats, [c, setC0] = useState(MEM.c), [k, setK0] = useState(MEM.k), keep = useSpot('stats');
  const setC = v => { MEM.c = v; setC0(v); }, setK = v => { MEM.k = v; setK0(v); };
  const all = played(), s = season(c), rank = s.pl.slice().sort((a, b) => b.avg[k] - a.avg[k]).filter(x => x.avg[k] > 0), mx = rank.length ? rank[0].avg[k] : 1;
  if (!all.length) return html`<div><${Back} onClick=${A.back}/><${Empty} title="אין עדיין נתונים" sub=${'עונת ' + SEASON}/></div>`;
  const qm = s.q ? Math.max(...s.q.flat()) : 1, pc = v => v == null ? '—' : v + '%';
  const pair = (l, a) => a ? html`<div class="sx-vs"><b><${N} v=${f1(a[0])}/></b><span>${l}</span><i><${N} v=${f1(a[1])}/></i><u><em style=${{ width: a[0] / Math.max(.1, a[0] + a[1]) * 100 + '%' }}></em></u></div>` : null;
  const side = (l, x) => x.n ? html`<div><span>${l}</span><b class="num">${x.w}<small> מתוך </small>${x.n}</b><i>${html`<span class="ltr num">${f1(x.pf)} : ${f1(x.pa)}</span>`}</i></div>` : null;
  const rec = (l, f, v) => f ? html`<div class="sx-r" ...${tap(() => keep(() => A.openGame(f)))}><${Crest} n=${f.o} s=${32}/><span><i>${l}</i><b>${f.o}</b></span><em>${v}</em></div>` : null;
  const ind = (l, x, i) => x ? html`<div class="sx-r" ...${tap(() => keep(() => A.openGame(x.f)))}><span class="im"><${Photo} u=${x.p[6]} k=${x.p[9]} fallback="" cls="abs-fill"/></span><span><i>${l}</i><b>${x.p[1]}</b><small>${x.f.h ? 'בית' : 'חוץ'} · ${x.f.o}</small></span><em><b><${N} v=${x.r[i]}/></b></em></div>` : null;
  return html`<div class="sx sx-stats"><${Back} onClick=${A.back}/>
    <${Chips} items=${compItems(all)} val=${c} set=${setC} label="מפעל"/>
    <div key=${c} class="sx-col"><${Hero} s=${s}/>
      <${Box} t="ממוצע למשחק">${pair('נקודות', [s.pf, s.pa])}${pair('ריבאונדים', s.reb)}${pair('אסיסטים', s.ast)}${pair('חטיפות', s.stl)}${pair('איבודים', s.to)}<p class="sx-key"><span><i></i>הפועל</span><span><i class="o"></i>היריבות</span></p><//>
      ${s.fg[0] != null ? html`<${Box} t="אחוזי קליעה" cls="sx-sh"><div class="sx-3">${[['מהשדה', s.fg], ['שלשות', s.p3], ['עונשין', s.ft]].map(([l, a]) => html`<div key=${l}><b class="num">${pc(a[0])}</b><span>${l}</span><i>היריבות <span class="num">${pc(a[1])}</span></i></div>`)}</div><//>` : null}
      ${s.q ? html`<${Box} t="נקודות בכל רבע"><div class="sx-q">${s.q.map((a, i) => html`<div key=${i}><span class="bars"><i style=${{ height: a[0] / qm * 100 + '%' }}><b class="num">${f1(a[0])}</b></i><i class="o" style=${{ height: a[1] / qm * 100 + '%' }}><b class="num">${f1(a[1])}</b></i></span><em>${['רבע ראשון', 'רבע שני', 'רבע שלישי', 'רבע רביעי'][i]}</em></div>`)}</div><//>` : null}
      ${rank.length ? html`<${Box} t="דירוג השחקנים" cls="sx-pl"><${Chips} items=${CATS.map(x => [x[0], x[1]])} val=${k} set=${setK} label="קטגוריה"/><div key=${k} class="fade-in">${rank.map((x, i) => { const [a, b] = split(x.p[1]); return html`<button key=${x.p[7]} onClick=${() => keep(() => A.openPlayer(x.p))} class="sx-p"><b class="i num">${i + 1}</b><span class="im"><${Photo} u=${x.p[6]} k=${x.p[9]} fallback=${x.p[0]} cls="abs-fill"/></span><span class="m"><span>${a} <b>${b}</b></span><u><em style=${{ width: x.avg[k] / mx * 100 + '%' }}></em></u></span><b class="v"><${N} v=${f1(x.avg[k])}/></b></button>`; })}</div><//>` : null}
      <${Box} t="בית וחוץ"><div class="sx-2">${side('משחקי בית', s.home)}${side('משחקי חוץ', s.away)}</div><//>
      <${Box} t="שיאי העונה">${rec('הניצחון הגדול ביותר', s.big && won(s.big) ? s.big : null, s.big ? html`<${Score} r=${s.big.r} h=${s.big.h}/>` : null)}${rec('הכי הרבה נקודות', s.most, s.most ? html`<${Score} r=${s.most.r} h=${s.most.h}/>` : null)}${rec('ההגנה הטובה ביותר', s.least, s.least ? html`<${Score} r=${s.least.r} h=${s.least.h}/>` : null)}${ind('נקודות לשחקן במשחק', s.ip, 4)}${ind('ריבאונדים לשחקן במשחק', s.ir, 5)}${ind('אסיסטים לשחקן במשחק', s.ia, 6)}<//>
      <${Src}>תוצאות: ${s.n} משחקים · סטטיסטיקה מלאה: ${s.sn} משחקים · המאזן: הטבלאות הרשמיות · בלי משחקי הכנה<//></div></div>`;
}

/* ---------- תקצירים ---------- */
function Thumb({ g }) {
  const [bad, setBad] = useState(false);
  return html`<span class="th">${bad ? html`<span class="cr"><${Crest} n=${ME} s=${46}/><${Crest} n=${g.o} s=${46}/></span>` : html`<img src=${'https://i.ytimg.com/vi/' + ytId(g) + '/hqdefault.jpg'} alt="" loading="lazy" referrerPolicy="no-referrer" onError=${() => setBad(true)}/>`}<span class="pl"><${Icon} n="play" s=${22}/></span></span>`;
}
export function ClipsPage() {
  const A = useApp(), [c, setC0] = useState(MEM.v), [vid, setVid] = useState(null), keep = useSpot('clips'), setC = v => { MEM.v = v; setC0(v); };
  const all = played().filter(ytId), ls = all.filter(f => c === 'all' || f.c === c);
  return html`<div class="sx sx-clips"><${Back} onClick=${A.back}/>
    ${!all.length ? html`<${Empty} title="אין עדיין תקצירים" sub="תקצירי המשחקים יופיעו כאן אחרי שיעלו ליוטיוב."/>` : html`<${Chips} items=${compItems(all)} val=${c} set=${setC} label="מפעל"/>
    <div key=${c} class="sx-vids">${ls.map((f, i) => html`<article key=${f.id} class=${cx('sx-v', won(f) ? 'w' : 'l')}><button onClick=${() => setVid(f)} aria-label=${'תקציר המשחק' + ' ' + f.o}><${Thumb} g=${f}/></button>
      <div class="t" ...${tap(() => keep(() => A.openGame(f)))}><${Crest} n=${f.o} s=${34}/><span><b>${f.o}</b><i>${fmt.dm(f.t)} · ${i ? CN[f.c] || COMPS[f.c] : compLabel(f)}</i></span><${Score} r=${f.r} h=${f.h}/></div></article>`)}</div>
    <${Src}>התקצירים: יוטיוב – ערוץ הפועל ירושלים, מנהלת הליגה והיורוקאפ<//>`}
    ${vid ? html`<${VideoPop} id=${ytId(vid)} title=${vid.h ? ME + ' – ' + vid.o : vid.o + ' – ' + ME} onClose=${() => setVid(null)}/>` : null}</div>`;
}

/* ---------- חדשות ---------- */
const Img = ({ src }) => { const [bad, setBad] = useState(!src); return bad ? null : html`<img src=${src} alt="" loading="lazy" referrerPolicy="no-referrer" onError=${() => setBad(true)}/>`; };
export function NewsPage() {
  const A = useApp(), ls = isEn() ? DB.NEWS.filter(n => !hasHeb(n.t)) : DB.NEWS, day = n => { const m = /^\d{4}-(\d\d)-(\d\d)/.exec(n.d || ''); return [m ? +m[2] + '.' + +m[1] : '', n.h].filter(Boolean).join(' · '); };
  return html`<div class="sx sx-news"><${Back} onClick=${A.back}/>
    ${!ls.length ? html`<${Empty} title="לא נמצאו כתבות" sub="הכתבות של המועדון נמצאות באתר הרשמי."><${ExtLink} href=${CLUB_NEWS}>לכל הכתבות<//><//>`
    : html`<div class="sx-arts">${ls.map((n, i) => html`<a key=${n.u || i} href=${n.u || undefined} target="_blank" rel="noopener noreferrer" class=${cx('sx-a', !i && 'lead')}><span class="ph"><${Img} src=${n.i}/></span><span class="x"><b>${n.t}</b><i class="num">${day(n)}</i></span></a>`)}</div>
    <div class="sx-all"><${ExtLink} href=${CLUB_NEWS}>לכל הכתבות באתר המועדון<//></div>`}</div>`;
}
