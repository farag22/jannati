import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
const p = await b.newPage();
await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await p.goto('http://127.0.0.1:4173/', {waitUntil:'networkidle2'});
await p.evaluate(()=>{ localStorage.setItem('jannati.settings.v1', JSON.stringify({reciterId:'51-53',fontScale:1,lang:'es',prayer:{lat:30.0444,lon:31.2357,city:'القاهرة',countryAr:'مصر',tz:'Africa/Cairo',method:'egypt'}})); });
await p.reload({waitUntil:'networkidle2'});
for (const r of ['#/','#/settings','#/hadith','#/istighfar']) {
  await p.evaluate((h)=>{location.hash=h;}, r);
  await new Promise(x=>setTimeout(x,2000));
  const texts = await p.evaluate(()=>{
    const out=[];
    const w=(n)=>{ if(n.nodeType===3){const t=n.textContent.replace(/\s+/g,' ').trim(); if(t && /[\u0600-\u06FF]/.test(t)) out.push(t);} else if(n.nodeType===1 && !['SCRIPT','STYLE'].includes(n.tagName)) for(const c of n.childNodes) w(c); };
    w(document.querySelector('#view'));
    return out;
  });
  console.log('##', r); texts.slice(0,12).forEach(t=>console.log('   |'+t.slice(0,200)));
}
await b.close();
