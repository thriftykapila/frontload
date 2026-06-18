import { describe, it, expect } from 'vitest';
import { INTERVALS, MAX_BOX, newRecord, isDue, schedule, strength } from '../lib/srs.js';

describe('srs', () => {
  it('exposes a sane interval ladder', () => {
    expect(INTERVALS[0]).toBe(0);
    expect(MAX_BOX).toBe(INTERVALS.length - 1);
    for (let i = 1; i < INTERVALS.length; i++) expect(INTERVALS[i]).toBeGreaterThan(INTERVALS[i - 1]);
  });
  it('new records start unseen', () => {
    const r = newRecord();
    expect(r.seen).toBeFalsy();
  });
  it('a correct grade advances the box and pushes the due date out', () => {
    const now = Date.now();
    const r = schedule(newRecord(), true, now);
    expect(r.box).toBeGreaterThanOrEqual(1);
    expect(r.due).toBeGreaterThanOrEqual(now);
    expect(r.seen).toBe(true);
  });
  it('a wrong grade resets to a short interval', () => {
    const now = Date.now();
    let r = schedule(newRecord(), true, now);
    r = schedule(r, true, now);
    const before = r.box;
    r = schedule(r, false, now);
    expect(r.box).toBeLessThanOrEqual(before);
  });
  it('isDue is true when due time has passed', () => {
    const now = Date.now();
    const r = schedule(newRecord(), true, now);
    expect(isDue(r, r.due + 1000)).toBe(true);
    expect(isDue(r, r.due - 1000)).toBe(false);
  });
  it('strength is between 0 and 1', () => {
    const r = schedule(newRecord(), true, Date.now());
    const s = strength(r);
    expect(s).toBeGreaterThanOrEqual(0);
    expect(s).toBeLessThanOrEqual(1);
  });
});
