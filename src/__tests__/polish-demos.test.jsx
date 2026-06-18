// @vitest-environment jsdom
import './setup.jsdom.js';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'fs';
import React from 'react';
import { act } from 'react-dom/test-utils';
import { createRoot } from 'react-dom/client';
import { flashcards } from '../data/flashcards.js';

describe('React trivia expansion', () => {
  it('has a solid React deck', () => {
    const react = flashcards.filter((c) => c.topic === 'React');
    expect(react.length).toBeGreaterThanOrEqual(14);
    for (const c of react) expect(c.front && c.back).toBeTruthy();
  });
});

describe('event-propagation + event-loop demos present in guide', () => {
  const html = readFileSync('src/assets/learn.html', 'utf8');
  const init = readFileSync('src/lib/learnInit.js', 'utf8');
  it('event-propagation demo markup + wiring exist', () => {
    for (const id of ['propDemo', 'propTarget', 'propStop', 'propRun', 'propLog']) {
      expect(html.includes('id="' + id + '"'), id).toBe(true);
    }
    expect(init.includes("$('propDemo')")).toBe(true);
  });
  it('event-loop stepper still present', () => {
    for (const id of ['el-stack', 'el-micro', 'el-macro', 'el-console']) {
      expect(html.includes('id="' + id + '"'), id).toBe(true);
    }
  });
});

describe('ResumeChecklist', () => {
  let container, root;
  beforeEach(() => { localStorage.clear(); container = document.createElement('div'); document.body.appendChild(container); root = createRoot(container); });
  afterEach(() => { act(() => root.unmount()); container.remove(); });
  it('expands, toggles an item, and updates progress', async () => {
    const ResumeChecklist = (await import('../components/ResumeChecklist.jsx')).default;
    await act(async () => { root.render(React.createElement(ResumeChecklist)); });
    // expand
    const toggleBtn = container.querySelector('button[aria-expanded]');
    await act(async () => toggleBtn.click());
    const boxes = container.querySelectorAll('input[type=checkbox]');
    expect(boxes.length).toBeGreaterThan(10);
    await act(async () => { boxes[0].click(); });
    // persisted
    expect(JSON.parse(localStorage.getItem('ffm_resume_v1') || '{}')).toBeTruthy();
    expect(Object.values(JSON.parse(localStorage.getItem('ffm_resume_v1'))).some(Boolean)).toBe(true);
  });
});
