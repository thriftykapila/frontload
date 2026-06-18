// A single flat index over everything in the app, plus a small ranking search.
// Used by the Spotlight palette (Cmd/Ctrl-K). Built once at module load.
import { codingQuestions } from './codingQuestions.js';
import { quizQuestions } from './quizQuestions.js';
import { outputQuestions } from './outputQuestions.js';
import { uiChallenges } from './uiChallenges.js';
import { cssChallenges } from './cssChallenges.js';
import { debugChallenges } from './debugChallenges.js';
import { systemDesign } from './systemDesign.js';
import { behavioralPrompts } from './behavioral.js';
import { tradeoffs } from './tradeoffs.js';
import { perfScenarios } from './perfLab.js';
import { resources } from './resources.js';
import { lessons } from './lessons.js';
import { glossary } from './glossary.js';
import { fuzzyScore } from '../lib/fuzzy.js';

// Learn concepts → regular-guide section anchors (with search aliases).
const LEARN_CONCEPTS = [
  ['JavaScript Core', 'js', 'closures scope hoisting this prototype prototypal inheritance coercion equality tdz var let const iife currying'],
  ['Async & Event Loop', 'async', 'promise async await event loop microtask macrotask task queue setTimeout callback generators race allSettled debounce throttle'],
  ['Web & CSS Fundamentals', 'web', 'css flexbox grid box model specificity selectors semantics html accessibility a11y aria forms positioning z-index stacking'],
  ['Rendering Pipeline', 'render', 'reflow repaint layout paint composite critical rendering path raf requestanimationframe gpu will-change repainting'],
  ['Network & Security', 'net', 'http https cors csrf xss cookies cache headers tls cdn rest graphql websocket security content security policy'],
  ['DSA & Patterns', 'dsa', 'algorithms data structures big o complexity recursion sorting hashmap stack queue tree graph two pointers sliding window design patterns'],
  ['Shorthands & Cheats', 'cheats', 'tricks shorthand snippets one-liners bitwise destructuring nullish swap cheat sheet handy floor ceil truncate parseint padstart repeat unique dedupe spread rest clamp'],
  ['Performance', 'perf', 'performance web vitals lcp cls inp fid lazy loading code splitting bundle tree shaking memoization profiling lighthouse'],
  ['System Design (concepts)', 'design', 'system design architecture frontend hld lld scalability state management caching'],
  ['Rapid-Fire Q&A', 'rapid', 'quickfire rapid questions trivia'],
  ['System Design Patterns', 'patterns', 'patterns mvc flux redux observer pub sub module render props hooks compound components'],
];

function build() {
  const idx = [];
  const push = (e) => idx.push({ ...e, hay: (e.title + ' ' + (e.sub || '') + ' ' + (e.kw || '')).toLowerCase() });

  LEARN_CONCEPTS.forEach(([title, anchor, kw], i) =>
    push({ key: 'learn:' + anchor, type: 'learn', anchor, group: 'Learn', groupRank: 0, order: i, title, sub: 'Study guide section', kw })
  );

  codingQuestions.forEach((q) =>
    push({ key: 'coding:' + q.id, type: 'practice', mode: 'coding', refId: q.id, group: 'Coding Drills', groupRank: 1, title: q.title, sub: q.cat || 'Coding', kw: (q.cat || '') + ' ' + (q.level || '') })
  );
  uiChallenges.forEach((q) =>
    push({ key: 'ui:' + q.id, type: 'practice', mode: 'ui', refId: q.id, group: 'UI Build', groupRank: 2, title: q.title, sub: 'UI · ' + (q.difficulty || ''), kw: (q.tags || []).join(' ') })
  );
  cssChallenges.forEach((q) =>
    push({ key: 'css:' + q.id, type: 'practice', mode: 'css', refId: q.id, group: 'CSS Challenge', groupRank: 3, title: q.title, sub: 'CSS · ' + (q.difficulty || ''), kw: 'css' })
  );
  debugChallenges.forEach((q) =>
    push({ key: 'debug:' + q.id, type: 'practice', mode: 'debug', refId: q.id, group: 'Debug', groupRank: 4, title: q.title, sub: 'Debug · ' + (q.category || ''), kw: (q.tags || []).join(' ') })
  );
  systemDesign.forEach((q) =>
    push({ key: 'design:' + q.id, type: 'practice', mode: 'design', refId: q.id, group: 'System Design', groupRank: 5, title: q.title, sub: q.tagline || 'System design', kw: 'design architecture' })
  );
  behavioralPrompts.forEach((q) =>
    push({ key: 'beh:' + q.id, type: 'practice', mode: 'behavioral', refId: q.id, group: 'Behavioral', groupRank: 6, title: q.competency, sub: q.prompt, kw: 'behavioral star ' + (q.competency || '') })
  );
  outputQuestions.forEach((q, i) =>
    push({ key: 'out:' + q.id, type: 'practice', mode: 'output', refId: q.id, group: 'Guess the Output', groupRank: 7, title: 'Output: ' + (q.topic || 'snippet') + ' #' + (i + 1), sub: (q.code || '').slice(0, 70).replace(/\s+/g, ' '), kw: (q.topic || '') + ' output gotcha' })
  );
  quizQuestions.forEach((q) =>
    push({ key: 'quiz:' + q.id, type: 'practice', mode: 'quiz', refId: q.id, group: 'MCQ Quiz', groupRank: 8, title: q.q, sub: 'Quiz · ' + (q.topic || ''), kw: (q.topic || '') + ' quiz mcq' })
  );
  tradeoffs.forEach((q) =>
    push({ key: 'tradeoff:' + q.id, type: 'practice', mode: 'tradeoff', refId: q.id, group: 'Trade-offs', groupRank: 7, title: q.title, sub: 'Senior trade-off · ' + q.domain, kw: 'tradeoff debate vs ' + q.options.map((o) => o.label).join(' ') })
  );
  perfScenarios.forEach((q) =>
    push({ key: 'perf:' + q.id, type: 'practice', mode: 'perf', refId: q.id, group: 'Performance Lab', groupRank: 7, title: q.title, sub: 'Perf · ' + q.task, kw: 'performance ' + q.metric + ' ' + q.task + ' web vitals profiling' })
  );
  resources.forEach((r) =>
    push({ key: 'res:' + r.id, type: 'resource', url: r.url, group: 'Resources', groupRank: 9, title: r.title, sub: (r.source || '') + ' · ' + (r.type || ''), kw: (r.tags || []).join(' ') + ' ' + (r.note || '') })
  );

  // top-level "go to" commands
  [
    ['Plan', 'plan', 'plan readiness streak review recommendations'],
    ['Frontend Roadmap', 'roadmap', 'roadmap curriculum knowledge graph chapters weeks study plan progression'],
    ['Resources', 'resources', 'resources articles videos'],
    ['Learn', 'learn', 'learn guide study'],
    ['Practice', 'practice', 'practice modes'],
  ].forEach(([title, view, kw], i) =>
    push({ key: 'view:' + view, type: view === 'roadmap' ? 'roadmap' : 'view', view, group: 'Go to', groupRank: 10, order: i, title: 'Go to ' + title, sub: view === 'roadmap' ? 'Open the multi-week roadmap' : 'Open the ' + title + ' tab', kw })
  );

  lessons.forEach((l) =>
    push({ key: 'lesson:' + l.slug, type: 'lesson', slug: l.slug, group: 'JS Tutorial', groupRank: 0, title: l.title, sub: 'Lesson · ' + l.chapter, kw: 'tutorial lesson ' + l.part + ' ' + l.chapter + ' ' + (l.summary || '') })
  );

  glossary.forEach((g) =>
    push({ key: 'glossary:' + g.slug, type: 'glossary', slug: g.slug, group: 'Glossary', groupRank: 1, title: g.term, sub: g.short, kw: 'glossary definition ' + (g.categories || []).join(' ') + ' ' + (g.aliases || []).join(' ') })
  );

  return idx;
}

export const searchIndex = build();

export function searchAll(query, limit = 40) {
  const q = (query || '').trim().toLowerCase();
  if (!q) {
    // empty query → a helpful default: the go-to commands + section list
    return searchIndex
      .filter((e) => e.groupRank === 10 || e.groupRank === 0)
      .slice(0, limit);
  }
  const tokens = q.split(/\s+/).filter(Boolean);
  const scored = [];
  for (const e of searchIndex) {
    let ok = true;
    let score = 0;
    const title = e.title.toLowerCase();
    for (const t of tokens) {
      const at = e.hay.indexOf(t);
      if (at !== -1) {
        // substring match — the strong signal
        score += 10;
        if (title.indexOf(t) === 0) score += 40; // title prefix
        else if (title.indexOf(t) !== -1) score += 18; // title contains
        if (e.hay[at - 1] === ' ' || at === 0) score += 6; // word boundary
        continue;
      }
      // fallback: fuzzy subsequence (e.g. "plic" → "splice", "tuc" → toUpperCase)
      const ft = t.length >= 3 ? fuzzyScore(t, title) : -1;
      const fh = ft < 0 && t.length >= 3 ? fuzzyScore(t, e.hay) : -1;
      if (ft > 0) score += Math.min(30, ft);          // fuzzy title match
      else if (fh > 0) score += Math.min(12, fh) * 0.4; // fuzzy anywhere (weaker)
      else { ok = false; break; }
    }
    if (!ok) continue;
    score -= e.groupRank; // gentle group preference (Learn/Coding first on ties)
    score -= Math.min(e.title.length, 60) * 0.05; // prefer shorter, tighter titles
    scored.push({ e, score });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.e);
}
