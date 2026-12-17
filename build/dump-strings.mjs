import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--mute-audio','--hide-scrollbars']});
const p = await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true});
await p.goto('http://127.0.0.1:4173/', {waitUntil:'networkidle2'});
await p.evaluate(()=>{ localStorage.setItem('jannati.settings.v1', JSON.stringify({reciterId:'51-53',fontScale:1,prayer:{lat:30.0444,lon:31.2357,city:'القاهرة',countryAr:'مصر',tz:'Africa/Cairo',method:'egypt'}})); });
await p.reload({waitUntil:'networkidle2'});

const CONTENT = '.ayah,.hadith-body,.dhikr-text,.tafsir-text,.bism,.surah-text,.dhikr-ar,.hadith-ar,.dua';
const collect = async () => p.evaluate((CONTENT)=>{
  const out=[];
  const walk=(n)=>{
    if(n.nodeType===3){
      const t=n.textContent.replace(/\s+/g,' ').trim();
      if(!t) return;
      const el=n.parentElement;
      if(el && el.closest(CONTENT)) return;
      if(!/[\u0600-\u06FF]/.test(t)) return;
      out.push({t, cls: el ? (el.className||el.tagName) : '', tag: el?el.tagName:''});
      return;
    }
    if(n.nodeType===1){ if(n.tagName==='SCRIPT'||n.tagName==='STYLE') return; for(const c of n.childNodes) walk(c); }
  };
  walk(document.body);
  return out;
}, CONTENT);

const routes = ['#/','#/quran','#/surah/1','#/hadith','#/adhkar','#/adhkar/1','#/prayer','#/cities','#/istighfar','#/downloads','#/settings','#/search?q=رحمة'];
const all = {};
for (const r of routes) {
  await p.evaluate((h)=>{ location.hash=h; }, r);
  await new Promise(res=>setTimeout(res,1800));
  const items = await collect();
  all[r]=items;
  console.log(r, items.length);
}
// hadith chapter: click first book then first chapter
await p.evaluate(()=>{ location.hash='#/hadith'; });
await new Promise(r=>setTimeout(r,1500));
const clicked = await p.evaluate(()=>{
  const a=document.querySelector('#view a[href^="#/hadith/"]'); if(!a) return null; a.click(); return a.getAttribute('href');
});
await new Promise(r=>setTimeout(r,1800));
const clicked2 = await p.evaluate(()=>{
  const a=document.querySelector('#view a[href^="#/hadith/"]'); if(!a) return null; a.click(); return a.getAttribute('href');
});
await new Promise(r=>setTimeout(r,1800));
all['#/hadith/chapter']= await collect();
console.log('hadith', clicked, clicked2, all['#/hadith/chapter'].length);
console.log('JSONSTART');
console.log(JSON.stringify(all));
await b.close();
