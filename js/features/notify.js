/* התראות: נוסח זהה לחלק הנייטיב (GameAlerts), תזכורות שעה לפני, והרשאות */
import { NATIVE, plug, H, LS } from '../core/env.js';
import { ME, NGROUP } from '../data/constants.js';
import { compLabel } from '../data/store.js';
import { teamName, teamNameHe, isEn } from '../core/i18n.js';
export const LN = () => plug('LocalNotifications');
/* שמות הקבוצות כמו ב-365Scores, ובאנגלית – כל הנוסח */
const T = v => typeof v === 'string' ? teamName(v) : v, opp = f => teamName(f.o);
export const NT = {
  home: f => f.h ? ME : opp(f), away: f => f.h ? opp(f) : ME, match: f => NT.home(f) + ' מול ' + NT.away(f),
  score: (f, r) => NT.home(f) + ' ' + (f.h ? r[0] : r[1]) + ' - ' + (f.h ? r[1] : r[0]) + ' ' + NT.away(f),
  qt: q => q === 1 ? 'סיום רבע ראשון' : q === 2 ? 'מחצית' : q === 3 ? 'סיום רבע שלישי' : q === 4 ? 'סיום רבע רביעי' : 'סיום הארכה ' + (q - 4),
  hour: f => ({ title: 'יושב סופר את הדקות... עוד שעה מתחילים!!!', l1: compLabel(f), l2: NT.match(f) }),
  start: f => ({ title: 'המשחק התחיל', l1: compLabel(f), l2: NT.match(f) }),
  quarter: (f, r, q) => ({ title: NT.qt(q), l2: NT.score(f, r) }),
  /* התחלת רבע (שני ואילך) / הארכה */
  qs: q => q === 2 ? 'התחלת רבע שני' : q === 3 ? 'התחלת רבע שלישי' : q === 4 ? 'התחלת רבע רביעי' : 'התחלת הארכה ' + (q - 4),
  qstart: (f, r, q) => ({ title: NT.qs(q), l2: NT.score(f, r) }),
  fin: (f, r, ot) => ({ title: (ot ? 'סיום המשחק (לאחר הארכה) - ' : 'סיום המשחק – ') + (r[0] > r[1] ? 'ניצחון' : 'הפסד'), l2: NT.score(f, r) }),
  line: m => m.title + (m.l1 ? ' · ' + m.l1 : '') + ' · ' + m.l2,
  ln: m => ({ title: T(m.title), body: T(m.l2), largeBody: (m.l1 ? T(m.l1) + '\n' : '') + T(m.l2) }),
};
const base = { smallIcon: 'ic_stat_hpj', iconColor: '#D21919', group: NGROUP };
/* התזכורות שעה לפני המשחק: החלק הנייטיב מתזמן אותן ושולח אותן כחלק מההתראה האחת של המשחק. הרשימה מחליפה את הקודמת */
export function syncReminders(list) {
  const P = plug('LiveActivity'), L = LN(); if (!P) return;
  P.reminders({ list: list.filter(f => !f.r && !f.tbd && f.t - H > Date.now()).map(f => ({ t: f.t, comp: compLabel(f), home: f.h ? ME : teamNameHe(f.o), away: f.h ? teamNameHe(f.o) : ME })) }).catch(() => { });
  /* תזכורות שגרסאות קודמות תזמנו בעצמן: מבוטלות, שלא תגיע תזכורת כפולה */
  if (L) L.getPending().then(r => { const n = ((r && r.notifications) || []).map(x => ({ id: x.id })); if (n.length) return L.cancel({ notifications: n }); }).catch(() => { });
}
export const permOf = r => r && r.display === 'granted' ? 'granted' : r && r.display === 'denied' ? 'denied' : 'default';
export function checkPerm() {
  const L = LN(); if (L) return L.checkPermissions().then(permOf).catch(() => 'default');
  return Promise.resolve(typeof Notification !== 'undefined' ? Notification.permission : 'denied');
}
export function askPerm() {
  try {
    const L = LN(); if (L) return L.requestPermissions().then(permOf).catch(() => 'denied');
    if (typeof Notification === 'undefined') return Promise.resolve('denied');
    return Promise.resolve(Notification.requestPermission()).then(p => p || Notification.permission);
  } catch (e) { return Promise.resolve('denied'); }
}
/* התראה במגש של המכשיר */
export function deviceNotify(text, m) {
  try {
    text = T(text); const me = T(ME);
    const L = LN();
    if (L) { L.schedule({ notifications: [{ id: Math.floor(Math.random() * 2e9), ...(m ? NT.ln(m) : { title: me, body: text }), ...base }] }).then(() => { const P = plug('LiveActivity'); if (P && P.group) return P.group(); }).catch(() => { }); return; }
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    const o = { body: text, badge: 'icons/notify-badge.png', lang: isEn() ? 'en' : 'he', dir: isEn() ? 'ltr' : 'rtl', tag: 'hpj-' + Date.now(), data: { url: location.href } };
    const plain = () => { try { new Notification(me, o); } catch (e) { } };
    if ('serviceWorker' in navigator) navigator.serviceWorker.getRegistration().then(r => r || Promise.race([navigator.serviceWorker.ready, new Promise(z => setTimeout(z, 4000))])).then(r => r ? r.showNotification(me, o) : plain()).catch(plain);
    else plain();
  } catch (e) { }
}
export const firedOnce = (k, id) => { const m = LS.get(k, {}); if (m[id]) return false; m[id] = 1; LS.set(k, m); return true; };
export { NATIVE };
