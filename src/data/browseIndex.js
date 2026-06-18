// Unified, filterable index of the hands-on practice questions (coding, UI,
// CSS, debug) used by the Browse page. Each entry is normalised to a common
// shape so one list + one set of filters can span every format, GreatFrontend-
// style, while clicking through still opens the right mode workspace via the
// existing goToPractice(mode, refId) intent.
import { codingQuestions } from './codingQuestions.js';
import { uiChallenges } from './uiChallenges.js';
import { cssChallenges } from './cssChallenges.js';
import { debugChallenges } from './debugChallenges.js';
import { authoredReactQuestions } from './reactQuestions.js';
import { itemsByKind } from './contentIndex.js';

// Roadmap concept chapters that count as JavaScript-language concepts for the
// Browse "Conceptual" filter. CSS is matched separately by name.
const JS_CONCEPT_CATS = new Set([
  'types, scope & functions',
  'data, functions & es6+',
  'language depth',
  'the async model & event loop',
  'concurrency patterns & control',
  'dom, events & storage',
  'workers & realtime',
]);

// Map a concept's roadmap chapter to a language label, or null to skip
// (HTML, React — already covered by dedicated questions — TS, testing, etc.).
function conceptLang(category) {
  if (!category) return null;
  const c = category.toLowerCase();
  if (c.includes('css')) return 'CSS';
  if (JS_CONCEPT_CATS.has(c)) return 'JavaScript';
  return null;
}

// Normalise the various difficulty vocabularies into 3 comparable buckets.
const DIFF_RANK = { 'Warm-up': 0, Junior: 0, Easy: 1, core: 1, Core: 1, Mid: 1, Medium: 2, sr: 2, Senior: 2, hard: 3, Hard: 3 };
function normDifficulty(raw) {
  const r = DIFF_RANK[raw];
  if (r === 0 || r === 1) return 'Easy';
  if (r === 2) return 'Medium';
  if (r === 3) return 'Hard';
  return 'Medium';
}

const FORMAT_LABEL = {
  coding: 'JavaScript / DSA',
  ui: 'UI coding',
  css: 'CSS challenge',
  debug: 'Debugging',
};

function build() {
  const items = [];

  for (const q of codingQuestions) {
    items.push({
      key: 'coding:' + q.id,
      mode: 'coding',
      refId: q.id,
      title: q.title,
      format: 'coding',
      formatLabel: FORMAT_LABEL.coding,
      topics: [q.cat],
      difficulty: normDifficulty(q.level),
      rawDifficulty: q.level,
      blurb: stripHtml(q.prompt).slice(0, 140),
    });
  }
  for (const q of uiChallenges) {
    items.push({
      key: 'ui:' + q.id,
      mode: 'ui',
      refId: q.id,
      title: q.title,
      format: 'ui',
      formatLabel: FORMAT_LABEL.ui,
      topics: (q.tags && q.tags.length ? q.tags : ['UI']),
      difficulty: normDifficulty(q.difficulty),
      rawDifficulty: q.difficulty,
      blurb: stripHtml(q.prompt).slice(0, 140),
    });
  }
  for (const q of cssChallenges) {
    items.push({
      key: 'css:' + q.id,
      mode: 'css',
      refId: q.id,
      title: q.title,
      format: 'css',
      formatLabel: FORMAT_LABEL.css,
      topics: ['CSS'],
      difficulty: normDifficulty(q.difficulty),
      rawDifficulty: q.difficulty,
      blurb: stripHtml(q.prompt).slice(0, 140),
    });
  }
  for (const q of debugChallenges) {
    items.push({
      key: 'debug:' + q.id,
      mode: 'debug',
      refId: q.id,
      title: q.title,
      format: 'debug',
      formatLabel: FORMAT_LABEL.debug,
      topics: (q.tags && q.tags.length ? q.tags : [q.category || 'Debugging']),
      difficulty: normDifficulty(q.difficulty),
      rawDifficulty: q.difficulty,
      blurb: stripHtml(q.prompt).slice(0, 140),
    });
  }

  for (const q of authoredReactQuestions) {
    items.push({
      key: 'react:' + q.slug,
      mode: 'reactq',
      refId: q.slug,
      title: q.title,
      format: 'conceptual',
      formatLabel: 'React',
      topics: q.tags,
      difficulty: 'Medium',
      rawDifficulty: 'Conceptual',
      blurb: q.tagline,
    });
  }

  // CSS & JavaScript interview concepts (roadmap-derived, indexable at
  // /concepts/<slug>). Opened via goToPractice('concept', slug).
  for (const c of itemsByKind('concept')) {
    const lang = conceptLang(c.keywords && c.keywords[2]);
    if (!lang) continue;
    items.push({
      key: 'concept:' + c.slug,
      mode: 'concept',
      refId: c.slug,
      title: c.title,
      format: 'conceptual',
      formatLabel: lang,
      topics: [(c.keywords && c.keywords[2]) || lang.toLowerCase()],
      difficulty: 'Medium',
      rawDifficulty: 'Conceptual',
      blurb: c.description,
    });
  }

  // pre-compute a lowercase search blob
  for (const it of items) {
    it.search = (it.title + ' ' + it.topics.join(' ') + ' ' + it.formatLabel + ' ' + it.blurb).toLowerCase();
  }
  return items;
}

function stripHtml(s) {
  return String(s || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

export const browseItems = build();

export const FORMATS = [
  { id: 'coding', label: 'JavaScript / DSA' },
  { id: 'ui', label: 'UI coding' },
  { id: 'css', label: 'CSS challenge' },
  { id: 'debug', label: 'Debugging' },
  { id: 'conceptual', label: 'Conceptual' },
];

export const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

// Distinct topics across everything, with counts, sorted by frequency.
export const allTopics = (() => {
  const counts = new Map();
  for (const it of browseItems) for (const t of it.topics) counts.set(t, (counts.get(t) || 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count }));
})();
