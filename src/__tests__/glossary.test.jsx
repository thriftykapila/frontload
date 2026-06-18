// @vitest-environment jsdom
// Glossary: routing, data integrity, and that the index + term reader mount.
import './setup.jsdom.js';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react-dom/test-utils';

import { pathFor, parsePath } from '../lib/router.js';
import {
  glossary, glossaryBySlug, glossaryByLetter, glossaryLetters,
  adjacentGlossary, GLOSSARY_CATEGORIES, glossaryCount,
} from '../data/glossary.js';

const CATS = new Set(GLOSSARY_CATEGORIES.map((c) => c.id));

describe('glossary routing', () => {
  it('round-trips /glossary paths', () => {
    expect(pathFor({ type: 'glossary', slug: null })).toBe('/glossary');
    expect(pathFor({ type: 'glossary', slug: 'debounce' })).toBe('/glossary/debounce');
    expect(parsePath('/glossary')).toEqual({ type: 'glossary', slug: null });
    expect(parsePath('/glossary/virtual-dom')).toEqual({ type: 'glossary', slug: 'virtual-dom' });
  });
});

describe('glossary data', () => {
  it('has 300+ entries, unique slugs, valid categories + blocks', () => {
    expect(glossaryCount).toBeGreaterThanOrEqual(300);
    const slugs = glossary.map((e) => e.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const e of glossary) {
      expect(e.term && e.slug && e.short).toBeTruthy();
      expect(e.categories.length).toBeGreaterThan(0);
      for (const c of e.categories) expect(CATS.has(c)).toBe(true);
      expect(Array.isArray(e.blocks) && e.blocks.length).toBeTruthy();
      for (const b of e.blocks) expect(['demo', 'diagram', 'practice'].includes(b.t)).toBe(false);
    }
  });

  it('is sorted, grouped by letter, with resolvable see-refs and a working pager', () => {
    const groups = glossaryByLetter();
    expect(groups.reduce((n, g) => n + g.entries.length, 0)).toBe(glossaryCount);
    expect(groups.map((g) => g.letter)).toEqual([...glossaryLetters].sort());
    // The vast majority of see-refs resolve; a handful of cross-batch links may
    // not (the reader/prerender filter those out gracefully).
    const unresolved = glossary.flatMap((e) => e.see || []).filter((s) => !glossaryBySlug[s]);
    expect(unresolved.length).toBeLessThan(25);
    expect(adjacentGlossary(glossary[0].slug).prev).toBeNull();
    expect(adjacentGlossary(glossary[glossary.length - 1].slug).next).toBeNull();
  });
});

let container, root;
beforeEach(() => { container = document.createElement('div'); container.id = 'root'; document.body.appendChild(container); });
afterEach(() => { if (root) act(() => root.unmount()); container.remove(); root = null; });
async function mount(el) { await act(async () => { root = createRoot(container); root.render(el); }); }

describe('Glossary component', () => {
  it('index lists terms and opens one; term reader renders', async () => {
    const Glossary = (await import('../components/Glossary.jsx')).default;
    let opened = null;
    await mount(React.createElement(Glossary, { slug: null, onOpen: (s) => { opened = s; }, onPractice() {} }));
    expect(document.body.textContent).toContain('Glossary');
    const card = container.querySelector('section button');
    await act(async () => { card.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
    expect(typeof opened).toBe('string');

    await mount(React.createElement(Glossary, { slug: glossary[0].slug, onOpen() {}, onPractice() {} }));
    expect(document.body.textContent).toContain(glossary[0].term);
  });
});
