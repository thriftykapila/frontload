// A flame icon with a warm gradient, used for the daily streak / check-in.
// Pass `ring` (0–1) to draw a thin circular progress arc toward the next
// streak milestone around the flame.
export default function Flame({ size = 40, dim = false, pulse = false, ring = null }) {
  const id = 'fl' + size + (dim ? 'd' : '');
  const flame = (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className={pulse && !dim ? 'flame-pulse' : undefined}>
      <defs>
        <linearGradient id={id} x1="12" y1="1" x2="12" y2="23" gradientUnits="userSpaceOnUse">
          <stop stopColor={dim ? '#5a514150' : '#ff7a18'} />
          <stop offset="1" stopColor={dim ? '#3a342850' : '#ffb000'} />
        </linearGradient>
        <linearGradient id={id + 'i'} x1="12" y1="9" x2="12" y2="22" gradientUnits="userSpaceOnUse">
          <stop stopColor={dim ? '#6b6150' : '#ffd479'} />
          <stop offset="1" stopColor={dim ? '#4a4234' : '#ff9d2e'} />
        </linearGradient>
      </defs>
      <path
        d="M13.2 1.4c.6 2.5-.7 3.9-1.9 5.2-1.2 1.3-2.4 2.6-2.4 4.9 0 .9.3 1.6.7 2.1-1.1-.2-2-1.1-2.3-2.4-1.6 1.5-2.6 3.6-2.6 5.9 0 4 3.2 7 7.3 7s7.3-3.2 7.3-7.2c0-3.7-2.1-6.2-3.9-8.3-1.8-2.1-3.3-4-3.5-7.2z"
        fill={'url(#' + id + ')'}
      />
      <path
        d="M12.3 10.5c.4 1.4-.4 2.2-1.1 3-.7.8-1.3 1.6-1.3 2.9 0 1.9 1.5 3.4 3.4 3.4s3.4-1.5 3.4-3.5c0-1.8-1-3-1.9-4-.8-.9-1.6-1.7-2.4-1.8z"
        fill={'url(#' + id + 'i)'}
      />
    </svg>
  );

  if (ring == null) return flame;

  // progress ring around the flame
  const R = size / 2 - 2;
  const C = 2 * Math.PI * R;
  const pct = Math.max(0, Math.min(1, ring));
  return (
    <span className="relative inline-flex items-center justify-center" style={{ width: size + 10, height: size + 10 }} aria-hidden="true">
      <svg width={size + 10} height={size + 10} viewBox={'0 0 ' + (size + 10) + ' ' + (size + 10)} className="absolute inset-0 -rotate-90">
        <circle cx={(size + 10) / 2} cy={(size + 10) / 2} r={R + 3} fill="none" stroke="rgb(var(--c-line))" strokeWidth="2" />
        <circle
          cx={(size + 10) / 2} cy={(size + 10) / 2} r={R + 3} fill="none"
          stroke={dim ? 'rgb(var(--c-inkfaint))' : 'rgb(var(--c-amber))'} strokeWidth="2" strokeLinecap="round"
          strokeDasharray={2 * Math.PI * (R + 3)} strokeDashoffset={2 * Math.PI * (R + 3) * (1 - pct)}
          style={{ transition: 'stroke-dashoffset .5s ease' }}
        />
      </svg>
      {flame}
    </span>
  );
}

// Next streak milestone helper: returns { next, progress } for a day count.
export function milestoneProgress(days) {
  const tiers = [3, 7, 14, 30, 60, 100, 180, 365];
  const next = tiers.find((t) => t > days) || (days + 1);
  const prev = [...tiers].reverse().find((t) => t <= days) || 0;
  const progress = next === prev ? 1 : (days - prev) / (next - prev);
  return { next, progress };
}
