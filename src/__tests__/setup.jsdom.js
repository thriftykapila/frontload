// Test setup for jsdom render/smoke tests. jsdom omits several browser APIs the
// app uses in effects (IntersectionObserver, matchMedia, rAF timing, Worker,
// canvas, scrollTo, createObjectURL). We stub them so that a failing mount
// reflects a REAL bug in our code, not a missing-in-jsdom API.



// Tell React we're in an act() environment (silences the act warning, makes
// effect flushing deterministic).
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

if (typeof globalThis.requestAnimationFrame !== 'function') {
  globalThis.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 0);
  globalThis.cancelAnimationFrame = (id) => clearTimeout(id);
}

class IO {
  constructor() {}
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() { return []; }
}
globalThis.IntersectionObserver = globalThis.IntersectionObserver || IO;
globalThis.ResizeObserver = globalThis.ResizeObserver || IO;

if (!window.matchMedia) {
  window.matchMedia = (q) => ({
    matches: false, media: q, onchange: null,
    addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent() { return false; },
  });
}

// A no-op Worker so the code-runner harness can instantiate without a real worker
class FakeWorker {
  constructor() { this.onmessage = null; this.onerror = null; }
  postMessage() {}
  terminate() {}
  addEventListener() {}
  removeEventListener() {}
}
globalThis.Worker = globalThis.Worker || FakeWorker;

// jsdom defines scrollTo/scrollBy as throwing "not implemented" stubs, so
// override unconditionally rather than guarding on existence.
window.scrollTo = () => {};
window.scrollBy = () => {};
if (typeof Element !== 'undefined') {
  Element.prototype.scrollIntoView = function () {};
}

if (!URL.createObjectURL) URL.createObjectURL = () => 'blob:mock';
if (!URL.revokeObjectURL) URL.revokeObjectURL = () => {};

// canvas getContext stub (rasterize / charts probe it)
if (typeof HTMLCanvasElement !== 'undefined') {
  HTMLCanvasElement.prototype.getContext = HTMLCanvasElement.prototype.getContext || function () { return null; };
}

// quieten expected act() noise so real errors stand out
const origError = console.error;
console.error = (...args) => {
  const s = String(args[0] || '');
  if (s.includes('not wrapped in act')) return;
  origError(...args);
};
