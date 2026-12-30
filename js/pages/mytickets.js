/* הכרטיסים שלי: מעלים צילום או PDF. האפליקציה קוראת את הברקוד ואת הפרטים שעל הכרטיס (שער, גוש, שורה, מושב, תאריך), ומציירת כרטיס כניסה או כרטיס מנוי.
   הצבעים והאותיות של כל עיצוב: .tk ב-css/app.css */
import { html, useState, useEffect, useRef, useMemo, portal, cx } from '../ui/html.js';
import { Icon } from '../ui/icons.js';
import { useApp, Seg, Skel, HeaderSlot, Crest } from '../ui/kit.js';
import { ME } from '../data/constants.js';
import { DB, compLabel } from '../data/store.js';
import { D, H, SEASON, fdLong, fdShort } from '../core/env.js';
import { venueName, isEn, t } from '../core/i18n.js';
import { getDesign } from '../core/design.js';
import { TIX, TIX_TTL, keepTo, purge, pdfPages, findCode, codeSvg, qrPath, readText, gameOf, seatView } from '../data/tickets.js';

function QR({ text, size = 200 }) {
  const [d, setD] = useState(null);
  useEffect(() => { let on = true; qrPath(text).then(x => { if (on) setD(x); }).catch(() => { }); return () => { on = false; }; }, [text]);
  return d ? html`<svg width=${size} height=${size} viewBox=${'-2 -2 ' + (d.n + 4) + ' ' + (d.n + 4)} role="img" aria-label="קוד QR של הכרטיס" shape-rendering="crispEdges" style=${{ display: 'block' }}><rect x="-2" y="-2" width=${d.n + 4} height=${d.n + 4} fill="#fff"/><path d=${d.d} fill="#000"/></svg>`
    : html`<div style=${{ width: size, height: size, color: 'rgb(0 0 0 / .4)' }} class="row center t-s">טוען…</div>`;
}
/* הקוד מצויר מחדש. QR כריבוע, ברקוד פסים לרוחב */
const isWide = f => !!f && !/QR|Aztec|DataMatrix|MaxiCode/i.test(f);
function Code({ it, size }) {
  const other = it.fmt && it.fmt !== 'QRCode', [u, setU] = useState('');
  useEffect(() => { if (!other) return; let on = true; codeSvg(it.qr, it.fmt).then(x => on && setU(x)).catch(() => on && setU('x')); return () => { on = false; }; }, [it.qr, it.fmt]);
  if (!other) return html`<${QR} text=${it.qr} size=${size}/>`;
  if (u === 'x') return html`<${Pages} it=${it} one/>`;
  return html`<img class=${cx('tk-code', isWide(it.fmt) && 'w', /PDF417/i.test(it.fmt) && 'p')} src=${u || undefined} alt="הברקוד של הכרטיס" style=${isWide(it.fmt) ? null : { width: size, height: size }}/>`;
}
function Pages({ it, one }) {
  const urls = useMemo(() => (one ? it.pages.slice(0, 1) : it.pages).map(b => URL.createObjectURL(b)), [it.id, one]);
  useEffect(() => () => urls.forEach(u => URL.revokeObjectURL(u)), [urls]);
  return urls.map((u, i) => html`<img key=${i} src=${u} class="tk-pg" alt=${'עמוד ' + (i + 1) + ' של הכרטיס'}/>`);
}
const gameFor = it => it.gid ? DB.F.find(f => String(f.id) === String(it.gid)) : null;
/* המקום באולם, בשמות ובסדר שעל הכרטיס עצמו: כרטיס למשחק, ומנוי */
const SEATS = { game: [['stand', 'אזור'], ['gate', 'שער'], ['block', 'אולם/יציע'], ['row', 'שורה'], ['seat', 'מושב']], season: [['block', 'אזור'], ['row', 'שורה'], ['seat', 'כיסא']] }, seatsOf = it => SEATS[it.kind] || SEATS.game;
const Seats = ({ it }) => { const I = seatView(it.info, it.kind, isEn()), a = seatsOf(it).filter(([k]) => k !== 'stand' || I.stand || !I.block); return a.some(([k]) => I[k]) ? html`<div class=${cx('tk-s', a.length > 4 && 'five')}>${a.map(([k, l]) => { const v = I[k] || '—', w = v.length > 4; return html`<div key=${k} class=${cx(w && 'w')}><small>${l}</small><b class="num">${v}</b></div>`; })}</div>` : null; };
function Viewer({ it, onClose }) {
  const [orig, setOrig] = useState(!it.qr), g = gameFor(it), sz = Math.min(window.innerWidth - 88, 400);
  return portal(html`<div role="dialog" aria-modal="true" aria-label="הכרטיס במסך מלא" class="full white tk-v" style=${{ background: '#1c1c1c', paddingTop: 'calc(var(--sat) + 12px)', paddingBottom: 'calc(24px + var(--sab))' }}>
    <div class="row between" style=${{ padding: '0 16px 12px', gap: 12 }}><span class="t-s" style=${{ opacity: .9 }}>הגבירו את בהירות המסך לסריקה בכניסה</span><button onClick=${onClose} aria-label="סגירה" class="icon-btn press" style=${{ background: 'rgb(255 255 255 / .14)' }}><${Icon} n="x" s=${20}/></button></div>
    ${orig ? html`<div class="stack" style=${{ padding: '0 12px' }}><${Pages} it=${it}/></div>`
    : html`<div class="tk-vb"><div class="tk-vc"><${Code} it=${it} size=${sz}/></div><p class="ltr">${it.qr.length > 60 ? it.qr.slice(0, 60) + '…' : it.qr}</p>${g ? html`<h2>${g.h ? ME + ' – ' + g.o : g.o + ' – ' + ME}</h2>` : it.kind === 'season' ? html`<h2>${'מנוי · עונת ' + SEASON}</h2>` : null}<${Seats} it=${it}/></div>`}
    ${it.qr ? html`<div class="row center" style=${{ paddingTop: 20 }}><button onClick=${() => setOrig(!orig)} class="btn btn-s press" style=${{ background: 'rgb(255 255 255 / .14)', color: '#fff' }}>${orig ? 'הצגת הברקוד' : 'הצגת הקובץ המקורי'}</button></div>` : null}</div>`);
}
/* שדות לתיקון ידני: מה שלא נקרא, או נקרא לא נכון */
function Edit({ it, games, onSave, onClose }) {
  const [f, setF] = useState({ ...(it.info || {}), ...(it.kind === 'season' ? {} : (({ stand, block }) => ({ stand, block }))(seatView(it.info, it.kind, isEn()))) }), [gid, setGid] = useState(it.gid ? String(it.gid) : ''), old = gid && !games.some(x => String(x.id) === gid) ? gameFor(it) : null;
  return html`<form class="tk-e" onSubmit=${e => { e.preventDefault(); onSave({ info: Object.fromEntries(Object.entries(f).map(([k, v]) => [k, String(v).trim()]).filter(x => x[1])), gid: gid || null, ed: true }); }}>
    ${it.kind === 'game' ? html`<label><span>משחק</span><select value=${gid} onChange=${e => setGid(e.target.value)}><option value="">משחק אחר / לא מהרשימה</option>${(old ? [old, ...games] : games).map(x => html`<option key=${x.id} value=${String(x.id)}>${x.o + ' · ' + fdShort(x)}</option>`)}</select></label>` : null}
    <div class="tk-ei">${seatsOf(it).map(([k, l]) => html`<label key=${k}><span>${l}</span><input value=${f[k] || ''} maxLength="16" onInput=${e => setF({ ...f, [k]: e.target.value })}/></label>`)}</div>
    <div class="row" style=${{ gap: 8 }}><button type="submit" class="btn btn-red btn-s press grow">שמירה</button><button type="button" onClick=${onClose} class="btn btn-s press tk-g">ביטול</button></div></form>`;
}
/* קריאת הפרטים ברקע, פעם אחת לכל כרטיס (גם לכרטיסים שנשמרו לפני שהקריאה הייתה קיימת). מה שתוקן ביד לא נדרס */
const busyIds = new Map();
const patch = (id, f) => TIX.all().then(a => { const x = (a || []).find(y => y.id === id); if (!x) return null; const n = { ...x, ...f(x) }, g = gameFor(n); n.gt = g ? g.t : n.gid ? n.gt : 0; return TIX.put(n).then(() => n); });
const scan = it => { if (busyIds.has(it.id)) return busyIds.get(it.id); const run = async () => {
  if (it.qr === undefined || (!it.qr && !it.fmt)) { const c = await findCode(it.pages).catch(() => ({ qr: '', fmt: '' })); await patch(it.id, () => ({ qr: c.qr, fmt: c.fmt || 'none' })); }
  const r = await readText(it.pages[0], it.lines).catch(e => { console.warn('ocr', e); return { text: '', info: {} }; });
  return patch(it.id, x => x.ed ? { rv: 2 } : { rv: 2, info: Object.keys(r.info).length ? r.info : x.info || {}, gid: x.kind === 'game' ? x.gid || gameOf(r.text) || null : null });
}; const p = run().finally(() => busyIds.delete(it.id)); busyIds.set(it.id, p); return p; };

function TixCard({ it, games, onOpen, onDel, onChange }) {
  const g = gameFor(it), season = it.kind === 'season', [ed, setEd] = useState(false), root = useRef(null), reading = it.info === undefined || (!it.ed && it.rv !== 2);
  useEffect(() => { if (!reading) return; let on = true; scan(it).then(n => { if (!on || !n) return; onChange(n); if (!n.ed && (!Object.keys(n.info || {}).length || (!season && !n.gid))) setEd(true); }).catch(() => { }); return () => { on = false; }; }, [it.id]);
  const left = season ? 0 : Math.max(0, Math.ceil((keepTo(it) - Date.now()) / D)), [day, date, time] = g ? fdLong(g).split(' · ') : [];
  const pic = it.qr ? html`<${Code} it=${it} size=${168}/>` : it.qr === '' ? html`<${Pages} it=${it} one/>` : html`<span class="t-s">מחפש את הברקוד…</span>`;
  const num = it.qr ? html`<span class="tk-n ltr">${it.qr.length > 34 ? it.qr.slice(0, 34) + '…' : it.qr}</span>` : null;
  const code = html`<div class="tk-q" role="button" tabindex="0" aria-label="הצגת הקוד במסך מלא" onKeyDown=${e => { if (e.key === 'Enter') onOpen(); }}>${pic}</div>`;
  /* תחתית הכרטיס: עיפרון בצד שבו מתחילה השורה, פח בצד השני, וביניהם המספר ומתי הכרטיס נמחק */
  const tap = f => e => { e.stopPropagation(); f(); }, edit = () => { setEd(!ed); if (!ed) setTimeout(() => { const f = root.current && root.current.querySelector('.tk-e'); if (f) f.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 60); };
  const foot = html`<div class="tk-ft"><button onClick=${tap(edit)} aria-expanded=${String(ed)} aria-label=${season ? 'עריכת המנוי' : 'עריכת הכרטיס'} class="tk-ib press"><${Icon} n="pen" s=${20}/></button>
    <div>${num}<small>${season ? 'נשמר עד שתמחקו אותו' : left <= 1 ? 'יימחק אוטומטית היום' : it.gid ? 'יימחק אוטומטית יום אחרי המשחק' : 'יימחק אוטומטית בעוד ' + left + ' ימים'}</small></div>
    <button onClick=${tap(onDel)} aria-label=${season ? 'מחיקת המנוי' : 'מחיקת הכרטיס'} class="tk-ib del press"><${Icon} n="trash" s=${20}/></button></div>`;
  const wait = reading ? html`<p class="tk-r"><${Icon} n="sync" s=${15} cls="spin"/>קורא את הפרטים מהכרטיס…</p>` : null;
  return html`<article ref=${root} class=${cx('tix tk', season && 'mb')}>
    <div class="tk-b" onClick=${onOpen}>
      ${season ? html`<div class="tk-t"><img class="tk-wm" src="icons/club-logo.png" alt=""/><div class="tk-h"><img src="icons/club-logo.png" alt=""/><b>${ME}</b></div>
          <div class="tk-mi"><strong>מנוי</strong><span>${'עונת ' + SEASON}</span></div><${Seats} it=${it}/>${wait}</div>
        <div class="tk-c">${code}${foot}</div>`
      : html`<div class="tk-t"><div class="tk-h"><img src="icons/club-logo.png" alt=""/><b>כרטיס כניסה</b><span>${g ? compLabel(g) : ''}</span></div>
          ${g ? html`<div class="tk-m">${[g.h ? ME : g.o, g.h ? g.o : ME].map((n, i) => html`<div key=${i}><${Crest} n=${n} s=${68}/><b>${n}</b></div>`)}</div>
          <div class="tk-d"><div><small>${day}</small><b class="num">${date}</b></div><div><small>שעת המשחק</small><b class="num">${g.tbd ? 'לא סופי' : time}</b></div></div>
          ${g.v ? html`<p class="tk-l"><${Icon} n="pin" s=${15}/>${venueName(g.v)}</p>` : null}` : html`<div class="tk-x">${ME}</div>`}
          <${Seats} it=${it}/>${wait}</div>
        <div class="tk-c">${code}${foot}</div>`}
    </div>
    ${it.qr === '' ? html`<p class="tk-no">לא נמצא ברקוד בקובץ – מוצג הקובץ המלא</p>` : null}
    ${ed ? html`<${Edit} it=${it} games=${games} onClose=${() => setEd(false)} onSave=${v => patch(it.id, () => v).then(n => { setEd(false); if (n) onChange(n); })}/>` : null}
  </article>`;
}
/* כמה כרטיסים: שורה אחת שמדפדפים בה לצדדים, כרטיס אחד בכל פעם. כרטיס חדש נוסף ראשון, והשורה חוזרת אליו */
function Row({ ids, i, setI, go, children }) {
  const el = useRef(null), n = ids.length, first = ids[0];
  const to = (k, smooth) => { const e = el.current, c = e && e.children[k]; if (c) e.scrollTo({ left: c.offsetLeft - e.children[0].offsetLeft, behavior: smooth ? 'smooth' : 'instant' }); }; go.current = to;
  useEffect(() => { to(0); setI(0); }, [first]);
  useEffect(() => { if (i >= n) setI(n - 1); }, [n]);
  return html`<div class="tk-rw"><div class=${cx('tk-row', n > 1 && 'many')} ref=${el} onScroll=${e => { const x = e.currentTarget, c = x.children; if (c.length > 1) setI(Math.max(0, Math.min(c.length - 1, Math.round(Math.abs(x.scrollLeft) / Math.abs(c[1].offsetLeft - c[0].offsetLeft))))); }}>${children}</div></div>`;
}
const MEM = { kind: 'game' }, KINDS = [['game', 'כרטיסים'], ['season', 'מנוי']];
export default function MyTickets() {
  const A = useApp(), [items, setItems] = useState(null), [kind, setKind0] = useState(MEM.kind), setKind = k => { MEM.kind = k; setKind0(k); }, [busy, setBusy] = useState(''), [view, setView] = useState(null), [at, setAt] = useState(0), go = useRef(null), fr = useRef(null);
  const up = DB.F.filter(f => !f.r && f.t > Date.now() - 6 * H).sort((a, b) => a.t - b.t);
  const load = () => purge().then(() => TIX.all()).then(a => setItems((a || []).sort((x, y) => y.at - x.at))).catch(() => setItems([]));
  useEffect(() => { load(); }, []);
  const pick = async e => {
    const file = e.target.files && e.target.files[0]; e.target.value = ''; if (!file) return;
    if (file.size > 25 * 1024 * 1024) { A.toast('הקובץ גדול מדי (עד 25MB)'); return; }
    const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name), isImg = /^image\//.test(file.type);
    if (!isPdf && !isImg) { A.toast('אפשר להעלות תמונה או PDF בלבד'); return; }
    setBusy(isPdf ? 'ממיר את ה-PDF…' : 'שומר את הכרטיס…');
    try {
      const pages = isPdf ? await pdfPages(file) : [file], now = Date.now(); if (!pages.length) throw new Error('empty');
      setBusy('מחפש את הברקוד…'); const c = await findCode(pages).catch(() => ({ qr: '', fmt: '' }));
      await TIX.put({ id: 't' + now, kind, gid: null, name: file.name || 'כרטיס', at: now, exp: kind === 'season' ? 0 : now + TIX_TTL, pages: [...pages], lines: pages.lines || [], qr: c.qr, fmt: c.fmt || 'none' });
      A.toast(kind === 'season' ? 'המנוי נשמר באפליקציה' : 'הכרטיס נשמר – יימחק אוטומטית יום אחרי המשחק'); await load();
    } catch (err) { A.toast(isPdf ? 'לא הצלחנו לקרוא את ה-PDF. נסו צילום מסך של הכרטיס' : 'לא הצלחנו לשמור את הקובץ'); } finally { setBusy(''); }
  };
  const del = it => { if (!confirm(t(it.kind === 'season' ? 'למחוק את המנוי מהאפליקציה?' : 'למחוק את הכרטיס מהאפליקציה?'))) return; TIX.del(it.id).then(load).catch(() => { }); };
  const change = n => setItems(a => (a || []).map(x => x.id === n.id ? n : x)), mine = items && items.filter(x => (x.kind === 'season') === (kind === 'season'));
  if (!window.indexedDB) return html`<div class="glass r-lg pad t-s mu">המכשיר לא מאפשר לשמור קבצים באפליקציה.</div>`;
  /* הכפתורים מחוברים לכותרת, באותו רכיב כמו בעמודים האחרים של העיצוב */
  const bar = html`<${HeaderSlot}>${getDesign() === 'studio' ? html`<div class="tb" role="tablist" aria-label="סוג">${KINDS.map(([k, l]) => html`<button key=${k} role="tab" aria-selected=${String(k === kind)} class=${k === kind ? 'on' : ''} onClick=${() => setKind(k)}>${l}</button>`)}</div>`
    : html`<div style=${{ paddingBottom: 8 }}><${Seg} items=${KINDS} val=${kind} set=${setKind} label="סוג"/></div>`}<//>`;
  /* ההוספה מוצמדת לפס הניווט ונשארת במקום בגלילה. כשיש יותר מכרטיס אחד, מעל הכפתור יש פס לכל כרטיס, והפס האדום הוא של הכרטיס המוצג. המשחק מזוהה מהכרטיס, ומה שלא זוהה נבחר בעריכה */
  const add = portal(html`<div class=${cx('tk-add bar', mine && mine.length > 1 && 'many')}><div>${mine && mine.length > 1 ? html`<div class="tk-bars">${mine.map((x, k) => html`<button key=${x.id} aria-label=${(kind === 'season' ? 'מנוי ' : 'כרטיס ') + (k + 1)} aria-current=${String(k === at)} class=${k === at ? 'on' : ''} onClick=${() => go.current && go.current(k, 1)}></button>`)}</div>` : null}<input ref=${fr} type="file" accept="image/*,application/pdf" hidden onChange=${pick}/>
      <button disabled=${!!busy} onClick=${() => fr.current && fr.current.click()} class="btn btn-red press"><${Icon} n=${busy ? 'sync' : 'upload'} s=${18} cls=${busy ? 'spin' : ''}/>${busy || (kind === 'season' ? 'הוספת מנוי (תמונה או PDF)' : 'הוספת כרטיס (תמונה או PDF)')}</button></div></div>`);
  return html`<div class="stack tk-page">${bar}
    ${mine === null ? html`<${Skel} n=${2} h=${200}/>` : mine.length ? html`<${Row} key=${kind} ids=${mine.map(x => x.id)} i=${at} setI=${setAt} go=${go}>${mine.map(it => html`<${TixCard} key=${it.id} it=${it} games=${up} onChange=${change} onOpen=${() => setView(it)} onDel=${() => del(it)}/>`)}<//>` : null}
    ${mine && !mine.length ? html`<div class="glass r-lg tix-e"><${Icon} n=${kind === 'season' ? 'card' : 'tix'} s=${44}/><span>${kind === 'season' ? 'עוד לא שמרת מנוי. מעלים צילום מסך או PDF, והוא יופיע כאן ככרטיס מנוי עם הברקוד. הקובץ נשמר ונקרא רק בטלפון שלך.' : 'עוד לא שמרת כרטיסים. מעלים צילום מסך או PDF, והוא יופיע כאן ככרטיס כניסה עם הברקוד. הקובץ נשמר ונקרא רק בטלפון שלך.'}</span></div>` : null}
    ${add}
    ${view ? html`<${Viewer} it=${view} onClose=${() => setView(null)}/>` : null}
  </div>`;
}
