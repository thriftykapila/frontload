import { lazy } from 'react';

// Wraps React.lazy so a transient dynamic-import failure (flaky network, or a
// stale chunk reference after a new deploy / cache swap) does not hard-crash the
// app into the error boundary. We retry a few times with a short backoff, and if
// it still fails — which almost always means the HTML references a chunk hash that
// no longer exists — we reload the page ONCE to pull the fresh build.
//
// The one-reload guard is stored in sessionStorage so we never loop.
const RELOAD_KEY = 'ffm:chunk-reload';

function isChunkLoadError(err) {
  const msg = (err && (err.message || String(err))) || '';
  return (
    /Loading chunk [\d]+ failed/i.test(msg) ||
    /Loading CSS chunk/i.test(msg) ||
    /Failed to fetch dynamically imported module/i.test(msg) ||
    /error loading dynamically imported module/i.test(msg) ||
    /Importing a module script failed/i.test(msg) ||
    (err && err.name === 'ChunkLoadError')
  );
}

export function lazyWithRetry(factory, { retries = 2, delay = 300 } = {}) {
  return lazy(() =>
    new Promise((resolve, reject) => {
      let attempt = 0;
      const tryLoad = () => {
        factory()
          .then((mod) => {
            // success — clear any prior reload flag so future stale chunks can reload again
            try { sessionStorage.removeItem(RELOAD_KEY); } catch (e) { void e; }
            resolve(mod);
          })
          .catch((err) => {
            attempt += 1;
            if (attempt <= retries) {
              setTimeout(tryLoad, delay * attempt);
              return;
            }
            // Out of retries. If this looks like a stale-chunk error, reload once.
            if (isChunkLoadError(err)) {
              let alreadyReloaded = false;
              try { alreadyReloaded = sessionStorage.getItem(RELOAD_KEY) === '1'; } catch (e) { void e; }
              if (!alreadyReloaded) {
                try { sessionStorage.setItem(RELOAD_KEY, '1'); } catch (e) { void e; }
                if (typeof window !== 'undefined' && window.location && typeof window.location.reload === 'function') {
                  window.location.reload();
                  return; // never resolves; the reload replaces the page
                }
              }
            }
            reject(err);
          });
      };
      tryLoad();
    })
  );
}

export default lazyWithRetry;
