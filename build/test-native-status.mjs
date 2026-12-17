import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--mute-audio','--hide-scrollbars']});
const p = await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror', e=>console.log('PAGEERROR', e.message.slice(0,200)));
await p.evaluateOnNewDocument(() => {
  window.__calls = [];
  window.JannatiNative = {
    syncSettings: (j)=>window.__calls.push(['sync',j.slice(0,40)]),
    testAdhan: (id,url,pi)=>window.__calls.push(['testAdhan',id,pi]),
    stopAdhan: ()=>window.__calls.push(['stopAdhan']),
    downloadAdhan: (id,url)=>window.__calls.push(['dl',id]),
    hasAdhan: ()=>false,
    requestPermissions: ()=>window.__calls.push(['perms']),
    version: ()=>'1.1',
    testAlarmIn: (s)=>window.__calls.push(['testAlarmIn',s]),
    openAlarmSettings: ()=>window.__calls.push(['openAlarm']),
    openNotifSettings: ()=>window.__calls.push(['openNotif']),
    requestIgnoreBattery: ()=>window.__calls.push(['battery']),
    diagnostics: ()=>JSON.stringify({sdk:34, exact:false, notif:true, battery:false,
      last: (Date.now()-3600000)+'|0|0|service_blocked|ForegroundServiceStartNotAllowedException',
      city:'القاهرة', tz:'Africa/Cairo', next:[Date.now()+3600000, Date.now()+7200000, Date.now()+10800000]}),
  };
});
await p.goto('http://127.0.0.1:4173/', {waitUntil:'networkidle2'});
await p.evaluate(()=>{ localStorage.setItem('jannati.settings.v1', JSON.stringify({reciterId:'51-53',fontScale:1,prayer:{lat:30.0444,lon:31.2357,city:'القاهرة',countryAr:'مصر',tz:'Africa/Cairo',method:'egypt'}})); });
await p.reload({waitUntil:'networkidle2'});
await p.evaluate(()=>{ location.hash='#/prayer'; });
await new Promise(r=>setTimeout(r,2500));
const info = await p.evaluate(()=>({
  status: document.getElementById('nativeStatus')?.textContent.replace(/\s+/g,' ').trim().slice(0,400),
  fixes: document.querySelectorAll('#nativeStatus [data-act]').length,
  testBtn: !!document.getElementById('testAlarmBtn'),
}));
console.log(JSON.stringify(info,null,1));
await p.evaluate(()=>{ const h=[...document.querySelectorAll('h2')].find(x=>x.textContent.trim()==='حالة الأذان على الجهاز'); h.scrollIntoView({block:'start'}); window.scrollBy(0,-80); });
await new Promise(r=>setTimeout(r,600));
await p.screenshot({path:'/workspace/jannati/build/shots/A1-native-status.png'});
await p.evaluate(()=>document.getElementById('testAlarmBtn').click());
await new Promise(r=>setTimeout(r,600));
console.log('calls', JSON.stringify(await p.evaluate(()=>window.__calls.filter(c=>c[0]==='testAlarmIn'||c[0]==='openAlarm'))));
await p.evaluate(()=>document.querySelector('[data-act="alarm"]').click());
console.log('after fix click', JSON.stringify(await p.evaluate(()=>window.__calls.slice(-2))));
await p.screenshot({path:'/workspace/jannati/build/shots/A2-native-status2.png'});
await b.close();
