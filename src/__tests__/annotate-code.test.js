import { describe, it, expect } from 'vitest';
import { extractAnnotations, hasAnnotations } from '../lib/annotateCode.js';
import { codingQuestions } from '../data/codingQuestions.js';

describe('extractAnnotations', () => {
  it('lifts a full-line // comment into a note on the next code line', () => {
    const { lines, notes } = extractAnnotations('function f() {\n  // do the thing\n  return 1;\n}');
    // comment line is removed from the displayed code
    expect(lines.some((l) => /do the thing/.test(l.text))).toBe(false);
    // note is attached to the `return 1;` line
    const ri = lines.findIndex((l) => /return 1/.test(l.text));
    expect(notes[ri]).toMatch(/do the thing/);
  });
  it('keeps block comments inline (not as annotations)', () => {
    const { lines, notes } = extractAnnotations('/** jsdoc */\nconst x = 1;');
    expect(lines[0].comment).toBe(true);
    expect(Object.keys(notes).length).toBe(0);
  });
  it('merges consecutive comment lines into one note', () => {
    const { notes } = extractAnnotations('// part one\n// part two\nconst x = 1;');
    const v = Object.values(notes)[0];
    expect(v).toMatch(/part one/);
    expect(v).toMatch(/part two/);
  });
  it('returns no notes for uncommented code', () => {
    expect(hasAnnotations('const x = 1;\nreturn x;')).toBe(false);
  });
});

describe('seeded solution annotations', () => {
  it('iconic drills now carry hover annotations', () => {
    for (const id of ['debounce', 'deepclone', 'anagram', 'memoize', 'groupanagrams', 'curry', 'flatten', 'throttle']) {
      const q = codingQuestions.find((x) => x.id === id);
      expect(q, id).toBeTruthy();
      expect(hasAnnotations(q.solution), id + ' has annotations').toBe(true);
    }
  });
  it('every coding solution still parses to clean, non-empty displayed lines', () => {
    for (const q of codingQuestions) {
      const { lines } = extractAnnotations(q.solution);
      expect(lines.length, q.id).toBeGreaterThan(0);
    }
  });
});

import { uiChallenges } from '../data/uiChallenges.js';

describe('annotation coverage', () => {
  it('every coding solution now carries step-comments', () => {
    const without = codingQuestions.filter((q) => !hasAnnotations(q.solution)).map((q) => q.id);
    expect(without, 'uncommented: ' + without.join(', ')).toEqual([]);
  });
  it('seeded UI solutions expose annotations on their JSX', () => {
    const ids = ['stars', 'tabs', 'accordion', 'todo', 'autocomplete', 'modal', 'otp', 'trafficlight', 'stopwatch', 'tagsinput', 'likebutton'];
    for (const id of ids) {
      const c = uiChallenges.find((x) => x.id === id);
      const jsx = typeof c.solution === 'string' ? c.solution : c.solution.jsx;
      expect(hasAnnotations(jsx), id).toBe(true);
    }
  });
});
