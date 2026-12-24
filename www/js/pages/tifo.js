/* הפריסות של עיצוב "תפאורה": פסי צבע מקצה לקצה, ומספר אחד ענק שהקהל מרים בקלפים (קנבס). קלף שמשתנה מתהפך, בגל.
   בשאר העיצובים העמודים נשארים כמו שהם */
import { venueName, isEn, t as tr } from '../core/i18n.js';
import { html, Fragment, useState, useEffect, useRef, cx } from '../ui/html.js';
import { Icon } from '../ui/icons.js';
import { useApp, Crest, Photo, VideoPop } from '../ui/kit.js';
import { LiveQ } from '../ui/score.js';
import { ME } from '../data/constants.js';
import { compLabel, won } from '../data/store.js';
import { H, D, fmt, fdLong } from '../core/env.js';
import { ytId, hlUrl } from '../data/media.js';
import { shareStory } from '../features/story.js';

const isPend = (f, now) => !f.r && f.t < now - 4 * H;
const key = fn => e => { if (e.key === 'Enter' && e.target === e.currentTarget) fn(); };
const stop = fn => e => { e.stopPropagation(); fn(); };

/* ---------- הפסיפס ---------- */
const FONT = { 0: '01110100011000110001100011000101110', 1: '00100011000010000100001000010001110', 2: '01110100010000100110010001000011111', 3: '01110100010000100110000011000101110', 4: '00010001100101010010111110001000010', 5: '11111100001111000001000011000101110', 6: '00110010001000011110100011000101110', 7: '11111000010001000100010000100001000', 8: '01110100011000101110100011000101110', 9: '01110100011000101111000010001001100' };
const COLS = 36, REDS = ['#C81616', '#D01A1A', '#BD1212', '#D52222'], WHITES = ['#FFFFFF', '#F6F1F1', '#FFFFFF', '#EFE9E9'];
const shade = i => (i * 7919 >> 3) % 4;
const wOf = c => c === ':' ? 1 : c === '-' ? 3 : 5;
/* איזה קלפים לבנים: הספרות במרכז, מוגדלות פי 2 כשיש מקום */
function cells(text, rows) {
  const on = new Uint8Array(COLS * rows), one = [...text].reduce((s, c) => s + wOf(c) + 1, -1), k = one * 2 <= COLS - 2 && rows >= 16 ? 2 : 1;
  let x = Math.floor((COLS - one * k) / 2); const y = Math.floor((rows - 7 * k) / 2), put = (cx, cy) => { for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) { const X = cx + a, Y = cy + b; if (X >= 0 && X < COLS && Y >= 0 && Y < rows) on[Y * COLS + X] = 1; } };
  for (const c of text) { const w = wOf(c);
    for (let r = 0; r < 7; r++) for (let i = 0; i < w; i++) if (c === ':' ? r === 2 || r === 4 : c === '-' ? r === 3 : FONT[c] && FONT[c][r * 5 + i] === '1') put(x + i * k, y + r * k);
    x += (w + 1) * k; }
  return on;
}
export function Mosaic({ text, rows = 20 }) {
  const ref = useRef(null), st = useRef({ cur: null, raf: 0 });
  useEffect(() => {
    const cv = ref.current, S = st.current; if (!cv) return;
    const next = cells(text, rows), prev = S.cur && S.cur.length === next.length ? S.cur : new Uint8Array(COLS * rows), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    S.cur = next;
    const draw = el => { const W = cv.clientWidth, d = Math.min(3, window.devicePixelRatio || 1), c = W / COLS; if (!W) return true;
      if (cv.width !== Math.round(W * d) || cv.height !== Math.round(c * rows * d)) { cv.width = Math.round(W * d); cv.height = Math.round(c * rows * d); }
      const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, c * rows); let busy = false;
      for (let i = 0; i < next.length; i++) { const x = i % COLS, y = i / COLS | 0; let v = next[i], s = 1;
        if (prev[i] !== v) { const p = Math.max(0, Math.min(1, (el - x * 22 - y * 9) / 340)); if (p < 1) busy = true; if (p < .5) v = prev[i]; s = Math.abs(Math.cos(p * Math.PI)); }
        g.fillStyle = (v ? WHITES : REDS)[shade(i)]; const h = (c - 1.4) * s; g.fillRect(x * c + .7, y * c + c / 2 - h / 2, c - 1.4, h); }
      return busy; };
    cancelAnimationFrame(S.raf); const t0 = performance.now(), end = 1e6;
    const loop = t => { if (draw(still ? end : t - t0)) S.raf = requestAnimationFrame(loop); }; S.raf = requestAnimationFrame(loop);
    let ro = null; try { ro = new ResizeObserver(() => draw(performance.now() - t0)); ro.observe(cv); } catch (e) { }
    return () => { cancelAnimationFrame(S.raf); ro && ro.disconnect(); };
  }, [text, rows]);
  return html`<canvas ref=${ref} class="tf-mo" style=${{ aspectRatio: COLS + ' / ' + rows }} aria-hidden="true"></canvas>`;
}

/* ---------- בית ---------- */
const two = v => String(v).padStart(2, '0');
function Hero({ g, now, L }) {
  const A = useApp(), on = !!A.rem[g.id], left = Math.max(0, g.t - now), days = left >= D, hm = g.h ? ME : g.o, aw = g.h ? g.o : ME;
  const n = Math.floor(left / D), text = L ? (isEn() ? L.hs + '-' + L.as : L.as + '-' + L.hs) : days ? String(n) : left ? two(left / H | 0) + ':' + two((left % H) / 6e4 | 0) : '0';
  const cap = L ? (L.status === 'live' ? L.st : 'ממתינים לשריקת הפתיחה') : days ? (n === 1 ? 'יום אחד עד המשחק' : 'ימים עד המשחק') : left ? 'שעות ודקות עד המשחק' : 'המשחק התחיל';
  return html`<article class="tf-hero"><div class="tf-top"><b>${L ? html`<span class="live-pill">לייב</span>` : 'המשחק הבא'}</b><span>${compLabel(g)}</span></div>
    <${Mosaic} text=${text} rows=${L ? 15 : 20}/>
    <div class="tf-cap">${cap}${L && L.status === 'live' && L.clock ? html` · <span class="ltr num">${L.clock}</span>` : null}</div>
    <div class="tf-vs">${L ? html`<div class="tf-sides"><span><${Crest} n=${hm} s=${44}/><b>${hm}</b></span><span><${Crest} n=${aw} s=${44}/><b>${aw}</b></span></div><${LiveQ} L=${L} hm=${hm} aw=${aw}/>`
      : html`<div class="tf-opp"><h2>${g.o}</h2><${Crest} n=${g.o} s=${84}/></div><p>${fdLong(g)}</p><p>${g.h ? 'משחק בית' : 'משחק חוץ'}${g.v ? html` · ${venueName(g.v)}` : null}</p>`}</div>
    <div class="tf-act"><button onClick=${() => A.openGame(g)} class="go">לעמוד המשחק</button>
      ${!L && left ? html`<button onClick=${() => A.togRem(g)} aria-label=${on ? 'ביטול תזכורת' : 'תזכורת למשחק'} aria-pressed=${String(on)} class=${cx('ic', on && 'on')}><${Icon} n=${on ? 'bellOn' : 'bell'} s=${24}/></button>` : null}
      <button onClick=${() => shareStory(A.storyUI, g, L, 'המשחק הבא')} aria-label="שיתוף לסטורי" class="ic"><${Icon} n="share" s=${24}/></button></div></article>`;
}
const Score = ({ r, h }) => html`<span class="tf-sc num"><span class=${h ? 'j' : ''}>${h ? r[0] : r[1]}</span><i>–</i><span class=${h ? '' : 'j'}>${h ? r[1] : r[0]}</span></span>`;
/* פס של משחק: אדום – בית, שחור – חוץ. היום בחודש ענק */
function Band({ g, open, lv, pend, kicker, acts }) {
  const A = useApp(), on = !!A.rem[g.id], w = g.r && won(g);
  return html`<div role="button" tabindex="0" onClick=${open} onKeyDown=${key(open)} class=${cx('tf-g', g.h ? 'h' : 'a')}>${kicker ? html`<span class="tf-k">${kicker}</span>` : null}<div class="tf-row">
    <span class="tf-day"><b class="num">${fmt.day(g.t)}</b><i>${fmt.wd(g.t)}</i></span>
    <span class="tf-mid"><b>${g.o}</b><i>${g.h ? 'בית' : 'חוץ'} · ${compLabel(g)}</i></span>
    ${lv ? html`<span class="tf-end"><${Score} r=${lv.r} h=${g.h}/><span class="live-pill">לייב</span></span>`
    : g.r ? html`<span class="tf-end"><${Score} r=${g.r} h=${g.h}/><em>${w ? 'ניצחון' : 'הפסד'}</em></span>`
    : pend ? html`<span class="tf-end"><em>ממתין<br/>לתוצאה</em></span>`
    : html`<span class="tf-end"><b class=${cx('num', g.tbd && 'tbd')}>${g.tbd ? 'לא סופי' : fmt.time(g.t)}</b><button onClick=${stop(() => A.togRem(g))} aria-label=${on ? 'ביטול תזכורת' : 'תזכורת למשחק'} aria-pressed=${String(on)} class=${cx('tf-bell', on && 'on')}><${Icon} n=${on ? 'bellOn' : 'bell'} s=${19}/></button></span>`}</div>${acts || null}</div>`;
}
export function TifoGames({ cards, now, L, finalOf }) {
  const A = useApp(), [vid, setVid] = useState(null), nx = cards.find(c => c[0] === 'next');
  return html`<div class="tf-games">${nx ? html`<${Hero} g=${nx[1]} now=${now} L=${L}/>` : null}
    ${cards.filter(c => c[0] !== 'next').map(([k, g]) => html`<${Band} key=${k} g=${g} open=${() => A.openGame(g)} pend=${k === 'pend'} kicker=${k === 'after' ? 'המשחק שאחריו' : 'המשחק הקודם'}
      acts=${g.r ? html`<div class="tf-two"><button onClick=${stop(() => ytId(g) ? setVid(g) : window.open(hlUrl(g), '_blank', 'noopener'))}><${Icon} n="play" s=${17}/>תקציר</button><button onClick=${stop(() => finalOf(g).then(F => shareStory(A.storyUI, g, F)))}><${Icon} n="share" s=${17}/>שיתוף</button></div>` : null}/>`)}
    ${vid ? html`<${VideoPop} id=${ytId(vid)} title=${'תקציר: ' + (vid.h ? ME + ' – ' + vid.o : vid.o + ' – ' + ME)} onClose=${() => setVid(null)}/>` : null}</div>`;
}

/* ---------- לוח המשחקים ---------- */
export function TifoList({ ls, open, monthOf, LV }) {
  const now = Date.now();
  return html`<div class="tf-list">${ls.map((f, i) => { const mo = monthOf(f.t), newMo = !i || monthOf(ls[i - 1].t) !== mo;
    return html`<${Fragment} key=${f.id}>${newMo ? html`<h2 class="tf-mon">${mo}</h2>` : null}<${Band} g=${f} open=${() => open(f)} lv=${LV && LV.app === f.id ? LV : null} pend=${isPend(f, now)}/><//>`; })}</div>`;
}

/* ---------- טבלאות: המקום של הפועל בפסיפס ---------- */
export function TifoRank({ rows }) {
  const i = rows.findIndex(r => r.n === ME), r = rows[i];
  return r ? html`<div class="tf-hero rank"><${Mosaic} text=${String(i + 1)} rows=${16}/><div class="tf-cap">${`מקום ${i + 1}`} · <span class="num">${r.w} נצ׳ · ${r.l} הפ׳</span></div></div>` : null;
}

/* ---------- סגל: לוח דמקה מקצה לקצה, תמונות בהדפס ---------- */
export function TifoSquad({ list }) {
  const A = useApp();
  return html`<div class="tf-squad">${list.map(p => { const [a, ...b] = (isEn() ? tr(String(p[1])) : String(p[1])).split(' '); return html`<button key=${p[0] + p[1]} onClick=${() => A.openPlayer(p)} class="tf-p" aria-label=${p[1]}>
    <span class="im"><${Photo} u=${p[6]} k=${p[9]} fallback="" cls="abs-fill"/></span><b class="no num">${p[0]}</b><span class="nm"><i>${a}</i><b>${b.join(' ')}</b><small>${p[2]} · ${p[3]} מ׳</small></span></button>`; })}</div>`;
}

/* ---------- סטטיסטיקה: אחוז ההצלחה בפסיפס ---------- */
export const TifoStats = ({ s }) => html`<div class="tf-hero rank tf-stats"><${Mosaic} text=${String(s.pct)} rows=${20}/><div class="tf-cap"><span class="num ltr">${s.pct}%</span> הצלחה · ${s.w} ניצחונות · ${s.l === 1 ? 'הפסד אחד' : s.l + ' הפסדים'}</div></div>`;
