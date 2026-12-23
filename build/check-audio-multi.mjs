import puppeteer from 'puppeteer-core';
const SITE = process.env.SITE || 'http://127.0.0.1:4173/';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',
  args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars','--autoplay-policy=no-user-gesture-required','--mute-audio']});
const p = await b.newPage();
const errs=[]; p.on('pageerror',e=>errs.push(String(e)));
await p.setViewport({width:412,height:915,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.goto(SITE+'#/surah/112',{waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,1500));
// تشغيل التلاوة ثم وضع التعلم مع بعض
await p.click('#playSurah');
await new Promise(r=>setTimeout(r,7000));
await p.click('#learnMode');
await new Promise(r=>setTimeout(r,3000));
const both = await p.evaluate(() => ({
  surahLabel: document.getElementById('playSurah').textContent.trim(),
  learnLabel: document.getElementById('learnMode').textContent.trim(),
  playerPlaying: window.__jannati.player.state.playing,
  pill: !document.getElementById('audioStop')?.hidden,
}));
await p.screenshot({path:'/workspace/jannati/build/shots/A-stop-pill.png'});
// ضغطة واحدة على زر الإيقاف العام
await p.click('#audioStop');
await new Promise(r=>setTimeout(r,900));
const after = await p.evaluate(() => ({
  surahLabel: document.getElementById('playSurah').textContent.trim(),
  learnLabel: document.getElementById('learnMode').textContent.trim(),
  playerPlaying: window.__jannati.player.state.playing,
  pill: !document.getElementById('audioStop')?.hidden,
}));
await p.screenshot({path:'/workspace/jannati/build/shots/A-stop-pill-after.png'});
console.log(JSON.stringify({both, after, errs}, null, 1));
await b.close();
