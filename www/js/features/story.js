/* שיתוף לסטורי: כרטיס זכוכית מעל הרקע המונפש של האפליקציה. סרטון של 20 שניות (H.264 במכשיר, WebCodecs + mp4-muxer),
   ואם המכשיר לא תומך – תמונה. במשחק הבא: בחירה בין גרסה עם ספירה לאחור לגרסה עם מקום למדבקת הספירה של אינסטגרם */
import { plug, D, H, jsLoad, fdLong } from '../core/env.js';
import { ME } from '../data/constants.js';
import { compLabel, crestSrcs, crestBackup, crestDataOk } from '../data/store.js';
import { NT } from './notify.js';
import { getDesign } from '../core/theme.js';

const W = 1080, HH = 1920, RED = '#D21919', INK = '#282828';
export const isDark = () => document.documentElement.classList.contains('dark');
/* הצבעים של הסטורי לפי העיצוב שנבחר באפליקציה: קלאסי – זכוכית מעל הרקע המונפש; Material 3, One UI ו-iOS – משטח אחיד */
const PAL = {
  m3: [{ bg: '#FFF8F7', card: '#FFF0EE', box: '#FFDAD5', boxTx: '#710D0B', tbl: '#FFE2DE', fg: '#281715', mu: '#5D3F3C' },
    { bg: '#1F0F0D', card: '#281715', box: '#881F19', boxTx: '#FFDAD5', tbl: '#382523', fg: '#FCDBD7', mu: '#E6BDB7' }],
  oneui: [{ bg: '#F2F2F2', card: '#FCFCFC', box: '#EBEBEB', boxTx: '#000000', tbl: '#F2F2F2', fg: '#000000', mu: '#737373' },
    { bg: '#000000', card: '#171717', box: '#252525', boxTx: '#FAFAFA', tbl: '#252525', fg: '#FAFAFA', mu: '#A3A3A3' }],
  ios: [{ bg: '#F2F2F7', card: '#FFFFFF', box: '#EEEEF0', boxTx: '#000000', tbl: '#F2F2F7', fg: '#000000', mu: '#8A8A8E' },
    { bg: '#000000', card: '#1C1C1E', box: '#2C2C2E', boxTx: '#FFFFFF', tbl: '#2C2C2E', fg: '#FFFFFF', mu: '#98989F' }],
};
const palOf = dark => { const p = PAL[getDesign()]; return p ? p[dark ? 1 : 0] : null; };
const imgLoad = src => new Promise(res => { if (!src) return res(null); const i = new Image(); i.crossOrigin = 'anonymous'; i.referrerPolicy = 'no-referrer'; i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
async function crestImg(n) {
  if (n === ME) return imgLoad('icons/club-logo.png');
  for (const s of crestSrcs(n)) { const i = await imgLoad(s); if (i) return i; }
  const j = await crestBackup().catch(() => null), v = j && j[n]; return crestDataOk(v) ? imgLoad(v) : null;
}
/* טשטוש זול לרקע שמאחורי הזכוכית: הקטנה והגדלה חזרה */
const small = document.createElement('canvas'); small.width = W / 12; small.height = HH / 12;
function blurInto(x, src, rect) {
  const s = small.getContext('2d'); s.drawImage(src, 0, 0, small.width, small.height);
  x.save(); x.beginPath(); rect(); x.clip(); x.imageSmoothingQuality = 'high'; x.drawImage(small, 0, 0, W, HH); x.restore();
}
/* מקום הכרטיס בתמונה: 80px משולי התמונה, ובתוכו 80px עד התוכן */
const cardRect = live => { const h = live ? 1110 : 1120, d = getDesign(); return { x: 80, y: (HH - h) / 2, w: W - 160, h, r: d === 'm3' ? 100 : d === 'oneui' ? 84 : d === 'ios' ? 92 : 72 }; };
/* הכרטיס עצמו (על שקוף). bgSrc – הרקע שמתחתיו, לטשטוש */
export async function storyCard(g, L, o = {}) {
  const c = document.createElement('canvas'); c.width = W; c.height = HH; c.setAttribute('dir', 'rtl');
  c.style.cssText = 'position:fixed;left:-99999px;top:0;width:1px;height:1px;opacity:0;pointer-events:none'; document.body.appendChild(c);
  const x = c.getContext('2d'), dark = o.dark ?? isDark(), P = palOf(dark), fg = P ? P.fg : dark ? '#fff' : INK, mu = P ? P.mu : dark ? 'rgba(255,255,255,.72)' : 'rgba(40,40,40,.68)';
  try { await document.fonts.load('800 80px "Noto Sans Hebrew"'); await document.fonts.load('400 40px "Noto Sans Hebrew"'); } catch (e) { }
  const F = (w, s) => w + ' ' + s + 'px "Noto Sans Hebrew", sans-serif';
  const T = (t, y, w, s, col = fg, al = 'center', xx = W / 2) => { x.font = F(w, s); x.fillStyle = col; x.textAlign = al; x.direction = 'rtl'; x.fillText(t, xx, y); };
  const rr = (X, Y, w, h, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); };
  const hm = g.h ? ME : g.o, aw = g.h ? g.o : ME, [ih, ia] = await Promise.all([crestImg(hm), crestImg(aw)]);
  /* משחק שהסתיים: אותו מבנה כמו משחק בלייב, עם "סיום" במקום "לייב" */
  const fin = L && L.status === 'end', live = L && (L.status === 'live' || fin), { x: cx0, y: cy, w: cw, h: ch, r: cr } = cardRect(live), IN = 80, L0 = cx0 + IN, R0 = cx0 + cw - IN;
  /* זכוכית: הרקע מטושטש, שכבה שקופה, קו מתאר וברק עליון */
  if (P) { rr(cx0, cy, cw, ch, cr); x.fillStyle = P.card; x.fill(); }
  else {
    if (o.bgSrc) blurInto(x, o.bgSrc, () => rr(cx0, cy, cw, ch, cr));
    x.save(); x.shadowColor = 'rgba(0,0,0,.28)'; x.shadowBlur = 80; x.shadowOffsetY = 24; rr(cx0, cy, cw, ch, cr); x.fillStyle = dark ? 'rgba(40,40,40,.72)' : 'rgba(255,255,255,.76)'; x.fill(); x.restore();
    rr(cx0 + 1, cy + 1, cw - 2, ch - 2, cr - 1); x.strokeStyle = dark ? 'rgba(255,255,255,.16)' : 'rgba(255,255,255,.9)'; x.lineWidth = 3; x.stroke();
  }
  /* הפס האדום העליון */
  const BAND = 230;
  x.save(); rr(cx0, cy, cw, ch, cr); x.clip(); x.fillStyle = RED; x.fillRect(cx0, cy, cw, BAND); x.restore();
  if (live) {
    const tag = fin ? 'סיום' : 'לייב'; x.font = F('800', 50); const lw = x.measureText(tag).width + 64; rr(L0, cy + 74, lw, 84, 42); x.fillStyle = '#fff'; x.fill(); T(tag, cy + 134, '800', 50, RED, 'center', L0 + lw / 2);
    T(ME, cy + 134, '800', 62, '#fff', 'right', R0);
  } else { T(o.kicker || 'המשחק הבא', cy + 112, '800', 64, '#fff'); T(compLabel(g), cy + 176, '400', 38, 'rgba(255,255,255,.95)'); }
  const top = cy + BAND + 70, cs = live ? 150 : 200, xr = R0 - cs, xl = L0;
  const crest = (im, X, n) => { if (im) { const k = Math.min(cs / im.width, cs / im.height), w = im.width * k, h = im.height * k; x.drawImage(im, X + (cs - w) / 2, top + (cs - h) / 2, w, h); } else { x.beginPath(); x.arc(X + cs / 2, top + cs / 2, cs / 2, 0, 7); x.fillStyle = 'rgba(128,128,128,.2)'; x.fill(); T(n[0], top + cs / 2 + 36, '800', 100, fg, 'center', X + cs / 2); } };
  crest(ih, xr, hm); crest(ia, xl, aw);
  /* השמות מתחת לסמלים: שם ארוך מוקטן, ואם צריך מקוצר – תמיד בתוך הכרטיס */
  const maxW = (cw - 2 * IN) / 2 - 30;
  const nm = (t, side, me) => { let fs = 44, s = t; x.font = F(me ? '800' : '500', fs); while (x.measureText(s).width > maxW && fs > 32) { fs -= 2; x.font = F(me ? '800' : '500', fs); } while (x.measureText(s).width > maxW && s.length > 3) s = s.slice(0, -2) + '…'; T(s, top + cs + 72, me ? '800' : '500', fs, fg, side === 'r' ? 'right' : 'left', side === 'r' ? R0 : L0); };
  nm(hm, 'r', hm === ME); nm(aw, 'l', aw === ME);
  if (live) {
    T(String(L.hs), top + cs / 2 + 44, '800', 124, fg, 'center', W / 2 + 100); T(String(L.as), top + cs / 2 + 44, '800', 124, fg, 'center', W / 2 - 100); T('–', top + cs / 2 + 34, '400', 80, mu);
    const won = fin && (g.h ? L.hs > L.as : L.as > L.hs), st = fin ? 'סיום · ' + (won ? 'ניצחון' : 'הפסד') : (L.st || 'LIVE') + (L.clock ? ' · ' + L.clock : ''); x.font = F('800', 42); const sw = x.measureText(st).width + 80; rr(W / 2 - sw / 2, top + cs + 124, sw, 82, 41); x.fillStyle = RED; x.fill(); T(st, top + cs + 180, '800', 42, '#fff');
    T(compLabel(g) + ' · ' + fdLong(g).split(' · ').slice(0, 2).join(' · '), top + cs + 280, '400', 34, mu);
    const qs = (L.q || []).filter(q => q && q.n).slice(0, 8), ty = top + cs + 330, row = 80;
    if (qs.length) {
      const bx = L0, bw = R0 - L0, pad = 40, n = qs.length + 2, cwd = (bw - 2 * pad) / n, ccx = k => bx + bw - pad - cwd * (k + .5);
      rr(bx, ty, bw, row * 3 + 20, P ? 48 : 36); x.fillStyle = P ? P.tbl : dark ? 'rgba(255,255,255,.08)' : 'rgba(40,40,40,.06)'; x.fill();
      [...qs.map(q => q.n), 'סה״כ'].forEach((q, i) => T(q, ty + 58, '800', 30, mu, 'center', ccx(i + 1)));
      [[ih, 'h', L.hs], [ia, 'a', L.as]].forEach(([im, k, tot], r) => {
        const y = ty + row * (r + 1) + 10;
        if (im) { const kk = Math.min(52 / im.width, 52 / im.height), w = im.width * kk, h = im.height * kk; x.drawImage(im, ccx(0) - w / 2, y + 26 - h / 2, w, h); }
        qs.forEach((q, i) => T(String(q[k] ?? ''), y + 44, '500', 38, fg, 'center', ccx(i + 1)));
        T(String(tot), y + 44, '800', 40, fg, 'center', ccx(qs.length + 1));
      });
    }
  } else {
    T('VS', top + cs / 2 + 22, '800', 56, mu);
    T(fdLong(g), top + cs + 190, '500', 42); T(g.v || (g.h ? 'משחק בית' : 'משחק חוץ'), top + cs + 252, '400', 38, mu);
    if (!o.noCd) {
      const df = Math.max(0, g.t - (o.now || Date.now())), u = [['ימים', df / D | 0], ['שעות', (df % D) / H | 0], ['דקות', (df % H) / 6e4 | 0], ['שניות', (df % 6e4) / 1e3 | 0]], bw = 158, gap = 24, y0 = top + cs + 330, x0 = (W - (4 * bw + 3 * gap)) / 2;
      u.forEach(([l, v], i) => { const X = x0 + i * (bw + gap); rr(X, y0, bw, 176, P ? 52 : 36); x.fillStyle = P ? P.box : RED; x.fill(); T(String(v).padStart(2, '0'), y0 + 104, '800', 78, P ? P.boxTx : '#fff', 'center', X + bw / 2); T(l, y0 + 152, '500', 30, P ? P.boxTx : 'rgba(255,255,255,.92)', 'center', X + bw / 2); });
    }
  }
  c.remove(); return c;
}
/* תמונה סטטית: הרקע (פריים ראשון) + הכרטיס */
export async function storyImage(g, L, o = {}) {
  const dark = isDark(), c = document.createElement('canvas'); c.width = W; c.height = HH; const x = c.getContext('2d');
  const P = palOf(dark); x.fillStyle = P ? P.bg : dark ? INK : '#fff'; x.fillRect(0, 0, W, HH);
  const pat = P ? null : await imgLoad(dark ? 'bg/pattern-dark.jpg' : 'bg/pattern-light.jpg');
  if (pat) { const k = Math.max(W / pat.width, HH / pat.height), w = pat.width * k, h = pat.height * k; x.drawImage(pat, (W - w) / 2, (HH - h) / 2, w, h); }
  x.drawImage(await storyCard(g, L, { ...o, bgSrc: c }), 0, 0);
  return c;
}
export async function storyVideo(g, L, prog, opt = {}) {
  if (!window.VideoEncoder || !window.VideoFrame || !window.ImageDecoder) return null;
  const fps = 30, N = fps * 20, us = 1e6 / fps, dark = isDark();
  const base = { width: W, height: HH, bitrate: 4e6, framerate: fps, avc: { format: 'avc' } }; let cfg = null;
  for (const codec of ['avc1.640028', 'avc1.4d0028', 'avc1.42e028', 'avc1.640032', 'avc1.420032']) try { const r = await VideoEncoder.isConfigSupported({ ...base, codec }); if (r && r.supported) { cfg = { ...base, codec }; break; } } catch (e) { }
  if (!cfg) return null;
  await jsLoad('vendor/mp4-muxer.js'); const M = window.Mp4Muxer; if (!M) return null;
  /* Material 3 / One UI: משטח אחיד, בלי הרקע המונפש */
  const P = palOf(dark), dec = P ? null : new ImageDecoder({ data: await (await fetch(dark ? 'bg/pattern-dark.webp' : 'bg/pattern-light.webp')).arrayBuffer(), type: 'image/webp' });
  if (dec) await dec.tracks.ready; const fc = dec ? Math.max(1, dec.tracks.selectedTrack.frameCount || 1) : 1;
  /* משך כל פריים ברקע, כדי שהרקע ינוע בקצב האמיתי שלו */
  const du = []; if (dec) for (let k = 0; k < fc; k++) { const { image: f } = await dec.decode({ frameIndex: k }); du.push(f.duration || 40000); f.close(); } else du.push(40000);
  const cum = []; du.reduce((t, d, k) => (cum[k] = t + d), 0); const TT = cum[fc - 1] || 1, at = t => { t %= TT; let k = 0; while (k < fc - 1 && cum[k] <= t) k++; return k; };
  const mux = new M.Muxer({ target: new M.ArrayBufferTarget(), video: { codec: 'avc', width: W, height: HH, frameRate: fps }, fastStart: 'in-memory' });
  let err = null; const enc = new VideoEncoder({ output: (c, m) => mux.addVideoChunk(c, m), error: e => { err = e; } }); enc.configure(cfg);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = HH; const x = cv.getContext('2d');
  const bgc = document.createElement('canvas'); bgc.width = W; bgc.height = HH; const bx = bgc.getContext('2d');
  const t0 = Date.now(), live = L && (L.status === 'live' || L.status === 'end'); let card = null, sec = -1;
  try {
    for (let i = 0; i < N; i++) {
      if (err) throw err;
      bx.fillStyle = P ? P.bg : dark ? INK : '#fff'; bx.fillRect(0, 0, W, HH);
      if (dec) { const { image: fr } = await dec.decode({ frameIndex: at(i * us) }), iw = fr.displayWidth, ih = fr.displayHeight, k = Math.max(W / iw, HH / ih);
        bx.drawImage(fr, (W - iw * k) / 2, (HH - ih * k) / 2, iw * k, ih * k); fr.close(); }
      const s = Math.floor(i / fps);
      if (!card || (!live && !opt.noCd && s !== sec)) { sec = s; card = await storyCard(g, L, { now: t0 + s * 1000, noCd: opt.noCd, kicker: opt.kicker }); }
      x.drawImage(bgc, 0, 0);
      /* הזכוכית: רק אזור הכרטיס מטושטש */
      const { x: X, y: Y, w, h, r } = cardRect(live);
      if (!P) blurInto(x, bgc, () => { x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); });
      x.drawImage(card, 0, 0);
      const vf = new VideoFrame(cv, { timestamp: Math.round(i * us), duration: Math.round(us) }); enc.encode(vf, { keyFrame: i % (fps * 2) === 0 }); vf.close();
      while (enc.encodeQueueSize > 6) await new Promise(r => setTimeout(r, 4));
      if (prog && i % 10 === 0) prog(i / N);
    }
    await enc.flush(); if (err) throw err; mux.finalize(); prog && prog(1);
    return new Blob([mux.target.buffer], { type: 'video/mp4' });
  } finally { try { enc.state !== 'closed' && enc.close(); } catch (e) { } try { dec && dec.close(); } catch (e) { } }
}
const b64 = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = no; r.readAsDataURL(blob); });
/* ui: { pick(g) → {noCd}|null, busy() → {set,done}, toast } */
/* kicker – הכותרת של משחק שעוד לא התחיל ("המשחק הבא" / "המשחק שאחריו") */
export async function shareStory(ui, g, L, kicker) {
  let bz = null;
  try {
    const fin = L && L.status === 'end', live = L && L.status === 'live'; let opt = {};
    if (!live && !fin) { opt = await ui.pick(g, kicker); if (!opt) return; opt = { ...opt, kicker }; }
    const txt = fin ? 'סיום המשחק: ' + NT.match(g) + ' ' + L.hs + '–' + L.as : (live ? 'הפועל לייב! ' : (kicker || 'המשחק הבא') + ' של הפועל ירושלים: ') + NT.match(g);
    let blob = null, mime = 'image/png', name = 'hapoel-story.png';
    bz = ui.busy(); try { blob = await storyVideo(g, L, bz.set, opt); } catch (e) { console.warn('story video', e); blob = null; }
    if (blob) { mime = 'video/mp4'; name = 'hapoel-story.mp4'; }
    else { bz.done(); bz = null; ui.toast('מכין תמונה לשיתוף…'); const c = await storyImage(g, L, { noCd: opt.noCd, kicker: opt.kicker }); blob = await new Promise(r => c.toBlob(r, 'image/png')); }
    if (bz) { bz.done(); bz = null; }
    const P = plug('LiveActivity'); if (P && P.shareImage) { await P.shareImage({ data: await b64(blob), text: txt, mime, name }); return; }
    const file = new File([blob], name, { type: mime });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: txt }); return; }
    const a = document.createElement('a'), u = URL.createObjectURL(blob); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 6e4);
    ui.toast(mime === 'video/mp4' ? 'הסרטון נשמר – אפשר להעלות אותו לסטורי' : 'התמונה נשמרה – אפשר להעלות אותה לסטורי');
  } catch (e) { if (!(e && e.name === 'AbortError')) ui.toast('לא ניתן לשתף כרגע'); } finally { bz && bz.done(); }
}
