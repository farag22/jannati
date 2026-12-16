import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--mute-audio','--hide-scrollbars']});
const p = await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror', e=>console.log('PAGEERROR', e.message.slice(0,200)));
p.on('console', m=>{ if(m.type()==='error') console.log('CONSOLE', m.text().slice(0,160)); });
// 1) بدون إعدادات موقع
await p.goto('http://127.0.0.1:4173/', {waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,1800));
await p.screenshot({path:'/workspace/jannati/build/shots/90-home-noprayer.png'});
// 2) مع القاهرة
await p.evaluate(()=>{ localStorage.setItem('jannati.settings.v1', JSON.stringify({reciterId:'51-53',fontScale:1,prayer:{lat:30.0444,lon:31.2357,city:'القاهرة',countryAr:'مصر',tz:'Africa/Cairo',method:'egypt'}})); });
await p.reload({waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,1800));
await p.screenshot({path:'/workspace/jannati/build/shots/91-home-prayer.png'});
// 3) تاب المواقيت
await p.evaluate(()=>{ document.querySelector('.tabbar .tab[data-tab="prayer"]').click(); });
await new Promise(r=>setTimeout(r,2200));
await p.screenshot({path:'/workspace/jannati/build/shots/92-prayer-tab.png'});
const info = await p.evaluate(()=>({
  tabs: [...document.querySelectorAll('.tabbar .tab')].map(a=>a.querySelector('span').textContent),
  on: document.querySelector('.tabbar .tab.on')?.dataset.tab,
  hash: location.hash,
  card: document.querySelector('.home-prayer strong')?.textContent || null,
  next: document.getElementById('phNext')?.textContent || null,
}));
console.log(JSON.stringify(info,null,1));
await b.close();
