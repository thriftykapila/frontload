// A structured, weeks-long frontend curriculum used by the Roadmap track.
// Topic shape: { id, t, p:[points], learn?, do?:{mode,ref?}, build?, viz?, detail?:{why, pitfalls:[]} }
// `viz` names an animated diagram (see components/roadmap/RoadmapVisuals.jsx).

export const phases = [
  {
    id: 'foundations',
    title: 'Web Foundations — HTML & CSS',
    weeks: 'Weeks 1–2',
    summary: 'The structural and visual bedrock. Get fluent in semantic markup, the box model, and modern layout before any framework.',
    chapters: [
      {
        id: 'html', title: 'HTML & semantics', time: '3–4 days',
        topics: [
          { id: 'html-structure', t: 'Document structure & semantic elements', p: ['Landmarks: header, nav, main, article, aside, footer', 'Headings outline & logical order (no skipping levels)', 'When to use each element vs a generic div/span'], learn: 'web', detail: { why: 'Semantics drive accessibility, SEO, and maintainability — interviewers probe whether you reach for the right element instead of div soup.', pitfalls: ['Using divs/spans for everything', 'Multiple <main> or skipped heading levels'] } },
          { id: 'html-forms', t: 'Forms & native validation', p: ['Input types, labels, fieldset/legend', 'Constraint validation API, required/pattern', 'Accessible error messaging'], do: { mode: 'ui', ref: 'wizard' }, build: 'A multi-step signup form with native validation', detail: { why: 'Forms are where accessibility and UX bugs cluster; native validation gets you a lot for free.', pitfalls: ['Placeholder used as a label', 'Validating only on submit with no inline feedback'] } },
          { id: 'html-a11y', t: 'Accessibility fundamentals', p: ['The accessibility tree; name/role/state', 'Keyboard operability & focus order', 'ARIA only when semantics fall short'], learn: 'web', do: { mode: 'ui', ref: 'tooltip' }, detail: { why: 'A11y is a senior differentiator and a legal requirement; "first rule of ARIA is don\\u2019t use ARIA".', pitfalls: ['Adding ARIA that fights native semantics', 'Click handlers on non-focusable divs'] } },
          { id: 'html-media', t: 'Images, media & metadata', p: ['Responsive images: srcset/sizes, <picture>, formats', 'Lazy-loading and dimensions to avoid CLS', 'Meta, Open Graph, canonical & structured data'], detail: { why: 'Images are usually the heaviest asset and the LCP element; metadata controls how the page is shared and indexed.', pitfalls: ['Shipping one huge image to every device', 'Omitting width/height (causes layout shift)'] } },
          { id: 'html-seo', t: 'SEO & crawlability basics', p: ['Semantic HTML and headings as SEO signals', 'Titles, descriptions, sitemaps, robots', 'CSR vs SSR impact on indexing'], detail: { why: 'For public products, rendering strategy and semantics directly affect discoverability.', pitfalls: ['Client-only rendering of critical content', 'Duplicate/missing titles & descriptions'] } },
        ],
      },
      {
        id: 'css-core', title: 'CSS core & layout', time: '6–7 days',
        topics: [
          { id: 'css-box', t: 'Box model, cascade & specificity', p: ['Content/padding/border/margin; box-sizing', 'Cascade, inheritance, specificity scoring', 'Reset/normalize and predictable defaults'], learn: 'render', viz: 'box-model', detail: { why: 'The box model and cascade underlie every layout bug; specificity wars are a classic interview topic.', pitfalls: ['Fighting specificity with !important', 'Forgetting box-sizing: border-box'] } },
          { id: 'css-flex', t: 'Flexbox', p: ['Main/cross axis, grow/shrink/basis', 'Alignment & distribution', 'One-dimensional layout patterns'], do: { mode: 'css', ref: 'split' }, build: 'A responsive navbar + card row in pure flexbox', viz: 'flexbox', detail: { why: 'Flexbox is the workhorse of component layout; knowing the axis model removes guesswork.', pitfalls: ['Confusing justify (main) with align (cross)', 'Unintended shrinking from default flex-shrink:1'] } },
          { id: 'css-grid', t: 'CSS Grid', p: ['Tracks, areas, minmax, auto-fit/fill', 'Two-dimensional layouts', 'Grid vs flexbox decision'], do: { mode: 'css', ref: 'plus' } },
          { id: 'css-responsive', t: 'Responsive & modern CSS', p: ['Media & container queries; fluid type with clamp()', 'Custom properties (CSS variables) & theming', 'Logical properties, aspect-ratio'], learn: 'render', do: { mode: 'css', ref: 'bullseye' } },
          { id: 'css-anim', t: 'Transitions & animations', p: ['transition vs @keyframes; timing functions', 'Animate transform/opacity (compositor-only) for 60fps', 'prefers-reduced-motion & accessibility'], viz: 'rendering-pipeline', detail: { why: 'Animating the right properties is the difference between smooth and janky; a senior knows why transform beats top/left.', pitfalls: ['Animating layout properties (top/left/width)', 'Ignoring reduced-motion users'] } },
          { id: 'css-arch', t: 'CSS architecture at scale', p: ['BEM, utility-first, CSS Modules, cascade layers', 'Scoping strategies & naming', 'Design tokens via CSS variables'], detail: { why: 'CSS that scales across teams is a real senior skill; methodology prevents specificity chaos.', pitfalls: ['Global styles with no scoping', 'Token values hard-coded everywhere'] } },
        ],
      },
    ],
  },

  {
    id: 'jscore',
    title: 'JavaScript Core',
    weeks: 'Weeks 3–5',
    summary: 'The language itself — the highest-leverage investment. A senior explains why, not just recites.',
    chapters: [
      {
        id: 'js-types', title: 'Types, scope & functions', time: '1 week',
        topics: [
          { id: 'js-types-coercion', t: 'Types, coercion & equality', p: ['Primitives vs objects; == vs ===', 'Truthiness & common coercion traps', 'NaN, null vs undefined'], learn: 'js', do: { mode: 'output' }, detail: { why: 'Coercion bugs are everywhere and a favourite "guess the output" topic.', pitfalls: ['Using == and relying on coercion', 'Treating typeof null === "object" as a bug to fix'] } },
          { id: 'js-scope', t: 'Scope, hoisting, TDZ & closures', p: ['var/let/const & the temporal dead zone', 'Lexical scope & closures', 'Closure patterns (private state, memoization)'], learn: 'js', do: { mode: 'coding', ref: 'memoize' }, detail: { why: 'Closures power hooks, currying, and module privacy; the canonical loop-var interview question lives here.', pitfalls: ['var in a loop capturing the final value', 'Accidental memory retention via closures'] } },
          { id: 'js-this', t: 'this, prototypes & classes', p: ['this binding rules; call/apply/bind', 'Prototypal inheritance & the chain', 'class sugar, extends, super'], learn: 'js', do: { mode: 'coding', ref: 'mybind' }, detail: { why: 'this confusion causes real bugs in callbacks and event handlers; prototypes underpin the whole object model.', pitfalls: ['Losing this when passing a method as a callback', 'Arrow functions as methods needing dynamic this'] } },
        ],
      },
      {
        id: 'js-data', title: 'Data, functions & ES6+', time: '1 week',
        topics: [
          { id: 'js-arrays', t: 'Arrays, objects & immutability', p: ['map/filter/reduce and friends', 'Immutable updates; spread vs mutation', 'References vs values'], do: { mode: 'coding', ref: 'myreduce' }, build: 'Reimplement map, filter, reduce from scratch', detail: { why: 'Immutability is foundational to React and predictable state.', pitfalls: ['Mutating state/props directly', 'Shallow copy when a deep copy is needed'] } },
          { id: 'js-hof', t: 'Higher-order functions & composition', p: ['Functions as values; currying & partial application', 'Composition & pipelines', 'Pure functions & side effects'], do: { mode: 'coding', ref: 'curry' } },
          { id: 'js-es6', t: 'ES6+ & modules', p: ['Destructuring, spread/rest, default params', 'Optional chaining & nullish coalescing', 'ES modules: import/export, tree-shaking'], learn: 'cheats', do: { mode: 'coding', ref: 'classnames' } },
        ],
      },
      {
        id: 'js-runtime', title: 'Language depth', time: '4–5 days',
        topics: [
          { id: 'js-iter', t: 'Iterators, generators & symbols', p: ['Iterable protocol & for...of', 'Generators for lazy sequences & control flow', 'Symbols & well-known symbols'], detail: { why: 'Iterables explain spread/destructuring of non-arrays; generators show up in advanced async and state machines.', pitfalls: ['Assuming objects are iterable by default'] } },
          { id: 'js-errors', t: 'Error handling & defensive code', p: ['try/catch/finally; throwing Error subclasses', 'Async error propagation', 'Fail fast vs graceful degradation'], detail: { why: 'Robust error handling and good error boundaries separate juniors from seniors.', pitfalls: ['Swallowing errors silently', 'catch blocks that lose the stack/context'] } },
          { id: 'js-regex', t: 'Regular expressions', p: ['Character classes, quantifiers, groups', 'Anchors, lookahead/behind', 'When NOT to use regex (e.g. parsing HTML)'] },
        ],
      },
    ],
  },

  {
    id: 'async',
    title: 'Async JavaScript & the Browser',
    weeks: 'Weeks 5–6',
    summary: 'How the browser runs your code: the event loop, promises, concurrency control, the DOM, workers, and the network. This is the single most predictive senior topic — work it until you can sequence any mix of sync, microtask, and macrotask code in your head and build a concurrency-limited queue from scratch.',
    chapters: [
      {
        id: 'async-model', title: 'The async model & event loop', time: '4–5 days',
        topics: [
          { id: 'async-loop', t: 'Event loop, microtasks & macrotasks', p: ['Call stack, task & microtask queues', 'Ordering of Promise vs setTimeout', 'Microtask starvation & rendering frames', 'queueMicrotask vs setTimeout(0)'], learn: 'async', do: { mode: 'output' }, viz: 'event-loop', detail: { why: 'The single most-asked async interview topic; explains why a Promise resolves before a setTimeout(0). Step the interactive Event Loop Simulator until the ordering is automatic.', pitfalls: ['Thinking setTimeout(0) runs immediately', 'Blocking the main thread and starving rendering', 'Assuming a Promise callback runs synchronously'] } },
          { id: 'async-callbacks', t: 'From callbacks to promises', p: ['Callback hell & inversion of control', 'Why promises compose: chaining & flattening', 'Promisify: wrap an (err, value) callback', 'Promise states are immutable (settle once)'], learn: 'async', do: { mode: 'coding', ref: 'promisify' }, build: 'Promisify a Node-style callback API', detail: { why: 'Understanding the problem promises solve — and being able to bridge old callback APIs — shows you grasp the model, not just the syntax.', pitfalls: ['Calling the callback twice', 'Losing this when wrapping a method', 'Swallowing the error argument'] } },
          { id: 'async-promises', t: 'Promises, combinators & async/await', p: ['Chaining, error propagation, finally', 'all / allSettled / race / any — and when to use each', 'async/await + try-catch; the async-executor anti-pattern', 'Build the combinators from scratch'], learn: 'async', do: { mode: 'coding', ref: 'promiseany' }, viz: 'event-loop', detail: { why: 'Concurrency control (all vs allSettled vs race vs any) and clean error propagation are core senior skills; implementing the polyfills proves real understanding.', pitfalls: ['Forgetting to await / floating promises', 'Sequential awaits where parallel would do', 'Using all when a single failure should not abort everything (want allSettled)'] } },
          { id: 'async-fetch', t: 'Networking, cancellation & data', p: ['fetch, JSON, request/response', 'AbortController: cancelling stale requests', 'Retries with exponential backoff & jitter', 'Race conditions in fetch-on-keystroke'], do: { mode: 'debug', ref: 'search-race' }, build: 'A search box with debounce + abort of stale requests', viz: 'swr-cache', detail: { why: 'Race conditions in fetch-on-keystroke are a classic real-world bug; cancellation and retry-with-backoff are the standard fixes interviewers look for.', pitfalls: ['Not aborting stale requests', 'Setting state after unmount', 'Retrying without backoff/jitter (thundering herd)'] } },
        ],
      },
      {
        id: 'async-concurrency', title: 'Concurrency patterns & control', time: '4–5 days',
        topics: [
          { id: 'async-mapseries', t: 'Series, parallel & mapping', p: ['Run tasks in series (waterfall) vs parallel', 'Map an array with an async function', 'Collect results in input order, not completion order', 'Sequential await in a loop = accidental serialization'], do: { mode: 'coding', ref: 'runseries' }, build: 'runSeries + mergePromises', detail: { why: 'Knowing exactly when work runs in parallel vs series — and controlling it — is a daily senior skill and a common code-review catch.', pitfalls: ['await in a for-loop when Promise.all would do', 'Assuming map preserves completion order', 'Unhandled rejection in one parallel task'] } },
          { id: 'async-limit', t: 'Concurrency limit (map with a cap)', p: ['A worker pool pulling from a shared queue', 'Why an unbounded Promise.all can overwhelm a server', 'Browser per-host connection limits', 'Throughput vs resource trade-off'], do: { mode: 'coding', ref: 'mapasynclimit' }, build: 'mapAsyncLimit(items, limit, fn)', detail: { why: 'The canonical "process N items, max K at a time" question — appears in almost every senior loop and underpins libraries like p-limit.', pitfalls: ['Starting all tasks at once', 'Off-by-one in the active count', 'Losing result ordering'] } },
          { id: 'async-retry', t: 'Retry & resilience', p: ['Retry a failing promise N times', 'Exponential backoff with jitter', 'Idempotency: which calls are safe to retry', 'When to give up and surface the error'], do: { mode: 'coding', ref: 'retrypromise' }, build: 'retry(task, attempts, delay)', detail: { why: 'Resilience patterns are expected at senior level and show up in every production data layer.', pitfalls: ['Retrying non-idempotent writes', 'Linear/no backoff causing thundering herd', 'Swallowing the final error'] } },
          { id: 'async-queue', t: 'Build an async queue (machine coding)', p: ['Limited concurrency + a pending queue', 'Independent success/failure per task', 'Start the next task when one finishes', 'Cancellation with AbortSignal'], do: { mode: 'coding', ref: 'asyncqueue' }, build: 'class AsyncQueue { add(task, { signal }) }', detail: { why: 'A favourite machine-coding round: it combines the event loop, promises, concurrency control, and cancellation in one component (think p-queue / bull).', pitfalls: ['Not pumping the queue after a task settles', 'Letting one rejection kill the whole queue', 'Forgetting to detach abort listeners (leaks)'] } },
          { id: 'async-graph', t: 'Dependency graphs & batching', p: ['Topological execution: run after dependencies', 'Parallelize independent branches', 'Batch + flush: a metrics/analytics SDK', 'Dedupe shared dependencies (run once)'], do: { mode: 'coding', ref: 'asyncgraph' }, build: 'runGraph(tasks) + a batching Metrics SDK', detail: { why: 'Dependency-aware scheduling and size/time batching are real system problems (build tools, analytics pipelines) that make excellent senior questions.', pitfalls: ['Running a shared dependency more than once', 'Serializing branches that could be parallel', 'A batch flush that never cancels its timer'] } },
        ],
      },
      {
        id: 'async-dom', title: 'DOM, events & storage', time: '4–5 days',
        topics: [
          { id: 'dom-events', t: 'DOM manipulation & events', p: ['Querying, creating, updating nodes', 'Event bubbling/capturing & delegation', 'Performance of DOM writes (batching)'], learn: 'web', viz: 'rendering-pipeline', detail: { why: 'Event delegation and reflow-batching knowledge prevents perf and correctness bugs.', pitfalls: ['Attaching listeners per item instead of delegating', 'Layout thrashing (read/write/read in a loop)'] } },
          { id: 'dom-storage', t: 'Storage, cookies & history', p: ['localStorage/sessionStorage vs cookies', 'History API & client routing basics', 'Cross-tab sync (storage / BroadcastChannel)'], learn: 'web' },
          { id: 'dom-observers', t: 'Observer APIs', p: ['IntersectionObserver (lazy-load, infinite scroll)', 'ResizeObserver & MutationObserver', 'Why observers beat scroll/resize listeners'], detail: { why: 'Observers are the modern, performant way to react to layout/visibility changes.', pitfalls: ['Heavy work in scroll/resize handlers', 'Forgetting to disconnect observers (leaks)'] } },
        ],
      },
      {
        id: 'async-advanced', title: 'Workers & realtime', time: '3–4 days',
        topics: [
          { id: 'async-workers', t: 'Web Workers & offloading', p: ['Move CPU-heavy work off the main thread', 'postMessage & structured clone', 'When workers help vs hurt'], detail: { why: 'Offloading heavy work keeps INP low; seniors know the main thread is sacred.', pitfalls: ['Passing huge objects (copy cost)', 'Using a worker for trivial work'] } },
          { id: 'async-stream', t: 'Streaming & realtime', p: ['WebSocket vs SSE vs polling', 'Reconnection, backoff & heartbeats', 'Streaming responses & ReadableStream'], detail: { why: 'Realtime transport choice and resilience are common system-design follow-ups.', pitfalls: ['No reconnect/backoff strategy', 'Choosing WebSocket when SSE/polling suffices'] } },
        ],
      },
    ],
  },

  {
    id: 'tooling',
    title: 'Tooling & Modern Workflow',
    weeks: 'Week 7',
    summary: 'The machinery: package managers, bundlers, linting, version control, monorepos and CI/CD.',
    chapters: [
      {
        id: 'tooling-build', title: 'Build & quality', time: '4–5 days',
        topics: [
          { id: 'tool-pkg', t: 'Package managers & semver', p: ['npm / yarn / pnpm; lockfiles', 'Semantic versioning & ranges', 'Scripts & the dependency tree'] },
          { id: 'tool-bundlers', t: 'Bundlers & dev servers', p: ['Vite / webpack / esbuild roles', 'Dev server, HMR, code splitting', 'Transpilation (Babel/SWC) & targets'], learn: 'perf', viz: 'bundle', detail: { why: 'Understanding bundling explains code-splitting, tree-shaking, and bundle-size wins.', pitfalls: ['Barrel files that defeat tree-shaking', 'Shipping dev builds to production'] } },
          { id: 'tool-quality', t: 'Linting, formatting & git', p: ['ESLint rules; Prettier formatting', 'Pre-commit hooks', 'Git branching, PRs, code review'] },
        ],
      },
      {
        id: 'tooling-ci', title: 'Monorepos & CI/CD', time: '2–3 days',
        topics: [
          { id: 'tool-mono', t: 'Monorepos & task runners', p: ['Nx / Turborepo; affected-graph builds', 'Remote caching for speed', 'Shared config & code'], do: { mode: 'tradeoff', ref: 'monorepo-polyrepo' }, detail: { why: 'Monorepo trade-offs and the tooling tax are a frequent senior discussion.', pitfalls: ['Monorepo without affected-only CI (slow)', 'Version drift in polyrepos'] } },
          { id: 'tool-ci', t: 'CI/CD pipelines', p: ['Lint/test/build/deploy stages', 'Caching & parallelism', 'Preview deploys per PR'] },
          { id: 'tool-env', t: 'Environment & configuration', p: ['Build-time vs runtime config', 'Secrets handling (never in the bundle)', 'Feature-flagging basics'], detail: { why: 'Leaking secrets into client bundles is a real, common security mistake.', pitfalls: ['Putting API secrets in client env vars'] } },
        ],
      },
    ],
  },

  {
    id: 'react',
    title: 'React',
    weeks: 'Weeks 8–12',
    summary: 'The core library most senior frontend roles center on. Build from primitives up to RSC and the ecosystem.',
    chapters: [
      {
        id: 'react-basics', title: 'React fundamentals', time: '1 week',
        topics: [
          { id: 'r-jsx', t: 'Components, JSX & props', p: ['JSX expressions & rules', 'Function components & props', 'Composition & children'], do: { mode: 'ui', ref: 'accordion' }, viz: 'react-data-flow', detail: { why: 'One-way data flow (props down, events up) is the mental model everything else builds on.', pitfalls: ['Mutating props', 'Prop drilling instead of composition'] } },
          { id: 'r-state', t: 'State & events', p: ['useState & state updates', 'Event handling; controlled inputs', 'Lifting state up'], do: { mode: 'ui', ref: 'todo' }, build: 'A todo app with add/edit/filter', viz: 'react-data-flow', detail: { why: 'State colocation and lifting are constant design decisions.', pitfalls: ['Derivable data stored in state', 'Stale state from non-functional updates'] } },
          { id: 'r-lists', t: 'Lists, keys & conditionals', p: ['Rendering lists with map', 'Stable keys & why they matter', 'Conditional rendering patterns'], do: { mode: 'debug', ref: 'list-perf' }, detail: { why: 'Bad keys cause subtle state-mixing bugs and re-mounts.', pitfalls: ['Using array index as key for dynamic lists'] } },
        ],
      },
      {
        id: 'react-hooks', title: 'Hooks in depth', time: '1.5 weeks',
        topics: [
          { id: 'r-effects', t: 'useEffect & the lifecycle', p: ['Dependency arrays & cleanup', 'Effects vs render; common pitfalls', 'Fetching & subscriptions safely'], do: { mode: 'debug', ref: 'stale-interval' }, detail: { why: 'useEffect misuse is the #1 source of React bugs; seniors know when NOT to use it.', pitfalls: ['Missing/incorrect dependencies', 'Using effects for derived state'] } },
          { id: 'r-memo', t: 'useMemo, useCallback & useRef', p: ['Referential identity & re-renders', 'When memoization actually helps', 'Refs for mutable values & DOM'], do: { mode: 'ui', ref: 'autocomplete' }, detail: { why: 'Knowing when memoization helps (and when it is noise) is a senior signal.', pitfalls: ['Memoizing everything by default', 'Wrong/empty dependency arrays'] } },
          { id: 'r-reducer', t: 'useReducer, useContext & custom hooks', p: ['Reducer pattern for complex state', 'Context for cross-tree state', 'Custom hooks; rules of hooks'], do: { mode: 'ui', ref: 'tabs' } },
        ],
      },
      {
        id: 'react-patterns', title: 'Patterns & performance', time: '1 week',
        topics: [
          { id: 'r-bound', t: 'Error boundaries, portals & suspense', p: ['Error boundaries & fallback UI', 'Portals for modals/tooltips', 'Suspense, lazy & code splitting'], do: { mode: 'ui', ref: 'modal' } },
          { id: 'r-perf', t: 'React performance', p: ['Reconciliation & render bailouts', 'Virtualizing long lists', 'Profiling with React DevTools'], learn: 'perf', do: { mode: 'perf', ref: 'rerender-inline' }, viz: 'react-data-flow', detail: { why: 'Diagnosing and fixing re-renders is a staple senior exercise.', pitfalls: ['New object/array/function props each render', 'Context value changing every render'] } },
        ],
      },
      {
        id: 'react-eco', title: 'Ecosystem & frameworks', time: '1.5 weeks',
        topics: [
          { id: 'r-router', t: 'Routing', p: ['Route config, params, nested routes', 'Code splitting per route', 'Guards & redirects'] },
          { id: 'r-data', t: 'Data fetching & caching', p: ['Server cache vs client state', 'Stale-while-revalidate, dedupe, retries', 'Query libraries (React Query/SWR)'], do: { mode: 'design', ref: 'dashboard' }, viz: 'swr-cache', detail: { why: 'Separating server cache from client state is the insight that levels up most engineers.', pitfalls: ['Hand-rolled useEffect fetching with races', 'Storing server data in global client state'] } },
          { id: 'r-statemgmt', t: 'State management', p: ['Context vs Redux vs Zustand trade-offs', 'Normalization & selectors', 'Avoiding prop drilling vs over-globalizing'], do: { mode: 'tradeoff', ref: 'zustand-redux' } },
          { id: 'r-styling', t: 'Styling in React', p: ['CSS Modules, utility CSS, CSS-in-JS', 'Theming & design tokens', 'Runtime vs zero-runtime trade-offs'], do: { mode: 'tradeoff', ref: 'cssmod-cssinjs' } },
          { id: 'r-rsc', t: 'Server Components & frameworks', p: ['Next.js app router; Server vs Client Components', 'Server-side data fetching & streaming', 'When RSC removes client JS'], learn: 'design', detail: { why: 'RSC and meta-frameworks are reshaping React; seniors must reason about the server/client boundary.', pitfalls: ['Marking everything "use client"', 'Fetching on the client when the server could'] } },
          { id: 'r-a11y', t: 'Accessibility in React', p: ['Focus management & focus traps', 'Announcing changes (live regions)', 'Accessible component APIs'], detail: { why: 'Accessible component libraries are a senior expectation; React makes focus management your job.', pitfalls: ['Losing focus on route/modal changes', 'Div-based interactive widgets'] } },
          { id: 'r-i18n', t: 'Internationalization', p: ['Message formatting & pluralization (ICU)', 'RTL, dates, numbers, currency', 'Lazy-loading locale bundles'] },
        ],
      },
    ],
  },

  {
    id: 'ts',
    title: 'TypeScript',
    weeks: 'Weeks 12–13',
    summary: 'Types are the standard in senior codebases. Model data and type React confidently.',
    chapters: [
      {
        id: 'ts-lang', title: 'The type system', time: '1 week',
        topics: [
          { id: 'ts-basics', t: 'Types, interfaces & narrowing', p: ['Primitives, unions, literals, enums', 'interface vs type; structural typing', 'Narrowing & discriminated unions'], do: { mode: 'quiz' }, detail: { why: 'Discriminated unions model real domains and eliminate whole bug classes.', pitfalls: ['Reaching for any to silence errors', 'Type assertions hiding real mismatches'] } },
          { id: 'ts-generics', t: 'Generics & utility types', p: ['Generic functions, constraints', 'Partial/Pick/Omit/Record/ReturnType', 'Conditional & mapped types (intro)'] },
          { id: 'ts-advanced', t: 'Advanced types', p: ['Conditional & mapped types', 'Template-literal types', 'infer & type-level programming (when to stop)'], detail: { why: 'Advanced types power great library APIs, but seniors know when type gymnastics hurt readability.', pitfalls: ['Over-engineering types nobody can read'] } },
        ],
      },
      {
        id: 'ts-react', title: 'TypeScript with React', time: '0.5 week',
        topics: [
          { id: 'ts-in-react', t: 'Typing components & hooks', p: ['Props, children, event types', 'Typing useState/useReducer/useRef', 'Generics in components & hooks'] },
          { id: 'ts-config', t: 'tsconfig & strictness', p: ['strict flags & what they catch', 'Module resolution & paths', 'Type changes are API changes'] },
        ],
      },
    ],
  },

  {
    id: 'testing',
    title: 'Testing',
    weeks: 'Week 14',
    summary: 'Confidence to ship. Learn the testing pyramid and test behavior, not implementation.',
    chapters: [
      {
        id: 'testing-all', title: 'Unit → component → e2e', time: '1.5 weeks',
        topics: [
          { id: 'test-unit', t: 'Unit testing', p: ['Jest/Vitest: assertions, matchers', 'Pure-function tests & edge cases', 'Coverage as a guide, not a goal'], do: { mode: 'coding', ref: 'twosum' } },
          { id: 'test-mock', t: 'Mocking & test doubles', p: ['Stubs, spies, mocks, fakes', 'Mocking modules, timers & network (MSW)', 'Mock only at boundaries'], detail: { why: 'Over-mocking creates brittle tests that pass while the app breaks.', pitfalls: ['Mocking what you are testing', 'Asserting on implementation details'] } },
          { id: 'test-rtl', t: 'Component testing (Testing Library)', p: ['Query by role/label, not internals', 'Simulating user events', 'Testing accessibility & async UI'], do: { mode: 'debug', ref: 'login-form' }, detail: { why: 'Testing user-visible behavior is the philosophy interviewers want to hear.', pitfalls: ['Querying by test-id when a role exists', 'Testing state instead of output'] } },
          { id: 'test-visual', t: 'Visual, e2e & a11y testing', p: ['Cypress / Playwright end-to-end', 'Visual-regression & the testing pyramid', 'Automated a11y checks (axe)'] },
        ],
      },
    ],
  },

  {
    id: 'perf',
    title: 'Performance',
    weeks: 'Week 15',
    summary: 'Make it fast and keep it fast — measured, not guessed.',
    chapters: [
      {
        id: 'perf-all', title: 'Measure, load, run', time: '1.5 weeks',
        topics: [
          { id: 'perf-vitals', t: 'Core Web Vitals & measuring', p: ['LCP, CLS, INP — what each means', 'Lighthouse, DevTools, field vs lab', 'Performance budgets'], learn: 'perf', do: { mode: 'perf', ref: 'lcp-hero' }, viz: 'rendering-pipeline', detail: { why: 'CWV are the shared vocabulary for perf; you must know thresholds and how to measure them.', pitfalls: ['Optimizing lab scores while field data suffers', 'No performance budget in CI'] } },
          { id: 'perf-load', t: 'Load performance', p: ['Bundle size, code splitting, tree-shaking', 'Image optimization & lazy loading', 'Caching, preload/prefetch, CDNs'], learn: 'perf', do: { mode: 'design', ref: 'netflix' }, viz: 'bundle' },
          { id: 'perf-runtime', t: 'Runtime performance', p: ['Reflow/repaint & the rendering pipeline', 'Memoization & virtualization', 'debounce/throttle; offloading to workers'], learn: 'render', do: { mode: 'coding', ref: 'throttle' }, viz: 'rendering-pipeline', detail: { why: 'Understanding the pipeline tells you which fixes actually help (compositor vs layout).', pitfalls: ['Layout thrashing', 'Animating layout-triggering properties'] } },
          { id: 'perf-memory', t: 'Memory & leaks', p: ['Common leak sources (listeners, timers, closures)', 'Heap snapshots & detached nodes', 'Effect cleanup discipline'], do: { mode: 'perf', ref: 'rerender-inline' }, detail: { why: 'Long-lived SPAs leak; finding leaks in DevTools is a senior skill.', pitfalls: ['Missing cleanup in effects/subscriptions', 'Holding references in module scope'] } },
        ],
      },
    ],
  },

  {
    id: 'security',
    title: 'Web Security',
    weeks: 'Week 16',
    summary: 'The attacks every frontend engineer must defend against by default.',
    chapters: [
      {
        id: 'security-all', title: 'Threats & defenses', time: '1 week',
        topics: [
          { id: 'sec-xss', t: 'XSS & content security', p: ['Stored/reflected/DOM XSS', 'Output encoding & sanitization', 'Content-Security-Policy'], learn: 'net', do: { mode: 'debug', ref: 'clickable-card' }, detail: { why: 'XSS is the most common frontend vulnerability; seniors design it out by default.', pitfalls: ['dangerouslySetInnerHTML with untrusted data', 'Trusting URL/query params'] } },
          { id: 'sec-csrf', t: 'CSRF, CORS & same-origin', p: ['Same-origin policy & CORS headers', 'CSRF tokens & SameSite cookies', 'Clickjacking & frame protections'], learn: 'net', detail: { why: 'CORS is widely misunderstood; explaining it clearly is a strong signal.', pitfalls: ['Treating CORS as server "blocking" the client', 'Wildcard CORS with credentials'] } },
          { id: 'sec-auth', t: 'Auth, tokens & transport', p: ['Sessions vs JWT; where to store tokens', 'HTTPS/TLS, HSTS', 'Dependency & supply-chain risk'], learn: 'net', detail: { why: 'Token storage (cookie vs localStorage) trade-offs are a common security question.', pitfalls: ['JWT in localStorage exposed to XSS', 'No token rotation/expiry'] } },
          { id: 'sec-oauth', t: 'Auth flows (OAuth / OIDC)', p: ['Authorization code + PKCE for SPAs', 'Access vs refresh vs id tokens', 'Silent renewal & logout'], detail: { why: 'Most apps use OAuth/OIDC; knowing the SPA-safe flow (PKCE) matters.', pitfalls: ['Implicit flow in modern SPAs', 'Storing refresh tokens insecurely'] } },
        ],
      },
    ],
  },

  {
    id: 'sysdesign',
    title: 'Frontend System Design',
    weeks: 'Weeks 17–18',
    summary: 'Architecting real applications: rendering strategies, the data layer, and design at scale.',
    chapters: [
      {
        id: 'sd-arch-ch', title: 'Architecture & data', time: '1 week',
        topics: [
          { id: 'sd-arch', t: 'Rendering strategies & architecture', p: ['CSR vs SSR vs SSG vs streaming/RSC', 'SPA structure & routing strategy', 'Module/micro-frontend boundaries'], learn: 'design', do: { mode: 'tradeoff', ref: 'csr-ssr-ssg' }, viz: 'csr-ssr-ssg', detail: { why: 'Choosing a rendering strategy per route is a defining senior decision.', pitfalls: ['One strategy for the whole app', 'Ignoring TTFB/hydration cost'] } },
          { id: 'sd-state', t: 'State & data patterns', p: ['Normalized stores, caching, optimistic UI', 'Real-time (WebSocket) vs polling', 'Offline & sync'], do: { mode: 'design', ref: 'notif' }, viz: 'swr-cache' },
          { id: 'sd-api', t: 'API & contract design', p: ['REST vs GraphQL trade-offs', 'Pagination, error & loading contracts', 'Backend-for-frontend pattern'], do: { mode: 'tradeoff', ref: 'rest-graphql' }, detail: { why: 'The API shape drives most frontend complexity; seniors weigh caching vs flexibility.', pitfalls: ['Chatty REST causing waterfalls', 'Unbounded GraphQL queries'] } },
        ],
      },
      {
        id: 'sd-scale-ch', title: 'Design at scale', time: '1 week',
        topics: [
          { id: 'sd-ds', t: 'Component & design-system design', p: ['Reusable, accessible, themeable primitives', 'API design: controlled/uncontrolled, polymorphism', 'Tree-shaking & SSR safety'], learn: 'patterns', do: { mode: 'design', ref: 'designsys' } },
          { id: 'sd-offline', t: 'Offline-first & PWA', p: ['Service workers & caching strategies', 'Web App Manifest & installability', 'Background sync & conflict handling'], detail: { why: 'PWA/offline capability is a frequent product requirement and design-round topic.', pitfalls: ['Caching strategy that serves stale forever', 'No update/refresh path for the SW'] } },
          { id: 'sd-obs', t: 'Observability & monitoring', p: ['RUM & Core Web Vitals in the field', 'Error tracking (source maps) & logging', 'Feature flags & safe rollouts'], detail: { why: 'Production-grade frontend means measuring real users, not just local Lighthouse.', pitfalls: ['No field monitoring (only lab)', 'Shipping without error tracking'] } },
          { id: 'sd-cases', t: 'Case-study practice', p: ['Work end-to-end cases under time', 'Requirements -> API -> diagram -> trade-offs', 'Articulate the alternative you rejected'], do: { mode: 'design' } },
        ],
      },
    ],
  },

  {
    id: 'aifrontend',
    title: 'AI Frontend Engineering',
    weeks: 'Weeks 17–18 · specialization',
    summary: 'A senior specialization: build AI-native interfaces — streaming, tool calling, agentic flows and conversation state — on top of the core frontend skills.',
    chapters: [
      {
        id: 'ai-apis', title: 'Talking to LLM APIs', time: '4–5 days',
        topics: [
          { id: 'ai-streaming', t: 'Streaming & the messages model', p: ['Roles & multi-turn message arrays', 'SSE vs fetch() + ReadableStream + TextDecoder', 'Parsing token deltas as they arrive'], do: { mode: 'ui', ref: 'ai-stream-bubble' }, build: 'A message bubble that renders a mock token stream', detail: { why: 'Streaming is the defining UX of AI apps; consuming it correctly in the browser is the first skill.', pitfalls: ['Using EventSource (GET-only, no auth headers) for a POST request', 'Re-rendering the whole thread on every token'] } },
          { id: 'ai-tools', t: 'Tool calling & structured output', p: ['The tool_use -> tool_result round-trip loop', 'JSON mode and validating the shape', 'Rendering tool steps to the user'], do: { mode: 'ui', ref: 'ai-tool-timeline' }, detail: { why: 'Tools turn a chat into an agent; the frontend orchestrates the loop and shows progress.', pitfalls: ['Trusting JSON mode to match your schema', 'Hiding tool steps so the user cannot tell what happened'] } },
          { id: 'ai-cancel', t: 'Cancellation, retries & rate limits', p: ['AbortController + signal to stop a stream', 'Stop / regenerate affordances', 'Backoff and Retry-After on 429s'], do: { mode: 'ui', ref: 'ai-stop-regenerate' }, detail: { why: 'Real apps must let users stop, retry and survive rate limits gracefully.', pitfalls: ['No way to stop a runaway generation', 'Tight retry loops that worsen a 429'] } },
        ],
      },
      {
        id: 'ai-ux', title: 'State & AI UX', time: '4–5 days',
        topics: [
          { id: 'ai-state', t: 'Conversation & streaming state', p: ['Modeling messages (id, role, status)', 'Buffering tokens to avoid render thrash', 'Optimistic user message + assistant placeholder'], do: { mode: 'ui', ref: 'ai-chat-thread' }, build: 'A full chat thread with optimistic send and autoscroll', detail: { why: 'AI UIs live or die on responsive, correct state during streaming.', pitfalls: ['Stale closures dropping tokens', 'Autoscroll that fights the user'] } },
          { id: 'ai-trust', t: 'Trust, safety & accessibility', p: ['Disclaimers, citations, feedback controls', 'aria-live for streaming content', 'Approval / human-in-the-loop for risky tools'], do: { mode: 'ui', ref: 'ai-approval-flow' }, detail: { why: 'Senior AI UX means making model output legible, accountable and accessible.', pitfalls: ['Streaming text invisible to screen readers', 'Running destructive tools with no confirmation'] } },
          { id: 'ai-arch', t: 'Architecture & multimodal', p: ['Provider-agnostic message pipeline', 'Safely sandboxing model-generated artifacts', 'Image / file / audio attachment + previews'], do: { mode: 'ui', ref: 'ai-multimodal-composer' }, detail: { why: 'Production AI apps need reusable components, safe artifact rendering and multimodal input.', pitfalls: ['Injecting raw model HTML via innerHTML (XSS)', 'Putting provider API keys in the client'] } },
        ],
      },
    ],
  },

  {
    id: 'capstone',
    title: 'Capstone & Interview Prep',
    weeks: 'Weeks 19+ · ongoing',
    summary: 'Consolidate everything into shippable projects and interview-ready performance.',
    chapters: [
      {
        id: 'cap-all', title: 'Apply & rehearse', time: 'ongoing',
        topics: [
          { id: 'cap-projects', t: 'Portfolio projects', p: ['Ship 2–3 polished, accessible apps', 'Write up trade-offs & decisions', 'Measure performance & test coverage'], do: { mode: 'ui' } },
          { id: 'cap-mock', t: 'Timed mock interviews', p: ['Full loops under the clock', 'Coding + UI + design in one sitting', 'Debrief and target weak areas'], do: { mode: 'mock' } },
          { id: 'cap-behavioral', t: 'Behavioral / STAR', p: ['Senior stories: scope, influence, failure', 'STAR structure & metrics', 'Disagree-and-commit narratives'], do: { mode: 'behavioral' } },
        ],
      },
    ],
  },
];

// ---- Knowledge graph (domains, nodes, prerequisite edges) ----
export const graph = {
  domains: [
    { id: 'html', label: 'HTML', color: '#ff7a18' },
    { id: 'css', label: 'CSS', color: '#4fd1c5' },
    { id: 'js', label: 'JavaScript', color: '#ffb000' },
    { id: 'ts', label: 'TypeScript', color: '#b794f6' },
    { id: 'react', label: 'React', color: '#27b3a6' },
    { id: 'testing', label: 'Testing', color: '#9ae66e' },
    { id: 'perf', label: 'Performance', color: '#ff6b6b' },
    { id: 'security', label: 'Security', color: '#d6709b' },
    { id: 'sysdesign', label: 'System Design', color: '#6aa3ff' },
  ],
  nodes: [
    { id: 'html-semantics', domain: 'html', label: 'Semantic HTML', topic: 'html-structure' },
    { id: 'html-forms', domain: 'html', label: 'Forms', topic: 'html-forms' },
    { id: 'html-a11y', domain: 'html', label: 'Accessibility', topic: 'html-a11y' },
    { id: 'html-media', domain: 'html', label: 'Media & SEO', topic: 'html-media' },

    { id: 'css-layout', domain: 'css', label: 'Box & layout', topic: 'css-box' },
    { id: 'css-flexgrid', domain: 'css', label: 'Flexbox & Grid', topic: 'css-flex' },
    { id: 'css-responsive', domain: 'css', label: 'Responsive', topic: 'css-responsive' },
    { id: 'css-anim', domain: 'css', label: 'Animations', topic: 'css-anim' },

    { id: 'js-core', domain: 'js', label: 'JS fundamentals', topic: 'js-types-coercion' },
    { id: 'js-modules', domain: 'js', label: 'Modules & ES6+', topic: 'js-es6' },
    { id: 'js-async', domain: 'js', label: 'Async & event loop', topic: 'async-loop' },
    { id: 'js-dom', domain: 'js', label: 'DOM & events', topic: 'dom-events' },
    { id: 'js-workers', domain: 'js', label: 'Workers & realtime', topic: 'async-workers' },

    { id: 'ts-basics', domain: 'ts', label: 'TS types', topic: 'ts-basics' },
    { id: 'ts-generics', domain: 'ts', label: 'Generics & utilities', topic: 'ts-generics' },
    { id: 'ts-react', domain: 'ts', label: 'Typing React', topic: 'ts-in-react' },

    { id: 'react-basics', domain: 'react', label: 'Components & state', topic: 'r-state' },
    { id: 'react-hooks', domain: 'react', label: 'Hooks', topic: 'r-effects' },
    { id: 'react-router', domain: 'react', label: 'Routing & data', topic: 'r-data' },
    { id: 'react-state', domain: 'react', label: 'State management', topic: 'r-statemgmt' },
    { id: 'react-perf', domain: 'react', label: 'React performance', topic: 'r-perf' },
    { id: 'react-rsc', domain: 'react', label: 'Server Components', topic: 'r-rsc' },

    { id: 'test-unit', domain: 'testing', label: 'Unit tests', topic: 'test-unit' },
    { id: 'test-rtl', domain: 'testing', label: 'Component tests', topic: 'test-rtl' },
    { id: 'test-e2e', domain: 'testing', label: 'E2E & visual', topic: 'test-visual' },

    { id: 'perf-vitals', domain: 'perf', label: 'Core Web Vitals', topic: 'perf-vitals' },
    { id: 'perf-load', domain: 'perf', label: 'Load perf', topic: 'perf-load' },
    { id: 'perf-runtime', domain: 'perf', label: 'Runtime perf', topic: 'perf-runtime' },
    { id: 'perf-memory', domain: 'perf', label: 'Memory & leaks', topic: 'perf-memory' },

    { id: 'sec-xss', domain: 'security', label: 'XSS & CSP', topic: 'sec-xss' },
    { id: 'sec-csrf', domain: 'security', label: 'CSRF & CORS', topic: 'sec-csrf' },
    { id: 'sec-auth', domain: 'security', label: 'Auth & tokens', topic: 'sec-auth' },

    { id: 'sd-arch', domain: 'sysdesign', label: 'Rendering strategies', topic: 'sd-arch' },
    { id: 'sd-state', domain: 'sysdesign', label: 'State/data patterns', topic: 'sd-state' },
    { id: 'sd-ds', domain: 'sysdesign', label: 'Design systems', topic: 'sd-ds' },
    { id: 'sd-obs', domain: 'sysdesign', label: 'Observability', topic: 'sd-obs' },
    { id: 'sd-cases', domain: 'sysdesign', label: 'Case studies', topic: 'sd-cases' },
  ],
  edges: [
    ['html-semantics', 'css-layout'], ['html-semantics', 'html-forms'], ['html-semantics', 'html-a11y'], ['html-semantics', 'html-media'],
    ['css-layout', 'css-flexgrid'], ['css-flexgrid', 'css-responsive'], ['css-responsive', 'css-anim'], ['css-anim', 'perf-runtime'], ['css-responsive', 'perf-load'],
    ['js-core', 'js-modules'], ['js-core', 'js-async'], ['js-core', 'js-dom'], ['js-async', 'js-workers'],
    ['js-modules', 'react-basics'], ['js-modules', 'ts-basics'], ['js-async', 'react-hooks'], ['js-async', 'perf-runtime'],
    ['ts-basics', 'ts-generics'], ['ts-generics', 'ts-react'], ['ts-react', 'react-hooks'],
    ['react-basics', 'react-hooks'], ['react-hooks', 'react-router'], ['react-router', 'react-state'],
    ['react-hooks', 'react-perf'], ['react-hooks', 'react-rsc'], ['react-hooks', 'test-rtl'], ['react-state', 'sd-state'], ['react-perf', 'sd-arch'], ['react-rsc', 'sd-arch'],
    ['html-a11y', 'test-rtl'],
    ['test-unit', 'test-rtl'], ['test-rtl', 'test-e2e'],
    ['perf-vitals', 'perf-load'], ['perf-vitals', 'perf-runtime'], ['perf-runtime', 'perf-memory'], ['react-perf', 'perf-runtime'],
    ['html-semantics', 'sec-xss'], ['sec-xss', 'sec-csrf'], ['sec-csrf', 'sec-auth'],
    ['sd-arch', 'sd-state'], ['sd-state', 'sd-ds'], ['sd-ds', 'sd-obs'], ['sd-obs', 'sd-cases'], ['perf-load', 'sd-obs'],
  ],
};

export const allTopicIds = phases.flatMap((ph) => ph.chapters.flatMap((c) => c.topics.map((t) => t.id)));
