// Phase 5 of the Frontload JS Tutorial — Medium-tier topics. Same block
// vocabulary as lessons.js. All prose and runnable examples are original,
// grounded in standard language/web-platform behaviour (cross-checked against
// MDN and the common tutorial taxonomy); no source text is reproduced. Pure-
// language topics run in the in-page runner; DOM/network/file APIs are shown as
// reference (no `run`). Tag names in prose use &lt; / &gt; so they render as
// text rather than real elements.

export const moreLessons4 = [
  // ───────────── Functions · Decorators ─────────────
  {
    slug: 'decorators',
    part: 'Functions',
    chapter: 'Decorators',
    title: 'Decorators & function wrappers',
    summary: 'Wrapping a function to add logging, caching, or run-once behaviour without touching the original.',
    est: 8,
    blocks: [
      { t: 'p', v: 'A <strong>decorator</strong> is a function that takes a function and returns a new one with extra behaviour wrapped around it — logging, caching, timing, rate-limiting. The original stays untouched. (This is the functional pattern; the newer class-decorator <code>@</code> syntax is a separate feature.)' },
      { t: 'h', v: 'A logging wrapper' },
      { t: 'code', run: true, v: "function logged(fn) {\n  return function (...args) {\n    const result = fn.apply(this, args); // preserve `this` and forward args\n    console.log(fn.name + '(' + args.join(', ') + ') = ' + result);\n    return result;\n  };\n}\nconst add = (a, b) => a + b;\nconst loggedAdd = logged(add);\nloggedAdd(2, 3); // logs: add(2, 3) = 5" },
      { t: 'h', v: 'Run-once and caching' },
      { t: 'code', run: true, v: "function once(fn) {\n  let called = false;\n  let value;\n  return function (...args) {\n    if (!called) { called = true; value = fn.apply(this, args); }\n    return value;\n  };\n}\nconst init = once(() => { console.log('init ran'); return 42; });\nconsole.log(init(), init()); // 'init ran' fires once, then 42 42" },
      { t: 'warn', v: 'Always forward with <code>fn.apply(this, args)</code> (or <code>fn.call</code>) so the wrapper preserves the caller’s <code>this</code> and every argument. A wrapper that hard-codes the arguments quietly breaks methods.' },
      { t: 'note', v: 'This pattern is exactly how <code>debounce</code>, <code>throttle</code>, and <code>memoize</code> are built — each returns a wrapped function that remembers something between calls (see the Closures lesson).' },
      { t: 'practice', v: [
        { mode: 'coding', id: 'once', label: 'Implement once' },
        { mode: 'coding', id: 'memoize', label: 'Implement memoize' },
        { mode: 'coding', id: 'debounce', label: 'Implement debounce' },
        { mode: 'coding', id: 'throttle', label: 'Implement throttle' },
      ] },
    ],
  },
  // ───────────── Fundamentals · Built-in types ─────────────
  {
    slug: 'intl',
    part: 'Fundamentals',
    chapter: 'Built-in types',
    title: 'Internationalization with Intl',
    summary: 'Formatting numbers, currencies, dates, relative times and lists for any locale — without hand-rolling it.',
    est: 8,
    blocks: [
      { t: 'p', v: 'The built-in <code>Intl</code> object formats data the way each locale expects — thousands separators, currency symbols, date order, pluralisation. Reach for it instead of manual string work; it handles edge cases you’d never think of.' },
      { t: 'h', v: 'Numbers & currency' },
      { t: 'code', run: true, v: "const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });\nconsole.log(usd.format(1234.5));   // '$1,234.50'\nconsole.log(new Intl.NumberFormat('en-US', { style: 'percent' }).format(0.25)); // '25%'\nconsole.log(new Intl.NumberFormat('en-IN').format(1234567)); // '12,34,567' (Indian grouping)" },
      { t: 'h', v: 'Dates, relative times & lists' },
      { t: 'code', run: true, v: "const d = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });\nconsole.log(d.format(new Date('2026-06-18T00:00:00Z'))); // 'Jun 18, 2026'\nconsole.log(new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(-1, 'day')); // 'yesterday'\nconsole.log(new Intl.ListFormat('en', { type: 'conjunction' }).format(['a', 'b', 'c'])); // 'a, b, and c'" },
      { t: 'warn', v: 'Creating a formatter parses locale data and is relatively costly — build the formatter <strong>once</strong> and reuse it, rather than calling <code>new Intl.NumberFormat(...)</code> inside a loop.' },
      { t: 'note', v: 'Also handy: <code>Intl.Collator</code> for locale-aware sorting (so “ä” sorts correctly), and <code>Intl.PluralRules</code> for choosing singular/plural forms.' },
    ],
  },
  // ───────────── Browser: the DOM · Events ─────────────
  {
    slug: 'input-events',
    part: 'Browser: the DOM',
    chapter: 'Events',
    title: 'Mouse, keyboard & pointer events',
    summary: 'Reading clicks, key presses and unified pointer input — plus the modifier keys and the right APIs.',
    est: 9,
    blocks: [
      { t: 'p', v: 'User input arrives as events on the relevant element. The event object carries the details — which key, which mouse button, the coordinates, which modifier keys were held. (Reference snippets — no document in the runner.)' },
      { t: 'h', v: 'Mouse events' },
      { t: 'code', v: "el.addEventListener('click', (e) => {\n  console.log(e.clientX, e.clientY); // pointer position in the viewport\n  console.log(e.button);             // 0 left, 1 middle, 2 right\n  console.log(e.shiftKey, e.ctrlKey, e.metaKey); // modifier keys held\n});\n// Other useful ones: dblclick, mousedown / mouseup, mousemove, contextmenu" },
      { t: 'h', v: 'Keyboard events' },
      { t: 'warn', v: 'Use <code>event.key</code> (the character, e.g. <code>\'a\'</code> or <code>\'Enter\'</code>) or <code>event.code</code> (the physical key, e.g. <code>\'KeyA\'</code>). The old <code>keyCode</code> is deprecated.' },
      { t: 'code', v: "input.addEventListener('keydown', (e) => {\n  if (e.key === 'Enter') submit();\n  if ((e.metaKey || e.ctrlKey) && e.key === 's') { e.preventDefault(); save(); } // Cmd/Ctrl+S\n});" },
      { t: 'h', v: 'Pointer events unify mouse, touch & pen' },
      { t: 'p', v: 'Pointer events replace separate mouse and touch handling with one model. Each carries a <code>pointerId</code> and <code>pointerType</code> (<code>\'mouse\'</code>/<code>\'touch\'</code>/<code>\'pen\'</code>), which is ideal for drag, drawing and gestures.' },
      { t: 'code', v: "el.addEventListener('pointerdown', (e) => {\n  el.setPointerCapture(e.pointerId); // keep getting events even if the pointer leaves\n});\nel.addEventListener('pointermove', (e) => console.log(e.pointerType, e.clientX, e.clientY));" },
      { t: 'note', v: 'For scroll-blocking events like <code>touchmove</code> and <code>wheel</code>, add <code>{ passive: true }</code> so the browser can scroll without waiting on your handler.' },
    ],
  },
  {
    slug: 'custom-events',
    part: 'Browser: the DOM',
    chapter: 'Events',
    title: 'Custom events & dispatchEvent',
    summary: 'Emitting your own DOM events to decouple components — the framework-agnostic message bus.',
    est: 7,
    blocks: [
      { t: 'p', v: 'You can invent your own events with <code>CustomEvent</code> and fire them with <code>dispatchEvent</code>. Other code listens with the same <code>addEventListener</code> it uses for clicks — a clean way to let components talk without referencing each other. (Reference snippets.)' },
      { t: 'code', v: "// Emit\nconst event = new CustomEvent('cart:add', {\n  detail: { id: 42, qty: 1 }, // your payload\n  bubbles: true,              // let it travel up to ancestor listeners\n});\nbutton.dispatchEvent(event);\n\n// Listen (anywhere up the tree, thanks to bubbling)\ndocument.addEventListener('cart:add', (e) => {\n  console.log('added', e.detail.id, 'x', e.detail.qty);\n});" },
      { t: 'note', v: 'Namespacing the type (<code>cart:add</code>, <code>modal:close</code>) avoids clashes. Set <code>bubbles: true</code> so ancestors can listen, and <code>composed: true</code> if the event must cross a shadow-DOM boundary (see Web Components).' },
      { t: 'warn', v: 'For purely internal app state, a plain JS event emitter or your framework’s state tools are often simpler. Custom DOM events shine when decoupling independent widgets or building framework-agnostic components.' },
    ],
  },
  // ───────────── Network ─────────────
  {
    slug: 'url-api',
    part: 'Network',
    chapter: 'Requests',
    title: 'URL & URLSearchParams',
    summary: 'Parsing and building URLs and query strings safely — no manual string concatenation or escaping.',
    est: 7,
    blocks: [
      { t: 'p', v: 'The <code>URL</code> object parses a URL into its parts and lets you rebuild it; <code>URLSearchParams</code> handles the query string, including escaping. Together they replace error-prone manual string work.' },
      { t: 'h', v: 'Parsing a URL' },
      { t: 'code', run: true, v: "const url = new URL('https://shop.example.com/items?q=shoes&page=2#reviews');\nconsole.log(url.hostname);              // 'shop.example.com'\nconsole.log(url.pathname);              // '/items'\nconsole.log(url.searchParams.get('q')); // 'shoes'\nconsole.log(url.hash);                  // '#reviews'" },
      { t: 'h', v: 'Building a query string' },
      { t: 'code', run: true, v: "const params = new URLSearchParams();\nparams.set('sort', 'price');\nparams.append('tag', 'sale');   // append allows repeats\nparams.append('tag', 'new');\nconsole.log(params.getAll('tag')); // ['sale', 'new']\nconsole.log(params.toString());    // 'sort=price&tag=sale&tag=new'\n// Special characters are encoded for you:\nconsole.log(new URLSearchParams({ q: 'a b & c' }).toString()); // 'q=a+b+%26+c'" },
      { t: 'note', v: 'Pass a base to resolve relative URLs: <code>new URL(\'/path\', location.origin)</code>. To add params to a fetch call, set <code>url.search = params.toString()</code> rather than concatenating strings.' },
    ],
  },
  {
    slug: 'server-sent-events',
    part: 'Network',
    chapter: 'Realtime',
    title: 'Server-Sent Events (EventSource)',
    summary: 'A one-way live stream from server to client over plain HTTP, with automatic reconnection.',
    est: 7,
    blocks: [
      { t: 'p', v: '<strong>Server-Sent Events</strong> push a one-way stream of updates from server to client over a normal HTTP connection. The browser’s <code>EventSource</code> handles the protocol — including reconnecting automatically if the connection drops. (Reference snippets.)' },
      { t: 'code', v: "const es = new EventSource('/api/feed');\nes.addEventListener('message', (e) => console.log('update:', e.data));\nes.addEventListener('price', (e) => console.log('price event:', e.data)); // named events\nes.addEventListener('error', () => console.log('reconnecting…'));\n// later: es.close();" },
      { t: 'h', v: 'SSE vs WebSocket' },
      { t: 'ul', v: [
        '<strong>SSE</strong> — server → client only, text only, plain HTTP, auto-reconnects, dead simple. Great for live feeds, notifications, progress.',
        '<strong>WebSocket</strong> — full two-way, binary or text, needs its own handshake/upgrade. Use when the client must also push (chat, collaboration).',
      ] },
      { t: 'note', v: 'Over HTTP/1.1 a browser limits concurrent connections per origin, so many SSE streams can starve other requests; HTTP/2 multiplexing removes that limit. The server keeps the response open and writes <code>data:</code> lines as events occur.' },
    ],
  },
  // ───────────── Binary & files ─────────────
  {
    slug: 'blob-file',
    part: 'Binary & files',
    chapter: 'Files',
    title: 'Blob, File & FileReader',
    summary: 'Handling binary data — reading uploaded files and generating downloads on the client.',
    est: 9,
    blocks: [
      { t: 'p', v: 'A <strong>Blob</strong> is an immutable chunk of binary data with a MIME type. A <strong>File</strong> is a Blob with a name and modified date — what you get from a file input or a drag-and-drop. (Reference snippets.)' },
      { t: 'h', v: 'Reading an uploaded file' },
      { t: 'code', v: "input.addEventListener('change', async () => {\n  const file = input.files[0];\n  console.log(file.name, file.size, file.type);\n  const text = await file.text();        // modern promise API\n  const buffer = await file.arrayBuffer(); // raw bytes\n  console.log(text.slice(0, 100));\n});\n// Older callback API: const r = new FileReader(); r.onload = () => r.result; r.readAsText(file);" },
      { t: 'h', v: 'Generating a download' },
      { t: 'p', v: 'Wrap data in a Blob, make a temporary URL for it, and click a link programmatically — the standard way to let users download a generated CSV or JSON.' },
      { t: 'code', v: "function download(filename, text) {\n  const blob = new Blob([text], { type: 'text/plain' });\n  const url = URL.createObjectURL(blob);\n  const a = document.createElement('a');\n  a.href = url; a.download = filename;\n  a.click();\n  URL.revokeObjectURL(url); // free the memory once it's used\n}\ndownload('notes.txt', 'hello world');" },
      { t: 'warn', v: 'Every <code>URL.createObjectURL</code> holds the Blob in memory until you call <code>URL.revokeObjectURL</code>. Forgetting to revoke (especially for image previews in a list) leaks memory.' },
      { t: 'note', v: 'Object URLs also work as <code>img.src</code> or <code>video.src</code> for instant local previews, and Blobs can be sent straight in a <code>fetch</code> body or appended to <code>FormData</code> for uploads.' },
    ],
  },
];
