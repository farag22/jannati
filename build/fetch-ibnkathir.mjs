import fs from 'node:fs/promises';
const ROOT='/workspace/jannati';
const UA={'User-Agent':'Mozilla/5.0 (compatible; JannatiBuild/1.0)',Accept:'application/json'};
async function getJSON(u,tries=4){for(let i=0;i<tries;i++){try{const r=await fetch(u,{headers:UA});if(!r.ok)throw new Error('HTTP '+r.status);return await r.json();}catch(e){if(i===tries-1)throw e;await new Promise(r=>setTimeout(r,700*(i+1)));}}}
const idx=JSON.parse(await fs.readFile(`${ROOT}/data/quran/index.json`,'utf8'));
let total=0, issues=[], cursor=0;
async function worker(){
  while(cursor<idx.length){
    const meta=idx[cursor++];
    try{
      const d=await getJSON(`https://api.quran.com/api/v4/quran/tafsirs/169?chapter_number=${meta.n}`);
      const map={};
      for(const t of d.tafsirs){
        const a=Number(String(t.verse_key).split(':')[1]);
        const txt=String(t.text||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
        if(txt) { map[a]=txt; total+=txt.length; }
      }
      if(Object.keys(map).length!==meta.count) issues.push(`${meta.n}:${Object.keys(map).length}/${meta.count}`);
      await fs.writeFile(`${ROOT}/data/tafsir/ibnkathir/s${String(meta.n).padStart(3,'0')}.json`,JSON.stringify({n:meta.n,edition:'ibnkathir',ayahs:map}));
    }catch(e){ issues.push(`${meta.n}:ERR ${e.message}`); }
  }
}
await Promise.all(Array.from({length:4},worker));
console.log('ibn kathir chars:',total,'files:',(await fs.readdir(`${ROOT}/data/tafsir/ibnkathir`)).length);
if(issues.length) console.log('issues:',issues.slice(0,8).join(', '));
