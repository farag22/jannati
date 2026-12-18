import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
const p = await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.evaluateOnNewDocument(()=>{ Object.defineProperty(navigator,'language',{get:()=> 'ar-EG'}); });
await p.goto('http://127.0.0.1:4173/', {waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,2500));
console.log(JSON.stringify(await p.evaluate(()=>({
  lang: document.documentElement.lang, dir: document.documentElement.dir,
  tab: document.querySelector('.tabbar .tab span')?.textContent,
  saved: JSON.parse(localStorage.getItem('jannati.settings.v1')||'{}').lang,
}))));
// switch back to Arabic
await p.evaluate(()=>{ document.querySelector('.icon-btn').click(); });
await new Promise(r=>setTimeout(r,1200));
await p.evaluate(()=>{ document.querySelector('#langRow [data-lang="ar"]').click(); });
await new Promise(r=>setTimeout(r,1200));
console.log('after switch:', JSON.stringify(await p.evaluate(()=>({lang:document.documentElement.lang, dir:document.documentElement.dir, saved:JSON.parse(localStorage.getItem('jannati.settings.v1')).lang}))));
await b.close();
