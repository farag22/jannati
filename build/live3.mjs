import puppeteer from 'puppeteer-core';
const B='https://jannati-f7fw.vercel.app';
const S='/workspace/jannati/build/shots';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required','--hide-scrollbars']});
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
const errs=[]; p.on('pageerror',e=>errs.push(e.message.slice(0,140)));
p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,140));});
await p.goto(B+'/',{waitUntil:'networkidle2',timeout:60000});
await new Promise(r=>setTimeout(r,2500));
console.log('tiles live:', await p.$$eval('.tile',n=>n.length));
await p.screenshot({path:`${S}/80-live-home.png`});
await p.evaluate(()=>{location.hash='#/cities'});
await p.waitForSelector('#cityList [data-city]',{timeout:25000});
await p.type('#cityQuery','المنصورة');
await new Promise(r=>setTimeout(r,800));
await p.click('#cityList [data-city]');
await new Promise(r=>setTimeout(r,2500));
const info=await p.evaluate(()=>({
  city: document.querySelector('.page-head p')?.textContent,
  next: document.getElementById('phNext')?.textContent,
  hijri: document.querySelector('.ph-hijri')?.textContent,
  qibla: document.getElementById('qiblaDeg')?.textContent,
  rows: [...document.querySelectorAll('.pt-row')].map(r=>r.textContent.trim()).slice(0,3),
}));
console.log('live prayer:', JSON.stringify(info));
await p.screenshot({path:`${S}/81-live-prayer.png`});
await p.click('#testAdhan');
await new Promise(r=>setTimeout(r,3500));
console.log('live adhan:', JSON.stringify(await p.evaluate(()=>{const a=window.__adhanAudio;return {playing:a&&!a.paused, t:a?Number(a.currentTime.toFixed(1)):null};})));
await p.evaluate(()=>{location.hash='#/istighfar'});
await new Promise(r=>setTimeout(r,1500));
await p.click('#istBtn'); await p.click('#istBtn');
await new Promise(r=>setTimeout(r,400));
console.log('live istighfar:', await p.$eval('#isToday',n=>n.textContent));
await p.screenshot({path:`${S}/82-live-istighfar.png`});
console.log('errors:', errs.length?errs.join(' | '):'none');
await b.close();
