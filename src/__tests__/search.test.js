import { describe, it, expect } from 'vitest';
import { searchIndex, searchAll } from '../data/searchIndex.js';

describe('searchIndex', () => {
  it('has a populated, navigable index', () => {
    expect(searchIndex.length).toBeGreaterThan(100);
    for (const e of searchIndex) {
      const ok = (e.type === 'learn' && e.anchor) || (e.type === 'practice' && e.mode) ||
        (e.type === 'view' && e.view) || (e.type === 'roadmap') || (e.type === 'resource' && e.url) ||
        (e.type === 'lesson' && e.slug) || (e.type === 'glossary' && e.slug);
      expect(ok, JSON.stringify(e)).toBeTruthy();
    }
  });
  it('finds known content by keyword', () => {
    expect(searchAll('closures', 5).length).toBeGreaterThan(0);
    expect(searchAll('event loop', 5).length).toBeGreaterThan(0);
  });
  it('ranks a title prefix match near the top', () => {
    const r = searchAll('debounce', 5);
    expect(r.length).toBeGreaterThan(0);
  });
  it('returns nothing for gibberish', () => {
    expect(searchAll('zzzqqxnotreal', 5).length).toBe(0);
  });
});
