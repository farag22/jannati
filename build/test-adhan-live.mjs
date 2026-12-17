import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',
  args:['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required','--hide-scrollbars']});
const p = await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror', e=>console.log('PAGEERROR', e.message.slice(0,200)));
p.on('console', m=>{ if(m.type()==='error') console.log('CONSOLE', m.text().slice(0,140)); });
await p.goto('https://jannati-f7fw.vercel.app/', {waitUntil:'networkidle2'});
await p.evaluate(()=>{ localStorage.setItem('jannati.settings.v1', JSON.stringify({reciterId:'51-53',fontScale:1,prayer:{lat:30.0444,lon:31.2357,city:'القاهرة',countryAr:'مصر',tz:'Africa/Cairo',method:'egypt'}})); });
await p.reload({waitUntil:'networkidle2'});
await p.evaluate(()=>{ location.hash='#/prayer'; });
await new Promise(r=>setTimeout(r,2200));
const shape = await p.evaluate(()=>({
  selects: [...document.querySelectorAll('.adhanSel')].map(s=>({p:s.dataset.p, val:s.value, opts:s.options.length, names:[...s.options].map(o=>o.textContent)})),
  tests: document.querySelectorAll('.mini-test').length,
  note: document.getElementById('adhanNote')?.textContent,
}));
console.log('SHAPE', JSON.stringify({tests:shape.tests, note:shape.note}));
console.log('SEL0', JSON.stringify(shape.selects[0]));
const uniq = new Set(shape.selects[0].names);
console.log('unique option names', uniq.size, 'of', shape.selects[0].names.length);
// play fajr then isha, then stop
const state = async () => p.evaluate(()=>{
  const a=window.__adhanAudio; return a? {src:(a.src||'').slice(-40), paused:a.paused, currentTime:+a.currentTime.toFixed(2), count:document.querySelectorAll('audio').length}:null;
});
await p.evaluate(()=>document.querySelector('.mini-test[data-test="fajr"]').click());
await new Promise(r=>setTimeout(r,3000));
console.log('AFTER FAJR', JSON.stringify(await state()));
await p.evaluate(()=>document.querySelector('.mini-test[data-test="isha"]').click());
await new Promise(r=>setTimeout(r,2500));
console.log('AFTER ISHA', JSON.stringify(await state()));
console.log('NOTE', await p.evaluate(()=>document.getElementById('adhanNote').textContent));
await p.screenshot({path:'/workspace/jannati/build/shots/98-live-adhan-playing.png'});
await p.evaluate(()=>document.getElementById('stopAdhan').click());
await new Promise(r=>setTimeout(r,800));
console.log('AFTER STOP', JSON.stringify(await state()));
// play again then leave the screen
await p.evaluate(()=>document.querySelector('.mini-test[data-test="dhuhr"]').click());
await new Promise(r=>setTimeout(r,2000));
console.log('PLAYING BEFORE LEAVE', JSON.stringify(await state()));
await p.evaluate(()=>{ location.hash='#/'; });
await new Promise(r=>setTimeout(r,1500));
console.log('AFTER LEAVE', JSON.stringify(await state()));
await b.close();
