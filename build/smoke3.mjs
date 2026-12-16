import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--mute-audio','--hide-scrollbars']});
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
const errs=[]; p.on('pageerror',e=>errs.push(e.message.slice(0,150)));
p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,150));});
const S='/workspace/jannati/build/shots';
await p.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,2200));
console.log('tiles:', await p.$$eval('.tile',n=>n.length), '| 142 present:', await p.evaluate(()=>document.body.innerText.includes('١٤٢')));
await p.evaluate(()=>{location.hash='#/prayer'});
await new Promise(r=>setTimeout(r,1800));
console.log('prayer prompt:', await p.evaluate(()=>document.body.innerText.includes('اختيار الدولة والمدينة')));
await p.screenshot({path:`${S}/70-prayer-empty.png`});
await p.evaluate(()=>{location.hash='#/cities'});
await p.waitForSelector('#cityList [data-city]',{timeout:20000});
await new Promise(r=>setTimeout(r,600));
console.log('cities shown:', await p.$$eval('#cityList [data-city]',n=>n.length));
await p.type('#cityQuery','القاهرة');
await new Promise(r=>setTimeout(r,600));
await p.click('#cityList [data-city]');
await new Promise(r=>setTimeout(r,2500));
const info = await p.evaluate(()=>({
  next: document.getElementById('phNext')?.textContent,
  count: document.getElementById('phCount')?.textContent,
  rows: [...document.querySelectorAll('.pt-row')].map(r=>r.textContent.trim()),
  hijri: document.querySelector('.ph-hijri')?.textContent,
  qibla: document.getElementById('qiblaDeg')?.textContent,
}));
console.log(JSON.stringify(info).slice(0,700));
await p.screenshot({path:`${S}/71-prayer.png`});
await p.click('#testAdhan');
await new Promise(r=>setTimeout(r,2500));
console.log('adhan toast:', await p.evaluate(()=>document.getElementById('toast').textContent));
await p.evaluate(()=>{location.hash='#/istighfar'});
await new Promise(r=>setTimeout(r,1200));
await p.click('#istBtn'); await p.click('#istBtn'); await p.click('#istBtn');
await new Promise(r=>setTimeout(r,500));
console.log('istighfar today:', await p.$eval('#isToday',n=>n.textContent), '| total:', await p.$eval('#isTotal',n=>n.textContent));
await p.screenshot({path:`${S}/72-istighfar.png`});
console.log('errors:', errs.length?errs.join(' | '):'none');
await b.close();
