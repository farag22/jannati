import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
const p = await b.newPage();
await p.setViewport({width:1024,height:500,deviceScaleFactor:1});
await p.goto('http://127.0.0.1:4173/store/feature.html',{waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,900));
await p.screenshot({path:'/workspace/jannati/store/feature-graphic-1024x500.png'});
console.log('done');
await b.close();
