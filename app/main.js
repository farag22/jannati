import { store } from './store.js';
import { player } from './player.js';
import * as views from './views.js';
import * as views2 from './views2.js';
import * as prophets from './prophets.js';
import { startWatcher } from './audio.js';
import * as notify from './notify.js';
import { syncNative } from './native.js';
import { esc, fmtTime, setActiveTab, scrollTop, toast, isOnline } from './ui.js';
import { initSheet, openReciterSheet } from './sheet.js';
import { initI18n, observeDom, translateTree, isEs } from './i18n.js';

const $ = (id) => document.getElementById(id);

/* ---------- router ---------- */
function parts() {
  return location.hash.replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean);
}
function hashQuery(key) {
  const q = location.hash.split('?')[1] || '';
  try { return new URLSearchParams(q).get(key) || ''; } catch (e) { return ''; }
}

async function route() {
  views2.stopPrayerTimers();
  // الخروج من الشاشة يوقف أي صوت خاص بيها (التعلّم ومعاينة الأذان) — مش مشغّل القرآن
  try { if (window.__jannatiStopLearn) window.__jannatiStopLearn(); } catch (e) { /* ignore */ }
  try { if (window.__jannatiPaintPlayOff) { window.__jannatiPaintPlayOff(); window.__jannatiPaintPlayOff = null; } } catch (e) { /* ignore */ }
  try { if (notify.isTesting && notify.isTesting()) notify.stopAdhan(); } catch (e) { /* ignore */ }
  const p = parts();
  const [a, b, c] = p;
  try {
    if (!a) { setActiveTab('home'); await views.renderHome(); }
    else if (a === 'quran') { setActiveTab('quran'); views.renderQuran(); }
    else if (a === 'surah') { setActiveTab('quran'); await views.renderSurah(Number(b) || 1); }
    else if (a === 'search') { setActiveTab('quran'); await views.renderSearch(hashQuery('q')); }
    else if (a === 'prayer') { setActiveTab('prayer'); await views2.renderPrayer(); }
    else if (a === 'cities') { setActiveTab('prayer'); await views2.renderCities(hashQuery('q')); }
    else if (a === 'istighfar') { setActiveTab('adhkar'); views2.renderIstighfar(); }
    else if (a === 'hadith') {
      setActiveTab('hadith');
      if (!b) views.renderHadithBooks();
      else if (!c) await views.renderHadithChapters(b);
      else await views.renderHadithChapter(b, c);
    }
    else if (a === 'adhkar') { setActiveTab('adhkar'); if (b) views.renderAdhkarCat(b); else views.renderAdhkar(); }
    else if (a === 'downloads') { setActiveTab('home'); await views.renderDownloads(); }
    else if (a === 'settings') { setActiveTab('home'); await views.renderSettings(); }
    else if (a === 'privacy') { setActiveTab('home'); views.renderPrivacy(); }
    else if (a === 'prophets') { setActiveTab('home'); if (b) await prophets.renderProphet(b); else await prophets.renderProphets(); }
    else { setActiveTab('home'); await views.renderHome(); }
    scrollTop();
  } catch (e) {
    console.error(e);
    $('view').innerHTML = `<div class="page"><div class="empty">تعذر عرض الصفحة.<br>${esc(String(e.message || e))}</div></div>`;
  }
  syncPlayerBar();
  attachTilt();
  if (isEs()) translateTree(document.body);
  document.querySelectorAll('#esNoTr').forEach((n) => { n.hidden = !isEs(); });
}

/* ---------- player bar ---------- */
function surahName(n) {
  const idx = views.getIndex();
  return idx && idx[n - 1] ? idx[n - 1].name : '';
}

function syncPlayerBar() {
  const st = player.state;
  const bar = $('player');
  const last = store.getLast();
  const shouldShow = st.playing || st.dur > 0 || (last && last.surah);
  if (!shouldShow) { bar.hidden = true; return; }
  bar.hidden = false;
  $('playerSurah').textContent = `سورة ${surahName(st.surah)}`;
  const rec = player.reciter();
  $('playerReciter').textContent = rec ? `${rec.name} • ${rec.style}` : '';
  $('playBtn').innerHTML = `<svg><use href="#${st.playing ? 'i-pause' : 'i-play'}"/></svg>`;
  $('playBtn').setAttribute('aria-label', st.playing ? 'إيقاف' : 'تشغيل');
  const pct = st.dur > 0 ? Math.min(100, (st.time / st.dur) * 100) : 0;
  $('playerFill').style.width = `${pct}%`;
  paintPlayerDl();
}

let dlUrl = null;
async function paintPlayerDl() {
  const rec = player.reciter();
  if (!rec) return;
  const url = player.urlFor(player.state.surah);
  const btn = $('playerDl');
  const st = player.dlState(url);
  if (st && st.state === 'busy') { btn.dataset.state = 'busy'; return; }
  if (dlUrl === url && btn.dataset.state === 'done') return;
  dlUrl = url;
  const done = await player.isDownloaded(url);
  btn.dataset.state = done ? 'done' : 'idle';
  btn.querySelector('use').setAttribute('href', done ? '#i-check' : '#i-download');
}

function bindPlayer() {
  $('playBtn').addEventListener('click', () => {
    player.toggle();
  });
  $('nextBtn').addEventListener('click', () => player.next());
  $('prevBtn').addEventListener('click', () => player.prev());
  $('playerArt').addEventListener('click', () => { location.hash = `#/surah/${player.state.surah}`; });
  $('playerProgress').addEventListener('click', (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    // RTL: compute from the right edge
    const f = 1 - (e.clientX - r.left) / r.width;
    player.seekFraction(Math.max(0, Math.min(1, f)));
  });
  $('playerDl').addEventListener('click', async () => {
    const n = player.state.surah;
    if (!isOnline()) { toast('لا يوجد اتصال — التحميل يحتاج إنترنت'); return; }
    const rec = player.reciter();
    const url = player.urlFor(n);
    if (await player.isDownloaded(url)) { toast('السورة محفوظة بالفعل'); return; }
    toast('جارٍ تحميل السورة…');
    try {
      await player.download(n);
      toast('تم الحفظ — تعمل بدون إنترنت');
      paintPlayerDl();
    } catch (e) { toast('تعذر التحميل'); }
  });

  player.on('change', syncPlayerBar);
  player.on('tick', () => {
    const st = player.state;
    const pct = st.dur > 0 ? Math.min(100, (st.time / st.dur) * 100) : 0;
    $('playerFill').style.width = `${pct}%`;
  });
  player.on('dl', (d) => {
    if (d.state === 'done') { dlUrl = null; paintPlayerDl(); }
    if (d.state === 'busy') {
      const btn = $('playerDl');
      if (player.urlFor(player.state.surah) === d.url) {
        btn.dataset.state = 'busy';
        btn.style.setProperty('--p', Math.round((d.progress || 0) * 100));
      }
    }
  });
  player.on('error', (kind) => {
    toast(kind === 'offline' ? 'بدون إنترنت — هذه السورة غير محفوظة' : 'تعذر التشغيل — جرّب تحميل السورة');
  });
  player.on('reciter', () => { syncPlayerBar(); });
}

/* ---------- 3D tilt ---------- */
function attachTilt() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.matchMedia('(hover: none)').matches) return;
  document.querySelectorAll('.hero, .tile').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty('--ry', (px * 7).toFixed(2) + 'deg');
      el.style.setProperty('--rx', (-py * 7).toFixed(2) + 'deg');
    });
    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--ry', '0deg');
      el.style.setProperty('--rx', '0deg');
    });
  });
}

/* ---------- network pill ---------- */
function syncNet() {
  const pill = $('netPill');
  const on = isOnline();
  pill.dataset.online = on ? '1' : '0';
  pill.querySelector('.net-label').textContent = on ? 'متصل' : 'بدون نت';
}

/* ---------- background motes ---------- */
function motes() {
  const canvas = $('motes');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = 0; let h = 0; let dpr = 1;
  const dots = [];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function size() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = Math.floor(w * dpr); canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function seed() {
    dots.length = 0;
    const n = Math.round((w * h) / 42000);
    for (let i = 0; i < Math.min(38, Math.max(14, n)); i++) {
      dots.push({
        x: Math.random() * w, y: Math.random() * h,
        r: 0.6 + Math.random() * 1.9,
        vy: -(0.08 + Math.random() * 0.24),
        vx: (Math.random() - 0.5) * 0.12,
        a: 0.08 + Math.random() * 0.3,
        hue: Math.random() > 0.55 ? '217,180,108' : '120,214,178',
      });
    }
  }
  let t = 0;
  function frame() {
    t += 1;
    ctx.clearRect(0, 0, w, h);
    for (const d of dots) {
      d.x += d.vx; d.y += d.vy;
      if (d.y < -10) { d.y = h + 10; d.x = Math.random() * w; }
      if (d.x < -10) d.x = w + 10;
      if (d.x > w + 10) d.x = -10;
      const pulse = 0.75 + 0.25 * Math.sin((t + d.x) / 90);
      ctx.beginPath();
      ctx.fillStyle = `rgba(${d.hue},${(d.a * pulse).toFixed(3)})`;
      ctx.shadowBlur = 10; ctx.shadowColor = `rgba(${d.hue},.5)`;
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!reduce) requestAnimationFrame(frame);
  }
  size(); seed();
  if (!reduce) requestAnimationFrame(frame);
  window.addEventListener('resize', () => { size(); seed(); });
}

/* ---------- boot ---------- */
async function boot() {
  document.documentElement.style.setProperty('--quran-size', `${(20.5 * store.getSettings().fontScale).toFixed(1)}px`);
  motes();
  syncNet();
  window.addEventListener('online', () => { syncNet(); toast('عاد الاتصال', 1600); });
  window.addEventListener('offline', () => { syncNet(); toast('أنت الآن بدون إنترنت — السور المحفوظة تعمل', 2600); });

  initI18n();
  observeDom();
  initSheet();
  $('settingsBtn').addEventListener('click', () => { location.hash = '#/settings'; });
  bindPlayer();

  try { await player.init(); } catch (e) { console.error('reciters', e); }
  try { await views.bootData(); } catch (e) { console.error('data', e); }

  window.addEventListener('hashchange', route);
  startWatcher();
  syncNative();
  setInterval(syncNative, 10000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) syncNative(); });
  await route();
  try { views2.initAutoLocation(); } catch (e) { /* ignore */ }

  try { notify.start(); } catch (e) { /* optional */ }

  if ('serviceWorker' in navigator) {
    try {
      const reg = await navigator.serviceWorker.register('/sw.js');
      reg.addEventListener('updatefound', () => {});
    } catch (e) { console.warn('sw', e); }
  }
}

window.__jannati = { player, store, views, views2, notify, rerender: route };

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  window.__jannatiInstall = e;
});

boot();
