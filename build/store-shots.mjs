import puppeteer from 'puppeteer-core';
const SITE = process.env.SITE || 'https://jannati-f7fw.vercel.app/';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars','--mute-audio']});
const p = await b.newPage();
const errs=[]; p.on('pageerror',e=>errs.push(String(e)));
await p.setViewport({width:360,height:640,deviceScaleFactor:3,isMobile:true,hasTouch:true});
await p.goto(SITE,{waitUntil:'networkidle2'});
await p.evaluate(async () => {
  localStorage.clear();
  const { store } = await import('/app/store.js');
  store.setSettings({ prayer: { lat: 30.0444, lon: 31.2357, tz: 'Africa/Cairo', city: 'القاهرة', method: 'egypt' } });
});
const shots = [
  ['01-home', '#/'],
  ['02-quran', '#/quran'],
  ['03-surah', '#/surah/18'],
  ['04-prayer', '#/prayer'],
  ['05-adhkar', '#/adhkar'],
  ['06-hadith', '#/hadith'],
];
for (const [name, hash] of shots) {
  await p.goto(SITE + hash, {waitUntil:'networkidle2'});
  await new Promise(r=>setTimeout(r, 2200));
  if (name === '03-surah') {
    await p.evaluate(() => { const el=document.querySelector('.ayah'); if (el) el.scrollIntoView({block:'center'}); });
    await new Promise(r=>setTimeout(r, 700));
  }
  if (name === '04-prayer') {
    await p.evaluate(() => { const el=document.querySelector('.adhanSel'); if (el) el.scrollIntoView({block:'center'}); });
    await new Promise(r=>setTimeout(r, 700));
  }
  await p.screenshot({path:`/workspace/jannati/store/screens/${name}.png`});
  const sz = await p.evaluate(()=>[window.innerWidth, window.innerHeight, devicePixelRatio]);
  console.log(name, sz.join('x'));
}
console.log('errors:', errs);
await b.close();
