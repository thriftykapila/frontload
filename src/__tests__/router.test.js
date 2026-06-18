import { describe, it, expect } from 'vitest';
import { pathFor, parsePath, parseHash, parseLocation } from '../lib/router.js';

describe('router', () => {
  it('builds clean paths for each target', () => {
    expect(pathFor({ type: 'article', slug: 'react-interview-questions' })).toBe('/articles/react-interview-questions');
    expect(pathFor({ type: 'article', slug: null })).toBe('/articles');
    expect(pathFor({ type: 'learn', anchor: 'js' })).toBe('/learn/js');
    expect(pathFor({ type: 'practice', mode: 'coding', refId: 'twosum' })).toBe('/practice/coding/twosum');
    expect(pathFor({ type: 'view', view: 'about' })).toBe('/about');
    expect(pathFor({ type: 'roadmap' })).toBe('/roadmap');
  });

  it('parses clean paths back to targets', () => {
    expect(parsePath('/articles/foo')).toEqual({ type: 'article', slug: 'foo' });
    expect(parsePath('/articles')).toEqual({ type: 'article', slug: null });
    expect(parsePath('/practice/ui/modal')).toEqual({ type: 'practice', mode: 'ui', refId: 'modal' });
    expect(parsePath('/about')).toEqual({ type: 'view', view: 'about' });
    expect(parsePath('/')).toEqual({ type: 'view', view: 'home' });
    expect(parsePath('/home')).toEqual({ type: 'view', view: 'home' });
  });

  it('round-trips path -> target -> path', () => {
    for (const t of [
      { type: 'article', slug: 'csr-ssr-ssg' },
      { type: 'learn', anchor: 'async' },
      { type: 'practice', mode: 'perf', refId: null },
    ]) {
      expect(pathFor(parsePath(pathFor(t)))).toBe(pathFor(t));
    }
  });

  it('still parses legacy hash URLs', () => {
    expect(parseHash('#/articles/foo')).toEqual({ type: 'article', slug: 'foo' });
    expect(parseHash('#/learn/js')).toEqual({ type: 'learn', anchor: 'js' });
  });

  it('parseLocation prefers a real path, falls back to hash on root', () => {
    expect(parseLocation({ pathname: '/articles/foo', hash: '' })).toEqual({ type: 'article', slug: 'foo' });
    expect(parseLocation({ pathname: '/', hash: '#/articles/bar' })).toEqual({ type: 'article', slug: 'bar' });
  });
});

describe('router not-found handling', () => {
  it('unknown paths resolve to a notfound target (avoids soft-404)', async () => {
    const { parsePath } = await import('../lib/router.js');
    expect(parsePath('/this/does/not/exist')).toEqual({ type: 'notfound' });
  });
  it('an unknown hash never masks a real path', async () => {
    const { parseHash, parseLocation } = await import('../lib/router.js');
    expect(parseHash('#/garbage')).toBeNull();
    expect(parseLocation({ pathname: '/articles/foo', hash: '#/garbage' })).toEqual({ type: 'article', slug: 'foo' });
  });
});

describe('router content & library paths', () => {
  it('parses library and content item paths', async () => {
    const { parsePath, pathFor } = await import('../lib/router.js');
    expect(parsePath('/library')).toEqual({ type: 'library' });
    const t = parsePath('/mcq/what-does-a-csp-nonce-accomplish');
    expect(t.type).toBe('content');
    expect(t.prefix).toBe('mcq');
    expect(t.slug).toBe('what-does-a-csp-nonce-accomplish');
    expect(pathFor({ type: 'content', prefix: 'concepts', slug: 'closures' })).toBe('/concepts/closures');
    expect(pathFor({ type: 'library' })).toBe('/library');
  });
});
