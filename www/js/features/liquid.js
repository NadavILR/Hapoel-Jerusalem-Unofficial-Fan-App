/* עיצוב "זכוכית נוזלית": שבירת אור אמיתית בשולי הכותרת, הניווט והעדשה של הלשונית הפעילה.
   לכל משטח נבנית מפת הסטה לפי הגודל והרדיוס שלו, והיא מוזנת ל-backdrop-filter דרך פילטר SVG (Chromium / WebView).
   בלי תמיכה נשאר הטשטוש הרגיל שב-CSS. הקוד נטען רק כשהעיצוב הזה נבחר. */
const NS = 'http://www.w3.org/2000/svg';
const SURF = [
  /* סלקטור, משתנה CSS, רדיוס, רוחב השוליים, עוצמת השבירה (px), הגדלה במרכז, טשטוש, פיזור צבע */
  { sel: '#nav .nav-in', id: 'nav', r: 30, b: 22, f: 26, m: 0, blur: 4, disp: .1 },
  { sel: '#nav .nav-ind', id: 'lens', r: 25, b: 6, f: 4, m: 1, blur: 0, disp: .16, box: true },
  { sel: '#hd', id: 'hd', r: 28, b: 20, f: 24, m: 0, blur: 3, disp: 0, cap: true }
];
let svg = null, ro = null, tries = 0;
const el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };

/* מפת הסטה: בשוליים דוגמים פנימה לפי הנורמל (כמו שפה קמורה של זכוכית), ובעדשה גם מעט לעבר המרכז */
function map(w, h, r, b, f, m) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), im = x.createImageData(w, h), D = im.data, max = f + m, hx = w / 2, hy = h / 2; r = Math.min(r, hx, hy);
  for (let j = 0, i = 0; j < h; j++) for (let k = 0; k < w; k++, i += 4) {
    const px = k + .5 - hx, py = j + .5 - hy, qx = Math.abs(px) - (hx - r), qy = Math.abs(py) - (hy - r);
    let nx, ny, d; if (qx > 0 && qy > 0) { const l = Math.hypot(qx, qy) || 1; nx = qx / l; ny = qy / l; d = r - l; } else if (qx > qy) { nx = 1; ny = 0; d = r - qx; } else { nx = 0; ny = 1; d = r - qy; }
    const t = d <= 0 ? 1 : d >= b ? 0 : 1 - d / b, e = f * t * t;
    const vx = -(Math.sign(px) * nx * e + px / hx * m), vy = -(Math.sign(py) * ny * e + py / hy * m);
    D[i] = 127.5 + 127.5 * vx / max; D[i + 1] = 127.5 + 127.5 * vy / max; D[i + 2] = 128; D[i + 3] = 255;
  }
  x.putImageData(im, 0, 0); return c.toDataURL();
}

function build(s) {
  const host = document.querySelector(s.sel); if (!host || !svg) return;
  let w, h; if (s.box) { w = host.offsetWidth + 8; h = host.offsetHeight; } else { const q = host.getBoundingClientRect(), st = parseFloat(getComputedStyle(host).paddingTop) || 0; w = Math.round(s.cap ? Math.min(q.width, 720) - 16 : q.width); h = Math.round(s.cap ? q.height - st - 8 : q.height); }
  if (w < 20 || h < 20 || s.k === w + 'x' + h) return; s.k = w + 'x' + h;
  const old = svg.querySelector('#lq-' + s.id); if (old) old.remove();
  const F = el('filter', { id: 'lq-' + s.id, filterUnits: 'userSpaceOnUse', x: 0, y: 0, width: w, height: h, 'color-interpolation-filters': 'sRGB' }, svg);
  el('feImage', { href: map(w, h, s.r, s.b, s.f, s.m), x: 0, y: 0, width: w, height: h, preserveAspectRatio: 'none', result: 'm' }, F);
  el('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: s.blur || .01, result: 'g' }, F);
  const sc = 2 * (s.f + s.m), dm = (k, r) => el('feDisplacementMap', { in: 'g', in2: 'm', scale: (sc * k).toFixed(1), xChannelSelector: 'R', yChannelSelector: 'G', result: r }, F);
  if (!s.disp) dm(1, 'o');
  else {
    /* פיזור: כל ערוץ צבע נשבר קצת אחרת */
    [['r', 1 + s.disp, '1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0'], ['n', 1, '0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0'], ['u', 1 - s.disp, '0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0']].forEach(([n, k, v]) => { dm(k, 'd' + n); el('feColorMatrix', { in: 'd' + n, type: 'matrix', values: v, result: 'c' + n }, F); });
    el('feBlend', { in: 'cr', in2: 'cn', mode: 'screen', result: 'rn' }, F); el('feBlend', { in: 'rn', in2: 'cu', mode: 'screen' }, F);
  }
  document.documentElement.style.setProperty('--lq-' + s.id, `url(#lq-${s.id})` + (s.id === 'lens' ? '' : ' saturate(1.35)'));
}

/* גם האנימציה של ::before מדווחת על nav-ind, ולכן מסננים לפי pseudoElement */
const moving = e => { if (!e.pseudoElement && e.target.classList.contains('nav-ind') && e.propertyName === 'transform') e.target.classList.toggle('mv', e.type === 'transitionrun'); };
export function startLiquid() {
  if (svg || !/Chrom(e|ium)\//.test(navigator.userAgent)) return;
  const nav = document.getElementById('nav'), hd = document.getElementById('hd');
  if (!nav || !hd) { if (tries++ < 100) setTimeout(() => { if (document.documentElement.classList.contains('liquid')) startLiquid(); }, 100); return; }
  svg = el('svg', { width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute' }, document.body);
  SURF.forEach(s => { s.k = ''; build(s); });
  let t = 0; ro = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => SURF.forEach(build), 50); }); ro.observe(nav); ro.observe(hd);
  ['transitionrun', 'transitionend', 'transitioncancel'].forEach(k => nav.addEventListener(k, moving));
}
export function stopLiquid() {
  if (!svg) return; ro.disconnect(); svg.remove(); svg = ro = null; tries = 0;
  SURF.forEach(s => document.documentElement.style.removeProperty('--lq-' + s.id));
  const nav = document.getElementById('nav'); if (nav) ['transitionrun', 'transitionend', 'transitioncancel'].forEach(k => nav.removeEventListener(k, moving));
}
