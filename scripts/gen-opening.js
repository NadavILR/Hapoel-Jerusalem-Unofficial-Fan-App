/* www/icons/opening-color.png ו-opening-height.png: המרקמים של אנימציית הפתיחה (www/js/opening.frag), מתוך הסמל הרשמי icons/crest.svg.
   הגובה: כהה 0, אדום חצי, לבן 1, עם שיפוע קטן בקצוות. הרצה: node scripts/gen-opening.js (צריך playwright) */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '../www/icons/');
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  const out = await p.evaluate(async src => {
    const i = new Image(); i.src = src; await i.decode();
    const w = 780, h = 960, cv = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, c = cv(), x = c.getContext('2d');
    x.drawImage(i, 0, 0, w, h); const im = x.getImageData(0, 0, w, h), d = im.data, hi = new ImageData(w, h), u = hi.data;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 255) { d[i] = 210; d[i + 1] = d[i + 2] = 25; d[i + 3] = 255; }
      const v = d[i + 1] > 60 ? 128 + (d[i + 1] - 60) * .65 : Math.max(0, (d[i] - 40) * .75); u[i] = u[i + 1] = u[i + 2] = v; u[i + 3] = 255;
    }
    x.putImageData(im, 0, 0);
    const k = cv(), z = cv(), zx = z.getContext('2d'); k.getContext('2d').putImageData(hi, 0, 0); zx.fillStyle = 'rgb(128,128,128)'; zx.fillRect(0, 0, w, h); zx.filter = 'blur(2.5px)'; zx.drawImage(k, 0, 0);
    return [c, z].map(a => a.toDataURL('image/png').split(',')[1]);
  }, 'data:image/svg+xml;base64,' + fs.readFileSync(dir + 'crest.svg').toString('base64'));
  ['color', 'height'].forEach((n, i) => fs.writeFileSync(dir + 'opening-' + n + '.png', Buffer.from(out[i], 'base64')));
  await b.close();
})();
