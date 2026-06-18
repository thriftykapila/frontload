// @vitest-environment jsdom
import './setup.jsdom.js';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { act } from 'react-dom/test-utils';
import { createRoot } from 'react-dom/client';

let container, root;
beforeEach(() => {
  localStorage.clear();
  try { localStorage.setItem('ffm_onboarded_v1','1'); } catch {}
  container = document.createElement('div'); document.body.appendChild(container); root = createRoot(container);
});
afterEach(() => { act(() => root.unmount()); container.remove(); localStorage.clear(); });

const settle = () => act(async () => { await new Promise(r => setTimeout(r, 90)); });
const noCrash = (where) => expect(container.textContent, where).not.toContain('Something went wrong');

describe('command palette actions resolve', () => {
  it('every command references a known view and runs without error', async () => {
    const { buildCommands } = await import('../lib/commands.js');
    const navd = [];
    const cmds = buildCommands({ navigate: (t) => navd.push(t) });
    expect(cmds.length).toBeGreaterThan(8);
    const known = new Set(['learn','dashboard','practice','browse','plan','companies','articles','resources','library','settings']);
    for (const c of cmds) {
      expect(typeof c.run, c.id + ' has run()').toBe('function');
      // running should not throw (navigation + events are no-ops/safe in jsdom)
      expect(() => c.run(), c.id + ' runs').not.toThrow();
    }
    // the go-* commands should have navigated to known views
    for (const t of navd) {
      if (t && t.type === 'view') expect(known.has(t.view), 'view ' + t.view + ' known').toBe(true);
    }
  });
});

describe('App seams', () => {
  it('Browse → open question lands in the coding workspace', async () => {
    const App = (await import('../App.jsx')).default;
    await act(async () => { root.render(React.createElement(App)); });
    await settle();
    // go to browse
    await act(async () => { window.history.pushState({}, '', '/browse'); window.dispatchEvent(new PopStateEvent('popstate')); });
    await settle();
    noCrash('browse');
    const card = container.querySelector('ul li button');
    expect(card, 'a browse card exists').toBeTruthy();
    await act(async () => card.click());
    await settle();
    noCrash('after opening a browse question');
    // URL should now be a practice deep-link
    expect(window.location.pathname).toMatch(/^\/practice\//);
  });

  it('dashboard renders for a returning user and links work', async () => {
    const App = (await import('../App.jsx')).default;
    await act(async () => { root.render(React.createElement(App)); });
    await act(async () => { window.history.pushState({}, '', '/dashboard'); window.dispatchEvent(new PopStateEvent('popstate')); });
    await settle();
    noCrash('dashboard');
    expect(container.textContent).toMatch(/Good (morning|afternoon|evening)/);
  });
});
