// @vitest-environment jsdom
//
// Regression test for Roadmap accessibility: the topic "done" toggles, phase
// expanders and action buttons must expose accessible names / state to screen
// readers. Previously the checkboxes were icon-only <button>s ("✓") with no
// label, so a screen-reader user heard an unlabeled button with no idea which
// topic it marked done.

import './setup.jsdom.js';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react-dom/test-utils';

let container;
let root;

beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
});
afterEach(() => {
  if (root) act(() => root.unmount());
  container.remove();
  root = null;
});

async function withProviders(makeEl) {
  const { ToastProvider } = await import('../context/ToastContext.jsx');
  const { ConfirmProvider } = await import('../context/ConfirmContext.jsx');
  return React.createElement(ToastProvider, null,
    React.createElement(ConfirmProvider, null, makeEl()));
}

async function mountRoadmap() {
  const Roadmap = (await import('../components/Roadmap.jsx')).default;
  await act(async () => {
    root = createRoot(container);
    root.render(await withProviders(() => React.createElement(Roadmap, {})));
  });
}

describe('Roadmap accessibility', () => {
  it('every topic "done" toggle is a labelled checkbox', async () => {
    await mountRoadmap();
    const checkboxes = [...container.querySelectorAll('[role="checkbox"]')];
    expect(checkboxes.length).toBeGreaterThan(0);
    for (const cb of checkboxes) {
      // exposes checked state and a non-empty, topic-specific name
      expect(cb.getAttribute('aria-checked')).toMatch(/^(true|false)$/);
      const label = cb.getAttribute('aria-label') || '';
      expect(label).toMatch(/^Mark as (not )?done: .+/);
    }
  });

  it('the phase expander button reports its expanded state', async () => {
    await mountRoadmap();
    const expanders = [...container.querySelectorAll('button[aria-expanded]')];
    expect(expanders.length).toBeGreaterThan(0);
    for (const b of expanders) {
      expect(b.getAttribute('aria-expanded')).toMatch(/^(true|false)$/);
    }
  });

  it('decorative glyphs in action buttons are hidden from the a11y tree', async () => {
    await mountRoadmap();
    // Study buttons keep a real label while the ↗ arrow is aria-hidden
    const study = [...container.querySelectorAll('button')].find(
      (b) => (b.getAttribute('aria-label') || '').startsWith('Study: '),
    );
    expect(study).toBeTruthy();
    expect(study.querySelector('[aria-hidden="true"]')).toBeTruthy();
  });
});
