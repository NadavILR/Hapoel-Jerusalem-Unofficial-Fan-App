/* לוח המשחקים: הבאים / הקודמים, סינון לפי מפעל. אריח תאריך אדום – בית, דיו – חוץ */
import { venueName } from '../core/i18n.js';
import { html, useState, useLayoutEffect, Fragment, cx } from '../ui/html.js';
import { Icon } from '../ui/icons.js';
import { useApp, Crest, Seg, Chips, HeaderSlot, Empty, ExtLink, Src } from '../ui/kit.js';
import { COMPS, CN, LINKS } from '../data/constants.js';
import { DB, compLabel, won } from '../data/store.js';
import { useView, ViewBtn, Calendar } from './looks/cal.js';
import { mark, restore } from '../ui/spot.js';
import { H, fmt, SEASON } from '../core/env.js';

const MEM = { tab: 'up', fl: 'all', at: null };
const isPend = (f, now) => !f.r && f.t < now - 4 * H;
const monthOf = t => fmt.month(t) + ' ' + fmt.dmy(t).slice(-4);
export default function Schedule() {
  const A = useApp(), [tab, setTab0] = useState(MEM.tab), [fl, setFl0] = useState(MEM.fl), [vw, setVw0] = useView(), setVw = k => { setVw0(k); window.scrollTo(0, 0); }, cal = vw === 'cal';
  const setTab = k => { MEM.tab = k; setTab0(k); window.scrollTo(0, 0); }, setFl = k => { MEM.fl = k; setFl0(k); };
  /* חזרה מעמוד משחק: למקום שבו היו ברשימה. כל כניסה אחרת – מראש העמוד */
  useLayoutEffect(() => { const s = MEM.at; MEM.at = null; if (s && A.returning()) return restore(s); }, []);
  const now = Date.now(), comps = Object.keys(COMPS).filter(c => DB.F.some(f => f.c === c));
  /* משחק בלייב מופיע גם בהבאים וגם בתוצאות, עם התוצאה העדכנית */
  const LV = A.live && A.live.status === 'live' && A.live.r ? A.live : null, isLv = f => !!LV && LV.app === f.id;
  const ls = DB.F.filter(f => (isLv(f) || (!f.r && !isPend(f, now)) === (tab === 'up')) && (fl === 'all' || f.c === fl)).sort((a, b) => tab === 'up' ? a.t - b.t : b.t - a.t);
  const cl = DB.F.filter(f => fl === 'all' || f.c === fl).sort((a, b) => a.t - b.t);
  const open = f => { MEM.at = mark(f.id); A.openGame(f); };
  return html`<div>
    <${ViewBtn} view=${vw} setView=${setVw}/><${HeaderSlot}>${cal ? null : html`<div style=${{ paddingBottom: 8 }}><${Seg} items=${[['up', 'המשחקים הבאים'], ['past', 'תוצאות']]} val=${tab} set=${setTab} label="תצוגה"/></div>`}
      <${Chips} items=${[['all', 'הכל'], ...comps.map(k => [k, CN[k] || COMPS[k]])]} val=${fl} set=${setFl} label="מפעל"/><//>
    ${!DB.F.length ? html`<${Empty} title=${'עונת ' + SEASON} sub="לוח המשחקים עוד לא נטען לאפליקציה."><${ExtLink} href=${LINKS.club + '/schedule/'}>לוח המשחקים באתר הרשמי<//><//>` : cal ? cl.length ? html`<${Calendar} ls=${cl} nx=${cl.find(f => !f.r && !isPend(f, now))} lv=${f => isLv(f) ? LV : null} now=${now} open=${open}/>` : null : html`
    <div class="legend sch-lg glass-2 r-full" style=${{ display: 'inline-flex', padding: '4px 12px', marginBottom: 4 }}><span><i class="dt-h"></i>משחק בית</span><span><i class="dt-a"></i>משחק חוץ</span></div>
    ${tab === 'past' ? html`<button onClick=${() => A.go('clips')} class="glass r-md press sx-to"><${Icon} n="play" s=${16}/>תקצירי המשחקים</button>` : null}
    <div key=${tab + fl} class="stack-s stg">${ls.length ? ls.map((f, i) => {
      const mo = monthOf(f.t), newMo = !i || monthOf(ls[i - 1].t) !== mo, w = won(f), pend = isPend(f, now);
      return html`<${Fragment} key=${f.id}>${newMo ? html`<div class="month">${mo}</div>` : null}
        <div data-gid=${f.id} role="button" tabindex="0" onClick=${() => open(f)} onKeyDown=${e => e.key === 'Enter' && open(f)} class="glass lite r-md pad-s row press cv" style=${{ gap: 12, cursor: 'pointer' }}>
          <div class=${cx('dt', f.h ? 'dt-h' : 'dt-a')}><div class="w">${fmt.wd(f.t)}</div><div class="d num">${fmt.day(f.t)}</div><div class="h num">${f.tbd ? 'לא סופי' : fmt.time(f.t)}</div></div>
          <${Crest} n=${f.o} s=${34}/>
          <div class="grow sch-t"><div class="b trunc">${f.o}</div><div class="t-xs mu trunc">${compLabel(f)}</div>${f.v ? html`<div class="t-xs mu row trunc" style=${{ gap: 3 }}><${Icon} n="pin" s=${11}/><span class="trunc">${venueName(f.v)}</span></div>` : null}</div>
          ${isLv(f) ? html`<div class="col shrink0" style=${{ alignItems: 'center', gap: 2 }}><div class="row num" style=${{ gap: 4, fontSize: 17 }}><span class=${cx('pts', f.h ? 'xb' : 'md')}>${f.h ? LV.r[0] : LV.r[1]}</span><span class="mu">–</span><span class=${cx('pts', f.h ? 'md' : 'xb')}>${f.h ? LV.r[1] : LV.r[0]}</span></div><span class="live-pill">לייב</span></div>`
          : f.r ? html`<div class="col shrink0" style=${{ alignItems: 'center', gap: 2 }}><div class="row num" style=${{ gap: 4, fontSize: 17 }}><span class=${f.h ? 'xb' : 'md'}>${f.h ? f.r[0] : f.r[1]}</span><span class="mu">–</span><span class=${f.h ? 'md' : 'xb'}>${f.h ? f.r[1] : f.r[0]}</span></div><span class=${cx('t-xs b', w ? 'res-w' : 'res-l')}>${w ? 'ניצחון' : 'הפסד'}</span></div>`
          : pend ? html`<div class="t-xs mu shrink0" style=${{ textAlign: 'center', lineHeight: 1.25 }}>ממתין<br/>לתוצאה</div>`
          : html`<button onClick=${e => { e.stopPropagation(); A.togRem(f); }} aria-label=${A.rem[f.id] ? 'ביטול תזכורת' : 'תזכורת למשחק'} aria-pressed=${String(!!A.rem[f.id])} class=${cx('icon-btn sm press', A.rem[f.id] ? 'btn-red' : 'btn-ghost')}><${Icon} n=${A.rem[f.id] ? 'bellOn' : 'bell'} s=${17}/></button>`}
        </div><//>`; }) : html`<div class="mu t-s" style=${{ textAlign: 'center', padding: 24 }}>אין משחקים להצגה ${fl === 'all' ? '' : 'ב' + (CN[fl] || COMPS[fl])}</div>`}</div>
    <div style=${{ marginTop: 14 }}><${Src}>לוח המשחקים, התאריכים, השעות והמיקומים: האתר הרשמי של הפועל ירושלים · שמות הקבוצות, הסמלים, המפעלים והשלבים: 365Scores<//></div>`}
  </div>`;
}
