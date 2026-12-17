import { store } from './store.js';
import * as data from './data.js';
import { esc, fmtNum, fmtBytes, toast, haptic, isOnline } from './ui.js';
import { prayerTimes, upcomingPrayer, formatInTz, hijriDate, qiblaBearing, countdown, METHODS, PRAYER_KEYS } from './prayer.js';
import * as notify from './notify.js';
import { isEs, cityLabel, COUNTRY } from './i18n.js';
import { isNative, nativeTestAdhan, nativeStopAdhan, nativeDownloadAdhan, nativePermissions, syncNative, nativeDiagnostics, nativeTestAlarmIn, nativeOpenAlarmSettings, nativeOpenNotifSettings, nativeRequestBattery } from './native.js';

const view = () => document.getElementById('view');
const mount = (h) => { const v = view(); v.innerHTML = h; return v; };

let tickTimer = null;
let heading = null;

export function stopPrayerTimers() {
  if (tickTimer) { clearInterval(tickTimer); tickTimer = null; }
  heading = null;
  if (typeof window !== 'undefined' && window.__jannatiStopAdhan) {
    window.__jannatiStopAdhan();
    window.__jannatiStopAdhan = null;
  }
}

const arDigits = (v) => String(v).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);

const PRAYER_NAMES = [['fajr', 'الفجر'], ['dhuhr', 'الظهر'], ['asr', 'العصر'], ['maghrib', 'المغرب'], ['isha', 'العشاء']];

function defaultMethod(country) {
  return country === 'EG' ? 'egypt' : country === 'SA' ? 'umm' : 'mwl';
}

export async function renderPrayer() {
  stopPrayerTimers();
  const s = store.getSettings();
  const loc = s.prayer;
  const adhans = (window.__jannatiAdhans = await data.loadJSON('/data/adhans.json'));

  if (!loc) {
    mount(`
      <div class="page">
        <div class="page-head"><a class="back" href="#/"><svg><use href="#i-back"/></svg></a>
          <div><h2>مواقيت الصلاة</h2><p>تُحسب على جهازك بدون إنترنت</p></div></div>
        <div class="card pad">
          <p class="note" style="margin-top:0">اختر مدينتك مرة واحدة، أو استخدم موقعك الحالي. الحساب كله يتم داخل التطبيق ولا يرسل موقعك لأي جهة.</p>
          <a class="btn gold" href="#/cities" style="width:100%;justify-content:center;margin-top:12px"><svg><use href="#i-search"/></svg> اختيار الدولة والمدينة</a>
          <button class="btn ghost" id="useLocation" style="width:100%;justify-content:center;margin-top:10px"><svg><use href="#i-mic"/></svg> استخدام موقعي</button>
        </div>
      </div>`);
    document.getElementById('useLocation').addEventListener('click', useMyLocation);
    return;
  }

  const now = new Date();
  const times = prayerTimes({ date: now, lat: loc.lat, lon: loc.lon, method: loc.method || 'mwl' });
  const bearing = qiblaBearing(loc.lat, loc.lon);
  const adhanCfg = s.adhan || {};
  const defaultVoice = adhanCfg.voice || (adhans[0] && adhans[0].id) || '';
  const voicesCfg = { fajr: adhanCfg.fajr || defaultVoice, dhuhr: defaultVoice, asr: defaultVoice, maghrib: defaultVoice, isha: defaultVoice, ...(adhanCfg.voices || {}) };
  const voiceOptions = (sel) => adhans.map((a) => `<option value="${esc(a.id)}" ${sel === a.id ? 'selected' : ''}>${esc(a.muezzin)}${a.where ? ' — ' + esc(a.where) : ''}</option>`).join('');

  mount(`
    <div class="page">
      <div class="page-head"><a class="back" href="#/"><svg><use href="#i-back"/></svg></a>
        <div><h2>مواقيت الصلاة</h2><p><bdi>${esc(isEs() ? cityLabel(loc) : (loc.city || 'موقعي'))}</bdi>${(isEs() && loc.country && COUNTRY[loc.country]) ? ' • ' + esc(COUNTRY[loc.country]) : (loc.countryAr ? ' • ' + esc(loc.countryAr) : '')}</p></div>
        <a class="btn ghost" href="#/cities" style="margin-inline-start:auto;padding:8px 12px;font-size:12px">تغيير</a>
      </div>

      <div class="prayer-hero">
        <div class="ph-hijri">${esc(hijriDate(now))}</div>
        <div class="ph-next" id="phNext">—</div>
        <div class="ph-count" id="phCount">—</div>
        <div class="ph-times" id="phTimes"></div>
      </div>

      <div class="sec-head"><h2>القبلة</h2><span class="hint">${bearing.toFixed(1)}° من الشمال</span></div>
      <div class="card pad qibla-card">
        <div class="compass">
          <div class="compass-ring"></div>
          <div class="compass-needle" id="needle" style="transform:rotate(${bearing}deg)"></div>
          <div class="compass-kaaba"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#d9b46c" stroke-width="1.6" stroke-linejoin="round"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/></svg></div>
        </div>
        <div class="qibla-info">
          <b id="qiblaDeg">${bearing.toFixed(0)}°</b>
          <span>اتجاه الكعبة من موقعك</span>
          <button class="btn ghost" id="compassBtn" style="margin-top:8px;padding:8px 12px;font-size:12px">تفعيل البوصلة الحية</button>
        </div>
      </div>

      <div class="sec-head"><h2>الأذان</h2><span class="hint">${fmtNum(adhans.length)} مؤذنًا • كل اسم مرة واحدة</span></div>
      <div class="card pad">
        <label class="switch-row"><span>تشغيل الأذان عند دخول الوقت</span>
          <input type="checkbox" id="adhanOn" ${adhanCfg.enabled !== false ? 'checked' : ''}></label>
        ${PRAYER_NAMES.map(([k, label]) => `
        <div class="field-row adhan-row"><span>${label}</span>
          <select class="adhanSel" data-p="${k}">${voiceOptions(voicesCfg[k])}</select>
          <button class="mini-test" data-test="${k}" aria-label="تجربة أذان ${label}"><svg><use href="#i-play"/></svg></button>
        </div>`).join('')}
        <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
          <button class="btn ghost" id="stopAdhan" style="flex:1;justify-content:center"><svg><use href="#i-pause"/></svg> إيقاف الصوت</button>
          <button class="btn ghost" id="dlAdhan" style="flex:1;justify-content:center"><svg><use href="#i-download"/></svg> حفظ بدون نت</button>
        </div>
        <p class="note" id="adhanNote">صوت واحد في المرة: تشغيل أي صوت يوقف اللي قبله، والخروج من الشاشة يوقفه.</p>
        <p class="note">المصدر: تسجيلات منشورة على archive.org. كل صوت جُرّب وتأكد أنه يعمل قبل إدراجه.</p>
      </div>

      ${isNative() ? `<div class="sec-head"><h2>حالة الأذان على الجهاز</h2><span class="hint">فحص حقيقي</span></div>
      <div class="card pad" id="nativeStatus"><p class="note" style="margin:0">جارٍ الفحص…</p></div>` : ''}

      <div class="sec-head"><h2>الإشعارات</h2></div>
      <div class="card pad">
        <label class="switch-row"><span>إشعار عند دخول وقت الصلاة</span>
          <input type="checkbox" id="notifyPrayers" ${s.notify && s.notify.prayers ? 'checked' : ''}></label>
        <div class="field-row"><span>تذكير الورد اليومي</span>
          <input type="time" id="wirdTime" value="${s.notify && s.notify.wird ? esc(s.notify.wird) : ''}"></div>
        <button class="btn ghost" id="permBtn" style="width:100%;justify-content:center;margin-top:10px">تفعيل إذن الإشعارات</button>
        <p class="note" id="permNote"></p>
      </div>

      <div class="sec-head"><h2>طريقة الحساب</h2></div>
      <div class="filters" id="methodRow">
        ${Object.entries(METHODS).map(([k, m]) => `<button class="fchip ${(loc.method || 'mwl') === k ? 'on' : ''}" data-m="${k}">${esc(m.name)}</button>`).join('')}
      </div>
      <p class="note">تُحسب المواقيت فلكيًا على الجهاز، والمقارنة مع مرجع خارجي أعطت فروقًا أقل من دقيقة. طريقة العصر: الجمهور (الشافعي).</p>
    </div>`);

  const paint = () => {
    const t = prayerTimes({ date: new Date(), lat: loc.lat, lon: loc.lon, method: loc.method || 'mwl' });
    const rows = PRAYER_KEYS.map(([k, label]) => {
      const on = t[k] && t[k].getTime() <= Date.now();
      return `<div class="pt-row ${on ? 'past' : ''}"><span>${label}</span><b>${formatInTz(t[k], loc.tz)}</b></div>`;
    }).join('');
    const timesEl = document.getElementById('phTimes');
    if (timesEl) timesEl.innerHTML = rows;
    const np = upcomingPrayer({ lat: loc.lat, lon: loc.lon, method: loc.method || 'mwl' });
    const nextEl = document.getElementById('phNext');
    const cntEl = document.getElementById('phCount');
    if (nextEl) nextEl.textContent = np ? `${np.tomorrow ? 'فجر الغد' : 'الصلاة القادمة: ' + np.label} — ${formatInTz(np.at, loc.tz)}` : '—';
    if (cntEl) cntEl.textContent = np ? arDigits(countdown(np.at.getTime() - Date.now())) : '';
  };
  paint();
  tickTimer = setInterval(paint, 1000);

  // adhan controls
  const noteEl = document.getElementById('adhanNote');
  const setPlaying = (key) => {
    document.querySelectorAll('.mini-test').forEach((btn) => btn.classList.toggle('on', btn.dataset.test === key));
    if (!noteEl) return;
    if (!key) { noteEl.textContent = 'صوت واحد في المرة: تشغيل أي صوت يوقف اللي قبله، والخروج من الشاشة يوقفه.'; return; }
    const label = (PRAYER_NAMES.find(([k]) => k === key) || ['', ''])[1];
    noteEl.textContent = `يُشغَّل الآن أذان ${label}. اضغط «إيقاف الصوت» لإسكاته.`;
  };
  const stopAll = () => { nativeStopAdhan(); notify.stopAdhan(); setPlaying(null); };
  window.__jannatiStopAdhan = stopAll;

  const playVoice = async (key) => {
    const a = adhans.find((x) => x.id === voicesCfg[key]);
    if (!a) { toast('اختر صوتًا أولًا'); return; }
    stopAll();
    const url = key === 'fajr' && a.fajrUrl ? a.fajrUrl : a.url;
    const prayerIndex = [0, 2, 3, 4, 5][PRAYER_NAMES.findIndex(([k]) => k === key)];
    syncNative();
    if (nativeTestAdhan(a.id, url, prayerIndex)) { setPlaying(key); toast(`أذان ${a.muezzin}`, 1800); return; }
    const ok = await notify.playAdhan(url, { test: true });
    if (ok) { setPlaying(key); toast(`أذان ${a.muezzin}`, 1800); }
    else toast('تعذر التشغيل — تحقق من الاتصال', 2200);
  };

  document.getElementById('adhanOn').addEventListener('change', (e) => {
    store.setSettings({ adhan: { ...store.getSettings().adhan, enabled: e.target.checked } });
    syncNative();
    toast(e.target.checked ? 'سيُشغَّل الأذان عند دخول الوقت' : 'تم إيقاف الأذان', 1500);
  });
  document.querySelectorAll('.adhanSel').forEach((sel) => {
    sel.addEventListener('change', () => {
      const voices = { ...store.getSettings().adhan?.voices, [sel.dataset.p]: sel.value };
      voicesCfg[sel.dataset.p] = sel.value;
      store.setSettings({ adhan: { ...store.getSettings().adhan, voices } });
      syncNative();
    });
  });
  document.querySelectorAll('.mini-test').forEach((btn) => {
    btn.addEventListener('click', () => { haptic && haptic(); playVoice(btn.dataset.test); });
  });
  document.getElementById('stopAdhan').addEventListener('click', () => { stopAll(); toast('تم إيقاف الصوت', 1200); });
  document.getElementById('dlAdhan').addEventListener('click', async () => {
    if (!isOnline()) { toast('التنزيل يحتاج إنترنت'); return; }
    const picks = PRAYER_NAMES.map(([k]) => adhans.find((x) => x.id === voicesCfg[k])).filter(Boolean);
    const uniq = [...new Set(picks)];
    if (isNative()) {
      uniq.forEach((a) => nativeDownloadAdhan(a.id, a.url));
      toast('جارٍ حفظ الأذان على الجهاز…', 2500);
      return;
    }
    toast('جارٍ حفظ الأذان…');
    try {
      const cache = await caches.open('jannati-audio-v1');
      for (const a of uniq) {
        const hit = await cache.match(a.url);
        if (hit) continue;
        const res = await fetch(a.url);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const buf = await res.arrayBuffer();
        await cache.put(a.url, new Response(buf, { headers: { 'Content-Type': 'audio/mpeg', 'Content-Length': String(buf.byteLength) } }));
      }
      toast('تم حفظ الأذان — يعمل بدون إنترنت');
    } catch (e) { toast('تعذر حفظ الأذان'); }
  });

  // حالة الأذان على الجهاز (داخل الـAPK فقط)
  const PAST = { 0: 'الفجر', 2: 'الظهر', 3: 'العصر', 4: 'المغرب', 5: 'العشاء' };
  const renderNativeStatus = () => {
    const box = document.getElementById('nativeStatus');
    if (!box) return;
    const d = nativeDiagnostics();
    if (!d) { box.innerHTML = '<p class="note" style="margin:0">تعذر قراءة حالة الجهاز.</p>'; return; }
    const row = (ok, label, action) => `<div class="field-row"><span>${label}</span>
      <span style="display:flex;gap:8px;align-items:center">
        <b style="color:${ok ? 'var(--gold-2)' : '#e08585'}">${ok ? 'مفعّل' : 'غير مفعّل'}</b>
        ${action ? `<button class="btn ghost mini" data-act="${action}" style="padding:6px 10px;font-size:11px">إصلاح</button>` : ''}
      </span></div>`;
    let lastLine = 'لا يوجد منبه اشتغل بعد.';
    if (d.last) {
      const [ts, pr, test, stage, detail] = String(d.last).split('|');
      const when = new Date(Number(ts)).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
      const name = PAST[Number(pr)] || 'الصلاة';
      lastLine = `${when} — ${test === '1' ? 'تجربة' : name} — ${
        stage === 'service_started' ? 'المنبه اشتغل والخدمة بدأت' :
        stage === 'service_blocked' ? 'المنبه اشتغل لكن النظام منع تشغيل الصوت: ' + (detail || '') :
        'المنبه وصل'}`;
    }
    let nextLine = '';
    try {
      if (d.next && d.next.length) {
        nextLine = d.next.map((t) => new Date(t).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })).join(' • ');
      }
    } catch (e) { nextLine = ''; }
    box.innerHTML = `
      ${row(!!d.exact, 'إذن المنبهات الدقيقة', d.exact ? '' : 'alarm')}
      ${row(!!d.notif, 'إذن الإشعارات', d.notif ? '' : 'notif')}
      ${row(!!d.battery, 'مستثنى من توفير البطارية', d.battery ? '' : 'battery')}
      <p class="note">آخر منبه: ${esc(lastLine)}</p>
      ${nextLine ? `<p class="note">المنبهات القادمة: ${esc(nextLine)}</p>` : ''}
      <button class="btn gold" id="testAlarmBtn" style="width:100%;justify-content:center;margin-top:10px">جرّب الأذان بعد دقيقة</button>
      <p class="note" id="testAlarmNote">التجربة بتمشي على نفس مسار المنبه الحقيقي — بعد دقيقة قفل الشاشة أو سيب التطبيق وانتظر.</p>`;
    box.querySelectorAll('[data-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const a = btn.dataset.act;
        if (a === 'alarm') nativeOpenAlarmSettings();
        else if (a === 'notif') nativeOpenNotifSettings();
        else nativeRequestBattery();
      });
    });
    const tb = document.getElementById('testAlarmBtn');
    if (tb) tb.addEventListener('click', () => {
      if (!nativeTestAlarmIn(60)) { toast('التجربة تعمل داخل التطبيق فقط'); return; }
      toast('تم ضبط منبه تجربة بعد دقيقة', 2500);
      const n = document.getElementById('testAlarmNote');
      if (n) n.textContent = 'اتظبط منبه بعد دقيقة. اقفل الشاشة وانتظر — لو سمعت الأذان يبقى كل حاجة سليمة.';
      setTimeout(renderNativeStatus, 80000);
    });
  };
  renderNativeStatus();

  // notifications
  const permNote = document.getElementById('permNote');
  const refreshPerm = () => {
    const p = notify.permission();
    permNote.textContent = p === 'granted'
      ? 'الإشعارات مسموحة. ستصل الإشعارات والأذان طالما التطبيق مفتوح؛ بعض الأنظمة تسمح بها وهي مغلقة، وكثير منها لا يسمح — لا أعدك بما لا يضمنه النظام.'
      : p === 'denied'
        ? 'الإشعارات مرفوضة من إعدادات النظام. افتح إعدادات الموقع/التطبيق في المتصفح واسمح بالإشعارات.'
        : 'لم يُطلب الإذن بعد. الأذان يحتاج أن يكون التطبيق مفتوحًا على الأقل.';
  };
  refreshPerm();
  document.getElementById('permBtn').addEventListener('click', async () => {
    if (nativePermissions()) { toast('تم طلب الإذن من النظام', 1800); return; }
    const r = await notify.askPermission();
    refreshPerm();
    if (r === 'granted') { notify.start(); toast('تم تفعيل الإشعارات'); }
  });
  document.getElementById('notifyPrayers').addEventListener('change', (e) => {
    store.setSettings({ notify: { ...(store.getSettings().notify || {}), prayers: e.target.checked } });
    if (e.target.checked) notify.start();
  });
  document.getElementById('wirdTime').addEventListener('change', (e) => {
    store.setSettings({ notify: { ...(store.getSettings().notify || {}), wird: e.target.value } });
    if (e.target.value) { notify.start(); toast('تم ضبط تذكير الورد', 1500); }
  });

  // method
  document.getElementById('methodRow').addEventListener('click', (e) => {
    const chip = e.target.closest('[data-m]');
    if (!chip) return;
    const cur = store.getSettings().prayer || {};
    store.setSettings({ prayer: { ...cur, method: chip.dataset.m } });
    syncNative();
    renderPrayer();
  });

  // compass
  document.getElementById('compassBtn').addEventListener('click', async () => {
    try {
      if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) {
        const p = await DeviceOrientationEvent.requestPermission();
        if (p !== 'granted') { toast('لم يُسمح باستخدام البوصلة — استخدم الرقم'); return; }
      }
      window.addEventListener('deviceorientationabsolute', onOrient, true);
      window.addEventListener('deviceorientation', onOrient, true);
      toast('البوصلة تعمل — حرّك الهاتف', 1800);
    } catch (e) { toast('البوصلة غير متاحة على هذا الجهاز — استخدم الرقم'); }
  });
  function onOrient(ev) {
    let h = ev.webkitCompassHeading;
    if (h == null && ev.alpha != null) h = 360 - ev.alpha;
    if (h == null) return;
    heading = h;
    const needle = document.getElementById('needle');
    if (needle) needle.style.transform = `rotate(${bearing - heading}deg)`;
  }
}

async function useMyLocation() {
  if (!navigator.geolocation) { toast('الجهاز لا يدعم تحديد الموقع'); return; }
  toast('جارٍ تحديد موقعك…', 2000);
  navigator.geolocation.getCurrentPosition(async (pos) => {
    const lat = pos.coords.latitude;
    const lon = pos.coords.longitude;
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    store.setSettings({ prayer: { city: 'موقعي', cityLatin: 'Mi ubicación', country: '', countryAr: '', lat, lon, tz, method: defaultMethod('') } });
    renderPrayer();
  }, () => toast('تعذر تحديد الموقع — اختر المدينة يدويًا'), { timeout: 12000, maximumAge: 600000 });
}

export async function renderCities(q = '') {
  const cities = await data.getCities();
  const countries = new Map();
  for (const c of cities) {
    if (!countries.has(c[2])) countries.set(c[2], c[1]);
  }
  mount(`
    <div class="page">
      <div class="page-head"><a class="back" href="#/prayer"><svg><use href="#i-back"/></svg></a>
        <div><h2>اختر المدينة</h2><p>${fmtNum(cities.length)} مدينة — البحث يعمل بدون إنترنت</p></div></div>
      <div class="search-field"><svg><use href="#i-search"/></svg>
        <input id="cityQuery" type="search" placeholder="ابحث باسم المدينة أو الدولة" autocomplete="off" value="${esc(q)}"></div>
      <div class="card pad" style="margin-top:12px">
        <p class="note" style="margin:0 0 8px">أو أدخل الإحداثيات مباشرة — التوقيت الزمني يُؤخذ من الجهاز.</p>
        <div style="display:flex;gap:8px;align-items:center">
          <input id="manLat" type="number" step="any" inputmode="decimal" placeholder="خط العرض" style="flex:1;min-width:0;background:rgba(255,255,255,.05);border:1px solid var(--line-soft);color:var(--text);border-radius:10px;padding:8px 10px;font-size:12px">
          <input id="manLon" type="number" step="any" inputmode="decimal" placeholder="خط الطول" style="flex:1;min-width:0;background:rgba(255,255,255,.05);border:1px solid var(--line-soft);color:var(--text);border-radius:10px;padding:8px 10px;font-size:12px">
          <button class="btn gold" id="manGo" style="padding:9px 14px;font-size:12px">استخدام</button>
        </div>
      </div>
      <div id="cityList" class="list" style="margin-top:12px"></div>
    </div>`);

  const box = document.getElementById('cityList');
  const input = document.getElementById('cityQuery');
  const draw = (query) => {
    const qq = query.trim();
    const ql = qq.toLowerCase();
    const list = cities.filter((c) => !qq || c[0].includes(qq) || c[2].includes(qq) || (c[6] && c[6].toLowerCase().includes(ql)) || String(c[1]).toLowerCase().includes(ql));
    box.innerHTML = list.slice(0, 200).map((c) => `
      <button class="row" data-lat="${c[3]}" data-lon="${c[4]}" data-tz="${esc(c[5])}" data-city="${esc(c[0])}" data-city-latin="${esc(c[6] || '')}" data-cc="${esc(c[1])}" data-ca="${esc(c[2])}">
        <span class="row-main"><strong>${esc(isEs() && c[6] ? c[6] : c[0])}</strong><small>${esc(c[2])}</small></span>
      </button>`).join('') || '<div class="empty">لا مدينة بهذا الاسم</div>';
    if (list.length > 200) box.insertAdjacentHTML('beforeend', `<p class="note">تظهر أول ٢٠٠ مدينة — اكتب حروفًا أكثر.</p>`);
  };
  draw(q);
  input.addEventListener('input', () => draw(input.value));
  document.getElementById('manGo').addEventListener('click', () => {
    const lat = Number(document.getElementById('manLat').value);
    const lon = Number(document.getElementById('manLon').value);
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
      toast('أدخل إحداثيات صحيحة'); return;
    }
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    store.setSettings({ prayer: { city: 'موقعي', cityLatin: 'Mi ubicación', country: '', countryAr: '', lat, lon, tz, method: defaultMethod('') } });
    syncNative();
    location.hash = '#/prayer';
  });
  box.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-city]');
    if (!btn) return;
    store.setSettings({ prayer: {
      city: btn.dataset.city, cityLatin: btn.dataset.cityLatin || '', country: btn.dataset.cc, countryAr: btn.dataset.ca,
      lat: Number(btn.dataset.lat), lon: Number(btn.dataset.lon), tz: btn.dataset.tz,
      method: defaultMethod(btn.dataset.cc),
    } });
    syncNative();
    location.hash = '#/prayer';
  });
}

const FORMULAS = [
  { t: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ', s: 'متفق عليه' },
  { t: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ وَأَتُوبُ إِلَيْهِ', s: 'رواه أبو داود والترمذي' },
  { t: 'رَبِّ اغْفِرْ لِي وَتُبْ عَلَيَّ إِنَّكَ أَنْتَ التَّوَّابُ الرَّحِيمُ', s: 'رواه أبو داود والترمذي' },
  { t: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ', s: 'سيد الاستغفار — رواه البخاري' },
];

export function renderIstighfar() {
  const draw = () => {
    const d = store.getIstighfar();
    mount(`
      <div class="page">
        <div class="page-head"><a class="back" href="#/"><svg><use href="#i-back"/></svg></a>
          <div><h2>الاستغفار</h2><p>عدّادك محفوظ على جهازك</p></div></div>
        <div class="istighfar-wrap">
          <button class="istighfar-btn" id="istBtn">
            <span class="is-label">أستغفر الله</span>
            <span class="is-count" id="isToday">${fmtNum(d.today)}</span>
            <span class="is-sub">اليوم</span>
          </button>
          <div class="istighfar-stats">
            <div class="stat"><b id="isTotal">${fmtNum(d.total)}</b><span>الإجمالي منذ البداية</span></div>
            <div class="stat"><b id="isToday2">${fmtNum(d.today)}</b><span>اليوم</span></div>
          </div>
          <button class="btn ghost" id="isReset" style="width:100%;justify-content:center;margin-top:10px">تصفير عدّاد اليوم</button>
        </div>

        <div class="sec-head"><h2>صيغ الاستغفار</h2><span class="hint">مع مصدرها</span></div>
        <div class="list">
          ${FORMULAS.map((f) => `<div class="dhikr"><div class="dhikr-text">${esc(f.t)}</div>
            <div class="dhikr-foot"><span class="dhikr-ref">${esc(f.s)}</span></div></div>`).join('')}
        </div>
      </div>`);
    const btn = document.getElementById('istBtn');
    btn.addEventListener('click', () => {
      const nd = store.bumpIstighfar();
      haptic();
      document.getElementById('isToday').textContent = fmtNum(nd.today);
      document.getElementById('isToday2').textContent = fmtNum(nd.today);
      document.getElementById('isTotal').textContent = fmtNum(nd.total);
      btn.classList.add('pulse');
      setTimeout(() => btn.classList.remove('pulse'), 220);
    });
    document.getElementById('isReset').addEventListener('click', () => {
      const nd = store.resetIstighfarToday();
      document.getElementById('isToday').textContent = fmtNum(nd.today);
      document.getElementById('isToday2').textContent = fmtNum(nd.today);
      toast('تم تصفير عدّاد اليوم — الإجمالي محفوظ', 1800);
    });
  };
  draw();
}

/* ---------- الموقع تلقائيًا من الجهاز ---------- */
function haversineKm(a, b, c, d) {
  const R = 6371;
  const dLat = (c - a) * Math.PI / 180;
  const dLon = (d - b) * Math.PI / 180;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a * Math.PI / 180) * Math.cos(c * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

let watchId = null;

function applyPosition(pos, { silent } = {}) {
  const lat = pos.coords.latitude;
  const lon = pos.coords.longitude;
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const before = store.getSettings().prayer;
  store.setSettings({ prayer: { city: 'موقعي', cityLatin: 'Mi ubicación', country: '', countryAr: '', lat, lon, tz, method: (before && before.method) || defaultMethod('') } });
  syncNative();
  if (!silent) toast('تم تحديد موقعك وحساب المواقيت', 1800);
  const h = location.hash.replace(/^#\/?/, '').split('?')[0];
  if (h === 'prayer' || h === '') { if (window.__jannati && window.__jannati.rerender) window.__jannati.rerender(); }
}

export function initAutoLocation() {
  if (typeof navigator === 'undefined' || !navigator.geolocation) return;
  const current = store.getSettings().prayer;
  if (!current || typeof current.lat !== 'number') {
    navigator.geolocation.getCurrentPosition(
      (pos) => applyPosition(pos, { silent: true }),
      () => { /* المستخدم رفض — تفضل شاشة اختيار المدينة */ },
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 600000 },
    );
  }
  if (watchId === null) {
    try {
      watchId = navigator.geolocation.watchPosition((pos) => {
        const p = store.getSettings().prayer;
        if (!p || typeof p.lat !== 'number') { applyPosition(pos, { silent: true }); return; }
        const km = haversineKm(p.lat, p.lon, pos.coords.latitude, pos.coords.longitude);
        if (km > 20) applyPosition(pos, { silent: true });   // سفر: نعيد الحساب والمنبهات
      }, () => {}, { enableHighAccuracy: false, maximumAge: 900000, timeout: 60000 });
    } catch (e) { /* ignore */ }
  }
}
