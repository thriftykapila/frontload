// @vitest-environment jsdom
import './setup.jsdom.js';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { act } from 'react-dom/test-utils';
import { createRoot } from 'react-dom/client';
import { ProgressProvider } from '../context/ProgressContext.jsx';
import { ToastProvider } from '../context/ToastContext.jsx';
import { ConfirmProvider } from '../context/ConfirmContext.jsx';
import Settings from '../components/Settings.jsx';
import { readSettings, applySettings } from '../lib/settings.js';
import { readProfile } from '../lib/profile.js';

let container, root;
beforeEach(() => { localStorage.clear(); container = document.createElement('div'); document.body.appendChild(container); root = createRoot(container); });
afterEach(() => { act(() => root.unmount()); container.remove(); localStorage.clear(); document.documentElement.removeAttribute('data-reduce-motion'); });

const wrap = (ui) => React.createElement(ToastProvider, null, React.createElement(ConfirmProvider, null, React.createElement(ProgressProvider, null, ui)));
const clickText = async (re) => { const b = Array.from(container.querySelectorAll('button')).find((x) => re.test(x.textContent)); expect(b, 're ' + re).toBeTruthy(); await act(async () => b.click()); };

describe('Settings', () => {
  it('renders all sections without crashing', async () => {
    await act(async () => { root.render(wrap(React.createElement(Settings, { onNavigate() {} }))); });
    const t = container.textContent;
    expect(t).toContain('Your prep');
    expect(t).toContain('Study');
    expect(t).toContain('Appearance');
    expect(t).toContain('Your data');
    expect(t).not.toContain('Something went wrong');
  });

  it('changing target level persists to the profile', async () => {
    await act(async () => { root.render(wrap(React.createElement(Settings, { onNavigate() {} }))); });
    await clickText(/^Staff\+$/);
    expect(readProfile().level).toBe('staff');
  });

  it('reduce-motion toggle persists and applies the document attribute', async () => {
    await act(async () => { root.render(wrap(React.createElement(Settings, { onNavigate() {} }))); });
    // the reduce-motion switch is the first role=switch in Appearance after theme/font; toggle all switches and assert state changed
    const switches = container.querySelectorAll('[role="switch"]');
    expect(switches.length).toBeGreaterThanOrEqual(2);
    await act(async () => switches[0].click()); // reduce motion
    expect(readSettings().reduceMotion).toBe(true);
    applySettings();
    expect(document.documentElement.getAttribute('data-reduce-motion')).toBe('true');
  });

  it('theme change dispatches ffm:set-theme', async () => {
    let got = null;
    const onSet = (e) => { got = e.detail && e.detail.theme; };
    window.addEventListener('ffm:set-theme', onSet);
    await act(async () => { root.render(wrap(React.createElement(Settings, { onNavigate() {} }))); });
    await clickText(/^Light$/);
    window.removeEventListener('ffm:set-theme', onSet);
    expect(got).toBe('light');
  });

  it('editor font stepper updates the stored setting', async () => {
    await act(async () => { root.render(wrap(React.createElement(Settings, { onNavigate() {} }))); });
    const before = readSettings().editorFontSize;
    const incs = Array.from(container.querySelectorAll('button[aria-label="Increase"]'));
    expect(incs.length).toBeGreaterThanOrEqual(1);
    await act(async () => incs[incs.length - 1].click()); // editor font stepper is the last one in Appearance
    expect(readSettings().editorFontSize).toBe(before + 1);
  });
});
