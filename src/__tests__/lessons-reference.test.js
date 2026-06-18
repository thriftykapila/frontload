import { describe, it, expect } from 'vitest';
import { lessons, tutorialParts, lessonBySlug, adjacentLessons, lessonCount } from '../data/lessons.js';
import { jsReference, lookupSymbol } from '../data/jsReference.js';
import { codingQuestions } from '../data/codingQuestions.js';

describe('lessons data integrity', () => {
  it('has lessons and a matching count', () => {
    expect(lessons.length).toBeGreaterThan(8);
    expect(lessonCount).toBe(lessons.length);
  });
  it('every lesson has a unique slug, title, summary and blocks', () => {
    const slugs = new Set();
    for (const l of lessons) {
      expect(l.slug && l.title && l.summary).toBeTruthy();
      expect(Array.isArray(l.blocks) && l.blocks.length).toBeTruthy();
      expect(slugs.has(l.slug)).toBe(false);
      slugs.add(l.slug);
    }
  });
  it('every practice link points at a real coding question', () => {
    const ids = new Set(codingQuestions.map((q) => q.id));
    for (const l of lessons) {
      for (const b of l.blocks) {
        if (b.t === 'practice') for (const p of b.v) {
          if (p.mode === 'coding') expect(ids.has(p.id)).toBe(true);
        }
      }
    }
  });
  it('lessonBySlug and adjacentLessons work', () => {
    const first = lessons[0];
    expect(lessonBySlug(first.slug)).toBe(first);
    expect(lessonBySlug('nope')).toBe(null);
    expect(adjacentLessons(first.slug).prev).toBe(null);
    expect(adjacentLessons(first.slug).next).toBe(lessons[1]);
  });
  it('tutorialParts covers every lesson exactly once', () => {
    const seen = [];
    for (const part of tutorialParts) for (const c of part.chapters) for (const l of c.lessons) seen.push(l.slug);
    expect(seen.sort()).toEqual(lessons.map((l) => l.slug).sort());
  });
});

describe('jsReference + lookupSymbol (palette peek)', () => {
  it('every entry has signature, summary and example', () => {
    for (const e of jsReference) expect(e.name && e.sig && e.summary && e.ex).toBeTruthy();
  });
  it('matches a bare method name', () => {
    expect(lookupSymbol('splice')?.name).toBe('splice');
  });
  it('strips trailing parens and owner prefix, case-insensitive', () => {
    expect(lookupSymbol('toUpperCase()')?.name).toBe('toUpperCase');
    expect(lookupSymbol('String.slice')?.owner).toBe('String');
    expect(lookupSymbol('SETINTERVAL')?.name).toBe('setInterval');
  });
  it('does a prefix match for 3+ char queries', () => {
    expect(lookupSymbol('touppe')?.name).toBe('toUpperCase');
  });
  it('fuzzy: matches a substring anywhere in the name', () => {
    expect(lookupSymbol('plic')?.name).toBe('splice');       // s-PLIC-e
    expect(lookupSymbol('uppercase')?.name).toBe('toUpperCase');
    expect(lookupSymbol('setint')?.name).toBe('setInterval');
  });
  it('fuzzy: matches a subsequence for specific (4+ char) queries', () => {
    expect(lookupSymbol('qsall')?.name).toBe('querySelectorAll');
    expect(lookupSymbol('strcl')?.name).toBe('structuredClone');
  });
  it('returns null for nonsense / too-short queries', () => {
    expect(lookupSymbol('zzqq')).toBe(null);
    expect(lookupSymbol('x')).toBe(null);
  });
  it('lesson-linked entries reference a real lesson slug', () => {
    const slugs = new Set(lessons.map((l) => l.slug));
    for (const e of jsReference) if (e.lesson) expect(slugs.has(e.lesson)).toBe(true);
  });
});
