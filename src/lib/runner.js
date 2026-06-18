// Public runner used by the coding practice UI.
//
// Executes user code inside a Web Worker so an accidental infinite loop runs
// OFF the main thread and can be force-terminated — the tab never freezes.
// If the run exceeds `timeoutMs`, the worker is killed and a clear timeout
// error is returned. Falls back to inline execution only where Workers are
// unavailable (e.g. some SSR/test environments).

import { runHarness } from './harness.js';

// Generous enough for the heaviest async/timer-based test suites (a few
// hundred ms) while still halting true infinite loops quickly.
const DEFAULT_TIMEOUT = 4000;

function timeoutResult(timeoutMs, tests, withTests) {
  return {
    out: [],
    error:
      'Timed out after ' +
      timeoutMs +
      ' ms — your code may contain an infinite loop. Execution was halted automatically.',
    results:
      withTests && tests
        ? tests.map((t) => ({ name: t.name, pass: false, err: 'timed out' }))
        : null,
  };
}

export function runCode(userCode, tests, withTests, timeoutMs = DEFAULT_TIMEOUT) {
  if (typeof Worker === 'undefined') {
    // No Worker support: run inline (no timeout protection possible).
    return runHarness(userCode, tests, withTests);
  }

  return new Promise((resolve) => {
    let worker;
    let done = false;
    let timer;

    const finish = (result) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      if (worker) {
        try {
          worker.terminate();
        } catch (e) {
          /* ignore */
        }
      }
      resolve(result);
    };

    try {
      worker = new Worker(new URL('./runner.worker.js', import.meta.url), { type: 'module' });
    } catch (e) {
      runHarness(userCode, tests, withTests).then(resolve);
      return;
    }

    worker.onmessage = (e) => finish(e.data);
    worker.onerror = (ev) => {
      // The worker failed to LOAD or threw at the top level — e.g. module
      // workers aren't supported here, or a cross-origin preview iframe blocks
      // the worker script (the browser then hides the real message, so `ev`
      // is opaque). Don't surface a dead "Worker error: unknown"; fall back to
      // running inline on the main thread so the code still executes. (We lose
      // infinite-loop protection on this path, which is an acceptable trade.)
      if (done) return;
      try { if (ev && ev.preventDefault) ev.preventDefault(); } catch (e) { /* ignore */ }
      clearTimeout(timer);
      try { if (worker) worker.terminate(); } catch (e) { /* ignore */ }
      worker = null;
      runHarness(userCode, tests, withTests).then(
        (result) => finish(result),
        (err) => finish({ out: [], error: 'Run failed: ' + ((err && err.message) || err), results: null })
      );
    };

    timer = setTimeout(() => finish(timeoutResult(timeoutMs, tests, withTests)), timeoutMs);

    worker.postMessage({ userCode, tests, withTests });
  });
}
