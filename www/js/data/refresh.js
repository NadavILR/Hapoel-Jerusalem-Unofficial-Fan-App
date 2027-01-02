/* רענון: קובץ הנתונים העדכני, ואחריו המקורות החיים (תוצאות, מועדים, טבלאות, בראקטים, חדשות) */
import { NATIVE, VERSION } from '../core/env.js';
import { SITE } from './constants.js';
import { DB, applyData, keepResults, changed, saveSnap, loadSnap, keepNewer, primeShape, dropShape } from './store.js';
import { loadLeague, loadBrackets, loadLabels, loadStreaks } from './s365.js';
import { loadIsrael, BK } from './basket.js';
import { loadEuro } from './euro.js';
import { loadNews } from './media.js';
import { loadClub, loadRoster, loadStaff } from './club.js';

export const status = { loading: false, at: null, live: false };
let running = null;
/* הפתיחה: עוד לפני הציור הראשון יש צורה לשלד – מהעותק האחרון שנשמר. בהתקנה חדשה אין עותק, והצורה נלקחת מקובץ הנתונים שבתוך האפליקציה */
export function prime() {
  if (DB.ok || DB.shape) return; status.loading = true;
  if (!primeShape() && NATIVE) fetch('data.json').then(r => r.json()).then(j => { if (primeShape(j)) changed(); }).catch(() => { });
}
export function refresh() {
  if (running) return running;
  running = (async () => {
    status.loading = true; prime(); changed();
    let fresh = false;
    /* קודם הקובץ העדכני מהרשת; אם אין קליטה – העותק האחרון שנקלט (ולא קובץ הנתונים שהותקן עם האפליקציה, שעלול להיות ישן);
       ורק אם אין עותק כזה – הקובץ שבתוך האפליקציה */
    for (const u of NATIVE ? [SITE + 'data.json'] : ['data.json']) {
      try { const r = await fetch(u + '?t=' + Date.now(), { cache: 'no-store' }); if (r.ok && applyData(await r.json())) { fresh = true; break; } } catch (e) { }
    }
    if (!fresh && !DB.ok) { const sn = loadSnap(VERSION()); if (sn) applyData(sn); }
    if (!fresh && !DB.ok && NATIVE) { try { const r = await fetch('data.json?t=' + Date.now(), { cache: 'no-store' }); if (r.ok) fresh = applyData(await r.json()); } catch (e) { } }
    if (fresh) keepNewer(VERSION());
    /* בזמן הרענון המסכים מציגים שלד: לא מציגים את קובץ הנתונים (שעלול להיות ישן) לפני שהמקורות החיים עדכנו אותו.
       המקורות החיים מקבלים עד 12 שניות, כדי שהשלד לא יישאר אם אחד מהם לא עונה */
    if (DB.ok) {
      const save = () => { keepResults(); try { saveSnap(VERSION()); } catch (e) { } };
      const all = Promise.all([
        /* המועדים: קודם מהמפעלים (יורוקאפ, מנהלת הליגה), ואחריהם מהאתר הרשמי של הפועל. בליגת ווינר המנהלת קובעת את המועד ואת המחזור,
           והשעה מהאתר של הפועל נכנסת רק כשבמנהלת היא עוד לא סופית (leagueTime ב-club.js). בשאר המפעלים האתר של הפועל קובע.
           טבלת ליגת ווינר: מהאתר הרשמי (basket.co.il); 365scores רק כשהאתר לא זמין (בדפדפן) */
        Promise.all([loadEuro().catch(() => 0).then(n => loadStreaks().catch(() => 0).then(() => n)), NATIVE ? loadIsrael().catch(() => 0) : 0])
          .then(async ([a, b]) => a + b + (NATIVE ? await loadClub().catch(() => 0) : 0) + (BK.tbl ? 0 : await loadLeague().catch(() => 0))),
        loadBrackets().catch(() => 0),
        loadNews().then(() => 0).catch(() => 0),
        NATIVE ? loadRoster().catch(() => 0) : 0,
        NATIVE ? loadStaff().catch(() => 0) : 0,
      ]);
      const ok = await Promise.race([new Promise(r => setTimeout(() => r(null), 12000)), all]);
      /* מקור שענה אחרי 12 השניות: מה שהוא הביא מוצג ונשמר כשהוא מגיע */
      if (!ok) all.then(() => { save(); changed(); });
      if (fresh || ok && ok.some(n => n > 0)) status.at = new Date();
      if (fresh || ok && ok.some(n => n > 0)) save(); else keepResults();
    }
    dropShape(); status.live = fresh; status.loading = false; changed();
  })().finally(() => { running = null; });
  return running;
}
/* תוויות המפעל והמחזור – פעם אחת בפתיחה */
export const loadOnce = () => loadLabels().catch(() => 0);
