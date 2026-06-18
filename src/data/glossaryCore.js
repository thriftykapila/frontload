// Core glossary — JavaScript, async, and pattern terms for senior frontend
// interview prep. Each entry is its own indexable page: a short one-line
// definition (used in the index list and as the SEO meta description), a body
// of authored blocks, optional deep-links into the practice drills, and a few
// related-term cross-links. All prose is original and cross-checked against the
// documented behaviour of JavaScript per MDN / ECMAScript; no text is
// reproduced from any source.
//
// Block vocab (shared with aiQuestions.js):
//   { t:'p'|'h'|'ul'|'ol'|'note'|'warn', v }   prose ('p'/list items may carry authored inline HTML; escape a bare < as &lt;)
//   { t:'code', v, caption? }                   static, highlighted code
//   { t:'code', run:true, v, caption? }         editable + runnable snippet (plain JS Web Worker, console captured)
//
// Entry shape:
//   { term, slug, aliases?, categories[1..3], short, blocks[], practice[0..3], see[3..5] }

export const glossaryCore = [
  {
    term: 'Closure',
    slug: 'closure',
    aliases: ['closures', 'lexical scope'],
    categories: ['JavaScript', 'Patterns'],
    short: 'A function bundled with the variables from where it was defined.',
    blocks: [
      { t: 'p', v: 'A <strong>closure</strong> is the pairing of a function with the lexical environment it was created in. Even after the outer function has returned, the inner function still reads and writes the outer variables it referenced — they are kept alive because the closure holds a reference to them.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Scope in JavaScript is <em>lexical</em>: a function resolves a free variable by looking outward through the scopes that physically enclosed it in the source, not through whoever called it. When you return an inner function, you return that captured environment with it. The variables are not copied — the closure keeps a live link, so the latest value is what you see.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `function makeCounter() {
  let count = 0;               // captured by the returned function
  return function () {
    count += 1;                // reads and mutates the captured binding
    return count;
  };
}

const a = makeCounter();
const b = makeCounter();
console.log(a()); // 1
console.log(a()); // 2
console.log(b()); // 1 — b has its own count, not shared with a` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Data privacy — expose methods that close over variables no caller can reach directly (the module pattern).',
        'Factory functions that bake in configuration: a logger pre-bound to a prefix, a fetcher pre-bound to a base URL.',
        'Stateful helpers like <code>debounce</code>, <code>throttle</code>, <code>once</code>, and memo caches all keep their state in a closure.',
        'Event handlers and callbacks that need to remember the context they were set up in.',
      ] },
      { t: 'warn', v: 'The classic <code>var</code>-in-a-loop bug is a closure bug: every iteration shares the <em>same</em> function-scoped <code>var</code>, so all the deferred callbacks read its final value. Use <code>let</code> (a fresh binding per iteration) or an IIFE to capture the value you actually meant.' },
    ],
    practice: [
      { mode: 'coding', id: 'debounce', label: 'Implement debounce (uses a closure)' },
      { mode: 'output', label: 'Guess-the-output drills' },
    ],
    see: ['hoisting', 'higher-order-function', 'memoization', 'garbage-collection'],
  },
  {
    term: 'Hoisting',
    slug: 'hoisting',
    aliases: ['hoist'],
    categories: ['JavaScript'],
    short: 'Declarations are processed before code runs, so names exist early.',
    blocks: [
      { t: 'p', v: '<strong>Hoisting</strong> describes how declarations are registered in their scope before any code in that scope executes. The name exists from the top of the scope; what differs by declaration kind is whether you can <em>use</em> it before its line, and what value it holds if you do.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'There is no literal "moving code to the top" — the engine binds declared names when it enters a scope. A <code>function</code> declaration is hoisted with its full body, so you can call it above its definition. A <code>var</code> is hoisted but initialised to <code>undefined</code> until its assignment runs. <code>let</code> and <code>const</code> are hoisted too, but stay unreadable until their declaration — the <em>temporal dead zone</em>.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `console.log(greet());   // "hi" — function declaration is hoisted with its body
function greet() { return 'hi'; }

console.log(x);         // undefined — var x is hoisted, assignment is not
var x = 5;

try {
  console.log(y);       // ReferenceError — y is in the temporal dead zone
  let y = 5;
} catch (e) {
  console.log(e.constructor.name); // "ReferenceError"
}` },
      { t: 'h', v: 'What is hoisted, and how' },
      { t: 'ul', v: [
        '<code>function</code> declarations — name and body, fully usable before the line.',
        '<code>var</code> — name only, initialised to <code>undefined</code> until the assignment executes.',
        '<code>let</code> / <code>const</code> / <code>class</code> — name is bound but in the temporal dead zone until its declaration; reading early throws.',
        'Function <em>expressions</em> and arrow functions follow their assignment target — <code>const fn = () =&gt; {}</code> is not callable before its line.',
      ] },
      { t: 'warn', v: 'Relying on <code>var</code> hoisting (reading a variable before assigning it) is almost always a latent bug rather than a feature. Declare with <code>const</code>/<code>let</code> at first use and the temporal dead zone turns these silent <code>undefined</code> reads into loud, early errors.' },
    ],
    practice: [{ mode: 'output', label: 'Guess-the-output drills' }],
    see: ['temporal-dead-zone', 'closure', 'this-binding', 'prototype-chain'],
  },
  {
    term: 'Temporal Dead Zone',
    slug: 'temporal-dead-zone',
    aliases: ['tdz'],
    categories: ['JavaScript'],
    short: 'The gap where a let/const name exists but cannot yet be read.',
    blocks: [
      { t: 'p', v: 'The <strong>temporal dead zone</strong> (TDZ) is the span between entering a scope and reaching the line that declares a <code>let</code> or <code>const</code>. The binding exists throughout that span, but touching it — reading or writing — throws a <code>ReferenceError</code>.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: '<code>let</code> and <code>const</code> are hoisted to the top of their block like <code>var</code>, but they are <em>not</em> initialised to <code>undefined</code>. The engine marks them uninitialised; only when control reaches the declaration does the binding become readable. Until then any access is a TDZ error. This is what makes block-scoped declarations catch use-before-declaration as a hard error instead of a silent <code>undefined</code>.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `function readEarly() {
  // TDZ for \`total\` starts at the top of the function
  console.log(total); // throws — accessed before initialization
  const total = 42;
  return total;
}

try {
  readEarly();
} catch (e) {
  console.log(e.constructor.name); // "ReferenceError"
  console.log('typeof on a real undeclared name is safe:', typeof undeclared); // "undefined"
}` },
      { t: 'h', v: 'Why it exists' },
      { t: 'ul', v: [
        'It makes <code>const</code> coherent — a constant can never be observed before it has its one and only value.',
        'It turns accidental use-before-declaration into an immediate, located error instead of a confusing <code>undefined</code>.',
        'It removes a whole class of ordering bugs that <code>var</code> hoisting quietly permitted.',
      ] },
      { t: 'warn', v: 'A default parameter that references a <em>later</em> parameter hits the TDZ: <code>function f(a = b, b) {}</code> throws when called with one argument, because <code>b</code> is still uninitialised when <code>a</code>’s default evaluates. Order defaults so each only depends on earlier ones.' },
    ],
    practice: [{ mode: 'output', label: 'Guess-the-output drills' }],
    see: ['hoisting', 'closure', 'this-binding'],
  },
  {
    term: 'this binding',
    slug: 'this-binding',
    aliases: ['this', 'this keyword'],
    categories: ['JavaScript'],
    short: 'What `this` points to is decided by how a function is called.',
    blocks: [
      { t: 'p', v: '<code>this</code> is a binding that an ordinary function receives <em>at call time</em>, determined by <strong>how</strong> the function is called rather than where it was defined. Get the call-site rules straight and the lifelong confusion around <code>this</code> mostly evaporates.' },
      { t: 'h', v: 'The four call-site rules' },
      { t: 'ol', v: [
        '<strong>new</strong> binding — <code>new Foo()</code> creates a fresh object and binds <code>this</code> to it.',
        '<strong>Explicit</strong> binding — <code>fn.call(obj)</code>, <code>fn.apply(obj)</code>, or a function returned by <code>fn.bind(obj)</code> sets <code>this</code> to <code>obj</code>.',
        '<strong>Implicit</strong> binding — <code>obj.fn()</code> binds <code>this</code> to <code>obj</code> (the object left of the dot at the call).',
        '<strong>Default</strong> binding — a plain <code>fn()</code> call binds <code>this</code> to <code>undefined</code> in strict mode (the global object in sloppy mode).',
      ] },
      { t: 'h', v: 'Arrow functions are the exception' },
      { t: 'p', v: 'Arrow functions have no <code>this</code> of their own. They capture <code>this</code> lexically from the enclosing scope at definition time, and none of the four rules can rebind them — <code>call</code>/<code>apply</code>/<code>bind</code> cannot change an arrow’s <code>this</code>. That is exactly why arrows are the right choice for callbacks that should keep the surrounding <code>this</code>.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `const obj = {
  label: 'obj',
  regular() { return this?.label; },
};

console.log(obj.regular());               // 'obj'  — implicit binding
const loose = obj.regular;
console.log(loose());                      // undefined — default binding (strict)
console.log(obj.regular.call({ label: 'x' })); // 'x' — explicit binding` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Reusing one method across objects via <code>call</code>/<code>apply</code> — borrowing array methods on an array-like, for example.',
        'Pre-binding a handler with <code>bind</code> so a method keeps its object when passed as a callback.',
        'Using arrow functions inside methods so nested callbacks keep the surrounding <code>this</code> without a <code>bind</code> dance.',
      ] },
      { t: 'warn', v: 'Passing a method as a bare callback (<code>setTimeout(obj.method, 0)</code> or <code>onClick={this.handle}</code>) strips the implicit binding — at the call site there is no object before the dot, so <code>this</code> falls back to default. Bind it (<code>obj.method.bind(obj)</code>) or wrap it in an arrow.' },
    ],
    practice: [
      { mode: 'coding', id: 'mybind', label: 'Implement Function.prototype.bind' },
      { mode: 'output', label: 'Guess-the-output drills' },
    ],
    see: ['prototype-chain', 'closure', 'higher-order-function', 'hoisting'],
  },
  {
    term: 'Prototype chain',
    slug: 'prototype-chain',
    aliases: ['prototype', 'prototypal inheritance', '__proto__'],
    categories: ['JavaScript'],
    short: 'Objects delegate missing property lookups up a linked chain.',
    blocks: [
      { t: 'p', v: 'Every JavaScript object has an internal link to another object — its <strong>prototype</strong>. When you read a property that an object does not own, the engine walks this chain of prototypes until it finds the property or reaches the end (<code>null</code>). This delegation is how JavaScript does inheritance.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A property <em>read</em> searches the object first, then its prototype, then that prototype’s prototype, and so on. A property <em>write</em>, by contrast, sets the value directly on the object itself — it does not modify the prototype (one subtle exception: a setter higher up will intercept it). The chain typically ends at <code>Object.prototype</code>, whose prototype is <code>null</code>.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `const animal = { eats: true };
const dog = Object.create(animal); // dog.[[Prototype]] === animal
dog.barks = true;

console.log(dog.barks);                  // true — own property
console.log(dog.eats);                   // true — found on animal via the chain
console.log(dog.hasOwnProperty('eats')); // false — inherited, not owned

dog.eats = false;                        // writes an OWN property on dog
console.log(animal.eats);                // true — the prototype is untouched
console.log(Object.getPrototypeOf(dog) === animal); // true` },
      { t: 'h', v: 'Where prototypes come from' },
      { t: 'ul', v: [
        'Object literals and <code>new Object()</code> link to <code>Object.prototype</code>.',
        '<code>new Foo()</code> links the instance to <code>Foo.prototype</code> — methods live there, shared across all instances.',
        '<code>class</code> is syntax over this: methods go on the prototype, the chain implements <code>extends</code>.',
        '<code>Object.create(proto)</code> creates an object with <code>proto</code> as its prototype directly.',
      ] },
      { t: 'warn', v: 'Do not mutate built-in prototypes (<code>Array.prototype</code>, <code>Object.prototype</code>) in shipping code — every object inherits the change, enumerable additions leak into <code>for...in</code>, and you create cross-library collisions. Extending built-ins is fine in a polyfill exercise, dangerous in production.' },
    ],
    practice: [
      { mode: 'coding', id: 'mymap', label: 'Polyfill Array.prototype.map' },
      { mode: 'output', label: 'Guess-the-output drills' },
    ],
    see: ['this-binding', 'closure', 'hoisting'],
  },
  {
    term: 'Event loop',
    slug: 'event-loop',
    aliases: ['event-loop', 'task queue', 'call stack'],
    categories: ['JavaScript', 'Web Platform', 'Performance'],
    short: 'How single-threaded JS schedules callbacks without blocking.',
    blocks: [
      { t: 'p', v: 'JavaScript runs on a single thread with one <strong>call stack</strong>. The <strong>event loop</strong> is the mechanism that lets it stay responsive anyway: it runs the current synchronous work to completion, then pulls queued callbacks — timers, I/O, promise reactions — and runs them one at a time.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Synchronous code runs on the call stack until the stack is empty. The loop then drains the <strong>microtask queue</strong> completely (promise callbacks, <code>queueMicrotask</code>), and only then takes <em>one</em> macrotask (a <code>setTimeout</code> callback, an event, a message). After that macrotask, microtasks are drained again before the next macrotask. Rendering happens between macrotasks. This ordering is why a promise always resolves before a <code>setTimeout(0)</code> queued at the same moment.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `console.log('1: sync');

setTimeout(() => console.log('4: timeout (macrotask)'), 0);

Promise.resolve().then(() => console.log('3: promise (microtask)'));

console.log('2: sync');

// Output order: 1, 2, 3, 4
// Both sync logs run first; the microtask beats the timer even at 0ms.` },
      { t: 'h', v: 'What goes where' },
      { t: 'ul', v: [
        '<strong>Microtasks</strong>: promise <code>.then</code>/<code>.catch</code>/<code>.finally</code>, <code>await</code> continuations, <code>queueMicrotask</code>. Drained fully before the next macrotask.',
        '<strong>Macrotasks</strong>: <code>setTimeout</code>/<code>setInterval</code>, DOM events, <code>MessageChannel</code>, I/O. One per loop turn.',
        '<strong>Rendering</strong>: style, layout, paint — and <code>requestAnimationFrame</code> callbacks — happen between macrotasks, throttled to the display refresh.',
      ] },
      { t: 'warn', v: 'A long synchronous task blocks the entire loop — no events, no rendering, no timers fire until it returns. Likewise, a microtask that keeps queuing more microtasks can starve macrotasks and rendering forever. Break heavy work into chunks (<code>setTimeout</code>, <code>requestIdleCallback</code>, or a worker) to keep the loop turning.' },
    ],
    practice: [{ mode: 'output', label: 'Guess-the-output drills' }],
    see: ['microtask-queue', 'promise', 'async-await', 'core-web-vitals'],
  },
  {
    term: 'Microtask queue',
    slug: 'microtask-queue',
    aliases: ['microtask', 'microtasks', 'job queue'],
    categories: ['JavaScript', 'Web Platform'],
    short: 'High-priority callbacks drained fully before the next macrotask.',
    blocks: [
      { t: 'p', v: 'The <strong>microtask queue</strong> holds short callbacks that the event loop drains <em>completely</em> at the end of every task, before taking the next macrotask or rendering. Promise reactions and <code>await</code> continuations live here, which is why promises always run ahead of timers.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'When the call stack empties, the loop processes microtasks one after another until the queue is empty — and any microtask scheduled <em>during</em> that draining is also run in the same pass. Only once it is fully empty does the loop move on to a macrotask. This makes microtasks feel "immediate but after the current synchronous code".' },
      { t: 'h', v: 'What schedules a microtask' },
      { t: 'ul', v: [
        '<code>Promise.prototype.then</code> / <code>.catch</code> / <code>.finally</code> reactions.',
        'The continuation after an <code>await</code> (an <code>async</code> function resumes as a microtask).',
        '<code>queueMicrotask(fn)</code> — the explicit, intent-revealing way to schedule one.',
        '<code>MutationObserver</code> callbacks.',
      ] },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `setTimeout(() => console.log('macrotask'), 0);

Promise.resolve().then(() => {
  console.log('micro 1');
  Promise.resolve().then(() => console.log('micro 2 (queued during drain)'));
});

queueMicrotask(() => console.log('micro 3'));

// Order: micro 1, micro 3, micro 2, macrotask
// The whole microtask queue empties before 'macrotask' ever runs.` },
      { t: 'warn', v: 'A microtask that schedules another microtask, which schedules another, will run them all before the browser ever paints or fires a timer — an infinite microtask loop hangs the page just as hard as a <code>while(true)</code>. Use a macrotask when you actually want to yield to rendering.' },
    ],
    practice: [{ mode: 'output', label: 'Guess-the-output drills' }],
    see: ['event-loop', 'promise', 'async-await'],
  },
  {
    term: 'Promise',
    slug: 'promise',
    aliases: ['promises', 'thenable'],
    categories: ['JavaScript', 'Patterns'],
    short: 'An object representing the future result of an async operation.',
    blocks: [
      { t: 'p', v: 'A <strong>Promise</strong> is an object standing in for a value that is not ready yet. It is in one of three states — <em>pending</em>, then either <em>fulfilled</em> (with a value) or <em>rejected</em> (with a reason) — and once it settles it is immutable: it never changes state again.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'You attach reactions with <code>.then(onFulfilled, onRejected)</code>, <code>.catch</code>, and <code>.finally</code>. Each returns a <em>new</em> promise, which is what makes chaining work: returning a value from a handler fulfils the next promise with it; returning a promise adopts that promise’s eventual state; throwing rejects the next one. All reactions run as microtasks, never synchronously.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `// Stand-ins for async work, no network needed
const fetchUser = (id) => Promise.resolve({ id, name: 'Ada' });
const fetchOrders = (userId) => Promise.resolve([{ userId }, { userId }]);

fetchUser(1)
  .then((user) => fetchOrders(user.id)) // return a promise — it is adopted
  .then((orders) => orders.length)      // return a value — passed on
  .catch((err) => {                     // catches a rejection from ANY step above
    console.error('failed somewhere in the chain', err);
    return 0;
  })
  .then((count) => console.log('order count:', count)) // logs 2
  .finally(() => console.log('done (runs either way)'));` },
      { t: 'h', v: 'The combinators' },
      { t: 'ul', v: [
        '<code>Promise.all</code> — waits for all to fulfil; rejects fast on the first rejection.',
        '<code>Promise.allSettled</code> — waits for all to settle; never rejects, returns each outcome.',
        '<code>Promise.race</code> — settles as soon as the first promise settles (fulfil or reject).',
        '<code>Promise.any</code> — fulfils on the first fulfilment; rejects only if all reject (with an <code>AggregateError</code>).',
      ] },
      { t: 'warn', v: 'A rejected promise with no rejection handler anywhere in its chain becomes an <em>unhandled rejection</em>. Always end a chain with <code>.catch</code> (or <code>try/catch</code> around <code>await</code>), and never <em>swallow</em> errors silently — an empty <code>.catch(() =&gt; {})</code> hides real failures.' },
    ],
    practice: [
      { mode: 'coding', id: 'promiseall', label: 'Implement Promise.all' },
      { mode: 'coding', id: 'allsettled', label: 'Implement Promise.allSettled' },
      { mode: 'coding', id: 'promiseany', label: 'Implement Promise.any' },
    ],
    see: ['async-await', 'microtask-queue', 'event-loop', 'abortcontroller'],
  },
  {
    term: 'async/await',
    slug: 'async-await',
    aliases: ['async', 'await', 'async function'],
    categories: ['JavaScript', 'Patterns'],
    short: 'Syntax that lets you write promise-based code as if synchronous.',
    blocks: [
      { t: 'p', v: '<strong>async/await</strong> is syntactic sugar over promises. An <code>async</code> function always returns a promise; <code>await</code> pauses the function until a promise settles, then resumes with its fulfilled value — or throws its rejection — so async code reads top-to-bottom like synchronous code.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: '<code>await p</code> does not block the thread. It suspends the <code>async</code> function, hands control back to the caller, and schedules the continuation as a <em>microtask</em> to run when <code>p</code> settles. So everything before the first <code>await</code> runs synchronously; everything after it runs later, off the microtask queue. Errors surface through normal <code>try/catch</code> because a rejected awaited promise throws.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `const fetchUser = (id) => Promise.resolve({ id, name: 'Ada' });
const fetchOrders = (userId) => Promise.resolve([{ userId }]);

async function loadDashboard(id) {
  try {
    const user = await fetchUser(id);       // pauses here until settled
    const orders = await fetchOrders(user.id);
    return { user: user.name, orderCount: orders.length };
  } catch (err) {
    console.error('failed', err);
    throw err;
  }
}

loadDashboard(1).then((result) => console.log(result));
console.log('this logs FIRST — code after await runs later');` },
      { t: 'h', v: 'Sequential vs concurrent' },
      { t: 'ul', v: [
        'Awaiting in sequence (<code>await a(); await b();</code>) runs them one after another — correct when <code>b</code> needs <code>a</code>’s result, wasteful when it does not.',
        'For independent work, start them first and await together: <code>const [x, y] = await Promise.all([a(), b()])</code>.',
        'In a loop, <code>for...of</code> with <code>await</code> is sequential; map to promises then <code>Promise.all</code> for concurrency.',
      ] },
      { t: 'warn', v: 'A common bug is awaiting in a loop when the iterations are independent — it serialises requests that could run in parallel, multiplying latency. Conversely, <code>array.forEach(async ...)</code> does <em>not</em> wait for anything: <code>forEach</code> ignores the returned promises, so use a real loop or <code>Promise.all</code>.' },
    ],
    practice: [
      { mode: 'coding', id: 'mapasynclimit', label: 'Run async tasks with a concurrency limit' },
      { mode: 'output', label: 'Guess-the-output drills' },
    ],
    see: ['promise', 'microtask-queue', 'event-loop', 'abortcontroller'],
  },
  {
    term: 'Debounce',
    slug: 'debounce',
    aliases: ['debouncing'],
    categories: ['JavaScript', 'Performance', 'Patterns'],
    short: 'Delay a function until input stops for N milliseconds.',
    blocks: [
      { t: 'p', v: '<strong>Debouncing</strong> collapses a burst of rapid calls into a single call that fires only after the activity has gone quiet for a chosen interval. Each new call resets the timer, so the wrapped function runs once the events stop, not while they are flowing.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'The wrapper keeps a timer in a closure. Every invocation clears the pending timer and schedules a fresh one for <code>wait</code> milliseconds. Only when <code>wait</code> elapses with no new call does the timer fire and run the original function. Because the timer keeps getting cancelled during a burst, the function is deferred until the burst ends.' },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Search-as-you-type: wait until the user pauses before firing the query.',
        'Resize / scroll handlers: run the expensive layout work once the gesture settles.',
        'Auto-save: persist a draft after the user stops editing for a moment.',
        'Validating a form field after the user stops typing.',
      ] },
      { t: 'h', v: 'Try it' },
      { t: 'code', run: true, caption: 'Run it', v: `function debounce(fn, wait) {
  let timer;
  return function (...args) {
    clearTimeout(timer);                 // cancel the pending run
    timer = setTimeout(() => fn.apply(this, args), wait);
  };
}

const search = debounce((q) => console.log('fired for:', q), 50);

// A burst of "keystrokes" — only the LAST one survives the resets
search('r');
search('re');
search('rea');
search('react');
// After ~50ms of quiet: fired for: react` },
      { t: 'h', v: 'Implementation' },
      { t: 'code', caption: 'A minimal trailing-edge debounce, preserving this and arguments.', v: `function debounce(fn, wait) {
  let timer;
  return function (...args) {
    clearTimeout(timer);                 // cancel the pending run
    timer = setTimeout(() => {
      fn.apply(this, args);              // run once activity has paused
    }, wait);
  };
}

const onSearch = debounce((q) => fetchResults(q), 300);
// Typing "react" fires fetchResults once, 300ms after the last keystroke.` },
      { t: 'warn', v: 'Debounce and <em>throttle</em> are not interchangeable. Debounce waits for a pause and may <em>never</em> fire while input is continuous; throttle guarantees a steady cadence. Using debounce where you need regular updates (a scroll progress bar) means nothing updates until the user stops scrolling.' },
    ],
    practice: [
      { mode: 'coding', id: 'debounce', label: 'Implement debounce' },
      { mode: 'coding', id: 'throttle', label: 'Implement throttle' },
    ],
    see: ['throttle', 'closure', 'higher-order-function', 'reflow-and-repaint'],
  },
  {
    term: 'Throttle',
    slug: 'throttle',
    aliases: ['throttling', 'rate limit'],
    categories: ['JavaScript', 'Performance', 'Patterns'],
    short: 'Run a function at most once per N milliseconds during activity.',
    blocks: [
      { t: 'p', v: '<strong>Throttling</strong> caps how often a function may run: no matter how many times you call it, it executes at most once per interval. Unlike debounce, it fires at a steady cadence <em>while</em> events keep coming, rather than waiting for them to stop.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'The wrapper records when it last ran. On each call it checks whether <code>wait</code> has elapsed since then; if so it runs immediately and records the new time, otherwise it ignores the call (or schedules a single trailing run for when the window closes). The result is a regular drumbeat of calls capped at one per <code>wait</code> period.' },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Scroll handlers that update a progress indicator or trigger infinite-scroll loading.',
        'Mousemove / pointermove tracking where you want smooth-ish updates, not every pixel.',
        'Rate-limiting outbound requests (analytics pings, autosave heartbeats).',
        'Resize handlers where you want periodic recalculation during the drag.',
      ] },
      { t: 'h', v: 'Try it' },
      { t: 'code', run: true, caption: 'Run it', v: `function throttle(fn, wait) {
  let last = 0;
  return function (...args) {
    const now = Date.now();
    if (now - last >= wait) {            // window elapsed?
      last = now;
      fn.apply(this, args);              // run on the leading edge
    }
  };
}

const onTick = throttle((n) => console.log('ran at call #' + n), 40);

// Fire 4 calls 20ms apart; only those past the 40ms window get through
let n = 0;
const id = setInterval(() => {
  n += 1;
  onTick(n);
  if (n === 4) clearInterval(id);
}, 20);` },
      { t: 'h', v: 'Implementation' },
      { t: 'code', caption: 'Leading-edge throttle: run immediately, then ignore until the window passes.', v: `function throttle(fn, wait) {
  let last = 0;
  return function (...args) {
    const now = Date.now();
    if (now - last >= wait) {            // window has elapsed?
      last = now;
      fn.apply(this, args);              // run on the leading edge
    }
    // calls inside the window are dropped
  };
}

const onScroll = throttle(() => updateProgress(), 100);
// Fires at most ~10x/second while scrolling, instead of every scroll event.` },
      { t: 'warn', v: 'A leading-only throttle can <em>drop the last event</em> — if the final call lands inside a closed window, the latest position is never applied and the UI ends a touch stale. When the final state matters (a final scroll position), add a trailing call so the last invocation still runs.' },
    ],
    practice: [
      { mode: 'coding', id: 'throttle', label: 'Implement throttle' },
      { mode: 'coding', id: 'debounce', label: 'Implement debounce' },
    ],
    see: ['debounce', 'closure', 'higher-order-function', 'reflow-and-repaint'],
  },
  {
    term: 'Currying',
    slug: 'currying',
    aliases: ['curry', 'partial application'],
    categories: ['JavaScript', 'Patterns'],
    short: 'Turn a multi-argument function into a chain of single-argument calls.',
    blocks: [
      { t: 'p', v: '<strong>Currying</strong> transforms a function of several arguments into a sequence of functions each taking one argument, returning the final result only once all arguments have been supplied. A practical curry also allows supplying several arguments at a time and returns the result as soon as enough have arrived.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'The curried wrapper collects arguments across calls in a closure. On each call it checks whether it has gathered at least as many arguments as the original function declares (<code>fn.length</code>). If so it invokes the original; if not it returns a new function that waits for more. This is closely related to <em>partial application</em> — pre-filling some arguments and getting back a function awaiting the rest.' },
      { t: 'h', v: 'Try it' },
      { t: 'code', run: true, caption: 'Run it', v: `function curry(fn) {
  return function curried(...args) {
    if (args.length >= fn.length) return fn.apply(this, args);
    return (...more) => curried.apply(this, [...args, ...more]);
  };
}

const sum = (a, b, c) => a + b + c;
const curried = curry(sum);

console.log(curried(1)(2)(3));   // 6 — one at a time
console.log(curried(1, 2)(3));   // 6 — grouped
console.log(curried(1, 2, 3));   // 6 — all at once

const add5 = curried(5);          // partial application
console.log(add5(10, 20));        // 35` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Building specialised functions from general ones (<code>const double = multiply(2)</code>).',
        'Point-free composition pipelines where each step is a one-argument function.',
        'Configuring a function once (a base URL, a logger prefix) and reusing the result.',
      ] },
      { t: 'warn', v: 'Currying relies on <code>fn.length</code>, which counts only parameters <em>before</em> the first default or rest parameter — <code>(a, b = 1, c)</code> reports a length of 1. Functions using defaults, rest, or destructured parameters can confuse a length-based curry; pass an explicit arity if so.' },
    ],
    practice: [{ mode: 'coding', id: 'curry', label: 'Implement curry' }],
    see: ['higher-order-function', 'closure', 'memoization', 'pure-function'],
  },
  {
    term: 'Memoization',
    slug: 'memoization',
    aliases: ['memoize', 'memo cache'],
    categories: ['JavaScript', 'Performance', 'Patterns'],
    short: 'Cache a function’s results so repeat inputs skip recomputation.',
    blocks: [
      { t: 'p', v: '<strong>Memoization</strong> is caching the return value of a function keyed by its arguments, so a repeated call with the same inputs returns the stored result instead of recomputing. It trades memory for speed and only makes sense for <em>pure</em> functions — same input, same output, no side effects.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A wrapper holds a cache (often a <code>Map</code>) in a closure. On each call it derives a key from the arguments, returns the cached value on a hit, and on a miss computes the result, stores it, then returns it. The hard part is the key: it must capture everything the result depends on, which is easy for primitive arguments and tricky for objects.' },
      { t: 'h', v: 'Try it' },
      { t: 'code', run: true, caption: 'Run it', v: `function memoize(fn) {
  const cache = new Map();
  return function (...args) {
    const key = JSON.stringify(args);
    if (cache.has(key)) return cache.get(key);
    const result = fn.apply(this, args);
    cache.set(key, result);
    return result;
  };
}

let calls = 0;
const square = memoize((n) => { calls += 1; return n * n; });

console.log(square(9)); // 81 — computed
console.log(square(9)); // 81 — cache hit
console.log(square(4)); // 16 — computed
console.log('actual computations:', calls); // 2, not 3` },
      { t: 'h', v: 'Implementation' },
      { t: 'code', caption: 'Cache by a serialised key; recompute only on a miss.', v: `function memoize(fn) {
  const cache = new Map();
  return function (...args) {
    const key = JSON.stringify(args);   // fine for primitive/JSON-safe args
    if (cache.has(key)) return cache.get(key);
    const result = fn.apply(this, args);
    cache.set(key, result);
    return result;
  };
}

const slowSquare = memoize((n) => { /* expensive */ return n * n; });
slowSquare(9); // computes
slowSquare(9); // cache hit — no recompute` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Expensive pure computations called repeatedly with the same inputs.',
        'Memoizing recursive functions (Fibonacci, dynamic-programming style problems).',
        'In React, <code>useMemo</code>/<code>React.memo</code> are the same idea applied to render output and components.',
      ] },
      { t: 'warn', v: 'An unbounded cache is a memory leak — it grows with every distinct input and never releases. For long-lived or high-cardinality functions, bound it (an LRU cache) or key with a <code>WeakMap</code> when keying by object identity so unreferenced keys can be garbage-collected. And never memoize an impure function: a cache hit will skip the side effect you depended on.' },
    ],
    practice: [
      { mode: 'coding', id: 'memoize', label: 'Implement memoize' },
      { mode: 'coding', id: 'lrucache', label: 'Implement an LRU cache' },
    ],
    see: ['pure-function', 'closure', 'currying', 'react-memo'],
  },
  {
    term: 'Deep clone',
    slug: 'deep-clone',
    aliases: ['deep copy', 'deepclone', 'structuredclone'],
    categories: ['JavaScript', 'Patterns'],
    short: 'Copy an object recursively so no nested reference is shared.',
    blocks: [
      { t: 'p', v: 'A <strong>deep clone</strong> produces a fully independent copy of a value: nested objects and arrays are duplicated all the way down, so mutating the copy never affects the original. This is the opposite of a <em>shallow</em> copy, which duplicates only the top level and shares the nested references.' },
      { t: 'h', v: 'Shallow vs deep' },
      { t: 'p', v: 'A spread (<code>{ ...obj }</code>) or <code>Object.assign</code> copies only one level: the new object’s nested objects are the <em>same</em> references as the original’s. Mutating <code>copy.nested.x</code> also changes <code>original.nested.x</code>. A deep clone recurses into every nested value so nothing is shared.' },
      { t: 'h', v: 'The modern built-in' },
      { t: 'p', v: 'The platform now provides <code>structuredClone(value)</code>, which deep-clones most data — including <code>Date</code>, <code>Map</code>, <code>Set</code>, typed arrays, and crucially <em>circular references</em>. It is the right default. It cannot clone functions, DOM nodes, or symbols, and it drops prototypes (the clone is a plain object).' },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Snapshotting state for undo/redo so later edits cannot mutate the saved version.',
        'Defensively copying configuration or input objects before mutating them locally.',
        'Duplicating fixture data between tests so one test cannot corrupt another’s setup.',
      ] },
      { t: 'h', v: 'Try it' },
      { t: 'code', run: true, caption: 'Run it', v: `function deepClone(value, seen = new WeakMap()) {
  if (value === null || typeof value !== 'object') return value; // primitives
  if (seen.has(value)) return seen.get(value);                   // cycles
  const copy = Array.isArray(value) ? [] : {};
  seen.set(value, copy);
  for (const key of Object.keys(value)) copy[key] = deepClone(value[key], seen);
  return copy;
}

const original = { name: 'Ada', nested: { count: 1 } };
const clone = deepClone(original);
clone.nested.count = 99;

console.log(original.nested.count); // 1 — original untouched
console.log(clone.nested.count);    // 99
console.log(original.nested === clone.nested); // false — not shared` },
      { t: 'h', v: 'Implementation' },
      { t: 'code', caption: 'A teaching deep clone: recurse, and track seen objects for cycles.', v: `function deepClone(value, seen = new WeakMap()) {
  if (value === null || typeof value !== 'object') return value; // primitives
  if (seen.has(value)) return seen.get(value);                   // handle cycles

  const copy = Array.isArray(value) ? [] : {};
  seen.set(value, copy);                                         // before recursing
  for (const key of Object.keys(value)) {
    copy[key] = deepClone(value[key], seen);
  }
  return copy;
}` },
      { t: 'warn', v: 'The <code>JSON.parse(JSON.stringify(obj))</code> trick is a tempting one-liner but quietly corrupts data: it drops <code>undefined</code>, functions, and symbols, turns <code>Date</code> into a string, loses <code>Map</code>/<code>Set</code>, mangles <code>NaN</code>/<code>Infinity</code> to <code>null</code>, and throws on circular references. Prefer <code>structuredClone</code>.' },
    ],
    practice: [
      { mode: 'coding', id: 'deepclone', label: 'Implement deep clone' },
      { mode: 'coding', id: 'deepequal', label: 'Implement deep equality' },
    ],
    see: ['immutability', 'pure-function', 'garbage-collection'],
  },
  {
    term: 'Event delegation',
    slug: 'event-delegation',
    aliases: ['delegation', 'event bubbling'],
    categories: ['JavaScript', 'Web Platform', 'Performance'],
    short: 'Handle child events with one listener on a shared ancestor.',
    blocks: [
      { t: 'p', v: '<strong>Event delegation</strong> attaches a single listener to a common ancestor instead of one listener per child. Because most DOM events <em>bubble</em> up from the target through its ancestors, the parent can inspect <code>event.target</code> and react to events that originated on any descendant.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'After firing on the target element, a bubbling event travels up through each ancestor, triggering their listeners in turn. A delegated handler on the container reads <code>event.target</code> (where it started) — often via <code>target.closest(selector)</code> to find the relevant element — and decides whether and how to respond. One handler covers the whole subtree.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'One listener on the list handles clicks for every current and future item.', v: `document.querySelector('#todo-list').addEventListener('click', (event) => {
  const item = event.target.closest('li[data-id]');
  if (!item) return;                       // click was not on an item
  if (event.target.matches('.delete')) {
    removeTodo(item.dataset.id);
  } else {
    toggleTodo(item.dataset.id);
  }
});
// Items added later are handled automatically — no rebinding needed.` },
      { t: 'h', v: 'Why use it' },
      { t: 'ul', v: [
        'One listener instead of hundreds — less memory and setup, faster for large lists.',
        'Works for elements added <em>after</em> binding, with no need to attach listeners to new nodes.',
        'Simpler teardown: remove one listener instead of tracking many.',
      ] },
      { t: 'warn', v: 'Some events do not bubble — <code>focus</code>, <code>blur</code>, <code>mouseenter</code>/<code>mouseleave</code> — so delegation will not catch them; use their bubbling counterparts (<code>focusin</code>/<code>focusout</code>, <code>mouseover</code>/<code>mouseout</code>) or capture-phase listeners. Also beware clicks landing on a nested child: resolve the intended element with <code>closest</code> rather than assuming <code>target</code> is the element you bound conceptually.' },
    ],
    practice: [{ mode: 'output', label: 'Guess-the-output drills' }],
    see: ['event-loop', 'higher-order-function', 'this-binding'],
  },
  {
    term: 'AbortController',
    slug: 'abortcontroller',
    aliases: ['abort controller', 'abortsignal', 'cancellation'],
    categories: ['JavaScript', 'Web Platform', 'Network'],
    short: 'A standard way to cancel fetches, listeners, and async work.',
    blocks: [
      { t: 'p', v: '<strong>AbortController</strong> is the platform’s standard cancellation primitive. You create a controller, pass its <code>signal</code> into any API that accepts one (most notably <code>fetch</code>), and call <code>controller.abort()</code> to cancel — the operation rejects with an <code>AbortError</code> and tears down.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A controller owns one <code>AbortSignal</code>. The signal exposes <code>aborted</code> (a boolean) and fires an <code>abort</code> event when triggered. APIs that accept a signal watch it and stop their work when it aborts. The signal is one-shot: once aborted it stays aborted, so you create a fresh controller per operation.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Cancel an in-flight fetch and distinguish abort from a real error.', v: `const controller = new AbortController();

async function load() {
  try {
    const res = await fetch('/api/data', { signal: controller.signal });
    return await res.json();
  } catch (err) {
    if (err.name === 'AbortError') return; // cancelled — not a failure
    throw err;
  }
}

// Later — user navigated away, or a newer request superseded this one:
controller.abort();` },
      { t: 'h', v: 'Beyond fetch' },
      { t: 'ul', v: [
        'Pass <code>{ signal }</code> to <code>addEventListener</code> to auto-remove the listener on abort — a clean teardown pattern.',
        '<code>AbortSignal.timeout(ms)</code> makes a signal that aborts itself after a delay (a request timeout in one line).',
        '<code>AbortSignal.any([a, b])</code> aborts when any of several signals does — combine a timeout with a user-cancel.',
        'Wire it into React effect cleanup so a navigating-away component cancels its outstanding requests.',
      ] },
      { t: 'warn', v: 'Reusing a controller across requests is a bug — once aborted, its signal stays aborted, so the next call fails instantly with <code>AbortError</code>. Create a new <code>AbortController</code> per operation, and always handle the <code>AbortError</code> so an intentional cancel is not reported to the user as a failure.' },
    ],
    practice: [
      { mode: 'coding', id: 'cancellable', label: 'Build a cancellable async task' },
      { mode: 'coding', id: 'promisetimeout', label: 'Add a timeout to a promise' },
    ],
    see: ['promise', 'async-await', 'cors'],
  },
  {
    term: 'Pure function',
    slug: 'pure-function',
    aliases: ['purity', 'side effect free'],
    categories: ['JavaScript', 'Patterns'],
    short: 'Same input always gives the same output, with no side effects.',
    blocks: [
      { t: 'p', v: 'A <strong>pure function</strong> satisfies two rules: given the same arguments it always returns the same result (<em>deterministic</em>), and it causes no observable <em>side effects</em> — it does not mutate its inputs, touch external state, or perform I/O. Its only effect on the world is its return value.' },
      { t: 'h', v: 'What breaks purity' },
      { t: 'ul', v: [
        'Mutating an argument or shared variable.',
        'Reading mutable external state (a global, <code>Date.now()</code>, <code>Math.random()</code>).',
        'I/O — network requests, DOM writes, logging, writing to disk.',
        'Depending on or changing anything that varies between identical calls.',
      ] },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `// Pure: depends only on its arguments, returns a fresh array
const addItem = (list, item) => [...list, item];

// Impure: mutates the input
function addItemImpure(list, item) {
  list.push(item);          // mutates the caller's array (side effect)
  return list;
}

const original = [1, 2];
const pure = addItem(original, 3);
console.log('after pure:', original, '->', pure); // [1,2] -> [1,2,3]

const original2 = [1, 2];
addItemImpure(original2, 3);
console.log('after impure:', original2); // [1,2,3] — the input was changed` },
      { t: 'h', v: 'Why purity is worth it' },
      { t: 'ul', v: [
        'Trivially testable — no mocks or setup, just inputs and expected outputs.',
        'Safe to <em>memoize</em>, cache, and reorder, because the result depends only on inputs.',
        'Easy to reason about and parallelise — no hidden coupling through shared state.',
        'React render functions and reducers are expected to be pure for exactly these reasons.',
      ] },
      { t: 'warn', v: 'A program cannot be all pure — eventually you must fetch, render, and persist. The goal is to <em>push side effects to the edges</em>: keep the core logic pure and isolate the impure parts (effects, I/O) so the bulk of your code stays predictable and testable.' },
    ],
    practice: [
      { mode: 'coding', id: 'memoize', label: 'Implement memoize (pure-only)' },
      { mode: 'output', label: 'Guess-the-output drills' },
    ],
    see: ['immutability', 'memoization', 'higher-order-function', 'deep-clone'],
  },
  {
    term: 'Immutability',
    slug: 'immutability',
    aliases: ['immutable', 'immutable data'],
    categories: ['JavaScript', 'Patterns', 'React'],
    short: 'Never mutate data in place — produce a new value instead.',
    blocks: [
      { t: 'p', v: '<strong>Immutability</strong> is the discipline of treating data as read-only: instead of changing an object or array in place, you produce a new value with the change applied. The old reference still points to the unchanged data, which makes change detection and reasoning cheap.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Updates are expressed as copies: spread into a new object or array, override the fields that changed, and leave the rest pointing at the original (a <em>structural share</em>). Because each update yields a new top-level reference, a consumer can detect change with a single <code>===</code> identity check rather than a deep comparison.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `const state = { user: { name: 'Ada' }, count: 1 };

// Immutable update — new top-level object, new nested object that changed
const next = {
  ...state,
  count: state.count + 1,
  user: { ...state.user, name: 'Grace' },
};

console.log(state !== next);            // true — cheap identity check detects change
console.log(state.user !== next.user);  // true — only the changed branch is new
console.log(state.count, '->', next.count); // 1 -> 2 (original untouched)

const list = [1, 2, 3];
console.log([...list, 4]);              // [1,2,3,4] — not list.push(4)
console.log(list.filter((n) => n !== 2)); // [1,3]` },
      { t: 'h', v: 'Why it matters' },
      { t: 'ul', v: [
        'React, Redux, and most state libraries rely on reference identity to decide what to re-render.',
        'Trivial undo/redo and time-travel — every version is a preserved snapshot.',
        'Safe sharing across functions and threads — no one can mutate data out from under you.',
        'Pairs with <em>pure functions</em>: a pure update takes state in and returns new state out.',
      ] },
      { t: 'warn', v: 'A spread is a <em>shallow</em> copy — nested objects are still shared. Mutating <code>next.user.name = ...</code> after a top-level spread also mutates the original’s <code>user</code>. You must create new references along the whole path you change (or use a helper like Immer that does it for you).' },
    ],
    practice: [
      { mode: 'coding', id: 'deepclone', label: 'Implement deep clone' },
      { mode: 'output', label: 'Guess-the-output drills' },
    ],
    see: ['pure-function', 'deep-clone', 'react-memo', 'reconciliation'],
  },
  {
    term: 'Higher-order function',
    slug: 'higher-order-function',
    aliases: ['hof', 'higher order function'],
    categories: ['JavaScript', 'Patterns'],
    short: 'A function that takes or returns another function.',
    blocks: [
      { t: 'p', v: 'A <strong>higher-order function</strong> (HOF) is one that takes a function as an argument, returns a function, or both. It is possible because functions in JavaScript are <em>first-class values</em> — they can be passed, returned, and stored like any other value.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Because a function is just a value, you can hand it to another function to customise behaviour (a callback) or build a new function on the fly and return it (a factory). Returned functions usually close over the arguments of the outer call, so HOFs and <em>closures</em> almost always travel together.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `// Takes a function (callback)
console.log([1, 2, 3].map((n) => n * 2));          // [2, 4, 6]
console.log([1, 2, 3].filter((n) => n % 2 === 1)); // [1, 3]

// Returns a function (factory closing over \`factor\`)
function multiplier(factor) {
  return (n) => n * factor;
}
const triple = multiplier(3);
console.log(triple(10)); // 30` },
      { t: 'h', v: 'Where you already use them' },
      { t: 'ul', v: [
        'Array iteration methods: <code>map</code>, <code>filter</code>, <code>reduce</code>, <code>forEach</code>, <code>sort</code>.',
        'Function decorators: <code>debounce</code>, <code>throttle</code>, <code>once</code>, <code>memoize</code> all take a function and return an enhanced one.',
        '<code>curry</code>, <code>compose</code>, and <code>pipe</code> — combinators that build functions from functions.',
        'React: custom hooks, render props, and higher-order components.',
      ] },
      { t: 'warn', v: 'Returning a new function (or inline arrow) on every render or call can defeat memoisation and add up under pressure — a fresh callback identity busts <code>React.memo</code> and re-subscribes effects. Reach for HOFs freely, but stabilise the functions you pass to memoised consumers (e.g. <code>useCallback</code>).' },
    ],
    practice: [
      { mode: 'coding', id: 'pipe', label: 'Implement pipe / compose' },
      { mode: 'coding', id: 'once', label: 'Implement once' },
    ],
    see: ['closure', 'currying', 'pure-function', 'memoization'],
  },
  {
    term: 'Garbage collection',
    slug: 'garbage-collection',
    aliases: ['gc', 'memory management', 'memory leak'],
    categories: ['JavaScript', 'Performance'],
    short: 'How the engine reclaims memory that is no longer reachable.',
    blocks: [
      { t: 'p', v: '<strong>Garbage collection</strong> (GC) is the engine automatically reclaiming memory that your program can no longer reach. You never <code>free()</code> in JavaScript; instead the collector periodically finds objects that are unreachable and frees them.' },
      { t: 'h', v: 'How it works: reachability' },
      { t: 'p', v: 'The collector starts from a set of <em>roots</em> (the global object, the current call stack, active closures) and marks everything reachable from them by following references. Anything it cannot reach is garbage and can be collected — this is the <strong>mark-and-sweep</strong> idea. Modern engines layer on a generational scheme: most objects die young, so new allocations are scanned often and survivors are promoted to a less-frequently-scanned old generation.' },
      { t: 'h', v: 'What keeps memory alive (leaks)' },
      { t: 'ul', v: [
        'Forgotten timers and listeners — an <code>setInterval</code> or <code>addEventListener</code> you never clear keeps its callback (and everything it closes over) reachable.',
        'Detached DOM nodes still referenced by JavaScript — removed from the page but held in a variable, so neither the node nor its subtree is freed.',
        'Unbounded caches and growing arrays/maps — a memo cache that only ever adds.',
        'Closures that capture more than they need and outlive their usefulness.',
      ] },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A WeakMap lets the key (and its value) be collected when nothing else holds it.', v: `const strong = new Map();
const weak = new WeakMap();

let node = document.createElement('div');
strong.set(node, 'meta'); // strong ref — node can't be collected while in the Map
weak.set(node, 'meta');   // weak ref — won't keep node alive

node = null;
// strong still pins the div in memory; the WeakMap entry can be reclaimed.` },
      { t: 'warn', v: 'You cannot force or precisely time collection — GC is non-deterministic, and "set it to <code>null</code> to free it" only helps if that was the <em>last</em> reference. The real fix for leaks is removing references: clear timers, remove listeners (or pass an <code>AbortSignal</code>), bound caches, and use <code>WeakMap</code>/<code>WeakRef</code> when you want a reference that does not keep its target alive.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['closure', 'memoization', 'abortcontroller', 'deep-clone'],
  },
];
