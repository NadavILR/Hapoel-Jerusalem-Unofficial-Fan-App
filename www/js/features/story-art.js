/* הסטורי של "אלבום מדבקות" ושל "סטודיו": כל אחד מצייר תמונה מלאה בשפה של העיצוב שלו.
   המיקומים כתובים לעברית; באנגלית הכל מתהפך (צד ימין הוא ההתחלה). הספירה לאחור תמיד משמאל לימין.
   אינסטגרם מכסה את החלק העליון והתחתון, ולכן כל הטקסט בין 230 ל-1760 */
import { D, H, fdLong, fmt } from '../core/env.js';
import { ME } from '../data/constants.js';
import { DB, compLabel, gsOf } from '../data/store.js';
import { cutOf } from '../data/media.js';
import { season } from '../data/season.js';
import { teamName, venueName, isEn } from '../core/i18n.js';

const W = 1080, HH = 1920, NOTO = '"Noto Sans Hebrew", sans-serif';
const CAP = 'יושב סופר את הדקות...';
const units = (g, o) => { const f = Math.max(0, g.t - (o.now || Date.now())); return [['ימים', f / D | 0], ['שעות', (f % D) / H | 0], ['דקות', (f % H) / 6e4 | 0], ['שניות', (f % 6e4) / 1e3 | 0]].map(([l, v]) => [String(v).padStart(2, '0'), l]); };
const fonts = async a => { try { await Promise.all(a.map(f => document.fonts.load(f, 'אבA1:'))); } catch (e) { } };
/* כלי ציור. x הוא תמיד המרחק משמאל בעברית */
function pen() {
  const c = document.createElement('canvas'); c.width = W; c.height = HH; const x = c.getContext('2d'), en = isEn(), m = v => en ? W - v : v; x.direction = en ? 'ltr' : 'rtl'; x.imageSmoothingQuality = 'high';
  const P = {
    c, x, en, m,
    box(X, Y, w, h, r, fill) { const q = en ? W - X - w : X; x.beginPath(); x.roundRect(q, Y, w, h, r); if (fill) { x.fillStyle = fill; x.fill(); } },
    /* al: s – מתחיל בצד ההתחלה, e – בצד הסוף, c – ממורכז */
    text(s, X, Y, font, col, al = 'c', max) {
      const v = teamName(String(s)); let f = font, n = +/([\d.]+)px/.exec(font)[1]; x.font = f; if (max) while (x.measureText(v).width > max && n > 20) { n -= 2; f = font.replace(/[\d.]+px/, n + 'px'); x.font = f; }
      x.fillStyle = col; x.textAlign = al === 'c' ? 'center' : (al === 's') === en ? 'left' : 'right'; x.fillText(v, m(X), Y); return x.measureText(v);
    },
    /* מספרים בכיוון קבוע, משמאל לימין */
    ltr(s, X, Y, font, col, flip = true) { x.save(); x.direction = 'ltr'; x.font = font; x.fillStyle = col; x.textAlign = 'center'; x.fillText(s, flip ? m(X) : X, Y); x.restore(); },
    pic(im, X, Y, w, h, n) { const q = m(X); if (!im) { x.beginPath(); x.arc(q, Y, Math.min(w, h) / 2, 0, 7); x.fillStyle = 'rgba(128,128,128,.22)'; x.fill(); P.text(teamName(n)[0], X, Y + h * .17, `800 ${h * .5}px ${NOTO}`, '#54585F'); return; } const k = Math.min(w / im.width, h / im.height); x.drawImage(im, q - im.width * k / 2, Y - im.height * k / 2, im.width * k, im.height * k); },
    turn(X, Y, deg, fn) { x.save(); x.translate(m(X), Y); x.rotate((en ? -deg : deg) * Math.PI / 180); x.translate(-m(X), -Y); fn(); x.restore(); },
    shadow(fn, b, y, col) { x.save(); x.shadowColor = col; x.shadowBlur = b; x.shadowOffsetY = y; fn(); x.restore(); },
  };
  return P;
}
/* הרבעים: שורה לכל קבוצה, המארחת ראשונה */
function table(P, { L, im, X, Y, w, row, font, head, col, me, mu, line, hj }) {
  const q = (L.q || []).filter(a => a && a.n).slice(0, 8); if (!q.length) return; const n = q.length + 2, cw = w / n, at = k => X + w - cw * (k + .5);
  [...q.map(a => a.n), 'סה״כ'].forEach((t, i) => P.text(t, at(i + 1), Y + row * .62, head, mu));
  [[im[0], 'h', L.hs, hj], [im[1], 'a', L.as, !hj]].forEach(([i, k, tot, my], r) => {
    const y = Y + row * (r + 1); P.x.fillStyle = line; P.x.fillRect(P.en ? W - X - w : X, y, w, 2); P.pic(i, at(0), y + row / 2 + 1, row * .72, row * .72, '');
    q.forEach((a, j) => P.ltr(String(a[k] ?? ''), at(j + 1), y + row * .7, font(500), col)); P.ltr(String(tot), at(q.length + 1), y + row * .7, font(800), my ? me : col);
  });
}
const state = (g, L) => { const fin = !!L && L.status === 'end', live = !!L && L.status === 'live'; return { fin, live, on: fin || live, win: fin && (g.h ? L.hs > L.as : L.as > L.hs), clock: live ? (L.st || 'לייב') + (L.clock ? ' · ' + L.clock : '') : '' }; };
const where = g => (g.h ? 'משחק בית' : 'משחק חוץ') + (venueName(g.v) ? ' · ' + venueName(g.v) : '');
const day = g => fdLong(g).split(' · ').slice(0, 2).join(' · ');

/* ---------- אלבום: שתי מדבקות זו ליד זו, והספירה על מדבקה אדומה. בגרסה בלי הספירה – המקום הריק של מדבקה שעוד לא הודבקה ---------- */
async function album(g, L, o, { dark, crest }) {
  await fonts(['400 80px "Secular One"', '700 40px ' + NOTO, '500 40px ' + NOTO, '800 40px ' + NOTO]);
  const P = pen(), { x } = P, S = state(g, L), KF = s => `400 ${s}px "Secular One", ${NOTO}`, N = (w, s) => `${w} ${s}px ${NOTO}`, RED = '#D21919', bg = dark ? '#1C1A1B' : '#E5E5E5', tx = dark ? '#fff' : '#282828', mu = dark ? 'rgba(255,255,255,.76)' : 'rgba(40,40,40,.74)';
  const hm = g.h ? ME : g.o, aw = g.h ? g.o : ME, im = await Promise.all([crest(hm), crest(aw)]);
  x.fillStyle = bg; x.fillRect(0, 0, W, HH); x.fillStyle = RED; x.fillRect(0, 0, W, 452);
  /* הקפל של האלבום הפתוח */
  const sp = x.createLinearGradient(W / 2 - 34, 0, W / 2 + 34, 0); sp.addColorStop(0, 'rgba(0,0,0,0)'); sp.addColorStop(.5, dark ? 'rgba(0,0,0,.34)' : 'rgba(40,40,40,.11)'); sp.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = sp; x.fillRect(W / 2 - 34, 0, 68, HH);
  const paper = (fn) => P.shadow(fn, 26, 9, dark ? 'rgba(0,0,0,.5)' : 'rgba(0,0,0,.26)');
  const kick = S.live ? 'הפועל לייב!' : S.fin ? (S.win ? 'ניצחון' : 'סיום המשחק') : o.kicker || 'המשחק הבא';
  x.font = KF(74); const kw = x.measureText(teamName(kick)).width + 76; P.turn(W / 2, 290, -1.5, () => { paper(() => P.box(W / 2 - kw / 2, 236, kw, 112, 12, '#fff')); P.text(kick, W / 2, 317, KF(74), RED); });
  P.text(compLabel(g), W / 2, 408, N(600, 38), '#fff', 'c', 960);
  const sw = S.on ? 400 : 452, sh = S.on ? 500 : 590, y0 = 490;
  [[hm, im[0], W / 2 + 18 + sw / 2, 1.3], [aw, im[1], W / 2 - 18 - sw / 2, -1.7]].forEach(([n, i, cx, deg]) => P.turn(cx, y0 + sh / 2, deg, () => {
    paper(() => P.box(cx - sw / 2, y0, sw, sh, 16, '#fff')); const p = 18, ih = sh - 128, gr = x.createLinearGradient(0, y0, 0, y0 + ih); gr.addColorStop(0, '#F4DCDA'); gr.addColorStop(1, '#EFC0BC'); P.box(cx - sw / 2 + p, y0 + p, sw - 2 * p, ih, 8, gr);
    P.pic(i, cx, y0 + p + ih / 2, sw * .64, ih * .7, n); P.text(n, cx, y0 + sh - 40, N(700, 46), '#282828', 'c', sw - 44);
  }));
  /* מדבקה אדומה עם מסגרת לבנה */
  const plate = (cy, w, h, fn) => P.turn(W / 2, cy, -1.5, () => { paper(() => P.box((W - w) / 2, cy - h / 2, w, h, 34, '#fff')); P.box((W - w) / 2 + 13, cy - h / 2 + 13, w - 26, h - 26, 24, RED); fn(cy - h / 2); });
  if (S.on) {
    plate(1118, 640, 214, t => { P.ltr(String(L.hs), W / 2 + 160, t + 160, KF(160), '#fff'); P.ltr(String(L.as), W / 2 - 160, t + 160, KF(160), '#fff'); x.fillStyle = 'rgba(255,255,255,.75)'; x.fillRect(W / 2 - 24, t + 102, 48, 9); });
    P.text(S.live ? S.clock : day(g), W / 2, 1300, N(700, 44), tx, 'c', 940);
    if ((L.q || []).length) { paper(() => P.box(90, 1346, 900, 270, 16, '#fff')); table(P, { L, im, X: 120, Y: 1356, w: 840, row: 82, font: w => N(w, 42), head: N(700, 32), col: '#282828', me: RED, mu: 'rgba(40,40,40,.74)', line: 'rgba(40,40,40,.13)', hj: g.h }); }
    P.text(where(g), W / 2, 1682, N(500, 38), mu, 'c', 940);
  } else {
    if (o.noCd) { x.save(); x.setLineDash([26, 20]); x.lineWidth = 6; x.strokeStyle = dark ? 'rgba(255,255,255,.34)' : 'rgba(40,40,40,.32)'; P.box(90, 1136, 900, 330, 24, dark ? 'rgba(255,255,255,.05)' : 'rgba(255,255,255,.34)'); x.stroke(); x.restore(); }
    else plate(1300, 930, 330, t => { P.text(CAP, W / 2, t + 78, N(700, 40), '#fff'); units(g, o).forEach(([v, l], i) => { const X = 195 + i * 230; P.ltr(v, X, t + 218, KF(148), '#fff', false); x.save(); x.font = N(700, 34); x.fillStyle = '#fff'; x.textAlign = 'center'; x.fillText(teamName(l), X, t + 278); x.restore(); if (i) { x.fillStyle = '#fff'; [150, 196].forEach(d => { x.beginPath(); x.arc(X - 115, t + d, 9, 0, 7); x.fill(); }); } }); });
    P.text(fdLong(g), W / 2, 1572, N(700, 46), tx, 'c', 960); P.text(where(g), W / 2, 1636, N(500, 40), mu, 'c', 960);
  }
  return P.c;
}

/* ---------- סטודיו: שחקן גזור מול הקיר, והפרטים על לוח. אותם משפטים וסדר כמו במסך הבית ---------- */
/* המצטיין של המשחק, או קלע מוביל של העונה – אחר בכל יום, כמו במסך הבית */
function face(g, fin) {
  const ef = w => w[4] + w[5] + w[6] + w[7] + w[17] - (w[10] - w[9]) - (w[14] - w[13]) - w[8], e = fin && gsOf(g.id);
  try { if (e && e.pl && e.pl[0]) { const b = e.pl[0].map(w => [ef(w), DB.PL.find(p => p[7] && p[7] === w[19])]).filter(z => z[1] && cutOf(z[1])).sort((a, z) => z[0] - a[0])[0]; if (b) return b[1]; } } catch (err) { }
  const top = season('all').pl.sort((a, b) => b.avg.pts - a.avg.pts).slice(0, 5), p = top.length ? top[Math.floor(Date.now() / D) % top.length].p : DB.PL[0]; return p && cutOf(p) ? p : DB.PL.find(cutOf);
}
async function studio(g, L, o, { dark, crest, img }) {
  const en = isEn(), KFF = en ? '"Air Digits", "Digits Latin", "Prime", ' + NOTO : '"Air Digits", "Prime", ' + NOTO;
  await fonts(['400', '700', '900'].flatMap(w => ['"Air Digits"', '"Digits Latin"', '"Prime"'].map(f => `${w} 80px ${f}`)).concat(['500 40px ' + NOTO, '700 40px ' + NOTO]));
  const P = pen(), { x } = P, S = state(g, L), KF = (w, s) => `${w} ${s}px ${KFF}`, N = (w, s) => `${w} ${s}px ${NOTO}`, C = dark ? { pn: '#25282E', tx: '#F5F5F5', mu: '#B6BAC1', soft: '#30343A', rt: '#FF6F69', line: 'rgba(255,255,255,.13)', wall: ['#33373E', '#24272C', '#17191D'] } : { pn: '#fff', tx: '#15171A', mu: '#54585F', soft: '#EFEFEF', rt: '#96141E', line: 'rgba(21,23,26,.13)', wall: ['#F2F2F2', '#E5E5E5', '#D4D4D4'] };
  const RED = '#D21919', R = 11, G = 17, M = 48, p = face(g, S.fin), [im, om, pl] = await Promise.all([crest(ME), crest(g.o, dark), p ? img(cutOf(p)) : null]);
  const wl = x.createLinearGradient(0, 0, 0, HH); C.wall.forEach((c, i) => wl.addColorStop([0, .46, 1][i], c)); x.fillStyle = wl; x.fillRect(0, 0, W, HH);
  const top = S.on ? 1010 : 1050, iw = W - 2 * M - 88, RX = W - M - 44, LX = M + 44;
  /* היריבה מול השחקן */
  const ph = top - 404; if (pl) { const k = (ph + 6) / pl.height, w = pl.width * k; x.drawImage(pl, P.m(706) - w / 2, top - ph, w, pl.height * k); } else P.pic(im, 720, top - ph / 2, 420, 420, ME);
  P.pic(om, 218, 590, 270, 290, g.o); P.ltr('VS', 412, 616, KF(900, 78), C.tx);
  /* הכותרת: ריבוע הסמל ולידו לוח עם פס אדום */
  P.box(W - M - 158, 236, 158, 152, R, C.pn); P.pic(im, W - M - 79, 312, 104, 122, ME); const tw = W - 2 * M - 158 - G; P.box(M, 236, tw, 152, R, C.pn);
  x.save(); P.box(M, 236, tw, 152, R); x.clip(); x.fillStyle = RED; x.fillRect(en ? W - M - tw : M + tw - 14, 236, 14, 152); x.restore();
  P.text(S.live ? 'הפועל לייב!' : S.fin ? 'סיום המשחק' : o.kicker || 'המשחק הבא', M + tw - 46, 312, KF(900, 82), C.tx, 's', tw - 80); P.text(compLabel(g), M + tw - 46, 362, N(500, 36), C.mu, 's', tw - 80);
  /* שם היריבה לכל רוחב הלוח, לפי הגובה האמיתי של האותיות */
  const big = (s, y, max, dry) => { let n = max; x.font = KF(900, n); const v = teamName(s); while (n > 60 && x.measureText(v).width > iw) { n -= 2; x.font = KF(900, n); } const a = x.measureText(v), h = a.actualBoundingBoxAscent; if (!dry) P.text(s, RX, y + h, KF(900, n), C.tx, 's'); return y + h + Math.min(a.actualBoundingBoxDescent, 40); };
  const t0 = top + 40; P.box(M, top, W - 2 * M, S.on ? 730 : big(g.o, t0 + 332, 176, true) + 114 + 46 - top, R, C.pn);
  if (S.on) {
    let y = top + 78; const k = S.live ? S.clock : (S.win ? 'ניצחון' : 'הפסד') + ' · ' + day(g);
    if (S.live) { x.font = N(700, 38); const w = x.measureText(teamName(k)).width + 48; P.box(RX - w, y - 46, w, 66, R, RED); P.text(k, RX - w / 2, y, N(700, 38), '#fff'); } else P.text(k, RX, y, N(700, 40), S.win ? C.rt : C.mu, 's', iw);
    const jh = g.h, num = (v, X, me) => { P.ltr(String(v), X, y + 258, KF(me ? 900 : 400, 316), me ? (dark ? '#F03A36' : RED) : C.tx); }; num(L.hs, W / 2 + 205, jh); num(L.as, W / 2 - 205, !jh);
    y += 306; P.pic(om, RX - 46, y + 46, 92, 96, g.o); P.text((g.h ? 'מול ' : 'אצל ') + teamName(g.o), RX - 116, y + 78, KF(900, 104), C.tx, 's', iw - 120);
    table(P, { L, im: g.h ? [im, om] : [om, im], X: LX, Y: y + 112, w: iw, row: 66, font: w => KF(w > 600 ? 900 : 400, 56), head: N(700, 30), col: C.tx, me: dark ? '#FF6F69' : RED, mu: C.mu, line: C.line, hj: g.h });
  } else {
    const t = t0;
    if (o.noCd) P.box(LX, t, iw, 250, R, C.soft);
    else {
      P.text(CAP, RX, t + 34, N(700, 40), C.tx, 's'); const w = (iw - 3 * G) / 4; units(g, o).forEach(([v, l], i) => { const X = LX + i * (w + G), c = i === 3 ? '#fff' : C.tx; x.beginPath(); x.roundRect(X, t + 62, w, 188, R); x.fillStyle = i === 3 ? RED : C.soft; x.fill(); P.ltr(v, X + w / 2, t + 186, KF(900, 142), c, false); x.save(); x.font = N(600, 32); x.fillStyle = i === 3 ? '#fff' : C.mu; x.textAlign = 'center'; x.fillText(teamName(l), X + w / 2, t + 232); x.restore(); });
    }
    P.text(g.h ? 'הפועל מארחת את' : 'הפועל מתארחת אצל', RX, t + 306, N(700, 40), C.rt, 's'); const y = big(g.o, t + 332, 176);
    P.text(fdLong(g), RX, y + 62, N(700, 42), C.tx, 's', iw); P.text(where(g), RX, y + 114, N(500, 38), C.mu, 's', iw);
  }
  return P.c;
}
export const ART = { album, studio };
