import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--mute-audio','--hide-scrollbars']});
const p = await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
const errs=[]; p.on('pageerror',e=>errs.push(e.message.slice(0,160)));
const origin = process.argv[2] || 'http://127.0.0.1:4173';
await b.defaultBrowserContext().overridePermissions(origin, ['geolocation']);
await p.emulateTimezone('Europe/Madrid');
await p.setGeolocation({latitude:40.4168, longitude:-3.7038});
const url = process.argv[2] || 'http://127.0.0.1:4173/';
await p.goto(url, {waitUntil:'networkidle2'});
await p.evaluate(()=>{ localStorage.setItem('jannati.settings.v1', JSON.stringify({reciterId:'51-53',fontScale:1,lang:'es'})); });
await p.reload({waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,3500));
const auto = await p.evaluate(()=>JSON.parse(localStorage.getItem('jannati.settings.v1')).prayer || null);
console.log('auto location from GPS:', JSON.stringify(auto));
await p.evaluate(()=>{ location.hash='#/prayer'; });
await new Promise(r=>setTimeout(r,2500));
await p.screenshot({path:'/workspace/jannati/build/shots/ES-gps-madrid.png'});
console.log(JSON.stringify(await p.evaluate(()=>({
  head: document.querySelector('.page-head p')?.textContent,
  next: document.getElementById('phNext')?.textContent,
  times: [...document.querySelectorAll('.pt-row')].map(r=>r.textContent.replace(/\s+/g,' ').trim()),
  qibla: document.getElementById('qiblaDeg')?.textContent,
}))));
console.log('errors:', errs.length, errs.slice(0,3));
await b.close();
