import puppeteer from 'puppeteer-core';
const SITE = process.env.SITE || 'http://127.0.0.1:4173/';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',
  args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars','--autoplay-policy=no-user-gesture-required','--mute-audio']});
const p = await b.newPage();
const errs=[]; p.on('pageerror',e=>errs.push(String(e))); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.setViewport({width:412,height:915,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.goto(SITE,{waitUntil:'networkidle2'});
await p.evaluate(async () => {
  localStorage.clear();
  const { store } = await import('/app/store.js');
  store.setSettings({ prayer: { lat: 30.0444, lon: 31.2357, tz: 'Africa/Cairo', city: 'القاهرة', method: 'egypt' } });
});
const out = {};

// 1) وضع التعلم
await p.goto(SITE + '#/surah/112', {waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,1500));
await p.click('#learnMode');
await new Promise(r=>setTimeout(r,2500));
out.learn = await p.evaluate(() => ({
  label: document.getElementById('learnMode')?.textContent.trim(),
  pillVisible: !document.getElementById('audioStop')?.hidden,
  playing: !!window.__jannatiAudioProbe,
}));
// إيقاف من الزر العام
await p.click('#audioStop');
await new Promise(r=>setTimeout(r,600));
out.learnAfterStop = await p.evaluate(() => ({
  label: document.getElementById('learnMode')?.textContent.trim(),
  pillVisible: !document.getElementById('audioStop')?.hidden,
}));

// 2) تشغيل السورة + زر إيقاف
await p.click('#playSurah');
await new Promise(r=>setTimeout(r,2500));
out.surah = await p.evaluate(() => ({
  label: document.getElementById('playSurah')?.textContent.trim(),
  pillVisible: !document.getElementById('audioStop')?.hidden,
}));
await p.click('#playSurah');
await new Promise(r=>setTimeout(r,800));
out.surahAfterStop = await p.evaluate(() => ({ label: document.getElementById('playSurah')?.textContent.trim() }));

// 3) معاينة الأذان من شاشة المواقيت
await p.goto(SITE + '#/prayer', {waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,2200));
const hasMini = await p.$('.mini-test');
if (hasMini) {
  await p.click('.mini-test');
  await new Promise(r=>setTimeout(r,1500));
  out.adhan = await p.evaluate(() => ({ pillVisible: !document.getElementById('audioStop')?.hidden, note: document.getElementById('adhanNote')?.textContent.slice(0,60) }));
  await p.click('#audioStop');
  await new Promise(r=>setTimeout(r,600));
  out.adhanAfterStop = await p.evaluate(() => ({ pillVisible: !document.getElementById('audioStop')?.hidden, note: document.getElementById('adhanNote')?.textContent.slice(0,60) }));
} else out.adhan = 'no mini-test button';

// 4) الخروج من الشاشة أثناء التعلم
await p.goto(SITE + '#/surah/113', {waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,1200));
await p.click('#learnMode');
await new Promise(r=>setTimeout(r,1800));
await p.evaluate(() => { location.hash = '#/adhkar'; });
await new Promise(r=>setTimeout(r,1500));
out.leaveStops = await p.evaluate(() => ({ pillVisible: !document.getElementById('audioStop')?.hidden }));

console.log(JSON.stringify({...out, errs}, null, 1));
await b.close();
