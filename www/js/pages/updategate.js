/* מסך עדכון חובה: גרסה חדשה – הורדה והתקנה מתוך האפליקציה. המראה ב-css/gate.css: לכל עיצוב ראש משלו (HEAD), והתקדמות ההורדה
   (‎--p, מ-0 עד 1) היא חלק ממנו. בדיקה בלי עדכון אמיתי: pages/updatetest.js */
import { html, useState, useEffect, useLayoutEffect, useRef, portal, cx } from '../ui/html.js';
import { Icon } from '../ui/icons.js';
import { isEn } from '../core/i18n.js';
import { plug, VERSION_LABEL, verLabel } from '../core/env.js';
import { getDesign } from '../core/design.js';
import { DB } from '../data/store.js';
import { cutOf } from '../data/media.js';
import { useLock } from '../ui/kit.js';
const MSG = { stop: 'ההתקנה לא הושלמה. לחצו שוב "עדכון עכשיו", ובמסך שנפתח לחצו "עדכון"', block: 'המכשיר חסם את ההתקנה. בדקו בהגדרות האבטחה של הטלפון שמותר להתקין אפליקציות מהמקור הזה, ולחצו שוב', full: 'אין מספיק מקום פנוי במכשיר. פנו מקום ולחצו שוב', bad: 'ההתקנה נכשלה. לחצו שוב, או הורידו את העדכון דרך הדפדפן ופתחו את הקובץ' };
const T = 'עדכון חדש זמין', MUST = 'כדי להמשיך להשתמש באפליקציה צריך לעדכן';
/* שחקן אחר בכל גרסה */
const cutFor = v => { const l = DB.PL.map(cutOf).filter(Boolean); return l.length ? l[String(v).split('.').reduce((s, x) => s * 7 + +x, 0) % l.length] : 'cut/26038.webp'; };
const HEAD = {
  /* השחקן עומד לפני הקיר, ומספר הגרסה על הקיר לידו מתמלא באדום */
  studio: ({ v, beta, old }) => html`<header class="ug-h su"><i class="gd"></i><img class="pl" src=${cutFor(v)} alt=""/><div class="vn num" data-k="s">${v}</div>${beta ? html`<i class="bt" data-k="e">בטא</i>` : null}<div class="pn"><h1 data-k="t">${T}</h1><p>${MUST}</p><p class="nw">הגרסה המותקנת: <b class="num">${old}</b></p></div></header>`,
  /* המדבקה החסרה: ליד הגרסה שכבר באלבום יש מקום ריק, והגרסה החדשה נדבקת בו */
  album: ({ v, beta, old }) => html`<header class="ug-h al-u"><div class="bd"><h1 data-k="t">${T}</h1></div><div class="pg"><div class="sl"><div class="sk1"><strong class="num">${old.split(' ')[0]}</strong><b>מותקנת</b></div></div><div class="sl em" data-k="e"><div class="sk1 nw"><strong class="num">${v}</strong><b>${beta ? html`חדשה · בטא` : 'חדשה'}</b></div></div></div><p>${MUST}</p></header>`,
  /* כרטיס המשחק: הגרסאות כמו תוצאה, וטבעת ההורדה סביב הסמל */
  classic: ({ v, beta, old }) => html`<header class="ug-h cl"><i class="gd glass-red"></i><div class="rg" data-k="s"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47"/><circle cx="50" cy="50" r="47" pathLength="1" class="on"/></svg><img src="icons/club-logo.png" alt="הפועל ירושלים"/></div><h1 data-k="t">${T}</h1><div class="vs"><div><b class="num">${old.split(' ')[0]}</b><i>מותקנת</i></div><${Icon} n="fwd" s=${22}/><div><b class="num" data-k="e">${v}</b><i>${beta ? html`חדשה · בטא` : 'חדשה'}</i></div></div><p>${MUST}</p></header>`,
  /* אותיות בלבד, וקו אחד מהגרסה המותקנת אל החדשה */
  flat: ({ v, beta, old }) => html`<header class="ug-h fl"><i class="gd"></i><img data-k="s" src="icons/club-logo.png" alt="הפועל ירושלים"/><h1 data-k="t">${T}</h1><p>${MUST}</p><div class="tr"><b class="num">${old.split(' ')[0]}</b><span><i></i></span><b class="num n" data-k="e">${v}</b></div><div class="tl"><span>מותקנת</span><span>${beta ? html`חדשה · בטא` : 'חדשה'}</span></div></header>`,
};
/* הראש מתכווץ עם הגלילה לפס קצר. הוא נשאר בגובהו המלא בתוך העמוד (כך שהרשימה לא קופצת), והחלק שנראה ממנו מתקצר בדיוק במידת הגלילה:
   --s הגלילה בפיקסלים, --c מ-0 (מלא) עד 1 (פס). מה שנשאר בפס מסומן data-k: s בתחילת השורה, t הכותרת, e בסופה; כל השאר נעלם ב-CSS.
   [גובה הפס בלי שורת המצב, גובה s, גודל האותיות בכותרת, גובה e, שוליים]. גובה הפס המלא הוא ה-min-height של הראש */
const BAR = { studio: [64, 44, 27, 26, 14], album: [72, 0, 23, 54, 0], classic: [72, 52, 20, 30, 12], flat: [64, 42, 21, 30, 0] };
function useShrink(ref, k) {
  useLayoutEffect(() => {
    const g = ref.current, hd = g && g.querySelector('.ug-h'); if (!hd) return;
    const [bar, hs, ft, he, pad] = BAR[k], K = [...hd.querySelectorAll('[data-k]')]; let M = [], room = 0;
    /* הגודל והצד מסתיימים מוקדם (q) והגובה עם הגלילה, כדי שהסמל והמספר לא יעלו על הכותרת בדרך */
    const draw = () => {
      const s = room ? Math.max(0, Math.min(room, g.scrollTop)) : 0, c = room ? s / room : 0, l = Math.min(1, c * 1.7), q = l * (2 - l); g.style.setProperty('--s', s + 'px'); g.style.setProperty('--c', c);
      M.forEach(m => { const z = 1 + (m.z - 1) * q, X = m.x + (m.X - m.x) * q; m.e.style.transform = c ? `translate(${X - m.bx - (m.x - m.bx) * z}px, ${(m.Y - m.y) * c}px) scale(${z})` : ''; });
    };
    const fit = () => {
      K.forEach(e => { e.style.transformOrigin = '0 0'; e.style.transform = ''; });
      const H = hd.getBoundingClientRect(), h = parseFloat(getComputedStyle(hd).minHeight) || 0, rtl = getComputedStyle(hd).direction === 'rtl', mid = h - bar / 2; room = document.documentElement.classList.contains('land') ? 0 : Math.max(0, H.height - h);
      const at = {}; M = K.map(e => {
        const b = e.getBoundingClientRect(); let t = b; if (e.firstChild && e.firstChild.nodeType === 3) { const r = document.createRange(); r.selectNodeContents(e); const q = r.getBoundingClientRect(), cs = getComputedStyle(e); t = { left: q.left - parseFloat(cs.paddingLeft), width: q.width + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) }; }
        return at[e.dataset.k] = { e, bx: b.left - H.left, x: t.left - H.left, y: b.top - H.top, w: t.width, h: b.height, z: e.dataset.k === 't' ? ft / parseFloat(getComputedStyle(e).fontSize) : Math.min(1, (e.dataset.k === 's' ? hs : he) / b.height) };
      });
      const { s, t, e } = at, from = pad + (s ? s.w * s.z + 12 : 0), to = H.width - pad - (e ? e.w * e.z + 12 : 0);
      if (t) t.z = Math.min(t.z, (to - from) / t.w, (bar - 14) / t.h);
      const put = (m, x) => { if (m) { m.X = rtl ? H.width - x - m.w * m.z : x; m.Y = mid - m.h * m.z / 2; } };
      put(s, pad); put(t, from); put(e, H.width - pad - (e ? e.w * e.z : 0)); draw();
    };
    fit(); const ro = new ResizeObserver(fit); ro.observe(hd); ro.observe(g); if (document.fonts) document.fonts.ready.then(fit);
    g.addEventListener('scroll', draw, { passive: true }); return () => { ro.disconnect(); g.removeEventListener('scroll', draw); };
  }, [k]);
}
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
  const o = VERSION_LABEL(), k = design || getDesign(), D = HEAD[k], g = useRef(null);
  useShrink(g, k);
  return portal(html`<div ref=${g} class=${cx('gate fade-in', 'st-' + (st || 'idle'))} role="dialog" aria-modal="true" aria-label="עדכון חדש זמין" style=${{ '--p': st === 'dl' ? Math.max(0, p) / 100 : st === 'inst' ? 1 : 0 }}><div class="full-bg"></div><div class="ug-w">
    <${D} v=${u.v} beta=${!!u.pre} old=${o}/>
    ${notes.length ? html`<section class="ug-n"><h2>מה חדש</h2>${notes.map((n, i) => n.h ? html`<h3 key=${i}>${n.h}</h3>` : html`<p key=${i}>${n}</p>`)}</section>` : null}
    <div class="ug-f">${test && test.open ? html`<button class="ut-o press" onClick=${test.open}>בדיקה</button>` : null}
      ${st === 'perm' ? html`<p class="m">אשרו בהגדרות שנפתחו "התרת התקנה ממקור זה", חזרו לכאן ולחצו שוב "עדכון עכשיו"</p>` : null}
      ${st === 'inst' ? html`<p class="m">במסך ההתקנה שנפתח לחצו "עדכון". אם הוא לא נפתח, לחצו שוב</p>` : null}
      ${MSG[st] ? html`<p class="m bad">${MSG[st]}${st === 'bad' && why ? html` <span class="num" dir="ltr">(${why})</span>` : null}</p>` : null}
      ${st === 'err' ? html`<p class="m bad">ההורדה נכשלה${why ? html` <span class="num" dir="ltr">(${why})</span>` : null}. נסו שוב, או הורידו את העדכון דרך הדפדפן ופתחו את הקובץ</p>` : null}
      ${st === 'err' || st === 'bad' ? html`<a href=${u.url} target="_blank" rel="noopener noreferrer" onClick=${e => { if (test) { e.preventDefault(); return; } const U = plug('Updater'); if (U && U.openBrowser) { e.preventDefault(); U.openBrowser({ url: u.url }).catch(() => { }); } }} class="btn press"><${Icon} n="ext" s=${16}/>הורדה דרך הדפדפן</a>` : null}
      <button disabled=${busy} onClick=${run} class="btn btn-red press go">${busy ? html`<span>מוריד את העדכון</span><span class="num">${Math.max(0, p)}%</span>` : html`<${Icon} n="down" s=${18}/>עדכון עכשיו`}</button>
    </div></div></div>`);
}
