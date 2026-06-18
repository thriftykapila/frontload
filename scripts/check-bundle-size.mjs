// Simple performance budget: fail if the built JS/CSS grows beyond a ceiling.
// A regression guard, not a micro-optimizer. Run after `npm run build`.
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

const ASSETS = path.join('dist', 'assets');
// gzip-size budgets (KB). The entry chunk is large because the Learn guide HTML
// is inlined; the budget leaves headroom but catches real regressions.
const BUDGETS = { entryJsGzipKB: 360, totalJsGzipKB: 520, cssGzipKB: 30 };

if (!fs.existsSync(ASSETS)) {
  console.error('check-bundle-size: dist/assets not found — run `npm run build` first.');
  process.exit(1);
}
const gz = (file) => zlib.gzipSync(fs.readFileSync(file)).length / 1024;
const files = fs.readdirSync(ASSETS);
let totalJs = 0, entryJs = 0, css = 0;
for (const f of files) {
  const full = path.join(ASSETS, f);
  const size = gz(full);
  if (f.endsWith('.js')) {
    totalJs += size;
    if (/^index-/.test(f)) entryJs = Math.max(entryJs, size);
  } else if (f.endsWith('.css')) {
    css += size;
  }
}
const round = (n) => Math.round(n * 10) / 10;
const checks = [
  ['entry JS (gzip)', round(entryJs), BUDGETS.entryJsGzipKB],
  ['total JS (gzip)', round(totalJs), BUDGETS.totalJsGzipKB],
  ['CSS (gzip)', round(css), BUDGETS.cssGzipKB],
];
let failed = false;
for (const [label, actual, budget] of checks) {
  const ok = actual <= budget;
  if (!ok) failed = true;
  console.log(`${ok ? 'OK ' : 'OVER'}  ${label}: ${actual} KB / ${budget} KB budget`);
}
if (failed) {
  console.error('\ncheck-bundle-size: a bundle exceeded its performance budget.');
  process.exit(1);
}
console.log('\ncheck-bundle-size: all bundles within budget.');
