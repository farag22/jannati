// Prayer times, qibla and Hijri date — all computed on the device, no network.
const DEG = Math.PI / 180;
const sin = (d) => Math.sin(d * DEG);
const cos = (d) => Math.cos(d * DEG);
const tan = (d) => Math.tan(d * DEG);
const arcsin = (x) => Math.asin(x) / DEG;
const arccos = (x) => Math.acos(x) / DEG;
const arctan2 = (y, x) => Math.atan2(y, x) / DEG;
const arccot = (x) => Math.atan(1 / x) / DEG;
const fixAngle = (a) => ((a % 360) + 360) % 360;
const fixHour = (a) => ((a % 24) + 24) % 24;

export const METHODS = {
  mwl: { name: 'رابطة العالم الإسلامي', fajr: 18, isha: 17 },
  egypt: { name: 'الهيئة المصرية العامة للمساحة', fajr: 19.5, isha: 17.5 },
  umm: { name: 'أم القرى (مكة)', fajr: 18.5, isha: 90 },
  karachi: { name: 'جامعة العلوم الإسلامية بكراتشي', fajr: 18, isha: 18 },
};

const KAABA = { lat: 21.4225, lon: 39.8262 };

function julian(y, m, d) {
  if (m <= 2) { y -= 1; m += 12; }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
}

function sunPosition(jd) {
  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * sin(g) + 0.02 * sin(2 * g));
  const e = 23.439 - 0.00000036 * D;
  const RA = fixHour(arctan2(cos(e) * sin(L), cos(L)) / 15);
  const eqt = q / 15 - RA;
  const decl = arcsin(sin(e) * sin(L));
  return { decl, eqt };
}

function midDay(jd, t) {
  const { eqt } = sunPosition(jd + t);
  return fixHour(12 - eqt);
}

function angleTime(jd, angle, t, lat, dir) {
  const { decl } = sunPosition(jd + t);
  const noon = midDay(jd, t);
  const c = (-sin(angle) - sin(decl) * sin(lat)) / (cos(decl) * cos(lat));
  if (c > 1 || c < -1) return null; // sun never reaches that angle
  const v = arccos(c) / 15;
  return noon + (dir === 'ccw' ? -v : v);
}

function asrTime(jd, factor, t, lat) {
  const { decl } = sunPosition(jd + t);
  const angle = -arccot(factor + tan(Math.abs(lat - decl)));
  return angleTime(jd, angle, t, lat, 'cw');
}

// returns { fajr, sunrise, dhuhr, asr, maghrib, isha } as Date objects (UTC instants)
export function prayerTimes({ date, lat, lon, method = 'mwl', asrFactor = 1 }) {
  const m = METHODS[method] || METHODS.mwl;
  const y = date.getFullYear();
  const mo = date.getMonth() + 1;
  const d = date.getDate();
  const jd = julian(y, mo, d) - lon / (15 * 24);
  const t = 0.5;
  const toUtc = (hours) => {
    if (hours == null) return null;
    const h = hours - lon / 15; // hours UTC
    return new Date(Date.UTC(y, mo - 1, d) + h * 3600000);
  };
  const fajrH = angleTime(jd, m.fajr, t, lat, 'ccw');
  const sunriseH = angleTime(jd, 0.833, t, lat, 'ccw');
  const dhuhrH = midDay(jd, t);
  const asrH = asrTime(jd, asrFactor, t, lat);
  let ishaH;
  if (m.isha === 90) ishaH = (maghribH) => maghribH + 1.5;
  else ishaH = angleTime(jd, m.isha, t, lat, 'cw');
  const maghribH = angleTime(jd, 0.833, t, lat, 'cw');
  const ishaVal = typeof ishaH === 'function' ? ishaH(maghribH) : ishaH;
  return {
    fajr: toUtc(fajrH),
    sunrise: toUtc(sunriseH),
    dhuhr: toUtc(dhuhrH),
    asr: toUtc(asrH),
    maghrib: toUtc(maghribH),
    isha: toUtc(ishaVal),
    method: m.name,
  };
}

export const PRAYER_KEYS = [
  ['fajr', 'الفجر'],
  ['sunrise', 'الشروق'],
  ['dhuhr', 'الظهر'],
  ['asr', 'العصر'],
  ['maghrib', 'المغرب'],
  ['isha', 'العشاء'],
];

export function formatInTz(date, tz) {
  if (!date) return '—';
  try {
    const loc = (typeof document !== 'undefined' && document.documentElement.lang === 'es') ? 'es-ES' : 'ar-EG';
    return new Intl.DateTimeFormat(loc, { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: tz }).format(date);
  } catch (e) {
    return date.toTimeString().slice(0, 5);
  }
}

export function hijriDate(date = new Date()) {
  try {
    if (typeof document !== 'undefined' && document.documentElement.lang === 'es') {
      const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
        day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC',
      }).formatToParts(date);
      const get = (t) => (parts.find((x) => x.type === t) || {}).value || '';
      const months = ['Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Zani', 'Yumada al-Ula',
        'Yumada al-Zania', 'Rayab', 'Shaabán', 'Ramadán', 'Shawwal', 'Du al-Qada', 'Du al-Hiyya'];
      const mi = Number(get('month')) - 1;
      return `${get('day')} de ${months[mi] || ''} de ${get('year')} AH`;
    }
    return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
      day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
    }).format(date);
  } catch (e) { return ''; }
}

export function qiblaBearing(lat, lon) {
  const dLon = (KAABA.lon - lon) * DEG;
  const y = Math.sin(dLon);
  const x = Math.cos(lat * DEG) * Math.tan(KAABA.lat * DEG) - Math.sin(lat * DEG) * Math.cos(dLon);
  return (Math.atan2(y, x) / DEG + 360) % 360;
}

export function nextPrayer(times, now = new Date()) {
  for (const [key, label] of PRAYER_KEYS) {
    if (key === 'sunrise') continue;
    const t = times[key];
    if (t && t.getTime() > now.getTime()) return { key, label, at: t };
  }
  return null;
}

export function upcomingPrayer({ lat, lon, method = 'mwl', now = new Date() }) {
  const today = prayerTimes({ date: now, lat, lon, method });
  const np = nextPrayer(today, now);
  if (np) return np;
  const tm = new Date(now.getTime() + 86400000);
  const t = prayerTimes({ date: tm, lat, lon, method });
  if (t.fajr) return { key: 'fajr', label: 'الفجر (غدًا)', at: t.fajr, tomorrow: true };
  return null;
}

export function countdown(ms) {
  if (ms < 0) ms = 0;
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return `${h ? h + ':' : ''}${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
