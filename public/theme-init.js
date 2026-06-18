// Runs before first paint to avoid a light/dark flash. Kept as an external,
// same-origin file (not inline) so the page can ship a strict CSP without
// needing 'unsafe-inline' or per-build script hashes.
try {
  if (localStorage.getItem('ffm_theme') === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
  }
  // Accent colour — applied here too so there is no flash of the default amber.
  var s = JSON.parse(localStorage.getItem('ffm_settings_v1') || '{}');
  if (s && s.accent && s.accent !== 'amber') {
    document.documentElement.setAttribute('data-accent', s.accent);
  }
} catch (e) {
  /* storage unavailable — fall back to defaults (dark + amber) */
}
