import fs from 'node:fs/promises';
const ROOT='/workspace/jannati';
const UA={'User-Agent':'Mozilla/5.0 (compatible; JannatiBuild/1.0)',Accept:'application/json'};
const idx=JSON.parse(await fs.readFile(`${ROOT}/data/quran/index.json`,'utf8'));
const tasks=[];
for(const s of idx) for(let a=1;a<=s.count;a++) tasks.push([s.n,a]);
const out=new Map(); let done=0, fails=0, cursor=0;
async function get(u,tries=3){for(let i=0;i<tries;i++){try{const r=await fetch(u,{headers:UA});if(!r.ok)throw new Error('HTTP '+r.status);return await r.json();}catch(e){if(i===tries-1)throw e;await new Promise(r=>setTimeout(r,300));}}}
async function worker(){
  while(cursor<tasks.length){
    const [s,a]=tasks[cursor++];
    try{
      const d=await get(`https://api.quran.com/api/v4/tafsirs/14/by_ayah/${s}:${a}`);
      const t=String(d.tafsir?.text||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
      if(t){ if(!out.has(s)) out.set(s,{}); out.get(s)[a]=t; }
      done++;
    }catch(e){ fails++; }
  }
}
await Promise.all(Array.from({length:12},worker));
let chars=0;
for(const meta of idx){
  const map=out.get(meta.n)||{};
  chars+=Object.values(map).join('').length;
  await fs.writeFile(`${ROOT}/data/tafsir/ibnkathir/s${String(meta.n).padStart(3,'0')}.json`,JSON.stringify({n:meta.n,edition:'ibnkathir',ayahs:map}));
}
console.log('ibn kathir: fetched',done,'fails',fails,'chars',chars);
