import { describe, it, expect } from 'vitest';
import { DEMO_IDS } from '../components/learn/ReactDemos.jsx';
import { authoredReactQuestions, reactQuestionBySlug } from '../data/reactQuestions.js';
import { authoredReactLessons } from '../data/reactLessons.js';
import { browseItems } from '../data/browseIndex.js';
import { contentItems } from '../data/contentIndex.js';
import { codingQuestions } from '../data/codingQuestions.js';
import { uiChallenges } from '../data/uiChallenges.js';
import { cssChallenges } from '../data/cssChallenges.js';
import { debugChallenges } from '../data/debugChallenges.js';
import { quizQuestions } from '../data/quizQuestions.js';
import { outputQuestions } from '../data/outputQuestions.js';

// Drill id sets per practice mode (mirrors links-integrity's refSets).
const refSets = {
  coding: new Set(codingQuestions.map((x) => x.id)),
  ui: new Set(uiChallenges.map((x) => x.id)),
  css: new Set(cssChallenges.map((x) => x.id)),
  debug: new Set(debugChallenges.map((x) => x.id)),
  quiz: new Set(quizQuestions.map((x) => x.id)),
  output: new Set(outputQuestions.map((x) => x.id)),
};

const reactItems = [...authoredReactQuestions, ...authoredReactLessons];
const blocksOf = (it) => (Array.isArray(it.blocks) ? it.blocks : []);

describe('React content references resolve', () => {
  it('every demo block points to a real demo in the DEMOS map', () => {
    const demos = new Set(DEMO_IDS);
    for (const it of reactItems) {
      for (const b of blocksOf(it)) {
        if (b.t === 'demo') expect(demos.has(b.id), it.slug + ' → unknown demo "' + b.id + '"').toBe(true);
      }
    }
  });

  it('every practice link resolves to a real drill of that mode', () => {
    for (const it of reactItems) {
      for (const b of blocksOf(it)) {
        if (b.t !== 'practice') continue;
        for (const p of b.v) {
          expect(refSets[p.mode], it.slug + ' → unknown practice mode "' + p.mode + '"').toBeTruthy();
          expect(refSets[p.mode].has(p.id), it.slug + ' → ' + p.mode + '/' + p.id + ' not found').toBe(true);
        }
      }
    }
  });
});

describe('Browse conceptual items resolve to a real destination', () => {
  const conceptSlugs = new Set(contentItems.filter((i) => i.kind === 'concept').map((i) => i.slug));
  const conceptual = browseItems.filter((i) => i.format === 'conceptual');

  it('has conceptual items spanning React, CSS and JavaScript', () => {
    const labels = new Set(conceptual.map((i) => i.formatLabel));
    expect(labels.has('React')).toBe(true);
    expect(labels.has('CSS')).toBe(true);
    expect(labels.has('JavaScript')).toBe(true);
  });

  it('each conceptual item opens a destination that exists', () => {
    for (const it of conceptual) {
      if (it.mode === 'reactq') {
        expect(reactQuestionBySlug[it.refId], 'reactq ' + it.refId).toBeTruthy();
      } else if (it.mode === 'concept') {
        expect(conceptSlugs.has(it.refId), 'concept ' + it.refId).toBe(true);
      } else {
        throw new Error('unexpected conceptual mode: ' + it.mode);
      }
    }
  });
});
