// Build-time prerendering. After `vite build`, this reads the built
// dist/index.html as a template and writes a static, fully-readable HTML file
// for every public route (home, articles index, each article, static pages).
//
// Each output contains the real text content in the served markup (so crawlers
// and no-JS clients see it) plus per-page <title>, meta description, canonical,
// Open Graph / Twitter tags and JSON-LD. The normal SPA bootstrap is preserved,
// so when JS runs the app hydrates and takes over from the same URL.

import fs from 'fs';
import path from 'path';

const ORIGIN = 'https://frontload.app';
const DIST = 'dist';
const SITE = 'Frontload';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const BUILD_DATE = new Date().toISOString().slice(0, 10);

async function loadArticles() {
  const url = 'file://' + path.resolve('src/data/articles.js');
  const mod = await import(url);
  return mod;
}

async function loadContent() {
  const url = 'file://' + path.resolve('src/data/contentIndex.js');
  return import(url);
}
// ---- render an article's blocks to static HTML ----
function blocksToHtml(blocks) {
  const out = [];
  for (const b of blocks) {
    if (b.t === 'p') out.push('<p>' + esc(b.v) + '</p>');
    else if (b.t === 'h') out.push('<h2>' + esc(b.v) + '</h2>');
    else if (b.t === 'ul') out.push('<ul>' + b.v.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>');
    else if (b.t === 'ol') out.push('<ol>' + b.v.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ol>');
    else if (b.t === 'list') out.push('<ol>' + b.v.map((c) => '<li><strong>' + esc(c.title) + '</strong> — ' + esc(c.body) + '</li>').join('') + '</ol>');
    else if (b.t === 'tip') out.push('<p><strong>Tip — </strong>' + esc(b.v) + '</p>');
    else if (b.t === 'cta') out.push('<p>' + esc(b.text) + '</p>');
  }
  return out.join('\n');
}

// ---- render content-index item blocks to static HTML ----
function contentBlocksToHtml(blocks) {
  const out = [];
  for (const b of blocks) {
    if (b.t === 'p') out.push('<p>' + esc(b.v) + '</p>');
    else if (b.t === 'h') out.push('<h2>' + esc(b.v) + '</h2>');
    else if (b.t === 'ul') out.push('<ul>' + b.v.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>');
    else if (b.t === 'ol') out.push('<ol>' + b.v.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ol>');
    else if (b.t === 'code') out.push('<pre><code>' + esc(b.v) + '</code></pre>');
    else if (b.t === 'answer') out.push('<p><strong>' + esc(b.v) + '</strong></p>');
  }
  return out.join('\n');
}

function headTags({ title, description, canonical, jsonLd, ogType = 'website' }) {
  const fullTitle = title ? title + ' · ' + SITE : SITE + ' — Senior Frontend Interview Prep';
  const img = ORIGIN + '/og-image.png';
  const tags = [
    `<title>${esc(fullTitle)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<meta name="robots" content="index, follow" />`,
    `<link rel="canonical" href="${esc(canonical)}" />`,
    `<link rel="alternate" type="application/rss+xml" title="Frontload — Articles" href="${ORIGIN}/feed.xml" />`,
    `<meta property="og:type" content="${ogType}" />`,
    `<meta property="og:site_name" content="${SITE}" />`,
    `<meta property="og:title" content="${esc(fullTitle)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${esc(canonical)}" />`,
    `<meta property="og:image" content="${img}" />`,
    `<meta property="og:image:alt" content="Frontload — Senior Frontend Interview Prep" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(fullTitle)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${img}" />`,
    `<meta name="twitter:image:alt" content="Frontload — Senior Frontend Interview Prep" />`,
  ];
  const ld = Array.isArray(jsonLd) ? jsonLd : jsonLd ? [jsonLd] : [];
  for (const obj of ld) tags.push(`<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`);
  return tags.join('\n    ');
}

// Replace the template's <title>...</title> and known head tags with per-page
// versions, and inject readable content into <div id="root">…</div>.
function compose(template, { headHtml, bodyHtml }) {
  let html = template;
  // strip the template's existing head tags we are about to re-inject per-page
  html = html.replace(/<title>[\s\S]*?<\/title>\s*/i, '');
  html = html.replace(/<meta name="description"[^>]*>\s*/i, '');
  html = html.replace(/<meta name="robots"[^>]*>\s*/i, '');
  html = html.replace(/<link rel="canonical"[^>]*>\s*/i, '');
  html = html.replace(/<link rel="alternate"[^>]*>\s*/gi, '');
  html = html.replace(/<meta property="og:(type|site_name|title|description|url|image|image:alt)"[^>]*>\s*/gi, '');
  html = html.replace(/<meta name="twitter:(card|title|description|image|image:alt)"[^>]*>\s*/gi, '');
  // inject our head tags right before </head>
  html = html.replace('</head>', '    ' + headHtml + '\n  </head>');
  // inject prerendered content into the root container (React replaces it on mount)
  html = html.replace(/<div id="root">\s*<\/div>/, '<div id="root">' + bodyHtml + '</div>');
  return html;
}

function shell(title, inner) {
  return `<main style="max-width:720px;margin:0 auto;padding:24px;font-family:system-ui,sans-serif;color:#e9e3d6">${inner}</main>`;
}

function breadcrumb(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: it.url })),
  };
}

async function run() {
  const tpl = path.join(DIST, 'index.html');
  if (!fs.existsSync(tpl)) {
    console.error('prerender: dist/index.html not found — run `vite build` first.');
    process.exit(1);
  }
  const template = fs.readFileSync(tpl, 'utf8');
  const { articles, articleCategories } = await loadArticles();

  const pages = [];

  // home (index.html already has good head; leave as-is but we still rewrite for consistency)
  pages.push({
    out: 'index.html',
    title: '',
    description:
      'Frontload is a free, self-contained prep environment for senior frontend interviews: a guided roadmap, 11 practice modes, and an adaptive study plan.',
    canonical: ORIGIN + '/',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebApplication',
          name: 'Frontload',
          applicationCategory: 'EducationalApplication',
          operatingSystem: 'Web',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          url: ORIGIN + '/',
        },
        {
          '@type': 'WebSite',
          name: 'Frontload',
          url: ORIGIN + '/',
          potentialAction: {
            '@type': 'SearchAction',
            target: { '@type': 'EntryPoint', urlTemplate: ORIGIN + '/articles?q={search_term_string}' },
            'query-input': 'required name=search_term_string',
          },
        },
        { '@type': 'Organization', name: 'Frontload', url: ORIGIN + '/', logo: ORIGIN + '/logo-512.png' },
      ],
    },
    body: shell('', '<h1>Frontload — Senior Frontend Interview Prep</h1><p>A free, self-contained prep environment for senior frontend interviews: a guided roadmap, eleven practice modes, system design, and an adaptive study plan across React, JavaScript, TypeScript, CSS, performance and security.</p>'),
  });

  // articles index
  pages.push({
    out: 'articles/index.html',
    title: 'Frontend Interview Articles & Guides',
    description: 'Free articles and guides on senior frontend interviews: system design, React, JavaScript, performance, behavioral and more.',
    canonical: ORIGIN + '/articles',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Frontend Interview Articles',
      itemListElement: articles.map((a, i) => ({ '@type': 'ListItem', position: i + 1, url: ORIGIN + '/articles/' + a.slug, name: a.title })),
    },
    body: shell('Articles', '<h1>Articles &amp; Guides</h1><p>Free, shareable guides and lists on senior frontend interview preparation.</p><ul>' +
      articles.map((a) => `<li><a href="/articles/${a.slug}">${esc(a.title)}</a> — ${esc(a.dek)}</li>`).join('') + '</ul>'),
  });

  // each article
  for (const a of articles) {
    const body = shell(a.title, `<nav aria-label="Breadcrumb"><a href="/">Home</a> › <a href="/articles">Articles</a> › <span>${esc(a.title)}</span></nav>` +
      `<article><h1>${esc(a.title)}</h1><p>${esc(a.dek)}</p>${blocksToHtml(a.blocks)}</article>`);
    pages.push({
      out: 'articles/' + a.slug + '/index.html',
      title: a.title,
      description: a.description,
      canonical: ORIGIN + '/articles/' + a.slug,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: a.title,
          description: a.description,
          keywords: (a.keywords || []).join(', '),
          datePublished: BUILD_DATE,
          dateModified: BUILD_DATE,
          image: ORIGIN + '/og-image.png',
          author: { '@type': 'Organization', name: SITE, url: ORIGIN + '/' },
          publisher: { '@type': 'Organization', name: SITE, logo: { '@type': 'ImageObject', url: ORIGIN + '/logo-512.png' } },
          mainEntityOfPage: ORIGIN + '/articles/' + a.slug,
        },
        breadcrumb([
          { name: 'Home', url: ORIGIN + '/' },
          { name: 'Articles', url: ORIGIN + '/articles' },
          { name: a.title, url: ORIGIN + '/articles/' + a.slug },
        ]),
      ],
      ogType: 'article',
    });
  }

  // static pages
  const { browseItems } = await import('file://' + path.resolve('src/data/browseIndex.js'));
  const handsOnCount = browseItems.filter((it) => ['coding', 'ui', 'css', 'debug'].includes(it.format)).length;
  const browseDesc = 'Search and filter ' + handsOnCount + ' hands-on frontend interview questions across JavaScript, UI, CSS, and debugging — each with tests or live criteria — plus conceptual questions across CSS, JavaScript and React.';
  const staticPages = [
    ['settings', 'Settings', 'Adjust your Frontload preferences — interview timeline, target level and companies, guide track, theme, editor, and your saved progress data.', '<h1>Settings</h1><p>Adjust your prep profile (interview timeline, target level, and companies), study and appearance preferences, and manage your on-device progress data — export, import, or reset.</p>'],
    ['dashboard', 'Your dashboard', 'Your personalised Frontload home — resume where you left off, today\u2019s review, your streak, focus areas, and recommended next steps.', '<h1>Your dashboard</h1><p>Resume where you left off, see today\u2019s review queue and your streak, your weakest focus area, and tailored recommendations for what to practise next.</p>'],
    ['browse', 'Browse practice questions', browseDesc, '<h1>Browse practice questions</h1><p>Search and filter every hands-on problem in Frontload across JavaScript, UI, CSS, and debugging, plus conceptual questions across CSS, JavaScript and React. Each opens in a focused workspace with runnable tests, live criteria, or a worked answer.</p>'],
    ['about', 'About Frontload', 'About Frontload — a free, self-contained prep environment for senior frontend interviews.', '<h1>About Frontload</h1><p>Frontload is a free, self-contained study and practice environment for senior frontend interviews. It runs entirely in your browser; your progress stays on your device.</p>'],
    ['contact', 'Contact', 'Get in touch with Frontload — feedback, corrections, and suggestions welcome.', '<h1>Contact</h1><p>Feedback, corrections and suggestions are welcome at hello@frontload.app.</p>'],
    ['privacy', 'Privacy Policy', 'Frontload privacy policy — only local data on your device; nothing collected or sold.', '<h1>Privacy Policy</h1><p>Frontload does not collect, transmit, or sell your personal data. Your progress is stored in your browser\u2019s local storage, on your device only.</p>'],
  ];
  for (const [slug, title, description, inner] of staticPages) {
    pages.push({ out: slug + '/index.html', title, description, canonical: ORIGIN + '/' + slug, jsonLd: null, body: shell(title, inner) });
  }

  // ---- Content library: home + per-section hubs + every item as its own URL ----
  const { contentItems, SECTIONS, itemsByKind, relatedFor } = await loadContent();

  // library home
  pages.push({
    out: 'library/index.html',
    title: 'Frontend Interview Question Library',
    description: 'A free library of ' + contentItems.length + ' frontend interview questions, concepts and challenges with answers and reference solutions.',
    canonical: ORIGIN + '/library',
    jsonLd: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Frontend Interview Question Library', description: 'Free frontend interview questions, concepts and challenges with answers and solutions.' },
    body: shell('Library', '<h1>Question &amp; Concept Library</h1><p>Every question, concept and challenge in Frontload as its own page — ' + contentItems.length + ' in total.</p><ul>' +
      Object.values(SECTIONS).map((s) => `<li><a href="/${s.prefix}">${esc(s.plural)}</a></li>`).join('') + '</ul>'),
  });

  // per-section hubs
  for (const [kind, sec] of Object.entries(SECTIONS)) {
    const items = itemsByKind(kind);
    if (!items.length) continue;
    pages.push({
      out: sec.prefix + '/index.html',
      title: sec.plural + ' for Frontend Interviews',
      description: sec.plural + ' for senior frontend interview prep — ' + items.length + ' free items with answers and solutions.',
      canonical: ORIGIN + '/' + sec.prefix,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: sec.plural,
        itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, url: ORIGIN + it.path, name: it.title })),
      },
      body: shell(sec.plural, `<nav aria-label="Breadcrumb"><a href="/">Home</a> › <a href="/library">Library</a> › <span>${esc(sec.plural)}</span></nav>` +
        `<h1>${esc(sec.plural)}</h1><ul>` + items.map((it) => `<li><a href="${it.path}">${esc(it.title)}</a></li>`).join('') + '</ul>'),
    });
  }

  // every item
  const PREFIX_LABEL = Object.fromEntries(Object.values(SECTIONS).map((s) => [s.prefix, s.plural]));
  for (const it of contentItems) {
    const sec = SECTIONS[it.kind];
    const isQA = it.kind === 'mcq' || it.kind === 'output';
    const jsonLd = isQA
      ? {
          '@context': 'https://schema.org',
          '@type': 'QAPage',
          mainEntity: {
            '@type': 'Question',
            name: it.title,
            text: it.title,
            answerCount: 1,
            acceptedAnswer: { '@type': 'Answer', text: it.description },
          },
        }
      : {
          '@context': 'https://schema.org',
          '@type': 'TechArticle',
          headline: it.title,
          description: it.description,
          keywords: (it.keywords || []).join(', '),
          datePublished: BUILD_DATE,
          author: { '@type': 'Organization', name: SITE, url: ORIGIN + '/' },
          publisher: { '@type': 'Organization', name: SITE, logo: { '@type': 'ImageObject', url: ORIGIN + '/logo-512.png' } },
          mainEntityOfPage: ORIGIN + it.path,
        };
    const breadcrumbLd = breadcrumb([
      { name: 'Home', url: ORIGIN + '/' },
      { name: 'Library', url: ORIGIN + '/library' },
      { name: sec.plural, url: ORIGIN + '/' + sec.prefix },
      { name: it.title, url: ORIGIN + it.path },
    ]);
    const related = relatedFor(it, 6, 5);
    const relatedHtml = related.length
      ? `<section><h2>${esc(sec.related)}</h2><ul>` +
        related.map((r) => {
          const rsec = SECTIONS[r.kind];
          return `<li><a href="${r.path}">${esc(r.title)}</a> — <span>${esc(r.preview)}</span></li>`;
        }).join('') +
        '</ul></section>'
      : '';
    const body = shell(it.title, `<nav aria-label="Breadcrumb"><a href="/">Home</a> › <a href="/library">Library</a> › <a href="/${sec.prefix}">${esc(sec.plural)}</a> › <span>${esc(it.title)}</span></nav>` +
      `<article><h1>${esc(it.title)}</h1>${contentBlocksToHtml(it.blocks)}</article>` + relatedHtml);
    pages.push({
      out: it.path.replace(/^\//, '') + '/index.html',
      title: it.seoTitle || it.title,
      description: it.description,
      canonical: ORIGIN + it.path,
      ogType: 'article',
      jsonLd: [jsonLd, breadcrumbLd],
      noindex: sec.index === false,
      body,
    });
  }

  // ---- JS Tutorial: index + every lesson as its own indexable page ----
  const jsmod = await import('file://' + path.resolve('src/data/lessons.js'));
  const jsLessons = jsmod.lessons;
  const jsParts = jsmod.tutorialParts;

  const lessonBlocksToHtml = (blocks) => {
    const out = [];
    for (const b of blocks) {
      if (b.t === 'p') out.push('<p>' + b.v + '</p>'); // authored inline HTML (safe, no user input)
      else if (b.t === 'h') out.push('<h2>' + esc(b.v) + '</h2>');
      else if (b.t === 'ul') out.push('<ul>' + b.v.map((x) => '<li>' + x + '</li>').join('') + '</ul>');
      else if (b.t === 'ol') out.push('<ol>' + b.v.map((x) => '<li>' + x + '</li>').join('') + '</ol>');
      else if (b.t === 'code') out.push('<pre><code>' + esc(b.v) + '</code></pre>');
      else if (b.t === 'note') out.push('<p><strong>Note — </strong>' + b.v + '</p>');
      else if (b.t === 'warn') out.push('<p><strong>Gotcha — </strong>' + b.v + '</p>');
      else if (b.t === 'diagram') out.push('<figure>' + b.v + '</figure>');
      else if (b.t === 'practice') out.push('<p><strong>Practice questions:</strong> ' + b.v.map((p) => esc(p.label)).join(' · ') + '</p>');
    }
    return out.join('\n');
  };

  // tutorial index
  pages.push({
    out: 'lessons/index.html',
    title: 'The Frontload JS Tutorial',
    description: 'A free, chaptered JavaScript tutorial for interview prep — ' + jsLessons.length + ' lessons with runnable examples covering variables, functions, closures, objects, this, array methods, promises and the event loop.',
    canonical: ORIGIN + '/lessons',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'The Frontload JS Tutorial',
      itemListElement: jsLessons.map((l, i) => ({ '@type': 'ListItem', position: i + 1, url: ORIGIN + '/lessons/' + l.slug, name: l.title })),
    },
    body: shell('JS Tutorial', '<nav aria-label="Breadcrumb"><a href="/">Home</a> › <span>JS Tutorial</span></nav>' +
      '<h1>The Frontload JS Tutorial</h1><p>' + jsLessons.length + ' focused lessons with runnable examples. Each topic is its own page.</p>' +
      jsParts.map((part, pi) => '<section><h2>Part ' + (pi + 1) + ' · ' + esc(part.part) + '</h2>' +
        part.chapters.map((c) => '<h3>' + esc(c.chapter) + '</h3><ul>' +
          c.lessons.map((l) => '<li><a href="/lessons/' + l.slug + '">' + esc(l.title) + '</a> — ' + esc(l.summary) + '</li>').join('') + '</ul>').join('') +
        '</section>').join('')),
  });

  // each lesson
  for (let li = 0; li < jsLessons.length; li++) {
    const l = jsLessons[li];
    const prev = li > 0 ? jsLessons[li - 1] : null;
    const next = li < jsLessons.length - 1 ? jsLessons[li + 1] : null;
    const nav = '<nav aria-label="Pager">' +
      (prev ? '<a href="/lessons/' + prev.slug + '">← ' + esc(prev.title) + '</a> ' : '') +
      (next ? '<a href="/lessons/' + next.slug + '">' + esc(next.title) + ' →</a>' : '') + '</nav>';
    const body = shell(l.title, '<nav aria-label="Breadcrumb"><a href="/">Home</a> › <a href="/lessons">JS Tutorial</a> › <span>' + esc(l.title) + '</span></nav>' +
      '<article><h1>' + esc(l.title) + '</h1><p>' + esc(l.summary) + '</p>' + lessonBlocksToHtml(l.blocks) + '</article>' + nav);
    pages.push({
      out: 'lessons/' + l.slug + '/index.html',
      title: l.title + ' · JS Tutorial',
      description: l.summary,
      canonical: ORIGIN + '/lessons/' + l.slug,
      ogType: 'article',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'TechArticle',
          headline: l.title,
          description: l.summary,
          datePublished: BUILD_DATE,
          author: { '@type': 'Organization', name: SITE, url: ORIGIN + '/' },
          publisher: { '@type': 'Organization', name: SITE, logo: { '@type': 'ImageObject', url: ORIGIN + '/logo-512.png' } },
          mainEntityOfPage: ORIGIN + '/lessons/' + l.slug,
        },
        breadcrumb([
          { name: 'Home', url: ORIGIN + '/' },
          { name: 'JS Tutorial', url: ORIGIN + '/lessons' },
          { name: l.title, url: ORIGIN + '/lessons/' + l.slug },
        ]),
      ],
      body,
    });
  }

  // ---- React interview questions: index + every authored question as a page ----
  const rqmod = await import('file://' + path.resolve('src/data/reactQuestions.js'));
  const rqThemes = rqmod.reactThemesWithQuestions();
  const rqAuthored = rqmod.authoredReactQuestions;
  const isRqAuthored = rqmod.isAuthored;

  const reactBlocksToHtml = (blocks) => {
    const out = [];
    for (const b of blocks) {
      if (b.t === 'p') out.push('<p>' + b.v + '</p>'); // authored inline HTML
      else if (b.t === 'h') out.push('<h2>' + esc(b.v) + '</h2>');
      else if (b.t === 'ul') out.push('<ul>' + b.v.map((x) => '<li>' + x + '</li>').join('') + '</ul>');
      else if (b.t === 'ol') out.push('<ol>' + b.v.map((x) => '<li>' + x + '</li>').join('') + '</ol>');
      else if (b.t === 'code') out.push('<pre><code>' + esc(b.v) + '</code></pre>');
      else if (b.t === 'note') out.push('<p><strong>Note — </strong>' + b.v + '</p>');
      else if (b.t === 'warn') out.push('<p><strong>Gotcha — </strong>' + b.v + '</p>');
      else if (b.t === 'diagram') out.push('<figure>' + b.v + (b.caption ? '<figcaption>' + esc(b.caption) + '</figcaption>' : '') + '</figure>');
      else if (b.t === 'demo') out.push('<p><em>Interactive demo' + (b.caption ? ' — ' + esc(b.caption) : '') + '</em></p>');
      else if (b.t === 'practice') out.push('<p><strong>Practice this:</strong> ' + b.v.map((p) => esc(p.label)).join(' · ') + '</p>');
    }
    return out.join('\n');
  };

  // React questions index
  pages.push({
    out: 'react/questions/index.html',
    title: 'React interview questions',
    description: 'In-depth answers to the React questions senior front-end interviews ask — the Virtual DOM and reconciliation, Fiber, keys, controlled vs uncontrolled components, hooks, performance and more, with diagrams and interactive demos.',
    canonical: ORIGIN + '/react/questions',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'React interview questions',
      itemListElement: rqAuthored.map((q, i) => ({ '@type': 'ListItem', position: i + 1, url: ORIGIN + '/react/questions/' + q.slug, name: q.title })),
    },
    body: shell('React interview questions', '<nav aria-label="Breadcrumb"><a href="/">Home</a> › <a href="/lessons">Tutorials</a> › <span>React</span></nav>' +
      '<h1>React interview questions</h1><p>In-depth, original answers with diagrams and interactive demos. Each question is its own page.</p>' +
      rqThemes.map((t) => '<section><h2>' + esc(t.title) + '</h2><ul>' +
        t.questions.map((q) => isRqAuthored(q)
          ? '<li><a href="/react/questions/' + q.slug + '">' + esc(q.title) + '</a> — ' + esc(q.tagline) + '</li>'
          : '<li>' + esc(q.title) + ' — coming soon</li>').join('') +
        '</ul></section>').join('')),
  });

  // each authored React question
  for (let qi = 0; qi < rqAuthored.length; qi++) {
    const q = rqAuthored[qi];
    const prev = qi > 0 ? rqAuthored[qi - 1] : null;
    const next = qi < rqAuthored.length - 1 ? rqAuthored[qi + 1] : null;
    const nav = '<nav aria-label="Pager">' +
      (prev ? '<a href="/react/questions/' + prev.slug + '">← ' + esc(prev.title) + '</a> ' : '') +
      (next ? '<a href="/react/questions/' + next.slug + '">' + esc(next.title) + ' →</a>' : '') + '</nav>';
    const body = shell(q.title, '<nav aria-label="Breadcrumb"><a href="/">Home</a> › <a href="/lessons">Tutorials</a> › <a href="/react/questions">React questions</a> › <span>' + esc(q.title) + '</span></nav>' +
      '<article><h1>' + esc(q.title) + '</h1><p><em>' + esc(q.tagline) + '</em></p>' + reactBlocksToHtml(q.blocks) + '</article>' + nav);
    pages.push({
      out: 'react/questions/' + q.slug + '/index.html',
      title: q.title + ' · React',
      description: q.tagline,
      canonical: ORIGIN + '/react/questions/' + q.slug,
      ogType: 'article',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'TechArticle',
          headline: q.title,
          description: q.tagline,
          datePublished: BUILD_DATE,
          author: { '@type': 'Organization', name: SITE, url: ORIGIN + '/' },
          publisher: { '@type': 'Organization', name: SITE, logo: { '@type': 'ImageObject', url: ORIGIN + '/logo-512.png' } },
          mainEntityOfPage: ORIGIN + '/react/questions/' + q.slug,
        },
        breadcrumb([
          { name: 'Home', url: ORIGIN + '/' },
          { name: 'React questions', url: ORIGIN + '/react/questions' },
          { name: q.title, url: ORIGIN + '/react/questions/' + q.slug },
        ]),
      ],
      body,
    });
  }

  // ---- React lessons: index + every authored lesson as a page ----
  const rlmod = await import('file://' + path.resolve('src/data/reactLessons.js'));
  const rlParts = rlmod.reactTutorialParts;
  const rlAuthored = rlmod.authoredReactLessons;
  const isRlAuthored = rlmod.isReactLessonAuthored;

  pages.push({
    out: 'react/lessons/index.html',
    title: 'Learn React, from the ground up',
    description: 'A free, chaptered React course for interview prep — describing the UI, adding interactivity, managing state and the escape hatches, with worked examples and interactive demos.',
    canonical: ORIGIN + '/react/lessons',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'React lessons',
      itemListElement: rlAuthored.map((l, i) => ({ '@type': 'ListItem', position: i + 1, url: ORIGIN + '/react/lessons/' + l.slug, name: l.title })),
    },
    body: shell('React lessons', '<nav aria-label="Breadcrumb"><a href="/">Home</a> › <a href="/lessons">Tutorials</a> › <span>React lessons</span></nav>' +
      '<h1>Learn React, from the ground up</h1><p>A chaptered React course with worked examples and interactive demos. Each lesson is its own page.</p>' +
      rlParts.map((part) => '<section><h2>' + esc(part.part) + '</h2>' +
        part.chapters.map((c) => '<h3>' + esc(c.chapter) + '</h3><ul>' +
          c.lessons.map((l) => isRlAuthored(l)
            ? '<li><a href="/react/lessons/' + l.slug + '">' + esc(l.title) + '</a> — ' + esc(l.summary) + '</li>'
            : '<li>' + esc(l.title) + ' — coming soon</li>').join('') + '</ul>').join('') +
        '</section>').join('')),
  });

  for (let li = 0; li < rlAuthored.length; li++) {
    const l = rlAuthored[li];
    const prev = li > 0 ? rlAuthored[li - 1] : null;
    const next = li < rlAuthored.length - 1 ? rlAuthored[li + 1] : null;
    const nav = '<nav aria-label="Pager">' +
      (prev ? '<a href="/react/lessons/' + prev.slug + '">← ' + esc(prev.title) + '</a> ' : '') +
      (next ? '<a href="/react/lessons/' + next.slug + '">' + esc(next.title) + ' →</a>' : '') + '</nav>';
    const body = shell(l.title, '<nav aria-label="Breadcrumb"><a href="/">Home</a> › <a href="/lessons">Tutorials</a> › <a href="/react/lessons">React lessons</a> › <span>' + esc(l.title) + '</span></nav>' +
      '<article><h1>' + esc(l.title) + '</h1><p><em>' + esc(l.summary) + '</em></p>' + reactBlocksToHtml(l.blocks) + '</article>' + nav);
    pages.push({
      out: 'react/lessons/' + l.slug + '/index.html',
      title: l.title + ' · React lessons',
      description: l.summary,
      canonical: ORIGIN + '/react/lessons/' + l.slug,
      ogType: 'article',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'TechArticle',
          headline: l.title,
          description: l.summary,
          datePublished: BUILD_DATE,
          author: { '@type': 'Organization', name: SITE, url: ORIGIN + '/' },
          publisher: { '@type': 'Organization', name: SITE, logo: { '@type': 'ImageObject', url: ORIGIN + '/logo-512.png' } },
          mainEntityOfPage: ORIGIN + '/react/lessons/' + l.slug,
        },
        breadcrumb([
          { name: 'Home', url: ORIGIN + '/' },
          { name: 'React lessons', url: ORIGIN + '/react/lessons' },
          { name: l.title, url: ORIGIN + '/react/lessons/' + l.slug },
        ]),
      ],
      body,
    });
  }

  // ---- AI Frontend track: hub + lessons (index + each) + questions (index + each) ----
  const almod = await import('file://' + path.resolve('src/data/aiLessons.js'));
  const aqmod = await import('file://' + path.resolve('src/data/aiQuestions.js'));
  const aiParts = almod.aiTutorialParts;
  const aiAuthoredLessons = almod.authoredAiLessons;
  const aiThemes = aqmod.aiThemesWithQuestions();
  const aiAuthoredQs = aqmod.authoredAiQuestions;
  const isAiQAuthored = aqmod.isAiAuthored;
  const isAiLessonAuthored = almod.isAiLessonAuthored;

  // /ai hub (the role landing page)
  pages.push({
    out: 'ai/index.html',
    title: 'AI Frontend Engineer — build AI-native interfaces',
    description: 'Learn to build AI-powered products at production quality: streaming LLM responses, tool calling, agentic flows, conversation state, multimodal input and AI app architecture — with lessons, interview questions and hands-on UI drills.',
    canonical: ORIGIN + '/ai',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'AI Frontend Engineer',
      description: 'A track on building AI-native interfaces: LLM APIs, streaming, agentic UX, conversation state and architecture.',
    },
    body: shell('AI Frontend Engineer', '<nav aria-label="Breadcrumb"><a href="/">Home</a> › <span>AI Frontend Engineer</span></nav>' +
      '<h1>AI Frontend Engineer</h1>' +
      '<p>An AI Frontend Engineer is a frontend engineer who specializes in building AI-powered products and experiences. The AI products you use every day — ChatGPT, Codex, Claude Code, n8n, Lovable — all involve a good degree of AI frontend engineering.</p>' +
      '<p>This track builds on core frontend engineering (UI architecture, design systems, state management, routing, performance and accessibility) and adds the skills specific to AI apps: streaming LLM APIs, tool calling, structured outputs, agentic experiences, AI UX patterns, multimodal inputs, orchestration architecture and conversation state.</p>' +
      '<ul>' +
      '<li><a href="/ai/lessons">AI Frontend lessons</a> — ' + aiAuthoredLessons.length + ' chaptered lessons, from APIs to architecture.</li>' +
      '<li><a href="/ai/questions">AI Frontend interview questions</a> — ' + aiAuthoredQs.length + ' deep-dive answers, grouped by theme.</li>' +
      '</ul>'),
  });

  // /ai/lessons index
  pages.push({
    out: 'ai/lessons/index.html',
    title: 'AI Frontend lessons — build AI-native interfaces',
    description: 'A free, chaptered course on building AI-native interfaces: LLM APIs and streaming, conversation state, AI UX patterns, agentic flows, multimodal inputs and production architecture.',
    canonical: ORIGIN + '/ai/lessons',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'AI Frontend lessons',
      itemListElement: aiAuthoredLessons.map((l, i) => ({ '@type': 'ListItem', position: i + 1, url: ORIGIN + '/ai/lessons/' + l.slug, name: l.title })),
    },
    body: shell('AI Frontend lessons', '<nav aria-label="Breadcrumb"><a href="/">Home</a> › <a href="/ai">AI Frontend</a> › <span>Lessons</span></nav>' +
      '<h1>Build AI-native interfaces</h1><p>A chaptered course on the frontend craft behind AI products. Each lesson is its own page.</p>' +
      aiParts.map((part) => '<section><h2>' + esc(part.part) + '</h2>' +
        part.chapters.map((c) => '<h3>' + esc(c.chapter) + '</h3><ul>' +
          c.lessons.map((l) => isAiLessonAuthored(l)
            ? '<li><a href="/ai/lessons/' + l.slug + '">' + esc(l.title) + '</a> — ' + esc(l.summary) + '</li>'
            : '<li>' + esc(l.title) + ' — coming soon</li>').join('') + '</ul>').join('') +
        '</section>').join('')),
  });

  for (let li = 0; li < aiAuthoredLessons.length; li++) {
    const l = aiAuthoredLessons[li];
    const prev = li > 0 ? aiAuthoredLessons[li - 1] : null;
    const next = li < aiAuthoredLessons.length - 1 ? aiAuthoredLessons[li + 1] : null;
    const nav = '<nav aria-label="Pager">' +
      (prev ? '<a href="/ai/lessons/' + prev.slug + '">← ' + esc(prev.title) + '</a> ' : '') +
      (next ? '<a href="/ai/lessons/' + next.slug + '">' + esc(next.title) + ' →</a>' : '') + '</nav>';
    const body = shell(l.title, '<nav aria-label="Breadcrumb"><a href="/">Home</a> › <a href="/ai">AI Frontend</a> › <a href="/ai/lessons">Lessons</a> › <span>' + esc(l.title) + '</span></nav>' +
      '<article><h1>' + esc(l.title) + '</h1><p><em>' + esc(l.summary) + '</em></p>' + reactBlocksToHtml(l.blocks) + '</article>' + nav);
    pages.push({
      out: 'ai/lessons/' + l.slug + '/index.html',
      title: l.title + ' · AI Frontend lessons',
      description: l.summary,
      canonical: ORIGIN + '/ai/lessons/' + l.slug,
      ogType: 'article',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'TechArticle',
          headline: l.title,
          description: l.summary,
          datePublished: BUILD_DATE,
          author: { '@type': 'Organization', name: SITE, url: ORIGIN + '/' },
          publisher: { '@type': 'Organization', name: SITE, logo: { '@type': 'ImageObject', url: ORIGIN + '/logo-512.png' } },
          mainEntityOfPage: ORIGIN + '/ai/lessons/' + l.slug,
        },
        breadcrumb([
          { name: 'Home', url: ORIGIN + '/' },
          { name: 'AI Frontend lessons', url: ORIGIN + '/ai/lessons' },
          { name: l.title, url: ORIGIN + '/ai/lessons/' + l.slug },
        ]),
      ],
      body,
    });
  }

  // /ai/questions index
  pages.push({
    out: 'ai/questions/index.html',
    title: 'AI Frontend interview questions',
    description: 'In-depth answers to the questions teams ask when hiring AI frontend engineers — streaming, tool calling, cancellation, conversation state, agentic UX, artifact sandboxing and multimodal input.',
    canonical: ORIGIN + '/ai/questions',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'AI Frontend interview questions',
      itemListElement: aiAuthoredQs.map((q, i) => ({ '@type': 'ListItem', position: i + 1, url: ORIGIN + '/ai/questions/' + q.slug, name: q.title })),
    },
    body: shell('AI Frontend interview questions', '<nav aria-label="Breadcrumb"><a href="/">Home</a> › <a href="/ai">AI Frontend</a> › <span>Interview questions</span></nav>' +
      '<h1>AI Frontend interview questions</h1><p>In-depth, original answers. Each question is its own page.</p>' +
      aiThemes.map((t) => '<section><h2>' + esc(t.title) + '</h2><ul>' +
        t.questions.map((q) => isAiQAuthored(q)
          ? '<li><a href="/ai/questions/' + q.slug + '">' + esc(q.title) + '</a> — ' + esc(q.tagline) + '</li>'
          : '<li>' + esc(q.title) + ' — coming soon</li>').join('') +
        '</ul></section>').join('')),
  });

  for (let qi = 0; qi < aiAuthoredQs.length; qi++) {
    const q = aiAuthoredQs[qi];
    const prev = qi > 0 ? aiAuthoredQs[qi - 1] : null;
    const next = qi < aiAuthoredQs.length - 1 ? aiAuthoredQs[qi + 1] : null;
    const nav = '<nav aria-label="Pager">' +
      (prev ? '<a href="/ai/questions/' + prev.slug + '">← ' + esc(prev.title) + '</a> ' : '') +
      (next ? '<a href="/ai/questions/' + next.slug + '">' + esc(next.title) + ' →</a>' : '') + '</nav>';
    const body = shell(q.title, '<nav aria-label="Breadcrumb"><a href="/">Home</a> › <a href="/ai">AI Frontend</a> › <a href="/ai/questions">Interview questions</a> › <span>' + esc(q.title) + '</span></nav>' +
      '<article><h1>' + esc(q.title) + '</h1><p><em>' + esc(q.tagline) + '</em></p>' + reactBlocksToHtml(q.blocks) + '</article>' + nav);
    pages.push({
      out: 'ai/questions/' + q.slug + '/index.html',
      title: q.title + ' · AI Frontend',
      description: q.tagline,
      canonical: ORIGIN + '/ai/questions/' + q.slug,
      ogType: 'article',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'TechArticle',
          headline: q.title,
          description: q.tagline,
          datePublished: BUILD_DATE,
          author: { '@type': 'Organization', name: SITE, url: ORIGIN + '/' },
          publisher: { '@type': 'Organization', name: SITE, logo: { '@type': 'ImageObject', url: ORIGIN + '/logo-512.png' } },
          mainEntityOfPage: ORIGIN + '/ai/questions/' + q.slug,
        },
        breadcrumb([
          { name: 'Home', url: ORIGIN + '/' },
          { name: 'AI Frontend interview questions', url: ORIGIN + '/ai/questions' },
          { name: q.title, url: ORIGIN + '/ai/questions/' + q.slug },
        ]),
      ],
      body,
    });
  }

  // ---- JavaScript interview questions: index + every authored question ----
  const jqmod = await import('file://' + path.resolve('src/data/jsQuestions.js'));
  const jsThemes = jqmod.jsThemesWithQuestions();
  const jsAuthoredQs = jqmod.authoredJsQuestions;
  const isJsQAuthored = jqmod.isJsAuthored;

  pages.push({
    out: 'js/questions/index.html',
    title: 'JavaScript interview questions',
    description: 'In-depth answers to the JavaScript questions senior front-end interviews ask — types and coercion, closures and this, the event loop, prototypes, functional patterns and the engine.',
    canonical: ORIGIN + '/js/questions',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'JavaScript interview questions',
      itemListElement: jsAuthoredQs.map((q, i) => ({ '@type': 'ListItem', position: i + 1, url: ORIGIN + '/js/questions/' + q.slug, name: q.title })),
    },
    body: shell('JavaScript interview questions', '<nav aria-label="Breadcrumb"><a href="/">Home</a> › <a href="/lessons">Tutorials</a> › <span>JavaScript questions</span></nav>' +
      '<h1>JavaScript interview questions</h1><p>In-depth, original answers. Each question is its own page.</p>' +
      jsThemes.map((t) => '<section><h2>' + esc(t.title) + '</h2><ul>' +
        t.questions.map((q) => isJsQAuthored(q)
          ? '<li><a href="/js/questions/' + q.slug + '">' + esc(q.title) + '</a> — ' + esc(q.tagline) + '</li>'
          : '<li>' + esc(q.title) + ' — coming soon</li>').join('') +
        '</ul></section>').join('')),
  });

  for (let qi = 0; qi < jsAuthoredQs.length; qi++) {
    const q = jsAuthoredQs[qi];
    const prev = qi > 0 ? jsAuthoredQs[qi - 1] : null;
    const next = qi < jsAuthoredQs.length - 1 ? jsAuthoredQs[qi + 1] : null;
    const nav = '<nav aria-label="Pager">' +
      (prev ? '<a href="/js/questions/' + prev.slug + '">← ' + esc(prev.title) + '</a> ' : '') +
      (next ? '<a href="/js/questions/' + next.slug + '">' + esc(next.title) + ' →</a>' : '') + '</nav>';
    const body = shell(q.title, '<nav aria-label="Breadcrumb"><a href="/">Home</a> › <a href="/lessons">Tutorials</a> › <a href="/js/questions">JavaScript questions</a> › <span>' + esc(q.title) + '</span></nav>' +
      '<article><h1>' + esc(q.title) + '</h1><p><em>' + esc(q.tagline) + '</em></p>' + reactBlocksToHtml(q.blocks) + '</article>' + nav);
    pages.push({
      out: 'js/questions/' + q.slug + '/index.html',
      title: q.title + ' · JavaScript',
      description: q.tagline,
      canonical: ORIGIN + '/js/questions/' + q.slug,
      ogType: 'article',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'TechArticle',
          headline: q.title,
          description: q.tagline,
          datePublished: BUILD_DATE,
          author: { '@type': 'Organization', name: SITE, url: ORIGIN + '/' },
          publisher: { '@type': 'Organization', name: SITE, logo: { '@type': 'ImageObject', url: ORIGIN + '/logo-512.png' } },
          mainEntityOfPage: ORIGIN + '/js/questions/' + q.slug,
        },
        breadcrumb([
          { name: 'Home', url: ORIGIN + '/' },
          { name: 'JavaScript interview questions', url: ORIGIN + '/js/questions' },
          { name: q.title, url: ORIGIN + '/js/questions/' + q.slug },
        ]),
      ],
      body,
    });
  }

  // ---- Glossary: index + every term (DefinedTerm / DefinedTermSet schema) ----
  const glmod = await import('file://' + path.resolve('src/data/glossary.js'));
  const glTerms = glmod.glossary;
  const glByLetter = glmod.glossaryByLetter();
  // Glossary supports live cssdemo/reactdemo blocks; for the static HTML we emit
  // their code so crawlers see it (the live iframe layers on at hydration).
  const glossaryBlocksToHtml = (blocks) => blocks.map((b) => {
    if (b.t === 'cssdemo') return (b.html ? '<pre><code>' + esc(b.html) + '</code></pre>' : '') + (b.css ? '<pre><code>' + esc(b.css) + '</code></pre>' : '');
    if (b.t === 'reactdemo') return b.jsx ? '<pre><code>' + esc(b.jsx) + '</code></pre>' : '';
    return reactBlocksToHtml([b]);
  }).join('\n');

  pages.push({
    out: 'glossary/index.html',
    title: 'Glossary — frontend terms & concepts',
    description: 'An A–Z glossary of ' + glTerms.length + ' senior frontend terms — concepts, syntax, patterns and conventions, each with a definition, example, use cases and practice.',
    canonical: ORIGIN + '/glossary',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'DefinedTermSet',
      name: 'Frontload Glossary',
      description: 'Senior frontend terms, concepts, patterns and conventions.',
      hasDefinedTerm: glTerms.map((t) => ({ '@type': 'DefinedTerm', name: t.term, url: ORIGIN + '/glossary/' + t.slug })),
    },
    body: shell('Glossary', '<nav aria-label="Breadcrumb"><a href="/">Home</a> › <span>Glossary</span></nav>' +
      '<h1>Glossary</h1><p>' + glTerms.length + ' frontend terms, concepts and patterns — each its own page.</p>' +
      glByLetter.map((g) => '<section><h2>' + esc(g.letter) + '</h2><ul>' +
        g.entries.map((t) => '<li><a href="/glossary/' + t.slug + '">' + esc(t.term) + '</a> — ' + esc(t.short) + '</li>').join('') +
        '</ul></section>').join('')),
  });

  for (let gi = 0; gi < glTerms.length; gi++) {
    const t = glTerms[gi];
    const prev = gi > 0 ? glTerms[gi - 1] : null;
    const next = gi < glTerms.length - 1 ? glTerms[gi + 1] : null;
    const nav = '<nav aria-label="Pager">' +
      (prev ? '<a href="/glossary/' + prev.slug + '">← ' + esc(prev.term) + '</a> ' : '') +
      (next ? '<a href="/glossary/' + next.slug + '">' + esc(next.term) + ' →</a>' : '') + '</nav>';
    const seeHtml = (t.see || []).length
      ? '<p><strong>See also:</strong> ' + t.see.map((s) => { const x = glmod.glossaryBySlug[s]; return x ? '<a href="/glossary/' + x.slug + '">' + esc(x.term) + '</a>' : null; }).filter(Boolean).join(', ') + '</p>'
      : '';
    const meta = esc(t.categories.join(' · ')) + (t.aliases && t.aliases.length ? ' · also: ' + esc(t.aliases.join(', ')) : '');
    const body = shell(t.term, '<nav aria-label="Breadcrumb"><a href="/">Home</a> › <a href="/glossary">Glossary</a> › <span>' + esc(t.term) + '</span></nav>' +
      '<article><h1>' + esc(t.term) + '</h1><p><em>' + meta + '</em></p>' + glossaryBlocksToHtml(t.blocks) + seeHtml + '</article>' + nav);
    pages.push({
      out: 'glossary/' + t.slug + '/index.html',
      title: t.term + ' — Glossary',
      description: t.short,
      canonical: ORIGIN + '/glossary/' + t.slug,
      ogType: 'article',
      jsonLd: [
        { '@context': 'https://schema.org', '@type': 'DefinedTerm', name: t.term, description: t.short, inDefinedTermSet: ORIGIN + '/glossary', url: ORIGIN + '/glossary/' + t.slug },
        breadcrumb([
          { name: 'Home', url: ORIGIN + '/' },
          { name: 'Glossary', url: ORIGIN + '/glossary' },
          { name: t.term, url: ORIGIN + '/glossary/' + t.slug },
        ]),
      ],
      body,
    });
  }

  let written = 0;
  for (const p of pages) {
    let headHtml = headTags({ title: p.title, description: p.description, canonical: p.canonical, jsonLd: p.jsonLd, ogType: p.ogType });
    if (p.noindex) headHtml = headHtml.replace('<meta name="robots" content="index, follow" />', '<meta name="robots" content="noindex, follow" />');
    const html = compose(template, { headHtml, bodyHtml: p.body });
    const outPath = path.join(DIST, p.out);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, html);
    written++;
  }

  // A 404 page that opts out of indexing (avoids soft-404s per Google's guidance).
  const notFoundHead = headTags({
    title: 'Page not found',
    description: 'The page you are looking for could not be found.',
    canonical: ORIGIN + '/404',
  }).replace('<meta name="robots" content="index, follow" />', '<meta name="robots" content="noindex, follow" />');
  const notFound = compose(template, {
    headHtml: notFoundHead,
    bodyHtml: shell('Not found', '<h1>Page not found</h1><p>Sorry, we couldn\u2019t find that page. Try the <a href="/">home page</a> or browse the <a href="/articles">articles</a>.</p>'),
  });
  fs.writeFileSync(path.join(DIST, '404.html'), notFound);

  // RSS feed for the articles (aids discovery / promotion).
  const rssDate = new Date().toUTCString();
  const items = articles.map((a) =>
    `    <item>
      <title>${esc(a.title)}</title>
      <link>${ORIGIN}/articles/${a.slug}</link>
      <guid isPermaLink="true">${ORIGIN}/articles/${a.slug}</guid>
      <description>${esc(a.description)}</description>
      <pubDate>${rssDate}</pubDate>
    </item>`
  ).join('\n');
  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Frontload — Articles</title>
    <link>${ORIGIN}/articles</link>
    <atom:link href="${ORIGIN}/feed.xml" rel="self" type="application/rss+xml" />
    <description>Free articles and guides on senior frontend interview preparation.</description>
    <language>en</language>
    <lastBuildDate>${rssDate}</lastBuildDate>
${items}
  </channel>
</rss>
`;
  fs.writeFileSync(path.join(DIST, 'feed.xml'), rss);

  // Sitemap generated from every page we actually prerendered (so it can never
  // drift from the real set of URLs). Canonical/no-trailing-slash form.
  const seen = new Set();
  const urls = [];
  for (const p of pages) {
    if (p.noindex) continue;
    let loc = p.canonical;
    if (!loc) {
      const rel = p.out.replace(/\/?index\.html$/, '');
      loc = ORIGIN + '/' + rel;
    }
    loc = loc.replace(/\/$/, '') || ORIGIN + '/';
    if (loc === ORIGIN) loc = ORIGIN + '/';
    if (seen.has(loc)) continue;
    seen.add(loc);
    // priority: home highest, hubs/articles index high, leaf items moderate
    let priority = '0.6';
    if (loc === ORIGIN + '/') priority = '1.0';
    else if (/\/(articles|library)$/.test(loc)) priority = '0.9';
    else if (Object.values(SECTIONS).some((s) => loc.endsWith('/' + s.prefix))) priority = '0.7';
    else if (loc.includes('/articles/')) priority = '0.8';
    urls.push(`  <url><loc>${esc(loc)}</loc><lastmod>${BUILD_DATE}</lastmod><priority>${priority}</priority></url>`);
  }
  // also list the app tab routes that aren't prerendered content pages
  for (const [route, pr] of [['learn', '0.8'], ['practice', '0.7'], ['plan', '0.6'], ['companies', '0.7'], ['resources', '0.6']]) {
    const loc = ORIGIN + '/' + route;
    if (!seen.has(loc)) { seen.add(loc); urls.push(`  <url><loc>${loc}</loc><lastmod>${BUILD_DATE}</lastmod><priority>${pr}</priority></url>`); }
  }
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemap);

  // llms.txt — an emerging convention (llmstxt.org) that points AI tools/agents
  // to a site's most useful content in clean markdown. Not a guaranteed ranking
  // lever, but it makes the corpus easy for LLM crawlers/agents to consume.
  const topArticles = articles.slice(0, 15).map((a) => `- [${a.title}](${ORIGIN}/articles/${a.slug}): ${a.dek || a.description}`).join('\n');
  const sectionLines = Object.values(SECTIONS).map((s) => `- [${s.plural}](${ORIGIN}/${s.prefix}): ${itemsByKind(Object.keys(SECTIONS).find((k) => SECTIONS[k] === s)).length} items`).join('\n');
  const llms = `# Frontload

> Frontload is a free, self-contained preparation environment for senior (8+ year) frontend engineering interviews: a guided roadmap, eleven interactive practice modes, system design, behavioral/STAR practice, and an adaptive study plan. All content is original and runs entirely in the browser.

## Articles & guides
${topArticles}

## Question & concept library (${contentItems.length} individually browsable items)
${sectionLines}

## Notes
- Every question, concept and challenge has its own URL under the section paths above; see ${ORIGIN}/sitemap.xml for the full list.
- Content covers JavaScript, TypeScript, React, CSS, web performance, accessibility, security, system design and behavioral interviews.
`;
  fs.writeFileSync(path.join(DIST, 'llms.txt'), llms);

  console.log(`prerender: wrote ${written} static HTML pages + 404.html + feed.xml + sitemap.xml (${seen.size} sitemap URLs).`);
}

run();
