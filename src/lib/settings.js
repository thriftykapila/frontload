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
  accent: 'amber', // brand accent colour (see ACCENTS + the [data-accent] rules in index.css)
};

// Accent themes. `id` matches a [data-accent] rule in index.css; `swatch` is the
// dot shown in the picker (so it reads regardless of the active accent / mode).
export const ACCENTS = [
  { id: 'amber', label: 'Amber', swatch: '#EAB347' },
  { id: 'blue', label: 'Deep Blue', swatch: '#6EA2EB' },
  { id: 'cyan', label: 'Lagoon', swatch: '#5AC6D6' },
  { id: 'green', label: 'Emerald', swatch: '#78C88C' },
  { id: 'purple', label: 'Amethyst', swatch: '#BC96F0' },
  { id: 'pink', label: 'Fuchsia', swatch: '#E08CEC' },
  { id: 'red', label: 'Crimson', swatch: '#EB7878' },
];
const ACCENT_IDS = new Set(ACCENTS.map((a) => a.id));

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
  // Accent: 'amber' is the base (no attribute needed); anything else re-skins
  // via the [data-accent] rules in index.css.
  const accent = ACCENT_IDS.has(s.accent) ? s.accent : 'amber';
  if (accent === 'amber') root.removeAttribute('data-accent');
  else root.setAttribute('data-accent', accent);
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
