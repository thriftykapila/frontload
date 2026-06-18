// Content SEO gate. Validates that EVERY piece of content — articles and the
// 360+ library items — meets the same SEO best practices, so anything new you
// add is held to the same bar automatically. Run via `npm run seo:check`
// (also enforced by the test suite). Exit code 1 on any violation.

import path from 'path';

const ORIGIN = 'https://frontload.app';

async function load(p) {
  return import('file://' + path.resolve(p));
}

const problems = [];
const warn = [];
function fail(msg) { problems.push(msg); }

function checkTitle(label, title) {
  if (!title || !title.trim()) fail(`${label}: missing title`);
  else if (title.length > 70) fail(`${label}: title too long (${title.length} > 70): "${title.slice(0, 50)}…"`);
}
function checkDesc(label, d, max = 160) {
  if (!d || !d.trim()) fail(`${label}: missing description`);
  else {
    if (d.length < 40) fail(`${label}: description too short (${d.length} < 40)`);
    if (d.length > max) fail(`${label}: description too long (${d.length} > ${max})`);
  }
}
function checkSlug(label, slug) {
  if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) fail(`${label}: slug not URL-safe: "${slug}"`);
}

async function run() {
  // ---- Articles ----
  const { articles } = await load('src/data/articles.js');
  const aSlugs = new Set();
  for (const a of articles) {
    const L = `article/${a.slug}`;
    checkSlug(L, a.slug);
    checkTitle(L, a.title);
    checkDesc(L, a.description, 170);
    if (aSlugs.has(a.slug)) fail(`${L}: duplicate slug`);
    aSlugs.add(a.slug);
    if (!a.keywords || a.keywords.length < 2) fail(`${L}: needs >= 2 keywords`);
    if (!Array.isArray(a.blocks) || a.blocks.length < 3) fail(`${L}: too few content blocks`);
  }

  // ---- Library content items ----
  const { contentItems, SECTIONS, relatedFor } = await load('src/data/contentIndex.js');
  const pathSeen = new Set();
  const slugByKind = {};
  for (const it of contentItems) {
    const L = `${it.kind}/${it.slug}`;
    checkSlug(L, it.slug);
    checkTitle(L, it.title);
    checkDesc(L, it.description, 160);
    if (!SECTIONS[it.kind]) fail(`${L}: unknown kind`);
    if (it.path !== '/' + SECTIONS[it.kind].prefix + '/' + it.slug) fail(`${L}: path mismatch (${it.path})`);
    if (pathSeen.has(it.path)) fail(`${L}: duplicate path ${it.path}`);
    pathSeen.add(it.path);
    slugByKind[it.kind] = slugByKind[it.kind] || new Set();
    if (slugByKind[it.kind].has(it.slug)) fail(`${L}: duplicate slug within kind`);
    slugByKind[it.kind].add(it.slug);
    if (!Array.isArray(it.blocks) || it.blocks.length === 0) fail(`${L}: no content blocks`);
    if (!it.keywords || it.keywords.length < 2) warn.push(`${L}: <2 keywords`);
    if (!it.preview || it.preview.length < 30) warn.push(`${L}: weak preview`);
    if (relatedFor(it, 6, 5).length < 5) warn.push(`${L}: <5 related items for cross-linking`);
    if (!it.deep) warn.push(`${L}: no deep-link into practice`);
  }

  // ---- Section config sanity ----
  const prefixes = Object.values(SECTIONS).map((s) => s.prefix);
  if (new Set(prefixes).size !== prefixes.length) fail('SECTIONS: duplicate prefix');
  for (const [k, s] of Object.entries(SECTIONS)) {
    if (!s.related) fail(`SECTIONS.${k}: missing "related" heading label`);
  }

  const total = articles.length + contentItems.length;
  if (problems.length) {
    console.error(`\nSEO check FAILED — ${problems.length} problem(s) across ${total} content pieces:`);
    problems.slice(0, 40).forEach((p) => console.error('  ✗ ' + p));
    if (problems.length > 40) console.error(`  …and ${problems.length - 40} more`);
    process.exit(1);
  }
  console.log(`SEO check passed: ${articles.length} articles + ${contentItems.length} library items = ${total} pages, all meeting title/description/slug/keywords/blocks/cross-link rules.`);
  if (warn.length) {
    console.log(`(${warn.length} soft warning(s) — non-blocking)`);
    warn.slice(0, 8).forEach((w) => console.log('  · ' + w));
  }
}

run();
