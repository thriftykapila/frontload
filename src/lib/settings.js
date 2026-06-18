// User-adjustable app settings, stored on-device. These are distinct from the
// onboarding *profile* (timeline/level/companies, in profile.js) — these are
// behavioural/appearance preferences. Everything is best-effort: storage may be
// unavailable, so reads fall back to sensible defaults.
const KEY = 'ffm_settings_v1';

export const DEFAULTS = {
  editorFontSize: 14, // px, 11–20
  reduceMotion: false, // honour an explicit app-level toggle on top of OS setting
  newPerDay: 8, // new spaced-repetition items introduced per review session
  confetti: true, // celebratory effects on solving
};

export function readSettings() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...DEFAULTS, ...JSON.parse(raw) } : { ...DEFAULTS };
  } catch (e) {
    return { ...DEFAULTS };
  }
}

export function writeSettings(patch) {
  const next = { ...readSettings(), ...patch };
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch (e) { /* ignore */ }
  return next;
}

// Apply settings that affect the document (called on load and on change).
export function applySettings(s = readSettings()) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (s.reduceMotion) root.setAttribute('data-reduce-motion', 'true');
  else root.removeAttribute('data-reduce-motion');
}

// Read the current theme ('light' | 'dark') from the DOM/storage.
export function readTheme() {
  try {
    if (document.documentElement.getAttribute('data-theme') === 'light') return 'light';
    const stored = localStorage.getItem('ffm_theme');
    if (stored) return stored;
  } catch (e) { /* ignore */ }
  return 'dark';
}
