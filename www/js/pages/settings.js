/* הגדרות: שפה, עיצוב, מצב תצוגה (core/theme.js), אנימציית פתיחה (js/opening.js), התראות (שורה שפותחת תפריט נפרד עם כל הגדרות ההתראות), אודות האפליקציה, עדכונים */
import { html, useState, useRef, useEffect, Fragment } from '../ui/html.js';
import { Icon } from '../ui/icons.js';
import { useApp, Seg, Toggle, FullPage, ExtLink } from '../ui/kit.js';
import { COMPS, LINKS } from '../data/constants.js';
import { NATIVE, plug, VERSION_LABEL } from '../core/env.js';
import { LN, askPerm } from '../features/notify.js';
import { channel, setChannel, channelReady } from '../data/updates.js';
import { getDesign, setDesign } from '../core/design.js';
import UpdateTest from './updatetest.js';
import { getTheme, setTheme } from '../core/theme.js';
import { lang, setLang } from '../core/i18n.js';

/* מה מיוחד בכל עיצוב */
const DESC = {
  studio: 'קיר של סטודיו לצילום: השחקנים והתמונות בצבעים המקוריים שלהם, והטקסט על לוחות נקיים.',
  album: 'בכל יום נפתחת חבילה עם שלוש מדבקות של שחקנים ויריבות. מה שיצא נשאר באלבום שלכם.',
};
const Note = ({ children }) => html`<div class="t-xs mu" style=${{ padding: '0 16px 12px', marginTop: -4 }}>${children}</div>`;
export default function Settings({ onClose, subOpen, setSub }) {
  const A = useApp(), pf = A.pf, sp = (k, v) => A.setPf({ ...pf, [k]: v }), on = pf.on !== 0 && A.perm === 'granted', [chk, setChk] = useState(''), [ds, setDs] = useState(getDesign), [ch, setCh] = useState(channel), [th, setTh] = useState(getTheme), [opn, setOpn] = useState(() => window.hpjOpening.enabled);
  useEffect(() => { channelReady().then(() => setCh(channel())); }, []);
  /* גרסאות בטא: מופעלות ומבוטלות רק ב-7 לחיצות מהירות על מספר הגרסה (כמו "אפשרויות מפתחים" באנדרואיד) */
  const taps = useRef([]), [tst, setTst] = useState(false), tt = useRef([]);
  /* 3 לחיצות על הכותרת "עדכוני אפליקציה": בדיקה של מסך העדכון */
  const tapTest = () => { const t = Date.now(); tt.current = tt.current.filter(x => t - x < 700).concat(t); if (tt.current.length < 3) return; tt.current = []; setTst(true); };
  const tapVersion = () => {
    if (!NATIVE) return;
    const t = Date.now(); taps.current = taps.current.filter(x => t - x < 1500).concat(t); const n = taps.current.length;
    if (n >= 7) {
      taps.current = []; const on = ch < 1;
      setChannel(on ? 1 : 0); setCh(on ? 1 : 0); A.toast(on ? 'גרסאות בטא הופעלו' : 'גרסאות בטא בוטלו – יוצעו רק גרסאות רשמיות'); check();
    } else if (n >= 3) A.toast('עוד ' + (7 - n) + (7 - n === 1 ? ' לחיצה' : ' לחיצות') + (ch >= 1 ? ' לביטול גרסאות בטא' : ' לגרסאות בטא'));
  };
  const toggle = () => {
    if (on) { A.setPf({ ...pf, on: 0 }); A.toast('ההתראות כובו'); return; }
    if (typeof Notification === 'undefined' && !LN()) { A.toast('המכשיר או הדפדפן לא תומכים בהתראות'); return; }
    askPerm().then(p => { A.setPerm(p); if (p === 'granted') { A.setPf({ ...pf, on: 1 }); setTimeout(() => A.notify('ההתראות הופעלו – עדכונים יופיעו גם במגש ההתראות של המכשיר'), 80); } else A.toast('ההרשאה להתראות לא אושרה – אפשר לאשר אותה בהגדרות המכשיר'); });
  };
  const check = () => { setChk('בודק אם יש גרסה חדשה…'); A.checkUpdate().then(r => setChk(r === 'new' ? '' : r === 'none' ? 'האפליקציה מעודכנת לגרסה האחרונה' : 'לא ניתן לבדוק כרגע. נסו שוב בעוד כמה דקות')); };
  /* תפריט ההתראות נפתח מעל ההגדרות, ו"חזור" מחזיר אליהן */
  const Notif = () => html`<${FullPage} title="התראות" onClose=${() => setSub(false)}><div class="stack set">
    <section class="glass r-lg" style=${{ overflow: 'hidden' }}>
      <${Toggle} on=${on} set=${toggle} label="הצגת התראות" sub=${on ? 'יופיעו גם במגש ההתראות של המכשיר' : A.perm === 'denied' ? 'חסומות בהגדרות המכשיר' : 'הפעילו כדי לקבל תזכורות ועדכוני תוצאות'}/>
      ${!on && A.perm === 'denied' && NATIVE ? html`<div class="pad-x" style=${{ paddingBottom: 14 }}><button onClick=${() => { const P = plug('LiveActivity'); P && P.openNotifSettings ? P.openNotifSettings().catch(() => { }) : A.toast('אפשר לאשר התראות בהגדרות המכשיר › אפליקציות'); }} class="btn btn-red press" style=${{ width: '100%' }}>לפתיחת הגדרות ההתראות במכשיר</button></div>` : null}
    </section>
    <div class=${'stack nt-o' + (on ? '' : ' dis')} inert=${on ? undefined : ''}>
      <section class="glass r-lg pad stack-s"><h2 class="sec-t" style=${{ margin: 0 }}>מפעלים לקבלת התראות</h2>
        <div class="ckb" role="group" aria-label="מפעלים לקבלת התראות">${Object.entries(COMPS).map(([k, l]) => html`<button key=${k} class="press" role="checkbox" aria-checked=${String(!!pf.comps[k])} onClick=${() => sp('comps', { ...pf.comps, [k]: +!pf.comps[k] })}><i><${Icon} n="check" s=${16} w=${3.2}/></i><span>${l}</span></button>`)}</div></section>
      <section class="glass r-lg" style=${{ overflow: 'hidden' }}>
        <${Toggle} on=${pf.hour} set=${v => sp('hour', +v)} label="תזכורת שעה לפני המשחק"/>
        <${Toggle} on=${pf.quarter} set=${v => sp('quarter', +v)} label="כל תחילת/סיום רבע וסיום המשחק"/>
        ${NATIVE ? html`<${Fragment}>
          <${Toggle} on=${pf.sched} set=${v => sp('sched', +v)} label="משחק חדש או שינוי במועד של משחק"/>
          <${Toggle} on=${pf.live !== 0} set=${v => sp('live', v ? 1 : 0)} label="תוצאה חיה במסך ההתראות"/>
          <${Toggle} on=${pf.bg === 1 && pf.live !== 0} disabled=${pf.live === 0} set=${v => { sp('bg', v ? 1 : 0); const P = plug('LiveActivity'); if (v && P && P.background) P.background({ ask: true }).catch(() => { }); }} label="פעילות האפליקציה ברקע"/>
          <${Note}>${pf.live === 0 ? 'זמין כשהתוצאה החיה מופעלת.' : 'התוצאה החיה ממשיכה להתעדכן גם כשהאפליקציה סגורה לגמרי. אנדרואיד ישאל אם לאפשר פעולה בלי חיסכון בסוללה – כדאי לאשר.'}<//><//>` : null}
      </section></div>
  </div><//>`;
  return html`<${Fragment}><${FullPage} title="הגדרות" onClose=${onClose}><div class="stack set">
    <section class="glass r-lg pad stack-s"><h2 class="sec-t" style=${{ margin: 0 }}>שפה</h2>
      <${Seg} items=${[['he', 'עברית'], ['en', 'English']]} val=${lang()} set=${k => { if (k !== lang()) setLang(k); }} label="שפה"/></section>
    <section class="glass r-lg pad stack-s"><h2 class="sec-t" style=${{ margin: 0 }}>עיצוב</h2>
      <div class="pick" role="group" aria-label="עיצוב האפליקציה">${[['studio', 'ברירת מחדל - סטודיו'], ['album', 'אלבום מדבקות'], ['classic', 'קלאסי - העיצוב המקורי'], ['flat', 'קלאסי - ללא רקע']].map(([k, l]) => html`<button key=${k} class=${'chip' + (ds === k ? ' on' : '')} aria-pressed=${ds === k} onClick=${() => { setDs(k); setDesign(k); }}>${l}</button>`)}</div>
      <div class="t-xs mu">${DESC[ds] || (ds === 'flat' ? 'רקע חלק בלי הפסים המונפשים. הכותרת וסרגל הניווט נשארים מטושטשים.' : 'העיצוב המקורי של האפליקציה: זכוכית מעל הרקע האדום המונפש.')}</div></section>
    <section class="glass r-lg pad stack-s"><h2 class="sec-t" style=${{ margin: 0 }}>מצב תצוגה</h2>
      <${Seg} items=${[['auto', 'לפי המכשיר'], ['light', 'בהיר'], ['dark', 'כהה']]} val=${th} set=${k => { setTh(k); setTheme(k); }} label="מצב תצוגה"/></section>
    <section class="glass r-lg" style=${{ overflow: 'hidden' }}><${Toggle} on=${opn} set=${v => { window.hpjOpening.set(v); setOpn(v); }} label=${html`<span class="sec-t">אנימציית פתיחה</span>`} sub="סמל המועדון מסתובב בכל פתיחה של האפליקציה. נגיעה במסך מדלגת"/></section>
    <section class="glass r-lg nt-r" style=${{ overflow: 'hidden' }}><div class="li"><button class="grow nt-g press" onClick=${() => setSub(true)} aria-haspopup="dialog"><span class="grow"><span class="sec-t" style=${{ display: 'block' }}>התראות</span><span class="li-s" style=${{ display: 'block' }}>${on ? 'מופעלות' : A.perm === 'denied' ? 'חסומות בהגדרות המכשיר' : 'כבויות'}</span></span><${Icon} n="fwd" s=${20}/></button><i class="nt-l" aria-hidden="true"></i>
      <button class="nt-t" role="switch" aria-checked=${String(on)} aria-label="התראות" onClick=${toggle}><span class="tg" aria-checked=${String(on)}></span></button></div></section>
    <section class="glass r-lg pad stack-s"><div class="row" style=${{ gap: 12 }}><img src="icons/club-logo.png" alt="" style=${{ width: 44, height: 44 }}/><div><h2 class="sec-t" style=${{ margin: 0 }}>אודות האפליקציה</h2><span class="unofficial">לא רשמית</span></div></div>
      <p class="t-s mu" style=${{ margin: 0 }}>אפליקציית אוהדים לא רשמית של הפועל ירושלים בכדורסל: לוח המשחקים והתוצאות, משחקים בלייב עם סטטיסטיקה ומהלך המשחק, הטבלאות והבראקטים, הסגל, החדשות והתקצירים, התראות על המשחקים, וגישה לכרטיסים, לחנות ולמנוי – הכל במקום אחד. האפליקציה לא שייכת למועדון ולא פועלת מטעמו.</p><p class="t-s mu" style=${{ margin: 0 }}><span>נדב רובינסון</span> ©</p><${ExtLink} href=${LINKS.club} cls="btn ln">לאתר הרשמי של המועדון<//></section>
    <section class="glass r-lg pad stack-s"><div><h2 class="sec-t" style=${{ margin: 0, userSelect: 'none', WebkitUserSelect: 'none' }} onClick=${tapTest}>עדכוני אפליקציה</h2><button onClick=${tapVersion} class="t-s mu" style=${{ display: 'block', textAlign: 'right', userSelect: 'none', WebkitUserSelect: 'none', padding: '2px 0' }}>גרסה מותקנת: <span class="num">${VERSION_LABEL()}</span></button></div>
      ${NATIVE ? html`<${Fragment}>
        <button onClick=${check} class="btn btn-red press" style=${{ width: '100%' }}><${Icon} n="sync" s=${17}/>חיפוש עדכונים</button>${chk ? html`<div class="t-xs mu">${chk}</div>` : null}
        <div class="t-xs mu">האפליקציה בודקת עדכונים בכל פתיחה. כשיש גרסה חדשה צריך לעדכן כדי להמשיך.</div><//>` : html`<div class="t-xs mu">בגרסת הדפדפן האפליקציה מתעדכנת לבד.</div>`}</section>
  </div><//>${subOpen ? Notif() : null}${tst ? html`<${UpdateTest} onClose=${() => setTst(false)}/>` : null}<//>`;
}
