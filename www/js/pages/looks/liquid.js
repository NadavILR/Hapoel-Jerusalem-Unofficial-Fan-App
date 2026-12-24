/* "זכוכית נוזלית": מסך נעילה. תמונת הקבוצה היא הטפט, המשחק הבא הוא השעון, וכל השאר ווידג'טים מזכוכית */
import { html, useState, cx, useApp, Crest, Photo, usePhoto, DB, compLabel, fmt, fdLong, left, two, liveCap, Score, End, Acts, Quarters, kick, where, pick, months, split, tap } from './common.js';

export function Home({ cards, now, L, finalOf, ranks, leaders, news }) {
  const A = useApp(), { nx: g, rest } = pick(cards), l = g && left(g.t, now), [src, err] = usePhoto(DB.TP, 'team');
  return html`<div class="lq-home">${g ? html`<section class="lq-hero"><div class="lq-wall">${src ? html`<img src=${src} alt="" referrerPolicy="no-referrer" onError=${err}/>` : null}</div>
      <p class="lq-date">${L ? liveCap(L) : fdLong(g)}</p>
      <div class="lq-time num">${L ? html`<${Score} r=${[L.jh ? L.hs : L.as, L.jh ? L.as : L.hs]} h=${L.jh}/>` : l.d ? html`<span>${l.d}<small>${l.d === 1 ? 'יום' : 'ימים'}</small></span><span class="ltr">${two(l.h)}:${two(l.m)}</span>` : html`<span class="ltr">${two(l.h)}:${two(l.m)}:${two(l.sec)}</span>`}</div>
      <div class="lq-card glass"><div class="r"><${Crest} n=${g.o} s=${58}/><div><span>${L ? html`<span class="live-pill">לייב</span>` : 'המשחק הבא'}</span><h2>${g.o}</h2><p>${where(g)} · ${compLabel(g)}</p></div></div><${Quarters} L=${L} g=${g}/><${Acts} g=${g} L=${L} finalOf=${finalOf}/></div></section>` : null}
    <div class="lq-two">${rest.map(([k, f]) => html`<div key=${k} class="glass lq-w press" ...${tap(() => A.openGame(f))}><span class="k">${kick(k)}</span><${Crest} n=${f.o} s=${50}/><b class="o">${f.o}</b><i>${fmt.wd(f.t)} ${fmt.dm(f.t)} · ${f.h ? 'בית' : 'חוץ'}</i><${End} g=${f} now=${now}/>${f.r ? html`<${Acts} g=${f} kind=${k} finalOf=${finalOf} go=${false}/>` : null}</div>`)}</div>
    ${ranks}${leaders}${news}</div>`;
}
/* מאחורי כל כרטיס – הסמל של היריבה, מוגדל ומטושטש, צובע את הזכוכית */
export const List = ({ ls, open, monthOf, LV }) => html`<div class="lq-list">${months(ls, monthOf).map(([m, a]) => html`<section key=${m}><h2>${m}</h2>${a.map(f => html`<div key=${f.id} class="lq-g press" ...${tap(() => open(f))}><span class="bg" aria-hidden="true"><${Crest} n=${f.o} s=${120}/></span>
  <span class="d"><b class="num">${fmt.day(f.t)}</b><i>${fmt.wd(f.t)}</i></span><${Crest} n=${f.o} s=${46}/><span class="m"><b>${f.o}</b><i>${f.h ? 'בית' : 'חוץ'} · ${compLabel(f)}</i></span><${End} g=${f} lv=${LV && LV.app === f.id ? LV : null}/></div>`)}</section>`)}</div>`;
export const Rank = ({ i, r }) => html`<div class="glass lq-rank"><b class="num">${i + 1}</b><span><em>${`מקום ${i + 1}`}</em>${r.w} נצ׳ · ${r.l} הפ׳ · ${r.p} נק׳</span></div>`;
export function Squad({ list }) {
  const A = useApp();
  return html`<div class="lq-sq">${list.map(p => { const [a, b] = split(p[1]); return html`<button key=${p[0] + p[1]} onClick=${() => A.openPlayer(p)} class="press" aria-label=${p[1]}><${Photo} u=${p[6]} k=${p[9]} fallback="" cls="abs-fill"/><span class="cap"><b class="no num">${p[0]}</b><span>${a}<b>${b}</b><small>${p[2]} · ${p[3]} מ׳</small></span></span></button>`; })}</div>`;
}
/* הפתיח של עמוד הסטטיסטיקה */
export function Stats({ s }) { const [src, err] = usePhoto(DB.TP, 'team'); return html`<div class="lq-hero lq-st"><div class="lq-wall">${src ? html`<img src=${src} alt="" referrerPolicy="no-referrer" onError=${err}/>` : null}</div><div class="lq-time num ltr">${s.pct}%</div><div class="lq-card glass"><b>${s.w} ניצחונות · ${s.l === 1 ? 'הפסד אחד' : s.l + ' הפסדים'}</b></div></div>`; }
