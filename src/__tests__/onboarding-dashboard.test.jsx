// @vitest-environment jsdom
import './setup.jsdom.js';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { act } from 'react-dom/test-utils';
import { createRoot } from 'react-dom/client';
import { ProgressProvider } from '../context/ProgressContext.jsx';
import { ToastProvider } from '../context/ToastContext.jsx';
import { ConfirmProvider } from '../context/ConfirmContext.jsx';
import Onboarding from '../components/Onboarding.jsx';
import Dashboard from '../components/Dashboard.jsx';
import { hasOnboarded, readProfile } from '../lib/profile.js';

let container, root;
beforeEach(() => { localStorage.clear(); container = document.createElement('div'); document.body.appendChild(container); root = createRoot(container); });
afterEach(() => { act(() => root.unmount()); container.remove(); localStorage.clear(); });

const wrap = (ui) => React.createElement(ToastProvider, null, React.createElement(ConfirmProvider, null, React.createElement(ProgressProvider, null, ui)));

describe('Onboarding', () => {
  it('walks through steps and persists a profile, then marks onboarded', async () => {
    let done = null;
    await act(async () => { root.render(wrap(React.createElement(Onboarding, { onDone: (p) => { done = p; }, onSkip() {} }))); });
    const clickText = async (re) => {
      const btn = Array.from(container.querySelectorAll('button')).find((b) => re.test(b.textContent));
      expect(btn, 're ' + re).toBeTruthy();
      await act(async () => btn.click());
    };
    await clickText(/About a week/);
    await clickText(/Continue/);
    await clickText(/Senior/);
    await clickText(/Build my plan/);
    expect(done).toBeTruthy();
    expect(done.timeline).toBe('week');
    expect(done.level).toBe('senior');
    expect(done.companies).toEqual([]);
    expect(hasOnboarded()).toBe(true);
    expect(readProfile().level).toBe('senior');
  });

  it('skip marks onboarded without a profile', async () => {
    let skipped = false;
    await act(async () => { root.render(wrap(React.createElement(Onboarding, { onDone() {}, onSkip: () => { skipped = true; } }))); });
    const btn = Array.from(container.querySelectorAll('button')).find((b) => /Skip for now/.test(b.textContent));
    await act(async () => btn.click());
    expect(skipped).toBe(true);
    expect(hasOnboarded()).toBe(true);
  });

  it('Escape skips onboarding (a11y) and the modal exposes dialog semantics', async () => {
    let skipped = false;
    await act(async () => { root.render(wrap(React.createElement(Onboarding, { onDone() {}, onSkip: () => { skipped = true; } }))); });
    const dialog = container.querySelector('[role="dialog"][aria-modal="true"]');
    expect(dialog, 'modal has dialog semantics').toBeTruthy();
    await act(async () => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
    expect(skipped, 'Escape triggers skip').toBe(true);
  });
});

describe('Dashboard', () => {
  it('renders without crashing and offers a starting action when there is no history', async () => {
    await act(async () => { root.render(wrap(React.createElement(Dashboard, { goToPractice() {}, onNavigate() {} }))); });
    expect(container.textContent).toMatch(/Good (morning|afternoon|evening)/);
    expect(container.textContent).toMatch(/Browse questions|Resume/);
    expect(container.textContent).not.toContain('Something went wrong');
  });
});
