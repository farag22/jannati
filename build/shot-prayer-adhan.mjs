import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
const p = await b.newPage();
await p.setViewport({width:412,height:915,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle2'});
await p.evaluate(()=>localStorage.clear());
await p.evaluate(async () => {
  const { store } = await import('/app/store.js');
  store.setSettings({ prayer: { lat: 30.0444, lon: 31.2357, tz: 'Africa/Cairo', city: 'القاهرة', method: 'egypt' } });
});
await p.goto('http://127.0.0.1:4173/#/prayer',{waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,1800));
const info = await p.evaluate(()=>{
  const rows=[...document.querySelectorAll('.adhanSel')].map(s=>s.dataset.p+'='+s.value);
  const note=document.getElementById('adhanNote');
  const el=document.querySelector('.adhanSel');
  if(el) el.scrollIntoView({block:'center'});
  return {rows, note: note&&note.textContent.trim()};
});
console.log(JSON.stringify(info));
await new Promise(r=>setTimeout(r,600));
await p.screenshot({path:'/workspace/jannati/build/shots/V17-prayer-adhan.png'});
await b.close();
