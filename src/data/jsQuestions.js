// JavaScript interview QUESTIONS (not lessons). Each question is its own
// indexable page. Content is original — written in our own words and
// cross-checked against the language's documented behaviour (the ECMAScript
// spec and MDN); no prose or code is reproduced from any source.
//
// Block vocab (a subset of the React question schema — no demo/diagram here):
//   { t:'p'|'h'|'ul'|'ol'|'note'|'warn', v }   prose ('p' may contain authored inline HTML; escape bare < as &lt;)
//   { t:'code', v, caption? }                   static, highlighted JS (never executable here)
//   { t:'practice', v:[{mode,id,label}] }        links into real practice drills

export const JS_THEMES = [
  { id: 'types', title: 'Types, Coercion & Equality', blurb: 'Primitives, == vs ===, coercion traps, NaN, null vs undefined.' },
  { id: 'scope', title: 'Scope, Closures & this', blurb: 'Lexical scope, hoisting, the TDZ, closures, and how this binds.' },
  { id: 'async', title: 'Async & the Event Loop', blurb: 'The call stack, microtasks vs macrotasks, promises, async/await.' },
  { id: 'objects', title: 'Objects, Prototypes & Classes', blurb: 'The prototype chain, property descriptors, classes, inheritance.' },
  { id: 'functions', title: 'Functions & Functional JS', blurb: 'First-class functions, higher-order functions, currying, composition, immutability.' },
  { id: 'runtime', title: 'Engine, Memory & Modules', blurb: 'How engines run JS, garbage collection, memory leaks, ES modules.' },
];

// ---- The 20 questions ------------------------------------------------------
// Every question is authored (carries a `blocks` array). The export helpers
// below still filter on `blocks` so a future stub renders correctly.

export const jsQuestions = [
  // ===== Theme 1 — Types, Coercion & Equality =====
  {
    slug: 'equality-coercion-algorithm', theme: 'types', num: 1, est: 10,
    title: '== vs === and the coercion algorithm behind ==',
    tagline: 'What loose equality actually does, step by step — and why === is the default.',
    tags: ['Equality', 'Coercion', '=='],
    blocks: [
      { t: 'p', v: 'JavaScript has two equality operators that look almost identical but answer different questions. <strong>Strict equality</strong> (<code>===</code>) asks "are these the same type <em>and</em> the same value?" — if the operands are of different types it returns <code>false</code> immediately, no conversion. <strong>Loose equality</strong> (<code>==</code>) asks "could these be made equal after a type conversion?" — and that conversion is where the surprises live.' },
      { t: 'h', v: 'What === does' },
      { t: 'p', v: 'Strict equality compares without coercion. Same type, same value → equal. There are exactly two edge cases worth memorising: <code>NaN === NaN</code> is <code>false</code> (NaN is never equal to anything, including itself), and <code>+0 === -0</code> is <code>true</code> even though they are technically distinct values. Objects compare by reference — two distinct objects with identical contents are not <code>===</code>.' },
      { t: 'h', v: 'The == algorithm' },
      { t: 'p', v: 'When the two operands have the <em>same</em> type, <code>==</code> behaves exactly like <code>===</code>. The coercion only kicks in for mixed types, following these rules (paraphrased from the spec’s Abstract Equality Comparison):' },
      { t: 'ol', v: [
        '<code>null == undefined</code> is <code>true</code>, and neither is loosely equal to anything else (not even <code>0</code> or <code>\'\'</code>). This pair is its own little club.',
        'Number vs string → the <strong>string</strong> is converted to a number, then compared numerically.',
        'Boolean vs anything → the <strong>boolean</strong> is converted to a number first (<code>true</code>→<code>1</code>, <code>false</code>→<code>0</code>), then the comparison restarts.',
        'Object vs primitive → the <strong>object</strong> is converted to a primitive (via <code>valueOf</code>/<code>toString</code>), then the comparison restarts.',
        'BigInt vs number → compared by mathematical value.',
      ] },
      { t: 'code', caption: 'Each line is the algorithm above in action.', v: `'' == 0          // true  — '' -> 0
'0' == 0         // true  — '0' -> 0
false == ''      // true  — both -> 0
false == '0'     // true  — both -> 0
null == 0        // false — null only == undefined
null == undefined// true
[] == 0          // true  — [] -> '' -> 0
[] == ''         // true  — [] -> ''
[0] == false     // true  — false->0, [0]->'0'->0` },
      { t: 'warn', v: 'Gotcha — <code>==</code> is not transitive. <code>\'\' == 0</code> is true and <code>0 == \'0\'</code> is true, but <code>\'\' == \'0\'</code> is <strong>false</strong> (two strings, no coercion, different text). Any rule that breaks transitivity is a footgun in disguise.' },
      { t: 'h', v: 'So when do you ever use ==?' },
      { t: 'p', v: 'There is exactly one idiom worth keeping: <code>x == null</code> as a concise check for "is x either <code>null</code> or <code>undefined</code>?" It reads cleanly and is the one place where the coercion rules are an asset rather than a liability. For everything else, default to <code>===</code> so the reader never has to run the algorithm in their head.' },
      { t: 'note', v: 'Note — most style guides and linters mandate <code>===</code> precisely because <code>==</code>’s rules are non-obvious. Knowing the algorithm is an interview signal; using <code>==</code> in production rarely is.' },
      { t: 'practice', v: [{ mode: 'output', label: 'Guess-the-output drills on coercion' }, { mode: 'quiz', label: 'Equality & coercion MCQ quiz' }] },
    ],
  },
  {
    slug: 'typeof-null-nan-wrappers', theme: 'types', num: 2, est: 9,
    title: 'typeof null, NaN, and the wrapper objects',
    tagline: 'The famous typeof bug, why NaN is a number, and the trap of new Number().',
    tags: ['typeof', 'NaN', 'Primitives'],
    blocks: [
      { t: 'p', v: 'JavaScript has seven primitive types (<code>string</code>, <code>number</code>, <code>bigint</code>, <code>boolean</code>, <code>undefined</code>, <code>symbol</code>, <code>null</code>) plus objects. The <code>typeof</code> operator is the usual way to interrogate a value’s type, but it has two well-known quirks that interviewers love.' },
      { t: 'h', v: 'typeof null === "object"' },
      { t: 'p', v: 'This is a genuine, ancient bug preserved for backward compatibility. In the first JS implementation, values were tagged by a type bit pattern; objects had a tag of <code>0</code>, and the <code>null</code> pointer was also all-zeros, so <code>typeof null</code> fell through to <code>"object"</code>. A proposal to fix it was rejected because too much code already depends on the behaviour. To test for null specifically, use <code>value === null</code>.' },
      { t: 'h', v: 'NaN is a number' },
      { t: 'p', v: '<code>NaN</code> ("not a number") is, paradoxically, of type <code>number</code> — it is the numeric result of an operation that cannot produce a meaningful number, like <code>0/0</code> or <code>Number(\'abc\')</code>. Its defining property is that it is <strong>not equal to itself</strong>: <code>NaN === NaN</code> is <code>false</code>. That is why you cannot test for it with <code>===</code>.' },
      { t: 'code', caption: 'Detecting NaN correctly.', v: `typeof NaN            // 'number'
NaN === NaN           // false
Number.isNaN(NaN)     // true  — the reliable check
Number.isNaN('abc')   // false — does NOT coerce
isNaN('abc')          // true  — the GLOBAL isNaN coerces first (avoid)
Object.is(NaN, NaN)   // true  — Object.is treats NaN as equal to itself` },
      { t: 'warn', v: 'Gotcha — the global <code>isNaN()</code> coerces its argument to a number first, so <code>isNaN(\'abc\')</code> is <code>true</code> and <code>isNaN(\'\')</code> is <code>false</code>. Prefer <code>Number.isNaN()</code>, which only returns <code>true</code> for the actual <code>NaN</code> value with no coercion.' },
      { t: 'h', v: 'The wrapper objects' },
      { t: 'p', v: 'Primitives are not objects, yet you can write <code>\'hi\'.toUpperCase()</code>. The engine transparently wraps the primitive in a temporary <code>String</code> object, calls the method, then discards the wrapper. The constructors <code>String</code>, <code>Number</code>, and <code>Boolean</code> exist for this — but calling them with <code>new</code> creates a real, persistent object, which is almost never what you want.' },
      { t: 'code', caption: 'Why new Boolean is a trap.', v: `const x = new Boolean(false);
typeof x          // 'object'
x === false       // false — it's a wrapper, not the primitive
if (x) { /* runs! */ }  // every object is truthy, even Boolean(false)

// Used as a FUNCTION (no new), they coerce — which IS useful:
Boolean(0)        // false
Number('42')      // 42
String(null)      // 'null'` },
      { t: 'note', v: 'Note — use <code>String(x)</code>, <code>Number(x)</code>, <code>Boolean(x)</code> as plain functions to convert. Never use them with <code>new</code>. The only constructors you genuinely instantiate are things like <code>Object</code>, <code>Array</code>, <code>Map</code>, and your own classes.' },
      { t: 'p', v: 'One more: <code>typeof function(){}</code> is <code>\'function\'</code>, even though functions are objects. It is a special case in the operator so you can distinguish callable values.' },
      { t: 'practice', v: [{ mode: 'quiz', label: 'Types & typeof MCQ quiz' }] },
    ],
  },
  {
    slug: 'truthiness-and-coercion-traps', theme: 'types', num: 3, est: 9,
    title: 'Truthiness, falsy values, and common coercion traps',
    tagline: 'The eight falsy values, ?? vs ||, and the operators that surprise people.',
    tags: ['Truthy', 'Falsy', 'Nullish'],
    blocks: [
      { t: 'p', v: 'Every value in JavaScript is either <strong>truthy</strong> or <strong>falsy</strong> when used in a boolean context (an <code>if</code>, <code>&amp;&amp;</code>, <code>||</code>, a ternary). Rather than memorise what is truthy, memorise the short, fixed list of <strong>falsy</strong> values — everything else is truthy.' },
      { t: 'h', v: 'The falsy values' },
      { t: 'ul', v: [
        '<code>false</code>',
        '<code>0</code>, <code>-0</code>, and <code>0n</code> (the BigInt zero)',
        '<code>\'\'</code> (the empty string)',
        '<code>null</code>',
        '<code>undefined</code>',
        '<code>NaN</code>',
      ] },
      { t: 'note', v: 'Note — that’s the whole list. <code>\'0\'</code>, <code>\'false\'</code>, <code>[]</code>, <code>{}</code>, and <code>function(){}</code> are all <strong>truthy</strong>. An empty array and an empty object are truthy, which trips up people coming from languages where empty collections are falsy.' },
      { t: 'h', v: 'The trap with ||' },
      { t: 'p', v: 'The logical OR operator returns the first <em>truthy</em> operand (or the last one if all are falsy). That makes <code>value || fallback</code> a popular default-value idiom — but it fires on <em>any</em> falsy value, so a legitimate <code>0</code> or <code>\'\'</code> gets thrown away.' },
      { t: 'code', caption: '|| vs ?? — the difference is which values count as "missing".', v: `function setVolume(level) {
  // ❌ if level is 0, this silently becomes 50
  const v1 = level || 50;
  // ✅ only null/undefined trigger the fallback; 0 is kept
  const v2 = level ?? 50;
  return { v1, v2 };
}
setVolume(0);   // { v1: 50, v2: 0 }
setVolume();    // { v1: 50, v2: 50 }` },
      { t: 'p', v: 'The <strong>nullish coalescing</strong> operator <code>??</code> only falls back for <code>null</code> and <code>undefined</code>, treating <code>0</code>, <code>\'\'</code>, and <code>false</code> as real values. Reach for <code>??</code> when "absent" means literally null/undefined, and <code>||</code> when you genuinely want any falsy value replaced.' },
      { t: 'h', v: 'Logical operators return operands, not booleans' },
      { t: 'p', v: '<code>&amp;&amp;</code> and <code>||</code> do <em>not</em> return <code>true</code>/<code>false</code> — they short-circuit and return one of the operands. <code>\'a\' &amp;&amp; \'b\'</code> is <code>\'b\'</code>; <code>0 || \'x\'</code> is <code>\'x\'</code>. This is why <code>cond &amp;&amp; &lt;Thing/&gt;</code> works in JSX, and why <code>count &amp;&amp; &lt;Badge/&gt;</code> renders a stray <code>0</code> when count is zero.' },
      { t: 'h', v: 'The + operator overloads onto strings' },
      { t: 'p', v: 'Binary <code>+</code> means addition <em>or</em> concatenation depending on its operands. If either side is a string (after coercing objects to primitives), it concatenates; otherwise it adds. Every other arithmetic operator (<code>-</code>, <code>*</code>, <code>/</code>) always coerces to number, which is why <code>\'5\' - 1</code> is <code>4</code> but <code>\'5\' + 1</code> is <code>\'51\'</code>.' },
      { t: 'code', caption: 'The classic + surprises.', v: `1 + '2'        // '12'   — string wins
'5' - 1        // 4      — minus forces number
[] + []        // ''     — both -> ''
[] + {}        // '[object Object]'
+'42'          // 42     — unary + coerces to number
+''            // 0
+[]            // 0
+{}            // NaN` },
      { t: 'warn', v: 'Gotcha — to coerce to a boolean explicitly, use <code>Boolean(x)</code> or the double-bang <code>!!x</code>. Relying on implicit truthiness inside conditions is fine; relying on it to <em>store</em> a boolean (e.g. returning <code>x &amp;&amp; x.length</code>) leaks the operand instead of a real boolean.' },
      { t: 'practice', v: [{ mode: 'output', label: 'Guess-the-output drills on coercion' }] },
    ],
  },
  {
    slug: 'value-vs-reference-cloning', theme: 'types', num: 4, est: 10,
    title: 'Value vs reference, and how to clone correctly',
    tagline: 'Why mutating a copy changes the original, and shallow vs deep cloning.',
    tags: ['Reference', 'Cloning', 'Immutability'],
    blocks: [
      { t: 'p', v: 'JavaScript variables hold one of two things: a <strong>primitive value</strong> (number, string, boolean, etc.) stored directly, or a <strong>reference</strong> to an object stored elsewhere. Assignment and argument passing copy whatever the variable holds — so primitives are copied by value, and objects are copied by reference (the reference is copied, not the object).' },
      { t: 'code', caption: 'Same object, two names.', v: `let a = 1, b = a;
b = 2;
a;              // 1  — primitives are independent

const o1 = { n: 1 };
const o2 = o1;  // copies the REFERENCE
o2.n = 2;
o1.n;           // 2  — both names point at one object
o1 === o2;      // true` },
      { t: 'note', v: 'Note — JavaScript is always pass-by-value. The subtlety is that for objects, the value being passed <em>is the reference</em>. So a function can mutate the object you handed it (its properties), but reassigning the parameter does not affect your variable.' },
      { t: 'h', v: 'Comparison follows the same rule' },
      { t: 'p', v: 'Primitives compare by value; objects compare by identity. <code>{} === {}</code> is <code>false</code> because they are two different objects. There is no built-in operator for "do these objects have the same contents" — you write a structural comparison yourself or reach for a library.' },
      { t: 'h', v: 'Shallow copy' },
      { t: 'p', v: 'A shallow copy duplicates the top level but shares the nested references. <code>{ ...obj }</code>, <code>Object.assign({}, obj)</code>, <code>arr.slice()</code>, and <code>[...arr]</code> all copy one level deep. That is exactly what you want for React state updates at the top level, but it means nested objects are still shared.' },
      { t: 'code', caption: 'Shallow copy shares the nested object.', v: `const orig = { name: 'A', addr: { city: 'NY' } };
const copy = { ...orig };
copy.name = 'B';      // independent — primitive
copy.addr.city = 'LA';// SHARED — mutates orig too
orig.addr.city;       // 'LA'` },
      { t: 'h', v: 'Deep copy' },
      { t: 'p', v: 'A deep copy recursively duplicates every level so nothing is shared. The modern built-in is <code>structuredClone()</code>, which handles nested objects, arrays, <code>Map</code>, <code>Set</code>, <code>Date</code>, typed arrays, and even circular references. It does <strong>not</strong> clone functions, DOM nodes, or prototype chains (the clone is a plain object), and it throws on values it cannot handle.' },
      { t: 'code', caption: 'structuredClone vs the JSON trick.', v: `const deep = structuredClone(orig); // best general-purpose option

// The old JSON round-trip — works only for JSON-safe data:
const j = JSON.parse(JSON.stringify(orig));
// loses: functions, undefined, Symbol keys, Map/Set
// mangles: Date -> string, NaN/Infinity -> null
// throws:  on circular references` },
      { t: 'warn', v: 'Gotcha — the <code>JSON.parse(JSON.stringify(x))</code> trick is everywhere, but it silently drops <code>undefined</code> values and functions, turns <code>Date</code> objects into strings, and throws on circular references. Use it only when you know the data is plain JSON; otherwise prefer <code>structuredClone</code>.' },
      { t: 'practice', v: [{ mode: 'coding', id: 'deepclone', label: 'Implement a deep clone from scratch' }] },
    ],
  },

  // ===== Theme 2 — Scope, Closures & this =====
  {
    slug: 'closures-explained', theme: 'scope', num: 5, est: 10,
    title: 'Closures: what they are, why they matter, and their cost',
    tagline: 'How a function remembers its birthplace, and the patterns built on top of it.',
    tags: ['Closures', 'Scope', 'Memory'],
    blocks: [
      { t: 'p', v: 'A <strong>closure</strong> is the combination of a function and the lexical environment in which it was declared. Put plainly: a function keeps access to the variables of the scope where it was <em>defined</em>, even after that outer scope has finished executing. Closures are not a feature you opt into — every function in JavaScript is a closure over its surroundings.' },
      { t: 'code', caption: 'The counter keeps its own private count.', v: `function makeCounter() {
  let count = 0;             // lives in makeCounter's scope
  return function () {
    count += 1;              // closes over count
    return count;
  };
}
const next = makeCounter();
next(); // 1
next(); // 2  — count survived after makeCounter returned` },
      { t: 'h', v: 'Why count survives' },
      { t: 'p', v: 'When <code>makeCounter</code> returns, you would expect its local <code>count</code> to be cleaned up. But the returned function still <em>references</em> <code>count</code>, so the engine keeps that variable’s binding alive on the heap for as long as the inner function is reachable. The inner function does not get a snapshot of the value — it shares the live binding, which is why successive calls increment the same variable.' },
      { t: 'h', v: 'What closures are used for' },
      { t: 'ul', v: [
        '<strong>Data privacy / encapsulation</strong> — variables in the enclosing scope are inaccessible from outside, so closures emulate private state (the module pattern, factory functions).',
        '<strong>Stateful callbacks</strong> — event handlers, <code>setTimeout</code> callbacks, and array iteration callbacks all capture the variables they need from where they were written.',
        '<strong>Partial application & currying</strong> — returning a function that has "baked in" some arguments relies on closing over them.',
        '<strong>Memoization</strong> — a cache object lives in the closure, persisting across calls.',
      ] },
      { t: 'h', v: 'The memory cost' },
      { t: 'p', v: 'Because a closure pins its captured variables in memory, a long-lived closure can keep large objects alive that would otherwise be collected. This is a common source of memory leaks: an event listener that closes over a big data structure, never removed, keeps that structure reachable forever.' },
      { t: 'warn', v: 'Gotcha — a closure captures the <em>whole</em> variable binding, not just the part you use. If a closure references one field of a large object, the entire object stays alive. Detach listeners when done, and avoid capturing more than you need in long-lived callbacks.' },
      { t: 'note', v: 'Note — closures capture variables, not values. Two functions defined in the same scope share the same bindings; mutating a captured variable in one is visible to the other. The classic loop-variable bug (covered in its own question) is exactly this behaviour biting you.' },
      { t: 'practice', v: [{ mode: 'coding', id: 'once', label: 'Build a once() that runs a function a single time' }, { mode: 'quiz', label: 'Closures & scope MCQ quiz' }] },
    ],
  },
  {
    slug: 'var-let-const-hoisting-tdz', theme: 'scope', num: 6, est: 10,
    title: 'var vs let vs const, hoisting, and the TDZ',
    tagline: 'Function scope vs block scope, why let "hoists" but throws, and const’s real guarantee.',
    tags: ['Hoisting', 'TDZ', 'let/const'],
    blocks: [
      { t: 'p', v: 'The three declaration keywords differ along two axes: <strong>scope</strong> (where the variable is visible) and <strong>initialization timing</strong> (when you can read it). Getting these right explains most "why is this undefined / why did this throw" puzzles.' },
      { t: 'h', v: 'Scope' },
      { t: 'ul', v: [
        '<code>var</code> is <strong>function-scoped</strong> — it ignores blocks. A <code>var</code> inside an <code>if</code> or <code>for</code> is visible throughout the entire enclosing function.',
        '<code>let</code> and <code>const</code> are <strong>block-scoped</strong> — visible only within the nearest <code>{ }</code>. Re-declaring with <code>let</code>/<code>const</code> in the same scope is a syntax error.',
      ] },
      { t: 'h', v: 'Hoisting and the TDZ' },
      { t: 'p', v: 'All declarations are "hoisted" — the engine registers them at the top of their scope during compilation. The difference is what state they are in. A <code>var</code> is hoisted <em>and initialised to <code>undefined</code></em>, so reading it before its assignment gives <code>undefined</code>. A <code>let</code>/<code>const</code> is hoisted but <strong>not</strong> initialised; from the top of the scope until the declaration line it sits in the <strong>Temporal Dead Zone</strong>, and any access throws a <code>ReferenceError</code>.' },
      { t: 'code', caption: 'Same position, three behaviours.', v: `console.log(a); // undefined — var is hoisted & initialised
var a = 1;

console.log(b); // ReferenceError — b is in the TDZ
let b = 2;

console.log(c); // ReferenceError — TDZ again
const c = 3;` },
      { t: 'note', v: 'Note — the TDZ is a feature, not a quirk. It turns "used before declared" from a silent <code>undefined</code> bug into a loud error, which is one of the main reasons to prefer <code>let</code>/<code>const</code> over <code>var</code>.' },
      { t: 'h', v: 'Function vs variable hoisting' },
      { t: 'p', v: 'Function <em>declarations</em> are hoisted entirely — body and all — so you can call them above their definition. Function <em>expressions</em> assigned to a <code>var</code> are not: only the variable is hoisted (as <code>undefined</code>), so calling it early throws "x is not a function".' },
      { t: 'h', v: 'What const actually guarantees' },
      { t: 'p', v: '<code>const</code> means the <strong>binding</strong> cannot be reassigned — not that the value is immutable. A <code>const</code> object can still have its properties mutated; you just cannot point the name at a different object. For true immutability you need <code>Object.freeze</code> (shallow) or an immutable data structure.' },
      { t: 'code', caption: 'const locks the binding, not the contents.', v: `const arr = [1, 2];
arr.push(3);   // OK — mutating the array
arr;           // [1, 2, 3]
arr = [];      // TypeError — reassigning the binding

const frozen = Object.freeze({ x: 1 });
frozen.x = 2;  // silently ignored (throws in strict mode)
frozen.x;      // 1 — but only one level deep` },
      { t: 'warn', v: 'Gotcha — <code>Object.freeze</code> is shallow. A frozen object can still have mutable nested objects. Default to <code>const</code> for everything; reach for <code>let</code> only when you genuinely reassign, and avoid <code>var</code> in new code.' },
      { t: 'practice', v: [{ mode: 'output', label: 'Hoisting & TDZ output drills' }] },
    ],
  },
  {
    slug: 'this-binding-rules', theme: 'scope', num: 7, est: 11,
    title: 'How this is determined: the four binding rules',
    tagline: 'this is decided at call time, not definition time — except for arrow functions.',
    tags: ['this', 'bind', 'Arrow functions'],
    blocks: [
      { t: 'p', v: 'The value of <code>this</code> inside a regular function is not fixed when the function is written — it is determined by <em>how the function is called</em>. There are four rules, and they apply in order of precedence. Learn the precedence and almost every "<code>this</code> is undefined" bug becomes obvious.' },
      { t: 'h', v: 'The four rules, highest precedence first' },
      { t: 'ol', v: [
        '<strong>new binding</strong> — calling with <code>new</code> creates a fresh object and binds <code>this</code> to it.',
        '<strong>Explicit binding</strong> — <code>call</code>, <code>apply</code>, or <code>bind</code> set <code>this</code> to the object you pass.',
        '<strong>Implicit binding</strong> — calling as a method (<code>obj.fn()</code>) binds <code>this</code> to the object left of the dot.',
        '<strong>Default binding</strong> — a plain call (<code>fn()</code>) binds <code>this</code> to the global object in sloppy mode, or <code>undefined</code> in strict mode (and inside ES modules, which are always strict).',
      ] },
      { t: 'code', caption: 'The same function, four call sites, four values of this.', v: `function who() { return this?.name; }

const obj = { name: 'obj', who };
obj.who();              // 'obj'    — implicit
who();                  // undefined — default (strict)
who.call({ name: 'x' });// 'x'      — explicit
new who();              // undefined name on a fresh object — new` },
      { t: 'h', v: 'The lost-this trap' },
      { t: 'p', v: 'Implicit binding is fragile: the binding happens at the call site, so pulling a method off its object loses the receiver. <code>const f = obj.method; f()</code> calls <code>f</code> with default binding — <code>this</code> is no longer <code>obj</code>. The same thing happens when you pass a method as a callback: <code>setTimeout(obj.method)</code> calls it bare.' },
      { t: 'code', caption: 'Detached method loses this; bind reattaches it.', v: `const counter = {
  n: 0,
  inc() { this.n += 1; },
};
const inc = counter.inc;
// inc();  // TypeError — this is undefined

const bound = counter.inc.bind(counter);
bound(); counter.n; // 1 — bind locks this permanently` },
      { t: 'h', v: 'Arrow functions ignore all four rules' },
      { t: 'p', v: 'Arrow functions do not have their own <code>this</code>. They capture <code>this</code> <strong>lexically</strong> from the enclosing scope at definition time, and nothing can change it — not <code>call</code>, <code>apply</code>, <code>bind</code>, or how they are invoked. This is exactly why arrows are the right choice for callbacks inside a method: they "see through" to the surrounding <code>this</code>.' },
      { t: 'code', caption: 'Arrow captures the surrounding this; the function callback would lose it.', v: `const timer = {
  seconds: 0,
  start() {
    setInterval(() => { this.seconds += 1; }, 1000);
    // arrow keeps `+ '`' + `this === timer` + '`' + `
    // a regular function here would get default binding
  },
};` },
      { t: 'warn', v: 'Gotcha — never use an arrow function as an object <em>method</em> if it needs <code>this</code> to be the object, and never as a constructor. Its lexical <code>this</code> will be whatever surrounded the object literal (often the module/global), not the object.' },
      { t: 'practice', v: [{ mode: 'coding', id: 'mybind', label: 'Implement Function.prototype.bind' }, { mode: 'quiz', label: 'this & binding MCQ quiz' }] },
    ],
  },
  {
    slug: 'loop-variable-closure-bug', theme: 'scope', num: 8, est: 8,
    title: 'The classic loop-variable closure bug',
    tagline: 'Why a for-loop with var logs the same number every time — and three fixes.',
    tags: ['Closures', 'var/let', 'Loops'],
    blocks: [
      { t: 'p', v: 'This is the single most-asked closure question in interviews because it tests whether you understand that closures capture <em>variables</em>, not <em>values</em>, combined with how <code>var</code> is scoped.' },
      { t: 'code', caption: 'The bug: all three callbacks log 3.', v: `for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0);
}
// logs: 3, 3, 3` },
      { t: 'h', v: 'Why it prints 3, 3, 3' },
      { t: 'p', v: 'There is exactly <strong>one</strong> <code>i</code>. Because <code>var</code> is function-scoped (not block-scoped), every iteration shares the same binding. The loop runs to completion synchronously, leaving <code>i === 3</code>, and only <em>then</em> do the queued timeouts fire — each reading the one shared <code>i</code>, which is now 3. The callbacks did not capture the value 0, 1, 2; they captured the variable.' },
      { t: 'h', v: 'Fix 1 — use let' },
      { t: 'p', v: 'The cleanest fix. With <code>let</code>, the <code>for</code> loop creates a <strong>fresh binding of <code>i</code> per iteration</strong> — this is a special rule the spec defines for <code>let</code> in <code>for</code> headers. Each closure now captures its own copy.' },
      { t: 'code', caption: 'One-word fix.', v: `for (let i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0);
}
// logs: 0, 1, 2` },
      { t: 'h', v: 'Fix 2 — an IIFE per iteration' },
      { t: 'p', v: 'Before <code>let</code> existed, the idiom was to create a new scope each iteration with an immediately-invoked function expression, passing <code>i</code> in by value so the callback closes over the parameter rather than the shared loop variable.' },
      { t: 'code', caption: 'The pre-ES6 workaround.', v: `for (var i = 0; i < 3; i++) {
  (function (j) {
    setTimeout(() => console.log(j), 0);
  })(i);
}
// logs: 0, 1, 2` },
      { t: 'h', v: 'Fix 3 — bind / pass the value' },
      { t: 'p', v: 'You can also pass the value into the callback so it is no longer read from the loop variable at all — for example via <code>setTimeout(fn, 0, i)</code>, whose trailing arguments are forwarded to the callback, or by using an array method like <code>forEach</code> whose callback parameter is a fresh binding each time.' },
      { t: 'code', caption: 'forEach sidesteps the problem entirely.', v: `[0, 1, 2].forEach((i) => {
  setTimeout(() => console.log(i), 0);
});
// logs: 0, 1, 2 — each callback param is its own binding` },
      { t: 'note', v: 'Note — the deeper lesson generalises beyond loops: whenever a closure seems to "see the wrong value", ask whether it captured a shared mutable binding. The fix is always to give each closure its own binding.' },
      { t: 'practice', v: [{ mode: 'output', label: 'Closure & loop output drills' }] },
    ],
  },

  // ===== Theme 3 — Async & the Event Loop =====
  {
    slug: 'event-loop-microtasks-macrotasks', theme: 'async', num: 9, est: 11,
    title: 'The event loop: call stack, microtasks vs macrotasks',
    tagline: 'How single-threaded JS stays responsive, and the queue ordering that decides "what logs first".',
    tags: ['Event loop', 'Microtasks', 'Concurrency'],
    blocks: [
      { t: 'p', v: 'JavaScript runs on a <strong>single thread</strong> with one call stack — it can only do one thing at a time. The event loop is the mechanism that lets it handle timers, network responses, and user events without blocking, by coordinating between the stack and a set of task queues managed by the host (the browser or Node).' },
      { t: 'h', v: 'The pieces' },
      { t: 'ul', v: [
        '<strong>Call stack</strong> — where the currently-executing function frames live. JS runs whatever is on the stack to completion ("run-to-completion").',
        '<strong>Macrotask (task) queue</strong> — callbacks from <code>setTimeout</code>, <code>setInterval</code>, I/O, and UI events wait here. One task is taken per loop iteration.',
        '<strong>Microtask queue</strong> — promise reactions (<code>.then</code>/<code>catch</code>/<code>finally</code> callbacks, <code>await</code> continuations) and <code>queueMicrotask</code> callbacks wait here.',
        '<strong>Render</strong> — the browser may paint between tasks.',
      ] },
      { t: 'h', v: 'The one rule that matters' },
      { t: 'p', v: 'After the current synchronous code finishes (the stack empties), the loop <strong>drains the <em>entire</em> microtask queue</strong> before taking the next macrotask — and any microtasks scheduled <em>during</em> that draining are also run before moving on. So microtasks always run before the next timer, and before the next paint.' },
      { t: 'code', caption: 'The canonical ordering puzzle.', v: `console.log('1');
setTimeout(() => console.log('2'), 0);
Promise.resolve().then(() => console.log('3'));
console.log('4');

// Order: 1, 4, 3, 2
// 1,4 are sync. Stack empties. Microtask (3) runs before
// the timer macrotask (2), even with a 0ms delay.` },
      { t: 'h', v: 'Why this matters in practice' },
      { t: 'p', v: 'Because microtasks have priority and can starve the macrotask queue, a promise chain that keeps scheduling more microtasks can delay timers and rendering indefinitely. Conversely, work split across <code>setTimeout</code> lets the browser paint and stay responsive between chunks. And <code>await</code> is sugar over <code>.then</code>, so the code after an <code>await</code> resumes as a microtask — which is why ordering puzzles mix the two.' },
      { t: 'code', caption: 'await resumes as a microtask.', v: `async function run() {
  console.log('a');
  await null;            // suspends; rest is a microtask
  console.log('c');
}
console.log('start');
run();
console.log('b');
// Order: start, a, b, c` },
      { t: 'warn', v: 'Gotcha — a long synchronous task blocks <em>everything</em>: timers do not fire, promises do not resolve their reactions, and the page cannot paint or respond to clicks, because none of that can run until the stack clears. "Async" does not mean "parallel"; it means "scheduled to run later on this one thread".' },
      { t: 'note', v: 'Note — "0ms" in <code>setTimeout</code> is a minimum, not a guarantee. The callback only runs after the stack is empty, all pending microtasks have drained, and the browser gets to that task; the spec also clamps nested timeouts to a 4ms floor.' },
      { t: 'practice', v: [{ mode: 'output', label: 'What-logs-first ordering drills' }, { mode: 'quiz', label: 'Event loop MCQ quiz' }] },
    ],
  },
  {
    slug: 'promises-states-chaining-errors', theme: 'async', num: 10, est: 10,
    title: 'Promises: states, chaining, and error propagation',
    tagline: 'The three states, why .then returns a new promise, and how rejections travel.',
    tags: ['Promises', 'Chaining', 'Error handling'],
    blocks: [
      { t: 'p', v: 'A <strong>promise</strong> is an object representing the eventual result of an asynchronous operation. It is always in exactly one of three states: <strong>pending</strong> (not finished), <strong>fulfilled</strong> (succeeded, with a value), or <strong>rejected</strong> (failed, with a reason). Once it settles (fulfilled or rejected) it is <em>immutable</em> — it never changes state again.' },
      { t: 'h', v: 'Chaining: every .then returns a new promise' },
      { t: 'p', v: 'The key insight is that <code>.then</code>, <code>.catch</code>, and <code>.finally</code> each return a <em>brand-new</em> promise, which is what makes chaining work. The new promise resolves with whatever the callback returns. Crucially, if a callback returns a promise, the chain <strong>waits for it to settle and unwraps it</strong> — you never get a promise-of-a-promise.' },
      { t: 'code', caption: 'The chain flattens returned promises automatically.', v: `fetch('/user')
  .then((res) => res.json())          // returns a promise — unwrapped
  .then((user) => fetch(\`/posts/\${user.id}\`))
  .then((res) => res.json())
  .then((posts) => console.log(posts))
  .catch((err) => console.error(err)); // one place catches any failure above` },
      { t: 'h', v: 'How errors propagate' },
      { t: 'p', v: 'A rejection (or a thrown error inside a <code>.then</code> callback) skips all subsequent <code>.then</code> handlers and jumps to the next <code>.catch</code> (or the rejection handler of a two-argument <code>.then</code>). This is the promise version of exception propagation: one <code>.catch</code> at the end of a chain handles failures from anywhere above it.' },
      { t: 'h', v: 'Recovering and re-throwing' },
      { t: 'p', v: 'A <code>.catch</code> that returns a value <em>recovers</em> — the chain continues as fulfilled. A <code>.catch</code> that re-throws keeps the chain rejected. This lets you handle some errors and pass others along, just like a <code>try/catch</code> that rethrows.' },
      { t: 'code', caption: 'catch can recover or re-throw.', v: `fetchConfig()
  .catch(() => DEFAULT_CONFIG)   // recover — chain continues fulfilled
  .then((cfg) => start(cfg))
  .catch((err) => report(err));  // still catches errors from start()` },
      { t: 'warn', v: 'Gotcha — forgetting to return inside a <code>.then</code> breaks the chain. <code>.then(() => { fetch(url) })</code> (no return) resolves the next step with <code>undefined</code> immediately, not with the fetch result. And a chain with no <code>.catch</code> produces an <strong>unhandled rejection</strong>, which can crash Node or fire a browser warning.' },
      { t: 'note', v: 'Note — the executor passed to <code>new Promise((resolve, reject) =&gt; ...)</code> runs <em>synchronously</em>, immediately, when the promise is constructed. Only the <code>.then</code> reactions are deferred to the microtask queue. A common myth is that the whole executor is async — it is not.' },
      { t: 'practice', v: [{ mode: 'output', label: 'Promise ordering output drills' }] },
    ],
  },
  {
    slug: 'async-await-vs-then', theme: 'async', num: 11, est: 9,
    title: 'async/await vs .then, and how to parallelise',
    tagline: 'Syntactic sugar over promises — plus the sequential-await trap that kills performance.',
    tags: ['async/await', 'Promises', 'Performance'],
    blocks: [
      { t: 'p', v: '<code>async</code>/<code>await</code> is syntax built on top of promises — it does not replace them. An <code>async</code> function always returns a promise; <code>return x</code> fulfils it with <code>x</code>, and a thrown error rejects it. <code>await</code> pauses the function until the awaited promise settles, then resumes with the fulfilled value (or throws the rejection reason).' },
      { t: 'h', v: 'What await actually does' },
      { t: 'p', v: '<code>await</code> does not block the thread — it suspends only the current async function and returns control to the caller. When the awaited promise settles, the rest of the function is scheduled as a <em>microtask</em>. So <code>await</code> is essentially <code>.then</code> with the continuation written as straight-line code, which is why it reads so much better for sequential logic.' },
      { t: 'code', caption: 'The same logic, two styles.', v: `// Promise style
function load() {
  return fetchUser().then((u) =>
    fetchPosts(u.id).then((p) => ({ u, p }))
  );
}
// async/await style — flatter, try/catch works
async function load() {
  const u = await fetchUser();
  const p = await fetchPosts(u.id);
  return { u, p };
}` },
      { t: 'h', v: 'Error handling: try/catch comes back' },
      { t: 'p', v: 'A big win of <code>await</code> is that ordinary <code>try/catch/finally</code> works again, because the rejection is thrown as an exception at the <code>await</code> point. With raw promises you string together <code>.catch</code> handlers; with <code>await</code> you write the synchronous-looking control flow you already know.' },
      { t: 'h', v: 'The sequential-await trap' },
      { t: 'p', v: 'The most common performance bug: awaiting independent operations one after another. Each <code>await</code> waits for the previous to finish even when they could run concurrently. If the requests do not depend on each other, kick them all off first and <code>await Promise.all</code> on them — turning sequential latency into parallel latency.' },
      { t: 'code', caption: 'Sequential vs parallel.', v: `// ❌ ~600ms — each await waits for the last
const a = await fetchA(); // 200ms
const b = await fetchB(); // 200ms
const c = await fetchC(); // 200ms

// ✅ ~200ms — start all, then await together
const [a, b, c] = await Promise.all([
  fetchA(), fetchB(), fetchC(),
]);` },
      { t: 'warn', v: 'Gotcha — <code>await</code> inside a <code>forEach</code> does <strong>not</strong> wait: <code>arr.forEach(async (x) =&gt; await f(x))</code> fires all the callbacks and ignores the returned promises. Use a <code>for...of</code> loop for sequential awaits, or <code>Promise.all(arr.map(f))</code> for parallel.' },
      { t: 'note', v: 'Note — a "floating" promise (one you never <code>await</code> or <code>.catch</code>) that rejects becomes an unhandled rejection. If you intentionally fire-and-forget, attach a <code>.catch</code> so failures are not silent.' },
      { t: 'practice', v: [{ mode: 'output', label: 'async/await ordering drills' }, { mode: 'coding', id: 'mapasynclimit', label: 'Run async tasks with a concurrency limit' }] },
    ],
  },
  {
    slug: 'promise-combinators', theme: 'async', num: 12, est: 9,
    title: 'Promise.all / race / allSettled / any',
    tagline: 'Four combinators for running promises together — and which one to reach for.',
    tags: ['Promise.all', 'Combinators', 'Concurrency'],
    blocks: [
      { t: 'p', v: 'The four static combinators take an iterable of promises and return a single promise that aggregates them. They differ in <strong>when they settle</strong> and <strong>what they consider success or failure</strong>. Picking the right one is a frequent interview discriminator.' },
      { t: 'h', v: 'Promise.all — all or nothing' },
      { t: 'p', v: 'Fulfils with an <strong>array of results in input order</strong> once <em>every</em> promise fulfils. If <em>any</em> promise rejects, <code>all</code> rejects immediately with that first reason (the others keep running but their results are discarded). Use it when you need every result and a single failure should abort the whole batch.' },
      { t: 'h', v: 'Promise.allSettled — wait for everyone, never reject' },
      { t: 'p', v: 'Waits for <em>all</em> promises to settle and fulfils with an array of <strong>status objects</strong>: <code>{ status: \'fulfilled\', value }</code> or <code>{ status: \'rejected\', reason }</code>. It never rejects. Use it when you want every outcome regardless of individual failures — e.g. firing several independent requests and reporting which succeeded.' },
      { t: 'code', caption: 'all vs allSettled on the same inputs.', v: `const ps = [Promise.resolve(1), Promise.reject('x'), Promise.resolve(3)];

await Promise.all(ps);
// rejects with 'x' — you lose the 1 and the 3

await Promise.allSettled(ps);
// [ { status:'fulfilled', value:1 },
//   { status:'rejected',  reason:'x' },
//   { status:'fulfilled', value:3 } ]` },
      { t: 'h', v: 'Promise.race — first to settle wins' },
      { t: 'p', v: 'Settles as soon as the <em>first</em> promise settles, adopting its outcome — whether that is a fulfilment <em>or</em> a rejection. The classic use is a timeout: race a request against a promise that rejects after N milliseconds.' },
      { t: 'h', v: 'Promise.any — first to succeed wins' },
      { t: 'p', v: 'Fulfils with the value of the <strong>first promise to fulfil</strong>, ignoring rejections. It only rejects if <em>all</em> of them reject, and then with an <code>AggregateError</code> bundling every reason. Use it when you have several sources and want the first one that works.' },
      { t: 'note', v: 'Note — the easy way to remember the rejection behaviour: <code>all</code> rejects on the first <em>failure</em>; <code>any</code> rejects only when <em>all</em> fail; <code>race</code> settles on the first to <em>settle</em> (either way); <code>allSettled</code> never rejects at all.' },
      { t: 'warn', v: 'Gotcha — none of these <em>cancel</em> the losing promises. <code>race</code> resolving does not stop the slower request; the work continues and its result is just ignored. JavaScript promises have no built-in cancellation — you need an <code>AbortController</code> for that.' },
      { t: 'practice', v: [{ mode: 'coding', id: 'allsettled', label: 'Implement Promise.allSettled' }, { mode: 'coding', id: 'promiseany', label: 'Implement Promise.any' }] },
    ],
  },

  // ===== Theme 4 — Objects, Prototypes & Classes =====
  {
    slug: 'prototype-chain-lookup', theme: 'objects', num: 13, est: 10,
    title: 'The prototype chain and property lookup',
    tagline: 'How property access walks the chain, and the difference between __proto__ and prototype.',
    tags: ['Prototypes', 'Inheritance', 'Lookup'],
    blocks: [
      { t: 'p', v: 'JavaScript inheritance is <strong>prototypal</strong>: every object has an internal link to another object — its <strong>prototype</strong> — and that prototype has its own prototype, forming a chain that ends at <code>null</code>. This chain is how objects share behaviour without classical classes underneath.' },
      { t: 'h', v: 'How a property read works' },
      { t: 'p', v: 'When you read <code>obj.x</code>, the engine looks for an own property <code>x</code> on <code>obj</code>. If it is not there, it follows the prototype link and looks on <code>obj</code>’s prototype, then <em>its</em> prototype, and so on up the chain until it finds <code>x</code> or reaches <code>null</code> (yielding <code>undefined</code>). Method calls work the same way — which is how every array can call <code>.map</code> without storing its own copy.' },
      { t: 'code', caption: 'Lookup walks up; writes stay local.', v: `const animal = { eats: true };
const rabbit = Object.create(animal); // rabbit's proto IS animal
rabbit.jumps = true;

rabbit.jumps;  // true  — own property
rabbit.eats;   // true  — found on animal via the chain
rabbit.flies;  // undefined — chain exhausted

rabbit.eats = false; // creates an OWN property, shadows animal's
animal.eats;         // true — the prototype is untouched` },
      { t: 'note', v: 'Note — reads walk the chain; <strong>writes do not</strong>. Assigning <code>obj.x = v</code> creates (or updates) an <em>own</em> property on <code>obj</code> itself, shadowing any inherited <code>x</code>. This asymmetry is why mutating an inherited property accidentally is hard.' },
      { t: 'h', v: 'prototype vs __proto__ vs getPrototypeOf' },
      { t: 'p', v: 'Two related-but-distinct things share the word "prototype" and cause endless confusion:' },
      { t: 'ul', v: [
        '<code>SomeFunction.prototype</code> is a property <em>on a constructor function</em>. It is the object that will become the prototype of instances created with <code>new SomeFunction()</code>.',
        '<code>obj.__proto__</code> (legacy) / <code>Object.getPrototypeOf(obj)</code> is the <em>actual prototype link</em> of an existing object — the thing the lookup follows.',
      ] },
      { t: 'code', caption: 'Connecting the two.', v: `function Dog() {}
const d = new Dog();
Object.getPrototypeOf(d) === Dog.prototype; // true
d.__proto__ === Dog.prototype;              // true (same thing, legacy)
Dog.prototype.constructor === Dog;          // true` },
      { t: 'h', v: 'Own vs inherited checks' },
      { t: 'p', v: 'Use <code>Object.hasOwn(obj, key)</code> (or the older <code>obj.hasOwnProperty(key)</code>) to test for an <em>own</em> property, ignoring the chain. The <code>in</code> operator and <code>for...in</code> loop, by contrast, <em>include</em> inherited enumerable properties — a frequent source of bugs when iterating.' },
      { t: 'warn', v: 'Gotcha — mutating <code>__proto__</code> at runtime (or via <code>Object.setPrototypeOf</code>) is a serious performance de-optimisation; engines optimise around stable prototype shapes. Set the prototype at creation time with <code>Object.create</code> or a class, not after the fact.' },
      { t: 'practice', v: [{ mode: 'quiz', label: 'Prototypes & inheritance MCQ quiz' }] },
    ],
  },
  {
    slug: 'object-create-inheritance', theme: 'objects', num: 14, est: 9,
    title: 'Object.create and prototypal vs classical inheritance',
    tagline: 'Wiring prototypes directly, and why classes are sugar over the same machinery.',
    tags: ['Object.create', 'Inheritance', 'Classes'],
    blocks: [
      { t: 'p', v: 'There are several ways to set up the prototype chain. Understanding that they all manipulate the <em>same</em> underlying mechanism — the prototype link — is the point of this question; the syntax is secondary.' },
      { t: 'h', v: 'Object.create — the most direct' },
      { t: 'p', v: '<code>Object.create(proto)</code> makes a brand-new object whose prototype is exactly <code>proto</code>. No constructor, no <code>new</code> — just "give me an object that inherits from this one". It is the clearest expression of prototypal inheritance and is handy for setting up a chain without a class.' },
      { t: 'code', caption: 'Direct prototypal inheritance, no classes.', v: `const base = {
  greet() { return \`Hi, I'm \${this.name}\`; },
};
const user = Object.create(base);
user.name = 'Ada';
user.greet();                    // "Hi, I'm Ada"
Object.getPrototypeOf(user) === base; // true

Object.create(null);             // an object with NO prototype
                                 // (no toString, no hasOwnProperty)` },
      { t: 'h', v: 'The constructor-function pattern' },
      { t: 'p', v: 'Before <code>class</code>, inheritance was wired by hand: a constructor function assigns instance properties via <code>this</code>, shared methods live on <code>Fn.prototype</code>, and subclassing means pointing the child’s <code>prototype</code> at an object created from the parent’s, then fixing up the <code>constructor</code> reference.' },
      { t: 'h', v: 'class is sugar over the same thing' },
      { t: 'p', v: 'The <code>class</code> keyword (ES2015) does not introduce a new object model — it is syntactic sugar that builds the exact same constructor-function-plus-prototype structure, more readably. Methods defined in a class body land on the prototype; <code>extends</code> wires the prototype chains for you; <code>super</code> calls up the chain.' },
      { t: 'code', caption: 'The class version of the same machinery.', v: `class Animal {
  constructor(name) { this.name = name; }
  speak() { return \`\${this.name} makes a sound\`; }
}
class Dog extends Animal {
  speak() { return \`\${this.name} barks\`; }  // overrides on Dog.prototype
}
const d = new Dog('Rex');
d.speak();                              // "Rex barks"
Object.getPrototypeOf(Dog.prototype) === Animal.prototype; // true` },
      { t: 'note', v: 'Note — classical inheritance copies structure from a class blueprint at instantiation; prototypal inheritance <em>links</em> objects so they delegate to a shared live object. JS is the latter, even when you use <code>class</code>. Methods are not copied onto instances — they are found via delegation.' },
      { t: 'warn', v: 'Gotcha — class declarations are <strong>not</strong> hoisted in a usable way: like <code>let</code>/<code>const</code> they sit in the TDZ, so using a class before its declaration throws. Class bodies also run in strict mode automatically.' },
      { t: 'practice', v: [{ mode: 'quiz', label: 'Object.create & inheritance MCQ quiz' }] },
    ],
  },
  {
    slug: 'class-fields-private-static-super', theme: 'objects', num: 15, est: 10,
    title: 'Class fields, #private, static, and super',
    tagline: 'Modern class syntax: where fields live, true privacy, and calling up the chain.',
    tags: ['Classes', 'Private fields', 'super'],
    blocks: [
      { t: 'p', v: 'Modern JavaScript classes go well beyond the original ES2015 syntax. The additions — class fields, true private members, and clearer rules for <code>static</code> and <code>super</code> — close most of the gaps that used to push people toward TypeScript or conventions.' },
      { t: 'h', v: 'Instance fields vs methods' },
      { t: 'p', v: 'A <strong>method</strong> in a class body is installed on the <em>prototype</em>, shared by all instances. A <strong>class field</strong> (a property written directly in the body) is created fresh on <em>each instance</em> during construction — effectively assigned at the top of the constructor. This distinction matters: a field holding an arrow function gets its own copy per instance (which auto-binds <code>this</code> but costs memory).' },
      { t: 'code', caption: 'Field vs method placement.', v: `class Button {
  label = 'Click';                 // instance field — per instance
  // arrow field: auto-bound this, but a new function per instance
  onClick = () => { console.log(this.label); };
  render() { /* on the prototype — shared */ }
}` },
      { t: 'h', v: 'True privacy with #' },
      { t: 'p', v: 'A name prefixed with <code>#</code> is a <strong>private field</strong> — genuinely inaccessible outside the class body, enforced by the language (not a naming convention like the old <code>_underscore</code>). Accessing a <code>#</code> member from outside is a <em>syntax error</em>, and they are invisible to reflection, <code>JSON.stringify</code>, and the prototype chain.' },
      { t: 'code', caption: 'Hard private state.', v: `class Counter {
  #count = 0;                      // private
  increment() { this.#count++; }
  get value() { return this.#count; }
}
const c = new Counter();
c.increment();
c.value;       // 1
// c.#count;   // SyntaxError — not even readable from outside
'#count' in c; // false-ish via brand checks; not enumerable` },
      { t: 'h', v: 'static members' },
      { t: 'p', v: '<code>static</code> members belong to the <em>class itself</em>, not to instances — useful for factory methods, constants, and utilities. There are also <code>static</code> fields and even <code>static</code> private fields and <strong>static initialisation blocks</strong> for one-time class-level setup.' },
      { t: 'h', v: 'super' },
      { t: 'p', v: 'In a subclass constructor, <code>super(...)</code> calls the parent constructor and <strong>must run before you touch <code>this</code></strong> — because the parent constructor is what creates the instance. In methods, <code>super.method()</code> calls the parent’s version, letting you extend rather than fully replace inherited behaviour.' },
      { t: 'code', caption: 'super in constructor and method.', v: `class Animal {
  constructor(name) { this.name = name; }
  describe() { return \`a \${this.name}\`; }
}
class Dog extends Animal {
  constructor(name) {
    super(name);              // must come before using this
    this.legs = 4;
  }
  describe() { return \`\${super.describe()} with \${this.legs} legs\`; }
}
new Dog('dog').describe();    // "a dog with 4 legs"` },
      { t: 'warn', v: 'Gotcha — in a subclass constructor, reading or writing <code>this</code> before calling <code>super()</code> throws a <code>ReferenceError</code>. And if a subclass defines a constructor, it <em>must</em> call <code>super()</code>; omitting it is an error even when you do not need parent setup.' },
    ],
  },

  // ===== Theme 5 — Functions & Functional JS =====
  {
    slug: 'higher-order-functions-composition', theme: 'functions', num: 16, est: 9,
    title: 'Higher-order functions and composition',
    tagline: 'Functions as values, the HOFs you use daily, and composing small functions into pipelines.',
    tags: ['HOF', 'Composition', 'First-class'],
    blocks: [
      { t: 'p', v: 'In JavaScript functions are <strong>first-class values</strong>: you can store them in variables, pass them as arguments, return them from other functions, and put them in arrays or objects. A <strong>higher-order function</strong> (HOF) is one that does either of the last two — it takes a function as an argument and/or returns a function.' },
      { t: 'h', v: 'The HOFs you already use' },
      { t: 'p', v: 'Array iteration methods are the canonical examples: <code>map</code>, <code>filter</code>, <code>reduce</code>, <code>forEach</code>, <code>some</code>, <code>every</code>, <code>find</code>, and <code>sort</code> all take a callback. So do <code>setTimeout</code>, <code>addEventListener</code>, and promise methods. Treating behaviour as a value you pass around is the foundation of functional JavaScript.' },
      { t: 'code', caption: 'Declarative data transformation with HOFs.', v: `const orders = [
  { item: 'pen', qty: 3, price: 2 },
  { item: 'pad', qty: 1, price: 5 },
];
const total = orders
  .filter((o) => o.qty > 0)
  .map((o) => o.qty * o.price)
  .reduce((sum, n) => sum + n, 0); // 11` },
      { t: 'h', v: 'Functions that return functions' },
      { t: 'p', v: 'Returning a function lets you build configurable, reusable behaviour. A "multiplier factory" returns a function with a baked-in factor; an adapter wraps another function to add logging or timing. Each relies on a closure over the captured arguments.' },
      { t: 'code', caption: 'A function factory.', v: `const multiplyBy = (factor) => (n) => n * factor;
const double = multiplyBy(2);
const triple = multiplyBy(3);
double(5);  // 10
triple(5);  // 15` },
      { t: 'h', v: 'Composition' },
      { t: 'p', v: '<strong>Composition</strong> combines small single-purpose functions into a larger one by feeding the output of one into the next. <code>compose</code> applies right-to-left (mathematical order); <code>pipe</code> applies left-to-right (reading order). Both are themselves higher-order functions — they take functions and return a function.' },
      { t: 'code', caption: 'pipe and compose, hand-rolled.', v: `const pipe = (...fns) => (x) => fns.reduce((acc, fn) => fn(acc), x);
const compose = (...fns) => (x) => fns.reduceRight((acc, fn) => fn(acc), x);

const clean = pipe(
  (s) => s.trim(),
  (s) => s.toLowerCase(),
  (s) => s.replace(/\\s+/g, '-'),
);
clean('  Hello World  '); // 'hello-world'` },
      { t: 'note', v: 'Note — composition shines when each step is a <strong>pure</strong> function of one argument. If your functions need multiple arguments, currying (the next question) reshapes them into the single-argument form that composes cleanly.' },
      { t: 'practice', v: [{ mode: 'coding', id: 'pipe', label: 'Implement pipe / compose' }] },
    ],
  },
  {
    slug: 'currying-partial-application', theme: 'functions', num: 17, est: 9,
    title: 'Currying and partial application',
    tagline: 'Turning a multi-arg function into a chain of one-arg functions — and why it is useful.',
    tags: ['Currying', 'Partial application', 'Closures'],
    blocks: [
      { t: 'p', v: 'These two related techniques both <em>fix some arguments now and supply the rest later</em>, but they differ in shape. People often use the words loosely; an interviewer may want the precise distinction.' },
      { t: 'h', v: 'Currying' },
      { t: 'p', v: '<strong>Currying</strong> transforms a function of N arguments into a sequence of N functions, each taking exactly <em>one</em> argument and returning the next function until all are supplied. <code>f(a, b, c)</code> becomes <code>f(a)(b)(c)</code>. Each step closes over the arguments collected so far.' },
      { t: 'code', caption: 'Manual currying.', v: `const add = (a) => (b) => (c) => a + b + c;
add(1)(2)(3); // 6
const add10 = add(10);
add10(5)(1);  // 16` },
      { t: 'h', v: 'Partial application' },
      { t: 'p', v: '<strong>Partial application</strong> fixes <em>some</em> arguments and returns a function expecting the <em>rest</em> — but not necessarily one at a time. <code>bind</code> is partial application built into the language: <code>fn.bind(null, a)</code> returns a function with <code>a</code> pre-filled. The difference: a curried function takes arguments one per call; a partially-applied function takes however many remain in a single call.' },
      { t: 'code', caption: 'Partial application via bind and a closure.', v: `function greet(greeting, name) {
  return \`\${greeting}, \${name}!\`;
}
const hello = greet.bind(null, 'Hello');
hello('Ada');   // 'Hello, Ada!'

const partial = (fn, ...fixed) => (...rest) => fn(...fixed, ...rest);
const hi = partial(greet, 'Hi');
hi('Bob');      // 'Hi, Bob!'` },
      { t: 'h', v: 'A flexible curry helper' },
      { t: 'p', v: 'A practical <code>curry</code> accepts arguments in any grouping, only invoking the original once it has received enough. It checks the collected arguments against the function’s declared arity (<code>fn.length</code>) and either calls through or returns a function gathering more.' },
      { t: 'code', caption: 'A general curry.', v: `function curry(fn) {
  return function curried(...args) {
    if (args.length >= fn.length) return fn.apply(this, args);
    return (...more) => curried(...args, ...more);
  };
}
const sum = curry((a, b, c) => a + b + c);
sum(1)(2)(3);   // 6
sum(1, 2)(3);   // 6
sum(1)(2, 3);   // 6` },
      { t: 'note', v: 'Note — why bother? Currying makes functions easy to <em>compose</em> and to <em>specialise</em>. Pre-filling the "configuration" argument (e.g. a logger level, an API base URL) and leaving the "data" argument for later produces reusable, point-free pipelines.' },
      { t: 'warn', v: 'Gotcha — an arity-based <code>curry</code> breaks for functions with default parameters or rest parameters, because those do not count toward <code>fn.length</code>. For variadic functions, prefer explicit partial application over automatic currying.' },
      { t: 'practice', v: [{ mode: 'coding', id: 'curry', label: 'Implement a curry helper' }] },
    ],
  },
  {
    slug: 'debounce-vs-throttle', theme: 'functions', num: 18, est: 9,
    title: 'Debounce vs throttle',
    tagline: 'Two rate-limiting techniques built on closures and timers — and when to use each.',
    tags: ['Debounce', 'Throttle', 'Performance'],
    blocks: [
      { t: 'p', v: 'Both <strong>debounce</strong> and <strong>throttle</strong> wrap a function to limit how often it runs in response to a high-frequency stream of events (scroll, resize, keypress, mousemove). They are higher-order functions that return a wrapped version, using a closure to remember timer state between calls. The difference is <em>which</em> calls get through.' },
      { t: 'h', v: 'Debounce — wait for quiet' },
      { t: 'p', v: '<strong>Debounce</strong> delays running the function until a pause of N milliseconds with no further calls. Every new call resets the timer. The function runs <em>once</em>, after the activity stops. Ideal for "do this when the user finishes": search-as-you-type that fires after they stop typing, validating a field on blur of activity, autosaving after edits settle.' },
      { t: 'code', caption: 'A trailing-edge debounce.', v: `function debounce(fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);              // reset on every call
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}
const onSearch = debounce((q) => fetchResults(q), 300);
// fires 300ms AFTER the user stops typing` },
      { t: 'h', v: 'Throttle — run at most every N ms' },
      { t: 'p', v: '<strong>Throttle</strong> guarantees the function runs at most once per N milliseconds, no matter how many calls arrive in between. It runs <em>regularly during</em> sustained activity rather than only after it stops. Ideal for "sample this continuously": updating a scroll position indicator, tracking mouse coordinates, rate-limiting API calls during a drag.' },
      { t: 'code', caption: 'A leading-edge throttle.', v: `function throttle(fn, interval) {
  let last = 0;
  return function (...args) {
    const now = Date.now();
    if (now - last >= interval) {
      last = now;
      fn.apply(this, args);
    }
  };
}
const onScroll = throttle(() => updateBar(), 100);
// fires at most once every 100ms WHILE scrolling` },
      { t: 'h', v: 'Choosing between them' },
      { t: 'ul', v: [
        'Want the action only after the user <strong>finishes</strong>? → <strong>debounce</strong>.',
        'Want steady updates <strong>during</strong> continuous activity? → <strong>throttle</strong>.',
        'Search input, autosave, resize-recompute → debounce. Scroll/mousemove handlers, drag, infinite-scroll checks → throttle.',
      ] },
      { t: 'note', v: 'Note — real-world implementations add options like leading/trailing edges and a <code>cancel</code>/<code>flush</code> method, and clean up timers on unmount. The interview-grade versions above capture the core idea; production code usually pulls these from a library.' },
      { t: 'warn', v: 'Gotcha — a fresh debounced/throttled function must be created <em>once</em> and reused. Recreating it on every render (e.g. inline in a React component) resets the closure’s timer each time, so it never actually debounces. Memoize it or define it outside the render.' },
      { t: 'practice', v: [{ mode: 'coding', id: 'debounce', label: 'Implement debounce' }, { mode: 'coding', id: 'throttle', label: 'Implement throttle' }] },
    ],
  },

  // ===== Theme 6 — Engine, Memory & Modules =====
  {
    slug: 'garbage-collection-memory-leaks', theme: 'runtime', num: 19, est: 10,
    title: 'Garbage collection and common memory leaks',
    tagline: 'Reachability, mark-and-sweep, and the four leak patterns that bite browser apps.',
    tags: ['Garbage collection', 'Memory leaks', 'WeakMap'],
    blocks: [
      { t: 'p', v: 'JavaScript manages memory automatically: you never <code>free</code> anything. The <strong>garbage collector</strong> (GC) periodically reclaims memory that is no longer reachable. The core concept is <strong>reachability</strong> — a value is kept alive if it can be reached, by some chain of references, from a set of "roots" (the global object, the current call stack, etc.).' },
      { t: 'h', v: 'Mark-and-sweep' },
      { t: 'p', v: 'The dominant algorithm is mark-and-sweep: starting from the roots, the GC <em>marks</em> every reachable object, then <em>sweeps</em> away everything unmarked. Reference-counting (free an object when nothing points to it) was used historically but cannot reclaim <strong>cycles</strong> — two objects pointing at each other but unreachable from any root — which mark-and-sweep handles correctly.' },
      { t: 'note', v: 'Note — a "memory leak" in a GC’d language is not memory the runtime forgot about; it is memory you are <em>still referencing</em> but no longer need. The GC cannot collect it because, from its perspective, you might still use it. Leaks are always about lingering references.' },
      { t: 'h', v: 'The four classic leak patterns' },
      { t: 'ul', v: [
        '<strong>Forgotten timers/intervals</strong> — a <code>setInterval</code> whose callback closes over data keeps that data alive forever until you <code>clearInterval</code>.',
        '<strong>Detached DOM nodes</strong> — you remove a node from the document but keep a reference to it in a variable or array, so neither the node nor its subtree can be collected.',
        '<strong>Forgotten event listeners</strong> — a listener that closes over a large scope, never removed, pins that scope. Remove listeners when the component/element goes away.',
        '<strong>Unbounded caches/closures</strong> — a module-level object or growing array that you keep adding to but never prune. Accidental globals (assigning without declaration in sloppy mode) are a special case.',
      ] },
      { t: 'code', caption: 'A leak and its fix.', v: `// ❌ leaks: the interval keeps `+ '`' + `bigData` + '`' + ` reachable forever
function start() {
  const bigData = new Array(1e6).fill('x');
  setInterval(() => process(bigData), 1000);
}

// ✅ keep the handle and clear it when done
function start() {
  const bigData = new Array(1e6).fill('x');
  const id = setInterval(() => process(bigData), 1000);
  return () => clearInterval(id);  // call to release
}` },
      { t: 'h', v: 'WeakMap and WeakSet' },
      { t: 'p', v: '<code>WeakMap</code> and <code>WeakSet</code> hold their keys <em>weakly</em>: a key being present does not keep it alive. If the only remaining reference to an object is as a WeakMap key, it can still be collected. This makes them ideal for associating metadata with objects (e.g. caching per-DOM-node data) without preventing those objects from being garbage-collected.' },
      { t: 'warn', v: 'Gotcha — to find leaks, use the browser DevTools Memory panel: take heap snapshots before and after an action and look for objects that should have been freed but were retained. The "retainers" view shows exactly what reference is keeping them alive.' },
      { t: 'practice', v: [{ mode: 'quiz', label: 'Memory & GC MCQ quiz' }] },
    ],
  },
  {
    slug: 'es-modules-vs-commonjs', theme: 'runtime', num: 20, est: 10,
    title: 'ES modules vs CommonJS, live bindings, and tree-shaking',
    tagline: 'Static imports vs dynamic require, what a "live binding" is, and why ESM enables dead-code elimination.',
    tags: ['ES Modules', 'CommonJS', 'Tree-shaking'],
    blocks: [
      { t: 'p', v: 'JavaScript grew up with no module system, then accumulated two main ones: <strong>CommonJS</strong> (CJS — Node’s original <code>require</code>/<code>module.exports</code>) and <strong>ES Modules</strong> (ESM — the standardised <code>import</code>/<code>export</code>). They differ in ways that matter for bundling and correctness, not just syntax.' },
      { t: 'h', v: 'Static vs dynamic structure' },
      { t: 'p', v: 'ESM <code>import</code>/<code>export</code> are <strong>static</strong>: the dependency graph is determined by parsing, before any code runs, and imports are hoisted to the top. CJS <code>require</code> is a <em>runtime function call</em> — you can call it conditionally, inside a function, with a computed path. This single difference drives most of the others.' },
      { t: 'code', caption: 'The two syntaxes.', v: `// ESM — static, hoisted, analysable
import { parse } from './parser.js';
export function run() { /* ... */ }
export default config;

// CommonJS — runtime, dynamic
const { parse } = require('./parser');
module.exports = { run };` },
      { t: 'h', v: 'Live bindings vs value copies' },
      { t: 'p', v: 'This is the subtle one. An ESM import is a <strong>live binding</strong> — a read-only <em>view</em> onto the exporter’s variable. If the exporting module reassigns that variable later, importers see the new value. CJS, by contrast, copies the <em>value</em> of <code>module.exports</code> at the time of <code>require</code>; a later reassignment in the exporter is not reflected in the copy.' },
      { t: 'code', caption: 'ESM importers see updates; the binding is live.', v: `// counter.js (ESM)
export let count = 0;
export function inc() { count++; }

// main.js
import { count, inc } from './counter.js';
console.log(count); // 0
inc();
console.log(count); // 1 — live binding reflects the update
// count = 5;        // TypeError — imports are read-only` },
      { t: 'h', v: 'Tree-shaking' },
      { t: 'p', v: 'Because ESM’s imports/exports are static and analysable, a bundler can determine exactly which exports are <em>used</em> and drop the rest — <strong>tree-shaking</strong> (dead-code elimination). CJS’s dynamic <code>require</code> defeats this: the bundler cannot be sure what a runtime call will pull in, so it tends to keep whole modules. This is why publishing libraries as ESM produces smaller bundles.' },
      { t: 'note', v: 'Note — tree-shaking also depends on functions being free of <strong>side effects</strong>. If importing a module runs top-level code with observable effects, a bundler must keep it even if you do not use its exports. The <code>sideEffects</code> field in <code>package.json</code> tells the bundler which files are safe to drop.' },
      { t: 'h', v: 'Other practical differences' },
      { t: 'ul', v: [
        'ESM is <strong>always strict mode</strong> and has its own top-level scope (no implicit globals); CJS shares a more permissive environment.',
        'ESM supports <strong>top-level <code>await</code></strong> and <strong>dynamic <code>import()</code></strong> (which returns a promise) for on-demand loading and code-splitting.',
        '<code>import</code> is asynchronous and the module graph is resolved up front; <code>require</code> is synchronous and resolved on demand.',
      ] },
      { t: 'warn', v: 'Gotcha — mixing the two (importing CJS from ESM and vice versa) is where interop pain lives: default-export shape mismatches, named exports that are not statically detectable on a CJS module, and the fact that you cannot <code>require()</code> an ESM module synchronously. Pick one system per package where you can.' },
    ],
  },
];

export const jsQuestionBySlug = Object.fromEntries(jsQuestions.map((q) => [q.slug, q]));
export const authoredJsQuestions = jsQuestions.filter((q) => Array.isArray(q.blocks) && q.blocks.length);
export const jsQuestionCount = jsQuestions.length;
export const authoredJsCount = authoredJsQuestions.length;

export function jsThemesWithQuestions() {
  return JS_THEMES.map((t) => ({ ...t, questions: jsQuestions.filter((q) => q.theme === t.id) }));
}

// prev/next across AUTHORED questions only (so the pager never lands on a stub)
export function adjacentJsQuestions(slug) {
  const i = authoredJsQuestions.findIndex((q) => q.slug === slug);
  if (i === -1) return { prev: null, next: null };
  return {
    prev: i > 0 ? authoredJsQuestions[i - 1] : null,
    next: i < authoredJsQuestions.length - 1 ? authoredJsQuestions[i + 1] : null,
  };
}

export function isJsAuthored(q) {
  return !!(q && Array.isArray(q.blocks) && q.blocks.length);
}
