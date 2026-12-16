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
