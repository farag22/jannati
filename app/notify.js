import { store } from './store.js';
import { prayerTimes, nextPrayer, formatInTz } from './prayer.js';
import { track } from './audio.js';

let timer = null;
let audioEl = null;

export function notifySupported() { return 'Notification' in window; }
export function permission() { return notifySupported() ? Notification.permission : 'unsupported'; }

export async function askPermission() {
  if (!notifySupported()) return 'unsupported';
  try { return await Notification.requestPermission(); } catch (e) { return 'denied'; }
}

function fire(title, body, tag) {
  if (!notifySupported() || Notification.permission !== 'granted') return false;
  try {
    const n = new Notification(title, { body, tag, icon: '/assets/img/icon-192.png', badge: '/assets/img/icon-192.png', silent: false });
    setTimeout(() => n.close(), 20000);
    return true;
  } catch (e) { return false; }
}

let testing = false;
let adhansCache = null;

export async function loadAdhans() {
  if (adhansCache) return adhansCache;
  try {
    const res = await fetch('/data/adhans.json');
    adhansCache = await res.json();
  } catch (e) { adhansCache = []; }
  return adhansCache;
}

export function playAdhan(url, opts = {}) {
  try {
    // صوت واحد في المرة: أي تشغيل جديد يوقف اللي شغال فورًا
    if (audioEl) { try { audioEl.pause(); audioEl.currentTime = 0; } catch (e) { /* ignore */ } }
    if (!audioEl) { audioEl = new Audio(); window.__adhanAudio = audioEl; track(audioEl, 'adhan'); }
    testing = !!opts.test;
    audioEl.src = url;
    audioEl.volume = 1;
    return audioEl.play().then(() => true).catch(() => false);
  } catch (e) { return Promise.resolve(false); }
}

export function stopAdhan() {
  testing = false;
  if (audioEl) {
    try { audioEl.pause(); audioEl.currentTime = 0; audioEl.removeAttribute('src'); audioEl.load(); } catch (e) { /* ignore */ }
  }
}

export function isTesting() { return testing; }

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => { if (testing) stopAdhan(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && testing) stopAdhan(); });
}

function todayKey(d = new Date()) { return d.toISOString().slice(0, 10); }

export function tick() {
  const s = store.getSettings();
  const loc = s.prayer;
  const state = store.getNotifyState();
  const key = todayKey();
  if (state.date !== key) { store.setNotifyState({ date: key, fired: [], wird: false }); return; }
  const now = new Date();

  if (loc && s.notify && s.notify.prayers) {
    const times = prayerTimes({ date: now, lat: loc.lat, lon: loc.lon, method: loc.method || 'mwl' });
    for (const [k, label] of [['fajr', 'الفجر'], ['dhuhr', 'الظهر'], ['asr', 'العصر'], ['maghrib', 'المغرب'], ['isha', 'العشاء']]) {
      const t = times[k];
      if (!t) continue;
      const diff = now.getTime() - t.getTime();
      if (diff >= 0 && diff < 60000 && !state.fired.includes(k)) {
        state.fired.push(k);
        store.setNotifyState(state);
        fire(`حان وقت صلاة ${label}`, `${formatInTz(t, loc.tz)} — ${loc.city || ''}`, `prayer-${k}`);
        const v = (s.adhan && s.adhan.voices) || {};
        const ad = v[k] || (s.adhan && (k === 'fajr' ? s.adhan.fajr : s.adhan.voice)) || '';
        const adhans = window.__jannatiAdhans || adhansCache || [];
        const chosen = adhans.find((a) => a.id === ad);
        const adhanUrl = (k === 'fajr' && chosen && chosen.fajrUrl) ? chosen.fajrUrl : (chosen && chosen.url);
        if (chosen && (!s.adhan || s.adhan.enabled !== false)) playAdhan(adhanUrl);
      }
    }
  }

  if (s.notify && s.notify.wird) {
    const [hh, mm] = String(s.notify.wird).split(':').map(Number);
    if (Number.isFinite(hh) && Number.isFinite(mm) && !state.wird) {
      const target = new Date(now); target.setHours(hh, mm, 0, 0);
      if (now >= target && now - target < 3600000) {
        state.wird = true;
        store.setNotifyState(state);
        fire('وردك اليومي', 'لم يفت الوقت — افتح جنتي واقرأ وردك من القرآن والأذكار.', 'wird');
      }
    }
  }
}

export function start() {
  if (timer) return;
  loadAdhans().then(tick).catch(() => tick());
  timer = setInterval(tick, 20000);
}
export function stop() { if (timer) { clearInterval(timer); timer = null; } }
