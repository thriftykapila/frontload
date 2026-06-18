// A compact reference of common JavaScript built-ins and keywords, surfaced as
// a "hover-card" style peek in the command palette (like an IDE quick-info).
// Each entry carries a signature, a one-line summary, a tiny usage example, and
// an optional link to the in-app lesson that covers the concept (else MDN).
//
// Summaries are written in our own words; signatures follow the standard API.

const MDN = 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/';
const MDNG = 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/';

export const jsReference = [
  // ── String ──
  { name: 'toUpperCase', owner: 'String', sig: 'str.toUpperCase(): string', summary: 'Returns the string with every alphabetic character converted to uppercase. Does not mutate the original.', ex: "'hello'.toUpperCase() // 'HELLO'", mdn: MDN + 'String/toUpperCase' },
  { name: 'toLowerCase', owner: 'String', sig: 'str.toLowerCase(): string', summary: 'Returns the string with every alphabetic character converted to lowercase.', ex: "'HELLO'.toLowerCase() // 'hello'", mdn: MDN + 'String/toLowerCase' },
  { name: 'slice', owner: 'String', sig: 'str.slice(start?, end?): string', summary: 'Extracts a section from start up to (not including) end. Negative indexes count from the end. Returns a new string.', ex: "'frontend'.slice(0, 5) // 'front'", lesson: 'array-methods', mdn: MDN + 'String/slice' },
  { name: 'substring', owner: 'String', sig: 'str.substring(start, end?): string', summary: 'Like slice, but treats negative indexes as 0 and swaps the arguments if start > end.', ex: "'frontend'.substring(5) // 'end'", mdn: MDN + 'String/substring' },
  { name: 'split', owner: 'String', sig: 'str.split(separator, limit?): string[]', summary: 'Splits a string into an array of substrings on each occurrence of the separator.', ex: "'a,b,c'.split(',') // ['a','b','c']", mdn: MDN + 'String/split' },
  { name: 'charAt', owner: 'String', sig: 'str.charAt(index): string', summary: 'Returns the character at the given zero-based index, or an empty string if out of range.', ex: "'cat'.charAt(0) // 'c'", mdn: MDN + 'String/charAt' },
  { name: 'includes', owner: 'String', sig: 'str.includes(search, from?): boolean', summary: 'Returns true if the string contains the search substring. (Arrays have a like-named method too.)', ex: "'frontend'.includes('end') // true", mdn: MDN + 'String/includes' },
  { name: 'replace', owner: 'String', sig: 'str.replace(pattern, replacement): string', summary: 'Returns a new string with the first match of a string/regex replaced. Use a /g regex or replaceAll for every match.', ex: "'a-b-c'.replace('-', '+') // 'a+b-c'", mdn: MDN + 'String/replace' },
  { name: 'trim', owner: 'String', sig: 'str.trim(): string', summary: 'Removes whitespace from both ends of a string.', ex: "'  hi  '.trim() // 'hi'", mdn: MDN + 'String/trim' },
  { name: 'padStart', owner: 'String', sig: 'str.padStart(targetLen, pad?): string', summary: 'Pads the start of the string until it reaches targetLen. Handy for zero-padding numbers.', ex: "'7'.padStart(3, '0') // '007'", mdn: MDN + 'String/padStart' },
  { name: 'repeat', owner: 'String', sig: 'str.repeat(count): string', summary: 'Returns the string repeated count times.', ex: "'ab'.repeat(3) // 'ababab'", mdn: MDN + 'String/repeat' },
  { name: 'startsWith', owner: 'String', sig: 'str.startsWith(search, pos?): boolean', summary: 'Returns true if the string begins with the search substring.', ex: "'frontend'.startsWith('front') // true", mdn: MDN + 'String/startsWith' },

  // ── Array ──
  { name: 'map', owner: 'Array', sig: 'arr.map(fn(item, i, arr)): any[]', summary: 'Returns a NEW array with fn applied to each element. The workhorse for transforming lists.', ex: '[1,2,3].map(n => n * 2) // [2,4,6]', lesson: 'array-methods', mdn: MDN + 'Array/map' },
  { name: 'filter', owner: 'Array', sig: 'arr.filter(fn(item, i, arr)): any[]', summary: 'Returns a NEW array containing only the elements for which fn returns truthy.', ex: '[1,2,3,4].filter(n => n % 2) // [1,3]', lesson: 'array-methods', mdn: MDN + 'Array/filter' },
  { name: 'reduce', owner: 'Array', sig: 'arr.reduce(fn(acc, item, i), initial?): any', summary: 'Folds the array into a single value by carrying an accumulator. Always pass an initial value.', ex: '[1,2,3].reduce((a, b) => a + b, 0) // 6', lesson: 'array-methods', mdn: MDN + 'Array/reduce' },
  { name: 'forEach', owner: 'Array', sig: 'arr.forEach(fn(item, i, arr)): void', summary: 'Runs fn for each element for its side effects. Returns undefined — use map if you want a result.', ex: "[1,2].forEach(n => console.log(n))", lesson: 'array-methods', mdn: MDN + 'Array/forEach' },
  { name: 'splice', owner: 'Array', sig: 'arr.splice(start, deleteCount?, ...items): any[]', summary: 'MUTATES the array: removes deleteCount items from start and optionally inserts new ones. Returns the removed items.', ex: "const a=[1,2,3]; a.splice(1,1) // a is [1,3]", mdn: MDN + 'Array/splice' },
  { name: 'slice', owner: 'Array', sig: 'arr.slice(start?, end?): any[]', summary: 'Returns a shallow COPY of a portion of the array. Unlike splice it does not mutate. A common way to clone: arr.slice().', ex: '[1,2,3,4].slice(1, 3) // [2,3]', lesson: 'array-methods', mdn: MDN + 'Array/slice' },
  { name: 'find', owner: 'Array', sig: 'arr.find(fn(item, i)): any', summary: 'Returns the FIRST element for which fn is truthy, or undefined. Use findIndex for its position.', ex: '[5,12,8].find(n => n > 10) // 12', mdn: MDN + 'Array/find' },
  { name: 'some', owner: 'Array', sig: 'arr.some(fn(item)): boolean', summary: 'Returns true if fn is truthy for AT LEAST ONE element. Short-circuits.', ex: '[1,2,3].some(n => n > 2) // true', mdn: MDN + 'Array/some' },
  { name: 'every', owner: 'Array', sig: 'arr.every(fn(item)): boolean', summary: 'Returns true only if fn is truthy for EVERY element. Short-circuits on the first false.', ex: '[2,4,6].every(n => n % 2 === 0) // true', mdn: MDN + 'Array/every' },
  { name: 'sort', owner: 'Array', sig: 'arr.sort(compare?(a, b)): any[]', summary: 'MUTATES and returns the array, sorted. Default is by string order, so always pass a comparator for numbers.', ex: '[10,2,1].sort((a,b) => a-b) // [1,2,10]', mdn: MDN + 'Array/sort' },
  { name: 'flat', owner: 'Array', sig: 'arr.flat(depth = 1): any[]', summary: 'Returns a new array with sub-array elements flattened up to depth levels. Use Infinity to fully flatten.', ex: '[1,[2,[3]]].flat() // [1,2,[3]]', mdn: MDN + 'Array/flat' },
  { name: 'join', owner: 'Array', sig: 'arr.join(separator = \',\'): string', summary: 'Joins all elements into a string separated by separator.', ex: "[1,2,3].join('-') // '1-2-3'", mdn: MDN + 'Array/join' },
  { name: 'concat', owner: 'Array', sig: 'arr.concat(...values): any[]', summary: 'Returns a new array merging the original with the given arrays/values. Does not mutate.', ex: '[1].concat([2,3]) // [1,2,3]', mdn: MDN + 'Array/concat' },
  { name: 'indexOf', owner: 'Array', sig: 'arr.indexOf(value, from?): number', summary: 'Returns the first index of value (strict equality) or -1 if absent.', ex: "['a','b'].indexOf('b') // 1", mdn: MDN + 'Array/indexOf' },
  { name: 'push', owner: 'Array', sig: 'arr.push(...items): number', summary: 'MUTATES: appends items to the end and returns the new length.', ex: 'const a=[1]; a.push(2) // a is [1,2]', mdn: MDN + 'Array/push' },
  { name: 'reverse', owner: 'Array', sig: 'arr.reverse(): any[]', summary: 'MUTATES and returns the array with element order reversed. Copy first if you need to keep the original.', ex: '[1,2,3].reverse() // [3,2,1]', mdn: MDN + 'Array/reverse' },

  // ── Object ──
  { name: 'keys', owner: 'Object', sig: 'Object.keys(obj): string[]', summary: 'Returns an array of the object’s own enumerable property names.', ex: "Object.keys({a:1, b:2}) // ['a','b']", lesson: 'objects', mdn: MDN + 'Object/keys' },
  { name: 'values', owner: 'Object', sig: 'Object.values(obj): any[]', summary: 'Returns an array of the object’s own enumerable property values.', ex: 'Object.values({a:1, b:2}) // [1,2]', lesson: 'objects', mdn: MDN + 'Object/values' },
  { name: 'entries', owner: 'Object', sig: 'Object.entries(obj): [string, any][]', summary: 'Returns an array of [key, value] pairs — ideal for iterating an object.', ex: "Object.entries({a:1}) // [['a',1]]", lesson: 'objects', mdn: MDN + 'Object/entries' },
  { name: 'assign', owner: 'Object', sig: 'Object.assign(target, ...sources): object', summary: 'Copies enumerable own properties from sources onto target (shallow) and returns target.', ex: 'Object.assign({}, {a:1}, {b:2}) // {a:1,b:2}', lesson: 'objects', mdn: MDN + 'Object/assign' },
  { name: 'freeze', owner: 'Object', sig: 'Object.freeze(obj): object', summary: 'Makes an object immutable (shallow): no adding, removing, or changing properties.', ex: 'const o = Object.freeze({a:1}); o.a = 2 // ignored', mdn: MDN + 'Object/freeze' },

  // ── JSON ──
  { name: 'parse', owner: 'JSON', sig: 'JSON.parse(text, reviver?): any', summary: 'Parses a JSON string into a JS value. Throws on invalid JSON.', ex: "JSON.parse('{\"a\":1}') // { a: 1 }", mdn: MDN + 'JSON/parse' },
  { name: 'stringify', owner: 'JSON', sig: 'JSON.stringify(value, replacer?, space?): string', summary: 'Serialises a value to a JSON string. Pass a number/string as the 3rd arg to pretty-print.', ex: "JSON.stringify({a:1}, null, 2)", mdn: MDN + 'JSON/stringify' },

  // ── Number ──
  { name: 'toString', owner: 'Object', sig: 'value.toString(radix?): string', summary: 'Returns a string representation of the value. For numbers, radix (e.g. 2, 16) controls the base.', ex: '(255).toString(16) // \'ff\'', mdn: MDN + 'Object/toString' },
  { name: 'toFixed', owner: 'Number', sig: 'num.toFixed(digits): string', summary: 'Formats a number with a fixed number of decimal places, returning a string.', ex: '(3.14159).toFixed(2) // \'3.14\'', mdn: MDN + 'Number/toFixed' },
  { name: 'parseInt', owner: 'global', sig: 'parseInt(string, radix): number', summary: 'Parses a leading integer from a string. Always pass the radix (usually 10) to avoid surprises.', ex: "parseInt('42px', 10) // 42", mdn: MDNG + 'Global_Objects/parseInt' },

  // ── Timers / async ──
  { name: 'setTimeout', owner: 'global', sig: 'setTimeout(fn, ms?, ...args): id', summary: 'Runs fn once after at least ms milliseconds (a macrotask). Returns an id you can pass to clearTimeout.', ex: "setTimeout(() => console.log('later'), 100)", lesson: 'event-loop', mdn: 'https://developer.mozilla.org/en-US/docs/Web/API/setTimeout' },
  { name: 'setInterval', owner: 'global', sig: 'setInterval(fn, ms?, ...args): id', summary: 'Runs fn repeatedly every ms milliseconds until you call clearInterval(id).', ex: "const id = setInterval(tick, 1000); clearInterval(id)", lesson: 'event-loop', mdn: 'https://developer.mozilla.org/en-US/docs/Web/API/setInterval' },
  { name: 'Promise', owner: 'global', sig: 'new Promise((resolve, reject) => …)', summary: 'Represents a future value: pending, then fulfilled or rejected. Consume with .then/.catch or await.', ex: "new Promise(res => res(1)).then(v => console.log(v))", lesson: 'promises-async-await', mdn: MDN + 'Promise' },
  { name: 'all', owner: 'Promise', sig: 'Promise.all(iterable): Promise<any[]>', summary: 'Resolves when ALL promises resolve (preserving order), or rejects as soon as any one rejects.', ex: 'await Promise.all([p1, p2]) // [v1, v2]', lesson: 'promises-async-await', mdn: MDN + 'Promise/all' },
  { name: 'race', owner: 'Promise', sig: 'Promise.race(iterable): Promise<any>', summary: 'Settles as soon as the FIRST promise settles, with that promise’s value or error.', ex: 'await Promise.race([fast, slow]) // fast', lesson: 'promises-async-await', mdn: MDN + 'Promise/race' },

  // ── Keywords ──
  { name: 'await', owner: 'keyword', sig: 'await <promise>', summary: 'Inside an async function, pauses until the promise settles and resumes with its resolved value.', ex: 'const data = await fetch(url)', lesson: 'promises-async-await', mdn: MDNG + 'Operators/await' },
  { name: 'this', owner: 'keyword', sig: 'this', summary: 'Refers to the object a function was called on. The value is decided by the call site (arrow functions inherit it).', ex: 'user.greet() // `this` is `user`', lesson: 'this-keyword', mdn: MDNG + 'Operators/this' },
  { name: 'typeof', owner: 'keyword', sig: 'typeof <value>', summary: 'Returns a string naming a value’s type. Note: typeof null is "object" (a historical bug).', ex: "typeof 42 // 'number'", lesson: 'data-types', mdn: MDNG + 'Operators/typeof' },

  // ── Map / Set ──
  { name: 'Map', owner: 'global', sig: 'new Map(entries?)', summary: 'A keyed collection that preserves insertion order, allows any value as a key, and exposes .size. Methods: get/set/has/delete.', ex: "const m = new Map(); m.set('a', 1); m.get('a') // 1", lesson: 'iterables-map-set', mdn: MDN + 'Map' },
  { name: 'Set', owner: 'global', sig: 'new Set(iterable?)', summary: 'A collection of unique values. Dedupe an array with [...new Set(arr)]. Methods: add/has/delete.', ex: '[...new Set([1,1,2])] // [1,2]', lesson: 'iterables-map-set', mdn: MDN + 'Set' },

  // ── Array (statics) ──
  { name: 'from', owner: 'Array', sig: 'Array.from(arrayLike, mapFn?): any[]', summary: 'Builds a real array from an iterable or array-like (NodeList, Set, arguments), optionally mapping each item.', ex: 'Array.from(new Set([1,1,2])) // [1,2]', mdn: MDN + 'Array/from' },
  { name: 'isArray', owner: 'Array', sig: 'Array.isArray(value): boolean', summary: 'The reliable way to test for an array (typeof [] is "object").', ex: 'Array.isArray([1,2]) // true', mdn: MDN + 'Array/isArray' },

  // ── Object / prototypes ──
  { name: 'create', owner: 'Object', sig: 'Object.create(proto, props?): object', summary: 'Creates a new object with the given prototype — the explicit way to set up a prototype chain.', ex: 'const o = Object.create(animal)', lesson: 'prototypes', mdn: MDN + 'Object/create' },
  { name: 'getPrototypeOf', owner: 'Object', sig: 'Object.getPrototypeOf(obj): object', summary: 'Returns the object’s prototype (the next link in the chain).', ex: 'Object.getPrototypeOf(rabbit) === animal // true', lesson: 'prototypes', mdn: MDN + 'Object/getPrototypeOf' },

  // ── Math ──
  { name: 'floor', owner: 'Math', sig: 'Math.floor(x): number', summary: 'Rounds down to the nearest integer.', ex: 'Math.floor(2.9) // 2', lesson: 'numbers-math', mdn: MDN + 'Math/floor' },
  { name: 'round', owner: 'Math', sig: 'Math.round(x): number', summary: 'Rounds to the nearest integer (halves round up).', ex: 'Math.round(2.5) // 3', lesson: 'numbers-math', mdn: MDN + 'Math/round' },
  { name: 'max', owner: 'Math', sig: 'Math.max(...nums): number', summary: 'Returns the largest argument. Spread an array: Math.max(...arr).', ex: 'Math.max(3, 7, 2) // 7', lesson: 'numbers-math', mdn: MDN + 'Math/max' },
  { name: 'random', owner: 'Math', sig: 'Math.random(): number', summary: 'Returns a float in [0, 1). Scale and floor for integers: Math.floor(Math.random()*n).', ex: 'Math.floor(Math.random()*6)+1 // 1..6', lesson: 'numbers-math', mdn: MDN + 'Math/random' },
  { name: 'parseFloat', owner: 'global', sig: 'parseFloat(string): number', summary: 'Parses a leading floating-point number from a string, ignoring trailing junk.', ex: "parseFloat('3.14m') // 3.14", lesson: 'numbers-math', mdn: MDNG + 'Global_Objects/parseFloat' },

  // ── Misc globals ──
  { name: 'structuredClone', owner: 'global', sig: 'structuredClone(value): any', summary: 'Deep-clones most values (including nested objects, arrays, Maps, Sets, and cycles) — the modern alternative to JSON round-tripping.', ex: 'const copy = structuredClone(state)', lesson: 'json', mdn: 'https://developer.mozilla.org/en-US/docs/Web/API/structuredClone' },
  { name: 'fetch', owner: 'global', sig: 'fetch(url, options?): Promise<Response>', summary: 'Makes an HTTP request, resolving to a Response. Call .json() (also a promise) to read the body.', ex: 'const r = await fetch(url); const data = await r.json()', lesson: 'promises-async-await', mdn: 'https://developer.mozilla.org/en-US/docs/Web/API/fetch' },

  // ── DOM ──
  { name: 'querySelector', owner: 'document', sig: 'el.querySelector(cssSelector): Element | null', summary: 'Returns the first descendant matching a CSS selector, or null.', ex: "document.querySelector('#save')", lesson: 'dom', mdn: 'https://developer.mozilla.org/en-US/docs/Web/API/Document/querySelector' },
  { name: 'querySelectorAll', owner: 'document', sig: 'el.querySelectorAll(selector): NodeList', summary: 'Returns a static NodeList of all matching descendants. Iterate with forEach or spread to an array.', ex: "document.querySelectorAll('.item')", lesson: 'dom', mdn: 'https://developer.mozilla.org/en-US/docs/Web/API/Document/querySelectorAll' },
  { name: 'addEventListener', owner: 'EventTarget', sig: 'el.addEventListener(type, handler, options?)', summary: 'Registers a handler for an event type. Remove it later with removeEventListener and the same function reference.', ex: "btn.addEventListener('click', onClick)", lesson: 'events', mdn: 'https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener' },
  { name: 'createElement', owner: 'document', sig: 'document.createElement(tagName): Element', summary: 'Creates a detached element you can configure and then append to the DOM tree.', ex: "const li = document.createElement('li')", lesson: 'dom', mdn: 'https://developer.mozilla.org/en-US/docs/Web/API/Document/createElement' },

  // ── Keywords ──
  { name: 'class', owner: 'keyword', sig: 'class Name extends Parent { … }', summary: 'Declares a class — syntax over prototypes for objects with shared methods, inheritance and statics.', ex: 'class Dog extends Animal {}', lesson: 'classes', mdn: MDNG + 'Classes' },
  { name: 'super', owner: 'keyword', sig: 'super(...args) / super.method()', summary: 'Calls the parent class constructor or a parent method from a subclass.', ex: 'constructor(n){ super(n); }', lesson: 'classes', mdn: MDNG + 'Operators/super' },
  { name: 'throw', owner: 'keyword', sig: 'throw <error>', summary: 'Raises an exception, unwinding to the nearest catch. Throw Error objects, not strings.', ex: "throw new Error('bad input')", lesson: 'error-handling', mdn: MDNG + 'Statements/throw' },
  { name: 'yield', owner: 'keyword', sig: 'yield <value>', summary: 'Inside a generator (function*), pauses execution and emits a value to the caller’s .next().', ex: 'function* g(){ yield 1; yield 2; }', lesson: 'generators', mdn: MDNG + 'Operators/yield' },
  { name: 'export', owner: 'keyword', sig: 'export … / export default …', summary: 'Exposes bindings from a module. Use named exports for several values, default for the main one.', ex: 'export function area(r){…}', lesson: 'modules', mdn: MDNG + 'Statements/export' },
  { name: 'import', owner: 'keyword', sig: "import x from '…' / import('…')", summary: 'Pulls bindings from another module. The dynamic import() form returns a promise for code-splitting.', ex: "import Button from './Button.js'", lesson: 'modules', mdn: MDNG + 'Statements/import' },

  // ── Regex ──
  { name: 'test', owner: 'RegExp', sig: 'regex.test(string): boolean', summary: 'Returns true if the pattern matches anywhere in the string — the quickest match check.', ex: "/\\d+/.test('a1') // true", lesson: 'regular-expressions', mdn: MDN + 'RegExp/test' },
  { name: 'match', owner: 'String', sig: 'str.match(regexp): array | null', summary: 'Returns match info, or with the /g flag an array of all matches. Use matchAll for capture groups across matches.', ex: "'a1b2'.match(/\\d/g) // ['1','2']", lesson: 'regular-expressions', mdn: MDN + 'String/match' },
  { name: 'RegExp', owner: 'global', sig: 'new RegExp(pattern, flags?)', summary: 'Builds a regular expression from a string — use when the pattern is dynamic. Flags: g (all), i (case), m (multiline).', ex: "new RegExp('\\\\d+', 'g')", lesson: 'regular-expressions', mdn: MDN + 'RegExp' },

  // ── Date ──
  { name: 'Date', owner: 'global', sig: 'new Date(value?)', summary: 'An instant in time, stored as ms since the Unix epoch. Months are 0-indexed; prefer ISO strings when parsing.', ex: "new Date('2026-06-18').getUTCFullYear() // 2026", lesson: 'date', mdn: MDN + 'Date' },
  { name: 'now', owner: 'Date', sig: 'Date.now(): number', summary: 'Returns the current time as milliseconds since the Unix epoch — handy for timing and timestamps.', ex: 'Date.now() // 1781730000000', lesson: 'date', mdn: MDN + 'Date/now' },
  { name: 'toISOString', owner: 'Date', sig: 'date.toISOString(): string', summary: 'Serialises a date to the standard ISO 8601 UTC string — the safe format to store and transmit.', ex: "d.toISOString() // '2026-06-18T00:00:00.000Z'", lesson: 'date', mdn: MDN + 'Date/toISOString' },

  // ── Iteration / metaprogramming ──
  { name: 'iterator', owner: 'Symbol', sig: 'obj[Symbol.iterator](): Iterator', summary: 'The well-known symbol whose method makes an object iterable — what for…of and spread look for.', ex: 'for (const x of myIterable) {…}', lesson: 'iterators-symbol', mdn: MDN + 'Symbol/iterator' },
  { name: 'defineProperty', owner: 'Object', sig: 'Object.defineProperty(obj, key, descriptor)', summary: 'Adds/updates a property with explicit flags (value/get/set, writable, enumerable, configurable). Unspecified flags default to false.', ex: "Object.defineProperty(o, 'id', { value: 42 })", lesson: 'getters-setters', mdn: MDN + 'Object/defineProperty' },
  { name: 'getOwnPropertyDescriptor', owner: 'Object', sig: 'Object.getOwnPropertyDescriptor(obj, key)', summary: 'Returns a property’s descriptor (value, writable, enumerable, configurable) or undefined.', ex: "Object.getOwnPropertyDescriptor(o, 'id').writable", lesson: 'getters-setters', mdn: MDN + 'Object/getOwnPropertyDescriptor' },
  { name: 'Proxy', owner: 'global', sig: 'new Proxy(target, handler)', summary: 'Wraps an object to intercept operations (get/set/has/deleteProperty/apply) via trap functions. Basis of reactivity and validation.', ex: 'new Proxy(obj, { get(o, k) {…} })', lesson: 'proxy-reflect', mdn: MDN + 'Proxy' },
  { name: 'Reflect', owner: 'global', sig: 'Reflect.get/set/has/deleteProperty(…)', summary: 'Methods that perform the default version of each interceptable operation — used inside Proxy traps to fall back to normal behaviour.', ex: 'Reflect.get(obj, key)', lesson: 'proxy-reflect', mdn: MDN + 'Reflect' },

  // ── DOM: forms / geometry / observers ──
  { name: 'FormData', owner: 'global', sig: 'new FormData(formElement?)', summary: 'Collects a form’s fields for reading or sending. Object.fromEntries(fd) turns it into a plain object.', ex: 'const fd = new FormData(form); fd.get("email")', lesson: 'forms', mdn: 'https://developer.mozilla.org/en-US/docs/Web/API/FormData' },
  { name: 'getBoundingClientRect', owner: 'Element', sig: 'el.getBoundingClientRect(): DOMRect', summary: 'Returns an element’s size and position relative to the viewport. Add window.scrollY for document coordinates.', ex: 'el.getBoundingClientRect().top', lesson: 'geometry-scrolling', mdn: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/getBoundingClientRect' },
  { name: 'scrollIntoView', owner: 'Element', sig: 'el.scrollIntoView(options?)', summary: 'Scrolls the page so the element is visible. Pass { behavior: "smooth", block: "center" } to animate and center.', ex: "el.scrollIntoView({ behavior: 'smooth' })", lesson: 'geometry-scrolling', mdn: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollIntoView' },
  { name: 'IntersectionObserver', owner: 'global', sig: 'new IntersectionObserver(cb, options?)', summary: 'Runs a callback when an element enters/leaves the viewport — for lazy-loading, infinite scroll and reveal animations.', ex: 'new IntersectionObserver(onSee).observe(el)', lesson: 'observers', mdn: 'https://developer.mozilla.org/en-US/docs/Web/API/IntersectionObserver' },
  { name: 'MutationObserver', owner: 'global', sig: 'new MutationObserver(cb)', summary: 'Watches an element for DOM changes (added/removed nodes, attribute edits). Call disconnect() to stop.', ex: "mo.observe(el, { childList: true })", lesson: 'observers', mdn: 'https://developer.mozilla.org/en-US/docs/Web/API/MutationObserver' },

  // ── Network ──
  { name: 'AbortController', owner: 'global', sig: 'new AbortController()', summary: 'Provides a signal you pass to fetch (and others) to cancel an in-flight operation via controller.abort().', ex: 'fetch(url, { signal: ac.signal }); ac.abort()', lesson: 'fetch-network', mdn: 'https://developer.mozilla.org/en-US/docs/Web/API/AbortController' },
  { name: 'WebSocket', owner: 'global', sig: "new WebSocket(url)", summary: 'Opens a persistent two-way connection for realtime data. Listen for open/message/close/error; send with .send().', ex: "const ws = new WebSocket('wss://…')", lesson: 'websocket', mdn: 'https://developer.mozilla.org/en-US/docs/Web/API/WebSocket' },

  // ── Phase 4: symbols, weak collections, promise combinators, storage, DOM ──
  { name: 'Symbol', owner: 'global', sig: 'Symbol(description?)', summary: 'Creates a unique primitive — perfect as a collision-proof, non-enumerable object key. Symbol.for() shares via a global registry.', ex: "const id = Symbol('id'); obj[id] = 1", lesson: 'symbol-type', mdn: MDN + 'Symbol' },
  { name: 'WeakMap', owner: 'global', sig: 'new WeakMap()', summary: 'A Map whose object keys are held weakly — entries vanish when the key is garbage-collected. Not iterable, no .size. Great for per-object caches.', ex: "const m = new WeakMap(); m.set(obj, data)", lesson: 'weakmap-weakset', mdn: MDN + 'WeakMap' },
  { name: 'WeakSet', owner: 'global', sig: 'new WeakSet()', summary: 'A Set of objects held weakly — useful to tag/track objects without preventing their collection. Not iterable.', ex: 'const seen = new WeakSet(); seen.add(obj)', lesson: 'weakmap-weakset', mdn: MDN + 'WeakSet' },
  { name: 'allSettled', owner: 'Promise', sig: 'Promise.allSettled(iterable): Promise<results[]>', summary: 'Waits for every promise and never rejects — each result is { status: "fulfilled"|"rejected", value|reason }.', ex: 'await Promise.allSettled([p1, p2])', lesson: 'promise-combinators', mdn: MDN + 'Promise/allSettled' },
  { name: 'any', owner: 'Promise', sig: 'Promise.any(iterable): Promise<any>', summary: 'Resolves with the first promise to FULFIL; rejects only if all reject (with an AggregateError). “First success wins.”', ex: 'await Promise.any([mirrorA, mirrorB])', lesson: 'promise-combinators', mdn: MDN + 'Promise/any' },
  { name: 'localStorage', owner: 'global', sig: 'localStorage.setItem/getItem/removeItem', summary: 'Per-origin string key/value store that persists across sessions. Synchronous; ~5–10MB; never store secrets. Serialize objects with JSON.', ex: "localStorage.setItem('k', JSON.stringify(v))", lesson: 'web-storage', mdn: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage' },
  { name: 'sessionStorage', owner: 'global', sig: 'sessionStorage.setItem/getItem(...)', summary: 'Like localStorage but scoped to the tab — cleared when the tab closes.', ex: "sessionStorage.setItem('step', '2')", lesson: 'web-storage', mdn: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage' },
  { name: 'closest', owner: 'Element', sig: 'el.closest(selector): Element | null', summary: 'Walks up from the element (inclusive) and returns the nearest ancestor matching the CSS selector — the workhorse of event delegation.', ex: "e.target.closest('li')", lesson: 'dom-traversal-attributes', mdn: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/closest' },

  // ── Phase 5/6: URL, SSE, files, custom events, Intl, web components, regex ──
  { name: 'URL', owner: 'global', sig: 'new URL(href, base?)', summary: 'Parses a URL into parts (hostname, pathname, searchParams, hash) and lets you rebuild it safely — no string concatenation.', ex: "new URL(href).searchParams.get('q')", lesson: 'url-api', mdn: 'https://developer.mozilla.org/en-US/docs/Web/API/URL' },
  { name: 'URLSearchParams', owner: 'global', sig: 'new URLSearchParams(init?)', summary: 'Reads and builds query strings with automatic encoding. get/getAll/set/append/toString.', ex: "new URLSearchParams({ q: 'a b' }).toString() // 'q=a+b'", lesson: 'url-api', mdn: 'https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams' },
  { name: 'EventSource', owner: 'global', sig: 'new EventSource(url)', summary: 'Subscribes to a one-way Server-Sent Events stream over HTTP, auto-reconnecting. Listen for message / named / error.', ex: "const es = new EventSource('/feed')", lesson: 'server-sent-events', mdn: 'https://developer.mozilla.org/en-US/docs/Web/API/EventSource' },
  { name: 'Blob', owner: 'global', sig: 'new Blob(parts, { type })', summary: 'An immutable chunk of binary data with a MIME type. Wrap text/data to generate downloads or upload via fetch/FormData.', ex: "new Blob([csv], { type: 'text/csv' })", lesson: 'blob-file', mdn: 'https://developer.mozilla.org/en-US/docs/Web/API/Blob' },
  { name: 'FileReader', owner: 'global', sig: 'new FileReader()', summary: 'Reads a File/Blob asynchronously (readAsText/DataURL/ArrayBuffer). Modern code prefers file.text() / file.arrayBuffer().', ex: 'await file.text()', lesson: 'blob-file', mdn: 'https://developer.mozilla.org/en-US/docs/Web/API/FileReader' },
  { name: 'CustomEvent', owner: 'global', sig: "new CustomEvent(type, { detail, bubbles })", summary: 'Creates your own DOM event carrying a `detail` payload; fire it with element.dispatchEvent to decouple components.', ex: "el.dispatchEvent(new CustomEvent('cart:add', { detail }))", lesson: 'custom-events', mdn: 'https://developer.mozilla.org/en-US/docs/Web/API/CustomEvent' },
  { name: 'Intl', owner: 'global', sig: 'Intl.NumberFormat / DateTimeFormat / …', summary: 'Locale-aware formatting for numbers, currency, dates, relative times and lists. Build a formatter once and reuse it.', ex: "new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(9.5)", lesson: 'intl', mdn: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl' },
  { name: 'customElements', owner: 'global', sig: "customElements.define('x-tag', Class)", summary: 'Registers a custom element (the tag must contain a hyphen). The class extends HTMLElement with lifecycle callbacks.', ex: "customElements.define('my-card', MyCard)", lesson: 'web-components', mdn: 'https://developer.mozilla.org/en-US/docs/Web/API/CustomElementRegistry' },
  { name: 'attachShadow', owner: 'Element', sig: "el.attachShadow({ mode: 'open' })", summary: 'Gives a custom element a private, style-encapsulated shadow DOM subtree. Project children with a slot.', ex: "this.attachShadow({ mode: 'open' })", lesson: 'web-components', mdn: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/attachShadow' },
  { name: 'matchAll', owner: 'String', sig: 'str.matchAll(regexp): iterator', summary: 'Returns an iterator of every match including capture/named groups — iterate with for…of. Requires the /g flag.', ex: "[...str.matchAll(/(?<k>\\w+)/g)]", lesson: 'regex-groups-lookaround', mdn: MDN + 'String/matchAll' },

  // ── Phase 7 / Tiers A–C: perf, platform, patterns ──
  { name: 'Worker', owner: 'global', sig: "new Worker(scriptUrl)", summary: 'Runs a script on a background thread. Communicate via postMessage / onmessage; no DOM access; data is structured-cloned.', ex: "const w = new Worker('w.js'); w.postMessage(data)", lesson: 'web-workers', mdn: 'https://developer.mozilla.org/en-US/docs/Web/API/Worker' },
  { name: 'requestAnimationFrame', owner: 'global', sig: 'requestAnimationFrame(callback): id', summary: 'Schedules a callback before the next repaint — the right place for visual updates and JS animation (≈60fps, paused when hidden).', ex: 'requestAnimationFrame(step)', lesson: 'critical-rendering-path', mdn: MDNG + 'Global_Objects/requestAnimationFrame' },
  { name: 'pushState', owner: 'history', sig: "history.pushState(state, '', url)", summary: 'Changes the URL without reloading and adds a history entry — the basis of SPA routing. Does NOT fire popstate.', ex: "history.pushState({}, '', '/about')", lesson: 'history-routing', mdn: 'https://developer.mozilla.org/en-US/docs/Web/API/History/pushState' },
  { name: 'serviceWorker', owner: 'navigator', sig: "navigator.serviceWorker.register(url)", summary: 'Registers a background script that intercepts requests for caching and offline. HTTPS only; install/activate/fetch lifecycle.', ex: "navigator.serviceWorker.register('/sw.js')", lesson: 'service-workers', mdn: 'https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorker' },
  { name: 'caches', owner: 'global', sig: 'caches.open(name) / cache.match(req)', summary: 'The Cache Storage API used inside service workers to store and serve request/response pairs for offline.', ex: "caches.open('v1').then((c) => c.addAll(urls))", lesson: 'service-workers', mdn: 'https://developer.mozilla.org/en-US/docs/Web/API/CacheStorage' },
  { name: 'indexedDB', owner: 'global', sig: "indexedDB.open(name, version)", summary: 'The browser’s async, transactional database for large structured data and blobs — beyond localStorage’s small sync strings.', ex: "indexedDB.open('app', 1)", lesson: 'indexeddb', mdn: 'https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API' },
  { name: 'groupBy', owner: 'Object', sig: 'Object.groupBy(items, fn): object', summary: 'Groups an iterable into an object keyed by the callback’s return value (ES2024). Map.groupBy returns a Map.', ex: "Object.groupBy(people, (p) => p.team)", lesson: 'modern-js', mdn: MDN + 'Object/groupBy' },
  { name: 'toSorted', owner: 'Array', sig: 'arr.toSorted(compare?): any[]', summary: 'Like sort, but returns a NEW sorted array without mutating the original (ES2023). See also toReversed, with, toSpliced.', ex: '[3,1,2].toSorted((a,b)=>a-b) // [1,2,3]', lesson: 'modern-js', mdn: MDN + 'Array/toSorted' },
  { name: 'at', owner: 'Array', sig: 'arr.at(index): any', summary: 'Returns the element at an index, allowing negatives from the end. arr.at(-1) is the last element. Strings have it too.', ex: '[1,2,3].at(-1) // 3', lesson: 'modern-js', mdn: MDN + 'Array/at' },
  { name: 'findLast', owner: 'Array', sig: 'arr.findLast(fn): any', summary: 'Like find, but searches from the end — returns the last element matching the predicate (ES2023).', ex: '[1,2,3,4].findLast(n => n%2===0) // 4', lesson: 'modern-js', mdn: MDN + 'Array/findLast' },
  { name: 'replaceAll', owner: 'String', sig: 'str.replaceAll(search, replacement): string', summary: 'Replaces every occurrence (string or /g regex) — no more /g-only replace. Returns a new string.', ex: "'a-b-c'.replaceAll('-', '+') // 'a+b+c'", lesson: 'modern-js', mdn: MDN + 'String/replaceAll' },
  { name: 'clipboard', owner: 'navigator', sig: 'navigator.clipboard.writeText/readText', summary: 'Reads/writes the system clipboard (promise-based). Requires a secure context and usually a user gesture.', ex: "await navigator.clipboard.writeText('copied')", lesson: 'web-apis', mdn: 'https://developer.mozilla.org/en-US/docs/Web/API/Clipboard' },
];

// Score how well a (lowercased) query matches a (lowercased) name. Higher is
// better; -1 means no match. Bands, strongest first:
//   exact (1000) → prefix (≈900) → substring (≈700) → subsequence (≈300).
// This is ordinary fuzzy matching: a substring is a contiguous run anywhere in
// the name ("plic" in "splice"); a subsequence is the query's characters in
// order with gaps allowed ("qsall" in "queryselectorall").
function fuzzyScore(query, name) {
  if (name === query) return 1000;
  if (name.startsWith(query)) return 900 - Math.min(name.length - query.length, 40); // tighter = better
  const idx = name.indexOf(query);
  if (idx !== -1) return 700 - Math.min(idx, 60) - Math.min(name.length - query.length, 40) * 0.2; // earlier = better
  // subsequence: every query char appears in order; reward compact runs
  let qi = 0;
  let gaps = 0;
  let last = -1;
  for (let ni = 0; ni < name.length && qi < query.length; ni++) {
    if (name[ni] === query[qi]) {
      if (last !== -1) gaps += ni - last - 1;
      last = ni;
      qi++;
    }
  }
  if (qi === query.length) return Math.max(120, 300 - gaps);
  return -1;
}

// Find the best matching reference entry for a query, or null. A case-sensitive
// exact name match wins outright (so "Map" → Map, not Array.map); otherwise the
// highest fuzzy score wins. Substring/prefix matches need a 2+ char query; a
// looser pure-subsequence match needs 4+ chars to avoid noise on a peek.
export function lookupSymbol(q) {
  const raw = String(q || '').trim().replace(/\(\s*\)\s*$/, '').replace(/^[A-Za-z]+\./, '');
  const s = raw.toLowerCase();
  if (s.length < 2) return null;
  let exactCase = null;
  let best = null;
  let bestScore = -1;
  for (const e of jsReference) {
    if (!exactCase && e.name === raw) exactCase = e;
    const score = fuzzyScore(s, e.name.toLowerCase());
    if (score > bestScore) { bestScore = score; best = e; }
  }
  if (exactCase) return exactCase;
  if (bestScore >= 600) return best;                 // exact / prefix / substring
  if (bestScore >= 120 && s.length >= 4) return best; // looser subsequence, specific query only
  return null;
}
