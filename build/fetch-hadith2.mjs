import fs from 'node:fs/promises';
const ROOT = '/workspace/jannati';
const UA = { 'User-Agent': 'Mozilla/5.0 (compatible; JannatiBuild/1.0)' };
async function getJSON(url, tries = 4) {
  for (let i = 0; i < tries; i++) {
    try { const r = await fetch(url, { headers: UA }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); }
    catch (e) { if (i === tries - 1) throw e; await new Promise((r) => setTimeout(r, 1000 * (i + 1))); }
  }
}
const FAW = (id) => `https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-${id}.min.json`;
const AHM = (id) => `https://cdn.jsdelivr.net/gh/AhmedBaset/hadith-json@main/db/by_book/the_9_books/${id}.json`;

const GRADE = [
  [/sahih - agreed upon|bukhari and muslim/i, 'متفق عليه', 'sahih'],
  [/^sahih$/i, 'صحيح', 'sahih'],
  [/^sahih lighairihi$/i, 'صحيح لغيره', 'sahih'],
  [/^hasan sahih$/i, 'حسن صحيح', 'sahih'],
  [/^(isnaad )?sahih( isnaad)?$/i, 'صحيح الإسناد', 'sahih'],
  [/^(isnaad )?hasan$/i, 'حسن', 'hasan'],
];
function gradeOf(grades) {
  const g = (grades || []).map((x) => String(x.grade || '').trim()).filter(Boolean);
  for (const [re, label, rank] of GRADE) if (g.some((x) => re.test(x))) return { label, rank };
  return null;
}

const BOOKS = [
  { id: 'bukhari', title: 'صحيح البخاري', author: 'الإمام محمد بن إسماعيل البخاري', source: 'ahmed', mode: 'all' },
  { id: 'muslim', title: 'صحيح مسلم', author: 'الإمام مسلم بن الحجاج', source: 'ahmed', mode: 'all' },
  { id: 'abudawud', title: 'سنن أبي داود', author: 'الإمام أبو داود السجستاني', source: 'fawaz', mode: 'sahih' },
  { id: 'tirmidhi', title: 'جامع الترمذي', author: 'الإمام أبو عيسى الترمذي', source: 'fawaz', mode: 'sahih' },
  { id: 'nasai', title: 'سنن النسائي', author: 'الإمام أحمد بن شعيب النسائي', source: 'fawaz', mode: 'sahih' },
  { id: 'ibnmajah', title: 'سنن ابن ماجه', author: 'الإمام ابن ماجه القزويني', source: 'fawaz', mode: 'sahih' },
  { id: 'malik', title: 'موطأ مالك', author: 'الإمام مالك بن أنس', source: 'fawaz', mode: 'sahih' },
  { id: 'nawawi', title: 'الأربعون النووية', author: 'الإمام يحيى بن شرف النووي', source: 'fawaz', mode: 'all' },
  { id: 'qudsi', title: 'الأحاديث القدسية', author: 'أربعون حديثًا قدسيًا', source: 'fawaz', mode: 'all' },
  { id: 'dehlawi', title: 'أربعون الدهلوي', author: 'الشاه ولي الله الدهلوي', source: 'fawaz', mode: 'all' },
];

const report = [];
for (const b of BOOKS) {
  let sections = [];
  let kept = [];
  let published = 0, emptySource = 0, droppedNoGrade = 0, droppedEmpty = 0;
  if (b.source === 'ahmed') {
    const raw = await getJSON(AHM(b.id));
    published = raw.hadiths.length;
    sections = (raw.chapters || []).map((c) => ({ id: c.id, name: String(c.arabic || '').trim() || `باب ${c.id}` }));
    for (const h of raw.hadiths) {
      const t = String(h.arabic || '').trim();
      if (!t) { droppedEmpty++; continue; }
      kept.push({ n: h.idInBook, t, g: '', s: Number(h.chapterId) || 0 });
    }
  } else {
    const raw = await getJSON(FAW(b.id));
    published = raw.hadiths.length;
    sections = Object.entries(raw.metadata?.sections || {})
      .map(([k, v]) => ({ id: Number(k), name: String(v || '').trim() })).filter((s) => s.name);
    for (const h of raw.hadiths) {
      const t = String(h.text || '').trim();
      const gr = gradeOf(h.grades);
      if (!t) { emptySource++; continue; }
      if (b.mode === 'sahih' && (!gr || gr.rank !== 'sahih')) { droppedNoGrade++; continue; }
      kept.push({ n: h.hadithnumber, t, g: gr ? gr.label : '', s: Number(h.reference?.book ?? 0) });
    }
  }
  kept.sort((x, y) => x.n - y.n);
  const withGrade = kept.filter((h) => h.g).length;
  await fs.writeFile(`${ROOT}/data/hadith/${b.id}.json`, JSON.stringify({ id: b.id, title: b.title, author: b.author, mode: b.mode, sections, hadiths: kept }));
  report.push({ id: b.id, title: b.title, source: b.source, mode: b.mode, published, kept: kept.length, emptySource, droppedNoGrade, droppedEmpty, withGrade, sections: sections.length });
  console.log(`${b.id}: kept ${kept.length}/${published} (source-empty ${emptySource}, no-sahih-grade ${droppedNoGrade}, graded ${withGrade})`);
}
await fs.writeFile(`${ROOT}/build/hadith-report.json`, JSON.stringify(report, null, 2));
console.log('TOTAL kept', report.reduce((a, b) => a + b.kept, 0), 'from', report.reduce((a, b) => a + b.published, 0));
