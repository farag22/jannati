export const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const pad3 = (n) => String(n).padStart(3, '0');

export function fmtTime(sec) {
  if (!isFinite(sec) || sec < 0) sec = 0;
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function fmtBytes(b) {
  if (!b) return '0 م.ب';
  const mb = b / 1048576;
  if (mb < 1) return `${Math.max(1, Math.round(b / 1024))} ك.ب`;
  if (mb < 1024) return `${mb.toFixed(1)} م.ب`;
  return `${(mb / 1024).toFixed(2)} ج.ب`;
}

const currentLocale = () => (typeof document !== 'undefined' && document.documentElement.lang === 'es' ? 'es-ES' : 'ar-EG');
export const fmtNum = (n) => Number(n || 0).toLocaleString(currentLocale());

let toastTimer = null;
export function toast(msg, ms = 2400) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

export function setActiveTab(tab) {
  document.querySelectorAll('.tabbar .tab').forEach((a) => a.classList.toggle('on', a.dataset.tab === tab));
}

export function scrollTop() { window.scrollTo(0, 0); }

export function skeletonRows(n = 6) {
  return Array.from({ length: n }, () => '<div class="skel"></div>').join('');
}

export const isOnline = () => navigator.onLine !== false;

export function haptic() { if (navigator.vibrate) { try { navigator.vibrate(8); } catch (e) {} } }

export function normalizeArabic(s) {
  return String(s || '')
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u08F0-\u08F2]/g, '')
    .replace(/[إأآٱٲٳ]/g, 'ا').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ة/g, 'ه')
    .replace(/[^\u0621-\u063A\u0641-\u064A0-9 ]/g, ' ')
    .replace(/\s+/g, ' ').trim();
}
