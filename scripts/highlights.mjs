// Fills `hl` (the highlights video) of every played game in a data.json, from the YouTube channels, in this order:
// the club, then the league administration (Winner League / Winner Cup / State Cup / Super Cup) or the EuroLeague/EuroCup.
// Usage: node scripts/highlights.mjs <data.json> [--all]   (--all: look again for every game, not only the missing ones)
import { readFileSync, writeFileSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { mkdtempSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
// --list <file.js>: also writes the list the app ships with (www/js/data/clip-list.js), by the game's date in Israel
// the app's module is a browser .js module: a copy named .mjs runs in node
const src = join(dirname(fileURLToPath(import.meta.url)), '../www/js/data/clips.js'), mod = join(mkdtempSync(join(tmpdir(), 'hpj-')), 'clips.mjs');
copyFileSync(src, mod);
const { search } = await import(pathToFileURL(mod));
const run = promisify(execFile), file = process.argv[2], all = process.argv.includes('--all');
const load = async u => (await run('curl', ['-sS', '-f', '-m', '40', '--retry', '2', '-A', 'Mozilla/5.0', u], { maxBuffer: 64e6 })).stdout;
const raw = readFileSync(file, 'utf8'), d = JSON.parse(raw), DAY = 864e5, now = Date.now();
const played = d.F.filter(f => f.r && f.t < now);
// a recent game may still get the club's own video after the competition's one: looked at again for 14 days
const need = played.filter(f => all || !f.hl || now - f.t < 14 * DAY);
const parts = [[], [], []]; need.forEach((f, i) => parts[i % 3].push(f));
const res = await Promise.all(parts.map(p => p.length ? search(p, d.season, load) : { got: {}, miss: [] }));
let n = 0;
for (const r of res) for (const f of need) { const e = r.got[f.id]; if (e && f.hl !== e.u) { f.hl = e.u; n++; } }
const owner = Object.assign({}, ...res.map(r => r.got));
if (n) writeFileSync(file, JSON.stringify(d, null, /^\{\n/.test(raw) ? 1 : 0) + (raw.endsWith('\n') ? '\n' : ''));
const li = process.argv.indexOf('--list');
if (li > 0) {
  const key = t => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem' }).format(t);
  const rows = played.filter(f => owner[f.id]).sort((a, b) => a.t - b.t).map(f => `  '${key(f.t)}': ['${owner[f.id].u.slice(-11)}', ${owner[f.id].o}], // ${f.o}`);
  writeFileSync(process.argv[li + 1], `/* נכתב על ידי scripts/highlights.mjs --all --list. תאריך המשחק: [סרטון ביוטיוב, 0 – ערוץ הפועל ירושלים / 1 – ערוץ המפעל] */\nexport const CLIPS = {\n${rows.join('\n')}\n};\n`);
}
for (const f of played) console.log(new Date(f.t).toISOString().slice(0, 10), f.c, f.h ? 'home' : 'away', f.o, '|', f.hl || 'NO VIDEO', owner[f.id] ? (owner[f.id].o ? 'competition' : 'club') : '');
console.log(`changed ${n}, without a video: ${played.filter(f => !f.hl).length} of ${played.length}`);
