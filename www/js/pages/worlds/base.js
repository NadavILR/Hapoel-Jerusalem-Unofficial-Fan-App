/* הבסיס המשותף ל-12 העיצובים שיש להם עולם משלהם: נתונים, מסננים, טבלאות וקישורים. כל עיצוב מסדר ומצייר אותם בעצמו (css/worlds.css) */
import { useView, ViewBar, Calendar } from '../looks/cal.js';
import { useEffect, useRef, useMemo } from '../../ui/html.js';
import { useNow, Chips, HeaderSlot, Empty, Src, ExtLink, VideoPop } from '../../ui/kit.js';
import { hasHeb, teamName } from '../../core/i18n.js';
import { COMPS, CN, LINKS } from '../../data/constants.js';
import { ytId } from '../../data/media.js';
import { season, played, f1 } from '../../data/season.js';
import { SEASON } from '../../core/env.js';
import { finalOf } from '../home.js';
import { Bracket, hasBracket, run, grpRun, streakTx, pctTx, eqRows, useFit } from '../standings.js';
import { useStar } from '../air.js';
import { html, useState, cx, useApp, Icon, Crest, Photo, usePhoto, ME, DB, compLabel, won, isPend, D, fmt, fdLong, two, left, count, isCd, liveCap, Score, Bell, End, Acts, Quarters, where, months, split, tap, stop, isEn, venueName, posGroups } from '../looks/common.js';

export { useEffect, useRef, useMemo, useNow, Chips, HeaderSlot, Empty, Src, ExtLink, VideoPop, COMPS, CN, LINKS, ytId, season, played, f1, SEASON, finalOf, useStar };
export { html, useState, cx, useApp, Icon, Crest, Photo, usePhoto, ME, DB, compLabel, won, isPend, D, fmt, fdLong, two, left, count, isCd, liveCap, Score, Bell, End, Acts, Quarters, where, months, split, tap, stop, isEn, venueName, posGroups };

/* שם כמו ב-365Scores, בשפת האפליקציה. צריך אותו במקום שבו מפצלים או מודדים את הטקסט */
export const name = n => teamName(n);
/* משפט שנבנה משמות וממספרים: שתי שפות, כי התרגום הרגיל עובד רק על ביטויים שלמים */
export const tt = (he, en) => isEn() ? en : he;
export const plus = d => (d > 0 ? '+' : d < 0 ? '−' : '') + Math.abs(d);
/* גודל גופן לשורה אחת ברוחב w פיקסלים. r – רוחב ממוצע של אות ביחס לגודל */
export const line1 = (s, w, max, r = .56) => Math.floor(Math.min(max, w / (name(s).length * r))) + 'px';
export const word1 = (s, w, max, r = .56) => Math.floor(Math.min(max, w / (Math.max(...name(s).split(' ').map(x => x.length)) * r))) + 'px';
export const NAVS = [['home', 'בית', 'home'], ['sched', 'משחקים', 'cal'], ['stand', 'טבלאות', 'table'], ['roster', 'סגל', 'users'], ['more', 'עוד', 'more']];
export const nextUp = now => DB.F.filter(f => !f.r && !isPend(f, now)).sort((a, b) => a.t - b.t);
export const news = () => isEn() ? DB.NEWS.filter(n => !hasHeb(n.t)) : DB.NEWS;
export const ageOf = b => { const m = /^(\d+)\/(\d+)\/(\d{4})$/.exec(b || ''); return m ? Math.floor((Date.now() - Date.UTC(+m[3], m[2] - 1, +m[1])) / (365.25 * D)) : 0; };
export const bio = p => [p[2], p[3] && p[3] + ' מ׳', p[4], ageOf(p[5]) ? 'גיל ' + ageOf(p[5]) : ''].filter(Boolean).join(' · ');
export const statLine = w => `${w[4]} נק׳ · ${w[5]} ריב׳ · ${w[6]} אס׳`;
export const whenT = f => f.tbd ? 'לא סופי' : fmt.time(f.t);
export const LiveSc = ({ L }) => html`<${Score} r=${[L.jh ? L.hs : L.as, L.jh ? L.as : L.hs]} h=${L.jh}/>`;

/* המשחק הבא, הקודם, אלה שאחריו, והלייב */
export function useGames(ms = 15000) {
  const A = useApp(), now = useNow(ms), up = nextUp(now), nx = up[0], ls = DB.F.filter(f => f.r).sort((a, b) => b.t - a.t)[0];
  const L = A.live && nx && A.live.app === nx.id && (A.live.status !== 'pre' || now >= nx.t) && A.live.status !== 'end' ? A.live : null, c = nx && count(nx.t, now);
  return { A, now, up, nx, ls, L, v: L ? html`<${LiveSc} L=${L}/>` : c && c.v, l: L ? liveCap(L) : c && c.l, small: !!L, pd: DB.F.filter(f => isPend(f, now)).sort((a, b) => b.t - a.t)[0] };
}
export const Gate = ({ g, children }) => g.nx || g.ls ? children : html`<${Empty} title=${'עונת ' + SEASON} sub="משחקי העונה עוד לא נטענו לאפליקציה."/>`;
/* המקום של הפועל בליגה וביורוקאפ */
export function places() {
  const i = DB.LG.findIndex(r => r.n === ME), g = DB.EC.find(([, t]) => t.some(r => r[0] === ME)), j = g ? g[1].findIndex(r => r[0] === ME) : -1;
  return [i >= 0 && { k: 'league', n: 'ליגת ווינר', i: i + 1, w: DB.LG[i].w, l: DB.LG[i].l, of: DB.LG.length }, j >= 0 && g[1][j][1] != null && { k: 'euro', n: 'יורוקאפ', i: j + 1, w: g[1][j][1], l: g[1][j][2], of: g[1].length }].filter(Boolean);
}
export const top = k => season('all').pl.slice().sort((a, b) => b.avg[k] - a.avg[k]);
export const streak = () => { const p = played(); let n = 0; for (const f of p) { if (won(f) !== won(p[0])) break; n++; } return p.length ? { n, w: won(p[0]) } : { n: 0, w: true }; };
export const useSeason = () => useMemo(() => season('all'), [DB.PL.length, DB.F.filter(f => f.r).length]);

/* לוח המשחקים: סינון לפי מפעל, מעבר אל המשחק הבא, וחזרה למקום שבו היו */
const MEM = { fl: 'all', y: 0, k: 'league' };
export function useSched({ def = 'list', at = .3 } = {}) {
  const [vw, setVw] = useView(def), jump = vw === 'list';
  const A = useApp(), now = useNow(30000), [fl, setFl0] = useState(MEM.fl), ref = useRef(null), done = useRef(false), was = useRef(fl);
  const LV = A.live && A.live.status === 'live' && A.live.r ? A.live : null, ls = DB.F.filter(f => fl === 'all' || f.c === fl).sort((a, b) => a.t - b.t), nx = ls.find(f => !f.r && !isPend(f, now)), monthOf = t => fmt.month(t) + ' ' + fmt.dmy(t).slice(-4);
  const go = () => { const e = ref.current; if (jump && e && e.offsetHeight) { window.scrollTo(0, e.getBoundingClientRect().top + scrollY - innerHeight * at); return true; } window.scrollTo(0, 0); return !jump; };
  useEffect(() => { const y = A.returning() && MEM.y; MEM.y = 0; let n = 0; const f = () => { if (done.current) return true; if (y && document.body.scrollHeight > y) { window.scrollTo(0, y); return done.current = true; } return done.current = go(); }; if (f()) return; const t = setInterval(() => { if (f() || ++n > 20) clearInterval(t); }, 150); return () => clearInterval(t); }, []);
  useEffect(() => { if (was.current !== fl) { was.current = fl; go(); } }, [fl]);
  const wv = useRef(vw); useEffect(() => { if (wv.current !== vw) { wv.current = vw; done.current = true; go(); } }, [vw]);
  const items = [['all', 'הכל'], ...Object.keys(COMPS).filter(k => DB.F.some(f => f.c === k)).map(k => [k, CN[k] || COMPS[k]])];
  const lv = f => LV && LV.app === f.id ? LV : null, open = f => { MEM.y = scrollY; A.openGame(f); };
  return { A, now, fl, ls, nx, LV, ref, lv, open, cal: vw === 'cal' && ls.length ? html`<${Calendar} ls=${ls} nx=${nx} lv=${lv} now=${now} open=${open}/>` : null, ms: months(ls, monthOf), rec: a => { const r = a.filter(f => f.r), w = r.filter(won).length; return r.length ? { w, l: r.length - w } : null; },
    bar: html`<${HeaderSlot}><${ViewBar} items=${items} val=${fl} set=${k => { MEM.fl = k; setFl0(k); }} view=${vw} setView=${setVw}/><//>`, vw, none: ls.length ? null : html`<${Empty} title=${'עונת ' + SEASON} sub="לוח המשחקים עוד לא נטען לאפליקציה."/>` };
}
/* הטבלאות: שורות אחידות לכל המפעלים. G – [[כותרת, שורות, {מקום: כיתוב הקו}]] */
const grp = t => t.map((r, i) => ({ n: r[0], i: i + 1, w: r[1], l: r[2], d: r[3], s: grpRun(r), tag: r[4] || '' })), mine = G => G.slice().sort((a, b) => b[1].some(r => r[0] === ME) - a[1].some(r => r[0] === ME));
export { run };
export const pct = r => r.w + r.l ? r.w / (r.w + r.l) : 0;
/* שם קבוצה בטבלה תמיד בשורה אחת: אם אין לו מקום הכתב קטן */
const fitNames = () => document.querySelectorAll('.ft .fn b').forEach(e => { e.style.fontSize = ''; const w = e.getBoundingClientRect().width, own = e.parentElement.clientWidth - 6; if (w > own + .5) e.style.fontSize = Math.max(9.5, parseFloat(getComputedStyle(e).fontSize) * own / w * .985) + 'px'; });
/* הטבלה המלאה של כל העיצובים: משחקים, ניצחונות, הפסדים, הפרש, רצף ונקודות (בבתים: אחוז ניצחונות). רצף של שני משחקים ומעלה כתוב גם מתחת לשם. כל עיצוב מצייר אותה ב-css, וב-x אפשר להוסיף שורה משלו */
/* סימון הצבע שליד המיקום, כמו בקלאסי: ירוק, סגול ואדום לפי מה שהמקום נותן, ומקרא מתחת */
const MARK = { league: (r, i) => i < 6 ? 'g' : i < 10 ? 'p' : 'r', euro: (r, i) => i < 4 ? 'g' : '', wcup: r => /רבע/.test(r.tag) ? 'g' : /פליי/.test(r.tag) ? 'p' : '' };
const LEG = { league: [['g', 'פלייאוף'], ['p', 'פליי-אין'], ['r', 'בית תחתון']], euro: [['g', 'עולות לשלב הבא']], wcup: [['g', 'רבע גמר'], ['p', 'פליי-אין']] };
export const Full = ({ S, x }) => html`${S.G.map(([t, R, cut]) => { const L = R.some(r => r.p != null), H = ['מש׳', 'נצ׳', 'הפ׳', html`<span class="ltr">+/-</span>`, 'רצף', L ? 'נק׳' : '% נצ׳'];
  return html`<section key=${t} class="ft-s">${t ? html`<h2>${t}</h2>` : null}<div class=${cx('ft', !L && 'g')} role="table"><div class="fr fh" role="row"><span role="columnheader">#</span><span></span><span role="columnheader" class="fn">קבוצה</span>${H.map((h, i) => html`<span key=${i} role="columnheader">${h}</span>`)}</div>
    ${R.map((r, i) => { const e = r.w == null, c = [e ? '—' : r.w + r.l, r.w ?? '—', r.l ?? '—', r.d == null ? '—' : html`<span class="ltr">${plus(r.d)}</span>`, streakTx(r.s), L ? r.p : e ? '—' : pctTx(r.w, r.l)], q = cut[i + 1] && R.length > i + 1, mk = MARK[S.k] && MARK[S.k](r, i);
      return html`<div key=${r.n} class=${cx('fr', r.n === ME && 'me', q && 'q')} role="row" style=${{ '--p': Math.round(pct(r) * 100) + '%' }}><span class="fi num" role="cell">${r.i}</span><span class="fc"><${Crest} n=${r.n} s=${24}/></span><span class="fn" role="cell"><b>${r.n}</b>${run(r.s) ? html`<i>${run(r.s)}</i>` : null}${r.tag ? html`<i class="ft-q">${r.tag}</i>` : null}</span>${c.map((v, j) => html`<span key=${j} class=${cx('num', 'k' + j)} role="cell">${v}</span>`)}${x ? x(r) : null}${mk ? html`<span class=${'fm mk-' + mk}></span>` : null}</div>${q ? html`<p class="fq" key=${'c' + i}><span>${cut[i + 1]}</span></p>` : null}`; })}</div></section>`; })}${S.G.length && LEG[S.k] ? html`<div class="legend ft-l">${LEG[S.k].map(([c, l]) => html`<span key=${c}><i class=${'mk-' + c}></i>${l}</span>`)}</div>` : null}`;
export function useStand(arg) {
  const [k0, setK0] = useState(arg || MEM.k), has = { league: DB.LG.length, euro: DB.EC.length, wcup: DB.WC.G.length || hasBracket('wcup'), cup: hasBracket('cup') }, ks = Object.keys(has).filter(k => has[k]), k = ks.includes(k0) ? k0 : ks[0];
  const set = v => { MEM.k = v; setK0(v); window.scrollTo(0, 0); };
  const G = k === 'league' ? [['', DB.LG.map((r, i) => ({ ...r, i: i + 1, g: r.g ?? r.w + r.l })), { 6: 'עד כאן פלייאוף', 10: 'עד כאן פליי-אין' }]] : k === 'euro' ? mine(DB.EC).map(([n, t]) => [n, grp(t), { 4: 'עד כאן השלב הבא' }]) : k === 'wcup' ? mine(DB.WC.G).map(([n, t]) => [n, grp(t), {}]) : [];
  useFit(() => { fitNames(); eqRows(); });
  return { k, G, bar: html`<${HeaderSlot}><${Chips} items=${ks.map(x => [x, CN[x] || COMPS[x]])} val=${k} set=${set} label="מפעל"/><//>`, none: k ? null : html`<${Empty} title="אין עדיין נתונים" sub=${'עונת ' + SEASON}/>`,
    foot: html`${hasBracket(k) ? html`<div class="w-br"><${Bracket} k=${k}/></div>` : null}<${Src}>הנתונים: הטבלאות הרשמיות של המפעלים ו-365Scores<//>` };
}
export const NoSquad = () => html`<${Empty} title=${'עונת ' + SEASON} sub="הסגל עוד לא נטען לאפליקציה."><${ExtLink} href=${LINKS.club + '/team'}>הסגל באתר הרשמי<//><//>`;
export const Staff = ({ cls }) => html`<section class=${cx('w-staff', cls)}><h2>צוות האימון</h2>${DB.ST.map((x, i) => html`<p key=${i}><b>${x[1]}</b><i>${x[0]}</i></p>`)}${DB.OF.length ? html`<h2>בעלי תפקידים</h2>${DB.OF.map((x, i) => html`<p key=${i}><b>${x[1]}</b><i>${x[0]}</i></p>`)}` : null}</section>`;
/* כל מה שיש ב"עוד": [שם, סמל, פעולה, מה יש בפנים, מונה] */
export function useLinks() {
  const A = useApp(), s = useSeason(), N = news(), un = A.notes.filter(n => !n.r).length;
  return [['סטטיסטיקה', 'chart', () => A.go('stats'), `${s.w} נצ׳ · ${s.l} הפ׳`], ['תקצירים', 'play', () => A.go('clips'), played().filter(ytId).length + ' סרטונים'], ['חדשות', 'news', () => A.go('news'), N[0] ? N[0].t : ''], ['הכרטיסים שלי', 'qr', () => A.go('mytix'), 'כרטיסים ומנויים ששמרת'], ['כרטיסים', 'tix', () => A.go('tix'), 'רכישת כרטיסים למשחקים'], ['חנות', 'bag', () => A.go('shop'), 'החנות הרשמית'], ['מנוי', 'card', () => A.go('mem'), 'אזור המנויים'], ['התראות', 'bell', A.openDrawer, un ? un + ' חדשות' : '', un], ['הגדרות', 'cog', A.openSettings, '']];
}
/* מספר התראות שלא נקראו, על הכפתור של "עוד" */
export const Dot = () => { const A = useApp(), n = A.notes.filter(x => !x.r).length; return n ? html`<em class="w-dot num">${n}</em>` : null; };
export const NewsList = ({ n = 4, cls, skip = 0 }) => html`<div class=${cx('w-news', cls)}>${news().slice(skip, skip + n).map(x => html`<a key=${x.u || x.t} href=${x.u} target="_blank" rel="noopener noreferrer">${x.t}</a>`)}</div>`;
export function NewsImg({ i = 0 }) { const n = news()[i] || {}, [bad, setBad] = useState(false); return !n.i || bad ? null : html`<img class="w-nimg" src=${n.i} alt="" referrerPolicy="no-referrer" onError=${() => setBad(true)}/>`; }
/* ערכים שנשמרים במכשיר */
export const store = { get: (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
export const avgOf = (s, p) => s.pl.find(x => x.p === p);
export const Avgs = ({ x, cls }) => x ? html`<div class=${cx('w-avg', cls)}>${[['נק׳', 'pts'], ['ריב׳', 'reb'], ['אס׳', 'ast'], ['דק׳', 'min']].map(([l, k]) => html`<span key=${k}><b class="num ltr">${f1(x.avg[k])}</b><i>${l}</i></span>`)}</div>` : null;
