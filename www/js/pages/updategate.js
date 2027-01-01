/* מסך עדכון חובה: גרסה חדשה – הורדה והתקנה מתוך האפליקציה. כל עיצוב בנוי מהרכיבים של העמודים שלו (TOP – הגרסה, LIST – "מה חדש").
   ההורדה מוצגת רק ברכיב ההתקדמות (Prog) שעולה במקום הכפתור, גם הוא שונה בכל עיצוב. המראה ב-css/gate.css. בדיקה בלי עדכון אמיתי: pages/updatetest.js */
import { html, useState, useEffect, useRef, portal, cx } from '../ui/html.js';
import { Icon } from '../ui/icons.js';
import { isEn } from '../core/i18n.js';
import { plug, VERSION_LABEL, verLabel } from '../core/env.js';
import { getDesign } from '../core/design.js';
import { useLock } from '../ui/kit.js';
import { season } from '../data/season.js';
import { cutOf } from '../data/media.js';
const MSG = { stop: 'ההתקנה לא הושלמה. לחצו שוב "עדכון עכשיו", ובמסך שנפתח לחצו "עדכון"', block: 'המכשיר חסם את ההתקנה. בדקו בהגדרות האבטחה של הטלפון שמותר להתקין אפליקציות מהמקור הזה, ולחצו שוב', full: 'אין מספיק מקום פנוי במכשיר. פנו מקום ולחצו שוב', bad: 'ההתקנה נכשלה. לחצו שוב, או הורידו את העדכון דרך הדפדפן ופתחו את הקובץ' };
/* "מה חדש" לפי נושאים: [{ h, p: [] }]. גרסת בטא מגיעה כפסקה אחת: כל משפט לחוד, ובלי משפט הפתיחה "גרסת בטא (ניסיונית)" */
const topics = l => {
  if (!l.some(n => n.h)) return l.flatMap(n => String(n).split(/(?<=[.!?])\s+/)).filter(x => x && !/^(גרסת בטא|Beta) \(/.test(x)).map(x => ({ p: [x] }));
  const o = []; for (const n of l) { if (n.h) o.push({ h: n.h, p: [] }); else { if (!o.length) o.push({ p: [] }); o[o.length - 1].p.push(n); } } return o;
};
const Ps = ({ g }) => g.p.map((x, i) => html`<p key=${i}>${x}</p>`);
/* אייקון לכל נושא, לפי המילים שבו */
const ICO = [[/התרא|notif/i, 'bell'], [/ווידג|widget/i, 'phone'], [/תקציר|highlight|סרטו|video|אנימצ|animation/i, 'play'], [/הגדר|setting/i, 'cog'], [/כרטיס|ticket|מנוי/i, 'tix'], [/חנות|shop|store/i, 'bag'], [/טבל|table|standing/i, 'table'], [/משחק חי|לייב|\blive\b/i, 'live'], [/סגל|שחקנ|שחקן|squad|player/i, 'users'], [/לוח ה|schedule|calendar/i, 'cal'], [/סטטיס|stats/i, 'chart'], [/חדשות|נתונ|news|data/i, 'news'], [/תואר|תארים|גביע|titles|\bcup/i, 'cup'], [/משחק|game/i, 'ball'], [/עדכו|update/i, 'down']];
const icoOf = g => (ICO.find(([r]) => r.test(g.h || g.p[0])) || [0, 'check'])[1];
const Row = ({ g, s }) => html`<div class="ug-r"><i><${Icon} n=${icoOf(g)} s=${s}/></i><div>${g.h ? html`<h3>${g.h}</h3>` : null}<${Ps} g=${g}/></div></div>`;
/* השחקן שעל הקיר בסטודיו: כמו בדף הבית, אחד מחמשת הקלעים המובילים, מתחלף כל יום */
const face = () => { try { const p = season('all').pl.sort((a, b) => b.avg.pts - a.avg.pts).slice(0, 5).map(x => x.p).filter(cutOf); return p.length ? cutOf(p[Math.floor(Date.now() / 864e5) % p.length]) : ''; } catch (e) { return ''; } };
function Wall({ v, beta, old }) {
  const [u, setU] = useState(face);
  return html`<section class="us-t"><div class=${cx('us-w', !u && 'no')}>${u ? html`<img src=${u} alt="" decoding="async" onError=${() => setU('')}/>` : null}<div><h2>${beta ? 'גרסת בטא חדשה' : 'גרסה חדשה'}</h2><b class="num ltr ug-k">${v}</b></div></div><p class="us-o"><span>הגרסה המותקנת</span><b class="num">${old}</b></p></section>`;
}
/* אריחים כמו בעמוד "עוד": לחיצה פותחת את הנושא לכל הרוחב. כשנשאר אריח בלי זוג הוא נמתח לשורה שלמה */
function Tiles({ gr }) {
  const [on, setOn] = useState(0), rest = gr.map((_, i) => i).filter(i => i !== on), odd = rest.length % 2 ? rest[rest.length - 1] : -1;
  return html`<div class="uc-g">${gr.map((g, i) => html`<section key=${i} class=${cx('glass', on === i && 'on', odd === i && 'w')}><button class="press" aria-expanded=${on === i} onClick=${() => setOn(on === i ? -1 : i)}><span class="ic-circle"><${Icon} n=${icoOf(g)} s=${23}/></span><h3>${g.h || 'מה חדש'}</h3></button>${on === i ? html`<div class="uc-x"><${Ps} g=${g}/></div>` : null}</section>`)}</div>`;
}
/* ug-k: מספר הגרסה החדשה. כשהוא יוצא מהמסך, פס הגרסאות יורד מלמעלה */
const TOP = {
  /* דף הבית של סטודיו: השחקן על הקיר, המספר במקום הסמל של היריבה */
  studio: Wall,
  /* זוג המדבקות של דף הבית: המותקנת והחדשה */
  album: ({ v, beta, old }) => html`<section class="ua-t"><div class="ua-s"><b class="num">${old}</b><span>מותקנת</span></div><div class="ua-s n"><b class="num ug-k">${v}</b><span>${beta ? 'גרסת בטא חדשה' : 'גרסה חדשה'}</span></div></section>`,
  /* כרטיס המשחק הבא: זכוכית אדומה, והכפתור וההתקדמות בתוכו (foot) */
  classic: ({ v, beta, old, foot }) => html`<section class="uc-t glass-red"><p>${beta ? 'גרסת בטא חדשה' : 'גרסה חדשה'}</p><div class="uc-v"><div><b class="num">${old}</b><span>מותקנת</span></div><${Icon} n="fwd" s=${28}/><div><b class="num ug-k">${v}</b><span>חדשה</span></div></div>${foot}</section>`,
  /* כרטיסי הנתונים של דף הבית, בצבע מלא */
  flat: ({ v, beta, old }) => html`<section class="uf-t"><div class="n"><span>${beta ? 'גרסת בטא חדשה' : 'גרסה חדשה'}</span><b class="num ug-k">${v}</b></div><div><span>מותקנת</span><b class="num">${old}</b></div></section>`,
};
const LIST = {
  studio: ({ gr, hs }) => hs ? gr.map((g, i) => html`<section key=${i} class="us-n">${g.h ? html`<h3>${g.h}</h3>` : null}<${Ps} g=${g}/></section>`) : html`<section class="us-n"><h3>מה חדש</h3>${gr.map((g, i) => html`<${Ps} key=${i} g=${g}/>`)}</section>`,
  album: ({ gr }) => html`<h2 class="ua-h">מה חדש</h2><section class="ua-n">${gr.map((g, i) => html`<${Row} key=${i} g=${g} s=${24}/>`)}</section>`,
  classic: ({ gr, hs }) => html`<h2 class="sec-t">מה חדש</h2>${hs ? html`<${Tiles} gr=${gr}/>` : html`<section class="uc-n glass">${gr.map((g, i) => html`<${Row} key=${i} g=${g} s=${19}/>`)}</section>`}`,
  flat: ({ gr }) => html`<h2 class="uf-h">מה חדש</h2>${gr.map((g, i) => html`<section key=${i} class="uf-n"><${Row} g=${g} s=${25}/></section>`)}`,
};
/* סטודיו: לוחות שנדלקים. אלבום: עשר משבצות שמתמלאות במדבקות. קלאסי: טבעת. ללא רקע: פס מלא */
const Prog = ({ k, p }) => html`<div class=${'ug-pg pg-' + k} role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow=${p} aria-label="הורדת העדכון"><span>${p < 100 ? 'מוריד את העדכון' : 'ההורדה הסתיימה'}</span><b class="num ltr">${p}%</b>${k === 'classic' ? html`<svg viewBox="0 0 64 64" fill="none" stroke-width="9" aria-hidden="true"><circle cx="32" cy="32" r="27"/><circle class="v" cx="32" cy="32" r="27" pathLength="100" style=${{ strokeDashoffset: 100 - p }}/></svg>` : k === 'album' ? html`<div class="sl" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => html`<i key=${i} class=${p >= (i + 1) * 10 ? 'on' : ''}></i>`)}</div>` : html`<div class="tr"><i style=${{ width: (k === 'studio' ? Math.round(p / 5) * 5 : p) + '%' }}></i></div>`}</div>`;
/* הפס שיורד מהכותרת כשגוללים, באותו עיצוב של פס התוצאה בעמוד המשחק: המותקנת והחדשה. בקלאסי הכפתור נמצא בכרטיס שלמעלה, ולכן הוא יורד עם הפס (uc-d) */
const Strip = ({ v, old }) => html`<div class="hs ug-s"><div class="hs-t ls"><i>מותקנת</i><b class="num">${old}</b></div><div class="hs-m"><${Icon} n="fwd" s=${22}/></div><div class="hs-t me"><i>חדשה</i><b class="num">${v}</b></div></div>`;
/* test: מסך הבדיקה. st0 – המצב שמוצג, run – מה שקורה בלחיצה במקום ההורדה, design – העיצוב שמוצג */
export default function UpdateGate({ u, test, design }) {
  useLock();
  const [st, setSt] = useState(''), [why, setWhy] = useState(''), [p, setP] = useState(-1), notes = topics(((isEn() && (u.notesEn || []).length ? u.notesEn : u.notes) || []).filter(Boolean)), busy = st === 'dl';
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
  const o = VERSION_LABEL().split(' ')[0], k = design || getDesign(), Top = TOP[k], List = LIST[k], hs = notes.some(x => x.h), g = useRef(null), [dock, setDock] = useState(false), pc = busy ? Math.max(0, p) : st === 'inst' ? 100 : null;
  const look = () => { const e = g.current, n = e && e.querySelector('.ug-k'), h = e && e.querySelector('#hd'); if (n && h) setDock(n.getBoundingClientRect().bottom < h.getBoundingClientRect().bottom + 12); };
  useEffect(look, [k]);
  const foot = html`<div class=${k === 'classic' ? 'ug-f' : 'ug-f bar'}>
      ${pc != null ? html`<${Prog} k=${k} p=${pc}/>` : null}
      ${st === 'perm' ? html`<p class="m">אשרו בהגדרות שנפתחו "התרת התקנה ממקור זה", חזרו לכאן ולחצו שוב "עדכון עכשיו"</p>` : null}
      ${st === 'inst' ? html`<p class="m">במסך ההתקנה שנפתח לחצו "עדכון". אם הוא לא נפתח, לחצו שוב</p>` : null}
      ${MSG[st] ? html`<p class="m bad">${MSG[st]}${st === 'bad' && why ? html` <span class="num" dir="ltr">(${why})</span>` : null}</p>` : null}
      ${st === 'err' ? html`<p class="m bad">ההורדה נכשלה${why ? html` <span class="num" dir="ltr">(${why})</span>` : null}. נסו שוב, או הורידו את העדכון דרך הדפדפן ופתחו את הקובץ</p>` : null}
      ${st === 'err' || st === 'bad' ? html`<a href=${u.url} target="_blank" rel="noopener noreferrer" onClick=${e => { if (test) { e.preventDefault(); return; } const U = plug('Updater'); if (U && U.openBrowser) { e.preventDefault(); U.openBrowser({ url: u.url }).catch(() => { }); } }} class="btn press"><${Icon} n="ext" s=${16}/>הורדה דרך הדפדפן</a>` : null}
      ${busy ? null : html`<button onClick=${run} class="btn btn-red press go"><${Icon} n="down" s=${18}/>עדכון עכשיו</button>`}
    </div>`;
  return portal(html`<div ref=${g} onScroll=${look} class=${cx('gate fade-in gt-' + k, 'st-' + (st || 'idle'))} role="dialog" aria-modal="true" aria-label="עדכון חדש זמין"><div class="full-bg"></div><div class="ug-w">
    <div class="ug-t"><header id="hd" class="bar"><div class="wrap"><div class="hd-in"><span class="lg"><img src="icons/club-logo.png" alt="הפועל ירושלים" class="logo"/></span><div class="grow"><h1 class="ttl">עדכון חדש זמין</h1><div class="sub">כדי להמשיך להשתמש באפליקציה צריך לעדכן</div></div>${test && test.open ? html`<button class="icon-btn press ut-o" onClick=${test.open} aria-label="בדיקת מסך העדכון"><${Icon} n="cog" s=${22}/></button>` : null}</div></div></header>
      <div class=${cx('ug-d', dock && 'on')} aria-hidden=${dock ? undefined : 'true'}><div class="bar">${k === 'classic' ? html`<div class="uc-d glass-red"><b class="num">${u.v}</b><span>${pc != null ? pc < 100 ? 'מוריד את העדכון' : 'ההורדה הסתיימה' : u.pre ? 'גרסת בטא חדשה' : 'גרסה חדשה'}</span>${busy ? html`<b class="num ltr">${pc}%</b>` : html`<button class="btn btn-white press" onClick=${run}>עדכון עכשיו</button>`}</div>` : html`<${Strip} v=${u.v} old=${o}/>`}</div></div></div>
    <div class="ug-b"><${Top} v=${u.v} beta=${!!u.pre} old=${o} foot=${foot}/>${notes.length ? html`<div class="ug-l"><${List} gr=${notes} hs=${hs}/></div>` : null}</div>
    ${k === 'classic' ? null : foot}</div></div>`);
}
