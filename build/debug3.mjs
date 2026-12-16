import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--mute-audio']});
const p = await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true});
await p.goto('http://127.0.0.1:4173/', {waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,2500));
const before = await p.evaluate(async()=>{
  const c=await caches.open('jannati-data-v1.0.0'); const k=await c.keys();
  return {dataCache:k.length, urls:k.map(r=>new URL(r.url).pathname).slice(0,12)};
});
console.log('ONLINE data cache:', JSON.stringify(before));
await p.setOfflineMode(true);
await new Promise(r=>setTimeout(r,300));
const off = await p.evaluate(async()=>{
  const out={};
  for (const n of ['s001','s100','s101']) {
    try { const r = await fetch('/data/quran/'+n+'.json'); out[n]=r.status; } catch(e){ out[n]='ERR '+e.message; }
  }
  out.sw = !!navigator.serviceWorker.controller;
  return out;
});
console.log('OFFLINE fetches:', JSON.stringify(off));
await b.close();
