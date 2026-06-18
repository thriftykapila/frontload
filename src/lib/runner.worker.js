// Web Worker that runs user code via the shared harness, off the main thread,
// so the UI never freezes. A runaway loop is killed by the main thread
// terminating this worker (see runner.js).
import { runHarness } from './harness.js';

self.onmessage = async (e) => {
  const { userCode, tests, withTests } = e.data || {};
  try {
    const result = await runHarness(userCode, tests, withTests);
    self.postMessage(result);
  } catch (err) {
    self.postMessage({
      out: [],
      error: 'Worker failure: ' + ((err && err.message) || err),
      results: null,
    });
  }
};
