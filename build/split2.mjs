import fs from 'node:fs/promises';
const ROOT = '/workspace/jannati';
const report = JSON.parse(await fs.readFile(`${ROOT}/build/hadith-report.json`, 'utf8'));
const out = [];
for (const b of report) {
  const book = JSON.parse(await fs.readFile(`${ROOT}/data/hadith/${b.id}.json`, 'utf8'));
  const dir = `${ROOT}/data/hadith/${b.id}`;
  await fs.mkdir(dir, { recursive: true });
  const groups = new Map();
  for (const h of book.hadiths) {
    const k = h.s || 0;
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(h);
  }
  const chapters = [];
  for (const [secId, list] of [...groups.entries()].sort((a, c) => a[0] - c[0])) {
    const fname = `s${String(secId).padStart(3, '0')}.json`;
    await fs.writeFile(`${dir}/${fname}`, JSON.stringify(list));
    const sec = book.sections.find((s) => s.id === secId);
    chapters.push({ id: secId, name: sec ? sec.name : (secId ? `باب ${secId}` : 'المقدمة'), count: list.length, file: fname });
  }
  out.push({ id: b.id, title: b.title, author: b.author, mode: b.mode, source: b.source, published: b.published, kept: b.kept, chapters });
  console.log(`${b.id}: ${chapters.length} chapters, ${book.hadiths.length} hadiths`);
  await fs.rm(`${ROOT}/data/hadith/${b.id}.json`);
}
await fs.writeFile(`${ROOT}/data/hadith/manifest.json`, JSON.stringify(out));
await fs.rm(`${ROOT}/data/hadith/index.json`, { force: true });
console.log('books', out.length, 'hadiths', out.reduce((a, b) => a + b.kept, 0), 'chapters', out.reduce((a, b) => a + b.chapters.length, 0));
