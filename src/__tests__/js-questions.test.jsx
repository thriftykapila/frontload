// @vitest-environment jsdom
//
// Tests for the JavaScript interview-questions track: routing, data integrity,
// and that the index + reader mount and navigate.

import './setup.jsdom.js';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react-dom/test-utils';

import { pathFor, parsePath } from '../lib/router.js';
import {
  JS_THEMES, jsQuestions, authoredJsQuestions, jsThemesWithQuestions,
  adjacentJsQuestions, isJsAuthored, jsQuestionBySlug,
} from '../data/jsQuestions.js';

describe('JS questions routing', () => {
  it('round-trips /js/questions paths', () => {
    expect(pathFor({ type: 'jsq', slug: null })).toBe('/js/questions');
    expect(pathFor({ type: 'jsq', slug: 'closures-explained' })).toBe('/js/questions/closures-explained');
    expect(parsePath('/js/questions')).toEqual({ type: 'jsq', slug: null });
    expect(parsePath('/js/questions/this-binding-rules')).toEqual({ type: 'jsq', slug: 'this-binding-rules' });
  });
});

describe('jsQuestions data', () => {
  it('has 20 authored questions, unique slugs, valid themes, no demo/diagram blocks', () => {
    expect(jsQuestions.length).toBe(20);
    expect(authoredJsQuestions.length).toBe(20);
    const themeIds = new Set(JS_THEMES.map((t) => t.id));
    const slugs = jsQuestions.map((q) => q.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const q of jsQuestions) {
      expect(themeIds.has(q.theme)).toBe(true);
      expect(q.title && q.tagline).toBeTruthy();
      expect(isJsAuthored(q)).toBe(true);
      for (const b of q.blocks) expect(['demo', 'diagram'].includes(b.t)).toBe(false);
    }
  });

  it('themes group every question; pager works', () => {
    expect(jsThemesWithQuestions().flatMap((t) => t.questions).length).toBe(jsQuestions.length);
    expect(adjacentJsQuestions(authoredJsQuestions[0].slug).prev).toBeNull();
    expect(adjacentJsQuestions(authoredJsQuestions[authoredJsQuestions.length - 1].slug).next).toBeNull();
    expect(jsQuestionBySlug[authoredJsQuestions[0].slug]).toBe(authoredJsQuestions[0]);
  });
});

let container, root;
beforeEach(() => { container = document.createElement('div'); container.id = 'root'; document.body.appendChild(container); });
afterEach(() => { if (root) act(() => root.unmount()); container.remove(); root = null; });
async function mount(el) { await act(async () => { root = createRoot(container); root.render(el); }); }

describe('JS questions components', () => {
  it('index lists questions and opens one; reader renders', async () => {
    const mod = await import('../components/learn/JsQuestions.jsx');
    let opened = null;
    await mount(React.createElement(mod.JsQuestionsIndex, { onOpen: (s) => { opened = s; } }));
    expect(document.body.textContent).toContain('JavaScript interview questions');
    const card = container.querySelector('#jq-panel button:not([disabled])');
    await act(async () => { card.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
    expect(typeof opened).toBe('string');

    await mount(React.createElement(mod.JsQuestionReader, { slug: authoredJsQuestions[0].slug, onOpen() {}, onPractice() {} }));
    expect(document.body.textContent).toContain(authoredJsQuestions[0].title);
  });

  it('JsTutorial shows the JS Interview-questions section', async () => {
    const JsTutorial = (await import('../components/learn/JsTutorial.jsx')).default;
    await mount(React.createElement(JsTutorial, { tab: 'js', jsSection: 'questions', onOpenJsQuestion() {}, onChangeJsSection() {}, onChangeTab() {} }));
    expect(document.body.textContent).toContain('JavaScript interview questions');
  });
});
