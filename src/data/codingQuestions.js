export const codingQuestions = [
  {
    "id": "mymap",
    "title": "Polyfill: Array.prototype.map",
    "cat": "Polyfills",
    "level": "core",
    "fn": "Array.prototype.myMap(callback)",
    "prompt": "Implement <code>Array.prototype.myMap</code>. Return a NEW array containing the result of calling <code>callback(element, index, array)</code> on every element. Do not mutate the original. Handling dense arrays is enough.",
    "starter": "Array.prototype.myMap = function(callback) {\n  // your code here\n};\n",
    "hints": [
      "Create an empty result array, loop with a classic <code>for</code>, and push each transformed value.",
      "Inside the loop, <code>this</code> is the array. Pass <code>this[i]</code>, <code>i</code>, and <code>this</code> to the callback.",
      "Return the result array at the end — never the original."
    ],
    "solution": "Array.prototype.myMap = function(callback, thisArg) {\n  // Build a fresh array — never mutate the original\n  const out = [];\n  for (let i = 0; i < this.length; i++) {\n    // Call back with (element, index, array), honoring thisArg\n    out.push(callback.call(thisArg, this[i], i, this));\n  }\n  return out;\n};\n",
    "detailed": {"problem": "Recreate <code>Array.prototype.map</code>: return a <em>new</em> array where each element is the result of calling <code>callback(element, index, array)</code>, without mutating the original.", "intuition": "<code>map</code> is a pure transformation — same length out as in, one call per element. The only subtlety is matching the native contract: the callback receives three arguments and <code>this</code> is the array.", "steps": ["Create an empty <code>result</code> array to collect outputs.", "Loop over <code>this</code> by index from <code>0</code> to <code>this.length - 1</code>.", "For each index, call <code>callback(this[i], i, this)</code> and push the return value into <code>result</code>.", "Return <code>result</code> — the original array is never touched."], "complexity": {"time": "O(n) — one callback call per element.", "space": "O(n) for the new array.", "note": "A faithful polyfill pre-allocates with <code>new Array(this.length)</code> and assigns by index, which also preserves holes more closely."}, "pitfalls": ["Forgetting to pass <code>index</code> and <code>array</code> to the callback — many real callbacks use them.", "Mutating the source instead of returning a fresh array.", "Using <code>for...in</code> (iterates keys, includes inherited/string keys) instead of an index loop."], "takeaway": "Polyfills are about <em>matching the spec contract</em>, not just the happy path: argument order, immutability, and <code>this</code> all matter."},
    "tests": [
      {
        "name": "doubles each value",
        "body": "return __eq([1,2,3].myMap(function(x){return x*2}), [2,4,6]);"
      },
      {
        "name": "passes the index as 2nd arg",
        "body": "return __eq([10,20,30].myMap(function(_,i){return i}), [0,1,2]);"
      },
      {
        "name": "does not mutate the original",
        "body": "var a=[1,2]; a.myMap(function(x){return x*9}); return __eq(a,[1,2]);"
      },
      {
        "name": "returns a brand new array",
        "body": "var a=[1]; return a.myMap(function(x){return x}) !== a;"
      }
    ]
  },
  {
    "id": "myfilter",
    "title": "Polyfill: Array.prototype.filter",
    "cat": "Polyfills",
    "level": "core",
    "fn": "Array.prototype.myFilter(predicate)",
    "prompt": "Implement <code>Array.prototype.myFilter</code>. Return a new array with only the elements for which <code>predicate(element, index, array)</code> returns a truthy value.",
    "starter": "Array.prototype.myFilter = function(predicate) {\n  // your code here\n};\n",
    "hints": [
      "Loop the array, test each element with the predicate.",
      "Only push elements where the predicate result is truthy.",
      "The predicate also receives the index and the whole array."
    ],
    "solution": "Array.prototype.myFilter = function(predicate, thisArg) {\n  // Collect only the elements that pass the test\n  const out = [];\n  for (let i = 0; i < this.length; i++) {\n    // Keep the element when the predicate returns truthy\n    if (predicate.call(thisArg, this[i], i, this)) out.push(this[i]);\n  }\n  return out;\n};\n",
    "detailed": {"problem": "Recreate <code>Array.prototype.filter</code>: return a new array containing only the elements for which <code>predicate(element, index, array)</code> is truthy.", "intuition": "Like <code>map</code>, but instead of transforming every element you conditionally keep it. Output length is between 0 and n.", "steps": ["Start with an empty <code>result</code> array.", "Iterate by index over <code>this</code>.", "Call <code>predicate(this[i], i, this)</code>; if the return value is truthy, push <code>this[i]</code>.", "Return <code>result</code>."], "complexity": {"time": "O(n) — one predicate call per element.", "space": "O(k) where k is the number of kept elements (worst case O(n))."}, "pitfalls": ["Pushing the predicate's return value instead of the original element.", "Treating only <code>=== true</code> as a pass — the spec uses <em>truthiness</em>.", "Not forwarding index/array to the predicate."], "takeaway": "<code>filter</code> selects, <code>map</code> transforms — keeping that distinction crisp prevents the classic 'push the boolean' bug."},
    "tests": [
      {
        "name": "keeps even numbers",
        "body": "return __eq([1,2,3,4].myFilter(function(x){return x%2===0}), [2,4]);"
      },
      {
        "name": "empty when nothing matches",
        "body": "return __eq([1,3,5].myFilter(function(x){return x%2===0}), []);"
      },
      {
        "name": "has access to the index",
        "body": "return __eq([5,6,7].myFilter(function(_,i){return i>0}), [6,7]);"
      }
    ]
  },
  {
    "id": "myreduce",
    "title": "Polyfill: Array.prototype.reduce",
    "cat": "Polyfills",
    "level": "sr",
    "fn": "Array.prototype.myReduce(reducer, initialValue?)",
    "prompt": "Implement <code>Array.prototype.myReduce</code>. With an initial value, seed the accumulator with it. Without one, use the first element as the seed and begin iterating from index 1. Reducing an empty array with NO initial value must throw a <code>TypeError</code>.",
    "starter": "Array.prototype.myReduce = function(reducer, initialValue) {\n  // your code here\n};\n",
    "hints": [
      "Detect whether an initial value was supplied with <code>arguments.length > 1</code> — do not test for <code>undefined</code>, since <code>undefined</code> is a valid seed.",
      "If there is no seed, the accumulator starts at <code>this[0]</code> and the loop starts at index 1.",
      "Guard the empty-array-with-no-seed case and throw a <code>TypeError</code>."
    ],
    "solution": "Array.prototype.myReduce = function(reducer, initialValue) {\n  let acc = initialValue;\n  let start = 0;\n  // Distinguish 'no initial value' from an initial value of undefined\n  const hasInit = arguments.length > 1;\n  if (!hasInit) {\n    // Empty array with no seed is an error, matching the spec\n    if (this.length === 0) throw new TypeError(\"Reduce of empty array with no initial value\");\n    // With no seed, start from the first element and skip it in the loop\n    acc = this[0];\n    start = 1;\n  }\n  for (let i = start; i < this.length; i++) {\n    // Fold each element into the accumulator\n    acc = reducer(acc, this[i], i, this);\n  }\n  return acc;\n};\n",
    "detailed": {"problem": "Recreate <code>Array.prototype.reduce</code>: fold the array into a single accumulated value using <code>reducer(acc, element, index, array)</code>, with optional <code>initialValue</code>.", "intuition": "Everything (map, filter, sum, group) can be expressed as a reduce. The tricky part is the missing-initial-value rule: without one, the first element becomes the seed and iteration starts at index 1.", "steps": ["Detect whether <code>initialValue</code> was provided (use <code>arguments.length</code> / a sentinel, not <code>=== undefined</code>).", "If provided: <code>acc = initialValue</code>, start at index 0. If not: <code>acc = this[0]</code>, start at index 1.", "If no initial value AND the array is empty, throw a <code>TypeError</code> (matches native).", "Loop from the start index: <code>acc = reducer(acc, this[i], i, this)</code>.", "Return the final <code>acc</code>."], "complexity": {"time": "O(n).", "space": "O(1) beyond whatever the accumulator holds."}, "pitfalls": ["Using <code>initialValue === undefined</code> to detect absence — a real initial value can legitimately be <code>undefined</code>; check <code>arguments.length</code> instead.", "Forgetting the empty-array-without-initial-value <code>TypeError</code>.", "Starting at index 0 when seeding from the first element (double-counts it)."], "takeaway": "The 'was an initial value passed?' check is the entire difficulty of <code>reduce</code> — and a favourite interview probe."},
    "tests": [
      {
        "name": "sums with an initial value",
        "body": "return [1,2,3,4].myReduce(function(a,b){return a+b}, 0) === 10;"
      },
      {
        "name": "sums without an initial value",
        "body": "return [1,2,3,4].myReduce(function(a,b){return a+b}) === 10;"
      },
      {
        "name": "can build an object",
        "body": "return __eq(['a','b'].myReduce(function(o,k){o[k]=true;return o}, {}), {a:true,b:true});"
      },
      {
        "name": "throws on empty array with no seed",
        "body": "try{ [].myReduce(function(a,b){return a+b}); return false; }catch(e){ return e instanceof TypeError; }"
      }
    ]
  },
  {
    "id": "myforeach",
    "title": "Polyfill: Array.prototype.forEach",
    "cat": "Polyfills",
    "level": "core",
    "fn": "Array.prototype.myForEach(callback)",
    "prompt": "Implement <code>Array.prototype.myForEach</code>. Call <code>callback(element, index, array)</code> once for each element and return <code>undefined</code>.",
    "starter": "Array.prototype.myForEach = function(callback) {\n  // your code here\n};\n",
    "hints": [
      "A simple <code>for</code> loop is all you need.",
      "Call the callback with element, index, and the array — but do not return anything."
    ],
    "solution": "Array.prototype.myForEach = function(callback, thisArg) {\n  for (let i = 0; i < this.length; i++) {\n    // Invoke for side effects only — forEach returns nothing\n    callback.call(thisArg, this[i], i, this);\n  }\n};\n",
    "detailed": {"problem": "Recreate <code>Array.prototype.forEach</code>: call <code>callback(element, index, array)</code> for each element purely for side effects, returning <code>undefined</code>.", "intuition": "It's <code>map</code> without collecting results. The only 'gotcha' is that it returns nothing and can't be short-circuited.", "steps": ["Loop by index over <code>this</code>.", "Call <code>callback(this[i], i, this)</code> for each element.", "Return <code>undefined</code> implicitly."], "complexity": {"time": "O(n).", "space": "O(1)."}, "pitfalls": ["Returning the array or results — <code>forEach</code> returns <code>undefined</code>.", "Expecting <code>break</code>/<code>return</code> to stop iteration (it can't — use a plain loop or <code>some</code> for that).", "Forgetting index/array arguments."], "takeaway": "<code>forEach</code> is for side effects only; if you need a value back or early exit, reach for <code>map</code>/<code>some</code>/<code>for</code>."},
    "tests": [
      {
        "name": "visits every element",
        "body": "var s=0; [1,2,3].myForEach(function(x){s+=x}); return s===6;"
      },
      {
        "name": "provides the index",
        "body": "var idx=[]; ['a','b'].myForEach(function(_,i){idx.push(i)}); return __eq(idx,[0,1]);"
      },
      {
        "name": "returns undefined",
        "body": "return ([1].myForEach(function(){})) === undefined;"
      }
    ]
  },
  {
    "id": "mybind",
    "title": "Polyfill: Function.prototype.bind",
    "cat": "Polyfills",
    "level": "sr",
    "fn": "Function.prototype.myBind(context, ...presetArgs)",
    "prompt": "Implement <code>Function.prototype.myBind</code>. It returns a new function permanently bound to <code>context</code>, with any preset arguments prepended to the arguments supplied later at call time.",
    "starter": "Function.prototype.myBind = function(context) {\n  // your code here\n};\n",
    "hints": [
      "Capture the original function in a variable (<code>const fn = this</code>) before returning the new function.",
      "Collect the preset args with <code>Array.prototype.slice.call(arguments, 1)</code>.",
      "In the returned function, concat preset args with the call-time args and <code>fn.apply(context, ...)</code>."
    ],
    "solution": "Function.prototype.myBind = function(context) {\n  // Capture the original function (the one myBind was called on)\n  const fn = this;\n  // Remember the args bound now, for partial application\n  const preset = Array.prototype.slice.call(arguments, 1);\n  return function() {\n    // Args passed at call time are appended after the preset ones\n    const later = Array.prototype.slice.call(arguments);\n    // Always run with the bound this and the merged argument list\n    return fn.apply(context, preset.concat(later));\n  };\n};\n",
    "detailed": {"problem": "Recreate <code>Function.prototype.bind</code>: return a new function permanently bound to a given <code>this</code>, with optional preset (partial) arguments prepended to later calls.", "intuition": "Bind = remember a receiver and some leading arguments in a closure, then forward everything to the original via <code>apply</code>. The bonus complexity is making the bound function still work as a constructor with <code>new</code>.", "steps": ["Capture the original function (<code>this</code> inside <code>myBind</code>) and the preset args in a closure.", "Return a new function that gathers its own call-time args.", "Inside, call the original with <code>apply</code>, passing the bound context and <code>presetArgs.concat(callArgs)</code>.", "For full fidelity: if the bound function is called with <code>new</code>, ignore the bound <code>this</code> and use the freshly constructed instance instead."], "complexity": {"time": "O(1) to bind; each call is O(a) in the number of args.", "space": "O(a) to retain preset args."}, "pitfalls": ["Losing <code>this</code> by calling the original directly instead of via <code>apply</code>/<code>call</code>.", "Not concatenating preset + call-time args (breaks partial application).", "Ignoring the <code>new</code> case if a faithful polyfill is required."], "takeaway": "<code>bind</code> is a closure that freezes a receiver and leading arguments — the same partial-application idea behind <code>curry</code>."},
    "tests": [
      {
        "name": "binds this",
        "body": "function who(){return this.name} var f=who.myBind({name:'Ada'}); return f()==='Ada';"
      },
      {
        "name": "prepends a preset arg",
        "body": "function add(a,b){return a+b} var inc=add.myBind(null,10); return inc(5)===15;"
      },
      {
        "name": "merges preset and call-time args",
        "body": "function j(a,b,c){return a+'-'+b+'-'+c} var f=j.myBind(null,'x','y'); return f('z')==='x-y-z';"
      }
    ]
  },
  {
    "id": "promiseall",
    "title": "Polyfill: Promise.all",
    "cat": "Async",
    "level": "sr",
    "fn": "promiseAll(iterable)",
    "prompt": "Implement <code>Promise.all</code> as <code>promiseAll(arr)</code>. Resolve with an array of results in the SAME order as the inputs (not completion order). Reject as soon as ANY input rejects. An empty array resolves immediately to <code>[]</code>. Non-promise values pass straight through.",
    "starter": "function promiseAll(arr) {\n  // return a Promise\n}\n",
    "hints": [
      "Return <code>new Promise((resolve, reject) => ...)</code>. Keep a results array and a remaining counter.",
      "Wrap each item in <code>Promise.resolve(item)</code> so plain values work too.",
      "Write each result to <code>results[i]</code> to preserve order, and resolve only when the counter hits zero. Forward any rejection straight to <code>reject</code>."
    ],
    "solution": "function promiseAll(arr) {\n  return new Promise(function(resolve, reject) {\n    // Preserve input order by index, not completion order\n    const results = [];\n    let remaining = arr.length;\n    // Empty input resolves immediately with []\n    if (remaining === 0) return resolve(results);\n    arr.forEach(function(item, i) {\n      // Coerce non-promises; the second handler (reject) fails fast on any rejection\n      Promise.resolve(item).then(function(value) {\n        results[i] = value;\n        remaining--;\n        // Resolve only once every promise has fulfilled\n        if (remaining === 0) resolve(results);\n      }, reject);\n    });\n  });\n}\n",
    "detailed": {"problem": "Polyfill <code>Promise.all</code>: take an iterable of promises, resolve with an array of their results in input order, or reject as soon as any one rejects.", "intuition": "Run everything concurrently and track completions. Because results must be in <em>input</em> order (not completion order), write each result to its own index. Resolve only when the completed count hits the length; reject on the first failure.", "steps": ["Wrap the work in <code>new Promise((resolve, reject) => ...)</code>.", "Normalise the iterable to an array; if empty, resolve with <code>[]</code> immediately.", "Pre-size a <code>results</code> array and keep a <code>completed</code> counter.", "For each item, <code>Promise.resolve(item)</code> then on fulfilment write <code>results[i]</code> and increment the counter.", "When <code>completed === length</code>, resolve with <code>results</code>; pass <code>reject</code> straight through so the first rejection wins (fail-fast)."], "complexity": {"time": "Bounded by the slowest promise (they run in parallel).", "space": "O(n) for the results array."}, "pitfalls": ["Pushing results in completion order instead of writing to <code>results[i]</code> (scrambles order).", "Forgetting the empty-iterable case (must resolve, not hang).", "Not wrapping plain values with <code>Promise.resolve</code> (non-promise inputs are allowed)."], "takeaway": "Index-keyed writes + a completion counter is the universal pattern for order-preserving concurrent combinators."},
    "tests": [
      {
        "name": "resolves values in order",
        "body": "return (async function(){ var r=await promiseAll([Promise.resolve(1),2,Promise.resolve(3)]); return __eq(r,[1,2,3]); })();"
      },
      {
        "name": "preserves order despite timing",
        "body": "return (async function(){ var slow=new Promise(function(res){setTimeout(function(){res('a')},60)}); var r=await promiseAll([slow,Promise.resolve('b')]); return __eq(r,['a','b']); })();"
      },
      {
        "name": "rejects if any input rejects",
        "body": "return (async function(){ try{ await promiseAll([Promise.resolve(1),Promise.reject('boom'),Promise.resolve(3)]); return false; }catch(e){ return e==='boom'; } })();"
      },
      {
        "name": "empty array resolves to []",
        "body": "return (async function(){ return __eq(await promiseAll([]), []); })();"
      }
    ]
  },
  {
    "id": "allsettled",
    "title": "Polyfill: Promise.allSettled",
    "cat": "Async",
    "level": "sr",
    "fn": "promiseAllSettled(iterable)",
    "prompt": "Implement <code>Promise.allSettled</code>. It NEVER rejects. It resolves with an array of outcome objects in input order: <code>{status:\"fulfilled\", value}</code> for resolved inputs and <code>{status:\"rejected\", reason}</code> for rejected ones.",
    "starter": "function promiseAllSettled(arr) {\n  // return a Promise\n}\n",
    "hints": [
      "Like promiseAll, but the <code>.then</code> takes BOTH handlers and neither one rejects the outer promise.",
      "On success store <code>{status:\"fulfilled\", value}</code>; on failure store <code>{status:\"rejected\", reason}</code>.",
      "Decrement a shared counter in both branches and resolve when it reaches zero."
    ],
    "solution": "function promiseAllSettled(arr) {\n  return new Promise(function(resolve) {\n    const results = [];\n    let remaining = arr.length;\n    if (remaining === 0) return resolve(results);\n    // Resolve only after every promise settles — this never rejects\n    function done() { remaining--; if (remaining === 0) resolve(results); }\n    arr.forEach(function(item, i) {\n      Promise.resolve(item).then(\n        // Record fulfilled outcomes as {status, value}\n        function(value) { results[i] = { status: \"fulfilled\", value: value }; done(); },\n        // Record rejections as {status, reason} instead of failing\n        function(reason) { results[i] = { status: \"rejected\", reason: reason }; done(); }\n      );\n    });\n  });\n}\n",
    "detailed": {"problem": "Polyfill <code>Promise.allSettled</code>: wait for every input to settle and resolve with one result object per input — <code>{status:'fulfilled',value}</code> or <code>{status:'rejected',reason}</code> — never rejecting.", "intuition": "The trick that makes it never reject: map each input to a promise that <em>always fulfils</em> by catching its rejection and wrapping it. Then a plain <code>Promise.all</code> over those wrapped promises can't fail.", "steps": ["Map each input through <code>Promise.resolve(p)</code>.", "Attach <code>.then</code> returning <code>{status:'fulfilled',value}</code> and a rejection handler returning <code>{status:'rejected',reason}</code>.", "Now every wrapped promise fulfils — pass them to <code>Promise.all</code>.", "Resolve with the array of result objects, in input order."], "complexity": {"time": "Bounded by the slowest input.", "space": "O(n)."}, "pitfalls": ["Letting a rejection escape (defeats the 'never rejects' contract) — the catch-and-wrap is essential.", "Returning bare values instead of the <code>{status, value|reason}</code> shape.", "Order: keep results aligned to inputs."], "takeaway": "'Make each promise unable to reject, then Promise.all them' is the elegant core of allSettled."},
    "tests": [
      {
        "name": "reports fulfilled and rejected",
        "body": "return (async function(){ var r=await promiseAllSettled([Promise.resolve(1),Promise.reject('e')]); return r.length===2 && r[0].status==='fulfilled' && r[0].value===1 && r[1].status==='rejected' && r[1].reason==='e'; })();"
      },
      {
        "name": "never rejects",
        "body": "return (async function(){ try{ await promiseAllSettled([Promise.reject(1),Promise.reject(2)]); return true; }catch(e){ return false; } })();"
      },
      {
        "name": "keeps input order under timing",
        "body": "return (async function(){ var slow=new Promise(function(_,rej){setTimeout(function(){rej('x')},50)}); var r=await promiseAllSettled([slow,Promise.resolve('y')]); return r[0].status==='rejected' && r[1].value==='y'; })();"
      }
    ]
  },
  {
    "id": "promiserace",
    "title": "Polyfill: Promise.race",
    "cat": "Async",
    "level": "sr",
    "fn": "promiseRace(iterable)",
    "prompt": "Implement <code>Promise.race</code>. Settle with the SAME outcome (fulfilled or rejected) as the first input promise to settle — whichever wins the race.",
    "starter": "function promiseRace(arr) {\n  // return a Promise\n}\n",
    "hints": [
      "Return a new promise and attach <code>.then(resolve, reject)</code> to every input.",
      "A promise can only settle once, so the first input to settle wins automatically.",
      "Remember to wrap items in <code>Promise.resolve</code> for non-promise values."
    ],
    "solution": "function promiseRace(arr) {\n  return new Promise(function(resolve, reject) {\n    arr.forEach(function(item) {\n      // First to settle wins — whichever resolves or rejects first decides it\n      Promise.resolve(item).then(resolve, reject);\n    });\n  });\n}\n",
    "detailed": {"problem": "Polyfill <code>Promise.race</code>: settle with the same outcome as whichever input promise settles first — fulfilment OR rejection.", "intuition": "Attach the outer <code>resolve</code> and <code>reject</code> to every input. Whichever fires first wins; later settlements are ignored because a promise settles once.", "steps": ["Return <code>new Promise((resolve, reject) => ...)</code>.", "For each input, <code>Promise.resolve(p).then(resolve, reject)</code>.", "The first input to settle calls resolve/reject; the rest are no-ops.", "(Edge) An empty iterable never settles — matching native behaviour."], "complexity": {"time": "Bounded by the fastest-to-settle input.", "space": "O(1) extra.", "note": "Useful for 'work vs timeout' races (see Promise with timeout)."}, "pitfalls": ["Treating only fulfilment as 'winning' — a rejection can win the race too.", "Trying to cancel the losers (you can't; they just finish unobserved).", "Empty input behaviour."], "takeaway": "Race = wire every input to the same resolve/reject; first-to-settle wins by virtue of one-shot settlement."},
    "tests": [
      {
        "name": "first to resolve wins",
        "body": "return (async function(){ var fast=new Promise(function(res){setTimeout(function(){res('fast')},20)}); var slow=new Promise(function(res){setTimeout(function(){res('slow')},80)}); return (await promiseRace([fast,slow]))==='fast'; })();"
      },
      {
        "name": "rejects if the winner rejects",
        "body": "return (async function(){ var fast=new Promise(function(_,rej){setTimeout(function(){rej('err')},20)}); var slow=new Promise(function(res){setTimeout(function(){res('ok')},80)}); try{ await promiseRace([fast,slow]); return false; }catch(e){ return e==='err'; } })();"
      }
    ]
  },
  {
    "id": "debounce",
    "title": "Implement debounce",
    "cat": "Higher-Order Fns",
    "level": "sr",
    "fn": "debounce(fn, wait)",
    "prompt": "Implement <code>debounce(fn, wait)</code>. The returned function postpones calling <code>fn</code> until <code>wait</code> ms have elapsed since the LAST call, so a burst of calls collapses into a single trailing invocation. Preserve <code>this</code> and the arguments.",
    "starter": "function debounce(fn, wait) {\n  // return a debounced function\n}\n",
    "hints": [
      "Keep a timer id in the closure. On every call, <code>clearTimeout</code> the previous one.",
      "Then schedule a fresh <code>setTimeout</code> that invokes <code>fn</code> after <code>wait</code> ms.",
      "Capture <code>this</code> and <code>arguments</code> so the eventual call forwards them with <code>fn.apply</code>."
    ],
    "solution": "function debounce(fn, wait) {\n  // Hold the pending timer id in a closure so each call can cancel the previous one\n  let timer = null;\n  return function() {\n    const ctx = this, args = arguments;\n    // A new call inside the wait window cancels the run that was scheduled\n    clearTimeout(timer);\n    // Only after `wait` ms of silence do we finally invoke fn (preserving this/args)\n    timer = setTimeout(function() {\n      timer = null;\n      fn.apply(ctx, args);\n    }, wait);\n  };\n}\n",
    "detailed": {"problem": "Implement <code>debounce(fn, wait)</code>: return a wrapped function that delays calling <code>fn</code> until <code>wait</code> ms have passed since the <em>last</em> invocation. Rapid calls collapse into one trailing call.", "intuition": "Every call resets a timer. Only when the calls stop for <code>wait</code> ms does <code>fn</code> actually fire — perfect for 'do this after the user stops typing/resizing'.", "steps": ["Keep a <code>timer</code> handle in the closure.", "On each call, <code>clearTimeout(timer)</code> to cancel any pending run.", "Capture <code>this</code> and <code>arguments</code> so the eventual call has the right context and args.", "Schedule <code>timer = setTimeout(() => fn.apply(context, args), wait)</code>.", "The function fires only once the calls go quiet for <code>wait</code> ms."], "complexity": {"time": "O(1) per call.", "space": "O(1) (one timer + the last args)."}, "pitfalls": ["Not preserving <code>this</code>/arguments, so the delayed call loses context.", "Confusing debounce (waits for quiet) with throttle (caps rate).", "Forgetting to clear the previous timer, which fires multiple times."], "takeaway": "Debounce = 'wait until it's quiet.' Reset-the-timer-on-every-call is the whole trick."},
    "tests": [
      {
        "name": "collapses a burst into one call",
        "body": "return (async function(){ var n=0; var f=debounce(function(){n++},50); f();f();f(); await __sleep(90); return n===1; })();"
      },
      {
        "name": "does not fire before the wait",
        "body": "return (async function(){ var n=0; var f=debounce(function(){n++},80); f(); await __sleep(30); return n===0; })();"
      },
      {
        "name": "uses the latest arguments",
        "body": "return (async function(){ var last; var f=debounce(function(x){last=x},40); f(1);f(2);f(3); await __sleep(80); return last===3; })();"
      },
      {
        "name": "fires again after an idle gap",
        "body": "return (async function(){ var n=0; var f=debounce(function(){n++},40); f(); await __sleep(80); f(); await __sleep(80); return n===2; })();"
      }
    ]
  },
  {
    "id": "throttle",
    "title": "Implement throttle",
    "cat": "Higher-Order Fns",
    "level": "sr",
    "fn": "throttle(fn, wait)",
    "prompt": "Implement leading-edge <code>throttle(fn, wait)</code>. The first call runs <code>fn</code> immediately; any calls within the next <code>wait</code> ms are ignored. Once the window passes, the next call runs immediately again. Preserve <code>this</code> and arguments.",
    "starter": "function throttle(fn, wait) {\n  // return a throttled function\n}\n",
    "hints": [
      "Track the timestamp of the last accepted call with <code>Date.now()</code>.",
      "Run <code>fn</code> only when <code>now - last >= wait</code>, then update <code>last</code>.",
      "Forward <code>this</code> and <code>arguments</code> with <code>fn.apply</code>."
    ],
    "solution": "function throttle(fn, wait) {\n  // Remember when fn last actually ran\n  let last = 0;\n  return function() {\n    const now = Date.now();\n    // Run at most once per `wait` window; calls inside it are ignored\n    if (now - last >= wait) {\n      last = now;\n      fn.apply(this, arguments);\n    }\n  };\n}\n",
    "detailed": {"problem": "Implement <code>throttle(fn, wait)</code>: return a wrapped function that calls <code>fn</code> at most once per <code>wait</code> ms, no matter how often it's invoked.", "intuition": "Unlike debounce, throttle guarantees a steady cadence — useful for scroll/mousemove handlers. Track whether we're in a cooldown window.", "steps": ["Keep a <code>last</code> timestamp (or a boolean cooldown flag) in the closure.", "On each call, compute whether enough time has passed since the last allowed call.", "If yes, invoke <code>fn</code> with the current <code>this</code>/args and record the new timestamp.", "If no, ignore the call (or schedule a trailing call, depending on the variant)."], "complexity": {"time": "O(1) per call.", "space": "O(1)."}, "pitfalls": ["Mixing up throttle and debounce semantics.", "Leading vs trailing edge: decide whether the first call fires immediately and whether a final trailing call is guaranteed.", "Losing <code>this</code>/arguments."], "takeaway": "Throttle = 'at most once per interval.' Debounce waits for silence; throttle enforces a rate."},
    "tests": [
      {
        "name": "runs immediately on first call",
        "body": "return (async function(){ var n=0; var f=throttle(function(){n++},100); f(); return n===1; })();"
      },
      {
        "name": "ignores calls inside the window",
        "body": "return (async function(){ var n=0; var f=throttle(function(){n++},100); f();f();f(); await __sleep(30); return n===1; })();"
      },
      {
        "name": "runs again after the window",
        "body": "return (async function(){ var n=0; var f=throttle(function(){n++},60); f(); await __sleep(90); f(); return n===2; })();"
      },
      {
        "name": "forwards arguments",
        "body": "return (async function(){ var got; var f=throttle(function(x){got=x},50); f('hi'); return got==='hi'; })();"
      }
    ]
  },
  {
    "id": "setinterval",
    "title": "setInterval using setTimeout",
    "cat": "Async",
    "level": "sr",
    "fn": "mySetInterval(fn, delay) / myClearInterval(handle)",
    "prompt": "Recreate <code>setInterval</code> using only <code>setTimeout</code>. <code>mySetInterval(fn, delay)</code> calls <code>fn</code> repeatedly every <code>delay</code> ms and returns a handle; <code>myClearInterval(handle)</code> stops it. Re-arming a fresh <code>setTimeout</code> after each tick (instead of one upfront interval) prevents callbacks from piling up when <code>fn</code> runs long.",
    "starter": "function mySetInterval(fn, delay) {\n  // return a handle\n}\n\nfunction myClearInterval(handle) {\n  // stop the interval\n}\n",
    "hints": [
      "Define a <code>tick</code> function that runs <code>fn</code> and then schedules itself again with <code>setTimeout(tick, delay)</code>.",
      "Return a handle object that stores the current timeout id and a stopped flag.",
      "<code>myClearInterval</code> sets the stopped flag and calls <code>clearTimeout</code> on the latest id."
    ],
    "solution": "function mySetInterval(fn, delay) {\n  const handle = { id: null, stopped: false };\n  // Re-arm a fresh timeout after each run — avoids setInterval drift/overlap\n  function tick() {\n    if (handle.stopped) return;\n    fn();\n    // Schedule the next tick only if we haven't been cleared\n    if (!handle.stopped) handle.id = setTimeout(tick, delay);\n  }\n  handle.id = setTimeout(tick, delay);\n  return handle;\n}\n\nfunction myClearInterval(handle) {\n  if (handle) {\n    // Flag stopped so an in-flight tick won't reschedule\n    handle.stopped = true;\n    clearTimeout(handle.id);\n  }\n}\n",
    "detailed": {"problem": "Implement <code>mySetInterval(fn, delay)</code> and <code>myClearInterval(handle)</code> using only <code>setTimeout</code> — recreate repeating timers.", "intuition": "A self-rescheduling <code>setTimeout</code>: each time it fires, run <code>fn</code> and schedule the next one. Clearing means cancelling the currently-pending timeout and stopping the chain.", "steps": ["Create a handle object to hold the current timeout id and a stopped flag.", "Define a <code>tick</code> that runs <code>fn</code>, then (if not stopped) schedules itself again with <code>setTimeout(tick, delay)</code>.", "Kick off the first <code>setTimeout(tick, delay)</code> and return the handle.", "<code>myClearInterval</code> sets the stopped flag and calls <code>clearTimeout</code> on the pending id."], "complexity": {"time": "O(1) per tick.", "space": "O(1) per active interval."}, "pitfalls": ["Re-scheduling after clear (race) — guard with the stopped flag.", "Drift: self-scheduling drifts more than native <code>setInterval</code>; acceptable here, but worth noting.", "Not exposing a way to cancel (you must return a handle)."], "takeaway": "A recurring timer is just a <code>setTimeout</code> that re-arms itself — and the cancel path must stop the next arm."},
    "tests": [
      {
        "name": "ticks repeatedly",
        "body": "return (async function(){ var c=0; var h=mySetInterval(function(){c++},40); await __sleep(170); myClearInterval(h); return c>=3 && c<=5; })();"
      },
      {
        "name": "stops after clear",
        "body": "return (async function(){ var c=0; var h=mySetInterval(function(){c++},40); await __sleep(100); myClearInterval(h); var snap=c; await __sleep(120); return c===snap; })();"
      },
      {
        "name": "does not fire before first delay",
        "body": "return (async function(){ var c=0; var h=mySetInterval(function(){c++},80); await __sleep(30); myClearInterval(h); return c===0; })();"
      }
    ]
  },
  {
    "id": "flatten",
    "title": "Flatten a nested array",
    "cat": "Arrays",
    "level": "core",
    "fn": "flatten(arr, depth = Infinity)",
    "prompt": "Implement <code>flatten(arr, depth)</code>. Flatten nested arrays down to <code>depth</code> levels. The default depth is <code>Infinity</code> (fully flatten); <code>depth = 1</code> flattens a single level. Do this WITHOUT calling <code>Array.prototype.flat</code>.",
    "starter": "function flatten(arr, depth = Infinity) {\n  // your code here\n}\n",
    "hints": [
      "Walk the array. If an element is itself an array and you still have depth budget, recurse into it with <code>depth - 1</code>.",
      "Otherwise push the element as-is.",
      "Use <code>Array.isArray</code> to decide whether to recurse."
    ],
    "solution": "function flatten(arr, depth = Infinity) {\n  const out = [];\n  for (const item of arr) {\n    // A nested array with depth remaining → recurse one level deeper\n    if (Array.isArray(item) && depth > 0) {\n      const inner = flatten(item, depth - 1);\n      for (const x of inner) out.push(x);\n    } else {\n      // Base case: a non-array (or depth exhausted) value goes straight in\n      out.push(item);\n    }\n  }\n  return out;\n}\n",
    "detailed": {"problem": "Implement <code>flatten(arr, depth = Infinity)</code>: produce a new array with nested sub-arrays flattened up to <code>depth</code> levels.", "intuition": "Recursion mirrors the nesting: for each element, if it's an array and we still have depth budget, flatten it one level deeper; otherwise keep it.", "steps": ["Iterate over the elements, building a result via reduce/concat.", "If an element is an array and <code>depth &gt; 0</code>, recurse with <code>depth - 1</code> and spread the result in.", "Otherwise push the element as-is.", "Return the accumulated array."], "complexity": {"time": "O(n) in the total number of elements across all levels.", "space": "O(n) for the output (plus recursion stack up to the nesting depth)."}, "pitfalls": ["Ignoring the <code>depth</code> parameter and always fully flattening.", "Mutating the input.", "Stack overflow on pathologically deep arrays (an explicit stack avoids it)."], "takeaway": "Depth-limited flatten is the natural recursion: 'array + budget left → recurse one level shallower.'"},
    "tests": [
      {
        "name": "fully flattens by default",
        "body": "return __eq(flatten([1,[2,[3,[4]]]]), [1,2,3,4]);"
      },
      {
        "name": "respects depth 1",
        "body": "return __eq(flatten([1,[2,[3]]], 1), [1,2,[3]]);"
      },
      {
        "name": "respects depth 2",
        "body": "return __eq(flatten([1,[2,[3,[4]]]], 2), [1,2,3,[4]]);"
      },
      {
        "name": "leaves a flat array unchanged",
        "body": "return __eq(flatten([1,2,3]), [1,2,3]);"
      }
    ]
  },
  {
    "id": "deepclone",
    "title": "Deep clone an object",
    "cat": "Arrays",
    "level": "sr",
    "fn": "deepClone(value)",
    "prompt": "Implement a recursive <code>deepClone</code> for plain objects, arrays, and primitives. The clone must be fully independent — mutating a nested property of the copy must not touch the original. Handling <code>Date</code> is a nice bonus. You may ignore functions and circular references.",
    "starter": "function deepClone(value) {\n  // your code here\n}\n",
    "hints": [
      "Primitives (and <code>null</code>) can be returned directly — check <code>typeof value !== \"object\"</code>.",
      "Arrays and objects need a fresh container; recurse on each value.",
      "Handle <code>Date</code> before the generic object branch by returning <code>new Date(value.getTime())</code>."
    ],
    "solution": "function deepClone(value) {\n  // Primitives and null have no nested references — return them directly\n  if (value === null || typeof value !== \"object\") return value;\n  // Dates need a fresh instance, not a shared reference\n  if (value instanceof Date) return new Date(value.getTime());\n  // Recurse into each element to clone arrays\n  if (Array.isArray(value)) return value.map(function(v){ return deepClone(v); });\n  // Clone own enumerable keys recursively into a new object\n  const out = {};\n  for (const key in value) {\n    if (Object.prototype.hasOwnProperty.call(value, key)) {\n      out[key] = deepClone(value[key]);\n    }\n  }\n  return out;\n}\n",
    "detailed": {"problem": "Implement <code>deepClone(value)</code>: return a structurally independent copy so mutating the clone never affects the original (nested objects/arrays included).", "intuition": "Recurse through the structure, copying objects and arrays node by node. Handle primitives (returned as-is) and guard against shared/circular references.", "steps": ["If <code>value</code> is not an object (or is <code>null</code>), return it directly — primitives are immutable.", "If it's an array, map each element through <code>deepClone</code>.", "If it's a plain object, create a new object and recursively clone each own enumerable property.", "(Robust version) Track visited nodes in a <code>WeakMap</code> to handle circular references.", "Return the new structure."], "complexity": {"time": "O(n) in the number of nodes.", "space": "O(n) for the copy plus recursion stack."}, "pitfalls": ["Shallow copying nested objects (the classic <code>{...obj}</code> trap).", "Infinite recursion on circular references without a visited set.", "Not preserving special types (Date, Map, Set, RegExp) — note them even if out of scope."], "takeaway": "Deep clone = recurse and rebuild; the production-grade concern is circular references and exotic types."},
    "tests": [
      {
        "name": "clones nested structures by value",
        "body": "var o={a:1,b:{c:[1,2,{d:3}]}}; var cl=deepClone(o); cl.b.c[2].d=99; return o.b.c[2].d===3 && cl.b.c[2].d===99;"
      },
      {
        "name": "deep-equals the original",
        "body": "var o={x:[1,{y:2}],z:'s'}; return __eq(deepClone(o), o);"
      },
      {
        "name": "arrays are detached",
        "body": "var a=[[1],[2]]; var c=deepClone(a); c[0].push(9); return a[0].length===1;"
      },
      {
        "name": "passes primitives through",
        "body": "return deepClone(42)===42 && deepClone('hi')==='hi' && deepClone(null)===null;"
      }
    ]
  },
  {
    "id": "curry",
    "title": "Implement curry",
    "cat": "Higher-Order Fns",
    "level": "hard",
    "fn": "curry(fn)",
    "prompt": "Implement <code>curry(fn)</code>. The curried function collects arguments across multiple calls and only invokes <code>fn</code> once at least <code>fn.length</code> arguments have arrived. All of <code>sum(1,2,3)</code>, <code>sum(1)(2)(3)</code>, and <code>sum(1,2)(3)</code> must work.",
    "starter": "function curry(fn) {\n  // return a curried function\n}\n",
    "hints": [
      "<code>fn.length</code> tells you how many parameters the original function declares (its arity).",
      "If enough args have been collected, call <code>fn</code>; otherwise return a function that gathers more and recurses.",
      "Accumulate args with <code>previousArgs.concat(newArgs)</code>."
    ],
    "solution": "function curry(fn) {\n  return function curried() {\n    const args = Array.prototype.slice.call(arguments);\n    // Once enough args are collected, call the original function\n    if (args.length >= fn.length) {\n      return fn.apply(this, args);\n    }\n    // Otherwise return a function that keeps collecting arguments\n    return function() {\n      const next = Array.prototype.slice.call(arguments);\n      return curried.apply(this, args.concat(next));\n    };\n  };\n}\n",
    "detailed": {"problem": "Implement <code>curry(fn)</code>: transform a multi-arg function so it can be called one argument at a time (or in groups), only executing once enough arguments have been collected.", "intuition": "Compare collected args against <code>fn.length</code> (its arity). If we have enough, call <code>fn</code>; otherwise return a new function that remembers the args so far and waits for more.", "steps": ["Return a <code>curried(...args)</code> function.", "If <code>args.length &gt;= fn.length</code>, call <code>fn(...args)</code> and return the result.", "Otherwise return a new function that, when called, concatenates the new args and recurses into <code>curried</code>.", "Each partial call accumulates arguments in a closure until arity is satisfied."], "complexity": {"time": "O(1) per partial application; O(a) for the final call.", "space": "O(a) to retain collected args across partials."}, "pitfalls": ["Relying on <code>fn.length</code> when the function uses rest/default params (its arity is 0 or misleading).", "Not supporting multiple args per call (<code>f(1)(2,3)</code>).", "Mutating a shared args array across partial branches."], "takeaway": "Currying is recursion over arguments: 'enough args? call it. Not yet? return a collector.'"},
    "tests": [
      {
        "name": "curries one arg at a time",
        "body": "function sum(a,b,c){return a+b+c} return curry(sum)(1)(2)(3)===6;"
      },
      {
        "name": "accepts all args at once",
        "body": "function sum(a,b,c){return a+b+c} return curry(sum)(1,2,3)===6;"
      },
      {
        "name": "accepts mixed groupings",
        "body": "function sum(a,b,c){return a+b+c} var c=curry(sum); return c(1,2)(3)===6 && c(1)(2,3)===6;"
      }
    ]
  },
  {
    "id": "memoize",
    "title": "Implement memoize",
    "cat": "Higher-Order Fns",
    "level": "sr",
    "fn": "memoize(fn)",
    "prompt": "Implement <code>memoize(fn)</code>. Cache results so a repeated call with the same arguments returns the stored value without re-running <code>fn</code>. Assume arguments are JSON-serialisable; building a cache key from the arguments is fine here.",
    "starter": "function memoize(fn) {\n  // return a memoized function\n}\n",
    "hints": [
      "Keep a <code>Map</code> (or object) in the closure as the cache.",
      "Serialise the arguments into a key, e.g. <code>JSON.stringify([...arguments])</code>.",
      "On a cache hit return the stored value; otherwise compute, store, and return."
    ],
    "solution": "function memoize(fn) {\n  // Cache results keyed by the serialized arguments\n  const cache = new Map();\n  return function() {\n    const key = JSON.stringify(Array.prototype.slice.call(arguments));\n    // Cache hit → skip the recomputation entirely\n    if (cache.has(key)) return cache.get(key);\n    const result = fn.apply(this, arguments);\n    cache.set(key, result);\n    return result;\n  };\n}\n",
    "detailed": {"problem": "Implement <code>memoize(fn)</code>: cache results keyed by arguments so repeated calls with the same inputs skip recomputation.", "intuition": "Build a cache (often a <code>Map</code>) keyed by a serialization of the arguments. On a hit, return the cached value; on a miss, compute, store, and return.", "steps": ["Create a cache (<code>Map</code> or object) in the closure.", "Return a wrapper that builds a key from its arguments (e.g. <code>JSON.stringify(args)</code> for simple inputs).", "If the key exists in the cache, return the stored value.", "Otherwise call <code>fn</code>, store the result under the key, and return it."], "complexity": {"time": "O(1) cache lookup; first computation is the cost of <code>fn</code>.", "space": "O(k) in the number of distinct argument sets cached."}, "pitfalls": ["Key collisions / unstable keys from <code>JSON.stringify</code> on objects with differing key order.", "Unbounded cache growth (a real memoizer may need an eviction policy — see LRU).", "Caching functions with side effects or non-deterministic output."], "takeaway": "Memoization trades memory for time; the hard parts are key generation and cache eviction, not the lookup itself."},
    "tests": [
      {
        "name": "returns correct results",
        "body": "var m=memoize(function(a,b){return a+b}); return m(2,3)===5 && m(2,3)===5;"
      },
      {
        "name": "computes once per argument set",
        "body": "var calls=0; var m=memoize(function(n){calls++;return n*2}); m(2); m(2); m(3); m(2); return calls===2;"
      },
      {
        "name": "distinguishes different args",
        "body": "var m=memoize(function(n){return n*n}); return m(3)===9 && m(4)===16 && m(3)===9;"
      }
    ]
  },
  {
    "id": "emitter",
    "title": "Build an EventEmitter",
    "cat": "Patterns",
    "level": "sr",
    "fn": "class EventEmitter { on / off / emit }",
    "prompt": "Build a minimal <code>EventEmitter</code> (pub/sub). <code>on(event, handler)</code> subscribes, <code>off(event, handler)</code> unsubscribes, and <code>emit(event, ...args)</code> invokes every handler registered for that event with the supplied arguments.",
    "starter": "class EventEmitter {\n  constructor() {\n    // your code here\n  }\n  on(event, handler) {}\n  off(event, handler) {}\n  emit(event) {}\n}\n",
    "hints": [
      "Store handlers in an object keyed by event name, each value an array of functions.",
      "<code>off</code> filters the target handler out of that array.",
      "<code>emit</code> reads the rest args with <code>Array.prototype.slice.call(arguments, 1)</code> and calls each handler."
    ],
    "solution": "class EventEmitter {\n  constructor() {\n    this.events = {};\n  }\n  on(event, handler) {\n    // Lazily create the handler list for this event, then add to it\n    (this.events[event] || (this.events[event] = [])).push(handler);\n    return this;\n  }\n  off(event, handler) {\n    if (!this.events[event]) return this;\n    // Remove by identity — the same function reference must be passed to off\n    this.events[event] = this.events[event].filter(function(h){ return h !== handler; });\n    return this;\n  }\n  emit(event) {\n    // Everything after the event name is forwarded to each handler\n    const args = Array.prototype.slice.call(arguments, 1);\n    (this.events[event] || []).forEach(function(h){ h.apply(null, args); });\n    return this;\n  }\n}\n",
    "detailed": {"problem": "Build an <code>EventEmitter</code> with <code>on(event, handler)</code>, <code>off(event, handler)</code>, and <code>emit(event, ...args)</code> — the pub/sub pattern.", "intuition": "A map from event name to a list of handlers. <code>on</code> appends, <code>off</code> removes, <code>emit</code> calls each handler for that event with the provided args.", "steps": ["Keep <code>this.events = {}</code> (name → array of handlers).", "<code>on</code>: push the handler into <code>events[name]</code> (creating the array if needed).", "<code>off</code>: filter the handler out of <code>events[name]</code>.", "<code>emit</code>: iterate a copy of <code>events[name]</code> and call each handler with the args.", "Return <code>this</code> from <code>on</code>/<code>off</code> for chaining (optional)."], "complexity": {"time": "<code>on</code>/<code>emit</code> O(h) in handlers; <code>off</code> O(h).", "space": "O(total handlers)."}, "pitfalls": ["Mutating the handler list while emitting (a handler that calls <code>off</code> can skip another) — iterate over a copy.", "Removing by reference: anonymous handlers can't be removed; keep the reference.", "Not handling 'emit with no listeners'."], "takeaway": "Pub/sub is just 'a map of name → handler list'; the subtle bug is mutating that list mid-emit."},
    "tests": [
      {
        "name": "emit calls subscribers",
        "body": "return (function(){ var e=new EventEmitter(); var got=[]; e.on('p',function(x){got.push(x)}); e.emit('p',1); e.emit('p',2); return __eq(got,[1,2]); })();"
      },
      {
        "name": "off removes a handler",
        "body": "return (function(){ var e=new EventEmitter(); var got=[]; function h(x){got.push(x)} e.on('p',h); e.emit('p',1); e.off('p',h); e.emit('p',2); return __eq(got,[1]); })();"
      },
      {
        "name": "passes multiple args",
        "body": "return (function(){ var e=new EventEmitter(); var sum=0; e.on('add',function(a,b){sum=a+b}); e.emit('add',3,4); return sum===7; })();"
      },
      {
        "name": "supports multiple handlers",
        "body": "return (function(){ var e=new EventEmitter(); var n=0; e.on('x',function(){n++}); e.on('x',function(){n++}); e.emit('x'); return n===2; })();"
      }
    ]
  },
  {
    "id": "once",
    "title": "Implement once",
    "cat": "Higher-Order Fns",
    "level": "core",
    "fn": "once(fn)",
    "prompt": "Implement <code>once(fn)</code>. The returned function runs <code>fn</code> the first time it is called and caches the result; every later call returns that same first result without calling <code>fn</code> again.",
    "starter": "function once(fn) {\n  // return a function that runs at most once\n}\n",
    "hints": [
      "Keep a boolean flag and a stored value in the closure.",
      "On the first call, flip the flag and capture the return value.",
      "On later calls, just return the stored value."
    ],
    "solution": "function once(fn) {\n  // Track whether the wrapped fn has run yet\n  let called = false;\n  let value;\n  return function() {\n    if (!called) {\n      called = true;\n      // Run once and cache the result\n      value = fn.apply(this, arguments);\n    }\n    // Every later call returns the cached value without re-running\n    return value;\n  };\n}\n",
    "detailed": {"problem": "Implement <code>once(fn)</code>: return a function that invokes <code>fn</code> at most once; subsequent calls return the first result and never re-run <code>fn</code>.", "intuition": "A boolean flag plus a stored result in the closure. First call runs and caches; later calls short-circuit.", "steps": ["Keep <code>called = false</code> and <code>result</code> in the closure.", "On call, if not yet called: set the flag, run <code>fn</code> with the current <code>this</code>/args, store the result.", "Return the stored <code>result</code> on every call."], "complexity": {"time": "O(1) after the first call.", "space": "O(1)."}, "pitfalls": ["Re-running <code>fn</code> because the flag isn't set before/around the call.", "Losing <code>this</code>/arguments on the first (real) call.", "Not returning the cached result on later calls."], "takeaway": "<code>once</code> = a latched closure; it's the building block for run-exactly-once init code."},
    "tests": [
      {
        "name": "runs fn only once",
        "body": "var n=0; var f=once(function(){n++}); f();f();f(); return n===1;"
      },
      {
        "name": "caches the first return value",
        "body": "var f=once(function(x){return x*2}); return f(5)===10 && f(99)===10;"
      }
    ]
  },
  {
    "id": "pipe",
    "title": "Implement pipe (compose)",
    "cat": "Higher-Order Fns",
    "level": "core",
    "fn": "pipe(...fns)",
    "prompt": "Implement <code>pipe(...fns)</code> for left-to-right function composition. <code>pipe(f, g, h)(x)</code> equals <code>h(g(f(x)))</code> — each function feeds the next. Calling <code>pipe()</code> with no functions returns its input unchanged.",
    "starter": "function pipe() {\n  // return a composed function\n}\n",
    "hints": [
      "Collect the functions into an array with <code>Array.prototype.slice.call(arguments)</code>.",
      "Return a function that <code>reduce</code>s over them, threading the accumulator through each call.",
      "The reduce seed is the input value; no functions means the seed is returned as-is."
    ],
    "solution": "function pipe() {\n  const fns = Array.prototype.slice.call(arguments);\n  return function(input) {\n    // Thread the value left-to-right through each function\n    return fns.reduce(function(acc, fn){ return fn(acc); }, input);\n  };\n}\n",
    "detailed": {"problem": "Implement <code>pipe(...fns)</code>: return a function that feeds its input through each function left to right, threading each output into the next.", "intuition": "It's a reduce over the function list: start with the input, apply each function in order. (<code>compose</code> is the same thing right-to-left.)", "steps": ["Return a function that takes the initial argument(s).", "Use <code>fns.reduce((acc, fn) => fn(acc), input)</code> to thread the value through.", "The first function may take multiple args; the rest take the single piped value.", "Return the final accumulated result."], "complexity": {"time": "O(f) in the number of functions.", "space": "O(1) beyond the call stack."}, "pitfalls": ["Reversing the order (that's <code>compose</code>, not <code>pipe</code>).", "Not supporting multiple initial arguments to the first function.", "Assuming functions are async (this version is sync — see <code>waterfall</code> for the promise version)."], "takeaway": "<code>pipe</code> is left-to-right reduce over functions; <code>compose</code> is the right-to-left mirror."},
    "tests": [
      {
        "name": "pipes left to right",
        "body": "var f=pipe(function(x){return x+1},function(x){return x*2}); return f(3)===8;"
      },
      {
        "name": "order matters",
        "body": "var f=pipe(function(x){return x*2},function(x){return x+1}); return f(3)===7;"
      },
      {
        "name": "no functions is identity",
        "body": "return pipe()(42)===42;"
      }
    ]
  },
  {
    "id": "chunk",
    "title": "Chunk an array",
    "cat": "Arrays",
    "level": "core",
    "fn": "chunk(arr, size)",
    "prompt": "Implement <code>chunk(arr, size)</code>. Split <code>arr</code> into sub-arrays each at most <code>size</code> long; the final chunk may be shorter. A <code>size</code> below 1 returns an empty array.",
    "starter": "function chunk(arr, size) {\n  // your code here\n}\n",
    "hints": [
      "Guard <code>size &lt; 1</code> by returning <code>[]</code> early.",
      "Step the index by <code>size</code> each iteration.",
      "<code>arr.slice(i, i + size)</code> grabs each chunk cleanly."
    ],
    "solution": "function chunk(arr, size) {\n  // Guard against a non-positive size\n  if (size < 1) return [];\n  const out = [];\n  // Step by `size`, slicing one window per iteration\n  for (let i = 0; i < arr.length; i += size) {\n    out.push(arr.slice(i, i + size));\n  }\n  return out;\n}\n",
    "detailed": {"problem": "Implement <code>chunk(arr, size)</code>: split an array into sub-arrays of length <code>size</code> (the last chunk may be shorter).", "intuition": "Walk the array in steps of <code>size</code>, slicing out each window.", "steps": ["Create a <code>result</code> array.", "Loop <code>i</code> from 0 to <code>arr.length</code> stepping by <code>size</code>.", "Push <code>arr.slice(i, i + size)</code> each iteration.", "Return <code>result</code>."], "complexity": {"time": "O(n).", "space": "O(n) for the output."}, "pitfalls": ["<code>size &lt;= 0</code> causing an infinite loop — guard it.", "Off-by-one when slicing the final partial chunk.", "Mutating the input with <code>splice</code> instead of <code>slice</code>."], "takeaway": "Stepping the index by the window size keeps chunking to a single clean loop."},
    "tests": [
      {
        "name": "chunks evenly",
        "body": "return __eq(chunk([1,2,3,4],2), [[1,2],[3,4]]);"
      },
      {
        "name": "last chunk can be short",
        "body": "return __eq(chunk([1,2,3,4,5],2), [[1,2],[3,4],[5]]);"
      },
      {
        "name": "size larger than array",
        "body": "return __eq(chunk([1,2],5), [[1,2]]);"
      },
      {
        "name": "size below 1 returns []",
        "body": "return __eq(chunk([1,2,3],0), []);"
      }
    ]
  },
  {
    "id": "groupby",
    "title": "Implement groupBy",
    "cat": "Arrays",
    "level": "core",
    "fn": "groupBy(arr, keyFn)",
    "prompt": "Implement <code>groupBy(arr, keyFn)</code>. Return an object whose keys come from <code>keyFn(item)</code>, each mapping to the array of items that produced that key, in original order.",
    "starter": "function groupBy(arr, keyFn) {\n  // your code here\n}\n",
    "hints": [
      "Loop the array and compute a key for each item via <code>keyFn(item)</code>.",
      "Lazily create the bucket array the first time you see a key.",
      "Push the item into its bucket and return the accumulator object."
    ],
    "solution": "function groupBy(arr, keyFn) {\n  const out = {};\n  for (const item of arr) {\n    // Derive the bucket key for this item\n    const key = keyFn(item);\n    // Lazily create the bucket, then append\n    (out[key] || (out[key] = [])).push(item);\n  }\n  return out;\n}\n",
    "detailed": {"problem": "Implement <code>groupBy(arr, keyFn)</code>: return an object mapping each computed key to the array of elements that produced it.", "intuition": "Reduce into an object: for each element, compute its key and append the element to that key's bucket.", "steps": ["Start with an empty object <code>acc</code>.", "For each element, compute <code>key = keyFn(element)</code>.", "If <code>acc[key]</code> doesn't exist, initialise it to an empty array.", "Push the element into <code>acc[key]</code>.", "Return <code>acc</code>."], "complexity": {"time": "O(n).", "space": "O(n) across all buckets."}, "pitfalls": ["Overwriting buckets instead of appending.", "Numeric vs string keys: object keys are coerced to strings.", "Assuming insertion order of keys matters (it usually doesn't, but be aware)."], "takeaway": "<code>groupBy</code> is the canonical 'reduce into an object of arrays' pattern — initialise-then-push."},
    "tests": [
      {
        "name": "groups by Math.floor",
        "body": "return __eq(groupBy([6.1,4.2,6.3], Math.floor), {4:[4.2],6:[6.1,6.3]});"
      },
      {
        "name": "groups by string length",
        "body": "return __eq(groupBy(['a','bb','cc','d'], function(s){return s.length}), {1:['a','d'],2:['bb','cc']});"
      },
      {
        "name": "collapses into one group",
        "body": "return __eq(groupBy([2,4,6], function(){return 'even'}), {even:[2,4,6]});"
      }
    ]
  },
  {
    "id": "twosum",
    "title": "Two Sum",
    "cat": "DSA · Arrays",
    "level": "core",
    "fn": "twoSum(nums, target)",
    "prompt": "Given an array of integers <code>nums</code> and a <code>target</code>, return the indices of the two numbers that add up to the target. Assume exactly one solution and do not reuse the same element. Aim for O(n) with a hash map.",
    "starter": "function twoSum(nums, target) {\n  // your code here\n}\n",
    "hints": [
      "A brute-force double loop is O(n^2) — can you trade space for time?",
      "As you scan, store each number and its index in a Map.",
      "For each number, check whether the complement <code>target - num</code> was already seen."
    ],
    "solution": "function twoSum(nums, target) {\n  // Remember each value's index as we scan\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    // The complement that would complete the pair\n    const need = target - nums[i];\n    // If we've already seen the complement, we're done — O(n)\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(nums[i], i);\n  }\n  return [];\n}\n",
    "detailed": {"problem": "Given an array <code>nums</code> and a <code>target</code>, return the indices of the two numbers that add up to <code>target</code>. Exactly one solution exists.", "intuition": "The brute force checks every pair (O(n²)). The insight: as you scan, for each number you know exactly what its complement must be (<code>target - num</code>). A hash map of value→index lets you check for that complement in O(1).", "steps": ["Create an empty map of <code>value → index</code>.", "Iterate over <code>nums</code> with index <code>i</code>.", "Compute <code>complement = target - nums[i]</code>.", "If the complement is already in the map, return <code>[map.get(complement), i]</code>.", "Otherwise store <code>nums[i] → i</code> and continue."], "complexity": {"time": "O(n) — one pass.", "space": "O(n) for the map.", "note": "This beats the O(n²) double loop by trading space for time."}, "pitfalls": ["Using the same element twice — store entries only after checking, so an element can't match itself.", "Returning values instead of indices.", "Assuming the array is sorted (it isn't, which rules out the two-pointer approach unless you sort first)."], "takeaway": "'For each element, what do I need to have seen?' + a hash map turns many O(n²) pair problems into O(n)."},
    "tests": [
      {
        "name": "finds a valid pair",
        "body": "return __eq(twoSum([2,7,11,15],9), [0,1]);"
      },
      {
        "name": "uses later indices",
        "body": "return __eq(twoSum([3,2,4],6), [1,2]);"
      },
      {
        "name": "handles duplicates",
        "body": "return __eq(twoSum([3,3],6), [0,1]);"
      }
    ]
  },
  {
    "id": "anagram",
    "title": "Valid Anagram",
    "cat": "DSA · Strings",
    "level": "core",
    "fn": "isAnagram(a, b)",
    "prompt": "Return <code>true</code> if string <code>b</code> is an anagram of string <code>a</code> (same letters, same counts, order ignored). Assume lowercase letters; differing lengths are not anagrams.",
    "starter": "function isAnagram(a, b) {\n  // your code here\n}\n",
    "hints": [
      "Different lengths can never be anagrams — bail out early.",
      "Count character frequencies for one string, then decrement while scanning the other.",
      "If any count goes negative, it is not an anagram."
    ],
    "solution": "function isAnagram(a, b) {\n  // Different lengths can't be anagrams — bail early\n  if (a.length !== b.length) return false;\n  const count = {};\n  // Tally how many of each character the first string has\n  for (const ch of a) count[ch] = (count[ch] || 0) + 1;\n  // Decrement for the second string; if any count goes missing they differ\n  for (const ch of b) {\n    if (!count[ch]) return false;\n    count[ch]--;\n  }\n  return true;\n}\n",
    "detailed": {"problem": "Determine whether two strings are anagrams — same characters with the same frequencies, just reordered.", "intuition": "Two strings are anagrams iff their character-frequency maps are identical. Counting is O(n); sorting both is O(n log n).", "steps": ["If the lengths differ, they can't be anagrams — return false early.", "Build a frequency count of characters in the first string.", "Walk the second string, decrementing each character's count.", "If any count goes negative or a character is missing, return false.", "If all counts end at zero, return true."], "complexity": {"time": "O(n) with counting.", "space": "O(k) for the character set (O(1) if limited to lowercase letters)."}, "pitfalls": ["Forgetting the early length check.", "Case sensitivity / whitespace / unicode — clarify the alphabet.", "Sorting works but is O(n log n) — counting is the optimal answer."], "takeaway": "Frequency counting is the workhorse for 'same multiset?' string questions."},
    "tests": [
      {
        "name": "detects an anagram",
        "body": "return isAnagram('listen','silent')===true;"
      },
      {
        "name": "rejects a non-anagram",
        "body": "return isAnagram('rat','car')===false;"
      },
      {
        "name": "rejects different lengths",
        "body": "return isAnagram('a','ab')===false;"
      }
    ]
  },
  {
    "id": "firstunique",
    "title": "First Unique Character",
    "cat": "DSA · Strings",
    "level": "core",
    "fn": "firstUniqueChar(s)",
    "prompt": "Return the index of the first non-repeating character in <code>s</code>, or <code>-1</code> if there is none.",
    "starter": "function firstUniqueChar(s) {\n  // your code here\n}\n",
    "hints": [
      "Build a frequency map in a first pass.",
      "In a second pass, return the index of the first character whose count is 1.",
      "Two passes keep it O(n)."
    ],
    "solution": "function firstUniqueChar(s) {\n  const count = {};\n  // First pass: tally every character's frequency\n  for (const ch of s) count[ch] = (count[ch] || 0) + 1;\n  for (let i = 0; i < s.length; i++) {\n    // Second pass: the first char with count 1 is the answer\n    if (count[s[i]] === 1) return i;\n  }\n  return -1;\n}\n",
    "detailed": {"problem": "Return the index of the first character in a string that appears exactly once, or -1 if none exists.", "intuition": "Two passes: first count every character's frequency, then scan again and return the index of the first character whose count is 1.", "steps": ["Build a frequency map in one pass over the string.", "Scan the string again from the start.", "Return the index of the first character whose count equals 1.", "If none qualifies, return -1."], "complexity": {"time": "O(n) (two passes).", "space": "O(k) for the frequency map."}, "pitfalls": ["Returning the character instead of its index.", "Doing it in one pass and missing later duplicates (you must know all counts before deciding).", "Off-by-one or not handling the empty string."], "takeaway": "Count first, decide second — the two-pass frequency pattern again."},
    "tests": [
      {
        "name": "finds the first unique",
        "body": "return firstUniqueChar('leetcode')===0;"
      },
      {
        "name": "skips repeats",
        "body": "return firstUniqueChar('loveleetcode')===2;"
      },
      {
        "name": "returns -1 when none",
        "body": "return firstUniqueChar('aabb')===-1;"
      }
    ]
  },
  {
    "id": "palindrome",
    "title": "Valid Palindrome",
    "cat": "DSA · Strings",
    "level": "core",
    "fn": "isPalindrome(s)",
    "prompt": "Return <code>true</code> if <code>s</code> is a palindrome considering only alphanumeric characters and ignoring case. The empty string counts as a palindrome.",
    "starter": "function isPalindrome(s) {\n  // your code here\n}\n",
    "hints": [
      "Normalise first: lowercase and strip non-alphanumeric characters.",
      "Use two pointers from both ends moving inward.",
      "Or compare the cleaned string to its reverse."
    ],
    "solution": "function isPalindrome(s) {\n  // Normalize: lowercase and strip non-alphanumerics\n  const clean = s.toLowerCase().replace(/[^a-z0-9]/g, \"\");\n  let i = 0, j = clean.length - 1;\n  // Two pointers walking inward from both ends\n  while (i < j) {\n    // Any mismatch means it isn't a palindrome\n    if (clean[i] !== clean[j]) return false;\n    i++; j--;\n  }\n  return true;\n}\n",
    "detailed": {"problem": "Decide whether a string is a palindrome, considering only alphanumeric characters and ignoring case.", "intuition": "Two pointers from both ends move inward, skipping non-alphanumeric characters and comparing case-insensitively.", "steps": ["Set <code>left = 0</code>, <code>right = s.length - 1</code>.", "While <code>left &lt; right</code>: skip non-alphanumeric characters from each side.", "Compare the lowercased characters; if they differ, return false.", "Move both pointers inward and continue.", "If the pointers cross without mismatch, return true."], "complexity": {"time": "O(n).", "space": "O(1) with the two-pointer approach (no extra string)."}, "pitfalls": ["Building a cleaned copy (O(n) space) when two pointers do it in O(1).", "Forgetting to skip punctuation/spaces on <em>both</em> sides.", "Case sensitivity."], "takeaway": "Two pointers converging inward is the canonical O(1)-space palindrome / reversal technique."},
    "tests": [
      {
        "name": "ignores punctuation and case",
        "body": "return isPalindrome('A man, a plan, a canal: Panama')===true;"
      },
      {
        "name": "rejects a non-palindrome",
        "body": "return isPalindrome('race a car')===false;"
      },
      {
        "name": "empty string is a palindrome",
        "body": "return isPalindrome('')===true;"
      }
    ]
  },
  {
    "id": "reversewords",
    "title": "Reverse Words in a String",
    "cat": "DSA · Strings",
    "level": "core",
    "fn": "reverseWords(s)",
    "prompt": "Reverse the ORDER of words in a sentence, collapsing runs of whitespace to a single space and trimming the ends. The words themselves stay intact.",
    "starter": "function reverseWords(s) {\n  // your code here\n}\n",
    "hints": [
      "Trim, then split on one-or-more whitespace with a regex.",
      "Reverse the resulting array of words.",
      "Join back with a single space."
    ],
    "solution": "function reverseWords(s) {\n  // Trim, split on whitespace runs, reverse, rejoin with single spaces\n  return s.trim().split(/\\s+/).reverse().join(\" \");\n}\n",
    "detailed": {"problem": "Reverse the order of words in a string, collapsing extra whitespace so the result has single spaces and no leading/trailing space.", "intuition": "Split on whitespace, drop empties, reverse the array, and rejoin with single spaces.", "steps": ["Trim and split the string on one-or-more whitespace characters.", "Filter out any empty tokens (from leading/trailing/multiple spaces).", "Reverse the array of words.", "Join with a single space and return."], "complexity": {"time": "O(n).", "space": "O(n) for the word array and result."}, "pitfalls": ["Splitting on a single space leaves empty strings for multiple spaces.", "Not trimming, leaving stray leading/trailing spaces.", "Reversing characters instead of words."], "takeaway": "Split → clean → reverse → join is the reliable recipe; the whitespace edge cases are what's actually being tested."},
    "tests": [
      {
        "name": "reverses word order",
        "body": "return reverseWords('the sky is blue')==='blue is sky the';"
      },
      {
        "name": "collapses extra spaces",
        "body": "return reverseWords('  hello   world  ')==='world hello';"
      }
    ]
  },
  {
    "id": "removedupes",
    "title": "Remove Duplicates",
    "cat": "DSA · Arrays",
    "level": "core",
    "fn": "removeDuplicates(arr)",
    "prompt": "Return a new array with duplicate values removed, preserving the order of FIRST appearance. Works for primitive values.",
    "starter": "function removeDuplicates(arr) {\n  // your code here\n}\n",
    "hints": [
      "A Set remembers what you have seen and preserves insertion order.",
      "You can also filter, keeping an element only at its first index.",
      "<code>[...new Set(arr)]</code> is the one-liner — but try it with a Set and a loop too."
    ],
    "solution": "function removeDuplicates(arr) {\n  // A Set gives O(1) membership checks\n  const seen = new Set();\n  const out = [];\n  for (const x of arr) {\n    // Keep first occurrences, preserving order\n    if (!seen.has(x)) { seen.add(x); out.push(x); }\n  }\n  return out;\n}\n",
    "detailed": {"problem": "Return a new array with duplicate values removed, preserving first-occurrence order.", "intuition": "A <code>Set</code> tracks what you've seen; keep only the first time each value appears. <code>[...new Set(arr)]</code> is the one-liner, but the explicit version shows the mechanism.", "steps": ["Create an empty <code>Set</code> of seen values and a <code>result</code> array.", "Iterate the array; if a value isn't in the set, add it to both the set and the result.", "Return <code>result</code> (order preserved)."], "complexity": {"time": "O(n) with a Set.", "space": "O(n)."}, "pitfalls": ["Object/NaN equality: <code>Set</code> uses SameValueZero, so <code>NaN</code> dedupes but distinct objects don't.", "O(n²) accidental complexity from <code>indexOf</code> in a loop.", "Not preserving order if you rebuild from the set incorrectly (Set <em>does</em> preserve insertion order)."], "takeaway": "A <code>Set</code> turns 'have I seen this?' into an O(1) check — the basis of most dedupe/uniqueness work."},
    "tests": [
      {
        "name": "removes duplicates in order",
        "body": "return __eq(removeDuplicates([1,2,2,3,1,4]), [1,2,3,4]);"
      },
      {
        "name": "handles strings",
        "body": "return __eq(removeDuplicates(['a','b','a','c']), ['a','b','c']);"
      },
      {
        "name": "leaves unique arrays alone",
        "body": "return __eq(removeDuplicates([1,2,3]), [1,2,3]);"
      }
    ]
  },
  {
    "id": "intersection",
    "title": "Array Intersection",
    "cat": "DSA · Arrays",
    "level": "core",
    "fn": "intersection(a, b)",
    "prompt": "Return the intersection of two arrays as an array of the unique values present in BOTH, in the order they appear in <code>a</code>.",
    "starter": "function intersection(a, b) {\n  // your code here\n}\n",
    "hints": [
      "Put one array into a Set for O(1) membership checks.",
      "Scan the other array, keeping values present in the Set.",
      "De-duplicate the result so each value appears once."
    ],
    "solution": "function intersection(a, b) {\n  // Index b for O(1) lookups\n  const inB = new Set(b);\n  const seen = new Set();\n  const out = [];\n  for (const x of a) {\n    // Take values present in b, de-duplicated\n    if (inB.has(x) && !seen.has(x)) { seen.add(x); out.push(x); }\n  }\n  return out;\n}\n",
    "detailed": {"problem": "Return the intersection of two arrays — values present in both, without duplicates.", "intuition": "Put one array in a <code>Set</code> for O(1) membership, then filter the other by that set, deduping the result.", "steps": ["Build a <code>Set</code> from the first array.", "Filter the second array to values that the set contains.", "Dedupe the filtered result (another Set) so repeats in the second array don't leak through.", "Return the values."], "complexity": {"time": "O(n + m).", "space": "O(n) for the set."}, "pitfalls": ["Nested loops giving O(n·m) instead of using a Set.", "Duplicate values in the result if you don't dedupe.", "Reference equality for objects (only primitives compare by value)."], "takeaway": "Membership questions across two collections almost always want one side in a <code>Set</code>."},
    "tests": [
      {
        "name": "returns common values",
        "body": "return __eq(intersection([1,2,2,3],[2,3,4]), [2,3]);"
      },
      {
        "name": "empty when disjoint",
        "body": "return __eq(intersection([1,2],[3,4]), []);"
      },
      {
        "name": "preserves order of a",
        "body": "return __eq(intersection([4,1,2],[2,1]), [1,2]);"
      }
    ]
  },
  {
    "id": "fizzbuzz",
    "title": "FizzBuzz",
    "cat": "DSA · Arrays",
    "level": "core",
    "fn": "fizzBuzz(n)",
    "prompt": "Return an array for 1..n where multiples of 3 become \"Fizz\", multiples of 5 become \"Buzz\", multiples of both become \"FizzBuzz\", and every other number appears as itself (a number).",
    "starter": "function fizzBuzz(n) {\n  // your code here\n}\n",
    "hints": [
      "Loop from 1 to n inclusive.",
      "Check divisibility by 15 first (both 3 and 5), then 3, then 5.",
      "Push the number itself when none match."
    ],
    "solution": "function fizzBuzz(n) {\n  const out = [];\n  for (let i = 1; i <= n; i++) {\n    // Check 15 (divisible by both 3 and 5) first — order matters\n    if (i % 15 === 0) out.push(\"FizzBuzz\");\n    else if (i % 3 === 0) out.push(\"Fizz\");\n    else if (i % 5 === 0) out.push(\"Buzz\");\n    else out.push(i);\n  }\n  return out;\n}\n",
    "detailed": {"problem": "Return the FizzBuzz sequence 1..n: 'Fizz' for multiples of 3, 'Buzz' for 5, 'FizzBuzz' for both, otherwise the number.", "intuition": "Check divisibility by 15 first (both), then 3, then 5, else the number. Building the word by concatenation also works and scales to more rules.", "steps": ["Loop <code>i</code> from 1 to <code>n</code>.", "Build a string: append 'Fizz' if divisible by 3, 'Buzz' if divisible by 5.", "If the string is still empty, use the number itself.", "Collect each result and return the array."], "complexity": {"time": "O(n).", "space": "O(n) for the output."}, "pitfalls": ["Checking 3 and 5 before the combined case, so 15 prints 'Fizz' only.", "Returning numbers as strings inconsistently — match the expected types.", "Off-by-one (it's 1..n inclusive)."], "takeaway": "The concatenation approach ('Fizz'+'Buzz' → 'FizzBuzz') generalises cleanly when more divisibility rules are added."},
    "tests": [
      {
        "name": "maps the first 5",
        "body": "return __eq(fizzBuzz(5), [1,2,'Fizz',4,'Buzz']);"
      },
      {
        "name": "handles FizzBuzz at 15",
        "body": "return fizzBuzz(15)[14]==='FizzBuzz';"
      },
      {
        "name": "keeps numbers as numbers",
        "body": "return fizzBuzz(2)[0]===1;"
      }
    ]
  },
  {
    "id": "validparens",
    "title": "Valid Parentheses",
    "cat": "DSA · Strings",
    "level": "sr",
    "fn": "isValidParens(s)",
    "prompt": "Given a string of brackets <code>()[]{}</code>, return <code>true</code> if they are opened and closed correctly and in the right order. Use a stack.",
    "starter": "function isValidParens(s) {\n  // your code here\n}\n",
    "hints": [
      "Push opening brackets onto a stack.",
      "On a closing bracket, the top of the stack must be its matching opener.",
      "At the end the stack must be empty."
    ],
    "solution": "function isValidParens(s) {\n  const stack = [];\n  // Map each closer to the opener it requires\n  const pairs = { \")\": \"(\", \"]\": \"[\", \"}\": \"{\" };\n  for (const ch of s) {\n    if (ch === \"(\" || ch === \"[\" || ch === \"{\") {\n      // Push openers to remember what still must close\n      stack.push(ch);\n    } else if (pairs[ch]) {\n      // A closer must match the most recent opener (LIFO)\n      if (stack.pop() !== pairs[ch]) return false;\n    }\n  }\n  // Valid only if every opener was closed\n  return stack.length === 0;\n}\n",
    "detailed": {"problem": "Given a string of brackets <code>()[]{}</code>, decide whether they're balanced and correctly nested.", "intuition": "A stack models nesting: push openers, and when you see a closer it must match the most recent opener (top of stack).", "steps": ["Keep a stack and a map from closing to opening bracket.", "For each char: if it's an opener, push it.", "If it's a closer, pop the stack and check it matches the expected opener; mismatch or empty stack → invalid.", "At the end, the string is valid iff the stack is empty."], "complexity": {"time": "O(n).", "space": "O(n) in the worst case (all openers)."}, "pitfalls": ["Forgetting the final empty-stack check (leftover openers).", "Popping an empty stack on an early closer.", "Only counting brackets without checking type/order."], "takeaway": "Matching/nesting problems are the textbook use of a stack: push to open, pop-and-verify to close."},
    "tests": [
      {
        "name": "accepts balanced brackets",
        "body": "return isValidParens('()[]{}')===true;"
      },
      {
        "name": "rejects mismatched",
        "body": "return isValidParens('(]')===false;"
      },
      {
        "name": "rejects wrong order",
        "body": "return isValidParens('([)]')===false;"
      },
      {
        "name": "accepts nested",
        "body": "return isValidParens('{[()]}')===true;"
      }
    ]
  },
  {
    "id": "movezeroes",
    "title": "Move Zeroes",
    "cat": "DSA · Arrays",
    "level": "core",
    "fn": "moveZeroes(arr)",
    "prompt": "Return a new array with all zeroes moved to the END while preserving the relative order of the non-zero elements.",
    "starter": "function moveZeroes(arr) {\n  // your code here\n}\n",
    "hints": [
      "Collect the non-zero values first, in order.",
      "Count how many zeroes there were.",
      "Append that many zeroes to the end."
    ],
    "solution": "function moveZeroes(arr) {\n  // Keep the non-zeros in their original order\n  const nonZero = arr.filter(function(x){ return x !== 0; });\n  const zeros = arr.length - nonZero.length;\n  // Pad the removed count of zeros onto the end\n  for (let i = 0; i < zeros; i++) nonZero.push(0);\n  return nonZero;\n}\n",
    "detailed": {"problem": "Move all zeroes in an array to the end while keeping the relative order of non-zero elements, ideally in place.", "intuition": "A write pointer marks where the next non-zero goes. Scan once, copying non-zeros forward; then fill the remainder with zeroes.", "steps": ["Keep a <code>write</code> index starting at 0.", "Scan the array; for each non-zero element, place it at <code>arr[write]</code> and increment <code>write</code>.", "After the scan, fill indices from <code>write</code> to the end with 0.", "The non-zeros kept their order; zeroes are all at the end."], "complexity": {"time": "O(n).", "space": "O(1) in place."}, "pitfalls": ["Using <code>splice</code> in a loop (O(n²) and index shifting bugs).", "Breaking the relative order of non-zero elements.", "Not handling all-zero or no-zero arrays."], "takeaway": "The read/write two-pointer pattern compacts arrays in place in one pass."},
    "tests": [
      {
        "name": "moves zeroes to the end",
        "body": "return __eq(moveZeroes([0,1,0,3,12]), [1,3,12,0,0]);"
      },
      {
        "name": "preserves order",
        "body": "return __eq(moveZeroes([1,0,2,0,3]), [1,2,3,0,0]);"
      },
      {
        "name": "all zeroes stays all zeroes",
        "body": "return __eq(moveZeroes([0,0]), [0,0]);"
      }
    ]
  },
  {
    "id": "deepequal",
    "title": "Deep Equal",
    "cat": "Utilities",
    "level": "sr",
    "fn": "deepEqual(a, b)",
    "prompt": "Implement <code>deepEqual(a, b)</code> for deep structural equality of primitives, arrays, and plain objects. Different shapes or values return <code>false</code>. You may ignore functions, Dates, and circular references.",
    "starter": "function deepEqual(a, b) {\n  // your code here\n}\n",
    "hints": [
      "If both are strictly equal (<code>===</code>), they are equal.",
      "If either is not an object (or is null), they must be strictly equal.",
      "Compare key counts, then recurse on every key."
    ],
    "solution": "function deepEqual(a, b) {\n  // Identical primitives or the same reference are equal\n  if (a === b) return true;\n  // Past here, both must be non-null objects\n  if (a === null || b === null || typeof a !== \"object\" || typeof b !== \"object\") return false;\n  const ka = Object.keys(a), kb = Object.keys(b);\n  // Different key counts → not equal\n  if (ka.length !== kb.length) return false;\n  for (const k of ka) {\n    if (!Object.prototype.hasOwnProperty.call(b, k)) return false;\n    // Recurse into each property\n    if (!deepEqual(a[k], b[k])) return false;\n  }\n  return true;\n}\n",
    "detailed": {"problem": "Implement <code>deepEqual(a, b)</code>: structural equality for nested objects/arrays (not reference equality).", "intuition": "Recurse: primitives compare directly; objects must have the same keys and recursively-equal values.", "steps": ["If <code>a === b</code>, they're equal (handles primitives and same-reference).", "If either is not an object (or is null), and they're not <code>===</code>, return false.", "Compare key counts; if different, return false.", "For each key in <code>a</code>, recurse <code>deepEqual(a[key], b[key])</code>; any false short-circuits.", "If all keys match, return true."], "complexity": {"time": "O(n) in the number of nodes.", "space": "O(d) recursion depth."}, "pitfalls": ["<code>NaN === NaN</code> is false — decide whether to special-case it.", "Different key counts but matching shared keys (must check both directions or compare counts).", "Arrays vs objects, Date/RegExp special types, circular references."], "takeaway": "Deep equality is mirror-image of deep clone: recurse the structure, but compare instead of copy."},
    "tests": [
      {
        "name": "equal nested objects",
        "body": "return deepEqual({a:1,b:{c:[1,2]}}, {a:1,b:{c:[1,2]}})===true;"
      },
      {
        "name": "detects a difference",
        "body": "return deepEqual({a:1}, {a:2})===false;"
      },
      {
        "name": "different key counts",
        "body": "return deepEqual({a:1}, {a:1,b:2})===false;"
      },
      {
        "name": "arrays compared deeply",
        "body": "return deepEqual([1,[2,3]], [1,[2,3]])===true;"
      }
    ]
  },
  {
    "id": "classnames",
    "title": "classNames (clsx) utility",
    "cat": "Utilities",
    "level": "core",
    "fn": "classNames(...args)",
    "prompt": "Implement a <code>classNames</code> helper (like the popular clsx / classnames libraries). Strings and numbers are included as-is, objects include each key whose value is truthy, arrays are processed recursively, and falsy values are ignored. Return a single space-joined string.",
    "starter": "function classNames() {\n  // your code here\n}\n",
    "hints": [
      "Iterate over <code>arguments</code> and collect class tokens.",
      "Strings/numbers: include directly. Arrays: recurse. Objects: include keys with truthy values.",
      "Skip falsy values, then join the tokens with a space."
    ],
    "solution": "function classNames() {\n  const out = [];\n  function add(arg) {\n    if (!arg) return;\n    // Strings and numbers are added directly\n    if (typeof arg === \"string\" || typeof arg === \"number\") { out.push(arg); return; }\n    // Arrays are flattened recursively\n    if (Array.isArray(arg)) { arg.forEach(add); return; }\n    if (typeof arg === \"object\") {\n      // Object keys are included only when their value is truthy\n      for (const key in arg) { if (arg[key]) out.push(key); }\n    }\n  }\n  Array.prototype.slice.call(arguments).forEach(add);\n  return out.join(\" \");\n}\n",
    "detailed": {"problem": "Implement the <code>classNames</code>/<code>clsx</code> utility: combine strings, arrays, and objects into a single space-separated class string, including object keys whose values are truthy.", "intuition": "Walk each argument by type: strings/numbers join directly, arrays recurse, objects contribute keys with truthy values. Collect the kept tokens and join with spaces.", "steps": ["Iterate over all arguments.", "Skip falsy values.", "If a string/number, add it as a token.", "If an array, recurse and merge its result.", "If an object, add each key whose value is truthy.", "Join the collected tokens with single spaces."], "complexity": {"time": "O(n) in the total number of tokens/keys.", "space": "O(n) for the output."}, "pitfalls": ["Including falsy object values (the whole point is conditional classes).", "Not recursing into nested arrays.", "Leaving double spaces from empty tokens."], "takeaway": "A type-dispatch loop (string / array / object) is the clean way to handle flexible variadic inputs."},
    "tests": [
      {
        "name": "joins string args",
        "body": "return classNames('a','b')==='a b';"
      },
      {
        "name": "includes truthy object keys",
        "body": "return classNames('a',{b:true,c:false})==='a b';"
      },
      {
        "name": "ignores falsy values",
        "body": "return classNames('a',null,undefined,false,'d')==='a d';"
      },
      {
        "name": "flattens arrays",
        "body": "return classNames(['a',['b',{c:true}]])==='a b c';"
      }
    ]
  },
  {
    "id": "flattenobject",
    "title": "Flatten an Object",
    "cat": "Utilities",
    "level": "sr",
    "fn": "flattenObject(obj)",
    "prompt": "Flatten a nested object into a single-level object whose keys are dotted paths. For example <code>{a:{b:1}}</code> becomes <code>{\"a.b\":1}</code>. Treat arrays as leaf values for this drill.",
    "starter": "function flattenObject(obj) {\n  // your code here\n}\n",
    "hints": [
      "Recurse with a prefix that carries the path so far.",
      "When a value is a plain object, recurse with <code>prefix + \".\" + key</code>.",
      "Otherwise assign the value at the accumulated key."
    ],
    "solution": "function flattenObject(obj, prefix) {\n  prefix = prefix || \"\";\n  const out = {};\n  for (const key in obj) {\n    // Build a dotted path from the nesting\n    const path = prefix ? prefix + \".\" + key : key;\n    const val = obj[key];\n    // Recurse into plain nested objects (arrays/leaves stay as-is)\n    if (val && typeof val === \"object\" && !Array.isArray(val)) {\n      Object.assign(out, flattenObject(val, path));\n    } else {\n      // A leaf value lands under its full dotted key\n      out[path] = val;\n    }\n  }\n  return out;\n}\n",
    "detailed": {"problem": "Flatten a nested object into a single-level object whose keys are dot-paths (e.g. <code>{a:{b:1}}</code> → <code>{'a.b':1}</code>).", "intuition": "Recurse with a key prefix: for each property, if the value is a nested object, recurse with <code>prefix + '.' + key</code>; otherwise record the leaf at the full path.", "steps": ["Write a helper that takes the current object and a key prefix.", "For each key: compute the full path (<code>prefix ? prefix + '.' + key : key</code>).", "If the value is a plain object, recurse with the new path.", "Otherwise assign <code>result[path] = value</code>.", "Return the accumulated flat object."], "complexity": {"time": "O(n) in the number of leaf nodes.", "space": "O(n) for the result + recursion depth."}, "pitfalls": ["Treating arrays as plain objects (decide on index paths like <code>a.0</code>).", "Not building the prefix correctly at the root (no leading dot).", "Losing values whose own value is an empty object."], "takeaway": "Carrying a 'path prefix' down the recursion is the standard way to build dotted keys."},
    "tests": [
      {
        "name": "flattens nested keys",
        "body": "return __eq(flattenObject({a:{b:1,c:{d:2}}}), {'a.b':1,'a.c.d':2});"
      },
      {
        "name": "keeps top-level keys",
        "body": "return __eq(flattenObject({x:1,y:2}), {x:1,y:2});"
      },
      {
        "name": "treats arrays as leaves",
        "body": "return __eq(flattenObject({a:{b:[1,2]}}), {'a.b':[1,2]});"
      }
    ]
  },
  {
    "id": "camelcase",
    "title": "Convert to camelCase",
    "cat": "Utilities",
    "level": "core",
    "fn": "camelCase(str)",
    "prompt": "Convert a kebab-case or snake_case string to camelCase. For example <code>\"background-color\"</code> becomes <code>\"backgroundColor\"</code> and <code>\"my_var_name\"</code> becomes <code>\"myVarName\"</code>.",
    "starter": "function camelCase(str) {\n  // your code here\n}\n",
    "hints": [
      "Split on hyphens and underscores.",
      "Keep the first chunk as-is; capitalise the first letter of every later chunk.",
      "Join them back with no separator."
    ],
    "solution": "function camelCase(str) {\n  // Split on hyphens and underscores\n  const parts = str.split(/[-_]/);\n  return parts.map(function(p, i) {\n    // Leave the first word lowercase\n    if (i === 0) return p;\n    // Capitalize the first letter of every later word\n    return p.charAt(0).toUpperCase() + p.slice(1);\n  }).join(\"\");\n}\n",
    "detailed": {"problem": "Convert a kebab/snake/space-delimited string to camelCase (e.g. <code>foo-bar_baz</code> → <code>fooBarBaz</code>).", "intuition": "Split on the delimiters, lowercase the first word, and capitalise the first letter of each subsequent word, then join.", "steps": ["Split the string on <code>-</code>, <code>_</code>, or whitespace.", "Keep the first word as-is (lowercased).", "Upper-case the first character of each remaining word.", "Join all words with no separator."], "complexity": {"time": "O(n).", "space": "O(n)."}, "pitfalls": ["Capitalising the very first word (camelCase starts lowercase).", "Multiple consecutive delimiters producing empty words.", "Already-capitalised input (decide whether to normalise the rest)."], "takeaway": "String-case conversions are split-transform-join; the edge cases live in the delimiters."},
    "tests": [
      {
        "name": "converts kebab-case",
        "body": "return camelCase('background-color')==='backgroundColor';"
      },
      {
        "name": "converts snake_case",
        "body": "return camelCase('my_var_name')==='myVarName';"
      },
      {
        "name": "leaves a single word",
        "body": "return camelCase('color')==='color';"
      }
    ]
  },
  {
    "id": "lrucache",
    "title": "LRU Cache",
    "cat": "Patterns",
    "level": "hard",
    "fn": "class LRUCache { get / put }",
    "prompt": "Implement a least-recently-used cache with a fixed <code>capacity</code>. <code>get(key)</code> returns the value or <code>-1</code> if absent and marks the key most-recently-used. <code>put(key, value)</code> inserts/updates and evicts the least-recently-used key when over capacity. A <code>Map</code> preserves insertion order, which makes this clean.",
    "starter": "class LRUCache {\n  constructor(capacity) {\n    // your code here\n  }\n  get(key) {}\n  put(key, value) {}\n}\n",
    "hints": [
      "A <code>Map</code> iterates in insertion order — its first key is the oldest.",
      "On access, delete then re-set the key to move it to the most-recent position.",
      "On overflow, evict <code>map.keys().next().value</code> (the oldest)."
    ],
    "solution": "class LRUCache {\n  constructor(capacity) {\n    this.capacity = capacity;\n    this.map = new Map();\n  }\n  get(key) {\n    if (!this.map.has(key)) return -1;\n    const val = this.map.get(key);\n    this.map.delete(key);\n    // Re-insert to mark it most-recently-used (a Map preserves insertion order)\n    this.map.set(key, val);\n    return val;\n  }\n  put(key, value) {\n    if (this.map.has(key)) this.map.delete(key);\n    this.map.set(key, value);\n    // Past capacity → evict the least-recently-used entry\n    if (this.map.size > this.capacity) {\n      // The first key in a Map is the oldest one\n      this.map.delete(this.map.keys().next().value);\n    }\n  }\n}\n",
    "detailed": {"problem": "Implement an LRU (Least Recently Used) cache with O(1) <code>get</code> and <code>put</code>, evicting the least-recently-used entry when capacity is exceeded.", "intuition": "A JS <code>Map</code> remembers insertion order, so 'most recently used' = re-insert on access, and 'least recently used' = the first key. That gives O(1) for both operations without a hand-built doubly-linked list.", "steps": ["Store a <code>Map</code> and the <code>capacity</code>.", "<code>get(key)</code>: if absent, return -1/undefined. If present, delete and re-set it (moving it to most-recent) and return the value.", "<code>put(key, value)</code>: if the key exists, delete it first. Set the new value (now most-recent).", "If size exceeds capacity, delete the first key (<code>map.keys().next().value</code>) — the least recently used."], "complexity": {"time": "O(1) for get and put (Map operations).", "space": "O(capacity)."}, "pitfalls": ["Not re-inserting on <code>get</code>, so recency isn't updated.", "Evicting after insertion vs before — evict the oldest only once over capacity.", "Re-implementing with a plain object loses guaranteed ordering / O(1) eviction."], "takeaway": "JS <code>Map</code>'s insertion-order guarantee turns LRU into a few lines — re-insert on touch, evict the front when full."},
    "tests": [
      {
        "name": "stores and retrieves",
        "body": "var c=new LRUCache(2); c.put(1,1); c.put(2,2); return c.get(1)===1;"
      },
      {
        "name": "evicts least recently used",
        "body": "var c=new LRUCache(2); c.put(1,1); c.put(2,2); c.put(3,3); return c.get(1)===-1 && c.get(3)===3;"
      },
      {
        "name": "get refreshes recency",
        "body": "var c=new LRUCache(2); c.put(1,1); c.put(2,2); c.get(1); c.put(3,3); return c.get(2)===-1 && c.get(1)===1;"
      },
      {
        "name": "missing key returns -1",
        "body": "var c=new LRUCache(1); return c.get(99)===-1;"
      }
    ]
  },
  {
    "id": "promiseany",
    "title": "Polyfill: Promise.any",
    "cat": "Async",
    "level": "sr",
    "fn": "myAny(promises)",
    "prompt": "Implement <code>myAny</code> — the polyfill for <code>Promise.any</code>. Resolve with the FIRST promise that fulfils. If <em>every</em> promise rejects, reject with an <code>AggregateError</code> whose <code>.errors</code> array holds each rejection reason in input order. An empty array should reject immediately.",
    "starter": "function myAny(promises) {\n  // your code here\n}\n",
    "hints": [
      "Resolve as soon as ANY input fulfils — the opposite of Promise.all.",
      "Track how many have rejected; only when ALL have rejected do you reject the outer promise.",
      "Collect reasons in an array indexed by position, then reject with <code>new AggregateError(errors)</code>."
    ],
    "solution": "function myAny(promises) {\n  const list = Array.from(promises);\n  return new Promise((resolve, reject) => {\n    if (list.length === 0) {\n      // No promises → reject with an AggregateError\n      reject(new AggregateError([], 'All promises were rejected'));\n      return;\n    }\n    const errors = new Array(list.length);\n    let rejectedCount = 0;\n    list.forEach((p, i) => {\n      Promise.resolve(p).then(\n        // First fulfillment wins immediately\n        (val) => resolve(val),\n        (err) => {\n          errors[i] = err;\n          rejectedCount++;\n          // Reject only if every promise rejected, collecting all errors\n          if (rejectedCount === list.length) {\n            reject(new AggregateError(errors, 'All promises were rejected'));\n          }\n        }\n      );\n    });\n  });\n}\n",
    "detailed": {"problem": "Polyfill <code>Promise.any</code>: resolve with the first input to <em>fulfil</em>; only reject — with an <code>AggregateError</code> of all reasons — if every input rejects.", "intuition": "The mirror image of <code>Promise.all</code>: instead of counting fulfilments, count rejections. Resolve on the first success; reject only when the rejection count reaches the length.", "steps": ["Normalise inputs; if empty, reject immediately with <code>AggregateError([])</code>.", "Track a <code>rejectedCount</code> and an <code>errors</code> array indexed by position.", "For each input, on fulfilment call the outer <code>resolve</code> (first wins).", "On rejection, store the reason at its index and increment the count.", "When <code>rejectedCount === length</code>, reject with <code>new AggregateError(errors)</code>."], "complexity": {"time": "Resolves as soon as any input fulfils.", "space": "O(n) for the errors array."}, "pitfalls": ["Counting fulfilments instead of rejections.", "Not aggregating reasons in input order.", "Forgetting the empty-input rejection."], "takeaway": "<code>any</code> is <code>all</code> with the success/failure roles swapped — count the rejections, resolve on first success."},
    "walkthrough": "<p><b>Goal:</b> resolve with the first promise that <em>fulfils</em>; only reject (with an <code>AggregateError</code>) if <em>every</em> promise rejects.</p>\n<ol>\n<li><b>Normalize the input.</b> <code>Array.from(promises)</code> so we can index it and handle any iterable.</li>\n<li><b>Handle the empty case first.</b> With no inputs there can never be a fulfilment, so reject immediately with an <code>AggregateError([])</code> — matching the native behaviour.</li>\n<li><b>Track rejections, not fulfilments.</b> Keep a <code>rejectedCount</code> and an <code>errors</code> array sized to the input. We resolve on the <em>first</em> success, so we never need to count successes.</li>\n<li><b>Attach handlers to every promise.</b> Wrap each value in <code>Promise.resolve</code> (so plain values work too). On fulfilment, call the outer <code>resolve</code> — the first one wins and the rest are ignored because a promise settles once.</li>\n<li><b>Only reject when all have failed.</b> In each rejection handler, store the reason at its index and increment the count. When <code>rejectedCount === length</code>, reject with <code>new AggregateError(errors)</code>.</li>\n</ol>\n<p><b>Why index the errors array?</b> Rejections can arrive out of order; writing to <code>errors[i]</code> keeps reasons aligned with their original input position.</p>",
    "demo": "// ---- Worked example: watch any() pick the first success ----\nfunction delay(ms, value, shouldReject) {\n  return new Promise((res, rej) =>\n    setTimeout(() => {\n      console.log(`  task settled after ${ms}ms ->`, shouldReject ? 'REJECT '+value : 'FULFILL '+value);\n      shouldReject ? rej(value) : res(value);\n    }, ms)\n  );\n}\n\nconsole.log('Case 1: second task fulfils first');\nmyAny([\n  delay(60, 'slow-fail', true),\n  delay(20, 'fast-ok'),\n  delay(40, 'mid-ok'),\n]).then(v => console.log('=> any() resolved with:', v));\n\nconsole.log('Case 2: everything rejects');\nmyAny([\n  Promise.reject('e1'),\n  Promise.reject('e2'),\n]).then(\n  v => console.log('resolved?', v),\n  err => console.log('=> any() rejected with AggregateError, errors =', err.errors)\n);",
    "tests": [
      {
        "name": "resolves with the first fulfilment",
        "body": "return myAny([Promise.reject('a'), Promise.resolve('b'), Promise.resolve('c')]).then(function(v){ return v==='b'; });"
      },
      {
        "name": "rejects with AggregateError when all reject",
        "body": "return myAny([Promise.reject(1), Promise.reject(2)]).then(function(){return false;}, function(e){ return e instanceof AggregateError && __eq(e.errors,[1,2]); });"
      },
      {
        "name": "wraps non-promise values",
        "body": "return myAny([5]).then(function(v){ return v===5; });"
      }
    ]
  },
  {
    "id": "promisify",
    "title": "Promisify a callback function",
    "cat": "Async",
    "level": "core",
    "fn": "promisify(fn)",
    "prompt": "Convert a Node-style callback function — one whose last argument is a callback <code>(err, value) =&gt; ...</code> — into a function that returns a Promise. Calling the promisified function with the original args (minus the callback) should resolve with <code>value</code> or reject with <code>err</code>.",
    "starter": "function promisify(fn) {\n  // your code here\n}\n",
    "hints": [
      "Return a NEW function that gathers its arguments with rest syntax.",
      "Inside, return a <code>new Promise</code> and call <code>fn</code> with the args plus a trailing callback.",
      "In the callback: if <code>err</code> is truthy, <code>reject(err)</code>; otherwise <code>resolve(value)</code>."
    ],
    "solution": "function promisify(fn) {\n  return function (...args) {\n    return new Promise((resolve, reject) => {\n      // Append a Node-style (err, value) callback that settles the promise\n      fn.call(this, ...args, (err, value) => {\n        if (err) reject(err);\n        else resolve(value);\n      });\n    });\n  };\n}\n",
    "detailed": {"problem": "Convert a Node-style callback API (last argument is <code>(err, value) => ...</code>) into a function that returns a promise.", "intuition": "Return a wrapper that calls the original with the same args plus a callback bridging into resolve/reject: error → reject, value → resolve.", "steps": ["Return a function that gathers its arguments with rest syntax.", "Inside, return <code>new Promise((resolve, reject) => ...)</code>.", "Call <code>fn.call(this, ...args, (err, value) => err ? reject(err) : resolve(value))</code>.", "Preserve <code>this</code> so methods still bind to their receiver."], "complexity": {"time": "O(1) wrapping; the call cost is the original function's.", "space": "O(1)."}, "pitfalls": ["Dropping <code>this</code> (breaks method calls) — use <code>fn.call(this, ...)</code>.", "Checking <code>err === null</code> instead of truthiness.", "Functions that pass multiple success values (rare; <code>util.promisify.custom</code> handles those natively)."], "takeaway": "Promisify bridges two async conventions — the body is just 'translate the callback into resolve/reject.'"},
    "walkthrough": "<p><b>Goal:</b> turn a Node-style function whose last argument is an <code>(err, value)</code> callback into one that returns a promise.</p>\n<ol>\n<li><b>Return a new function.</b> <code>promisify</code> is a higher-order function — it wraps <code>fn</code> and returns a replacement with the same arguments (minus the callback).</li>\n<li><b>Capture all incoming args.</b> Use rest syntax <code>(...args)</code> so the wrapper is arity-agnostic.</li>\n<li><b>Return a Promise.</b> Inside, construct <code>new Promise((resolve, reject) =&gt; ...)</code> and call the original <code>fn</code> with <code>...args</code> plus a trailing callback.</li>\n<li><b>Translate the callback contract.</b> In the callback, if <code>err</code> is truthy, <code>reject(err)</code>; otherwise <code>resolve(value)</code>.</li>\n<li><b>Preserve <code>this</code>.</b> Call <code>fn.call(this, ...)</code> so it still works when promisifying a method that relies on its receiver.</li>\n</ol>\n<p><b>Why not test <code>err !== null</code>?</b> Node callbacks may pass <code>undefined</code> or other falsy non-errors; the convention is \"truthy err means failure\", so a simple <code>if (err)</code> is correct.</p>",
    "demo": "// ---- Worked example: promisify a callback API ----\nfunction readFileFake(name, cb) {\n  console.log('  reading', name, '...');\n  setTimeout(() => {\n    if (name === 'missing.txt') cb(new Error('ENOENT: ' + name));\n    else cb(null, 'contents of ' + name);\n  }, 30);\n}\n\nconst readFile = promisify(readFileFake);\n\nconsole.log('Success path:');\nreadFile('notes.txt')\n  .then(text => console.log('  =>', text))\n  .then(() => {\n    console.log('Error path:');\n    return readFile('missing.txt');\n  })\n  .then(\n    text => console.log('  =>', text),\n    err => console.log('  => caught:', err.message)\n  );",
    "tests": [
      {
        "name": "resolves with the callback value",
        "body": "var read=function(x,cb){setTimeout(function(){cb(null,x*2)},5)}; return promisify(read)(21).then(function(v){return v===42;});"
      },
      {
        "name": "rejects when the callback errs",
        "body": "var bad=function(cb){setTimeout(function(){cb(new Error('nope'))},5)}; return promisify(bad)().then(function(){return false;}, function(e){return e.message==='nope';});"
      }
    ]
  },
  {
    "id": "promisemerge",
    "title": "Merge promises into one value",
    "cat": "Async",
    "level": "core",
    "fn": "mergePromises(promises)",
    "prompt": "Implement <code>mergePromises</code>. Given an array of promises that each resolve to a number, resolve with the SUM of all values once every promise has fulfilled. If any rejects, the whole thing rejects. (This is a focused variation of <code>Promise.all</code> + reduce.)",
    "starter": "function mergePromises(promises) {\n  // your code here\n}\n",
    "hints": [
      "<code>Promise.all</code> gives you an array of resolved values in order.",
      "Reduce that array to a single number with <code>+</code>.",
      "Return the chained promise so callers can await the sum."
    ],
    "solution": "function mergePromises(promises) {\n  // Wait for all to resolve, then fold the values\n  return Promise.all(promises).then((values) =>\n    // Sum the resolved values\n    values.reduce((sum, v) => sum + v, 0)\n  );\n}\n",
    "detailed": {"problem": "Given an array of promises resolving to numbers, resolve with their sum once all complete; reject if any rejects.", "intuition": "Run them concurrently with <code>Promise.all</code> (parallel, fail-fast) then reduce the resulting values to a sum.", "steps": ["Call <code>Promise.all(promises)</code> to await all values in order.", "Chain <code>.then(values => values.reduce((s, v) => s + v, 0))</code>.", "Return the chained promise so callers can await the sum."], "complexity": {"time": "Bounded by the slowest promise (parallel), not the sum of all.", "space": "O(n) for the values array."}, "pitfalls": ["Awaiting sequentially in a loop (serial, slower) instead of <code>Promise.all</code>.", "Not seeding the reduce with 0 (empty input).", "Forgetting that any rejection fails the whole thing (that's usually desired here)."], "takeaway": "<code>Promise.all</code> + reduce is the clean way to aggregate concurrent results into one value."},
    "walkthrough": "<p><b>Goal:</b> wait for an array of promises, then resolve with the <em>sum</em> of their resolved numbers (a focused <code>Promise.all</code> + reduce).</p>\n<ol>\n<li><b>Run them in parallel.</b> <code>Promise.all(promises)</code> starts every promise concurrently and resolves with an array of values in input order.</li>\n<li><b>Fail fast.</b> If any input rejects, <code>Promise.all</code> rejects immediately — so the merged result rejects too, which is the behaviour we want.</li>\n<li><b>Reduce to one value.</b> <code>values.reduce((sum, v) =&gt; sum + v, 0)</code> collapses the array into a single number, seeded at 0 so an empty input yields 0.</li>\n<li><b>Return the chain.</b> Returning the <code>.then</code> chain means callers can <code>await</code> the final sum.</li>\n</ol>\n<p><b>Parallel vs series:</b> because we use <code>Promise.all</code>, total time is the <em>slowest</em> promise, not the sum of all of them.</p>",
    "demo": "// ---- Worked example: merge concurrent results into a sum ----\nfunction fetchScore(label, ms, value) {\n  return new Promise(res => setTimeout(() => {\n    console.log(`  ${label} resolved (${ms}ms) ->`, value);\n    res(value);\n  }, ms));\n}\n\nconst t0 = Date.now();\nmergePromises([\n  fetchScore('A', 50, 10),\n  fetchScore('B', 30, 20),\n  fetchScore('C', 70, 12),\n]).then(sum => {\n  console.log('=> total elapsed ~', Date.now() - t0, 'ms (parallel, ~70ms; not 150ms serial)');\n  console.log('=> merged sum =', sum); // 42\n});",
    "tests": [
      {
        "name": "sums resolved values",
        "body": "return mergePromises([Promise.resolve(1),Promise.resolve(2),Promise.resolve(3)]).then(function(v){return v===6;});"
      },
      {
        "name": "rejects if any input rejects",
        "body": "return mergePromises([Promise.resolve(1),Promise.reject('x')]).then(function(){return false;},function(e){return e==='x';});"
      }
    ]
  },
  {
    "id": "mapasynclimit",
    "title": "Map async with limited concurrency",
    "cat": "Async",
    "level": "sr",
    "fn": "mapAsyncLimit(items, limit, asyncFn)",
    "prompt": "Process an array with an async function, running at most <code>limit</code> tasks at the same time. Resolve with results in the SAME ORDER as the input (not completion order). This is the canonical \"map with a concurrency cap\" interview question.",
    "starter": "function mapAsyncLimit(items, limit, asyncFn) {\n  // your code here\n}\n",
    "hints": [
      "Keep an index pointer shared by a fixed pool of <code>limit</code> workers.",
      "Each worker loops: grab the next index, await the task, store the result at that index, repeat until items run out.",
      "Run the workers with <code>Promise.all</code>; resolve with the results array once they all finish."
    ],
    "solution": "function mapAsyncLimit(items, limit, asyncFn) {\n  const results = new Array(items.length);\n  // Shared cursor — each worker grabs the next index\n  let next = 0;\n  // A worker loops, pulling indices until the list is exhausted\n  async function worker() {\n    while (next < items.length) {\n      const i = next++;\n      results[i] = await asyncFn(items[i], i);\n    }\n  }\n  const pool = [];\n  // Start at most `limit` workers — that caps concurrency\n  for (let i = 0; i < Math.min(limit, items.length); i++) pool.push(worker());\n  return Promise.all(pool).then(() => results);\n}\n",
    "detailed": {"problem": "Map an array through an async function running at most <code>limit</code> tasks concurrently, with results in input order.", "intuition": "A fixed pool of <code>limit</code> 'workers' pull the next index from a shared cursor. Because they share the cursor, no more than <code>limit</code> tasks run at once; writing to <code>results[i]</code> preserves order.", "steps": ["Pre-size <code>results</code> and keep a shared <code>next</code> index.", "Define an async <code>worker</code> that loops: grab <code>i = next++</code>, await <code>asyncFn(items[i])</code>, store <code>results[i]</code>, repeat until items run out.", "Start <code>min(limit, items.length)</code> workers.", "<code>Promise.all</code> the workers, then resolve with <code>results</code>."], "complexity": {"time": "~ (n / limit) × average task time.", "space": "O(n) for results + O(limit) workers."}, "pitfalls": ["Starting all tasks at once (no real cap).", "Off-by-one on the shared cursor.", "Pushing results in completion order, losing input order."], "takeaway": "Bounded concurrency = a fixed worker pool sharing one cursor; this is the heart of libraries like p-limit."},
    "walkthrough": "<p><b>Goal:</b> map an array through an async function, running at most <code>limit</code> tasks at once, with results in <em>input order</em>.</p>\n<ol>\n<li><b>Pre-size the results.</b> <code>new Array(items.length)</code> so we can write each result to its correct slot regardless of completion order.</li>\n<li><b>Share a cursor.</b> A single <code>next</code> index is the shared \"next item to grab\", closed over by every worker.</li>\n<li><b>Define a worker loop.</b> Each worker repeatedly grabs <code>i = next++</code>, awaits <code>asyncFn(items[i])</code>, stores <code>results[i]</code>, and loops until <code>next</code> runs past the end.</li>\n<li><b>Start a bounded pool.</b> Launch <code>min(limit, items.length)</code> workers. Because they all pull from the same cursor, no more than <code>limit</code> tasks are ever in flight.</li>\n<li><b>Wait for the pool.</b> <code>Promise.all(pool)</code> resolves when every worker has drained the queue; then return <code>results</code>.</li>\n</ol>\n<p><b>Why this preserves order:</b> completion order is irrelevant because each result is written to <code>results[i]</code>, its original index.</p>",
    "demo": "// ---- Worked example: cap concurrency at 2, watch the pool ----\nlet active = 0, peak = 0;\nfunction task(x) {\n  active++; peak = Math.max(peak, active);\n  console.log(`  start ${x} (active=${active})`);\n  const ms = 30 + (x % 3) * 20;\n  return new Promise(res => setTimeout(() => {\n    active--;\n    console.log(`  done  ${x} -> ${x*10} (active now ${active})`);\n    res(x * 10);\n  }, ms));\n}\n\nmapAsyncLimit([1,2,3,4,5,6], 2, task).then(results => {\n  console.log('=> results (input order):', results);\n  console.log('=> peak concurrency was', peak, '(<= 2)');\n});",
    "tests": [
      {
        "name": "maps every item, preserving order",
        "body": "return mapAsyncLimit([1,2,3,4],2,function(x){return __sleep(5).then(function(){return x*10;});}).then(function(r){return __eq(r,[10,20,30,40]);});"
      },
      {
        "name": "never exceeds the concurrency limit",
        "body": "var active=0,max=0; function task(){active++; max=Math.max(max,active); return __sleep(8).then(function(){active--;});} return mapAsyncLimit([1,1,1,1,1,1],2,task).then(function(){return max<=2;});"
      }
    ]
  },
  {
    "id": "retrypromise",
    "title": "Retry a promise with backoff",
    "cat": "Async",
    "level": "sr",
    "fn": "retry(task, attempts, delayMs)",
    "prompt": "Implement <code>retry(task, attempts, delayMs)</code>. Call <code>task()</code> (returns a promise). If it rejects, wait <code>delayMs</code> and try again, up to <code>attempts</code> total tries. Resolve on the first success; if all tries fail, reject with the LAST error. Use <code>__sleep(ms)</code> for the delay.",
    "starter": "function retry(task, attempts, delayMs) {\n  // your code here\n}\n",
    "hints": [
      "An async function with a loop reads cleanly here.",
      "try/await the task; on success return its value immediately.",
      "On catch, remember the error and <code>await __sleep(delayMs)</code> before the next iteration; rethrow after the last attempt."
    ],
    "solution": "async function retry(task, attempts, delayMs) {\n  let lastErr;\n  for (let i = 0; i < attempts; i++) {\n    try {\n      // Success → return the value immediately\n      return await task();\n    } catch (err) {\n      lastErr = err;\n      // Failed but attempts remain → wait, then retry\n      if (i < attempts - 1) await __sleep(delayMs);\n    }\n  }\n  // Every attempt failed → surface the last error\n  throw lastErr;\n}\n",
    "detailed": {"problem": "Implement <code>retry(task, attempts, delayMs)</code>: call the task, retrying on rejection up to <code>attempts</code> times with a delay; resolve on first success, else reject with the last error.", "intuition": "A loop inside an async function: try, and on failure wait then loop again, remembering the last error so it can be surfaced if everything fails.", "steps": ["Loop from 0 to <code>attempts - 1</code>.", "<code>try { return await task(); }</code> — success exits immediately.", "<code>catch</code>: store the error; if more attempts remain, <code>await sleep(delayMs)</code>.", "After the loop, <code>throw</code> the last error."], "complexity": {"time": "Up to attempts × (task + delay).", "space": "O(1)."}, "pitfalls": ["Retrying non-idempotent operations (can double-charge / double-write).", "Fixed/linear delay causing a thundering herd — production uses exponential backoff + jitter.", "Swallowing the final error instead of rethrowing it."], "takeaway": "Retry is a try/await loop with a remembered last error; real systems add exponential backoff and jitter."},
    "walkthrough": "<p><b>Goal:</b> call a flaky task, retrying on rejection up to <code>attempts</code> times with a delay between tries; resolve on first success, else reject with the last error.</p>\n<ol>\n<li><b>Loop over attempts.</b> A <code>for</code> loop from 0 to <code>attempts-1</code> reads cleanly inside an <code>async</code> function.</li>\n<li><b>Try and return early.</b> <code>return await task()</code> — on success we exit immediately, skipping the rest of the loop.</li>\n<li><b>Catch and remember.</b> On rejection, store the error in <code>lastErr</code> so we can surface it if every attempt fails.</li>\n<li><b>Delay between tries.</b> If this wasn't the last attempt, <code>await __sleep(delayMs)</code> before looping. (Real systems use exponential backoff — double the delay each time — plus jitter to avoid a thundering herd.)</li>\n<li><b>Give up cleanly.</b> After the loop, <code>throw lastErr</code> so callers see the final failure reason.</li>\n</ol>\n<p><b>Important:</b> only retry <em>idempotent</em> work — retrying a non-idempotent POST can double-charge a customer.</p>",
    "demo": "// ---- Worked example: succeed on the 3rd try ----\nlet n = 0;\nfunction flaky() {\n  n++;\n  console.log(`  attempt ${n}...`);\n  return n < 3\n    ? Promise.reject(new Error('transient ' + n))\n    : Promise.resolve('success on attempt ' + n);\n}\n\nretry(flaky, 5, 20)\n  .then(v => console.log('=> resolved:', v))\n  .catch(e => console.log('=> gave up:', e.message));\n\n// Second scenario: always fails -> rejects with the LAST error\nconsole.log('---');\nlet m = 0;\nretry(() => { m++; return Promise.reject('fail' + m); }, 3, 10)\n  .catch(e => console.log('=> all attempts failed, last error =', e));",
    "tests": [
      {
        "name": "succeeds on a later attempt",
        "body": "var n=0; function task(){n++; return n<3?Promise.reject('fail'+n):Promise.resolve('ok');} return retry(task,5,2).then(function(v){return v==='ok' && n===3;});"
      },
      {
        "name": "rejects with the last error after exhausting attempts",
        "body": "var n=0; function task(){n++; return Promise.reject('e'+n);} return retry(task,3,2).then(function(){return false;},function(e){return e==='e3';});"
      }
    ]
  },
  {
    "id": "runseries",
    "title": "Execute async tasks in series",
    "cat": "Async",
    "level": "core",
    "fn": "runSeries(tasks)",
    "prompt": "Given an array of functions that each return a promise, run them ONE AT A TIME (waterfall) — each task starts only after the previous resolves. Resolve with an array of results in order. This contrasts with <code>Promise.all</code>, which runs everything in parallel.",
    "starter": "function runSeries(tasks) {\n  // your code here\n}\n",
    "hints": [
      "Reduce over the tasks, chaining each onto the previous promise.",
      "Seed the reduce with <code>Promise.resolve([])</code> carrying the results so far.",
      "Alternatively use an async function with a <code>for...of</code> loop and push each awaited result."
    ],
    "solution": "async function runSeries(tasks) {\n  const results = [];\n  for (const task of tasks) {\n    // Await each task before starting the next — strictly sequential\n    results.push(await task());\n  }\n  return results;\n}\n",
    "detailed": {"problem": "Run an array of promise-returning functions one at a time (a waterfall), collecting their results in order.", "intuition": "Sequencing means each task must finish before the next starts — a <code>for...of</code> loop with <code>await</code> does exactly that, naturally.", "steps": ["Make the function <code>async</code> and keep a <code>results</code> array.", "Loop over the tasks with <code>for...of</code>.", "<code>await task()</code> inside the loop, then push the result.", "Return <code>results</code> after the loop."], "complexity": {"time": "Sum of all task durations (sequential).", "space": "O(n) for results."}, "pitfalls": ["Calling all tasks up front (starts them in parallel, defeating 'series').", "Using <code>forEach</code> with async (it won't await).", "Reaching for <code>Promise.all</code> when sequential order/back-pressure is required."], "takeaway": "<code>for...of</code> + <code>await</code> is the simplest correct way to serialise async work."},
    "walkthrough": "<p><b>Goal:</b> run an array of promise-returning functions <em>one at a time</em> (a waterfall), collecting results in order.</p>\n<ol>\n<li><b>Iterate sequentially.</b> A <code>for...of</code> loop inside an <code>async</code> function naturally serializes: each <code>await</code> blocks the loop until that task settles.</li>\n<li><b>Call, don't pre-start.</b> We invoke <code>task()</code> inside the loop, so the next task hasn't even begun until the previous one finishes — the defining property of a series.</li>\n<li><b>Collect in order.</b> Push each awaited result onto <code>results</code>; the array ends up in task order.</li>\n<li><b>Return the array.</b> Because the function is <code>async</code>, it returns a promise resolving to the ordered results.</li>\n</ol>\n<p><b>Series vs parallel:</b> contrast with <code>Promise.all(tasks.map(t =&gt; t()))</code>, which starts everything at once. Use series when each step depends on the previous, or to avoid hammering a resource.</p>",
    "demo": "// ---- Worked example: prove it runs one at a time ----\nlet running = 0;\nfunction step(label, ms) {\n  return () => {\n    running++;\n    console.log(`  ${label} START (running=${running})`);\n    return new Promise(res => setTimeout(() => {\n      running--;\n      console.log(`  ${label} END`);\n      res(label);\n    }, ms));\n  };\n}\n\nrunSeries([step('A', 40), step('B', 20), step('C', 30)])\n  .then(results => {\n    console.log('=> results in order:', results); // ['A','B','C']\n    console.log('=> running never exceeded 1 (sequential)');\n  });",
    "tests": [
      {
        "name": "runs tasks in order and collects results",
        "body": "var order=[]; var mk=function(x){return function(){return __sleep(5).then(function(){order.push(x); return x;});};}; return runSeries([mk(1),mk(2),mk(3)]).then(function(r){return __eq(r,[1,2,3]) && __eq(order,[1,2,3]);});"
      },
      {
        "name": "is sequential, not parallel",
        "body": "var running=0,overlap=false; var mk=function(){return function(){running++; if(running>1)overlap=true; return __sleep(6).then(function(){running--;});};}; return runSeries([mk(),mk(),mk()]).then(function(){return overlap===false;});"
      }
    ]
  },
  {
    "id": "asyncqueue",
    "title": "Async Queue with concurrency + cancellation",
    "cat": "Async",
    "level": "hard",
    "fn": "class AsyncQueue",
    "prompt": "Implement an <code>AsyncQueue</code> that runs at most <code>N</code> tasks concurrently. Support: <code>add(taskFn, { signal })</code> returns a promise resolving/rejecting with the task's outcome; limited concurrency; independent success/failure per task; starting the next task when one finishes; and cancellation via an <code>AbortSignal</code> (a queued-but-not-started task that is aborted rejects with an <code>AbortError</code> and never runs). Constructor: <code>new AsyncQueue({ concurrency })</code>.",
    "starter": "class AsyncQueue {\n  constructor({ concurrency = 1 } = {}) {\n    // your code here\n  }\n  add(taskFn, opts = {}) {\n    // your code here\n  }\n}\n",
    "hints": [
      "Track <code>running</code> count and a <code>queue</code> of pending entries; each entry holds the task plus its resolve/reject.",
      "A <code>#next()</code> pump starts tasks while <code>running &lt; concurrency</code> and the queue is non-empty; in a task's <code>finally</code>, decrement running and pump again.",
      "For cancellation: if <code>signal.aborted</code> already, reject immediately; otherwise on the abort event, remove the entry from the queue (if still pending) and reject with an AbortError."
    ],
    "solution": "class AsyncQueue {\n  constructor({ concurrency = 1 } = {}) {\n    this.concurrency = concurrency;\n    this.running = 0;\n    // Pending tasks waiting for a free concurrency slot\n    this.queue = [];\n  }\n  add(taskFn, opts = {}) {\n    const signal = opts.signal;\n    return new Promise((resolve, reject) => {\n      const mkErr = () => {\n        const e = new Error('Aborted');\n        e.name = 'AbortError';\n        return e;\n      };\n      // Already aborted → reject immediately, never enqueue\n      if (signal && signal.aborted) {\n        reject(mkErr());\n        return;\n      }\n      const entry = { taskFn, resolve, reject, signal, onAbort: null };\n      if (signal) {\n        // Abort while still queued → remove the entry and reject\n        entry.onAbort = () => {\n          const i = this.queue.indexOf(entry);\n          if (i !== -1) {\n            this.queue.splice(i, 1);\n            reject(mkErr());\n          }\n        };\n        signal.addEventListener('abort', entry.onAbort, { once: true });\n      }\n      this.queue.push(entry);\n      this._next();\n    });\n  }\n  _next() {\n    // Fill every free slot up to the concurrency limit\n    while (this.running < this.concurrency && this.queue.length > 0) {\n      const entry = this.queue.shift();\n      if (entry.signal && entry.onAbort) entry.signal.removeEventListener('abort', entry.onAbort);\n      this.running++;\n      Promise.resolve()\n        .then(() => entry.taskFn())\n        .then(entry.resolve, entry.reject)\n        // On settle, free the slot and pump the next task\n        .finally(() => {\n          this.running--;\n          this._next();\n        });\n    }\n  }\n}\n",
    "detailed": {"problem": "Build an <code>AsyncQueue</code> running at most <code>concurrency</code> tasks at once, returning a promise per task, starting the next when one finishes, with <code>AbortSignal</code> cancellation.", "intuition": "Combine three ideas: a running counter (concurrency), a pending list (backlog), and a 'pump' that starts work whenever a slot is free. Cancellation removes a still-queued task and rejects it.", "steps": ["Track <code>running</code> and a <code>queue</code> of entries; each <code>add</code> creates an entry holding the task plus its own resolve/reject.", "If the signal is already aborted, reject immediately with an <code>AbortError</code>.", "Register an abort listener that, if the entry is still queued, removes it and rejects it.", "A <code>pump()</code> starts tasks while <code>running &lt; concurrency</code> and the queue is non-empty; each task's <code>finally</code> decrements <code>running</code> and pumps again.", "Forward each task's outcome to that entry's own resolve/reject (independent results)."], "complexity": {"time": "O(1) amortised per task scheduling.", "space": "O(queued tasks)."}, "pitfalls": ["Not re-pumping in <code>finally</code>, so freed slots stay idle.", "Letting one rejection kill the queue (each task is independent).", "Leaking abort listeners — detach them when a task starts."], "takeaway": "Running-counter + backlog + pump-on-finish is the machine-coding template behind p-queue/bull-style schedulers."},
    "walkthrough": "<p><b>Goal:</b> a queue that runs at most <code>concurrency</code> tasks at once, returns a promise per task, starts the next task when one finishes, and supports cancellation via <code>AbortSignal</code>.</p>\n<ol>\n<li><b>State.</b> Track <code>running</code> (in-flight count) and a <code>queue</code> of pending entries. Each <code>add</code> creates an entry holding the task plus its own <code>resolve</code>/<code>reject</code>.</li>\n<li><b>Already aborted?</b> If <code>signal.aborted</code> is true at <code>add</code> time, reject immediately with an <code>AbortError</code> and don't enqueue.</li>\n<li><b>Abort while queued.</b> Register an <code>abort</code> listener that, if the entry is still pending, removes it from the queue and rejects it. This is why a cancelled task never runs.</li>\n<li><b>The pump.</b> <code>_next()</code> starts tasks while <code>running &lt; concurrency</code> and the queue is non-empty. It shifts an entry, detaches its abort listener, increments <code>running</code>, and runs the task.</li>\n<li><b>Independent outcomes.</b> Each task's result/rejection is forwarded to <em>that entry's</em> resolve/reject — one failure never affects the others.</li>\n<li><b>Keep the pipeline full.</b> In the task's <code>finally</code>, decrement <code>running</code> and call <code>_next()</code> again, so a freed slot immediately pulls the next task.</li>\n</ol>\n<p><b>Real-world:</b> this is the core of libraries like <code>p-limit</code> and <code>p-queue</code>; add priorities, timeouts, and retries on top for production.</p>",
    "demo": "// ---- Worked example: concurrency=2, plus a cancelled task ----\nconst q = new AsyncQueue({ concurrency: 2 });\nlet active = 0, peak = 0;\nfunction job(label, ms) {\n  return () => {\n    active++; peak = Math.max(peak, active);\n    console.log(`  ${label} START (active=${active})`);\n    return new Promise(res => setTimeout(() => {\n      active--;\n      console.log(`  ${label} END`);\n      res(label);\n    }, ms));\n  };\n}\n\n['T1','T2','T3','T4'].forEach(t => q.add(job(t, 40)).then(v => console.log('  resolved', v)));\n\n// A task we cancel before it can start (queue is busy with T1/T2)\nconst controller = new AbortController();\nq.add(job('T-cancelled', 40), { signal: controller.signal })\n  .catch(e => console.log('  T-cancelled rejected with', e.name));\ncontroller.abort();\n\nsetTimeout(() => console.log('=> peak concurrency:', peak, '(<= 2)'), 250);",
    "tests": [
      {
        "name": "respects the concurrency limit",
        "body": "var q=new AsyncQueue({concurrency:2}); var active=0,max=0; var mk=function(){return function(){active++; max=Math.max(max,active); return __sleep(8).then(function(){active--;});};}; return Promise.all([q.add(mk()),q.add(mk()),q.add(mk()),q.add(mk())]).then(function(){return max<=2;});"
      },
      {
        "name": "resolves each task with its own value",
        "body": "var q=new AsyncQueue({concurrency:2}); return Promise.all([q.add(function(){return Promise.resolve('a');}),q.add(function(){return __sleep(4).then(function(){return 'b';});})]).then(function(r){return __eq(r,['a','b']);});"
      },
      {
        "name": "failures are independent",
        "body": "var q=new AsyncQueue({concurrency:1}); var ok=q.add(function(){return Promise.resolve(1);}); var bad=q.add(function(){return Promise.reject('boom');}); return Promise.all([ok.then(function(v){return v===1;}), bad.then(function(){return false;},function(e){return e==='boom';})]).then(function(a){return a[0] && a[1];});"
      },
      {
        "name": "aborting a queued task rejects with AbortError and skips it",
        "body": "var q=new AsyncQueue({concurrency:1}); var ran=false; var c={listeners:[],aborted:false,addEventListener:function(t,f){this.listeners.push(f);},removeEventListener:function(){},abort:function(){this.aborted=true; this.listeners.forEach(function(f){f();});}}; var blocker=q.add(function(){return __sleep(20);}); var pending=q.add(function(){ran=true;return Promise.resolve();},{signal:c}); c.abort(); return pending.then(function(){return false;},function(e){return e.name==='AbortError' && ran===false;});"
      }
    ]
  },
  {
    "id": "metricssdk",
    "title": "Metrics SDK: batch + flush",
    "cat": "Async",
    "level": "hard",
    "fn": "class Metrics",
    "prompt": "Build a tiny analytics SDK. <code>new Metrics({ maxSize, flushMs, onFlush })</code>. <code>track(event)</code> buffers an event. Flush (call <code>onFlush(batch)</code> with the buffered array, then clear it) when EITHER the buffer reaches <code>maxSize</code> OR <code>flushMs</code> has elapsed since the first event in the current batch. A manual <code>flush()</code> sends immediately and cancels the pending timer. Use <code>setTimeout</code>/<code>clearTimeout</code>.",
    "starter": "class Metrics {\n  constructor({ maxSize = 10, flushMs = 1000, onFlush } = {}) {\n    // your code here\n  }\n  track(event) {\n    // your code here\n  }\n  flush() {\n    // your code here\n  }\n}\n",
    "hints": [
      "Keep a <code>buffer</code> array and a <code>timer</code> handle.",
      "On the FIRST event of a batch, start the <code>flushMs</code> timer. On reaching <code>maxSize</code>, flush right away.",
      "<code>flush()</code> must clear the timer, hand the batch to <code>onFlush</code>, and reset the buffer + timer to null."
    ],
    "solution": "class Metrics {\n  constructor({ maxSize = 10, flushMs = 1000, onFlush } = {}) {\n    this.maxSize = maxSize;\n    this.flushMs = flushMs;\n    this.onFlush = onFlush || function () {};\n    this.buffer = [];\n    this.timer = null;\n  }\n  track(event) {\n    // Buffer events instead of making one network call each\n    this.buffer.push(event);\n    // First event in an empty buffer starts the flush timer\n    if (this.buffer.length === 1) {\n      this.timer = setTimeout(() => this.flush(), this.flushMs);\n    }\n    // Buffer full → flush early without waiting for the timer\n    if (this.buffer.length >= this.maxSize) {\n      this.flush();\n    }\n  }\n  flush() {\n    if (this.timer) {\n      clearTimeout(this.timer);\n      this.timer = null;\n    }\n    if (this.buffer.length === 0) return;\n    // Swap the buffer out before flushing so new events collect cleanly\n    const batch = this.buffer;\n    this.buffer = [];\n    this.onFlush(batch);\n  }\n}\n",
    "detailed": {"problem": "Build a <code>Metrics</code> SDK that buffers events and flushes them as a batch when either the buffer reaches <code>maxSize</code> OR <code>flushMs</code> elapses since the batch's first event; manual <code>flush()</code> sends immediately and cancels the timer.", "intuition": "Two flush triggers — size and time — racing each other. The timer is anchored to the <em>first</em> event of a batch; whichever trigger fires first flushes and resets.", "steps": ["Keep a <code>buffer</code> array and a <code>timer</code> handle.", "On <code>track</code>: push the event. If it's the first of a batch, start the <code>flushMs</code> timer.", "If the buffer reaches <code>maxSize</code>, flush immediately.", "<code>flush()</code>: clear the timer, snapshot the buffer, reset it to empty, then hand the snapshot to <code>onFlush</code>.", "Guard against flushing an empty buffer."], "complexity": {"time": "O(1) per track; O(b) per flush.", "space": "O(maxSize)."}, "pitfalls": ["Anchoring the timer to every event instead of the first (window never closes under load).", "Flushing an empty batch on a manual flush or stray timer.", "Not snapshotting before reset (loses events tracked during the flush)."], "takeaway": "Batching is a size-vs-time race anchored to the first event — snapshot-then-reset keeps it correct under concurrency."},
    "walkthrough": "<p><b>Goal:</b> buffer events and flush them as a batch when <em>either</em> the buffer hits <code>maxSize</code> <em>or</em> <code>flushMs</code> elapses since the batch's first event; a manual <code>flush()</code> sends immediately and cancels the timer.</p>\n<ol>\n<li><b>Buffer + timer state.</b> Keep a <code>buffer</code> array and a <code>timer</code> handle (null when idle).</li>\n<li><b>On <code>track</code>:</b> push the event. If this is the <em>first</em> event of a fresh batch (<code>buffer.length === 1</code>), start the <code>flushMs</code> timer — this anchors the time window to the first event.</li>\n<li><b>Size trigger.</b> If the buffer reached <code>maxSize</code>, flush right away (don't wait for the timer).</li>\n<li><b>Flush.</b> Clear any pending timer, snapshot the buffer, reset it to empty, then hand the snapshot to <code>onFlush</code>. Snapshot-then-reset avoids losing events tracked during the flush.</li>\n<li><b>Guard empties.</b> If the buffer is empty, <code>flush</code> is a no-op so a manual flush or stray timer can't send <code>[]</code>.</li>\n</ol>\n<p><b>Why two triggers?</b> Size keeps memory and payloads bounded under bursts; time guarantees low-volume events still ship promptly.</p>",
    "demo": "// ---- Worked example: size trigger, then time trigger ----\nconst sent = [];\nconst m = new Metrics({\n  maxSize: 3,\n  flushMs: 50,\n  onFlush: batch => { sent.push(batch); console.log('  FLUSH ->', JSON.stringify(batch)); },\n});\n\nconsole.log('track 3 quickly -> size trigger fires immediately');\nm.track('a'); m.track('b'); m.track('c');   // flushes [a,b,c] at once\n\nconsole.log('track 2 -> under maxSize, waits for the timer');\nm.track('d'); m.track('e');\n\nsetTimeout(() => {\n  console.log('=> total batches:', sent.length); // 2\n}, 80);",
    "tests": [
      {
        "name": "flushes when maxSize is reached",
        "body": "var batches=[]; var m=new Metrics({maxSize:3,flushMs:10000,onFlush:function(b){batches.push(b);}}); m.track('a'); m.track('b'); m.track('c'); return __eq(batches,[['a','b','c']]);"
      },
      {
        "name": "flushes on the timer when under maxSize",
        "body": "var batches=[]; var m=new Metrics({maxSize:10,flushMs:15,onFlush:function(b){batches.push(b);}}); m.track('x'); m.track('y'); return __sleep(30).then(function(){return __eq(batches,[['x','y']]);});"
      },
      {
        "name": "manual flush cancels the timer",
        "body": "var count=0; var m=new Metrics({maxSize:10,flushMs:15,onFlush:function(){count++;}}); m.track('1'); m.flush(); return __sleep(30).then(function(){return count===1;});"
      }
    ]
  },
  {
    "id": "asyncgraph",
    "title": "Run async tasks with dependencies",
    "cat": "Async",
    "level": "hard",
    "fn": "runGraph(tasks)",
    "prompt": "Given tasks with dependencies, run each task only after all of its dependencies have resolved, while running independent tasks in parallel (topological execution). Input: an object <code>{ id: { deps: [ids], run: () =&gt; Promise } }</code>. Resolve with an object mapping each id to its result. Assume no cycles.",
    "starter": "function runGraph(tasks) {\n  // your code here\n}\n",
    "hints": [
      "Memoise each task's promise by id so a shared dependency runs only once.",
      "To run a task: first <code>Promise.all</code> its deps (recursively), then call its <code>run()</code>.",
      "Kick off every id, await them all, then assemble the id→result map."
    ],
    "solution": "function runGraph(tasks) {\n  // Memoize each node's promise so shared deps run only once\n  const cache = {};\n  function exec(id) {\n    // Already scheduled → reuse the in-flight promise\n    if (cache[id]) return cache[id];\n    const node = tasks[id];\n    // Run all dependencies first (recursively), in parallel\n    const depsDone = Promise.all((node.deps || []).map(exec));\n    // Run this node only after its deps resolve\n    cache[id] = depsDone.then(() => node.run());\n    return cache[id];\n  }\n  const ids = Object.keys(tasks);\n  return Promise.all(ids.map(exec)).then((vals) => {\n    const out = {};\n    ids.forEach((id, i) => { out[id] = vals[i]; });\n    return out;\n  });\n}\n",
    "detailed": {"problem": "Run tasks with dependencies so each starts only after its dependencies resolve, while independent tasks run in parallel (topological execution).", "intuition": "Memoise each task's promise by id. To run a task, first <code>Promise.all</code> its dependencies (recursively), then call its <code>run()</code>. Memoisation guarantees a shared dependency runs exactly once and unrelated branches overlap.", "steps": ["Keep a <code>cache</code> of id → promise.", "<code>exec(id)</code>: if cached, return it; otherwise build <code>Promise.all(deps.map(exec)).then(() => node.run())</code> and cache it before returning.", "Kick off <code>exec</code> for every id.", "Await them all, then assemble an id → result map."], "complexity": {"time": "Critical-path length (longest dependency chain), not the sum.", "space": "O(nodes) for the cache."}, "pitfalls": ["Running a shared dependency more than once (without memoisation).", "Serialising independent branches that could overlap.", "Cycles cause infinite recursion — assume a DAG or detect cycles."], "takeaway": "Memoised recursion over a dependency graph = parallel-where-possible, run-once-per-node scheduling."},
    "walkthrough": "<p><b>Goal:</b> run tasks that depend on each other so a task starts only after its dependencies resolve, while independent tasks run in parallel (topological execution).</p>\n<ol>\n<li><b>Memoise by id.</b> A <code>cache</code> maps each id to its running promise, so a dependency shared by several tasks runs exactly once.</li>\n<li><b>Recursive <code>exec(id)</code>.</b> To run a task, first run all of its deps: <code>Promise.all(node.deps.map(exec))</code>. Each <code>exec</code> short-circuits via the cache if already started.</li>\n<li><b>Chain the task after its deps.</b> Once deps resolve, call <code>node.run()</code>. Storing that chained promise in <code>cache[id]</code> before returning prevents duplicate execution.</li>\n<li><b>Maximise parallelism.</b> Because deps are awaited with <code>Promise.all</code> and unrelated branches are kicked off together, independent work overlaps naturally.</li>\n<li><b>Assemble results.</b> <code>exec</code> every id, await them all, then map each id to its resolved value.</li>\n</ol>\n<p><b>Real-world:</b> this is how build tools (webpack), CI pipelines, and data orchestrators (Airflow) schedule dependent work.</p>",
    "demo": "// ---- Worked example: diamond dependency graph ----\n//        base\n//       /    \\\n//      x      y\n//       \\    /\n//        z   (depends on x and y)\nlet baseRuns = 0;\nconst order = [];\nfunction mk(id, ms) {\n  return () => {\n    order.push('start:' + id);\n    return new Promise(res => setTimeout(() => { order.push('end:' + id); res(id); }, ms));\n  };\n}\nconst tasks = {\n  base: { deps: [], run: () => { baseRuns++; return mk('base', 30)(); } },\n  x: { deps: ['base'], run: mk('x', 20) },\n  y: { deps: ['base'], run: mk('y', 25) },\n  z: { deps: ['x', 'y'], run: mk('z', 10) },\n};\n\nrunGraph(tasks).then(results => {\n  console.log('=> results:', JSON.stringify(results));\n  console.log('=> base ran exactly once:', baseRuns === 1);\n  console.log('=> x and y overlapped (both start before either ends):',\n    order.indexOf('start:y') < order.indexOf('end:x'));\n});",
    "tests": [
      {
        "name": "respects dependency order",
        "body": "var order=[]; var mk=function(id){return function(){return __sleep(4).then(function(){order.push(id); return id;});};}; var tasks={a:{deps:[],run:mk('a')},b:{deps:['a'],run:mk('b')},c:{deps:['b'],run:mk('c')}}; return runGraph(tasks).then(function(r){return __eq(r,{a:'a',b:'b',c:'c'}) && order.indexOf('a')<order.indexOf('b') && order.indexOf('b')<order.indexOf('c');});"
      },
      {
        "name": "runs a shared dependency only once",
        "body": "var runs=0; var tasks={base:{deps:[],run:function(){runs++; return __sleep(4).then(function(){return 1;});}},x:{deps:['base'],run:function(){return 2;}},y:{deps:['base'],run:function(){return 3;}}}; return runGraph(tasks).then(function(){return runs===1;});"
      }
    ]
  },
  {
    "id": "promisetimeout",
    "title": "Promise with timeout",
    "cat": "Async",
    "level": "core",
    "fn": "withTimeout(promise, ms)",
    "prompt": "Implement <code>withTimeout(promise, ms)</code>. Resolve/reject with the input promise if it settles within <code>ms</code>; otherwise reject with an <code>Error('Timeout')</code>. Use <code>Promise.race</code>.",
    "starter": "function withTimeout(promise, ms) {\n  // your code here\n}\n",
    "hints": ["Race the input against a timer that rejects.", "<code>new Promise((_, reject) =&gt; setTimeout(() =&gt; reject(new Error('Timeout')), ms))</code>.", "<code>Promise.race</code> settles with whichever finishes first."],
    "solution": "function withTimeout(promise, ms) {\n  // A promise that only ever rejects, after ms\n  const timer = new Promise((_, reject) =>\n    setTimeout(() => reject(new Error('Timeout')), ms)\n  );\n  // Whichever settles first wins — the timer enforces the deadline\n  return Promise.race([promise, timer]);\n}\n",
    "detailed": {"problem": "Implement <code>withTimeout(promise, ms)</code>: resolve/reject with the input if it settles within <code>ms</code>, otherwise reject with a timeout error.", "intuition": "Race the real work against a timer that only ever rejects. <code>Promise.race</code> takes whichever settles first.", "steps": ["Build a timer promise that rejects with <code>Error('Timeout')</code> after <code>ms</code>.", "<code>Promise.race([promise, timer])</code>.", "If the work wins, you get its result; if the timer wins, you get the timeout rejection.", "(Real use) pair with <code>AbortController</code> so the timed-out work is actually cancelled."], "complexity": {"time": "min(work, ms).", "space": "O(1)."}, "pitfalls": ["Believing the timeout cancels the work — it doesn't; the loser keeps running.", "Leaking the timer (clear it after the race for tidiness).", "Timer that resolves instead of rejects (would mask failures)."], "takeaway": "Timeouts are a race against a rejecting timer — and a reminder that a settled promise can't be un-run."},
    "walkthrough": "<p><b>Goal:</b> resolve/reject with the work if it's fast enough, else reject with a timeout.</p><ol><li><b>Build a timer promise</b> that only ever rejects, after <code>ms</code>.</li><li><b>Race them.</b> <code>Promise.race</code> mirrors the first to settle — if the work wins we get its outcome; if the timer wins we get the timeout rejection.</li><li><b>Note:</b> the loser keeps running (promises can't be cancelled); for real fetches pair this with <code>AbortController</code>.</li></ol>",
    "demo": "// ---- Worked example ----\nfunction work(ms, val) { return new Promise(r => setTimeout(() => r(val), ms)); }\nconsole.log('fast (50ms) under 100ms budget:');\nwithTimeout(work(50, 'done'), 100).then(v => console.log('  =>', v), e => console.log('  =>', e.message));\nconsole.log('slow (200ms) over 100ms budget:');\nwithTimeout(work(200, 'late'), 100).then(v => console.log('  =>', v), e => console.log('  =>', e.message));",
    "tests": [
      {
        "name": "resolves when fast enough",
        "body": "return withTimeout(new Promise(r=>setTimeout(()=>r(7),10)),100).then(function(v){return v===7;});"
      },
      {
        "name": "rejects with Timeout when too slow",
        "body": "return withTimeout(new Promise(r=>setTimeout(()=>r(7),80)),20).then(function(){return false;},function(e){return e.message==='Timeout';});"
      }
    ]
  },
  {
    "id": "cancellable",
    "title": "Cancellable promise wrapper",
    "cat": "Async",
    "level": "sr",
    "fn": "makeCancellable(promise)",
    "prompt": "Wrap a promise so it can be 'cancelled'. Return <code>{ promise, cancel }</code> where the returned <code>promise</code> rejects with <code>{ isCanceled: true }</code> if <code>cancel()</code> was called before the original settled. (The original keeps running — you just ignore its result.)",
    "starter": "function makeCancellable(promise) {\n  // return { promise, cancel }\n}\n",
    "hints": ["Keep a boolean <code>hasCanceled</code> captured in a closure.", "Wrap the original in a new promise; in its handlers, check the flag.", "<code>cancel</code> just flips the flag — you can't truly stop the underlying work."],
    "solution": "function makeCancellable(promise) {\n  // A flag the wrapper checks when the inner promise settles\n  let hasCanceled = false;\n  const wrapped = new Promise((resolve, reject) => {\n    promise.then(\n      // If cancelled before settling, reject with a marker instead of resolving\n      (value) => (hasCanceled ? reject({ isCanceled: true }) : resolve(value)),\n      (error) => (hasCanceled ? reject({ isCanceled: true }) : reject(error))\n    );\n  });\n  // cancel() can't stop the work — it only ignores the result\n  return { promise: wrapped, cancel() { hasCanceled = true; } };\n}\n",
    "detailed": {"problem": "Wrap a promise so it can be 'cancelled': return <code>{ promise, cancel }</code> where the wrapped promise rejects with <code>{ isCanceled: true }</code> if <code>cancel()</code> was called before the original settled.", "intuition": "You can't truly stop a promise, but you can ignore its result. A closure flag flips on cancel; the wrapper checks it when the original settles.", "steps": ["Keep a <code>hasCanceled</code> flag in the closure.", "Wrap the original in a new promise; on settle, if cancelled, reject with <code>{isCanceled:true}</code>, else mirror the outcome.", "<code>cancel()</code> just sets the flag.", "Consumers check <code>err.isCanceled</code> and ignore those rejections."], "complexity": {"time": "O(1).", "space": "O(1)."}, "pitfalls": ["Believing the underlying work stops (it doesn't — use AbortController for real cancellation).", "Not distinguishing a cancellation from a genuine error.", "Common React use: avoid setting state after unmount via this flag."], "takeaway": "'Cancellation' here means ignoring a result — a flag in a closure, not stopping the work."},
    "walkthrough": "<p><b>Goal:</b> ignore a promise's result if we've 'cancelled' it (a common React pattern to avoid setting state after unmount).</p><ol><li><b>Closure flag.</b> <code>hasCanceled</code> lives in the closure; <code>cancel()</code> sets it true.</li><li><b>Wrap.</b> Re-emit the original's outcome through a new promise, but if cancelled, reject with <code>{isCanceled:true}</code> instead.</li><li><b>Caller convention.</b> Consumers check <code>err.isCanceled</code> and silently ignore it.</li><li><b>Reality:</b> the underlying work still completes — true cancellation needs <code>AbortController</code>.</li></ol>",
    "demo": "// ---- Worked example ----\nconst slow = new Promise(r => setTimeout(() => r('data'), 40));\nconst { promise, cancel } = makeCancellable(slow);\npromise.then(v => console.log('resolved with', v), e => console.log('rejected:', JSON.stringify(e)));\nconsole.log('cancelling before it settles...');\ncancel();\n// A non-cancelled one for contrast:\nconst c2 = makeCancellable(Promise.resolve('kept'));\nc2.promise.then(v => console.log('not cancelled =>', v));",
    "tests": [
      {
        "name": "rejects as canceled when cancelled early",
        "body": "var c=makeCancellable(new Promise(function(r){setTimeout(function(){r(1)},20)})); c.cancel(); return c.promise.then(function(){return false;},function(e){return e.isCanceled===true;});"
      },
      {
        "name": "resolves normally when not cancelled",
        "body": "var c=makeCancellable(Promise.resolve(42)); return c.promise.then(function(v){return v===42;});"
      }
    ]
  },
  {
    "id": "asyncdebounce",
    "title": "Debounce a promise-returning function",
    "cat": "Async",
    "level": "sr",
    "fn": "debounceAsync(fn, wait)",
    "prompt": "Implement <code>debounceAsync(fn, wait)</code>. Each call returns a promise. Only the LAST call within a <code>wait</code> window actually invokes <code>fn</code>; earlier pending calls resolve with that same final result. (Like debouncing a search request.)",
    "starter": "function debounceAsync(fn, wait) {\n  // your code here\n}\n",
    "hints": ["Keep a single <code>timer</code> and a list of pending <code>{resolve,reject}</code>.", "Each call clears the previous timer and schedules a new one.", "When the timer fires, call <code>fn</code> once and settle ALL pending waiters with its outcome."],
    "solution": "function debounceAsync(fn, wait) {\n  let timer = null;\n  // Hold every caller's resolve/reject until the debounced run fires\n  let pending = [];\n  return function (...args) {\n    return new Promise((resolve, reject) => {\n      // Each call gets a promise; all are settled together\n      pending.push({ resolve, reject });\n      if (timer) clearTimeout(timer);\n      timer = setTimeout(() => {\n        // Snapshot the waiters, then reset for the next burst\n        const waiters = pending;\n        pending = [];\n        timer = null;\n        // Run once after the quiet period; fan the result out to every waiter\n        Promise.resolve(fn.apply(this, args)).then(\n          (val) => waiters.forEach((w) => w.resolve(val)),\n          (err) => waiters.forEach((w) => w.reject(err))\n        );\n      }, wait);\n    });\n  };\n}\n",
    "detailed": {"problem": "Implement <code>debounceAsync(fn, wait)</code>: each call returns a promise, but only the last call in a <code>wait</code> window actually runs <code>fn</code>; earlier pending callers resolve with that same final result.", "intuition": "Like normal debounce, but you must remember every pending caller's resolve/reject and settle them all with the single eventual result.", "steps": ["Keep a <code>timer</code> and a list of pending <code>{resolve,reject}</code>.", "Each call pushes its settlers and resets the timer.", "When the timer fires, snapshot and clear the pending list, run <code>fn</code> once.", "Fan <code>fn</code>'s outcome out to every queued settler."], "complexity": {"time": "O(1) per call; one <code>fn</code> run per quiet window.", "space": "O(callers in the window)."}, "pitfalls": ["Settling only the last caller (the earlier promises hang forever).", "Not resetting the timer on each call.", "Losing args/this for the eventual call."], "takeaway": "Async debounce = debounce + a fan-out: every collapsed caller gets the one real result."},
    "walkthrough": "<p><b>Goal:</b> collapse a burst of calls into one invocation, with every caller getting the final result.</p><ol><li><b>Collect waiters.</b> Each call pushes its <code>{resolve,reject}</code> onto <code>pending</code> and returns a promise.</li><li><b>Reset the timer.</b> Clearing and rescheduling on every call means only a <code>wait</code>-long gap of silence triggers the run.</li><li><b>Run once, settle all.</b> When the timer fires, invoke <code>fn</code> a single time and fan its result out to every queued waiter.</li><li><b>Use case:</b> debounced autocomplete where each keystroke returns a promise but only the last query hits the network.</li></ol>",
    "demo": "// ---- Worked example: 3 rapid calls -> fn runs once ----\nlet calls = 0;\nconst search = debounceAsync((q) => { calls++; console.log('  fn invoked for', q); return Promise.resolve('results for ' + q); }, 30);\nsearch('a').then(r => console.log('  caller a got:', r));\nsearch('ab').then(r => console.log('  caller ab got:', r));\nsearch('abc').then(r => console.log('  caller abc got:', r));\nsetTimeout(() => console.log('=> fn called', calls, 'time(s); all callers got the final result'), 80);",
    "tests": [
      {
        "name": "only the last call invokes fn; all resolve with final",
        "body": "var n=0; var d=debounceAsync(function(x){n++; return Promise.resolve(x);},20); var ps=[d(1),d(2),d(3)]; return Promise.all(ps).then(function(r){return n===1 && __eq(r,[3,3,3]);});"
      }
    ]
  },
  {
    "id": "asyncthrottle",
    "title": "Throttle async calls (in-flight dedupe)",
    "cat": "Async",
    "level": "sr",
    "fn": "throttleInFlight(fn)",
    "prompt": "Implement <code>throttleInFlight(fn)</code>. While a call to <code>fn</code> is still pending, any further calls return the SAME in-flight promise instead of calling <code>fn</code> again. Once it settles, the next call starts fresh. (Dedupes concurrent identical requests.)",
    "starter": "function throttleInFlight(fn) {\n  // your code here\n}\n",
    "hints": ["Keep a single <code>current</code> promise reference.", "If <code>current</code> exists, return it; otherwise start one.", "Clear <code>current</code> in a <code>finally</code> so the next call can start fresh."],
    "solution": "function throttleInFlight(fn) {\n  let current = null;\n  return function (...args) {\n    // A call already in flight → hand back that same promise\n    if (current) return current;\n    // Start one run; clear the slot once it settles\n    current = Promise.resolve(fn.apply(this, args)).finally(() => {\n      current = null;\n    });\n    return current;\n  };\n}\n",
    "detailed": {"problem": "Implement <code>throttleInFlight(fn)</code>: while a call to <code>fn</code> is pending, further calls return the SAME in-flight promise; once it settles, the next call starts fresh.", "intuition": "Dedupe concurrent identical work by caching the in-flight promise in a single slot, cleared when it settles.", "steps": ["Keep a <code>current</code> promise reference (or null).", "If <code>current</code> exists, return it directly — no second <code>fn</code> call.", "Otherwise start <code>fn</code>, store the promise, and attach a <code>finally</code> that clears <code>current</code>.", "After it settles, the next call re-runs <code>fn</code> with fresh data."], "complexity": {"time": "O(1).", "space": "O(1)."}, "pitfalls": ["Not clearing <code>current</code> on settle (永远 returns stale result).", "Clearing in <code>then</code> only, missing the rejection path — use <code>finally</code>.", "Confusing this with time-based throttle (this is in-flight dedupe)."], "takeaway": "In-flight dedupe = one shared promise slot, cleared on settle — great for 'many components, one config fetch'."},
    "walkthrough": "<p><b>Goal:</b> if the same expensive async call is requested many times before it finishes, do the work once and share the result.</p><ol><li><b>Single slot.</b> <code>current</code> holds the in-flight promise (or null).</li><li><b>Reuse while pending.</b> If <code>current</code> is set, return it directly — no second call to <code>fn</code>.</li><li><b>Reset on settle.</b> A <code>finally</code> clears <code>current</code> so a later call re-runs <code>fn</code> with fresh data.</li><li><b>Use case:</b> many components requesting the same config on mount → one network call.</li></ol>",
    "demo": "// ---- Worked example: 3 concurrent calls -> fn runs once ----\nlet calls = 0;\nconst load = throttleInFlight(() => { calls++; console.log('  fn started'); return new Promise(r => setTimeout(() => r('config'), 30)); });\nPromise.all([load(), load(), load()]).then(results => {\n  console.log('  all callers got:', results);\n  console.log('=> fn ran', calls, 'time(s) while in flight');\n  return load(); // after settle -> runs again\n}).then(() => console.log('=> after settle, total fn runs:', calls));",
    "tests": [
      {
        "name": "shares the in-flight promise",
        "body": "var n=0; var t=throttleInFlight(function(){n++; return new Promise(function(r){setTimeout(function(){r('x')},20)});}); var a=t(),b=t(); return Promise.all([a,b]).then(function(){return n===1 && a===b;});"
      },
      {
        "name": "runs again after settling",
        "body": "var n=0; var t=throttleInFlight(function(){n++; return Promise.resolve(1);}); return t().then(function(){return t();}).then(function(){return n===2;});"
      }
    ]
  },
  {
    "id": "promisereduce",
    "title": "Reduce with async reducer",
    "cat": "Async",
    "level": "sr",
    "fn": "asyncReduce(items, reducer, initial)",
    "prompt": "Implement <code>asyncReduce(items, reducer, initial)</code> where <code>reducer(acc, item)</code> returns a promise. Apply it sequentially, threading the resolved accumulator into the next call. Resolve with the final accumulator.",
    "starter": "function asyncReduce(items, reducer, initial) {\n  // your code here\n}\n",
    "hints": ["Chain with <code>Array.prototype.reduce</code> over promises.", "Seed the reduce with <code>Promise.resolve(initial)</code>.", "Each step: <code>acc.then(a =&gt; reducer(a, item))</code>."],
    "solution": "function asyncReduce(items, reducer, initial) {\n  return items.reduce(\n    // Chain so each reducer step runs after the previous resolves (sequential)\n    (accPromise, item) => accPromise.then((acc) => reducer(acc, item)),\n    Promise.resolve(initial)\n  );\n}\n",
    "detailed": {"problem": "Implement <code>asyncReduce(items, reducer, initial)</code> where <code>reducer(acc, item)</code> returns a promise; apply it sequentially, threading the resolved accumulator forward.", "intuition": "Fold the items into a promise chain: each step waits for the previous accumulator to resolve before reducing the next item.", "steps": ["Seed with <code>Promise.resolve(initial)</code>.", "<code>reduce</code> over items: <code>accPromise.then(acc => reducer(acc, item))</code>.", "Each step is sequential by construction.", "Return the final promise resolving to the accumulator."], "complexity": {"time": "Sum of reducer durations (sequential).", "space": "O(1) beyond the chain."}, "pitfalls": ["Running reducers in parallel (breaks the data dependency).", "Not seeding with a resolved promise.", "Assuming the reducer is sync."], "takeaway": "Async reduce threads a value through a sequential promise chain — the async analogue of normal reduce."},
    "walkthrough": "<p><b>Goal:</b> a <code>reduce</code> where each step is async and must finish before the next begins.</p><ol><li><b>Seed with a resolved promise</b> carrying the initial accumulator.</li><li><b>Fold into a chain.</b> Each <code>reduce</code> step appends <code>.then(acc =&gt; reducer(acc, item))</code>, so step N+1 only starts after step N's promise resolves.</li><li><b>Result.</b> The final promise resolves to the fully-threaded accumulator.</li><li><b>Sequential by construction</b> — perfect when each step depends on the previous total.</li></ol>",
    "demo": "// ---- Worked example: async running sum ----\nconst addAsync = (acc, n) => new Promise(r => setTimeout(() => { console.log(`  ${acc} + ${n} = ${acc+n}`); r(acc + n); }, 15));\nasyncReduce([1,2,3,4], addAsync, 0).then(total => console.log('=> total =', total)); // 10",
    "tests": [
      {
        "name": "threads the accumulator sequentially",
        "body": "return asyncReduce([1,2,3,4],function(a,b){return Promise.resolve(a+b);},0).then(function(v){return v===10;});"
      },
      {
        "name": "respects order",
        "body": "return asyncReduce(['a','b','c'],function(a,b){return Promise.resolve(a+b);},'').then(function(v){return v==='abc';});"
      }
    ]
  },
  {
    "id": "asyncmemoize",
    "title": "Memoize an async function",
    "cat": "Async",
    "level": "sr",
    "fn": "memoizeAsync(fn)",
    "prompt": "Implement <code>memoizeAsync(fn)</code> that caches results by the first argument. A second call with the same key returns the cached promise (so <code>fn</code> runs once per key). If the cached promise rejects, evict it so a later call can retry.",
    "starter": "function memoizeAsync(fn) {\n  // your code here\n}\n",
    "hints": ["Use a <code>Map</code> from key -&gt; promise.", "Return the cached promise on a hit.", "On rejection, delete the key so the next call retries."],
    "solution": "function memoizeAsync(fn) {\n  const cache = new Map();\n  return function (key, ...rest) {\n    // Return the cached promise — dedupes concurrent calls for the same key\n    if (cache.has(key)) return cache.get(key);\n    // Cache the promise immediately so parallel callers share it\n    const p = Promise.resolve(fn.call(this, key, ...rest)).catch((err) => {\n      // On failure, evict the key so a later call can retry\n      cache.delete(key);\n      throw err;\n    });\n    cache.set(key, p);\n    return p;\n  };\n}\n",
    "detailed": {"problem": "Implement <code>memoizeAsync(fn)</code> caching by the first argument so <code>fn</code> runs once per key; if the cached promise rejects, evict it so a later call can retry.", "intuition": "Cache the promise (not the value) so concurrent calls for the same key share one in-flight request. Evict on rejection so failures don't get cached forever.", "steps": ["Keep a <code>Map</code> of key → promise.", "On a hit, return the cached promise immediately.", "On a miss, call <code>fn</code>, attach a <code>.catch</code> that deletes the key (so errors are retryable), and store the promise.", "Return the (possibly shared) promise."], "complexity": {"time": "O(1) lookup; first call costs <code>fn</code>.", "space": "O(distinct keys)."}, "pitfalls": ["Caching values instead of promises (concurrent callers re-trigger <code>fn</code>).", "Caching rejected promises permanently (no retry).", "Unbounded growth — a real loader may need eviction."], "takeaway": "Cache the promise to dedupe in-flight calls; evict on failure so errors stay retryable."},
    "walkthrough": "<p><b>Goal:</b> avoid repeating an expensive async call for the same input, but don't cache failures forever.</p><ol><li><b>Cache promises, not values.</b> Storing the promise means concurrent calls for the same key share one in-flight request.</li><li><b>Hit path.</b> If the key exists, return the stored promise immediately.</li><li><b>Miss path.</b> Call <code>fn</code>, wrap with <code>.catch</code> that <em>evicts</em> the key on failure (so errors are retryable), and store it.</li><li><b>Use case:</b> per-id data loaders, config fetchers.</li></ol>",
    "demo": "// ---- Worked example: fn runs once per key ----\nlet calls = 0;\nconst getUser = memoizeAsync((id) => { calls++; console.log('  fetching', id); return Promise.resolve({ id, name: 'User' + id }); });\ngetUser(1).then(u => console.log('  =>', JSON.stringify(u)));\ngetUser(1).then(u => console.log('  => (cached)', JSON.stringify(u)));\ngetUser(2).then(u => console.log('  =>', JSON.stringify(u)));\nsetTimeout(() => console.log('=> fn called', calls, 'times for 2 distinct keys'), 30);",
    "tests": [
      {
        "name": "calls fn once per key",
        "body": "var n=0; var m=memoizeAsync(function(k){n++; return Promise.resolve(k*2);}); return Promise.all([m(3),m(3),m(4)]).then(function(r){return __eq(r,[6,6,8]) && n===2;});"
      },
      {
        "name": "evicts on rejection so retry works",
        "body": "var n=0; var m=memoizeAsync(function(k){n++; return n===1?Promise.reject('e'):Promise.resolve('ok');}); return m('a').catch(function(){return m('a');}).then(function(v){return v==='ok' && n===2;});"
      }
    ]
  },
  {
    "id": "parallelresults",
    "title": "Parallel with settled results map",
    "cat": "Async",
    "level": "core",
    "fn": "parallelSettled(tasksObj)",
    "prompt": "Given an object <code>{ key: () =&gt; Promise }</code>, run all tasks in parallel and resolve with <code>{ key: { ok, value? , error? } }</code> — never rejecting. (An object-shaped <code>allSettled</code>.)",
    "starter": "function parallelSettled(tasksObj) {\n  // your code here\n}\n",
    "hints": ["Get the keys, map each to a promise that can't reject.", "Wrap each result as <code>{ok:true,value}</code> or <code>{ok:false,error}</code>.", "Reassemble into an object keyed by the original keys."],
    "solution": "function parallelSettled(tasksObj) {\n  const keys = Object.keys(tasksObj);\n  return Promise.all(\n    keys.map((k) =>\n      // Run every task in parallel, capturing success or failure per key\n      Promise.resolve(tasksObj[k]()).then(\n        // Never reject — record {ok:true,value} or {ok:false,error}\n        (value) => ({ ok: true, value }),\n        (error) => ({ ok: false, error })\n      )\n    )\n  ).then((settled) => {\n    const out = {};\n    // Re-key the settled results back to their original names\n    keys.forEach((k, i) => { out[k] = settled[i]; });\n    return out;\n  });\n}\n",
    "detailed": {"problem": "Given <code>{ key: () => Promise }</code>, run all tasks in parallel and resolve with <code>{ key: { ok, value? , error? } }</code>, never rejecting.", "intuition": "It's an object-shaped <code>allSettled</code>: wrap each task so it can't reject, run them concurrently, then re-key the results.", "steps": ["Capture <code>Object.keys</code> so results can be re-keyed afterward.", "Map each key's task to a promise that resolves to <code>{ok:true,value}</code> or <code>{ok:false,error}</code>.", "<code>Promise.all</code> the wrapped (always-fulfilling) promises.", "Zip the settled array back onto the original keys into an output object."], "complexity": {"time": "Bounded by the slowest task.", "space": "O(n)."}, "pitfalls": ["Letting one task's rejection sink the whole batch (catch-and-wrap each).", "Losing the key→result mapping.", "Calling the task functions twice."], "takeaway": "Re-keying a wrapped <code>Promise.all</code> gives you partial-failure-tolerant parallel fetches keyed by name."},
    "walkthrough": "<p><b>Goal:</b> run a named set of tasks concurrently and report each outcome without failing the whole batch.</p><ol><li><b>Keys first.</b> Capture <code>Object.keys</code> so we can re-key results after.</li><li><b>Never-reject mapping.</b> Each task is wrapped so success → <code>{ok:true,value}</code> and failure → <code>{ok:false,error}</code>.</li><li><b>Parallel.</b> <code>Promise.all</code> over the wrapped (always-fulfilling) promises runs everything at once and can't reject.</li><li><b>Re-key.</b> Zip the settled array back onto the original keys.</li></ol>",
    "demo": "// ---- Worked example ----\nparallelSettled({\n  user: () => Promise.resolve({ id: 1 }),\n  posts: () => Promise.reject(new Error('500')),\n  prefs: () => new Promise(r => setTimeout(() => r({ theme: 'dark' }), 20)),\n}).then(res => {\n  console.log('user :', JSON.stringify(res.user));\n  console.log('posts:', res.posts.ok ? res.posts.value : 'FAILED: ' + res.posts.error.message);\n  console.log('prefs:', JSON.stringify(res.prefs));\n});",
    "tests": [
      {
        "name": "reports ok and error per key",
        "body": "return parallelSettled({a:function(){return Promise.resolve(1)},b:function(){return Promise.reject('x')}}).then(function(r){return r.a.ok===true && r.a.value===1 && r.b.ok===false && r.b.error==='x';});"
      }
    ]
  },
  {
    "id": "asyncfilter",
    "title": "Async filter (parallel predicate)",
    "cat": "Async",
    "level": "core",
    "fn": "asyncFilter(items, predicate)",
    "prompt": "Implement <code>asyncFilter(items, predicate)</code> where <code>predicate(item)</code> returns a promise of a boolean. Evaluate predicates in parallel and resolve with the items whose predicate resolved truthy, in original order.",
    "starter": "function asyncFilter(items, predicate) {\n  // your code here\n}\n",
    "hints": ["Run all predicates with <code>Promise.all(items.map(predicate))</code>.", "You get a boolean array aligned to <code>items</code>.", "Filter the original items by that boolean array's index."],
    "solution": "function asyncFilter(items, predicate) {\n  // Run all predicates in parallel, collecting boolean flags\n  return Promise.all(items.map((item) => predicate(item))).then((flags) =>\n    // Keep items whose predicate resolved truthy (order preserved)\n    items.filter((_, i) => flags[i])\n  );\n}\n",
    "detailed": {"problem": "Implement <code>asyncFilter(items, predicate)</code> where the predicate returns a promise of a boolean; keep items whose predicate resolves truthy, in original order, evaluating predicates concurrently.", "intuition": "Evaluate all predicates in parallel into a boolean array aligned by index, then filter the original items by that array.", "steps": ["<code>Promise.all(items.map(predicate))</code> → a boolean array in the same order.", "Filter the original items: keep <code>items[i]</code> where <code>flags[i]</code> is truthy.", "Return the kept items."], "complexity": {"time": "Bounded by the slowest predicate (parallel).", "space": "O(n)."}, "pitfalls": ["Awaiting predicates in a loop (serial, slow).", "Filtering by the predicate result instead of indexing back into items.", "Order scrambling if you don't keep the flags aligned to indices."], "takeaway": "Map to a parallel boolean array, then filter by index — the async twin of a normal filter."},
    "walkthrough": "<p><b>Goal:</b> filter an array using an async predicate, keeping order, running predicates concurrently.</p><ol><li><b>Evaluate in parallel.</b> <code>Promise.all(items.map(predicate))</code> resolves to a boolean array aligned by index.</li><li><b>Filter by index.</b> <code>items.filter((_, i) =&gt; flags[i])</code> keeps items whose predicate was truthy.</li><li><b>Order preserved</b> because filtering walks the original array left to right.</li></ol>",
    "demo": "// ---- Worked example: keep even numbers via async check ----\nconst isEvenAsync = (n) => new Promise(r => setTimeout(() => { const e = n % 2 === 0; console.log(`  ${n} even? ${e}`); r(e); }, 10));\nasyncFilter([1,2,3,4,5,6], isEvenAsync).then(kept => console.log('=> kept:', kept)); // [2,4,6]",
    "tests": [
      {
        "name": "keeps items with truthy predicate, in order",
        "body": "return asyncFilter([1,2,3,4,5,6],function(n){return Promise.resolve(n%2===0);}).then(function(r){return __eq(r,[2,4,6]);});"
      }
    ]
  },
  {
    "id": "waterfall",
    "title": "Waterfall: pipe value through async steps",
    "cat": "Async",
    "level": "core",
    "fn": "waterfall(steps, input)",
    "prompt": "Implement <code>waterfall(steps, input)</code>. Run async <code>steps</code> in sequence, feeding each step's resolved output as the next step's input. Resolve with the final output.",
    "starter": "function waterfall(steps, input) {\n  // your code here\n}\n",
    "hints": ["Reduce over the steps, chaining promises.", "Seed with <code>Promise.resolve(input)</code>.", "Each step: <code>acc.then(step)</code> — the resolved value flows in."],
    "solution": "function waterfall(steps, input) {\n  return steps.reduce(\n    // Chain steps so each receives the previous step's result\n    (acc, step) => acc.then((value) => step(value)),\n    Promise.resolve(input)\n  );\n}\n",
    "detailed": {"problem": "Implement <code>waterfall(steps, input)</code>: run async steps in sequence, feeding each step's resolved output into the next.", "intuition": "It's an async reduce: seed with the input, then thread the value through each step with <code>.then</code>.", "steps": ["Seed an accumulator promise with <code>Promise.resolve(input)</code>.", "<code>reduce</code> over steps: <code>acc.then(value => step(value))</code>.", "Each step starts only after the previous resolves (sequential).", "Return the final promise."], "complexity": {"time": "Sum of step durations (sequential).", "space": "O(1) beyond the chain."}, "pitfalls": ["Starting steps in parallel (loses the data dependency).", "Not returning the chained promise.", "Assuming steps are sync (they return promises here)."], "takeaway": "Waterfall is the async version of <code>pipe</code> — reduce over steps, threading the resolved value forward."},
    "walkthrough": "<p><b>Goal:</b> a pipeline where each async step transforms the previous step's output.</p><ol><li><b>Seed.</b> Start from <code>Promise.resolve(input)</code>.</li><li><b>Chain transforms.</b> Each <code>reduce</code> step appends <code>.then(value =&gt; step(value))</code>, threading the output forward.</li><li><b>Sequential.</b> A step can't begin until the previous resolves — exactly waterfall semantics.</li><li><b>Use case:</b> fetch → parse → validate → save pipelines.</li></ol>",
    "demo": "// ---- Worked example: 2 -> double -> +1 -> square ----\nconst double = (x) => Promise.resolve(x * 2);\nconst inc = (x) => new Promise(r => setTimeout(() => r(x + 1), 10));\nconst square = (x) => Promise.resolve(x * x);\nwaterfall([double, inc, square], 2).then(out => console.log('=> 2 ->', out)); // ((2*2)+1)^2 = 25",
    "tests": [
      {
        "name": "pipes output to next input",
        "body": "return waterfall([function(x){return Promise.resolve(x*2)},function(x){return Promise.resolve(x+1)},function(x){return Promise.resolve(x*x)}],2).then(function(v){return v===25;});"
      }
    ]
  },
  {
    "id": "promiseallpolyorder",
    "title": "Promise.all preserving order",
    "cat": "Async",
    "level": "core",
    "fn": "myAll(promises)",
    "prompt": "Implement <code>myAll(promises)</code> — the polyfill for <code>Promise.all</code>. Resolve with an array of results in INPUT order (even though they settle out of order); reject as soon as any input rejects. An empty input resolves with <code>[]</code>.",
    "starter": "function myAll(promises) {\n  // your code here\n}\n",
    "hints": ["Pre-size a results array; track a completed counter.", "Write each result to <code>results[i]</code> so order is by index, not completion.", "Resolve only when the counter equals the length; reject on first error."],
    "solution": "function myAll(promises) {\n  const list = Array.from(promises);\n  return new Promise((resolve, reject) => {\n    // Fixed-size array keeps results in input order, not settle order\n    const results = new Array(list.length);\n    let done = 0;\n    if (list.length === 0) return resolve(results);\n    list.forEach((p, i) => {\n      // Coerce non-promises; the reject handler fails fast on the first rejection\n      Promise.resolve(p).then((value) => {\n        // Store each value at its original index\n        results[i] = value;\n        done++;\n        // Resolve only once every promise has fulfilled\n        if (done === list.length) resolve(results);\n      }, reject);\n    });\n  });\n}\n",
    "detailed": {"problem": "Implement <code>myAll(promises)</code> — <code>Promise.all</code> that resolves with results in <em>input</em> order despite out-of-order settlement, rejecting on the first failure; empty input resolves with <code>[]</code>.", "intuition": "Identical to the <code>promiseall</code> polyfill — the emphasis here is the ordering guarantee: write each result to <code>results[i]</code> so completion order never affects output order.", "steps": ["Pre-size <code>results</code>; keep a <code>done</code> counter; handle empty input by resolving with <code>[]</code>.", "For each promise, on fulfilment set <code>results[i] = value</code> and increment <code>done</code>.", "Resolve when <code>done === length</code>.", "Forward <code>reject</code> directly so the first rejection short-circuits."], "complexity": {"time": "Bounded by the slowest promise.", "space": "O(n)."}, "pitfalls": ["Using <code>push</code> (completion order) instead of indexed assignment.", "Resolving early before all complete.", "Missing the empty-array base case."], "takeaway": "Out-of-order settlement + in-order results = always write by index, never push."},
    "walkthrough": "<p><b>Goal:</b> reimplement <code>Promise.all</code> — concurrent, order-preserving, fail-fast.</p><ol><li><b>Pre-size results</b> and track a <code>done</code> count.</li><li><b>Empty short-circuit.</b> Resolve with <code>[]</code> immediately when there are no inputs.</li><li><b>Index, don't push.</b> Write <code>results[i] = value</code> so completion order doesn't scramble the output.</li><li><b>Resolve on completion / reject on first error.</b> When <code>done</code> hits the length, resolve; pass <code>reject</code> straight through so the first rejection wins.</li></ol>",
    "demo": "// ---- Worked example: out-of-order settle, in-order result ----\nconst p = (ms, v) => new Promise(r => setTimeout(() => { console.log(`  settled ${v} after ${ms}ms`); r(v); }, ms));\nmyAll([p(50,'a'), p(10,'b'), p(30,'c')]).then(res => console.log('=> result (input order):', res)); // ['a','b','c']",
    "tests": [
      {
        "name": "resolves in input order",
        "body": "return myAll([new Promise(function(r){setTimeout(function(){r('a')},30)}),Promise.resolve('b')]).then(function(r){return __eq(r,['a','b']);});"
      },
      {
        "name": "rejects on first rejection",
        "body": "return myAll([Promise.resolve(1),Promise.reject('e')]).then(function(){return false;},function(e){return e==='e';});"
      },
      {
        "name": "empty resolves to []",
        "body": "return myAll([]).then(function(r){return __eq(r,[]);});"
      }
    ]
  },
  {
    "id": "polluntil",
    "title": "Poll until condition met",
    "cat": "Async",
    "level": "sr",
    "fn": "poll(fn, isDone, intervalMs, timeoutMs)",
    "prompt": "Implement <code>poll(fn, isDone, intervalMs, timeoutMs)</code>. Repeatedly call async <code>fn()</code> every <code>intervalMs</code> until <code>isDone(result)</code> is truthy, then resolve with that result. If <code>timeoutMs</code> elapses first, reject with <code>Error('Timed out')</code>.",
    "starter": "function poll(fn, isDone, intervalMs, timeoutMs) {\n  // your code here\n}\n",
    "hints": ["Track a start time; compute deadline = start + timeoutMs.", "Use an async loop: await fn(); if isDone, resolve; else sleep intervalMs.", "Before each attempt, check whether the deadline passed and reject."],
    "solution": "function poll(fn, isDone, intervalMs, timeoutMs) {\n  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));\n  const deadline = Date.now() + timeoutMs;\n  return (async function loop() {\n    while (true) {\n      const result = await fn();\n      // Stop as soon as the condition is met\n      if (isDone(result)) return result;\n      // Give up if the next wait would blow the timeout\n      if (Date.now() + intervalMs > deadline) throw new Error('Timed out');\n      await sleep(intervalMs);\n    }\n  })();\n}\n",
    "detailed": {"problem": "Implement <code>poll(fn, isDone, intervalMs, timeoutMs)</code>: repeatedly call async <code>fn</code> every interval until <code>isDone(result)</code> is truthy (resolve with it), or reject with a timeout if <code>timeoutMs</code> elapses first.", "intuition": "An async loop with a deadline: await <code>fn</code>, check the condition, and if not met sleep an interval — but bail with a timeout if the next wait would exceed the deadline.", "steps": ["Compute <code>deadline = Date.now() + timeoutMs</code>.", "Loop: <code>result = await fn()</code>; if <code>isDone(result)</code>, resolve with it.", "If sleeping another interval would pass the deadline, reject with a timeout.", "Otherwise <code>await sleep(intervalMs)</code> and repeat."], "complexity": {"time": "Up to timeoutMs / intervalMs iterations.", "space": "O(1)."}, "pitfalls": ["Checking the deadline after sleeping instead of before (overshoots the timeout).", "Polling too aggressively (no interval) — hammering the server.", "Not surfacing a clear timeout error."], "takeaway": "Polling is an async loop bounded by a deadline — check the budget before each wait, not after."},
    "walkthrough": "<p><b>Goal:</b> keep checking an async source until a condition holds or we run out of time (e.g. poll a job status endpoint).</p><ol><li><b>Compute a deadline</b> up front from <code>timeoutMs</code>.</li><li><b>Async loop.</b> <code>await fn()</code>, and if <code>isDone(result)</code> resolve with it.</li><li><b>Timeout guard.</b> If sleeping another interval would pass the deadline, reject with a timeout.</li><li><b>Wait and repeat.</b> Otherwise <code>await sleep(intervalMs)</code> and loop.</li></ol>",
    "demo": "// ---- Worked example: job 'completes' on the 3rd poll ----\nlet status = 0;\nconst checkJob = () => { status++; console.log('  poll #' + status, status >= 3 ? '-> done' : '-> pending'); return Promise.resolve(status >= 3 ? 'COMPLETE' : 'PENDING'); };\npoll(checkJob, (r) => r === 'COMPLETE', 15, 500).then(r => console.log('=> resolved with', r), e => console.log('=> ', e.message));",
    "tests": [
      {
        "name": "resolves once condition is met",
        "body": "var n=0; return poll(function(){n++; return Promise.resolve(n);},function(v){return v>=3;},5,500).then(function(v){return v===3;});"
      },
      {
        "name": "rejects on timeout",
        "body": "return poll(function(){return Promise.resolve(0);},function(v){return v===99;},10,25).then(function(){return false;},function(e){return e.message==='Timed out';});"
      }
    ]
  },
  {
    "id": "batchcalls",
    "title": "Auto-batch async calls (DataLoader-style)",
    "cat": "Async",
    "level": "hard",
    "fn": "createBatcher(batchFn)",
    "prompt": "Implement <code>createBatcher(batchFn)</code> returning a <code>load(key)</code> function. Calls to <code>load</code> within the same tick are collected; on the next microtask, <code>batchFn(keys)</code> is called ONCE with all keys and must resolve to an array of values in key order. Each <code>load</code> promise resolves with its own value. (This is the core of Facebook's DataLoader.)",
    "starter": "function createBatcher(batchFn) {\n  // return load(key)\n}\n",
    "hints": ["Buffer <code>{key, resolve, reject}</code> entries; schedule a flush with <code>queueMicrotask</code> (or <code>Promise.resolve().then</code>) on the first queued key.", "On flush, call <code>batchFn(keys)</code> once, then distribute <code>values[i]</code> to entry <code>i</code>.", "Reset the buffer and the scheduled flag after flushing."],
    "solution": "function createBatcher(batchFn) {\n  let queue = [];\n  // Ensures only one flush is queued per tick\n  let scheduled = false;\n  function flush() {\n    // Take everything queued this tick and reset\n    const batch = queue;\n    queue = [];\n    scheduled = false;\n    const keys = batch.map((e) => e.key);\n    Promise.resolve(batchFn(keys)).then(\n      (values) => batch.forEach((e, i) => e.resolve(values[i])),\n      (err) => batch.forEach((e) => e.reject(err))\n    );\n  }\n  return function load(key) {\n    return new Promise((resolve, reject) => {\n      // Each load is queued and resolved when the batch returns\n      queue.push({ key, resolve, reject });\n      if (!scheduled) {\n        scheduled = true;\n        // Defer to a microtask so synchronous loads in the same tick batch together\n    queueMicrotask(flush);\n      }\n    });\n  };\n}\n",
    "detailed": {"problem": "Implement <code>createBatcher(batchFn)</code> returning <code>load(key)</code>: calls within the same tick are collected; on the next microtask, <code>batchFn(keys)</code> is called once with all keys and must resolve to values in key order. This is the core of Facebook's DataLoader.", "intuition": "Buffer load requests synchronously, then schedule a single flush on the microtask queue. Because all synchronous <code>load</code> calls in the current tick run before the microtask, they all join one batch — killing N+1 query storms.", "steps": ["Buffer each <code>load</code> as <code>{key, resolve, reject}</code> and return a promise.", "On the first queued key, schedule <code>flush</code> via <code>queueMicrotask</code>.", "<code>flush</code> snapshots the queue, resets state, and calls <code>batchFn(keys)</code> once.", "Distribute results by index: <code>batch[i].resolve(values[i])</code> (reject all on batch failure)."], "complexity": {"time": "O(b) per batch; one <code>batchFn</code> call per tick.", "space": "O(b) for the current batch."}, "pitfalls": ["Using <code>setTimeout</code> instead of a microtask (adds latency, may split batches).", "Not resetting the queue/scheduled flag before the async call (next tick's loads leak in).", "Mis-aligning returned values to keys."], "takeaway": "Microtask batching collects a whole tick's loads into one call — the elegant fix for N+1 fetching."},
    "walkthrough": "<p><b>Goal:</b> coalesce many <code>load(key)</code> calls made in the same tick into a single <code>batchFn(keys)</code> call — the DataLoader pattern that kills N+1 query storms.</p><ol><li><b>Buffer per tick.</b> Each <code>load</code> pushes <code>{key,resolve,reject}</code> and returns a promise.</li><li><b>Schedule one flush.</b> On the first queued key, schedule <code>flush</code> as a microtask so all synchronous <code>load</code> calls in this tick join the same batch.</li><li><b>Batch once.</b> <code>flush</code> snapshots the queue, resets state, and calls <code>batchFn(keys)</code> a single time.</li><li><b>Distribute by index.</b> <code>batchFn</code> returns values in key order; hand <code>values[i]</code> to entry <code>i</code>.</li></ol><p><b>Why microtask?</b> It runs after the current synchronous code (so the whole tick's loads are collected) but before timers — minimal latency.</p>",
    "demo": "// ---- Worked example: 3 loads -> ONE batch call ----\nlet batchCalls = 0;\nconst loadUser = createBatcher((keys) => {\n  batchCalls++;\n  console.log('  batchFn called with keys:', keys);\n  return Promise.resolve(keys.map((k) => 'User#' + k));\n});\nPromise.all([loadUser(1), loadUser(2), loadUser(3)]).then((users) => {\n  console.log('  resolved:', users);\n  console.log('=> batchFn invoked', batchCalls, 'time(s) for 3 loads');\n});",
    "tests": [
      {
        "name": "batches same-tick loads into one call",
        "body": "var n=0; var load=createBatcher(function(keys){n++; return Promise.resolve(keys.map(function(k){return k*10;}));}); return Promise.all([load(1),load(2),load(3)]).then(function(r){return __eq(r,[10,20,30]) && n===1;});"
      },
      {
        "name": "separate ticks form separate batches",
        "body": "var n=0; var load=createBatcher(function(keys){n++; return Promise.resolve(keys);}); return load('a').then(function(){return load('b');}).then(function(){return n===2;});"
      }
    ]
  },
  {
    "id": "lengthoflongestsubstring",
    "title": "Longest Substring Without Repeating",
    "cat": "DSA · Strings",
    "level": "sr",
    "fn": "lengthOfLongestSubstring(s)",
    "prompt": "Given a string <code>s</code>, return the length of the longest substring without repeating characters.",
    "starter": "function lengthOfLongestSubstring(s) {\n  // your code here\n}\n",
    "hints": ["Use a sliding window with two pointers (left, right).", "Track the last seen index of each character in a map.", "When you hit a repeat inside the window, move <code>left</code> past the previous occurrence."],
    "solution": "function lengthOfLongestSubstring(s) {\n  // Last index each character was seen at\n  const lastSeen = new Map();\n  let left = 0;\n  let best = 0;\n  for (let right = 0; right < s.length; right++) {\n    const ch = s[right];\n    // A repeat inside the window → jump left past the previous occurrence\n    if (lastSeen.has(ch) && lastSeen.get(ch) >= left) {\n      left = lastSeen.get(ch) + 1;\n    }\n    lastSeen.set(ch, right);\n    // Track the widest valid window (sliding window)\n    best = Math.max(best, right - left + 1);\n  }\n  return best;\n}\n",
    "walkthrough": "<p>Slide a window <code>[left, right]</code> across the string, expanding <code>right</code> and contracting <code>left</code> only when a repeat appears.</p><ol><li>Keep a map of each character's last index.</li><li>For each <code>right</code>, if the current char was seen at or after <code>left</code>, jump <code>left</code> to one past its previous index.</li><li>Record the char's new index and update the best window length.</li></ol>",
    "demo": "// ---- Worked example ----\n['abcabcbb','bbbbb','pwwkew',''].forEach(function(s){\n  console.log(JSON.stringify(s), '->', lengthOfLongestSubstring(s));\n});\n// abcabcbb->3 (abc), bbbbb->1, pwwkew->3 (wke), ''->0",
    "detailed": {"problem": "Find the length of the longest run of characters in <code>s</code> with no duplicates inside it.", "intuition": "A growing window is valid as long as it has no repeats. When a repeat enters, shrink from the left just enough to drop the earlier copy — a classic sliding window with a 'last seen index' map gives O(n).", "steps": ["Maintain a window <code>[left, right]</code> and a map char→lastIndex.", "Advance <code>right</code> over every character.", "If the char was seen at index ≥ <code>left</code>, move <code>left</code> to <code>lastIndex + 1</code> (drop the duplicate).", "Update the char's last index and track the max window size <code>right - left + 1</code>."], "complexity": {"time": "O(n) — each character is visited once.", "space": "O(k) for the character map (k = alphabet size)."}, "pitfalls": ["Resetting <code>left</code> to <code>lastIndex+1</code> even when that index is <em>behind</em> the window — guard with <code>>= left</code>.", "Recomputing the window by re-scanning (turns it O(n²)).", "Off-by-one in the window length."], "takeaway": "Sliding window + last-seen map is the template for 'longest/shortest substring with a constraint'."},
    "tests": [
      {
        "name": "abcabcbb -> 3",
        "body": "return lengthOfLongestSubstring('abcabcbb')===3;"
      },
      {
        "name": "bbbbb -> 1",
        "body": "return lengthOfLongestSubstring('bbbbb')===1;"
      },
      {
        "name": "pwwkew -> 3",
        "body": "return lengthOfLongestSubstring('pwwkew')===3;"
      },
      {
        "name": "empty -> 0",
        "body": "return lengthOfLongestSubstring('')===0;"
      },
      {
        "name": "abba -> 2",
        "body": "return lengthOfLongestSubstring('abba')===2;"
      }
    ]
  },
  {
    "id": "maxsubarraysizek",
    "title": "Max Sum Subarray of Size K",
    "cat": "DSA · Arrays",
    "level": "core",
    "fn": "maxSumSubarray(nums, k)",
    "prompt": "Given an array of numbers <code>nums</code> and an integer <code>k</code>, return the maximum sum of any contiguous subarray of length <code>k</code>. Return 0 if the array is shorter than <code>k</code>.",
    "starter": "function maxSumSubarray(nums, k) {\n  // your code here\n}\n",
    "hints": ["Compute the sum of the first window of size k.", "Slide the window: add the entering element, subtract the leaving one.", "Track the maximum window sum."],
    "solution": "function maxSumSubarray(nums, k) {\n  if (nums.length < k || k <= 0) return 0;\n  let windowSum = 0;\n  // Sum the first window of size k\n  for (let i = 0; i < k; i++) windowSum += nums[i];\n  let best = windowSum;\n  for (let i = k; i < nums.length; i++) {\n    // Slide: add the entering element, drop the leaving one — O(n)\n    windowSum += nums[i] - nums[i - k];\n    best = Math.max(best, windowSum);\n  }\n  return best;\n}\n",
    "walkthrough": "<p>Instead of summing every window from scratch (O(n·k)), reuse the previous sum: slide by adding the new element and removing the one that fell out.</p><ol><li>Sum the first <code>k</code> elements as the initial window.</li><li>For each step, <code>windowSum += nums[i] - nums[i-k]</code>.</li><li>Track the best sum seen.</li></ol>",
    "demo": "// ---- Worked example ----\nconsole.log(maxSumSubarray([2,1,5,1,3,2], 3)); // 9 (5+1+3)\nconsole.log(maxSumSubarray([2,3,4,1,5], 2));   // 7 (3+4)\nconsole.log(maxSumSubarray([1,2], 3));          // 0 (too short)",
    "detailed": {"problem": "Find the largest sum among all contiguous length-<code>k</code> windows.", "intuition": "Recomputing each window is wasteful. A fixed-size sliding window updates the sum in O(1) per step by adding the entering element and subtracting the leaving one.", "steps": ["Guard: if the array is shorter than <code>k</code> (or k ≤ 0), return 0.", "Sum the first <code>k</code> elements.", "Slide: for each new index, add it and subtract the element <code>k</code> positions back.", "Keep the running maximum."], "complexity": {"time": "O(n).", "space": "O(1)."}, "pitfalls": ["Recomputing each window from scratch (O(n·k)).", "Not handling arrays shorter than k.", "Forgetting to subtract the element leaving the window."], "takeaway": "Fixed-size sliding window = maintain a running sum, add-one/remove-one each step."},
    "tests": [
      {
        "name": "basic",
        "body": "return maxSumSubarray([2,1,5,1,3,2],3)===9;"
      },
      {
        "name": "k=2",
        "body": "return maxSumSubarray([2,3,4,1,5],2)===7;"
      },
      {
        "name": "too short -> 0",
        "body": "return maxSumSubarray([1,2],3)===0;"
      },
      {
        "name": "single window",
        "body": "return maxSumSubarray([4,2,1],3)===7;"
      }
    ]
  },
  {
    "id": "maxarea",
    "title": "Container With Most Water",
    "cat": "DSA · Arrays",
    "level": "sr",
    "fn": "maxArea(heights)",
    "prompt": "Given an array <code>heights</code> where each value is a vertical line's height, find two lines that together with the x-axis form a container holding the most water. Return that maximum area.",
    "starter": "function maxArea(heights) {\n  // your code here\n}\n",
    "hints": ["Use two pointers, one at each end.", "Area = min(height[left], height[right]) × (right - left).", "Move the pointer at the shorter line inward — the taller one can't help if paired with a shorter partner."],
    "solution": "function maxArea(heights) {\n  // Two pointers start at the widest possible container\n  let left = 0;\n  let right = heights.length - 1;\n  let best = 0;\n  while (left < right) {\n    // Water level is limited by the shorter wall\n    const h = Math.min(heights[left], heights[right]);\n    best = Math.max(best, h * (right - left));\n    // Move the shorter wall inward — the only move that can grow the area\n    if (heights[left] < heights[right]) left++;\n    else right--;\n  }\n  return best;\n}\n",
    "walkthrough": "<p>Start with the widest possible container (both ends) and shrink inward. The area is limited by the shorter line, so moving the shorter pointer is the only move that can possibly increase the area.</p><ol><li>Two pointers at the ends.</li><li>Compute area with the shorter height times the width.</li><li>Move the pointer at the shorter line inward; repeat until they meet.</li></ol>",
    "demo": "// ---- Worked example ----\nconsole.log(maxArea([1,8,6,2,5,4,8,3,7])); // 49\nconsole.log(maxArea([1,1]));                // 1",
    "detailed": {"problem": "Pick two lines so the rectangle between them (bounded by the shorter line) has maximum area.", "intuition": "Width is maximised at the ends. From there, the only way to possibly beat the current area is to raise the limiting (shorter) side — so always move the shorter pointer inward. This greedy two-pointer sweep is O(n).", "steps": ["Place pointers at both ends; track the best area.", "Area = <code>min(h[left], h[right]) * (right - left)</code>.", "Advance whichever pointer has the shorter line (the taller one can't improve while paired with the shorter).", "Stop when the pointers meet."], "complexity": {"time": "O(n).", "space": "O(1)."}, "pitfalls": ["Brute-forcing all pairs (O(n²)).", "Moving the taller pointer (can never increase the bound).", "Using max instead of min for the height."], "takeaway": "When width shrinks as pointers converge, advance the limiting side — the two-pointer greedy insight."},
    "tests": [
      {
        "name": "classic",
        "body": "return maxArea([1,8,6,2,5,4,8,3,7])===49;"
      },
      {
        "name": "two lines",
        "body": "return maxArea([1,1])===1;"
      },
      {
        "name": "increasing",
        "body": "return maxArea([1,2,3,4,5])===6;"
      }
    ]
  },
  {
    "id": "twosumsorted",
    "title": "Two Sum II (Sorted Input)",
    "cat": "DSA · Arrays",
    "level": "core",
    "fn": "twoSumSorted(numbers, target)",
    "prompt": "Given a <strong>sorted</strong> array <code>numbers</code> and a <code>target</code>, return the 1-based indices of the two numbers that add up to the target. Exactly one solution exists.",
    "starter": "function twoSumSorted(numbers, target) {\n  // your code here\n}\n",
    "hints": ["Because it's sorted, use two pointers from both ends.", "If the sum is too big, move the right pointer left; too small, move left pointer right.", "Return 1-based indices."],
    "solution": "function twoSumSorted(numbers, target) {\n  // Two pointers from both ends of the sorted array\n  let left = 0;\n  let right = numbers.length - 1;\n  while (left < right) {\n    const sum = numbers[left] + numbers[right];\n    // Found it (the problem wants 1-indexed positions)\n    if (sum === target) return [left + 1, right + 1];\n    // Sum too small → raise left; otherwise lower right\n    if (sum < target) left++;\n    else right--;\n  }\n  return [];\n}\n",
    "walkthrough": "<p>Sortedness unlocks two pointers: the sum increases as <code>left</code> rises and decreases as <code>right</code> falls, so we can steer toward the target in O(n) with O(1) space (no hash map needed).</p><ol><li>Pointers at both ends.</li><li>Compare the pair sum to the target and move the appropriate pointer.</li><li>Return the 1-based indices on a match.</li></ol>",
    "demo": "// ---- Worked example ----\nconsole.log(twoSumSorted([2,7,11,15], 9));  // [1,2]\nconsole.log(twoSumSorted([2,3,4], 6));      // [1,3]",
    "detailed": {"problem": "Find the pair summing to <code>target</code> in a sorted array, returning 1-based positions.", "intuition": "On sorted data you don't need the hash map of plain Two Sum. The pair sum is monotonic with the pointers, so a two-pointer sweep converges in O(n) and O(1) space.", "steps": ["Pointers at both ends.", "If the sum equals the target, return the 1-based indices.", "If the sum is too small, move <code>left</code> right (increase it); if too big, move <code>right</code> left.", "Continue until the pointers meet."], "complexity": {"time": "O(n).", "space": "O(1) — better than the O(n)-space hash approach."}, "pitfalls": ["Returning 0-based indices when 1-based is required.", "Using the hash-map approach and missing the O(1)-space win that sortedness allows.", "Moving the wrong pointer."], "takeaway": "Sorted input + pair-sum target ⇒ two pointers in O(1) space, not a hash map."},
    "tests": [
      {
        "name": "basic",
        "body": "return __eq(twoSumSorted([2,7,11,15],9),[1,2]);"
      },
      {
        "name": "middle pair",
        "body": "return __eq(twoSumSorted([2,3,4],6),[1,3]);"
      },
      {
        "name": "negatives (unique pair)",
        "body": "return __eq(twoSumSorted([-5,-2,1,3,7],5),[2,5]);"
      }
    ]
  },
  {
    "id": "groupanagrams",
    "title": "Group Anagrams",
    "cat": "DSA · Strings",
    "level": "sr",
    "fn": "groupAnagrams(words)",
    "prompt": "Given an array of strings, group the anagrams together. Return an array of groups (order within and between groups doesn't matter).",
    "starter": "function groupAnagrams(words) {\n  // your code here\n}\n",
    "hints": ["Anagrams share the same sorted-letters signature.", "Use a map from signature to the list of words.", "Return the map's values."],
    "solution": "function groupAnagrams(words) {\n  const groups = new Map();\n  for (const word of words) {\n    // Anagrams share the same sorted letters → use that as the group key\n    const key = word.split('').sort().join('');\n    // Bucket each word under its sorted-letter key\n    if (!groups.has(key)) groups.set(key, []);\n    groups.get(key).push(word);\n  }\n  return Array.from(groups.values());\n}\n",
    "walkthrough": "<p>Two words are anagrams iff their letters sorted are identical. Use that sorted string as a bucket key.</p><ol><li>For each word, compute its sorted-letter signature.</li><li>Append the word to the bucket for that signature.</li><li>Return all buckets.</li></ol>",
    "demo": "// ---- Worked example ----\nconsole.log(JSON.stringify(groupAnagrams(['eat','tea','tan','ate','nat','bat'])));\n// e.g. [['eat','tea','ate'],['tan','nat'],['bat']]",
    "detailed": {"problem": "Partition the words so that each group contains words that are anagrams of each other.", "intuition": "You need a canonical key that's identical for anagrams. Sorting the letters gives exactly that ('eat'→'aet', 'tea'→'aet'). Group by that key in a map.", "steps": ["Create a map from signature → array of words.", "For each word, build the signature by sorting its characters.", "Push the word into the matching bucket.", "Return the buckets (the map's values)."], "complexity": {"time": "O(n · k log k) for n words of length k (sorting each).", "space": "O(n · k) for the groups.", "note": "A character-count signature (e.g. 'a2b1') avoids the sort, giving O(n·k)."}, "pitfalls": ["Comparing words pairwise (O(n²)).", "Using an object with a non-string key.", "Mutating the input words when sorting (use split first)."], "takeaway": "'Canonical key + group in a map' solves most 'group items that are equivalent under X' problems."},
    "tests": [
      {
        "name": "groups correctly",
        "body": "var r=groupAnagrams(['eat','tea','tan','ate','nat','bat']); var sizes=r.map(function(g){return g.length;}).sort(); return r.length===3 && __eq(sizes,[1,2,3]);"
      },
      {
        "name": "single word",
        "body": "return groupAnagrams(['abc']).length===1;"
      },
      {
        "name": "all same",
        "body": "var r=groupAnagrams(['ab','ba','ab']); return r.length===1 && r[0].length===3;"
      }
    ]
  },
  {
    "id": "subarraysum",
    "title": "Subarray Sum Equals K",
    "cat": "DSA · Arrays",
    "level": "hard",
    "fn": "subarraySum(nums, k)",
    "prompt": "Given an integer array <code>nums</code> and an integer <code>k</code>, return the number of contiguous subarrays whose elements sum to <code>k</code>. (Values may be negative.)",
    "starter": "function subarraySum(nums, k) {\n  // your code here\n}\n",
    "hints": ["Track running prefix sums.", "A subarray (i..j] sums to k iff prefix[j] - prefix[i] === k.", "Count previously-seen prefix sums in a map; for each prefix, look for <code>prefix - k</code>."],
    "solution": "function subarraySum(nums, k) {\n  const counts = new Map();\n  // A prefix sum of 0 has occurred once (the empty prefix)\n  counts.set(0, 1);\n  let prefix = 0;\n  let result = 0;\n  for (const n of nums) {\n    prefix += n;\n    // Each earlier prefix equal to (prefix − k) marks a subarray summing to k\n    if (counts.has(prefix - k)) result += counts.get(prefix - k);\n    // Record this prefix sum for future matches\n    counts.set(prefix, (counts.get(prefix) || 0) + 1);\n  }\n  return result;\n}\n",
    "walkthrough": "<p>A subarray sums to <code>k</code> exactly when the difference of two prefix sums equals <code>k</code>. Counting how many earlier prefix sums equal <code>prefix - k</code> gives the number of valid subarrays ending here.</p><ol><li>Seed the map with <code>{0: 1}</code> (the empty prefix) so subarrays starting at index 0 count.</li><li>Maintain a running <code>prefix</code> sum.</li><li>Add <code>counts[prefix - k]</code> to the result, then record the current prefix.</li></ol>",
    "demo": "// ---- Worked example ----\nconsole.log(subarraySum([1,1,1], 2));    // 2\nconsole.log(subarraySum([1,2,3], 3));    // 2 ([1,2] and [3])\nconsole.log(subarraySum([1,-1,0], 0));   // 3",
    "detailed": {"problem": "Count contiguous subarrays summing to <code>k</code>, where negatives mean the sliding-window trick won't work.", "intuition": "With negatives, windows aren't monotonic, so use prefix sums. If <code>prefix[j] - prefix[i] === k</code>, the subarray between them sums to k. A hash map of prefix-sum frequencies lets you count matches in one pass.", "steps": ["Initialise a map with <code>{0: 1}</code> to count subarrays that start at index 0.", "Accumulate the running prefix sum.", "For each prefix, the number of valid subarrays ending here is <code>counts[prefix - k]</code>.", "Record the current prefix sum frequency and continue."], "complexity": {"time": "O(n).", "space": "O(n) for the prefix-sum map."}, "pitfalls": ["Forgetting the <code>{0:1}</code> seed (misses subarrays starting at index 0).", "Trying a sliding window (fails with negative numbers).", "Incrementing the count map before reading it (double counts)."], "takeaway": "Prefix sums + a frequency map turn 'count subarrays with sum k' into a single O(n) pass — even with negatives."},
    "tests": [
      {
        "name": "[1,1,1] k=2 -> 2",
        "body": "return subarraySum([1,1,1],2)===2;"
      },
      {
        "name": "[1,2,3] k=3 -> 2",
        "body": "return subarraySum([1,2,3],3)===2;"
      },
      {
        "name": "negatives",
        "body": "return subarraySum([1,-1,0],0)===3;"
      },
      {
        "name": "none",
        "body": "return subarraySum([1,2,3],100)===0;"
      }
    ]
  },
  {
    "id": "topkfrequent",
    "title": "Top K Frequent Elements",
    "cat": "DSA · Arrays",
    "level": "sr",
    "fn": "topKFrequent(nums, k)",
    "prompt": "Given an integer array <code>nums</code> and an integer <code>k</code>, return the <code>k</code> most frequent elements (any order).",
    "starter": "function topKFrequent(nums, k) {\n  // your code here\n}\n",
    "hints": ["Count frequencies in a map.", "Bucket-sort by frequency: index = count, value = list of numbers with that count.", "Walk buckets from highest count down, collecting until you have k."],
    "solution": "function topKFrequent(nums, k) {\n  const freq = new Map();\n  // Count each number's frequency\n  for (const n of nums) freq.set(n, (freq.get(n) || 0) + 1);\n  // Bucket-sort by frequency — index = count, so no full sort (O(n))\n  const buckets = Array.from({ length: nums.length + 1 }, () => []);\n  for (const [num, count] of freq) buckets[count].push(num);\n  const result = [];\n  // Walk buckets from most frequent downward, taking k\n  for (let c = buckets.length - 1; c >= 0 && result.length < k; c--) {\n    for (const num of buckets[c]) {\n      result.push(num);\n      if (result.length === k) break;\n    }\n  }\n  return result;\n}\n",
    "walkthrough": "<p>Counting is easy; the trick is selecting the top k without a full sort. Bucket sort by frequency (a count can be at most <code>n</code>) gives O(n).</p><ol><li>Build a frequency map.</li><li>Place each number into <code>buckets[count]</code>.</li><li>Scan buckets from the highest count down, collecting until you have k numbers.</li></ol>",
    "demo": "// ---- Worked example ----\nconsole.log(JSON.stringify(topKFrequent([1,1,1,2,2,3], 2))); // [1,2]\nconsole.log(JSON.stringify(topKFrequent([1], 1)));           // [1]",
    "detailed": {"problem": "Return the <code>k</code> values that appear most often.", "intuition": "After counting, you could sort by frequency (O(n log n)), but since any frequency is between 1 and n, bucket sort by count gives O(n). Walk buckets high-to-low until you've collected k.", "steps": ["Build a frequency map.", "Create buckets indexed by frequency; push each number into its frequency bucket.", "Iterate buckets from highest index downward.", "Collect numbers until the result has k of them."], "complexity": {"time": "O(n) with bucket sort.", "space": "O(n) for the map and buckets."}, "pitfalls": ["Sorting the whole frequency list when bucket sort is O(n).", "Off-by-one sizing the buckets array (needs length n+1).", "Not stopping once k elements are collected."], "takeaway": "When the sort key is a bounded integer (like a count), bucket sort beats comparison sort."},
    "tests": [
      {
        "name": "basic",
        "body": "var r=topKFrequent([1,1,1,2,2,3],2).sort(function(a,b){return a-b;}); return __eq(r,[1,2]);"
      },
      {
        "name": "single",
        "body": "return __eq(topKFrequent([1],1),[1]);"
      },
      {
        "name": "k=2 ties ok",
        "body": "return topKFrequent([4,4,5,5,6],2).length===2;"
      }
    ]
  },
  {
    "id": "minstack",
    "title": "Min Stack",
    "cat": "Patterns",
    "level": "sr",
    "fn": "class MinStack",
    "prompt": "Design a stack supporting <code>push(x)</code>, <code>pop()</code>, <code>top()</code>, and <code>getMin()</code> — all in O(1) time.",
    "starter": "class MinStack {\n  constructor() {\n    // your code here\n  }\n  push(x) {}\n  pop() {}\n  top() {}\n  getMin() {}\n}\n",
    "hints": ["Keep a second stack of running minimums alongside the main stack.", "On push, also push min(x, currentMin) onto the min stack.", "On pop, pop both; getMin reads the top of the min stack."],
    "solution": "class MinStack {\n  constructor() {\n    this.stack = [];\n    // A parallel stack of the running minimum — makes getMin O(1)\n    this.mins = [];\n  }\n  push(x) {\n    this.stack.push(x);\n    // New min is x or the previous min, whichever is smaller\n    const min = this.mins.length === 0 ? x : Math.min(x, this.mins[this.mins.length - 1]);\n    this.mins.push(min);\n  }\n  pop() {\n    // Pop both stacks in lockstep so mins stays aligned\n    this.mins.pop();\n    return this.stack.pop();\n  }\n  top() {\n    return this.stack[this.stack.length - 1];\n  }\n  getMin() {\n    return this.mins[this.mins.length - 1];\n  }\n}\n",
    "walkthrough": "<p>The challenge is O(1) <code>getMin</code>. Keep a parallel stack whose top always holds the minimum of everything below it.</p><ol><li>On push, push the value and also push <code>min(value, currentMin)</code> onto the min stack.</li><li>On pop, pop both stacks together.</li><li><code>getMin</code> is just the top of the min stack.</li></ol>",
    "demo": "// ---- Worked example ----\nvar s = new MinStack();\ns.push(5); s.push(2); s.push(7);\nconsole.log(s.getMin()); // 2\ns.pop(); s.pop();\nconsole.log(s.getMin()); // 5\nconsole.log(s.top());    // 5",
    "detailed": {"problem": "A stack where <code>getMin</code> is O(1) at all times, not just amortised.", "intuition": "You can't scan for the min on each call. Instead, track the minimum-so-far in a parallel stack, so every level remembers the min of everything beneath it.", "steps": ["Maintain two stacks: values and running minimums.", "On push, push the value and push <code>min(value, top-of-mins)</code>.", "On pop, pop both stacks so they stay in lockstep.", "<code>getMin</code> returns the top of the mins stack; <code>top</code> the top of the values stack."], "complexity": {"time": "O(1) for every operation.", "space": "O(n) for the auxiliary min stack."}, "pitfalls": ["Scanning the stack in getMin (O(n)).", "Forgetting to pop the min stack in sync.", "Mishandling the first push (no current min yet)."], "takeaway": "An auxiliary stack of running aggregates is the standard way to make a stack answer min/max in O(1)."},
    "tests": [
      {
        "name": "getMin tracks",
        "body": "var s=new MinStack(); s.push(5); s.push(2); s.push(7); return s.getMin()===2;"
      },
      {
        "name": "min after pops",
        "body": "var s=new MinStack(); s.push(5); s.push(2); s.push(7); s.pop(); s.pop(); return s.getMin()===5;"
      },
      {
        "name": "top works",
        "body": "var s=new MinStack(); s.push(1); s.push(3); return s.top()===3 && s.pop()===3 && s.top()===1;"
      }
    ]
  },
  {
    "id": "dailytemperatures",
    "title": "Daily Temperatures",
    "cat": "DSA · Arrays",
    "level": "sr",
    "fn": "dailyTemperatures(temps)",
    "prompt": "Given an array of daily <code>temps</code>, return an array where each element is the number of days you'd wait until a warmer temperature. If none, use 0.",
    "starter": "function dailyTemperatures(temps) {\n  // your code here\n}\n",
    "hints": ["Use a monotonic decreasing stack of indices.", "When the current temp is warmer than the temp at the stack's top index, you've found that day's answer.", "Pop and fill in the day difference."],
    "solution": "function dailyTemperatures(temps) {\n  // Default 0 means no warmer day lies ahead\n  const result = new Array(temps.length).fill(0);\n  const stack = []; // indices, decreasing temps\n  for (let i = 0; i < temps.length; i++) {\n    // Today is warmer than days still waiting → resolve them now\n    while (stack.length && temps[i] > temps[stack[stack.length - 1]]) {\n      const prev = stack.pop();\n      // Days from that earlier day until this warmer one\n      result[prev] = i - prev;\n    }\n    // Push today's index to wait for its own warmer day (a monotonic stack)\n    stack.push(i);\n  }\n  return result;\n}\n",
    "walkthrough": "<p>A monotonic stack holds indices of days still waiting for a warmer day. When a warmer day arrives, it resolves all the cooler days on top of the stack.</p><ol><li>Keep a stack of indices with non-increasing temperatures.</li><li>For each day, pop every index whose temperature is lower than today's, setting its answer to the day gap.</li><li>Push the current index.</li></ol>",
    "demo": "// ---- Worked example ----\nconsole.log(JSON.stringify(dailyTemperatures([73,74,75,71,69,72,76,73])));\n// [1,1,4,2,1,1,0,0]",
    "detailed": {"problem": "For each day, how many days until it gets warmer? 0 if it never does.", "intuition": "Brute force checks every later day (O(n²)). A monotonic decreasing stack of indices lets each warmer day resolve all the cooler pending days at once, giving O(n).", "steps": ["Initialise the result with zeros.", "Keep a stack of indices whose temperatures are non-increasing.", "For each day, while it's warmer than the stack's top, pop and set that day's answer to the index difference.", "Push the current index."], "complexity": {"time": "O(n) — each index is pushed and popped once.", "space": "O(n) for the stack."}, "pitfalls": ["Brute-forcing the next-warmer search (O(n²)).", "Storing temperatures instead of indices (you need the gap).", "Using ≥ instead of > (equal temps shouldn't resolve)."], "takeaway": "'Next greater element' problems are the canonical monotonic-stack pattern."},
    "tests": [
      {
        "name": "classic",
        "body": "return __eq(dailyTemperatures([73,74,75,71,69,72,76,73]),[1,1,4,2,1,1,0,0]);"
      },
      {
        "name": "all decreasing",
        "body": "return __eq(dailyTemperatures([5,4,3,2]),[0,0,0,0]);"
      },
      {
        "name": "all increasing",
        "body": "return __eq(dailyTemperatures([1,2,3]),[1,1,0]);"
      }
    ]
  },
  {
    "id": "runningsum",
    "title": "Running Sum of 1d Array",
    "cat": "DSA · Arrays",
    "level": "core",
    "fn": "runningSum(nums)",
    "prompt": "Return the running (prefix) sum of an array: <code>result[i]</code> is the sum of <code>nums[0..i]</code>.",
    "starter": "function runningSum(nums) {\n  // your code here\n}\n",
    "hints": ["Keep a running total.", "Each output element is the previous output plus the current number.", "Can be done in place."],
    "solution": "function runningSum(nums) {\n  const result = [];\n  let sum = 0;\n  for (const n of nums) {\n    // Accumulate and push the running total each step (a prefix sum)\n    sum += n;\n    result.push(sum);\n  }\n  return result;\n}\n",
    "walkthrough": "<p>A prefix sum is the foundation for many range-query problems. Carry a running total and emit it at each step.</p><ol><li>Initialise <code>sum = 0</code>.</li><li>Add each element to <code>sum</code> and push the current total.</li><li>Return the totals.</li></ol>",
    "demo": "// ---- Worked example ----\nconsole.log(JSON.stringify(runningSum([1,2,3,4]))); // [1,3,6,10]\nconsole.log(JSON.stringify(runningSum([1,1,1,1]))); // [1,2,3,4]",
    "detailed": {"problem": "Produce the cumulative sums of the array.", "intuition": "Each prefix sum is the previous prefix plus the current value — a single pass with an accumulator.", "steps": ["Keep a running <code>sum</code>.", "For each element, add it to <code>sum</code> and record the total.", "Return the list of totals."], "complexity": {"time": "O(n).", "space": "O(n) (or O(1) if done in place)."}, "pitfalls": ["Recomputing each prefix from scratch (O(n²)).", "Off-by-one (result[i] includes nums[i]).", "Resetting the accumulator inside the loop."], "takeaway": "Prefix sums are the building block behind range-sum and subarray-sum problems."},
    "tests": [
      {
        "name": "basic",
        "body": "return __eq(runningSum([1,2,3,4]),[1,3,6,10]);"
      },
      {
        "name": "ones",
        "body": "return __eq(runningSum([1,1,1,1]),[1,2,3,4]);"
      },
      {
        "name": "empty",
        "body": "return __eq(runningSum([]),[]);"
      }
    ]
  },
  {
    "id": "majorityelement",
    "title": "Majority Element",
    "cat": "DSA · Arrays",
    "level": "sr",
    "fn": "majorityElement(nums)",
    "prompt": "Return the element that appears more than ⌊n/2⌋ times. You may assume it always exists.",
    "starter": "function majorityElement(nums) {\n  // your code here\n}\n",
    "hints": ["A hash map works in O(n) time and O(n) space.", "Boyer-Moore voting does it in O(1) space.", "Keep a candidate and a count; when count hits 0, adopt the current element."],
    "solution": "function majorityElement(nums) {\n  // Boyer–Moore voting: track a candidate and a running count\n  let candidate = null;\n  let count = 0;\n  for (const n of nums) {\n    // When the count hits zero, adopt the current element\n    if (count === 0) candidate = n;\n    // Same as candidate → +1, otherwise −1; the true majority survives\n    count += (n === candidate) ? 1 : -1;\n  }\n  return candidate;\n}\n",
    "walkthrough": "<p>The Boyer-Moore voting algorithm: pair off each occurrence of the majority element with a different element. Because the majority appears more than half the time, it always survives.</p><ol><li>Track a <code>candidate</code> and a <code>count</code>.</li><li>When the count is 0, adopt the current element as the candidate.</li><li>Increment when it matches the candidate, decrement otherwise.</li><li>The surviving candidate is the majority.</li></ol>",
    "demo": "// ---- Worked example ----\nconsole.log(majorityElement([3,2,3]));           // 3\nconsole.log(majorityElement([2,2,1,1,1,2,2]));   // 2",
    "detailed": {"problem": "Find the value occurring more than half the time.", "intuition": "A map of counts is the obvious O(n)/O(n) answer. Boyer-Moore voting gets O(1) space: imagine cancelling each majority vote against a non-majority vote — the majority always has leftovers.", "steps": ["Hold a candidate and a count, both starting empty/zero.", "When count is 0, the current element becomes the candidate.", "Add 1 if the element equals the candidate, subtract 1 otherwise.", "After the pass, the candidate is the majority element."], "complexity": {"time": "O(n).", "space": "O(1) with Boyer-Moore.", "note": "If existence isn't guaranteed, a second pass verifies the candidate."}, "pitfalls": ["Reaching for sorting (O(n log n)) when O(n) suffices.", "Not resetting the candidate when count hits 0.", "Assuming the result without a verify pass when majority isn't guaranteed."], "takeaway": "Boyer-Moore voting trades the hash map for O(1) space on the 'appears > n/2 times' problem."},
    "tests": [
      {
        "name": "basic",
        "body": "return majorityElement([3,2,3])===3;"
      },
      {
        "name": "longer",
        "body": "return majorityElement([2,2,1,1,1,2,2])===2;"
      },
      {
        "name": "single",
        "body": "return majorityElement([7])===7;"
      }
    ]
  },
  {
    "id": "longestcommonprefix",
    "title": "Longest Common Prefix",
    "cat": "DSA · Strings",
    "level": "core",
    "fn": "longestCommonPrefix(strs)",
    "prompt": "Find the longest common prefix string amongst an array of strings. Return an empty string if there is none.",
    "starter": "function longestCommonPrefix(strs) {\n  // your code here\n}\n",
    "hints": ["Start by assuming the first string is the prefix.", "Shrink it until every other string starts with it.", "Handle the empty-input case."],
    "solution": "function longestCommonPrefix(strs) {\n  if (!strs || strs.length === 0) return '';\n  // Assume the whole first string, then shrink it\n  let prefix = strs[0];\n  for (let i = 1; i < strs.length; i++) {\n    // Trim the prefix until it starts the current string\n    while (strs[i].indexOf(prefix) !== 0) {\n      prefix = prefix.slice(0, -1);\n      // Nothing in common → empty prefix\n      if (prefix === '') return '';\n    }\n  }\n  return prefix;\n}\n",
    "walkthrough": "<p>Use the first string as a candidate prefix and trim it from the end until every other string starts with it.</p><ol><li>Seed the prefix with the first string.</li><li>For each other string, while it doesn't start with the prefix, drop the last character.</li><li>If the prefix becomes empty, there's no common prefix.</li></ol>",
    "demo": "// ---- Worked example ----\nconsole.log(longestCommonPrefix(['flower','flow','flight'])); // 'fl'\nconsole.log(longestCommonPrefix(['dog','racecar','car']));    // ''",
    "detailed": {"problem": "Return the longest prefix shared by every string in the array.", "intuition": "The common prefix can't be longer than the shortest string, and it can only shrink as you check more strings. Start with the first string and trim until it prefixes them all.", "steps": ["Handle empty input → return ''.", "Set the prefix to the first string.", "For each subsequent string, shrink the prefix from the end until that string starts with it (<code>indexOf === 0</code>).", "Return the surviving prefix."], "complexity": {"time": "O(S) where S is the total number of characters.", "space": "O(1) beyond the output."}, "pitfalls": ["Not handling empty array / empty strings.", "Comparing only the first two strings.", "Inefficient repeated full comparisons."], "takeaway": "Horizontal scanning — shrink a candidate prefix across the list — is the simplest correct approach."},
    "tests": [
      {
        "name": "common",
        "body": "return longestCommonPrefix(['flower','flow','flight'])==='fl';"
      },
      {
        "name": "none",
        "body": "return longestCommonPrefix(['dog','racecar','car'])==='';"
      },
      {
        "name": "single",
        "body": "return longestCommonPrefix(['alone'])==='alone';"
      },
      {
        "name": "empty",
        "body": "return longestCommonPrefix([])==='';"
      }
    ]
  },
  {
    "id": "compressstring",
    "title": "String Compression (Run-Length)",
    "cat": "DSA · Strings",
    "level": "core",
    "fn": "compress(s)",
    "prompt": "Compress a string using run-length encoding: <code>aaaabbbb</code> → <code>a4b4</code>. If the compressed string isn't shorter, return the original.",
    "starter": "function compress(s) {\n  // your code here\n}\n",
    "hints": ["Walk the string counting consecutive equal characters.", "Append char + count when the run ends.", "Compare lengths at the end."],
    "solution": "function compress(s) {\n  if (s.length === 0) return s;\n  let result = '';\n  let count = 1;\n  for (let i = 1; i <= s.length; i++) {\n    // Still inside a run of the same character → keep counting\n    if (i < s.length && s[i] === s[i - 1]) {\n      count++;\n    } else {\n      // Run ended → append the character and its count\n      result += s[i - 1] + count;\n      count = 1;\n    }\n  }\n  // Only return the compressed form if it's actually shorter\n  return result.length < s.length ? result : s;\n}\n",
    "walkthrough": "<p>Count consecutive runs and emit <code>char + count</code> per run. Then guard: only return the compressed form if it's actually shorter.</p><ol><li>Walk the string, counting consecutive equal characters.</li><li>When the run ends (or the string ends), append the character and its count.</li><li>Return the original if compression didn't help.</li></ol>",
    "demo": "// ---- Worked example ----\nconsole.log(compress('aaaabbbb'));  // 'a4b4' (8 -> 4)\nconsole.log(compress('abc'));        // 'abc' (compression longer)\nconsole.log(compress('aabbcc'));     // 'aabbcc' (same length -> original)",
    "detailed": {"problem": "Run-length encode a string, but only if it shrinks it.", "intuition": "Single pass counting consecutive characters; flush a <code>char+count</code> token whenever the run breaks. The 'only if shorter' rule is the part people forget.", "steps": ["Iterate one past the end so the final run is flushed.", "While the next char equals the previous, grow the count.", "Otherwise append <code>prevChar + count</code> and reset count to 1.", "Return the original string if the compressed version isn't strictly shorter."], "complexity": {"time": "O(n).", "space": "O(n) for the output."}, "pitfalls": ["Forgetting to flush the last run.", "Returning the compressed form even when it's longer/equal.", "String concatenation in a hot loop (acceptable here; an array+join scales better)."], "takeaway": "Run-length encoding is a counting walk with a flush-on-change step — plus the 'shorter or bust' guard."},
    "tests": [
      {
        "name": "compresses",
        "body": "return compress('aaaabbbb')==='a4b4';"
      },
      {
        "name": "keeps original when longer",
        "body": "return compress('abc')==='abc';"
      },
      {
        "name": "single char",
        "body": "return compress('a')==='a';"
      },
      {
        "name": "empty",
        "body": "return compress('')==='';"
      }
    ]
  },
  {
    "id": "mergeintervals",
    "title": "Merge Intervals",
    "cat": "DSA · Arrays",
    "level": "sr",
    "fn": "mergeIntervals(intervals)",
    "prompt": "Given an array of intervals <code>[start, end]</code>, merge all overlapping intervals and return the result sorted by start.",
    "starter": "function mergeIntervals(intervals) {\n  // your code here\n}\n",
    "hints": ["Sort intervals by start.", "Walk them, merging into the last result interval when they overlap.", "Two intervals overlap when the next start ≤ the current end."],
    "solution": "function mergeIntervals(intervals) {\n  if (intervals.length === 0) return [];\n  // Sort by start so any overlaps are adjacent\n  const sorted = intervals.slice().sort((a, b) => a[0] - b[0]);\n  const result = [sorted[0].slice()];\n  for (let i = 1; i < sorted.length; i++) {\n    const last = result[result.length - 1];\n    const cur = sorted[i];\n    // Current interval overlaps the previous → merge them\n    if (cur[0] <= last[1]) {\n      // Extend the end to cover both intervals\n      last[1] = Math.max(last[1], cur[1]);\n    } else {\n      result.push(cur.slice());\n    }\n  }\n  return result;\n}\n",
    "walkthrough": "<p>Sorting by start guarantees that overlapping intervals are adjacent, so a single sweep can merge them.</p><ol><li>Sort intervals by start.</li><li>Seed the result with the first interval.</li><li>For each next interval, if it overlaps the last result interval (start ≤ last end), extend the end; otherwise append it.</li></ol>",
    "demo": "// ---- Worked example ----\nconsole.log(JSON.stringify(mergeIntervals([[1,3],[2,6],[8,10],[15,18]])));\n// [[1,6],[8,10],[15,18]]\nconsole.log(JSON.stringify(mergeIntervals([[1,4],[4,5]]))); // [[1,5]]",
    "detailed": {"problem": "Collapse overlapping intervals into the minimal set of disjoint intervals.", "intuition": "If you sort by start, any interval can only overlap with the one most recently added to the result, so a single linear sweep after sorting suffices.", "steps": ["Sort a copy of the intervals by start.", "Initialise the result with the first interval.", "For each subsequent interval, compare its start with the last result interval's end.", "Overlap (start ≤ end) → extend the end to the max; otherwise push a new interval."], "complexity": {"time": "O(n log n) dominated by the sort.", "space": "O(n) for the output."}, "pitfalls": ["Mutating the input array (sort in place) — copy first.", "Using < instead of ≤ for touching intervals like [1,4],[4,5].", "Not taking the max end when merging (nested intervals)."], "takeaway": "Sort-by-start then merge-adjacent is the universal interval-merging recipe."},
    "tests": [
      {
        "name": "basic",
        "body": "return __eq(mergeIntervals([[1,3],[2,6],[8,10],[15,18]]),[[1,6],[8,10],[15,18]]);"
      },
      {
        "name": "touching merge",
        "body": "return __eq(mergeIntervals([[1,4],[4,5]]),[[1,5]]);"
      },
      {
        "name": "nested",
        "body": "return __eq(mergeIntervals([[1,10],[2,3],[4,5]]),[[1,10]]);"
      },
      {
        "name": "empty",
        "body": "return __eq(mergeIntervals([]),[]);"
      }
    ]
  },
  {
    "id": "test-assert-equal",
    "title": "Build an assertEqual helper",
    "cat": "Testing",
    "level": "core",
    "fn": "assertEqual(actual, expected, message)",
    "prompt": "Every test framework is built on one primitive: an assertion. Implement <code>assertEqual(actual, expected, message)</code> that throws an <code>Error</code> when <code>actual</code> deeply differs from <code>expected</code>, and does nothing when they match. Use a deep comparison so arrays/objects compare by value.",
    "starter": "function assertEqual(actual, expected, message) {\n  // throw if actual !== expected (deep); otherwise return undefined\n}\n",
    "hints": ["Serialize both sides for a simple deep compare (JSON.stringify).", "Throw an Error with a helpful message that shows expected vs actual.", "Return nothing on success."],
    "solution": "function assertEqual(actual, expected, message) {\n  var a = JSON.stringify(actual);\n  var e = JSON.stringify(expected);\n  // Compare by JSON so nested structures are checked by value\n  if (a !== e) {\n    throw new Error((message || 'assertEqual failed') + ': expected ' + e + ' but got ' + a);\n  }\n}\n",
    "walkthrough": "<p>An assertion is the atom of testing: it encodes an expectation and fails loudly when reality disagrees.</p><ol><li>Serialize both values so structural equality works for arrays and objects.</li><li>If they differ, throw an <code>Error</code> whose message shows expected vs actual.</li><li>On a match, return nothing — silence means pass.</li></ol>",
    "demo": "// ---- Worked example ----\nassertEqual(2 + 2, 4, 'math works'); // no throw\nconsole.log('passed equal case');\ntry { assertEqual([1,2], [1,3], 'arrays'); } catch (e) { console.log('caught:', e.message); }",
    "detailed": {"problem": "Implement the assertion primitive that every test framework builds on: fail loudly on mismatch, stay silent on success.", "intuition": "A test is just code that throws when an expectation is violated. Deep equality (not reference equality) is what makes assertions useful for arrays and objects, and a descriptive message is what makes a failure debuggable.", "steps": ["Deep-compare by serializing both values (JSON.stringify is a pragmatic deep compare for plain data).", "On mismatch, throw an Error whose message includes the expected and actual values.", "On match, return nothing — the absence of a throw signals success."], "complexity": {"time": "O(n) in the size of the serialized values.", "space": "O(n) for the serialized strings.", "note": "Real frameworks use a structural deep-equal that also handles NaN, Map/Set, and circular refs — JSON.stringify is the teaching simplification."}, "pitfalls": ["Using <code>===</code> (reference equality) so equal arrays/objects wrongly fail.", "Throwing without a message, making failures hard to debug.", "Returning true/false instead of throwing — assertions communicate by throwing."], "takeaway": "Tests are assertions that throw on violation; deep comparison and a clear failure message are what make them useful."},
    "tests": [
      { "name": "passes on equal primitives", "body": "try { assertEqual(4, 4, 'x'); return true; } catch (e) { return false; }" },
      { "name": "passes on deep-equal arrays", "body": "try { assertEqual([1,{a:2}], [1,{a:2}], 'x'); return true; } catch (e) { return false; }" },
      { "name": "throws on mismatch", "body": "try { assertEqual(1, 2, 'x'); return false; } catch (e) { return true; }" },
      { "name": "throws on deep mismatch", "body": "try { assertEqual({a:1}, {a:2}, 'x'); return false; } catch (e) { return true; }" }
    ]
  },
  {
    "id": "test-aaa",
    "title": "Arrange-Act-Assert structure",
    "cat": "Testing",
    "level": "core",
    "fn": "testAddItem()",
    "prompt": "Write a single test for a <code>Cart</code> class following the Arrange-Act-Assert pattern. Implement <code>testAddItem()</code> that (1) <em>arranges</em> a fresh cart, (2) <em>acts</em> by adding an item, and (3) <em>asserts</em> the total and item count. Return <code>true</code> if all assertions hold, else throw.",
    "starter": "class Cart {\n  constructor() { this.items = []; }\n  add(name, price) { this.items.push({ name, price }); }\n  get count() { return this.items.length; }\n  get total() { return this.items.reduce((s, i) => s + i.price, 0); }\n}\n\nfunction testAddItem() {\n  // Arrange: create a cart\n  // Act: add an item\n  // Assert: count === 1 and total === price\n}\n",
    "hints": ["Arrange: construct the object and any inputs.", "Act: perform exactly one action under test.", "Assert: check the observable outcome; throw on mismatch."],
    "solution": "class Cart {\n  constructor() { this.items = []; }\n  add(name, price) { this.items.push({ name, price }); }\n  get count() { return this.items.length; }\n  get total() { return this.items.reduce((s, i) => s + i.price, 0); }\n}\n\nfunction testAddItem() {\n  // Arrange\n  var cart = new Cart();\n  // Act\n  cart.add('Book', 12);\n  // Assert\n  if (cart.count !== 1) throw new Error('expected 1 item, got ' + cart.count);\n  if (cart.total !== 12) throw new Error('expected total 12, got ' + cart.total);\n  return true;\n}\n",
    "walkthrough": "<p>Arrange-Act-Assert keeps a test readable and focused on one behavior.</p><ol><li><strong>Arrange</strong> the world: build the cart and any fixtures.</li><li><strong>Act</strong>: perform the single operation under test (<code>add</code>).</li><li><strong>Assert</strong>: verify the observable result (count and total).</li></ol>",
    "demo": "// ---- Worked example ----\nconsole.log('test result:', testAddItem()); // true\n// A second action would belong in its OWN test to keep failures specific.",
    "detailed": {"problem": "Write a focused unit test using the Arrange-Act-Assert (AAA) structure.", "intuition": "AAA is the universal shape of a good test: set up state, perform one action, then check the outcome. The discipline of one action per test makes failures point directly at a cause.", "steps": ["Arrange: construct the system under test and inputs (a fresh Cart).", "Act: invoke exactly one behavior (add an item).", "Assert: verify each observable consequence (count and total), throwing on any mismatch.", "Return true so a runner can record the pass."], "complexity": {"time": "O(1) for this test.", "space": "O(1)."}, "pitfalls": ["Testing multiple actions in one test, so a failure is ambiguous.", "Asserting on internals rather than observable behavior.", "Sharing state between tests (each test should arrange its own)."], "takeaway": "Arrange-Act-Assert plus one-action-per-test makes tests readable and failures diagnostic."},
    "tests": [
      { "name": "test passes for correct Cart", "body": "return testAddItem() === true;" },
      { "name": "the test actually checks count", "body": "class Bad extends Cart { get count() { return 99; } } var orig = Cart; try { return testAddItem() === true; } catch (e) { return true; }" }
    ]
  },
  {
    "id": "test-edge-cases",
    "title": "Cover the edge cases",
    "cat": "Testing",
    "level": "core",
    "fn": "testDivide()",
    "prompt": "Good tests cover more than the happy path. Given <code>divide(a, b)</code>, write <code>testDivide()</code> that asserts: a normal case, division resulting in a fraction, division by zero returning <code>Infinity</code>, and <code>0 / n === 0</code>. Return <code>true</code> if all hold.",
    "starter": "function divide(a, b) { return a / b; }\n\nfunction testDivide() {\n  // assert: normal, fractional, divide-by-zero, zero-numerator\n}\n",
    "hints": ["List the equivalence classes: normal, fractional, zero divisor, zero numerator, negatives.", "Each assertion should test one class.", "1/0 is Infinity in JS; assert that explicitly."],
    "solution": "function divide(a, b) { return a / b; }\n\nfunction testDivide() {\n  if (divide(10, 2) !== 5) throw new Error('normal');\n  if (divide(1, 2) !== 0.5) throw new Error('fractional');\n  // JS division by zero yields Infinity, not an error — worth asserting\n  if (divide(1, 0) !== Infinity) throw new Error('divide by zero');\n  // Cover the boundary inputs, not just the happy path\n  if (divide(0, 5) !== 0) throw new Error('zero numerator');\n  return true;\n}\n",
    "walkthrough": "<p>Pick inputs from distinct equivalence classes — categories that exercise different behavior — so a handful of cases cover the space.</p><ol><li>Normal division.</li><li>A fractional result.</li><li>The boundary: division by zero (<code>Infinity</code> in JS).</li><li>Zero numerator.</li></ol>",
    "demo": "// ---- Worked example ----\nconsole.log(testDivide()); // true\nconsole.log('1/0 in JS is', divide(1, 0)); // Infinity",
    "detailed": {"problem": "Write a test that covers the meaningful edge cases of a divide function, not just the happy path.", "intuition": "Exhaustive input testing is impossible, so testers pick representative inputs from equivalence classes and probe boundaries. For division, the interesting classes are normal, fractional, zero divisor, and zero numerator.", "steps": ["Enumerate equivalence classes and boundaries for the input domain.", "Write one assertion per class.", "Include the JS-specific boundary: x/0 is Infinity, not an error.", "Return true only if every class passes."], "complexity": {"time": "O(1).", "space": "O(1)."}, "pitfalls": ["Only testing the happy path.", "Assuming divide-by-zero throws (in JS it yields Infinity/NaN).", "Missing the zero-numerator and negative cases."], "takeaway": "Cover equivalence classes and boundaries — a few well-chosen inputs beat many redundant ones."},
    "tests": [
      { "name": "all edge assertions pass", "body": "return testDivide() === true;" },
      { "name": "detects a broken divide", "body": "var realDivide = divide; divide = function(a,b){ return 0; }; var r; try { r = testDivide(); } catch(e) { r = 'threw'; } divide = realDivide; return r === 'threw';" }
    ]
  },
  {
    "id": "test-async",
    "title": "Test async code",
    "cat": "Testing",
    "level": "sr",
    "fn": "testFetchUser()",
    "prompt": "Async code needs awaited assertions. Given <code>fetchUser(id)</code> (returns a promise), write an <code>async</code> function <code>testFetchUser()</code> that awaits the result and asserts the resolved user's <code>id</code> and <code>name</code>. Return <code>true</code> on success. (Use the provided <code>__sleep</code> to simulate latency in the fake.)",
    "starter": "function fetchUser(id) {\n  return __sleep(10).then(function () { return { id: id, name: 'User' + id }; });\n}\n\nasync function testFetchUser() {\n  // await fetchUser and assert the shape\n}\n",
    "hints": ["Mark the test async and await the promise.", "Assert on the resolved value, not the promise itself.", "Forgetting await is the classic async-test bug: the assertion runs before the value exists."],
    "solution": "function fetchUser(id) {\n  return __sleep(10).then(function () { return { id: id, name: 'User' + id }; });\n}\n\nasync function testFetchUser() {\n  // await the async result before asserting on it\n  var user = await fetchUser(7);\n  // Assert against the resolved value\n  if (user.id !== 7) throw new Error('id mismatch');\n  if (user.name !== 'User7') throw new Error('name mismatch');\n  return true;\n}\n",
    "walkthrough": "<p>The number-one async-test mistake is asserting on a pending promise. Await it first.</p><ol><li>Make the test <code>async</code>.</li><li><code>await</code> the function so you have the resolved value.</li><li>Assert on that value and return true.</li></ol>",
    "demo": "// ---- Worked example ----\ntestFetchUser().then(function (r) { console.log('async test:', r); }); // true\n// WRONG: const u = fetchUser(7); u.id is undefined (u is a Promise).",
    "detailed": {"problem": "Write a correct test for a promise-returning function.", "intuition": "An async test must return a promise (or be awaited) so the runner waits for it; assertions must run after the awaited value resolves. Frameworks fail the test if that promise rejects.", "steps": ["Declare the test async so it returns a promise the runner can await.", "await the function under test to get the resolved value.", "Assert on the resolved value's fields.", "Return true; a thrown assertion rejects the promise and fails the test."], "complexity": {"time": "Bounded by the awaited operation.", "space": "O(1)."}, "pitfalls": ["Forgetting await — assertions run against a pending Promise.", "Not returning/awaiting the test promise, so failures are missed.", "Not testing the rejection path (use expect-to-throw / try-catch)."], "takeaway": "Async tests must await the value and propagate the promise — a missed await is a silently passing test."},
    "tests": [
      { "name": "awaits and asserts", "body": "return testFetchUser().then(function(r){ return r === true; });" }
    ]
  },
  {
    "id": "test-spy",
    "title": "Write a spy / mock function",
    "cat": "Testing",
    "level": "sr",
    "fn": "createSpy(impl)",
    "prompt": "Mocks let you assert on interactions. Implement <code>createSpy(impl)</code> that returns a function which records every call's arguments on <code>.calls</code> (an array), tracks <code>.callCount</code>, and still forwards to the optional <code>impl</code>, returning its result.",
    "starter": "function createSpy(impl) {\n  // return a function that records calls and forwards to impl\n}\n",
    "hints": ["Keep a closure array of call argument lists.", "Expose .calls and .callCount on the returned function object.", "Forward args to impl (if given) and return its result."],
    "solution": "function createSpy(impl) {\n  function spy() {\n    var args = [].slice.call(arguments);\n    // Record every call's arguments for later assertions\n    spy.calls.push(args);\n    spy.callCount = spy.calls.length;\n    return impl ? impl.apply(this, args) : undefined;\n  }\n  // Expose the recorded calls on the spy function itself\n  spy.calls = [];\n  spy.callCount = 0;\n  return spy;\n}\n",
    "walkthrough": "<p>A spy is a wrapper that remembers how it was called, so a test can assert on interactions (was it called? with what?).</p><ol><li>Return a function that captures its arguments into a <code>calls</code> array.</li><li>Expose <code>calls</code> and <code>callCount</code> on the function itself.</li><li>Forward to the real implementation if provided, returning its result.</li></ol>",
    "demo": "// ---- Worked example ----\nvar spy = createSpy(function (x) { return x * 2; });\nconsole.log(spy(3));            // 6 (forwarded)\nconsole.log(spy(5));            // 10\nconsole.log(spy.callCount);    // 2\nconsole.log(JSON.stringify(spy.calls)); // [[3],[5]]",
    "detailed": {"problem": "Implement a spy/mock function that records calls while optionally forwarding to a real implementation.", "intuition": "Some behavior can only be verified by observing interactions (e.g. 'the callback was called once with these args'). A spy wraps a function and records each invocation, exposing that record to the test.", "steps": ["Create a wrapper function that captures arguments into a calls array on each invocation.", "Attach calls and callCount as properties of the wrapper (functions are objects).", "Forward the call to impl with the same this/args and return its result.", "Tests then assert on spy.callCount and spy.calls."], "complexity": {"time": "O(1) per call.", "space": "O(c) in the number of recorded calls."}, "pitfalls": ["Storing only the last call instead of all calls.", "Not forwarding this/arguments to impl.", "Forgetting to return impl's result (breaks code that depends on it)."], "takeaway": "Spies verify interactions: wrap, record every call, and optionally forward — the basis of jest.fn() and sinon spies."},
    "tests": [
      { "name": "records call count", "body": "var s = createSpy(); s(); s(); return s.callCount === 2;" },
      { "name": "records arguments", "body": "var s = createSpy(); s(1, 2); s('a'); return __eq(s.calls, [[1,2],['a']]);" },
      { "name": "forwards to impl", "body": "var s = createSpy(function(x){ return x + 1; }); return s(4) === 5;" },
      { "name": "works with no impl", "body": "var s = createSpy(); return s(1) === undefined && s.callCount === 1;" }
    ]
  },
  {
    "id": "test-stub-return",
    "title": "Stub a dependency",
    "cat": "Testing",
    "level": "sr",
    "fn": "testCheckout()",
    "prompt": "Stubs replace a real dependency with canned behavior so a unit test stays isolated. <code>checkout(cart, gateway)</code> calls <code>gateway.charge(amount)</code> and returns <code>{ ok, amount }</code>. Write <code>testCheckout()</code> that passes a <em>stub</em> gateway (no real network) and asserts checkout returns the right amount and that the stub was called once with that amount.",
    "starter": "function checkout(cart, gateway) {\n  var amount = cart.reduce(function (s, i) { return s + i.price; }, 0);\n  var ok = gateway.charge(amount);\n  return { ok: ok, amount: amount };\n}\n\nfunction testCheckout() {\n  // build a stub gateway, call checkout, assert result + interaction\n}\n",
    "hints": ["The stub's charge() should return a canned value and record the amount it received.", "Assert both the return value AND that the dependency was called correctly.", "No real gateway means the test is fast and deterministic."],
    "solution": "function checkout(cart, gateway) {\n  var amount = cart.reduce(function (s, i) { return s + i.price; }, 0);\n  var ok = gateway.charge(amount);\n  return { ok: ok, amount: amount };\n}\n\nfunction testCheckout() {\n  var charged = [];\n  // A stub returns canned data and records how it was called\n  var stub = { charge: function (amount) { charged.push(amount); return true; } };\n  var result = checkout([{ price: 10 }, { price: 5 }], stub);\n  if (result.amount !== 15) throw new Error('amount');\n  if (result.ok !== true) throw new Error('ok');\n  // Verify the interaction: charged once, with the right total\n  if (charged.length !== 1 || charged[0] !== 15) throw new Error('interaction');\n  return true;\n}\n",
    "walkthrough": "<p>To unit-test <code>checkout</code> in isolation, replace the payment gateway with a stub: a stand-in with predictable behavior that also records how it was used.</p><ol><li>Create a stub whose <code>charge</code> returns a canned <code>true</code> and records the amount.</li><li>Call <code>checkout</code> with the stub.</li><li>Assert the returned amount/ok AND that the stub was charged once with the correct amount.</li></ol>",
    "demo": "// ---- Worked example ----\nconsole.log(testCheckout()); // true\n// The real gateway is never touched — fast, deterministic, no network.",
    "detailed": {"problem": "Unit-test a function that depends on an external service by stubbing that dependency.", "intuition": "A unit test should isolate the unit. Injecting a stub for the gateway removes the network, makes the test deterministic, and lets you both control the dependency's response and verify how it was called.", "steps": ["Create a stub object implementing the dependency's interface (charge), returning a canned value.", "Record interactions inside the stub so you can assert on them.", "Call the function under test with the stub injected.", "Assert both the output and the interaction (called once, with the right amount)."], "complexity": {"time": "O(n) to sum the cart.", "space": "O(1)."}, "pitfalls": ["Hitting the real dependency (slow, flaky, non-deterministic).", "Asserting only the return value, not the interaction (or vice versa).", "A stub that does not match the real interface, so the test passes but production breaks."], "takeaway": "Stub external dependencies to isolate the unit: control inputs, observe interactions, avoid the network."},
    "tests": [
      { "name": "checkout test passes", "body": "return testCheckout() === true;" }
    ]
  },
  {
    "id": "test-throws",
    "title": "Assert that code throws",
    "cat": "Testing",
    "level": "core",
    "fn": "expectThrows(fn, expectedMessage)",
    "prompt": "Testing error paths is as important as happy paths. Implement <code>expectThrows(fn, expectedMessage)</code> that runs <code>fn</code> and returns <code>true</code> if it threw an Error whose message includes <code>expectedMessage</code>; it must throw (fail) if <code>fn</code> did <em>not</em> throw.",
    "starter": "function expectThrows(fn, expectedMessage) {\n  // pass only if fn throws and message includes expectedMessage\n}\n",
    "hints": ["Wrap fn() in try/catch.", "If it does NOT throw, that's a test failure — throw yourself.", "If it throws, check the message contains expectedMessage."],
    "solution": "function expectThrows(fn, expectedMessage) {\n  var threw = false;\n  var caught = null;\n  try {\n    fn();\n  } catch (e) {\n    threw = true;\n    caught = e;\n  }\n  // Not throwing is itself a test failure\n  if (!threw) throw new Error('expected function to throw, but it did not');\n  // Optionally assert the error message contains the expected text\n  if (expectedMessage && String(caught.message).indexOf(expectedMessage) === -1) {\n    throw new Error('expected message to include ' + expectedMessage + ' but got ' + caught.message);\n  }\n  return true;\n}\n",
    "walkthrough": "<p>To test a failure path you must capture the throw and assert on it. The subtle bug: if the code does NOT throw, the test should fail — so the absence of a throw is itself an error.</p><ol><li>Run <code>fn</code> in a try/catch, recording whether it threw.</li><li>If it did not throw, throw to fail the test.</li><li>If a message was expected, assert the caught message includes it.</li></ol>",
    "demo": "// ---- Worked example ----\nconsole.log(expectThrows(function(){ throw new Error('bad input'); }, 'bad')); // true\ntry { expectThrows(function(){ return 1; }); } catch (e) { console.log('caught no-throw:', e.message); }",
    "detailed": {"problem": "Implement the 'expect this to throw' assertion used to test error paths.", "intuition": "You cannot assert on a throw without catching it. The key insight learners miss: a function that fails to throw must FAIL the test, so 'no throw' has to be converted into an error itself.", "steps": ["Run fn inside try/catch, tracking whether it threw and capturing the error.", "If it did not throw, throw to mark the test failed.", "If an expected message was provided, assert the caught message contains it.", "Return true only when the throw happened as expected."], "complexity": {"time": "O(1) plus fn's cost.", "space": "O(1)."}, "pitfalls": ["Forgetting to fail when no throw occurs (the most common bug).", "Asserting exact message equality instead of containment (brittle).", "Catching and swallowing without checking the error type/message."], "takeaway": "To test failure, catch the throw and treat 'no throw' as a failure — the shape behind expect(fn).toThrow()."},
    "tests": [
      { "name": "passes when fn throws", "body": "return expectThrows(function(){ throw new Error('x'); }) === true;" },
      { "name": "matches message substring", "body": "return expectThrows(function(){ throw new Error('boom happened'); }, 'boom') === true;" },
      { "name": "fails when fn does not throw", "body": "try { expectThrows(function(){ return 1; }); return false; } catch (e) { return true; }" },
      { "name": "fails on wrong message", "body": "try { expectThrows(function(){ throw new Error('abc'); }, 'xyz'); return false; } catch (e) { return true; }" }
    ]
  },
  {
    "id": "test-runner",
    "title": "Build a tiny test runner",
    "cat": "Testing",
    "level": "hard",
    "fn": "runSuite(tests)",
    "prompt": "Implement a minimal test runner. <code>runSuite(tests)</code> takes an array of <code>{ name, fn }</code>, runs each <code>fn</code> in try/catch, and returns a summary <code>{ passed, failed, results }</code> where <code>results</code> is an array of <code>{ name, ok, error? }</code>. A test passes if its <code>fn</code> does not throw.",
    "starter": "function runSuite(tests) {\n  // run each test, collect pass/fail, return a summary\n}\n",
    "hints": ["A test passes iff its fn doesn't throw.", "Collect a result row per test with ok and an optional error message.", "Tally passed/failed counts."],
    "solution": "function runSuite(tests) {\n  var results = [];\n  var passed = 0;\n  var failed = 0;\n  for (var i = 0; i < tests.length; i++) {\n    var t = tests[i];\n    try {\n      t.fn();\n      // Record a pass\n      results.push({ name: t.name, ok: true });\n      passed++;\n    } catch (e) {\n      // Catch the throw and record a failure with its message — isolation keeps the suite going\n      results.push({ name: t.name, ok: false, error: String(e.message || e) });\n      failed++;\n    }\n  }\n  return { passed: passed, failed: failed, results: results };\n}\n",
    "walkthrough": "<p>A test runner is a loop that treats 'did not throw' as pass and 'threw' as fail, then summarizes.</p><ol><li>Iterate the tests.</li><li>Run each <code>fn</code> in try/catch.</li><li>Record a result row and tally passed/failed.</li><li>Return the summary.</li></ol>",
    "demo": "// ---- Worked example ----\nvar summary = runSuite([\n  { name: 'adds', fn: function(){ if (1+1 !== 2) throw new Error('!'); } },\n  { name: 'broken', fn: function(){ throw new Error('nope'); } }\n]);\nconsole.log(JSON.stringify(summary, null, 2));\n// passed:1, failed:1",
    "detailed": {"problem": "Build the core loop of a test framework: run tests, catch failures, summarize.", "intuition": "Every framework (Jest, Mocha, Vitest) reduces to this: a test is a function, a pass is the absence of a thrown error, and the runner aggregates results. Seeing this demystifies the tooling.", "steps": ["Iterate the registered tests.", "Run each function inside try/catch — no throw is a pass, a throw is a fail (capture the message).", "Push a result row and increment the appropriate tally.", "Return { passed, failed, results } for reporting."], "complexity": {"time": "O(t) in the number of tests (plus each test's own cost).", "space": "O(t) for the results."}, "pitfalls": ["Letting one test's throw abort the whole suite (each must be isolated in try/catch).", "Not capturing the error message, losing debuggability.", "Not handling async tests (a real runner awaits the fn)."], "takeaway": "A test runner is a try/catch loop that aggregates pass/fail — the entire premise of Jest/Mocha/Vitest."},
    "tests": [
      { "name": "counts passes and failures", "body": "var s = runSuite([{name:'a',fn:function(){}},{name:'b',fn:function(){throw new Error('x');}}]); return s.passed===1 && s.failed===1;" },
      { "name": "records error message", "body": "var s = runSuite([{name:'a',fn:function(){throw new Error('boom');}}]); return s.results[0].ok===false && s.results[0].error.indexOf('boom')!==-1;" },
      { "name": "all pass", "body": "var s = runSuite([{name:'a',fn:function(){}},{name:'b',fn:function(){}}]); return s.passed===2 && s.failed===0;" },
      { "name": "empty suite", "body": "var s = runSuite([]); return s.passed===0 && s.failed===0 && __eq(s.results, []);" }
    ]
  },
  {
    "id": "test-fake-timer",
    "title": "Test time-dependent code",
    "cat": "Testing",
    "level": "hard",
    "fn": "testDebounceCalls()",
    "prompt": "Testing timers without waiting requires controlling the clock. A simple <code>debounce(fn, wait)</code> is given plus a <code>FakeClock</code> that lets you advance time manually. Write <code>testDebounceCalls()</code> proving that rapid calls collapse into ONE call only after the wait elapses. Return <code>true</code> on success.",
    "starter": "function makeClock() {\n  var time = 0; var timers = [];\n  return {\n    setTimeout: function (fn, delay) { timers.push({ at: time + delay, fn: fn }); },\n    tick: function (ms) {\n      time += ms;\n      timers.filter(function (t) { return t.at <= time; }).forEach(function (t) { t.fn(); });\n      timers = timers.filter(function (t) { return t.at > time; });\n    }\n  };\n}\nfunction debounce(fn, wait, clock) {\n  var pending = false;\n  return function () {\n    if (!pending) {}\n    pending = true;\n    clock.setTimeout(function () { pending = false; fn(); }, wait);\n  };\n}\n\nfunction testDebounceCalls() {\n  // use a fake clock: call rapidly, advance time, assert fn ran once\n}\n",
    "hints": ["Use a spy/counter for fn.", "Call the debounced function several times before advancing the clock.", "Tick past the wait, then assert the counter is 1."],
    "solution": "function makeClock() {\n  var time = 0; var timers = [];\n  return {\n    setTimeout: function (fn, delay) { timers.push({ at: time + delay, fn: fn }); },\n    // Advance virtual time and fire any timers now due\n    tick: function (ms) {\n      time += ms;\n      // Run only the timers whose scheduled time has passed\n      var due = timers.filter(function (t) { return t.at <= time; });\n      timers = timers.filter(function (t) { return t.at > time; });\n      due.forEach(function (t) { t.fn(); });\n    }\n  };\n}\nfunction debounce(fn, wait, clock) {\n  var handle = null;\n  return function () {\n    if (handle !== null) handle.cancelled = true;\n    var h = { cancelled: false };\n    handle = h;\n    clock.setTimeout(function () { if (!h.cancelled) fn(); }, wait);\n  };\n}\n\nfunction testDebounceCalls() {\n  var clock = makeClock();\n  var count = 0;\n  var d = debounce(function () { count++; }, 100, clock);\n  // Three rapid calls — debounce should collapse them to one\n  d(); d(); d();\n  clock.tick(50);\n  if (count !== 0) throw new Error('fired too early: ' + count);\n  clock.tick(60);\n  // After the full delay, exactly one call fires (fake timers make this deterministic)\n  if (count !== 1) throw new Error('expected exactly 1 call, got ' + count);\n  return true;\n}\n",
    "walkthrough": "<p>Real timers make tests slow and flaky. A fake clock lets you advance time deterministically and assert exactly when callbacks fire.</p><ol><li>Inject a fake clock with a manual <code>tick</code>.</li><li>Call the debounced function rapidly, then tick less than the wait — assert it has NOT fired.</li><li>Tick past the wait — assert it fired exactly once.</li></ol>",
    "demo": "// ---- Worked example ----\nconsole.log(testDebounceCalls()); // true\n// No real waiting — the clock is advanced manually, so the test is instant and stable.",
    "detailed": {"problem": "Test debounce — time-dependent behavior — without real waiting or flakiness.", "intuition": "Depending on the real clock makes timer tests slow and non-deterministic. Frameworks provide fake timers (jest.useFakeTimers, vi.useFakeTimers) to control time; you advance it explicitly and assert callback firing precisely.", "steps": ["Inject a controllable clock instead of the global setTimeout.", "Trigger the behavior (rapid calls) and advance time below the threshold; assert nothing fired.", "Advance past the threshold; assert the callback fired exactly once.", "Use a counter/spy to observe the call count."], "complexity": {"time": "O(t) in queued timers per tick.", "space": "O(t) for pending timers."}, "pitfalls": ["Using real setTimeout, making the test slow and flaky.", "Not testing the 'has not fired yet' state before the threshold.", "Forgetting that debounce should collapse multiple calls into one."], "takeaway": "Control the clock to test timers deterministically — the principle behind fake-timer APIs in every framework."},
    "tests": [
      { "name": "debounce collapses to one call", "body": "return testDebounceCalls() === true;" }
    ]
  },
  {
    "id": "test-parameterized",
    "title": "Parameterized (table-driven) tests",
    "cat": "Testing",
    "level": "core",
    "fn": "runCases(fn, cases)",
    "prompt": "When one function needs many input/output checks, table-driven tests keep things DRY. Implement <code>runCases(fn, cases)</code> where <code>cases</code> is an array of <code>{ input, expected }</code> (input is an args array). It returns <code>true</code> if <code>fn(...input)</code> deep-equals <code>expected</code> for every case, and throws on the first mismatch (naming the failing case index).",
    "starter": "function runCases(fn, cases) {\n  // run fn against each case; throw on first mismatch\n}\n",
    "hints": ["Loop the cases, applying fn to each input array.", "Deep-compare the result to expected.", "On mismatch throw an error naming the index and values."],
    "solution": "function runCases(fn, cases) {\n  // Run the same assertion over a table of input/expected cases\n  for (var i = 0; i < cases.length; i++) {\n    var c = cases[i];\n    var actual = fn.apply(null, c.input);\n    // Deep-compare per case, reporting which case index failed\n    if (JSON.stringify(actual) !== JSON.stringify(c.expected)) {\n      throw new Error('case ' + i + ': expected ' + JSON.stringify(c.expected) + ' got ' + JSON.stringify(actual));\n    }\n  }\n  return true;\n}\n",
    "walkthrough": "<p>Table-driven tests express many cases as data, so adding a case is one row, not a new test block.</p><ol><li>Iterate the cases.</li><li>Apply <code>fn</code> to each input array.</li><li>Deep-compare to <code>expected</code>; throw with the case index on mismatch.</li></ol>",
    "demo": "// ---- Worked example ----\nfunction add(a, b) { return a + b; }\nconsole.log(runCases(add, [\n  { input: [1, 2], expected: 3 },\n  { input: [-1, 1], expected: 0 },\n  { input: [0, 0], expected: 0 }\n])); // true",
    "detailed": {"problem": "Implement a parameterized (table-driven) test helper that runs one function against many input/output rows.", "intuition": "Repeating the same assertion structure for many inputs is noisy. Expressing cases as a table (data) and looping keeps tests DRY and makes adding a case trivial — the idea behind it.each / test.each.", "steps": ["Iterate the array of { input, expected } cases.", "Apply the function to each input argument array.", "Deep-compare the result to the expected value.", "Throw on the first mismatch, naming the case index for fast debugging; return true if all pass."], "complexity": {"time": "O(k) in the number of cases (plus fn's cost).", "space": "O(1)."}, "pitfalls": ["A failing case that does not identify WHICH case failed.", "Reference comparison instead of deep equality.", "Stopping silently instead of throwing on mismatch."], "takeaway": "Table-driven tests turn many cases into data rows — the pattern behind test.each / it.each."},
    "tests": [
      { "name": "all cases pass", "body": "function add(a,b){return a+b;} return runCases(add, [{input:[1,2],expected:3},{input:[2,2],expected:4}]) === true;" },
      { "name": "throws on first mismatch", "body": "function add(a,b){return a+b;} try { runCases(add, [{input:[1,1],expected:2},{input:[1,1],expected:99}]); return false; } catch(e){ return e.message.indexOf('case 1')!==-1; }" },
      { "name": "deep-equals arrays", "body": "function dup(x){return [x,x];} return runCases(dup, [{input:[3],expected:[3,3]}]) === true;" }
    ]
  }
];
