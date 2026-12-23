import { store } from './store.js';
import * as data from './data.js';
import { player } from './player.js';
import { esc, fmtBytes, fmtNum, haptic, isOnline, normalizeArabic, skeletonRows, toast } from './ui.js';
import { shareAyah } from './share.js';
import { openReciterSheet } from './sheet.js';
import { prayerTimes, upcomingPrayer, formatInTz } from './prayer.js';
import { lang, setLang, cityLabel } from './i18n.js';
import { syncNative } from './native.js';
import { APP_VERSION } from './version.js';
import { privacyHtml, wipeAllData, PRIVACY_URL, PRIVACY_UPDATED_AR } from './privacy.js';
import { track } from './audio.js';

const view = () => document.getElementById('view');
const mount = (html) => { const v = view(); v.innerHTML = html; return v; };

let quranIndex = null;
let hadithManifest = null;
let adhkarData = null;

export async function bootData() {
  const [idx, manifest, adh] = await Promise.all([
    data.getQuranIndex(), data.getHadithManifest(), data.getAdhkar(),
  ]);
  quranIndex = idx;
  hadithManifest = manifest;
  adhkarData = adh;
  player.setNames(idx.map((s) => s.name));
  return { quranIndex, hadithManifest, adhkarData };
}

export const getIndex = () => quranIndex;
const surahMeta = (n) => quranIndex[n - 1];

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'صباح الخير';
  if (h < 18) return 'طاب مساؤك';
  return 'مساء الخير';
}

/* ---------------- home ---------------- */
export async function renderHome() {
  const totalHadith = hadithManifest.reduce((a, b) => a + b.kept, 0);
  const last = store.getLast();
  const rec = player.reciter();

  // آية اليوم — real text, deterministic per day
  const day = Math.floor(Date.now() / 86400000);
  const sNo = ((day * 13) % 114) + 1;
  let verse = null;
  try {
    const s = await data.getSurah(sNo);
    let i = (day * 7) % s.ayahs.length;
    for (let k = 0; k < s.ayahs.length; k++) {
      const cand = s.ayahs[(i + k) % s.ayahs.length];
      if (cand.t.length > 40 && cand.t.length < 240) { i = (i + k) % s.ayahs.length; verse = cand; break; }
    }
    if (!verse) verse = s.ayahs[i];
  } catch (e) { /* offline first run */ }

  const meta = verse ? surahMeta(sNo) : null;

  // الصلاة القادمة — بطاقة أعلى الرئيسية
  const pr = store.getSettings().prayer;
  let prayerCard = '';
  if (pr) {
    let np = null;
    try { np = upcomingPrayer({ lat: pr.lat, lon: pr.lon, method: pr.method || 'mwl' }); } catch (e) { np = null; }
    prayerCard = `
      <a class="row home-prayer" href="#/prayer">
        <span class="row-num"><svg style="width:18px;height:18px"><use href="#i-moon"/></svg></span>
        <span class="row-main"><strong>${np ? (np.tomorrow ? 'فجر الغد' : 'الصلاة القادمة: ' + np.label) : 'مواقيت الصلاة'}</strong>
          <small><bdi>${esc(lang === 'es' ? cityLabel(pr) : (pr.city || 'موقعي'))}</bdi>${np ? ' • ' + esc(formatInTz(np.at, pr.tz)) : ''}</small></span>
        <span class="row-side"><span class="pill">الأذان</span></span>
      </a>`;
  } else {
    prayerCard = `
      <a class="row home-prayer" href="#/prayer">
        <span class="row-num"><svg style="width:18px;height:18px"><use href="#i-moon"/></svg></span>
        <span class="row-main"><strong>مواقيت الصلاة والأذان</strong><small>اختر مدينتك مرة واحدة — بدون إنترنت</small></span>
        <span class="row-side"><span class="pill">تفعيل</span></span>
      </a>`;
  }

  mount(`
    <div class="page">
      <div class="hero">
        <svg class="arch-svg" viewBox="0 0 200 260" aria-hidden="true" preserveAspectRatio="xMidYMin meet">
          <defs>
            <linearGradient id="archGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#f7e6bb" stop-opacity=".9"/>
              <stop offset=".55" stop-color="#d9b46c" stop-opacity=".45"/>
              <stop offset="1" stop-color="#8f6b2e" stop-opacity="0"/>
            </linearGradient>
            <radialGradient id="archGlow" cx="50%" cy="30%" r="60%">
              <stop offset="0" stop-color="#d9b46c" stop-opacity=".22"/>
              <stop offset="1" stop-color="#d9b46c" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <ellipse cx="100" cy="96" rx="96" ry="104" fill="url(#archGlow)"/>
          <path d="M100 8C44 8 16 54 16 106v148h168V106C184 54 156 8 100 8z" fill="none" stroke="url(#archGrad)" stroke-width="1.7"/>
          <path d="M100 30C58 30 36 66 36 108v146h128V108c0-42-22-78-64-78z" fill="none" stroke="url(#archGrad)" stroke-width="1.2" opacity=".85"/>
          <path d="M100 52c-28 0-44 26-44 58v144h88V110c0-32-16-58-44-58z" fill="none" stroke="url(#archGrad)" stroke-width="1" opacity=".65"/>
          <circle cx="100" cy="150" r="5" fill="url(#archGrad)" opacity=".6"/>
        </svg>
        <div class="hero-inner">
          <div class="hero-eyebrow">${greeting()} — آية اليوم</div>
          <div class="ayah">${verse ? esc(verse.t) : '﴿ وَقُل رَّبِّ زِدْنِي عِلْمًا ﴾'}</div>
          <div class="ayah-src">${meta ? `سورة ${esc(meta.name)} • آية ${fmtNum(verse.n)}` : ''}</div>
          <div class="hero-cta">
            <a class="btn gold" href="#/surah/${sNo}"><svg><use href="#i-quran"/></svg> اقرأ السورة</a>
            <a class="btn ghost" href="#/adhkar"><svg><use href="#i-adhkar"/></svg> أذكار اليوم</a>
          </div>
        </div>
      </div>

      ${prayerCard}

      ${last && last.surah ? `
      <div class="sec-head"><h2>أكمل من حيث توقفت</h2><span class="hint">${esc(last.reciterName || '')}</span></div>
      <button class="row last-card" id="resumeBtn">
        <span class="row-num"><span>${fmtNum(last.surah)}</span></span>
        <span class="row-main"><strong>سورة ${esc((quranIndex[last.surah - 1] || {}).name || '')}</strong>
          <small>اضغط للمتابعة</small></span>
        <span class="row-side"><span class="pill">تشغيل</span></span>
      </button>` : ''}

      <div class="sec-head"><h2>قصص الأنبياء</h2><span class="hint">من القرآن والسنة</span></div>
      <a class="row" href="#/prophets">
        <span class="row-num"><svg style="width:16px;height:16px"><use href="#i-hadith"/></svg></span>
        <span class="row-main"><strong>قصص الأنبياء</strong><small>قصص قصيرة بمصادرها — تُقرأ في دقيقة</small></span>
        <span class="row-side"><svg style="width:16px;height:16px;color:var(--muted-2)"><use href="#i-chevron"/></svg></span>
      </a>

      <div class="sec-head"><h2>ابدأ من هنا</h2><span class="hint">يعمل بدون إنترنت</span></div>
      <div class="tiles stagger">
        <a class="tile" href="#/quran">
          <span class="tile-ico"><svg><use href="#i-quran"/></svg></span>
          <strong>القرآن الكريم</strong>
          <small>١١٤ سورة • كل المشايخ</small>
        </a>
        <a class="tile" href="#/hadith">
          <span class="tile-ico"><svg><use href="#i-hadith"/></svg></span>
          <strong>الأحاديث الصحيحة</strong>
          <small>${fmtNum(totalHadith)} حديث • ${fmtNum(hadithManifest.length)} كتب</small>
        </a>
        <a class="tile" href="#/adhkar">
          <span class="tile-ico"><svg><use href="#i-adhkar"/></svg></span>
          <strong>الأذكار</strong>
          <small>${fmtNum(adhkarData.length)} بابًا من حصن المسلم</small>
        </a>
        <a class="tile" href="#/prayer">
          <span class="tile-ico"><svg><use href="#i-moon"/></svg></span>
          <strong>مواقيت الصلاة</strong>
          <small>والقبلة والتاريخ الهجري</small>
        </a>
        <a class="tile" href="#/istighfar">
          <span class="tile-ico"><svg><use href="#i-adhkar"/></svg></span>
          <strong>الاستغفار</strong>
          <small>عدّادك اليومي والإجمالي</small>
        </a>
        <a class="tile" href="#/downloads">
          <span class="tile-ico"><svg><use href="#i-download"/></svg></span>
          <strong>التحميلات</strong>
          <small>${fmtNum(store.getDownloads().length)} سورة محفوظة</small>
        </a>
      </div>

      <a class="row" href="#/search" style="margin-top:12px">
        <span class="row-num"><svg style="width:16px;height:16px"><use href="#i-search"/></svg></span>
        <span class="row-main"><strong>ابحث في القرآن</strong><small>كل آية في المصحف — ٦٢٣٦ آية</small></span>
        <span class="row-side"><svg style="width:16px;height:16px;color:var(--muted-2)"><use href="#i-chevron"/></svg></span>
      </a>

      <div class="sec-head"><h2>القارئ الحالي</h2><span class="hint">${fmtNum(player.reciters().length)} رواية</span></div>
      <button class="row" id="reciterRow">
        <span class="row-num"><svg style="width:16px;height:16px"><use href="#i-mic"/></svg></span>
        <span class="row-main"><strong>${esc(rec ? rec.name : '')}</strong><small>${esc(rec ? rec.style : '')}</small></span>
        <span class="row-side"><span class="pill">تغيير</span></span>
      </button>

      <div class="sec-head"><h2>أذكار سريعة</h2></div>
      <div class="filters" id="quickAdhkar">
        ${['أذكار الصباح والمساء', 'أذكار النوم', 'أذكار الاستيقاظ من النوم', 'أذكار بعد السلام من الصلاة']
          .map((name) => {
            const cat = adhkarData.find((c) => c.name === name);
            return cat ? `<a class="fchip" href="#/adhkar/${cat.id}">${esc(name)}</a>` : '';
          }).join('')}
      </div>

      <p class="note">المصادر: نص القرآن برواية حفص عن عاصم (رسم عثماني) من مشروع التنزيل، والتلاوات من mp3quran.net، والأحاديث من مجموعات سنّة.كوم المصنّفة، والأذكار من حصن المسلم. التفاصيل في الإعدادات.</p>
    </div>`);

  const resume = document.getElementById('resumeBtn');
  if (resume) resume.addEventListener('click', () => {
    player.play(last.surah, { startAt: last.time || 0 }).catch(() => toast('تعذر التشغيل — تحقق من الاتصال'));
  });
  document.getElementById('reciterRow').addEventListener('click', () => openReciterSheet(() => renderHome()));
}

/* ---------------- quran ---------------- */
export function renderQuran() {
  const rec = player.reciter();
  mount(`
    <div class="page">
      <div class="page-head"><div><h2>القرآن الكريم</h2><p>١١٤ سورة • حفص عن عاصم</p></div></div>
      <button class="row" id="reciterRow" style="margin-bottom:12px">
        <span class="row-num"><svg style="width:16px;height:16px"><use href="#i-mic"/></svg></span>
        <span class="row-main"><strong>${esc(rec ? rec.name : '')}</strong><small>${esc(rec ? rec.style : '')}</small></span>
        <span class="row-side"><span class="pill">تغيير القارئ</span></span>
      </button>
      <button class="btn ghost" id="dlAll" style="width:100%;margin-bottom:10px"><svg><use href="#i-download"/></svg><span>تحميل كل السور للقارئ الحالي</span></button>
      <div class="search-field"><svg><use href="#i-search"/></svg>
        <input id="surahSearch" type="search" placeholder="ابحث باسم السورة أو رقمها" autocomplete="off"></div>
      <a class="btn ghost" href="#/search" style="width:100%;margin-top:10px;justify-content:center"><svg><use href="#i-search"/></svg> بحث في كل آيات القرآن</a>
      <div class="filters" style="margin-top:10px">
        <button class="fchip on" data-f="all">الكل</button>
        <button class="fchip" data-f="makkah">مكية</button>
        <button class="fchip" data-f="madinah">مدنية</button>
      </div>
      <div class="list" id="surahList" style="margin-top:12px">${skeletonRows(8)}</div>
    </div>`);

  document.getElementById('reciterRow').addEventListener('click', () => openReciterSheet(() => renderQuran()));

  let cancelAll = false;
  const dlAll = document.getElementById('dlAll');
  dlAll.addEventListener('click', async () => {
    const label = dlAll.querySelector('span');
    if (dlAll.dataset.busy === '1') { cancelAll = true; label.textContent = 'جارٍ الإيقاف…'; return; }
    if (!isOnline()) { toast('لا يوجد اتصال — التحميل يحتاج إنترنت'); return; }
    if (!window.confirm('سيتم تحميل ١١٤ سورة للقارئ الحالي على الجهاز. قد تحتاج مساحة أكبر من جيجابايت. نكمل؟')) return;
    dlAll.dataset.busy = '1';
    cancelAll = false;
    let done = 0;
    for (let n = 1; n <= 114 && !cancelAll; n++) {
      label.textContent = `تحميل ${n} من ١١٤ — ${done} تم`;
      try { await player.download(n); done++; } catch (e) { /* skip this surah, keep going */ }
    }
    dlAll.dataset.busy = '';
    label.textContent = cancelAll ? `تم إيقاف التحميل بعد ${done} سورة` : `تم تحميل ${done} سورة`;
    toast(cancelAll ? 'تم الإيقاف' : 'تم تحميل كل السور');
    paintDownloads();
  });

  const list = document.getElementById('surahList');
  const search = document.getElementById('surahSearch');
  let filter = 'all';
  let query = '';

  const draw = () => {
    const q = query.trim();
    const rows = quranIndex.filter((s) => {
      if (filter !== 'all' && s.rev !== filter) return false;
      if (!q) return true;
      return s.name.includes(q) || String(s.n) === q || String(s.n) === q.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
    });
    list.innerHTML = rows.map((s) => `
      <div class="row" data-n="${s.n}">
        <span class="row-num"><span>${fmtNum(s.n)}</span></span>
        <a class="row-main" href="#/surah/${s.n}" style="display:block">
          <strong>${esc(s.name)}</strong>
          <small>${s.rev === 'makkah' ? 'مكية' : 'مدنية'} • ${fmtNum(s.count)} آية</small>
        </a>
        <span class="row-side">
          <button class="dl-chip" data-dl="${s.n}" aria-label="تحميل"><svg><use href="#i-download"/></svg><span class="ring"></span></button>
        </span>
      </div>`).join('') || '<div class="empty">لا توجد سورة بهذا الاسم</div>';
    paintDownloads();
  };

  search.addEventListener('input', (e) => { query = e.target.value; draw(); });
  document.querySelectorAll('.fchip[data-f]').forEach((chip) => chip.addEventListener('click', () => {
    document.querySelectorAll('.fchip[data-f]').forEach((c) => c.classList.remove('on'));
    chip.classList.add('on');
    filter = chip.dataset.f;
    draw();
  }));
  list.addEventListener('click', (e) => {
    const dl = e.target.closest('[data-dl]');
    if (dl) { e.preventDefault(); startDownload(Number(dl.dataset.dl), dl); }
  });
  draw();
}

async function paintDownloads() {
  const rec = player.reciter();
  if (!rec) return;
  document.querySelectorAll('[data-dl]').forEach(async (chip) => {
    const n = Number(chip.dataset.dl);
    const url = data.surahAudioUrl(rec, n);
    const st = player.dlState(url);
    if (st && st.state === 'busy') {
      chip.dataset.state = 'busy';
      chip.style.setProperty('--p', Math.round((st.progress || 0) * 100));
      return;
    }
    const done = await player.isDownloaded(url);
    chip.dataset.state = done ? 'done' : 'idle';
    chip.querySelector('use').setAttribute('href', done ? '#i-check' : '#i-download');
  });
}

async function startDownload(n, chip) {
  const rec = player.reciter();
  if (!isOnline()) { toast('لا يوجد اتصال — التحميل يحتاج إنترنت'); return; }
  const url = data.surahAudioUrl(rec, n);
  if (await player.isDownloaded(url)) {
    toast('السورة محفوظة بالفعل — اضغط مطولًا لحذفها');
    return;
  }
  toast('جارٍ التحميل…');
  try {
    await player.download(n);
    toast('تم حفظ السورة للاستخدام بدون إنترنت');
    paintDownloads();
  } catch (e) {
    toast('تعذر التحميل — حاول مرة أخرى');
  }
}

/* ---------------- surah reader ---------------- */
export async function renderSurah(n) {
  const meta = surahMeta(n);
  mount(`<div class="page"><div class="skeleton-wrap">${skeletonRows(6)}</div></div>`);
  let surah;
  try { surah = await data.getSurah(n); }
  catch (e) {
    mount(`<div class="page"><div class="empty">تعذر تحميل السورة. ${isOnline() ? 'حاول مرة أخرى.' : 'أنت بدون اتصال وهذه السورة غير محفوظة.'}</div></div>`);
    return;
  }
  const rec = player.reciter();
  const url = data.surahAudioUrl(rec, n);
  const downloaded = await player.isDownloaded(url);

  mount(`
    <div class="page">
      <div class="reader-head">
        <a class="back floating" href="#/quran" aria-label="رجوع"><svg><use href="#i-back"/></svg></a>
        <div class="surah-title">سورة ${esc(meta.name)}</div>
        <div class="surah-sub">${meta.rev === 'makkah' ? 'مكية' : 'مدنية'} • ترتيبها ${fmtNum(meta.n)} • ${fmtNum(meta.count)} آية</div>
        ${meta.bismillah ? '<div class="bism">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>' : ''}
        <div class="reader-actions">
          <button class="btn gold" id="playSurah"><svg><use href="#i-play"/></svg> تشغيل</button>
          <button class="btn ghost" id="dlSurah" data-state="${downloaded ? 'done' : 'idle'}">
            <svg><use href="${downloaded ? '#i-check' : '#i-download'}"/></svg>
            <span>${downloaded ? 'محفوظة' : 'تحميل'}</span>
          </button>
          <button class="btn ghost" id="pickReciter"><svg><use href="#i-mic"/></svg> ${esc(rec ? rec.name : '')}</button>
        </div>
        <div class="reader-extras">
          <button class="fchip" id="repeatBtn">تكرار السورة</button>
          <button class="fchip" id="learnMode">وضع التعلّم</button>
          <button class="fchip" id="sleepBtn">مؤقت النوم</button>
          <span class="fchip sleep-state" id="sleepState" hidden></span>
        </div>
      </div>
      <p class="note" id="esSourceNote" hidden style="margin:0 0 10px">Traducción al español: Noor International Center — vía quran.com.</p>
      <div id="ayahs" class="stagger">
        ${surah.ayahs.map((a) => ayahCard(n, a)).join('')}
      </div>
    </div>`);

  const paintPlay = () => {
    const btn = document.getElementById('playSurah');
    if (!btn) return;
    const playing = !!(player.state.playing && Number(player.state.surah) === n);
    btn.innerHTML = playing
      ? '<svg style="width:18px;height:18px"><use href="#i-pause"/></svg> إيقاف'
      : '<svg style="width:18px;height:18px"><use href="#i-play"/></svg> تشغيل';
    btn.dataset.playing = playing ? '1' : '';
  };
  paintPlay();
  if (window.__jannatiPaintPlayOff) { try { window.__jannatiPaintPlayOff(); } catch (e) { /* ignore */ } }
  window.__jannatiPaintPlayOff = player.on('change', paintPlay);
  document.getElementById('playSurah').addEventListener('click', () => {
    const playing = !!(player.state.playing && Number(player.state.surah) === n);
    if (playing) { player.pause(); paintPlay(); toast('تم إيقاف التلاوة', 1200); return; }
    player.play(n).then(paintPlay).catch(() => toast('تعذر التشغيل — تحقق من الاتصال أو حمّل السورة'));
  });
  document.getElementById('pickReciter').addEventListener('click', () => openReciterSheet(() => renderSurah(n)));
  document.getElementById('dlSurah').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    if (btn.dataset.state === 'done') { toast('محفوظة على جهازك — تعمل بدون إنترنت'); return; }
    if (!isOnline()) { toast('لا يوجد اتصال — التحميل يحتاج إنترنت'); return; }
    toast('جارٍ التحميل… قد يستغرق دقيقة');
    try {
      await player.download(n);
      btn.dataset.state = 'done';
      btn.querySelector('use').setAttribute('href', '#i-check');
      btn.querySelector('span').textContent = 'محفوظة';
      toast('تم حفظ السورة');
    } catch (err) { toast('تعذر التحميل — حاول مرة أخرى'); }
  });

  // وضع التعلّم: صوت آية بآية مع تظليل الآية الحالية
  let learnAudio = null;
  let learnList = null;
  let learnTimer = null;
  const setLearnUI = (on) => {
    const b = document.getElementById('learnMode');
    if (!b) return;
    b.classList.toggle('on', on);
    b.innerHTML = on
      ? '<svg style="width:14px;height:14px"><use href="#i-pause"/></svg> إيقاف التعلّم'
      : '<svg style="width:14px;height:14px"><use href="#i-play"/></svg> وضع التعلّم';
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  };
  const stopLearn = () => {
    if (learnAudio) { try { learnAudio.pause(); learnAudio.currentTime = 0; } catch (e) { /* ignore */ } learnAudio = null; }
    if (learnTimer) { clearTimeout(learnTimer); learnTimer = null; }
    document.querySelectorAll('.ayah-card.playing').forEach((c) => c.classList.remove('playing'));
    setLearnUI(false);
  };
  window.__jannatiStopLearn = stopLearn;
  const playAyahAt = (i) => {
    if (!learnList || i >= learnList.length) { stopLearn(); return; }
    document.querySelectorAll('.ayah-card.playing').forEach((c) => c.classList.remove('playing'));
    const card = document.querySelectorAll('.ayah-card')[i];
    if (card) { card.classList.add('playing'); card.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    learnAudio = new Audio(learnList[i]);
    track(learnAudio, 'learn');
    learnAudio.onended = () => { learnTimer = setTimeout(() => playAyahAt(i + 1), 350); };
    learnAudio.onerror = () => stopLearn();
    learnAudio.play().catch(() => stopLearn());
  };
  const learnBtn = document.getElementById('learnMode');
  if (learnBtn) learnBtn.addEventListener('click', async () => {
    if (learnAudio) { stopLearn(); toast('تم الإيقاف', 1200); return; }
    if (!learnList) {
      toast('جارٍ تجهيز صوت الآيات…', 1500);
      try { learnList = await data.getAyahAudio(n); } catch (e) { toast('تعذر تحميل صوت الآيات — تحقق من الاتصال'); return; }
    }
    setLearnUI(true);
    playAyahAt(0);
  });

  if (lang === 'es') fillSpanish(n);

  document.getElementById('ayahs').addEventListener('click', async (e) => {
    const markBtn = e.target.closest('[data-mark]');
    if (markBtn) {
      const on = store.toggleAyahMark(markBtn.dataset.mark);
      markBtn.classList.toggle('on', on);
      haptic();
      toast(on ? 'تمت الإشارة إلى الآية' : 'تم إلغاء الإشارة', 1400);
      return;
    }
    const edBtn = e.target.closest('[data-ed]');
    if (edBtn) {
      const card = edBtn.closest('.ayah-card');
      store.setSettings({ tafsir: edBtn.dataset.ed });
      await fillTafsir(card, card.dataset.ref, edBtn.dataset.ed);
      return;
    }
    const tafBtn = e.target.closest('[data-taf]');
    if (tafBtn) {
      const card = tafBtn.closest('.ayah-card');
      const panel = card.querySelector('.tafsir-panel');
      const ed = store.getSettings().tafsir || 'muyassar';
      if (!panel.hidden && panel.dataset.ed === ed) { panel.hidden = true; return; }
      panel.hidden = false;
      await fillTafsir(card, tafBtn.dataset.taf, ed);
      return;
    }
    const shBtn = e.target.closest('[data-share]');
    if (shBtn) {
      const [, aNo] = shBtn.dataset.share.split(':').map(Number);
      const ayah = surah.ayahs.find((x) => x.n === aNo);
      try {
        const res = await shareAyah({ text: ayah.t, surahName: meta.name, surahNo: n, ayahNo: aNo });
        toast(res === 'shared' ? 'تم فتح المشاركة' : res === 'cancelled' ? 'أُلغيت المشاركة' : 'تم حفظ الصورة', 1600);
      } catch (err) { toast('تعذر إنشاء الصورة'); }
      return;
    }
  });

  const jumpTo = (() => { try { return new URLSearchParams((location.hash.split('?')[1] || '')).get('a'); } catch (e) { return null; } })();
  if (jumpTo) {
    const target = document.getElementById(`ayah-${jumpTo}`);
    if (target) setTimeout(() => { target.scrollIntoView({ behavior: 'smooth', block: 'center' }); target.classList.add('hit'); }, 160);
  }

  const repeatBtn = document.getElementById('repeatBtn');
  repeatBtn.classList.toggle('on', player.state.repeat);
  repeatBtn.addEventListener('click', () => {
    const on = player.setRepeat(!player.state.repeat);
    repeatBtn.classList.toggle('on', on);
    toast(on ? 'تكرار السورة مُفعّل' : 'تم إيقاف التكرار', 1400);
  });
  const sleepBtn = document.getElementById('sleepBtn');
  const sleepState = document.getElementById('sleepState');
  sleepBtn.addEventListener('click', () => {
    const cur = sleepState.dataset.min ? Number(sleepState.dataset.min) : 0;
    const next = cur === 0 ? 15 : cur === 15 ? 30 : cur === 30 ? 60 : 0;
    player.sleepTimer(next);
    sleepState.dataset.min = String(next);
    if (next) { sleepState.hidden = false; sleepState.textContent = `النوم بعد ${next} دقيقة`; }
    else { sleepState.hidden = true; sleepState.textContent = ''; }
    toast(next ? `سيتوقف التشغيل بعد ${next} دقيقة` : 'تم إلغاء مؤقت النوم', 1500);
  });
}

async function fillSpanish(n) {
  const note = document.getElementById('esSourceNote');
  let rows;
  try { rows = await data.getSpanish(n); } catch (e) { return; }
  const cards = document.querySelectorAll('.ayah-card');
  cards.forEach((card, i) => {
    const txt = rows[i];
    if (!txt) return;
    const div = document.createElement('div');
    div.className = 'ayah-es';
    div.textContent = txt;
    const t = card.querySelector('.ayah-text');
    if (t) t.insertAdjacentElement('afterend', div);
  });
  if (note) note.hidden = false;
}

function ayahCard(surahNo, a) {
  const ref = `${surahNo}:${a.n}`;
  const marked = store.isAyahMarked(ref);
  return `<div class="ayah-card" id="ayah-${a.n}" data-ref="${ref}">
    <div class="ayah-text">${esc(a.t)}</div>
    <div class="ayah-foot">
      <span class="ayah-num">${fmtNum(a.n)}${a.s ? ' <span class="sajda">سجدة</span>' : ''}</span>
      <span class="ayah-tools">
        <button data-taf="${ref}" aria-label="تفسير الآية"><svg><use href="#i-hadith"/></svg></button>
        <button data-share="${ref}" aria-label="مشاركة الآية"><svg><use href="#i-share"/></svg></button>
        <button data-mark="${ref}" class="${marked ? 'on' : ''}" aria-label="إشارة"><svg><use href="#i-bookmark"/></svg></button>
      </span>
    </div>
    <div class="tafsir-panel" hidden>
      <div class="tafsir-editions">
        <button class="fchip" data-ed="muyassar">الميسر</button>
        <button class="fchip" data-ed="ibnkathir">ابن كثير</button>
      </div>
      <div class="tafsir-body"></div>
    </div>
  </div>`;
}

async function fillTafsir(card, ref, ed) {
  const [sNo, aNo] = ref.split(':').map(Number);
  const panel = card.querySelector('.tafsir-panel');
  const body = panel.querySelector('.tafsir-body');
  panel.dataset.ed = ed;
  panel.querySelectorAll('[data-ed]').forEach((b) => b.classList.toggle('on', b.dataset.ed === ed));
  body.innerHTML = '<div class="skel" style="height:64px"></div>';
  try {
    const t = await data.getTafsir(sNo, ed);
    const txt = (t.ayahs && t.ayahs[String(aNo)]) || '';
    body.innerHTML = txt
      ? `<p class="tafsir-text">${esc(txt)}</p><p class="tafsir-src">${ed === 'muyassar' ? 'تفسير الميسر' : 'تفسير ابن كثير'}</p>`
      : '<p class="note">لا يوجد نص تفسير لهذه الآية في هذا المصدر.</p>';
  } catch (e) {
    body.innerHTML = '<p class="note">تعذر تحميل التفسير — يحتاج اتصالًا في أول مرة فقط.</p>';
  }
}

/* ---------------- hadith ---------------- */
export function renderHadithBooks() {
  mount(`
    <div class="page">
      <div class="page-head"><div><h2>الأحاديث الصحيحة</h2>
        <p>${fmtNum(hadithManifest.reduce((a, b) => a + b.kept, 0))} حديثًا • ${fmtNum(hadithManifest.length)} كتب</p></div></div>
      <div class="list">
        ${hadithManifest.map((b) => `
          <a class="row" href="#/hadith/${b.id}">
            <span class="row-num"><span>${fmtNum(b.kept)}</span></span>
            <span class="row-main"><strong>${esc(b.title)}</strong>
              <small>${esc(b.author)}</small>
              <small class="book-note">${b.mode === 'all' ? 'الكتاب كامل' : `المعروض: ${fmtNum(b.kept)} صحيحًا من ${fmtNum(b.published)}`}</small></span>
            <span class="row-side"><svg style="width:16px;height:16px;color:var(--muted-2)"><use href="#i-chevron"/></svg></span>
          </a>`).join('')}
      </div>
      <p class="note">الصحيحان كاملان بكل أحاديثهما. والسنن والموطأ مقتصرة على ما حكم المصدر بصحته (صحيح، صحيح الإسناد، حسن صحيح، متفق عليه)، وكل حديث يظهر بحكمه.</p>
    </div>`);
}

export async function renderHadithChapters(bookId) {
  const book = hadithManifest.find((b) => b.id === bookId);
  if (!book) { mount('<div class="page"><div class="empty">الكتاب غير موجود</div></div>'); return; }
  if (book.chapters.length === 1) { renderHadithChapter(bookId, book.chapters[0].file); return; }
  mount(`
    <div class="page">
      <div class="page-head">
        <a class="back" href="#/hadith"><svg><use href="#i-back"/></svg></a>
        <div><h2>${esc(book.title)}</h2><p>${fmtNum(book.chapters.length)} بابًا • ${fmtNum(book.kept)} حديثًا</p></div>
      </div>
      <div class="list">
        ${book.chapters.map((c) => `
          <a class="row" href="#/hadith/${bookId}/${c.file.replace('.json', '')}">
            <span class="row-num"><span>${fmtNum(c.id)}</span></span>
            <span class="row-main"><strong>${esc(c.name)}</strong><small>${fmtNum(c.count)} حديثًا</small></span>
            <span class="row-side"><svg style="width:16px;height:16px;color:var(--muted-2)"><use href="#i-chevron"/></svg></span>
          </a>`).join('')}
      </div>
    </div>`);
}

export async function renderHadithChapter(bookId, sec) {
  const book = hadithManifest.find((b) => b.id === bookId);
  const chapter = book && book.chapters.find((c) => c.file.replace('.json', '') === sec || c.file === sec);
  const file = chapter ? chapter.file : `${sec}.json`;
  mount(`
    <div class="page">
      <div class="page-head">
        <a class="back" href="#/hadith/${bookId}"><svg><use href="#i-back"/></svg></a>
        <div><h2>${esc(book ? book.title : '')}</h2><p>${esc(chapter ? chapter.name : '')}</p></div>
      </div>
      <p class="note" id="esNoTr" hidden>لا تتوفر ترجمة إسبانية معتمدة لهذا النص.</p>
      <div id="hadithList">${skeletonRows(5)}</div>
    </div>`);
  let list;
  try { list = await data.getChapter(bookId, file); }
  catch (e) {
    document.getElementById('hadithList').innerHTML = `<div class="empty">تعذر تحميل الباب. ${isOnline() ? 'حاول مرة أخرى.' : 'هذا الباب غير محفوظ بعد.'}</div>`;
    return;
  }
  const wrap = document.getElementById('hadithList');
  let shown = 0;
  const PAGE = 25;
  const draw = () => {
    const next = list.slice(shown, shown + PAGE);
    shown += next.length;
    const html = next.map((h) => `
      <div class="hadith-card">
        <div class="hadith-top">
          <span class="hadith-no">حديث ${fmtNum(h.n)}</span>
          ${h.g ? `<span class="grade ${h.g === 'حسن' ? 'hasan' : ''}">${esc(h.g)}</span>` : ''}
        </div>
        <div class="hadith-text">${esc(h.t)}</div>
      </div>`).join('');
    const more = shown < list.length
      ? `<button class="load-more" id="loadMore">المزيد (${fmtNum(list.length - shown)} متبقٍ)</button>` : '';
    if (shown === next.length) wrap.innerHTML = html + more;
    else {
      const btn = document.getElementById('loadMore');
      if (btn) btn.remove();
      wrap.insertAdjacentHTML('beforeend', html + more);
    }
    const btn = document.getElementById('loadMore');
    if (btn) btn.addEventListener('click', draw);
  };
  draw();
}

/* ---------------- adhkar ---------------- */
export function renderAdhkar() {
  mount(`
    <div class="page">
      <div class="page-head"><div><h2>الأذكار</h2><p>من حصن المسلم • ${fmtNum(adhkarData.length)} بابًا</p></div></div>
      <div class="list">
        ${adhkarData.map((c) => `
          <a class="row" href="#/adhkar/${c.id}">
            <span class="row-num"><svg style="width:16px;height:16px"><use href="#i-adhkar"/></svg></span>
            <span class="row-main"><strong>${esc(c.name)}</strong><small>${fmtNum(c.items.length)} ذكر</small></span>
            <span class="row-side"><svg style="width:16px;height:16px;color:var(--muted-2)"><use href="#i-chevron"/></svg></span>
          </a>`).join('')}
      </div>
    </div>`);
}

export function renderAdhkarCat(id) {
  const cat = adhkarData.find((c) => String(c.id) === String(id));
  if (!cat) { mount('<div class="page"><div class="empty">الباب غير موجود</div></div>'); return; }
  const counts = store.getDhikr()[cat.id] || {};
  mount(`
    <div class="page">
      <div class="page-head">
        <a class="back" href="#/adhkar"><svg><use href="#i-back"/></svg></a>
        <div><h2>${esc(cat.name)}</h2><p>${fmtNum(cat.items.length)} ذكر</p></div>
      </div>
      <p class="note" id="esNoTr" hidden>لا تتوفر ترجمة إسبانية معتمدة لهذا النص.</p>
      <div id="dhikrList">
        ${cat.items.map((it, i) => {
          const done = (counts[i] || 0) >= it.c;
          return `<div class="dhikr">
            <div class="dhikr-text">${esc(it.t)}</div>
            <div class="dhikr-foot">
              <span class="dhikr-ref">${esc(it.r || '')}</span>
              <button class="counter ${done ? 'done' : ''}" data-i="${i}" data-need="${it.c}">
                <b>${fmtNum(Math.min(counts[i] || 0, it.c))}</b> / ${fmtNum(it.c)}
              </button>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>`);

  document.getElementById('dhikrList').addEventListener('click', (e) => {
    const btn = e.target.closest('.counter');
    if (!btn) return;
    const i = Number(btn.dataset.i);
    const need = Number(btn.dataset.need);
    const all = store.getDhikr();
    const catCounts = all[cat.id] || {};
    const cur = (catCounts[i] || 0) + 1;
    catCounts[i] = cur > need ? 0 : cur;
    all[cat.id] = catCounts;
    store.setDhikr(all);
    haptic();
    btn.querySelector('b').textContent = fmtNum(Math.min(cur, need));
    btn.classList.toggle('done', cur >= need);
    if (cur === need) toast('تم بحمد الله', 1200);
  });
}

/* ---------------- downloads ---------------- */
export async function renderDownloads() {
  await player.refreshDownloads();
  const list = store.getDownloads().filter((d) => d.surah);
  const total = list.reduce((a, b) => a + (b.size || 0), 0);
  const est = await player.storage();
  mount(`
    <div class="page">
      <div class="page-head">
        <a class="back" href="#/"><svg><use href="#i-back"/></svg></a>
        <div><h2>التحميلات</h2><p>${fmtNum(list.length)} سورة • ${fmtBytes(total)}</p></div>
      </div>
      ${est ? `<div class="card pad">
        <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted)">
          <span>المستخدم على الجهاز</span><span>${fmtBytes(est.usage)} / ${fmtBytes(est.quota)}</span>
        </div>
        <div class="bar"><i style="width:${Math.min(100, (est.usage / Math.max(1, est.quota)) * 100).toFixed(1)}%"></i></div>
      </div>` : ''}
      <div class="list" style="margin-top:14px">
        ${list.length ? list.map((d) => `
          <div class="row">
            <span class="row-num"><span>${fmtNum(d.surah)}</span></span>
            <span class="row-main"><strong>سورة ${esc((quranIndex[d.surah - 1] || {}).name || '')}</strong>
              <small>${esc(d.reciterName || '')} • ${fmtBytes(d.size)}</small></span>
            <span class="row-side">
              <button class="dl-chip" data-del="${esc(d.url)}" aria-label="حذف"><svg><use href="#i-trash"/></svg></button>
            </span>
          </div>`).join('') : '<div class="empty">لا توجد سور محفوظة بعد.<br>افتح أي سورة واضغط «تحميل» لتشتغل بدون إنترنت.</div>'}
      </div>
      ${list.length ? '<button class="load-more" id="clearAll" style="margin-top:16px;color:var(--danger);border-color:rgba(224,131,111,.3)">حذف كل التحميلات</button>' : ''}
    </div>`);

  document.getElementById('view').addEventListener('click', async (e) => {
    const del = e.target.closest('[data-del]');
    if (del) {
      await player.removeDownload(del.dataset.del);
      toast('تم حذف السورة');
      renderDownloads();
    }
  });
  const clear = document.getElementById('clearAll');
  if (clear) clear.addEventListener('click', async () => {
    await player.clearDownloads();
    toast('تم حذف كل التحميلات');
    renderDownloads();
  });
}

/* ---------------- settings ---------------- */
export async function renderSettings() {
  const s = store.getSettings();
  const rec = player.reciter();
  const est = await player.storage();
  mount(`
    <div class="page">
      <div class="page-head">
        <a class="back" href="#/"><svg><use href="#i-back"/></svg></a>
        <div><h2>الإعدادات</h2><p>جنتي — قرآن وأحاديث وأذكار</p></div>
      </div>

      <div class="sec-head"><h2>اللغة</h2><span class="hint">العربية / Español</span></div>
      <div class="filters" id="langRow">
        <button class="fchip ${lang === 'ar' ? 'on' : ''}" data-lang="ar">العربية</button>
        <button class="fchip ${lang === 'es' ? 'on' : ''}" data-lang="es">Español</button>
      </div>

      <div class="sec-head"><h2>القارئ</h2></div>
      <button class="row" id="reciterRow">
        <span class="row-num"><svg style="width:16px;height:16px"><use href="#i-mic"/></svg></span>
        <span class="row-main"><strong>${esc(rec ? rec.name : '')}</strong><small>${esc(rec ? rec.style : '')}</small></span>
        <span class="row-side"><span class="pill">تغيير</span></span>
      </button>

      <div class="sec-head"><h2>حجم خط المصحف</h2></div>
      <div class="filters" id="fontRow">
        <button class="fchip ${s.fontScale === 0.9 ? 'on' : ''}" data-fs="0.9">صغير</button>
        <button class="fchip ${s.fontScale === 1 ? 'on' : ''}" data-fs="1">عادي</button>
        <button class="fchip ${s.fontScale === 1.15 ? 'on' : ''}" data-fs="1.15">كبير</button>
      </div>

      <div class="sec-head"><h2>التطبيق على الشاشة</h2></div>
      <div class="card pad">
        <div style="font-size:12.5px;color:var(--muted);line-height:1.8">أضف «جنتي» إلى شاشة هاتفك ليفتح كتطبيق مستقل ويعمل بدون إنترنت.</div>
        <button class="btn gold" id="installBtn" style="margin-top:12px"><svg><use href="#i-download"/></svg> تثبيت التطبيق</button>
        <p class="note" id="installNote"></p>
      </div>

      <div class="sec-head"><h2>التفسير الافتراضي</h2></div>
      <div class="filters" id="tafsirRow">
        <button class="fchip ${(s.tafsir || 'muyassar') === 'muyassar' ? 'on' : ''}" data-taf="muyassar">الميسر</button>
        <button class="fchip ${s.tafsir === 'ibnkathir' ? 'on' : ''}" data-taf="ibnkathir">ابن كثير</button>
      </div>

      <div class="sec-head"><h2>التخزين</h2></div>
      <div class="card pad">
        <div style="display:flex;justify-content:space-between;font-size:12.5px">
          <span>محفوظ على الجهاز</span><b style="color:var(--gold-2)">${fmtBytes(est ? est.usage : 0)}</b>
        </div>
        ${est ? `<div class="bar"><i style="width:${Math.min(100, (est.usage / Math.max(1, est.quota)) * 100).toFixed(1)}%"></i></div>
        <p class="note">المتاح: ${fmtBytes(est.quota)}. كل سورة تُحمَّل مرة واحدة وتبقى على الجهاز.</p>` : ''}
      </div>

      <div class="sec-head"><h2>المصادر والرخص</h2></div>
      <div class="source-list">
        <a href="https://tanzil.net" target="_blank" rel="noopener"><b>نص القرآن — Tanzil</b><span>رسم عثماني</span></a>
        <a href="https://mp3quran.net" target="_blank" rel="noopener"><b>التلاوات — mp3quran.net</b><span>${fmtNum(player.reciters().length)} رواية</span></a>
        <a href="https://sunnah.com" target="_blank" rel="noopener"><b>الأحاديث — sunnah.com</b><span>عبر hadith-api</span></a>
        <a href="https://github.com/rn0x/Adhkar-json" target="_blank" rel="noopener"><b>الأذكار — حصن المسلم</b><span>Adhkar-json</span></a>
      </div>
      <p class="note">نص القرآن الكريم لا يُعدَّل، ويُعرض كما ورد من مشروع التنزيل. التلاوات ملك أصحابها وتُبثّ من خوادم mp3quran.net المجانية.</p>

      <div class="sec-head"><h2>الخصوصية</h2></div>
      <div class="card pad">
        <a class="row" href="#/privacy" style="margin:0">
          <span class="row-num"><svg style="width:16px;height:16px"><use href="#i-settings"/></svg></span>
          <span class="row-main"><strong>سياسة الخصوصية</strong><small>مفيش جمع بيانات — كل حاجة على جهازك</small></span>
          <span class="row-side"><svg style="width:16px;height:16px;color:var(--muted-2)"><use href="#i-chevron"/></svg></span>
        </a>
      </div>

      <div class="sec-head"><h2>عن التطبيق</h2></div>
      <div class="card pad">
        <div class="stat-grid">
          <div class="stat"><b>${fmtNum(114)}</b><span>سورة</span></div>
          <div class="stat"><b>${fmtNum(quranIndex.reduce((a, b) => a + b.count, 0))}</b><span>آية</span></div>
          <div class="stat"><b>${fmtNum(player.reciters().length)}</b><span>رواية كاملة</span></div>
          <div class="stat"><b>${fmtNum(hadithManifest.reduce((a, b) => a + b.kept, 0))}</b><span>حديث</span></div>
          <div class="stat"><b>${fmtNum(adhkarData.length)}</b><span>باب أذكار</span></div>
          <div class="stat"><b>${fmtNum(hadithManifest.reduce((a, b) => a + b.chapters.length, 0))}</b><span>باب حديث</span></div>
        </div>
        <p class="note">الإصدار ${APP_VERSION} — يعمل بدون إنترنت بعد تحميل السور. نصوص القرآن والأحاديث والأذكار كلها محفوظة داخل التطبيق.</p>
        <p class="note">جديد في 1.8: قصص الأنبياء الخمسة والعشرون بمصادرها، وسياسة خصوصية داخل التطبيق، وتحضير للنشر على Google Play.</p>
      </div>
    </div>`);

  document.getElementById('reciterRow').addEventListener('click', () => openReciterSheet(() => renderSettings()));
  const tafsirRow = document.getElementById('tafsirRow');
  if (tafsirRow) tafsirRow.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-taf]');
    if (!chip) return;
    store.setSettings({ tafsir: chip.dataset.taf });
    document.querySelectorAll('#tafsirRow .fchip').forEach((c) => c.classList.toggle('on', c === chip));
    toast('تم اختيار التفسير الافتراضي', 1300);
  });

  const installBtn = document.getElementById('installBtn');
  const installNote = document.getElementById('installNote');
  installBtn.addEventListener('click', async () => {
    const evt = window.__jannatiInstall;
    if (evt) {
      evt.prompt();
      const res = await evt.userChoice.catch(() => null);
      window.__jannatiInstall = null;
      installNote.textContent = res && res.outcome === 'accepted' ? 'تم التثبيت.' : 'لم يكتمل التثبيت.';
    } else {
      installNote.textContent = 'من قائمة المتصفح اختر «إضافة إلى الشاشة الرئيسية» — التطبيق يثبّت نفسه من هناك.';
    }
  });
  document.getElementById('langRow').addEventListener('click', (e) => {
    const chip = e.target.closest('[data-lang]');
    if (!chip || chip.dataset.lang === lang) return;
    setLang(chip.dataset.lang);
    syncNative();
    toast(chip.dataset.lang === 'es' ? 'Idioma cambiado a español' : 'تم تغيير اللغة إلى العربية', 1600);
    if (window.__jannati && window.__jannati.rerender) window.__jannati.rerender();
  });
  document.getElementById('fontRow').addEventListener('click', (e) => {
    const chip = e.target.closest('[data-fs]');
    if (!chip) return;
    const scale = Number(chip.dataset.fs);
    store.setSettings({ fontScale: scale });
    document.documentElement.style.setProperty('--quran-size', `${(20.5 * scale).toFixed(1)}px`);
    document.querySelectorAll('#fontRow .fchip').forEach((c) => c.classList.toggle('on', c === chip));
    toast('تم تغيير حجم الخط', 1200);
  });
}


/* ---------------- search ---------------- */
export function renderPrivacy() {
  mount(`
    <div class="page">
      <div class="page-head"><div><h2>سياسة الخصوصية</h2><p>آخر تحديث: ${PRIVACY_UPDATED_AR}</p></div></div>
      <div class="card pad legal">
        ${privacyHtml()}
      </div>
      <div class="card pad" style="margin-top:14px">
        <button class="btn ghost" id="wipeAll" style="width:100%;justify-content:center">امسح كل بياناتي من الجهاز</button>
        <p class="note">بيمسح الإعدادات والمحفوظات وكل الملفات المؤقتة، وبعدها التطبيق يفتح من جديد.</p>
        <p class="note">النسخة المنشورة على الويب: <a href="${PRIVACY_URL}" target="_blank" rel="noopener">${PRIVACY_URL}</a></p>
      </div>
    </div>`);
  const btn = document.getElementById('wipeAll');
  if (btn) btn.addEventListener('click', async () => { await wipeAllData(); });
}

export async function renderSearch(q = '') {
  mount(`
    <div class="page">
      <div class="page-head">
        <a class="back" href="#/quran"><svg><use href="#i-back"/></svg></a>
        <div><h2>بحث في القرآن</h2><p>٦٢٣٦ آية — البحث يعمل بدون إنترنت</p></div>
      </div>
      <div class="search-field"><svg><use href="#i-search"/></svg>
        <input id="ayahQuery" type="search" placeholder="اكتب كلمة أو جزءًا من آية" autocomplete="off" value="${esc(q)}"></div>
      <div id="searchResults" class="list" style="margin-top:12px"></div>
    </div>`);

  const input = document.getElementById('ayahQuery');
  const box = document.getElementById('searchResults');
  let rows = null;
  let timer = null;

  const run = async (query) => {
    const qn = normalizeArabic(query);
    if (qn.length < 2) { box.innerHTML = '<div class="empty">اكتب حرفين على الأقل</div>'; return; }
    if (!rows) {
      box.innerHTML = skeletonRows(4);
      try { rows = await data.getSearchIndex(); } catch (e) { box.innerHTML = '<div class="empty">تعذر تحميل فهرس البحث</div>'; return; }
    }
    const hits = [];
    for (let i = 0; i < rows.length && hits.length < 80; i++) {
      const at = rows[i][2].indexOf(qn);
      if (at >= 0) hits.push([rows[i], at]);
    }
    box.innerHTML = hits.length ? hits.map(([r, at]) => {
      const [sNo, aNo, , orig] = r;
      const meta = surahMeta(sNo);
      return `<a class="row" href="#/surah/${sNo}?a=${aNo}">
        <span class="row-num"><span>${fmtNum(sNo)}</span></span>
        <span class="row-main"><strong>${esc(meta.name)} • آية ${fmtNum(aNo)}</strong>
          <small class="search-snippet">${esc(orig.slice(0, 140))}</small></span>
      </a>`;
    }).join('') : '<div class="empty">لا توجد آية بهذه الكلمات</div>';
    if (hits.length === 80) box.insertAdjacentHTML('beforeend', '<p class="note">تظهر أول ٨٠ نتيجة — جرّب كلمات أدق.</p>');
  };

  input.addEventListener('input', () => {
    clearTimeout(timer);
    const v = input.value;
    timer = setTimeout(() => run(v), 220);
  });
  if (q) run(q);
  else box.innerHTML = '<div class="empty">اكتب كلمة للبحث في كل آيات المصحف</div>';
}
