import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = '/workspace/jannati';
const D = (p) => path.join(ROOT, p);
const UA = { 'User-Agent': 'JannatiBuild/1.0 (+static site generator)' };

async function getJSON(url, tries = 3) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: UA });
      if (!r.ok) throw new Error(`HTTP ${r.status} ${url}`);
      return await r.json();
    } catch (e) {
      if (i === tries - 1) throw e;
      await new Promise((res) => setTimeout(res, 1200 * (i + 1)));
    }
  }
}
async function head(url) {
  try {
    const r = await fetch(url, { method: 'HEAD', headers: UA });
    return { ok: r.ok, status: r.status, len: Number(r.headers.get('content-length') || 0) };
  } catch (e) { return { ok: false, status: 0, len: 0, err: String(e) }; }
}
async function pool(items, n, fn) {
  const out = new Array(items.length);
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => {
    while (i < items.length) { const k = i++; out[k] = await fn(items[k], k); }
  }));
  return out;
}

async function buildQuran() {
  const q = await getJSON('https://api.alquran.cloud/v1/quran/quran-uthmani');
  const surahs = q.data.surahs;
  if (surahs.length !== 114) throw new Error('expected 114 surahs, got ' + surahs.length);
  const total = surahs.reduce((a, s) => a + s.ayahs.length, 0);
  if (total !== 6236) throw new Error('expected 6236 ayahs, got ' + total);
  await fs.mkdir(D('data/quran'), { recursive: true });
  const index = [];
  for (const s of surahs) {
    const name = s.name.replace(/^سُورَةُ\s*/, '').trim();
    const ayahs = s.ayahs.map((a) => ({
      n: a.numberInSurah,
      t: a.text.replace(/^\uFEFF/, '').trim(),
      j: a.juz, p: a.page, s: a.sajda ? 1 : 0,
    }));
    await fs.writeFile(D(`data/quran/s${String(s.number).padStart(3, '0')}.json`), JSON.stringify({ n: s.number, ayahs }));
    index.push({
      n: s.number, name, en: s.englishName, enT: s.englishNameTranslation,
      rev: s.revelationType === 'Meccan' ? 'makkah' : 'madinah',
      count: ayahs.length,
      bismillah: s.number !== 1 && s.number !== 9,
    });
  }
  await fs.writeFile(D('data/quran/index.json'), JSON.stringify(index));
  console.log(`quran: 114 surahs, ${total} ayahs`);
}

async function buildReciters() {
  const r = await getJSON('https://mp3quran.net/api/v3/reciters?language=ar');
  const out = [];
  for (const rec of r.reciters || []) {
    for (const m of rec.moshaf || []) {
      if (Number(m.surah_total) !== 114) continue;
      const list = String(m.surah_list || '').split(',').map((x) => Number(x.trim())).filter(Boolean);
      const complete = list.length === 114 && new Set(list).size === 114;
      const server = String(m.server || '').replace(/\/?$/, '/');
      if (!complete || !/^https:\/\//.test(server)) continue;
      out.push({ id: `${rec.id}-${m.id}`, rid: rec.id, name: rec.name.trim(), style: (m.name || '').trim(), server, rewaya: m.rewaya_id, type: m.moshaf_type });
    }
  }
  const servers = [...new Set(out.map((x) => x.server))];
  const checks = await pool(servers, 12, async (srv) => {
    const a = await head(srv + '001.mp3');
    const b = a.ok ? await head(srv + '114.mp3') : { ok: false, status: 0, len: 0 };
    return { srv, ok: a.ok && b.ok, a, b };
  });
  const okServers = new Map(checks.map((c) => [c.srv, c]));
  const reciters = out.map((x) => ({ ...x, verified: !!okServers.get(x.server)?.ok, size1: okServers.get(x.server)?.a?.len || 0 }));
  const verified = reciters.filter((r) => r.verified);
  await fs.writeFile(D('data/reciters.json'), JSON.stringify({ generated: new Date().toISOString(), total: reciters.length, verified: verified.length, reciters }));
  console.log(`reciters: ${reciters.length} riwayat from ${new Set(reciters.map(r=>r.rid)).size} reciters; ${verified.length} verified (001+114 respond)`);
  const bad = checks.filter((c) => !c.ok);
  if (bad.length) console.log('unverified servers:', bad.map((b) => `${b.srv} ${b.a.status}/${b.b.status}`).join(', '));
}

const SAHIH = /(^|\b)(sahih|hasan sahih)(\b|$)/i;
const KEEP_ALWAYS = new Set(['bukhari', 'muslim']);
const BOOKS = [
  ['bukhari', 'صحيح البخاري', 'الإمام البخاري'],
  ['muslim', 'صحيح مسلم', 'الإمام مسلم'],
  ['abudawud', 'سنن أبي داود', 'الإمام أبو داود'],
  ['tirmidhi', 'جامع الترمذي', 'الإمام الترمذي'],
  ['nasai', 'سنن النسائي', 'الإمام النسائي'],
  ['ibnmajah', 'سنن ابن ماجه', 'الإمام ابن ماجه'],
  ['malik', 'موطأ مالك', 'الإمام مالك'],
  ['nawawi', 'الأربعون النووية', 'الإمام النووي'],
  ['qudsi', 'الأحاديث القدسية', 'أربعون حديثًا قدسيًا'],
  ['dehlawi', 'أربعون الدهلوي', 'الشاه ولي الله الدهلوي'],
];
function shortGrade(grades) {
  const g = (grades || []).map((x) => String(x.grade || '')).filter(Boolean);
  if (!g.length) return '';
  if (g.some((x) => /sahih - agreed upon|bukhari and muslim/i.test(x))) return 'متفق عليه';
  if (g.some((x) => /^sahih$/i.test(x))) return 'صحيح';
  if (g.some((x) => /hasan sahih/i.test(x))) return 'حسن صحيح';
  if (g.some((x) => /sahih/i.test(x))) return 'صحيح الإسناد';
  if (g.some((x) => /hasan/i.test(x))) return 'حسن';
  return '';
}
async function buildHadith() {
  await fs.mkdir(D('data/hadith'), { recursive: true });
  const index = [];
  for (const [id, title, author] of BOOKS) {
    const raw = await getJSON(`https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-${id}.min.json`);
    const all = raw.hadiths || [];
    const keep = [];
    for (const h of all) {
      const grade = shortGrade(h.grades);
      const ok = KEEP_ALWAYS.has(id) ? true : (SAHIH.test(grade) || grade === 'متفق عليه');
      if (!ok) continue;
      keep.push({ n: h.hadithnumber, t: String(h.text || '').trim(), g: grade, s: String(h.reference?.book ?? '') });
    }
    const sections = Object.entries(raw.metadata?.sections || {})
      .map(([k, v]) => ({ id: Number(k), name: String(v || '').trim() }))
      .filter((s) => s.name);
    await fs.writeFile(D(`data/hadith/${id}.json`), JSON.stringify({ id, title, author, sections, hadiths: keep }));
    index.push({ id, title, author, total: all.length, kept: keep.length, sections: sections.length });
    console.log(`hadith ${id}: kept ${keep.length}/${all.length}`);
  }
  await fs.writeFile(D('data/hadith/index.json'), JSON.stringify(index));
}

async function buildAdhkar() {
  const d = await getJSON('https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/adhkar.json');
  const cats = [];
  for (const c of d) {
    const items = (c.array || []).map((x) => ({ t: String(x.text || '').trim(), c: Number(x.count) || 1, r: String(x.reference || '').trim() })).filter((x) => x.t);
    if (!items.length) continue;
    cats.push({ id: c.id, name: String(c.category || '').trim(), items });
  }
  await fs.writeFile(D('data/adhkar.json'), JSON.stringify(cats));
  console.log(`adhkar: ${cats.length} categories, ${cats.reduce((a, c) => a + c.items.length, 0)} items`);
}

async function licences() {
  const urls = [
    ['hadith-api', 'https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/LICENSE'],
    ['adhkar-json', 'https://raw.githubusercontent.com/rn0x/Adhkar-json/main/LICENSE'],
  ];
  const out = {};
  for (const [k, u] of urls) {
    try { const r = await fetch(u, { headers: UA }); const t = await r.text(); out[k] = t.slice(0, 300).replace(/\s+/g, ' '); }
    catch (e) { out[k] = 'ERR ' + e.message; }
  }
  await fs.writeFile(D('build/licences.json'), JSON.stringify(out, null, 2));
  for (const [k, v] of Object.entries(out)) console.log(`LIC ${k}: ${v.slice(0, 160)}`);
}

const t0 = Date.now();
await buildQuran();
await buildAdhkar();
await buildReciters();
await buildHadith();
await licences();
console.log('done in', ((Date.now() - t0) / 1000).toFixed(1) + 's');
