// Lightweight confetti burst. Reduced-motion aware. No dependencies.
// celebrate() draws a short-lived canvas over everything and removes itself.
let active = false;

export function celebrate(opts = {}) {
  if (typeof document === 'undefined') return;
  try {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (document.documentElement.getAttribute('data-reduce-motion') === 'true') return;
    const s = JSON.parse(localStorage.getItem('ffm_settings_v1') || '{}');
    if (s && s.confetti === false) return;
  } catch (e) {
    /* ignore */
  }
  if (active) return;
  active = true;

  const colors = ['#ffb000', '#ff7a18', '#4fd1c5', '#9ae66e', '#b794f6', '#ff6b6b'];
  const count = opts.count || 90;
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:130';
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = window.innerWidth;
  const H = window.innerHeight;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.scale(dpr, dpr);

  const originX = opts.x != null ? opts.x : W / 2;
  const originY = opts.y != null ? opts.y : H * 0.32;

  const parts = Array.from({ length: count }, () => {
    const angle = Math.random() * Math.PI * 2;
    const speed = 4 + Math.random() * 7;
    return {
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 4,
      size: 5 + Math.random() * 6,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.4,
      color: colors[(Math.random() * colors.length) | 0],
      life: 1,
    };
  });

  const start = performance.now();
  const DURATION = 1400;
  function frame(now) {
    const t = now - start;
    ctx.clearRect(0, 0, W, H);
    parts.forEach((p) => {
      p.vy += 0.22; // gravity
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.life = Math.max(0, 1 - t / DURATION);
      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      ctx.restore();
    });
    if (t < DURATION) {
      requestAnimationFrame(frame);
    } else {
      canvas.remove();
      active = false;
    }
  }
  requestAnimationFrame(frame);
}
