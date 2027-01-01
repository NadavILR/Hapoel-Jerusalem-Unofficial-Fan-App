/* בדיקת מסך העדכון בלי לחכות לגרסה חדשה (הגדרות › 3 לחיצות על "עדכוני אפליקציה"). המסך הוא המסך האמיתי (updategate.js) עם הערות
   הגרסה האמיתיות; הכפתור מדמה הורדה, ורק "הורדה והתקנה אמיתית" מורידה ומתקינה מחדש את הגרסה שכבר מותקנת */
import { html, useState, useEffect, useRef, portal } from '../ui/html.js';
import { Icon } from '../ui/icons.js';
import { VIDC, Seg } from '../ui/kit.js';
import { NATIVE, VERSION } from '../core/env.js';
import { getDesign, showDesign } from '../core/design.js';
import { isDark } from '../core/theme.js';
import { releaseFor, channel, vcmp } from '../data/updates.js';
import UpdateGate from './updategate.js';
const ST = [['', 'מסך רגיל'], ['dl', 'באמצע הורדה'], ['inst', 'אחרי ההורדה'], ['perm', 'בקשת הרשאה'], ['stop', 'ההתקנה בוטלה'], ['block', 'חסום להתקנה'], ['full', 'אין מקום'], ['err', 'ההורדה נכשלה'], ['bad', 'ההתקנה נכשלה']];
const DS = [['studio', 'סטודיו'], ['album', 'אלבום מדבקות'], ['classic', 'קלאסי'], ['flat', 'ללא רקע']];
const next = v => { const [a, b] = String(v || '1.0').split('.').map(Number); return a + '.' + ((b || 0) + 1); };
export default function UpdateTest({ onClose }) {
  const [open, setOpen] = useState(true), [ds, setDs] = useState(getDesign), [dk, setDk] = useState(isDark() ? 'dark' : 'light'), [kind, setKind] = useState(channel() ? 'beta' : 'off'), [rel, setRel] = useState({}), [t, setT] = useState({ st: '', n: 0 }), cl = useRef(null);
  const dark = d => document.documentElement.classList.toggle('dark', d);
  cl.current = onClose;
  useEffect(() => { const f = () => open ? cl.current() : setOpen(true); VIDC.close = f; return () => { if (VIDC.close === f) VIDC.close = null; }; }, [open]);
  useEffect(() => () => { showDesign(getDesign()); dark(isDark()); }, []);
  useEffect(() => { if (rel[kind]) return; let on = true; releaseFor(kind === 'beta').catch(() => null).then(r => on && setRel(x => ({ ...x, [kind]: r || { v: VERSION(), url: '', fail: 1, notes: ['אין חיבור, ולכן זו רשימה לדוגמה.', 'שורה שנייה, כדי לראות את הרווחים ברשימה.'], notesEn: ['No connection, so this is a sample list.', 'A second line, to see the spacing of the list.'] } }))); return () => { on = false; }; }, [kind]);
  const r = rel[kind], go = (st, real) => { setT(x => ({ st, real, n: x.n + 1 })); setOpen(false); }, can = NATIVE && r && r.url && vcmp(r.v, VERSION()) === 0;
  const u = r && { ...r, v: t.real ? r.v : next(vcmp(r.v, VERSION() || '0') > 0 ? r.v : VERSION() || r.v) };
  return html`${u ? html`<${UpdateGate} key=${kind + ds} u=${u} design=${ds} test=${t}/>` : null}${portal(open ? html`<div class="ut" role="dialog" aria-modal="true" aria-label="בדיקת מסך העדכון"><div class="ut-b" onClick=${() => u && setOpen(false)}></div><div class="ut-p">
      <header><h2>בדיקת מסך העדכון</h2><button class="icon-btn press" onClick=${onClose} aria-label="סגירה"><${Icon} n="x" s=${22}/></button></header>
      <h3>עיצוב</h3><div class="ut-g">${DS.map(([k, l]) => html`<button key=${k} class=${'chip' + (ds === k ? ' on' : '')} aria-pressed=${ds === k} onClick=${() => { setDs(k); showDesign(k); }}>${l}</button>`)}</div>
      <h3>מצב תצוגה</h3><${Seg} items=${[['light', 'בהיר'], ['dark', 'כהה']]} val=${dk} set=${k => { setDk(k); dark(k === 'dark'); }} label="מצב תצוגה"/>
      <h3>סוג הגרסה</h3><${Seg} items=${[['beta', 'בטא'], ['off', 'רשמית']]} val=${kind} set=${setKind} label="סוג הגרסה"/>
      <h3>מה להציג</h3><div class="ut-g">${ST.map(([k, l]) => html`<button key=${k} class="chip" disabled=${!u} onClick=${() => go(k)}>${l}</button>`)}</div>
      ${can ? html`<button class="btn press" onClick=${() => go('', true)}>הורדה והתקנה אמיתית</button><p>מורידה שוב את הגרסה המותקנת ופותחת את מסך ההתקנה של אנדרואיד. אפשר לבטל שם, והנתונים נשמרים.</p>` : null}
    </div></div>` : html`<button class="ut-o press" onClick=${() => setOpen(true)}>בדיקה</button>`)}`;
}
