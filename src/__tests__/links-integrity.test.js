import { describe, it, expect } from 'vitest';
import { contentItems } from '../data/contentIndex.js';
import { quizQuestions } from '../data/quizQuestions.js';
import { outputQuestions } from '../data/outputQuestions.js';
import { codingQuestions } from '../data/codingQuestions.js';
import { uiChallenges } from '../data/uiChallenges.js';
import { cssChallenges } from '../data/cssChallenges.js';
import { debugChallenges } from '../data/debugChallenges.js';
import { systemDesign } from '../data/systemDesign.js';
import { behavioralPrompts } from '../data/behavioral.js';
import { tradeoffs } from '../data/tradeoffs.js';
import { perfScenarios } from '../data/perfLab.js';
import { articles } from '../data/articles.js';
import { phases } from '../data/roadmap.js';

const VALID_MODES = new Set(['mock', 'coding', 'quiz', 'output', 'design', 'ui', 'css', 'debug', 'behavioral', 'tradeoff', 'perf']);
const LEARN_IDS = new Set(['top', 'plan', 'js', 'async', 'web', 'render', 'net', 'dsa', 'cheats', 'perf', 'design', 'rapid', 'patterns', 'res']);

describe('answer indices are in range', () => {
  it('every quiz question has a valid answer index and explanation', () => {
    for (const q of quizQuestions) {
      expect(Array.isArray(q.options) && q.options.length >= 2, q.id).toBe(true);
      expect(q.answer, q.id).toBeGreaterThanOrEqual(0);
      expect(q.answer, q.id).toBeLessThan(q.options.length);
      expect(typeof q.explanation === 'string' && q.explanation.length > 0, q.id + ' explanation').toBe(true);
    }
  });
  it('every output question has a valid answer index', () => {
    for (const q of outputQuestions) {
      expect(Array.isArray(q.choices) && q.choices.length >= 2, q.id).toBe(true);
      expect(q.answer, q.id).toBeGreaterThanOrEqual(0);
      expect(q.answer, q.id).toBeLessThan(q.choices.length);
    }
  });
});

describe('content deep-links resolve', () => {
  const refSets = {
    output: new Set(outputQuestions.map((x) => x.id)),
    coding: new Set(codingQuestions.map((x) => x.id)),
    ui: new Set(uiChallenges.map((x) => x.id)),
    css: new Set(cssChallenges.map((x) => x.id)),
    debug: new Set(debugChallenges.map((x) => x.id)),
    design: new Set(systemDesign.map((x) => x.id)),
    behavioral: new Set(behavioralPrompts.map((x) => x.id)),
    tradeoff: new Set(tradeoffs.map((x) => x.id)),
    perf: new Set(perfScenarios.map((x) => x.id)),
  };

  it('every item has a deep link with a valid mode (or learn/roadmap)', () => {
    for (const it of contentItems) {
      const d = it.deep;
      expect(d, it.path + ' missing deep').toBeTruthy();
      if (d.type === 'practice') {
        expect(VALID_MODES.has(d.mode), it.path + ' bad mode ' + d.mode).toBe(true);
        if (d.refId && refSets[it.kind]) {
          expect(refSets[it.kind].has(d.refId), it.path + ' refId not found: ' + d.refId).toBe(true);
        }
      } else if (d.type === 'learn') {
        expect(typeof d.anchor === 'string' || d.anchor === null).toBe(true);
      } else {
        expect(['roadmap'].includes(d.type), it.path + ' unknown deep type ' + d.type).toBe(true);
      }
    }
  });
});

describe('article internal links resolve', () => {
  it('every CTA anchor points to a real guide section (or the special roadmap track)', () => {
    for (const a of articles) {
      for (const b of a.blocks) {
        if (b.t === 'cta' && b.anchor) {
          expect(LEARN_IDS.has(b.anchor) || b.anchor === 'roadmap', a.slug + ' bad cta anchor ' + b.anchor).toBe(true);
        }
        if (b.t === 'cta' && b.mode) {
          expect(VALID_MODES.has(b.mode), a.slug + ' bad cta mode ' + b.mode).toBe(true);
        }
      }
    }
  });
});

describe('roadmap references resolve', () => {
  it('every topic.learn anchor is a real guide section', () => {
    let count = 0;
    for (const ph of phases) for (const ch of ph.chapters) for (const t of ch.topics) {
      count++;
      if (t.learn) expect(LEARN_IDS.has(t.learn), t.id + ' bad learn ' + t.learn).toBe(true);
      if (t.do && t.do.mode) expect(VALID_MODES.has(t.do.mode), t.id + ' bad do.mode ' + t.do.mode).toBe(true);
    }
    expect(count).toBeGreaterThan(50);
  });
});
