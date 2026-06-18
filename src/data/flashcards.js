// Concept-recall flashcards for spaced repetition. topic maps to a readiness
// domain (see ProgressContext). front/back may contain <code> / <strong>.
export const flashcards = [
  // ---- JavaScript Core ----
  { id: 'f1', topic: 'Closures', front: 'What is a closure?', back: 'A function bundled with references to its surrounding lexical scope — it keeps access to outer variables even after the outer function has returned.' },
  { id: 'f2', topic: 'this', front: 'The four ways <code>this</code> is bound?', back: '<strong>new</strong> (the new object), <strong>explicit</strong> (call/apply/bind), <strong>implicit</strong> (object before the dot), <strong>default</strong> (undefined in strict, global in sloppy). Arrows have no own <code>this</code> — they capture it lexically.' },
  { id: 'f3', topic: 'Prototypes', front: 'How does property lookup work?', back: 'JS walks the <code>[[Prototype]]</code> chain upward until the property is found or the chain ends at <code>null</code> (yielding <code>undefined</code>).' },
  { id: 'f4', topic: 'Hoisting', front: '<code>var</code> vs <code>let</code>/<code>const</code> hoisting?', back: 'All are hoisted. <code>var</code> is initialised to <code>undefined</code>; <code>let</code>/<code>const</code> sit in the Temporal Dead Zone until their declaration line, so accessing them early throws.' },
  { id: 'f5', topic: 'Equality', front: '<code>==</code> vs <code>===</code>?', back: '<code>==</code> coerces operands to a common type before comparing; <code>===</code> requires same type and value. Prefer <code>===</code>.' },
  { id: 'f6', topic: 'Functions', front: 'Spread vs rest (<code>...</code>)?', back: 'Same token, opposite jobs: spread expands an iterable into elements (<code>[...a, ...b]</code>); rest gathers remaining items into an array (<code>function f(...args)</code>). Object spread is a shallow copy.' },
  { id: 'f7', topic: 'Functions', front: 'Debounce vs throttle?', back: 'Debounce fires once after activity stops (trailing); throttle fires at most once per interval. Search-as-you-type → debounce; scroll/resize/mousemove → throttle.' },
  { id: 'f8', topic: 'Functions', front: 'What is event delegation?', back: 'Attach one listener on a common ancestor and use <code>event.target</code> to handle events from many descendants — fewer listeners, and it works for dynamically added elements (because events bubble).' },
  { id: 'f9', topic: 'Objects', front: 'Shallow vs deep copy?', back: 'A shallow copy (spread, <code>Object.assign</code>) copies top-level values but shares nested references. A deep copy clones recursively so nested mutations are independent.' },
  { id: 'f10', topic: 'Types', front: 'Which values are falsy?', back: '<code>false</code>, <code>0</code>, <code>""</code>, <code>null</code>, <code>undefined</code>, <code>NaN</code>. Notably <code>[]</code> and <code>{}</code> are truthy.' },
  { id: 'f11', topic: 'ES6+', front: '<code>??</code> vs <code>||</code>?', back: '<code>??</code> falls back only on <code>null</code>/<code>undefined</code>; <code>||</code> falls back on any falsy value. Use <code>??</code> to preserve valid <code>0</code> / <code>""</code>.' },
  { id: 'f12', topic: 'Modules', front: 'ES modules vs CommonJS?', back: 'ESM <code>import/export</code> are static and async-loaded (enable tree-shaking); CommonJS <code>require</code> is synchronous and dynamic.' },

  // ---- Async & Event Loop ----
  { id: 'f13', topic: 'Event loop', front: 'Microtask vs macrotask priority?', back: 'After each macrotask (and the initial script), the engine drains the <em>entire</em> microtask queue (promises, <code>queueMicrotask</code>) before the next macrotask or a paint.' },
  { id: 'f14', topic: 'Promises', front: '<code>Promise.all</code> vs <code>allSettled</code> vs <code>race</code> vs <code>any</code>?', back: 'all: all fulfil or reject on first rejection. allSettled: waits for every outcome, never rejects. race: first to settle (fulfil or reject). any: first to fulfil, rejects only if all reject.' },
  { id: 'f15', topic: 'async', front: 'What does <code>await</code> actually do?', back: 'It pauses the async function and schedules the continuation as a microtask once the awaited value settles — it does not block the thread; the call stack unwinds.' },
  { id: 'f16', topic: 'async', front: 'Sequential vs parallel awaits?', back: '<code>await a(); await b();</code> runs sequentially (sum of times). Start both first then await (or <code>Promise.all</code>) to run in parallel (max of times).' },
  { id: 'f17', topic: 'Async', front: 'How does JS do concurrency if single-threaded?', back: 'The engine runs one call stack; the host (browser/Node) provides threads for timers, network, I/O. Work is offloaded and a callback is queued; the event loop feeds it back when the stack is idle. Web Workers give true parallelism.' },

  // ---- Rendering & CSS ----
  { id: 'f18', topic: 'Rendering', front: 'Steps of the critical rendering path?', back: 'Parse HTML → DOM; parse CSS → CSSOM; combine → render tree; <strong>layout</strong> (geometry); <strong>paint</strong> (pixels); <strong>composite</strong> (layers to screen).' },
  { id: 'f19', topic: 'Rendering', front: 'Which CSS properties are cheapest to animate?', back: '<code>transform</code> and <code>opacity</code> — they can run on the GPU compositor, skipping layout and paint. Animating width/top/margin forces reflow; color forces repaint.' },
  { id: 'f20', topic: 'CSS', front: 'CSS specificity order?', back: 'Inline &gt; id &gt; class/attribute/pseudo-class &gt; element. The universal selector adds none. <code>!important</code> overrides the cascade.' },
  { id: 'f21', topic: 'CSS', front: 'Flexbox vs Grid?', back: 'Flexbox is one-dimensional (a row or a column); Grid is two-dimensional (rows and columns together). Use Grid for page/section layout, Flex for component-level alignment.' },
  { id: 'f22', topic: 'CSS', front: 'What is <code>box-sizing: border-box</code>?', back: 'It makes the declared <code>width</code>/<code>height</code> include padding and border (not margin), so adding padding does not grow the element.' },
  { id: 'f23', topic: 'Rendering', front: 'What is layout thrashing?', back: 'Interleaving DOM reads (e.g. <code>offsetHeight</code>) with writes in a loop, forcing repeated synchronous reflows. Fix by batching: read all, then write (writes in rAF).' },

  // ---- Web Platform ----
  { id: 'f24', topic: 'Web', front: 'Cookie vs localStorage vs sessionStorage vs IndexedDB?', back: 'Cookies: small, auto-sent with requests (auth). localStorage: ~5MB sync, persists. sessionStorage: same API, cleared on tab close. IndexedDB: large, async, structured (caches/offline).' },
  { id: 'f25', topic: 'Web', front: 'Web Worker vs Service Worker?', back: 'Web Worker: a background thread for CPU work (no DOM). Service Worker: a network proxy for caching/offline/push (the backbone of PWAs).' },
  { id: 'f26', topic: 'Web', front: 'When use <code>requestAnimationFrame</code> over <code>setTimeout</code>?', back: 'For visual updates: rAF runs right before the next paint, synced to the display refresh, so animations are smooth and pause in background tabs.' },

  // ---- Network & Security ----
  { id: 'f27', topic: 'Security', front: 'XSS vs CSRF (and one defense each)?', back: 'XSS: attacker runs script in your page → defend with output encoding + CSP. CSRF: attacker triggers an authenticated request from another site → defend with SameSite cookies + CSRF tokens.' },
  { id: 'f28', topic: 'Network', front: 'What is CORS?', back: 'The same-origin policy blocks cross-origin reads; CORS is a set of server response headers (e.g. <code>Access-Control-Allow-Origin</code>) by which a server opts specific origins in.' },
  { id: 'f29', topic: 'Security', front: 'What does a Content-Security-Policy do?', back: 'Restricts which sources scripts/styles/images can load from, mitigating XSS by blocking inline and unauthorized script execution.' },
  { id: 'f30', topic: 'Network', front: 'What does HTTP 304 mean?', back: 'Not Modified — the cached copy is still valid (validated via <code>ETag</code>/<code>If-None-Match</code> or <code>Last-Modified</code>), so the server sends no body, saving bandwidth.' },
  { id: 'f31', topic: 'Network', front: 'Key win of HTTP/2 over 1.1?', back: 'Multiplexing many requests over one TCP connection, removing application-layer head-of-line blocking (HTTP/3 moves to QUIC/UDP to fix TCP-level blocking).' },

  // ---- React ----
  { id: 'f32', topic: 'React', front: 'What does the virtual DOM solve?', back: 'It diffs a lightweight tree against the previous one and applies the minimal real DOM mutations, since direct DOM manipulation is comparatively expensive.' },
  { id: 'f33', topic: 'React', front: 'Why do lists need stable keys?', back: 'Keys let the reconciler match elements across renders to reuse DOM nodes and preserve state. Array-index keys break when the list reorders.' },
  { id: 'f34', topic: 'React', front: 'What does the <code>useEffect</code> dependency array control?', back: 'When the effect re-runs: after renders where a listed value changed. Empty array = once on mount; omitted = after every render.' },
  { id: 'f35', topic: 'React', front: '<code>useMemo</code> vs <code>useCallback</code>?', back: '<code>useMemo</code> caches a computed value; <code>useCallback</code> caches a function identity. Both recompute only when dependencies change.' },
  { id: 'f36', topic: 'React', front: 'Why must hooks not be called conditionally?', back: 'React associates hook state by call order, which must be identical on every render; conditional calls would misalign that mapping.' },
  { id: 'f37', topic: 'React', front: 'Controlled vs uncontrolled inputs?', back: 'Controlled: React state is the source of truth (<code>value</code> + <code>onChange</code>). Uncontrolled: the DOM holds the value, read via a ref. Prefer controlled for validation/derived UI.' },

  // ---- Performance ----
  { id: 'f38', topic: 'Performance', front: 'The three Core Web Vitals?', back: '<strong>LCP</strong> (largest contentful paint, &lt;2.5s), <strong>INP</strong> (interaction to next paint, &lt;200ms), <strong>CLS</strong> (cumulative layout shift, &lt;0.1).' },
  { id: 'f39', topic: 'Performance', front: 'Highest-leverage bundle-size techniques?', back: 'Route-based code splitting + lazy loading, tree-shaking (ESM, import only what you use), defer/async non-critical JS, compression, and killing duplicate/oversized deps.' },
  { id: 'f40', topic: 'Performance', front: 'Why and how to virtualize a long list?', back: 'Render only the visible window ± overscan so the DOM stays constant regardless of dataset size — keeping scroll smooth and memory low. Needs measured/estimated heights and scroll anchoring.' },
  { id: 'f41', topic: 'Performance', front: 'How do you prevent layout shift (CLS) from images?', back: 'Reserve space with explicit <code>width</code>/<code>height</code> or <code>aspect-ratio</code> so content does not jump as media loads.' },

  // ---- DSA & Patterns ----
  { id: 'f42', topic: 'DSA', front: 'Big-O of Map/Set get, array push, array indexOf?', back: 'Map/Set get/has/set: O(1) average. Array push/pop: O(1) amortized. Array indexOf / includes: O(n).' },
  { id: 'f43', topic: 'DSA', front: 'When does the "hash map" pattern apply?', back: 'When you need O(1) lookups of seen values — e.g. Two Sum (store complements), frequency counts, dedupe, grouping.' },
  { id: 'f44', topic: 'DSA', front: 'The two-pointer pattern?', back: 'Move two indices toward/with each other to scan in O(n) without extra space — palindrome checks, sorted-array pairs, partitioning (move zeroes).' },
  { id: 'f45', topic: 'DSA', front: 'Why a stack for bracket matching?', back: 'Push openers, pop on closers and check the match; valid iff every closer matches the top and the stack ends empty.' },

  // ---- System Design ----
  { id: 'f46', topic: 'System Design', front: 'A framework for front-end system design (RADIO)?', back: '<strong>R</strong>equirements, <strong>A</strong>rchitecture/high-level components, <strong>D</strong>ata model, <strong>I</strong>nterface (API), <strong>O</strong>ptimizations (perf/a11y/edge cases).' },
  { id: 'f47', topic: 'System Design', front: 'CSR vs SSR vs SSG vs ISR?', back: 'CSR: render in browser (cheap servers, slow first paint). SSR: per-request HTML (fast paint/SEO, server cost). SSG: build-time HTML (fastest, can be stale). ISR: SSG + background revalidation.' },
  { id: 'f48', topic: 'System Design', front: 'OT vs CRDT for collaboration?', back: 'OT: central server transforms concurrent ops into a canonical order. CRDT: ops carry metadata so merges are commutative without a central transform (offline/P2P-friendly).' },
  { id: 'f49', topic: 'System Design', front: 'Stale-while-revalidate + optimistic update?', back: 'SWR: serve cache instantly, refetch in the background, swap when fresh. Optimistic: apply the expected result immediately, fire the request, roll back on error.' },
  { id: 'f50', topic: 'System Design', front: 'How does an offline-first send pipeline work?', back: 'UI reads from a local store; mutations go to a durable <em>outbox</em> (IndexedDB) shown optimistically; a sync engine drains it on reconnect with idempotent client ids and backoff.' },

  // ---- TypeScript & Testing ----
  { id: 'f51', topic: 'TypeScript', front: '<code>interface</code> vs <code>type</code>?', back: 'Interfaces are open to declaration merging and great for object shapes; <code>type</code> aliases express unions/intersections/tuples/primitives but cannot merge. They overlap for plain objects.' },
  { id: 'f52', topic: 'TypeScript', front: '<code>unknown</code> vs <code>any</code>?', back: 'Both accept any value, but <code>unknown</code> is type-safe — you must narrow it before use, whereas <code>any</code> disables checking entirely.' },
  { id: 'f53', topic: 'Testing', front: 'The testing pyramid?', back: 'Many fast/cheap unit tests at the base, fewer integration tests in the middle, few slow/brittle end-to-end tests at the top.' },

  // ---- React (expanded) ----
  { id: 'f54', topic: 'React', front: 'What is reconciliation?', back: "React's diffing process: it compares the new element tree to the previous one and computes the minimal set of real DOM updates. Same type → reuse and update; different type → unmount and rebuild. Keys guide matching among siblings." },
  { id: 'f55', topic: 'React', front: 'Why does <code>StrictMode</code> double-invoke things in development?', back: 'To surface impure renders and missing effect cleanup, React intentionally double-invokes render and mount/unmount effects in dev (never in production). If double-invoking breaks something, the code has a side-effect bug.' },
  { id: 'f56', topic: 'React', front: 'What is automatic batching?', back: 'React groups multiple state updates into a single re-render. Since React 18 this also covers updates inside promises, timeouts, and native handlers — not just React event handlers — reducing redundant renders.' },
  { id: 'f57', topic: 'React', front: 'When does Context cause extra re-renders?', back: 'Every consumer re-renders whenever the provider <code>value</code> changes identity. Passing a fresh object/array each render, or putting fast-changing state in one wide context, re-renders all consumers. Split contexts and memoize the value.' },
  { id: 'f58', topic: 'React', front: 'What is <code>useRef</code> for?', back: 'A mutable container whose <code>.current</code> persists across renders without causing a re-render when it changes. Used for DOM node access and for holding mutable values (timer ids, latest-value refs) outside the render cycle.' },
  { id: 'f59', topic: 'React', front: 'When does an effect cleanup run?', back: 'The function returned from <code>useEffect</code> runs before the effect re-runs (deps changed) and on unmount. Use it to remove listeners, clear timers, and cancel subscriptions — otherwise you leak or double-bind.' },
  { id: 'f60', topic: 'React', front: 'What does <code>React.memo</code> do — and not do?', back: 'It skips re-rendering a component when its props are shallowly equal to the previous render. It does not help if props change identity every render (new objects/functions) — pair it with <code>useMemo</code>/<code>useCallback</code> on the parent.' },
  { id: 'f61', topic: 'React', front: 'What is a custom hook?', back: 'A function whose name starts with <code>use</code> that composes built-in hooks to share stateful logic between components. It shares logic, not state — each call gets its own isolated state.' },
];
