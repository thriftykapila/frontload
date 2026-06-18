// Phase 4 of the Frontload JS Tutorial — closes the High-priority gaps from the
// coverage diff. Same block vocabulary as lessons.js. All prose and runnable
// examples are original, grounded in standard language/web-platform behaviour
// (cross-checked against MDN and the common tutorial taxonomy); no source text
// is reproduced. Browser/storage/network APIs aren't available in the in-page
// runner, so those snippets are reference (no `run`); pure-language topics run.

export const moreLessons3 = [
  // ───────────── Fundamentals · Built-in types ─────────────
  {
    slug: 'symbol-type',
    part: 'Fundamentals',
    chapter: 'Built-in types',
    title: 'Symbol type',
    summary: 'Unique, collision-proof identifiers — hidden object keys and the well-known symbols that hook into the language.',
    est: 8,
    blocks: [
      { t: 'p', v: 'A <strong>Symbol</strong> is a primitive whose only job is to be unique. Every <code>Symbol()</code> is different from every other, even with the same description, which makes symbols perfect as collision-proof property keys.' },
      { t: 'code', run: true, v: "const id = Symbol('id');\nconst id2 = Symbol('id');\nconsole.log(id === id2);        // false — descriptions are just labels\nconsole.log(typeof id);        // 'symbol'\n\nconst user = { name: 'Ada', [id]: 42 }; // symbol key\nconsole.log(user[id]);         // 42\nconsole.log(Object.keys(user)); // ['name'] — symbol keys are hidden from normal iteration" },
      { t: 'h', v: 'Why hidden keys are useful' },
      { t: 'p', v: 'Because a symbol key won’t clash with any string key and won’t show up in <code>for…in</code>, <code>Object.keys</code>, or <code>JSON.stringify</code>, libraries use symbols to attach private-ish metadata to objects they don’t own.' },
      { t: 'h', v: 'Well-known symbols' },
      { t: 'p', v: 'The language exposes a handful of built-in symbols that let your objects hook into syntax. The most common is <code>Symbol.iterator</code>, which makes an object work with <code>for…of</code> and spread (see the Iterators lesson). Others include <code>Symbol.toPrimitive</code> and <code>Symbol.asyncIterator</code>.' },
      { t: 'note', v: '<code>Symbol.for(key)</code> uses a global registry, so <code>Symbol.for(\'x\') === Symbol.for(\'x\')</code> — handy when the same symbol must be shared across modules or realms.' },
    ],
  },
  // ───────────── Objects & arrays · Collections ─────────────
  {
    slug: 'weakmap-weakset',
    part: 'Objects & arrays',
    chapter: 'Collections',
    title: 'WeakMap, WeakSet & garbage collection',
    summary: 'Object-keyed collections that don’t prevent garbage collection — the leak-free way to cache per-object data.',
    est: 9,
    blocks: [
      { t: 'p', v: 'JavaScript reclaims memory automatically: an object is <strong>garbage-collected</strong> once nothing references it any more. A regular <code>Map</code> or array <em>keeps</em> a reference to everything in it, which can quietly keep objects alive forever.' },
      { t: 'h', v: 'Weak references don’t keep objects alive' },
      { t: 'p', v: 'A <code>WeakMap</code> holds its keys <em>weakly</em>: if the only remaining reference to a key object is the WeakMap entry, the entry can be collected along with the object. That makes WeakMap ideal for attaching data to an object for exactly as long as the object lives.' },
      { t: 'code', run: true, v: "const meta = new WeakMap();\nlet node = { id: 1 };\nmeta.set(node, { visits: 0 }); // associate data with `node`\nconsole.log(meta.get(node));   // { visits: 0 }\nconsole.log(meta.has(node));   // true\n\nnode = null; // the object is now unreachable — its WeakMap entry can be GC'd,\n             // with no manual cleanup and no memory leak.\nconsole.log('done');" },
      { t: 'h', v: 'The trade-offs' },
      { t: 'warn', v: 'Keys must be objects (not primitives), and a WeakMap/WeakSet is <strong>not iterable</strong> and has no <code>.size</code> — because its contents can disappear at any time. If you need to enumerate, use a regular <code>Map</code>.' },
      { t: 'note', v: 'Common uses: caching a computed result per object, marking objects as “already processed”, and storing private data for instances without exposing it.' },
      { t: 'practice', v: [
        { mode: 'coding', id: 'memoize', label: 'Implement memoize' },
        { mode: 'coding', id: 'lrucache', label: 'LRU Cache' },
      ] },
    ],
  },
  // ───────────── Prototypes & classes · Advanced classes ─────────────
  {
    slug: 'private-fields-mixins',
    part: 'Prototypes & classes',
    chapter: 'Advanced classes',
    title: 'Private fields & mixins',
    summary: 'Truly private state with #fields, and sharing behaviour across classes without deep inheritance.',
    est: 10,
    blocks: [
      { t: 'p', v: 'Class fields prefixed with <code>#</code> are <strong>truly private</strong> — accessible only inside the class body. Unlike a <code>_underscore</code> convention, the privacy is enforced by the language: reading <code>#x</code> from outside is a syntax error.' },
      { t: 'code', run: true, v: "class Counter {\n  #count = 0;                 // private field\n  inc() { return ++this.#count; }\n  get value() { return this.#count; }\n}\nconst c = new Counter();\nconsole.log(c.inc(), c.inc()); // 1 2\nconsole.log(c.value);          // 2\nconsole.log('count' in c);     // false — #count isn't a public property" },
      { t: 'h', v: 'Mixins — behaviour without inheritance' },
      { t: 'p', v: 'JavaScript has single inheritance: a class can <code>extend</code> only one parent. A <strong>mixin</strong> sidesteps that by being a function that takes a base class and returns an extended one, so you can compose several capabilities.' },
      { t: 'code', run: true, v: "const Serializable = (Base) => class extends Base {\n  toJSON() { return JSON.stringify({ ...this }); }\n};\nclass Point {\n  constructor(x, y) { this.x = x; this.y = y; }\n}\nclass SavablePoint extends Serializable(Point) {}\nconsole.log(new SavablePoint(1, 2).toJSON()); // {\"x\":1,\"y\":2}" },
      { t: 'note', v: 'Use private fields for genuine encapsulation (invariants you must protect) and mixins when several unrelated classes need the same cross-cutting behaviour. Favour composition over deep inheritance chains.' },
      { t: 'practice', v: [
        { mode: 'coding', id: 'emitter', label: 'Build an EventEmitter' },
        { mode: 'coding', id: 'minstack', label: 'Min Stack' },
      ] },
    ],
  },
  // ───────────── Asynchronous JS · Async / Generators ─────────────
  {
    slug: 'promise-combinators',
    part: 'Asynchronous JS',
    chapter: 'Async',
    title: 'Promise combinators: all, allSettled, race, any',
    summary: 'Four ways to coordinate multiple promises — and exactly when each one is the right tool.',
    est: 9,
    blocks: [
      { t: 'p', v: 'When you have several promises in flight, the static <code>Promise</code> methods combine them. Picking the right one is a common interview question because they fail and settle very differently.' },
      { t: 'ul', v: [
        '<code>Promise.all</code> — resolves with <em>all</em> results (in order) once every promise fulfils; rejects <strong>immediately</strong> if any one rejects.',
        '<code>Promise.allSettled</code> — never rejects; waits for all and reports each outcome as <code>{ status, value | reason }</code>.',
        '<code>Promise.race</code> — settles as soon as the <em>first</em> promise settles, whether it fulfils or rejects.',
        '<code>Promise.any</code> — resolves with the first promise to <em>fulfil</em>; rejects only if <strong>all</strong> reject (with an AggregateError).',
      ] },
      { t: 'code', run: true, v: "const p = (v, ms, fail) => new Promise((res, rej) => setTimeout(() => (fail ? rej(v) : res(v)), ms));\n\nPromise.all([p('a', 20), p('b', 10)]).then((r) => console.log('all:', r));               // ['a','b']\nPromise.race([p('slow', 30), p('fast', 5)]).then((r) => console.log('race:', r));         // 'fast'\nPromise.allSettled([p('ok', 5), p('bad', 5, true)]).then((r) => console.log('settled:', r.map((x) => x.status))); // ['fulfilled','rejected']\nPromise.any([p('x', 20, true), p('y', 10)]).then((r) => console.log('any:', r));          // 'y'" },
      { t: 'warn', v: 'Use <code>all</code> when you need every result and any failure should abort; <code>allSettled</code> when you want every outcome regardless of failures (e.g. firing N independent requests); <code>race</code> for timeouts; <code>any</code> for “first success wins” (e.g. fastest mirror).' },
      { t: 'practice', v: [
        { mode: 'coding', id: 'promiseall', label: 'Polyfill Promise.all' },
        { mode: 'coding', id: 'allsettled', label: 'Polyfill Promise.allSettled' },
        { mode: 'coding', id: 'promiserace', label: 'Polyfill Promise.race' },
        { mode: 'coding', id: 'promiseany', label: 'Polyfill Promise.any' },
        { mode: 'coding', id: 'parallelresults', label: 'Parallel with settled results map' },
      ] },
    ],
  },
  {
    slug: 'async-iteration',
    part: 'Asynchronous JS',
    chapter: 'Generators',
    title: 'Async iteration: for await…of',
    summary: 'Looping over values that arrive over time — async generators and streamed data.',
    est: 8,
    blocks: [
      { t: 'p', v: 'A regular <code>for…of</code> needs all values up front. <code>for await…of</code> loops over values that arrive <em>asynchronously</em>, awaiting each one — perfect for paged APIs, streams, and anything produced over time.' },
      { t: 'h', v: 'Async generators' },
      { t: 'p', v: 'An <code>async function*</code> can <code>await</code> between <code>yield</code>s, producing values lazily and asynchronously.' },
      { t: 'code', run: true, v: "async function* ticker(max) {\n  for (let i = 1; i <= max; i++) {\n    await new Promise((r) => setTimeout(r, 5)); // each value is async\n    yield i;\n  }\n}\n(async () => {\n  const seen = [];\n  for await (const n of ticker(3)) seen.push(n);\n  console.log(seen); // [1, 2, 3]\n})();" },
      { t: 'note', v: 'Real-world sources you can drive with <code>for await…of</code> include a fetch <code>Response.body</code> stream, Node.js streams, and paginated API helpers that yield one page at a time. The loop pauses for each chunk instead of buffering everything in memory.' },
      { t: 'warn', v: 'A <code>for await…of</code> processes items <em>sequentially</em> — each awaits the previous. If the items are independent and you want concurrency, collect the promises and use <code>Promise.all</code> instead.' },
      { t: 'practice', v: [{ mode: 'coding', id: 'asyncqueue', label: 'Async Queue with concurrency' }, { mode: 'coding', id: 'batchcalls', label: 'Auto-batch async calls' }] },
    ],
  },
  // ───────────── Browser: the DOM ─────────────
  {
    slug: 'dom-traversal-attributes',
    part: 'Browser: the DOM',
    chapter: 'The DOM',
    title: 'Traversing the DOM & attributes vs properties',
    summary: 'Moving between related nodes, and the crucial difference between an HTML attribute and a live DOM property.',
    est: 9,
    blocks: [
      { t: 'p', v: 'Once you have an element you often need its neighbours, and you need to read or change its state. Two things trip people up: node-vs-element traversal, and attributes vs properties. (Reference snippets — no document in the runner.)' },
      { t: 'h', v: 'Traversing (element-only)' },
      { t: 'code', v: "const el = document.querySelector('.item');\nel.parentElement;        // up\nel.children;             // element children (not text nodes)\nel.firstElementChild;\nel.nextElementSibling;   // sideways\nel.closest('.list');     // nearest ancestor matching a selector" },
      { t: 'warn', v: 'The <code>*Element*</code> accessors skip text and comment nodes. The older <code>childNodes</code>/<code>firstChild</code> include them — whitespace between tags becomes text nodes — which surprises people. Prefer the element variants unless you specifically need raw nodes.' },
      { t: 'h', v: 'Attributes vs properties' },
      { t: 'p', v: 'An <strong>attribute</strong> is the value written in the HTML (always a string). A <strong>property</strong> is the live value on the DOM object. They start in sync, but for things like form values they diverge as the user interacts.' },
      { t: 'code', v: "const input = document.querySelector('input'); // <input value=\"hi\">\nconsole.log(input.getAttribute('value')); // 'hi'  — the ORIGINAL HTML\n// user types 'bye' ...\nconsole.log(input.value);                  // 'bye' — the LIVE property\nconsole.log(input.getAttribute('value'));  // still 'hi' — attribute is stale\n\ninput.setAttribute('data-id', '7');\nconsole.log(input.dataset.id);             // '7'  — data-* via dataset" },
      { t: 'note', v: 'Read <code>.value</code>/<code>.checked</code> (properties) for current state; use attributes for the initial/declarative value and custom <code>data-*</code> hooks.' },
    ],
  },
  {
    slug: 'page-lifecycle',
    part: 'Browser: the DOM',
    chapter: 'Loading',
    title: 'Page lifecycle & script loading',
    summary: 'When the DOM is ready vs fully loaded, and how defer/async change when your scripts run.',
    est: 8,
    blocks: [
      { t: 'p', v: 'Knowing when the page is ready determines when your code can safely touch the DOM, and how you load scripts determines whether they block rendering. (Reference snippets.)' },
      { t: 'h', v: 'The key moments' },
      { t: 'code', v: "document.addEventListener('DOMContentLoaded', () => {\n  // HTML is parsed and the DOM is ready — safe to query elements.\n  // Images and stylesheets may still be loading.\n});\nwindow.addEventListener('load', () => {\n  // Everything (images, CSS, subframes) has finished loading.\n});\nwindow.addEventListener('beforeunload', (e) => {\n  e.preventDefault(); // prompt the user about unsaved changes\n});" },
      { t: 'h', v: 'script loading: default vs defer vs async' },
      { t: 'ul', v: [
        '<strong>plain</strong> <code>&lt;script&gt;</code> — the browser pauses HTML parsing to download and run it. Blocks rendering.',
        '<strong>defer</strong> — downloads in parallel, runs <em>after</em> the HTML is parsed, in document order. Best for your app code.',
        '<strong>async</strong> — downloads in parallel, runs as soon as it’s ready, in <em>no guaranteed order</em>. Best for independent third-party scripts (analytics).',
      ] },
      { t: 'note', v: 'With <code>defer</code>, scripts run right before <code>DOMContentLoaded</code> and in order, so you rarely need to wrap code in a ready listener. Putting modules (<code>type="module"</code>) are deferred by default.' },
    ],
  },
  // ───────────── Storage ─────────────
  {
    slug: 'web-storage',
    part: 'Storage',
    chapter: 'Browser storage',
    title: 'localStorage & sessionStorage',
    summary: 'Simple key/value persistence in the browser — the string-only API, its limits, and cross-tab sync.',
    est: 8,
    blocks: [
      { t: 'p', v: 'Web Storage gives each origin a small key/value store. <code>localStorage</code> persists until explicitly cleared (across sessions and restarts); <code>sessionStorage</code> lasts only for the tab’s lifetime. (Reference snippets — no storage in the runner.)' },
      { t: 'code', v: "localStorage.setItem('theme', 'dark');       // write\nconsole.log(localStorage.getItem('theme'));   // 'dark'\nlocalStorage.removeItem('theme');             // delete one\nsessionStorage.setItem('step', '2');          // cleared when the tab closes" },
      { t: 'h', v: 'Values are strings — serialize objects' },
      { t: 'code', v: "localStorage.setItem('user', JSON.stringify({ id: 1, name: 'Ada' }));\nconst user = JSON.parse(localStorage.getItem('user') || 'null');\nconsole.log(user.name); // 'Ada'" },
      { t: 'warn', v: 'Storage is <strong>synchronous</strong> and string-only, with a ~5–10MB per-origin limit. Don’t store large blobs (it blocks the main thread — use IndexedDB) and never store tokens or secrets: any XSS on your page can read it.' },
      { t: 'note', v: 'The <code>storage</code> event fires in <em>other</em> tabs of the same origin when a value changes — a simple way to sync state across tabs.' },
    ],
  },
  {
    slug: 'cookies',
    part: 'Storage',
    chapter: 'Browser storage',
    title: 'Cookies',
    summary: 'Small values sent with every request, the attributes that secure them, and when to use them over storage.',
    est: 8,
    blocks: [
      { t: 'p', v: 'A <strong>cookie</strong> is a small piece of data the browser stores and automatically attaches to every request to its origin. That auto-send behaviour is the whole point — it’s how servers recognise a session. (Reference snippets.)' },
      { t: 'code', v: "document.cookie = 'theme=dark; path=/; max-age=31536000; SameSite=Lax';\nconsole.log(document.cookie); // 'theme=dark; ...'  (all readable cookies, as one string)" },
      { t: 'h', v: 'The attributes that matter' },
      { t: 'ul', v: [
        '<code>Secure</code> — only sent over HTTPS.',
        '<code>HttpOnly</code> — set by the server; the cookie is <strong>not</strong> readable from <code>document.cookie</code>, which protects auth cookies from XSS.',
        '<code>SameSite</code> (<code>Lax</code>/<code>Strict</code>/<code>None</code>) — controls whether the cookie is sent on cross-site requests; the main defence against CSRF.',
        '<code>Max-Age</code> / <code>Expires</code> — lifetime; <code>Path</code> / <code>Domain</code> — scope.',
      ] },
      { t: 'warn', v: 'Cookies ride along with <em>every</em> matching request, so keep them tiny — large cookies slow down every page load and API call.' },
      { t: 'note', v: 'Rule of thumb: use cookies when the <strong>server</strong> needs the value (sessions, auth) — ideally HttpOnly + Secure + SameSite. For pure client state, prefer <code>localStorage</code>.' },
    ],
  },
  // ───────────── Network ─────────────
  {
    slug: 'cors',
    part: 'Network',
    chapter: 'Cross-origin',
    title: 'CORS & the same-origin policy',
    summary: 'Why a fetch to another origin gets blocked, how servers opt in, and what a preflight is.',
    est: 10,
    blocks: [
      { t: 'p', v: 'By default the browser enforces the <strong>same-origin policy</strong>: a page may send a request to another origin, but it cannot <em>read</em> the response unless that server opts in. <strong>CORS</strong> (Cross-Origin Resource Sharing) is that opt-in, expressed through response headers. An origin is the scheme + host + port. (Reference snippets.)' },
      { t: 'h', v: 'A cross-origin request' },
      { t: 'code', v: "// Page at https://app.example.com calling a different origin:\nconst res = await fetch('https://api.other.com/data');\n// The browser adds an `Origin: https://app.example.com` header.\n// The server must reply with:  Access-Control-Allow-Origin: https://app.example.com\n// Otherwise the browser blocks the page from reading `res`." },
      { t: 'h', v: 'Preflight requests' },
      { t: 'p', v: 'For anything beyond a “simple” request — custom headers, methods like <code>PUT</code>/<code>DELETE</code>, or certain content types — the browser first sends an <code>OPTIONS</code> <em>preflight</em> asking permission. The server must answer with the allowed methods and headers before the real request is sent.' },
      { t: 'warn', v: 'CORS is enforced by the <strong>browser</strong>, not the server. The request usually still reaches the server (and may run!); CORS only stops the <em>page</em> from reading the response. It is <strong>not</strong> a security mechanism — never rely on it for authorization.' },
      { t: 'h', v: 'Sending credentials' },
      { t: 'code', v: "// To include cookies on a cross-origin request:\nawait fetch('https://api.other.com/me', { credentials: 'include' });\n// The server must also send Access-Control-Allow-Credentials: true\n// and echo a specific origin (not '*')." },
      { t: 'note', v: 'During development a same-origin proxy (e.g. your dev server forwarding /api) sidesteps CORS entirely — the browser sees one origin.' },
    ],
  },
];
