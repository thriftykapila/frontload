// Animated, theme-aware SVG visualizers used in the Roadmap track.
// Colors come from CSS variables so they follow light/dark themes. All motion
// is CSS-driven and disabled under prefers-reduced-motion (see index.css).

const INK = 'rgb(var(--c-ink))';
const SOFT = 'rgb(var(--c-inksoft))';
const FAINT = 'rgb(var(--c-inkfaint))';
const LINE = 'rgb(var(--c-line) / 0.9)';
const BG2 = 'rgb(var(--c-bg2))';
const BG3 = 'rgb(var(--c-bg3))';
const AMBER = 'rgb(var(--c-amber))';
const TEAL = 'rgb(var(--c-teal))';
const VIO = 'rgb(var(--c-violet))';
const ROSE = 'rgb(var(--c-rose))';
const GREEN = 'rgb(var(--c-green))';

const Svg = ({ vb, children, h }) => (
  <svg viewBox={vb} role="img" style={{ width: '100%', height: 'auto', maxHeight: h || 320 }} preserveAspectRatio="xMidYMid meet">{children}</svg>
);

function Box({ x, y, w, h, label, sub, stroke = LINE, accent = INK, fill = BG2, cls, delay }) {
  return (
    <g className={cls} style={delay != null ? { animationDelay: delay + 's' } : undefined}>
      <rect x={x} y={y} width={w} height={h} rx="9" fill={fill} stroke={stroke} strokeWidth="1.5" />
      <text x={x + w / 2} y={y + (sub ? h / 2 - 2 : h / 2 + 4)} textAnchor="middle" fontSize="12.5" fontWeight="600" fill={accent}>{label}</text>
      {sub && <text x={x + w / 2} y={y + h / 2 + 13} textAnchor="middle" fontSize="9.5" fill={FAINT}>{sub}</text>}
    </g>
  );
}

function Arrow({ x1, y1, x2, y2, color = SOFT, dash, march, label, lx, ly }) {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const s = 6.5;
  const p1 = [x2 - s * Math.cos(ang - 0.5), y2 - s * Math.sin(ang - 0.5)];
  const p2 = [x2 - s * Math.cos(ang + 0.5), y2 - s * Math.sin(ang + 0.5)];
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="1.5" strokeDasharray={dash ? '6 6' : undefined} className={march ? 'rv-march' : undefined} />
      <polygon points={`${x2},${y2} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`} fill={color} />
      {label && <text x={lx != null ? lx : (x1 + x2) / 2} y={ly != null ? ly : (y1 + y2) / 2 - 5} textAnchor="middle" fontSize="9.5" fill={FAINT}>{label}</text>}
    </g>
  );
}

function EventLoop() {
  return (
    <Svg vb="0 0 600 250" h={250}>
      <Box x={20} y={26} w={150} h={60} label="Call Stack" sub="runs sync code now" accent={AMBER} />
      <Box x={420} y={26} w={160} h={60} label="Web APIs" sub="timers · fetch · events" accent={TEAL} />
      <Arrow x1={170} y1={56} x2={420} y2={56} march color={TEAL} label="offload async work" />
      <Box x={300} y={150} w={130} h={54} label="Microtask Q" sub="Promise callbacks" accent={VIO} fill={BG3} />
      <Box x={450} y={150} w={130} h={54} label="Task Q" sub="setTimeout, events" accent={AMBER} fill={BG3} />
      <Arrow x1={500} y1={86} x2={510} y2={150} march color={TEAL} />
      <circle cx={95} cy={177} r={40} fill={BG2} stroke={AMBER} strokeWidth="1.5" className="rv-pulse" />
      <text x={95} y={173} textAnchor="middle" fontSize="11" fontWeight="700" fill={AMBER}>Event</text>
      <text x={95} y={186} textAnchor="middle" fontSize="11" fontWeight="700" fill={AMBER}>Loop</text>
      <Arrow x1={300} y1={177} x2={138} y2={177} march color={VIO} label="drain ALL microtasks first" lx={230} ly={170} />
      <Arrow x1={460} y1={196} x2={150} y2={200} dash color={AMBER} label="then ONE task" lx={300} ly={216} />
      <text x={300} y={238} textAnchor="middle" fontSize="9.5" fill={FAINT}>Each tick: empty the stack → drain every microtask → run one task → repeat. That is why a Promise beats setTimeout(0).</text>
    </Svg>
  );
}

function RenderingPipeline() {
  const stages = [['JS', AMBER], ['Style', TEAL], ['Layout', ROSE], ['Paint', VIO], ['Composite', GREEN]];
  const w = 96, gap = 18, y = 50, h = 46, x0 = 14;
  return (
    <Svg vb="0 0 600 150" h={150}>
      {stages.map(([s, c], i) => {
        const x = x0 + i * (w + gap);
        return (
          <g key={s}>
            <Box x={x} y={y} w={w} h={h} label={s} accent={c} cls="rv-chase" delay={i * 0.6} />
            {i < stages.length - 1 && <Arrow x1={x + w} y1={y + h / 2} x2={x + w + gap} y2={y + h / 2} march />}
          </g>
        );
      })}
      <path d={`M ${x0 + 48} ${y} C ${x0 + 48} 16, ${x0 + 4 * (w + gap) + 48} 16, ${x0 + 4 * (w + gap) + 48} ${y}`} fill="none" stroke={GREEN} strokeWidth="1.5" strokeDasharray="6 6" className="rv-march" />
      <text x={300} y={12} textAnchor="middle" fontSize="9.5" fill={GREEN}>transform &amp; opacity skip Layout/Paint → straight to the compositor (cheap, 60fps)</text>
      <text x={300} y={128} textAnchor="middle" fontSize="9.5" fill={FAINT}>Layout and Paint are the expensive stages. Touching width/top forces them; transform/opacity do not.</text>
    </Svg>
  );
}

function CsrSsrSsg() {
  const rows = [
    ['CSR', ROSE, [['request', 60], ['blank + JS', 150], ['fetch', 90], ['render', 70]], 360, 430],
    ['SSR', AMBER, [['request', 60], ['server render', 120], ['HTML paint', 60], ['hydrate', 90]], 240, 390],
    ['SSG', GREEN, [['CDN HTML', 80], ['paint', 50], ['hydrate', 90]], 130, 220],
  ];
  const x0 = 70, y0 = 30, rowH = 58, unit = 0.42;
  return (
    <Svg vb="0 0 600 220" h={220}>
      {rows.map(([label, color, segs, fp, inter], r) => {
        const y = y0 + r * rowH;
        let cx = x0;
        return (
          <g key={label}>
            <text x={10} y={y + 16} fontSize="12" fontWeight="700" fill={color}>{label}</text>
            {segs.map(([s, ww], i) => {
              const sw = ww * unit; const seg = (<g key={i} className="rv-fade" style={{ animationDelay: (r * 0.3 + i * 0.15) + 's' }}>
                <rect x={cx} y={y} width={sw} height={20} rx="4" fill={BG3} stroke={LINE} />
                <text x={cx + sw / 2} y={y + 14} textAnchor="middle" fontSize="8.5" fill={SOFT}>{s}</text>
              </g>); cx += sw + 3; return seg;
            })}
            <line x1={x0 + fp * unit} y1={y - 4} x2={x0 + fp * unit} y2={y + 26} stroke={TEAL} strokeWidth="1.5" />
            <line x1={x0 + inter * unit} y1={y - 4} x2={x0 + inter * unit} y2={y + 26} stroke={AMBER} strokeWidth="1.5" />
          </g>
        );
      })}
      <line x1={x0} y1={y0 - 8} x2={580} y2={y0 - 8} stroke={LINE} className="rv-march" />
      <text x={x0} y={y0 - 12} fontSize="9" fill={FAINT}>time →</text>
      <g transform="translate(70,208)">
        <line x1={0} y1={-4} x2={0} y2={2} stroke={TEAL} strokeWidth="1.5" /><text x={6} y={1} fontSize="9" fill={TEAL}>first paint</text>
        <line x1={92} y1={-4} x2={92} y2={2} stroke={AMBER} strokeWidth="1.5" /><text x={98} y={1} fontSize="9" fill={AMBER}>interactive</text>
      </g>
    </Svg>
  );
}

function ReactDataFlow() {
  return (
    <Svg vb="0 0 600 240" h={240}>
      <Box x={230} y={18} w={140} h={50} label="App" sub="owns state" accent={TEAL} />
      <rect x={342} y={22} width={24} height={16} rx="4" fill={'rgb(var(--c-amber) / 0.2)'} stroke={AMBER} />
      <text x={354} y={34} textAnchor="middle" fontSize="9" fill={AMBER}>S</text>
      <Box x={70} y={120} w={140} h={46} label="Header" accent={INK} />
      <Box x={250} y={120} w={140} h={46} label="List" accent={INK} />
      <Box x={250} y={186} w={140} h={42} label="Item" sub="onClick →" accent={INK} fill={BG3} />
      <Arrow x1={280} y1={68} x2={150} y2={120} march color={TEAL} label="props ↓" lx={188} ly={96} />
      <Arrow x1={310} y1={68} x2={320} y2={120} march color={TEAL} label="props ↓" lx={345} ly={96} />
      <Arrow x1={320} y1={166} x2={320} y2={186} march color={TEAL} />
      <Arrow x1={360} y1={186} x2={360} y2={70} dash march color={VIO} label="event / setState ↑" lx={446} ly={130} />
      <text x={300} y={232} textAnchor="middle" fontSize="9.5" fill={FAINT}>One-way data flow: state lives high, flows down as props; children send events up to update it.</text>
    </Svg>
  );
}

function BoxModel() {
  return (
    <Svg vb="0 0 520 250" h={250}>
      <rect x={40} y={20} width={440} height={210} rx="6" fill={'rgb(var(--c-rose) / 0.08)'} stroke={ROSE} strokeDasharray="5 4" />
      <text x={52} y={36} fontSize="11" fill={ROSE}>margin</text>
      <rect x={90} y={48} width={340} height={154} rx="6" fill={'rgb(var(--c-amber) / 0.08)'} stroke={AMBER} />
      <text x={102} y={64} fontSize="11" fill={AMBER}>border</text>
      <rect x={130} y={74} width={260} height={102} rx="6" fill={'rgb(var(--c-green) / 0.08)'} stroke={GREEN} />
      <text x={142} y={90} fontSize="11" fill={GREEN}>padding</text>
      <rect x={180} y={100} width={160} height={50} rx="6" fill={BG3} stroke={TEAL} className="rv-pulse" />
      <text x={260} y={130} textAnchor="middle" fontSize="12" fontWeight="600" fill={TEAL}>content</text>
      <text x={260} y={244} textAnchor="middle" fontSize="9.5" fill={FAINT}>box-sizing: border-box makes width include padding + border — the predictable default.</text>
    </Svg>
  );
}

function Flexbox() {
  const items = [0, 1, 2];
  return (
    <Svg vb="0 0 600 200" h={200}>
      <rect x={120} y={40} width={440} height={90} rx="10" fill={'rgb(var(--c-teal) / 0.06)'} stroke={TEAL} />
      {items.map((i) => (
        <g key={i} className="rv-fade" style={{ animationDelay: i * 0.2 + 's' }}>
          <rect x={140 + i * 140} y={62} width={110} height={46} rx="8" fill={BG3} stroke={LINE} />
          <text x={195 + i * 140} y={90} textAnchor="middle" fontSize="12" fill={INK}>item {i + 1}</text>
        </g>
      ))}
      <Arrow x1={120} y1={150} x2={560} y2={150} color={AMBER} label="main axis · justify-content" lx={340} ly={166} />
      <Arrow x1={96} y1={40} x2={96} y2={130} color={VIO} />
      <text x={70} y={88} fontSize="9.5" fill={VIO} transform="rotate(-90 70 88)">cross · align-items</text>
      <text x={300} y={26} textAnchor="middle" fontSize="9.5" fill={FAINT}>flex-direction sets the main axis; justify works along it, align across it.</text>
    </Svg>
  );
}

function SwrCache() {
  return (
    <Svg vb="0 0 600 220" h={220}>
      <Box x={30} y={80} w={130} h={56} label="UI" sub="renders instantly" accent={TEAL} />
      <Box x={235} y={80} w={130} h={56} label="Cache" sub="stale data" accent={AMBER} />
      <Box x={440} y={80} w={130} h={56} label="Server" sub="fresh data" accent={VIO} />
      <Arrow x1={235} y1={98} x2={162} y2={98} color={TEAL} label="1 return cached (stale)" lx={198} ly={84} />
      <Arrow x1={365} y1={118} x2={438} y2={118} march color={AMBER} label="2 revalidate in bg" lx={402} ly={150} />
      <Arrow x1={440} y1={104} x2={367} y2={104} march color={VIO} label="3 fresh" lx={404} ly={96} />
      <Arrow x1={235} y1={120} x2={162} y2={120} dash color={GREEN} label="4 update" lx={198} ly={140} />
      <circle r={4} fill={AMBER} className="rv-travelx" style={{ '--rv-dx': '205px', transform: 'translateX(0)', offsetPath: 'none' }} cx={367} cy={118} />
      <text x={300} y={196} textAnchor="middle" fontSize="9.5" fill={FAINT}>Stale-while-revalidate: show cached data immediately, refetch in the background, then update — no spinner on revisit.</text>
    </Svg>
  );
}

function Bundle() {
  return (
    <Svg vb="0 0 600 200" h={200}>
      <Box x={30} y={70} w={160} h={60} label="Entry chunk" sub="small · loads first" accent={GREEN} />
      <Box x={300} y={26} w={150} h={44} label="route: /dashboard" sub="lazy" accent={AMBER} fill={BG3} cls="rv-fade" delay={0.1} />
      <Box x={300} y={86} w={150} h={44} label="chart-lib" sub="on demand" accent={AMBER} fill={BG3} cls="rv-fade" delay={0.3} />
      <Box x={300} y={146} w={150} h={40} label="editor" sub="on demand" accent={AMBER} fill={BG3} cls="rv-fade" delay={0.5} />
      <Arrow x1={190} y1={92} x2={300} y2={48} dash march color={AMBER} />
      <Arrow x1={190} y1={100} x2={300} y2={108} dash march color={AMBER} />
      <Arrow x1={190} y1={108} x2={300} y2={166} dash march color={AMBER} />
      <Box x={470} y={86} w={110} h={44} label="↓ TTI" sub="faster paint" accent={GREEN} />
      <Arrow x1={450} y1={108} x2={470} y2={108} color={GREEN} />
      <text x={300} y={14} textAnchor="middle" fontSize="9.5" fill={FAINT}>Code-split by route: ship a tiny entry chunk, import() the rest only when needed.</text>
    </Svg>
  );
}

export const ROADMAP_VIZ = {
  'event-loop': { title: 'The event loop', anchor: 'async', caption: 'Microtasks (Promises) drain fully before the next task (setTimeout) — the key to async ordering.', C: EventLoop },
  'rendering-pipeline': { title: 'The rendering pipeline', anchor: 'render', caption: 'JS → Style → Layout → Paint → Composite. Animate transform/opacity to skip the expensive stages.', C: RenderingPipeline },
  'csr-ssr-ssg': { title: 'CSR vs SSR vs SSG', anchor: 'render', caption: 'Where first-paint and interactivity land on the timeline differs sharply by rendering strategy.', C: CsrSsrSsg },
  'react-data-flow': { title: 'React one-way data flow', anchor: 'patterns', caption: 'State lives high and flows down as props; children raise events to change it.', C: ReactDataFlow },
  'box-model': { title: 'The CSS box model', anchor: 'web', caption: 'Content, padding, border, margin — and why border-box is the sane default.', C: BoxModel },
  flexbox: { title: 'Flexbox axes', anchor: 'web', caption: 'justify-content runs along the main axis; align-items runs across the cross axis.', C: Flexbox },
  'swr-cache': { title: 'Stale-while-revalidate', anchor: 'net', caption: 'Serve cached data instantly, revalidate in the background, then update the UI.', C: SwrCache },
  bundle: { title: 'Code splitting', anchor: 'perf', caption: 'A small entry chunk plus lazily-imported route/feature chunks shrinks initial JS.', C: Bundle },
};

export function RoadmapViz({ id, caption }) {
  const v = ROADMAP_VIZ[id];
  if (!v) return null;
  const C = v.C;
  return (
    <figure className="rv-fade m-0 rounded-xl border border-line bg-bg2 p-3">
      <C />
      {caption && <figcaption className="mt-2 text-[11px] leading-relaxed text-inkfaint">{v.caption}</figcaption>}
    </figure>
  );
}
