import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required','--hide-scrollbars']});
const ctx=b.defaultBrowserContext();
await ctx.overridePermissions('http://127.0.0.1:4173', ['notifications']);
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true});
await p.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,1500));
const out = await p.evaluate(async () => {
  const { store, notify } = window.__jannati;
  const fired = [];
  const RealNotification = window.Notification;
  function FakeN(title, opts) { fired.push({ title, body: opts && opts.body, tag: opts && opts.tag }); this.close = () => {}; }
  FakeN.permission = 'granted';
  FakeN.requestPermission = async () => 'granted';
  window.Notification = FakeN;
  store.setSettings({
    prayer: { city: 'القاهرة', country: 'EG', countryAr: 'مصر', lat: 30.0444, lon: 31.2357, tz: 'Africa/Cairo', method: 'egypt' },
    notify: { prayers: true, wird: '' },
    adhan: { enabled: true, voice: 'fajr-afasy', fajr: 'fajr-afasy' },
  });
  store.setNotifyState({ date: new Date().toISOString().slice(0, 10), fired: [], wird: false });
  const fake = Date.parse('2026-12-16T16:20:25Z');
  const RealDate = Date;
  window.__fake = fake;
  window.Date = class extends RealDate {
    constructor(...a) { if (a.length === 0) super(window.__fake); else super(...a); }
    static now() { return window.__fake; }
  };
  window.__jannatiAdhans = await (await fetch('/data/adhans.json')).json();
  notify.tick();
  await new Promise((r) => setTimeout(r, 1500));
  const a = window.__adhanAudio;
  const res = { fired, adhanPlaying: a ? !a.paused : false, adhanFile: a ? a.src.split('/').pop() : '' };
  window.Date = RealDate;
  window.Notification = RealNotification;
  return res;
});
console.log(JSON.stringify(out, null, 1));
await b.close();
