// إثبات إن اللي بيوصل لأندرويد فيه روابط الأصوات لكل صلاة + نسخة الفجر
import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--mute-audio']});
const p = await b.newPage();
const errs = []; p.on('pageerror', e => errs.push(String(e)));
await p.goto('http://127.0.0.1:4173/', {waitUntil:'networkidle2'});
await p.evaluate(() => localStorage.clear());
await p.goto('http://127.0.0.1:4173/', {waitUntil:'networkidle2'});
const out = await p.evaluate(async () => {
  window.JannatiNative = { syncSettings(json) { window.__payload = json; }, platform(){return 'android';} };
  const { store } = await import('/app/store.js');
  store.setSettings({ prayer:{lat:30.0444,lon:31.2357,tz:'Africa/Cairo',city:'القاهرة',method:'egypt'},
                      adhan:{enabled:true, voice:'afasy', fajr:'afasy'} });
  const { syncNative } = await import('/app/native.js');
  await syncNative();
  return JSON.parse(window.__payload);
});
console.log(JSON.stringify({voices: out.voices, fajrVoice: out.fajrVoice, voice: out.voice,
  urlKeys: Object.keys(out.voiceUrls).slice(0,10), count: Object.keys(out.voiceUrls).length,
  afasy: out.voiceUrls.afasy, afasyFajr: out.voiceUrls.afasy__fajr,
  lang: out.lang, notifyPrayers: out.notifyPrayers, adhanEnabled: out.adhanEnabled}, null, 1));
console.log('errors:', errs);
await b.close();
