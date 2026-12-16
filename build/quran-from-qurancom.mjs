import fs from 'node:fs/promises';
const ROOT = '/workspace/jannati';
const UA = { 'User-Agent': 'Mozilla/5.0 (compatible; JannatiBuild/1.0)', Accept: 'application/json' };
const index = JSON.parse(await fs.readFile(`${ROOT}/data/quran/index.json`, 'utf8'));

async function getJSON(url, tries = 4) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: UA });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } catch (e) { if (i === tries - 1) throw e; await new Promise((r) => setTimeout(r, 900 * (i + 1))); }
  }
}

const results = new Array(114);
let cursor = 0;
async function worker() {
  while (cursor < 114) {
    const n = ++cursor;
    const d = await getJSON(`https://api.quran.com/api/v4/quran/verses/uthmani?chapter_number=${n}`);
    results[n - 1] = d.verses;
  }
}
await Promise.all(Array.from({ length: 5 }, worker));

let total = 0;
const problems = [];
for (const meta of index) {
  const verses = results[meta.n - 1];
  if (!verses || verses.length !== meta.count) {
    problems.push(`surah ${meta.n}: got ${verses ? verses.length : 0}, expected ${meta.count}`);
    continue;
  }
  const ayahs = verses.map((v) => {
    const [, ayahNo] = v.verse_key.split(':').map(Number);
    return { n: ayahNo, t: v.text_uthmani.replace(/\uFEFF/g, '').trim(), j: 0, p: 0, s: 0 };
  });
  if (ayahs.some((a, i) => a.n !== i + 1)) problems.push(`surah ${meta.n}: numbering gap`);
  total += ayahs.length;
  await fs.writeFile(`${ROOT}/data/quran/s${String(meta.n).padStart(3, '0')}.json`, JSON.stringify({ n: meta.n, ayahs }));
}
console.log('surahs written:', 114 - problems.length, 'total ayahs:', total);
if (problems.length) console.log('PROBLEMS:', problems.join('; '));

// cross-check against alquran.cloud (independent mirror of Tanzil)
function words(s) {
  s = s.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '');
  s = s.replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
  s = s.replace(/[^\u0600-\u06FF ]/g, ' ');
  return new Set(s.split(/\s+/).filter((w) => w.length > 1));
}
const BIS_END = 'ٱلرَّحِيمِ';
const cloud = await getJSON('https://api.alquran.cloud/v1/quran/quran-uthmani');
let cmp = 0, same = 0; const diffs = [];
for (const s of cloud.data.surahs) {
  const mine = JSON.parse(await fs.readFile(`${ROOT}/data/quran/s${String(s.number).padStart(3, '0')}.json`, 'utf8'));
  for (let i = 0; i < s.ayahs.length; i++) {
    let t = s.ayahs[i].text;
    if (s.number !== 1 && t.startsWith('بِسْمِ')) {
      const k = t.indexOf(BIS_END);
      if (k > 0) t = t.slice(k + BIS_END.length).trim();
    }
    const A = words(t), B = words(mine.ayahs[i].t);
    const inter = [...A].filter((w) => B.has(w)).length;
    const sim = inter / Math.max(1, Math.min(A.size, B.size));
    cmp++;
    if (sim >= 0.9) same++; else diffs.push(`${s.number}:${i + 1} sim=${sim.toFixed(2)}`);
  }
}
console.log(`cross-check vs alquran.cloud: ${cmp} ayahs, ${same} match (>=0.90 word overlap), ${diffs.length} differ`);
if (diffs.length) console.log('first diffs:', diffs.slice(0, 10).join(', '));
await fs.writeFile(`${ROOT}/build/verify-quran.json`, JSON.stringify({ total, problems, compared: cmp, matched: same, diffs: diffs.slice(0, 40) }, null, 2));
