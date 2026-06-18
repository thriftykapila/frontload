// Tier B of the Frontload JS Tutorial. Same block vocabulary as lessons.js.
// All prose and snippets are original, grounded in standard web-platform
// behaviour (cross-checked against MDN); no source text is reproduced. These
// are reference snippets (no document/network in the in-page runner). Tag names
// in prose use &lt; / &gt; so they render as text rather than real elements.

export const moreLessons7 = [
  // ───────────── Storage · Browser storage ─────────────
  {
    slug: 'indexeddb',
    part: 'Storage',
    chapter: 'Browser storage',
    title: 'IndexedDB',
    summary: 'The browser’s async, transactional database for large, structured client data — beyond localStorage’s limits.',
    est: 9,
    blocks: [
      { t: 'p', v: 'When you outgrow <code>localStorage</code> (string-only, synchronous, ~5–10MB), <strong>IndexedDB</strong> is the browser’s real database: asynchronous, transactional, and able to store structured objects and Blobs with a much larger quota. (Reference snippets.)' },
      { t: 'h', v: 'Opening a database' },
      { t: 'code', v: "const req = indexedDB.open('app', 1);\nreq.onupgradeneeded = (e) => {            // runs on first open / version bump\n  const db = e.target.result;\n  db.createObjectStore('notes', { keyPath: 'id' }); // a table keyed by `id`\n};\nreq.onsuccess = (e) => { const db = e.target.result; /* use db */ };" },
      { t: 'h', v: 'Reading & writing in a transaction' },
      { t: 'code', v: "function put(db, note) {\n  const tx = db.transaction('notes', 'readwrite');\n  tx.objectStore('notes').put(note); // add or update by keyPath\n  return new Promise((res, rej) => { tx.oncomplete = res; tx.onerror = () => rej(tx.error); });\n}\nfunction get(db, id) {\n  return new Promise((res) => {\n    const r = db.transaction('notes').objectStore('notes').get(id);\n    r.onsuccess = () => res(r.result);\n  });\n}" },
      { t: 'warn', v: 'The raw API is event-based and verbose, and everything happens inside short-lived transactions that auto-commit. In practice most teams wrap it with a tiny promise-based library (e.g. <code>idb</code>) rather than calling it directly.' },
      { t: 'note', v: 'Reach for IndexedDB for offline data, caches of API responses, large blobs, and anything you’d query by key or index. For a handful of small flags, <code>localStorage</code> is still simpler.' },
    ],
  },
  // ───────────── Browser: the DOM ─────────────
  {
    slug: 'web-apis',
    part: 'Browser: the DOM',
    chapter: 'Device & browser APIs',
    title: 'Common Web APIs: clipboard, notifications, geolocation, permissions',
    summary: 'A survey of everyday device/browser capabilities — and the permission and HTTPS rules they share.',
    est: 8,
    blocks: [
      { t: 'p', v: 'Beyond the DOM, the browser exposes device and system capabilities through Web APIs. Most are promise-based, require a secure context (HTTPS), and many need explicit user permission. (Reference snippets.)' },
      { t: 'h', v: 'Clipboard' },
      { t: 'code', v: "await navigator.clipboard.writeText('copied!'); // requires a user gesture\nconst text = await navigator.clipboard.readText();" },
      { t: 'h', v: 'Notifications' },
      { t: 'code', v: "const perm = await Notification.requestPermission(); // 'granted' | 'denied' | 'default'\nif (perm === 'granted') new Notification('Build finished', { body: 'All tests passed' });" },
      { t: 'h', v: 'Geolocation & Permissions' },
      { t: 'code', v: "navigator.geolocation.getCurrentPosition(\n  (pos) => console.log(pos.coords.latitude, pos.coords.longitude),\n  (err) => console.log('denied or unavailable', err.code)\n);\n// Check status without prompting:\nconst status = await navigator.permissions.query({ name: 'geolocation' });\nconsole.log(status.state); // 'granted' | 'prompt' | 'denied'" },
      { t: 'warn', v: 'Permission-gated APIs must be triggered by a user action (a click), not on page load — browsers block silent prompts. Always handle the denied/unavailable path; never assume access.' },
      { t: 'note', v: 'Related capabilities worth knowing: the Web Share API (<code>navigator.share</code>), <code>matchMedia</code> for responsive logic, and the Battery/Network Information APIs. They follow the same secure-context + permission pattern.' },
    ],
  },
  {
    slug: 'drag-and-drop',
    part: 'Browser: the DOM',
    chapter: 'Drag & drop',
    title: 'HTML Drag & Drop',
    summary: 'The native draggable/drop API, the all-important preventDefault, and dropping files.',
    est: 8,
    blocks: [
      { t: 'p', v: 'The native drag-and-drop API lets users drag elements (and files from the desktop) onto drop targets. You wire it up with the <code>draggable</code> attribute and a handful of drag events that share a <code>dataTransfer</code> object. (Reference snippets.)' },
      { t: 'h', v: 'Dragging an element' },
      { t: 'code', v: "// markup: an element with the draggable attribute\ndragEl.addEventListener('dragstart', (e) => {\n  e.dataTransfer.setData('text/plain', dragEl.dataset.id); // payload to carry\n});" },
      { t: 'h', v: 'Accepting a drop' },
      { t: 'warn', v: 'A drop target rejects drops by default. You MUST call <code>e.preventDefault()</code> in the <code>dragover</code> handler, otherwise the <code>drop</code> event never fires — the single most common drag-and-drop bug.' },
      { t: 'code', v: "zone.addEventListener('dragover', (e) => e.preventDefault()); // allow dropping\nzone.addEventListener('drop', (e) => {\n  e.preventDefault();\n  const id = e.dataTransfer.getData('text/plain');\n  console.log('dropped', id);\n  for (const file of e.dataTransfer.files) console.log('file:', file.name); // dropped files\n});" },
      { t: 'note', v: 'For rich, animated reordering (kanban boards, sortable lists) most apps use Pointer events (see that lesson) or a library, since the native API gives limited control over the drag image and touch support. Native DnD shines for simple cases and for accepting files from the OS.' },
    ],
  },
  // ───────────── Network ─────────────
  {
    slug: 'http-fundamentals',
    part: 'Network',
    chapter: 'HTTP',
    title: 'HTTP fundamentals',
    summary: 'Methods, status codes, headers and caching — the vocabulary behind every fetch call and API.',
    est: 10,
    blocks: [
      { t: 'p', v: 'Every network request is HTTP: a method, a URL, headers, and an optional body; the response comes back with a status code, headers, and a body. Knowing this vocabulary is essential for working with and designing APIs. (Reference snippets.)' },
      { t: 'h', v: 'Methods' },
      { t: 'ul', v: [
        '<code>GET</code> — read; safe and idempotent (no side effects, repeatable).',
        '<code>POST</code> — create / submit; not idempotent (repeating may create duplicates).',
        '<code>PUT</code> — replace a resource; idempotent. <code>PATCH</code> — partial update.',
        '<code>DELETE</code> — remove; idempotent.',
      ] },
      { t: 'h', v: 'Status codes' },
      { t: 'ul', v: [
        '<strong>2xx</strong> success — 200 OK, 201 Created, 204 No Content.',
        '<strong>3xx</strong> redirect — 301 moved permanently, 304 Not Modified (use your cache).',
        '<strong>4xx</strong> client error — 400 bad request, 401 unauthenticated, 403 forbidden, 404 not found, 429 too many requests.',
        '<strong>5xx</strong> server error — 500 internal, 503 unavailable.',
      ] },
      { t: 'h', v: 'Headers & caching' },
      { t: 'code', v: "const res = await fetch('/api/items', {\n  method: 'POST',\n  headers: {\n    'Content-Type': 'application/json', // what we're sending\n    Authorization: 'Bearer ' + token,   // who we are\n  },\n  body: JSON.stringify(payload),\n});\nconsole.log(res.status, res.headers.get('Content-Type'));" },
      { t: 'note', v: '<code>Cache-Control</code> (e.g. <code>max-age</code>, <code>no-store</code>) and validators like <code>ETag</code>/<code>If-None-Match</code> drive HTTP caching — a 304 lets the browser reuse a cached body. Remember (from the Fetch lesson) that <code>fetch</code> doesn’t reject on 4xx/5xx; check <code>res.ok</code>.' },
      { t: 'practice', v: [
        { mode: 'coding', id: 'retrypromise', label: 'Retry a request with backoff' },
        { mode: 'coding', id: 'promisetimeout', label: 'Request with timeout' },
      ] },
    ],
  },
  {
    slug: 'auth-patterns',
    part: 'Network',
    chapter: 'Auth',
    title: 'Authentication patterns: sessions vs tokens',
    summary: 'How the browser proves who you are — cookie sessions, JWTs, where tokens live, and the security trade-offs.',
    est: 9,
    blocks: [
      { t: 'p', v: 'After you log in, every later request must prove who you are. Two dominant approaches: server <strong>sessions</strong> backed by a cookie, and stateless <strong>tokens</strong> (usually JWTs). (Reference / conceptual.)' },
      { t: 'h', v: 'Session cookies' },
      { t: 'p', v: 'The server creates a session, stores it, and sends back a cookie with the session id. The browser then attaches that cookie automatically on every request. State lives on the server; the cookie is just a key.' },
      { t: 'h', v: 'Tokens (JWT)' },
      { t: 'p', v: 'The server signs a token containing claims (user id, expiry) and returns it. The client sends it back — typically as <code>Authorization: Bearer &lt;token&gt;</code>. The server verifies the signature without any stored session, which scales across servers.' },
      { t: 'code', v: "// access tokens are short-lived; a refresh token gets a new one\nasync function authedFetch(url) {\n  let res = await fetch(url, { headers: { Authorization: 'Bearer ' + accessToken } });\n  if (res.status === 401) { accessToken = await refresh(); res = await fetch(url, { headers: { Authorization: 'Bearer ' + accessToken } }); }\n  return res;\n}" },
      { t: 'warn', v: 'Where you store a token decides your risk. <code>localStorage</code> is readable by any XSS on your page — avoid for tokens. An <code>HttpOnly</code> cookie can’t be read by JS (safer against XSS) but is auto-sent, so it needs <code>SameSite</code> and/or CSRF tokens to defend against CSRF. There’s no free lunch — pick based on your threat model.' },
      { t: 'note', v: 'Keep access tokens short-lived with a longer-lived refresh token; for third-party login use OAuth 2.0 / OpenID Connect rather than handling passwords yourself.' },
    ],
  },
];
