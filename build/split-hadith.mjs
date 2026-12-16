import fs from 'node:fs/promises';
const ROOT = '/workspace/jannati';
const index = JSON.parse(await fs.readFile(`${ROOT}/data/hadith/index.json`, 'utf8'));
const out = [];
for (const b of index) {
  const book = JSON.parse(await fs.readFile(`${ROOT}/data/hadith/${b.id}.json`, 'utf8'));
  const dir = `${ROOT}/data/hadith/${b.id}`;
  await fs.mkdir(dir, { recursive: true });
  const groups = new Map();
  for (const h of book.hadiths) {
    const key = h.s || 0;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(h);
  }
  const chapters = [];
  for (const [secId, list] of [...groups.entries()].sort((a, b2) => a[0] - b2[0])) {
    const fname = `s${String(secId).padStart(3, '0')}.json`;
    await fs.writeFile(`${dir}/${fname}`, JSON.stringify(list));
    const sec = book.sections.find((s) => s.id === secId);
    chapters.push({ id: secId, name: sec ? sec.name : `باب ${secId || 1}`, count: list.length, file: fname });
  }
  out.push({ id: b.id, title: b.title, author: b.author, mode: b.mode, kept: book.hadiths.length, chapters });
  console.log(`${b.id}: ${chapters.length} chapters, ${book.hadiths.length} hadiths`);
}
await fs.writeFile(`${ROOT}/data/hadith/manifest.json`, JSON.stringify(out));
