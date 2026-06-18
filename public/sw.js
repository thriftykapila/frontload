/* Frontload service worker — full offline support.
 *
 * Strategy:
 *  - PRECACHE the app shell (index.html + hashed JS/CSS + icons) at install.
 *    The build injects the exact asset list into self.__PRECACHE below.
 *  - Navigations: network-first, falling back to the cached app shell so any
 *    route works offline (it's a SPA — index.html boots the client router).
 *  - Same-origin static assets (JS/CSS/img/fonts): stale-while-revalidate, so
 *    repeat visits are instant and updates are picked up in the background.
 *  - Google Fonts (cross-origin): cache-first, so type renders offline.
 *
 * Bump CACHE_VERSION (the build does this with the asset hash) to roll caches.
 */
const CACHE_VERSION = self.__CACHE_VERSION || 'v1';
const SHELL_CACHE = 'ffm-shell-' + CACHE_VERSION;
const RUNTIME_CACHE = 'ffm-runtime-' + CACHE_VERSION;
const FONT_CACHE = 'ffm-fonts-v1';

// Injected at build time; falls back to the minimum shell in dev.
const PRECACHE = self.__PRECACHE || ['/', '/index.html'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(PRECACHE.map((u) => new Request(u, { cache: 'reload' }))))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('ffm-') && k !== SHELL_CACHE && k !== RUNTIME_CACHE && k !== FONT_CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

function isFontRequest(url) {
  return (
    url.hostname === 'fonts.googleapis.com' ||
    url.hostname === 'fonts.gstatic.com'
  );
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch (e) {
    return;
  }

  // Google Fonts — cache-first so text renders offline after first load.
  if (isFontRequest(url)) {
    event.respondWith(
      caches.open(FONT_CACHE).then((cache) =>
        cache.match(req).then((hit) => {
          if (hit) return hit;
          return fetch(req)
            .then((res) => {
              if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
              return res;
            })
            .catch(() => hit);
        })
      )
    );
    return;
  }

  // Only handle same-origin from here on.
  if (url.origin !== self.location.origin) return;

  // Navigations (page loads / SPA routes): network-first, fall back to shell.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(RUNTIME_CACHE).then((cache) => cache.put(req, copy)).catch(() => {});
          return res;
        })
        .catch(() =>
          caches.match(req).then((hit) => hit || caches.match('/index.html') || caches.match('/'))
        )
    );
    return;
  }

  // Static assets: stale-while-revalidate.
  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(RUNTIME_CACHE).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});

// Allow the page to tell a waiting SW to activate immediately.
self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});
