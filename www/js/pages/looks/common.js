/* הבסיס המשותף לפריסות של העיצובים (looks): מצב המשחק, תוצאה, כפתורים וספירה לאחור. כל עיצוב מסדר ומלביש אותם בעצמו */
import { venueName, isEn, t as tr } from '../../core/i18n.js';
import { html, Fragment, useState, cx } from '../../ui/html.js';
import { Icon } from '../../ui/icons.js';
import { useApp, Crest, Photo, usePhoto, VideoPop, useNow } from '../../ui/kit.js';
import { LiveQ } from '../../ui/score.js';
import { ME } from '../../data/constants.js';
import { DB, compLabel, won, posGroups } from '../../data/store.js';
import { H, D, fmt, fdLong } from '../../core/env.js';
import { ytId, hlUrl } from '../../data/media.js';
import { shareStory } from '../../features/story.js';

export { venueName, isEn, tr, html, Fragment, useState, cx, Icon, useApp, Crest, Photo, usePhoto, ME, DB, compLabel, won, posGroups, H, D, fmt, fdLong };
export const isPend = (f, now) => !f.r && f.t < now - 4 * H;
export const two = v => String(v).padStart(2, '0');
/* אזור לחיץ שיש בתוכו כפתורים */
export const tap = fn => ({ role: 'button', tabindex: 0, onClick: fn, onKeyDown: e => { if (e.key === 'Enter' && e.target === e.currentTarget) fn(); } });
export const stop = fn => e => { e.stopPropagation(); fn(); };
export const name = n => isEn() ? tr(String(n)) : String(n);
/* שם שחקן: פרטי ומשפחה. מתרגמים לפני שמפצלים */
export const split = n => { const [a, ...b] = name(n).split(' '); return [a, b.join(' ')]; };
/* גודל גופן שבו המילה הארוכה בשם נכנסת לרוחב w */
export const fit = (n, w, max) => Math.min(max, Math.floor(w / (Math.max(...name(n).split(' ').map(x => x.length)) * (isEn() ? .62 : .6)))) + 'px';
/* שנייה שהתחילה עדיין נספרת (כמו בווידג'טים): ביחד עם שעון יוצאת תמיד דקה שלמה */
export const left = (t, now) => { const s = Math.ceil(Math.max(0, t - now) / 1e3) * 1e3; return { s, d: s / D | 0, h: (s % D) / H | 0, m: (s % H) / 6e4 | 0, sec: (s % 6e4) / 1e3 | 0 }; };
/* הספירה לאחור של כל העיצובים: ימים, שעות, דקות ושניות משמאל לימין, כמו שעון. מתקתקת לבד, בלי לצייר מחדש את כל העמוד */
export function Cd({ t }) {
  const l = left(t, useNow());
  return html`<span class="lk-cd" role="timer" aria-label="ספירה לאחור">${[[l.d, 'ימים'], [l.h, 'שעות'], [l.m, 'דקות'], [l.sec, 'שניות']].map(([v, n]) => html`<span key=${n} class="u"><span class="n">${two(v)}</span><small>${n}</small></span>`)}</span>`;
}
export const isCd = v => !!v && v.type === Cd;
export const count = (t, now) => t > now ? { v: html`<${Cd} t=${t}/>`, l: 'יושב סופר את הדקות...' } : { v: '0', l: 'המשחק התחיל' };
export const liveCap = L => html`<${Fragment}>${L.status === 'live' ? L.st : 'ממתינים לשריקת הפתיחה'}${L.status === 'live' && L.clock ? html` · <span class="ltr num">${L.clock}</span>` : null}<//>`;
/* התוצאה: המארחת ראשונה. j – המספר של הפועל */
export const Score = ({ r, h, live }) => html`<span class="lk-sc num"><span class=${cx(h && 'j', live && 'pts')}>${h ? r[0] : r[1]}</span><i>–</i><span class=${cx(!h && 'j', live && 'pts')}>${h ? r[1] : r[0]}</span></span>`;
export const Bell = ({ g, s = 19, cls }) => { const A = useApp(), on = !!A.rem[g.id]; return html`<button onClick=${stop(() => A.togRem(g))} aria-label=${on ? 'ביטול תזכורת' : 'תזכורת למשחק'} aria-pressed=${String(on)} class=${cx('lk-bell', cls, on && 'on')}><${Icon} n=${on ? 'bellOn' : 'bell'} s=${s}/></button>`; };
/* צד התוצאה בשורה של משחק: לייב / תוצאה / ממתין / שעה */
export const End = ({ g, lv, now = Date.now(), bell = true }) => lv ? html`<span class="lk-end"><${Score} r=${lv.r} h=${g.h} live/><span class="live-pill">לייב</span></span>`
  : g.r ? html`<span class="lk-end"><${Score} r=${g.r} h=${g.h}/><em class=${won(g) ? 'w' : 'l'}>${won(g) ? 'ניצחון' : 'הפסד'}</em></span>`
  : isPend(g, now) ? html`<span class="lk-end"><em class="p">ממתין <br/>לתוצאה</em></span>`
  : html`<span class="lk-end"><b class=${cx('num', g.tbd && 'tbd')}>${g.tbd ? 'לא סופי' : fmt.time(g.t)}</b>${bell ? html`<${Bell} g=${g}/>` : null}</span>`;
/* כפתורי הפעולה של משחק. go – לעמוד המשחק; בעמוד המשחק עצמו (go=false) אין כפתור תקציר: התקציר מופיע בהמשך העמוד */
export function Acts({ g, L, kind = 'next', finalOf, go = true }) {
  const A = useApp(), [vid, setVid] = useState(false), up = !L && !g.r && g.t > Date.now(), on = !!A.rem[g.id];
  const share = () => g.r ? finalOf(g).then(F => shareStory(A.storyUI, g, F)) : shareStory(A.storyUI, g, L, kind === 'after' ? 'המשחק שאחריו' : 'המשחק הבא');
  return html`<div class="lk-acts">${go ? html`<button onClick=${stop(() => A.openGame(g))} class="go">לעמוד המשחק</button>` : null}
    ${g.r && go ? html`<button onClick=${stop(() => ytId(g) ? setVid(true) : window.open(hlUrl(g), '_blank', 'noopener'))} class="tx"><${Icon} n="play" s=${17}/>תקציר</button>` : null}
    ${up ? html`<button onClick=${stop(() => A.togRem(g))} aria-label=${on ? 'ביטול תזכורת' : 'תזכורת למשחק'} aria-pressed=${String(on)} class=${cx('ic', on && 'on')}><${Icon} n=${on ? 'bellOn' : 'bell'} s=${22}/></button>` : null}
    ${g.r && !go ? html`<button onClick=${stop(share)} class="tx"><${Icon} n="share" s=${18}/>שיתוף לסטורי</button>` : html`<button onClick=${stop(share)} aria-label="שיתוף לסטורי" class="ic"><${Icon} n="share" s=${22}/></button>`}
    ${vid ? html`<${VideoPop} id=${ytId(g)} title=${'תקציר: ' + (g.h ? ME + ' – ' + g.o : g.o + ' – ' + ME)} onClose=${() => setVid(false)}/>` : null}</div>`;
}
export const Quarters = ({ L, g }) => L ? html`<${LiveQ} L=${L} hm=${g.h ? ME : g.o} aw=${g.h ? g.o : ME}/>` : null;
export const where = g => html`<${Fragment}>${g.h ? 'משחק בית' : 'משחק חוץ'}${g.v ? html` · ${venueName(g.v)}` : null}<//>`;
/* הכרטיסים שליד המשחק הבא: הקודם והבא אחריו */
export const pick = cards => ({ nx: (cards.find(c => c[0] === 'next') || [])[1], rest: cards.filter(c => c[0] !== 'next') });
/* משחקים לפי חודש: [[שם, משחקים]] */
export const months = (ls, monthOf) => ls.reduce((a, f) => { const m = monthOf(f.t), z = a[a.length - 1]; if (z && z[0] === m) z[1].push(f); else a.push([m, [f]]); return a; }, []);
