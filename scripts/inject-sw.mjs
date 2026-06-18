// Post-build step: inject the real precache manifest and a content-based cache
// version into dist/sw.js. Run AFTER vite build + prerender so all hashed
// assets and the prerendered shell exist.
//
// We precache: index.html, the hashed JS/CSS in assets/, the PWA icons, the
// manifest, and the favicon — i.e. everything needed to boot the app offline.
// Page HTML is handled at runtime (network-first → shell fallback), so we keep
// the precache list to the shell to avoid bloating the install.
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const DIST = 'dist';

function listAssets() {
  const out = [];
  const assetsDir = path.join(DIST, 'assets');
  if (fs.existsSync(assetsDir)) {
    for (const f of fs.readdirSync(assetsDir)) {
      if (/\.(js|css|woff2?|ttf)$/.test(f)) out.push('/assets/' + f);
    }
  }
  // shell + key root assets
  const roots = ['/', '/index.html', '/site.webmanifest', '/favicon.svg', '/logo.svg', '/logo-192.png', '/logo-512.png', '/apple-touch-icon.png'];
  for (const r of roots) {
    const rel = r === '/' ? 'index.html' : r.replace(/^\//, '');
    if (r === '/' || fs.existsSync(path.join(DIST, rel))) out.push(r);
  }
  // de-dupe, keep stable order
  return Array.from(new Set(out));
}

function hashOf(list) {
  const h = crypto.createHash('sha256');
  for (const f of list) {
    h.update(f);
    const rel = f === '/' ? 'index.html' : f.replace(/^\//, '');
    const p = path.join(DIST, rel);
    try { h.update(fs.readFileSync(p)); } catch (e) { /* root alias */ }
  }
  return h.digest('hex').slice(0, 10);
}

function main() {
  const swPath = path.join(DIST, 'sw.js');
  if (!fs.existsSync(swPath)) {
    console.error('inject-sw: dist/sw.js not found — is sw.js in public/ and did vite build run?');
    process.exit(0); // non-fatal
  }
  const assets = listAssets();
  const version = hashOf(assets);
  let sw = fs.readFileSync(swPath, 'utf8');

  const header =
    'self.__CACHE_VERSION = ' + JSON.stringify(version) + ';\n' +
    'self.__PRECACHE = ' + JSON.stringify(assets) + ';\n';

  // Prepend the generated manifest; the SW reads self.__PRECACHE / __CACHE_VERSION.
  sw = header + sw;
  fs.writeFileSync(swPath, sw);
  console.log('inject-sw: precached ' + assets.length + ' shell assets, cache version ' + version + '.');
}

main();
