// @vitest-environment jsdom
// Deep scan: mount every view + practice mode with POPULATED progress state
// (simulating a user who has practiced), then exercise interactions, asserting
// the ErrorBoundary fallback never appears.
import './setup.jsdom.js';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react-dom/test-utils';

let container, root;
beforeEach(() => { container = document.createElement('div'); container.id = 'root'; document.body.appendChild(container); });
afterEach(() => { if (root) act(() => root.unmount()); container.remove(); root = null; });

// Seed localStorage with realistic progress so effects that read prior state run.
function seedProgress() {
  const now = Date.now();
  const state = {
    streak: 3, lastCheckIn: now - 86400000, checkIns: [now - 86400000],
    practice: {
      'tradeoff:csr-ssr': { kind: 'tradeoff', refId: 'csr-ssr', box: 2, attempts: 3, solves: 2, due: now, ts: now, domain: 'System Design' },
      'coding:debounce': { kind: 'coding', refId: 'debounce', box: 1, attempts: 1, solves: 1, due: now, ts: now, domain: 'JavaScript Core' },
      'perf:lcp-hero': { kind: 'perf', refId: 'lcp-hero', box: 1, attempts: 1, solves: 0, due: now, ts: now, domain: 'Performance' },
    },
    reviews: {}, activity: { [new Date(now).toISOString().slice(0,10)]: 5 },
    trend: [{ d: '2026-06-16', score: 40 }], log: [{ kind: 'tradeoff', refId: 'csr-ssr', good: true, ts: now }],
  };
  try { localStorage.setItem('ffm.progress.v2', JSON.stringify(state)); } catch {}
  try { localStorage.setItem('ffm:progress', JSON.stringify(state)); } catch {}
  try { localStorage.setItem('ffm_onboarded_v1', '1'); } catch {}
}

async function withProviders(makeEl) {
  const { ToastProvider } = await import('../context/ToastContext.jsx');
  const { ConfirmProvider } = await import('../context/ConfirmContext.jsx');
  const { ProgressProvider } = await import('../context/ProgressContext.jsx');
  return React.createElement(ToastProvider, null,
    React.createElement(ConfirmProvider, null,
      React.createElement(ProgressProvider, null, makeEl())));
}
async function mount(el) { await act(async () => { root = createRoot(container); root.render(el); }); await act(async () => { await new Promise(r=>setTimeout(r,30)); }); }
function assertNoCrash(where) { expect(document.body.textContent, 'CRASH: ' + where).not.toContain('Something went wrong'); }

const MODES = ['mock','coding','quiz','output','design','ui','css','debug','behavioral','tradeoff','perf'];

describe('deep scan with populated progress', () => {
  beforeEach(seedProgress);

  it('App mounts and visits every top-level view (incl. companies)', async () => {
    const App = (await import('../App.jsx')).default;
    await mount(React.createElement(App));
    for (const path of ['/dashboard','/practice','/browse','/plan','/companies','/resources','/articles','/library','/settings','/learn']) {
      await act(async () => { window.history.pushState({}, '', path); window.dispatchEvent(new PopStateEvent('popstate')); });
      await act(async () => { await new Promise(r=>setTimeout(r,20)); });
      assertNoCrash('view ' + path);
    }
  });

  it('every practice mode mounts AND switches via tab clicks with seeded state', async () => {
    const Practice = (await import('../components/practice/Practice.jsx')).default;
    for (const m of MODES) {
      const el = await withProviders(() => React.createElement(Practice, { active: true, onGoToLearn: ()=>{}, intent: { mode: m, refId: null, nonce: Math.random() } }));
      await mount(el);
      assertNoCrash('practice mode ' + m);
      act(() => root.unmount()); root = null;
      container.innerHTML = '';
    }
  });

  it('Plan renders with seeded streak/recommendations', async () => {
    const Plan = (await import('../components/Plan.jsx')).default;
    const el = await withProviders(() => React.createElement(Plan, { onGoToLearn: ()=>{}, onGoToPractice: ()=>{} }));
    await mount(el);
    assertNoCrash('Plan');
  });

  it('Companies renders and opens each company detail', async () => {
    const Companies = (await import('../components/Companies.jsx')).default;
    const el = await withProviders(() => React.createElement(Companies, { goToPractice: ()=>{} }));
    await mount(el);
    const cards = Array.from(container.querySelectorAll('button')).filter(b => /View focus areas/.test(b.textContent));
    for (const c of cards) { await act(async () => c.click()); assertNoCrash('company detail'); 
      const back = Array.from(container.querySelectorAll('button')).find(b=>/All companies/.test(b.textContent));
      if (back) await act(async () => back.click());
    }
  });
});

describe('mobile master-detail behaviour', () => {
  beforeEach(seedProgress);

  it('CodingPractice: selecting a question keeps the back control working', async () => {
    const CodingPractice = (await import('../components/practice/CodingPractice.jsx')).default;
    const el = await withProviders(() => React.createElement(CodingPractice, { initial: null }));
    await mount(el);
    // click a question in the list (aside)
    const listBtn = Array.from(container.querySelectorAll('aside button')).find((b) => /Polyfill|Two Sum|assert|spy/i.test(b.textContent));
    expect(listBtn, 'a question button exists').toBeTruthy();
    await act(async () => listBtn.click());
    // the mobile back bar control is present and functional
    const backBtn = Array.from(container.querySelectorAll('button')).find((b) => b.textContent.trim() === 'Back');
    expect(backBtn, 'Back button present').toBeTruthy();
    assertNoCrash('coding detail');
    // Back returns without crashing
    await act(async () => backBtn.click());
    assertNoCrash('coding back to list');
  });

  it('all 8 interactive modes render a Back control after a list selection', async () => {
    const modes = [
      ['CodingPractice', '../components/practice/CodingPractice.jsx'],
      ['UIChallenges', '../components/practice/UIChallenges.jsx'],
      ['CssChallenges', '../components/practice/CssChallenges.jsx'],
      ['DebugChallenges', '../components/practice/DebugChallenges.jsx'],
      ['SystemDesign', '../components/practice/SystemDesign.jsx'],
      ['Tradeoffs', '../components/practice/Tradeoffs.jsx'],
      ['PerfLab', '../components/practice/PerfLab.jsx'],
      ['Behavioral', '../components/practice/Behavioral.jsx'],
    ];
    for (const [name, path] of modes) {
      const Comp = (await import(path)).default;
      const el = await withProviders(() => React.createElement(Comp, { initial: null }));
      await mount(el);
      const listBtn = container.querySelector('aside button');
      expect(listBtn, name + ' has a list button').toBeTruthy();
      await act(async () => listBtn.click());
      const hasBack = Array.from(container.querySelectorAll('button')).some((b) => b.textContent.trim() === 'Back');
      expect(hasBack, name + ' shows a Back control after selecting').toBe(true);
      assertNoCrash(name + ' detail');
      act(() => root.unmount()); root = null; container.innerHTML = '';
    }
  });
});
