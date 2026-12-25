/* אודות המועדון (מתוך "עוד"): התארים עם הצלליות של הגביעים, ומתחתם ציר זמן מ-1943 ועד היום.
   התוכן ב-data/history.js, הסידור והצבעים של כל עיצוב ב-css/about.css */
import { html, cx } from '../ui/html.js';
import { Src } from '../ui/kit.js';
import { Trophy } from '../ui/trophies.js';
import { isEn } from '../core/i18n.js';
import { SEASON } from '../core/env.js';
import { DB } from '../data/store.js';
import { season } from '../data/season.js';
import { TITLES, STORY, FOUNDED, titlesIn, crestIn } from '../data/history.js';

export const titleCount = () => TITLES.reduce((s, t) => s + t[3].length, 0);

function Titles() {
  const en = isEn();
  return html`<section class="ab-t" aria-label=${en ? 'Titles' : 'התארים'}><h2><b class="num">${titleCount()}</b> ${en ? 'titles' : 'תארים'}</h2>
    <ul>${TITLES.map(([k, he, e, ys]) => html`<li key=${k}><span class="tr"><${Trophy} k=${k} h=${66}/></span><b class="num">${ys.length}</b><span class="nm">${en ? e : he}</span></li>`)}</ul></section>`;
}
/* התחנה האחרונה היא תמיד היום: העונה הנוכחית, והמאזן מתוך הטבלאות (רק אחרי שנטענו נתונים אמיתיים) */
function Now() {
  const en = isEn(), s = DB.ok ? season('all') : null, r = s && s.w + s.l ? (en ? `${s.w} wins and ${s.l} ${s.l === 1 ? 'loss' : 'losses'} so far, in all competitions.` : `${s.w} ניצחונות ו${s.l === 1 ? 'הפסד אחד' : '-' + s.l + ' הפסדים'} עד עכשיו, בכל המפעלים.`) : '';
  return html`<li class="now"><span class="nd"><i></i></span><div class="bx"><b class="y">${en ? 'Today' : 'היום'}</b><h3>${en ? 'The ' + SEASON + ' season' : 'עונת ' + SEASON}</h3><p>${en ? 'The Winner League and the EuroCup, at home in Pais Arena.' : 'ליגת ווינר סל ויורוקאפ, בבית בפיס ארנה.'} ${r}</p></div></li>`;
}
export function AboutPage() {
  const en = isEn();
  return html`<div class="ab"><${Titles}/>
    <section class="ab-h"><h2>${en ? 'Since ' + FOUNDED : 'מאז ' + FOUNDED}</h2>
      <ol class="ab-tl">${STORY.map(([y, he, e]) => { const [t, x] = en ? e : he, w = titlesIn(y), c = crestIn(y); return html`<li key=${y} class=${cx(w.length && 'win')}><span class="nd">${c ? html`<img class="cr" src=${'icons/' + c[2]} alt=""/>` : null}${w.map(k => html`<em key=${k}><${Trophy} k=${k} h=${30}/></em>`)}${c || w.length ? null : html`<i></i>`}</span><div class="bx"><b class="y num">${y}</b><h3>${t}</h3>${x.split('\n').map(q => html`<p key=${q}>${q}</p>`)}${c ? html`<p class="cy">${en ? (c[1] ? 'Crest in use' : 'Crest in use since') : (c[1] ? 'הסמל בשנים' : 'הסמל מאז')} <span class="num ltr">${c[0]}${c[1] ? '–' + c[1] : ''}</span></p>` : null}</div></li>`; })}<${Now}/></ol></section>
    <${Src}>${en ? 'Sources: the official Hapoel Jerusalem website and Wikipedia' : 'המקורות: האתר הרשמי של הפועל ירושלים וויקיפדיה'}<//></div>`;
}
