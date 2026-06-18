import { describe, it, expect } from 'vitest';
import { highlight } from '../lib/highlight.js';

describe('highlight', () => {
  it('escapes HTML so output is injection-safe', () => {
    const out = highlight('<img src=x onerror=alert(1)>', 'js');
    expect(out).not.toContain('<img');
    expect(out).toContain('&lt;');
  });
  it('returns a string for css and html too', () => {
    expect(typeof highlight('.a{color:red}', 'css')).toBe('string');
    expect(typeof highlight('<div></div>', 'html')).toBe('string');
  });
});
