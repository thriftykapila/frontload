// The Glossary: a curated A–Z reference of senior-frontend terms. Each entry has
// its own indexable page (definition → how it works → example → use cases →
// implementation → gotchas → practice → see also) and cross-links into the
// drills/lessons already in the app. Entries are authored in glossaryCore.js
// (JS / async / patterns) and glossaryMore.js (React / CSS / perf / web / a11y).
import { glossaryCore } from './glossaryCore.js';
import { glossaryMore } from './glossaryMore.js';
import { glossaryHtml } from './glossaryHtml.js';
import { glossaryCss } from './glossaryCss.js';
import { glossaryJsLang } from './glossaryJsLang.js';
import { glossaryJsRuntime } from './glossaryJsRuntime.js';
import { glossaryTs } from './glossaryTs.js';
import { glossaryReact2 } from './glossaryReact2.js';
import { glossaryRedux } from './glossaryRedux.js';
import { glossaryNext } from './glossaryNext.js';
import { glossaryTooling } from './glossaryTooling.js';
import { glossaryPerf2 } from './glossaryPerf2.js';
import { glossaryWebapi } from './glossaryWebapi.js';
import { glossaryA11y } from './glossaryA11y.js';
import { glossarySecurity } from './glossarySecurity.js';
import { glossaryNetwork } from './glossaryNetwork.js';
import { glossaryTesting } from './glossaryTesting.js';
import { glossaryPatterns } from './glossaryPatterns.js';
import { glossaryData } from './glossaryData.js';
import { glossaryCss3 } from './glossaryCss3.js';
import { glossaryProcess } from './glossaryProcess.js';
import { glossaryXY } from './glossaryXY.js';

// Category facets for the filter chips + tags. Dot classes are limited to the
// five accent colours already used app-wide so Tailwind keeps them.
export const GLOSSARY_CATEGORIES = [
  { id: 'JavaScript', dot: 'bg-amber' },
  { id: 'TypeScript', dot: 'bg-amber' },
  { id: 'React', dot: 'bg-teal' },
  { id: 'CSS', dot: 'bg-violet' },
  { id: 'HTML', dot: 'bg-green' },
  { id: 'Web Platform', dot: 'bg-teal' },
  { id: 'Performance', dot: 'bg-rose' },
  { id: 'Accessibility', dot: 'bg-green' },
  { id: 'Network', dot: 'bg-teal' },
  { id: 'Security', dot: 'bg-rose' },
  { id: 'Patterns', dot: 'bg-violet' },
  { id: 'Tooling', dot: 'bg-teal' },
  { id: 'Testing', dot: 'bg-green' },
  { id: 'System Design', dot: 'bg-violet' },
];
const DOT = Object.fromEntries(GLOSSARY_CATEGORIES.map((c) => [c.id, c.dot]));
export const categoryDot = (id) => DOT[id] || 'bg-amber';

// All entries from every batch file. Core/More are listed first so the curated,
// runnable-snippet originals win on any slug collision with a later batch.
const ALL_BATCHES = [
  glossaryCore, glossaryMore, glossaryHtml, glossaryCss, glossaryJsLang, glossaryJsRuntime,
  glossaryTs, glossaryReact2, glossaryRedux, glossaryNext, glossaryTooling, glossaryPerf2,
  glossaryWebapi, glossaryA11y, glossarySecurity, glossaryNetwork, glossaryTesting, glossaryPatterns,
  glossaryData, glossaryCss3, glossaryProcess, glossaryXY,
];

// Flatten → drop malformed/empty → dedupe by slug (first wins) → alphabetical.
const _seen = new Set();
export const glossary = ALL_BATCHES.flat()
  .filter((e) => e && e.slug && Array.isArray(e.blocks) && e.blocks.length)
  .filter((e) => { if (_seen.has(e.slug)) return false; _seen.add(e.slug); return true; })
  .sort((a, b) => a.term.localeCompare(b.term, 'en', { sensitivity: 'base' }));

export const glossaryBySlug = Object.fromEntries(glossary.map((e) => [e.slug, e]));
export const glossaryCount = glossary.length;

const letterOf = (e) => { const c = (e.term[0] || '#').toUpperCase(); return /[A-Z]/.test(c) ? c : '#'; };

// Letters that actually have at least one entry (drives the A–Z rail state).
export const glossaryLetters = [...new Set(glossary.map(letterOf))].sort();

// Entries grouped by first letter, in alphabetical letter order.
export function glossaryByLetter() {
  const groups = {};
  for (const e of glossary) { const l = letterOf(e); (groups[l] = groups[l] || []).push(e); }
  return glossaryLetters.map((letter) => ({ letter, entries: groups[letter] }));
}

// prev/next across the alphabetical list (for the term pager).
export function adjacentGlossary(slug) {
  const i = glossary.findIndex((e) => e.slug === slug);
  if (i === -1) return { prev: null, next: null };
  return { prev: i > 0 ? glossary[i - 1] : null, next: i < glossary.length - 1 ? glossary[i + 1] : null };
}
