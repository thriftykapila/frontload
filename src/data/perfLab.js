// Performance Lab: guided profiling exercises. Each scenario shows a symptom,
// buggy code, a diagnosis question, the fix, and BEFORE/AFTER metrics.
//
// NOTE: the metrics, flamegraph and profiler numbers are *illustrative models*
// to teach how to read the tools and reason about impact — they are not
// captured from a live Lighthouse / Chrome / React Profiler run.

export const perfScenarios = [
  {
    id: 'rerender-inline',
    title: 'Runaway re-renders',
    metric: 'INP / CPU',
    task: 'Find the re-render cause',
    symptom: 'Typing in the search box janks: every keystroke re-renders all 800 product rows, not just the list. INP is poor on mid-range phones.',
    code:
      'function ProductGrid({ products, query }) {\n' +
      '  const filtered = products.filter((p) => p.name.includes(query));\n' +
      '  return (\n' +
      '    <ul>\n' +
      '      {filtered.map((p) => (\n' +
      '        <Row key={p.id} product={p} style={{ padding: 8 }} onSelect={() => select(p.id)} />\n' +
      '      ))}\n' +
      '    </ul>\n' +
      '  );\n' +
      '}\n' +
      '\n' +
      'function Row({ product, style, onSelect }) {\n' +
      '  return <li style={style} onClick={onSelect}>{expensiveFormat(product)}</li>;\n' +
      '}',
    diagnoseQ: 'What is the primary reason every Row re-renders on each keystroke?',
    choices: [
      'The filter() call is O(n) and too slow',
      'Row is not memoized, and it receives a new style object and onSelect function on every render',
      'Using key={p.id} forces React to recreate the rows',
      'expensiveFormat should be a useEffect',
    ],
    answer: 1,
    cause: 'A new inline { padding: 8 } object and a new () => select(p.id) closure are created on every parent render, so every Row gets fresh props by identity. Because Row is not wrapped in React.memo, all rows re-run expensiveFormat on each keystroke.',
    fixNotes: [
      'Wrap Row in React.memo so it skips re-render when props are referentially equal',
      'Stabilise the handler with useCallback and pass the id, not a per-row closure',
      'Hoist the static style (or use a CSS class) so its identity is stable',
      'Memoise the derived list with useMemo',
    ],
    fix:
      'const Row = React.memo(function Row({ product, onSelect }) {\n' +
      '  return <li className="row" onClick={() => onSelect(product.id)}>{expensiveFormat(product)}</li>;\n' +
      '});\n' +
      '\n' +
      'function ProductGrid({ products, query }) {\n' +
      '  const filtered = useMemo(\n' +
      '    () => products.filter((p) => p.name.includes(query)),\n' +
      '    [products, query]\n' +
      '  );\n' +
      '  const onSelect = useCallback((id) => select(id), []);\n' +
      '  return <ul>{filtered.map((p) => <Row key={p.id} product={p} onSelect={onSelect} />)}</ul>;\n' +
      '}',
    before: { lcp: 2.4, cls: 0.02, inp: 420, score: 64 },
    after: { lcp: 2.4, cls: 0.02, inp: 120, score: 92 },
    flameBefore: [{ name: 'ProductGrid', ms: 6 }, { name: '800 × Row (re-render)', ms: 78 }, { name: 'commit', ms: 9 }],
    flameAfter: [{ name: 'ProductGrid', ms: 6 }, { name: '~6 × Row (changed only)', ms: 7 }, { name: 'commit', ms: 4 }],
    profilerBefore: [{ c: 'ProductGrid', renders: 1, ms: 6 }, { c: 'Row (each)', renders: 800, ms: 78 }],
    profilerAfter: [{ c: 'ProductGrid', renders: 1, ms: 6 }, { c: 'Row (each)', renders: 6, ms: 7 }],
  },

  {
    id: 'bundle-size',
    title: 'Oversized JS bundle',
    metric: 'LCP / TTI',
    task: 'Reduce bundle size',
    symptom: 'The main bundle is 980 KB gzipped. The dashboard route pulls in a charting library and all of lodash and moment, even on pages that never chart.',
    code:
      "import _ from 'lodash';\n" +
      "import moment from 'moment';\n" +
      "import { HeavyChart } from 'charting-lib';\n" +
      '\n' +
      'function App() {\n' +
      '  const total = _.sumBy(items, (i) => i.value);\n' +
      '  const when = moment(date).format("LL");\n' +
      '  return <Dashboard total={total} when={when} chart={<HeavyChart data={data} />} />;\n' +
      '}',
    diagnoseQ: 'Which change cuts the most initial bundle weight with the least risk?',
    choices: [
      'Minify and gzip the bundle (already on)',
      'Import only the lodash/date functions used, swap moment for a lighter date API, and lazy-load the chart',
      'Move everything to a CDN script tag',
      'Switch the whole app to server-side rendering',
    ],
    answer: 1,
    cause: 'Default imports of lodash and moment pull the entire libraries; the chart is imported eagerly even though most routes never render it. Initial JS is dominated by code the first paint does not need.',
    fixNotes: [
      'Import single functions (import sumBy from "lodash/sumBy") or use native/Intl',
      'Replace moment (large, mutable) with Intl.DateTimeFormat or date-fns',
      'Code-split the chart with React.lazy + Suspense so it loads on demand',
      'Verify with a bundle analyzer; set a performance budget in CI',
    ],
    fix:
      "import sumBy from 'lodash/sumBy';\n" +
      "const HeavyChart = React.lazy(() => import('charting-lib').then((m) => ({ default: m.HeavyChart })));\n" +
      '\n' +
      'function App() {\n' +
      '  const total = sumBy(items, (i) => i.value);\n' +
      '  const when = new Intl.DateTimeFormat("en", { dateStyle: "long" }).format(date);\n' +
      '  return (\n' +
      '    <Dashboard total={total} when={when} chart={\n' +
      '      <Suspense fallback={<Spinner />}><HeavyChart data={data} /></Suspense>\n' +
      '    } />\n' +
      '  );\n' +
      '}',
    before: { lcp: 4.6, cls: 0.03, inp: 180, score: 51 },
    after: { lcp: 2.2, cls: 0.03, inp: 160, score: 90 },
    flameBefore: [{ name: 'parse/eval JS', ms: 540 }, { name: 'hydrate', ms: 120 }, { name: 'first paint', ms: 40 }],
    flameAfter: [{ name: 'parse/eval JS', ms: 150 }, { name: 'hydrate', ms: 60 }, { name: 'first paint', ms: 40 }],
    profilerBefore: [{ c: 'main bundle', renders: 1, ms: 540, note: '980 KB gz' }],
    profilerAfter: [{ c: 'main bundle', renders: 1, ms: 150, note: '280 KB gz' }, { c: 'chart chunk (lazy)', renders: 1, ms: 0, note: '210 KB on demand' }],
  },

  {
    id: 'lcp-hero',
    title: 'Slow LCP hero image',
    metric: 'LCP',
    task: 'Optimize Core Web Vitals',
    symptom: 'The hero image is the Largest Contentful Paint element and lands at 4.8s. It is a 1.8 MB full-resolution JPEG loaded lazily, and a render-blocking font sits above it.',
    code:
      '<head>\n' +
      '  <link rel="stylesheet" href="/fonts/all-weights.css" />\n' +
      '</head>\n' +
      '<body>\n' +
      '  <img src="/hero-4000px.jpg" loading="lazy" class="hero" />\n' +
      '</body>',
    diagnoseQ: 'What is the right fix for the slow LCP here?',
    choices: [
      'Add loading="lazy" to more images',
      'Preload + fetchpriority the hero, serve a responsive/compressed image, and stop the font from blocking render',
      'Move the image into JavaScript and render it after load',
      'Increase the server CPU',
    ],
    answer: 1,
    cause: 'The LCP image is lazy-loaded (so it starts late) and shipped at full resolution; meanwhile a render-blocking stylesheet for all font weights delays the first paint. The single most important image is being deprioritised.',
    fixNotes: [
      'Never lazy-load the LCP image — add fetchpriority="high" and preload it',
      'Serve responsive sizes (srcset/sizes) and a modern format (WebP/AVIF)',
      'Subset fonts and use font-display: swap to avoid blocking render',
      'Set explicit width/height to also protect CLS',
    ],
    fix:
      '<head>\n' +
      '  <link rel="preload" as="image" href="/hero-1280.webp" fetchpriority="high" />\n' +
      '  <link rel="preload" as="font" href="/fonts/body.woff2" crossorigin />\n' +
      '</head>\n' +
      '<body>\n' +
      '  <img src="/hero-1280.webp" srcset="/hero-768.webp 768w, /hero-1280.webp 1280w"\n' +
      '       sizes="100vw" width="1280" height="640" fetchpriority="high" class="hero" />\n' +
      '</body>',
    before: { lcp: 4.8, cls: 0.06, inp: 150, score: 48 },
    after: { lcp: 2.1, cls: 0.01, inp: 150, score: 93 },
    flameBefore: [{ name: 'font CSS (blocking)', ms: 700 }, { name: 'hero download 1.8MB', ms: 2600 }, { name: 'decode/paint', ms: 300 }],
    flameAfter: [{ name: 'font (preload, async)', ms: 120 }, { name: 'hero 120KB webp', ms: 520 }, { name: 'decode/paint', ms: 120 }],
    profilerBefore: [{ c: 'LCP element', renders: 1, ms: 4800, note: 'hero img' }],
    profilerAfter: [{ c: 'LCP element', renders: 1, ms: 2100, note: 'hero img' }],
  },

  {
    id: 'cls-shift',
    title: 'Layout shift (CLS)',
    metric: 'CLS',
    task: 'Eliminate layout shifts',
    symptom: 'Content jumps as the page loads (CLS 0.34). Images have no dimensions, a cookie banner injects above the fold after hydration, and a web font swaps in late.',
    code:
      '<img src="/promo.jpg" class="card-img" />            <!-- no width/height -->\n' +
      '<div id="cookie-banner"></div>                       <!-- injected at top after JS -->\n' +
      '<style>\n' +
      '  body { font-family: "Brand", sans-serif; }         /* late-swapping font */\n' +
      '</style>',
    diagnoseQ: 'Which set of changes removes the layout shift?',
    choices: [
      'Animate the shifts with CSS transitions so they look smoother',
      'Reserve space: set image width/height (or aspect-ratio), reserve the banner slot, and stabilise the font',
      'Wrap everything in position: absolute',
      'Defer all CSS to the end of the body',
    ],
    answer: 1,
    cause: 'Nothing reserves space for content that arrives late. Images without dimensions reflow when they load; the banner is inserted at the top after hydration and shoves everything down; the font swap changes metrics. Each is an unreserved-space CLS source.',
    fixNotes: [
      'Give images explicit width/height or a CSS aspect-ratio so the box is reserved',
      'Reserve the banner height up front (min-height) or render it server-side in place',
      'Use font-display: optional and size-adjust / a metrics-matched fallback to avoid reflow',
      'Insert dynamic content below the fold or into pre-sized containers',
    ],
    fix:
      '<img src="/promo.jpg" width="320" height="180" class="card-img" />\n' +
      '<div id="cookie-banner" style="min-height: 56px"></div>\n' +
      '<style>\n' +
      '  @font-face { font-family: "Brand"; src: url(/brand.woff2); font-display: optional; }\n' +
      '  body { font-family: "Brand", "Arial", sans-serif; }\n' +
      '</style>',
    before: { lcp: 2.3, cls: 0.34, inp: 160, score: 55 },
    after: { lcp: 2.3, cls: 0.02, inp: 160, score: 94 },
    flameBefore: [{ name: 'img reflow', ms: 0 }, { name: 'banner insert shift', ms: 0 }, { name: 'font swap shift', ms: 0 }],
    flameAfter: [{ name: 'no unexpected shifts', ms: 0 }],
    profilerBefore: [{ c: 'layout shifts', renders: 3, ms: 0, note: 'CLS 0.34' }],
    profilerAfter: [{ c: 'layout shifts', renders: 0, ms: 0, note: 'CLS 0.02' }],
  },

  {
    id: 'long-list',
    title: 'Janky long list',
    metric: 'INP / memory',
    task: 'Find the re-render cause',
    symptom: 'A table renders 8,000 rows into the DOM at once. Scrolling and interaction stutter, and the tab uses a lot of memory.',
    code:
      'function BigTable({ rows }) {\n' +
      '  return (\n' +
      '    <table><tbody>\n' +
      '      {rows.map((r) => (\n' +
      '        <tr key={r.id}><td>{r.name}</td><td>{r.value}</td></tr>\n' +
      '      ))}\n' +
      '    </tbody></table>\n' +
      '  );\n' +
      '}',
    diagnoseQ: 'What is the most effective fix for 8,000 DOM rows?',
    choices: [
      'Memoise each row with React.memo',
      'Virtualise the list so only the visible rows (plus a small overscan) are in the DOM',
      'Use a key index instead of r.id',
      'Paginate to 4,000 rows per page',
    ],
    answer: 1,
    cause: 'Rendering 8,000 <tr> nodes creates a huge DOM that is expensive to lay out, paint, and keep in memory. Memoising rows does not help when they are all mounted. The fix is to mount only what is visible.',
    fixNotes: [
      'Virtualise with a windowing library (react-window / TanStack Virtual)',
      'Render only visible rows + a small overscan buffer',
      'Keep row height predictable (fixed or measured) for smooth scrolling',
      'Combine with memoised rows if row content is expensive',
    ],
    fix:
      "import { FixedSizeList } from 'react-window';\n" +
      '\n' +
      'function BigTable({ rows }) {\n' +
      '  return (\n' +
      '    <FixedSizeList height={600} itemCount={rows.length} itemSize={36} width="100%">\n' +
      '      {({ index, style }) => {\n' +
      '        const r = rows[index];\n' +
      '        return <div style={style} className="row">{r.name} — {r.value}</div>;\n' +
      '      }}\n' +
      '    </FixedSizeList>\n' +
      '  );\n' +
      '}',
    before: { lcp: 2.5, cls: 0.03, inp: 360, score: 60 },
    after: { lcp: 2.0, cls: 0.03, inp: 110, score: 91 },
    flameBefore: [{ name: 'create 8000 rows', ms: 95 }, { name: 'layout', ms: 140 }, { name: 'paint', ms: 60 }],
    flameAfter: [{ name: 'create ~20 rows', ms: 4 }, { name: 'layout', ms: 6 }, { name: 'paint', ms: 5 }],
    profilerBefore: [{ c: 'BigTable', renders: 1, ms: 95, note: '8000 DOM nodes' }],
    profilerAfter: [{ c: 'BigTable (virtual)', renders: 1, ms: 4, note: '~20 DOM nodes' }],
  },

  {
    id: "img-unoptimized",
    title: "Unoptimized hero image",
    metric: "LCP",
    task: "Optimize the LCP image",
    symptom: "The hero is a 3.2 MB full-resolution JPEG served at its natural size and scaled down by CSS. LCP on mobile is 5.1s.",
    code: "<section class=\"hero\">\n  <img src=\"/hero-original.jpg\" class=\"hero-img\" />\n  <h1>Welcome</h1>\n</section>\n\n/* css */\n.hero-img { width: 100%; height: 420px; object-fit: cover; }",
    diagnoseQ: "What is the most impactful fix for the slow LCP here?",
    choices: ["Serve a correctly-sized, modern-format (AVIF/WebP) image with width/height and fetchpriority=high", "Add loading=\"lazy\" to the hero image", "Move the <img> below the <h1>", "Wrap the image in a <picture> with 20 sources"],
    answer: 0,
    cause: "The browser downloads a 3.2 MB image far larger than the rendered box, on the critical path to LCP. It is also a legacy JPEG with no width/height, and nothing signals its priority.",
    fixNotes: ["Generate responsive sizes and serve AVIF/WebP with a JPEG fallback via <picture>/srcset", "Set explicit width/height (or aspect-ratio) to reserve space and avoid CLS", "Add fetchpriority=\"high\" to the LCP image and DO NOT lazy-load it", "Compress to a sensible quality; a hero rarely needs more than ~150-250 KB"],
    fix: "<section class=\"hero\">\n  <img\n    src=\"/hero-1280.webp\"\n    srcset=\"/hero-640.webp 640w, /hero-1280.webp 1280w\"\n    sizes=\"100vw\"\n    width=\"1280\" height=\"420\"\n    fetchpriority=\"high\"\n    alt=\"\" />\n  <h1>Welcome</h1>\n</section>",
    before: {"lcp": 5.1, "cls": 0.08, "inp": 80, "score": 48},
    after: {"lcp": 1.9, "cls": 0.0, "inp": 80, "score": 90},
    flameBefore: [{"name": "download hero 3.2MB", "ms": 3600}, {"name": "decode", "ms": 140}, {"name": "paint", "ms": 20}],
    flameAfter: [{"name": "download hero 180KB", "ms": 420}, {"name": "decode", "ms": 40}, {"name": "paint", "ms": 18}],
    profilerBefore: [{"c": "image bytes", "renders": 1, "ms": 3600}],
    profilerAfter: [{"c": "image bytes", "renders": 1, "ms": 420}],
  },

  {
    id: "font-cls",
    title: "Web-font layout shift",
    metric: "CLS",
    task: "Stop the font-driven shift",
    symptom: "Text flashes in a fallback font then reflows when the web font loads, shifting the whole page. CLS is 0.21.",
    code: "@font-face {\n  font-family: 'Brand';\n  src: url('/brand.woff2') format('woff2');\n  /* no font-display set */\n}\nbody { font-family: 'Brand', sans-serif; }",
    diagnoseQ: "Which combination best prevents the font-driven layout shift?",
    choices: ["Preload the font, set font-display: swap, and tune fallback metrics (size-adjust / ascent-override)", "Set font-display: block so text is invisible until the font loads", "Remove the custom font entirely", "Load the font with JavaScript after onload"],
    answer: 0,
    cause: "With no font-display and no preload, the browser blocks then swaps to a metrically-different font, reflowing layout. The fallback and web font have different glyph widths, so the swap shifts content.",
    fixNotes: ["Preload the critical woff2 so it arrives before first paint", "Use font-display: swap to render text immediately in the fallback", "Match fallback metrics with size-adjust / ascent-override (or a tuned local fallback) so the swap does not move text", "Subset the font to the characters you actually use"],
    fix: "<link rel=\"preload\" href=\"/brand.woff2\" as=\"font\" type=\"font/woff2\" crossorigin>\n\n@font-face {\n  font-family: 'Brand';\n  src: url('/brand.woff2') format('woff2');\n  font-display: swap;\n}\n@font-face {\n  font-family: 'Brand Fallback';\n  src: local('Arial');\n  size-adjust: 104%;\n  ascent-override: 92%;\n}\nbody { font-family: 'Brand', 'Brand Fallback', sans-serif; }",
    before: {"lcp": 2.2, "cls": 0.21, "inp": 70, "score": 71},
    after: {"lcp": 2.0, "cls": 0.01, "inp": 70, "score": 94},
    flameBefore: [{"name": "fallback paint", "ms": 12}, {"name": "font load", "ms": 600}, {"name": "reflow + repaint", "ms": 40}],
    flameAfter: [{"name": "fallback paint (matched)", "ms": 12}, {"name": "font load", "ms": 300}, {"name": "swap (no reflow)", "ms": 4}],
    profilerBefore: [{"c": "layout shifts", "renders": 3, "ms": 40}],
    profilerAfter: [{"c": "layout shifts", "renders": 0, "ms": 0}],
  },

  {
    id: "scroll-handler",
    title: "Janky scroll handler",
    metric: "INP / FPS",
    task: "Tame the scroll listener",
    symptom: "A scroll handler runs heavy layout reads on every scroll event, dropping frames. Scrolling feels stuttery and INP is poor.",
    code: "window.addEventListener('scroll', () => {\n  const items = document.querySelectorAll('.card');\n  items.forEach((el) => {\n    const rect = el.getBoundingClientRect(); // forced reflow\n    el.classList.toggle('in-view', rect.top < window.innerHeight);\n  });\n});",
    diagnoseQ: "Why does this scroll handler drop frames?",
    choices: ["It runs synchronously on every scroll event and forces layout (getBoundingClientRect) for every card", "querySelectorAll is too slow to call once", "classList.toggle triggers a network request", "scroll events cannot be made fast"],
    answer: 0,
    cause: "scroll fires many times per second; each call reads layout for every card (forcing synchronous reflow) and writes classes, interleaving reads and writes. The work is unbounded and on the main thread during scroll.",
    fixNotes: ["Replace the manual visibility check with IntersectionObserver (no per-frame layout reads)", "If you must use scroll, throttle with requestAnimationFrame and batch reads then writes", "Mark the listener passive ({ passive: true }) so it never blocks scrolling", "Avoid reading layout (getBoundingClientRect) inside the handler"],
    fix: "const io = new IntersectionObserver((entries) => {\n  entries.forEach((e) => e.target.classList.toggle('in-view', e.isIntersecting));\n});\ndocument.querySelectorAll('.card').forEach((el) => io.observe(el));\n// no scroll handler, no forced reflow, work is async and batched by the browser",
    before: {"lcp": 1.8, "cls": 0.0, "inp": 380, "score": 70},
    after: {"lcp": 1.8, "cls": 0.0, "inp": 90, "score": 93},
    flameBefore: [{"name": "scroll x60/s", "ms": 0}, {"name": "getBoundingClientRect x N", "ms": 52}, {"name": "style/layout", "ms": 30}],
    flameAfter: [{"name": "IO callback (batched)", "ms": 3}, {"name": "style", "ms": 2}],
    profilerBefore: [{"c": "scroll handler", "renders": 60, "ms": 82}],
    profilerAfter: [{"c": "IO callback", "renders": 4, "ms": 5}],
  },

  {
    id: "memory-leak",
    title: "Leaking event listeners",
    metric: "Memory",
    task: "Fix the memory leak",
    symptom: "Navigating between pages slowly grows memory; after many visits the tab is sluggish. A component subscribes but never cleans up.",
    code: "function Chat({ socket }) {\n  const [messages, setMessages] = useState([]);\n  useEffect(() => {\n    socket.on('message', (m) => setMessages((prev) => [...prev, m]));\n    window.addEventListener('resize', handleResize);\n    // no cleanup\n  }, []);\n  return <List items={messages} />;\n}",
    diagnoseQ: "What causes the growing memory and stale updates?",
    choices: ["The effect subscribes to socket and window events but never unsubscribes on unmount", "useState is inherently leaky", "The spread [...prev, m] copies the array", "List should be memoized"],
    answer: 0,
    cause: "Each mount adds a socket listener and a resize listener that are never removed. After unmount the closures (and the component's state setters) are retained by those listeners, so instances accumulate and dead components still run handlers.",
    fixNotes: ["Return a cleanup function from useEffect that removes every subscription", "Use the same handler reference you added so removeEventListener actually matches", "For sockets, call socket.off('message', handler) on cleanup", "Verify with the Memory profiler: detached nodes / listener counts should stop growing"],
    fix: "function Chat({ socket }) {\n  const [messages, setMessages] = useState([]);\n  useEffect(() => {\n    const onMessage = (m) => setMessages((prev) => [...prev, m]);\n    const onResize = () => handleResize();\n    socket.on('message', onMessage);\n    window.addEventListener('resize', onResize);\n    return () => {\n      socket.off('message', onMessage);\n      window.removeEventListener('resize', onResize);\n    };\n  }, [socket]);\n  return <List items={messages} />;\n}",
    before: {"lcp": 1.6, "cls": 0.0, "inp": 120, "score": 80},
    after: {"lcp": 1.6, "cls": 0.0, "inp": 90, "score": 95},
    flameBefore: [{"name": "retained Chat instances", "ms": 60}, {"name": "dead handlers firing", "ms": 24}],
    flameAfter: [{"name": "1 live Chat", "ms": 6}, {"name": "handlers", "ms": 2}],
    profilerBefore: [{"c": "Chat (retained)", "renders": 40, "ms": 60}],
    profilerAfter: [{"c": "Chat (live)", "renders": 1, "ms": 6}],
  },

  {
    id: "request-waterfall",
    title: "Sequential request waterfall",
    metric: "LCP / TTI",
    task: "Parallelize data fetching",
    symptom: "A page awaits three independent API calls one after another, so the slowest path is the sum of all three. The content area is blank for ~1.8s.",
    code: "async function load() {\n  const user = await getUser();\n  const orders = await getOrders();   // does not need user\n  const offers = await getOffers();   // does not need user or orders\n  render({ user, orders, offers });\n}",
    diagnoseQ: "Why is this data load slower than necessary?",
    choices: ["The three independent requests are awaited sequentially, so latencies add up instead of overlapping", "await is slower than .then()", "render() is the bottleneck", "The requests should be cached in localStorage"],
    answer: 0,
    cause: "getOrders and getOffers do not depend on getUser, yet each await blocks the next. The total time is the sum of three round-trips rather than the slowest single one.",
    fixNotes: ["Start all independent requests together and await them with Promise.all", "Only serialize requests that genuinely depend on a previous result", "Render partial UI as each resolves if some data is more critical", "Consider preloading/prefetching on hover or route intent"],
    fix: "async function load() {\n  const [user, orders, offers] = await Promise.all([\n    getUser(),\n    getOrders(),\n    getOffers(),\n  ]);\n  render({ user, orders, offers });\n}",
    before: {"lcp": 2.6, "cls": 0.0, "inp": 90, "score": 68},
    after: {"lcp": 1.4, "cls": 0.0, "inp": 90, "score": 90},
    flameBefore: [{"name": "getUser", "ms": 600}, {"name": "getOrders", "ms": 600}, {"name": "getOffers", "ms": 600}],
    flameAfter: [{"name": "3 requests in parallel", "ms": 620}, {"name": "render", "ms": 8}],
    profilerBefore: [{"c": "network (serial)", "renders": 3, "ms": 1800}],
    profilerAfter: [{"c": "network (parallel)", "renders": 3, "ms": 620}],
  },

  {
    id: "route-splitting",
    title: "No route-based code splitting",
    metric: "TTI / LCP",
    task: "Split by route",
    symptom: "Every route's code ships in one bundle, so visiting the login page still downloads the entire dashboard, editor, and charts. First load is slow on mobile.",
    code: "import Dashboard from './Dashboard';\nimport Editor from './Editor';\nimport Reports from './Reports';\n\nconst routes = (\n  <Routes>\n    <Route path=\"/\" element={<Dashboard />} />\n    <Route path=\"/editor\" element={<Editor />} />\n    <Route path=\"/reports\" element={<Reports />} />\n  </Routes>\n);",
    diagnoseQ: "What is the right first optimization?",
    choices: ["Lazy-load each route with React.lazy + Suspense so code loads on navigation", "Minify the bundle harder", "Move all routes into one giant component", "Server-render everything"],
    answer: 0,
    cause: "All routes are statically imported, so the bundler puts them in the initial chunk. Users download code for routes they may never visit, inflating parse/compile and delaying interactivity.",
    fixNotes: ["Use React.lazy(() => import('./Route')) for each route component", "Wrap the routes in <Suspense> with a lightweight fallback", "This creates a separate chunk per route, loaded on demand", "Optionally prefetch the likely-next route on link hover"],
    fix: "const Dashboard = React.lazy(() => import('./Dashboard'));\nconst Editor = React.lazy(() => import('./Editor'));\nconst Reports = React.lazy(() => import('./Reports'));\n\nconst routes = (\n  <Suspense fallback={<Spinner />}>\n    <Routes>\n      <Route path=\"/\" element={<Dashboard />} />\n      <Route path=\"/editor\" element={<Editor />} />\n      <Route path=\"/reports\" element={<Reports />} />\n    </Routes>\n  </Suspense>\n);",
    before: {"lcp": 3.0, "cls": 0.0, "inp": 90, "score": 62},
    after: {"lcp": 1.7, "cls": 0.0, "inp": 90, "score": 91},
    flameBefore: [{"name": "parse main bundle 720KB", "ms": 340}, {"name": "hydrate", "ms": 80}],
    flameAfter: [{"name": "parse route chunk 120KB", "ms": 70}, {"name": "hydrate", "ms": 40}],
    profilerBefore: [{"c": "initial JS", "renders": 1, "ms": 340}],
    profilerAfter: [{"c": "initial JS", "renders": 1, "ms": 70}],
  },

  {
    id: "layout-thrash",
    title: "Layout thrashing in a loop",
    metric: "INP / CPU",
    task: "Batch reads and writes",
    symptom: "Resizing a set of panels runs a loop that reads a width then writes a style, repeatedly — forcing the browser to recalculate layout on every iteration.",
    code: "boxes.forEach((box) => {\n  const w = container.offsetWidth;   // READ (forces layout)\n  box.style.width = w / 2 + 'px';    // WRITE (invalidates layout)\n});",
    diagnoseQ: "Why is this loop slow even for a few dozen boxes?",
    choices: ["It interleaves layout reads and writes, forcing a synchronous reflow on every iteration (layout thrashing)", "offsetWidth is a network call", "forEach is slower than a for loop here", "The boxes need React.memo"],
    answer: 0,
    cause: "Reading offsetWidth after a write forces the browser to flush pending layout to return an accurate value. Doing read-write-read-write in a loop defeats batching, triggering a full reflow each pass.",
    fixNotes: ["Separate the phases: do all reads first, then all writes", "Cache the single container width outside the loop (it does not change per box)", "Prefer transforms/classes over per-element inline style writes where possible", "For animations, schedule writes in requestAnimationFrame"],
    fix: "const w = container.offsetWidth;   // one READ, before the loop\nboxes.forEach((box) => {\n  box.style.width = w / 2 + 'px';  // only WRITES inside the loop\n});",
    before: {"lcp": 1.5, "cls": 0.0, "inp": 260, "score": 74},
    after: {"lcp": 1.5, "cls": 0.0, "inp": 90, "score": 95},
    flameBefore: [{"name": "read+write x N", "ms": 0}, {"name": "forced reflow x N", "ms": 58}],
    flameAfter: [{"name": "1 read", "ms": 1}, {"name": "writes (1 reflow)", "ms": 6}],
    profilerBefore: [{"c": "reflows", "renders": 48, "ms": 58}],
    profilerAfter: [{"c": "reflows", "renders": 1, "ms": 6}],
  },

  {
    id: "main-thread-compute",
    title: "Heavy compute on the main thread",
    metric: "INP / TBT",
    task: "Offload to a worker",
    symptom: "Parsing and aggregating a large CSV (millions of rows) runs synchronously on click, freezing the UI for ~1.5s — no clicks, no scroll, spinner stuck.",
    code: "button.addEventListener('click', () => {\n  const rows = parseCSV(file);          // heavy\n  const summary = aggregate(rows);      // heavy\n  renderSummary(summary);\n});",
    diagnoseQ: "What is the best fix for the UI freeze?",
    choices: ["Run the parse/aggregate in a Web Worker and post the result back to the main thread", "Wrap it in setTimeout(fn, 0)", "Use a faster CSV library only", "Add a loading spinner"],
    answer: 0,
    cause: "The parse and aggregation are CPU-bound and run on the main thread, which is the same thread that handles input and painting. While they run, the browser cannot respond to any interaction, producing a long task and a frozen UI.",
    fixNotes: ["Move the CPU work into a Web Worker so the main thread stays free", "Post the file/data to the worker and listen for the result message", "Optionally stream/chunk the work to report progress", "Transfer large buffers (ArrayBuffer) instead of copying where possible"],
    fix: "// worker.js\nself.onmessage = (e) => {\n  const rows = parseCSV(e.data);\n  self.postMessage(aggregate(rows));\n};\n\n// main\nconst worker = new Worker('worker.js');\nbutton.addEventListener('click', () => {\n  worker.postMessage(file);\n});\nworker.onmessage = (e) => renderSummary(e.data);",
    before: {"lcp": 1.6, "cls": 0.0, "inp": 1500, "score": 66},
    after: {"lcp": 1.6, "cls": 0.0, "inp": 90, "score": 93},
    flameBefore: [{"name": "parseCSV (main)", "ms": 900}, {"name": "aggregate (main)", "ms": 600}],
    flameAfter: [{"name": "postMessage", "ms": 2}, {"name": "worker (off-main)", "ms": 1500}, {"name": "render", "ms": 10}],
    profilerBefore: [{"c": "main thread (blocked)", "renders": 1, "ms": 1500}],
    profilerAfter: [{"c": "main thread (free)", "renders": 1, "ms": 12}],
  },

  {
    id: "expensive-recompute",
    title: "Expensive value recomputed every render",
    metric: "INP / CPU",
    task: "Memoize the computation",
    symptom: "A dashboard recomputes a costly derived dataset (sort + group + stats over 50k rows) on every render, including unrelated state updates like toggling a tooltip.",
    code: "function Dashboard({ rows, theme }) {\n  const stats = computeStats(sortAndGroup(rows)); // expensive, runs every render\n  const [tooltip, setTooltip] = useState(null);\n  return (\n    <div className={theme}>\n      <Chart data={stats} onHover={setTooltip} />\n      {tooltip && <Tooltip value={tooltip} />}\n    </div>\n  );\n}",
    diagnoseQ: "Why does hovering (which sets tooltip) feel laggy?",
    choices: ["computeStats runs on every render, so unrelated state updates like tooltip re-run the expensive computation", "Chart is not a class component", "setTooltip is asynchronous", "theme should be a ref"],
    answer: 0,
    cause: "The expensive derivation is computed inline, so it re-runs on every render — including renders caused by tooltip state that has nothing to do with the data. The cost is paid on each hover.",
    fixNotes: ["Wrap the derivation in useMemo keyed on its real inputs (rows)", "Now tooltip/theme changes skip the expensive recompute", "If the input rarely changes, the work runs once and is reused", "Profile to confirm the computation no longer appears on hover renders"],
    fix: "function Dashboard({ rows, theme }) {\n  const stats = useMemo(() => computeStats(sortAndGroup(rows)), [rows]);\n  const [tooltip, setTooltip] = useState(null);\n  return (\n    <div className={theme}>\n      <Chart data={stats} onHover={setTooltip} />\n      {tooltip && <Tooltip value={tooltip} />}\n    </div>\n  );\n}",
    before: {"lcp": 1.7, "cls": 0.0, "inp": 300, "score": 72},
    after: {"lcp": 1.7, "cls": 0.0, "inp": 90, "score": 94},
    flameBefore: [{"name": "computeStats (per render)", "ms": 48}, {"name": "Chart", "ms": 8}],
    flameAfter: [{"name": "useMemo (cached)", "ms": 0}, {"name": "Chart", "ms": 8}],
    profilerBefore: [{"c": "computeStats", "renders": 12, "ms": 576}],
    profilerAfter: [{"c": "computeStats", "renders": 1, "ms": 48}],
  },

  {
    id: "third-party-blocking",
    title: "Render-blocking third-party scripts",
    metric: "LCP / TBT",
    task: "Defer third-party JS",
    symptom: "Analytics, a chat widget, and an A/B testing script are loaded with synchronous <script> tags in <head>, blocking parsing and delaying first paint.",
    code: "<head>\n  <script src=\"https://cdn.analytics.com/a.js\"></script>\n  <script src=\"https://widget.chat.com/w.js\"></script>\n  <script src=\"https://ab.test.com/exp.js\"></script>\n</head>",
    diagnoseQ: "What is the best way to reduce the blocking cost?",
    choices: ["Load non-critical third-party scripts with async/defer (or after load), and only keep truly critical ones early", "Inline all three scripts into the HTML", "Move them to the bottom of <body> but keep them synchronous", "Delete analytics entirely"],
    answer: 0,
    cause: "Synchronous scripts in <head> block HTML parsing until they download and execute, pushing back first paint and adding main-thread work (high TBT). None of these are needed for initial render.",
    fixNotes: ["Add defer (or async) so scripts do not block parsing", "Load purely non-critical widgets (chat) after the load event or on interaction", "Use the A/B script's anti-flicker pattern carefully — it is the one case that may need to run early", "Self-host or preconnect to third-party origins to cut connection setup"],
    fix: "<head>\n  <link rel=\"preconnect\" href=\"https://cdn.analytics.com\">\n  <script src=\"https://cdn.analytics.com/a.js\" defer></script>\n  <script src=\"https://ab.test.com/exp.js\" defer></script>\n</head>\n<!-- load the chat widget lazily, e.g. on first interaction or after load -->\n<script>\n  addEventListener('load', () => {\n    const s = document.createElement('script');\n    s.src = 'https://widget.chat.com/w.js';\n    document.body.appendChild(s);\n  });\n</script>",
    before: {"lcp": 3.4, "cls": 0.0, "inp": 120, "score": 58},
    after: {"lcp": 1.8, "cls": 0.0, "inp": 90, "score": 89},
    flameBefore: [{"name": "block on analytics", "ms": 300}, {"name": "block on chat", "ms": 420}, {"name": "block on ab", "ms": 260}],
    flameAfter: [{"name": "parse HTML (unblocked)", "ms": 40}, {"name": "defer scripts (after)", "ms": 120}],
    profilerBefore: [{"c": "blocking scripts", "renders": 3, "ms": 980}],
    profilerAfter: [{"c": "deferred scripts", "renders": 3, "ms": 120}],
  }
];

// ---- General repeatable DevTools workflow (shown in the Performance Lab) ----
export const analysisWorkflow = [
  {
    stage: 'Reproduce & set a baseline', tool: 'Lighthouse',
    steps: [
      'Run Lighthouse in an Incognito window (no extensions) with mobile + simulated throttling.',
      'Record the numbers as your "before": Performance score, LCP, CLS, INP/TBT.',
      'Reproduce the exact slow interaction or page so you can measure the same thing each time.',
    ],
  },
  {
    stage: 'Triage the waterfall', tool: 'Network panel',
    steps: [
      'Reload with the Network panel open; sort by Size and by Time.',
      'Look for render-blocking CSS/JS, oversized images, long request chains, and missing compression or caching.',
      'Note the largest and latest-arriving resources — these usually drive LCP.',
    ],
  },
  {
    stage: 'Profile the main thread', tool: 'Performance panel',
    steps: [
      'Click Record, perform the slow load or interaction, then stop.',
      'Read the flame chart top-down: find Long Tasks (>50ms, flagged with a red corner) that block input.',
      'Separate Scripting (yellow) vs Rendering (purple) vs Painting (green) to see where time goes.',
    ],
  },
  {
    stage: 'Find unused code', tool: 'Coverage tab',
    steps: [
      'Open Coverage (Cmd/Ctrl-Shift-P -> "Show Coverage") and record a load/interaction.',
      'Sort by unused bytes to see which JS/CSS is shipped but not used on this route.',
      'Use it to target code-splitting and dead-code removal.',
    ],
  },
  {
    stage: 'Diagnose React renders', tool: 'React DevTools Profiler',
    steps: [
      'Record an interaction; inspect each commit and the ranked/flame chart.',
      'Use "Why did this render?" (enable in Profiler settings) to see what changed.',
      'Spot components re-rendering when their visible output did not need to.',
    ],
  },
  {
    stage: 'Inspect layout & paint', tool: 'Rendering tab',
    steps: [
      'Enable Paint Flashing to see excessive repaints, and Layout Shift Regions to see CLS sources flash.',
      'Turn on the FPS meter / frame rendering stats to spot dropped frames during scroll or animation.',
      'Correlate shifts with late-loading images, injected DOM, or font swaps.',
    ],
  },
  {
    stage: 'Check memory (if it grows)', tool: 'Memory panel',
    steps: [
      'Tick "Memory" in the Performance panel, or take heap snapshots in the Memory panel.',
      'Compare snapshots across an interaction; watch for detached DOM nodes and ever-growing listeners.',
      'A steadily climbing heap across the same action points to a leak (often missing effect cleanup).',
    ],
  },
  {
    stage: 'Fix one thing, then re-measure', tool: 'Compare to baseline',
    steps: [
      'Change a single variable, then re-run Lighthouse / the Profiler on the same scenario.',
      'Diff against your "before" — keep the change only if it actually moved the metric.',
      'Lock in the win with a CI performance budget so it cannot silently regress.',
    ],
  },
];

// ---- Per-scenario, step-by-step analyse-and-fix flow (DevTools-driven) ----
export const perfStepsById = {
  'rerender-inline': [
    { tool: 'Performance', text: 'Record while typing one character. You will see a scripting spike / long task on every keystroke, not just on the first.' },
    { tool: 'React Profiler', text: 'Record one keystroke. The commit highlights all ~800 Row components as re-rendered, while only the list should have changed.' },
    { tool: 'React Profiler', text: 'Open a Row and read "Why did this render?": props changed — specifically style and onSelect, because new object/function identities are created each parent render.' },
    { tool: 'Confirm', text: 'Wrap Row in React.memo alone; it still re-renders, proving the inline prop identities (not the data) are the cause.' },
    { tool: 'Fix', text: 'Memoize Row, useCallback the handler (pass the id), hoist the static style to a CSS class, and useMemo the filtered list.' },
    { tool: 'Verify', text: 'Re-record in the Profiler: only the rows that actually changed commit; the per-keystroke long task disappears and INP recovers.' },
  ],
  'bundle-size': [
    { tool: 'Lighthouse', text: 'Run it on the route and read "Reduce unused JavaScript" and the total transfer size in the diagnostics.' },
    { tool: 'Coverage', text: 'Record a load; sort by unused bytes. Large shares of lodash, moment and the chart library are unused on most routes.' },
    { tool: 'Network', text: 'Sort by size — one vendor chunk dominates the waterfall and delays first paint.' },
    { tool: 'Analyzer', text: 'Run a bundle analyzer (source-map-explorer or rollup-plugin-visualizer) to attribute the weight to specific imports.' },
    { tool: 'Fix', text: 'Import single functions (lodash/sumBy), swap moment for Intl/date-fns, and React.lazy the chart so it loads on demand.' },
    { tool: 'Verify', text: 'Re-run Lighthouse and the Network panel: the initial chunk shrinks dramatically and the chart loads only when needed.' },
  ],
  'lcp-hero': [
    { tool: 'Lighthouse', text: 'The LCP element is flagged, with "LCP image was lazily loaded" and "Preload Largest Contentful Paint image" diagnostics.' },
    { tool: 'Performance', text: 'Record the load and find the LCP marker on the timeline — the hero request starts late, after CSS and JS.' },
    { tool: 'Network', text: 'The font stylesheet shows as render-blocking (Highest priority), and the hero is a 1.8 MB JPEG arriving late.' },
    { tool: 'Confirm', text: 'First paint waits on the blocking stylesheet, and the large image takes long to download and decode.' },
    { tool: 'Fix', text: 'Preload + fetchpriority="high" the hero, serve a responsive WebP, preload the font with font-display: swap, and set width/height.' },
    { tool: 'Verify', text: 'Re-run Lighthouse: LCP drops below 2.5s and the "lazy LCP" / "preload" audits pass.' },
  ],
  'cls-shift': [
    { tool: 'Lighthouse', text: 'Read "Avoid large layout shifts" — it lists the specific elements that moved.' },
    { tool: 'Rendering', text: 'Enable Layout Shift Regions, then reload: blue regions flash exactly where content jumps.' },
    { tool: 'Performance', text: 'Record the load; the Experience track shows each layout-shift entry and its source (image, banner, font).' },
    { tool: 'Confirm', text: 'Throttle the network and watch the cookie banner inject at the top and shove content down.' },
    { tool: 'Fix', text: 'Set image width/height (or aspect-ratio), reserve the banner height up front, and use font-display: optional with a metrics-matched fallback.' },
    { tool: 'Verify', text: 'Re-record with Layout Shift Regions on — no regions flash, and CLS falls below 0.1.' },
  ],
  'long-list': [
    { tool: 'Performance', text: 'Record a scroll. You will see long tasks and heavy Recalculate Style / Layout / Paint over a very large DOM.' },
    { tool: 'Elements', text: 'Inspect the DOM size — ~8,000 <tr> nodes. The Performance memory track shows a high node count and JS heap.' },
    { tool: 'Rendering', text: 'Turn on the FPS meter; scrolling drops well below 60fps as the browser re-lays-out the huge table.' },
    { tool: 'Confirm', text: 'Memoizing rows does not help because every row is mounted — the DOM size itself is the cost.' },
    { tool: 'Fix', text: 'Virtualize with react-window / TanStack Virtual so only the visible rows (plus a small overscan) are in the DOM.' },
    { tool: 'Verify', text: 'Re-record: node count drops to a couple dozen, scrolling holds 60fps, and INP recovers.' },
  ],
  "img-unoptimized": [
    {"tool": "Lighthouse", "text": "Audit flags \"Properly size images\", \"Serve images in next-gen formats\", and marks the hero as the LCP element."},
    {"tool": "Network", "text": "Sort by size: the hero JPEG dominates and its download finishes right at the LCP time."},
    {"tool": "Coverage", "text": "Confirm the bytes are real pixels, not code — the image is simply far larger than its display box."},
    {"tool": "Fix", "text": "Export AVIF/WebP at the displayed size with srcset, set width/height, and add fetchpriority=high (never lazy-load the LCP image)."},
    {"tool": "Verify", "text": "Re-run Lighthouse: the hero downloads in a fraction of the time and LCP drops below 2.5s."}
  ],
  "font-cls": [
    {"tool": "Performance", "text": "Record load; the Experience track shows a Layout Shift cluster timed to when the web font finishes loading."},
    {"tool": "Lighthouse", "text": "\"Avoid large layout shifts\" attributes the shift to the text element changing font."},
    {"tool": "Network", "text": "The font is discovered late (referenced from CSS) and arrives after first paint, forcing the swap mid-view."},
    {"tool": "Fix", "text": "Preload the woff2, set font-display: swap, and align fallback metrics with size-adjust/ascent-override so the swap does not move text."},
    {"tool": "Verify", "text": "Re-record: the shift cluster disappears and CLS approaches zero."}
  ],
  "scroll-handler": [
    {"tool": "Performance", "text": "Record while scrolling; you will see dense, repeated long tasks and purple 'Layout' bars on every scroll tick (forced reflow)."},
    {"tool": "Performance", "text": "Expand a frame: getBoundingClientRect inside the handler triggers 'Recalculate Style / Layout' synchronously, marked with a warning."},
    {"tool": "Confirm", "text": "The work scales with the number of cards and the scroll frequency — it is unbounded main-thread work during the most latency-sensitive interaction."},
    {"tool": "Fix", "text": "Swap to IntersectionObserver so the browser reports visibility off the main thread; if a scroll handler is unavoidable, rAF-throttle it and mark it passive."},
    {"tool": "Verify", "text": "Re-record: the per-tick layout work disappears, frames hold 60fps, and INP recovers."}
  ],
  "memory-leak": [
    {"tool": "Memory", "text": "Take a heap snapshot, navigate away and back several times, snapshot again, and compare: detached Chat instances and listener counts keep climbing."},
    {"tool": "Performance monitor", "text": "Open the live 'JS heap size' and 'DOM Nodes / Listeners' monitor; all trend upward with each navigation instead of returning to baseline."},
    {"tool": "Confirm", "text": "Retainer paths trace the leaked instances back to the socket/resize listeners that were never removed."},
    {"tool": "Fix", "text": "Return a cleanup from useEffect that off()s the socket and removeEventListener()s resize, using stable handler references."},
    {"tool": "Verify", "text": "Repeat the snapshot test: memory returns to baseline after navigation and the dead-handler work disappears."}
  ],
  "request-waterfall": [
    {"tool": "Network", "text": "The waterfall shows three requests starting one after another in a staircase, each beginning only when the previous finished."},
    {"tool": "Performance", "text": "The main content paints only after the third response; the gap is idle waiting, not CPU work."},
    {"tool": "Confirm", "text": "Check the code: none of getOrders/getOffers use the result of getUser, so the serialization is accidental."},
    {"tool": "Fix", "text": "Kick off all independent requests at once and await Promise.all; keep await chains only for true data dependencies."},
    {"tool": "Verify", "text": "The waterfall collapses to parallel bars and content paints around the slowest single request."}
  ],
  "route-splitting": [
    {"tool": "Coverage", "text": "Load the login route and record coverage: most of the shipped JS (dashboard, editor, charts) is unused on this route."},
    {"tool": "Network", "text": "One large JS chunk is requested up front regardless of which route you land on."},
    {"tool": "Analyzer", "text": "A bundle analyzer shows all route modules collapsed into the entry chunk."},
    {"tool": "Fix", "text": "Convert route imports to React.lazy with a Suspense boundary so each route becomes its own on-demand chunk."},
    {"tool": "Verify", "text": "Re-check Network: the initial chunk shrinks and route chunks load only on navigation; TTI improves."}
  ],
  "layout-thrash": [
    {"tool": "Performance", "text": "Record the interaction; the flame chart shows alternating 'Layout' bars — one forced reflow per loop iteration, flagged with a warning."},
    {"tool": "Confirm", "text": "The read (offsetWidth) sits between writes, so each read must flush the previous write's layout."},
    {"tool": "Reason", "text": "The container width is constant across iterations, so reading it N times is pure waste."},
    {"tool": "Fix", "text": "Hoist the single read before the loop and keep only writes inside, so the browser batches one reflow."},
    {"tool": "Verify", "text": "Re-record: the repeated Layout bars collapse to a single reflow and the interaction cost drops sharply."}
  ],
  "main-thread-compute": [
    {"tool": "Performance", "text": "Record the click; a single ~1.5s long task (red-flagged) blocks the main thread, and the interaction is marked with poor INP."},
    {"tool": "Confirm", "text": "Drill into the task: parseCSV and aggregate are the self-time hot spots, all synchronous JS."},
    {"tool": "Reason", "text": "setTimeout would only defer the freeze, not remove it — the work still runs on the main thread."},
    {"tool": "Fix", "text": "Move the heavy functions into a Web Worker; post the input in and the summary back out, keeping the main thread responsive."},
    {"tool": "Verify", "text": "Re-record: the main-thread long task is gone, the UI stays interactive, and the result arrives via the worker message."}
  ],
  "expensive-recompute": [
    {"tool": "React Profiler", "text": "Record a hover; the Dashboard commit shows a long self-time, and it repeats on every unrelated state change."},
    {"tool": "Performance", "text": "The flame chart attributes the time to computeStats/sortAndGroup running inside render."},
    {"tool": "Confirm", "text": "Toggling the tooltip (unrelated state) triggers the same expensive computation — proof it is not memoized."},
    {"tool": "Fix", "text": "Wrap the derivation in useMemo keyed on rows so it only recomputes when the data actually changes."},
    {"tool": "Verify", "text": "Re-record: hovers no longer re-run computeStats and the interaction latency drops."}
  ],
  "third-party-blocking": [
    {"tool": "Lighthouse", "text": "\"Eliminate render-blocking resources\" and \"Reduce the impact of third-party code\" both flag these scripts."},
    {"tool": "Network", "text": "The three scripts load early and the first contentful paint waits behind them."},
    {"tool": "Performance", "text": "Long tasks during startup are attributed to third-party script evaluation (high TBT)."},
    {"tool": "Fix", "text": "Add defer/async, lazy-load the chat widget after load, and preconnect to the origins; keep only genuinely critical scripts early."},
    {"tool": "Verify", "text": "Re-run Lighthouse: parsing is no longer blocked, first paint and LCP improve, and TBT drops."}
  ],
};
