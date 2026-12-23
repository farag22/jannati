import { store } from './store.js';
import { getRecitersData, surahAudioUrl } from './data.js';

export const AUDIO_CACHE = 'jannati-audio-v1';

const state = {
  reciters: [],
  reciterId: store.getSettings().reciterId,
  surah: Number(store.getLast()?.surah || 1),
  names: [],
  playing: false,
  time: 0,
  dur: 0,
  loading: false,
  error: null,
  repeat: false,
  sleepAt: 0,
};
const listeners = new Map();
const downloads = new Map(); // url -> {state, progress, received, total, size}

import { track } from './audio.js';

const audio = new Audio();
track(audio, 'quran');
audio.preload = 'metadata';
audio.setAttribute('playsinline', '');
audio.crossOrigin = 'anonymous';

function emit(evt, data) {
  (listeners.get(evt) || []).forEach((fn) => { try { fn(data); } catch (e) { console.error(e); } });
}
function on(evt, fn) {
  if (!listeners.has(evt)) listeners.set(evt, []);
  listeners.get(evt).push(fn);
  return () => {
    const arr = listeners.get(evt) || [];
    const i = arr.indexOf(fn);
    if (i >= 0) arr.splice(i, 1);
  };
}

const currentReciter = () => state.reciters.find((r) => r.id === state.reciterId) || state.reciters[0] || null;
const urlFor = (surah) => {
  const rec = currentReciter();
  return rec ? surahAudioUrl(rec, surah) : '';
};

let saveTimer = null;
let sleepTimerId = null;
function persistPosition() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const rec = currentReciter();
    store.setLast({
      surah: state.surah,
      time: state.time,
      reciterId: state.reciterId,
      reciterName: rec ? rec.name : '',
      at: Date.now(),
    });
  }, 900);
}

audio.addEventListener('loadedmetadata', () => {
  state.dur = audio.duration || 0;
  state.loading = false;
  emit('change', state);
});
audio.addEventListener('timeupdate', () => {
  state.time = audio.currentTime || 0;
  emit('tick', state);
  persistPosition();
});
audio.addEventListener('play', () => { state.playing = true; emit('change', state); updateMediaSession(); });
audio.addEventListener('pause', () => { state.playing = false; emit('change', state); });
audio.addEventListener('ended', () => {
  state.playing = false;
  emit('change', state);
  if (state.repeat) { player.play(state.surah).catch(() => {}); return; }
  const next = state.surah < 114 ? state.surah + 1 : 1;
  player.play(next).catch(() => {});
});
audio.addEventListener('waiting', () => { state.loading = true; emit('change', state); });
audio.addEventListener('playing', () => { state.loading = false; emit('change', state); });
audio.addEventListener('error', () => {
  state.loading = false;
  state.playing = false;
  state.error = navigator.onLine === false ? 'offline' : 'load';
  emit('change', state);
  emit('error', state.error);
});

function updateMediaSession() {
  if (!('mediaSession' in navigator)) return;
  const rec = currentReciter();
  const name = state.names[state.surah - 1] || '';
  try {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: `سورة ${name}`,
      artist: rec ? rec.name : 'جنتي',
      album: 'جنتي — القرآن الكريم',
    });
    navigator.mediaSession.setActionHandler('play', () => player.play(state.surah));
    navigator.mediaSession.setActionHandler('pause', () => audio.pause());
    navigator.mediaSession.setActionHandler('nexttrack', () => player.next());
    navigator.mediaSession.setActionHandler('previoustrack', () => player.prev());
  } catch (e) { /* unsupported */ }
}

export const player = {
  state,
  on,
  AUDIO_CACHE,

  async init() {
    const data = await getRecitersData();
    state.reciters = data.reciters.filter((r) => r.verified);
    if (!state.reciters.some((r) => r.id === state.reciterId)) state.reciterId = state.reciters[0].id;
    return state.reciters;
  },

  setNames(names) { state.names = names; },

  reciters() { return state.reciters; },
  reciter() { return currentReciter(); },
  setReciter(id) {
    state.reciterId = id;
    store.setSettings({ reciterId: id });
    emit('change', state);
    emit('reciter', currentReciter());
    if (state.playing) this.play(state.surah).catch(() => {});
  },
  urlFor,

  async play(surah, opts = {}) {
    const rec = currentReciter();
    if (!rec) throw new Error('no reciter');
    const target = Number(surah) || 1;
    const url = urlFor(target);
    state.error = null;
    if (audio.dataset.url !== url) {
      audio.dataset.url = url;
      audio.src = url;
      state.time = 0;
      state.dur = 0;
      if (opts.startAt) audio.currentTime = opts.startAt;
    }
    state.surah = target;
    state.loading = true;
    emit('change', state);
    try {
      await audio.play();
    } catch (e) {
      state.loading = false;
      state.error = navigator.onLine === false ? 'offline' : 'play';
      emit('change', state);
      throw e;
    }
  },
  pause() { audio.pause(); },
  toggle() {
    if (state.playing) { audio.pause(); return; }
    this.play(state.surah).catch(() => {});
  },
  next() { this.play(state.surah < 114 ? state.surah + 1 : 1).catch(() => {}); },
  prev() { this.play(state.surah > 1 ? state.surah - 1 : 114).catch(() => {}); },
  setRepeat(v) {
    state.repeat = !!v;
    emit('change', state);
    return state.repeat;
  },
  sleepTimer(minutes) {
    if (sleepTimerId) { clearTimeout(sleepTimerId); sleepTimerId = null; }
    if (!minutes) { state.sleepAt = 0; emit('change', state); return 0; }
    state.sleepAt = Date.now() + minutes * 60000;
    sleepTimerId = setTimeout(() => {
      audio.pause();
      state.sleepAt = 0;
      sleepTimerId = null;
      emit('change', state);
      emit('sleep', true);
    }, minutes * 60000);
    emit('change', state);
    return state.sleepAt;
  },
  seekFraction(f) {
    if (!isFinite(audio.duration) || audio.duration <= 0) return;
    audio.currentTime = Math.max(0, Math.min(1, f)) * audio.duration;
  },

  // ---- downloads ----
  dlState(url) { return downloads.get(url) || null; },
  async isDownloaded(url) {
    if (!('caches' in window)) return false;
    const cache = await caches.open(AUDIO_CACHE);
    return !!(await cache.match(url));
  },
  async refreshDownloads() {
    if (!('caches' in window)) return;
    const cache = await caches.open(AUDIO_CACHE);
    const keys = await cache.keys();
    const known = new Set(store.getDownloads().map((d) => d.url));
    for (const req of keys) if (!known.has(req.url)) store.addDownload({ url: req.url, size: 0, at: Date.now(), surah: 0, reciterName: '' });
  },
  async download(surah) {
    const rec = currentReciter();
    if (!rec) throw new Error('no reciter');
    const url = urlFor(surah);
    const cache = await caches.open(AUDIO_CACHE);
    if (await cache.match(url)) {
      downloads.set(url, { state: 'done', progress: 1 });
      emit('dl', { url, surah, state: 'done', progress: 1 });
      return;
    }
    if (navigator.onLine === false) throw new Error('offline');
    downloads.set(url, { state: 'busy', progress: 0 });
    emit('dl', { url, surah, state: 'busy', progress: 0 });
    const res = await fetch(url, { mode: 'cors' });
    if (!res.ok) {
      downloads.set(url, { state: 'error' });
      emit('dl', { url, surah, state: 'error' });
      throw new Error(`HTTP ${res.status}`);
    }
    const total = Number(res.headers.get('content-length')) || 0;
    const reader = res.body.getReader();
    const chunks = [];
    let received = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      received += value.length;
      const p = total ? received / total : Math.min(0.95, received / (4 * 1048576));
      downloads.set(url, { state: 'busy', progress: p, received, total });
      emit('dl', { url, surah, state: 'busy', progress: p, received, total });
    }
    const blob = new Blob(chunks, { type: 'audio/mpeg' });
    await cache.put(url, new Response(blob, {
      headers: { 'Content-Type': 'audio/mpeg', 'Content-Length': String(blob.size) },
    }));
    store.addDownload({ url, surah, reciterId: rec.id, reciterName: rec.name, size: blob.size, at: Date.now() });
    downloads.set(url, { state: 'done', progress: 1, size: blob.size });
    emit('dl', { url, surah, state: 'done', progress: 1, size: blob.size });
  },
  async removeDownload(url) {
    if ('caches' in window) {
      const cache = await caches.open(AUDIO_CACHE);
      await cache.delete(url);
    }
    downloads.delete(url);
    store.removeDownload(url);
    emit('dl', { url, state: 'removed' });
  },
  async clearDownloads() {
    if ('caches' in window) {
      const cache = await caches.open(AUDIO_CACHE);
      const keys = await cache.keys();
      await Promise.all(keys.map((k) => cache.delete(k)));
    }
    downloads.clear();
    store.clearDownloads();
    emit('dl', { state: 'removed' });
  },
  async storage() {
    if (!navigator.storage || !navigator.storage.estimate) return null;
    try {
      const est = await navigator.storage.estimate();
      return { usage: est.usage || 0, quota: est.quota || 0 };
    } catch (e) { return null; }
  },
};
