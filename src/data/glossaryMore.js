// Frontload glossary — second volume. Each entry is its own indexable page:
// a short one-line definition for the index list and SEO meta, then a detailed
// body built from the shared block vocab. Content is original — written in our
// own words and cross-checked against the documented behaviour of React, the
// CSS specifications, and the relevant web platform / network specs; no prose
// or code is reproduced from any source.
//
// Block vocab (a subset of the question schema — no demo/diagram/practice here):
//   { t:'p'|'h'|'ul'|'ol'|'note'|'warn', v }   prose ('p' may contain authored inline HTML; escape bare < as &lt;)
//   { t:'code', v, caption? }                   static, highlighted source (never executable here)
// Practice deep-links live in the top-level `practice` field, not in blocks.

export const glossaryMore = [
  {
    term: 'Virtual DOM',
    slug: 'virtual-dom',
    aliases: ['vdom'],
    categories: ['React'],
    short: 'An in-memory tree of elements React diffs to compute the minimal real-DOM updates.',
    blocks: [
      { t: 'p', v: 'The Virtual DOM is a lightweight, in-memory representation of what the UI should look like — a tree of plain JavaScript objects describing elements, their props, and their children. React keeps this tree and uses it to figure out the smallest set of changes needed to the real DOM.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'When state changes, React re-runs your component and produces a <em>new</em> element tree. It then compares that new tree against the previous one and applies only the differences to the actual DOM. Touching the real DOM is comparatively expensive — layout, style recalculation, paint — so batching the changes into one targeted update is what the Virtual DOM buys you.' },
      { t: 'p', v: 'A "virtual" element is just the return value of <code>React.createElement</code>, which is what JSX compiles to. It is data, not a DOM node.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'JSX is sugar for createElement — the element tree is plain objects.', v: `// This JSX...
const el = <button className="primary">Save</button>;

// ...compiles to roughly this:
const el = React.createElement(
  'button',
  { className: 'primary' },
  'Save',
);
// el is an object: { type: 'button', props: { className: 'primary', children: 'Save' } }` },
      { t: 'h', v: 'Why it matters' },
      { t: 'ul', v: [
        'You write UI as a function of state and describe the <em>result</em>, not the imperative DOM mutations to get there.',
        'React can batch and minimise DOM writes, which is the slow part of rendering.',
        'The same diffing model lets React target different renderers (DOM, native) from one component tree.',
      ] },
      { t: 'note', v: 'The Virtual DOM is a means, not a guarantee of speed. Re-running a component and diffing its tree still costs CPU; for very large trees a hand-tuned imperative update can beat it. The win is in developer model and consistency, with good-enough performance for the vast majority of UIs.' },
      { t: 'warn', v: 'A common misconception is that the Virtual DOM makes React "fast" in absolute terms. It does not — diffing is overhead you would not pay with raw DOM calls. It makes React <em>fast enough while staying declarative</em>. If a component re-renders far more than it should, the Virtual DOM will not save you; you still need memoisation and stable references.' },
    ],
    practice: [{ mode: 'reactq', label: 'React interview questions' }],
    see: ['reconciliation', 'key-prop', 'react-memo'],
  },
  {
    term: 'Reconciliation',
    slug: 'reconciliation',
    aliases: ['diffing', 'diff algorithm'],
    categories: ['React'],
    short: 'The process React uses to diff a new element tree against the old and update the DOM.',
    blocks: [
      { t: 'p', v: 'Reconciliation is the algorithm React runs to decide what changed between the previously rendered element tree and the newly rendered one, and what real-DOM operations are needed to reflect that change.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A general tree-diff is O(n³), which is far too slow for UI. React reduces it to roughly O(n) with two heuristics: elements of <em>different types</em> produce different trees (so React tears down and rebuilds rather than diffing across a type change), and developers can hint at which children are stable across renders using the <code>key</code> prop.' },
      { t: 'ul', v: [
        'Same element type → React keeps the DOM node and updates only the changed props.',
        'Different element type → React unmounts the old subtree and mounts a fresh one, losing its state.',
        'Lists of children → React matches old and new children by <code>key</code>, so reorders and insertions move existing nodes instead of rebuilding them.',
      ] },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Switching the element type throws away the subtree and its state.', v: `// On a state flip, this remounts everything inside — the <input> loses focus
// and its uncontrolled value, because <div> and <section> are different types.
return isEditing
  ? <div><input defaultValue={name} /></div>
  : <section><input defaultValue={name} /></section>;

// Keeping a stable wrapper type lets React reconcile in place.
return <div>{isEditing ? <input defaultValue={name} /> : <span>{name}</span>}</div>;` },
      { t: 'note', v: 'State is tied to a component\'s <em>position</em> in the tree, not to its identity in your source. Render the same component type at the same position and its state survives; change the type or the position and React treats it as a new component.' },
      { t: 'warn', v: 'Using an array index as a <code>key</code> defeats reconciliation for any list that can reorder, insert, or delete in the middle — React matches the wrong old node to the wrong new one, and component state and DOM (like input contents) bleed across rows.' },
    ],
    practice: [{ mode: 'reactq', label: 'React interview questions' }],
    see: ['virtual-dom', 'key-prop', 'react-memo'],
  },
  {
    term: 'Hydration',
    slug: 'hydration',
    aliases: ['rehydration'],
    categories: ['React', 'Performance'],
    short: 'Attaching React event handlers and state to server-rendered HTML already in the page.',
    blocks: [
      { t: 'p', v: 'Hydration is what turns static, server-rendered HTML into a live React application. The server sends fully-formed markup so the page is visible immediately; then React runs on the client, walks that existing DOM, and attaches event listeners and internal state to it instead of recreating it from scratch.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'On the client you call <code>hydrateRoot</code> (rather than <code>createRoot</code>). React renders your component tree, but expects the resulting structure to <em>match</em> the HTML the server produced. When it matches, React adopts the existing nodes and only wires up interactivity — it does not throw away and re-create the DOM.' },
      { t: 'code', caption: 'hydrateRoot adopts existing server HTML instead of building it fresh.', v: `import { hydrateRoot } from 'react-dom/client';

// The HTML for <App /> is already in the page, sent by the server.
hydrateRoot(document.getElementById('root'), <App />);

// A plain client-only app would discard and rebuild that markup:
// createRoot(document.getElementById('root')).render(<App />);` },
      { t: 'h', v: 'When you encounter it' },
      { t: 'ul', v: [
        'Server-side rendering (SSR): HTML generated per request, then hydrated.',
        'Static site generation (SSG): HTML built ahead of time, then hydrated.',
        'Frameworks (Next.js, Remix) that render on the server by default rely on hydration to deliver interactivity.',
      ] },
      { t: 'note', v: 'Between the HTML appearing and hydration finishing, the page looks interactive but is not — clicks may do nothing. This gap is why streaming SSR, selective hydration, and React Server Components exist: to shrink or eliminate the cost of making a large tree interactive all at once.' },
      { t: 'warn', v: 'A hydration mismatch — the server HTML differs from what the client first renders — produces warnings and can break the UI. The usual culprits are rendering non-deterministic values (<code>Date.now()</code>, <code>Math.random()</code>) or branching on <code>window</code> during the initial render. Defer browser-only output to an effect so the first client render matches the server.' },
    ],
    practice: [{ mode: 'reactq', label: 'React interview questions' }],
    see: ['rendering-strategies', 'virtual-dom', 'core-web-vitals', 'critical-rendering-path'],
  },
  {
    term: 'CSR vs SSR vs SSG',
    slug: 'rendering-strategies',
    aliases: ['client-side rendering', 'server-side rendering', 'static site generation', 'isr'],
    categories: ['React', 'Performance', 'Web Platform'],
    short: 'Where and when HTML is generated: in the browser, per request, or at build time.',
    blocks: [
      { t: 'p', v: 'Rendering strategy is the question of <em>where</em> your HTML is produced and <em>when</em>. The three classic answers are client-side rendering (CSR), server-side rendering (SSR), and static site generation (SSG). They trade off time-to-content, freshness of data, and server cost.' },
      { t: 'h', v: 'The three strategies' },
      { t: 'ul', v: [
        '<strong>CSR</strong> — the server sends a near-empty HTML shell plus a JS bundle; the browser fetches data and renders everything. Cheap to host, but the user stares at a blank page until JS loads and runs.',
        '<strong>SSR</strong> — the server renders full HTML <em>per request</em>, so content is visible immediately and reflects live data. Costs server CPU per request and still needs hydration to become interactive.',
        '<strong>SSG</strong> — HTML is rendered once <em>at build time</em> and served as static files (ideal for a CDN). Fastest and cheapest to serve, but content is frozen until the next build.',
      ] },
      { t: 'h', v: 'In between' },
      { t: 'p', v: 'Real apps mix these. Incremental Static Regeneration (ISR) serves static pages but rebuilds them in the background on a schedule. React Server Components and streaming SSR send rendered output progressively. The choice is usually per-route, not per-app.' },
      { t: 'h', v: 'How to choose' },
      { t: 'ul', v: [
        'Content rarely changes and SEO matters (marketing, docs, blog) → SSG.',
        'Content is per-request or personalised and must be fresh (dashboards behind auth, feeds) → SSR.',
        'Highly interactive app behind a login where SEO and first paint matter less → CSR is acceptable.',
      ] },
      { t: 'note', v: 'SSR and SSG both produce real HTML, so both need <em>hydration</em> on the client to become interactive. The difference between them is purely timing — request-time vs build-time — not whether React runs in the browser afterwards.' },
      { t: 'warn', v: 'Do not reach for SSR reflexively "for performance". SSR adds server cost and a hydration step, and a poorly-tuned SSR app can feel slower than a well-split CSR app. Match the strategy to the route\'s data freshness and SEO needs, not to a blanket rule.' },
    ],
    practice: [{ mode: 'reactq', label: 'React interview questions' }],
    see: ['hydration', 'core-web-vitals', 'critical-rendering-path', 'code-splitting'],
  },
  {
    term: 'Key prop',
    slug: 'key-prop',
    aliases: ['react key', 'keys'],
    categories: ['React'],
    short: 'A stable identity React uses to match list children across renders during reconciliation.',
    blocks: [
      { t: 'p', v: 'The <code>key</code> is a special prop you give to elements rendered in a list. It tells React which child is which across renders, so when the list changes React can move, keep, or remove the right DOM nodes and component state instead of guessing.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'During reconciliation React matches old and new children <em>by key</em>, not by position. A child whose key persists is treated as the same element and updated in place; a key that disappears means that element unmounts; a new key means a fresh mount. Without keys, React falls back to matching by index, which is only correct if the list never reorders.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A stable, data-derived key keeps each row matched to its data.', v: `function TodoList({ todos }) {
  return (
    <ul>
      {todos.map((todo) => (
        // todo.id is stable and unique — survives reorders and deletes
        <li key={todo.id}>{todo.text}</li>
      ))}
    </ul>
  );
}` },
      { t: 'reactdemo', caption: 'Type into the inputs, then reverse the list. Because each row is keyed by its stable id, React keeps each input matched to its row and the typed text follows the right item instead of staying put by position.', jsx: 'function App() {\n  const [rows, setRows] = useState([\n    { id: 1, name: String.fromCharCode(82, 101, 100) },\n    { id: 2, name: String.fromCharCode(71, 114, 101, 101, 110) },\n    { id: 3, name: String.fromCharCode(66, 108, 117, 101) },\n  ]);\n  return (\n    <div>\n      <button onClick={() => setRows((r) => [...r].reverse())}>Reverse order</button>\n      <ul style={{ listStyle: String.fromCharCode(110, 111, 110, 101), padding: 0, marginTop: 12 }}>\n        {rows.map((row) => (\n          <li key={row.id} style={{ display: String.fromCharCode(102, 108, 101, 120), gap: 8, alignItems: String.fromCharCode(99, 101, 110, 116, 101, 114), marginBottom: 8 }}>\n            <span style={{ width: 56, color: String.fromCharCode(35, 54, 98, 55, 50, 56, 48) }}>id {row.id}</span>\n            <input defaultValue={row.name} />\n          </li>\n        ))}\n      </ul>\n      <p style={{ color: String.fromCharCode(35, 54, 98, 55, 50, 56, 48) }}>Stable keys preserve each input as it moves.</p>\n    </div>\n  );\n}' },
      { t: 'h', v: 'Rules for good keys' },
      { t: 'ul', v: [
        'Unique among siblings (not globally) — keys only need to be distinct within one list.',
        'Stable across renders — derive them from the data\'s identity (an id), not from render order.',
        'Do not generate keys at render time (e.g. <code>Math.random()</code>) — a new key every render remounts the element and destroys its state.',
      ] },
      { t: 'note', v: 'You can also use <code>key</code> deliberately to <em>force</em> a remount: changing the key on a component throws away its state and mounts it fresh. This is handy to reset an uncontrolled form when, say, the selected user changes.' },
      { t: 'warn', v: 'Using the array index as a key is the classic bug. For a list that can insert, delete, or reorder in the middle, index keys cause React to associate the wrong old state and DOM with the wrong new item — checkbox states and input values appear to "stick" to the wrong rows.' },
    ],
    practice: [{ mode: 'ui', id: 'todo', label: 'Todo List challenge' }, { mode: 'reactq', label: 'React interview questions' }],
    see: ['reconciliation', 'virtual-dom', 'react-memo'],
  },
  {
    term: 'useEffect',
    slug: 'useeffect',
    aliases: ['effect hook', 'side effects'],
    categories: ['React'],
    short: 'A React hook that runs side effects after render and re-runs when its dependencies change.',
    blocks: [
      { t: 'p', v: '<code>useEffect</code> lets a function component run side effects — work that reaches outside React\'s render, like subscriptions, timers, logging, or manually touching the DOM. The effect runs <em>after</em> the browser has painted, so it never blocks the visible update.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'You pass a function and a dependency array. React runs the function after every render where a dependency changed. If the function returns a <em>cleanup</em> function, React runs that cleanup before the next effect run and when the component unmounts. The dependency array controls the timing entirely.' },
      { t: 'code', caption: 'Subscribe in the effect, unsubscribe in the cleanup, re-run when roomId changes.', v: `useEffect(() => {
  const conn = connect(roomId);          // set up
  conn.on('message', handleMessage);

  return () => {
    conn.off('message', handleMessage);  // cleanup before next run / on unmount
    conn.close();
  };
}, [roomId]); // re-run only when roomId changes` },
      { t: 'reactdemo', caption: 'Start the timer and an effect sets up a setInterval; the cleanup clears it. Stopping (or unmounting) runs the cleanup, so no interval leaks. The dependency array holds the running flag, so toggling it tears down and rebuilds the effect.', jsx: 'function App() {\n  const [running, setRunning] = useState(false);\n  const [seconds, setSeconds] = useState(0);\n  useEffect(() => {\n    if (!running) return;\n    const id = setInterval(() => setSeconds((s) => s + 1), 1000);\n    return () => clearInterval(id);\n  }, [running]);\n  return (\n    <div style={{ font: String.fromCharCode(49, 54, 112, 120) + String.fromCharCode(32) + String.fromCharCode(115, 121, 115, 116, 101, 109, 45, 117, 105) }}>\n      <div style={{ fontSize: 40, fontWeight: 700, fontVariantNumeric: String.fromCharCode(116, 97, 98, 117, 108, 97, 114, 45, 110, 117, 109, 115) }}>{seconds}s</div>\n      <button onClick={() => setRunning((r) => !r)}>{running ? String.fromCharCode(83, 116, 111, 112) : String.fromCharCode(83, 116, 97, 114, 116)}</button>\n      <button onClick={() => { setRunning(false); setSeconds(0); }} style={{ marginLeft: 8 }}>Reset</button>\n      <p style={{ color: String.fromCharCode(35, 54, 98, 55, 50, 56, 48) }}>{running ? String.fromCharCode(69, 102, 102, 101, 99, 116, 32, 97, 99, 116, 105, 118, 101, 58, 32, 105, 110, 116, 101, 114, 118, 97, 108, 32, 114, 117, 110, 110, 105, 110, 103, 46) : String.fromCharCode(69, 102, 102, 101, 99, 116, 32, 99, 108, 101, 97, 110, 101, 100, 32, 117, 112, 58, 32, 110, 111, 32, 105, 110, 116, 101, 114, 118, 97, 108, 46)}</p>\n    </div>\n  );\n}' },
      { t: 'h', v: 'The dependency array' },
      { t: 'ul', v: [
        '<code>[]</code> — run once after the first render; cleanup runs on unmount.',
        '<code>[a, b]</code> — run after the first render and whenever <code>a</code> or <code>b</code> changes (by <code>Object.is</code>).',
        'omitted — run after <em>every</em> render. Rarely what you want.',
      ] },
      { t: 'note', v: 'Not every computation belongs in an effect. If a value can be derived during render from props and state, compute it inline (or with <code>useMemo</code>) — do not mirror it into state inside an effect. Effects are for synchronising with systems outside React, not for transforming data.' },
      { t: 'warn', v: 'Omitting a value the effect uses from the dependency array gives you a stale closure: the effect keeps reading the value from the render it was created in. Include every reactive value the effect reads, and if that causes too many re-runs, fix the dependency (move it into a ref, memoise the function, or split the effect) rather than lying to the array.' },
    ],
    practice: [{ mode: 'reactq', label: 'React interview questions' }, { mode: 'ui', id: 'autocomplete', label: 'Debounced search challenge' }],
    see: ['react-context', 'react-memo', 'closure', 'abortcontroller'],
  },
  {
    term: 'Context',
    slug: 'react-context',
    aliases: ['usecontext', 'react context', 'provider'],
    categories: ['React'],
    short: 'A React mechanism for passing data down the tree without threading props through every level.',
    blocks: [
      { t: 'p', v: 'Context lets a component make a value available to every component below it in the tree, without passing that value through each intermediate component as a prop. It solves "prop drilling" — the tedium of forwarding a value through layers that do not use it themselves.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'You create a context with <code>createContext</code>, wrap a subtree in its <code>&lt;Context.Provider value={...}&gt;</code>, and read the value anywhere inside with <code>useContext</code>. Any consumer re-renders when the provider\'s <code>value</code> changes.' },
      { t: 'code', caption: 'Provide a value at the top, consume it anywhere below with useContext.', v: `const ThemeContext = createContext('light');

function App() {
  return (
    <ThemeContext.Provider value="dark">
      <Toolbar />
    </ThemeContext.Provider>
  );
}

function Toolbar() {
  // No props threaded through — read directly from context
  const theme = useContext(ThemeContext);
  return <button className={theme}>Toggle</button>;
}` },
      { t: 'reactdemo', caption: 'A ThemeContext created with React.createContext, a Provider holding the current theme, and a deeply nested consumer reading it with useContext. Toggling the theme at the top propagates straight down to the consumer without any props passed through Toolbar.', jsx: 'var ThemeContext = React.createContext(String.fromCharCode(108, 105, 103, 104, 116));\nfunction Label() {\n  const theme = useContext(ThemeContext);\n  const dark = theme === String.fromCharCode(100, 97, 114, 107);\n  return (\n    <span style={{ padding: String.fromCharCode(54, 112, 120, 32, 49, 50, 112, 120), borderRadius: 6, background: dark ? String.fromCharCode(35, 49, 101, 50, 57, 51, 98) : String.fromCharCode(35, 102, 49, 102, 53, 102, 57), color: dark ? String.fromCharCode(35, 102, 56, 102, 97, 102, 99) : String.fromCharCode(35, 48, 102, 49, 55, 50, 97) }}>\n      Nested consumer reads: {theme}\n    </span>\n  );\n}\nfunction Toolbar() {\n  return <div style={{ padding: 12 }}><Label /></div>;\n}\nfunction App() {\n  const [theme, setTheme] = useState(String.fromCharCode(108, 105, 103, 104, 116));\n  return (\n    <ThemeContext.Provider value={theme}>\n      <button onClick={() => setTheme((t) => (t === String.fromCharCode(108, 105, 103, 104, 116) ? String.fromCharCode(100, 97, 114, 107) : String.fromCharCode(108, 105, 103, 104, 116)))}>Toggle theme</button>\n      <Toolbar />\n    </ThemeContext.Provider>\n  );\n}' },
      { t: 'h', v: 'Good uses' },
      { t: 'ul', v: [
        'Genuinely global, slow-changing data: theme, current user, locale, feature flags.',
        'Dependency injection — handing a service or client down without wiring props.',
        'Avoiding deep prop drilling where many descendants need the same value.',
      ] },
      { t: 'note', v: 'Context is not a state manager. It is a transport mechanism for a value you already manage (with <code>useState</code>, <code>useReducer</code>, or an external store). For complex, frequently-updating global state, a dedicated store often pairs better with — or replaces — context.' },
      { t: 'warn', v: 'Every consumer re-renders whenever the provider <code>value</code> changes <em>by identity</em>. Passing an inline object/array literal as <code>value</code> creates a new reference every render, re-rendering all consumers each time the provider renders. Memoise the value, and split frequently-changing data into a separate context from stable data.' },
    ],
    practice: [{ mode: 'reactq', label: 'React interview questions' }],
    see: ['useeffect', 'react-memo', 'immutability'],
  },
  {
    term: 'React.memo',
    slug: 'react-memo',
    aliases: ['memo', 'memoized component'],
    categories: ['React', 'Performance'],
    short: 'A higher-order component that skips re-rendering when a component\'s props are unchanged.',
    blocks: [
      { t: 'p', v: '<code>React.memo</code> wraps a component so that, when its parent re-renders, React skips re-rendering the wrapped component if its props are shallowly equal to the previous props. It is a render-skipping optimisation, not a behaviour change.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'By default a child re-renders whenever its parent does, regardless of whether its props changed. <code>memo</code> inserts a shallow prop comparison: if every prop is the same reference (by <code>Object.is</code>) as last time, React reuses the previous render output and skips the component and its subtree.' },
      { t: 'code', caption: 'memo skips the re-render only when props are referentially equal.', v: `const Row = React.memo(function Row({ label, onSelect }) {
  return <li onClick={onSelect}>{label}</li>;
});

// In the parent, the callback must be stable or memo is defeated:
const onSelect = useCallback(() => select(id), [id]);
// A fresh inline () => select(id) every render would make Row re-render anyway.` },
      { t: 'reactdemo', caption: 'The parent counter re-renders on every click, but the React.memo child receives the same stable label prop and its render count stays put. Change the childs prop (rename it) and only then does the child re-render.', jsx: 'var Child = React.memo(function Child({ label }) {\n  const renders = useRef(0);\n  renders.current += 1;\n  return (\n    <div style={{ marginTop: 12, padding: 12, borderRadius: 6, background: String.fromCharCode(35, 102, 48, 102, 100, 102, 52) }}>\n      <div>Child prop: <strong>{label}</strong></div>\n      <div style={{ color: String.fromCharCode(35, 54, 98, 55, 50, 56, 48) }}>Child render count: {renders.current}</div>\n    </div>\n  );\n});\nfunction App() {\n  const [count, setCount] = useState(0);\n  const [label, setLabel] = useState(String.fromCharCode(115, 116, 97, 98, 108, 101));\n  return (\n    <div style={{ font: String.fromCharCode(49, 54, 112, 120, 32, 115, 121, 115, 116, 101, 109, 45, 117, 105) }}>\n      <button onClick={() => setCount((c) => c + 1)}>Re-render parent (count {count})</button>\n      <button onClick={() => setLabel((l) => l + String.fromCharCode(33))} style={{ marginLeft: 8 }}>Change child prop</button>\n      <Child label={label} />\n      <p style={{ color: String.fromCharCode(35, 54, 98, 55, 50, 56, 48) }}>Bumping the parent count leaves the child render count unchanged; the child only re-renders when label changes.</p>\n    </div>\n  );\n}' },
      { t: 'h', v: 'When it helps' },
      { t: 'ul', v: [
        'The component renders often because of its parent, but its own props rarely change.',
        'The component or its subtree is genuinely expensive to render (large lists, heavy markup).',
        'Its props are stable references — primitives, or objects/callbacks memoised with <code>useMemo</code> / <code>useCallback</code>.',
      ] },
      { t: 'note', v: 'You can pass a custom comparison function as the second argument to <code>memo</code> for non-shallow cases, but reach for it rarely — a custom comparator that is wrong (returns equal when props differ) silently skips needed updates.' },
      { t: 'warn', v: 'Wrapping everything in <code>memo</code> is a net loss: the shallow comparison itself costs work on every render, and it is defeated the moment a parent passes a new object, array, or inline function as a prop. Profile first, memoise the few hot spots, and make sure the props you pass are actually stable — otherwise <code>memo</code> just adds overhead.' },
    ],
    practice: [{ mode: 'reactq', label: 'React interview questions' }],
    see: ['memoization', 'reconciliation', 'virtual-dom', 'pure-function'],
  },
  {
    term: 'CSS specificity',
    slug: 'specificity',
    aliases: ['specificity'],
    categories: ['CSS'],
    short: 'The weight system that decides which CSS rule wins when several target the same element.',
    blocks: [
      { t: 'p', v: 'Specificity is how the browser breaks ties between conflicting CSS declarations. When more than one rule sets the same property on the same element, the browser computes a specificity score for each selector and the highest score wins. Equal scores fall back to source order — the last one defined wins.' },
      { t: 'h', v: 'How it is calculated' },
      { t: 'p', v: 'Specificity is a tuple, conventionally written as three numbers (a, b, c), compared left to right:' },
      { t: 'ul', v: [
        '<strong>a</strong> — number of ID selectors (<code>#id</code>).',
        '<strong>b</strong> — number of class, attribute, and pseudo-class selectors (<code>.cls</code>, <code>[type]</code>, <code>:hover</code>).',
        '<strong>c</strong> — number of element (type) and pseudo-element selectors (<code>div</code>, <code>::before</code>).',
      ] },
      { t: 'p', v: 'The universal selector <code>*</code> and combinators (<code>></code>, <code>+</code>, <code>~</code>) add nothing. A higher category always beats any amount of a lower one: one ID outranks any number of classes.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Specificity scores compared left to right; (1,0,0) beats (0,2,1).', v: `#nav .item a { color: red; }   /* (1,1,1) — one ID, one class, one element */
.menu .item a { color: blue; } /* (0,2,1) — two classes, one element */
/* The link is red: the ID in the first selector wins on the first slot. */

#nav { color: green; }         /* (1,0,0) still beats .menu .item a (0,2,1) */` },
      { t: 'cssdemo', caption: 'Both rules set a colour on the same link; the higher-specificity selector wins regardless of source order.', css: '.menu .item a { color: #2563eb; } /* (0,2,1) */\n#nav .item a { color: #dc2626; } /* (1,1,1) wins */\n.demo { font: 16px system-ui, sans-serif; line-height: 1.7; }\n.demo p { margin: 0 0 8px; }\n.demo a { font-weight: 700; text-decoration: none; }\n.demo .tag { font-size: 12px; color: #6b7280; }', html: '<div class="demo">\n  <nav id="nav"><span class="item"><a href="#">This link is red</a></span></nav>\n  <p class="tag">.menu .item a says blue (0,2,1); #nav .item a says red (1,1,1).</p>\n  <p class="tag">The single ID beats two classes, so red wins even though blue is declared first.</p>\n</div>' },
      { t: 'note', v: 'Inline styles (the <code>style</code> attribute) rank above any selector, and <code>!important</code> overrides everything except another <code>!important</code> of equal-or-higher specificity. Treat both as last resorts — they short-circuit the cascade and make later overrides painful.' },
      { t: 'warn', v: 'Winning a cascade fight by piling on selectors (<code>.a .b .c .d</code>) or reaching for <code>!important</code> creates a specificity arms race: the next override has to be even more specific. Keep selectors flat and rely on source order and a naming convention like BEM, so specificity stays low and predictable.' },
    ],
    practice: [{ mode: 'css', label: 'CSS challenges' }],
    see: ['box-model', 'bem', 'critical-rendering-path'],
  },
  {
    term: 'Box model',
    slug: 'box-model',
    aliases: ['box-sizing', 'css box model'],
    categories: ['CSS'],
    short: 'How CSS sizes an element: content wrapped by padding, border, and margin.',
    blocks: [
      { t: 'p', v: 'Every element the browser lays out is a rectangular box made of four nested areas: the <strong>content</strong> box, the <strong>padding</strong> around it, the <strong>border</strong> around that, and the <strong>margin</strong> outside the border. Understanding which of these your <code>width</code> and <code>height</code> apply to is the box model.' },
      { t: 'h', v: 'The two box-sizing modes' },
      { t: 'p', v: 'The <code>box-sizing</code> property decides what <code>width</code>/<code>height</code> measure:' },
      { t: 'ul', v: [
        '<code>content-box</code> (the default) — <code>width</code> is the content area only. Padding and border are <em>added on top</em>, so a 200px-wide box with 20px padding and a 2px border is actually 244px wide.',
        '<code>border-box</code> — <code>width</code> includes content, padding, and border. A 200px-wide box stays 200px wide; padding and border eat into the content area instead of growing the box.',
      ] },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'border-box makes declared width the rendered width — the common reset.', v: `/* Apply to everything so declared sizes are predictable */
*, *::before, *::after {
  box-sizing: border-box;
}

.card {
  width: 200px;
  padding: 20px;
  border: 2px solid #ccc;
  /* content-box: rendered width = 200 + 40 + 4 = 244px
     border-box:  rendered width = 200px (padding + border fit inside) */
}` },
      { t: 'cssdemo', caption: 'The four nested areas made visible: orange margin, the bordered box, green padding, and the inner content area. All four use box-sizing: border-box.', css: '.demo { font: 14px system-ui, sans-serif; }\n.bm-margin { background: #fde68a; display: inline-block; padding: 24px; border-radius: 4px; }\n.bm-box { box-sizing: border-box; width: 220px; border: 6px solid #475569; padding: 24px; background: #bbf7d0; }\n.bm-content { background: #fff; padding: 16px; text-align: center; font-weight: 700; color: #0f172a; }\n.bm-label { color: #92400e; font-weight: 700; font-size: 12px; }', html: '<div class="demo">\n  <div class="bm-margin">\n    <span class="bm-label">margin</span>\n    <div class="bm-box">\n      <div class="bm-content">content<br><small style="font-weight:400;color:#475569">border + padding fit inside the 220px width</small></div>\n    </div>\n  </div>\n</div>' },
      { t: 'note', v: 'Margins do not count toward an element\'s size — they are space <em>outside</em> the box that pushes neighbours away. Vertical margins between block siblings also <em>collapse</em> (the larger of the two wins rather than summing), which surprises people debugging unexpected gaps.' },
      { t: 'warn', v: 'Mixing the default <code>content-box</code> with percentage widths plus fixed padding is the classic source of layouts that overflow their container. Setting <code>box-sizing: border-box</code> globally is the standard fix so that <code>width: 50%</code> plus padding still fits.' },
    ],
    practice: [{ mode: 'css', label: 'CSS challenges' }],
    see: ['flexbox', 'css-grid', 'specificity', 'reflow-and-repaint'],
  },
  {
    term: 'Flexbox',
    slug: 'flexbox',
    aliases: ['flex', 'flexible box layout'],
    categories: ['CSS'],
    short: 'A one-dimensional CSS layout model that distributes space along a single axis.',
    blocks: [
      { t: 'p', v: 'Flexbox is a layout model for arranging items in a single dimension — a row or a column — and distributing space and alignment among them. It excels at component-level layout: toolbars, button groups, cards, centring.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'You make a container a flex container with <code>display: flex</code>. Its direct children become flex items laid out along the <strong>main axis</strong> (set by <code>flex-direction</code>); the perpendicular direction is the <strong>cross axis</strong>. <code>justify-content</code> distributes items along the main axis, <code>align-items</code> aligns them on the cross axis.' },
      { t: 'code', caption: 'A flex row that spaces items out and centres them vertically.', v: `.toolbar {
  display: flex;
  flex-direction: row;        /* main axis is horizontal */
  justify-content: space-between; /* spread along the main axis */
  align-items: center;        /* centre on the cross axis */
  gap: 12px;
}

.toolbar .spacer {
  flex: 1;                    /* grow to absorb leftover space */
}` },
      { t: 'cssdemo', caption: 'A flex row with justify-content: space-between and align-items: center — items of different heights line up on the cross axis and spread along the main axis.', css: '.demo { font: 14px system-ui, sans-serif; }\n.fb-row { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 16px; background: #f1f5f9; border-radius: 8px; min-height: 90px; }\n.fb-item { background: #6366f1; color: #fff; border-radius: 6px; padding: 8px 14px; font-weight: 600; }\n.fb-item.tall { padding-top: 22px; padding-bottom: 22px; }', html: '<div class="demo">\n  <div class="fb-row">\n    <div class="fb-item">One</div>\n    <div class="fb-item tall">Two (taller)</div>\n    <div class="fb-item">Three</div>\n  </div>\n</div>' },
      { t: 'h', v: 'Item sizing with flex' },
      { t: 'ul', v: [
        '<code>flex-grow</code> — how much an item grows to fill leftover space relative to siblings.',
        '<code>flex-shrink</code> — how much it shrinks when space is tight.',
        '<code>flex-basis</code> — its starting size before grow/shrink apply. The <code>flex</code> shorthand sets all three.',
      ] },
      { t: 'note', v: 'Flexbox is one-dimensional: it lays out along a single axis at a time (wrapping is still per-line). When you need to align content in <em>both</em> rows and columns at once — a true grid — reach for CSS Grid instead.' },
      { t: 'warn', v: 'A flex item\'s default <code>min-width</code> is <code>auto</code>, not 0, which means it refuses to shrink below its content size. A long unbreakable string or a wide child can blow out the layout; set <code>min-width: 0</code> on the item (and often <code>overflow: hidden</code>) to let it shrink and truncate.' },
    ],
    practice: [{ mode: 'css', label: 'CSS challenges' }],
    see: ['css-grid', 'box-model', 'specificity'],
  },
  {
    term: 'CSS Grid',
    slug: 'css-grid',
    aliases: ['grid', 'grid layout'],
    categories: ['CSS'],
    short: 'A two-dimensional CSS layout model for placing items in rows and columns at once.',
    blocks: [
      { t: 'p', v: 'CSS Grid is a layout model for two dimensions at the same time — rows <em>and</em> columns. You define a grid of tracks on a container and place items into cells or spans, which makes it the right tool for page-level and component layouts that are genuinely grid-shaped.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Set <code>display: grid</code> and define the tracks with <code>grid-template-columns</code> and <code>grid-template-rows</code>. The <code>fr</code> unit distributes leftover space; <code>repeat()</code>, <code>minmax()</code>, and <code>auto-fit</code>/<code>auto-fill</code> let tracks respond to available width. Items can be placed explicitly with line numbers or named areas, or flow automatically.' },
      { t: 'code', caption: 'A responsive card grid that fits as many columns as will fit.', v: `.gallery {
  display: grid;
  /* As many >=200px columns as fit; each shares leftover space equally */
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.featured {
  grid-column: span 2; /* this item spans two columns */
}` },
      { t: 'cssdemo', caption: 'A three-column, two-row grid. The first item spans two columns; the rest flow into the remaining cells.', css: '.demo { font: 14px system-ui, sans-serif; }\n.gd-grid { display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: 60px 60px; gap: 10px; }\n.gd-cell { background: #0ea5e9; color: #fff; border-radius: 6px; display: flex; align-items: center; justify-content: center; font-weight: 700; }\n.gd-cell.span2 { grid-column: span 2; background: #0369a1; }', html: '<div class="demo">\n  <div class="gd-grid">\n    <div class="gd-cell span2">grid-column: span 2</div>\n    <div class="gd-cell">B</div>\n    <div class="gd-cell">C</div>\n    <div class="gd-cell">D</div>\n    <div class="gd-cell">E</div>\n  </div>\n</div>' },
      { t: 'h', v: 'When to use it' },
      { t: 'ul', v: [
        'Two-dimensional layouts: page scaffolding (header / sidebar / main / footer), dashboards, galleries.',
        'When you want items aligned across both rows and columns simultaneously.',
        'Responsive track counts without media queries, via <code>auto-fit</code> + <code>minmax()</code>.',
      ] },
      { t: 'note', v: 'Grid and Flexbox are complementary, not competitors. A common pattern is Grid for the overall page or section structure and Flexbox for the contents <em>within</em> each grid cell (a card\'s internal row of buttons, say).' },
      { t: 'warn', v: 'Grid lines are 1-indexed and you place items <em>between</em> lines, so an N-column grid has N+1 lines — <code>grid-column: 1 / 3</code> spans two columns, not three. Off-by-one placement bugs almost always trace back to confusing track count with line number.' },
    ],
    practice: [{ mode: 'css', label: 'CSS challenges' }],
    see: ['flexbox', 'box-model', 'specificity'],
  },
  {
    term: 'BEM',
    slug: 'bem',
    aliases: ['block element modifier', 'bem naming'],
    categories: ['CSS', 'Patterns'],
    short: 'A CSS class naming convention — Block, Element, Modifier — for flat, predictable styles.',
    blocks: [
      { t: 'p', v: 'BEM (Block, Element, Modifier) is a naming convention for CSS classes that encodes a component\'s structure into the class name itself. Its goal is flat, low-specificity, self-documenting styles that do not leak across components.' },
      { t: 'h', v: 'The three parts' },
      { t: 'ul', v: [
        '<strong>Block</strong> — a standalone, reusable component: <code>.card</code>, <code>.menu</code>.',
        '<strong>Element</strong> — a part that only makes sense inside its block, joined with two underscores: <code>.card__title</code>, <code>.menu__item</code>.',
        '<strong>Modifier</strong> — a variant or state, joined with two dashes: <code>.card--featured</code>, <code>.menu__item--active</code>.',
      ] },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Every selector is a single class — flat (0,1,0) specificity throughout.', v: `<div class="card card--featured">
  <h2 class="card__title">Pro plan</h2>
  <button class="card__cta card__cta--primary">Buy</button>
</div>

/* All single-class selectors, so the cascade stays predictable */
.card { border: 1px solid #ddd; }
.card--featured { border-color: gold; }
.card__title { font-size: 1.25rem; }
.card__cta--primary { background: navy; color: white; }` },
      { t: 'cssdemo', caption: 'A card Block with a __title and __cta Element, a --featured Block modifier, and a --primary Element modifier — every selector is a single flat class.', css: '.demo { font: 14px system-ui, sans-serif; }\n.card { border: 1px solid #ddd; border-radius: 8px; padding: 16px; max-width: 240px; }\n.card--featured { border-color: #f59e0b; box-shadow: 0 0 0 2px #fde68a; }\n.card__title { font-size: 1.2rem; margin: 0 0 12px; color: #0f172a; }\n.card__cta { border: none; border-radius: 6px; padding: 8px 16px; font: inherit; cursor: pointer; background: #e2e8f0; color: #0f172a; }\n.card__cta--primary { background: #1e3a8a; color: #fff; }', html: '<div class="card card--featured">\n  <h2 class="card__title">Pro plan</h2>\n  <button class="card__cta card__cta--primary">Buy</button>\n</div>' },
      { t: 'h', v: 'Why teams adopt it' },
      { t: 'ul', v: [
        'Selectors stay a single class deep, so specificity is uniformly low and overrides are predictable.',
        'A class name tells you which component it belongs to, reducing accidental cross-component bleed.',
        'It works with plain CSS — no build tooling required — which suits design systems and shared stylesheets.',
      ] },
      { t: 'note', v: 'BEM is one answer to scoping; CSS Modules, scoped styles in single-file components, and utility-first frameworks solve the same leak problem differently. The shared idea is to keep specificity flat and styles local — BEM does it through disciplined names rather than tooling.' },
      { t: 'warn', v: 'The trap is nesting elements in the name: a class like <code>.card__body__title</code> works against BEM. Elements describe membership in the <em>block</em>, not the DOM nesting depth — keep it <code>.card__title</code> however deeply nested the title is.' },
    ],
    practice: [{ mode: 'css', label: 'CSS challenges' }],
    see: ['specificity', 'box-model', 'flexbox'],
  },
  {
    term: 'Critical rendering path',
    slug: 'critical-rendering-path',
    aliases: ['crp', 'render path'],
    categories: ['Performance', 'Web Platform'],
    short: 'The sequence of steps the browser runs to turn HTML, CSS, and JS into pixels on screen.',
    blocks: [
      { t: 'p', v: 'The critical rendering path is the ordered work a browser does between receiving HTML and painting the first pixels: parsing markup and styles, building the render tree, computing layout, and painting. Optimising it means getting meaningful content on screen as fast as possible.' },
      { t: 'h', v: 'The steps' },
      { t: 'ol', v: [
        'Parse HTML into the <strong>DOM</strong> tree.',
        'Parse CSS into the <strong>CSSOM</strong> tree.',
        'Combine DOM + CSSOM into the <strong>render tree</strong> (visible nodes with their computed styles).',
        '<strong>Layout</strong> (reflow) — compute the geometry of every box.',
        '<strong>Paint</strong> — fill in pixels; <strong>composite</strong> layers to the screen.',
      ] },
      { t: 'h', v: 'What blocks it' },
      { t: 'p', v: 'CSS is render-blocking: the browser will not paint until the CSSOM is built, because it cannot style anything without knowing the rules. A plain <code>&lt;script&gt;</code> is parser-blocking: it pauses HTML parsing while it downloads and executes, because scripts can rewrite the DOM. These two facts drive most CRP optimisation.' },
      { t: 'h', v: 'How to optimise it' },
      { t: 'ul', v: [
        'Inline the small amount of CSS needed for above-the-fold content; defer the rest.',
        'Add <code>defer</code> (or <code>async</code>) to scripts so they do not block HTML parsing.',
        'Reduce the number of render-blocking resources and their size — fewer round trips, less to parse.',
      ] },
      { t: 'note', v: 'The critical rendering path is the mechanism; Core Web Vitals (especially Largest Contentful Paint) are how you measure whether your optimisations actually moved the user-visible result.' },
      { t: 'warn', v: 'A render-blocking stylesheet or a synchronous script in the <code>&lt;head&gt;</code> can delay first paint by the full time it takes to fetch and run — even if the rest of the page is ready. Audit head resources first; one blocking third-party script there can dominate your time-to-content.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['reflow-and-repaint', 'core-web-vitals', 'rendering-strategies', 'code-splitting'],
  },
  {
    term: 'Reflow & repaint',
    slug: 'reflow-and-repaint',
    aliases: ['layout thrashing', 'relayout', 'redraw'],
    categories: ['Performance', 'Web Platform'],
    short: 'Reflow recomputes element geometry; repaint redraws pixels — reflow is the costlier one.',
    blocks: [
      { t: 'p', v: 'When the page changes, the browser may have to redo part of the rendering work. <strong>Reflow</strong> (layout) recomputes the size and position of elements. <strong>Repaint</strong> redraws pixels for elements whose appearance changed but whose geometry did not. Reflow is the expensive one because it can cascade to the rest of the page.' },
      { t: 'h', v: 'What triggers each' },
      { t: 'ul', v: [
        '<strong>Reflow</strong> — changing <code>width</code>, <code>height</code>, <code>top</code>/<code>left</code>, font size, adding/removing DOM nodes, or anything that affects layout. A reflow of one element often forces its ancestors and descendants to relayout too.',
        '<strong>Repaint</strong> — changing <code>color</code>, <code>background</code>, <code>visibility</code>, <code>box-shadow</code> — appearance without geometry. Cheaper than reflow, but still not free.',
        '<strong>Compositing only</strong> — animating <code>transform</code> and <code>opacity</code> can be handled by the GPU on a separate layer, skipping layout and paint entirely.',
      ] },
      { t: 'h', v: 'Layout thrashing' },
      { t: 'p', v: 'The classic performance bug is interleaving DOM writes and layout reads in a loop. Reading a layout property (like <code>offsetHeight</code>) forces the browser to flush pending changes and reflow <em>synchronously</em>; doing that on every iteration causes dozens of forced reflows.' },
      { t: 'code', caption: 'Batch reads, then writes — do not interleave them in a loop.', v: `// BAD: each read forces a synchronous reflow because of the write before it
for (const el of items) {
  el.style.width = el.offsetWidth + 10 + 'px'; // read, then write, then read...
}

// GOOD: read all first, then write all — one reflow instead of N
const widths = items.map((el) => el.offsetWidth); // batch reads
items.forEach((el, i) => { el.style.width = widths[i] + 10 + 'px'; }); // batch writes` },
      { t: 'note', v: 'Prefer animating <code>transform</code> and <code>opacity</code> over <code>top</code>/<code>left</code>/<code>width</code>: the former can run on the compositor without touching layout or paint, which is why they stay smooth at 60fps where geometry animations stutter.' },
      { t: 'warn', v: 'Properties that force a synchronous reflow when read — <code>offsetTop</code>, <code>scrollHeight</code>, <code>getBoundingClientRect()</code>, <code>getComputedStyle()</code> — are silent performance traps inside loops. Cache the value once outside the loop instead of reading it repeatedly between writes.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['critical-rendering-path', 'core-web-vitals', 'box-model', 'debounce'],
  },
  {
    term: 'Tree shaking',
    slug: 'tree-shaking',
    aliases: ['dead code elimination'],
    categories: ['Performance', 'Tooling'],
    short: 'Bundler dead-code elimination that drops unused ES module exports from the build.',
    blocks: [
      { t: 'p', v: 'Tree shaking is the bundler optimisation that removes code you import but never use, so it never ships to the browser. The name is the metaphor of shaking a dependency tree so the dead leaves — unreferenced exports — fall off.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'It relies on the <em>static</em> structure of ES modules. Because <code>import</code> and <code>export</code> are declared at the top level and resolved at build time (not computed at runtime like CommonJS <code>require</code>), the bundler can build a graph of which exports are actually reachable from your entry point and discard the rest before minification.' },
      { t: 'code', caption: 'Import only what you use; the unused exports are dropped from the bundle.', v: `// utils.js exports many functions...
export function formatDate() { /* ... */ }
export function parseCsv() { /* ... */ }
export function slugify() { /* ... */ }

// app.js uses one of them...
import { slugify } from './utils.js';
console.log(slugify('Hello World'));

// A tree-shaking bundler ships slugify and drops formatDate + parseCsv.` },
      { t: 'h', v: 'What enables (and blocks) it' },
      { t: 'ul', v: [
        'Use ES module syntax (<code>import</code>/<code>export</code>), not CommonJS — static analysis depends on it.',
        'Prefer named imports of specific functions over importing an entire namespace or default object.',
        'Side effects can prevent removal; a package\'s <code>"sideEffects": false</code> in <code>package.json</code> tells the bundler a module is safe to drop if unused.',
      ] },
      { t: 'note', v: 'Tree shaking complements code splitting. Tree shaking removes code nobody uses; code splitting defers code that <em>is</em> used but not yet needed. You generally want both — shake out the dead weight, then split what remains by route or interaction.' },
      { t: 'warn', v: 'Modules with import-time side effects (registering a global, polyfilling, or running code at module top level) cannot be safely shaken even if their exports look unused — removing them would change behaviour. A library that is not authored side-effect-free, or that you import as a whole namespace, may ship far more than you expect.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['code-splitting', 'core-web-vitals', 'critical-rendering-path'],
  },
  {
    term: 'Code splitting',
    slug: 'code-splitting',
    aliases: ['lazy loading', 'dynamic import', 'chunking'],
    categories: ['Performance', 'Tooling'],
    short: 'Breaking a bundle into chunks loaded on demand so users download only what they need.',
    blocks: [
      { t: 'p', v: 'Code splitting breaks one large JavaScript bundle into smaller chunks that load on demand, rather than forcing the user to download the entire application before anything works. The goal is a smaller initial download and faster time-to-interactive.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A <em>dynamic</em> <code>import()</code> returns a promise and tells the bundler to split that module (and its dependencies) into a separate chunk fetched only when the import runs. In React, <code>React.lazy</code> wraps a dynamically-imported component and <code>&lt;Suspense&gt;</code> shows a fallback while the chunk loads.' },
      { t: 'code', caption: 'Lazy-load a route component so its code ships only when navigated to.', v: `import { lazy, Suspense } from 'react';

// Settings code lives in its own chunk, fetched on first navigation here
const Settings = lazy(() => import('./Settings.jsx'));

function App() {
  return (
    <Suspense fallback={<Spinner />}>
      <Settings />
    </Suspense>
  );
}` },
      { t: 'h', v: 'Where to split' },
      { t: 'ul', v: [
        '<strong>By route</strong> — each page loads its own chunk; the most common and highest-value split.',
        '<strong>By interaction</strong> — defer heavy components (a rich editor, a chart library, a modal) until the user actually opens them.',
        '<strong>Vendor chunks</strong> — separate rarely-changing third-party code so it stays cached across deploys.',
      ] },
      { t: 'note', v: 'Splitting trades one big download for several small ones plus extra network requests. Over-splitting into many tiny chunks adds round-trip overhead and request waterfalls; split at meaningful boundaries (routes, big features) rather than per-component.' },
      { t: 'warn', v: 'A lazily-loaded chunk fetched only on interaction adds latency at the moment the user clicks. Prefetch likely-next chunks during idle time (on hover, or after first paint) so the code is already there when needed — otherwise code splitting can make a key interaction feel slower, not faster.' },
    ],
    practice: [{ mode: 'reactq', label: 'React interview questions' }],
    see: ['tree-shaking', 'rendering-strategies', 'core-web-vitals', 'critical-rendering-path'],
  },
  {
    term: 'Core Web Vitals',
    slug: 'core-web-vitals',
    aliases: ['cwv', 'lcp', 'cls', 'inp', 'web vitals'],
    categories: ['Performance', 'Web Platform'],
    short: 'Google\'s user-centric metrics for loading (LCP), interactivity (INP), and visual stability (CLS).',
    blocks: [
      { t: 'p', v: 'Core Web Vitals are a small set of field metrics Google uses to quantify real-world user experience along three axes: how fast the main content loads, how responsive the page is to input, and how visually stable it is while loading.' },
      { t: 'h', v: 'The three metrics' },
      { t: 'ul', v: [
        '<strong>LCP (Largest Contentful Paint)</strong> — time until the largest visible element (hero image, headline block) is rendered. Measures perceived load speed. Good: under 2.5s.',
        '<strong>INP (Interaction to Next Paint)</strong> — responsiveness across all interactions in a visit; the latency from input to the next visual update. Replaced First Input Delay in 2024. Good: under 200ms.',
        '<strong>CLS (Cumulative Layout Shift)</strong> — how much visible content unexpectedly moves during load. Measures visual stability. Good: under 0.1.',
      ] },
      { t: 'h', v: 'How to move them' },
      { t: 'ul', v: [
        '<strong>LCP</strong> — fast server response, preload the hero image/font, avoid render-blocking resources, optimise the critical rendering path.',
        '<strong>INP</strong> — break up long JavaScript tasks, defer non-urgent work, keep the main thread free so input handlers run promptly.',
        '<strong>CLS</strong> — set explicit width/height (or <code>aspect-ratio</code>) on images and embeds, reserve space for ads/banners, avoid inserting content above existing content.',
      ] },
      { t: 'note', v: 'Core Web Vitals are measured on <em>real users</em> in the field (Chrome\'s CrUX data), which is what affects search ranking. Lab tools like Lighthouse approximate them under controlled conditions — useful for debugging, but a good lab score does not guarantee a good field score.' },
      { t: 'warn', v: 'The most common CLS regression is images and ads without reserved dimensions: content loads, pushes everything down, and the user taps the wrong thing. Always set intrinsic size or <code>aspect-ratio</code> on media so the layout does not jump when it arrives.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['critical-rendering-path', 'reflow-and-repaint', 'rendering-strategies', 'code-splitting'],
  },
  {
    term: 'Accessibility tree',
    slug: 'accessibility-tree',
    aliases: ['a11y tree', 'accessibility api'],
    categories: ['Accessibility', 'Web Platform'],
    short: 'The semantic tree, derived from the DOM, that assistive technologies read instead of the visuals.',
    blocks: [
      { t: 'p', v: 'The accessibility tree is a parallel structure the browser builds from the DOM and exposes to assistive technologies (screen readers, voice control) through the platform accessibility APIs. It is what a screen-reader user effectively "sees" — a tree of semantic roles, names, states, and values rather than pixels.' },
      { t: 'h', v: 'How it is built' },
      { t: 'p', v: 'The browser walks the DOM and computes, for each relevant node, its <strong>role</strong> (what kind of thing it is — button, heading, checkbox), its <strong>accessible name</strong> (the label, computed from content, <code>aria-label</code>, associated <code>&lt;label&gt;</code>, etc.), and its <strong>state/properties</strong> (checked, expanded, disabled). Purely decorative or hidden nodes are pruned out.' },
      { t: 'code', caption: 'Native semantics populate the tree for free; generic markup needs ARIA.', v: `<!-- Rich accessibility tree node for free: role=button, name="Save", focusable -->
<button>Save</button>

<!-- A div must reconstruct all of that by hand, and is easy to get wrong -->
<div role="button" tabindex="0" aria-pressed="false">Save</div>
<!-- ...plus keyboard handlers for Enter/Space that the native button gives you -->` },
      { t: 'h', v: 'Why it matters' },
      { t: 'ul', v: [
        'Native HTML elements carry correct roles, names, and states automatically — using them is the single biggest accessibility win.',
        'ARIA attributes modify the tree (override a role, add a state) but do not add behaviour — you still owe the keyboard and focus handling yourself.',
        'You can inspect the computed tree in browser DevTools to verify what assistive tech will actually announce.',
      ] },
      { t: 'note', v: 'The accessibility tree reflects <em>computed</em> semantics, not your raw markup intentions. <code>display: none</code> and <code>aria-hidden="true"</code> remove a node from the tree entirely; <code>visibility: hidden</code> does too. An element can be visually present yet absent from the tree, which is exactly how a screen reader user loses access to it.' },
      { t: 'warn', v: 'ARIA is a last resort, not a first reach: a wrong or redundant role (<code>role="button"</code> on an actual <code>&lt;button&gt;</code>, or a mislabelled landmark) makes the tree <em>less</em> accurate than no ARIA at all. The first rule of ARIA is to use a native element instead whenever one exists.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['core-web-vitals', 'critical-rendering-path', 'reflow-and-repaint'],
  },
  {
    term: 'CORS',
    slug: 'cors',
    aliases: ['cross-origin resource sharing', 'preflight'],
    categories: ['Network', 'Web Platform', 'Security'],
    short: 'A browser protocol letting a server opt into cross-origin requests via response headers.',
    blocks: [
      { t: 'p', v: 'CORS (Cross-Origin Resource Sharing) is the mechanism by which a server tells the browser that a web page from a <em>different</em> origin is allowed to read its responses. It exists because the browser\'s same-origin policy blocks cross-origin reads by default, and CORS is the controlled way to relax that.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'An origin is the tuple of scheme + host + port. When JavaScript makes a request to a different origin, the browser enforces CORS: the response must carry an <code>Access-Control-Allow-Origin</code> header naming the requesting origin (or <code>*</code>), or the browser refuses to let the page read it. Crucially, this is enforced by the <em>browser</em>, on the response — the request often still reaches the server.' },
      { t: 'h', v: 'Simple vs preflighted requests' },
      { t: 'ul', v: [
        '<strong>Simple requests</strong> (GET/HEAD/POST with a short list of allowed headers and content types) go straight to the server; the browser checks the CORS headers on the response.',
        '<strong>Preflighted requests</strong> (other methods like PUT/DELETE, custom headers, JSON bodies) trigger an automatic <code>OPTIONS</code> request first. The server must answer that preflight with the allowed methods, headers, and origin before the real request is sent.',
      ] },
      { t: 'code', caption: 'The server opts in via response headers — including for the preflight.', v: `// Server response that permits a credentialed JSON POST from one origin:
Access-Control-Allow-Origin: https://app.example.com
Access-Control-Allow-Methods: POST, GET, OPTIONS
Access-Control-Allow-Headers: Content-Type, Authorization
Access-Control-Allow-Credentials: true

// Note: with credentials, Allow-Origin must be an exact origin, never '*'.` },
      { t: 'note', v: 'CORS is not a server-side security feature — it does not protect your API from non-browser clients (curl, a backend) at all. It is a browser policy that protects <em>users</em> from one site silently reading another\'s authenticated responses. Real authorization still has to live on the server.' },
      { t: 'warn', v: 'A failed CORS check surfaces in the browser as an opaque network error with no useful detail in JavaScript (the response is hidden from the page on purpose). When a fetch "fails for no reason" cross-origin, check the response headers and the preflight in the network tab — the request usually succeeded server-side and the browser blocked the read.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['promise', 'async-await', 'abortcontroller'],
  },
];

export const glossaryMoreBySlug = Object.fromEntries(glossaryMore.map((e) => [e.slug, e]));
export const glossaryMoreCount = glossaryMore.length;
