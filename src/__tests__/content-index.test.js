import { describe, it, expect } from 'vitest';
import { contentItems, itemsByKind, findItem, SECTIONS, contentByPath } from '../data/contentIndex.js';

describe('content index integrity', () => {
  it('has a healthy number of indexable items across all kinds', () => {
    expect(contentItems.length).toBeGreaterThanOrEqual(300);
    for (const kind of Object.keys(SECTIONS)) {
      expect(itemsByKind(kind).length, kind).toBeGreaterThan(0);
    }
  });

  it('every item has unique path and slug-within-kind and required fields', () => {
    const paths = new Set();
    const perKind = {};
    for (const it of contentItems) {
      expect(it.kind, 'kind').toBeTruthy();
      expect(it.slug, 'slug ' + it.kind).toMatch(/^[a-z0-9-]+$/);
      expect(it.title, 'title').toBeTruthy();
      expect(it.path, 'path').toBe('/' + SECTIONS[it.kind].prefix + '/' + it.slug);
      expect(it.description.length, it.path + ' description').toBeGreaterThanOrEqual(20);
      expect(it.description.length, it.path + ' description').toBeLessThanOrEqual(160);
      expect(Array.isArray(it.blocks) && it.blocks.length, it.path + ' blocks').toBeTruthy();
      expect(paths.has(it.path), 'dup path ' + it.path).toBe(false);
      paths.add(it.path);
      perKind[it.kind] = perKind[it.kind] || new Set();
      expect(perKind[it.kind].has(it.slug), 'dup slug ' + it.path).toBe(false);
      perKind[it.kind].add(it.slug);
    }
  });

  it('lookups resolve by path and by kind+slug', () => {
    const sample = contentItems[0];
    expect(contentByPath[sample.path]).toBe(sample);
    expect(findItem(sample.kind, sample.slug)).toBe(sample);
  });

  it('section prefixes are unique', () => {
    const prefixes = Object.values(SECTIONS).map((s) => s.prefix);
    expect(new Set(prefixes).size).toBe(prefixes.length);
  });
});
