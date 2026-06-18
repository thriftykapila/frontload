import { describe, it, expect } from 'vitest';
import { diffLines } from '../lib/diffLines.js';

describe('diffLines', () => {
  it('marks identical input as all-same', () => {
    const rows = diffLines('a\nb\nc', 'a\nb\nc');
    expect(rows.every((r) => r.type === 'same')).toBe(true);
  });
  it('detects an added line', () => {
    const rows = diffLines('a\nc', 'a\nb\nc');
    expect(rows.some((r) => r.type === 'add' && r.text === 'b')).toBe(true);
  });
  it('detects a removed line', () => {
    const rows = diffLines('a\nb\nc', 'a\nc');
    expect(rows.some((r) => r.type === 'del' && r.text === 'b')).toBe(true);
  });
});
