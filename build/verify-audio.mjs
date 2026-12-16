import fs from 'node:fs/promises';
const ROOT = '/workspace/jannati';
const d = JSON.parse(await fs.readFile(`${ROOT}/data/reciters.json`, 'utf8'));
const reciters = d.reciters;
const only = process.argv[2] ? Number(process.argv[2]) : null;   // chunk size
const from = process.argv[3] ? Number(process.argv[3]) : 0;      // start index
const slice = only ? reciters.slice(from, from + only) : reciters;

const pad = (n) => String(n).padStart(3, '0');
const results = [];
let cursor = 0;
let checked = 0;
const missing = [];

async function head(url) {
  try {
    const r = await fetch(url, { method: 'HEAD' });
    return r.ok;
  } catch (e) { return false; }
}

async function worker() {
  while (cursor < slice.length) {
    const idx = cursor++;
    const rec = slice[idx];
    const bad = [];
    for (let s = 1; s <= 114; s++) {
      const ok = await head(`${rec.server}${pad(s)}.mp3`);
      checked++;
      if (!ok) bad.push(s);
    }
    results.push({ id: rec.id, name: rec.name, style: rec.style, server: rec.server, bad });
    if (bad.length) missing.push(`${rec.id} ${rec.name} (${rec.style}) missing: ${bad.join(',')}`);
  }
}
await Promise.all(Array.from({ length: 48 }, worker));
const clean = results.filter((r) => r.bad.length === 0);
console.log(`checked ${results.length} riwayat, ${checked} files; complete: ${clean.length}; incomplete: ${results.length - clean.length}`);
if (missing.length) console.log(missing.join('\n'));
const file = `${ROOT}/build/audio-verify-${from}-${from + slice.length}.json`;
await fs.writeFile(file, JSON.stringify({ from, to: from + slice.length, checked, complete: clean.length, results }, null, 0));
console.log('wrote', file);
