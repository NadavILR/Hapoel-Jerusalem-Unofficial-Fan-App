/* "פרקט": הכל קורה על המגרש. שעון זריקות מעל הסל, משחקי בית וחוץ משני צדי קו האמצע, והסגל עומד בעמדות שלו */
import { html, cx, useApp, Crest, Photo, compLabel, fmt, fdLong, left, two, liveCap, End, Acts, Quarters, kick, where, pick, months, split, tap, posGroups, ME } from './common.js';

/* חצי מגרש מלמעלה: סל, צבע, קשת עונשין וקשת שלוש */
const Half = () => html`<svg class="ct-half" viewBox="0 0 390 420" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d="M125 0H265V190H125Z" fill="#C81616"/><g fill="none" stroke="#fff" stroke-width="4"><path d="M125 0V190H265V0"/><circle cx="195" cy="190" r="70"/><path d="M22 0V90C22 200 100 292 195 292S368 200 368 90V0"/><path d="M155 34H235" stroke-width="6"/><circle cx="195" cy="50" r="13" stroke="#FFB08A" stroke-width="5"/><path d="M160 34V54a35 35 0 0 0 70 0V34"/></g></svg>`;
function Clock({ t, now }) { const l = left(t, now); return html`<div class="ct-clock" aria-label="ספירה לאחור">${l.d ? html`<span><b class="num">${l.d}</b><i>${l.d === 1 ? 'יום' : 'ימים'}</i></span>` : null}<b class="num ltr">${two(l.h)}:${two(l.m)}:${two(l.sec)}</b></div>`; }
export function Home({ cards, now, L, finalOf, ranks, leaders, news }) {
  const A = useApp(), { nx: g, rest } = pick(cards), hm = g && (g.h ? ME : g.o), aw = g && (g.h ? g.o : ME);
  return html`<div class="ct-home">${g ? html`<section class="ct-hero"><${Half}/>
      ${L ? html`<div class="ct-clock"><b>${liveCap(L)}</b></div>` : html`<${Clock} t=${g.t} now=${now}/>`}
      <div class="ct-tip"><span><${Crest} n=${hm} s=${74}/>${L ? html`<b class="num">${L.hs}</b>` : null}</span><span><${Crest} n=${aw} s=${74}/>${L ? html`<b class="num">${L.as}</b>` : null}</span></div>
      <h2>${g.o}</h2><p>${fdLong(g)}</p><p>${where(g)} · ${compLabel(g)}</p>
      <${Quarters} L=${L} g=${g}/><${Acts} g=${g} L=${L} finalOf=${finalOf}/></section>` : null}
    <div class="ct-two">${rest.map(([k, f]) => html`<div key=${k} class=${cx('ct-g', f.h ? 'h' : 'a')} ...${tap(() => A.openGame(f))}><span class="k">${kick(k)}</span><${Crest} n=${f.o} s=${44}/><b class="o">${f.o}</b><i>${fmt.wd(f.t)} ${fmt.dm(f.t)}</i><${End} g=${f} now=${now}/>${f.r ? html`<${Acts} g=${f} kind=${k} finalOf=${finalOf} go=${false}/>` : null}</div>`)}</div>
    ${ranks}${leaders}${news}</div>`;
}
export const List = ({ ls, open, monthOf, LV }) => html`<div class="ct-list"><div class="ct-sides"><b>משחקי בית</b><b>משחקי חוץ</b></div>${months(ls, monthOf).map(([m, a]) => html`<section key=${m}><h2><span>${m}</span></h2><div class="ct-lanes">${a.map(f => html`<div key=${f.id} class=${cx('ct-g', f.h ? 'h' : 'a')} ...${tap(() => open(f))}>
  <span class="d"><b class="num">${fmt.day(f.t)}</b><i>${fmt.wd(f.t)}</i><${Crest} n=${f.o} s=${36}/></span><b class="o">${f.o}</b><i>${compLabel(f)}</i><${End} g=${f} lv=${LV && LV.app === f.id ? LV : null}/></div>`)}</div></section>`)}</div>`;
export const Rank = ({ i, r }) => html`<div class="ct-rank"><b class="num">${i + 1}</b><span>${`מקום ${i + 1}`} · ${r.w} נצ׳ · ${r.l} הפ׳</span></div>`;
export function Squad({ list, ps }) {
  const A = useApp(), at = p => { const g = posGroups(p); return ps !== 'all' ? ps : g.includes('C') ? 'C' : g[0] || 'F'; };
  return html`<div class="ct-sq"><${Half}/>${[['C', 'סנטרים'], ['F', 'פורוורדים'], ['G', 'גארדים']].map(([k, l]) => { const a = list.filter(p => at(p) === k); return a.length ? html`<section key=${k}><h2>${l}</h2><div>${a.map(p => { const [x, y] = split(p[1]); return html`<button key=${p[0] + p[1]} onClick=${() => A.openPlayer(p)} aria-label=${p[1]}><span class="im"><${Photo} u=${p[6]} k=${p[9]} fallback="" cls="abs-fill"/></span><b class="no num">${p[0]}</b><span class="nm">${x}<b>${y}</b></span></button>`; })}</div></section>` : null; })}</div>`;
}
/* הפתיח של עמוד הסטטיסטיקה: אחוזי הקליעה על המגרש, כל אחד במקום שממנו זורקים */
export const Stats = ({ s }) => html`<div class="ct-st"><${Half}/>${[['f2', 'מהשדה', s.fg], ['ft', 'עונשין', s.ft], ['p3', 'שלשות', s.p3]].map(([k, l, a]) => a[0] == null ? null : html`<span key=${k} class=${k}><b class="num ltr">${a[0]}%</b>${l}</span>`)}<p><b>${s.w} ניצחונות · ${s.l === 1 ? 'הפסד אחד' : s.l + ' הפסדים'}</b></p></div>`;
