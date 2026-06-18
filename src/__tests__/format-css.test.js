import { describe, it, expect } from 'vitest';
import { formatCss } from '../lib/formatCss.js';

describe('formatCss', () => {
  it('puts one declaration per line', () => {
    const out = formatCss('.a { color: red; margin: 0; }');
    expect(out).toContain('.a {\n');
    expect(out).toMatch(/color: red;\n/);
    expect(out).toMatch(/margin: 0;\n/);
    expect(out.trim().endsWith('}')).toBe(true);
  });
  it('is idempotent', () => {
    const once = formatCss('.a{color:red;margin:0}.b{padding:4px}');
    expect(formatCss(once)).toBe(once);
  });
  it('handles @media nesting with deeper indent', () => {
    const out = formatCss('@media (max-width:600px){ .a{color:red} }');
    expect(out).toContain('@media (max-width:600px) {\n');
    expect(out).toMatch(/\n    color:red;/); // 4-space indent inside nested rule
  });
  it('keeps comments intact', () => {
    const out = formatCss('.a { /* note; with semicolon */ color: red; }');
    expect(out).toContain('/* note; with semicolon */');
  });
  it('returns empty string for empty input', () => {
    expect(formatCss('')).toBe('');
  });
});
