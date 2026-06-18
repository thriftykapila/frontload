// @vitest-environment jsdom
//
// ShareBar: the one reusable social-share surface. Verifies it renders labelled,
// safe intent links (correct URLs, new-tab + noopener) and an accessible Copy
// Link control, in both the full-card and compact layouts.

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

async function mount(props) {
  const ShareBar = (await import('../components/ui/ShareBar.jsx')).default;
  const { ToastProvider } = await import('../context/ToastContext.jsx');
  await act(async () => {
    root = createRoot(container);
    root.render(React.createElement(ToastProvider, null, React.createElement(ShareBar, props)));
  });
}

const URL = 'https://frontload.app/articles/demo';
const TITLE = 'Demo & Title';

describe('ShareBar', () => {
  it('renders labelled brand intent links that open safely in a new tab', async () => {
    await mount({ url: URL, title: TITLE, summary: 'desc' });
    const links = [...container.querySelectorAll('a')];
    const byHost = (h) => links.find((l) => l.href.includes(h));

    for (const l of links) {
      expect(l.target).toBe('_blank');
      expect(l.rel).toContain('noopener');
      expect(l.getAttribute('aria-label')).toMatch(/^Share on .+/);
    }

    // each network encodes the canonical url (and title where the platform takes one)
    const enc = encodeURIComponent(URL);
    expect(byHost('twitter.com').href).toContain(enc);
    expect(byHost('twitter.com').href).toContain(encodeURIComponent(TITLE));
    expect(byHost('linkedin.com').href).toContain(enc);
    expect(byHost('reddit.com').href).toContain(enc);
  });

  it('exposes an accessible Copy Link button', async () => {
    await mount({ url: URL, title: TITLE });
    const copy = [...container.querySelectorAll('button')].find(
      (b) => (b.getAttribute('aria-label') || '').toLowerCase().includes('copy link'),
    );
    expect(copy).toBeTruthy();
  });

  it('compact mode drops the card chrome but keeps the links', async () => {
    await mount({ url: URL, title: TITLE, compact: true });
    expect(container.querySelector('section')).toBeNull();
    expect(container.querySelector('[role="group"]')).toBeTruthy();
    expect(container.querySelectorAll('a').length).toBeGreaterThanOrEqual(3);
  });
});
