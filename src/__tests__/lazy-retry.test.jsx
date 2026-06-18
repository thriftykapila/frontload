// @vitest-environment jsdom
import './setup.jsdom.js';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import { lazyWithRetry } from '../lib/lazyWithRetry.js';

let container, root;
beforeEach(() => { container = document.createElement('div'); document.body.appendChild(container); try { sessionStorage.clear(); } catch (e) { void e; } });
afterEach(() => { if (root) act(() => root.unmount()); container.remove(); root = null; });

describe('lazyWithRetry', () => {
  it('retries a transient import failure and then succeeds', async () => {
    let calls = 0;
    const Comp = lazyWithRetry(() => {
      calls += 1;
      if (calls < 2) return Promise.reject(new Error('network blip'));
      return Promise.resolve({ default: () => React.createElement('div', null, 'loaded-ok') });
    }, { retries: 3, delay: 1 });

    await act(async () => {
      root = createRoot(container);
      root.render(React.createElement(Suspense, { fallback: React.createElement('div', null, 'loading') }, React.createElement(Comp)));
    });
    // allow the retry + resolve to flush
    await act(async () => { await new Promise((r) => setTimeout(r, 30)); });
    expect(calls).toBeGreaterThanOrEqual(2);
    expect(container.textContent).toContain('loaded-ok');
  });

  it('succeeds on first try without extra calls', async () => {
    let calls = 0;
    const Comp = lazyWithRetry(() => { calls += 1; return Promise.resolve({ default: () => React.createElement('div', null, 'first-try') }); });
    await act(async () => {
      root = createRoot(container);
      root.render(React.createElement(Suspense, { fallback: React.createElement('div', null, 'loading') }, React.createElement(Comp)));
    });
    await act(async () => { await new Promise((r) => setTimeout(r, 10)); });
    expect(calls).toBe(1);
    expect(container.textContent).toContain('first-try');
  });
});
