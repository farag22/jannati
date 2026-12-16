// Bridge to the Android shell. No-ops in a normal browser.
import { store } from './store.js';

export const isNative = () => typeof window !== 'undefined' && !!window.JannatiNative;

export function syncNative() {
  if (!isNative()) return;
  const s = store.getSettings();
  const loc = s.prayer || {};
  const payload = {
    enabled: true,
    notifyPrayers: !!(s.notify && s.notify.prayers),
    adhanEnabled: !!(s.adhan && s.adhan.enabled),
    wird: (s.notify && s.notify.wird) || '',
    method: loc.method || 'mwl',
    voice: (s.adhan && s.adhan.voice) || 'fajr-afasy',
    fajrVoice: (s.adhan && s.adhan.fajr) || 'fajr-afasy',
  };
  if (loc && typeof loc.lat === 'number') {
    payload.location = { lat: loc.lat, lon: loc.lon, tz: loc.tz || 'UTC', city: loc.city || '' };
  }
  try { window.JannatiNative.syncSettings(JSON.stringify(payload)); } catch (e) { /* ignore */ }
}

export function nativeTestAdhan(id) {
  if (!isNative()) return false;
  try { window.JannatiNative.testAdhan(id); return true; } catch (e) { return false; }
}

export function nativeStopAdhan() {
  if (!isNative()) return false;
  try { window.JannatiNative.stopAdhan(); return true; } catch (e) { return false; }
}

export function nativeDownloadAdhan(id, url) {
  if (!isNative()) return false;
  try { window.JannatiNative.downloadAdhan(id, url); return true; } catch (e) { return false; }
}

export function nativePermissions() {
  if (!isNative()) return false;
  try { window.JannatiNative.requestPermissions(); return true; } catch (e) { return false; }
}
