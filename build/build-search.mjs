import fs from 'node:fs/promises';
const ROOT='/workspace/jannati';
const idx=JSON.parse(await fs.readFile(`${ROOT}/data/quran/index.json`,'utf8'));
function norm(s){
  return s
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u08F0-\u08F2]/g,'')
    .replace(/[إأآٱٲٳ]/g,'ا').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/ة/g,'ه')
    .replace(/[^\u0621-\u063A\u0641-\u064A0-9 ]/g,' ')
    .replace(/\s+/g,' ').trim();
}
const rows=[];
for(const meta of idx){
  const s=JSON.parse(await fs.readFile(`${ROOT}/data/quran/s${String(meta.n).padStart(3,'0')}.json`,'utf8'));
  for(const a of s.ayahs) rows.push([meta.n, a.n, norm(a.t), a.t]);
}
await fs.writeFile(`${ROOT}/data/search.json`, JSON.stringify(rows));
const bytes=(await fs.stat(`${ROOT}/data/search.json`)).size;
console.log('search rows',rows.length,'bytes',(bytes/1048576).toFixed(2)+'MB');
