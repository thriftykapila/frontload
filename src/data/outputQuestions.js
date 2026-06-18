// Guess-the-output bank. CONVENTION: choices[0] is the correct output (answer: 0).
// OutputMode shuffles choices on display. Verified by executing every snippet.
export const outputQuestions = [
  {
    "id": "p1",
    "topic": "Hoisting",
    "code": "console.log(a);\nvar a = 10;\nconsole.log(a);",
    "choices": [
      "undefined\n10",
      "10\n10",
      "ReferenceError",
      "undefined\nundefined"
    ],
    "answer": 0,
    "explanation": "<code>var a</code> is hoisted and initialised to <code>undefined</code>; only the assignment stays in place. So the first log is <code>undefined</code>, the second is <code>10</code>."
  },
  {
    "id": "p2",
    "topic": "TDZ",
    "code": "console.log(b);\nlet b = 20;",
    "choices": [
      "ReferenceError: Cannot access 'b' before initialization",
      "undefined",
      "20",
      "null"
    ],
    "answer": 0,
    "explanation": "<code>let</code> and <code>const</code> are hoisted but sit in the Temporal Dead Zone from the start of the block until the declaration line. Touching them in that window throws."
  },
  {
    "id": "p3",
    "topic": "Hoisting",
    "code": "foo();\nbar();\nfunction foo() { console.log(\"foo\"); }\nvar bar = function () { console.log(\"bar\"); };",
    "choices": [
      "foo\nTypeError: bar is not a function",
      "foo\nbar",
      "TypeError: foo is not a function",
      "bar\nfoo"
    ],
    "answer": 0,
    "explanation": "A function declaration is hoisted whole, so <code>foo()</code> works. <code>bar</code> is a <code>var</code>, hoisted as <code>undefined</code>, so calling it throws a <code>TypeError</code>."
  },
  {
    "id": "p4",
    "topic": "TDZ",
    "code": "console.log(typeof x);\nconsole.log(typeof y);\nlet y = 1;",
    "choices": [
      "undefined\nReferenceError: Cannot access 'y' before initialization",
      "undefined\nundefined",
      "undefined\nnumber",
      "ReferenceError: x is not defined"
    ],
    "answer": 0,
    "explanation": "<code>typeof</code> on a totally undeclared identifier (<code>x</code>) is safe and yields <code>\"undefined\"</code>. But <code>y</code> is in its TDZ, so even <code>typeof</code> throws."
  },
  {
    "id": "p5",
    "topic": "Scope",
    "code": "var x = 1;\n{ var x = 2; }\nconsole.log(x);\nlet z = 1;\n{ let z = 2; }\nconsole.log(z);",
    "choices": [
      "2\n1",
      "1\n1",
      "2\n2",
      "1\n2"
    ],
    "answer": 0,
    "explanation": "<code>var</code> is function-scoped, so the inner <code>x</code> is the same variable (2). <code>let</code> is block-scoped, so the inner <code>z</code> is a separate binding and the outer stays 1."
  },
  {
    "id": "p6",
    "topic": "Hoisting",
    "code": "console.log(typeof foo);\nvar foo = \"hi\";\nfunction foo() {}",
    "choices": [
      "function",
      "undefined",
      "string",
      "object"
    ],
    "answer": 0,
    "explanation": "At hoist time both a <code>var foo</code> and a <code>function foo</code> are registered, and the function definition wins. The <code>\"hi\"</code> assignment only runs later, after the log."
  },
  {
    "id": "p7",
    "topic": "Closures",
    "code": "for (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i), 0);\n}",
    "choices": [
      "3\n3\n3",
      "0\n1\n2",
      "0\n0\n0",
      "1\n2\n3"
    ],
    "answer": 0,
    "explanation": "There is a single function-scoped <code>i</code>. The callbacks run after the loop finishes, by which time <code>i</code> is 3. All three closures share that one binding."
  },
  {
    "id": "p8",
    "topic": "Closures",
    "code": "for (let i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i), 0);\n}",
    "choices": [
      "0\n1\n2",
      "3\n3\n3",
      "0\n0\n0",
      "1\n2\n3"
    ],
    "answer": 0,
    "explanation": "<code>let</code> creates a fresh binding of <code>i</code> for every iteration, so each callback closes over its own value."
  },
  {
    "id": "p9",
    "topic": "Closures",
    "code": "for (var i = 0; i < 3; i++) {\n  ((j) => setTimeout(() => console.log(j), 0))(i);\n}",
    "choices": [
      "0\n1\n2",
      "3\n3\n3",
      "0\n0\n0",
      "2\n1\n0"
    ],
    "answer": 0,
    "explanation": "The immediately-invoked arrow captures the current <code>i</code> as its own parameter <code>j</code> on each iteration, giving each timeout a private copy."
  },
  {
    "id": "p10",
    "topic": "Closures",
    "code": "function counter() { let c = 0; return () => ++c; }\nconst a = counter(), b = counter();\nconsole.log(a(), a(), b());",
    "choices": [
      "1 2 1",
      "1 2 3",
      "1 1 1",
      "2 2 1"
    ],
    "answer": 0,
    "explanation": "Each call to <code>counter()</code> creates a separate <code>c</code>. Arguments evaluate left to right: <code>a()</code> is 1, <code>a()</code> is 2, then the independent <code>b()</code> is 1."
  },
  {
    "id": "p11",
    "topic": "Closures",
    "code": "const fns = [];\nfor (var i = 0; i < 3; i++) fns.push(() => i);\nconsole.log(fns.map(f => f()));",
    "choices": [
      "[ 3, 3, 3 ]",
      "[ 0, 1, 2 ]",
      "[ 0, 0, 0 ]",
      "[ 1, 2, 3 ]"
    ],
    "answer": 0,
    "explanation": "Every pushed function closes over the one shared <code>var i</code>, which is 3 after the loop ends."
  },
  {
    "id": "p12",
    "topic": "this",
    "code": "const obj = {\n  val: 42,\n  regular() { return this.val; },\n  arrow: () => this?.val,\n};\nconsole.log(obj.regular());\nconsole.log(obj.arrow());",
    "choices": [
      "42\nundefined",
      "42\n42",
      "undefined\nundefined",
      "42\nReferenceError"
    ],
    "answer": 0,
    "explanation": "A regular method's <code>this</code> is the object it is called on. An arrow has no own <code>this</code>; it uses the enclosing scope, where <code>val</code> does not exist."
  },
  {
    "id": "p13",
    "topic": "this",
    "code": "const obj = {\n  val: 1,\n  start() {\n    setTimeout(function () { console.log(\"reg\", this?.val); }, 0);\n    setTimeout(() => console.log(\"arrow\", this.val), 0);\n  },\n};\nobj.start();",
    "choices": [
      "reg undefined\narrow 1",
      "reg 1\narrow 1",
      "reg undefined\narrow undefined",
      "arrow 1\nreg undefined"
    ],
    "answer": 0,
    "explanation": "The function callback loses the <code>obj</code> binding (its <code>this</code> is not <code>obj</code>). The arrow keeps the lexical <code>this</code> from <code>start()</code>, which is <code>obj</code>."
  },
  {
    "id": "p14",
    "topic": "this",
    "code": "function intro(city) { return `${this.name} from ${city}`; }\nconst p = { name: \"Asha\" };\nconsole.log(intro.call(p, \"Pune\"));\nconsole.log(intro.apply(p, [\"Delhi\"]));\nconsole.log(intro.bind(p)(\"Goa\"));",
    "choices": [
      "Asha from Pune\nAsha from Delhi\nAsha from Goa",
      "undefined from Pune\nundefined from Delhi\nundefined from Goa",
      "Asha from Goa\nAsha from Goa\nAsha from Goa",
      "Asha from Pune\nAsha from Delhi\nTypeError"
    ],
    "answer": 0,
    "explanation": "<code>call</code> and <code>apply</code> both set <code>this = p</code> and invoke immediately (args list vs args array). <code>bind</code> returns a new function permanently bound to <code>p</code>."
  },
  {
    "id": "p15",
    "topic": "this",
    "code": "function who() { return this.id; }\nconst f = who.bind({ id: \"A\" });\nconsole.log(f.call({ id: \"B\" }));",
    "choices": [
      "A",
      "B",
      "undefined",
      "TypeError"
    ],
    "answer": 0,
    "explanation": "Once a function is bound, its <code>this</code> is fixed. A later <code>call</code>/<code>apply</code>/<code>bind</code> cannot override it — the original binding wins."
  },
  {
    "id": "p16",
    "topic": "this",
    "code": "function f() { \"use strict\"; return this; }\nconsole.log(f());",
    "choices": [
      "undefined",
      "{}",
      "[object global]",
      "null"
    ],
    "answer": 0,
    "explanation": "In strict mode a plain function call has <code>this === undefined</code> (not the global object). Without <code>\"use strict\"</code> this would be the global object."
  },
  {
    "id": "p17",
    "topic": "Event loop",
    "code": "console.log(\"A\");\nsetTimeout(() => console.log(\"B\"), 0);\nPromise.resolve().then(() => console.log(\"C\"));\nconsole.log(\"D\");",
    "choices": [
      "A\nD\nC\nB",
      "A\nB\nC\nD",
      "A\nD\nB\nC",
      "A\nC\nD\nB"
    ],
    "answer": 0,
    "explanation": "Synchronous code first (A, D). Then the microtask queue drains (C) before any macrotask (the <code>setTimeout</code>, B)."
  },
  {
    "id": "p18",
    "topic": "Event loop",
    "code": "Promise.resolve().then(() => console.log(1));\nqueueMicrotask(() => console.log(2));\nPromise.resolve().then(() => console.log(3));",
    "choices": [
      "1\n2\n3",
      "1\n3\n2",
      "2\n1\n3",
      "3\n2\n1"
    ],
    "answer": 0,
    "explanation": "<code>queueMicrotask</code> and <code>.then</code> callbacks land in the same microtask queue and run in FIFO order of enqueueing."
  },
  {
    "id": "p19",
    "topic": "Event loop",
    "code": "console.log('start');\nsetTimeout(() => {\n  console.log('timeout1');\n  Promise.resolve().then(() => console.log('promise in timeout'));\n}, 0);\nPromise.resolve().then(() => {\n  console.log('promise1');\n  setTimeout(() => console.log('timeout in promise'), 0);\n});\nconsole.log('end');",
    "choices": [
      "start\nend\npromise1\ntimeout1\npromise in timeout\ntimeout in promise",
      "start\nend\ntimeout1\npromise1\npromise in timeout\ntimeout in promise",
      "start\npromise1\nend\ntimeout1\npromise in timeout\ntimeout in promise",
      "start\nend\npromise1\ntimeout1\ntimeout in promise\npromise in timeout"
    ],
    "answer": 0,
    "explanation": "Sync: start, end. Microtask: promise1 (which queues a macrotask). Macrotask timeout1 runs, then its microtask drains before the next macrotask."
  },
  {
    "id": "p20",
    "topic": "Event loop",
    "code": "async function f() {\n  console.log(1);\n  await null;\n  console.log(2);\n}\nconsole.log(3);\nf();\nconsole.log(4);",
    "choices": [
      "3\n1\n4\n2",
      "1\n2\n3\n4",
      "3\n1\n2\n4",
      "3\n4\n1\n2"
    ],
    "answer": 0,
    "explanation": "<code>console.log(3)</code> runs, then <code>f()</code> runs synchronously to the <code>await</code> (logging 1). <code>await</code> defers the rest as a microtask, so 4 logs, then 2."
  },
  {
    "id": "p21",
    "topic": "Event loop",
    "code": "setTimeout(() => {\n  console.log('timer1');\n  setTimeout(() => console.log('timer3'), 0);\n  Promise.reject('timer4').then(null, console.log);\n}, 0);\nsetTimeout(() => {\n  console.log('timer2');\n  Promise.resolve('timer5').then(console.log);\n}, 0);",
    "choices": [
      "timer1\ntimer4\ntimer2\ntimer5\ntimer3",
      "timer1\ntimer2\ntimer3\ntimer4\ntimer5",
      "timer1\ntimer3\ntimer4\ntimer2\ntimer5",
      "timer1\ntimer4\ntimer3\ntimer2\ntimer5"
    ],
    "answer": 0,
    "explanation": "Macrotasks start as [t1, t2]. t1 logs, queues timer3 at the tail, then a rejected promise queues a microtask, so timer4 drains. t2 logs, queues timer5. Finally timer3 runs."
  },
  {
    "id": "p22",
    "topic": "async",
    "code": "const wait = (x) => new Promise((r) => setTimeout(() => r(x), x));\nasync function run() {\n  for (const t of [100, 50]) {\n    const v = await wait(t);\n    console.log(v);\n  }\n}\nrun();",
    "choices": [
      "100\n50",
      "50\n100",
      "100",
      "50"
    ],
    "answer": 0,
    "explanation": "Each <code>await</code> pauses the loop until that promise settles, so values log in array order (100 then 50) even though 50 ms is shorter."
  },
  {
    "id": "p23",
    "topic": "async",
    "code": "const wait = (x) => new Promise((r) => setTimeout(() => r(x), x));\n[100, 50].forEach(async (t) => {\n  const v = await wait(t);\n  console.log(v);\n});\nconsole.log(\"done\");",
    "choices": [
      "done\n50\n100",
      "done\n100\n50",
      "50\n100\ndone",
      "100\n50\ndone"
    ],
    "answer": 0,
    "explanation": "<code>forEach</code> ignores the returned promises, so both timers start together and <code>done</code> logs synchronously. The 50 ms timer resolves before the 100 ms one."
  },
  {
    "id": "p24",
    "topic": "Promises",
    "code": "console.log(\"A\");\nnew Promise((resolve) => {\n  console.log(\"B\");\n  resolve();\n}).then(() => console.log(\"C\"));\nconsole.log(\"D\");",
    "choices": [
      "A\nB\nD\nC",
      "A\nB\nC\nD",
      "A\nD\nB\nC",
      "A\nD\nC\nB"
    ],
    "answer": 0,
    "explanation": "The executor passed to <code>new Promise</code> runs immediately and synchronously (so B is before D). Only the <code>.then</code> callback is deferred to the microtask queue (C)."
  },
  {
    "id": "p25",
    "topic": "Promises",
    "code": "const promise = new Promise((resolve, reject) => {\n  console.log(1);\n  setTimeout(() => {\n    console.log(\"timerStart\");\n    resolve(\"success\");\n    console.log(\"timerEnd\");\n  }, 0);\n  console.log(2);\n});\npromise.then((res) => {\n  console.log(res);\n});\nconsole.log(4);",
    "choices": [
      "1\n2\n4\ntimerStart\ntimerEnd\nsuccess",
      "1\n2\n4\ntimerStart\nsuccess\ntimerEnd",
      "1\n2\ntimerStart\ntimerEnd\nsuccess\n4",
      "1\n2\n4\nsuccess\ntimerStart\ntimerEnd"
    ],
    "answer": 0,
    "explanation": "Executor runs synchronously: 1, schedule timer, 2. After 4, the timer runs: timerStart, resolve() queues the <code>.then</code>, timerEnd; then the microtask drains: success."
  },
  {
    "id": "p26",
    "topic": "Promises",
    "code": "const promise1 = new Promise((resolve, reject) => {\n  console.log(1);\n});\npromise1.then(() => {\n  console.log(3);\n});\nconsole.log(4);",
    "choices": [
      "1\n4",
      "1\n4\n3",
      "1\n3\n4",
      "1"
    ],
    "answer": 0,
    "explanation": "The executor logs 1 but never calls <code>resolve</code> or <code>reject</code>, so the promise stays pending forever. Its <code>.then</code> never runs, so 3 is never printed."
  },
  {
    "id": "p28",
    "topic": "Event loop",
    "code": "setTimeout(() => {\n  console.log('timer1');\n  Promise.resolve().then(() => console.log('promise1'));\n}, 0);\nsetTimeout(() => console.log('timer2'), 0);\nconsole.log('start');",
    "choices": [
      "start\ntimer1\npromise1\ntimer2",
      "start\ntimer1\ntimer2\npromise1",
      "start\npromise1\ntimer1\ntimer2",
      "timer1\npromise1\ntimer2\nstart"
    ],
    "answer": 0,
    "explanation": "<code>start</code> logs synchronously. timer1 runs and queues a microtask; before the next macrotask the microtask drains (promise1). Then timer2 runs."
  },
  {
    "id": "p29",
    "topic": "Event loop",
    "code": "Promise.resolve().then(() => {\n  console.log('promise1');\n  setTimeout(() => console.log('timer2'), 0);\n});\nsetTimeout(() => {\n  console.log('timer1');\n  Promise.resolve().then(() => console.log('promise2'));\n}, 0);\nconsole.log('start');",
    "choices": [
      "start\npromise1\ntimer1\npromise2\ntimer2",
      "start\ntimer1\npromise1\npromise2\ntimer2",
      "start\npromise1\ntimer1\ntimer2\npromise2",
      "promise1\nstart\ntimer1\npromise2\ntimer2"
    ],
    "answer": 0,
    "explanation": "Sync logs start and queues a microtask + a macrotask (timer1). Microtask first: promise1 (schedules timer2). Macrotask timer1 + its microtask promise2. Finally timer2."
  },
  {
    "id": "p30",
    "topic": "Event loop",
    "code": "console.log('A');\nsetTimeout(() => console.log('B'), 0);\nPromise.resolve()\n  .then(() => console.log('C'))\n  .then(() => console.log('D'))\n  .then(() => console.log('E'));\nconsole.log('F');",
    "choices": [
      "A\nF\nC\nD\nE\nB",
      "A\nF\nB\nC\nD\nE",
      "A\nF\nC\nD\nB\nE",
      "A\nC\nD\nE\nF\nB"
    ],
    "answer": 0,
    "explanation": "After the sync logs (A, F), the whole microtask chain drains before the timer. Each <code>.then</code> schedules the next as a new microtask, so C, D, E all precede B."
  },
  {
    "id": "p31",
    "topic": "Event loop",
    "code": "setTimeout(() => console.log(1), 100);\nsetTimeout(() => console.log(2), 0);\nsetTimeout(() => console.log(3), 50);\nconsole.log(4);",
    "choices": [
      "4\n2\n3\n1",
      "4\n1\n2\n3",
      "4\n2\n1\n3",
      "1\n2\n3\n4"
    ],
    "answer": 0,
    "explanation": "4 is synchronous. Timer callbacks become due after their delays, so they run shortest-first: 2 (0 ms), 3 (50 ms), 1 (100 ms) — independent of registration order."
  },
  {
    "id": "p32",
    "topic": "Event loop",
    "code": "const p = new Promise((res) => res(1));\np.then((v) => console.log(v));\nconsole.log(2);\nPromise.resolve().then(() => console.log(3));\nconsole.log(4);",
    "choices": [
      "2\n4\n1\n3",
      "1\n2\n3\n4",
      "2\n4\n3\n1",
      "1\n3\n2\n4"
    ],
    "answer": 0,
    "explanation": "<code>p</code> resolves immediately, queuing its <code>.then</code> (1) first. Sync logs 2; the second <code>.then</code> (3) is queued; sync logs 4. Microtasks drain in order: 1 then 3."
  },
  {
    "id": "p33",
    "topic": "Coercion",
    "code": "console.log([] == ![]);",
    "choices": [
      "true",
      "false",
      "TypeError",
      "undefined"
    ],
    "answer": 0,
    "explanation": "<code>![]</code> is <code>false</code>, i.e. 0. Then <code>[] == 0</code>: the array becomes <code>\"\"</code> then 0, and <code>0 == 0</code> is true."
  },
  {
    "id": "p34",
    "topic": "Coercion",
    "code": "console.log(\"b\" + \"a\" + + \"a\" + \"a\");",
    "choices": [
      "baNaNa",
      "baaa",
      "baNaN",
      "NaN"
    ],
    "answer": 0,
    "explanation": "The unary <code>+ \"a\"</code> is <code>NaN</code>. So it is <code>\"b\" + \"a\" + NaN + \"a\"</code>, all string concatenation, giving <code>\"baNaNa\"</code>."
  },
  {
    "id": "p35",
    "topic": "Coercion",
    "code": "console.log([] + {});\nconsole.log(typeof ([] + {}));",
    "choices": [
      "[object Object]\nstring",
      "[object Object]\nobject",
      "0\nnumber",
      "{}\nstring"
    ],
    "answer": 0,
    "explanation": "<code>[]</code> stringifies to <code>\"\"</code> and <code>{}</code> to <code>\"[object Object]\"</code>; <code>+</code> concatenates them into a string."
  },
  {
    "id": "p36",
    "topic": "Equality",
    "code": "console.log(null == undefined);\nconsole.log(null === undefined);\nconsole.log(null == 0);\nconsole.log(undefined == 0);",
    "choices": [
      "true\nfalse\nfalse\nfalse",
      "true\ntrue\nfalse\nfalse",
      "true\nfalse\ntrue\nfalse",
      "false\nfalse\nfalse\nfalse"
    ],
    "answer": 0,
    "explanation": "<code>null == undefined</code> is true by spec, but <code>===</code> is false. Neither coerces to a number for <code>==</code>, so both comparisons with 0 are false."
  },
  {
    "id": "p37",
    "topic": "Equality",
    "code": "console.log(NaN === NaN);\nconsole.log([NaN].includes(NaN));\nconsole.log([NaN].indexOf(NaN));",
    "choices": [
      "false\ntrue\n-1",
      "false\nfalse\n-1",
      "true\ntrue\n0",
      "false\ntrue\n0"
    ],
    "answer": 0,
    "explanation": "<code>===</code> says <code>NaN !== NaN</code>. <code>includes</code> uses SameValueZero, which matches NaN. <code>indexOf</code> uses strict equality, which never matches NaN, so -1."
  },
  {
    "id": "p38",
    "topic": "Coercion",
    "code": "console.log(1 + \"2\" + 3);\nconsole.log(1 + 2 + \"3\");\nconsole.log(\"5\" - 2);\nconsole.log(\"5\" + 2);",
    "choices": [
      "123\n33\n3\n52",
      "123\n33\n3\n7",
      "6\n6\n3\n52",
      "123\n6\n3\n52"
    ],
    "answer": 0,
    "explanation": "<code>+</code> with any string concatenates left to right (123, 33). <code>-</code> has no string meaning, so it coerces to numbers (3). <code>\"5\" + 2</code> concatenates to 52."
  },
  {
    "id": "p40",
    "topic": "Coercion",
    "code": "console.log(1 < 2 < 3);\nconsole.log(3 > 2 > 1);",
    "choices": [
      "true\nfalse",
      "true\ntrue",
      "false\nfalse",
      "false\ntrue"
    ],
    "answer": 0,
    "explanation": "Left to right: <code>1 < 2</code> is true, then <code>true < 3</code> is <code>1 < 3</code> is true. But <code>3 > 2</code> is true, then <code>true > 1</code> is <code>1 > 1</code> is false."
  },
  {
    "id": "p41",
    "topic": "Numbers",
    "code": "console.log(0.1 + 0.2);\nconsole.log(0.1 + 0.2 === 0.3);",
    "choices": [
      "0.30000000000000004\nfalse",
      "0.3\ntrue",
      "0.3\nfalse",
      "0.30000000000000004\ntrue"
    ],
    "answer": 0,
    "explanation": "IEEE-754 doubles cannot represent 0.1 or 0.2 exactly, so the sum is slightly off and the strict comparison fails. Compare with a small epsilon instead."
  },
  {
    "id": "p42",
    "topic": "Numbers",
    "code": "console.log(typeof NaN);\nconsole.log(Number(\"abc\"));\nconsole.log(parseInt(\"08\"));\nconsole.log(parseInt(\"12px\"));",
    "choices": [
      "number\nNaN\n8\n12",
      "NaN\nNaN\n8\n12",
      "number\nNaN\n0\n12",
      "number\nNaN\n8\nNaN"
    ],
    "answer": 0,
    "explanation": "<code>NaN</code> is of type <code>\"number\"</code>. <code>Number(\"abc\")</code> is NaN. Modern <code>parseInt(\"08\")</code> is 8, and <code>parseInt(\"12px\")</code> reads the leading integer, 12."
  },
  {
    "id": "p43",
    "topic": "Numbers",
    "code": "console.log(1 / 0);\nconsole.log(-1 / 0);\nconsole.log(0 / 0);\nconsole.log(typeof Infinity);",
    "choices": [
      "Infinity\n-Infinity\nNaN\nnumber",
      "Infinity\n-Infinity\n0\nnumber",
      "Error\nError\nNaN\nnumber",
      "Infinity\n-Infinity\nNaN\nInfinity"
    ],
    "answer": 0,
    "explanation": "Dividing a non-zero number by zero gives signed <code>Infinity</code>; <code>0/0</code> is indeterminate, NaN. <code>Infinity</code> itself is a number."
  },
  {
    "id": "p44",
    "topic": "Objects",
    "code": "const obj = {};\nobj[1] = \"a\";\nobj[\"1\"] = \"b\";\nobj[true] = \"c\";\nconsole.log(obj);\nconsole.log(Object.keys(obj));",
    "choices": [
      "{ '1': 'b', true: 'c' }\n[ '1', 'true' ]",
      "{ '1': 'a', true: 'c' }\n[ '1', 'true' ]",
      "{ 1: 'a', '1': 'b', true: 'c' }\n[ '1', 'true' ]",
      "{ '1': 'b', 'true': 'c' }\n[ '1', true ]"
    ],
    "answer": 0,
    "explanation": "Property keys are coerced to strings. <code>1</code> and <code>\"1\"</code> are the same key, so \"b\" overwrites \"a\". <code>true</code> becomes the key <code>\"true\"</code>."
  },
  {
    "id": "p45",
    "topic": "Objects",
    "code": "const arr = [1, 2];\narr.push(3);\nconsole.log(arr);\nconst o = { a: 1 };\no.a = 2;\nconsole.log(o);",
    "choices": [
      "[ 1, 2, 3 ]\n{ a: 2 }",
      "[ 1, 2, 3 ]\n{ a: 1 }",
      "[ 1, 2 ]\n{ a: 2 }",
      "[ 1, 2, 3 ]\nTypeError"
    ],
    "answer": 0,
    "explanation": "<code>const</code> only forbids rebinding the variable; the object or array it points to is still mutable."
  },
  {
    "id": "p46",
    "topic": "References",
    "code": "const a = { x: 1, nested: { y: 2 } };\nconst b = { ...a };\nb.x = 9;\nb.nested.y = 99;\nconsole.log(a.x, a.nested.y);",
    "choices": [
      "1 99",
      "9 99",
      "1 2",
      "9 2"
    ],
    "answer": 0,
    "explanation": "Spread is a shallow copy. <code>b.x</code> is a fresh slot (so <code>a.x</code> stays 1), but <code>b.nested</code> is the same reference as <code>a.nested</code>, so mutating it changes both."
  },
  {
    "id": "p47",
    "topic": "Objects",
    "code": "const obj = Object.freeze({ a: 1, nested: { b: 2 } });\nobj.a = 10;\nobj.nested.b = 20;\nconsole.log(obj.a, obj.nested.b);",
    "choices": [
      "1 20",
      "10 20",
      "1 2",
      "10 2"
    ],
    "answer": 0,
    "explanation": "<code>Object.freeze</code> only locks the top level. The assignment to <code>obj.a</code> is ignored (in sloppy mode), but the nested object is not frozen, so <code>b</code> becomes 20."
  },
  {
    "id": "p48",
    "topic": "Functions",
    "code": "function f(a, b = a + 1) { return [a, b]; }\nconsole.log(f(5));\nconsole.log(f(5, 0));",
    "choices": [
      "[ 5, 6 ]\n[ 5, 0 ]",
      "[ 5, 6 ]\n[ 5, 6 ]",
      "[ 5, 6 ]\n[ 5, 1 ]",
      "[ 5, undefined ]\n[ 5, 0 ]"
    ],
    "answer": 0,
    "explanation": "A default is used only when the argument is <code>undefined</code>. <code>f(5)</code> gives <code>b = 6</code>. An explicit 0 is a real value, so it is kept."
  },
  {
    "id": "p49",
    "topic": "Functions",
    "code": "function reg() { return arguments.length; }\nconst arrow = (...args) => args.length;\nconsole.log(reg(1, 2, 3));\nconsole.log(arrow(1, 2, 3));",
    "choices": [
      "3\n3",
      "3\nundefined",
      "undefined\n3",
      "0\n3"
    ],
    "answer": 0,
    "explanation": "Regular functions get an <code>arguments</code> object. Arrows do not — you use rest params instead. Both report 3 here."
  },
  {
    "id": "p50",
    "topic": "Functions",
    "code": "function f(a = b, b = 2) { return a; }\ntry { console.log(f()); } catch (e) { console.log(e.name); }",
    "choices": [
      "ReferenceError",
      "2",
      "undefined",
      "TypeError"
    ],
    "answer": 0,
    "explanation": "Default values are evaluated left to right in their own scope. <code>a = b</code> reads <code>b</code> while it is still in the TDZ, throwing a <code>ReferenceError</code>."
  },
  {
    "id": "p51",
    "topic": "References",
    "code": "function mutate(o, n) { o.v = 99; n = 99; }\nconst obj = { v: 1 };\nlet num = 1;\nmutate(obj, num);\nconsole.log(obj.v, num);",
    "choices": [
      "99 1",
      "99 99",
      "1 1",
      "1 99"
    ],
    "answer": 0,
    "explanation": "The object's reference is copied, so mutating a property is visible outside (99). The primitive is copied by value, so reassigning the parameter does not affect <code>num</code> (1)."
  },
  {
    "id": "p52",
    "topic": "Promises",
    "code": "Promise.resolve(1)\n  .then((x) => x + 1)\n  .then((x) => { console.log(x); })\n  .then((x) => console.log(x));",
    "choices": [
      "2\nundefined",
      "2\n2",
      "undefined\nundefined",
      "2\n3"
    ],
    "answer": 0,
    "explanation": "The first <code>then</code> returns 2. The second logs 2 but returns nothing, so the third <code>then</code> receives <code>undefined</code>."
  },
  {
    "id": "p53",
    "topic": "Promises",
    "code": "Promise.resolve()\n  .then(() => { throw new Error(\"boom\"); })\n  .catch(() => \"recovered\")\n  .then((v) => console.log(v));",
    "choices": [
      "recovered",
      "boom",
      "Error: boom",
      "undefined"
    ],
    "answer": 0,
    "explanation": "The thrown error rejects the chain; <code>catch</code> handles it and returns \"recovered\", turning the chain fulfilled again, so the final <code>then</code> logs it."
  },
  {
    "id": "p54",
    "topic": "Promises",
    "code": "const p = (v, t, fail) =>\n  new Promise((res, rej) => setTimeout(() => (fail ? rej(v) : res(v)), t));\nPromise.all([p(1, 50), p(\"err\", 10, true), p(3, 100)])\n  .then((r) => console.log(\"all\", r))\n  .catch((e) => console.log(\"caught\", e));",
    "choices": [
      "caught err",
      "all [ 1, 'err', 3 ]",
      "all [ 1, 3 ]",
      "caught [ 'err' ]"
    ],
    "answer": 0,
    "explanation": "<code>Promise.all</code> rejects as soon as any input rejects — here the 10 ms one. The other results are discarded. Use <code>allSettled</code> to wait for every outcome."
  },
  {
    "id": "p55",
    "topic": "async",
    "code": "async function f() { return 42; }\nconsole.log(f());\nf().then((v) => console.log(v));",
    "choices": [
      "Promise { 42 }\n42",
      "42\n42",
      "42\nPromise { 42 }",
      "Promise { <pending> }\n42"
    ],
    "answer": 0,
    "explanation": "An async function wraps its return value in a promise. Logging <code>f()</code> prints the promise object synchronously; <code>.then</code> unwraps 42 on the next microtask. (Exact promise rendering varies by environment.)"
  },
  {
    "id": "p56",
    "topic": "Event loop",
    "code": "async function async1() {\n  console.log('async1 start');\n  await async2();\n  console.log('async1 end');\n}\nasync function async2() {\n  console.log('async2');\n}\nconsole.log('script start');\nsetTimeout(() => console.log('setTimeout'), 0);\nasync1();\nnew Promise((resolve) => {\n  console.log('promise1');\n  resolve();\n}).then(() => console.log('promise2'));\nconsole.log('script end');",
    "choices": [
      "script start\nasync1 start\nasync2\npromise1\nscript end\nasync1 end\npromise2\nsetTimeout",
      "script start\nasync1 start\nasync2\npromise1\nscript end\npromise2\nasync1 end\nsetTimeout",
      "script start\nasync1 start\nasync2\nscript end\npromise1\nasync1 end\npromise2\nsetTimeout",
      "script start\nasync1 start\npromise1\nasync2\nscript end\nasync1 end\npromise2\nsetTimeout"
    ],
    "answer": 0,
    "explanation": "Sync: script start, timer scheduled, async1 start, async2, promise1, script end. Microtasks drain in order: async1 end, then promise2. Finally the macrotask setTimeout."
  },
  {
    "id": "p57",
    "topic": "Event loop",
    "code": "async function f() {\n  console.log('a');\n  await 1;\n  console.log('b');\n}\nconsole.log('c');\nf();\nPromise.resolve().then(() => console.log('d'));\nconsole.log('e');",
    "choices": [
      "c\na\ne\nb\nd",
      "c\na\ne\nd\nb",
      "a\nc\ne\nb\nd",
      "c\na\nb\ne\nd"
    ],
    "answer": 0,
    "explanation": "<code>c</code> logs, then <code>f()</code> runs to <code>await 1</code>, deferring <code>b</code> as the first microtask. The <code>.then</code> queues <code>d</code> second. After sync <code>e</code>, microtasks drain FIFO: b then d."
  },
  {
    "id": "p58",
    "topic": "async",
    "code": "async function f() {\n  try {\n    await Promise.reject(new Error('x'));\n  } catch (e) {\n    console.log('caught', e.message);\n  }\n  return 'done';\n}\nf().then((v) => console.log(v));\nconsole.log('sync');",
    "choices": [
      "sync\ncaught x\ndone",
      "caught x\nsync\ndone",
      "sync\ndone\ncaught x",
      "caught x\ndone\nsync"
    ],
    "answer": 0,
    "explanation": "<code>await</code> on a rejected promise throws into the <code>try</code>, but only after yielding. Sync logs first, then the microtask resumes into <code>catch</code>, then the returned value resolves."
  },
  {
    "id": "p59",
    "topic": "Promises",
    "code": "const p = (v, t) => new Promise((r) => setTimeout(() => r(v), t));\nPromise.all([p('a', 100), p('b', 10), p('c', 50)]).then((res) =>\n  console.log(res)\n);",
    "choices": [
      "[ 'a', 'b', 'c' ]",
      "[ 'b', 'c', 'a' ]",
      "[ 'b', 'a', 'c' ]",
      "[ 'c', 'b', 'a' ]"
    ],
    "answer": 0,
    "explanation": "<code>Promise.all</code> resolves once every input resolves, and the results array follows input order regardless of which settled first."
  },
  {
    "id": "p60",
    "topic": "Promises",
    "code": "const p = (v, t) => new Promise((r) => setTimeout(() => r(v), t));\nPromise.race([p('slow', 100), p('fast', 10)]).then((v) => console.log(v));",
    "choices": [
      "fast",
      "slow",
      "fast\nslow",
      "undefined"
    ],
    "answer": 0,
    "explanation": "<code>Promise.race</code> adopts the state of whichever input settles first — the 10 ms one — so it logs <code>fast</code> and ignores the slower result."
  },
  {
    "id": "p61",
    "topic": "Promises",
    "code": "Promise.resolve('a')\n  .then((v) => Promise.resolve(v + 'b'))\n  .then((v) => console.log(v));\nPromise.resolve('x').then((v) => console.log(v));",
    "choices": [
      "x\nab",
      "ab\nx",
      "a\nx",
      "x\na"
    ],
    "answer": 0,
    "explanation": "Returning a promise from a <code>.then</code> makes the chain wait extra microtask ticks for it to settle. So the single-step chain logs <code>x</code> first, then <code>ab</code>."
  },
  {
    "id": "p62",
    "topic": "Arrays",
    "code": "console.log([1, 5, 10, 2].sort());\nconsole.log([1, 5, 10, 2].sort((a, b) => a - b));",
    "choices": [
      "[ 1, 10, 2, 5 ]\n[ 1, 2, 5, 10 ]",
      "[ 1, 2, 5, 10 ]\n[ 1, 2, 5, 10 ]",
      "[ 1, 10, 2, 5 ]\n[ 1, 10, 2, 5 ]",
      "[ 10, 5, 2, 1 ]\n[ 1, 2, 5, 10 ]"
    ],
    "answer": 0,
    "explanation": "Default <code>sort</code> compares elements as strings (\"10\" < \"2\"). Pass a numeric comparator <code>(a,b) =&gt; a - b</code> to sort numerically."
  },
  {
    "id": "p63",
    "topic": "Arrays",
    "code": "const arr = [1, , 3];\nconsole.log(arr.length);\nconsole.log(arr.map((x) => x * 2));",
    "choices": [
      "3\n[ 2, <1 empty item>, 6 ]",
      "3\n[ 2, undefined, 6 ]",
      "3\n[ 2, 6 ]",
      "2\n[ 2, 6 ]"
    ],
    "answer": 0,
    "explanation": "The missing element is a hole, not <code>undefined</code>. <code>length</code> still counts its slot (3), but <code>map</code> skips holes, leaving an empty item in the result."
  },
  {
    "id": "p64",
    "topic": "Arrays",
    "code": "const a = [1, 2, 3];\ndelete a[1];\nconsole.log(a);\nconsole.log(a.length);",
    "choices": [
      "[ 1, <1 empty item>, 3 ]\n3",
      "[ 1, 3 ]\n2",
      "[ 1, undefined, 3 ]\n3",
      "[ 1, null, 3 ]\n3"
    ],
    "answer": 0,
    "explanation": "<code>delete</code> removes the value but not the index, leaving a hole and an unchanged <code>length</code>. Use <code>splice</code> to actually remove an element."
  },
  {
    "id": "p65",
    "topic": "Arrays",
    "code": "const grid = Array(3).fill([]);\ngrid[0].push(\"x\");\nconsole.log(grid);",
    "choices": [
      "[ [ 'x' ], [ 'x' ], [ 'x' ] ]",
      "[ [ 'x' ], [], [] ]",
      "[ [ 'x' ] ]",
      "[ 'x', 'x', 'x' ]"
    ],
    "answer": 0,
    "explanation": "<code>fill([])</code> puts the SAME array into every slot, so pushing into one shows up in all three. Use <code>Array.from({length: 3}, () =&gt; [])</code> for independent arrays."
  },
  {
    "id": "p66",
    "topic": "Functions",
    "code": "function f() {\n  return\n  42;\n}\nconsole.log(f());",
    "choices": [
      "undefined",
      "42",
      "SyntaxError",
      "null"
    ],
    "answer": 0,
    "explanation": "Automatic Semicolon Insertion adds a semicolon right after <code>return</code>, so the function returns <code>undefined</code> and 42 is unreachable. Never break the line after <code>return</code>."
  },
  {
    "id": "p67",
    "topic": "Operators",
    "code": "let i = 5;\nconsole.log(i++);\nconsole.log(i);\nconsole.log(++i);",
    "choices": [
      "5\n6\n7",
      "5\n6\n6",
      "6\n6\n7",
      "5\n7\n7"
    ],
    "answer": 0,
    "explanation": "<code>i++</code> returns the old value (5) then increments to 6. <code>++i</code> increments first and returns the new value (7)."
  },
  {
    "id": "p68",
    "topic": "Types",
    "code": "console.log(typeof null);\nconsole.log(typeof undefined);\nconsole.log(typeof function () {});\nconsole.log(typeof []);\nconsole.log(null instanceof Object);",
    "choices": [
      "object\nundefined\nfunction\nobject\nfalse",
      "null\nundefined\nfunction\narray\nfalse",
      "object\nundefined\nfunction\narray\ntrue",
      "object\nundefined\nobject\nobject\nfalse"
    ],
    "answer": 0,
    "explanation": "<code>typeof null</code> is <code>\"object\"</code> — a long-standing bug. Arrays are also <code>\"object\"</code>; functions are <code>\"function\"</code>. <code>null</code> is not an instance of <code>Object</code>."
  },
  {
    "id": "p69",
    "topic": "Operators",
    "code": "let x = (1, 2, 3);\nconsole.log(x);\nlet y = (console.log(\"side\"), 10);\nconsole.log(y);",
    "choices": [
      "3\nside\n10",
      "3\n10",
      "6\nside\n10",
      "3\nside"
    ],
    "answer": 0,
    "explanation": "The comma operator evaluates each expression and yields the last, so <code>x</code> is 3. For <code>y</code>, the first expression logs \"side\" as a side effect, then 10 is assigned."
  },
  {
    "id": "x1",
    "topic": "Coercion",
    "code": "console.log([1, 2, 3] + [4, 5, 6]);",
    "choices": [
      "1,2,34,5,6",
      "[1,2,3,4,5,6]",
      "21",
      "NaN"
    ],
    "answer": 0,
    "explanation": "<code>+</code> coerces both arrays to strings via <code>toString()</code>: \"1,2,3\" and \"4,5,6\", concatenated to \"1,2,34,5,6\"."
  },
  {
    "id": "x2",
    "topic": "Coercion",
    "code": "console.log(!!\"false\");",
    "choices": [
      "true",
      "false",
      "\"false\"",
      "NaN"
    ],
    "answer": 0,
    "explanation": "Any non-empty string is truthy, including the string <code>\"false\"</code>. The double-negation coerces it to the boolean <code>true</code>."
  },
  {
    "id": "x3",
    "topic": "Strings",
    "code": "let s = \"hello\";\ns[0] = \"H\";\nconsole.log(s);",
    "choices": [
      "hello",
      "Hello",
      "H",
      "TypeError"
    ],
    "answer": 0,
    "explanation": "Strings are immutable primitives. Assigning to an index silently fails in sloppy mode, so <code>s</code> stays \"hello\"."
  },
  {
    "id": "x4",
    "topic": "Arrays",
    "code": "const a = [1, 2, 3];\na.length = 1;\nconsole.log(a.length, a[0], a[1]);",
    "choices": [
      "1 1 undefined",
      "3 1 2",
      "1 1 2",
      "0 undefined undefined"
    ],
    "answer": 0,
    "explanation": "Setting <code>length</code> shorter truncates the array in place. Only index 0 (value 1) remains; <code>a[1]</code> is now <code>undefined</code>."
  },
  {
    "id": "x5",
    "topic": "Operators",
    "code": "console.log(2 + 3 * 4);",
    "choices": [
      "14",
      "20",
      "24",
      "9"
    ],
    "answer": 0,
    "explanation": "Multiplication binds tighter than addition, so <code>3 * 4 = 12</code> is computed first, then <code>2 + 12 = 14</code>."
  },
  {
    "id": "x6",
    "topic": "Truthiness",
    "code": "console.log(Boolean(\"\"), Boolean(\"0\"), Boolean(0));",
    "choices": [
      "false true false",
      "false false false",
      "true true false",
      "false true true"
    ],
    "answer": 0,
    "explanation": "The empty string and the number 0 are falsy, but the non-empty STRING <code>\"0\"</code> is truthy. So the results are false, true, false."
  },
  {
    "id": "ao1",
    "topic": "Event Loop",
    "code": "console.log('A');\nsetTimeout(() => console.log('B'), 0);\nPromise.resolve().then(() => console.log('C'));\nconsole.log('D');",
    "choices": [
      "A\nD\nC\nB",
      "A\nD\nB\nC",
      "A\nB\nC\nD",
      "A\nC\nD\nB"
    ],
    "answer": 0,
    "explanation": "Synchronous logs first: <code>A</code>, <code>D</code>. Then the microtask queue drains (<code>C</code>) before any macrotask. The <code>setTimeout</code> callback (<code>B</code>) is a macrotask, so it runs last. 💡 Microtasks always beat timers."
  },
  {
    "id": "ao2",
    "topic": "Async/Await",
    "code": "async function f() {\n  console.log(1);\n  await null;\n  console.log(2);\n}\nconsole.log(0);\nf();\nconsole.log(3);",
    "choices": [
      "0\n1\n3\n2",
      "0\n1\n2\n3",
      "0\n3\n1\n2",
      "1\n0\n3\n2"
    ],
    "answer": 0,
    "explanation": "<code>f()</code> runs synchronously up to the <code>await</code>: logs <code>1</code>. <code>await null</code> suspends and schedules the rest as a microtask, so <code>3</code> (sync) runs before <code>2</code> (resumed after the microtask). Order: 0,1,3,2."
  },
  {
    "id": "ao3",
    "topic": "Microtasks",
    "code": "Promise.resolve()\n  .then(() => console.log('a'))\n  .then(() => console.log('b'));\nPromise.resolve()\n  .then(() => console.log('c'))\n  .then(() => console.log('d'));",
    "choices": [
      "a\nc\nb\nd",
      "a\nb\nc\nd",
      "c\nd\na\nb",
      "a\nc\nd\nb"
    ],
    "answer": 0,
    "explanation": "Both chains queue their first <code>.then</code> together (<code>a</code>, <code>c</code>). Each subsequent <code>.then</code> is queued only after its predecessor runs, so the second level (<code>b</code>, <code>d</code>) interleaves after the first level: a, c, b, d. 💡 Chained thens advance level by level."
  },
  {
    "id": "ao4",
    "topic": "Event Loop",
    "code": "console.log('start');\nsetTimeout(() => console.log('timeout'), 0);\nPromise.resolve().then(() => {\n  console.log('promise');\n  setTimeout(() => console.log('inner'), 0);\n});\nconsole.log('end');",
    "choices": [
      "start\nend\npromise\ntimeout\ninner",
      "start\nend\npromise\ninner\ntimeout",
      "start\nend\ntimeout\npromise\ninner",
      "start\npromise\nend\ntimeout\ninner"
    ],
    "answer": 0,
    "explanation": "Sync: <code>start</code>, <code>end</code>. Microtask: <code>promise</code> (which schedules <code>inner</code> as a new timer). Macrotasks run in scheduling order: <code>timeout</code> was queued first, then <code>inner</code>. Order: start, end, promise, timeout, inner."
  },
  {
    "id": "ao5",
    "topic": "Async/Await",
    "code": "async function g() {\n  console.log('g start');\n  await Promise.resolve();\n  console.log('g end');\n}\nconsole.log('main start');\ng();\nPromise.resolve().then(() => console.log('then'));\nconsole.log('main end');",
    "choices": [
      "main start\ng start\nmain end\ng end\nthen",
      "main start\ng start\nmain end\nthen\ng end",
      "main start\ng start\ng end\nmain end\nthen",
      "g start\nmain start\nmain end\ng end\nthen"
    ],
    "answer": 0,
    "explanation": "Sync run: <code>main start</code>, <code>g start</code> (up to the await), <code>main end</code>. Microtasks in scheduling order: <code>g</code>'s continuation was queued before the standalone <code>.then</code>, so <code>g end</code> then <code>then</code>. 💡 The await continuation is queued the moment the awaited promise is already resolved."
  }
];
