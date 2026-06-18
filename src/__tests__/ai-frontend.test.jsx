// @vitest-environment jsdom
//
// Tests for the AI Frontend track: routing, data-file integrity, and that the
// hub + lesson/question readers mount and navigate without crashing.

import './setup.jsdom.js';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react-dom/test-utils';

import { pathFor, parsePath } from '../lib/router.js';
import {
  aiLessons, authoredAiLessons, aiLessonCount, isAiLessonAuthored,
  aiTutorialParts, adjacentAiLessons, aiLessonBySlug,
} from '../data/aiLessons.js';
import {
  AI_THEMES, aiQuestions, authoredAiQuestions, aiThemesWithQuestions,
  adjacentAiQuestions, isAiAuthored, aiQuestionBySlug,
} from '../data/aiQuestions.js';
import { aiUiChallenges } from '../data/aiUiChallenges.js';

// ---------- Routing ----------
describe('AI routing', () => {
  it('builds clean paths for the hub, lessons and questions', () => {
    expect(pathFor({ type: 'aihub' })).toBe('/ai');
    expect(pathFor({ type: 'ailesson', slug: null })).toBe('/ai/lessons');
    expect(pathFor({ type: 'ailesson', slug: 'streaming-responses' })).toBe('/ai/lessons/streaming-responses');
    expect(pathFor({ type: 'aiq', slug: null })).toBe('/ai/questions');
    expect(pathFor({ type: 'aiq', slug: 'cancel-in-flight-generation' })).toBe('/ai/questions/cancel-in-flight-generation');
  });

  it('parses /ai paths back into targets (round-trip)', () => {
    expect(parsePath('/ai')).toEqual({ type: 'aihub' });
    expect(parsePath('/ai/lessons')).toEqual({ type: 'ailesson', slug: null });
    expect(parsePath('/ai/lessons/the-messages-model')).toEqual({ type: 'ailesson', slug: 'the-messages-model' });
    expect(parsePath('/ai/questions')).toEqual({ type: 'aiq', slug: null });
    expect(parsePath('/ai/questions/never-ship-api-keys-bff')).toEqual({ type: 'aiq', slug: 'never-ship-api-keys-bff' });
  });
});

// ---------- Data integrity: lessons ----------
const ALLOWED_BLOCKS = new Set(['p', 'h', 'ul', 'ol', 'note', 'warn', 'code', 'diagram', 'practice']);

describe('aiLessons data', () => {
  it('has lessons, all authored, with unique slugs', () => {
    expect(aiLessons.length).toBeGreaterThanOrEqual(30);
    expect(authoredAiLessons.length).toBe(aiLessonCount);
    const slugs = aiLessons.map((l) => l.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs) expect(s).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  });

  it('every lesson has a title, summary, est, part, chapter and valid blocks (no demo)', () => {
    for (const l of aiLessons) {
      expect(l.title && l.summary && l.part && l.chapter).toBeTruthy();
      expect(typeof l.est).toBe('number');
      expect(isAiLessonAuthored(l)).toBe(true);
      for (const b of l.blocks) {
        expect(ALLOWED_BLOCKS.has(b.t)).toBe(true);
        expect(b.t).not.toBe('demo');
      }
    }
  });

  it('aiTutorialParts groups every lesson exactly once', () => {
    const inParts = aiTutorialParts.flatMap((p) => p.chapters.flatMap((c) => c.lessons));
    expect(inParts.length).toBe(aiLessons.length);
  });

  it('adjacentAiLessons pages correctly across the authored list', () => {
    expect(adjacentAiLessons(authoredAiLessons[0].slug).prev).toBeNull();
    expect(adjacentAiLessons(authoredAiLessons[authoredAiLessons.length - 1].slug).next).toBeNull();
    const mid = authoredAiLessons[1];
    expect(adjacentAiLessons(mid.slug).prev).toBe(authoredAiLessons[0]);
    expect(adjacentAiLessons('does-not-exist')).toEqual({ prev: null, next: null });
  });

  it('aiLessonBySlug resolves and returns null for unknown', () => {
    expect(aiLessonBySlug(aiLessons[0].slug)).toBe(aiLessons[0]);
    expect(aiLessonBySlug('nope')).toBeNull();
  });
});

// ---------- Data integrity: questions ----------
describe('aiQuestions data', () => {
  it('has >=15 questions, all authored, unique slugs, valid theme ids', () => {
    expect(aiQuestions.length).toBeGreaterThanOrEqual(15);
    expect(authoredAiQuestions.length).toBe(aiQuestions.length);
    const themeIds = new Set(AI_THEMES.map((t) => t.id));
    const slugs = aiQuestions.map((q) => q.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const q of aiQuestions) {
      expect(themeIds.has(q.theme)).toBe(true);
      expect(q.title && q.tagline).toBeTruthy();
      expect(isAiAuthored(q)).toBe(true);
      for (const b of q.blocks) expect(b.t).not.toBe('demo');
    }
  });

  it('aiThemesWithQuestions covers every question across the themes', () => {
    const grouped = aiThemesWithQuestions().flatMap((t) => t.questions);
    expect(grouped.length).toBe(aiQuestions.length);
  });

  it('adjacentAiQuestions pages correctly', () => {
    expect(adjacentAiQuestions(authoredAiQuestions[0].slug).prev).toBeNull();
    expect(adjacentAiQuestions(authoredAiQuestions[authoredAiQuestions.length - 1].slug).next).toBeNull();
    expect(aiQuestionBySlug[authoredAiQuestions[0].slug]).toBe(authoredAiQuestions[0]);
  });
});

// ---------- Data integrity: UI drills ----------
describe('aiUiChallenges data', () => {
  it('has 15 drills, all ids prefixed ai-, tagged AI, with starter+solution+criteria', () => {
    expect(aiUiChallenges.length).toBe(15);
    const ids = aiUiChallenges.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of aiUiChallenges) {
      expect(c.id.startsWith('ai-')).toBe(true);
      expect(c.tags).toContain('AI');
      expect(['Core', 'Mid', 'Senior']).toContain(c.difficulty);
      expect(c.starter.jsx).toContain('function App()');
      expect(c.solution.jsx).toContain('function App()');
      expect(Array.isArray(c.criteria) && c.criteria.length).toBeTruthy();
    }
  });

  it('code strings are sandbox-safe (no backticks, template interpolation or backslashes)', () => {
    for (const c of aiUiChallenges) {
      for (const code of [c.starter.jsx, c.starter.css, c.solution.jsx, c.solution.css]) {
        expect(code.includes('`')).toBe(false);
        expect(code.includes('${')).toBe(false);
        expect(code.includes('\\')).toBe(false);
      }
    }
  });

  it('practice refs in lessons/questions point at real drills', () => {
    const ids = new Set(aiUiChallenges.map((c) => c.id));
    const refs = [...aiLessons, ...aiQuestions]
      .flatMap((x) => x.blocks)
      .filter((b) => b.t === 'practice')
      .flatMap((b) => b.v)
      .filter((p) => p.mode === 'ui')
      .map((p) => p.id);
    for (const r of refs) expect(ids.has(r)).toBe(true);
  });
});

// ---------- Render ----------
let container, root;
beforeEach(() => {
  container = document.createElement('div');
  container.id = 'root';
  document.body.appendChild(container);
});
afterEach(() => {
  if (root) act(() => root.unmount());
  container.remove();
  root = null;
});
async function mount(el) {
  await act(async () => { root = createRoot(container); root.render(el); });
}

describe('AI components render & navigate', () => {
  it('AiHub renders the role explainer and fires navigation', async () => {
    const AiHub = (await import('../components/learn/AiHub.jsx')).default;
    let nav = null;
    await mount(React.createElement(AiHub, { onNavigate: (t) => { nav = t; } }));
    expect(document.body.textContent).toContain('AI Frontend Engineer');
    const btn = [...container.querySelectorAll('button')].find((b) => /Start the lessons/.test(b.textContent));
    await act(async () => { btn.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
    expect(nav).toEqual({ type: 'ailesson', slug: null });
  });

  it('AiLessonsIndex lists lessons and opens one', async () => {
    const { AiLessonsIndex } = await import('../components/learn/AiLessons.jsx');
    let opened = null;
    await mount(React.createElement(AiLessonsIndex, { onOpen: (s) => { opened = s; } }));
    expect(document.body.textContent).toContain('Build AI-native interfaces');
    // The first buttons are the cards/split/ledger view tabs; pick a real lesson
    // card from inside the panel.
    const card = container.querySelector('#al-panel button:not([disabled])');
    await act(async () => { card.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
    expect(typeof opened).toBe('string');
  });

  it('AiLessonReader renders an authored lesson body', async () => {
    const { AiLessonReader } = await import('../components/learn/AiLessons.jsx');
    await mount(React.createElement(AiLessonReader, { slug: authoredAiLessons[0].slug, onOpen() {}, onPractice() {} }));
    expect(document.body.textContent).toContain(authoredAiLessons[0].title);
  });

  it('AiQuestionsIndex + AiQuestionReader render', async () => {
    const mod = await import('../components/learn/AiQuestions.jsx');
    let opened = null;
    await mount(React.createElement(mod.AiQuestionsIndex, { onOpen: (s) => { opened = s; } }));
    expect(document.body.textContent).toContain('AI Frontend interview questions');
    const card = container.querySelector('#aq-panel button:not([disabled])');
    await act(async () => { card.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
    expect(typeof opened).toBe('string');

    await mount(React.createElement(mod.AiQuestionReader, { slug: authoredAiQuestions[0].slug, onOpen() {}, onPractice() {} }));
    expect(document.body.textContent).toContain(authoredAiQuestions[0].title);
  });

  it('JsTutorial mounts the AI tab (lessons + questions indexes)', async () => {
    const JsTutorial = (await import('../components/learn/JsTutorial.jsx')).default;
    await mount(React.createElement(JsTutorial, { tab: 'ai', aiSection: 'lessons', onOpenAiLesson() {}, onChangeAiSection() {}, onChangeTab() {} }));
    expect(document.body.textContent).toContain('AI Frontend');
    await mount(React.createElement(JsTutorial, { tab: 'ai', aiSection: 'questions', onOpenAiQuestion() {}, onChangeAiSection() {}, onChangeTab() {} }));
    expect(document.body.textContent).toContain('interview questions');
  });
});
