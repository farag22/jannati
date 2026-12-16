import { player } from './player.js';
import { esc, fmtNum } from './ui.js';

let pickHandler = null;

export function openReciterSheet(onPick) {
  const sheet = document.getElementById('reciterSheet');
  const backdrop = document.getElementById('sheetBackdrop');
  pickHandler = onPick || null;
  renderList('');
  sheet.hidden = false;
  backdrop.hidden = false;
  document.body.style.overflow = 'hidden';
  const input = document.getElementById('reciterSearch');
  input.value = '';
  setTimeout(() => input.focus({ preventScroll: true }), 120);
}

export function closeReciterSheet() {
  document.getElementById('reciterSheet').hidden = true;
  document.getElementById('sheetBackdrop').hidden = true;
  document.body.style.overflow = '';
}

function renderList(query) {
  const list = document.getElementById('reciterList');
  const current = player.reciter();
  const all = player.reciters();
  const q = query.trim();
  const pinnedIds = ['51-53', '112-112'];
  let items = all.slice();
  if (q) {
    items = items.filter((r) => (r.name + ' ' + r.style).includes(q));
  } else {
    const pinned = pinnedIds.map((id) => all.find((r) => r.id === id)).filter(Boolean);
    const rest = all.filter((r) => !pinnedIds.includes(r.id));
    items = pinned.concat(rest);
  }
  list.innerHTML = items.map((r) => `
    <button class="reciter ${current && current.id === r.id ? 'on' : ''}" data-id="${esc(r.id)}">
      <span class="reciter-av"><svg><use href="#i-mic"/></svg></span>
      <span class="reciter-main"><strong>${esc(r.name)}</strong><small>${esc(r.style)}</small></span>
      ${pinnedIds.includes(r.id) && !q ? '<span class="reciter-badge">مميز</span>' : ''}
    </button>`).join('') || '<div class="empty">لا يوجد قارئ بهذا الاسم</div>';

  list.querySelectorAll('.reciter').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      player.setReciter(id);
      const rec = player.reciter();
      if (pickHandler) pickHandler(rec);
      closeReciterSheet();
    });
  });
}

export function initSheet() {
  document.getElementById('sheetClose').addEventListener('click', closeReciterSheet);
  document.getElementById('sheetBackdrop').addEventListener('click', closeReciterSheet);
  document.getElementById('reciterSearch').addEventListener('input', (e) => renderList(e.target.value));
}
