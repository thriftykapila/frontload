// @vitest-environment jsdom
import './setup.jsdom.js';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import React from 'react';
import { act } from 'react-dom/test-utils';
import { createRoot } from 'react-dom/client';
import { ProgressProvider } from '../context/ProgressContext.jsx';
import { ToastProvider } from '../context/ToastContext.jsx';
import { ConfirmProvider } from '../context/ConfirmContext.jsx';
import Browse from '../components/Browse.jsx';
import { browseItems } from '../data/browseIndex.js';

let container, root;
beforeEach(() => { container = document.createElement('div'); document.body.appendChild(container); root = createRoot(container); });
afterEach(() => { act(() => root.unmount()); container.remove(); });

function wrap(ui) {
  return React.createElement(ToastProvider, null,
    React.createElement(ConfirmProvider, null,
      React.createElement(ProgressProvider, null, ui)));
}

describe('Browse', () => {
  it('renders all questions and filters by format + search; selecting calls goToPractice', async () => {
    const calls = [];
    const goToPractice = (mode, refId) => calls.push([mode, refId]);
    await act(async () => { root.render(wrap(React.createElement(Browse, { goToPractice }))); });

    // shows a count equal to the full index initially
    expect(container.textContent).toContain(String(browseItems.length));

    // filter to CSS via the format chip
    const cssChip = Array.from(container.querySelectorAll('button')).find((b) => b.getAttribute('aria-pressed') !== null && /CSS challenge/.test(b.textContent));
    expect(cssChip, 'CSS format chip exists').toBeTruthy();
    await act(async () => cssChip.click());
    // every visible question card should now be a CSS one — pick the first card and open it
    const firstCard = container.querySelector('ul li button');
    expect(firstCard, 'at least one CSS question shown').toBeTruthy();
    await act(async () => firstCard.click());
    expect(calls.length).toBe(1);
    expect(calls[0][0]).toBe('css');
  });

  it('search narrows the list and shows an empty state when nothing matches', async () => {
    await act(async () => { root.render(wrap(React.createElement(Browse, { goToPractice() {} }))); });
    const input = container.querySelector('input[aria-label="Search questions"]');
    expect(input).toBeTruthy();
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(input, 'zzzzzzz-no-match');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(container.textContent).toMatch(/No questions match/i);
  });
});
