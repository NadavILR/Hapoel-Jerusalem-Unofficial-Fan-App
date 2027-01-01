/* מסך עדכון חובה: גרסה חדשה – הורדה והתקנה מתוך האפליקציה. המראה ב-css/gate.css: לכל עיצוב ראש משלו (HEAD), והתקדמות ההורדה
   (‎--p, מ-0 עד 1) היא חלק ממנו. בדיקה בלי עדכון אמיתי: pages/updatetest.js */
import { html, useState, useEffect, useRef, portal, cx } from '../ui/html.js';
import { Icon } from '../ui/icons.js';
import { isEn } from '../core/i18n.js';
import { plug, VERSION_LABEL, verLabel } from '../core/env.js';
import { getDesign } from '../core/design.js';
import { DB } from '../data/store.js';
import { cutOf } from '../data/media.js';
import { useLock } from '../ui/kit.js';
const MSG = { stop: 'ההתקנה לא הושלמה. לחצו שוב "עדכון עכשיו", ובמסך שנפתח לחצו "עדכון"', block: 'המכשיר חסם את ההתקנה. בדקו בהגדרות האבטחה של הטלפון שמותר להתקין אפליקציות מהמקור הזה, ולחצו שוב', full: 'אין מספיק מקום פנוי במכשיר. פנו מקום ולחצו שוב', bad: 'ההתקנה נכשלה. לחצו שוב, או הורידו את העדכון דרך הדפדפן ופתחו את הקובץ' };
/* שחקן אחר בכל גרסה */
const cutFor = v => { const l = DB.PL.map(cutOf).filter(Boolean); return l.length ? l[String(v).split('.').reduce((s, x) => s * 7 + +x, 0) % l.length] : 'cut/26038.webp'; };
const New = ({ beta }) => beta ? html`<span>חדשה · בטא</span>` : html`<span>חדשה</span>`;
/* ug-k: הגרסה החדשה בגדול. כשהיא יוצאת מהמסך, פס הגרסאות יורד מהכותרת */
const HEAD = {
  /* כמו מסך הבית: שחקן על הקיר, ומתחתיו מספר ענק שמתמלא באדום */
  studio: ({ v, beta, old }) => html`<section class="ug-h su"><img class="pl" src=${cutFor(v)} alt=""/><div class="pn"><b class="vn num ug-k">${v}</b><div class="ti"><span class="a">${beta ? 'בטא' : 'חדשה'}</span><span class="b"><i>מותקנת</i><b class="num">${old}</b></span></div></div></section>`,
  /* חבילה פתוחה, והמדבקה של הגרסה החדשה יוצאת ממנה עם ההורדה */
  album: ({ v, beta, old }) => html`<section class="ug-h al-u"><div class="pk"><i class="bk"></i><div class="sk ug-k"><strong class="num">${v}</strong><b><${New} beta=${beta}/></b></div><div class="fr"><img src="icons/club-logo.png" alt=""/></div></div><p><span>הגרסה המותקנת:</span> <b class="num">${old}</b></p></section>`,
  /* כמו מדף התארים בעמוד המועדון: הכדור מתגלגל על המדף מהגרסה המותקנת אל החדשה */
  classic: ({ v, beta, old }) => html`<section class="ug-h glass-red cl"><div class="sf"><i></i></div><div class="vs"><div><b class="num">${old}</b><span>מותקנת</span></div><div class="ug-k"><b class="num">${v}</b><${New} beta=${beta}/></div></div></section>`,
  /* כרטיס אחד ומספר אחד: בהורדה הכרטיס מתמלא באדום */
  flat: ({ v, beta, old }) => html`<section class="ug-h fl"><${New} beta=${beta}/><b class="vn num ug-k">${v}</b><p><span>הגרסה המותקנת:</span> <b class="num">${old}</b></p></section>`,
};
/* הפס שיורד מהכותרת כשגוללים, באותו עיצוב של פס התוצאה בעמוד המשחק: המותקנת, אחוז ההורדה, החדשה */
const Strip = ({ v, old, p }) => html`<div class=${cx('hs ug-s', p != null && 'lv')} style=${{ '--p': (p || 0) + '%' }}><div class="hs-t ls"><i>מותקנת</i><b class="num">${old}</b></div><div class="hs-m">${p == null ? html`<${Icon} n="fwd" s=${22}/>` : html`<b class="num ltr">${p}%</b><u aria-hidden="true"><em><s style=${{ width: p + '%' }}></s></em></u>`}</div><div class="hs-t me"><i>חדשה</i><b class="num">${v}</b></div></div>`;
/* test: מסך הבדיקה. st0 – המצב שמוצג, run – מה שקורה בלחיצה במקום ההורדה, design – העיצוב שמוצג */
export default function UpdateGate({ u, test, design }) {
  useLock();
  const [st, setSt] = useState(''), [why, setWhy] = useState(''), [p, setP] = useState(-1), notes = ((isEn() && (u.notesEn || []).length ? u.notesEn : u.notes) || []).filter(Boolean), busy = st === 'dl';
  /* אם אנדרואיד ביקש קודם אישור להתקנה ממקור זה: כשחוזרים מהגדרות המכשיר, ההורדה וההתקנה ממשיכות לבד – בלי לחיצה נוספת */
  const runR = useRef(null);
  useEffect(() => { const v = () => { if (document.visibilityState !== 'visible' || st !== 'perm' || !runR.current || (test && !test.real)) return; const U = plug('Updater'); if (U) U.canInstall().then(c => { if (c && c.allowed) runR.current(); }).catch(() => { }); }; document.addEventListener('visibilitychange', v); return () => document.removeEventListener('visibilitychange', v); }, [st]);
  /* מסך ההתקנה של אנדרואיד נסגר בלי שהעדכון הותקן: אומרים למה. הקובץ כבר במכשיר, ולחיצה נוספת לא מורידה שוב */
  useEffect(() => { const U = plug('Updater'); if (!U || !U.addListener) return; let h, off = false; Promise.resolve(U.addListener('install', e => { setWhy(String((e && e.why) || '').slice(0, 120)); setSt(e && e.status === 3 ? 'stop' : e && e.status === 2 ? 'block' : e && e.status === 6 ? 'full' : 'bad'); })).then(x => { h = x; if (off && h && h.remove) h.remove(); }).catch(() => { }); return () => { off = true; if (h && h.remove) h.remove(); }; }, []);
  const lock = useRef(false);
  useEffect(() => { if (test && test.st != null) { setSt(test.st); setP(test.st === 'dl' ? 64 : -1); setWhy(test.st === 'err' ? 'timeout' : test.st === 'bad' ? 'INSTALL_FAILED' : ''); } }, [test && test.n]);
  const run = async () => { if (lock.current) return; lock.current = true; try { await load(); } finally { lock.current = false; } };
  const load = async () => {
    if (test && !test.real) { setSt('dl'); setWhy(''); for (let i = 0; i <= 100; i += 2) { setP(i); await new Promise(r => setTimeout(r, 70)); } setSt('inst'); return; }
    const U = plug('Updater'); if (!U) { if (!test) location.href = u.url; return; }
    try { const c = await U.canInstall(); if (!c || !c.allowed) { setSt('perm'); await U.openInstallSettings(); return; } } catch (e) { }
    if (st === 'dl') return;
    setSt('dl'); setWhy(''); setP(0); let h = null; try { h = await U.addListener('progress', e => setP(Math.round((e && e.p) || 0))); } catch (e) { }
    try { await U.downloadAndInstall({ url: u.url, same: !!test }); setSt('inst'); } catch (e) { setWhy(String((e && e.message) || e || '').replace(/^download failed:\s*/, '').slice(0, 120)); setSt('err'); } finally { try { h && h.remove && Promise.resolve(h.remove()).catch(() => { }); } catch (e) { } }
  };
  runR.current = run;
  const o = VERSION_LABEL().split(' ')[0], k = design || getDesign(), D = HEAD[k], g = useRef(null), [dock, setDock] = useState(false), pc = st === 'dl' ? Math.max(0, p) : st === 'inst' ? 100 : null;
  const look = () => { const e = g.current, n = e && e.querySelector('.ug-k'), h = e && e.querySelector('#hd'); if (n && h) setDock(n.getBoundingClientRect().bottom < h.getBoundingClientRect().bottom + 12); };
  useEffect(look, [k]);
  return portal(html`<div ref=${g} onScroll=${look} class=${cx('gate fade-in', 'st-' + (st || 'idle'))} role="dialog" aria-modal="true" aria-label="עדכון חדש זמין" style=${{ '--p': st === 'dl' ? Math.max(0, p) / 100 : st === 'inst' ? 1 : 0 }}><div class="full-bg"></div><div class="ug-w">
    <div class="ug-t"><header id="hd" class="bar"><div class="wrap"><div class="hd-in"><span class="lg"><img src="icons/club-logo.png" alt="הפועל ירושלים" class="logo"/></span><div class="grow"><h1 class="ttl">עדכון חדש זמין</h1><div class="sub">כדי להמשיך להשתמש באפליקציה צריך לעדכן</div></div>${test && test.open ? html`<button class="icon-btn press ut-o" onClick=${test.open} aria-label="בדיקת מסך העדכון"><${Icon} n="cog" s=${22}/></button>` : null}</div></div></header>
      <div class=${cx('ug-d', dock && 'on')} aria-hidden=${dock ? undefined : 'true'}><div class="bar"><${Strip} v=${u.v} old=${o} p=${pc}/></div></div></div>
    <${D} v=${u.v} beta=${!!u.pre} old=${o}/>
    ${notes.length ? html`<section class="ug-n glass r-lg"><h2 class="sec-t">מה חדש</h2>${notes.map((n, i) => n.h ? html`<h3 key=${i}>${n.h}</h3>` : html`<p key=${i}>${n}</p>`)}</section>` : null}
    <div class="ug-f bar">
      ${st === 'perm' ? html`<p class="m">אשרו בהגדרות שנפתחו "התרת התקנה ממקור זה", חזרו לכאן ולחצו שוב "עדכון עכשיו"</p>` : null}
      ${st === 'inst' ? html`<p class="m">במסך ההתקנה שנפתח לחצו "עדכון". אם הוא לא נפתח, לחצו שוב</p>` : null}
      ${MSG[st] ? html`<p class="m bad">${MSG[st]}${st === 'bad' && why ? html` <span class="num" dir="ltr">(${why})</span>` : null}</p>` : null}
      ${st === 'err' ? html`<p class="m bad">ההורדה נכשלה${why ? html` <span class="num" dir="ltr">(${why})</span>` : null}. נסו שוב, או הורידו את העדכון דרך הדפדפן ופתחו את הקובץ</p>` : null}
      ${st === 'err' || st === 'bad' ? html`<a href=${u.url} target="_blank" rel="noopener noreferrer" onClick=${e => { if (test) { e.preventDefault(); return; } const U = plug('Updater'); if (U && U.openBrowser) { e.preventDefault(); U.openBrowser({ url: u.url }).catch(() => { }); } }} class="btn press"><${Icon} n="ext" s=${16}/>הורדה דרך הדפדפן</a>` : null}
      <button disabled=${busy} onClick=${run} class="btn btn-red press go">${busy ? html`<span>מוריד את העדכון</span><span class="num">${Math.max(0, p)}%</span>` : html`<${Icon} n="down" s=${18}/>עדכון עכשיו`}</button>
    </div></div></div>`);
}
