import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required','--hide-scrollbars']});
const p = await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
const errs=[]; p.on('pageerror',e=>errs.push(e.message.slice(0,140)));
p.on('console',m=>{ if(m.type()==='error') errs.push('c:'+m.text().slice(0,100)); });
await p.goto('http://127.0.0.1:4173/', {waitUntil:'networkidle2'});
await p.evaluate(()=>{ localStorage.setItem('jannati.settings.v1', JSON.stringify({reciterId:'51-53',fontScale:1,lang:'es'})); });
await p.reload({waitUntil:'networkidle2'});
await p.evaluate(()=>{ location.hash='#/surah/1'; });
await new Promise(r=>setTimeout(r,3500));
const tr = await p.evaluate(()=>({
  count: document.querySelectorAll('.ayah-es').length,
  first: document.querySelector('.ayah-es')?.textContent.slice(0,80),
  note: !document.getElementById('esSourceNote')?.hidden,
  learnBtn: document.getElementById('learnMode')?.textContent,
}));
console.log('translation:', JSON.stringify(tr));
await p.screenshot({path:'/workspace/jannati/build/shots/ES-surah-translation.png'});
await p.evaluate(()=>document.getElementById('learnMode').click());
await new Promise(r=>setTimeout(r,3000));
console.log('learning:', JSON.stringify(await p.evaluate(()=>({
  playing: document.querySelectorAll('.ayah-card.playing').length,
  playingIdx: [...document.querySelectorAll('.ayah-card')].findIndex(c=>c.classList.contains('playing')),
}))));
await p.screenshot({path:'/workspace/jannati/build/shots/ES-surah-learning.png'});
console.log('errors:', errs.length, errs.slice(0,3));
await b.close();
