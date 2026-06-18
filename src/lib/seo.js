// Lightweight document-head manager. Sets title, meta description, canonical,
// Open Graph / Twitter tags and an optional JSON-LD block for the current view,
// then restores the site defaults on cleanup. Pure DOM, no dependencies.

const SITE = 'Frontload';
const ORIGIN = 'https://frontload.app';
const DEFAULTS = {
  title: 'Frontload — Senior Frontend Interview Prep',
  description:
    'Frontload is a free, self-contained prep environment for senior frontend interviews: a guided roadmap, 11 practice modes, and an adaptive study plan.',
  path: '/',
  image: ORIGIN + '/og-image.png',
};

function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

const LD_ID = 'ffm-jsonld-dynamic';
function setJsonLd(obj) {
  let el = document.getElementById(LD_ID);
  if (!obj) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement('script');
    el.type = 'application/ld+json';
    el.id = LD_ID;
    document.head.appendChild(el);
  }
  const payload = Array.isArray(obj) ? { '@context': 'https://schema.org', '@graph': obj } : obj;
  el.textContent = JSON.stringify(payload);
}

export function applyHead({ title, description, path, image, jsonLd, robots } = {}) {
  const t = title ? title + ' · ' + SITE : DEFAULTS.title;
  const d = description || DEFAULTS.description;
  const url = ORIGIN + (path || DEFAULTS.path);
  const img = image || DEFAULTS.image;

  document.title = t;
  setMeta('name', 'description', d);
  setMeta('name', 'robots', robots || 'index, follow');
  setCanonical(url);
  setMeta('property', 'og:title', t);
  setMeta('property', 'og:description', d);
  setMeta('property', 'og:url', url);
  setMeta('property', 'og:image', img);
  setMeta('name', 'twitter:title', t);
  setMeta('name', 'twitter:description', d);
  setMeta('name', 'twitter:image', img);
  setJsonLd(jsonLd || null);
}

export function resetHead() {
  applyHead(DEFAULTS);
  setJsonLd(null);
}

export { ORIGIN, SITE };
