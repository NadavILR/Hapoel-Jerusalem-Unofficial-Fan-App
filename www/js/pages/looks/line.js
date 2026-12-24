/* "הקו האדום": שלט תחנה עגול בבית, מפת קו מתפתלת במקום רשימת המשחקים, וקו לכל עמדה בסגל */
import { html, cx, useApp, Crest, Photo, compLabel, won, fmt, fdLong, count, liveCap, Score, End, Acts, Quarters, kick, where, pick, split, fit, tap, posGroups, isEn } from './common.js';

/* שלט תחנה: טבעת אדומה ופס עם השם */
const Sign = ({ n, top, bot, s }) => html`<div class=${cx('ln-sign', s)}><span class="ring"></span><span class="top">${top}</span><b class="bar" style=${{ fontSize: fit(n.length > 14 ? n : n.replace(/ /g, '_'), s ? 150 : 300, s ? 18 : 34) }}>${n}</b><span class="bot">${bot}</span></div>`;
export function Home({ cards, now, L, finalOf, ranks, leaders, news }) {
  const A = useApp(), { nx: g } = pick(cards), c = g && count(g.t, now);
  return html`<div class="ln-home"><section class="ln-map">${cards.map(([k, f]) => html`<div key=${k} class=${cx('ln-s', k, f.r && 'done')} ...${tap(() => A.openGame(f))}><i>${kick(k)}</i><span class="nd"></span><b>${f.o}</b><em class="num">${f.r ? html`<${Score} r=${f.r} h=${f.h}/>` : fmt.dm(f.t)}</em></div>`)}</section>
    ${g ? html`<section class="ln-hero"><${Sign} n=${g.o} top=${html`<b class=${cx('num', (L || c.hm) && 's')}>${L ? html`<${Score} r=${[L.jh ? L.hs : L.as, L.jh ? L.as : L.hs]} h=${L.jh}/>` : c.v}</b>`} bot=${L ? liveCap(L) : c.l}/>
      <div class="ln-inf"><${Crest} n=${g.o} s=${50}/><div><b>${fdLong(g)}</b><span>${where(g)}</span><span>${compLabel(g)}</span></div></div><${Quarters} L=${L} g=${g}/><${Acts} g=${g} L=${L} finalOf=${finalOf}/></section>` : null}
    ${cards.filter(([, f]) => f.r).map(([k, f]) => html`<section key=${k} class="ln-prev"><div><b>${f.o}</b><span>${won(f) ? 'ניצחון' : 'הפסד'} · ${fmt.wd(f.t)} ${fmt.dm(f.t)}</span></div><${Acts} g=${f} kind=${k} finalOf=${finalOf} go=${false}/></section>`)}
    ${ranks}${leaders}${news}</div>`;
}
export function List({ ls, open, monthOf, LV }) {
  const rows = []; ls.forEach((f, i) => { if (i % 3) rows[rows.length - 1].push(f); else rows.push([f]); });
  return html`<div class="ln-net">${rows.map((a, r) => html`<div key=${a[0].id} class=${cx('ln-tr', r % 2 && 'rev', r === rows.length - 1 && 'end')}>${a.map((f, j) => { const i = r * 3 + j, m = monthOf(f.t), nw = !i || monthOf(ls[i - 1].t) !== m, lv = LV && LV.app === f.id ? LV : null;
    return html`<div key=${f.id} class=${cx('ln-st', f.r ? (won(f) ? 'w' : 'l') : '', f.h ? 'h' : 'a', lv && 'now')} ...${tap(() => open(f))}><span class="mo">${nw ? fmt.month(f.t) : ''}</span><span class="d"><b class="num">${fmt.day(f.t)}</b> ${fmt.wd(f.t)}</span><span class="nd"><${Crest} n=${f.o} s=${26}/></span><b class="o">${f.o}</b><i>${f.h ? 'בית' : 'חוץ'}</i><${End} g=${f} lv=${lv}/></div>`; })}</div>`)}</div>`;
}
export const Rank = ({ i, r }) => html`<div class="ln-rk"><${Sign} s="sm" n="הפועל ירושלים" top=${html`<b class="num">${i + 1}</b>`} bot=""/><p>${`מקום ${i + 1}`} · ${r.w} נצ׳ · ${r.l} הפ׳ · ${r.p} נק׳</p></div>`;
export function Squad({ list, ps }) {
  const A = useApp();
  return html`<div class="ln-sq">${[['G', 'גארדים'], ['F', 'פורוורדים'], ['C', 'סנטרים']].filter(([k]) => ps === 'all' || k === ps).map(([k, l]) => { const a = list.filter(p => posGroups(p).includes(k)); return a.length ? html`<section key=${k} class=${'l' + k}><h2>${l}<span class="num">${a.length}</span></h2><div class="tr">${a.map(p => { const [x, y] = split(p[1]); return html`<button key=${p[0] + p[1]} onClick=${() => A.openPlayer(p)} aria-label=${p[1]}><span class="im"><${Photo} u=${p[6]} k=${p[9]} fallback="" cls="abs-fill"/></span><b class="no num">${p[0]}</b><span class="nm">${x}<b>${y}</b></span></button>`; })}</div></section>` : null; })}</div>`;
}
/* הפתיח של עמוד הסטטיסטיקה */
export const Stats = ({ s }) => html`<div class="ln-hero"><${Sign} n="הפועל ירושלים" top=${html`<b class="num ltr s">${s.pct}%</b>`} bot=${html`<span>${s.w} ניצחונות<br/>${s.l === 1 ? 'הפסד אחד' : s.l + ' הפסדים'}</span>`}/></div>`;
