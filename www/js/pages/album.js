/* הפריסות של עיצוב "אלבום מדבקות": העונה היא אלבום. משחק ששוחק – מדבקה שהודבקה, משחק עתידי – משבצת ריקה שמחכה.
   בשאר העיצובים העמודים נשארים כמו שהם (home.js, schedule.js, standings.js, roster.js) */
import { venueName, isEn, t as tr } from '../core/i18n.js';
import { html, Fragment, useState, cx } from '../ui/html.js';
import { Icon } from '../ui/icons.js';
import { useApp, Crest, Photo, VideoPop } from '../ui/kit.js';
import { ME } from '../data/constants.js';
import { DB, compLabel, won } from '../data/store.js';
import { H, fmt, fdLong } from '../core/env.js';
import { ytId, hlUrl } from '../data/media.js';
import { shareStory } from '../features/story.js';

const isPend = (f, now) => !f.r && f.t < now - 4 * H;
const key = fn => e => { if (e.key === 'Enter' && e.target === e.currentTarget) fn(); };
const stop = fn => e => { e.stopPropagation(); fn(); };
/* התוצאה: המארחת ראשונה, כמו בשאר האפליקציה */
const Score = ({ r, h, cls = 'al-sc' }) => html`<div class=${cx(cls, 'num')}><span class=${h ? 'j' : ''}>${h ? r[0] : r[1]}</span><i>–</i><span class=${h ? '' : 'j'}>${h ? r[1] : r[0]}</span></div>`;
const Where = ({ h }) => html`<span class=${cx('al-hw', h ? 'h' : 'a')}>${h ? 'בית' : 'חוץ'}</span>`;
const Bell = ({ g }) => { const A = useApp(), on = !!A.rem[g.id]; return html`<button onClick=${stop(() => A.togRem(g))} aria-label=${on ? 'ביטול תזכורת' : 'תזכורת למשחק'} aria-pressed=${String(on)} class=${cx('al-ic press', on && 'on')}><${Icon} n=${on ? 'bellOn' : 'bell'} s=${18}/></button>`; };

/* ---------- בית: המשחק הבא על כל הרוחב, ומתחתיו זה לצד זה המשחק הקודם וזה שאחריו ---------- */
function Next({ g, now, L, live, count }) {
  const A = useApp(), hm = g.h ? ME : g.o, aw = g.h ? g.o : ME, on = !!A.rem[g.id], share = () => shareStory(A.storyUI, g, L, 'המשחק הבא');
  if (L) return html`<article class="al-next glass-red gc col">${live}</article>`;
  return html`<article class="al-next glass-red">
    <div class="al-k"><b>המשחק הבא</b><span>${compLabel(g)}</span></div>
    <div class="al-duel">${[hm, aw].map((n, i) => html`<div key=${i} class="al-st"><${Crest} n=${n} s=${84}/><b>${n}</b></div>`)}<span class="al-vs ltr">VS</span></div>
    <div class="al-when"><b>${fdLong(g)}</b><span><${Icon} n="pin" s=${14}/>${venueName(g.v) || (g.h ? 'משחק בית' : 'משחק חוץ')}</span></div>
    ${g.t <= now ? html`<div class="al-started"><b>המשחק התחיל</b><span class="t-s">התוצאה בלייב תופיע כאן ברגע שתתקבל</span></div>` : count}
    <div class="al-act">${g.t > now ? html`<button onClick=${() => A.togRem(g)} aria-label=${on ? 'ביטול תזכורת' : 'תזכורת למשחק'} aria-pressed=${String(on)} class=${cx('al-ic press', on && 'on')}><${Icon} n=${on ? 'bellOn' : 'bell'} s=${20}/></button>` : null}
      <button onClick=${() => A.openGame(g)} class="gc-btn btn-white press">לעמוד המשחק</button>
      <button onClick=${share} aria-label="שיתוף לסטורי" class="al-ic press"><${Icon} n="share" s=${20}/></button></div>
  </article>`;
}
function Mini({ kind, g, finalOf }) {
  const A = useApp(), [vid, setVid] = useState(false), done = !!g.r, open = () => A.openGame(g);
  const share = () => done ? finalOf(g).then(F => shareStory(A.storyUI, g, F)) : shareStory(A.storyUI, g, null, 'המשחק שאחריו');
  return html`<div class="al-col"><h2 class="al-h">${kind === 'after' ? 'המשחק שאחריו' : 'המשחק הקודם'}</h2>
    <div role="button" tabindex="0" onClick=${open} onKeyDown=${key(open)} class=${cx('al-g press', done ? 'st' : 'slot')}>
      <${Face} g=${g} pend=${kind === 'pend'}/>
      <div class="al-acts">${done ? html`<button onClick=${stop(() => ytId(g) ? setVid(true) : window.open(hlUrl(g), '_blank', 'noopener'))} aria-label="לתקציר המשחק" class="al-ic on press"><${Icon} n="play" s=${17}/></button>` : kind === 'after' ? html`<${Bell} g=${g}/>` : null}
        <button onClick=${stop(share)} aria-label="שיתוף לסטורי" class="al-ic press"><${Icon} n="share" s=${17}/></button></div>
    </div>${vid ? html`<${VideoPop} id=${ytId(g)} title=${'תקציר: ' + (g.h ? ME + ' – ' + g.o : g.o + ' – ' + ME)} onClose=${() => setVid(false)}/>` : null}</div>`;
}
/* פנים של משבצת משחק: תאריך, סמל, יריבה, ותוצאה או שעה */
function Face({ g, pend, lv, foot }) {
  const w = g.r && won(g);
  return html`<div class="al-top"><span class="num">${fmt.wd(g.t)} ${fmt.dm(g.t)}</span><${Where} h=${g.h}/></div>
    <${Crest} n=${g.o} s=${60}/>
    <b class="al-n">${g.o}</b>
    <span class="al-s">${compLabel(g)}</span>
    ${lv ? html`<${Score} r=${lv.r} h=${g.h}/><span class="live-pill">לייב</span>`
    : g.r ? html`<${Score} r=${g.r} h=${g.h}/><span class=${cx('al-res', w ? 'w' : 'l')}>${w ? 'ניצחון' : 'הפסד'}</span>`
    : pend ? html`<span class="al-t sm">ממתין לתוצאה</span>`
    : html`<span class=${cx('al-t num', g.tbd && 'sm')}>${g.tbd ? 'לא סופי' : fmt.time(g.t)}</span>`}
    ${g.v && !g.r ? html`<span class="al-s">${venueName(g.v)}</span>` : null}${foot || null}`;
}
/* כל משחקי העונה בשורה אחת: אדום – ניצחון, דיו – הפסד, ריק – עוד לא שוחק */
function Season() {
  const A = useApp(), all = DB.F.slice().sort((a, b) => a.t - b.t), n = all.filter(f => f.r).length;
  if (!all.length) return null;
  return html`<button onClick=${() => A.go('sched')} class="al-season press"><span class="al-sh"><b class="num ltr">${n}/${all.length}</b><span>משחקים שוחקו העונה</span></span>
    <span class="al-ticks" aria-hidden="true" style=${{ gridTemplateColumns: `repeat(${Math.max(12, Math.ceil(all.length / 2))}, minmax(0, 1fr))` }}>${all.map(f => html`<i key=${f.id} class=${f.r ? (won(f) ? 'w' : 'l') : ''}></i>`)}</span></button>`;
}
export function AlbumGames({ cards, now, L, live, count, finalOf }) {
  const nx = cards.find(c => c[0] === 'next'), rest = cards.filter(c => c[0] !== 'next');
  return html`<div class="al-home">${nx ? html`<${Next} g=${nx[1]} now=${now} L=${L} live=${live} count=${count}/>` : null}
    ${rest.length ? html`<div class="al-pair">${rest.map(([k, g]) => html`<${Mini} key=${k} kind=${k} g=${g} finalOf=${finalOf}/>`)}</div>` : null}
    <${Season}/></div>`;
}

/* ---------- לוח המשחקים: עמוד באלבום, שתי משבצות בשורה ---------- */
export function AlbumGrid({ ls, open, monthOf, LV }) {
  const now = Date.now();
  return html`<div class="al-grid">${ls.map((f, i) => { const mo = monthOf(f.t), newMo = !i || monthOf(ls[i - 1].t) !== mo, lv = LV && LV.app === f.id ? LV : null, pend = isPend(f, now);
    return html`<${Fragment} key=${f.id}>${newMo ? html`<h2 class="al-h mo">${mo}</h2>` : null}
      <div role="button" tabindex="0" onClick=${() => open(f)} onKeyDown=${key(() => open(f))} class=${cx('al-g press', f.r || lv ? 'st' : 'slot')}>
        <${Face} g=${f} lv=${lv} pend=${pend} foot=${!f.r && !lv && !pend ? html`<${Bell} g=${f}/>` : null}/></div><//>`; })}</div>`;
}

/* ---------- טבלאות: שלוש הראשונות על פודיום ---------- */
export const Podium = ({ rows }) => rows.length < 3 ? null : html`<div class="al-pod" aria-hidden="true">${[1, 0, 2].map(i => html`<div key=${i} class=${cx('p' + (i + 1), rows[i].n === ME && 'me')}><${Crest} n=${rows[i].n} s=${i ? 44 : 56}/><b>${rows[i].n}</b><span class="num">${i + 1}</span></div>`)}</div>`;

/* ---------- סגל: שלוש מדבקות בשורה, שם פרטי ומתחתיו שם משפחה ---------- */
export function AlbumSquad({ list }) {
  const A = useApp();
  return html`<div class="al-squad">${list.map(p => { const [a, ...b] = (isEn() ? tr(String(p[1])) : String(p[1])).split(' '); return html`<button key=${p[0] + p[1]} onClick=${() => A.openPlayer(p)} class="al-p press" aria-label=${p[1]}>
    <span class="ph-w"><${Photo} u=${p[6]} k=${p[9]} fallback=${p[0]} cls="abs-fill"/><b class="no num">${p[0]}</b></span>
    <span class="nm"><i>${a}</i><b>${b.join(' ')}</b></span><span class="ps">${p[2]}</span></button>`; })}</div>`;
}

/* ---------- סטטיסטיקה: המאזן בשלוש מדבקות ---------- */
export const AlbumStats = ({ s }) => html`<div class="al-next glass-red al-stats">${[['ניצחונות', s.w], ['אחוז הצלחה', s.pct + '%'], ['הפסדים', s.l]].map(([l, v], i) => html`<div key=${l} class=${cx('al-st', i === 1 && 'big')}><b class="num ltr">${v}</b><span>${l}</span></div>`)}</div>`;
