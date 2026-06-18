// @vitest-environment jsdom
//
// Render/smoke tests: actually MOUNT components in jsdom and flush effects, so a
// runtime crash (bad hook order, missing import, undefined ref, broken render)
// fails the test. This is the closest automated equivalent to manually clicking
// through the app, and is exactly what would have caught the MockInterview
// "rendered more hooks" crash before release.

import './setup.jsdom.js';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react-dom/test-utils';

let container;
let root;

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
  await act(async () => {
    root = createRoot(container);
    root.render(el);
  });
}

// Helper: wrap a component in the app's providers so context hooks work.
async function withProviders(makeEl) {
  const { ToastProvider } = await import('../context/ToastContext.jsx');
  const { ConfirmProvider } = await import('../context/ConfirmContext.jsx');
  const { ProgressProvider } = await import('../context/ProgressContext.jsx');
  return React.createElement(ToastProvider, null,
    React.createElement(ConfirmProvider, null,
      React.createElement(ProgressProvider, null, makeEl())));
}

describe('app smoke — full tree mounts and switches views', () => {
  it('mounts <App/> without crashing and reaches first paint', async () => {
    const App = (await import('../App.jsx')).default;
    await mount(React.createElement(App));
    // AppBar wordmark should be present
    expect(document.body.textContent).toContain('Frontload');
  });

  it('navigates to each top-level view via history without crashing', async () => {
    const App = (await import('../App.jsx')).default;
    await mount(React.createElement(App));
    for (const path of ['/practice', '/plan', '/resources', '/articles', '/library', '/learn']) {
      await act(async () => {
        window.history.pushState({}, '', path);
        window.dispatchEvent(new PopStateEvent('popstate'));
      });
      // ErrorBoundary fallback must NOT appear — that would mean a view crashed
      expect(document.body.textContent, 'crash on ' + path).not.toContain('Something went wrong here');
    }
    expect(document.querySelector('main')).toBeTruthy();
  });

  it('renders a deep content URL (MCQ item) and a not-found URL without crashing', async () => {
    const App = (await import('../App.jsx')).default;
    const { contentItems } = await import('../data/contentIndex.js');
    const mcq = contentItems.find((i) => i.kind === 'mcq');
    await mount(React.createElement(App));
    await act(async () => {
      window.history.pushState({}, '', mcq.path);
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(document.body.textContent.length).toBeGreaterThan(0);
    await act(async () => {
      window.history.pushState({}, '', '/this/route/does/not/exist');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(document.body.textContent).toMatch(/not found/i);
  });
});

describe('practice modes each mount without crashing', () => {
  const MODES = [
    ['MockInterview', '../components/practice/MockInterview.jsx'],
    ['CodingPractice', '../components/practice/CodingPractice.jsx'],
    ['QuizMode', '../components/practice/QuizMode.jsx'],
    ['OutputMode', '../components/practice/OutputMode.jsx'],
    ['SystemDesign', '../components/practice/SystemDesign.jsx'],
    ['UIChallenges', '../components/practice/UIChallenges.jsx'],
    ['CssChallenges', '../components/practice/CssChallenges.jsx'],
    ['DebugChallenges', '../components/practice/DebugChallenges.jsx'],
    ['Behavioral', '../components/practice/Behavioral.jsx'],
    ['Tradeoffs', '../components/practice/Tradeoffs.jsx'],
    ['PerfLab', '../components/practice/PerfLab.jsx'],
  ];

  for (const [name, path] of MODES) {
    it(`${name} mounts`, async () => {
      const Comp = (await import(path)).default;
      const el = await withProviders(() =>
        React.createElement(Comp, { active: true, onGoToLearn: () => {}, intent: null })
      );
      await mount(el);
      expect(container.textContent.length).toBeGreaterThan(0);
    });
  }
});

describe('practice deep-link intent + basic interactions', () => {
  it('Practice opens directly to a quiz via intent without crashing', async () => {
    const Practice = (await import('../components/practice/Practice.jsx')).default;
    const el = await withProviders(() =>
      React.createElement(Practice, { active: true, onGoToLearn: () => {}, intent: { mode: 'quiz', refId: null, nonce: 1 } })
    );
    await mount(el);
    expect(container.textContent.length).toBeGreaterThan(0);
  });

  it('Practice opens a specific output question by refId', async () => {
    const Practice = (await import('../components/practice/Practice.jsx')).default;
    const { outputQuestions } = await import('../data/outputQuestions.js');
    const el = await withProviders(() =>
      React.createElement(Practice, { active: true, onGoToLearn: () => {}, intent: { mode: 'output', refId: outputQuestions[3].id, nonce: 2 } })
    );
    await mount(el);
    expect(container.textContent.length).toBeGreaterThan(0);
  });

  it('QuizMode: clicking an answer does not crash', async () => {
    const QuizMode = (await import('../components/practice/QuizMode.jsx')).default;
    const el = await withProviders(() => React.createElement(QuizMode, {}));
    await mount(el);
    const option = Array.from(container.querySelectorAll('button')).find((b) => b.textContent.trim().length > 0);
    if (option) await act(async () => option.click());
    expect(document.body.textContent).not.toContain('Something went wrong here');
  });
});

describe('content library & articles render real items', () => {
  it('ContentLibrary renders home, a hub, and an item', async () => {
    const ContentLibrary = (await import('../components/ContentLibrary.jsx')).default;
    const { contentItems } = await import('../data/contentIndex.js');
    const item = contentItems.find((i) => i.kind === 'coding');
    for (const route of [{ type: 'library' }, { type: 'content', prefix: 'mcq' }, { type: 'content', prefix: item.path.split('/')[1], slug: item.slug }]) {
      const el = await withProviders(() => React.createElement(ContentLibrary, { route, onNavigate: () => {} }));
      await mount(el);
      expect(container.textContent.length).toBeGreaterThan(0);
      act(() => root.unmount());
    }
    root = null;
  });

  it('Articles renders index and an article', async () => {
    const Articles = (await import('../components/Articles.jsx')).default;
    const { articles } = await import('../data/articles.js');
    const el1 = await withProviders(() => React.createElement(Articles, { slug: null, onOpen: () => {}, onBack: () => {}, onGoToLearn: () => {}, onGoToPractice: () => {} }));
    await mount(el1);
    expect(container.textContent.length).toBeGreaterThan(0);
    act(() => root.unmount());
    const el2 = await withProviders(() => React.createElement(Articles, { slug: articles[0].slug, onOpen: () => {}, onBack: () => {}, onGoToLearn: () => {}, onGoToPractice: () => {} }));
    await mount(el2);
    expect(container.textContent).toContain(articles[0].title.slice(0, 10));
  });
});
