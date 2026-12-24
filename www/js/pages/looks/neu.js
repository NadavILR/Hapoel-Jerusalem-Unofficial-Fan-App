/* "Neu": מכשיר אחד מחומר אחד. חוגה גדולה, כפתורי קודם / הבא שעוברים בין המשחקים, ומקשים במקום רשימות */
import { html, useState, cx, useApp, Icon, Crest, Photo, DB, compLabel, won, isPend, fmt, fdLong, D, left, two, count, liveCap, Score, Bell, End, Acts, Quarters, kick, where, months, split, tap, isEn } from './common.js';

/* טבעת החוגה: שישים שנתות; דולקות לפי הזמן שעבר מהמשחק הקודם */
const Ticks = ({ p }) => html`<svg viewBox="0 0 300 300" class="nu-tk" aria-hidden="true">${Array.from({ length: 60 }, (_, i) => html`<path key=${i} d="M150 14V${i % 5 ? 22 : 28}" transform=${`rotate(${(isEn() ? 1 : -1) * i * 6} 150 150)`} class=${i / 60 <= p ? 'on' : ''}/>`)}</svg>`;
const SEL = { k: 'next' };
export function Home({ cards, now, L, finalOf, ranks, leaders, news }) {
  const A = useApp(), [k, setK] = useState(SEL.k), i = Math.max(0, cards.findIndex(c => c[0] === k) < 0 ? cards.findIndex(c => c[0] === 'next') : cards.findIndex(c => c[0] === k)), [kd, g] = cards[i], lv = kd === 'next' ? L : null, c = count(g.t, now), l = left(g.t, now);
  const go = d => { const n = cards[i + d]; if (n) { SEL.k = n[0]; setK(n[0]); } };
  const p = lv || g.r ? 1 : kd === 'pend' ? 0 : Math.max(0, 1 - l.s / (7 * D));
  return html`<div class="nu-home"><section class="nu-dev"><div class="nu-scr"><b>${kick(kd)}</b><span>${compLabel(g)}</span></div>
      <button class="nu-dial" onClick=${() => A.openGame(g)} aria-label="לעמוד המשחק"><${Ticks} p=${p}/><span class="nu-well" key=${kd}><${Crest} n=${g.o} s=${64}/>
        ${lv ? html`<b class="num"><${Score} r=${[lv.jh ? lv.hs : lv.as, lv.jh ? lv.as : lv.hs]} h=${lv.jh}/></b><i>${liveCap(lv)}</i>` : g.r ? html`<b class="num"><${Score} r=${g.r} h=${g.h}/></b><i>${won(g) ? 'ניצחון' : 'הפסד'}</i>` : kd === 'pend' ? html`<i>ממתין לתוצאה</i>` : html`<b class="num ltr">${c.v}</b><i>${c.l}</i>`}</span></button>
      <h2>${g.o}</h2><p>${fdLong(g)}</p><p>${where(g)}</p>
      <div class="nu-tr"><button onClick=${() => go(-1)} disabled=${!i} aria-label="המשחק הקודם"><${Icon} n="back" s=${24}/></button><button class="mid" onClick=${() => A.openGame(g)}>לעמוד המשחק</button><button class="nx" onClick=${() => go(1)} disabled=${i === cards.length - 1} aria-label="המשחק הבא"><${Icon} n="back" s=${24}/></button></div>
      <${Quarters} L=${lv} g=${g}/><${Acts} key=${kd} g=${g} L=${lv} kind=${kd} finalOf=${finalOf} go=${false}/></section>
    ${ranks}${leaders}${news}</div>`;
}
export const List = ({ ls, open, monthOf, LV }) => html`<div class="nu-list">${months(ls, monthOf).map(([m, a]) => html`<section key=${m}><h2>${m}</h2><div class="nu-keys">${a.map(f => html`<div key=${f.id} class=${cx('nu-key', f.h ? 'h' : 'a')} ...${tap(() => open(f))}>
  <div class="t"><b class="num">${fmt.day(f.t)}</b><i>${fmt.wd(f.t)}<br/>${f.h ? 'בית' : 'חוץ'}</i><${Crest} n=${f.o} s=${34}/></div><b class="o">${f.o}</b><i class="c">${compLabel(f)}</i><${End} g=${f} lv=${LV && LV.app === f.id ? LV : null}/></div>`)}</div></section>`)}</div>`;
export const Rank = ({ i, r }) => { const n = DB.LG.length; return html`<div class="nu-rank"><p><b>${`מקום ${i + 1}`}</b> ${r.w} נצ׳ · ${r.l} הפ׳</p><div class="tr"><i style=${{ insetInlineStart: `calc(${i / (n - 1)} * (100% - 44px))` }}><b class="num">${i + 1}</b></i></div></div>`; };
export function Squad({ list }) {
  const A = useApp();
  return html`<div class="nu-sq">${list.map(p => { const [a, b] = split(p[1]); return html`<button key=${p[0] + p[1]} onClick=${() => A.openPlayer(p)} aria-label=${p[1]}><span class="rg"><span class="im"><${Photo} u=${p[6]} k=${p[9]} fallback="" cls="abs-fill"/></span></span><b class="no num">${p[0]}</b><span class="nm">${a}<b>${b}</b></span></button>`; })}</div>`;
}
/* הפתיח של עמוד הסטטיסטיקה */
export const Stats = ({ s }) => html`<div class="nu-dev nu-st"><div class="nu-dial"><${Ticks} p=${s.pct / 100}/><span class="nu-well"><b class="num ltr">${s.pct}%</b><i>אחוז הצלחה</i></span></div><h2>${s.w} ניצחונות · ${s.l === 1 ? 'הפסד אחד' : s.l + ' הפסדים'}</h2></div>`;
