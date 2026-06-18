// @vitest-environment jsdom
import './setup.jsdom.js';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { act } from 'react-dom/test-utils';
import { createRoot } from 'react-dom/client';
import { ReactLessonsIndex } from '../components/learn/ReactLessons.jsx';
import { ReactQuestionsIndex } from '../components/learn/ReactQuestions.jsx';

let container, root;
beforeEach(() => { container = document.createElement('div'); document.body.appendChild(container); root = createRoot(container); });
afterEach(() => { act(() => root.unmount()); container.remove(); });

const render = (ui) => act(() => root.render(ui));
const tabs = () => [...container.querySelectorAll('[role="tab"]')];

describe('React lessons index — view switcher', () => {
  it('renders a tablist of three tabs with a labelled tabpanel', () => {
    render(React.createElement(ReactLessonsIndex, { onOpen: () => {} }));
    expect(container.querySelector('[role="tablist"]')).toBeTruthy();
    expect(tabs().length).toBe(3);
    const panel = container.querySelector('[role="tabpanel"]');
    expect(panel).toBeTruthy();
    expect(panel.getAttribute('aria-labelledby')).toBeTruthy();
  });

  it('uses a roving tabindex (selected tab 0, others -1)', () => {
    render(React.createElement(ReactLessonsIndex, { onOpen: () => {} }));
    const selected = tabs().filter((t) => t.getAttribute('aria-selected') === 'true');
    expect(selected.length).toBe(1);
    expect(selected[0].tabIndex).toBe(0);
    expect(tabs().filter((t) => t.tabIndex === -1).length).toBe(2);
  });

  it('clicking the Ledger tab switches the view (journey)', () => {
    render(React.createElement(ReactLessonsIndex, { onOpen: () => {} }));
    const ledger = tabs().find((t) => /ledger/i.test(t.textContent));
    act(() => ledger.click());
    expect(container.querySelector('input[aria-label="Search React lessons"]')).toBeTruthy();
  });

  it('ArrowRight on a focused tab moves and activates the next one', () => {
    render(React.createElement(ReactLessonsIndex, { onOpen: () => {} }));
    const list = container.querySelector('[role="tablist"]');
    const first = tabs()[0];
    act(() => first.focus());
    act(() => list.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })));
    const selected = tabs().find((t) => t.getAttribute('aria-selected') === 'true');
    expect(selected.textContent.toLowerCase()).toContain('split');
  });
});

describe('React questions index — view switcher', () => {
  it('renders a tablist of three tabs with a tabpanel', () => {
    render(React.createElement(ReactQuestionsIndex, { onOpen: () => {} }));
    expect(tabs().length).toBe(3);
    expect(container.querySelector('[role="tabpanel"]')).toBeTruthy();
  });

  it('clicking the Ledger tab reveals the question search (journey)', () => {
    render(React.createElement(ReactQuestionsIndex, { onOpen: () => {} }));
    const ledger = tabs().find((t) => /ledger/i.test(t.textContent));
    act(() => ledger.click());
    expect(container.querySelector('input[aria-label="Search React questions"]')).toBeTruthy();
  });
});
