// Runs before first paint to avoid a light/dark flash. Kept as an external,
// same-origin file (not inline) so the page can ship a strict CSP without
// needing 'unsafe-inline' or per-build script hashes.
try {
  if (localStorage.getItem('ffm_theme') === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
  }
} catch (e) {
  /* storage unavailable — fall back to default (dark) */
}
