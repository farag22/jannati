import fs from 'node:fs/promises';
const ROOT = '/workspace/jannati';
const BIS = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
const index = JSON.parse(await fs.readFile(`${ROOT}/data/quran/index.json`, 'utf8'));
let stripped = 0, total = 0;
for (const meta of index) {
  const p = `${ROOT}/data/quran/s${String(meta.n).padStart(3, '0')}.json`;
  const s = JSON.parse(await fs.readFile(p, 'utf8'));
  if (meta.n !== 1 && s.ayahs.length && s.ayahs[0].t.startsWith(BIS)) {
    s.ayahs[0].t = s.ayahs[0].t.slice(BIS.length).trim();
    stripped++;
  }
  total += s.ayahs.length;
  if (!s.ayahs[0].t) console.log('EMPTY FIRST AYAH', meta.n);
  await fs.writeFile(p, JSON.stringify(s));
}
console.log('stripped basmala from', stripped, 'surahs; total ayahs', total);
// second-source cross-check of per-surah counts
const r = await fetch('https://api.quran.com/api/v4/chapters?language=ar');
const j = await r.json();
const canonical = j.chapters.map((c) => ({ id: c.id, name: c.name_arabic, count: c.verses_count, rev: c.revelation_place }));
let bad = 0;
for (const c of canonical) {
  const mine = index.find((s) => s.n === c.id);
  if (!mine || mine.count !== c.count) { bad++; console.log('MISMATCH', c.id, 'mine', mine && mine.count, 'canonical', c.count); }
}
console.log('cross-check vs quran.com chapters:', canonical.length, 'surahs; mismatches:', bad);
console.log('canonical total', canonical.reduce((a, b) => a + b.count, 0));
await fs.writeFile(`${ROOT}/build/verify-quran.json`, JSON.stringify({ stripped, total, mismatches: bad, canonicalTotal: canonical.reduce((a,b)=>a+b.count,0) }, null, 2));
