const mem = new Map();
const inflight = new Map();

export function loadJSON(url) {
  if (mem.has(url)) return Promise.resolve(mem.get(url));
  if (inflight.has(url)) return inflight.get(url);
  const p = fetch(url)
    .then((r) => { if (!r.ok) throw new Error(`${r.status} ${url}`); return r.json(); })
    .then((j) => { mem.set(url, j); inflight.delete(url); return j; })
    .catch((e) => { inflight.delete(url); throw e; });
  inflight.set(url, p);
  return p;
}

const pad3 = (n) => String(n).padStart(3, '0');

export const getQuranIndex = () => loadJSON('/data/quran/index.json');
export const getSurah = (n) => loadJSON(`/data/quran/s${pad3(n)}.json`);
export const getRecitersData = () => loadJSON('/data/reciters.json');
export const getAdhkar = () => loadJSON('/data/adhkar.json');
export const getHadithManifest = () => loadJSON('/data/hadith/manifest.json');
export const getChapter = (book, file) => loadJSON(`/data/hadith/${book}/${file}`);

export const getTafsir = (n, edition = 'muyassar') => loadJSON(`/data/tafsir/${edition}/s${pad3(n)}.json`);
export const getSearchIndex = () => loadJSON('/data/search.json');
export const getCities = () => loadJSON('/data/cities.json');

export const surahAudioUrl = (reciter, surah) => `${reciter.server}${pad3(surah)}.mp3`;

/* ---------- الترجمة الإسبانية (Noor International Center عبر quran.com) ---------- */
const esCache = new Map();
export async function getSpanish(n) {
  if (esCache.has(n)) return esCache.get(n);
  const res = await fetch(`https://api.quran.com/api/v4/quran/translations/199?chapter_number=${n}`);
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const j = await res.json();
  const arr = (j.translations || []).map((t) => String(t.text)
    .replace(/<sup[^>]*>[\s\S]*?<\/sup>/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim());
  esCache.set(n, arr);
  return arr;
}

/* ---------- صوت آية بآية للتعلّم (عبدالباسط مرتل عبر quran.com) ---------- */
const ayahAudioCache = new Map();
export async function getAyahAudio(n) {
  if (ayahAudioCache.has(n)) return ayahAudioCache.get(n);
  const res = await fetch(`https://api.quran.com/api/v4/recitations/2/by_chapter/${n}`);
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const j = await res.json();
  const list = (j.audio_files || []).map((a) => 'https://verses.quran.com/' + a.url);
  ayahAudioCache.set(n, list);
  return list;
}
