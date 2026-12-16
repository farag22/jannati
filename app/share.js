// Renders an ayah as a shareable card image.
const W = 1080;
const H = 1350;

function wrap(ctx, text, maxWidth) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = w; }
    else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function archPath(ctx, cx, top, w, h) {
  const r = w / 2;
  ctx.beginPath();
  ctx.moveTo(cx - r, top + h);
  ctx.lineTo(cx - r, top + r);
  ctx.arc(cx, top + r, r, Math.PI, 0, false);
  ctx.lineTo(cx + r, top + h);
  ctx.stroke();
}

export async function buildAyahCard({ text, surahName, surahNo, ayahNo }) {
  if (document.fonts && document.fonts.load) {
    try { await document.fonts.load('52px "Amiri Quran"'); await document.fonts.load('600 34px Cairo'); } catch (e) {}
  }
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0b2a23');
  bg.addColorStop(0.45, '#071b16');
  bg.addColorStop(1, '#04110e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(W / 2, 240, 40, W / 2, 240, 620);
  glow.addColorStop(0, 'rgba(217,180,108,0.20)');
  glow.addColorStop(1, 'rgba(217,180,108,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(217,180,108,0.45)';
  ctx.lineWidth = 2;
  archPath(ctx, W / 2, 120, 620, 640);
  ctx.strokeStyle = 'rgba(217,180,108,0.22)';
  archPath(ctx, W / 2, 170, 500, 560);

  ctx.strokeStyle = 'rgba(217,180,108,0.35)';
  ctx.beginPath();
  ctx.moveTo(120, 1010);
  ctx.lineTo(W - 120, 1010);
  ctx.stroke();

  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const maxW = W - 220;
  let size = 58;
  let lines = [];
  for (; size >= 34; size -= 2) {
    ctx.font = `${size}px "Amiri Quran", serif`;
    lines = wrap(ctx, text, maxW);
    if (lines.length * size * 1.9 <= 560) break;
  }
  ctx.font = `${size}px "Amiri Quran", serif`;
  ctx.fillStyle = '#f6eeda';
  const lh = size * 1.9;
  const startY = 560 - ((lines.length - 1) * lh) / 2;
  lines.forEach((ln, i) => ctx.fillText(ln, W / 2, startY + i * lh));

  ctx.font = '600 36px Cairo, sans-serif';
  ctx.fillStyle = '#d9b46c';
  ctx.fillText(`سورة ${surahName} • الآية ${ayahNo}`, W / 2, 1080);

  ctx.font = '600 30px Cairo, sans-serif';
  ctx.fillStyle = 'rgba(217,180,108,0.75)';
  ctx.fillText('جنتي — قرآن وأحاديث وأذكار', W / 2, 1150);

  ctx.font = '26px Cairo, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.direction = 'ltr';
  ctx.fillText('jannati', W / 2, 1260);

  return new Promise((resolve) => c.toBlob(resolve, 'image/png', 0.95));
}

export async function shareAyah(data) {
  const blob = await buildAyahCard(data);
  if (!blob) throw new Error('render failed');
  const file = new File([blob], `jannati-${data.surahNo}-${data.ayahNo}.png`, { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: `سورة ${data.surahName} — الآية ${data.ayahNo}` });
      return 'shared';
    } catch (e) {
      if (e && e.name === 'AbortError') return 'cancelled';
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return 'downloaded';
}
