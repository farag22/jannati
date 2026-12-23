const VERSION = 'v1.5.0';
const SHELL = `jannati-shell-${VERSION}`;
const DATA = `jannati-data-${VERSION}`;
const AUDIO = 'jannati-audio-v1';

const SHELL_ASSETS = [
  '/', '/index.html', '/styles/app.css', '/manifest.webmanifest',
  '/app/main.js', '/app/views.js', '/app/views2.js', '/app/player.js', '/app/store.js', '/app/data.js', '/app/ui.js', '/app/sheet.js', '/app/share.js', '/app/prayer.js', '/app/notify.js', '/app/privacy.js', '/app/prophets.js', '/app/audio.js',
  '/assets/fonts/cairo-arabic-400-normal.woff2', '/assets/fonts/cairo-arabic-600-normal.woff2',
  '/assets/fonts/cairo-arabic-700-normal.woff2', '/assets/fonts/cairo-latin-400-normal.woff2',
  '/assets/fonts/cairo-latin-700-normal.woff2', '/assets/fonts/amiri-quran-arabic-400-normal.woff2',
  '/assets/img/icon.svg', '/assets/img/icon-192.png', '/assets/img/icon-512.png',
];

const DATA_ASSETS = [
  '/data/quran/index.json', '/data/adhkar.json', '/data/reciters.json', '/data/hadith/manifest.json', '/data/cities.json', '/data/adhans.json', '/data/prophets.json',
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const shell = await caches.open(SHELL);
    await shell.addAll(SHELL_ASSETS).catch(() => {});
    const data = await caches.open(DATA);
    await data.addAll(DATA_ASSETS).catch(() => {});
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keep = new Set([SHELL, DATA, AUDIO]);
    const names = await caches.keys();
    await Promise.all(names.filter((n) => !keep.has(n)).map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});

async function rangeFromCache(request) {
  const cache = await caches.open(AUDIO);
  const cached = await cache.match(request.url, { ignoreVary: true, ignoreSearch: false });
  if (!cached) return null;
  const range = request.headers.get('range');
  if (!range) return cached;
  const buf = await cached.arrayBuffer();
  const m = /bytes=(\d*)-(\d*)/.exec(range);
  const start = m && m[1] ? parseInt(m[1], 10) : 0;
  const end = m && m[2] ? Math.min(parseInt(m[2], 10), buf.byteLength - 1) : buf.byteLength - 1;
  const slice = buf.slice(start, end + 1);
  return new Response(slice, {
    status: 206,
    statusText: 'Partial Content',
    headers: {
      'Content-Type': 'audio/mpeg',
      'Content-Range': `bytes ${start}-${end}/${buf.byteLength}`,
      'Content-Length': String(slice.byteLength),
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}

async function handleAudio(request) {
  const cached = await rangeFromCache(request);
  if (cached) return cached;
  return fetch(request);
}

async function handleData(request) {
  const cache = await caches.open(DATA);
  const cached = await cache.match(request, { ignoreVary: true });
  const network = fetch(request).then((res) => {
    if (res && res.ok) cache.put(request, res.clone());
    return res;
  }).catch(() => null);
  if (cached) { network; return cached; }
  const res = await network;
  if (res) return res;
  return new Response(JSON.stringify({ error: 'offline' }), { status: 503, headers: { 'Content-Type': 'application/json' } });
}

async function handleStatic(request) {
  const cache = await caches.open(SHELL);
  const cached = await cache.match(request, { ignoreVary: true });
  if (cached) return cached;
  const res = await fetch(request);
  if (res && res.ok && res.type === 'basic') cache.put(request, res.clone());
  return res;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (url.pathname.endsWith('.mp3')) {
    event.respondWith(handleAudio(request));
    return;
  }
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const res = await fetch(request);
        const cache = await caches.open(SHELL);
        cache.put('/index.html', res.clone());
        return res;
      } catch (e) {
        const cache = await caches.open(SHELL);
        return (await cache.match('/index.html')) || (await cache.match('/')) || Response.error();
      }
    })());
    return;
  }

  if (url.pathname.startsWith('/data/')) { event.respondWith(handleData(request)); return; }
  event.respondWith(handleStatic(request));
});
