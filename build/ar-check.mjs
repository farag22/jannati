import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--mute-audio','--hide-scrollbars']});
const p = await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
const errs=[];
p.on('pageerror', e=>errs.push(e.message.slice(0,160)));
p.on('console', m=>{ if(m.type()==='error') errs.push('console: '+m.text().slice(0,120)); });
await p.goto('http://127.0.0.1:4173/', {waitUntil:'networkidle2'});
await p.evaluate(()=>{ localStorage.setItem('jannati.settings.v1', JSON.stringify({reciterId:'51-53',fontScale:1,lang:'ar',prayer:{lat:30.0444,lon:31.2357,city:'القاهرة',countryAr:'مصر',tz:'Africa/Cairo',method:'egypt'}})); });
await p.reload({waitUntil:'networkidle2'});
for (const [r,n] of [['#/','ar-home'],['#/prayer','ar-prayer'],['#/quran','ar-quran'],['#/settings','ar-settings']]) {
  await p.evaluate((h)=>{location.hash=h;}, r);
  await new Promise(x=>setTimeout(x,1800));
  await p.screenshot({path:`/workspace/jannati/build/shots/${n}.png`});
  console.log(r, 'dir='+await p.evaluate(()=>document.documentElement.dir), 'lang='+await p.evaluate(()=>document.documentElement.lang));
}
console.log('errors:', errs.length, errs.slice(0,5));
await b.close();
