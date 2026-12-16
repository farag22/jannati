import fs from 'node:fs/promises';
const ROOT = '/workspace/jannati';
const files = (await fs.readdir(`${ROOT}/build`)).filter((f) => f.startsWith('audio-verify-') && f.endsWith('.json'));
const all = [];
for (const f of files) {
  const d = JSON.parse(await fs.readFile(`${ROOT}/build/${f}`, 'utf8'));
  all.push(...d.results);
}
const d = JSON.parse(await fs.readFile(`${ROOT}/data/reciters.json`, 'utf8'));
const byId = new Map(all.map((r) => [r.id, r]));
let complete = 0; const dropped = [];
for (const r of d.reciters) {
  const v = byId.get(r.id);
  r.filesVerified = v ? 114 - v.bad.length : 0;
  r.verified = !!(v && v.bad.length === 0);
  if (r.verified) complete++; else dropped.push(`${r.name} (${r.style}) — ${v ? v.bad.length : 114} ملفًا ناقصًا`);
}
const keep = d.reciters.filter((r) => r.verified);
d.reciters = keep;
d.total = keep.length;
d.verified = complete;
d.checkedFiles = all.length * 114;
d.generated = new Date().toISOString();
await fs.writeFile(`${ROOT}/data/reciters.json`, JSON.stringify(d));
console.log(`riwayat total ${all.length}, complete ${complete}, kept in app ${keep.length}, files checked ${d.checkedFiles}`);
if (dropped.length) console.log('DROPPED:', dropped.join('; '));
const named = keep.filter((r) => /باسط|منشاوي/.test(r.name));
console.log('named reciters:', named.map((r) => `${r.name} | ${r.style} | ${r.filesVerified}/114`).join('\n  '));
