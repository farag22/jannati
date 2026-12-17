import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--mute-audio','--hide-scrollbars']});
const p = await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror', e=>console.log('PAGEERROR', e.message.slice(0,200)));
p.on('console', m=>{ if(m.type()==='error') console.log('CONSOLE', m.text().slice(0,160)); });
await p.goto('http://127.0.0.1:4173/', {waitUntil:'networkidle2'});
await p.evaluate(()=>{ localStorage.setItem('jannati.settings.v1', JSON.stringify({reciterId:'51-53',fontScale:1,lang:'es',prayer:{lat:30.0444,lon:31.2357,city:'القاهرة',countryAr:'مصر',tz:'Africa/Cairo',method:'egypt'}})); });
await p.reload({waitUntil:'networkidle2'});
const CONTENT = '.ayah,.hadith-body,.dhikr-text,.tafsir-text,.bism,.dhikr-ar,.hadith-ar,.dua,.istighfar-text,.quran-text,.surah-text';
const scan = async () => p.evaluate((CONTENT)=>{
  const out=new Set();
  const walk=(n)=>{
    if(n.nodeType===3){
      const t=n.textContent.replace(/\s+/g,' ').trim();
      if(t && /[\u0600-\u06FF]/.test(t)){
        const el=n.parentElement;
        if(el && !el.closest(CONTENT)) out.add(t.slice(0,60));
      }
      return;
    }
    if(n.nodeType===1){ if(['SCRIPT','STYLE'].includes(n.tagName)) return; for(const c of n.childNodes) walk(c); }
  };
  walk(document.body);
  return [...out];
}, CONTENT);
const routes = [['#/','es-home'],['#/quran','es-quran'],['#/surah/1','es-surah'],['#/hadith','es-hadith'],['#/adhkar','es-adhkar'],['#/prayer','es-prayer'],['#/istighfar','es-istighfar'],['#/settings','es-settings'],['#/downloads','es-downloads'],['#/search?q=رحمة','es-search']];
const leftovers = {};
for (const [r,name] of routes) {
  await p.evaluate((h)=>{ location.hash=h; }, r);
  await new Promise(res=>setTimeout(res,1800));
  await p.screenshot({path:`/workspace/jannati/build/shots/${name}.png`});
  const left = await scan();
  leftovers[r]=left;
  console.log(r, 'dir='+await p.evaluate(()=>document.documentElement.dir), 'leftover-arabic:', left.length);
}
console.log('LEFTOVERS');
for (const [r,l] of Object.entries(leftovers)) if (l.length) console.log(' ', r, JSON.stringify(l.slice(0,14)));
await b.close();
