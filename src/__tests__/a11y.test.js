import { describe, it, expect, beforeEach, vi } from 'vitest';

// jsdom-style DOM for the announcer (node env: provide a minimal document/raf)
function mockDom() {
  const body = { children: [], appendChild(el) { this.children.push(el); el._parent = this; }, contains(el) { return this.children.includes(el); } };
  global.document = {
    body,
    createElement: () => ({ attrs: {}, style: { cssText: '' }, _text: '', setAttribute(k, v) { this.attrs[k] = v; }, set textContent(v) { this._text = v; }, get textContent() { return this._text; } }),
  };
  global.requestAnimationFrame = (cb) => { cb(); return 1; };
}

describe('a11y announcer', () => {
  beforeEach(() => { vi.resetModules(); mockDom(); });

  it('creates a polite, atomic live region and writes the message', async () => {
    const { announce } = await import('../lib/a11y.js');
    announce('Practice page');
    const node = document.body.children.find((c) => c.attrs['aria-live'] === 'polite');
    expect(node).toBeTruthy();
    expect(node.attrs['aria-atomic']).toBe('true');
    expect(node.attrs.role).toBe('status');
    expect(node.textContent).toBe('Practice page');
  });

  it('reuses the same live region across calls', async () => {
    const { announce } = await import('../lib/a11y.js');
    announce('first');
    announce('second');
    const regions = document.body.children.filter((c) => c.attrs['aria-live'] === 'polite');
    expect(regions.length).toBe(1);
    expect(regions[0].textContent).toBe('second');
  });
});
