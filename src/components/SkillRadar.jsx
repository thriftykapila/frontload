// A skill radar (spider chart) over the per-domain readiness scores. Pure SVG,
// no dependencies. Colours come from the themeable CSS vars so it follows the
// accent + light/dark automatically.

const SHORT = {
  'JavaScript Core': 'JS',
  'Async & Event Loop': 'Async',
  'Rendering & CSS': 'CSS',
  'Web Platform': 'Web',
  'Network & Security': 'Net',
  React: 'React',
  Performance: 'Perf',
  'DSA & Patterns': 'DSA',
  'UI Coding': 'UI',
  'System Design': 'Design',
  'TypeScript & Testing': 'TS',
  'Behavioral & Leadership': 'Behav',
};

export default function SkillRadar({ domains, size = 300 }) {
  const data = (domains || []).filter((d) => d && d.total > 0);
  if (data.length < 3) return null;

  const N = data.length;
  const cx = size / 2;
  const cy = size / 2;
  const R = size / 2 - 40; // leave room for the labels
  const angle = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / N;
  const point = (i, frac) => [cx + Math.cos(angle(i)) * R * frac, cy + Math.sin(angle(i)) * R * frac];
  const ringPoly = (frac) => data.map((_, i) => point(i, frac).join(',')).join(' ');
  const valuePoly = data.map((d, i) => point(i, Math.max(0.02, d.score / 100)).join(',')).join(' ');

  const accent = 'rgb(var(--c-amber))';
  const line = 'rgb(var(--c-line))';

  return (
    <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Skill readiness by domain" style={{ width: '100%', height: 'auto', maxWidth: size }}>
      {/* grid rings */}
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <polygon key={f} points={ringPoly(f)} fill="none" stroke={line} strokeWidth="1" />
      ))}
      {/* axes */}
      {data.map((_, i) => {
        const [x, y] = point(i, 1);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke={line} strokeWidth="1" />;
      })}
      {/* value shape */}
      <polygon points={valuePoly} fill="rgb(var(--c-amber) / 0.18)" stroke={accent} strokeWidth="2" strokeLinejoin="round" />
      {data.map((d, i) => {
        const [x, y] = point(i, Math.max(0.02, d.score / 100));
        return <circle key={d.domain} cx={x} cy={y} r="2.6" fill={accent} />;
      })}
      {/* labels */}
      {data.map((d, i) => {
        const a = angle(i);
        const [lx, ly] = [cx + Math.cos(a) * (R + 16), cy + Math.sin(a) * (R + 16)];
        const cos = Math.cos(a);
        const anchor = cos > 0.3 ? 'start' : cos < -0.3 ? 'end' : 'middle';
        return (
          <text
            key={d.domain}
            x={lx}
            y={ly}
            textAnchor={anchor}
            dominantBaseline="middle"
            style={{ font: '600 10px ui-sans-serif,system-ui', fill: 'rgb(var(--c-inksoft))' }}
          >
            {SHORT[d.domain] || d.domain}
          </text>
        );
      })}
    </svg>
  );
}
