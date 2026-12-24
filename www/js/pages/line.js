/* הפריסות של עיצוב "הקו האדום": העונה היא קו רכבת וכל משחק הוא תחנה. עיגול מלא – עברנו אותה, עיגול חלול – עוד לא.
   בשאר העיצובים העמודים נשארים כמו שהם */
import { venueName, isEn, t as tr } from '../core/i18n.js';
import { html, Fragment, useState, cx } from '../ui/html.js';
import { Icon } from '../ui/icons.js';
import { useApp, Crest, Photo, VideoPop } from '../ui/kit.js';
import { ME } from '../data/constants.js';
import { compLabel, won, posGroups } from '../data/store.js';
import { H, D, fmt, fdLong } from '../core/env.js';
import { ytId, hlUrl } from '../data/media.js';
import { shareStory } from '../features/story.js';

const isPend = (f, now) => !f.r && f.t < now - 4 * H;
const key = fn => e => { if (e.key === 'Enter' && e.target === e.currentTarget) fn(); };
const stop = fn => e => { e.stopPropagation(); fn(); };
const node = g => g.r ? (won(g) ? 'w' : 'l') : '';
/* התוצאה: המארחת ראשונה, כמו בשאר האפליקציה */
const Score = ({ r, h }) => html`<span class="ln-sc num"><span class=${h ? 'j' : ''}>${h ? r[0] : r[1]}</span><i>–</i><span class=${h ? '' : 'j'}>${h ? r[1] : r[0]}</span></span>`;
const Bell = ({ g }) => { const A = useApp(), on = !!A.rem[g.id]; return html`<button onClick=${stop(() => A.togRem(g))} aria-label=${on ? 'ביטול תזכורת' : 'תזכורת למשחק'} aria-pressed=${String(on)} class=${cx('ln-ic press', on && 'on')}><${Icon} n=${on ? 'bellOn' : 'bell'} s=${19}/></button>`; };

/* תחנה של משחק: תאריך ושעה, יריבה, מפעל; בצד – תוצאה או תזכורת */
function Stop({ g, open, lv, pend, kicker, acts }) {
  return html`<div role="button" tabindex="0" onClick=${open} onKeyDown=${key(open)} class=${cx('ln-stop press', lv ? 'now' : node(g))}>
    ${kicker ? html`<span class="ln-k">${kicker}</span>` : null}
    <div class="ln-row"><div class="ln-tx"><span class="ln-d num">${fmt.wd(g.t)} ${fmt.dm(g.t)}${g.r || lv || pend ? '' : g.tbd ? '' : ' · ' + fmt.time(g.t)}</span>
        <span class="ln-o"><${Crest} n=${g.o} s=${26}/><b>${g.o}</b></span>
        <span class="ln-s"><em>${g.h ? 'בית' : 'חוץ'}</em> · ${compLabel(g)}</span></div>
      ${lv ? html`<span class="ln-end"><${Score} r=${lv.r} h=${g.h}/><span class="live-pill">לייב</span></span>`
      : g.r ? html`<span class="ln-end"><${Score} r=${g.r} h=${g.h}/><span class=${cx('ln-res', won(g) ? 'w' : 'l')}>${won(g) ? 'ניצחון' : 'הפסד'}</span></span>`
      : pend ? html`<span class="ln-end ln-s">ממתין<br/>לתוצאה</span>` : html`<${Bell} g=${g}/>`}</div>${acts || null}</div>`;
}

/* ---------- בית ---------- */
const two = v => String(v).padStart(2, '0');
function Board({ t, now }) {
  const s = Math.max(0, t - now), d = s / D | 0;
  return html`<div class="ln-board" aria-label="ספירה לאחור"><span class="lb">עד המשחק</span><span class="v">${d ? html`<span><b class="num">${d}</b><i>${d === 1 ? 'יום' : 'ימים'}</i></span>` : null}<b class="num ltr">${two((s % D) / H | 0)}:${two((s % H) / 6e4 | 0)}<small>:${two((s % 6e4) / 1e3 | 0)}</small></b></span></div>`;
}
function Next({ g, now, L, live }) {
  const A = useApp(), on = !!A.rem[g.id];
  if (L) return html`<div class="ln-next"><article class="gc glass-red col">${live}</article></div>`;
  return html`<article class="ln-next"><span class="ln-k">המשחק הבא · ${compLabel(g)}</span>
    <div class="ln-big"><h2>${g.o}</h2><${Crest} n=${g.o} s=${76}/></div>
    <p>${(p => html`<b>${p.slice(0, -1).join(' · ')}</b><b>${p[p.length - 1]}</b>`)(fdLong(g).split(' · '))}<span>${g.h ? 'משחק בית' : 'משחק חוץ'}${g.v ? html` · ${venueName(g.v)}` : null}</span></p>
    ${g.t <= now ? html`<div class="ln-board"><span class="v"><b>המשחק התחיל</b></span><span class="lb">התוצאה בלייב תופיע כאן ברגע שתתקבל</span></div>` : html`<${Board} t=${g.t} now=${now}/>`}
    <button onClick=${() => A.openGame(g)} class="ln-go btn-red press"><span>לעמוד המשחק</span><${Icon} n="fwd" s=${20}/></button>
    <div class="ln-two">${g.t > now ? html`<button onClick=${() => A.togRem(g)} aria-pressed=${String(on)} class=${cx('ln-b press', on && 'on')}><${Icon} n=${on ? 'bellOn' : 'bell'} s=${18}/>${on ? 'תזכורת פעילה' : 'תזכורת'}</button>` : null}
      <button onClick=${() => shareStory(A.storyUI, g, null, 'המשחק הבא')} class="ln-b press"><${Icon} n="share" s=${18}/>שיתוף</button></div>
  </article>`;
}
export function LineGames({ cards, now, L, live, finalOf }) {
  const A = useApp(), [vid, setVid] = useState(null);
  return html`<div class="ln-games">${cards.map(([k, g]) => k === 'next' ? html`<${Next} key=${k} g=${g} now=${now} L=${L} live=${live}/>`
    : html`<${Stop} key=${k} g=${g} open=${() => A.openGame(g)} pend=${k === 'pend'} kicker=${k === 'after' ? 'המשחק שאחריו' : 'המשחק הקודם'}
        acts=${g.r ? html`<div class="ln-two"><button onClick=${stop(() => ytId(g) ? setVid(g) : window.open(hlUrl(g), '_blank', 'noopener'))} class="ln-b press"><${Icon} n="play" s=${16}/>תקציר</button><button onClick=${stop(() => finalOf(g).then(F => shareStory(A.storyUI, g, F)))} class="ln-b press"><${Icon} n="share" s=${17}/>שיתוף</button></div>` : null}/>`)}
    ${vid ? html`<${VideoPop} id=${ytId(vid)} title=${'תקציר: ' + (vid.h ? ME + ' – ' + vid.o : vid.o + ' – ' + ME)} onClose=${() => setVid(null)}/>` : null}</div>`;
}

/* ---------- לוח המשחקים: מפת הקו ---------- */
export function LineMap({ ls, open, monthOf, LV, past }) {
  const now = Date.now();
  return html`<div class=${cx('ln-map', past && 'past')}>${ls.map((f, i) => { const mo = monthOf(f.t), newMo = !i || monthOf(ls[i - 1].t) !== mo;
    return html`<${Fragment} key=${f.id}>${newMo ? html`<h2 class="ln-mo">${mo}</h2>` : null}<${Stop} g=${f} open=${() => open(f)} lv=${LV && LV.app === f.id ? LV : null} pend=${isPend(f, now)}/><//>`; })}</div>`;
}

/* ---------- סגל: לפי עמדה, מספר החולצה הוא מספר הקו ---------- */
export function LineSquad({ list, ps }) {
  const A = useApp(), G = [['G', 'גארדים'], ['F', 'פורוורדים'], ['C', 'סנטרים']], of = p => ps !== 'all' ? ps : posGroups(p)[0];
  return html`<div class="ln-squad">${G.map(([k, l]) => { const pl = list.filter(p => of(p) === k); return pl.length ? html`<section key=${k}><h2 class="ln-mo">${l}</h2>${pl.map(p => { const [a, ...b] = (isEn() ? tr(String(p[1])) : String(p[1])).split(' ');
    return html`<button key=${p[0] + p[1]} onClick=${() => A.openPlayer(p)} class="ln-p press" aria-label=${p[1]}><span class="no num">${p[0]}</span><span class="nm"><i>${a}</i><b>${b.join(' ')}</b><span>${p[2]} · ${p[3]} מ׳</span></span><span class="im"><${Photo} u=${p[6]} k=${p[9]} fallback=${p[0]} cls="abs-fill"/></span></button>`; })}</section>` : null; })}</div>`;
}
