import { useState, useRef, useEffect, useLayoutEffect, useMemo, useReducer, memo, createContext, useContext, Component, StrictMode, Suspense } from 'react';

// Small, original interactive demos embedded in React question pages. Each is a
// real React component so the behaviour it describes is genuinely observable —
// not a recording. They use the app's theme tokens and need no external libs.

const card = 'rounded-xl border border-line bg-bg2 p-4';
const btn = 'rounded-lg border border-line bg-bg3 px-3 py-1.5 text-sm text-ink transition hover:border-amber/40';
const seg = (on) => 'rounded-md px-3 py-1.5 text-[12px] font-medium transition ' + (on ? 'bg-amber text-bg' : 'text-inksoft hover:text-ink');

// ── render-count: plain child re-renders with the parent; memoized child does not ──
const PlainChild = ({ label }) => {
  const r = useRef(0); r.current++;
  return <ChildBox label={label} count={r.current} tone="rose" />;
};
const MemoChild = memo(function MemoChild({ label }) {
  const r = useRef(0); r.current++;
  return <ChildBox label={label} count={r.current} tone="green" />;
});
function ChildBox({ label, count, tone }) {
  return (
    <div className={'rounded-lg border border-line bg-bg3/60 p-3 text-center'}>
      <div className="text-[12px] text-inksoft">{label}</div>
      <div className={'mt-1 font-display text-2xl text-' + tone}>{count}</div>
      <div className="font-mono text-[10px] text-inkfaint">renders</div>
    </div>
  );
}
function RenderCountDemo() {
  const [n, setN] = useState(0);
  const stableLabel = 'static prop';
  return (
    <div className={card}>
      <div className="flex items-center gap-3">
        <button className={btn} onClick={() => setN((x) => x + 1)}>Bump parent state ({n})</button>
        <span className="text-[12px] text-inkfaint">Both children receive the same unchanged prop.</span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <PlainChild label="Plain child" />
        <MemoChild label={stableLabel} />
      </div>
      <p className="mt-3 text-[12px] leading-relaxed text-inkfaint">
        The plain child runs on every parent render. <span className="text-green">React.memo</span> skips the child while its props are referentially equal — so its counter holds at 1.
      </p>
    </div>
  );
}

// ── keys: reorder a list of inputs with index keys vs stable id keys ──
const seed = [
  { id: 'a', name: 'Ada' },
  { id: 'b', name: 'Bram' },
  { id: 'c', name: 'Cleo' },
];
function KeyedRow({ person }) {
  // uncontrolled input → its value lives in the DOM node React reuses by key
  return (
    <div className="flex items-center gap-2 rounded-lg border border-line bg-bg3/60 p-2">
      <span className="w-12 shrink-0 font-mono text-[11px] text-inkfaint">{person.name}</span>
      <input
        defaultValue={''}
        placeholder={'note for ' + person.name}
        className="w-full rounded border border-line bg-bg px-2 py-1 text-[12px] text-ink placeholder:text-inkfaint/60"
      />
    </div>
  );
}
function KeysDemo() {
  const [people, setPeople] = useState(seed);
  const [useIndex, setUseIndex] = useState(true);
  const shuffle = () => setPeople((p) => [...p.slice(1), p[0]]);
  const reset = () => setPeople(seed);
  return (
    <div className={card}>
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-lg border border-line bg-bg3/60 p-1">
          <button className={seg(useIndex)} onClick={() => setUseIndex(true)}>key = index</button>
          <button className={seg(!useIndex)} onClick={() => setUseIndex(false)}>key = item.id</button>
        </div>
        <button className={btn} onClick={shuffle}>Rotate order</button>
        <button className={btn} onClick={reset}>Reset</button>
      </div>
      <p className="mt-3 text-[12px] text-inkfaint">Type a note into each row, then rotate the order.</p>
      <div className="mt-2 space-y-2">
        {people.map((person, i) => (
          <KeyedRow key={useIndex ? i : person.id} person={person} />
        ))}
      </div>
      <p className="mt-3 text-[12px] leading-relaxed text-inkfaint">
        With <span className="text-rose">key = index</span>, your notes stay pinned to the <em>position</em> — the input is reused for whatever item now sits there. With <span className="text-green">key = item.id</span>, each note follows its person.
      </p>
    </div>
  );
}

// ── controlled vs uncontrolled ──
function ControlledDemo() {
  const [name, setName] = useState('');
  const renders = useRef(0); renders.current++;
  const ref = useRef(null);
  const [readout, setReadout] = useState('—');
  return (
    <div className={card}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-line bg-bg3/60 p-3">
          <div className="font-mono text-[10px] uppercase tracking-wider text-amber">Controlled</div>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="type here"
            className="mt-2 w-full rounded border border-line bg-bg px-2 py-1.5 text-[13px] text-ink"
          />
          <div className="mt-2 text-[12px] text-inksoft">state: <span className="font-mono text-ink">{name || '""'}</span></div>
          <div className="text-[11px] text-inkfaint">owner re-renders: <span className="font-mono text-rose">{renders.current}</span></div>
        </div>
        <div className="rounded-lg border border-line bg-bg3/60 p-3">
          <div className="font-mono text-[10px] uppercase tracking-wider text-teal">Uncontrolled</div>
          <input
            ref={ref}
            defaultValue=""
            placeholder="type here"
            className="mt-2 w-full rounded border border-line bg-bg px-2 py-1.5 text-[13px] text-ink"
          />
          <button className={btn + ' mt-2'} onClick={() => setReadout(ref.current.value || '""')}>Read value</button>
          <div className="mt-2 text-[12px] text-inksoft">on submit: <span className="font-mono text-ink">{readout}</span></div>
        </div>
      </div>
      <p className="mt-3 text-[12px] leading-relaxed text-inkfaint">
        The controlled field bumps its owner's render count on every keystroke. The uncontrolled field stays quiet until you read it.
      </p>
    </div>
  );
}

// ── ref vs state: mutating a ref doesn't re-render; state does ──
function RefVsStateDemo() {
  const [stateCount, setStateCount] = useState(0);
  const refCount = useRef(0);
  const [, force] = useState(0);
  const prev = useRef();
  useEffect(() => { prev.current = stateCount; }, [stateCount]);
  return (
    <div className={card}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-line bg-bg3/60 p-3">
          <div className="font-mono text-[10px] uppercase tracking-wider text-teal">useState</div>
          <div className="mt-1 font-display text-3xl text-ink">{stateCount}</div>
          <button className={btn + ' mt-2'} onClick={() => setStateCount((c) => c + 1)}>state + 1 (re-renders)</button>
          <div className="mt-2 text-[11px] text-inkfaint">previous render: <span className="font-mono text-inksoft">{prev.current ?? '—'}</span></div>
        </div>
        <div className="rounded-lg border border-line bg-bg3/60 p-3">
          <div className="font-mono text-[10px] uppercase tracking-wider text-rose">useRef</div>
          <div className="mt-1 font-display text-3xl text-ink">{refCount.current}</div>
          <div className="mt-2 flex flex-wrap gap-2">
            <button className={btn} onClick={() => { refCount.current++; }}>ref + 1 (no re-render)</button>
            <button className={btn} onClick={() => force((x) => x + 1)}>force re-render</button>
          </div>
        </div>
      </div>
      <p className="mt-3 text-[12px] leading-relaxed text-inkfaint">
        Click <span className="text-rose">ref + 1</span> a few times — the number does not move, because mutating a ref does not re-render. Hit <span className="text-ink">force re-render</span> and it jumps to the real value: the ref was counting all along, the UI just was not told.
      </p>
    </div>
  );
}

// ── stale closure: interval closes over count vs functional update ──
function StaleClosureDemo() {
  const [fixed, setFixed] = useState(false);
  const [count, setCount] = useState(0);
  useEffect(() => {
    setCount(0);
    const id = setInterval(() => {
      // Broken path intentionally reads `count` from the setup-time closure.
      if (fixed) setCount((c) => c + 1);
      else setCount(count + 1); // eslint-disable-line react-hooks/exhaustive-deps
    }, 700);
    return () => clearInterval(id);
    // deps intentionally exclude `count` to demonstrate the stale closure
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fixed]);
  return (
    <div className={card}>
      <div className="inline-flex rounded-lg border border-line bg-bg3/60 p-1">
        <button className={seg(!fixed)} onClick={() => setFixed(false)}>Broken (count + 1)</button>
        <button className={seg(fixed)} onClick={() => setFixed(true)}>Fixed (c =&gt; c + 1)</button>
      </div>
      <div className="mt-3 font-display text-4xl text-ink">{count}</div>
      <p className="mt-2 text-[12px] leading-relaxed text-inkfaint">
        The broken interval closed over <span className="font-mono">count</span> when it was created (0), so every tick sets 1 and it sticks. The fixed version uses a functional update, reads the latest value from React, and climbs.
      </p>
    </div>
  );
}

// ── effect timing: layout effect before paint, passive effect after ──
function EffectTimingDemo() {
  const [log, setLog] = useState([]);
  const [run, setRun] = useState(0);
  useLayoutEffect(() => {
    if (run === 0) return;
    setLog((l) => [...l, 'useLayoutEffect — before paint']);
  }, [run]);
  useEffect(() => {
    if (run === 0) return;
    setLog((l) => [...l, 'useEffect — after paint']);
  }, [run]);
  const start = () => { setLog(['render']); setRun((r) => r + 1); };
  return (
    <div className={card}>
      <button className={btn} onClick={start}>Run a render</button>
      <ol className="mt-3 space-y-1">
        {log.length === 0 && <li className="text-[12px] text-inkfaint">Press “Run a render” to record the order.</li>}
        {log.map((line, i) => (
          <li key={i} className="flex items-center gap-2 text-[13px]">
            <span className="font-mono text-[10px] text-inkfaint">{i + 1}</span>
            <span className={line.includes('Layout') ? 'text-amber' : line.includes('after') ? 'text-teal' : 'text-inksoft'}>{line}</span>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-[12px] leading-relaxed text-inkfaint">
        The layout effect always runs before the browser paints; the passive effect runs after. That ordering is why measuring/positioning belongs in <span className="font-mono">useLayoutEffect</span>.
      </p>
    </div>
  );
}

// ── useMemo: recompute count with vs without memoization ──
function UseMemoCountDemo() {
  const [memoize, setMemoize] = useState(true);
  const [tick, setTick] = useState(0);
  const computeRef = useRef(0);
  const expensive = () => { computeRef.current++; let s = 0; for (let i = 0; i < 200000; i++) s += i; return s; };
  const memoized = useMemo(() => expensive(), []); // cached across renders
  const value = memoize ? memoized : expensive();
  return (
    <div className={card}>
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-lg border border-line bg-bg3/60 p-1">
          <button className={seg(memoize)} onClick={() => setMemoize(true)}>useMemo</button>
          <button className={seg(!memoize)} onClick={() => setMemoize(false)}>no memo</button>
        </div>
        <button className={btn} onClick={() => setTick((t) => t + 1)}>Re-render (unrelated state: {tick})</button>
      </div>
      <p className="mt-3 text-[13px] text-inksoft">
        expensive() has run <span className="font-display text-xl text-ink">{computeRef.current}</span> times <span className="text-inkfaint">(result {value})</span>
      </p>
      <p className="mt-1 text-[12px] leading-relaxed text-inkfaint">
        Bump the unrelated state. With <span className="text-teal">useMemo</span> the calculation is cached and the count holds; with <span className="text-rose">no memo</span> it recomputes on every render.
      </p>
    </div>
  );
}

// ── context re-render: every consumer updates when the value changes ──
const PerfCtx = createContext({ count: 0, name: 'Frontload' });
function CtxConsumer({ reads, tone }) {
  const ctx = useContext(PerfCtx);
  const r = useRef(0); r.current++;
  return (
    <div className="rounded-lg border border-line bg-bg3/60 p-3">
      <div className="text-[12px] text-inksoft">reads <span className="font-mono text-ink">{reads}</span></div>
      <div className={'mt-1 font-display text-2xl text-' + tone}>{r.current}</div>
      <div className="font-mono text-[10px] text-inkfaint">renders</div>
    </div>
  );
}
function ContextRerenderDemo() {
  const [count, setCount] = useState(0);
  const value = { count, name: 'Frontload' }; // fresh object each render
  return (
    <div className={card}>
      <PerfCtx.Provider value={value}>
        <button className={btn} onClick={() => setCount((c) => c + 1)}>Update count ({count})</button>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <CtxConsumer reads="count" tone="amber" />
          <CtxConsumer reads="name (never changes)" tone="rose" />
        </div>
      </PerfCtx.Provider>
      <p className="mt-3 text-[12px] leading-relaxed text-inkfaint">
        Both consumers re-render when the context value changes — even the one that only reads <span className="font-mono">name</span>, which never changes. One big context means wasted renders; split it, or memoize the value and use a selector.
      </p>
    </div>
  );
}

// ── race condition: a slow earlier request resolving after a fast later one ──
function RaceConditionDemo() {
  const [withCleanup, setWithCleanup] = useState(false);
  const [query, setQuery] = useState('—');
  const [result, setResult] = useState('—');
  useEffect(() => {
    if (query === '—') return undefined;
    let ignore = false;
    const delay = query === 'slow' ? 1100 : 300; // the earlier "slow" request lands last
    const id = setTimeout(() => {
      if (ignore) return;
      setResult(query);
    }, delay);
    if (withCleanup) return () => { ignore = true; };
    return undefined; // no cleanup → the stale "slow" response lands and overwrites
  }, [query, withCleanup]);
  const run = () => {
    setResult('…'); setQuery('slow');
    setTimeout(() => setQuery('fast'), 150);
  };
  return (
    <div className={card}>
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-lg border border-line bg-bg3/60 p-1">
          <button className={seg(!withCleanup)} onClick={() => setWithCleanup(false)}>No cleanup</button>
          <button className={seg(withCleanup)} onClick={() => setWithCleanup(true)}>Cleanup (ignore flag)</button>
        </div>
        <button className={btn} onClick={run}>Search “slow”, then “fast”</button>
      </div>
      <div className="mt-3 text-[13px] text-inksoft">latest query: <span className="font-mono text-ink">{query}</span> · showing: <span className={'font-mono ' + (result === 'fast' ? 'text-green' : result === 'slow' ? 'text-rose' : 'text-inkfaint')}>{result}</span></div>
      <p className="mt-2 text-[12px] leading-relaxed text-inkfaint">
        You search “fast” last, so the UI should show <span className="text-green">fast</span>. With <span className="text-rose">no cleanup</span> the earlier “slow” response lands a second later and overwrites it. The cleanup sets an <span className="font-mono">ignore</span> flag so the stale response is dropped.
      </p>
    </div>
  );
}

// ── virtualization: render only the visible rows ──
function VirtualListDemo() {
  const [windowed, setWindowed] = useState(true);
  const [scrollTop, setScrollTop] = useState(0);
  const N = 5000, rowH = 28, viewH = 196;
  const start = Math.max(0, Math.floor(scrollTop / rowH) - 2);
  const visibleCount = Math.ceil(viewH / rowH) + 4;
  const rows = windowed
    ? Array.from({ length: Math.min(visibleCount, N - start) }, (_, i) => start + i)
    : Array.from({ length: N }, (_, i) => i);
  return (
    <div className={card}>
      <div className="inline-flex rounded-lg border border-line bg-bg3/60 p-1">
        <button className={seg(windowed)} onClick={() => setWindowed(true)}>Windowed</button>
        <button className={seg(!windowed)} onClick={() => setWindowed(false)}>Render all {N}</button>
      </div>
      <div onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)} style={{ height: viewH }} className="mt-3 overflow-auto rounded-lg border border-line bg-bg">
        <div style={{ height: N * rowH, position: 'relative' }}>
          {rows.map((i) => (
            <div key={i} style={windowed ? { position: 'absolute', top: i * rowH, height: rowH, left: 0, right: 0 } : { height: rowH }} className="flex items-center px-3 text-[12px] text-inksoft">
              Row {i + 1}
            </div>
          ))}
        </div>
      </div>
      <p className="mt-2 text-[12px] leading-relaxed text-inkfaint">
        DOM rows mounted: <span className="font-display text-base text-ink">{rows.length}</span> of {N}. Windowing keeps only the visible slice in the DOM; “render all” mounts every node and you can feel the difference when scrolling.
      </p>
    </div>
  );
}

// ── error boundary: catch a render error and show a fallback ──
class DemoBoundary extends Component {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidUpdate(prev) { if (prev.boom && !this.props.boom && this.state.hasError) this.setState({ hasError: false }); }
  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-lg border border-l-2 border-line border-l-rose bg-rose/[0.06] p-4">
          <div className="text-[13px] font-medium text-ink">Something went wrong in this section.</div>
          <div className="mt-1 text-[12px] text-inkfaint">The rest of the app keeps working.</div>
          <button className={btn + ' mt-2'} onClick={this.props.onReset}>Try again</button>
        </div>
      );
    }
    return this.props.children;
  }
}
function Bomb({ boom }) {
  if (boom) throw new Error('render error');
  return <div className="rounded-lg border border-line bg-bg3/60 p-4 text-[13px] text-inksoft">This component is rendering fine.</div>;
}
function ErrorBoundaryDemo() {
  const [boom, setBoom] = useState(false);
  return (
    <div className={card}>
      <button className={btn} onClick={() => setBoom(true)}>Break this component</button>
      <div className="mt-3">
        <DemoBoundary boom={boom} onReset={() => setBoom(false)}>
          <Bomb boom={boom} />
        </DemoBoundary>
      </div>
      <p className="mt-3 text-[12px] leading-relaxed text-inkfaint">
        The boundary catches the thrown error and renders a fallback instead. Without one, that same error unmounts the entire React tree — the white screen of death.
      </p>
    </div>
  );
}

// ── strict mode: dev double-invoke surfaces missing cleanup ──
function EffectLogger({ onLog }) {
  useEffect(() => {
    onLog('setup');
    return () => onLog('cleanup');
  }, []);
  return <div className="rounded-lg border border-line bg-bg3/60 p-3 text-[13px] text-inksoft">Child mounted</div>;
}
function StrictModeDemo() {
  const [log, setLog] = useState([]);
  const [mounted, setMounted] = useState(false);
  const [strict, setStrict] = useState(true);
  const push = (s) => setLog((l) => [...l, s]);
  const child = mounted ? <EffectLogger onLog={push} /> : <div className="rounded-lg border border-dashed border-line p-3 text-[12px] text-inkfaint">Not mounted</div>;
  return (
    <div className={card}>
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-lg border border-line bg-bg3/60 p-1">
          <button className={seg(strict)} onClick={() => setStrict(true)}>StrictMode</button>
          <button className={seg(!strict)} onClick={() => setStrict(false)}>Plain</button>
        </div>
        <button className={btn} onClick={() => { setLog([]); setMounted((m) => !m); }}>{mounted ? 'Unmount' : 'Mount'} child</button>
        <button className={btn} onClick={() => setLog([])}>Clear log</button>
      </div>
      <div className="mt-3">{strict ? <StrictMode>{child}</StrictMode> : child}</div>
      <ol className="mt-3 space-y-0.5">
        {log.map((line, i) => (
          <li key={i} className="flex items-center gap-2 text-[12px]"><span className="font-mono text-inkfaint">{i + 1}</span><span className={line === 'cleanup' ? 'text-rose' : 'text-teal'}>{line}</span></li>
        ))}
      </ol>
      <p className="mt-3 text-[12px] leading-relaxed text-inkfaint">
        In development, StrictMode mounts each component, immediately unmounts it, then mounts it again — so a correct effect logs <span className="text-teal">setup</span> → <span className="text-rose">cleanup</span> → <span className="text-teal">setup</span>. See setup with no cleanup? Your effect is missing its cleanup. Production runs it once.
      </p>
    </div>
  );
}

// ── suspense: a child that "reads" not-yet-ready data shows the fallback ──
function makeResource(ms) {
  let status = 'pending';
  const promise = new Promise((res) => setTimeout(() => { status = 'done'; res(); }, ms));
  return { read() { if (status === 'pending') throw promise; return '✓ data loaded from the server'; } };
}
function AsyncChild({ resource }) {
  const data = resource.read();
  return <div className="rounded-lg border border-l-2 border-line border-l-green bg-green/[0.06] p-3 text-[13px] text-ink">{data}</div>;
}
function SuspenseDemo() {
  const [resource, setResource] = useState(() => makeResource(1500));
  return (
    <div className={card}>
      <button className={btn} onClick={() => setResource(makeResource(1500))}>Reload (show fallback)</button>
      <div className="mt-3">
        <Suspense fallback={<div className="flex items-center gap-2 rounded-lg border border-l-2 border-line border-l-amber bg-amber/[0.06] p-3 text-[13px] text-amber"><span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-amber border-t-transparent" />Loading… (Suspense fallback)</div>}>
          <AsyncChild resource={resource} />
        </Suspense>
      </div>
      <p className="mt-3 text-[12px] leading-relaxed text-inkfaint">
        The child tries to read data that is not ready, so it <em>suspends</em> — React shows the nearest fallback automatically, with no <span className="font-mono">isLoading</span> flag anywhere. When the data resolves, the child renders. Reload to watch the fallback again.
      </p>
    </div>
  );
}

// ── props: a child renders purely from the props it is given ──
function Greeting({ name, excited }) {
  return <div className="rounded-lg border border-line bg-bg3/60 p-3 text-[14px] text-ink">Hello, {name}{excited ? ' 🎉' : '.'}</div>;
}
function PropsDemo() {
  const [name, setName] = useState('Ada');
  const [excited, setExcited] = useState(true);
  return (
    <div className={card}>
      <div className="flex flex-wrap items-center gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="name" className="rounded border border-line bg-bg px-2 py-1.5 text-[13px] text-ink" />
        <button className={seg(excited)} onClick={() => setExcited((x) => !x)}>excited: {String(excited)}</button>
      </div>
      <div className="mt-3"><Greeting name={name || 'friend'} excited={excited} /></div>
      <p className="mt-3 text-[12px] leading-relaxed text-inkfaint">
        <span className="font-mono">Greeting</span> renders purely from its props — change the inputs and the same component re-renders with new data. It never mutates the props it receives.
      </p>
    </div>
  );
}

// ── conditional rendering: ternary vs && ──
function ConditionalDemo() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [unread, setUnread] = useState(2);
  return (
    <div className={card}>
      <div className="flex flex-wrap items-center gap-2">
        <button className={seg(loggedIn)} onClick={() => setLoggedIn((x) => !x)}>loggedIn: {String(loggedIn)}</button>
        <button className={btn} onClick={() => setUnread((n) => Math.max(0, n - 1))}>−</button>
        <span className="text-[13px] text-inksoft">unread: {unread}</span>
        <button className={btn} onClick={() => setUnread((n) => n + 1)}>+</button>
      </div>
      <div className="mt-3 flex items-center gap-3 rounded-lg border border-line bg-bg3/60 p-3">
        {loggedIn ? <span className="text-[14px] text-teal">Welcome back!</span> : <span className="text-[14px] text-inkfaint">Please log in.</span>}
        {unread > 0 && <span className="rounded-full bg-amber/15 px-2 py-0.5 text-[12px] text-amber">{unread} unread</span>}
      </div>
      <p className="mt-3 text-[12px] leading-relaxed text-inkfaint">
        A ternary picks between two branches; <span className="font-mono">&amp;&amp;</span> shows something only when the condition is truthy. Note <span className="font-mono">unread &gt; 0</span>, not just <span className="font-mono">unread</span> — with <span className="font-mono">&amp;&amp;</span>, a <span className="font-mono">0</span> would render the literal 0.
      </p>
    </div>
  );
}

// ── state is memory: useState persists; a plain variable resets each render ──
function StateMemoryDemo() {
  const [count, setCount] = useState(0);
  let localCount = 0; // recreated as 0 on every render
  const [, force] = useState(0);
  return (
    <div className={card}>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg border border-line bg-bg3/60 p-3">
          <div className="font-mono text-[10px] uppercase tracking-wider text-teal">useState</div>
          <div className="mt-1 font-display text-3xl text-ink">{count}</div>
          <button className={btn + ' mt-2'} onClick={() => setCount((c) => c + 1)}>+1</button>
        </div>
        <div className="rounded-lg border border-line bg-bg3/60 p-3">
          <div className="font-mono text-[10px] uppercase tracking-wider text-rose">plain let in render</div>
          <div className="mt-1 font-display text-3xl text-ink">{localCount}</div>
          <button className={btn + ' mt-2'} onClick={() => { localCount++; force((x) => x + 1); }}>+1</button>
        </div>
      </div>
      <p className="mt-3 text-[12px] leading-relaxed text-inkfaint">
        The plain variable is recreated as <span className="font-mono">0</span> on every render, so it can never accumulate — even forcing a render shows 0. <span className="font-mono">useState</span> is how React <em>remembers</em> a value between renders.
      </p>
    </div>
  );
}

// ── snapshot + queueing: setN(n+1)×3 vs setN(x => x+1)×3 ──
function BatchingDemo() {
  const [n, setN] = useState(0);
  return (
    <div className={card}>
      <div className="font-display text-4xl text-ink">{n}</div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button className={btn} onClick={() => { setN(n + 1); setN(n + 1); setN(n + 1); }}>setN(n + 1) ×3</button>
        <button className={btn} onClick={() => { setN((x) => x + 1); setN((x) => x + 1); setN((x) => x + 1); }}>setN(x =&gt; x + 1) ×3</button>
        <button className={btn} onClick={() => setN(0)}>reset</button>
      </div>
      <p className="mt-3 text-[12px] leading-relaxed text-inkfaint">
        In one event <span className="font-mono">n</span> is a fixed snapshot, so <span className="font-mono">setN(n + 1)</span> three times all use the same value and it rises by just <span className="text-rose">1</span>. The updater <span className="font-mono">setN(x =&gt; x + 1)</span> queues three updates against the latest value, so it rises by <span className="text-green">3</span>.
      </p>
    </div>
  );
}

// ── arrays in state: copy, don't mutate ──
function ArrayStateDemo() {
  const [items, setItems] = useState(['Read the docs', 'Build a demo']);
  const [draft, setDraft] = useState('');
  const add = () => { const v = draft.trim(); if (!v) return; setItems((prev) => [...prev, v]); setDraft(''); };
  return (
    <div className={card}>
      <div className="flex gap-2">
        <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} placeholder="add a task" className="w-full rounded border border-line bg-bg px-2 py-1.5 text-[13px] text-ink" />
        <button className={btn} onClick={add}>Add</button>
      </div>
      <ul className="mt-3 space-y-1">
        {items.map((it, i) => (
          <li key={i} className="flex items-center justify-between gap-2 rounded-lg border border-line bg-bg3/60 px-3 py-1.5 text-[13px] text-inksoft">
            {it}
            <button className="text-inkfaint hover:text-rose" onClick={() => setItems((prev) => prev.filter((_, idx) => idx !== i))}>×</button>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[12px] leading-relaxed text-inkfaint">
        Add uses <span className="font-mono">[...prev, x]</span> and remove uses <span className="font-mono">filter</span> — both build a <em>new</em> array. We never <span className="font-mono">push</span> or <span className="font-mono">splice</span> the existing one: mutating state in place will not re-render and breaks React's change detection.
      </p>
    </div>
  );
}

// ── thinking in states: the UI is a function of a status ──
function StatusFormDemo() {
  const [status, setStatus] = useState('idle');
  const [answer, setAnswer] = useState('');
  const submit = () => {
    setStatus('submitting');
    setTimeout(() => setStatus(answer.trim().toLowerCase() === 'lima' ? 'success' : 'error'), 700);
  };
  const busy = status === 'submitting';
  const done = status === 'success';
  return (
    <div className={card}>
      <p className="text-[13px] text-inksoft">What is the capital of Peru?</p>
      <div className="mt-2 flex gap-2">
        <input value={answer} disabled={busy || done} onChange={(e) => { setAnswer(e.target.value); if (status === 'error' || status === 'idle') setStatus('typing'); }} placeholder="answer" className="w-full rounded border border-line bg-bg px-2 py-1.5 text-[13px] text-ink disabled:opacity-50" />
        <button className={btn} disabled={!answer.trim() || busy || done} onClick={submit}>{busy ? '…' : 'Submit'}</button>
      </div>
      <div className="mt-2 text-[11px]">status: <span className="font-mono text-amber">{status}</span></div>
      {status === 'success' && <div className="mt-1 text-[13px] text-green">Correct! 🎉 <button className="underline" onClick={() => { setStatus('idle'); setAnswer(''); }}>reset</button></div>}
      {status === 'error' && <div className="mt-1 text-[13px] text-rose">Not quite — try again.</div>}
      <p className="mt-3 text-[12px] leading-relaxed text-inkfaint">
        Every control is derived from one <span className="font-mono">status</span> value — disabled states, messages, the spinner. You describe what each state looks like rather than toggling things step by step.
      </p>
    </div>
  );
}

// ── lifting state up: the parent owns which panel is open ──
function LiftPanel({ title, isActive, onShow, children }) {
  return (
    <section className="rounded-lg border border-line bg-bg3/60 p-3">
      <h4 className="text-[13px] font-semibold text-ink">{title}</h4>
      {isActive ? <p className="mt-1 text-[12px] text-inksoft">{children}</p> : <button className={btn + ' mt-2'} onClick={onShow}>Show</button>}
    </section>
  );
}
function LiftingStateDemo() {
  const [active, setActive] = useState(0);
  return (
    <div className={card}>
      <div className="space-y-2">
        <LiftPanel title="About" isActive={active === 0} onShow={() => setActive(0)}>A reusable panel that only opens when the parent says so.</LiftPanel>
        <LiftPanel title="Etymology" isActive={active === 1} onShow={() => setActive(1)}>Because the open index lives in the parent, opening one closes the other.</LiftPanel>
      </div>
      <p className="mt-3 text-[12px] leading-relaxed text-inkfaint">
        Neither panel owns the "is open" state — it was <em>lifted up</em> to their common parent and passed back down as props, so only one can be open at a time.
      </p>
    </div>
  );
}

// ── preserving vs resetting: position in the tree, and keys ──
function CounterBox({ label }) {
  const [n, setN] = useState(0);
  return (
    <div className="rounded-lg border border-line bg-bg3/60 p-3 text-center">
      <div className="text-[12px] text-inksoft">{label}</div>
      <div className="my-1 font-display text-2xl text-ink">{n}</div>
      <button className={btn} onClick={() => setN((x) => x + 1)}>+1</button>
    </div>
  );
}
function PreserveResetDemo() {
  const [isA, setIsA] = useState(true);
  const [useKey, setUseKey] = useState(false);
  const label = isA ? 'Counter A' : 'Counter B';
  return (
    <div className={card}>
      <div className="flex flex-wrap items-center gap-2">
        <button className={btn} onClick={() => setIsA((x) => !x)}>Swap to {isA ? 'B' : 'A'}</button>
        <button className={seg(useKey)} onClick={() => setUseKey((x) => !x)}>{useKey ? 'key on (resets)' : 'key off (preserves)'}</button>
      </div>
      <div className="mt-3 w-36">
        {useKey ? <CounterBox key={isA ? 'a' : 'b'} label={label} /> : <CounterBox label={label} />}
      </div>
      <p className="mt-3 text-[12px] leading-relaxed text-inkfaint">
        Count up, then swap. With <span className="text-rose">key off</span>, React sees the same component at the same position and keeps the count. With <span className="text-green">key on</span>, the changing key makes it a different element, so state resets.
      </p>
    </div>
  );
}

// ── reducer: all update logic in one place; components dispatch actions ──
function tasksReducer(state, action) {
  switch (action.type) {
    case 'add': return [...state, { id: action.id, text: action.text }];
    case 'remove': return state.filter((t) => t.id !== action.id);
    default: return state;
  }
}
function ReducerDemo() {
  const [tasks, dispatch] = useReducer(tasksReducer, [{ id: 1, text: 'Learn reducers' }]);
  const [draft, setDraft] = useState('');
  const idRef = useRef(2);
  const add = () => { const text = draft.trim(); if (!text) return; dispatch({ type: 'add', id: idRef.current++, text }); setDraft(''); };
  return (
    <div className={card}>
      <div className="flex gap-2">
        <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} placeholder="new task" className="w-full rounded border border-line bg-bg px-2 py-1.5 text-[13px] text-ink" />
        <button className={btn} onClick={add}>Add</button>
      </div>
      <ul className="mt-3 space-y-1">
        {tasks.map((t) => (
          <li key={t.id} className="flex items-center justify-between gap-2 rounded-lg border border-line bg-bg3/60 px-3 py-1.5 text-[13px] text-inksoft">
            {t.text}
            <button className="text-inkfaint hover:text-rose" onClick={() => dispatch({ type: 'remove', id: t.id })}>×</button>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[12px] leading-relaxed text-inkfaint">
        Components only <span className="font-mono">dispatch</span> actions describing what happened (<span className="font-mono">add</span>, <span className="font-mono">remove</span>). All the update logic lives in one reducer function — easier to read, test and trace than scattered setState calls.
      </p>
    </div>
  );
}

// ── context: a deep child reads a value without prop drilling ──
const DemoThemeCtx = createContext('light');
function ThemeDeepChild() {
  const theme = useContext(DemoThemeCtx);
  return <div className={'rounded-lg border p-3 text-[13px] ' + (theme === 'dark' ? 'border-violet bg-violet/10 text-ink' : 'border-line bg-bg3/60 text-inksoft')}>Deep child reads theme: <span className="font-mono">{theme}</span></div>;
}
function ThemeMiddle() {
  // passes nothing down — the child reads context directly
  return <div className="rounded-lg border border-dashed border-line p-3"><div className="mb-2 text-[11px] text-inkfaint">Middle (passes no props)</div><ThemeDeepChild /></div>;
}
function ContextThemeDemo() {
  const [theme, setTheme] = useState('light');
  return (
    <div className={card}>
      <DemoThemeCtx.Provider value={theme}>
        <button className={btn} onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}>Toggle theme</button>
        <div className="mt-3"><ThemeMiddle /></div>
      </DemoThemeCtx.Provider>
      <p className="mt-3 text-[12px] leading-relaxed text-inkfaint">
        The deep child reads the theme straight from context; the middle component passes nothing. Context lets data skip the components in between.
      </p>
    </div>
  );
}

// ── DOM refs: reach the actual node for imperative browser APIs ──
function DomRefDemo() {
  const inputRef = useRef(null);
  const boxRef = useRef(null);
  return (
    <div className={card}>
      <div className="flex gap-2">
        <input ref={inputRef} placeholder="focus me →" className="w-full rounded border border-line bg-bg px-2 py-1.5 text-[13px] text-ink" />
        <button className={btn} onClick={() => inputRef.current && inputRef.current.focus()}>Focus</button>
      </div>
      <div ref={boxRef} className="mt-3 h-24 overflow-auto rounded border border-line bg-bg p-2 text-[12px] text-inksoft">
        {Array.from({ length: 18 }).map((_, i) => <div key={i}>line {i + 1}</div>)}
      </div>
      <button className={btn + ' mt-2'} onClick={() => boxRef.current && boxRef.current.scrollTo({ top: 9999, behavior: 'smooth' })}>Scroll box to bottom</button>
      <p className="mt-3 text-[12px] leading-relaxed text-inkfaint">
        A ref gives you the real DOM node, so you can call imperative browser APIs — <span className="font-mono">focus()</span>, <span className="font-mono">scrollTo()</span>, measuring — that have no declarative equivalent.
      </p>
    </div>
  );
}

// ── effects synchronize: connect on mount / on change, disconnect on cleanup ──
function EffectSyncDemo() {
  const [roomId, setRoomId] = useState('general');
  const [log, setLog] = useState([]);
  useEffect(() => {
    setLog((l) => [...l, '🔌 connect → ' + roomId]);
    return () => setLog((l) => [...l, '✕ disconnect ← ' + roomId]);
  }, [roomId]);
  return (
    <div className={card}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[12px] text-inksoft">room:</span>
        {['general', 'random', 'help'].map((r) => (
          <button key={r} className={seg(roomId === r)} onClick={() => setRoomId(r)}>{r}</button>
        ))}
        <button className={btn} onClick={() => setLog([])}>clear</button>
      </div>
      <ol className="mt-3 max-h-32 space-y-0.5 overflow-auto">
        {log.map((line, i) => <li key={i} className={'text-[12px] ' + (line[0] === '✕' ? 'text-rose' : 'text-teal')}>{line}</li>)}
      </ol>
      <p className="mt-3 text-[12px] leading-relaxed text-inkfaint">
        The effect connects on mount and reconnects whenever <span className="font-mono">roomId</span> changes — cleanup disconnects the old room first. It is synchronizing an external system (the connection) with React state.
      </p>
    </div>
  );
}

// ── custom hook: reuse stateful logic, not state ──
function useCounter(step) {
  const [n, setN] = useState(0);
  return { n, inc: () => setN((v) => v + step), reset: () => setN(0) };
}
function CustomHookDemo() {
  const a = useCounter(1);
  const b = useCounter(5);
  return (
    <div className={card}>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg border border-line bg-bg3/60 p-3 text-center">
          <div className="font-mono text-[10px] text-inkfaint">useCounter(1)</div>
          <div className="my-1 font-display text-2xl text-ink">{a.n}</div>
          <button className={btn} onClick={a.inc}>+1</button>
        </div>
        <div className="rounded-lg border border-line bg-bg3/60 p-3 text-center">
          <div className="font-mono text-[10px] text-inkfaint">useCounter(5)</div>
          <div className="my-1 font-display text-2xl text-ink">{b.n}</div>
          <button className={btn} onClick={b.inc}>+5</button>
        </div>
      </div>
      <p className="mt-3 text-[12px] leading-relaxed text-inkfaint">
        Both panels share one <span className="font-mono">useCounter</span> hook for the logic, but each call gets its <em>own</em> independent state. Custom hooks reuse stateful logic — not the state itself.
      </p>
    </div>
  );
}

const DEMOS = {
  'render-count': RenderCountDemo, keys: KeysDemo, controlled: ControlledDemo,
  'ref-counter': RefVsStateDemo, 'stale-closure': StaleClosureDemo,
  'effect-timing': EffectTimingDemo, usememo: UseMemoCountDemo,
  'context-rerender': ContextRerenderDemo, 'race-condition': RaceConditionDemo,
  'virtual-list': VirtualListDemo, 'error-boundary': ErrorBoundaryDemo,
  'strict-mode': StrictModeDemo, suspense: SuspenseDemo,
  props: PropsDemo, conditional: ConditionalDemo,
  'state-memory': StateMemoryDemo, 'state-batching': BatchingDemo, 'array-state': ArrayStateDemo,
  'status-states': StatusFormDemo, 'lifting-state': LiftingStateDemo, 'preserve-reset': PreserveResetDemo,
  reducer: ReducerDemo, 'context-theme': ContextThemeDemo,
  'dom-ref': DomRefDemo, 'effect-sync': EffectSyncDemo, 'custom-hook': CustomHookDemo,
};

// Exported so a test can assert every authored `demo` block references a real demo.
export const DEMO_IDS = Object.keys(DEMOS);

export default function ReactDemo({ id }) {
  const Cmp = DEMOS[id];
  if (!Cmp) return null;
  return <Cmp />;
}
