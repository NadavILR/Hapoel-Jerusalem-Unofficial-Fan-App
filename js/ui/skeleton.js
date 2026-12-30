/* שלד טעינה שנבנה מהעמוד עצמו: הטקסט מוסתר ובמקום כל שורה מופיע פס באותו מקום, רוחב וצבע; תמונות וסמלים הופכים לצורות (ב-CSS).
   המשטחים, הצבעים והפריסה נשארים של העיצוב הפעיל. צורת הפסים והתנועה של כל עיצוב: css/skeleton.css */
import { scene } from './motion.js';
import { html, useRef, useLayoutEffect } from './html.js';

function bars(src, box) {
  box.textContent = ''; const o = box.getBoundingClientRect(), W = innerWidth, H = innerHeight, nav = document.getElementById('nav'), bot = nav ? nav.getBoundingClientRect().top : H, hd = document.getElementById('hd'), hr = hd && hd.getBoundingClientRect(), top = hr && getComputedStyle(hd).pointerEvents !== 'none' ? hr.bottom : 0;
  const out = [], CS = new Map(), clips = new Map(), cs = e => { let c = CS.get(e); if (!c) CS.set(e, c = getComputedStyle(e)); return c; };
  /* האזור הגלוי של אלמנט אחרי כל מי שחותך אותו */
  const clip = e => { if (!e || e === src.parentElement) return [0, top - 40, W, bot + 40]; let c = clips.get(e); if (c) return c; c = clip(e.parentElement); if (cs(e).overflowX !== 'visible' || cs(e).overflowY !== 'visible') { const r = e.getBoundingClientRect(); c = [Math.max(c[0], r.left), Math.max(c[1], r.top), Math.min(c[2], r.right), Math.min(c[3], r.bottom)]; } clips.set(e, c); return c; };
  /* מודדים את המקום הסופי: תנועה שבאמצע (למשל ספרת השניות שמתחלפת) מסתיימת מיד */
  if (src.getAnimations) for (const a of src.getAnimations({ subtree: true })) { const t = a.effect && a.effect.getComputedTiming(); if (t && t.iterations !== Infinity) try { a.finish(); } catch (x) { } }
  src.classList.add('sk-hit');
  const w = document.createTreeWalker(src, NodeFilter.SHOW_TEXT), rg = document.createRange();
  for (let n; (n = w.nextNode());) {
    const e = n.parentElement; if (!e || !n.data.trim() || e.closest('svg, select, option, script, style')) continue; const s = cs(e); if (s.visibility === 'hidden' || +s.opacity === 0) continue;
    rg.selectNodeContents(n); const c = clip(e), fs = parseFloat(s.fontSize) || 14;
    for (const r of rg.getClientRects()) {
      const h = Math.max(6, fs * .62), y = r.top + (r.height - h) / 2, l = Math.max(r.left, c[0]), R = Math.min(r.right, c[2]); if (R - l < 3 || y < c[1] || y + h > c[3] + 2) continue;
      const cx = (l + R) / 2, cy = y + h / 2; if (cx >= 0 && cx < W && cy >= 0 && cy < H) { const t = document.elementsFromPoint(cx, cy).find(x => src.contains(x)); if (t && t !== e && !e.contains(t) && !t.contains(e) && !t.matches('.cu .ph, .lk-cd *, .cd *')) continue; }
      out.push([l, y, R, h, s.color, s.zIndex]);
    }
  }
  src.classList.remove('sk-hit');
  /* קטעים צמודים באותה שורה הם פס אחד */
  out.sort((a, b) => Math.abs(a[1] - b[1]) > 2 ? a[1] - b[1] : a[0] - b[0]); const f = document.createDocumentFragment(); let p = null; const add = () => { if (!p) return; const i = document.createElement('i'); i.style.cssText = `left:${(p[0] - o.left).toFixed(1)}px;top:${(p[1] - o.top).toFixed(1)}px;width:${(p[2] - p[0]).toFixed(1)}px;height:${p[3].toFixed(1)}px;color:${p[4]};--d:${Math.round(p[1] * .9)}ms`; f.appendChild(i); };
  for (const b of out) { if (p && Math.abs(p[1] - b[1]) < 3 && Math.abs(p[3] - b[3]) < 3 && b[0] - p[2] < 7 && b[0] >= p[0] && p[4] === b[4]) p[2] = Math.max(p[2], b[2]); else { add(); p = b.slice(); } } add(); box.appendChild(f);
}
export function Skeletal({ on, hidden, children }) {
  const src = useRef(null), box = useRef(null), was = useRef(false);
  useLayoutEffect(() => {
    const e = src.current, b = box.current; if (!e || !b) return;
    if (!on) { if (was.current) scene(e); was.current = false; b.textContent = ''; return; }
    was.current = true; let raf = 0; const run = () => { raf = 0; bars(e, b); }, q = () => { if (!raf) raf = requestAnimationFrame(run); }; run();
    const mo = new MutationObserver(q); mo.observe(e, { childList: true, characterData: true, subtree: true }); const ro = new ResizeObserver(q); ro.observe(e); if (document.fonts) document.fonts.ready.then(() => { if (was.current) q(); }); addEventListener('scroll', q, { passive: true }); addEventListener('resize', q);
    return () => { cancelAnimationFrame(raf); mo.disconnect(); ro.disconnect(); removeEventListener('scroll', q); removeEventListener('resize', q); };
  }, [on]);
  return html`<div ref=${src} hidden=${hidden} class=${on ? 'sk-src' : ''} aria-busy=${on ? 'true' : undefined}>${children}</div><div ref=${box} class="sk-bars" aria-hidden="true"></div>`;
}
