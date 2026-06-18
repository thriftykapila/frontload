// The Frontload JS Tutorial — a chaptered, indexable set of lessons modelled
// on the structure of the Modern JS Tutorial and MDN's learning area, but
// written from scratch in our own words with our own runnable examples (the
// concepts are standard language facts; the prose and code here are original).
//
// Block vocabulary (shared by the reader component AND the static prerenderer):
//   { t:'p',  v:'<html>' }           paragraph (inline <code>/<strong>/<em>/<a> allowed)
//   { t:'h',  v:'Subheading' }
//   { t:'ul' | 'ol', v:['item', …] }
//   { t:'code', v:'…', run?:true, caption?:'' }   fenced code; run=true → runnable
//   { t:'note', v:'…' }              info callout
//   { t:'warn', v:'…' }              gotcha / warning callout
//   { t:'practice', v:[{ mode:'coding', id:'mymap', label:'…' }] }
//
// Practice ids reference real questions in our dataset, so the links deep-link
// straight into the drill.

import { moreLessons } from './lessonsMore.js';
import { moreLessons2 } from './lessonsMore2.js';
import { moreLessons3 } from './lessonsMore3.js';
import { moreLessons4 } from './lessonsMore4.js';
import { moreLessons5 } from './lessonsMore5.js';
import { moreLessons6 } from './lessonsMore6.js';
import { moreLessons7 } from './lessonsMore7.js';
import { moreLessons8 } from './lessonsMore8.js';

const baseLessons = [
  // ───────────────────────── Part 1 · Fundamentals ─────────────────────────
  {
    slug: 'variables',
    part: 'Fundamentals',
    chapter: 'Variables & types',
    title: 'Variables: let, const, and var',
    summary: 'How to store values, the three declaration keywords, and why modern code reaches for const first.',
    est: 7,
    blocks: [
      { t: 'p', v: 'A <strong>variable</strong> is a named box for a value. JavaScript gives you three keywords to declare one — <code>let</code>, <code>const</code>, and the older <code>var</code> — and the differences between them are a staple interview topic.' },
      { t: 'h', v: 'let — a value that can change' },
      { t: 'p', v: 'Use <code>let</code> when the binding will be reassigned later. It is <em>block scoped</em>: it only exists between the <code>{ }</code> it was declared in.' },
      { t: 'code', run: true, v: "let count = 1;\ncount = count + 1;\nconsole.log(count); // 2\n\n{\n  let inner = 'only visible in here';\n  console.log(inner);\n}\n// console.log(inner) here would throw — inner is out of scope" },
      { t: 'h', v: 'const — a binding that cannot be reassigned' },
      { t: 'p', v: 'Reach for <code>const</code> by default and only switch to <code>let</code> when you actually need to reassign. It signals intent and prevents a whole class of bugs.' },
      { t: 'warn', v: '<code>const</code> stops <em>reassignment</em>, not <em>mutation</em>. A const object or array can still have its contents changed — the binding is fixed, the value is not frozen.' },
      { t: 'code', run: true, v: "const user = { name: 'Ada' };\nuser.name = 'Grace';   // allowed — we mutate the object\nconsole.log(user.name); // 'Grace'\n\n// user = {} would throw: Assignment to constant variable." },
      { t: 'h', v: 'var — the legacy keyword' },
      { t: 'p', v: 'Before 2015 there was only <code>var</code>. It is <em>function scoped</em> (not block scoped) and is <em>hoisted</em> — the declaration is conceptually lifted to the top of its function and initialised to <code>undefined</code>. This causes surprises, which is why <code>let</code>/<code>const</code> replaced it.' },
      { t: 'code', run: true, v: "console.log(typeof a); // 'undefined' — hoisted, not an error\nvar a = 5;\nconsole.log(a);        // 5\n\n// With let, reading before the declaration throws a ReferenceError\n// (the \"temporal dead zone\")." },
      { t: 'note', v: 'Rule of thumb: <strong>const by default, let when you must reassign, var basically never.</strong>' },
      { t: 'practice', v: [{ mode: 'coding', id: 'classnames', label: 'classNames (clsx) utility' }] },
    ],
  },
  {
    slug: 'data-types',
    part: 'Fundamentals',
    chapter: 'Variables & types',
    title: 'Data types',
    summary: 'The seven primitives, objects, and how typeof behaves (including its famous bug).',
    est: 8,
    blocks: [
      { t: 'p', v: 'JavaScript has eight data types. Seven are <strong>primitives</strong> (immutable single values) and the eighth is <strong>object</strong> (a collection of properties), which also covers arrays, functions, dates and more.' },
      { t: 'ul', v: [
        '<code>string</code> — text, e.g. <code>\'hi\'</code>',
        '<code>number</code> — integers and floats in one type, e.g. <code>42</code>, <code>3.14</code>',
        '<code>bigint</code> — integers beyond <code>Number.MAX_SAFE_INTEGER</code>, e.g. <code>9007199254740993n</code>',
        '<code>boolean</code> — <code>true</code> / <code>false</code>',
        '<code>null</code> — an intentional “no value”',
        '<code>undefined</code> — a value that has not been assigned',
        '<code>symbol</code> — a unique identifier',
        '<code>object</code> — everything else (the non-primitive type)',
      ] },
      { t: 'h', v: 'Checking the type' },
      { t: 'p', v: 'The <code>typeof</code> operator returns a string naming the type. It is the quick way to inspect a value at runtime.' },
      { t: 'code', run: true, v: "console.log(typeof 'hi');      // 'string'\nconsole.log(typeof 42);        // 'number'\nconsole.log(typeof true);      // 'boolean'\nconsole.log(typeof undefined); // 'undefined'\nconsole.log(typeof Symbol());  // 'symbol'\nconsole.log(typeof {});        // 'object'\nconsole.log(typeof console.log); // 'function'" },
      { t: 'warn', v: '<code>typeof null === \'object\'</code> is a long-standing bug in the language that can never be fixed without breaking the web. To test for null specifically, compare with <code>=== null</code>.' },
      { t: 'code', run: true, v: "console.log(typeof null);     // 'object'  (the famous quirk)\nconsole.log(null === null);   // true     (how to actually check)" },
      { t: 'note', v: 'Primitives are copied <em>by value</em>; objects are copied <em>by reference</em>. Two variables pointing at the same object see each other’s changes — a frequent source of bugs and a common interview question.' },
      { t: 'practice', v: [{ mode: 'coding', id: 'deepclone', label: 'Deep clone an object' }, { mode: 'coding', id: 'deepequal', label: 'Deep Equal' }] },
    ],
  },
  {
    slug: 'type-conversions',
    part: 'Fundamentals',
    chapter: 'Variables & types',
    title: 'Type conversions & coercion',
    summary: 'Explicit conversion vs. the implicit coercion that == and + trigger behind your back.',
    est: 9,
    blocks: [
      { t: 'p', v: 'Values often need to switch type. Doing it <strong>explicitly</strong> is clear; the language also does it <strong>implicitly</strong> (“coercion”) in places that catch people out.' },
      { t: 'h', v: 'Explicit conversion' },
      { t: 'code', run: true, v: "console.log(Number('42'));   // 42\nconsole.log(Number(''));     // 0\nconsole.log(Number('12px')); // NaN\nconsole.log(String(42));     // '42'\nconsole.log(Boolean(0));     // false\nconsole.log(Boolean('0'));   // true  (any non-empty string is truthy)" },
      { t: 'h', v: 'Falsy values' },
      { t: 'p', v: 'Eight values convert to <code>false</code> in a boolean context; everything else is truthy. Memorise these:' },
      { t: 'code', run: true, v: "const falsy = [false, 0, -0, 0n, '', null, undefined, NaN];\nconsole.log(falsy.map(Boolean)); // all false\nconsole.log(Boolean([]));        // true  — an empty array is truthy!\nconsole.log(Boolean({}));        // true  — so is an empty object" },
      { t: 'h', v: 'The two faces of +' },
      { t: 'warn', v: 'If <em>either</em> operand of <code>+</code> is a string, the other is coerced to a string and they concatenate. Every other arithmetic operator coerces to number instead.' },
      { t: 'code', run: true, v: "console.log(1 + '2');   // '12'  (string concatenation)\nconsole.log('5' - 2);   // 3     (minus forces numbers)\nconsole.log('5' * '2'); // 10\nconsole.log(true + 1);  // 2     (true → 1)" },
      { t: 'h', v: '== vs ===' },
      { t: 'p', v: 'Loose equality <code>==</code> coerces both sides before comparing; strict equality <code>===</code> does not. Prefer <code>===</code> — it has no surprises.' },
      { t: 'code', run: true, v: "console.log(0 == '');     // false\nconsole.log(0 == '0');    // true   (coercion)\nconsole.log('' == '0');   // false\nconsole.log(null == undefined); // true\nconsole.log(null === undefined); // false" },
      { t: 'note', v: 'The one place <code>==</code> is arguably useful: <code>x == null</code> is a tidy way to check for “null or undefined” in a single test.' },
    ],
  },
  {
    slug: 'operators',
    part: 'Fundamentals',
    chapter: 'Operators & logic',
    title: 'Operators & comparisons',
    summary: 'Arithmetic, the nullish operators, optional chaining, and short-circuit evaluation.',
    est: 8,
    blocks: [
      { t: 'p', v: 'Beyond the basic maths operators, a few modern ones show up constantly in real code and interviews.' },
      { t: 'h', v: 'Logical operators short-circuit' },
      { t: 'p', v: '<code>&&</code> and <code>||</code> do not return booleans — they return one of their operands, and they stop early. <code>a && b</code> returns <code>a</code> if it is falsy, otherwise <code>b</code>. <code>a || b</code> returns <code>a</code> if it is truthy, otherwise <code>b</code>.' },
      { t: 'code', run: true, v: "console.log('' || 'default');     // 'default'\nconsole.log('hi' || 'default');   // 'hi'\nconsole.log(0 && 'never');        // 0  (stops at the falsy side)\n\nconst user = { name: 'Ada' };\nconst name = user.name || 'Anonymous'; // common default pattern\nconsole.log(name);                // 'Ada'" },
      { t: 'h', v: 'Nullish coalescing ??' },
      { t: 'warn', v: 'Using <code>||</code> for defaults is buggy when <code>0</code> or <code>\'\'</code> are valid values, because they are falsy. <code>??</code> only falls back on <code>null</code> or <code>undefined</code>.' },
      { t: 'code', run: true, v: "const count = 0;\nconsole.log(count || 10); // 10  — oops, 0 was valid!\nconsole.log(count ?? 10); // 0   — correct\n\nconst missing = undefined;\nconsole.log(missing ?? 'fallback'); // 'fallback'" },
      { t: 'h', v: 'Optional chaining ?.' },
      { t: 'p', v: '<code>?.</code> safely reads a deep property: if anything along the path is <code>null</code>/<code>undefined</code>, the whole expression yields <code>undefined</code> instead of throwing.' },
      { t: 'code', run: true, v: "const res = { data: { user: null } };\nconsole.log(res.data.user?.name);     // undefined — no crash\nconsole.log(res.data.user?.name ?? 'guest'); // 'guest'\n// res.data.user.name without ?. would throw a TypeError" },
      { t: 'note', v: '<code>?.</code> also works for calls (<code>obj.method?.()</code>) and indexes (<code>arr?.[0]</code>).' },
    ],
  },
  // ───────────────────────── Part 2 · Functions ─────────────────────────
  {
    slug: 'functions',
    part: 'Functions',
    chapter: 'Functions',
    title: 'Functions',
    summary: 'Declarations vs. expressions, parameters and defaults, and first-class functions.',
    est: 9,
    blocks: [
      { t: 'p', v: 'Functions are the main building block of a program. In JavaScript they are <strong>first-class</strong>: you can store them in variables, pass them as arguments, and return them from other functions.' },
      { t: 'h', v: 'Declarations vs. expressions' },
      { t: 'p', v: 'A function <em>declaration</em> is hoisted in full — you can call it before it appears in the source. A function <em>expression</em> (assigned to a variable) is not; the variable follows normal scoping rules.' },
      { t: 'code', run: true, v: "console.log(declared(2)); // 4 — works before the definition\n\nfunction declared(x) { return x * 2; }\n\nconst expressed = function (x) { return x * 3; };\nconsole.log(expressed(2)); // 6" },
      { t: 'h', v: 'Default & rest parameters' },
      { t: 'code', run: true, v: "function greet(name = 'friend') {\n  return 'Hello, ' + name;\n}\nconsole.log(greet());       // 'Hello, friend'\nconsole.log(greet('Ada'));  // 'Hello, Ada'\n\nfunction sum(...nums) {        // rest gathers args into an array\n  return nums.reduce((a, b) => a + b, 0);\n}\nconsole.log(sum(1, 2, 3, 4)); // 10" },
      { t: 'h', v: 'Higher-order functions' },
      { t: 'p', v: 'A function that takes or returns another function is <em>higher-order</em>. This is the foundation of array methods, event handlers, and patterns like currying and composition.' },
      { t: 'code', run: true, v: "function multiplier(factor) {\n  return (n) => n * factor;   // returns a new function\n}\nconst triple = multiplier(3);\nconsole.log(triple(10));        // 30" },
      { t: 'practice', v: [
        { mode: 'coding', id: 'mybind', label: 'Polyfill Function.prototype.bind' },
        { mode: 'coding', id: 'curry', label: 'Implement curry' },
        { mode: 'coding', id: 'pipe', label: 'Implement pipe (compose)' },
      ] },
    ],
  },
  {
    slug: 'arrow-functions',
    part: 'Functions',
    chapter: 'Functions',
    title: 'Arrow functions & this',
    summary: 'The concise syntax, implicit returns, and the crucial way arrows treat this.',
    est: 7,
    blocks: [
      { t: 'p', v: 'Arrow functions are a compact way to write function expressions — but they are not just shorter syntax. They handle <code>this</code> differently, which is the whole reason they exist.' },
      { t: 'h', v: 'Syntax & implicit return' },
      { t: 'code', run: true, v: "const square = (x) => x * x;          // implicit return\nconst add = (a, b) => a + b;\nconst greet = () => 'hi';             // no params\nconst make = () => ({ ok: true });    // wrap object literal in ()\nconsole.log(square(5), add(2, 3), greet(), make().ok);" },
      { t: 'h', v: 'Arrows have no own this' },
      { t: 'warn', v: 'An arrow function does <strong>not</strong> bind its own <code>this</code> — it inherits <code>this</code> from the surrounding scope where it was written. A regular function decides <code>this</code> from <em>how it is called</em>. This difference is constantly tested.' },
      { t: 'code', run: true, v: "const timer = {\n  seconds: 0,\n  // Arrow inherits `this` from `start`, where `this` is `timer`.\n  start() {\n    [1, 2, 3].forEach(() => { this.seconds++; });\n    return this.seconds;\n  },\n};\nconsole.log(timer.start()); // 3 — arrow kept the right `this`\n\n// A regular function callback would have lost `this` here." },
      { t: 'note', v: 'Because arrows have no own <code>this</code>, <code>arguments</code>, or <code>prototype</code>, do not use them as object methods that rely on <code>this</code>, or as constructors.' },
      { t: 'practice', v: [{ mode: 'coding', id: 'once', label: 'Implement once' }] },
    ],
  },
  {
    slug: 'closures',
    part: 'Functions',
    chapter: 'Functions',
    title: 'Variable scope & closures',
    summary: 'The single most-asked JS interview concept: functions that remember the scope they were born in.',
    est: 10,
    blocks: [
      { t: 'p', v: 'A <strong>closure</strong> is a function bundled together with references to the variables from the scope in which it was created. Even after that outer scope has finished running, the inner function still “remembers” those variables.' },
      { t: 'h', v: 'A counter that remembers' },
      { t: 'code', run: true, v: "function makeCounter() {\n  let count = 0;            // private to this counter\n  return () => ++count;     // closes over `count`\n}\nconst next = makeCounter();\nconsole.log(next()); // 1\nconsole.log(next()); // 2\nconsole.log(next()); // 3\n\nconst other = makeCounter();\nconsole.log(other()); // 1 — independent closure" },
      { t: 'p', v: 'Each call to <code>makeCounter</code> creates a fresh <code>count</code> and a fresh closure over it. The variable is effectively <em>private</em> — nothing outside can read or write it directly.' },
      { t: 'h', v: 'The classic loop trap' },
      { t: 'warn', v: 'With <code>var</code>, all loop iterations shared one binding, so deferred callbacks all saw the final value. <code>let</code> creates a new binding per iteration and fixes it.' },
      { t: 'code', run: true, v: "// With let, each iteration captures its own i\nconst fns = [];\nfor (let i = 0; i < 3; i++) fns.push(() => i);\nconsole.log(fns.map((f) => f())); // [0, 1, 2]\n\n// With var it would log [3, 3, 3]." },
      { t: 'note', v: 'Closures power data privacy, memoization, debounce/throttle, function factories, and React hooks. If you understand the counter above, you understand most of them.' },
      { t: 'practice', v: [
        { mode: 'coding', id: 'memoize', label: 'Implement memoize' },
        { mode: 'coding', id: 'debounce', label: 'Implement debounce' },
        { mode: 'coding', id: 'throttle', label: 'Implement throttle' },
      ] },
    ],
  },
  // ───────────────────────── Part 3 · Objects & arrays ─────────────────────────
  {
    slug: 'objects',
    part: 'Objects & arrays',
    chapter: 'Objects',
    title: 'Objects',
    summary: 'Creating, reading and iterating objects; shorthand, computed keys, and copying.',
    est: 8,
    blocks: [
      { t: 'p', v: 'An <strong>object</strong> stores keyed data as <code>key: value</code> pairs. Keys are strings (or symbols); values can be anything, including other objects and functions.' },
      { t: 'code', run: true, v: "const user = {\n  name: 'Ada',\n  age: 36,\n  greet() { return 'Hi, ' + this.name; }, // method shorthand\n};\nconsole.log(user.name);     // dot access\nconsole.log(user['age']);   // bracket access\nconsole.log(user.greet());  // 'Hi, Ada'" },
      { t: 'h', v: 'Shorthand & computed keys' },
      { t: 'code', run: true, v: "const name = 'Grace', role = 'admin';\nconst person = { name, role };           // property shorthand\nconst key = 'level';\nconst config = { [key]: 5 };              // computed key\nconsole.log(person); // { name: 'Grace', role: 'admin' }\nconsole.log(config); // { level: 5 }" },
      { t: 'h', v: 'Iterating' },
      { t: 'code', run: true, v: "const scores = { math: 90, art: 80 };\nconsole.log(Object.keys(scores));    // ['math', 'art']\nconsole.log(Object.values(scores));  // [90, 80]\nconsole.log(Object.entries(scores)); // [['math',90],['art',80]]\nfor (const [k, v] of Object.entries(scores)) console.log(k, v);" },
      { t: 'h', v: 'Copying (shallow)' },
      { t: 'warn', v: 'Spread and <code>Object.assign</code> copy only one level deep — nested objects are still shared by reference. For a fully independent copy you need a deep clone.' },
      { t: 'code', run: true, v: "const a = { x: 1, nested: { y: 2 } };\nconst b = { ...a };       // shallow copy\nb.x = 99;\nb.nested.y = 99;          // mutates a.nested too!\nconsole.log(a.x);         // 1  — top level is independent\nconsole.log(a.nested.y);  // 99 — nested was shared" },
      { t: 'practice', v: [
        { mode: 'coding', id: 'deepclone', label: 'Deep clone an object' },
        { mode: 'coding', id: 'flattenobject', label: 'Flatten an object' },
      ] },
    ],
  },
  {
    slug: 'this-keyword',
    part: 'Objects & arrays',
    chapter: 'Objects',
    title: 'Object methods and "this"',
    summary: 'What this points at, how the call site decides it, and how to pin it with bind/call/apply.',
    est: 10,
    blocks: [
      { t: 'p', v: 'Inside a regular function, <code>this</code> refers to the object the function was called <em>on</em>. The value is decided at the <strong>call site</strong>, not where the function was defined — which is what makes it tricky.' },
      { t: 'h', v: 'The call site decides' },
      { t: 'code', run: true, v: "const user = {\n  name: 'Ada',\n  greet() { return 'Hi, ' + this.name; },\n};\nconsole.log(user.greet());      // 'Hi, Ada'  — called on user\n\nconst fn = user.greet;          // detached from user\n// fn() now has the wrong `this` (undefined in strict mode)\nconsole.log(typeof fn);          // 'function'" },
      { t: 'warn', v: 'Passing a method as a callback (e.g. <code>setTimeout(user.greet)</code>) detaches it from its object, so <code>this</code> is lost. This is one of the most common JS bugs.' },
      { t: 'h', v: 'Fixing this with bind / call / apply' },
      { t: 'p', v: '<code>call</code> and <code>apply</code> invoke a function immediately with a chosen <code>this</code>; <code>bind</code> returns a new function permanently locked to that <code>this</code>.' },
      { t: 'code', run: true, v: "function greet(greeting) { return greeting + ', ' + this.name; }\nconst user = { name: 'Ada' };\n\nconsole.log(greet.call(user, 'Hi'));   // 'Hi, Ada'\nconsole.log(greet.apply(user, ['Yo'])); // 'Yo, Ada' (args as array)\n\nconst boundGreet = greet.bind(user);\nconsole.log(boundGreet('Hello'));      // 'Hello, Ada' — stays bound" },
      { t: 'note', v: 'Arrow functions sidestep all of this by capturing <code>this</code> from their surrounding scope — see the Arrow functions lesson.' },
      { t: 'practice', v: [{ mode: 'coding', id: 'mybind', label: 'Polyfill Function.prototype.bind' }] },
    ],
  },
  {
    slug: 'array-methods',
    part: 'Objects & arrays',
    chapter: 'Arrays',
    title: 'Array methods: map, filter, reduce',
    summary: 'The functional trio that replaces most loops, plus the mutate-vs-copy distinction.',
    est: 11,
    blocks: [
      { t: 'p', v: 'Most array work in modern JavaScript is done with a handful of higher-order methods rather than manual <code>for</code> loops. The big three are <code>map</code>, <code>filter</code>, and <code>reduce</code>.' },
      { t: 'h', v: 'map — transform every item' },
      { t: 'code', run: true, v: "const nums = [1, 2, 3, 4];\nconst doubled = nums.map((n) => n * 2);\nconsole.log(doubled); // [2, 4, 6, 8]\nconsole.log(nums);    // [1, 2, 3, 4] — original untouched" },
      { t: 'h', v: 'filter — keep some items' },
      { t: 'code', run: true, v: "const nums = [1, 2, 3, 4, 5, 6];\nconst evens = nums.filter((n) => n % 2 === 0);\nconsole.log(evens); // [2, 4, 6]" },
      { t: 'h', v: 'reduce — collapse to a single value' },
      { t: 'p', v: '<code>reduce</code> walks the array carrying an <em>accumulator</em>. It is the most general of the three — you can build <code>map</code>, <code>filter</code>, sums, groupings and more on top of it.' },
      { t: 'code', run: true, v: "const nums = [1, 2, 3, 4];\nconst total = nums.reduce((acc, n) => acc + n, 0);\nconsole.log(total); // 10\n\n// Group words by first letter\nconst words = ['apple', 'banana', 'avocado', 'cherry'];\nconst byLetter = words.reduce((acc, w) => {\n  (acc[w[0]] ||= []).push(w);\n  return acc;\n}, {});\nconsole.log(byLetter); // { a: ['apple','avocado'], b: [...], c: [...] }" },
      { t: 'warn', v: 'Know which methods mutate. <code>map</code>/<code>filter</code>/<code>slice</code>/<code>concat</code> return new arrays; <code>push</code>/<code>splice</code>/<code>sort</code>/<code>reverse</code> change the original in place.' },
      { t: 'code', run: true, v: "const a = [3, 1, 2];\nconst sorted = [...a].sort();  // copy first to avoid mutating a\nconsole.log(sorted); // [1, 2, 3]\nconsole.log(a);      // [3, 1, 2]" },
      { t: 'practice', v: [
        { mode: 'coding', id: 'mymap', label: 'Polyfill Array.prototype.map' },
        { mode: 'coding', id: 'myfilter', label: 'Polyfill Array.prototype.filter' },
        { mode: 'coding', id: 'myreduce', label: 'Polyfill Array.prototype.reduce' },
        { mode: 'coding', id: 'flatten', label: 'Flatten a nested array' },
        { mode: 'coding', id: 'groupby', label: 'Implement groupBy' },
      ] },
    ],
  },
  // ───────────────────────── Part 4 · Asynchronous JS ─────────────────────────
  {
    slug: 'promises-async-await',
    part: 'Asynchronous JS',
    chapter: 'Async',
    title: 'Promises & async/await',
    summary: 'Modelling future values, chaining, error handling, and the await syntax that reads like sync code.',
    est: 12,
    blocks: [
      { t: 'p', v: 'A <strong>Promise</strong> represents a value that is not ready yet — the result of an async operation. It is in one of three states: <em>pending</em>, <em>fulfilled</em> (resolved with a value), or <em>rejected</em> (failed with an error).' },
      { t: 'h', v: 'Consuming a promise' },
      { t: 'code', run: true, v: "function later(value, ms) {\n  return new Promise((resolve) => setTimeout(() => resolve(value), ms));\n}\nlater('done', 50)\n  .then((v) => console.log('got:', v))   // got: done\n  .catch((err) => console.log('err:', err));" },
      { t: 'h', v: 'async / await' },
      { t: 'p', v: '<code>await</code> pauses an <code>async</code> function until a promise settles, then resumes with its value. It reads top-to-bottom like synchronous code while staying non-blocking. Wrap it in <code>try/catch</code> for errors.' },
      { t: 'code', run: true, v: "function later(value, ms) {\n  return new Promise((r) => setTimeout(() => r(value), ms));\n}\nasync function run() {\n  try {\n    const a = await later('first', 30);\n    const b = await later('second', 30);\n    console.log(a, b); // 'first' 'second'\n  } catch (e) {\n    console.log('failed:', e);\n  }\n}\nrun();" },
      { t: 'h', v: 'Running in parallel' },
      { t: 'warn', v: 'Awaiting in sequence is slow when the tasks are independent. Kick them off together and <code>await Promise.all</code> to run them concurrently.' },
      { t: 'code', run: true, v: "function later(v, ms) { return new Promise((r) => setTimeout(() => r(v), ms)); }\nasync function run() {\n  // Both timers run at the same time → ~50ms, not 100ms\n  const [a, b] = await Promise.all([later('A', 50), later('B', 50)]);\n  console.log(a, b); // 'A' 'B'\n}\nrun();" },
      { t: 'practice', v: [
        { mode: 'coding', id: 'promiseall', label: 'Polyfill Promise.all' },
        { mode: 'coding', id: 'promiserace', label: 'Polyfill Promise.race' },
        { mode: 'coding', id: 'promisify', label: 'Promisify a callback function' },
        { mode: 'coding', id: 'retrypromise', label: 'Retry a promise with backoff' },
      ] },
    ],
  },
  {
    slug: 'event-loop',
    part: 'Asynchronous JS',
    chapter: 'Async',
    title: 'The event loop: microtasks & macrotasks',
    summary: 'Why setTimeout(…, 0) runs after a resolved promise, and how the queues are drained.',
    est: 10,
    blocks: [
      { t: 'p', v: 'JavaScript runs on a single thread. The <strong>event loop</strong> is what lets it stay responsive: it runs your synchronous code to completion, then pulls queued callbacks to run next. Understanding the order is a classic interview question.' },
      { t: 'h', v: 'Two queues, different priority' },
      { t: 'ul', v: [
        '<strong>Microtasks</strong> — resolved promise callbacks (<code>.then</code>), <code>queueMicrotask</code>. Drained <em>completely</em> after the current synchronous run, before any rendering or macrotask.',
        '<strong>Macrotasks</strong> — <code>setTimeout</code>, <code>setInterval</code>, I/O, UI events. One is taken per loop iteration, then the microtask queue is fully drained again.',
      ] },
      { t: 'h', v: 'Predict the output' },
      { t: 'code', run: true, v: "console.log('1: sync start');\n\nsetTimeout(() => console.log('4: timeout (macrotask)'), 0);\n\nPromise.resolve().then(() => console.log('3: promise (microtask)'));\n\nconsole.log('2: sync end');\n\n// Order: 1, 2, 3, 4\n// All sync first → microtasks → macrotasks." },
      { t: 'p', v: 'Even with a <code>0ms</code> timeout, the promise callback runs first: microtasks always drain before the next macrotask. This is the key insight.' },
      { t: 'note', v: 'There is an interactive event-loop stepper in the Learn guide that animates the call stack and both queues — worth a look alongside this lesson.' },
      { t: 'practice', v: [
        { mode: 'coding', id: 'setinterval', label: 'setInterval using setTimeout' },
        { mode: 'coding', id: 'asyncqueue', label: 'Async Queue with concurrency' },
      ] },
    ],
  },
];

// Merge the Phase 2 batch and order by part so reading flow (prev/next) and the
// table of contents follow a sensible curriculum order. Array.prototype.sort is
// stable, so lessons keep their definition order within a part.
const PART_ORDER = ['Fundamentals', 'Functions', 'Objects & arrays', 'Prototypes & classes', 'Error handling', 'Asynchronous JS', 'Modules', 'Browser: the DOM', 'Storage', 'Network', 'Binary & files', 'Web components', 'Performance & concurrency', 'Patterns & practices', 'Security', 'TypeScript'];
export const lessons = [...baseLessons, ...moreLessons, ...moreLessons2, ...moreLessons3, ...moreLessons4, ...moreLessons5, ...moreLessons6, ...moreLessons7, ...moreLessons8].sort(
  (a, b) => PART_ORDER.indexOf(a.part) - PART_ORDER.indexOf(b.part)
);

// ── Table-of-contents structure: Part → Chapter → ordered lessons ──
export const tutorialParts = (() => {
  const parts = [];
  for (const l of lessons) {
    let part = parts.find((p) => p.part === l.part);
    if (!part) { part = { part: l.part, chapters: [] }; parts.push(part); }
    let chap = part.chapters.find((c) => c.chapter === l.chapter);
    if (!chap) { chap = { chapter: l.chapter, lessons: [] }; part.chapters.push(chap); }
    chap.lessons.push(l);
  }
  return parts;
})();

export const lessonBySlug = (slug) => lessons.find((l) => l.slug === slug) || null;

export function adjacentLessons(slug) {
  const i = lessons.findIndex((l) => l.slug === slug);
  return { prev: i > 0 ? lessons[i - 1] : null, next: i >= 0 && i < lessons.length - 1 ? lessons[i + 1] : null };
}

// Count of distinct practice links across the tutorial (for the TOC blurb).
export const lessonCount = lessons.length;
