// Glossary (X / Y) — markup, encoding, tooling, and generator terms for senior
// frontend interview prep. Each entry is its own indexable page: a short
// one-line definition (used in the index list and as the SEO meta description),
// a body of authored blocks, optional deep-links into the practice drills, and a
// few related-term cross-links. All prose is original and cross-checked against
// the documented behaviour of the platform per MDN / the relevant specs; no text
// is reproduced from any source.
//
// Block vocab (shared with glossaryCore.js):
//   { t:'p'|'h'|'ul'|'ol'|'note'|'warn', v }   prose ('p'/list items may carry authored inline HTML; escape a bare < as &lt;)
//   { t:'code', v, caption? }                   static, highlighted code
//   { t:'code', run:true, v, caption? }         editable + runnable snippet (plain JS Web Worker, console captured)
//
// Entry shape:
//   { term, slug, aliases?, categories[1..3], short, blocks[], practice[0..3], see[3..5] }

export const glossaryXY = [
  {
    term: 'XMLHttpRequest',
    slug: 'xmlhttprequest',
    aliases: ['xhr', 'ajax'],
    categories: ['Web Platform', 'Network', 'JavaScript'],
    short: 'The legacy browser API for making HTTP requests from JavaScript.',
    blocks: [
      { t: 'p', v: '<strong>XMLHttpRequest</strong> (XHR) is the original browser object for issuing HTTP requests from scripts — the engine behind the term "AJAX". Despite the name it has nothing to do with XML specifically; it transfers any payload, and these days the data is almost always JSON.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'You create an instance, call <code>open(method, url)</code> to configure the request, optionally set headers, then call <code>send(body)</code>. The object is a state machine: its <code>readyState</code> walks through five numeric stages (0 to 4), and you listen for changes to know when the response has arrived. It is event- and callback-driven rather than promise-based, which is the root of most of the friction with it.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A GET request the old way — readyState, status, and event handlers.', v: 'const xhr = new XMLHttpRequest();\nxhr.open("GET", "/api/users");\nxhr.responseType = "json";\n\nxhr.onreadystatechange = function () {\n  // readyState 4 === DONE; check status for success\n  if (xhr.readyState === 4) {\n    if (xhr.status >= 200 && xhr.status < 300) {\n      console.log(xhr.response);\n    } else {\n      console.error("request failed", xhr.status);\n    }\n  }\n};\n\nxhr.onerror = function () {\n  console.error("network error"); // fires only on transport failure\n};\n\nxhr.send();' },
      { t: 'h', v: 'Why fetch replaced it' },
      { t: 'ul', v: [
        '<code>fetch</code> returns a promise, so it composes with <code>async</code>/<code>await</code> and the combinators instead of nested callbacks.',
        'The readyState state machine and split <code>load</code>/<code>error</code>/<code>abort</code> events are clumsier than a single settled promise.',
        'Streaming bodies, cleaner header handling, and a request/response model all read better with the newer API.',
        'Cancellation is now done with a standard <code>AbortController</code> signal rather than XHR’s bespoke <code>abort()</code> method.',
      ] },
      { t: 'note', v: 'XHR is not dead weight — it still ships in every browser, and it retains one capability <code>fetch</code> lacks: synchronous upload/download <em>progress</em> events via <code>xhr.upload.onprogress</code>. Libraries that need a progress bar for large uploads often still reach for it.' },
      { t: 'warn', v: 'A subtle XHR trap: <code>onerror</code> fires only on a transport-level failure (DNS, connection reset). A 404 or 500 is a <em>successful</em> HTTP exchange as far as XHR is concerned, so it lands in <code>onload</code> with an error <code>status</code> — you must check <code>xhr.status</code> yourself. <code>fetch</code> shares this same gotcha with its resolved-but-not-<code>ok</code> responses.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['fetch-api', 'cors', 'xml', 'x-www-form-urlencoded'],
  },
  {
    term: 'XML',
    slug: 'xml',
    aliases: ['extensible markup language'],
    categories: ['Web Platform', 'Network'],
    short: 'A verbose, self-describing markup format for structured data exchange.',
    blocks: [
      { t: 'p', v: '<strong>XML</strong> (Extensible Markup Language) is a text format for representing structured, tree-shaped data using nested tags you define yourself. Unlike HTML, which has a fixed vocabulary of elements, XML lets you invent your own tag names — it is a meta-language for describing data, not a presentation language.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'An XML document is a single tree with exactly one root element. Elements can carry attributes and nest arbitrarily, and the syntax is strict: every tag must close, tags must nest correctly, and the document must be <em>well-formed</em> or a conforming parser rejects it outright. Optional schemas (DTD, XSD) let you validate that a document also matches an expected shape.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A small well-formed document — note the single root and explicit closing tags.', v: '<?xml version="1.0" encoding="UTF-8"?>\n<library>\n  <book id="b1" lang="en">\n    <title>Structure and Interpretation</title>\n    <authors>\n      <author>Abelson</author>\n      <author>Sussman</author>\n    </authors>\n  </book>\n</library>' },
      { t: 'h', v: 'Where you still meet XML' },
      { t: 'ul', v: [
        '<strong>SVG</strong> — vector graphics are an XML dialect, which is why you can author and script them as a DOM.',
        '<strong>RSS / Atom</strong> — feed formats that power podcasts and news readers are XML.',
        '<strong>SOAP</strong> — older enterprise web services exchange XML envelopes over HTTP.',
        'Build and config files — Android layouts, Maven <code>pom.xml</code>, and many CI/IDE configs.',
      ] },
      { t: 'note', v: 'Browsers parse XML with <code>DOMParser</code> (<code>new DOMParser().parseFromString(text, "application/xml")</code>) and serialise it back with <code>XMLSerializer</code>. The result is a real DOM tree you can query with the same APIs you use on HTML.' },
      { t: 'warn', v: 'For data interchange between a browser and an API, XML has largely lost to <strong>JSON</strong>: JSON is lighter, maps directly onto JavaScript objects via <code>JSON.parse</code>, and has no attribute-vs-child ambiguity. Reach for XML only when an existing ecosystem (SVG, feeds, a SOAP endpoint) requires it — do not pick it for a new JSON-shaped API.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['xmlhttprequest', 'json-methods', 'yaml', 'fetch-api'],
  },
  {
    term: 'x-www-form-urlencoded',
    slug: 'x-www-form-urlencoded',
    aliases: ['urlencoded', 'form encoding', 'application/x-www-form-urlencoded'],
    categories: ['Network', 'Web Platform', 'HTML'],
    short: 'The default encoding for HTML form submissions — key=value pairs joined by &.',
    blocks: [
      { t: 'p', v: '<strong>application/x-www-form-urlencoded</strong> is the default content type an HTML <code>&lt;form&gt;</code> uses when it POSTs. The body is a flat string of <code>key=value</code> pairs joined by <code>&amp;</code>, with keys and values percent-encoded and spaces written as <code>+</code> — the same shape as a URL query string.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Each form field becomes one <code>name=value</code> pair. Reserved characters (spaces, <code>&amp;</code>, <code>=</code>, non-ASCII) are percent-encoded so they cannot be confused with the delimiters. The result is compact and universally understood by servers, but it is strictly flat — there is no native way to express nested objects or arrays beyond naming conventions.' },
      { t: 'h', v: 'Build one with URLSearchParams' },
      { t: 'code', run: true, caption: 'Run it', v: 'const params = new URLSearchParams();\nparams.set("name", "Ada Lovelace");\nparams.set("role", "engineer & analyst");\nparams.append("tag", "math");\nparams.append("tag", "code");\n\n// toString() produces a valid urlencoded body: spaces -> +, & and = escaped\nconsole.log(params.toString());\n// name=Ada+Lovelace&role=engineer+%26+analyst&tag=math&tag=code\n\nconsole.log(params.getAll("tag")); // [ "math", "code" ]' },
      { t: 'p', v: 'Passing a <code>URLSearchParams</code> instance as the <code>body</code> of a <code>fetch</code> call automatically sets the <code>Content-Type</code> header to <code>application/x-www-form-urlencoded</code> for you — no manual header needed.' },
      { t: 'h', v: 'How to choose an encoding' },
      { t: 'ul', v: [
        '<strong>x-www-form-urlencoded</strong> — flat key/value data, smallest overhead; the default for simple forms.',
        '<strong>multipart/form-data</strong> — required for <em>file uploads</em> and binary data; each field becomes a separate part with its own headers.',
        '<strong>application/json</strong> — the choice for APIs with nested or typed data; you serialise with <code>JSON.stringify</code> and set the header yourself.',
      ] },
      { t: 'warn', v: 'Do not use urlencoded for file uploads — it has no way to carry binary content, so a naive attempt corrupts the file. Use <code>multipart/form-data</code> (a <code>FormData</code> object) for files. Conversely, do not hand-build urlencoded strings by concatenation: forget to escape an <code>&amp;</code> in a value and you have silently split one field into two.' },
    ],
    practice: [
      { mode: 'output', label: 'Guess-the-output drills' },
      { mode: 'quiz', label: 'MCQ quiz' },
    ],
    see: ['formdata', 'fetch-api', 'json-methods', 'xmlhttprequest'],
  },
  {
    term: 'Yarn',
    slug: 'yarn',
    aliases: ['yarnpkg'],
    categories: ['Tooling'],
    short: 'A JavaScript package manager known for workspaces, PnP, and fast installs.',
    blocks: [
      { t: 'p', v: '<strong>Yarn</strong> is a package manager for the JavaScript ecosystem, created as an alternative to npm. It reads the same <code>package.json</code> and installs from the same registry, but historically led on install speed, deterministic installs via a lockfile, and first-class monorepo support.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Yarn resolves your dependency tree and writes a <code>yarn.lock</code> file pinning the exact resolved version of every package, transitive ones included. Anyone running an install gets a byte-for-byte identical tree, which is what makes builds reproducible across machines and CI. Yarn Classic (v1) installs a conventional <code>node_modules</code> folder; modern Yarn (Berry, v2+) defaults to a very different layout.' },
      { t: 'h', v: 'Key features' },
      { t: 'ul', v: [
        '<strong>Workspaces</strong> — manage many packages in one repo, hoisting shared dependencies and linking local packages together (the basis for a monorepo).',
        '<strong>Plug’n’Play (PnP)</strong> — modern Yarn can skip <code>node_modules</code> entirely, resolving modules through a generated map for faster, stricter installs.',
        '<strong>Lockfile</strong> — <code>yarn.lock</code> guarantees deterministic, reproducible dependency trees.',
        '<strong>Zero-installs</strong> — committing the cache lets a fresh clone run with no install step at all.',
      ] },
      { t: 'h', v: 'Common commands' },
      { t: 'code', caption: 'The everyday Yarn commands and their npm equivalents.', v: '# install everything from package.json / yarn.lock\nyarn install\n\n# add a dependency (npm install react)\nyarn add react\n\n# add a dev dependency (npm install -D vitest)\nyarn add --dev vitest\n\n# run a package.json script (npm run build)\nyarn build\n\n# remove a dependency\nyarn remove lodash' },
      { t: 'warn', v: 'Pick <em>one</em> package manager per project and commit only that tool’s lockfile. Mixing <code>yarn.lock</code> with a <code>package-lock.json</code> (npm) or <code>pnpm-lock.yaml</code> lets two tools resolve different trees, producing "works on my machine" bugs. Modern Yarn (Berry) with PnP can also break tools that assume a real <code>node_modules</code> exists — check tooling compatibility before adopting it.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['package-managers', 'ci-cd', 'yaml'],
  },
  {
    term: 'YAML',
    slug: 'yaml',
    aliases: ['yml', 'yaml aint markup language'],
    categories: ['Tooling', 'Web Platform'],
    short: 'A whitespace-based, human-readable format for configuration files.',
    blocks: [
      { t: 'p', v: '<strong>YAML</strong> ("YAML Ain’t Markup Language") is a data-serialisation format designed to be easy for humans to read and write. It expresses the same maps, lists, and scalars as JSON, but uses indentation instead of braces and brackets, which is why it has become the default for configuration files.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Structure is conveyed by <em>indentation</em>: nesting one key under another means indenting it with spaces. A colon separates a key from its value; a leading dash marks a list item. YAML is in fact a strict superset of JSON, so any valid JSON is also valid YAML — but idiomatic YAML drops the punctuation in favour of layout.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A typical CI config — maps, lists, and scalars expressed with indentation.', v: 'name: build\non:\n  push:\n    branches:\n      - main\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - name: Install\n        run: yarn install\n      - name: Test\n        run: yarn test' },
      { t: 'h', v: 'Where YAML shows up' },
      { t: 'ul', v: [
        'CI/CD pipelines — GitHub Actions, GitLab CI, and CircleCI configs are all YAML.',
        'Container and orchestration — <code>docker-compose.yml</code> and Kubernetes manifests.',
        'Linter and tool configs — ESLint, Prettier, and many others accept a YAML form.',
        'Static-site front matter and application settings files.',
      ] },
      { t: 'warn', v: 'YAML’s whitespace sensitivity is its biggest footgun: <strong>tabs are forbidden</strong> for indentation (only spaces), and one misaligned line silently changes the structure rather than erroring. It also has surprising scalar coercions — unquoted <code>no</code>, <code>off</code>, and <code>yes</code> were treated as booleans in older versions, and a value like <code>1.0</code> becomes a number. When a value must stay a string, quote it. For machine-to-machine data, prefer JSON; reserve YAML for human-edited config.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['ci-cd', 'json-methods', 'yarn', 'xml'],
  },
  {
    term: 'yield',
    slug: 'yield-keyword',
    aliases: ['yield keyword', 'yield star', 'yield*'],
    categories: ['JavaScript', 'Patterns'],
    short: 'The keyword inside a generator that pauses it and emits a value.',
    blocks: [
      { t: 'p', v: 'The <strong>yield</strong> keyword is usable only inside a <em>generator</em> function (<code>function*</code>). It pauses the generator, hands a value back to whoever called <code>.next()</code>, and freezes all local state until the generator is resumed. This is what lets a generator produce a sequence lazily, one value at a time.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Calling a generator function does not run its body; it returns an iterator. Each <code>.next()</code> runs the body until it hits a <code>yield</code>, at which point execution suspends and the yielded value is returned wrapped as <code>{ value, done: false }</code>. The next <code>.next()</code> resumes exactly where it left off, with every local variable intact. When the function returns, you get <code>{ value, done: true }</code>.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: 'function* idGenerator() {\n  let id = 1;\n  while (true) {\n    // pause here, emit id, then resume on the next .next()\n    yield id;\n    id += 1;\n  }\n}\n\nconst ids = idGenerator();\nconsole.log(ids.next().value); // 1\nconsole.log(ids.next().value); // 2\nconsole.log(ids.next().value); // 3 — local state survived between calls\n\n// Two-way communication: a value passed to next() becomes the result of yield\nfunction* echo() {\n  const got = yield "ready";\n  console.log("generator received:", got);\n}\nconst e = echo();\nconsole.log(e.next().value); // "ready" — runs up to the yield\ne.next("hello");             // "generator received: hello"' },
      { t: 'h', v: 'yield vs yield*' },
      { t: 'p', v: 'A bare <code>yield expr</code> emits a single value. <code>yield* iterable</code> <em>delegates</em>: it yields every value from another iterable or generator in turn, as if you had written a loop yielding each one. It is how generators compose — one generator can splice another’s output into its own sequence.' },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Lazy or infinite sequences — produce values on demand without ever materialising a full array.',
        'Custom iteration — implement <code>Symbol.iterator</code> with a generator so a class works in <code>for...of</code>.',
        'Composing iterables with <code>yield*</code> — flatten or concatenate sequences declaratively.',
        'Two-way coroutines — pass values back in via <code>.next(value)</code>, the mechanism libraries once used to drive async flows.',
      ] },
      { t: 'warn', v: 'A generator is single-use: once it is exhausted (<code>done: true</code>) it stays done — iterate it again and you get nothing. And because values are produced lazily, side effects inside the generator do not happen until you actually pull each value, which can surprise you if you expected the whole body to run eagerly like a normal function.' },
    ],
    practice: [
      { mode: 'output', label: 'Guess-the-output drills' },
      { mode: 'quiz', label: 'MCQ quiz' },
    ],
    see: ['generators', 'iterators', 'async-iterator'],
  },
];
