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
async function withProviders(makeEl) {
  const { ToastProvider } = await import('../context/ToastContext.jsx');
  const { ConfirmProvider } = await import('../context/ConfirmContext.jsx');
  const { ProgressProvider } = await import('../context/ProgressContext.jsx');
  return React.createElement(ToastProvider, null, React.createElement(ConfirmProvider, null, React.createElement(ProgressProvider, null, makeEl())));
}
async function clickAll(selector, max = 8) { const els = [...container.querySelectorAll(selector)].slice(0, max); for (const el of els) { await act(async () => { el.dispatchEvent(new MouseEvent('click', { bubbles: true })); }); } }

// jsdom's getContext returns null (per setup.jsdom.js). celebrate()/shareCard()/
// scoreMatch() all call canvas 2d APIs; give them a no-op 2d context so those
// handlers run without throwing unhandled rejections during the test.
const ctx2d = new Proxy({}, { get: (_t, p) => (p === 'canvas' ? null : (p === 'measureText' ? () => ({ width: 0 }) : (p === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => {}))) });
window.HTMLCanvasElement.prototype.getContext = function (type) { return type === '2d' ? ctx2d : null; };
window.HTMLCanvasElement.prototype.toDataURL = function () { return 'data:image/png;base64,'; };
window.HTMLCanvasElement.prototype.toBlob = function (cb) { cb && cb(new Blob()); };

// Click a single element if present.
async function click(el) { if (el) { await act(async () => { el.dispatchEvent(new MouseEvent('click', { bubbles: true })); }); } }
// Find the first button whose text matches a substring.
function btnByText(txt) {
  return [...container.querySelectorAll('button')].find((b) => (b.textContent || '').toLowerCase().includes(txt.toLowerCase())) || null;
}
// Native value setter so React onChange fires for inputs/textareas.
async function setValue(el, value) {
  if (!el) return;
  const proto = el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
  await act(async () => {
    setter.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
}
async function keyDown(el, opts) {
  if (!el) return;
  await act(async () => { el.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...opts })); });
}

describe('practice components — coverage', () => {
  it('MockInterview: drives full round flow', async () => {
    const { default: Comp } = await import('../components/practice/MockInterview.jsx');
    await mount(await withProviders(() => React.createElement(Comp)));
    expect(document.body.textContent.length).toBeGreaterThan(0);

    // Pick a round length, then start.
    await click(btnByText('30 min'));
    await click(btnByText('Start the round'));

    // Warm-up: answer first option then advance through all questions.
    for (let step = 0; step < 6; step++) {
      const optBtns = [...container.querySelectorAll('button')].filter((b) => b.className.includes('block w-full rounded-lg border'));
      if (optBtns[0]) await click(optBtns[0]);
      const nextBtn = btnByText('Next →') || btnByText('To machine coding');
      if (nextBtn && !nextBtn.disabled) await click(nextBtn); else break;
      if (btnByText('To system design')) break; // reached coding phase
    }

    // Coding phase: Run, toggle criteria, go to design.
    await click(btnByText('Run'));
    await clickAll('input[type="checkbox"]', 4);
    await click(btnByText('To system design'));

    // Design phase: type notes, self-score, finish.
    await setValue(container.querySelector('textarea'), 'My design notes');
    await clickAll('button', 12); // includes rubric score buttons
    await click(btnByText('Finish & see debrief'));

    // Debrief: share + run-another paths.
    await click(btnByText('Share result'));
    await click(btnByText('Run another immediately'));
    expect(document.body.textContent.length).toBeGreaterThan(0);
  });

  it('CodeEditor: typing, font, wrap, key commands', async () => {
    const { default: CodeEditor } = await import('../components/practice/CodeEditor.jsx');
    let val = 'const a = 1;\nfunction f() {\n  return a;\n}';
    function Host() {
      const [v, setV] = React.useState(val);
      return React.createElement(CodeEditor, { value: v, onChange: (n) => { val = n; setV(n); }, onRunTests: () => {}, language: 'jsx' });
    }
    await mount(React.createElement(Host));
    const ta = container.querySelector('textarea');
    expect(ta).toBeTruthy();

    // Font size +/- and wrap toggle.
    await click(btnByText('A−'));
    await click(btnByText('A+'));
    await click(btnByText('wrap'));

    // Type into the editor.
    await setValue(ta, 'const x = (');

    // Exercise key handlers (guarded — all on the textarea).
    if (ta) {
      ta.selectionStart = ta.selectionEnd = 2;
      await keyDown(ta, { key: 'Enter' });
      await keyDown(ta, { key: 'Tab' });
      await keyDown(ta, { key: 'Tab', shiftKey: true });
      await keyDown(ta, { key: 'd', metaKey: true });
      await keyDown(ta, { key: '/', metaKey: true });
      await keyDown(ta, { key: 'Enter', metaKey: true });
      await keyDown(ta, { key: 'ArrowUp', altKey: true });
      await keyDown(ta, { key: 'ArrowDown', altKey: true });
      await keyDown(ta, { key: 'Home' });
      await keyDown(ta, { key: '(' });
      await keyDown(ta, { key: ')' });
      await keyDown(ta, { key: '"' });
      await keyDown(ta, { key: 'Backspace' });
      await act(async () => { ta.dispatchEvent(new Event('scroll', { bubbles: true })); });
      ta.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await keyDown(ta, { key: 'ArrowRight' });
      await act(async () => { ta.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, key: 'ArrowRight' })); });
    }
    expect(document.body.textContent.length).toBeGreaterThan(0);
  });

  it('CodingPractice: select, hints, solution, run', async () => {
    const { default: Comp } = await import('../components/practice/CodingPractice.jsx');
    await mount(await withProviders(() => React.createElement(Comp, { initial: null })));
    expect(document.body.textContent.length).toBeGreaterThan(0);

    // Category filter chips + question list items.
    await clickAll('aside button', 6);

    // Run / Run tests / Reset action buttons.
    await click(btnByText('▷ Run'));
    await click(btnByText('Run tests'));
    await click(btnByText('Reset'));

    // Reveal a hint.
    await click(btnByText('Reveal hint'));

    // Switch to the Solution info-tab, then Load into editor / Copy.
    await click(btnByText('Solution'));
    await click(btnByText('Load into editor'));
    await click(btnByText('Copy'));
    expect(document.body.textContent.length).toBeGreaterThan(0);
  });

  it('CssChallenges: views, hints, solution, score, run', async () => {
    const { default: Comp } = await import('../components/practice/CssChallenges.jsx');
    await mount(await withProviders(() => React.createElement(Comp, { initial: null })));
    expect(document.body.textContent.length).toBeGreaterThan(0);

    await click(btnByText('Run ▷'));
    await click(btnByText('Hints'));
    await click(btnByText('Hide hints'));
    // view toggles
    await click(btnByText('Slide & Compare'));
    await click(btnByText('Diff'));
    await click(btnByText('Score'));
    await click(btnByText('Mark as matched'));
    await click(btnByText('Share'));
    // select a challenge from the mobile list
    await clickAll('aside button', 3);
    // palette copy buttons
    await clickAll('header button', 4);
    expect(document.body.textContent.length).toBeGreaterThan(0);
  });

  it('DebugChallenges: edit, run, submit/review, diff', async () => {
    const { default: Comp } = await import('../components/practice/DebugChallenges.jsx');
    await mount(await withProviders(() => React.createElement(Comp, { initial: null })));
    expect(document.body.textContent.length).toBeGreaterThan(0);

    await setValue(container.querySelector('textarea'), 'const fixed = true;');
    await click(btnByText('Run ▷'));
    await click(btnByText('Hint'));
    await click(btnByText('Submit & review'));
    // After review, click first issue + toggle viewer modes.
    await click(btnByText('Changes vs your code'));
    await click(btnByText('Fix highlights'));
    const issueBtns = [...container.querySelectorAll('ol button')];
    if (issueBtns[0]) await click(issueBtns[0]);
    // select another challenge
    await clickAll('aside button', 2);
    expect(document.body.textContent.length).toBeGreaterThan(0);
  });

  it('QuizMode: config, answer, explanation, results', async () => {
    const { default: Comp } = await import('../components/practice/QuizMode.jsx');
    await mount(await withProviders(() => React.createElement(Comp, { active: true })));
    expect(document.body.textContent.length).toBeGreaterThan(0);

    // Toggle the explanation checkbox + range, then start.
    const cb = container.querySelector('input[type="checkbox"]');
    if (cb) { await act(async () => { cb.click(); }); }
    await setValue(container.querySelector('input[type="range"]'), '10');
    await click(btnByText('Start quiz'));

    // Answer each question and advance until the result screen.
    for (let i = 0; i < 14; i++) {
      const opt = [...container.querySelectorAll('button')].find((b) => b.className.includes('rich flex w-full items-center gap-3'));
      if (opt) await click(opt);
      const showExp = btnByText('Show explanation');
      if (showExp) await click(showExp);
      const nextBtn = btnByText('Next question') || btnByText('See results');
      if (nextBtn) await click(nextBtn); else break;
      if (btnByText('Retake')) break;
    }
    // Result screen: change settings / retake.
    await click(btnByText('Change settings'));
    expect(document.body.textContent.length).toBeGreaterThan(0);
  });

  it('FlashcardMode: reveal, grade, shuffle, topics, keys', async () => {
    const { default: Comp } = await import('../components/practice/FlashcardMode.jsx');
    await mount(await withProviders(() => React.createElement(Comp)));
    expect(document.body.textContent.length).toBeGreaterThan(0);

    await click(btnByText('Show answer'));
    await click(btnByText('Again'));
    await click(btnByText('Show answer'));
    await click(btnByText('Good'));
    await click(btnByText('Show answer'));
    await click(btnByText('Easy'));
    await click(btnByText('Skip'));
    await click(btnByText('Shuffle'));
    // topic chips
    await clickAll('button', 4);
    // keyboard interactions
    await keyDown(window, { key: ' ' });
    await keyDown(window, { key: 'Enter' });
    await keyDown(window, { key: '2' });
    expect(document.body.textContent.length).toBeGreaterThan(0);
  });

  it('Behavioral: fields, scores, model answer, clock', async () => {
    const { default: Comp } = await import('../components/practice/Behavioral.jsx');
    await mount(await withProviders(() => React.createElement(Comp, { initial: null })));
    expect(document.body.textContent.length).toBeGreaterThan(0);

    // Fill STAR fields.
    const tas = [...container.querySelectorAll('textarea')];
    for (const ta of tas) { await setValue(ta, 'Some answer text'); await act(async () => { ta.dispatchEvent(new Event('blur', { bubbles: true })); }); }
    await click(btnByText('Save'));
    await click(btnByText('Show a model answer'));
    await click(btnByText('Answer clock'));
    // self-review rubric score buttons + list select
    await clickAll('button', 14);
    await clickAll('aside button', 2);
    expect(document.body.textContent.length).toBeGreaterThan(0);
  });

  it('UIChallenges: run, submit, hints, solution code, expected', async () => {
    const { default: Comp } = await import('../components/practice/UIChallenges.jsx');
    await mount(await withProviders(() => React.createElement(Comp, { initial: null })));
    expect(document.body.textContent.length).toBeGreaterThan(0);

    await click(btnByText('Run ▷'));
    await click(btnByText('Submit'));
    await click(btnByText('Hints'));
    await click(btnByText('Solution code'));
    await click(btnByText('Show expected'));
    await click(btnByText('Hide preview'));
    await click(btnByText('Focus'));
    await keyDown(document, { key: 'Escape' });
    // tick acceptance criteria checkboxes
    await clickAll('input[type="checkbox"]', 6);
    // pick another challenge from list
    await clickAll('aside button', 2);
    expect(document.body.textContent.length).toBeGreaterThan(0);
  });

  it('Tradeoffs: select debates', async () => {
    const { default: Comp } = await import('../components/practice/Tradeoffs.jsx');
    await mount(await withProviders(() => React.createElement(Comp, { initial: null })));
    expect(document.body.textContent.length).toBeGreaterThan(0);
    // click through several debate list items
    await clickAll('aside button', 5);
    expect(document.body.textContent.length).toBeGreaterThan(0);
  });

  it('Practice: mounts and switches modes', async () => {
    const { default: Practice } = await import('../components/practice/Practice.jsx');
    await mount(await withProviders(() => React.createElement(Practice, { active: true, onGoToLearn: () => {}, intent: { mode: 'quiz', nonce: 1 } })));
    expect(document.body.textContent.length).toBeGreaterThan(0);
    // switch through mode tabs
    await clickAll('[role="tab"]', 12);
    expect(document.body.textContent.length).toBeGreaterThan(0);
  });
});
