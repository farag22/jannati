import fs from 'node:fs/promises';
const ROOT = '/workspace/jannati';
const UA = { 'User-Agent': 'JannatiBuild/1.0' };
async function getJSON(url, tries = 3) {
  for (let i = 0; i < tries; i++) {
    try { const r = await fetch(url, { headers: UA }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); }
    catch (e) { if (i === tries - 1) throw e; await new Promise((r) => setTimeout(r, 1500)); }
  }
}
const BOOKS = [
  ['bukhari', 'صحيح البخاري', 'الإمام محمد بن إسماعيل البخاري', 'all'],
  ['muslim', 'صحيح مسلم', 'الإمام مسلم بن الحجاج', 'all'],
  ['abudawud', 'سنن أبي داود', 'الإمام أبو داود السجستاني', 'sahih'],
  ['tirmidhi', 'جامع الترمذي', 'الإمام أبو عيسى الترمذي', 'sahih'],
  ['nasai', 'سنن النسائي', 'الإمام أحمد بن شعيب النسائي', 'sahih'],
  ['ibnmajah', 'سنن ابن ماجه', 'الإمام ابن ماجه القزويني', 'sahih'],
  ['malik', 'موطأ مالك', 'الإمام مالك بن أنس', 'sahih'],
  ['nawawi', 'الأربعون النووية', 'الإمام يحيى بن شرف النووي', 'curated'],
  ['qudsi', 'الأحاديث القدسية', 'أربعون حديثًا قدسيًا', 'curated'],
  ['dehlawi', 'أربعون الدهلوي', 'الشاه ولي الله الدهلوي', 'curated'],
];
function gradeOf(grades) {
  const g = (grades || []).map((x) => String(x.grade || '').trim()).filter(Boolean);
  if (!g.length) return null;
  const has = (re) => g.some((x) => re.test(x));
  if (has(/sahih - agreed upon|bukhari and muslim/i)) return { label: 'متفق عليه', rank: 'sahih' };
  if (has(/^sahih$/i)) return { label: 'صحيح', rank: 'sahih' };
  if (has(/^sahih lighairihi$/i)) return { label: 'صحيح لغيره', rank: 'sahih' };
  if (has(/^hasan sahih$/i)) return { label: 'حسن صحيح', rank: 'sahih' };
  if (has(/^(isnaad )?sahih( isnaad)?$/i)) return { label: 'صحيح الإسناد', rank: 'sahih' };
  if (has(/^(isnaad )?hasan$/i)) return { label: 'حسن', rank: 'hasan' };
  return null;
}
const index = [];
for (const [id, title, author, mode] of BOOKS) {
  const raw = await getJSON(`https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-${id}.min.json`);
  const all = raw.hadiths || [];
  const keep = [];
  for (const h of all) {
    const gr = gradeOf(h.grades);
    let ok = false, label = '';
    if (mode === 'all' || mode === 'curated') { ok = true; label = gr ? gr.label : ''; }
    else { ok = !!(gr && gr.rank === 'sahih'); label = gr ? gr.label : ''; }
    if (!ok) continue;
    const txt = String(h.text || '').trim();
    if (!txt) continue;
    keep.push({ n: h.hadithnumber, t: txt, g: label, s: Number(h.reference?.book ?? 0) });
  }
  const sections = Object.entries(raw.metadata?.sections || {})
    .map(([k, v]) => ({ id: Number(k), name: String(v || '').trim() })).filter((s) => s.name);
  await fs.writeFile(`${ROOT}/data/hadith/${id}.json`, JSON.stringify({ id, title, author, mode, sections, hadiths: keep }));
  const bytes = (await fs.stat(`${ROOT}/data/hadith/${id}.json`)).size;
  index.push({ id, title, author, mode, total: all.length, kept: keep.length, sections: sections.length, bytes });
  console.log(`${id}: ${keep.length}/${all.length} hadiths, ${(bytes / 1024 / 1024).toFixed(2)}MB`);
}
await fs.writeFile(`${ROOT}/data/hadith/index.json`, JSON.stringify(index));
console.log('TOTAL kept', index.reduce((a, b) => a + b.kept, 0), 'bytes', (index.reduce((a, b) => a + b.bytes, 0) / 1048576).toFixed(1) + 'MB');
