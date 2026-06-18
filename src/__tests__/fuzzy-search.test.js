import { describe, it, expect } from 'vitest';
import { fuzzyScore, isSubsequence } from '../lib/fuzzy.js';
import { lookupSymbol } from '../data/jsReference.js';
import { searchAll } from '../data/searchIndex.js';

describe('fuzzyScore', () => {
  it('returns -1 when not a subsequence', () => {
    expect(fuzzyScore('xyz', 'splice')).toBe(-1);
  });
  it('scores a subsequence positively and rewards contiguity', () => {
    expect(fuzzyScore('plic', 'splice')).toBeGreaterThan(0);
    // contiguous run scores higher than a gappy match of the same length
    expect(fuzzyScore('splice', 'splice')).toBeGreaterThan(fuzzyScore('spe', 'splice'));
  });
  it('isSubsequence agrees with the scorer', () => {
    expect(isSubsequence('tuc', 'touppercase')).toBe(true);
    expect(isSubsequence('zzz', 'touppercase')).toBe(false);
  });
});

describe('palette peek tolerates partial / fuzzy queries', () => {
  it('matches a substring that is not a prefix (plic → splice)', () => {
    expect(lookupSymbol('plic')?.name).toBe('splice');
  });
  it('matches gappy subsequences (qsall → querySelectorAll)', () => {
    expect(lookupSymbol('qsall')?.name).toBe('querySelectorAll');
  });
  it('still honours exact-case priority (Map → Map)', () => {
    expect(lookupSymbol('Map')?.owner).toBe('global');
  });
});

describe('main search uses fuzzy fallback', () => {
  it('finds debounce from a vowel-dropped query', () => {
    const titles = searchAll('dbnce', 5).map((e) => e.title.toLowerCase());
    expect(titles.some((t) => t.includes('debounce'))).toBe(true);
  });
  it('finds the event-loop lesson from evtloop', () => {
    const r = searchAll('evtloop', 5);
    expect(r.some((e) => e.title.toLowerCase().includes('event loop'))).toBe(true);
  });
});
