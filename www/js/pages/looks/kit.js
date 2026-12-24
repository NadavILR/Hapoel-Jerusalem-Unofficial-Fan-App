/* "מדים": חדר ההלבשה. כל משחק הוא חולצה על מוט – אדומה לבית, שחורה לחוץ – והיום בחודש הוא המספר. לכל שחקן ארונית */
import { html, cx, useApp, Photo, Crest, compLabel, fmt, fdLong, count, liveCap, End, Acts, Quarters, kick, where, pick, months, split, fit, tap, isEn } from './common.js';

const BODY = 'M62 6C66 40 78 52 100 52S134 40 138 6L160 0C160 44 170 70 196 82V226Q100 240 4 226V82C30 70 40 44 40 0Z';
/* חולצה מאחור: שם ומספר */
const Shirt = ({ h, nm, no, cls }) => html`<span class=${cx('kt-sh', h ? 'h' : 'a', cls)}><svg viewBox="0 0 200 236" aria-hidden="true"><path d=${BODY} class="b"/><g class="tr"><path d="M62 6C66 40 78 52 100 52S134 40 138 6"/><path d="M160 0C160 44 170 70 196 82M40 0C40 44 30 70 4 82"/><path d="M4 214Q100 228 196 214"/></g></svg><span class="tx"><i>${nm}</i><b class=${cx('num ltr', String(no).length > 3 && 's')}>${no}</b></span></span>`;
export function Home({ cards, now, L, finalOf, ranks, leaders, news }) {
  const A = useApp(), { nx: g, rest } = pick(cards), c = g && count(g.t, now);
  return html`<div class="kt-home">${g ? html`<section class="kt-hero"><span class="kt-k">${L ? html`<span class="live-pill">לייב</span>` : 'המשחק הבא'}</span><${Shirt} h=${g.h} nm=${g.o} no=${L ? (isEn() ? L.hs + '–' + L.as : L.as + '–' + L.hs) : c.v} cls="xl"/>
      <h2>${L ? liveCap(L) : c.l}</h2><div class="kt-tag"><${Crest} n=${g.o} s=${48}/><div><b>${fdLong(g)}</b><span>${where(g)}</span><span>${compLabel(g)}</span></div></div>
      <${Quarters} L=${L} g=${g}/><${Acts} g=${g} L=${L} finalOf=${finalOf}/></section>` : null}
    <div class="kt-pair">${rest.map(([k, f]) => html`<div key=${k} ...${tap(() => A.openGame(f))}><span class="k">${kick(k)}</span><${Shirt} h=${f.h} nm=${f.o} no=${fmt.day(f.t)}/><${End} g=${f} now=${now}/>${f.r ? html`<${Acts} g=${f} kind=${k} finalOf=${finalOf} go=${false}/>` : null}</div>`)}</div>
    ${ranks}${leaders}${news}</div>`;
}
export const List = ({ ls, open, monthOf, LV }) => html`<div class="kt-list">${months(ls, monthOf).map(([m, a]) => html`<section key=${m}><h2>${m}</h2><div class="kt-rail">${a.map(f => html`<div key=${f.id} ...${tap(() => open(f))}><${Shirt} h=${f.h} nm=${f.o} no=${fmt.day(f.t)}/><span class="c">${fmt.wd(f.t)} · ${f.h ? 'בית' : 'חוץ'}</span><${End} g=${f} lv=${LV && LV.app === f.id ? LV : null}/></div>`)}</div></section>`)}</div>`;
export const Rank = ({ i, r }) => html`<div class="kt-rank"><${Shirt} h=${1} nm="הפועל ירושלים" no=${i + 1}/><div><h2>${`מקום ${i + 1}`}</h2><p>${r.w} נצ׳ · ${r.l} הפ׳ · ${r.p} נק׳</p></div></div>`;
export function Squad({ list }) {
  const A = useApp();
  return html`<div class="kt-sq">${list.map(p => { const [a, b] = split(p[1]); return html`<button key=${p[0] + p[1]} onClick=${() => A.openPlayer(p)} aria-label=${p[1]}><span class="pl"><b class="num">${p[0]}</b><span>${a}<b style=${{ fontSize: fit(b || a, 110, 19) }}>${b}</b></span></span><span class="im"><${Photo} u=${p[6]} k=${p[9]} fallback="" cls="abs-fill"/></span><small>${p[2]} · ${p[3]} מ׳</small></button>`; })}</div>`;
}
/* הפתיח של עמוד הסטטיסטיקה */
export const Stats = ({ s }) => html`<div class="kt-hero kt-st"><${Shirt} h=${1} nm="הפועל ירושלים" no=${s.pct + '%'} cls="xl"/><h2>${s.w} ניצחונות · ${s.l === 1 ? 'הפסד אחד' : s.l + ' הפסדים'}</h2></div>`;
