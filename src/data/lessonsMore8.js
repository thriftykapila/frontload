// Tier C of the Frontload JS Tutorial. Same block vocabulary as lessons.js.
// All prose and runnable examples are original, grounded in standard behaviour;
// no source text is reproduced. Patterns/FP run in the in-page runner; security
// and the TypeScript primer are reference. Generics and tag names in prose use
// &lt; / &gt; so they render as text, not real elements.

export const moreLessons8 = [
  // ───────────── Patterns & practices ─────────────
  {
    slug: 'design-patterns',
    part: 'Patterns & practices',
    chapter: 'Patterns',
    title: 'Design patterns in JavaScript',
    summary: 'The handful of patterns you’ll actually meet: module, observer/pub-sub, singleton and factory.',
    est: 10,
    blocks: [
      { t: 'p', v: 'Design patterns are reusable solutions to recurring problems. A few show up constantly in JavaScript — usually built on closures and first-class functions rather than the class-heavy versions from other languages.' },
      { t: 'h', v: 'Observer / pub-sub' },
      { t: 'p', v: 'A central emitter lets parts of an app communicate without referencing each other: subscribers register for an event, publishers fire it. (This is how event emitters and many state libraries work.)' },
      { t: 'code', run: true, v: "function createEmitter() {\n  const subs = {};\n  return {\n    on(type, fn) { (subs[type] ||= []).push(fn); },\n    emit(type, data) { (subs[type] || []).forEach((fn) => fn(data)); },\n  };\n}\nconst bus = createEmitter();\nbus.on('login', (user) => console.log('welcome', user));\nbus.emit('login', 'Ada'); // welcome Ada" },
      { t: 'h', v: 'Singleton & factory' },
      { t: 'code', run: true, v: "// Singleton: one shared instance, created lazily\nconst Config = (() => {\n  let instance;\n  return { get() { return instance || (instance = { theme: 'dark' }); } };\n})();\nconsole.log(Config.get() === Config.get()); // true — same object\n\n// Factory: choose what to build behind one entry point\nfunction createShape(kind) {\n  const makers = { circle: () => ({ name: 'circle' }), square: () => ({ name: 'square' }) };\n  return (makers[kind] || makers.circle)();\n}\nconsole.log(createShape('square').name); // 'square'" },
      { t: 'note', v: 'The <strong>module pattern</strong> — wrapping state in a closure and returning only what should be public — is the oldest of these and underlies everything above. Reach for patterns to <em>name</em> a structure you already need, not to add ceremony.' },
      { t: 'practice', v: [{ mode: 'coding', id: 'emitter', label: 'Build an EventEmitter (observer)' }] },
    ],
  },
  {
    slug: 'functional-programming',
    part: 'Patterns & practices',
    chapter: 'Functional',
    title: 'Functional programming & immutability',
    summary: 'Pure functions, immutable updates, and composition — the style behind React, Redux and array methods.',
    est: 9,
    blocks: [
      { t: 'p', v: 'Functional programming favours <strong>pure functions</strong> (same input → same output, no side effects), <strong>immutable data</strong> (never mutate; produce new values), and <strong>composition</strong> (build big behaviour from small functions). It’s the mental model behind <code>map</code>/<code>filter</code>/<code>reduce</code> and modern UI frameworks.' },
      { t: 'h', v: 'Pure & immutable' },
      { t: 'code', run: true, v: "const add = (a, b) => a + b; // pure: depends only on its inputs\n\nconst state = { count: 1, tags: ['a'] };\nconst next = { ...state, count: state.count + 1, tags: [...state.tags, 'b'] };\nconsole.log(state.count, next.count); // 1 2 — original untouched\nconsole.log(state.tags, next.tags);   // ['a'] ['a','b']" },
      { t: 'h', v: 'Composition' },
      { t: 'p', v: 'Compose small single-purpose functions into a pipeline — each does one thing, and the data flows through.' },
      { t: 'code', run: true, v: "const pipe = (...fns) => (x) => fns.reduce((acc, fn) => fn(acc), x);\nconst slugify = pipe(\n  (s) => s.trim(),\n  (s) => s.toLowerCase(),\n  (s) => s.replace(/\\s+/g, '-')\n);\nconsole.log(slugify('  Hello World  ')); // 'hello-world'" },
      { t: 'warn', v: 'Immutability is a discipline, not enforced by default — <code>const</code> stops reassignment, not mutation (see Variables). Spread/rest and the immutable array methods (<code>toSorted</code>, <code>with</code>) make “new value instead of mutate” ergonomic; <code>Object.freeze</code> enforces it shallowly.' },
      { t: 'note', v: 'Why it matters for interviews: predictable functions are easy to test and memoize, and immutable updates are exactly what React’s render model and Redux reducers require — mutating state in place is a classic bug.' },
      { t: 'practice', v: [
        { mode: 'coding', id: 'pipe', label: 'Implement pipe / compose' },
        { mode: 'coding', id: 'curry', label: 'Implement curry' },
        { mode: 'coding', id: 'memoize', label: 'Implement memoize' },
      ] },
    ],
  },
  // ───────────── Security ─────────────
  {
    slug: 'web-security',
    part: 'Security',
    chapter: 'Security',
    title: 'Web security: XSS, CSRF, CSP',
    summary: 'The front-end attacks you’re expected to know — how they work and the standard defences.',
    est: 10,
    blocks: [
      { t: 'p', v: 'A few security topics come up in almost every frontend interview. The golden rule underneath all of them: never trust input, and never trust the client. (Reference / conceptual.)' },
      { t: 'h', v: 'XSS — cross-site scripting' },
      { t: 'p', v: 'XSS is injecting attacker script into your page, usually by putting untrusted data into HTML. It runs with your page’s privileges — it can read cookies, tokens, and the DOM.' },
      { t: 'warn', v: 'The fix is output handling: render untrusted data as text (<code>textContent</code>), not HTML (<code>innerHTML</code>). If you must build HTML, sanitize with a vetted library. Frameworks like React escape by default — the danger is escape hatches like <code>dangerouslySetInnerHTML</code>.' },
      { t: 'code', v: "el.textContent = userInput;   // safe — rendered as text\nel.innerHTML = userInput;     // DANGEROUS if userInput is untrusted\n// A Content-Security-Policy header is defence-in-depth — it can block inline\n// scripts entirely:  Content-Security-Policy: default-src 'self'" },
      { t: 'h', v: 'CSRF — cross-site request forgery' },
      { t: 'p', v: 'CSRF tricks a logged-in user’s browser into sending a request your server trusts, because cookies are attached automatically. Defences: <code>SameSite</code> cookies (the main one), anti-CSRF tokens, and checking the Origin/Referer.' },
      { t: 'h', v: 'Other essentials' },
      { t: 'ul', v: [
        '<strong>CSP</strong> — restrict where scripts/styles/images may load from; blunts XSS impact.',
        '<strong>Clickjacking</strong> — stop your site being framed with <code>X-Frame-Options</code> or CSP <code>frame-ancestors</code>.',
        '<strong>HTTPS everywhere</strong>, <code>HttpOnly</code> + <code>Secure</code> cookies, and never ship secrets/keys in client code.',
        '<strong>CORS</strong> (see that lesson) controls who may read cross-origin responses — it is not an authorization mechanism.',
      ] },
      { t: 'note', v: 'Server-side validation is non-negotiable: client-side checks improve UX but are trivially bypassed. Treat every byte from the client as hostile until validated.' },
    ],
  },
  // ───────────── TypeScript ─────────────
  {
    slug: 'typescript-primer',
    part: 'TypeScript',
    chapter: 'TypeScript',
    title: 'TypeScript primer',
    summary: 'JavaScript plus a static type layer — types, interfaces, generics, unions, and how it disappears at runtime.',
    est: 11,
    blocks: [
      { t: 'p', v: '<strong>TypeScript</strong> is JavaScript with an optional static type layer. You annotate types, the compiler checks them and powers editor autocomplete, then it <em>erases</em> the types and emits plain JavaScript. Nothing about types exists at runtime. (Reference — TypeScript doesn’t run in the in-page JS runner.)' },
      { t: 'h', v: 'Annotations, interfaces & functions' },
      { t: 'code', v: "let count: number = 0;\nlet name: string = 'Ada';\nlet tags: string[] = ['a', 'b'];\n\ninterface User { id: number; name: string; admin?: boolean } // ? = optional\n\nfunction greet(user: User): string {\n  return 'Hi ' + user.name;\n}\ngreet({ id: 1, name: 'Ada' });" },
      { t: 'h', v: 'Unions & narrowing' },
      { t: 'p', v: 'A union type allows one of several types; you <em>narrow</em> it with runtime checks, and the compiler follows along.' },
      { t: 'code', v: "function format(value: string | number): string {\n  if (typeof value === 'number') return value.toFixed(2); // value is number here\n  return value.trim();                                    // value is string here\n}" },
      { t: 'h', v: 'Generics' },
      { t: 'p', v: 'Generics let a function or type work over any type while preserving it — written with angle brackets, e.g. <code>function first&lt;T&gt;(arr: T[]): T</code>.' },
      { t: 'code', v: "function first<T>(arr: T[]): T {\n  return arr[0];\n}\nconst n = first([1, 2, 3]);      // n is number\nconst s = first(['a', 'b']);     // s is string" },
      { t: 'warn', v: 'Types are erased at compile time — you can’t check them at runtime (<code>if (x is User)</code> isn’t a thing). For runtime validation of external data (API responses), use explicit checks or a schema library; types alone won’t protect you there.' },
      { t: 'note', v: 'TypeScript is <em>structurally</em> typed: compatibility is by shape, not by name. Adoption is gradual — rename files to <code>.ts</code>, start loose, and tighten <code>tsconfig</code> over time. <code>type</code> and <code>interface</code> overlap; interfaces extend nicely, type aliases handle unions and primitives.' },
    ],
  },
];
