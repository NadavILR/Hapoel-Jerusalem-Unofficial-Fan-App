/* "עיתון": שער של עיתון ספורט על נייר ורוד. המשחק הבא הוא הכותרת הראשית, ולוח המשחקים מודפס בשורות צפופות */
import { html, cx, useApp, Crest, Photo, compLabel, won, fmt, fdLong, count, liveCap, Score, End, Acts, Quarters, pick, months, split, fit, tap, where, isEn } from './common.js';

export function Home({ cards, now, L, finalOf, ranks, leaders, news }) {
  const A = useApp(), { nx: g, rest } = pick(cards), c = g && count(g.t, now);
  return html`<div class="pp-home">${g ? html`<section class="pp-lead"><div class="pp-strip"><span>${fdLong({ t: now }).split(' · ').slice(0, 2).join(' · ')}</span><span>${compLabel(g)}</span></div>
      <h2 style=${{ fontSize: fit(g.o, 330, isEn() ? 54 : 62) }}><i>${L ? 'עכשיו על הפרקט מול' : g.h ? 'מארחים את' : 'מתארחים אצל'}</i>${g.o}</h2>
      <div class="pp-cols"><div><p><b>${fdLong(g)}</b></p><p>${where(g)}</p><div class="pp-cr"><${Crest} n="הפועל ירושלים" s=${46}/><${Crest} n=${g.o} s=${46}/></div></div>
        <div class="pp-box">${L ? html`<span class="live-pill">לייב</span><b class="sc"><${Score} r=${[L.jh ? L.hs : L.as, L.jh ? L.as : L.hs]} h=${L.jh}/></b><span>${liveCap(L)}</span>` : html`<b class=${cx('num ltr', c.hm && 'hm')}>${c.v}</b><span>${c.l}</span>`}</div></div>
      <${Quarters} L=${L} g=${g}/><${Acts} g=${g} L=${L} finalOf=${finalOf}/></section>` : null}
    <div class="pp-pair">${rest.map(([k, f]) => html`<section key=${k} ...${tap(() => A.openGame(f))}><h3>${f.r ? (won(f) ? 'ניצחון על' : 'הפסד ל') : k === 'after' ? 'ואחר כך' : 'ממתין לתוצאה'}</h3><b class="o">${f.o}</b>${f.r ? html`<${Score} r=${f.r} h=${f.h}/>` : null}<p>${fmt.weekday(f.t)}, ${fmt.dm(f.t)}${f.r || f.tbd || k === 'pend' ? '' : ' · ' + fmt.time(f.t)}</p><p>${f.h ? 'משחק בית' : 'משחק חוץ'} · ${compLabel(f)}</p><${Acts} g=${f} kind=${k} finalOf=${finalOf} go=${false}/></section>`)}</div>
    ${news}${ranks}${leaders}</div>`;
}
export const List = ({ ls, open, monthOf, LV }) => html`<div class="pp-list">${months(ls, monthOf).map(([m, a]) => html`<section key=${m}><h2>${m}</h2>${a.map(f => html`<div key=${f.id} class=${cx('pp-g', f.h ? 'h' : 'a')} ...${tap(() => open(f))}>
  <span class="d"><b class="num">${fmt.day(f.t)}</b>${fmt.wd(f.t)}</span><span class="m"><b>${f.o}</b><i>${f.h ? 'בית' : 'חוץ'} · ${compLabel(f)}</i></span><${End} g=${f} lv=${LV && LV.app === f.id ? LV : null}/></div>`)}</section>`)}</div>`;
export const Rank = ({ i, r }) => html`<div class="pp-rank"><h2>${i ? `מקום ${i + 1}` : 'ראשונה בטבלה'}</h2><p>${r.w} נצ׳ · ${r.l} הפ׳ · ${r.p} נק׳</p></div>`;
export function Squad({ list }) {
  const A = useApp();
  return html`<div class="pp-sq">${list.map(p => { const [a, b] = split(p[1]); return html`<button key=${p[0] + p[1]} onClick=${() => A.openPlayer(p)} aria-label=${p[1]}><span class="im"><${Photo} u=${p[6]} k=${p[9]} fallback="" cls="abs-fill"/></span><span class="nm"><b class="no num">${p[0]}</b><i>${a}</i><b>${b}</b><small>${p[2]} · ${p[3]} מ׳</small></span></button>`; })}</div>`;
}
/* הפתיח של עמוד הסטטיסטיקה */
export const Stats = ({ s }) => html`<div class="pp-rank pp-st"><h2><span class="num">${s.w}</span> ניצחונות,<br/>${s.l === 1 ? 'הפסד אחד' : html`<span class="num">${s.l}</span> הפסדים`}</h2><p><span class="num">${s.pct}%</span> הצלחה העונה</p></div>`;
