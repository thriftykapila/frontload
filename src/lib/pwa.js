// Registers the service worker for offline support, and exposes light hooks
// the UI can use to (a) show an "update available" nudge and (b) drive the
// "Install app" / "Download offline" affordance via the beforeinstallprompt event.
//
// No-ops in dev (vite serves modules that should not be cached) and where the
// browser lacks service workers.

let deferredInstallPrompt = null;

export function getInstallPrompt() {
  return deferredInstallPrompt;
}

export function registerSW() {
  if (typeof window === 'undefined') return;

  // Capture the install prompt so the app can offer "Install / Download offline".
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    window.dispatchEvent(new CustomEvent('ffm:installable'));
  });
  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    window.dispatchEvent(new CustomEvent('ffm:installed'));
  });

  if (!('serviceWorker' in navigator)) return;
  // Only register in production builds (dev uses unbundled modules).
  if (import.meta.env && import.meta.env.DEV) return;

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        // Notify the app when a new version is ready (waiting worker).
        reg.addEventListener('updatefound', () => {
          const installing = reg.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (installing.state === 'installed' && navigator.serviceWorker.controller) {
              window.dispatchEvent(new CustomEvent('ffm:sw-update', { detail: reg }));
            }
          });
        });
      })
      .catch(() => {
        /* registration failures are non-fatal — app still works online */
      });

    // When the controller changes (new SW activated), reload once for fresh assets.
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloaded) return;
      reloaded = true;
      window.location.reload();
    });
  });
}

// Trigger the native install prompt (returns the user's choice).
export async function promptInstall() {
  if (!deferredInstallPrompt) return null;
  const promptEvent = deferredInstallPrompt;
  deferredInstallPrompt = null;
  promptEvent.prompt();
  try {
    const choice = await promptEvent.userChoice;
    return choice && choice.outcome;
  } catch (e) {
    return null;
  }
}
