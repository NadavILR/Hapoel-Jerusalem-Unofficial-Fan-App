/* חגים, צומות וימים לאומיים בישראל, מחושבים מהלוח העברי: בלי רשת ולכל שנה. holidays(שנה, חודש 0–11) מחזיר {יום: [עברית, אנגלית]} */
const DAY = 864e5, elapsed = y => { const m = Math.floor((235 * y - 234) / 19), d = m * 29 + Math.floor((12084 + 13753 * m) / 25920); return 3 * (d + 1) % 7 < 3 ? d + 1 : d; };
/* א׳ בתשרי, במספר ימים מ-1.1.1970 */
const newYear = y => { const a = elapsed(y - 1), b = elapsed(y), c = elapsed(y + 1); return b + (c - b === 356 ? 2 : b - a === 382 ? 1 : 0) - 2092590; };
const wd = d => ((d + 4) % 7 + 7) % 7, MEM = {};
function build(y) {
  if (MEM[y]) return MEM[y]; const o = MEM[y] = {}, t = newYear(y) - 1, e = newYear(y + 1), len = e - t - 1, put = (d, he, en) => { o[d] = [he, en]; }, noSat = d => wd(d) === 6 ? d + 1 : d;
  const hes = t + 30, kis = hes + (len % 10 === 5 ? 30 : 29), tev = kis + (len % 10 === 3 ? 29 : 30), shv = tev + 29, nis = e - 178, iyr = nis + 30, siv = iyr + 29, tam = siv + 30, av = tam + 29, adr = nis - 29;
  put(noSat(t + 3), 'צום גדליה', 'Fast of Gedaliah'); put(t + 1, 'ראש השנה', 'Rosh Hashana'); put(t + 2, 'ראש השנה', 'Rosh Hashana'); put(t + 9, 'ערב כיפור', 'Kippur Eve'); put(t + 10, 'יום כיפור', 'Yom Kippur'); put(t + 14, 'ערב סוכות', 'Sukkot Eve'); put(t + 15, 'סוכות', 'Sukkot');
  for (let i = 16; i < 21; i++) put(t + i, 'חוה״מ סוכות', 'Sukkot'); put(t + 21, 'הושענא רבה', 'Hoshana Raba'); put(t + 22, 'שמחת תורה', 'Simchat Torah');
  const sg = hes + 29; put(wd(sg) === 6 ? sg - 2 : wd(sg) === 5 ? sg - 1 : sg, 'סיגד', 'Sigd'); for (let i = 25; i < 33; i++) put(kis + i, 'חנוכה', 'Hanukkah'); put(tev + 10, 'עשרה בטבת', 'Tenth of Tevet'); put(shv + 15, 'ט״ו בשבט', 'Tu BiShvat');
  put(wd(adr + 13) === 6 ? adr + 11 : adr + 13, 'תענית אסתר', 'Fast of Esther'); put(adr + 14, 'פורים', 'Purim'); put(adr + 15, 'שושן פורים', 'Shushan Purim');
  put(nis + 14, 'ערב פסח', 'Pesach Eve'); put(nis + 15, 'פסח', 'Pesach'); for (let i = 16; i < 21; i++) put(nis + i, 'חוה״מ פסח', 'Pesach'); put(nis + 21, 'שביעי של פסח', 'Pesach VII'); put(nis + 22, 'מימונה', 'Mimouna');
  const sh = nis + 27; put(wd(sh) === 5 ? sh - 1 : wd(sh) === 0 ? sh + 1 : sh, 'יום השואה', 'Shoah Day'); const a5 = iyr + 5, at = a5 + ({ 5: -1, 6: -2, 1: 1 }[wd(a5)] || 0); put(at - 1, 'יום הזיכרון', 'Memorial Day'); put(at, 'יום העצמאות', 'Indep. Day');
  put(iyr + 18, 'ל״ג בעומר', 'Lag BaOmer'); put(iyr + 28, 'יום ירושלים', 'Jerusalem Day'); put(siv + 5, 'ערב שבועות', 'Shavuot Eve'); put(siv + 6, 'שבועות', 'Shavuot'); put(noSat(tam + 17), 'י״ז בתמוז', '17 Tammuz'); put(noSat(av + 9), 'תשעה באב', "Tisha B'Av"); put(av + 15, 'ט״ו באב', "Tu B'Av"); put(e - 1, 'ערב ראש השנה', 'New Year Eve');
  return o;
}
export function holidays(y, m) {
  const a = Date.UTC(y, m, 1) / DAY, n = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), A = build(y + 3760), B = build(y + 3761), o = {};
  for (let i = 0; i < n; i++) { const h = A[a + i] || B[a + i]; if (h) o[i + 1] = h; } return o;
}
