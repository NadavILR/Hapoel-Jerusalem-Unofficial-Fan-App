/* תצוגת לוח שנה של עמוד המשחקים, משותפת לכל העיצובים. כל עיצוב מצייר אותה בעצמו (css/worlds.css, "לוח שנה") */
import { useRef, useEffect } from '../../ui/html.js';
import { html, useState, cx, Icon, Crest, DB, compLabel, won, isPend, fmt, isEn, venueName, tap, End } from './common.js';
import { HeaderAct } from '../../ui/kit.js';
import { holidays } from '../../data/holidays.js';

const KEY = 'hpj-sview', tt = (he, en) => isEn() ? en : he;
const read = def => { try { const v = localStorage.getItem(KEY); return v === 'cal' || v === 'list' ? v : def; } catch (e) { return def; } };
/* רשימה או לוח שנה. הבחירה נשמרת בין כניסות ומשותפת לכל העיצובים */
export function useView(def = 'list') {
  const [v, set] = useState(() => read(def));
  return [v, k => { try { localStorage.setItem(KEY, k); } catch (e) { } set(k); }];
}
/* מעבר בין רשימה ללוח שנה: כפתור אחד ליד הפעמון, ועליו האייקון של התצוגה שאליה עוברים */
export const ViewBtn = ({ view, setView }) => { const to = view === 'cal' ? 'list' : 'cal'; return html`<${HeaderAct}><button class="icon-btn press hd-view" aria-label=${to === 'cal' ? 'לוח שנה' : 'רשימה'} onClick=${() => setView(to)}><${Icon} key=${to} n=${to} s=${22}/></button><//>`; };

const ym = t => { const [, m, y] = fmt.dmy(t).split('.').map(Number); return y * 12 + m - 1; };
const line = (h, a) => isEn() ? h + '-' + a : a + '-' + h, sc = (r, h) => h ? line(r[0], r[1]) : line(r[1], r[0]);
const MEM = { m: null, d: null };
/* שם החג בתוך המשבצת של היום */
export const Hol = ({ h }) => h ? html`<small class="hol">${tt(h[0], h[1])}</small>` : null;
export function Calendar({ ls, nx, lv, now, open }) {
  const [, re] = useState(0), pan = useRef(null), sw = useRef(null), user = useRef(false), upd = o => { Object.assign(MEM, o); re(n => n + 1); };
  const all = DB.F.map(f => ym(f.t)), lo = Math.min(...all), hi = Math.max(...all), last = ls.filter(f => f.r).pop(), at = ym((nx || last || ls[0]).t), cur = MEM.m != null && MEM.m >= lo && MEM.m <= hi ? MEM.m : at;
  const y = Math.floor(cur / 12), mo = cur % 12, first = new Date(Date.UTC(y, mo, 1)).getUTCDay(), days = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate(), M = ls.filter(f => ym(f.t) === cur), by = {}; M.forEach(f => { (by[fmt.day(f.t)] = by[fmt.day(f.t)] || []).push(f); });
  const HD = holidays(y, mo), nowM = ym(now), today = nowM === cur ? fmt.day(now) : nowM > cur ? 99 : 0, pick = M.find(f => f === nx) || M.filter(f => f.r).pop() || M[0], sel = by[MEM.d] ? MEM.d : pick && fmt.day(pick.t), R = M.filter(f => f.r), w = R.filter(won).length;
  const go = n => { if (n >= lo && n <= hi && n !== cur) upd({ m: n, d: null }); };
  /* מפעל שאין לו משחקים בחודש המוצג: עוברים לחודש הקרוב שיש בו */
  const key = ls.map(f => f.id).join(), was = useRef(key);
  useEffect(() => { if (was.current === key) return; was.current = key; if (!M.length) upd({ m: at, d: null }); }, [key]);
  useEffect(() => { if (!user.current) return; user.current = false; const e = pan.current; if (e) e.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [sel]);
  const start = e => { const t = e.touches[0]; sw.current = e.touches.length === 1 ? [t.clientX, t.clientY] : null; }, end = e => { const s = sw.current; sw.current = null; if (!s) return; const t = e.changedTouches[0], dx = t.clientX - s[0], dy = t.clientY - s[1]; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.6) go(cur + (dx > 0 === !isEn() ? 1 : -1)); };
  /* במסך נמוך: שבוע שיש בו משחק ביום חג גבוה יותר, כדי שגם הסמל וגם שם החג ייכנסו */
  const rows = Array.from({ length: Math.ceil((first + days) / 7) }, (_, w) => Array.from({ length: 7 }, (_, d) => w * 7 + d - first + 1).some(n => by[n] && HD[n]) ? 'minmax(0, 1.5fr)' : 'minmax(0, 1fr)').join(' ');
  const mid = Date.UTC(y, mo, 15, 12);
  return html`<section class="mc" onTouchStart=${start} onTouchEnd=${end}>
    <div class="mc-h"><button disabled=${cur <= lo} onClick=${() => go(cur - 1)} aria-label="החודש הקודם"><${Icon} n="back" s=${22}/></button><div role="heading" aria-level="2" aria-live="polite" class="mc-t"><span>${fmt.month(mid)} ${y}</span><i class="num">${R.length ? html`${w} נצ׳ · ${R.length - w} הפ׳` : '\u00a0'}</i></div><button disabled=${cur >= hi} onClick=${() => go(cur + 1)} aria-label="החודש הבא"><${Icon} n="fwd" s=${22}/></button></div>
    <div class="mc-w" aria-hidden="true">${tt(['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'], ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']).map(x => html`<i key=${x}>${x}</i>`)}</div>
    <div class="mc-g fade-in" key=${cur} style=${{ '--gr': rows }}>${Array.from({ length: first }, (_, i) => html`<span key=${'e' + i} class="mc-e"></span>`)}${Array.from({ length: days }, (_, i) => { const n = i + 1, f = by[n] && by[n][0], L = f && lv(f), c = [n === today && 'td', n < today && 'ps'];
      return f ? html`<button key=${n} class=${cx('mc-m', f.h ? 'h' : 'a', L ? 'lv' : f.r ? won(f) ? 'w' : 'l' : 'u', f === nx && 'nx', n === sel && 'on', ...c)} aria-pressed=${String(n === sel)} aria-label=${f.o + ' ' + fmt.dm(f.t) + (HD[n] ? ' · ' + tt(...HD[n]) : '')} onClick=${() => { if (n === sel) return open(f); user.current = true; upd({ m: cur, d: n }); }}><b class="num">${n}</b><span class="im"><${Crest} n=${f.o} s=${26}/></span><em class="num ltr">${L ? sc(L.r, f.h) : f.r ? sc(f.r, f.h) : isPend(f, now) ? tt('ממתין', 'Pending') : f.tbd ? tt('לא סופי', 'TBD') : fmt.time(f.t)}</em><${Hol} h=${HD[n]}/></button>` : html`<span key=${n} class=${cx('mc-d', ...c)}><b class="num">${n}</b><${Hol} h=${HD[n]}/></span>`; })}</div>
    <div class="mc-l"><span><i class="h"></i>בית</span><span><i class="a"></i>חוץ</span><span class="w">ניצחון</span><span class="l">הפסד</span>${nx && cur !== at ? html`<button onClick=${() => upd({ m: at, d: null })}>המשחק הקרוב</button>` : null}</div>
    <div class="mc-ps" ref=${pan}>${M.length ? by[sel].map(f => html`<div key=${f.id} class=${cx('mc-p', f.h ? 'h' : 'a')} ...${tap(() => open(f))}><${Crest} n=${f.o} s=${44}/><span class="tx"><b>${f.o}</b><i>${fmt.weekday(f.t)} ${fmt.dm(f.t)} · ${f.h ? 'בית' : 'חוץ'}${HD[sel] ? html`<span class="mc-hd"> · ${tt(...HD[sel])}</span>` : null}</i><i>${compLabel(f)}</i>${f.v ? html`<i>${venueName(f.v)}</i>` : null}</span><${End} g=${f} lv=${lv(f)} now=${now}/><${Icon} n="fwd" s=${18} cls="go"/></div>`) : html`<p class="mc-n">אין משחקים בחודש הזה</p>`}</div></section>`;
}
