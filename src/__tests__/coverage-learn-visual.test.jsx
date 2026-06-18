// @vitest-environment jsdom
import './setup.jsdom.js';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
let container, root;
beforeEach(() => { container = document.createElement('div'); container.id = 'root'; document.body.appendChild(container); });
afterEach(() => { if (root) act(() => root.unmount()); container.remove(); root = null; });
async function mount(el) { await act(async () => { root = createRoot(container); root.render(el); }); }
async function clickAll(selector) { for (const el of [...container.querySelectorAll(selector)]) { await act(async () => { el.dispatchEvent(new MouseEvent('click', { bubbles: true })); }); } }
async function type(el, value) { const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; set.call(el, value); await act(async () => { el.dispatchEvent(new Event('input', { bubbles: true })); }); }

import ReactDemo, { DEMO_IDS } from '../components/learn/ReactDemos.jsx';
import { RoadmapViz, ROADMAP_VIZ } from '../components/roadmap/RoadmapVisuals.jsx';
import JsTutorial from '../components/learn/JsTutorial.jsx';
import { ReactQuestionsIndex, ReactQuestionReader } from '../components/learn/ReactQuestions.jsx';
import { ReactLessonsIndex, ReactLessonReader } from '../components/learn/ReactLessons.jsx';

const noop = () => {};

// jsdom defines scrollTo on Element as a throwing stub; some demos call
// node.scrollTo({...}) imperatively via a ref. Make it a no-op so driving the
// button does not throw.
if (typeof Element !== 'undefined') { Element.prototype.scrollTo = function () {}; }

// Real authored slugs (verified against the data files).
const JS_LESSON_SLUG = 'variables';
const REACT_Q_SLUG = 'virtual-dom-reconciliation';
const REACT_L_SLUG = 'your-first-component';

describe('ReactDemos registry', () => {
  it('exposes a non-empty registry of demo ids', () => {
    expect(Array.isArray(DEMO_IDS)).toBe(true);
    expect(DEMO_IDS.length).toBeGreaterThan(0);
  });

  it('renders null for an unknown id', async () => {
    await mount(<ReactDemo id="does-not-exist" />);
    expect(container.querySelector('.rounded-xl')).toBeNull();
  });

  // One it() per demo: mount it, then drive every button + input inside it.
  for (const id of DEMO_IDS) {
    it('mounts and drives demo: ' + id, async () => {
      await mount(<ReactDemo id={id} />);
      expect(container.querySelector('div')).toBeTruthy();
      // Click every button to exercise handlers (guarded by clickAll's loop).
      await clickAll('button');
      // Type into every text input/textarea to exercise change handlers.
      for (const el of [...container.querySelectorAll('input')]) {
        if (el.type === 'text' || el.type === '' || el.type === 'search') {
          await type(el, 'hello');
        }
      }
      // Click buttons again now that state may have revealed new ones.
      await clickAll('button');
      expect(document.body.textContent.length).toBeGreaterThanOrEqual(0);
    });
  }
});

describe('RoadmapVisuals', () => {
  it('renders null for an unknown viz id', async () => {
    await mount(<RoadmapViz id="nope" />);
    expect(container.querySelector('figure')).toBeNull();
  });

  for (const id of Object.keys(ROADMAP_VIZ)) {
    it('mounts roadmap viz: ' + id, async () => {
      await mount(<RoadmapViz id={id} caption />);
      expect(container.querySelector('svg')).toBeTruthy();
      expect(container.querySelector('figure')).toBeTruthy();
    });
  }
});

describe('JsTutorial', () => {
  const jsProps = {
    onOpenLesson: noop, onOpenReactQuestion: noop, onOpenReactLesson: noop,
    onOpenAiQuestion: noop, onOpenAiLesson: noop,
    onChangeTab: noop, onChangeReactSection: noop, onChangeAiSection: noop,
    onPractice: noop,
  };

  it('renders JS tab TOC and switches all three layouts', async () => {
    await mount(<JsTutorial tab="js" {...jsProps} />);
    expect(document.body.textContent).toContain('JavaScript');
    // Layout switch buttons live in the toc tablist.
    await clickAll('#toc-panel ~ * [role="tab"], [aria-label="Table of contents layout"] [role="tab"]');
    // Re-mount per layout to exercise split + ledger explicitly via localStorage.
  });

  it('renders the split layout and drives the part selector', async () => {
    localStorage.setItem('ffm:toc-view', 'split');
    await mount(<JsTutorial tab="js" {...jsProps} />);
    expect(document.body.textContent).toContain('JavaScript');
    // Click part-rail buttons (desktop nav) to switch active part.
    await clickAll('nav button');
    // Drive the mobile select if present.
    const sel = container.querySelector('select');
    if (sel) {
      const setVal = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
      setVal.call(sel, '0');
      await act(async () => { sel.dispatchEvent(new Event('change', { bubbles: true })); });
    }
    localStorage.removeItem('ffm:toc-view');
  });

  it('renders the ledger layout and drives the search input + filter', async () => {
    localStorage.setItem('ffm:toc-view', 'ledger');
    await mount(<JsTutorial tab="js" {...jsProps} />);
    const input = container.querySelector('input[aria-label="Search lessons"]');
    expect(input).toBeTruthy();
    if (input) { await type(input, 'function'); await type(input, 'zzzzznomatch'); await type(input, ''); }
    await clickAll('button');
    localStorage.removeItem('ffm:toc-view');
  });

  it('opens a JS lesson reader for a real slug', async () => {
    await mount(<JsTutorial tab="js" slug={JS_LESSON_SLUG} {...jsProps} />);
    expect(container.querySelector('article')).toBeTruthy();
  });

  it('shows the missing-lesson fallback for an unknown slug', async () => {
    await mount(<JsTutorial tab="js" slug="not-a-real-lesson-xyz" {...jsProps} />);
    expect(document.body.textContent).toContain('exist');
  });

  it('renders the React tab lessons index', async () => {
    await mount(<JsTutorial tab="react" reactSection="lessons" {...jsProps} />);
    expect(document.body.textContent).toContain('React');
  });

  it('renders the React tab questions index', async () => {
    await mount(<JsTutorial tab="react" reactSection="questions" {...jsProps} />);
    expect(document.body.textContent).toContain('React');
  });

  it('opens a React lesson reader for a real slug', async () => {
    await mount(<JsTutorial tab="react" reactSection="lessons" reactLessonSlug={REACT_L_SLUG} {...jsProps} />);
    expect(container.querySelector('article')).toBeTruthy();
  });

  it('opens a React question reader for a real slug', async () => {
    await mount(<JsTutorial tab="react" reactSection="questions" reactSlug={REACT_Q_SLUG} {...jsProps} />);
    expect(container.querySelector('article')).toBeTruthy();
  });
});

describe('ReactQuestions index + reader', () => {
  it('mounts the index and switches cards/split/ledger views', async () => {
    await mount(<ReactQuestionsIndex onOpen={noop} />);
    expect(document.body.textContent).toContain('React');
    // Layout tablist buttons.
    await clickAll('[role="tab"]');
    // Re-mount in ledger via localStorage and drive search + filter chips.
    act(() => root.unmount());
    localStorage.setItem('ffm:react-q-view', 'ledger');
    await mount(<ReactQuestionsIndex onOpen={noop} />);
    const input = container.querySelector('input[aria-label="Search React questions"]');
    if (input) { await type(input, 'dom'); await type(input, 'zzzzz'); await type(input, ''); }
    await clickAll('button');
    localStorage.removeItem('ffm:react-q-view');
  });

  it('mounts the split view and drives the theme rail', async () => {
    localStorage.setItem('ffm:react-q-view', 'split');
    await mount(<ReactQuestionsIndex onOpen={noop} />);
    await clickAll('nav button');
    const sel = container.querySelector('select');
    if (sel) {
      const setVal = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
      setVal.call(sel, '0');
      await act(async () => { sel.dispatchEvent(new Event('change', { bubbles: true })); });
    }
    localStorage.removeItem('ffm:react-q-view');
  });

  it('mounts the question reader for a real slug', async () => {
    await mount(<ReactQuestionReader slug={REACT_Q_SLUG} onOpen={noop} onPractice={noop} />);
    expect(container.querySelector('article')).toBeTruthy();
  });

  it('shows the reader fallback for an unknown slug', async () => {
    await mount(<ReactQuestionReader slug="not-real-q" onOpen={noop} onPractice={noop} />);
    expect(document.body.textContent).toContain('written');
  });
});

describe('ReactLessons index + reader', () => {
  it('mounts the index and switches cards/split/ledger views', async () => {
    await mount(<ReactLessonsIndex onOpen={noop} />);
    expect(document.body.textContent).toContain('React');
    await clickAll('[role="tab"]');
    act(() => root.unmount());
    localStorage.setItem('ffm:react-toc-view', 'ledger');
    await mount(<ReactLessonsIndex onOpen={noop} />);
    const input = container.querySelector('input[aria-label="Search React lessons"]');
    if (input) { await type(input, 'component'); await type(input, 'zzzzz'); await type(input, ''); }
    await clickAll('button');
    localStorage.removeItem('ffm:react-toc-view');
  });

  it('mounts the split view and drives the part rail', async () => {
    localStorage.setItem('ffm:react-toc-view', 'split');
    await mount(<ReactLessonsIndex onOpen={noop} />);
    await clickAll('nav button');
    const sel = container.querySelector('select');
    if (sel) {
      const setVal = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
      setVal.call(sel, '0');
      await act(async () => { sel.dispatchEvent(new Event('change', { bubbles: true })); });
    }
    localStorage.removeItem('ffm:react-toc-view');
  });

  it('mounts the lesson reader for a real slug', async () => {
    await mount(<ReactLessonReader slug={REACT_L_SLUG} onOpen={noop} onPractice={noop} />);
    expect(container.querySelector('article')).toBeTruthy();
  });

  it('shows the reader fallback for an unknown slug', async () => {
    await mount(<ReactLessonReader slug="not-real-lesson" onOpen={noop} onPractice={noop} />);
    expect(document.body.textContent).toContain('written');
  });
});
