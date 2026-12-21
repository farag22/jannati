// Bridge to the Android shell. No-ops in a normal browser.
import { store } from './store.js';

// ترتيب الأصوات كما يفهمه الجانب الأصلي: فجر، شروق (غير مستخدم)، ظهر، عصر، مغرب، عشاء
const VOICE_ORDER = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

let nativeTesting = false;
let adhanUrls = null;

async function ensureAdhanUrls() {
  if (adhanUrls) return adhanUrls;
  try {
    const res = await fetch('/data/adhans.json');
    const list = await res.json();
    adhanUrls = {};
    list.forEach((a) => {
      adhanUrls[a.id] = a.url;
      if (a.fajrUrl) adhanUrls[a.id + '__fajr'] = a.fajrUrl;
    });
  } catch (e) { adhanUrls = {}; }
  return adhanUrls;
}

export const isNative = () => typeof window !== 'undefined' && !!window.JannatiNative;

export async function syncNative() {
  if (!isNative()) return;
  const urls = await ensureAdhanUrls();
  const s = store.getSettings();
  const loc = s.prayer || {};
  const payload = {
    enabled: true,
    notifyPrayers: !!(s.notify && s.notify.prayers),
    adhanEnabled: !!(s.adhan && s.adhan.enabled),
    wird: (s.notify && s.notify.wird) || '',
    method: loc.method || 'mwl',
    lang: (s.lang === 'es' ? 'es' : 'ar'),
    voice: (s.adhan && s.adhan.voice) || '',
    fajrVoice: (s.adhan && s.adhan.fajr) || '',
    voices: VOICE_ORDER.map((k) => (s.adhan && s.adhan.voices && s.adhan.voices[k]) || (s.adhan && s.adhan.voice) || ''),
    voiceUrls: urls,
  };
  if (loc && typeof loc.lat === 'number') {
    payload.location = { lat: loc.lat, lon: loc.lon, tz: loc.tz || 'UTC', city: loc.city || '' };
  }
  try { window.JannatiNative.syncSettings(JSON.stringify(payload)); } catch (e) { /* ignore */ }
}

export function nativeTestAdhan(id, url, prayerIndex) {
  if (!isNative()) return false;
  try {
    window.JannatiNative.stopAdhan();               // صوت واحد في المرة
    window.JannatiNative.testAdhan(id || '', url || '', prayerIndex | 0);
    nativeTesting = true;
    return true;
  } catch (e) { return false; }
}

export function nativeStopAdhan() {
  nativeTesting = false;
  if (!isNative()) return false;
  try { window.JannatiNative.stopAdhan(); return true; } catch (e) { return false; }
}

if (typeof window !== 'undefined') {
  const killTest = () => { if (nativeTesting) nativeStopAdhan(); };
  window.addEventListener('pagehide', killTest);
  document.addEventListener('visibilitychange', () => { if (document.hidden) killTest(); });
}

export function nativeDownloadAdhan(id, url) {
  if (!isNative()) return false;
  try { window.JannatiNative.downloadAdhan(id, url); return true; } catch (e) { return false; }
}

export function nativePermissions() {
  if (!isNative()) return false;
  try { window.JannatiNative.requestPermissions(); return true; } catch (e) { return false; }
}

export function nativeDiagnostics() {
  if (!isNative()) return null;
  try { return JSON.parse(window.JannatiNative.diagnostics()); } catch (e) { return null; }
}

export function nativeTestAlarmIn(seconds) {
  if (!isNative()) return false;
  try { window.JannatiNative.testAlarmIn(seconds | 0); return true; } catch (e) { return false; }
}

export function nativeOpenAlarmSettings() {
  if (!isNative()) return false;
  try { window.JannatiNative.openAlarmSettings(); return true; } catch (e) { return false; }
}

export function nativeOpenNotifSettings() {
  if (!isNative()) return false;
  try { window.JannatiNative.openNotifSettings(); return true; } catch (e) { return false; }
}

export function nativeRequestBattery() {
  if (!isNative()) return false;
  try { window.JannatiNative.requestIgnoreBattery(); return true; } catch (e) { return false; }
}
