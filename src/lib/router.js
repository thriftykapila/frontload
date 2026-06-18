// Pure routing helpers shared by the app (History API) and the prerender step.
// Primary form is a clean path (/articles/slug); a legacy hash (#/articles/slug)
// is still parsed so old links keep working.

export const TAB_VIEWS = ['home', 'learn', 'dashboard', 'practice', 'browse', 'plan', 'companies', 'resources'];
export const STATIC_VIEWS = ['about', 'contact', 'privacy', 'settings'];
// content library section prefixes (each item is its own indexable URL)
export const CONTENT_PREFIXES = ['concepts', 'mcq', 'output', 'coding', 'ui', 'css', 'debug', 'system-design', 'behavioral', 'trade-offs', 'performance'];

// target -> clean path
export function pathFor(t) {
  if (!t) return '/';
  if (t.type === 'view' && t.view === 'home') return '/';
  if (t.type === 'learn') return '/learn' + (t.anchor ? '/' + t.anchor : '');
  if (t.type === 'practice') return '/practice' + (t.mode ? '/' + t.mode : '') + (t.refId ? '/' + t.refId : '');
  if (t.type === 'article') return '/articles' + (t.slug ? '/' + t.slug : '');
  if (t.type === 'lesson') return '/lessons' + (t.slug ? '/' + t.slug : '');
  if (t.type === 'reactq') return '/react/questions' + (t.slug ? '/' + t.slug : '');
  if (t.type === 'reactlesson') return '/react/lessons' + (t.slug ? '/' + t.slug : '');
  if (t.type === 'aihub') return '/ai';
  if (t.type === 'aiq') return '/ai/questions' + (t.slug ? '/' + t.slug : '');
  if (t.type === 'ailesson') return '/ai/lessons' + (t.slug ? '/' + t.slug : '');
  if (t.type === 'jsq') return '/js/questions' + (t.slug ? '/' + t.slug : '');
  if (t.type === 'glossary') return '/glossary' + (t.slug ? '/' + t.slug : '');
  if (t.type === 'library') return '/library';
  if (t.type === 'content') return '/' + t.prefix + (t.slug ? '/' + t.slug : '');
  if (t.type === 'roadmap') return '/roadmap';
  if (t.type === 'view') return '/' + t.view;
  return '/';
}

function parseSegments(segs) {
  const p = segs.filter(Boolean);
  if (p.length === 0) return { type: 'view', view: 'home' };
  if (p[0] === 'learn') return { type: 'learn', anchor: p[1] || null };
  if (p[0] === 'practice') return { type: 'practice', mode: p[1] || null, refId: p[2] || null };
  if (p[0] === 'articles') return { type: 'article', slug: p[1] || null };
  if (p[0] === 'lessons') return { type: 'lesson', slug: p[1] || null };
  if (p[0] === 'react') {
    if (p[1] === 'questions') return { type: 'reactq', slug: p[2] || null };
    if (p[1] === 'lessons') return { type: 'reactlesson', slug: p[2] || null };
    return { type: 'reactlesson', slug: null };
  }
  if (p[0] === 'ai') {
    if (p[1] === 'questions') return { type: 'aiq', slug: p[2] || null };
    if (p[1] === 'lessons') return { type: 'ailesson', slug: p[2] || null };
    return { type: 'aihub' };
  }
  if (p[0] === 'js' && p[1] === 'questions') return { type: 'jsq', slug: p[2] || null };
  if (p[0] === 'glossary') return { type: 'glossary', slug: p[1] || null };
  if (p[0] === 'library') return { type: 'library' };
  if (CONTENT_PREFIXES.includes(p[0])) return { type: 'content', prefix: p[0], slug: p[1] || null };
  if (p[0] === 'roadmap') return { type: 'roadmap' };
  if (TAB_VIEWS.includes(p[0]) || STATIC_VIEWS.includes(p[0])) return { type: 'view', view: p[0] };
  return { type: 'notfound' };
}

// parse a clean pathname (e.g. "/articles/foo")
export function parsePath(pathname) {
  const clean = (pathname || '/').replace(/^\/+|\/+$/g, '');
  return parseSegments(clean.split('/'));
}

// parse a legacy hash (e.g. "#/articles/foo")
export function parseHash(hash) {
  const s = (hash || '').replace(/^#\/?/, '');
  if (!s) return null;
  const t = parseSegments(s.split('/'));
  return t && t.type === 'notfound' ? null : t;
}

// Resolve a browser location to a target: prefer a meaningful path, else hash.
export function parseLocation(loc) {
  const fromPath = parsePath(loc.pathname);
  const pathIsRoot = (loc.pathname || '/').replace(/^\/+|\/+$/g, '') === '';
  if (pathIsRoot && loc.hash) {
    const fromHash = parseHash(loc.hash);
    if (fromHash) return fromHash;
  }
  return fromPath;
}
