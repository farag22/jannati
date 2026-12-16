const K = {
  settings: 'jannati.settings.v1',
  last: 'jannati.last.v1',
  marks: 'jannati.marks.v1',
  dhikr: 'jannati.dhikr.v1',
  dl: 'jannati.downloads.v1',
  notify: 'jannati.notify.v1',
  istighfar: 'jannati.istighfar.v1',
};
const DEFAULTS = { reciterId: '51-53', fontScale: 1 };

function read(key, fallback) {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
  catch (e) { return fallback; }
}
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* quota */ }
}

export const store = {
  getSettings() { return { ...DEFAULTS, ...read(K.settings, {}) }; },
  setSettings(patch) { const s = { ...this.getSettings(), ...patch }; write(K.settings, s); return s; },
  getLast() { return read(K.last, null); },
  setLast(v) { write(K.last, v); },
  getMarks() { return read(K.marks, { ayahs: [], surahs: [] }); },
  toggleAyahMark(ref) {
    const m = this.getMarks();
    const i = m.ayahs.indexOf(ref);
    if (i >= 0) m.ayahs.splice(i, 1); else m.ayahs.unshift(ref);
    write(K.marks, m);
    return i < 0;
  },
  isAyahMarked(ref) { return this.getMarks().ayahs.includes(ref); },
  getDhikr() { return read(K.dhikr, {}); },
  setDhikr(v) { write(K.dhikr, v); },
  getNotifyState() { return read(K.notify, { date: '', fired: [], wird: false }); },
  setNotifyState(v) { write(K.notify, v); },
  getIstighfar() {
    const d = read(K.istighfar, { day: '', today: 0, total: 0 });
    const today = new Date().toISOString().slice(0, 10);
    if (d.day !== today) { d.day = today; d.today = 0; write(K.istighfar, d); }
    return d;
  },
  bumpIstighfar() {
    const d = this.getIstighfar();
    d.today += 1; d.total += 1;
    write(K.istighfar, d);
    return d;
  },
  resetIstighfarToday() {
    const d = this.getIstighfar();
    d.today = 0;
    write(K.istighfar, d);
    return d;
  },
  getDownloads() { return read(K.dl, []); },
  addDownload(entry) {
    const list = this.getDownloads().filter((d) => d.url !== entry.url);
    list.unshift(entry);
    write(K.dl, list);
    return list;
  },
  removeDownload(url) {
    const list = this.getDownloads().filter((d) => d.url !== url);
    write(K.dl, list);
    return list;
  },
  clearDownloads() { write(K.dl, []); },
};
