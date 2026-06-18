// @vitest-environment jsdom
import './setup.jsdom.js';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { act } from 'react-dom/test-utils';
import { createRoot } from 'react-dom/client';
import { flashcards } from '../data/flashcards.js';
import { companies, companyFormats, FORMAT_COLS } from '../data/companies.js';

describe('flashcards data + reviewCatalog wiring', () => {
  it('every card has id/topic/front/back', () => {
    expect(flashcards.length).toBeGreaterThan(20);
    for (const c of flashcards) {
      expect(c.id && c.topic && c.front && c.back).toBeTruthy();
    }
    // ids unique
    expect(new Set(flashcards.map((c) => c.id)).size).toBe(flashcards.length);
  });
});

describe('company format matrix integrity', () => {
  it('expanded beyond the original six', () => {
    expect(companies.length).toBeGreaterThanOrEqual(8);
    expect(companies.some((c) => c.id === 'meta')).toBe(true);
    expect(companies.some((c) => c.id === 'google')).toBe(true);
  });
  it('every company has a complete format profile', () => {
    const keys = FORMAT_COLS.map((f) => f.key);
    for (const c of companies) {
      const row = companyFormats[c.id];
      expect(row, c.id + ' has a format row').toBeTruthy();
      for (const k of keys) expect(typeof row[k]).toBe('number');
    }
  });
});

describe('FlashcardMode renders and reveals', () => {
  let container, root;
  beforeEach(() => { container = document.createElement('div'); document.body.appendChild(container); root = createRoot(container); });
  afterEach(() => { act(() => root.unmount()); container.remove(); });
  it('shows a card front, reveals the answer, and offers self-rating', async () => {
    localStorage.setItem('ffm_plan_v1', JSON.stringify({}));
    const { ProgressProvider } = await import('../context/ProgressContext.jsx');
    const FlashcardMode = (await import('../components/practice/FlashcardMode.jsx')).default;
    await act(async () => { root.render(React.createElement(ProgressProvider, null, React.createElement(FlashcardMode))); });
    const showBtn = Array.from(container.querySelectorAll('button')).find((b) => /Show answer/.test(b.textContent));
    expect(showBtn).toBeTruthy();
    await act(async () => showBtn.click());
    const grades = Array.from(container.querySelectorAll('button')).filter((b) => /^(Again|Good|Easy)/.test(b.textContent.trim()));
    expect(grades.length).toBe(3);
  });
});
