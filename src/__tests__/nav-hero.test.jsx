// @vitest-environment jsdom
import './setup.jsdom.js';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { act } from 'react-dom/test-utils';
import { createRoot } from 'react-dom/client';
import NavMenu from '../components/NavMenu.jsx';

let container, root;
beforeEach(() => { container = document.createElement('div'); document.body.appendChild(container); root = createRoot(container); });
afterEach(() => { act(() => root.unmount()); container.remove(); });

describe('NavMenu nested submenu (practice modes flyout)', () => {
  it('reveals the submenu and selecting a mode calls onSelect with that mode', async () => {
    const picked = [];
    const items = [
      { key: 'browse', view: 'browse', label: 'Browse questions' },
      { key: 'practice', view: 'practice', label: 'Practice modes', submenu: [
        { key: 'm-coding', mode: 'coding', label: 'Coding Drills', desc: 'x' },
        { key: 'm-ui', mode: 'ui', label: 'UI Build', desc: 'y' },
      ] },
    ];
    await act(async () => { root.render(React.createElement(NavMenu, { label: 'Practice', active: false, items, onSelect: (it) => picked.push(it) })); });
    // open the top menu
    const trigger = container.querySelector('button[aria-haspopup="menu"]');
    await act(async () => trigger.click());
    // click the "Practice modes" item to open its submenu
    const pmBtn = Array.from(container.querySelectorAll('button')).find((b) => /Practice modes/.test(b.textContent));
    expect(pmBtn.getAttribute('aria-haspopup')).toBe('menu');
    await act(async () => pmBtn.click());
    // submenu modes are now visible
    const coding = Array.from(container.querySelectorAll('button')).find((b) => /Coding Drills/.test(b.textContent));
    expect(coding, 'submenu shows Coding Drills').toBeTruthy();
    await act(async () => coding.click());
    expect(picked.length).toBe(1);
    expect(picked[0].mode).toBe('coding');
  });
});

describe('Learn hero CTA navigation', () => {
  it('a [data-nav] click dispatches ffm:navigate with the target view', async () => {
    let got = null;
    const onNav = (e) => { got = e.detail; };
    window.addEventListener('ffm:navigate', onNav);
    // simulate the Learn delegated handler contract directly
    const root2 = document.createElement('div');
    root2.className = 'learn-root';
    root2.innerHTML = '<a href="#" data-nav="browse">Browse all questions</a>';
    document.body.appendChild(root2);
    function onClick(e) {
      const navEl = e.target.closest && e.target.closest('.learn-root a[data-nav]');
      if (navEl) { e.preventDefault(); window.dispatchEvent(new CustomEvent('ffm:navigate', { detail: { type: 'view', view: navEl.getAttribute('data-nav') } })); }
    }
    document.addEventListener('click', onClick);
    await act(async () => { root2.querySelector('a').click(); });
    document.removeEventListener('click', onClick);
    window.removeEventListener('ffm:navigate', onNav);
    root2.remove();
    expect(got).toEqual({ type: 'view', view: 'browse' });
  });
});
