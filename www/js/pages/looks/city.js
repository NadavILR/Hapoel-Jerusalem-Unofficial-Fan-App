/* "ירושלים": קירות אבן וקשתות. העיר נראית מבעד לחלון, לוח המשחקים בנוי מנדבכים, וכל שחקן עומד בגומחה */
import { html, cx, useApp, Crest, Photo, compLabel, fmt, fdLong, count, liveCap, Score, End, Acts, Quarters, kick, where, pick, months, split, tap, fit, isEn } from './common.js';

export function Home({ cards, now, L, finalOf, ranks, leaders, news }) {
  const A = useApp(), { nx: g, rest } = pick(cards), c = g && count(g.t, now);
  return html`<div class="cy-home">${g ? html`<section class="cy-hero"><div class="cy-arch"><div class="cy-view"><span class="k">${L ? html`<span class="live-pill">לייב</span>` : 'המשחק הבא'}</span><b class=${cx('num', L || c.hm ? 's' : '')}>${L ? html`<${Score} r=${[L.jh ? L.hs : L.as, L.jh ? L.as : L.hs]} h=${L.jh}/>` : c.v}</b><span>${L ? liveCap(L) : c.l}</span></div></div>
      <div class="cy-slab"><${Crest} n=${g.o} s=${66}/><h2 style=${{ fontSize: fit(g.o, 300, 44) }}>${g.o}</h2><p>${fdLong(g)}</p><p>${where(g)} · ${compLabel(g)}</p><${Quarters} L=${L} g=${g}/><${Acts} g=${g} L=${L} finalOf=${finalOf}/></div></section>` : null}
    <div class="cy-two">${rest.map(([k, f]) => html`<div key=${k} class=${cx('cy-win', f.h ? 'h' : 'a')} ...${tap(() => A.openGame(f))}><span class="k">${kick(k)}</span><${Crest} n=${f.o} s=${46}/><b class="o">${f.o}</b><i>${fmt.wd(f.t)} ${fmt.dm(f.t)} · ${f.h ? 'בית' : 'חוץ'}</i><${End} g=${f} now=${now}/>${f.r ? html`<${Acts} g=${f} kind=${k} finalOf=${finalOf} go=${false}/>` : null}</div>`)}</div>
    ${ranks}${leaders}${news}</div>`;
}
export const List = ({ ls, open, monthOf, LV }) => html`<div class="cy-list">${months(ls, monthOf).map(([m, a]) => html`<section key=${m}><h2>${m}</h2><div class="cy-wall">${a.map(f => html`<div key=${f.id} class=${cx('cy-st', f.h ? 'h' : 'a')} ...${tap(() => open(f))}>
  <div class="t"><span><b class="num">${fmt.day(f.t)}</b><i>${fmt.wd(f.t)}</i></span><${Crest} n=${f.o} s=${34}/></div><b class="o">${f.o}</b><i>${f.h ? 'בית' : 'חוץ'} · ${compLabel(f)}</i><${End} g=${f} lv=${LV && LV.app === f.id ? LV : null}/></div>`)}</div></section>`)}</div>`;
export const Rank = ({ i, r }) => html`<div class="cy-rank"><div class="cy-view"><b class="num">${i + 1}</b></div><p>${`מקום ${i + 1}`} · ${r.w} נצ׳ · ${r.l} הפ׳</p></div>`;
export function Squad({ list }) {
  const A = useApp();
  return html`<div class="cy-sq">${list.map(p => { const [a, b] = split(p[1]); return html`<button key=${p[0] + p[1]} onClick=${() => A.openPlayer(p)} aria-label=${p[1]}><span class="im"><${Photo} u=${p[6]} k=${p[9]} fallback="" cls="abs-fill"/></span><span class="nm"><b class="no num">${p[0]}</b><span>${a}<b>${b}</b><small>${p[2]} · ${p[3]} מ׳</small></span></span></button>`; })}</div>`;
}
/* הפתיח של עמוד הסטטיסטיקה */
export const Stats = ({ s }) => html`<div class="cy-hero cy-stt"><div class="cy-arch"><div class="cy-view"><span class="k">אחוז הצלחה</span><b class="num ltr s">${s.pct}%</b></div></div><div class="cy-slab"><b>${s.w} ניצחונות · ${s.l === 1 ? 'הפסד אחד' : s.l + ' הפסדים'}</b></div></div>`;
