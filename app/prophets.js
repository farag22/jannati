import { esc, fmtNum } from './ui.js';

let cache = null;
async function load() {
  if (cache) return cache;
  const res = await fetch('/data/prophets.json');
  cache = await res.json();
  return cache;
}

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const num = (n) => String(n).replace(/\d/g, (d) => AR_DIGITS[+d]);

function ayahBlock(ayat) {
  if (!ayat || !ayat.length) return '';
  const rows = ayat.map((a) => `
        <div class="pr-ayah">
          <p class="pr-ayah-text">${esc(a.t)}</p>
          <span class="pr-ref">${esc(a.sn)} ${num(a.a)}</span>
        </div>`).join('');
  return `<div class="pr-src"><div class="pr-src-head">من القرآن</div>${rows}</div>`;
}

function hadithBlock(list) {
  if (!list || !list.length) return '';
  const rows = list.map((h) => `
        <div class="pr-ayah">
          <p class="pr-ayah-text">${esc(h.text)}</p>
          <span class="pr-ref">${esc(h.ref)}</span>
        </div>`).join('');
  return `<div class="pr-src"><div class="pr-src-head">من السنة</div>${rows}</div>`;
}

export async function renderProphets(query = '') {
  const data = await load();
  const q = query.trim();
  const list = q
    ? data.stories.filter((s) => (s.name + ' ' + s.line + ' ' + s.parts.map((p) => p.text).join(' ')).includes(q))
    : data.stories;
  const cards = list.map((s) => `
      <a class="pr-card" href="#/prophets/${s.id}">
        <span class="pr-num">${num(s.order)}</span>
        <span class="pr-main">
          <strong>${esc(s.name)}</strong>
          <small>${esc(s.line)}</small>
          <span class="pr-meta">${num(s.parts.length)} أجزاء · ${num(s.ayahCount)} آية</span>
        </span>
      </a>`).join('');

  document.getElementById('view').innerHTML = `
    <div class="page pr-page">
      <div class="page-head"><div><h2>قصص الأنبياء</h2><p>${num(data.count)} نبيًّا — من القرآن والسنة الصحيحة فقط</p></div></div>
      <div class="pr-search">
        <input id="prSearch" type="search" placeholder="ابحث في القصص…" value="${esc(q)}" autocomplete="off">
      </div>
      <div class="pr-list">${cards || '<div class="empty">مفيش نتيجة للبحث ده.</div>'}</div>
      <p class="note">كل آية معروضة بنصها ورقمها من المصحف. ولو فيه تفصيلة اختلف فيها المفسرون، ذكرنا المشهور منها فقط.</p>
    </div>`;

  const input = document.getElementById('prSearch');
  input.addEventListener('input', () => {
    const v = input.value;
    clearTimeout(input._t);
    input._t = setTimeout(async () => {
      await renderProphets(v);
      const el = document.getElementById('prSearch');
      if (el) { el.focus(); el.setSelectionRange(v.length, v.length); }
    }, 220);
  });
}

export async function renderProphet(id) {
  const data = await load();
  const s = data.stories.find((x) => x.id === id);
  const view = document.getElementById('view');
  if (!s) {
    view.innerHTML = '<div class="page"><div class="empty">القصة غير موجودة.</div></div>';
    return;
  }
  const parts = s.parts.map((p, i) => `
      <article class="pr-part">
        <div class="pr-part-head"><span class="pr-part-no">${num(i + 1)}</span><h3>${esc(p.h)}</h3></div>
        <p class="pr-text">${esc(p.text)}</p>
        ${ayahBlock(p.ayat)}
        ${hadithBlock(p.hadith)}
      </article>`).join('');

  view.innerHTML = `
    <div class="page pr-page pr-read">
      <a class="pr-back" href="#/prophets">‹ كل القصص</a>
      <div class="pr-hero">
        <h2>${esc(s.name)}</h2>
        <p>${esc(s.line)}</p>
      </div>
      ${parts}
      <div class="pr-next">${nextPrev(data.stories, s)}</div>
    </div>`;
  window.scrollTo({ top: 0 });
}

function nextPrev(list, s) {
  const i = list.findIndex((x) => x.id === s.id);
  const prev = list[i - 1];
  const next = list[i + 1];
  return `${prev ? `<a class="pr-nav" href="#/prophets/${prev.id}">‹ ${esc(prev.name)}</a>` : '<span></span>'}${next ? `<a class="pr-nav" href="#/prophets/${next.id}">${esc(next.name)} ›</a>` : '<span></span>'}`;
}
