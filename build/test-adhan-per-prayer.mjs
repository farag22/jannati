// إثبات إن كل صلاة بتشغّل أذانها الصح (صوت حقيقي، مش سطر لوج)
// الحالة ١: الإعدادات الافتراضية (مؤذن واحد للكل + الفجر نسخته)
// الحالة ٢: خمسة اختيارات مختلفة يدويًا
import puppeteer from 'puppeteer-core';

const CHROME = process.env.CHROME || '/usr/bin/google-chrome';
const URL_ = process.env.SITE || 'http://127.0.0.1:4173/';

const browser = await puppeteer.launch({
  executablePath: CHROME,
  args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--mute-audio'],
});
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto(URL_, { waitUntil: 'networkidle2' });
await page.evaluate(() => localStorage.clear());
await page.goto(URL_, { waitUntil: 'networkidle2' });

const run = async (voices) => page.evaluate(async (voices) => {
  const { store } = await import('/app/store.js');
  const { tick } = await import('/app/notify.js');
  const RealDate = Date;
  const { prayerTimes } = await import('/app/prayer.js');
  const lat = 30.0444, lon = 31.2357;
  const t0 = prayerTimes({ date: new RealDate(2026, 11, 21, 12, 0, 0), lat, lon, method: 'egypt' });
  const keys = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  const labels = { fajr: 'الفجر', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };
  const out = {};
  for (const k of keys) {
    const at = new RealDate(t0[k].getTime() + 5000);
    // @ts-ignore
    window.Date = class extends RealDate {
      constructor(...a) { super(...(a.length ? a : [at.getTime()])); }
      static now() { return at.getTime(); }
    };
    store.setSettings({
      prayer: { lat, lon, tz: 'Africa/Cairo', city: 'القاهرة', method: 'egypt' },
      notify: { prayers: true, wird: '' },
      adhan: { enabled: true, voice: 'afasy', fajr: 'afasy', voices },
    });
    store.setNotifyState({ date: at.toISOString().slice(0, 10), fired: [], wird: false });
    tick();
    const el = window.__adhanAudio;
    out[k] = {
      prayer: labels[k],
      at: at.toTimeString().slice(0, 5),
      src: el ? decodeURIComponent(el.src.split('/').slice(-2).join('/')) : '',
      playing: !!(el && !el.paused),
    };
    if (el) { el.pause(); el.removeAttribute('src'); el.load(); }
  }
  // @ts-ignore
  window.Date = RealDate;
  return out;
}, voices);

const def = await run(undefined);
const custom = await run({ fajr: 'haram-mulla', dhuhr: 'raghib', asr: 'mustafa', maghrib: 'moumeni', isha: 'baloshi' });

const show = (t, r) => {
  console.log('\n== ' + t);
  for (const [k, v] of Object.entries(r)) console.log(`${v.prayer}\t${v.at}\t${v.playing ? 'PLAYING' : 'silent'}\t${v.src}`);
  const uniq = new Set(Object.values(r).map((v) => v.src));
  console.log(`distinct files: ${uniq.size}/5`);
  return uniq.size;
};
const a = show('الافتراضي (مؤذن واحد + الفجر)', def);
const b = show('خمسة اختيارات مختلفة', custom);
const defOk = def.fajr.src !== def.dhuhr.src && ['dhuhr', 'asr', 'maghrib', 'isha'].every((k) => def[k].src === def.dhuhr.src);
const playingOk = Object.values(def).every((v) => v.playing) && Object.values(custom).every((v) => v.playing);
console.log(`\ndefault: fajr!=others=${defOk}  custom distinct=${b}/5  all playing=${playingOk}`);
console.log('errors:', errors);
await browser.close();
