import puppeteer from 'puppeteer-core';
const SITE = process.env.SITE || 'http://127.0.0.1:4173/';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',
  args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars','--autoplay-policy=no-user-gesture-required','--mute-audio']});
const p = await b.newPage();
const errs=[]; p.on('pageerror',e=>errs.push(String(e)));
await p.setViewport({width:412,height:915,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.goto(SITE+'#/surah/112',{waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,1500));
await p.click('#playSurah');
await new Promise(r=>setTimeout(r,9000));
const after = await p.evaluate(() => {
  const { player } = window.__jannati;
  const btn = document.getElementById('playSurah');
  return { playing: player.state.playing, surah: player.state.surah, error: player.state.error, loading: player.state.loading,
           label: btn.textContent.trim(), pill: !document.getElementById('audioStop')?.hidden,
           toast: (document.querySelector('.toast')||{}).textContent || '' };
});
console.log(JSON.stringify({after, errs}, null, 1));
await b.close();
