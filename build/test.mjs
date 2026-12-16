import puppeteer from 'puppeteer-core';
import fs from 'node:fs/promises';
import { execSync } from 'node:child_process';

const BASE = 'http://127.0.0.1:4173';
const SHOTS = '/workspace/jannati/build/shots';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log(...a);

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--disable-gpu'],
});
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message.slice(0, 200)));
page.on('requestfailed', (r) => { if (!r.url().includes('mp3quran')) errors.push('reqfail: ' + r.url().slice(0, 120)); });

const shot = async (name) => { await page.screenshot({ path: `${SHOTS}/${name}.png` }); log('  shot', name); };
const report = {};

try {
  log('== home ==');
  await page.goto(BASE + '/', { waitUntil: 'networkidle2' });
  await page.waitForSelector('.hero', { timeout: 20000 });
  await sleep(1400);
  report.home = await page.evaluate(() => ({
    ayah: document.querySelector('.hero .ayah')?.textContent?.trim().slice(0, 40),
    tiles: document.querySelectorAll('.tile').length,
    tabs: document.querySelectorAll('.tabbar .tab').length,
  }));
  log('  home:', JSON.stringify(report.home));
  await shot('01-home');

  log('== quran list ==');
  await page.click('.tab[data-tab="quran"]');
  await page.waitForSelector('#surahList .row');
  await sleep(700);
  report.surahRows = await page.$$eval('#surahList .row', (n) => n.length);
  log('  surah rows:', report.surahRows);
  await shot('02-quran');

  log('== reciter sheet ==');
  await page.click('#reciterRow');
  await page.waitForSelector('#reciterSheet:not([hidden]) .reciter');
  await sleep(600);
  report.reciters = await page.$$eval('#reciterSheet .reciter', (n) => n.length);
  log('  reciters in sheet:', report.reciters);
  await shot('03-reciters');
  await page.click('#sheetClose');
  await sleep(300);

  log('== surah reader ==');
  await page.evaluate(() => { location.hash = '#/surah/1'; });
  await page.waitForSelector('.ayah-card', { timeout: 15000 });
  await sleep(800);
  report.ayahs = await page.$$eval('.ayah-card', (n) => n.length);
  log('  ayah cards:', report.ayahs);
  await shot('04-surah');

  log('== play ==');
  await page.click('#playSurah');
  await sleep(4000);
  report.playing = await page.evaluate(() => {
    const s = window.__jannati.player.state;
    return { playing: s.playing, time: Math.round(s.time), dur: Math.round(s.dur), surah: s.surah, err: s.error };
  });
  log('  player:', JSON.stringify(report.playing));
  await shot('05-playing');

  log('== download surah 1 ==');
  await page.click('#dlSurah');
  let dl = null;
  for (let i = 0; i < 40; i++) {
    await sleep(700);
    dl = await page.evaluate(() => {
      const b = document.getElementById('dlSurah');
      return { state: b?.dataset.state, label: b?.querySelector('span')?.textContent };
    });
    if (dl.state === 'done') break;
  }
  report.download = dl;
  log('  download:', JSON.stringify(dl));
  report.audioCache = await page.evaluate(async () => {
    const c = await caches.open('jannati-audio-v1');
    const k = await c.keys();
    return k.map((r) => r.url);
  });
  log('  audio cache entries:', report.audioCache.length, report.audioCache[0] || '');

  log('== hadith ==');
  await page.evaluate(() => { location.hash = '#/hadith'; });
  await page.waitForSelector('.list .row', { timeout: 15000 });
  await sleep(700);
  await shot('06-hadith-books');
  await page.evaluate(() => { location.hash = '#/hadith/bukhari'; });
  await page.waitForSelector('.list .row', { timeout: 15000 });
  await sleep(700);
  await shot('07-hadith-chapters');
  const chapterHref = await page.$eval('.list .row', (a) => a.getAttribute('href'));
  log('  chapter href:', chapterHref);
  await page.evaluate((h) => { location.hash = h.replace(/^#/, ''); }, chapterHref);
  await page.waitForSelector('.hadith-card', { timeout: 30000 });
  await sleep(900);
  report.hadithCards = await page.$$eval('.hadith-card', (n) => n.length);
  report.hadithSample = await page.$eval('.hadith-card .hadith-text', (n) => n.textContent.slice(0, 60));
  log('  hadith cards:', report.hadithCards, '|', report.hadithSample);
  await shot('08-hadith-chapter');

  log('== adhkar ==');
  await page.evaluate(() => { location.hash = '#/adhkar'; });
  await page.waitForSelector('.list .row', { timeout: 15000 });
  await sleep(700);
  await shot('09-adhkar');
  await page.evaluate(() => { location.hash = '#/adhkar/1'; });
  await page.waitForSelector('.dhikr', { timeout: 15000 });
  await sleep(600);
  await page.click('.counter');
  await sleep(400);
  report.counter = await page.$eval('.counter b', (n) => n.textContent);
  log('  counter after tap:', report.counter);
  await shot('10-adhkar-cat');

  log('== downloads + settings ==');
  await page.evaluate(() => { location.hash = '#/downloads'; });
  await sleep(1200);
  await shot('11-downloads');
  await page.evaluate(() => { location.hash = '#/settings'; });
  await sleep(1000);
  await shot('12-settings');

  log('== offline ==');
  await page.evaluate(() => { location.hash = '#/'; });
  await sleep(800);
  // true offline: stop the origin server so every network call fails, including the service worker's
  try { execSync('kill $(cat /tmp/srv.pid) 2>/dev/null || true'); } catch (e) {}
  await sleep(800);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await sleep(3500);
  report.offlineHome = await page.evaluate(() => ({
    hero: !!document.querySelector('.hero'),
    ayah: document.querySelector('.hero .ayah')?.textContent?.slice(0, 30),
    net: document.getElementById('netPill')?.textContent?.trim(),
  }));
  log('  offline home:', JSON.stringify(report.offlineHome));
  await shot('13-offline-home');

  await page.evaluate(() => { location.hash = '#/surah/1'; });
  await sleep(1800);
  await page.waitForSelector('.ayah-card', { timeout: 15000 });
  await page.click('#playSurah');
  await sleep(3500);
  report.offlinePlay = await page.evaluate(() => {
    const s = window.__jannati.player.state;
    return { playing: s.playing, time: Math.round(s.time), err: s.error };
  });
  log('  offline play (downloaded surah):', JSON.stringify(report.offlinePlay));
  await shot('14-offline-playing');

  await page.evaluate(() => { location.hash = '#/surah/100'; });
  await sleep(2500);
  report.offlineUncached = await page.evaluate(() => ({
    empty: !!document.querySelector('.empty'),
    text: (document.querySelector('.empty')?.textContent || '').slice(0, 60),
  }));
  log('  offline uncached surah:', JSON.stringify(report.offlineUncached));
  await shot('15-offline-uncached');

  report.errors = errors;
  log('== console errors ==');
  log(errors.length ? errors.join('\n') : '  none');
} catch (e) {
  console.error('TEST FAILED:', e.message);
  report.fatal = e.message;
  report.errors = errors;
  await shot('99-failure');
} finally {
  await fs.writeFile(`${SHOTS}/report.json`, JSON.stringify(report, null, 2));
  await browser.close();
}
