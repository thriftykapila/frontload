import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';

// Runs the content-SEO gate as part of the normal test run, so any newly added
// article / MCQ / concept / challenge is automatically held to the same
// title / description / slug / keyword / blocks / cross-linking standards.
describe('content SEO consistency gate', () => {
  it('every content page meets SEO best practices (scripts/seo-check.mjs)', () => {
    let ok = true;
    let output = '';
    try {
      output = execFileSync('node', ['scripts/seo-check.mjs'], { encoding: 'utf8' });
    } catch (e) {
      ok = false;
      output = (e.stdout || '') + (e.stderr || '');
    }
    if (!ok) throw new Error('SEO check failed:\n' + output);
    expect(output).toMatch(/SEO check passed/);
  });
});
