// Draws a shareable result card onto a canvas (no DOM screenshotting, so it is
// reliable across browsers) and offers download / clipboard-copy.

const FONT = "'Hanken Grotesk', system-ui, sans-serif";

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// spec: { title, subtitle, stats: [{label, value}], note, accent }
export function makeCard(spec) {
  const W = 900;
  const H = 472;
  const dpr = 2;
  const canvas = document.createElement('canvas');
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  const accent = spec.accent || '#ffb000';

  // background
  ctx.fillStyle = '#14120d';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(236,230,216,0.12)';
  ctx.lineWidth = 2;
  roundRect(ctx, 12, 12, W - 24, H - 24, 22);
  ctx.stroke();
  // accent bar
  ctx.fillStyle = accent;
  roundRect(ctx, 40, 56, 46, 6, 3);
  ctx.fill();

  // brand
  ctx.fillStyle = 'rgba(139,130,112,1)';
  ctx.font = '600 14px ' + FONT;
  ctx.fillText('SENIOR FRONTEND · INTERVIEW PREP', 40, 44);

  // title
  ctx.fillStyle = '#ece6d8';
  ctx.font = "600 40px 'Fraunces', Georgia, serif";
  ctx.fillText(spec.title || 'Result', 40, 110);

  // subtitle
  if (spec.subtitle) {
    ctx.fillStyle = 'rgba(189,180,162,1)';
    ctx.font = '400 18px ' + FONT;
    ctx.fillText(spec.subtitle, 40, 142);
  }

  // stat cards
  const stats = (spec.stats || []).slice(0, 4);
  const gap = 18;
  const cardW = (W - 80 - gap * (stats.length - 1)) / Math.max(1, stats.length);
  const cy = 188;
  const cardH = 132;
  stats.forEach((s, i) => {
    const cx = 40 + i * (cardW + gap);
    ctx.fillStyle = 'rgba(27,24,18,1)';
    roundRect(ctx, cx, cy, cardW, cardH, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(236,230,216,0.10)';
    ctx.lineWidth = 1.5;
    roundRect(ctx, cx, cy, cardW, cardH, 16);
    ctx.stroke();

    ctx.fillStyle = 'rgba(139,130,112,1)';
    ctx.font = '600 13px ' + FONT;
    ctx.fillText((s.label || '').toUpperCase(), cx + 18, cy + 34);

    ctx.fillStyle = accent;
    ctx.font = "600 44px 'Fraunces', Georgia, serif";
    ctx.fillText(String(s.value), cx + 18, cy + 92);

    if (s.sub) {
      ctx.fillStyle = 'rgba(189,180,162,1)';
      ctx.font = '400 13px ' + FONT;
      ctx.fillText(s.sub, cx + 18, cy + 116);
    }
  });

  // note
  if (spec.note) {
    ctx.fillStyle = 'rgba(189,180,162,1)';
    ctx.font = '400 16px ' + FONT;
    const maxW = W - 80;
    const words = spec.note.split(' ');
    let line = '';
    let y = 366;
    words.forEach((w) => {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxW) {
        ctx.fillText(line, 40, y);
        y += 24;
        line = w;
      } else {
        line = test;
      }
    });
    if (line) ctx.fillText(line, 40, y);
  }

  // footer
  ctx.fillStyle = 'rgba(139,130,112,1)';
  ctx.font = '400 13px ' + FONT;
  ctx.fillText('Practised under the clock · interview prep', 40, H - 32);

  return canvas;
}

export function downloadCard(canvas, filename) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename || 'result.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      resolve(true);
    }, 'image/png');
  });
}

export async function copyCard(canvas) {
  try {
    if (!navigator.clipboard || !window.ClipboardItem) return false;
    const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
    await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': blob })]);
    return true;
  } catch (e) {
    return false;
  }
}
