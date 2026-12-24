/* "כרזה": כדורסל אדום ענק, שם היריבה באותיות של כרזה, ולוח המשחקים כמו ליינאפ של פסטיבל */
import { html, cx, useApp, Crest, Photo, compLabel, fmt, fdLong, count, liveCap, End, Acts, Quarters, kick, where, pick, months, split, fit, tap, isEn } from './common.js';

const Ball = () => html`<svg viewBox="0 0 400 400" class="ps-ball" aria-hidden="true"><circle cx="200" cy="200" r="200" fill="#D21919"/><g fill="none" stroke="#fff" stroke-opacity=".34" stroke-width="5"><path d="M200 0V400M0 200H400M58 58C150 130 150 270 58 342M342 58C250 130 250 270 342 342"/></g></svg>`;
export function Home({ cards, now, L, finalOf, ranks, leaders, news }) {
  const A = useApp(), { nx: g, rest } = pick(cards), c = g && count(g.t, now), txt = L ? (isEn() ? L.hs + '–' + L.as : L.as + '–' + L.hs) : c && c.v;
  return html`<div class="ps-home">${g ? html`<section class="ps-hero"><${Ball}/>
      <div class="ps-in"><span class="ps-k">${L ? html`<span class="live-pill">לייב</span>` : 'המשחק הבא'}</span>
        <div class=${cx('ps-no num ltr', txt.length > 3 && 's')}>${txt}</div><div class="ps-cap">${L ? liveCap(L) : c.l}</div></div>
      <h2 style=${{ fontSize: fit(g.o, 340, 78) }}>${g.o}</h2>
      <div class="ps-info"><${Crest} n=${g.o} s=${64}/><div><b>${fdLong(g)}</b><span>${where(g)}</span><span>${compLabel(g)}</span></div></div>
      <${Quarters} L=${L} g=${g}/><${Acts} g=${g} L=${L} finalOf=${finalOf}/></section>` : null}
    ${rest.map(([k, f]) => html`<section key=${k} class=${cx('ps-row', f.h ? 'h' : 'a')} ...${tap(() => A.openGame(f))}><span class="ps-k">${kick(k)}</span><div class="ps-r"><h3>${f.o}</h3><${End} g=${f} now=${now}/></div><p>${fdLong(f)} · ${f.h ? 'בית' : 'חוץ'}</p>${f.r ? html`<${Acts} g=${f} kind=${k} finalOf=${finalOf} go=${false}/>` : null}</section>`)}
    ${ranks}${leaders}${news}</div>`;
}
export const List = ({ ls, open, monthOf, LV }) => html`<div class="ps-list">${months(ls, monthOf).map(([m, a]) => html`<section key=${m}><h2>${m}</h2>${a.map(f => html`<div key=${f.id} class=${cx('ps-g', f.h ? 'h' : 'a')} ...${tap(() => open(f))}>
  <span class="ps-d"><b class="num">${fmt.dm(f.t)}</b> ${fmt.wd(f.t)} · ${f.h ? 'בית' : 'חוץ'} · ${compLabel(f)}</span><div class="ps-r"><h3 style=${{ fontSize: fit(f.o, 210, 38) }}>${f.o}</h3><${End} g=${f} lv=${LV && LV.app === f.id ? LV : null}/></div></div>`)}</section>`)}</div>`;
export const Rank = ({ i, r }) => html`<div class="ps-rank"><${Ball}/><b class="num">${i + 1}</b><span><em>${`מקום ${i + 1}`}</em> · ${r.w} נצ׳ · ${r.l} הפ׳</span></div>`;
export function Squad({ list }) {
  const A = useApp();
  return html`<div class="ps-sq">${list.map(p => { const [a, b] = split(p[1]); return html`<button key=${p[0] + p[1]} onClick=${() => A.openPlayer(p)} aria-label=${p[1]}><span class="im"><${Photo} u=${p[6]} k=${p[9]} fallback="" cls="abs-fill"/></span><b class="no num">${p[0]}</b><span class="nm"><i>${a}</i><b style=${{ fontSize: fit(b || a, 170, 34) }}>${b}</b><small>${p[2]} · ${p[3]} מ׳</small></span></button>`; })}</div>`;
}
/* הפתיח של עמוד הסטטיסטיקה */
export const Stats = ({ s }) => html`<div class="ps-rank ps-st"><${Ball}/><b class="num ltr">${s.pct}%</b><span>${s.w} ניצחונות · ${s.l === 1 ? 'הפסד אחד' : s.l + ' הפסדים'}</span></div>`;
