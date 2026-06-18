// Shared execution harness for the coding drills.
// Used both inside the Web Worker (normal path) and inline (fallback).
//
// User code is compiled with `new Function`; each test `body` is eval'd inside
// a function wrapper (so a leading `return` is legal) and awaited. Console
// output is captured. Helpers available to user code + tests: __sleep(ms),
// __eq(a, b). __eq also records its (actual, expected) pair so the UI can show
// a per-test diff, and each test is timed.

export function makeConsole(out) {
  function fmt(a) {
    if (typeof a === 'string') return a;
    if (a === undefined) return 'undefined';
    try {
      return JSON.stringify(a);
    } catch (e) {
      return String(a);
    }
  }
  const c = {};
  ['log', 'info', 'warn', 'error', 'debug'].forEach((k) => {
    c[k] = function () {
      out.push({ lvl: k, text: [].slice.call(arguments).map(fmt).join(' ') });
    };
  });
  return c;
}

function fmtVal(v) {
  let s;
  try {
    s = typeof v === 'string' ? JSON.stringify(v) : JSON.stringify(v);
  } catch (e) {
    s = String(v);
  }
  if (s === undefined) s = 'undefined';
  if (s.length > 200) s = s.slice(0, 197) + '…';
  return s;
}

const now = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());

export function buildFactory(userCode) {
  const pre =
    'var __cmp=[];' +
    'var __sleep=function(ms){return new Promise(function(r){setTimeout(r,ms)})};' +
    'var __eq=function(a,b){var e;try{e=JSON.stringify(a)===JSON.stringify(b)}catch(x){e=a===b} __cmp.push({a:a,b:b}); return e;};';
  const src =
    pre +
    '\n' +
    userCode +
    '\n;return { cmp: __cmp, reset: function(){ __cmp.length = 0; }, run: function(__b){ return eval("(function(){" + __b + "\\n})()"); } };';
  // throws synchronously on a syntax error
  return new Function('console', src);
}

/**
 * Run user code, optionally against a list of {name, body} tests.
 * Resolves to { out, error, results } where each result is
 * { name, pass, err?, ms, actual?, expected? }.
 */
export async function runHarness(userCode, tests, withTests) {
  const out = [];
  const fake = makeConsole(out);
  let factory, api;

  try {
    factory = buildFactory(userCode);
  } catch (e) {
    return { out, error: 'SyntaxError: ' + ((e && e.message) || e), results: null };
  }
  try {
    api = factory(fake);
  } catch (e) {
    return { out, error: 'Error while loading your code: ' + ((e && e.message) || e), results: null };
  }

  if (!withTests) {
    // No tests: this is a "just run it" snippet (lesson demos, scratch runs).
    // Give queued microtasks and short timers (setTimeout/promises used to
    // illustrate async) a moment to fire so their console output is captured,
    // instead of returning the instant the synchronous top level finishes.
    await new Promise((r) => setTimeout(r, 350));
    return { out, error: null, results: null };
  }

  const results = [];
  for (const t of tests) {
    api.reset();
    const t0 = now();
    try {
      let r = api.run(t.body);
      r = await Promise.resolve(r);
      const ms = Math.max(0, Math.round(now() - t0));
      const cmp = api.cmp.length ? api.cmp[api.cmp.length - 1] : null;
      const row = { name: t.name, pass: !!r, ms };
      if (cmp) {
        row.actual = fmtVal(cmp.a);
        row.expected = fmtVal(cmp.b);
      }
      results.push(row);
    } catch (e) {
      results.push({ name: t.name, pass: false, err: String((e && e.message) || e), ms: Math.max(0, Math.round(now() - t0)) });
    }
  }
  return { out, error: null, results };
}
