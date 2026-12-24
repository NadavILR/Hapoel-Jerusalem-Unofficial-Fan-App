/* "יום/לילה": השמש (ובלילה הירח) עוברת בקשת מהמשחק הקודם אל המשחק הבא. לוח המשחקים הוא לוח שנה אמיתי */
import { html, useState, cx, useApp, Crest, Photo, DB, compLabel, won, isPend, fmt, fdLong, D, left, two, liveCap, Score, Bell, End, Acts, Quarters, kick, where, pick, months, split, tap, isEn } from './common.js';

function Sky({ p }) {
  const a = Math.PI * (isEn() ? 1 - p : p), x = 195 + 160 * Math.cos(a), y = 176 - 138 * Math.sin(a);
  return html`<svg class="nt-sky" viewBox="0 0 390 196" aria-hidden="true"><g class="stars">${[[40, 30], [92, 62], [128, 18], [214, 44], [262, 14], [306, 58], [352, 26], [180, 84], [66, 102], [330, 104]].map(([a, b], i) => html`<circle key=${i} cx=${a} cy=${b} r=${i % 3 ? 1.2 : 1.9}/>`)}</g>
    <path d="M35 176A160 138 0 0 1 355 176" class="arc"/><circle cx=${x} cy=${y} r="44" class="glow"/><circle cx=${x} cy=${y} r="21" class="orb"/><path d="M0 176H390" class="hz"/><circle cx="35" cy="176" r="5" class="pt"/><circle cx="355" cy="176" r="5" class="pt"/></svg>`;
}
/* הפרשי הנקודות במשחקים האחרונים */
function Form() {
  const a = DB.F.filter(f => f.r).sort((x, y) => x.t - y.t).slice(-8), mx = Math.max(1, ...a.map(f => Math.abs(f.r[0] - f.r[1])));
  return a.length > 2 ? html`<section class="nt-tile nt-form"><h3>הפרש הנקודות במשחקים האחרונים</h3><div>${a.map(f => { const d = f.r[0] - f.r[1]; return html`<span key=${f.id} class=${d > 0 ? 'w' : 'l'}><b class="num ltr">${d > 0 ? '+' : '−'}${Math.abs(d)}</b><i style=${{ height: 10 + Math.abs(d) / mx * 62 + 'px' }}></i><${Crest} n=${f.o} s=${22}/></span>`; })}</div></section>` : null;
}
export function Home({ cards, now, L, finalOf, ranks, leaders, news }) {
  const A = useApp(), { nx: g, rest } = pick(cards), pv = rest.find(c => c[1].t < now), l = g && left(g.t, now), p = g && pv ? Math.max(.04, Math.min(.97, (now - pv[1].t) / (g.t - pv[1].t))) : .5;
  return html`<div class="nt-home">${g ? html`<section class="nt-hero"><${Sky} p=${L ? .97 : p}/>
      <div class="nt-ends"><span>${pv ? pv[1].o : ''}</span><span>${g.o}</span></div>
      ${L ? html`<div class="nt-cnt"><b class="num"><${Score} r=${[L.jh ? L.hs : L.as, L.jh ? L.as : L.hs]} h=${L.jh}/></b></div><p class="nt-cap"><span class="live-pill">לייב</span> ${liveCap(L)}</p>` : html`<div class="nt-cnt">${l.d ? html`<span><b class="num">${l.d}</b><i>${l.d === 1 ? 'יום' : 'ימים'}</i></span>` : null}<span><b class="num">${two(l.h)}</b><i>שעות</i></span><span><b class="num">${two(l.m)}</b><i>דקות</i></span>${l.d ? null : html`<span><b class="num">${two(l.sec)}</b><i>שניות</i></span>`}</div>`}
      <div class="nt-opp"><${Crest} n=${g.o} s=${58}/><div><h2>${g.o}</h2><p>${fdLong(g)}</p><p>${where(g)} · ${compLabel(g)}</p></div></div>
      <${Quarters} L=${L} g=${g}/><${Acts} g=${g} L=${L} finalOf=${finalOf}/></section>` : null}
    <div class="nt-two">${rest.map(([k, f]) => html`<div key=${k} class="nt-tile" ...${tap(() => A.openGame(f))}><span class="k">${kick(k)}</span><div class="t"><${Crest} n=${f.o} s=${38}/><${End} g=${f} now=${now}/></div><b class="o">${f.o}</b><i>${fmt.wd(f.t)} ${fmt.dm(f.t)} · ${f.h ? 'בית' : 'חוץ'}</i>${f.r ? html`<${Acts} g=${f} kind=${k} finalOf=${finalOf} go=${false}/>` : null}</div>`)}</div>
    ${ranks}<${Form}/>${leaders}${news}</div>`;
}
const HW = ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'], EW = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
function Month({ m, a, open, LV, past }) {
  const [id, setId] = useState(null), sel = a.find(f => f.id === id) || a[0], [y, mo] = fmt.monthKey(a[0].t).split('-').map(Number), first = new Date(Date.UTC(y, mo - 1, 1)).getUTCDay(), n = new Date(Date.UTC(y, mo, 0)).getUTCDate(), by = {}, today = fmt.dateKey(Date.now()), lv = LV && LV.app === sel.id ? LV : null;
  a.forEach(f => { (by[fmt.day(f.t)] = by[fmt.day(f.t)] || []).push(f); });
  return html`<section class="nt-tile nt-mon"><h2>${m}</h2><div class="nt-cal">${(isEn() ? EW : HW).map(d => html`<i key=${d} class="wd">${d}</i>`)}${Array.from({ length: first }, (_, i) => html`<i key=${'e' + i}></i>`)}
    ${Array.from({ length: n }, (_, i) => { const d = i + 1, f = (by[d] || [])[0], now = today === y + '-' + two(mo) + '-' + two(d); return f ? html`<button key=${d} onClick=${() => setId(f.id)} aria-pressed=${String(sel === f)} aria-label=${f.o} class=${cx('g', f.h ? 'h' : 'a', sel === f && 'on')}><b class="num">${d}</b><${Crest} n=${f.o} s=${24}/>${f.r ? html`<span class="num ltr">${isEn() === !!f.h ? f.r[0] + '-' + f.r[1] : f.r[1] + '-' + f.r[0]}</span>` : html`<span class="num">${f.tbd || isPend(f, Date.now()) ? '?' : fmt.time(f.t)}</span>`}</button>` : html`<i key=${d} class=${cx('num', now && 'today')}>${d}</i>`; })}</div>
    <div class="nt-sel" key=${sel.id} ...${tap(() => open(sel))}><div><b>${sel.o}</b><i>${fmt.weekday(sel.t)} ${fmt.dm(sel.t)} · ${sel.h ? 'בית' : 'חוץ'}</i><i>${compLabel(sel)}</i></div><${End} g=${sel} lv=${lv}/></div></section>`;
}
export const List = ({ ls, open, monthOf, LV }) => html`<div class="nt-list"><div class="nt-leg"><span><i class="h"></i>משחק בית</span><span><i class="a"></i>משחק חוץ</span></div>${months(ls, monthOf).map(([m, a]) => html`<${Month} key=${m} m=${m} a=${a} open=${open} LV=${LV}/>`)}</div>`;
export const Rank = ({ i, r }) => { const n = DB.LG.length; return html`<div class="nt-tile nt-rank"><div><b class="num">${i + 1}</b><span>${`מקום ${i + 1}`}<br/>${r.w} נצ׳ · ${r.l} הפ׳</span></div><p aria-hidden="true">${DB.LG.map((_, k) => html`<i key=${k} class=${k === i ? 'on' : ''} style=${{ height: 14 + (n - k) / n * 40 + 'px' }}></i>`)}</p></div>`; };
export function Squad({ list }) {
  const A = useApp();
  return html`<div class="nt-sq">${list.map(p => { const [a, b] = split(p[1]); return html`<button key=${p[0] + p[1]} onClick=${() => A.openPlayer(p)} aria-label=${p[1]}><span class="im"><${Photo} u=${p[6]} k=${p[9]} fallback="" cls="abs-fill"/></span><b class="no num">${p[0]}</b><span class="nm">${a}<b>${b}</b></span><small>${p[2]}</small></button>`; })}</div>`;
}
/* הפתיח של עמוד הסטטיסטיקה: גובה השמש הוא אחוז ההצלחה */
export const Stats = ({ s }) => html`<div class="nt-hero nt-st"><${Sky} p=${s.pct / 200}/><div class="nt-cnt"><span><b class="num ltr">${s.pct}%</b></span></div><p class="nt-cap">${s.w} ניצחונות · ${s.l === 1 ? 'הפסד אחד' : s.l + ' הפסדים'}</p></div>`;
