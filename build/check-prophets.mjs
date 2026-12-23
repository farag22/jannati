import puppeteer from 'puppeteer-core';
const SITE = process.env.SITE || 'http://127.0.0.1:4173/';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
const p = await b.newPage();
const errs=[]; p.on('pageerror',e=>errs.push(String(e))); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.setViewport({width:412,height:915,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.goto(SITE,{waitUntil:'networkidle2'});
await p.evaluate(()=>localStorage.clear());
await p.goto(SITE+'#/prophets',{waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,1500));
const list = await p.evaluate(()=>({cards:[...document.querySelectorAll('.pr-card strong')].map(x=>x.textContent), count:document.querySelectorAll('.pr-card').length}));
await p.screenshot({path:'/workspace/jannati/build/shots/P1-prophets-list.png'});
// search
await p.type('#prSearch','نوح');
await new Promise(r=>setTimeout(r,700));
const search = await p.evaluate(()=>[...document.querySelectorAll('.pr-card strong')].map(x=>x.textContent));
// story page
await p.goto(SITE+'#/prophets/ibrahim',{waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,1500));
const story = await p.evaluate(()=>({title:document.querySelector('.pr-hero h2')?.textContent, parts:document.querySelectorAll('.pr-part').length, ayat:document.querySelectorAll('.pr-ayah').length, firstRef:document.querySelector('.pr-ref')?.textContent, firstAyah:document.querySelector('.pr-ayah-text')?.textContent.slice(0,40), lineHeight:getComputedStyle(document.querySelector('.pr-text')).lineHeight, bg:getComputedStyle(document.querySelector('.pr-part')).backgroundColor}));
await p.screenshot({path:'/workspace/jannati/build/shots/P2-prophet-ibrahim.png'});
console.log(JSON.stringify({list, search, story, errs},null,1));
await b.close();
