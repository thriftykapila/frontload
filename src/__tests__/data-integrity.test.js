import { describe, it, expect } from 'vitest';
import { articles, articleBySlug, articleCategories } from '../data/articles.js';
import { phases, graph, allTopicIds } from '../data/roadmap.js';
import { tradeoffs } from '../data/tradeoffs.js';
import { perfScenarios, analysisWorkflow, perfStepsById } from '../data/perfLab.js';
import { behavioralPrompts, sampleStories, behavioralRubric } from '../data/behavioral.js';
import { cssChallenges } from '../data/cssChallenges.js';
import { uiChallenges } from '../data/uiChallenges.js';

const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

describe('articles', () => {
  it('have unique, URL-safe slugs and required SEO fields', () => {
    const seen = new Set();
    for (const a of articles) {
      expect(slug.test(a.slug), a.slug).toBe(true);
      expect(seen.has(a.slug)).toBe(false); seen.add(a.slug);
      expect(a.title && a.description && a.dek).toBeTruthy();
      expect(Array.isArray(a.keywords) && a.keywords.length).toBeTruthy();
      expect(Array.isArray(a.blocks) && a.blocks.length).toBeTruthy();
      expect(articleCategories.some((c) => c.id === a.category), a.category).toBe(true);
    }
  });
  it('have a healthy count for SEO coverage', () => {
    expect(articles.length).toBeGreaterThanOrEqual(20);
  });
  it('cta blocks reference a real mode or learn anchor', () => {
    for (const a of articles)
      for (const b of a.blocks)
        if (b.t === 'cta') expect(Boolean(b.mode) || Boolean(b.anchor)).toBe(true);
  });
  it('articleBySlug maps every article', () => {
    expect(Object.keys(articleBySlug).length).toBe(articles.length);
  });
});

describe('roadmap', () => {
  it('has unique topic ids', () => {
    expect(new Set(allTopicIds).size).toBe(allTopicIds.length);
  });
  it('graph edges and nodes are consistent', () => {
    const ids = new Set(graph.nodes.map((n) => n.id));
    const topics = new Set(allTopicIds);
    for (const n of graph.nodes) if (n.topic) expect(topics.has(n.topic), n.topic).toBe(true);
    for (const [a, b] of graph.edges) { expect(ids.has(a), a).toBe(true); expect(ids.has(b), b).toBe(true); }
  });
});

describe('practice data', () => {
  it('tradeoffs are well-formed', () => {
    for (const t of tradeoffs) {
      expect(t.options.length).toBeGreaterThanOrEqual(2);
      expect(t.expects.length).toBeGreaterThan(0);
      for (const o of t.options) { expect(o.strengths.length).toBeGreaterThan(0); expect(o.weaknesses.length).toBeGreaterThan(0); }
    }
  });
  it('perf scenarios have a valid answer index and matching steps', () => {
    for (const s of perfScenarios) {
      expect(s.answer).toBeGreaterThanOrEqual(0);
      expect(s.answer).toBeLessThan(s.choices.length);
      expect(perfStepsById[s.id], s.id).toBeTruthy();
    }
    expect(analysisWorkflow.length).toBeGreaterThan(0);
  });
  it('every behavioral prompt has its own model story', () => {
    const ids = new Set(sampleStories.map((s) => s.id));
    for (const p of behavioralPrompts) expect(ids.has(p.id), p.id).toBe(true);
    expect(behavioralRubric.length).toBe(5);
  });
  it('css and ui challenges have unique ids and solutions', () => {
    const cssIds = cssChallenges.map((c) => c.id);
    expect(new Set(cssIds).size).toBe(cssIds.length);
    for (const c of cssChallenges) expect(c.solution).toBeTruthy();
    const uiIds = uiChallenges.map((c) => c.id);
    expect(new Set(uiIds).size).toBe(uiIds.length);
    for (const c of uiChallenges) {
      const sol = typeof c.solution === 'string' ? c.solution : (c.solution && c.solution.jsx) || '';
      expect(/function App|(?:const|let|var)\s+App\s*=/.test(sol), c.id).toBe(true);
    }
  });

  it('every UI challenge criterion uses a renderable group (no hidden criteria)', () => {
    // The acceptance-criteria panel groups criteria by `group`. Any group it
    // does not know about would be counted in the total but never rendered,
    // making the "N / M checked" count unreachable. Keep this list in sync
    // with GROUP_ORDER in UIChallenges.jsx.
    const RENDERABLE = new Set(['Functional', 'Accessibility', 'Edge cases', 'Performance', 'Polish']);
    for (const c of uiChallenges) {
      expect(Array.isArray(c.criteria) && c.criteria.length > 0, c.id + ' has criteria').toBe(true);
      for (const cr of c.criteria) {
        expect(RENDERABLE.has(cr.group), c.id + ' group "' + cr.group + '"').toBe(true);
      }
    }
  });
});

describe('article SEO quality', () => {
  it('titles and descriptions stay within sensible SERP lengths', () => {
    for (const a of articles) {
      // titles up to ~65 chars render without truncation; allow a little slack
      expect(a.title.length, a.title).toBeLessThanOrEqual(70);
      // meta descriptions ~50–165 chars
      expect(a.description.length, a.slug + ' description').toBeGreaterThanOrEqual(40);
      expect(a.description.length, a.slug + ' description').toBeLessThanOrEqual(170);
      expect(a.keywords.length, a.slug + ' keywords').toBeGreaterThanOrEqual(2);
    }
  });
});
