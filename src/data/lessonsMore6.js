// Phase 7 / Tier A of the Frontload JS Tutorial. Same block vocabulary as
// lessons.js. All prose and runnable examples are original, grounded in
// standard language/web-platform behaviour (cross-checked against MDN); no
// source text is reproduced. Platform/perf topics are reference (no document,
// network, or worker in the in-page runner); the modern-features survey runs.
// Tag names in prose use &lt; / &gt; so they render as text, not elements.

export const moreLessons6 = [
  // ───────────── Fundamentals · Modern features ─────────────
  {
    slug: 'modern-js',
    part: 'Fundamentals',
    chapter: 'Modern features',
    title: 'Modern JavaScript (ES2020–2024)',
    summary: 'A tour of recent additions you’ll see in modern codebases: logical assignment, immutable array methods, Object.groupBy and more.',
    est: 9,
    blocks: [
      { t: 'p', v: 'JavaScript gains features every year. Here are the recent ones worth knowing — beyond optional chaining and nullish coalescing (covered in Operators) and Promise.any (covered in Promise combinators).' },
      { t: 'h', v: 'Logical assignment & numeric separators' },
      { t: 'code', run: true, v: "let a = null;\na ??= 'default';   // assign only if null/undefined\nconsole.log(a);    // 'default'\nlet count = 0;\ncount ||= 10;      // assign if falsy\nconsole.log(count); // 10\nconsole.log(1_000_000); // 1000000 — underscores are just readability" },
      { t: 'h', v: 'Immutable array methods (ES2023)' },
      { t: 'p', v: '<code>toSorted</code>, <code>toReversed</code>, <code>with</code> and <code>toSpliced</code> return a <em>new</em> array instead of mutating — the copy-first pattern, built in.' },
      { t: 'code', run: true, v: "const nums = [3, 1, 2];\nconsole.log(nums.at(-1));               // 2  (negative index = from the end)\nconsole.log(nums.toSorted((a, b) => a - b)); // [1, 2, 3]\nconsole.log(nums);                      // [3, 1, 2] — original untouched\nconsole.log([1, 2, 3].with(1, 99));     // [1, 99, 3]\nconsole.log([1, 2, 3, 4].findLast((n) => n % 2 === 0)); // 4" },
      { t: 'h', v: 'Object.groupBy & replaceAll' },
      { t: 'code', run: true, v: "const people = [{ name: 'Ada', team: 'A' }, { name: 'Bo', team: 'B' }, { name: 'Cy', team: 'A' }];\nconst byTeam = Object.groupBy(people, (p) => p.team);\nconsole.log(Object.keys(byTeam));      // ['A', 'B']\nconsole.log(byTeam.A.map((p) => p.name)); // ['Ada', 'Cy']\nconsole.log('a-b-c'.replaceAll('-', '+')); // 'a+b+c'" },
      { t: 'h', v: 'Error cause (ES2022)' },
      { t: 'code', run: true, v: "try {\n  try { throw new Error('disk read failed'); }\n  catch (low) { throw new Error('could not load profile', { cause: low }); }\n} catch (e) {\n  console.log(e.message, '<-', e.cause.message); // 'could not load profile <- disk read failed'\n}" },
      { t: 'note', v: 'Also recent: top-level <code>await</code> in modules (await without an async wrapper), <code>Array.fromAsync</code>, and <code>Promise.withResolvers</code>. Adopt features your target browsers (or transpiler) support.' },
      { t: 'practice', v: [{ mode: 'coding', id: 'groupby', label: 'Implement groupBy' }] },
    ],
  },
  // ───────────── Browser: the DOM · Navigation ─────────────
  {
    slug: 'history-routing',
    part: 'Browser: the DOM',
    chapter: 'Navigation',
    title: 'History API & client-side routing',
    summary: 'Changing the URL without a reload — the mechanism every single-page-app router is built on.',
    est: 9,
    blocks: [
      { t: 'p', v: 'A single-page app swaps content in place while keeping the URL meaningful. The <strong>History API</strong> is what lets it change the address bar without a full page reload. (Reference snippets — no document in the runner.)' },
      { t: 'h', v: 'Pushing and reacting to state' },
      { t: 'code', v: "// Navigate without reloading:\nhistory.pushState({ page: 'about' }, '', '/about');\n\n// The browser fires popstate on Back/Forward (NOT on pushState):\nwindow.addEventListener('popstate', (e) => {\n  render(location.pathname); // re-render based on the new URL\n});\nconsole.log(location.pathname, location.search); // current path + query" },
      { t: 'h', v: 'A minimal router' },
      { t: 'code', v: "function navigate(path) {\n  history.pushState({}, '', path);\n  render(path);\n}\n// Intercept in-app link clicks so they don't reload the page:\ndocument.addEventListener('click', (e) => {\n  const link = e.target.closest('a[data-link]');\n  if (link) { e.preventDefault(); navigate(link.getAttribute('href')); }\n});" },
      { t: 'warn', v: '<code>pushState</code> does <strong>not</strong> fire <code>popstate</code> — only Back/Forward (and <code>history.back()</code>) do. So call your render function yourself after pushing, and again from the <code>popstate</code> handler.' },
      { t: 'note', v: 'Use <code>replaceState</code> to change the URL without adding a history entry (e.g. syncing filters). This API is exactly what this app’s own router uses; hash-based routing (<code>#/path</code>) is the older fallback.' },
    ],
  },
  // ───────────── Network ─────────────
  {
    slug: 'service-workers',
    part: 'Network',
    chapter: 'Offline & caching',
    title: 'Service workers, caching & offline',
    summary: 'A background proxy that intercepts requests, serves from cache, and makes a web app work offline.',
    est: 10,
    blocks: [
      { t: 'p', v: 'A <strong>service worker</strong> is a script the browser runs in the background, separate from any page. It sits between your app and the network and can intercept every request — the foundation of offline support and Progressive Web Apps. (Reference snippets.)' },
      { t: 'h', v: 'Registering one' },
      { t: 'code', v: "if ('serviceWorker' in navigator) {\n  navigator.serviceWorker.register('/sw.js');\n}" },
      { t: 'h', v: 'Precache on install, serve on fetch' },
      { t: 'code', v: "// inside sw.js\nself.addEventListener('install', (e) => {\n  e.waitUntil(caches.open('v1').then((c) => c.addAll(['/', '/app.js', '/styles.css'])));\n});\nself.addEventListener('fetch', (e) => {\n  // cache-first: return the cached response, else go to the network\n  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request)));\n});" },
      { t: 'warn', v: 'Service workers run only over HTTPS (localhost is exempt), can’t touch the DOM, and have a lifecycle — <code>install</code> → <code>activate</code> → <code>fetch</code>. A new worker waits until old tabs close unless you call <code>skipWaiting()</code>, so stale caches are a classic gotcha (clear old cache versions in <code>activate</code>).' },
      { t: 'note', v: 'Common strategies: <em>cache-first</em> for static assets, <em>network-first</em> for fresh data, <em>stale-while-revalidate</em> for a balance. This very app ships a service worker that precaches its shell.' },
    ],
  },
  // ───────────── Performance & concurrency ─────────────
  {
    slug: 'web-workers',
    part: 'Performance & concurrency',
    chapter: 'Concurrency',
    title: 'Web Workers',
    summary: 'Running heavy work on a background thread so the main thread stays responsive.',
    est: 9,
    blocks: [
      { t: 'p', v: 'JavaScript runs your code on a single thread, so a long computation freezes the whole UI — clicks, scrolling, animation all stall. A <strong>Web Worker</strong> runs a script on a separate thread and talks to the page by passing messages. (Reference snippets — no worker in the in-page runner, though this app’s code editor uses one for exactly this reason.)' },
      { t: 'h', v: 'Main thread ↔ worker' },
      { t: 'code', v: "// main.js\nconst worker = new Worker('worker.js');\nworker.postMessage({ numbers: bigArray });   // send work\nworker.onmessage = (e) => console.log('result', e.data); // receive result\n// worker.terminate(); // stop it when done\n\n// worker.js\nself.onmessage = (e) => {\n  const total = e.data.numbers.reduce((a, b) => a + b, 0); // heavy work off the main thread\n  self.postMessage(total);\n};" },
      { t: 'warn', v: 'A worker has <strong>no access to the DOM</strong> or <code>window</code>. Data is <em>copied</em> across the boundary by structured clone (not shared), so passing huge objects has a serialization cost — workers pay off for genuinely heavy CPU work (parsing, crypto, image processing), not tiny tasks.' },
      { t: 'note', v: 'For zero-copy sharing of binary data use a <code>SharedArrayBuffer</code> or <em>transfer</em> an ArrayBuffer (<code>postMessage(buf, [buf])</code>). The harness behind this app’s “Run” button uses a worker with a timeout so a runaway loop in your code can’t freeze the tab.' },
    ],
  },
  {
    slug: 'critical-rendering-path',
    part: 'Performance & concurrency',
    chapter: 'Rendering',
    title: 'The critical rendering path',
    summary: 'How the browser turns HTML/CSS/JS into pixels, and why reflow is the expensive part.',
    est: 10,
    blocks: [
      { t: 'p', v: 'To show a page the browser runs a pipeline: parse HTML into the <strong>DOM</strong>, parse CSS into the <strong>CSSOM</strong>, combine them into a <strong>render tree</strong>, compute each box’s geometry (<strong>layout</strong>), fill in pixels (<strong>paint</strong>), and assemble layers on screen (<strong>composite</strong>). (Reference snippets.)' },
      { t: 'h', v: 'Reflow vs repaint vs composite' },
      { t: 'ul', v: [
        '<strong>Layout / reflow</strong> — recomputing geometry (size, position). The most expensive; changing <code>width</code>, <code>top</code>, or adding nodes triggers it.',
        '<strong>Paint</strong> — redrawing pixels (color, shadow, background) without moving anything. Cheaper.',
        '<strong>Composite</strong> — the GPU re-blends existing layers. Cheapest; <code>transform</code> and <code>opacity</code> can animate here, skipping layout and paint entirely.',
      ] },
      { t: 'h', v: 'Avoid layout thrashing' },
      { t: 'warn', v: 'Reading a layout property (<code>offsetTop</code>, <code>getBoundingClientRect</code>, <code>scrollHeight</code>) forces the browser to flush pending changes — a <em>forced synchronous layout</em>. Alternating reads and writes in a loop makes it recompute every iteration.' },
      { t: 'code', v: "// Bad: read, write, read, write … forces layout each time\nfor (const el of items) { el.style.height = el.offsetHeight + 10 + 'px'; }\n// Better: batch all reads, then all writes\nconst heights = items.map((el) => el.offsetHeight); // read phase\nitems.forEach((el, i) => { el.style.height = heights[i] + 10 + 'px'; }); // write phase" },
      { t: 'note', v: 'Animate with <code>transform</code>/<code>opacity</code> (compositor-only), schedule visual updates inside <code>requestAnimationFrame</code>, and keep CSS that triggers layout out of hot paths. Long JS tasks also block rendering — break them up or move them to a worker.' },
    ],
  },
  {
    slug: 'memory-leaks',
    part: 'Performance & concurrency',
    chapter: 'Memory',
    title: 'Memory leaks: causes & fixes',
    summary: 'Why the garbage collector can’t free memory you’re still (accidentally) referencing — and how to spot it.',
    est: 9,
    blocks: [
      { t: 'p', v: 'JavaScript reclaims memory automatically, but only for objects that are <em>unreachable</em>. A <strong>leak</strong> happens when something keeps a reference you forgot about, so memory grows without bound. (Reference snippets.)' },
      { t: 'h', v: 'The usual suspects' },
      { t: 'ul', v: [
        '<strong>Forgotten listeners</strong> — an <code>addEventListener</code> on a long-lived target keeps the handler (and everything it closes over) alive.',
        '<strong>Timers</strong> — a <code>setInterval</code> that’s never cleared runs forever and retains its closure.',
        '<strong>Detached DOM nodes</strong> — removing a node from the page but still holding it in a JS variable or array.',
        '<strong>Unbounded caches</strong> — a Map/array you only ever add to.',
      ] },
      { t: 'code', v: "// Leak: a component adds a listener and never removes it\nwindow.addEventListener('resize', onResize);\n// Fix: remove it on teardown — or use AbortController for one-line cleanup\nconst ac = new AbortController();\nwindow.addEventListener('resize', onResize, { signal: ac.signal });\n// ...later (component unmount):\nac.abort(); // removes every listener registered with this signal\nclearInterval(timerId); // and clear timers" },
      { t: 'note', v: 'Use a <code>WeakMap</code>/<code>WeakSet</code> for per-object caches so entries vanish with their keys (see that lesson), and bound caches with an LRU. Find leaks with the DevTools <em>Memory</em> tab: take heap snapshots before/after an action and look for “Detached” nodes and growth that never comes back down.' },
      { t: 'practice', v: [{ mode: 'coding', id: 'lrucache', label: 'LRU Cache (bounded, leak-resistant)' }] },
    ],
  },
];
