import fs from 'node:fs/promises';
const CAND = [
  { id: 'fajr-afasy', muezzin: 'مشاري راشد العفاسي', label: 'أذان الفجر', item: 'landfr', file: 'Athan-alFajer.mp3' },
  { id: 'afasy-dua', muezzin: 'مشاري راشد العفاسي', label: 'أذان ودعاء', item: 'AdhanFajrAndDuaBySyeikhMisharyRashidAlAfasy', file: 'Adhan Fajr and dua by Syeikh Mishary Rashid Al Afasy.mp3' },
  { id: 'afasy-short', muezzin: 'مشاري راشد العفاسي', label: 'أذان', item: 'AdhanMisharyRashid', file: 'Adhan Mishary Rashid.mp3' },
  { id: 'baloshi-1', muezzin: 'إبراهيم البلوشي', label: 'أذان', item: 'EbriheemAlbaloshi', file: '1.mp3' },
  { id: 'baloshi-2', muezzin: 'إبراهيم البلوشي', label: 'أذان ٢', item: 'EbriheemAlbaloshi', file: '2.mp3' },
  { id: 'haram-basaad', muezzin: 'محمد باسعد (المسجد الحرام)', label: 'أذان الجمعة', item: '2-1441-07-18', file: 'أذان باسعد الجمعة2 1441_07_18هـ.mp3' },
  { id: 'moumeni', muezzin: 'أبوبكر مومني', label: 'أذان من الجزائر', item: 'collo16', file: 'أجمل أذان سمعته في حياتي من الجزائر بصوت الشيخ ابوبكر مومني 28 11 2017.mp3' },
];
const out = [];
for (const c of CAND) {
  const url = `https://archive.org/download/${c.item}/${encodeURIComponent(c.file)}`;
  try {
    const r = await fetch(url, { method: 'HEAD', headers: { 'User-Agent': 'Mozilla/5.0' } });
    const ct = r.headers.get('content-type') || '';
    const len = Number(r.headers.get('content-length') || 0);
    const cors = r.headers.get('access-control-allow-origin') || '';
    const ok = r.ok && /audio|mpeg|octet/.test(ct) && len > 100000;
    console.log(`${ok ? 'OK ' : 'BAD'} ${c.id} ${r.status} ${ct} ${(len / 1048576).toFixed(1)}MB cors=${cors || '-'}`);
    if (ok) out.push({ ...c, url, size: len });
  } catch (e) { console.log('ERR', c.id, e.message); }
}
await fs.writeFile('/workspace/jannati/data/adhans.json', JSON.stringify(out));
console.log('verified adhans:', out.length);
