// JS runtime & browser-platform glossary — callbacks, scheduling, storage, and
// the networking primitives a senior frontend engineer is expected to explain
// cold. Each entry is its own indexable page: a one-line definition (used in the
// index list and as the SEO meta description), a body of authored blocks,
// optional deep-links into the practice drills, and a few related-term links.
// All prose is original and cross-checked against the documented behaviour of
// JavaScript and the web platform per MDN / ECMAScript / WHATWG; no text is
// reproduced from any source.
//
// Block vocab (shared with glossaryCore.js):
//   { t:'p'|'h'|'ul'|'ol'|'note'|'warn', v }   prose ('p'/list items may carry authored inline HTML; escape a bare < as &lt;)
//   { t:'code', v, caption? }                   static, highlighted code
//   { t:'code', run:true, v, caption? }         editable + runnable snippet (plain JS, console captured)
//
// Entry shape:
//   { term, slug, aliases?, categories[1..3], short, blocks[], practice[0..3], see[3..5] }

export const glossaryJsRuntime = [
  {
    term: 'Callback',
    slug: 'callback',
    aliases: ['callbacks', 'callback function'],
    categories: ['JavaScript', 'Patterns'],
    short: 'A function passed to another function to be invoked later.',
    blocks: [
      { t: 'p', v: 'A <strong>callback</strong> is a function you hand to another function so that it can be called back at the right moment — once a result is ready, on each item of a collection, or when an event fires. It is the most basic way JavaScript expresses "do this, then run my code".' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Functions are first-class values, so you can pass one as an argument. The receiving function decides <em>when</em> and <em>with what arguments</em> to invoke it. Callbacks come in two flavours: <em>synchronous</em> ones that run immediately and in order (the function passed to <code>map</code>), and <em>asynchronous</em> ones the runtime schedules for later (a <code>setTimeout</code> or event handler). Knowing which kind you are dealing with is half the battle.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `function eachAfter(items, ms, cb) {
  items.forEach((item, i) => {
    setTimeout(() => cb(item, i), ms * i); // async callback, scheduled later
  });
}

// Synchronous callback: runs inline, in order
const doubled = [1, 2, 3].map((n) => n * 2);
console.log('sync result:', doubled); // [2, 4, 6]

// Asynchronous callback: runs after the current code finishes
eachAfter(['a', 'b'], 0, (item, i) => console.log('async', i, item));
console.log('this logs before the async callbacks');` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Array iteration and transformation — <code>map</code>, <code>filter</code>, <code>reduce</code>, <code>forEach</code>.',
        'Event handling — the function you register with <code>addEventListener</code>.',
        'Deferred work — <code>setTimeout</code>, <code>requestAnimationFrame</code>, and older Node-style I/O APIs.',
        'Customising behaviour — a comparator passed to <code>sort</code>, a predicate passed to <code>find</code>.',
      ] },
      { t: 'warn', v: 'The Node-style <em>error-first</em> convention — <code>cb(err, result)</code> — exists because a callback has no <code>throw</code> path the caller can catch; you must check <code>err</code> on every call. Forgetting to, or calling the callback twice, are classic bugs. For sequenced async work, promises and <code>async/await</code> are almost always clearer than nesting callbacks.' },
    ],
    practice: [{ mode: 'output', label: 'Guess-the-output drills' }],
    see: ['callback-hell', 'promise-combinators', 'settimeout-vs-setinterval', 'error-handling'],
  },
  {
    term: 'Callback hell',
    slug: 'callback-hell',
    aliases: ['pyramid of doom', 'nested callbacks'],
    categories: ['JavaScript', 'Patterns'],
    short: 'Deeply nested callbacks that make async flow hard to read.',
    blocks: [
      { t: 'p', v: '<strong>Callback hell</strong> — also called the "pyramid of doom" — is what you get when several dependent asynchronous steps are expressed as callbacks nested inside one another. Each step indents one level deeper, error handling is duplicated at every layer, and the control flow becomes hard to follow.' },
      { t: 'h', v: 'How it arises' },
      { t: 'p', v: 'When step B needs the result of step A, and C needs B, the natural callback shape is to start B inside A’s callback and C inside B’s. With error-first callbacks you also repeat an <code>if (err) return cb(err)</code> check at every level. The code drifts rightward, the happy path and the error path interleave, and a small change means re-threading callbacks by hand.' },
      { t: 'h', v: 'The shape of the problem' },
      { t: 'code', caption: 'Three dependent steps as nested callbacks — note the rightward drift.', v: `getUser(id, (err, user) => {
  if (err) return done(err);
  getOrders(user.id, (err, orders) => {
    if (err) return done(err);
    getItems(orders[0].id, (err, items) => {
      if (err) return done(err);
      done(null, items); // finally, four levels deep
    });
  });
});` },
      { t: 'h', v: 'How to flatten it' },
      { t: 'ul', v: [
        'Promises chain instead of nest: each <code>.then</code> stays at the same indent level and a single <code>.catch</code> handles the whole chain.',
        '<code>async/await</code> lets dependent steps read as straight-line code with one <code>try/catch</code>.',
        'Name and hoist the callbacks so the flow is a list of named steps rather than an inline pyramid.',
        'Use a combinator (<code>Promise.all</code>) when steps are independent rather than forcing them into sequence.',
      ] },
      { t: 'h', v: 'The same flow, flattened' },
      { t: 'code', run: true, caption: 'Run it', v: `const getUser = (id) => Promise.resolve({ id, name: 'Ada' });
const getOrders = (userId) => Promise.resolve([{ id: 10, userId }]);
const getItems = (orderId) => Promise.resolve(['book', 'pen']);

async function load(id) {
  const user = await getUser(id);     // each step at the same indent
  const orders = await getOrders(user.id);
  const items = await getItems(orders[0].id);
  return items;
}

load(1).then((items) => console.log('items:', items)); // items: [ 'book', 'pen' ]` },
      { t: 'warn', v: 'Flattening is not just cosmetic. Nested callbacks make it easy to forget a single error branch, to call the final callback twice, or to lose an error that is thrown <em>synchronously</em> inside a callback (it will not reach the outer error handler). Promises and <code>await</code> centralise error handling, which is the real win.' },
    ],
    practice: [{ mode: 'output', label: 'Guess-the-output drills' }],
    see: ['callback', 'promise-combinators', 'async-await', 'error-handling'],
  },
  {
    term: 'Promise combinators',
    slug: 'promise-combinators',
    aliases: ['promise.all', 'promise.allsettled', 'promise.race', 'promise.any'],
    categories: ['JavaScript', 'Patterns'],
    short: 'Static Promise methods that coordinate several promises at once.',
    blocks: [
      { t: 'p', v: 'The <strong>promise combinators</strong> are the four static methods that take an iterable of promises and return a single promise summarising them: <code>Promise.all</code>, <code>Promise.allSettled</code>, <code>Promise.race</code>, and <code>Promise.any</code>. Picking the right one is mostly about how you want failure and the first result handled.' },
      { t: 'h', v: 'How each behaves' },
      { t: 'ul', v: [
        '<code>Promise.all</code> — fulfils with an array of all values once <em>every</em> input fulfils; rejects immediately on the <em>first</em> rejection (fail-fast).',
        '<code>Promise.allSettled</code> — never rejects; waits for all to settle and returns one <code>{ status, value }</code> or <code>{ status, reason }</code> per input.',
        '<code>Promise.race</code> — settles as soon as the <em>first</em> input settles, adopting its fulfilment <em>or</em> rejection.',
        '<code>Promise.any</code> — fulfils with the first <em>fulfilment</em>; rejects only if <em>all</em> reject, with an <code>AggregateError</code>.',
      ] },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `const ok = (v, ms) => new Promise((res) => setTimeout(() => res(v), ms));
const bad = (e, ms) => new Promise((_, rej) => setTimeout(() => rej(e), ms));

async function demo() {
  console.log('all:', await Promise.all([ok(1, 10), ok(2, 5)]));        // [1, 2]
  const settled = await Promise.allSettled([ok('a', 5), bad('x', 5)]);
  console.log('allSettled statuses:', settled.map((r) => r.status));    // ['fulfilled', 'rejected']
  console.log('race:', await Promise.race([ok('fast', 5), ok('slow', 50)])); // 'fast'
  console.log('any:', await Promise.any([bad('e', 5), ok('won', 20)])); // 'won'
}

demo();` },
      { t: 'h', v: 'Which to reach for' },
      { t: 'ul', v: [
        'Loading independent resources where any failure should abort the lot — <code>all</code>.',
        'Firing many requests and reporting per-item success/failure — <code>allSettled</code>.',
        'Racing a request against a timeout, or taking the fastest of several mirrors — <code>race</code> or <code>any</code>.',
        'Querying redundant endpoints and accepting the first that succeeds — <code>any</code>.',
      ] },
      { t: 'warn', v: 'A subtle gotcha: <code>Promise.all</code> rejecting does <em>not</em> cancel the other in-flight operations — they keep running, and any later rejection among them becomes an unhandled rejection. The combinator only reports the first failure; pair it with <code>AbortController</code> if you actually need to stop the rest.' },
    ],
    practice: [
      { mode: 'coding', id: 'promiseall', label: 'Implement Promise.all' },
      { mode: 'coding', id: 'allsettled', label: 'Implement Promise.allSettled' },
      { mode: 'coding', id: 'promiseany', label: 'Implement Promise.any' },
    ],
    see: ['promise', 'async-iterator', 'abort-signal', 'error-handling'],
  },
  {
    term: 'Async iterators',
    slug: 'async-iterator',
    aliases: ['async iteration', 'for-await-of', 'async generator'],
    categories: ['JavaScript', 'Patterns'],
    short: 'A protocol for consuming values that arrive over time, one await at a time.',
    blocks: [
      { t: 'p', v: 'An <strong>async iterator</strong> is the asynchronous counterpart of the iterator protocol: instead of returning <code>{ value, done }</code> directly, its <code>next()</code> returns a <em>promise</em> for it. The <code>for await...of</code> loop consumes one, awaiting each step, which lets you treat a stream of values that arrive over time as a simple loop.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'An object is async-iterable if it has a <code>Symbol.asyncIterator</code> method returning an object with an async <code>next()</code>. The cleanest way to build one is an <em>async generator</em> (<code>async function*</code>): each <code>yield</code> produces a value, and you can <code>await</code> between yields. The consuming <code>for await...of</code> loop pauses on each iteration until the next value’s promise settles, then runs the body, then asks for the next.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `// An async generator that "fetches" pages with a delay
async function* pages() {
  for (let p = 1; p <= 3; p++) {
    await new Promise((res) => setTimeout(res, 5)); // simulate latency
    yield { page: p, items: p * 2 };
  }
}

async function consume() {
  let total = 0;
  for await (const { page, items } of pages()) { // awaits each step
    total += items;
    console.log('got page', page, 'items', items);
  }
  console.log('total items:', total); // 12
}

consume();` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Paginated APIs — yield one page at a time and let the caller loop without managing cursors.',
        'Reading a stream in chunks — the Streams API exposes an async iterator over a <code>ReadableStream</code>.',
        'Backpressure-friendly processing — the producer only advances when the consumer asks for the next value.',
        'Event sources you want to consume as a sequence rather than via callbacks.',
      ] },
      { t: 'warn', v: '<code>for await...of</code> is <em>sequential by design</em> — it awaits each value before requesting the next, so it will not parallelise independent work. If you need concurrency, collect the work into promises and use a combinator instead. Also remember to handle early exit: <code>break</code> or a thrown error calls the iterator’s <code>return()</code>, which your generator’s <code>finally</code> block should use to clean up.' },
    ],
    practice: [{ mode: 'output', label: 'Guess-the-output drills' }],
    see: ['promise-combinators', 'async-await', 'queuemicrotask', 'abort-signal'],
  },
  {
    term: 'Web Workers',
    slug: 'web-workers',
    aliases: ['worker', 'dedicated worker'],
    categories: ['JavaScript', 'Web Platform', 'Performance'],
    short: 'Background threads that run JS off the main thread without blocking the UI.',
    blocks: [
      { t: 'p', v: 'A <strong>Web Worker</strong> runs a script on a separate thread, parallel to the main thread that handles your UI. Because JavaScript on the main thread is single-threaded, any long computation freezes rendering and input — a worker lets you move that work off the critical path so the page stays responsive.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'You create a worker from a script URL, then communicate by passing messages. The main thread calls <code>worker.postMessage(data)</code> and listens on <code>worker.onmessage</code>; the worker does the reverse. There is <em>no shared memory</em> by default — messages are <em>structured-cloned</em> as they cross the boundary, so the two sides never touch the same object. A worker has no DOM access; it sees <code>self</code>, timers, <code>fetch</code>, and other worker-safe APIs only.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Main thread and worker communicate by message passing.', v: `// main.js
const worker = new Worker('worker.js');
worker.onmessage = (e) => console.log('result from worker:', e.data);
worker.postMessage({ numbers: [1, 2, 3, 4] });

// worker.js
self.onmessage = (e) => {
  const sum = e.data.numbers.reduce((a, b) => a + b, 0);
  self.postMessage(sum); // sent back to the main thread
};` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'CPU-heavy work — parsing large files, image processing, compression, crypto.',
        'Keeping a 60fps UI responsive while a long computation runs in the background.',
        'Off-main-thread data crunching for charts, search indexing, or diffing.',
        'Sharing one worker across tabs of the same origin via a <em>SharedWorker</em>.',
      ] },
      { t: 'warn', v: 'Messages are <em>copied</em>, not shared, so passing a huge object has real serialisation cost. For large binary buffers, <em>transfer</em> ownership with the second <code>postMessage</code> argument (<code>postMessage(buf, [buf])</code>) so the buffer moves instead of copying — but note it becomes unusable on the sending side afterwards. And always terminate workers you no longer need with <code>worker.terminate()</code>.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['service-worker', 'structured-clone', 'broadcast-channel', 'requestidlecallback'],
  },
  {
    term: 'Service Worker',
    slug: 'service-worker',
    aliases: ['serviceworker', 'sw'],
    categories: ['Web Platform', 'Network', 'Performance'],
    short: 'A network proxy worker that enables offline, caching, and push.',
    blocks: [
      { t: 'p', v: 'A <strong>Service Worker</strong> is a special worker that sits between your page and the network, acting as a programmable proxy. Once installed it can intercept outgoing requests, serve responses from a cache, and keep working even when no page is open — making it the foundation of offline-capable Progressive Web Apps.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'You register a service worker once; the browser installs it, runs an <code>install</code> and <code>activate</code> lifecycle, then keeps it around to handle <code>fetch</code> events for pages in its scope. In a <code>fetch</code> handler you call <code>event.respondWith(...)</code> to answer from the Cache API, the network, or a mix. The worker is event-driven and can be killed and revived freely, so it keeps no reliable in-memory state — it has no DOM, runs on its own thread, and requires HTTPS (or <code>localhost</code>).' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Register on the page, then serve a cache-first strategy in the worker.', v: `// page.js
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js');
}

// sw.js
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => {
      return cached || fetch(event.request); // cache-first, fall back to network
    })
  );
});` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Offline support and instant repeat loads via the Cache API.',
        'Custom network strategies — cache-first, network-first, stale-while-revalidate.',
        'Background sync — deferring failed requests until connectivity returns.',
        'Push notifications, delivered through the worker even with no tab open.',
      ] },
      { t: 'warn', v: 'Service workers update on their own lifecycle, not on refresh: a new worker installs but stays <em>waiting</em> until every controlled tab closes, so users can run stale code for a long time. Plan your update strategy (<code>skipWaiting</code> plus <code>clients.claim</code>, with care) and never cache responses so aggressively that you cannot ship a fix.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['web-workers', 'fetch-api', 'cookies', 'broadcast-channel'],
  },
  {
    term: 'requestAnimationFrame',
    slug: 'requestanimationframe',
    aliases: ['raf', 'animation frame'],
    categories: ['Web Platform', 'Performance'],
    short: 'Schedule a callback to run right before the browser’s next repaint.',
    blocks: [
      { t: 'p', v: '<strong><code>requestAnimationFrame</code></strong> (rAF) asks the browser to run a callback just before its next paint, in sync with the display’s refresh. It is the correct primitive for animation and any visual update: the work lands at exactly the right moment in the frame and pauses automatically when the tab is hidden.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'You schedule a callback with <code>requestAnimationFrame(cb)</code>; the browser invokes it once, before the next repaint, passing a high-resolution timestamp. To animate continuously you re-schedule from inside the callback, forming a loop that the browser paces to the refresh rate — typically 60fps, but higher on fast displays. Because it is driven by the rendering pipeline, callbacks stop firing when the page is not visible, saving battery and CPU.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A self-rescheduling loop that uses elapsed time, not a fixed step.', v: `let start;
function step(timestamp) {
  if (start === undefined) start = timestamp;
  const elapsed = timestamp - start;

  box.style.transform = 'translateX(' + Math.min(elapsed / 10, 200) + 'px)';

  if (elapsed < 2000) {
    requestAnimationFrame(step); // keep the loop going for ~2s
  }
}
requestAnimationFrame(step);` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'JavaScript-driven animations and physics/spring simulations.',
        'Batching DOM reads and writes into a single frame to avoid layout thrash.',
        'Throttling a high-frequency handler (scroll, pointermove) to one update per frame.',
        'Smoothly stepping a canvas or WebGL render loop.',
      ] },
      { t: 'warn', v: 'Always drive motion by the <em>timestamp</em> the callback receives, not by a fixed per-frame increment — refresh rates vary (60Hz, 120Hz, throttled background tabs), so a fixed step makes animations run at different speeds on different machines. And keep the callback short: it runs in the frame budget (~16ms at 60fps), so heavy work there drops frames.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['requestidlecallback', 'settimeout-vs-setinterval', 'queuemicrotask', 'web-workers'],
  },
  {
    term: 'requestIdleCallback',
    slug: 'requestidlecallback',
    aliases: ['ric', 'idle callback'],
    categories: ['Web Platform', 'Performance'],
    short: 'Run low-priority work during the browser’s idle time between frames.',
    blocks: [
      { t: 'p', v: '<strong><code>requestIdleCallback</code></strong> (rIC) schedules low-priority work to run when the browser is <em>idle</em> — after it has finished the frame’s rendering and has spare time before the next one. It is the cooperative way to do non-urgent background work without competing with user-facing updates.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'The callback receives a <code>deadline</code> object whose <code>timeRemaining()</code> tells you how many milliseconds of idle time are left in the current frame. You do a chunk of work while time remains, then re-schedule the rest. If the browser never goes idle, your callback could be starved — so you pass a <code>{ timeout }</code> option to guarantee it eventually runs, at which point <code>deadline.didTimeout</code> is true.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Drain a work queue in idle slices, yielding when time runs out.', v: `const tasks = buildTaskQueue();

function processQueue(deadline) {
  while ((deadline.timeRemaining() > 0 || deadline.didTimeout) && tasks.length) {
    runTask(tasks.shift()); // do one unit of work
  }
  if (tasks.length) {
    requestIdleCallback(processQueue, { timeout: 1000 }); // come back for more
  }
}

requestIdleCallback(processQueue, { timeout: 1000 });` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Sending non-urgent analytics or logging after the page is interactive.',
        'Pre-rendering or pre-fetching content the user is likely to need next.',
        'Lazily building expensive data structures (a search index) in the background.',
        'Cleaning up caches or doing housekeeping without stealing frame time.',
      ] },
      { t: 'warn', v: 'Never do visual/DOM-affecting work inside <code>requestIdleCallback</code> — by the time idle work runs, layout has been computed for the frame, and a mutation there forces an extra reflow. Use <code>requestAnimationFrame</code> for anything visual. Also respect the <code>deadline</code>: overrunning it pushes work into the next frame and causes the jank you were trying to avoid.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['requestanimationframe', 'settimeout-vs-setinterval', 'queuemicrotask', 'web-workers'],
  },
  {
    term: 'setTimeout vs setInterval',
    slug: 'settimeout-vs-setinterval',
    aliases: ['settimeout', 'setinterval', 'timers'],
    categories: ['JavaScript', 'Web Platform'],
    short: 'Two timer APIs: one-shot delay versus repeating interval.',
    blocks: [
      { t: 'p', v: '<code>setTimeout</code> schedules a callback to run <em>once</em> after a delay; <code>setInterval</code> schedules one to run <em>repeatedly</em> at a fixed interval. Both queue a <em>macrotask</em>, so the callback runs only after the current synchronous code and any pending microtasks finish — the delay is a minimum, not a guarantee.' },
      { t: 'h', v: 'How they differ' },
      { t: 'p', v: 'With <code>setInterval</code> the browser tries to fire every <code>N</code> ms regardless of how long the callback takes; if a callback runs long, ticks can bunch up or drift. A <em>self-rescheduling</em> <code>setTimeout</code> — scheduling the next run at the end of the current one — guarantees a full gap <em>between</em> runs and never overlaps, which is usually what you actually want for polling or animation-like loops.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `// One-shot
setTimeout(() => console.log('runs once after ~10ms'), 10);

// Repeating, but stop after 3 ticks
let count = 0;
const id = setInterval(() => {
  count += 1;
  console.log('tick', count);
  if (count === 3) clearInterval(id); // always clear to stop
}, 5);

// Self-rescheduling alternative guarantees a gap BETWEEN runs:
let n = 0;
(function loop() {
  if (n++ >= 2) return;
  setTimeout(loop, 5);
})();` },
      { t: 'h', v: 'Things worth knowing' },
      { t: 'ul', v: [
        'The delay is a <em>minimum</em> — a busy main thread can push the callback far past it.',
        'Nested timeouts are clamped to a 4ms floor after several levels per the HTML spec.',
        'Background tabs throttle timers heavily (often to once per second) to save power.',
        'Both return an id you must keep to cancel with <code>clearTimeout</code> / <code>clearInterval</code>.',
      ] },
      { t: 'warn', v: 'A long-running <code>setInterval</code> callback can overlap or stack up if it takes longer than the interval, and forgetting to <code>clearInterval</code> is a common leak — the callback (and everything it closes over) stays alive forever. Prefer a self-rescheduling <code>setTimeout</code> for polling, and always clear timers in cleanup.' },
    ],
    practice: [
      { mode: 'coding', id: 'setinterval', label: 'Implement setInterval with setTimeout' },
      { mode: 'output', label: 'Guess-the-output drills' },
    ],
    see: ['requestanimationframe', 'requestidlecallback', 'queuemicrotask', 'callback'],
  },
  {
    term: 'queueMicrotask',
    slug: 'queuemicrotask',
    aliases: ['microtask', 'queue microtask'],
    categories: ['JavaScript', 'Web Platform'],
    short: 'Schedule a callback to run at the end of the current task, before paint.',
    blocks: [
      { t: 'p', v: '<strong><code>queueMicrotask(fn)</code></strong> schedules a function to run as a <em>microtask</em>: after the current synchronous code finishes but before the next macrotask (a timer, an event) and before the browser paints. It is the explicit, intent-revealing way to defer work to "right after this, but still very soon".' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'When the call stack empties, the event loop drains the entire microtask queue before doing anything else. <code>queueMicrotask</code> adds to that same queue used by promise reactions and <code>await</code> continuations, so its callback runs ahead of any <code>setTimeout(0)</code>. Using it is clearer than the old <code>Promise.resolve().then(fn)</code> trick and avoids creating a throwaway promise.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `console.log('1: sync');

setTimeout(() => console.log('4: macrotask'), 0);

queueMicrotask(() => console.log('3: microtask'));

Promise.resolve().then(() => console.log('3b: also a microtask'));

console.log('2: sync');

// Order: 1, 2, then both microtasks (3, 3b), then 4 — the timer comes last.` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Deferring a callback until the current synchronous work completes, without yielding to rendering.',
        'Batching state changes so observers see a single consistent update at the end of the tick.',
        'Ensuring a callback always runs asynchronously, even on a code path that might otherwise be synchronous (avoiding the "sometimes sync, sometimes async" footgun).',
        'Library internals that need to flush work after the current call but before any I/O.',
      ] },
      { t: 'warn', v: 'A microtask that keeps queuing more microtasks will starve macrotasks and rendering — the browser cannot paint or fire a timer until the queue is empty, so an unbounded microtask chain hangs the page just like an infinite loop. When you actually want to yield to the browser (let it paint), use a macrotask such as <code>setTimeout</code>.' },
    ],
    practice: [{ mode: 'output', label: 'Guess-the-output drills' }],
    see: ['settimeout-vs-setinterval', 'requestanimationframe', 'promise-combinators', 'async-iterator'],
  },
  {
    term: 'structuredClone',
    slug: 'structured-clone',
    aliases: ['structured clone', 'structured clone algorithm'],
    categories: ['JavaScript', 'Web Platform'],
    short: 'A built-in that deep-copies values, including cycles and many built-ins.',
    blocks: [
      { t: 'p', v: '<strong><code>structuredClone(value)</code></strong> is the platform’s built-in deep-copy function. It recursively duplicates a value so the copy shares no references with the original, and unlike the old <code>JSON</code> trick it handles circular references, <code>Map</code>, <code>Set</code>, <code>Date</code>, typed arrays, and more.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'It runs the <em>structured clone algorithm</em> — the same serialisation the platform uses when posting messages to a worker or storing data in IndexedDB. It walks the object graph, tracks objects it has already seen (so cycles are preserved rather than causing infinite recursion), and reconstructs supported types faithfully. The result is a completely independent copy.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `const original = {
  date: new Date(0),
  set: new Set([1, 2]),
  nested: { count: 1 },
};
original.self = original; // circular reference

const copy = structuredClone(original);
copy.nested.count = 99;

console.log(original.nested.count);          // 1 — original untouched
console.log(copy.set instanceof Set);        // true — Set is preserved
console.log(copy.self === copy);             // true — cycle preserved
console.log(original.nested === copy.nested); // false — not shared` },
      { t: 'h', v: 'What it does and does not handle' },
      { t: 'ul', v: [
        'Clones: plain objects, arrays, <code>Date</code>, <code>RegExp</code>, <code>Map</code>, <code>Set</code>, <code>ArrayBuffer</code>, typed arrays, <code>Blob</code>, and circular references.',
        'Throws on: functions, DOM nodes, and other non-serialisable values (a <code>DataCloneError</code>).',
        'Drops: the prototype chain (the clone is a plain object) and property descriptors/getters.',
        'Ignores: symbol-keyed properties are not copied.',
      ] },
      { t: 'warn', v: 'It is not a drop-in for every clone: class instances come back as plain objects (methods and prototype lost), and any function-valued property throws. When you need methods or behaviour preserved, reconstruct the instance yourself or use a class-aware copy. For JSON-safe data with no cycles, it is still the simplest correct choice.' },
    ],
    practice: [
      { mode: 'coding', id: 'deepclone', label: 'Implement deep clone' },
      { mode: 'output', label: 'Guess-the-output drills' },
    ],
    see: ['deep-clone', 'json-methods', 'web-workers', 'indexeddb'],
  },
  {
    term: 'Fetch API',
    slug: 'fetch-api',
    aliases: ['fetch', 'window.fetch'],
    categories: ['Web Platform', 'Network'],
    short: 'The promise-based browser API for making HTTP requests.',
    blocks: [
      { t: 'p', v: 'The <strong>Fetch API</strong> is the modern, promise-based way to make HTTP requests in the browser. <code>fetch(url)</code> returns a promise for a <code>Response</code> object, which you then read as JSON, text, a blob, or a stream. It replaced <code>XMLHttpRequest</code> with a cleaner, composable interface.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'The returned promise resolves as soon as the response <em>headers</em> arrive — the body is read separately and lazily via methods like <code>res.json()</code> (each itself returning a promise). Crucially, the promise only <em>rejects</em> on a network failure, not on an HTTP error status: a 404 or 500 still resolves successfully, so you must check <code>res.ok</code> yourself. You configure method, headers, body, credentials, and an <code>AbortSignal</code> through the second options argument.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Always check res.ok; fetch only rejects on network failure.', v: `async function getJson(url) {
  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(5000), // abort after 5s
  });
  if (!res.ok) {
    throw new Error('HTTP ' + res.status); // 404/500 do NOT reject on their own
  }
  return res.json(); // returns a promise for the parsed body
}

getJson('/api/user').then((user) => console.log(user));` },
      { t: 'h', v: 'Things to get right' },
      { t: 'ul', v: [
        'Check <code>res.ok</code> (or <code>res.status</code>) — error statuses resolve, they do not reject.',
        'The body can be read <em>once</em>; clone with <code>res.clone()</code> if you need it twice.',
        'Set <code>credentials: \'include\'</code> to send cookies cross-origin (subject to CORS).',
        'Pass a <code>signal</code> to cancel, and reach for <code>AbortSignal.timeout</code> for deadlines.',
      ] },
      { t: 'warn', v: 'The most common bug is treating <code>fetch</code> like a status-aware client: forgetting the <code>res.ok</code> check means a 500 sails through as success and your code happily parses an error page as data. Also remember <code>fetch</code> follows redirects and applies CORS rules — a cross-origin request without the right server headers fails opaquely.' },
    ],
    practice: [
      { mode: 'coding', id: 'retrypromise', label: 'Retry a failing promise' },
      { mode: 'coding', id: 'promisetimeout', label: 'Add a timeout to a promise' },
    ],
    see: ['abort-signal', 'json-methods', 'cookies', 'server-sent-events'],
  },
  {
    term: 'JSON.parse & stringify',
    slug: 'json-methods',
    aliases: ['json.parse', 'json.stringify', 'json'],
    categories: ['JavaScript'],
    short: 'Convert between JS values and JSON text for storage and transport.',
    blocks: [
      { t: 'p', v: '<code>JSON.stringify</code> serialises a JavaScript value to a JSON string; <code>JSON.parse</code> does the reverse. They are the workhorses of persisting and transmitting data — saving to storage, sending a request body, reading an API response — but the conversion is lossy in ways worth knowing.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: '<code>stringify</code> walks the value and emits JSON, with two extra parameters: a <em>replacer</em> (a function or an allow-list array to filter/transform keys) and a <em>space</em> argument for pretty-printing. <code>parse</code> takes an optional <em>reviver</em> function to transform values as they are parsed (for example, turning ISO date strings back into <code>Date</code> objects). If an object has a <code>toJSON()</code> method, <code>stringify</code> calls it first.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `const value = {
  name: 'Ada',
  when: new Date(0),       // becomes an ISO string
  skip: undefined,         // dropped entirely
  fn: () => {},            // dropped entirely
  big: 3,
};

const json = JSON.stringify(value, null, 2); // pretty-printed, 2-space indent
console.log(json);

const back = JSON.parse(json);
console.log(typeof back.when);  // 'string' — NOT a Date anymore
console.log('skip' in back);    // false — undefined/functions were dropped` },
      { t: 'h', v: 'What gets lost or changed' },
      { t: 'ul', v: [
        '<code>undefined</code>, functions, and symbols are dropped from objects (or become <code>null</code> in arrays).',
        '<code>Date</code> becomes an ISO string; <code>Map</code>/<code>Set</code> become empty <code>{}</code>.',
        '<code>NaN</code> and <code>Infinity</code> serialise to <code>null</code>.',
        '<code>BigInt</code> throws; circular references throw a <code>TypeError</code>.',
      ] },
      { t: 'warn', v: 'Because of these losses, <code>JSON.parse(JSON.stringify(obj))</code> is a poor deep-clone: it silently corrupts dates, drops keys, and throws on cycles — use <code>structuredClone</code> instead. And always wrap <code>JSON.parse</code> of untrusted input in <code>try/catch</code>, since malformed JSON throws a <code>SyntaxError</code>.' },
    ],
    practice: [
      { mode: 'coding', id: 'flattenobject', label: 'Flatten a nested object' },
      { mode: 'output', label: 'Guess-the-output drills' },
    ],
    see: ['structured-clone', 'deep-clone', 'localstorage-sessionstorage', 'fetch-api'],
  },
  {
    term: 'localStorage & sessionStorage',
    slug: 'localstorage-sessionstorage',
    aliases: ['localstorage', 'sessionstorage', 'web storage'],
    categories: ['Web Platform'],
    short: 'Synchronous key-value string storage scoped to an origin.',
    blocks: [
      { t: 'p', v: 'The <strong>Web Storage</strong> APIs — <code>localStorage</code> and <code>sessionStorage</code> — give each origin a simple synchronous key-value store. Both hold <em>strings only</em>, expose the same <code>getItem</code>/<code>setItem</code>/<code>removeItem</code>/<code>clear</code> interface, and differ mainly in lifetime.' },
      { t: 'h', v: 'How they differ' },
      { t: 'p', v: '<code>localStorage</code> persists indefinitely — it survives reloads and browser restarts until explicitly cleared. <code>sessionStorage</code> is scoped to the tab and cleared when that tab closes. Both are partitioned by origin, capped at roughly 5MB, and — importantly — <em>synchronous</em>, so every read and write blocks the main thread. Because values are strings, structured data must be serialised with <code>JSON.stringify</code> on the way in and parsed on the way out.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Serialise objects in and out; guard the parse.', v: `function saveSettings(settings) {
  localStorage.setItem('settings', JSON.stringify(settings)); // strings only
}

function loadSettings() {
  const raw = localStorage.getItem('settings'); // null if missing
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return {}; // corrupt value — fail safe
  }
}

// sessionStorage has the identical API but is wiped when the tab closes.` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Persisting UI preferences — theme, language, collapsed panels.',
        'Caching small, non-sensitive responses to speed up repeat loads.',
        'Carrying state across a single tab’s navigation with <code>sessionStorage</code>.',
        'Coordinating tabs via the <code>storage</code> event, which fires in <em>other</em> tabs on write.',
      ] },
      { t: 'warn', v: 'Never store secrets (tokens, personal data) here — any script on the origin can read it, making it a prime XSS target, and it is sent nowhere automatically the way a cookie is. Watch the synchronous cost too: large reads/writes block rendering, and a full quota throws a <code>QuotaExceededError</code> you should handle. For larger or structured data, use IndexedDB.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['cookies', 'indexeddb', 'json-methods', 'broadcast-channel'],
  },
  {
    term: 'IndexedDB',
    slug: 'indexeddb',
    aliases: ['idb', 'indexed db'],
    categories: ['Web Platform', 'Performance'],
    short: 'A large, asynchronous, transactional in-browser database.',
    blocks: [
      { t: 'p', v: '<strong>IndexedDB</strong> is the browser’s built-in database for storing significant amounts of structured data on the client. Unlike Web Storage it is <em>asynchronous</em>, <em>transactional</em>, can hold far more data, and stores real JavaScript values (via the structured clone algorithm) rather than only strings.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A database contains <em>object stores</em> (like tables), each holding key-value records and optional <em>indexes</em> for querying by field. All reads and writes happen inside a <em>transaction</em> against one or more stores, scoped as read-only or read-write, which gives you atomicity. The native API is event-based and verbose — every operation is a request with <code>onsuccess</code>/<code>onerror</code> handlers — so most teams wrap it in a small promise-based helper or a library like <code>idb</code>.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Open a DB, create a store on upgrade, write inside a transaction.', v: `const open = indexedDB.open('app', 1);

open.onupgradeneeded = (e) => {
  const db = e.target.result;
  db.createObjectStore('users', { keyPath: 'id' }); // schema lives in upgrade
};

open.onsuccess = (e) => {
  const db = e.target.result;
  const tx = db.transaction('users', 'readwrite');
  tx.objectStore('users').put({ id: 1, name: 'Ada' });
  tx.oncomplete = () => console.log('saved');
};` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Offline-first apps caching large datasets for use without a network.',
        'Storing user-generated content (drafts, documents, media blobs) client-side.',
        'A local cache layer behind a service worker for instant data access.',
        'Queuing actions while offline to sync when connectivity returns.',
      ] },
      { t: 'warn', v: 'The raw API is notoriously awkward — nested requests, event handlers, and a <code>versionchange</code> upgrade flow you must get right or migrations break. Reach for a thin promise wrapper. Also remember storage is best-effort: browsers can <em>evict</em> data under storage pressure unless you request persistent storage, so treat it as a cache, not a source of truth.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['localstorage-sessionstorage', 'structured-clone', 'service-worker', 'cookies'],
  },
  {
    term: 'Cookies',
    slug: 'cookies',
    aliases: ['cookie', 'http cookie'],
    categories: ['Web Platform', 'Network', 'Security'],
    short: 'Small key-value strings sent automatically with matching requests.',
    blocks: [
      { t: 'p', v: 'A <strong>cookie</strong> is a small piece of data the browser stores per origin and attaches automatically to outgoing requests that match its domain and path. Cookies predate the storage APIs and remain the standard mechanism for session management, because — unlike <code>localStorage</code> — they travel with every request.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A server sets a cookie with a <code>Set-Cookie</code> response header (or JavaScript writes one via <code>document.cookie</code>). The browser then includes matching cookies in the <code>Cookie</code> request header on subsequent requests. Attributes control behaviour: <code>Expires</code>/<code>Max-Age</code> set lifetime, <code>Domain</code>/<code>Path</code> set scope, <code>Secure</code> restricts to HTTPS, <code>HttpOnly</code> hides it from JavaScript, and <code>SameSite</code> controls whether it is sent on cross-site requests.' },
      { t: 'h', v: 'The security attributes' },
      { t: 'code', caption: 'A hardened session cookie set by the server.', v: `// Set-Cookie response header from the server:
// session=abc123; HttpOnly; Secure; SameSite=Strict; Max-Age=3600; Path=/

// HttpOnly  -> not readable via document.cookie (mitigates XSS theft)
// Secure    -> only sent over HTTPS
// SameSite  -> Strict/Lax/None controls cross-site sending (CSRF defense)
// Max-Age   -> lifetime in seconds; without it, a session cookie

// JavaScript can only see non-HttpOnly cookies:
console.log(document.cookie); // 'theme=dark' (session cookie is hidden)` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Authentication — a session id or token the server reads on each request.',
        'Server-side personalisation that needs to act before the page renders.',
        'CSRF tokens and other server-coordinated state.',
        'Small flags the backend needs on every request (locale, consent).',
      ] },
      { t: 'warn', v: 'Cookies ride on <em>every</em> matching request, so large or numerous cookies add overhead to all traffic — keep them small and store bulk data elsewhere. For auth, set <code>HttpOnly</code>, <code>Secure</code>, and <code>SameSite</code>: omitting <code>HttpOnly</code> exposes the token to XSS, and a missing <code>SameSite</code> leaves you open to CSRF. Never put secrets in a readable cookie.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['localstorage-sessionstorage', 'fetch-api', 'service-worker', 'indexeddb'],
  },
  {
    term: 'WebSocket',
    slug: 'websocket',
    aliases: ['websockets', 'ws'],
    categories: ['Web Platform', 'Network'],
    short: 'A persistent, full-duplex connection for real-time two-way messaging.',
    blocks: [
      { t: 'p', v: 'A <strong>WebSocket</strong> is a persistent, full-duplex connection between browser and server over a single TCP connection. Once established, either side can push messages at any time with very low overhead — making it the right tool for real-time, bidirectional communication that HTTP request/response cannot express cleanly.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'The connection starts as an HTTP request with an <code>Upgrade</code> header; if the server agrees, the protocol switches from HTTP to the WebSocket protocol (<code>ws://</code> or the encrypted <code>wss://</code>) and the connection stays open. After that, both sides exchange discrete <em>messages</em> (text or binary) framed by the protocol. In the browser you interact through four events: <code>open</code>, <code>message</code>, <code>error</code>, and <code>close</code>.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'The four lifecycle events of a browser WebSocket.', v: `const socket = new WebSocket('wss://example.com/feed');

socket.addEventListener('open', () => {
  socket.send(JSON.stringify({ type: 'subscribe', channel: 'prices' }));
});

socket.addEventListener('message', (event) => {
  const data = JSON.parse(event.data); // server pushed a message
  console.log('update', data);
});

socket.addEventListener('close', () => {
  // connection dropped — reconnect with backoff here
});` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Chat and presence — messages flowing in both directions instantly.',
        'Live dashboards, prices, scores, and collaborative editing.',
        'Multiplayer games and any low-latency interactive experience.',
        'Server-initiated push where polling would be too slow or wasteful.',
      ] },
      { t: 'warn', v: 'WebSockets do not reconnect themselves — when the connection drops (and it will), you must detect <code>close</code> and reconnect with exponential backoff, then re-subscribe to whatever state you had. If you only need <em>server-to-client</em> updates, Server-Sent Events are simpler and reconnect automatically; reach for WebSockets only when you genuinely need the client to push too.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['server-sent-events', 'fetch-api', 'broadcast-channel', 'abort-signal'],
  },
  {
    term: 'Server-Sent Events',
    slug: 'server-sent-events',
    aliases: ['sse', 'eventsource'],
    categories: ['Web Platform', 'Network'],
    short: 'A one-way stream of server-pushed events over a single HTTP connection.',
    blocks: [
      { t: 'p', v: '<strong>Server-Sent Events</strong> (SSE) is a standard for a server to push a stream of updates to the browser over a single long-lived HTTP connection. You consume it through the <code>EventSource</code> API. Unlike WebSockets it is <em>one-way</em> (server to client only), but it is simpler, runs over plain HTTP, and reconnects automatically.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'The browser opens an <code>EventSource</code> to a URL; the server responds with the <code>text/event-stream</code> content type and keeps the connection open, writing events in a simple text format (<code>data:</code> lines, optional <code>event:</code> and <code>id:</code> fields). The browser parses each event and fires a <code>message</code> (or named) event. If the connection drops, <code>EventSource</code> reconnects on its own and can resume from the last event id it received.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'EventSource handles parsing and auto-reconnect for you.', v: `const source = new EventSource('/api/updates');

source.addEventListener('message', (event) => {
  console.log('default event:', event.data); // a "data:" line from the server
});

source.addEventListener('price', (event) => {
  console.log('named event:', JSON.parse(event.data)); // server sent event: price
});

source.addEventListener('error', () => {
  // EventSource will automatically try to reconnect
});` },
      { t: 'h', v: 'SSE versus WebSocket' },
      { t: 'ul', v: [
        'Direction — SSE is server-to-client only; WebSocket is full-duplex.',
        'Transport — SSE is plain HTTP (works with existing infra); WebSocket upgrades the protocol.',
        'Reconnection — SSE reconnects and resumes automatically; WebSocket you wire yourself.',
        'Data — SSE is UTF-8 text only; WebSocket carries text or binary.',
      ] },
      { t: 'warn', v: 'Over HTTP/1.1, browsers cap connections per origin (around six), and each open <code>EventSource</code> consumes one — many tabs or streams can exhaust the limit and stall other requests; HTTP/2 multiplexing largely fixes this. Also note SSE only sends text and cannot push from client to server, so anything bidirectional or binary belongs on a WebSocket.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['websocket', 'fetch-api', 'broadcast-channel', 'service-worker'],
  },
  {
    term: 'BroadcastChannel',
    slug: 'broadcast-channel',
    aliases: ['broadcast channel'],
    categories: ['Web Platform'],
    short: 'A simple bus for messaging between tabs and workers of one origin.',
    blocks: [
      { t: 'p', v: 'The <strong>BroadcastChannel</strong> API is a lightweight message bus that lets browsing contexts of the same origin — tabs, windows, iframes, and workers — talk to one another by name. Any context that opens a channel with the same name can post messages that all the others receive.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'You create a channel with <code>new BroadcastChannel(name)</code>. Calling <code>channel.postMessage(data)</code> delivers the (structured-cloned) data to the <code>message</code> handler of every <em>other</em> context subscribed to the same channel name on that origin — the sender does not receive its own message. There is no server involved; it is purely same-origin, in-browser communication, and you close a channel with <code>channel.close()</code>.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'One tab broadcasts a logout; every other tab reacts.', v: `const channel = new BroadcastChannel('auth');

// In the tab where the user logs out:
channel.postMessage({ type: 'logout' });

// In every OTHER tab on this origin:
channel.addEventListener('message', (event) => {
  if (event.data.type === 'logout') {
    redirectToLogin(); // keep all tabs in sync
  }
});

// channel.close(); // when this context no longer needs it` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Syncing auth state — log out in one tab, log out everywhere.',
        'Keeping a cache or store consistent across tabs after a write.',
        'Notifying other tabs that fresh data is available to re-fetch.',
        'Coordinating which tab "owns" a shared resource (a single WebSocket).',
      ] },
      { t: 'warn', v: 'It is strictly <em>same-origin</em> and offers no delivery guarantees — a tab that is not open or not yet subscribed simply misses the message, so it is for coordination, not durable messaging. For state that must survive reloads, pair it with <code>localStorage</code> (whose <code>storage</code> event is an older, more limited alternative for the same job).' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['localstorage-sessionstorage', 'service-worker', 'web-workers', 'websocket'],
  },
  {
    term: 'AbortSignal',
    slug: 'abort-signal',
    aliases: ['abort signal', 'signal'],
    categories: ['JavaScript', 'Web Platform', 'Network'],
    short: 'The read-only object APIs watch to know when to cancel.',
    blocks: [
      { t: 'p', v: 'An <strong>AbortSignal</strong> is the read-only object that cancellable APIs observe. Where an <code>AbortController</code> is the <em>trigger</em>, the signal is what you actually hand to <code>fetch</code>, <code>addEventListener</code>, or your own async code so it can tell when cancellation is requested. Modern static methods even let you build signals without a controller at all.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A signal exposes a boolean <code>aborted</code>, a <code>reason</code>, and an <code>abort</code> event you can listen for; you can also call <code>signal.throwIfAborted()</code> to bail early. The signal is <em>one-shot</em> — once aborted it stays aborted. Two static factories produce signals directly: <code>AbortSignal.timeout(ms)</code> returns a signal that aborts itself after a delay, and <code>AbortSignal.any([...])</code> returns a signal that aborts when <em>any</em> of its inputs does, which is how you combine a timeout with a user-cancel.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `// Combine a manual cancel with an automatic timeout
const controller = new AbortController();
const combined = AbortSignal.any([
  controller.signal,
  AbortSignal.timeout(50), // aborts after 50ms on its own
]);

combined.addEventListener('abort', () => {
  console.log('aborted, reason:', combined.reason && combined.reason.name);
});

console.log('aborted now?', combined.aborted); // false
controller.abort(new DOMException('user cancelled', 'AbortError')); // fires the event
console.log('aborted now?', combined.aborted); // true` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Pass <code>signal</code> to <code>fetch</code> to cancel an in-flight request.',
        'Pass <code>{ signal }</code> to <code>addEventListener</code> to auto-remove the listener on abort.',
        '<code>AbortSignal.timeout(ms)</code> for a one-line request deadline.',
        '<code>AbortSignal.any([...])</code> to merge several cancellation sources into one.',
      ] },
      { t: 'warn', v: 'A signal is one-shot and cannot be reset — reusing an already-aborted signal makes the next operation fail instantly with an <code>AbortError</code>, so derive a fresh signal per operation. And when you write your own cancellable code, actually <em>observe</em> the signal (check <code>aborted</code> or listen for <code>abort</code>); passing it through without checking does nothing.' },
    ],
    practice: [
      { mode: 'coding', id: 'cancellable', label: 'Build a cancellable async task' },
      { mode: 'coding', id: 'promisetimeout', label: 'Add a timeout to a promise' },
    ],
    see: ['abortcontroller', 'fetch-api', 'promise-combinators', 'error-handling'],
  },
  {
    term: 'Error handling',
    slug: 'error-handling',
    aliases: ['errors', 'exception handling'],
    categories: ['JavaScript', 'Patterns'],
    short: 'Strategies for catching, propagating, and surfacing failures cleanly.',
    blocks: [
      { t: 'p', v: '<strong>Error handling</strong> is the discipline of detecting failures and responding deliberately rather than letting them crash or silently corrupt your program. In JavaScript that means understanding how errors propagate through synchronous calls, promises, and <code>async/await</code>, and where each kind can be caught.' },
      { t: 'h', v: 'How errors propagate' },
      { t: 'p', v: 'A thrown error unwinds the call stack until it meets a <code>try/catch</code>, or becomes an uncaught error if none exists. Promises mirror this: a rejection flows down the chain until a <code>.catch</code> handles it. With <code>async/await</code> the two models unify — an awaited rejection <em>throws</em>, so a normal <code>try/catch</code> handles async failures the same way as synchronous ones. The pieces that do <em>not</em> propagate to your surrounding code are async callbacks (a throw inside a <code>setTimeout</code> callback escapes to the global handler) and ignored promise rejections.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError'; // custom type for targeted handling
  }
}

function parseAge(input) {
  const n = Number(input);
  if (Number.isNaN(n)) throw new ValidationError('not a number');
  return n;
}

try {
  parseAge('abc');
} catch (err) {
  if (err instanceof ValidationError) {
    console.log('handled:', err.name, '-', err.message);
  } else {
    throw err; // re-throw anything we did not expect
  }
}` },
      { t: 'h', v: 'Principles that hold up' },
      { t: 'ul', v: [
        'Catch where you can <em>act</em> — recover, retry, or add context — not everywhere.',
        'Use custom <code>Error</code> subclasses so callers can branch on error <em>type</em>, not message strings.',
        'Never swallow errors silently; an empty <code>catch</code> hides real bugs.',
        'Preserve the cause when wrapping — <code>new Error(msg, { cause })</code> keeps the chain.',
      ] },
      { t: 'warn', v: 'Two failure modes dominate: <em>over-catching</em> (a broad <code>catch</code> that swallows unrelated errors and masks bugs) and <em>under-handling</em> async errors (an unawaited promise or a throw inside a timer escapes your <code>try/catch</code> entirely and becomes an unhandled rejection). Always attach a <code>.catch</code> or <code>await</code> inside <code>try/catch</code>, and re-throw what you cannot handle.' },
    ],
    practice: [
      { mode: 'coding', id: 'retrypromise', label: 'Retry a failing promise' },
      { mode: 'output', label: 'Guess-the-output drills' },
    ],
    see: ['try-catch-finally', 'promise-combinators', 'async-await', 'callback'],
  },
  {
    term: 'try/catch/finally',
    slug: 'try-catch-finally',
    aliases: ['try catch', 'try-catch', 'finally'],
    categories: ['JavaScript'],
    short: 'The statement for catching thrown errors and running cleanup code.',
    blocks: [
      { t: 'p', v: 'The <strong><code>try/catch/finally</code></strong> statement is JavaScript’s mechanism for handling thrown errors. Code in the <code>try</code> block runs normally; if it throws, control jumps to <code>catch</code> with the error; and <code>finally</code>, if present, runs afterward no matter what — success, failure, or even an early <code>return</code>.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Only <code>try</code> is required alongside at least one of <code>catch</code> or <code>finally</code>. The <code>catch</code> binding is optional — <code>catch {}</code> with no parameter is valid when you do not need the error. The key guarantee is <code>finally</code>: it always executes, which makes it the right place for cleanup (closing resources, clearing flags) that must happen on every path. It runs even if the <code>try</code> or <code>catch</code> block returns or throws.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `function withResource() {
  let acquired = false;
  try {
    acquired = true;
    console.log('using the resource');
    throw new Error('boom'); // simulate a failure mid-use
  } catch (err) {
    console.log('caught:', err.message);
    return 'recovered'; // even with a return here...
  } finally {
    if (acquired) console.log('cleanup runs no matter what'); // ...this still runs
  }
}

console.log('result:', withResource());
// using the resource / caught: boom / cleanup runs no matter what / result: recovered` },
      { t: 'h', v: 'Subtleties worth knowing' },
      { t: 'ul', v: [
        '<code>finally</code> runs even when <code>try</code> or <code>catch</code> executes a <code>return</code> — it runs before the function actually returns.',
        'A <code>return</code> (or <code>throw</code>) inside <code>finally</code> <em>overrides</em> any return/throw from the other blocks — usually a bug.',
        'It only catches <em>synchronous</em> throws in its block; to catch an async failure, <code>await</code> inside the <code>try</code>.',
        '<code>catch {}</code> without a binding is valid when the error object is not needed.',
      ] },
      { t: 'warn', v: 'Returning or throwing from inside <code>finally</code> silently discards whatever the <code>try</code>/<code>catch</code> was about to return or throw — a real error can vanish. Keep <code>finally</code> to side-effect-free cleanup. And remember a plain <code>try/catch</code> does <em>not</em> catch a rejection from an un-awaited promise; you must <code>await</code> it inside the <code>try</code>.' },
    ],
    practice: [{ mode: 'output', label: 'Guess-the-output drills' }],
    see: ['error-handling', 'async-await', 'promise-combinators', 'callback-hell'],
  },
];
