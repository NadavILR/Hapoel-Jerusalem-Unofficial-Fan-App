/* הגדרות: התראות (תזכורות, רבעים, כרטיס לייב, Now Bar, רקע, מבצעים, לפי מפעל), על האפליקציה, ערוץ עדכונים */
import { html, useState, useRef, useEffect, Fragment } from '../ui/html.js';
import { Icon } from '../ui/icons.js';
import { useApp, Seg, Toggle, FullPage } from '../ui/kit.js';
import { COMPS } from '../data/constants.js';
import { DB } from '../data/store.js';
import { NATIVE, plug, VERSION_LABEL, LS } from '../core/env.js';
import { LN, askPerm, scheduleReminder, nbMode } from '../features/notify.js';
import { channel, setChannel, channelReady } from '../data/updates.js';
import { getDesign, setDesign, getLight, setLight } from '../core/design.js';
import { lang, setLang } from '../core/i18n.js';

export const NbPick = ({ pf, setPf }) => html`<${Seg} items=${[['c', 'כרטיס התוצאה'], ['m', 'Now Bar · שורה'], ['t', 'Now Bar · טקסט']]} val=${nbMode(pf)} set=${k => setPf({ ...pf, nb: k })} label="תצוגת הלייב"/>`;
/* מה מיוחד בכל עיצוב */
const DESC = {
  studio: 'קיר של סטודיו לצילום: השחקנים והתמונות בצבעים המקוריים שלהם, והטקסט על לוחות נקיים.',
  mono: 'העמודים והאנימציות של "שידור" בשחור-לבן: הצבע היחיד שנשאר הוא האדום של הפועל, גם בתוך התמונות.',
  three: 'העמודים והאנימציות של "שידור" בעולם אחר: צבעים מלאים, צורות עגולות ופינות שנלקחו מקשת השלוש, ותמונות גדולות במסגרת.',
  prime: 'העמודים של "שידור" בגרפיקה חדשה: תמונות על כל המסך, ועליהן כתוביות שידור חתוכות בלבן, אדום ושחור.',
  replay: 'העונה כסרטון אחד: ציר זמן שגוררים בין המשחקים, רשימת פרקים עם תמונות מהתקצירים, וסגל שנפתח במעבר אצבע.',
  tifo: 'היציע מדבר: קיר קלפים שמתחלף בין הספירה, המקום והתוצאה, כרטיס לכל משחק וכרטיס לכל שחקן.',
  album: 'בכל יום נפתחת חבילה עם שלוש מדבקות של שחקנים ויריבות. מה שיצא נשאר באלבום שלכם.',
  air: 'האפליקציה כשידור טלוויזיה: תמונות על כל המסך, חמישה ערוצים בפס אחד למטה. כל המשחקים על ציר אחד, וכל שחקן מקבל מסך משלו.',
  paper: 'עיתון ספורט על נייר ורוד: כותרת ראשית, כתבה שנכתבת מהנתונים, ותוכן עניינים במקום תפריט.',
  night: 'שמש ביום וירח בלילה. גודל החלק המואר הוא ההפרש במשחק, והתפריט נפתח כמניפה מכפתור אחד.',
  neu: 'מכשיר אחד מחומר אחד: צג, מקשים ומחוונים. לוח השנה הוא מקלדת. הזיזו את האור וכל הצללים יזוזו איתו.',
  liquid: 'מרכז בקרה מזכוכית: מיכלים שמתמלאים לפי אחוז הניצחונות, וארנק של משחקים שנפתחים בלחיצה.',
  line: 'העונה היא קו רכבת: המשחקים הם תחנות, הקבוצות מתקדמות על מסילות והסגל יושב בקרונות.'
};
const Note = ({ children }) => html`<div class="t-xs mu" style=${{ padding: '0 16px 12px', marginTop: -4 }}>${children}</div>`;
export default function Settings({ onClose }) {
  const A = useApp(), pf = A.pf, sp = (k, v) => A.setPf({ ...pf, [k]: v }), on = pf.on !== 0 && A.perm === 'granted', [chk, setChk] = useState(''), [ds, setDs] = useState(getDesign), [lt, setLt] = useState(getLight), [ch, setCh] = useState(channel);
  useEffect(() => { channelReady().then(() => setCh(channel())); }, []);
  /* גרסאות בטא: מופעלות ומבוטלות רק ב-7 לחיצות מהירות על מספר הגרסה (כמו "אפשרויות מפתחים" באנדרואיד) */
  const taps = useRef([]);
  const tapVersion = () => {
    if (!NATIVE) return;
    const t = Date.now(); taps.current = taps.current.filter(x => t - x < 1500).concat(t); const n = taps.current.length;
    if (n >= 7) {
      taps.current = []; const on = ch < 1;
      setChannel(on ? 1 : 0); setCh(on ? 1 : 0); A.toast(on ? 'גרסאות בטא הופעלו' : 'גרסאות בטא בוטלו – יוצעו רק גרסאות רשמיות'); check();
    } else if (n >= 3) A.toast('עוד ' + (7 - n) + (7 - n === 1 ? ' לחיצה' : ' לחיצות') + (ch >= 1 ? ' לביטול גרסאות בטא' : ' לגרסאות בטא'));
  };
  const toggle = () => {
    if (on) { A.setPf({ ...pf, on: 0 }); const L = LN(); if (L) L.getPending().then(r => { const n = ((r && r.notifications) || []).map(x => ({ id: x.id })); if (n.length) return L.cancel({ notifications: n }); }).catch(() => { }); A.toast('ההתראות כובו'); return; }
    if (typeof Notification === 'undefined' && !LN()) { A.toast('המכשיר או הדפדפן לא תומכים בהתראות'); return; }
    askPerm().then(p => { A.setPerm(p); if (p === 'granted') { A.setPf({ ...pf, on: 1 }); if (pf.hour) DB.F.forEach(f => { if (A.rem[f.id] && !f.r) scheduleReminder(f); }); setTimeout(() => A.notify('ההתראות הופעלו – עדכונים יופיעו גם במגש ההתראות של המכשיר'), 80); } else A.toast('ההרשאה להתראות לא אושרה – אפשר לאשר אותה בהגדרות המכשיר'); });
  };
  const check = () => { setChk('בודק אם יש גרסה חדשה…'); A.checkUpdate().then(r => setChk(r === 'new' ? '' : r === 'none' ? 'האפליקציה מעודכנת לגרסה האחרונה' : 'לא ניתן לבדוק כרגע. נסו שוב בעוד כמה דקות')); };
  return html`<${FullPage} title="הגדרות" onClose=${onClose}><div class="stack">
    <section class="glass r-lg" style=${{ overflow: 'hidden' }}>
      <${Toggle} on=${on} set=${toggle} label="התראות" sub=${on ? 'פעילות – יופיעו גם במגש ההתראות של המכשיר' : A.perm === 'denied' ? 'חסומות בהגדרות המכשיר' : 'כבויות. הפעילו כדי לקבל תזכורות ועדכוני תוצאות'}/>
      ${!on && A.perm === 'denied' && NATIVE ? html`<div class="pad-x" style=${{ paddingBottom: 14 }}><button onClick=${() => { const P = plug('LiveActivity'); P && P.openNotifSettings ? P.openNotifSettings().catch(() => { }) : A.toast('אפשר לאשר התראות בהגדרות המכשיר › אפליקציות'); }} class="btn btn-red press" style=${{ width: '100%' }}>לפתיחת הגדרות ההתראות במכשיר</button></div>` : null}
      ${on ? html`<${Fragment}>
        <${Toggle} on=${pf.hour} set=${v => sp('hour', +v)} label="תזכורת שעה לפני שריקת הפתיחה"/>
        <${Toggle} on=${pf.quarter} set=${v => sp('quarter', +v)} label="עדכוני תוצאה בהתחלה ובסיום של כל רבע ובסיום המשחק"/>
        ${NATIVE ? html`<${Fragment}>
          <${Toggle} on=${pf.live !== 0} set=${v => sp('live', v ? 1 : 0)} label="כרטיס התוצאה בלייב" sub="במגש ההתראות ובמסך הנעילה"/>
          ${pf.live !== 0 ? html`<div class="pad-x" style=${{ paddingBottom: 12 }}><div class="t-s md" style=${{ marginBottom: 6 }}>איך להציג את התוצאה בלייב</div><${NbPick} pf=${pf} setPf=${A.setPf}/><div class="t-xs mu" style=${{ marginTop: 6 }}>${nbMode(pf) === 'c' ? 'כרטיס התוצאה של האפליקציה, עם סמלי הקבוצות.' : 'ב-Now Bar ובשורת הסטטוס (אנדרואיד 16 ומעלה, כש"עדכונים חיים" מופעלים לאפליקציה). במכשיר אחר – כרטיס התוצאה של האפליקציה.'}</div></div>
            <${Toggle} on=${pf.bg === 1} set=${v => { sp('bg', v ? 1 : 0); const P = plug('LiveActivity'); if (v && P && P.background) P.background({ ask: true }).catch(() => { }); }} label="להמשיך לעקוב ברקע גם כשהאפליקציה סגורה"/>
            <${Note}>כרטיס התוצאה ממשיך להתעדכן גם כשהאפליקציה סגורה לגמרי. אנדרואיד ישאל אם לאפשר פעולה בלי חיסכון בסוללה – כדאי לאשר.<//>` : null}<//>` : null}
        <${Toggle} on=${pf.sales} set=${v => sp('sales', +v)} label="פתיחת מכירת כרטיסים ומבצעים בחנות"/><//>` : null}
    </section>
    ${on ? html`<section class="glass r-lg" style=${{ overflow: 'hidden' }}><div class="sec-t pad-x" style=${{ paddingTop: 14, paddingBottom: 2 }}>לפי מפעל</div>
      ${Object.entries(COMPS).map(([k, l]) => html`<${Toggle} key=${k} on=${pf.comps[k]} set=${v => sp('comps', { ...pf.comps, [k]: +v })} label=${l}/>`)}</section>` : null}
    <section class="glass r-lg pad stack-s"><h2 class="sec-t" style=${{ margin: 0 }}>שפה</h2>
      <${Seg} items=${[['he', 'עברית'], ['en', 'English']]} val=${lang()} set=${k => { if (k !== lang()) setLang(k); }} label="שפה"/></section>
    <section class="glass r-lg pad stack-s"><h2 class="sec-t" style=${{ margin: 0 }}>עיצוב</h2>
      <div class="row wrapx" style=${{ gap: 8 }} role="group" aria-label="עיצוב האפליקציה">${[['classic', 'קלאסי'], ['flat', 'ללא רקע'], ['paper', 'עיתון'], ['night', 'יום/לילה'], ['neu', 'Neu'], ['liquid', 'זכוכית נוזלית'], ['album', 'אלבום מדבקות'], ['line', 'הקו האדום'], ['tifo', 'תפאורה'], ['air', 'שידור'], ['prime', 'פריים טיים'], ['three', 'שלשה'], ['mono', 'רק אדום'], ['studio', 'סטודיו'], ['replay', 'שידור חוזר']].map(([k, l]) => html`<button key=${k} class=${'chip' + (ds === k ? ' on' : '')} aria-pressed=${ds === k} onClick=${() => { setDs(k); setDesign(k); }}>${l}</button>`)}</div>
      <div class="t-xs mu">${DESC[ds] || (ds === 'flat' ? 'רקע חלק בלי הפסים המונפשים. הכותרת וסרגל הניווט נשארים מטושטשים.' : 'העיצוב המקורי של האפליקציה: זכוכית מעל הרקע האדום המונפש.')}</div>
      ${ds === 'neu' ? html`<label class="neu-light"><span class="t-s b">כיוון האור</span><input type="range" dir="ltr" min="225" max="495" step="5" value=${lt} style=${{ '--p': (lt - 225) / 2.7 + '%' }} onInput=${e => { const v = +e.target.value; setLt(v); setLight(v); }}/></label>` : null}</section>
    <section class="glass r-lg pad stack-s"><div class="row" style=${{ gap: 12 }}><img src="icons/club-logo.png" alt="" style=${{ width: 44, height: 44 }}/><div><h2 class="sec-t" style=${{ margin: 0 }}>על האפליקציה</h2><span class="unofficial">לא רשמית</span></div></div>
      <p class="t-s mu" style=${{ margin: 0 }}>אפליקציית אוהדים לא רשמית של הפועל ירושלים בכדורסל: לוח המשחקים והתוצאות, משחקים בלייב עם סטטיסטיקה ומהלך המשחק, הטבלאות והבראקטים, הסגל, החדשות והתקצירים, התראות על המשחקים, וגישה לכרטיסים, לחנות ולמנוי – הכל במקום אחד. האפליקציה לא שייכת למועדון ולא פועלת מטעמו.</p><p class="t-s mu" style=${{ margin: 0 }}><span>נדב רובינסון</span> ©</p></section>
    <section class="glass r-lg pad stack-s"><div><h2 class="sec-t" style=${{ margin: 0 }}>עדכוני אפליקציה</h2><button onClick=${tapVersion} class="t-s mu" style=${{ display: 'block', textAlign: 'right', userSelect: 'none', WebkitUserSelect: 'none', padding: '2px 0' }}>גרסה מותקנת: <span class="num">${VERSION_LABEL()}</span></button></div>
      ${NATIVE ? html`<${Fragment}>
        <button onClick=${check} class="btn btn-red press" style=${{ width: '100%' }}><${Icon} n="sync" s=${17}/>חיפוש עדכונים</button>${chk ? html`<div class="t-xs mu">${chk}</div>` : null}
        <div class="t-xs mu">האפליקציה בודקת עדכונים בכל פתיחה. כשיש גרסה חדשה צריך לעדכן כדי להמשיך.</div><//>` : html`<div class="t-xs mu">בגרסת הדפדפן האפליקציה מתעדכנת לבד.</div>`}</section>
  </div><//>`;
}
