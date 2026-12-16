import fs from 'node:fs/promises';
const ROOT='/workspace/jannati';
const UA={'User-Agent':'Mozilla/5.0 (compatible; JannatiBuild/1.0)'};
async function getJSON(u,tries=4){for(let i=0;i<tries;i++){try{const r=await fetch(u,{headers:UA});if(!r.ok)throw new Error('HTTP '+r.status);return await r.json();}catch(e){if(i===tries-1)throw e;await new Promise(r=>setTimeout(r,800*(i+1)));}}}
// what tafsirs does quran.com expose?
try{
  const t=await getJSON('https://api.quran.com/api/v4/resources/tafsirs?language=ar');
  console.log('quran.com tafsirs:', t.tafsirs.map(x=>x.id+':'+x.name).join(' | ').slice(0,400));
}catch(e){console.log('quran.com tafsirs err',e.message);}

await fs.mkdir(`${ROOT}/data/tafsir`,{recursive:true});
const idx=JSON.parse(await fs.readFile(`${ROOT}/data/quran/index.json`,'utf8'));
let totalChars=0, missing=[];
let cursor=0;
async function worker(){
  while(cursor<idx.length){
    const i=cursor++; const meta=idx[i];
    try{
      const d=await getJSON(`https://api.alquran.cloud/v1/surah/${meta.n}/ar.muyassar`);
      const map={};
      for(const a of d.data.ayahs){
        const txt=String(a.text||'').trim();
        if(txt) { map[a.numberInSurah]=txt; totalChars+=txt.length; }
      }
      if(Object.keys(map).length!==meta.count) missing.push(`${meta.n}: ${Object.keys(map).length}/${meta.count}`);
      await fs.writeFile(`${ROOT}/data/tafsir/s${String(meta.n).padStart(3,'0')}.json`,JSON.stringify({n:meta.n,edition:'muyassar',ayahs:map}));
    }catch(e){ missing.push(`${meta.n}: ERR ${e.message}`); }
  }
}
await Promise.all(Array.from({length:5},worker));
console.log('tafsir chars:',totalChars,'files:',(await fs.readdir(`${ROOT}/data/tafsir`)).length);
if(missing.length) console.log('issues:',missing.slice(0,10).join(', '));
