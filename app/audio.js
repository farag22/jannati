// سجل مركزي لكل صوت في التطبيق + زر إيقاف ظاهر في كل الشاشات
const players = new Set();
let pill = null;
let timer = null;

function ensurePill() {
  if (pill) return pill;
  pill = document.createElement('button');
  pill.id = 'audioStop';
  pill.className = 'audio-stop';
  pill.type = 'button';
  pill.hidden = true;
  pill.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="5.6" width="3.6" height="12.8" rx="1.2" fill="currentColor"/><rect x="13.4" y="5.6" width="3.6" height="12.8" rx="1.2" fill="currentColor"/></svg><span>إيقاف الصوت</span>';
  pill.addEventListener('click', () => stopAll());
  document.body.appendChild(pill);
  return pill;
}

export function track(el, kind = '') {
  if (!el) return el;
  el.__audioKind = kind;
  players.add(el);
  if (!el.__audioHooked) {
    el.__audioHooked = true;
    const drop = () => { if (el.paused || el.ended) refresh(); };
    el.addEventListener('pause', () => { refresh(); });
    el.addEventListener('ended', () => { players.delete(el); refresh(); });
    el.addEventListener('play', refresh);
    el.addEventListener('error', drop);
  }
  refresh();
  return el;
}

export function untrack(el) { if (el) players.delete(el); refresh(); }

export function isPlaying() {
  for (const el of players) {
    try { if (!el.paused && !el.ended && el.currentTime >= 0) return true; } catch (e) { /* ignore */ }
  }
  return false;
}

export function stopAll() {
  let stopped = 0;
  for (const el of [...players]) {
    try {
      el.pause();
      el.currentTime = 0;
      stopped += 1;
    } catch (e) { /* ignore */ }
    players.delete(el);
  }
  try {
    if (window.JannatiNative && window.JannatiNative.stopAdhan) window.JannatiNative.stopAdhan();
  } catch (e) { /* ignore */ }
  try { if (window.__jannatiStopLearn) window.__jannatiStopLearn(); } catch (e) { /* ignore */ }
  try { if (window.__jannatiStopAdhan) window.__jannatiStopAdhan(); } catch (e) { /* ignore */ }
  try { document.querySelectorAll('.ayah-card.playing').forEach((c) => c.classList.remove('playing')); } catch (e) { /* ignore */ }
  refresh();
  return stopped;
}

function refresh() {
  const on = isPlaying();
  const p = ensurePill();
  if (p.hidden === on) p.hidden = !on;
  document.documentElement.classList.toggle('audio-on', on);
}

export function startWatcher() {
  if (timer) return;
  ensurePill();
  timer = setInterval(refresh, 800);
  refresh();
}
