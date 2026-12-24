/* "לוח תוצאות": הלוח שמעל המגרש. כל מספר בנוי משבעה פסי LED, גם אלה שכבויים */
import { html, cx, useApp, Crest, Photo, compLabel, won, isPend, fmt, fdLong, left, two, liveCap, Bell, Acts, Quarters, kick, where, pick, months, split, tap, ME } from './common.js';

const SEG = ['M3 1H15L12 4H6Z', 'M16 2V15L13 13.500V5Z', 'M16 17V30L13 27V18.500Z', 'M3 31H15L12 28H6Z', 'M2 17V30L5 27V18.500Z', 'M2 2V15L5 13.500V5Z', 'M4 16L6 14.500H12L14 16L12 17.500H6Z'];
const ON = { 0: '012345', 1: '12', 2: '01643', 3: '01623', 4: '5612', 5: '05623', 6: '054326', 7: '012', 8: '0123456', 9: '012356', '-': '6' };
/* מספר בספרות LED. הגובה ב-CSS (font-size) */
export const Led = ({ v, pad = 0, dim }) => html`<span class=${cx('led ltr', dim && 'dim')} role="img" aria-label=${String(v)}>${[...String(v).padStart(pad, ' ')].map((c, i) => c === ':' || c === '.' ? html`<svg key=${i} viewBox="0 0 6 32" class="c"><g>${c === ':' ? html`<rect x="1.500" y="9" width="3.500" height="3.500"/>` : null}<rect x="1.500" y=${c === ':' ? 20 : 27.500} width="3.500" height="3.500"/></g></svg>`
  : html`<svg key=${i} viewBox="0 0 18 32">${SEG.map((d, k) => html`<path key=${k} d=${d} class=${(ON[c] || '').includes(k) ? 'on' : ''}/>`)}</svg>`)}</span>`;
export function Home({ cards, now, L, finalOf, ranks, leaders, news }) {
  const A = useApp(), { nx: g, rest } = pick(cards), l = g && left(g.t, now), hm = g && (g.h ? ME : g.o), aw = g && (g.h ? g.o : ME);
  const side = (n, t, v) => html`<div class="bd-side"><span class="t">${t}</span><${Crest} n=${n} s=${52}/><b>${n}</b><span class="bd-w"><${Led} v=${v} pad=${3}/></span></div>`;
  return html`<div class="bd-home">${g ? html`<section class="bd-box bd-main">
      <div class="bd-top">${L ? html`<span class="live-pill">לייב</span>` : html`<b>המשחק הבא</b>`}<span>${compLabel(g)}</span></div>
      <div class="bd-clock">${L ? html`<b class="st">${liveCap(L)}</b>` : html`<span><${Led} v=${l.d} pad=${2}/><i>ימים</i></span><span><${Led} v=${two(l.h)}/><i>שעות</i></span><span><${Led} v=${two(l.m)}/><i>דקות</i></span><span><${Led} v=${two(l.sec)}/><i>שניות</i></span>`}</div>
      <div class="bd-vs">${side(hm, 'מארחת', L ? L.hs : '--')}${side(aw, 'אורחת', L ? L.as : '--')}</div>
      <p>${fdLong(g)}<br/>${where(g)}</p><${Quarters} L=${L} g=${g}/><${Acts} g=${g} L=${L} finalOf=${finalOf}/></section>` : null}
    ${rest.map(([k, f]) => html`<section key=${k} class="bd-box"><div class="bd-top"><b>${kick(k)}</b><span>${compLabel(f)}</span></div><${Row} f=${f} open=${() => A.openGame(f)}/>${f.r ? html`<${Acts} g=${f} kind=${k} finalOf=${finalOf} go=${false}/>` : null}</section>`)}
    ${ranks}${leaders}${news}</div>`;
}
function Row({ f, open, lv }) {
  const r = lv ? lv.r : f.r;
  return html`<div class=${cx('bd-row', f.h ? 'h' : 'a')} ...${tap(open)}><span class="d"><${Led} v=${fmt.day(f.t)} pad=${2}/><i>${fmt.wd(f.t)}</i></span><${Crest} n=${f.o} s=${30}/><span class="m"><b>${f.o}</b><i>${f.h ? 'בית' : 'חוץ'}${lv ? ' · ' + 'לייב' : f.r ? ' · ' + (won(f) ? 'ניצחון' : 'הפסד') : isPend(f, Date.now()) ? ' · ' + 'ממתין לתוצאה' : ''}</i></span>
    ${r ? html`<span class="s"><${Led} v=${f.h ? r[0] : r[1]} pad=${3} dim=${!f.h}/><${Led} v=${f.h ? r[1] : r[0]} pad=${3} dim=${!!f.h}/></span>` : isPend(f, Date.now()) ? html`<span class="s"><${Led} v="--" pad=${3} dim/><${Led} v="--" pad=${3} dim/></span>` : html`<span class="u">${f.tbd ? html`<em>לא סופי</em>` : html`<${Led} v=${fmt.time(f.t)}/>`}<${Bell} g=${f}/></span>`}</div>`;
}
export const List = ({ ls, open, monthOf, LV }) => html`<div class="bd-list">${months(ls, monthOf).map(([m, a]) => html`<section key=${m} class="bd-box"><div class="bd-top"><b>${m}</b></div>${a.map(f => html`<${Row} key=${f.id} f=${f} open=${() => open(f)} lv=${LV && LV.app === f.id ? LV : null}/>`)}</section>`)}</div>`;
export const Rank = ({ i, r }) => html`<div class="bd-box bd-rank">${[['מקום', i + 1], ['נצ׳', r.w], ['הפ׳', r.l], ['נק׳', r.p]].map(([l, v]) => html`<span key=${l}><${Led} v=${v} pad=${2}/><i>${l}</i></span>`)}</div>`;
export function Squad({ list }) {
  const A = useApp();
  return html`<div class="bd-box bd-sq">${list.map(p => { const [a, b] = split(p[1]); return html`<button key=${p[0] + p[1]} onClick=${() => A.openPlayer(p)} aria-label=${p[1]}><span class="im"><${Photo} u=${p[6]} k=${p[9]} fallback="" cls="abs-fill"/></span><${Led} v=${p[0]} pad=${2}/><span class="m"><b>${a} ${b}</b><i>${p[2]} · ${p[3]} מ׳</i></span></button>`; })}</div>`;
}
/* הפתיח של עמוד הסטטיסטיקה */
export const Num = ({ v }) => html`<${Led} v=${v}/>`;
export const Stats = ({ s }) => html`<div class="bd-box bd-rank bd-st">${[['ניצחונות', s.w], ['הפסדים', s.l], ['אחוז הצלחה', s.pct]].map(([l, v]) => html`<span key=${l}><${Led} v=${v} pad=${3}/><i>${l}</i></span>`)}</div>`;
