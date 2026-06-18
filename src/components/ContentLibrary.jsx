import { useEffect, useMemo, useState } from 'react';
import { contentItems, itemsByKind, findItem, relatedFor, SECTIONS } from '../data/contentIndex.js';
import { applyHead, resetHead, ORIGIN } from '../lib/seo.js';

const PREFIX_TO_KIND = Object.fromEntries(Object.entries(SECTIONS).map(([k, v]) => [v.prefix, k]));
const KIND_ORDER = ['concept', 'mcq', 'output', 'coding', 'ui', 'css', 'debug', 'design', 'behavioral', 'tradeoff', 'perf'];

function Block({ b }) {
  if (b.t === 'p') return <p className="mb-3 leading-relaxed text-inksoft">{b.v}</p>;
  if (b.t === 'h') return <h2 className="mb-2 mt-5 font-display text-lg font-semibold text-ink">{b.v}</h2>;
  if (b.t === 'ul') return <ul className="mb-3 space-y-1.5">{b.v.map((x, i) => <li key={i} className="flex gap-2 leading-relaxed text-inksoft"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-amber" />{x}</li>)}</ul>;
  if (b.t === 'ol') return <ol className="mb-3 space-y-1.5">{b.v.map((x, i) => <li key={i} className="flex gap-2.5 leading-relaxed text-inksoft"><span className="font-mono text-xs text-amber">{i + 1}.</span>{x}</li>)}</ol>;
  if (b.t === 'code') return <pre className="mb-3 overflow-x-auto rounded-xl border border-line bg-codebg p-3 font-mono text-[12.5px] leading-relaxed text-ink"><code>{b.v}</code></pre>;
  if (b.t === 'answer') return <p className="mb-3 rounded-lg border border-green/40 bg-green/[0.07] px-3 py-2 text-sm font-medium text-green">{b.v}</p>;
  return null;
}

function ItemView({ item, onNavigate, onOpenLibrary }) {
  useEffect(() => {
    if (!item) return;
    const sec = SECTIONS[item.kind];
    const isQA = item.kind === 'mcq' || item.kind === 'output';
    const jsonLd = isQA
      ? {
          '@context': 'https://schema.org',
          '@type': 'QAPage',
          mainEntity: {
            '@type': 'Question',
            name: item.title,
            text: item.title,
            answerCount: 1,
            acceptedAnswer: { '@type': 'Answer', text: item.description },
          },
        }
      : {
          '@context': 'https://schema.org',
          '@type': 'TechArticle',
          headline: item.title,
          description: item.description,
          keywords: (item.keywords || []).join(', '),
          author: { '@type': 'Organization', name: 'Frontload' },
        };
    applyHead({ title: item.seoTitle || item.title, description: item.description, path: item.path, jsonLd, robots: sec.index === false ? 'noindex, follow' : undefined });
    window.scrollTo(0, 0);
    return () => resetHead();
  }, [item]);

  if (!item) return null;
  const sec = SECTIONS[item.kind];
  const related = relatedFor(item, 6, 5);

  return (
    <article className="mx-auto max-w-reading px-4 pb-16 pt-4">
      <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap items-center gap-1.5 text-[12px] text-inkfaint">
        <button onClick={onOpenLibrary} className="transition hover:text-ink">Library</button>
        <span aria-hidden="true">›</span>
        <button onClick={() => onNavigate({ type: 'content', prefix: sec.prefix })} className="transition hover:text-ink">{sec.plural}</button>
      </nav>
      <div className="mb-2 flex flex-wrap items-center gap-2 text-[11px]">
        <span className="rounded-full bg-violet/15 px-2 py-0.5 font-medium text-violet">{sec.label}</span>
        {item.group && <span className="text-inkfaint">{item.group}</span>}
      </div>
      <h1 className="font-display text-2xl font-semibold leading-tight text-ink sm:text-3xl">{item.title}</h1>

      <div className="mt-5 text-[15px]">
        {item.blocks.map((b, i) => <Block key={i} b={b} />)}
      </div>

      {item.deep && (
        <div className="mt-6 flex flex-col gap-2 rounded-xl border border-teal/30 bg-teal/5 p-4 sm:flex-row sm:items-center">
          <p className="flex-1 text-[13px] leading-relaxed text-inksoft">Want to try this hands-on, with the live editor, tests, and scoring?</p>
          <button onClick={() => onNavigate(item.deep)} className="shrink-0 rounded-lg bg-amber px-4 py-2 text-sm font-semibold text-bg transition hover:bg-amber2">{item.deepLabel || 'Practice this'} →</button>
        </div>
      )}

      {related.length > 0 && (
        <section aria-label={sec.related} className="mt-10 border-t border-line pt-6">
          <h2 className="mb-3 font-display text-lg font-semibold text-ink">{sec.related}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {related.map((r) => {
              const rsec = SECTIONS[r.kind];
              return (
                <button
                  key={r.path}
                  onClick={() => onNavigate({ type: 'content', prefix: rsec.prefix, slug: r.slug })}
                  className="flex h-full flex-col rounded-xl border border-line bg-bg2 p-3.5 text-left transition hover:border-amber/40"
                >
                  <span className="mb-1 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wide text-violet">
                    {rsec.label}{r.group && r.kind !== item.kind ? '' : (r.group ? ' · ' + r.group : '')}
                  </span>
                  <span className="mb-1 text-sm font-medium leading-snug text-ink">{r.title}</span>
                  <span className="text-[12px] leading-relaxed text-inkfaint">{r.preview}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </article>
  );
}

function SectionHub({ kind, onNavigate }) {
  const sec = SECTIONS[kind];
  const items = itemsByKind(kind);
  useEffect(() => {
    applyHead({
      title: sec.plural + ' for Frontend Interviews',
      description: sec.plural + ' for senior frontend interview preparation — ' + items.length + ' free, individually browsable items with answers and solutions.',
      path: '/' + sec.prefix,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: sec.plural,
        itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, url: ORIGIN + it.path, name: it.title })),
      },
    });
    window.scrollTo(0, 0);
    return () => resetHead();
  }, [kind]);

  return (
    <div className="mx-auto max-w-wide px-4 pb-16 pt-4">
      <nav aria-label="Breadcrumb" className="mb-3 text-[12px] text-inkfaint">
        <button onClick={() => onNavigate({ type: 'library' })} className="transition hover:text-ink">Library</button> › <span className="text-inksoft">{sec.plural}</span>
      </nav>
      <h1 className="font-display text-3xl font-semibold text-ink sm:text-4xl">{sec.plural}</h1>
      <p className="mb-5 mt-1 text-sm text-inksoft">{items.length} items · free to browse, each with the answer or reference solution. Click any to read it, then jump into interactive practice.</p>
      <ul className="grid gap-2 sm:grid-cols-2">
        {items.map((it) => (
          <li key={it.slug}>
            <button onClick={() => onNavigate({ type: 'content', prefix: sec.prefix, slug: it.slug })} className="flex h-full w-full flex-col rounded-xl border border-line bg-bg2 p-3 text-left transition hover:border-amber/40">
              <span className="text-sm font-medium text-ink">{it.title}</span>
              {it.group && <span className="mt-0.5 text-[11px] text-inkfaint">{it.group}</span>}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function LibraryHome({ onNavigate }) {
  useEffect(() => {
    applyHead({
      title: 'Frontend Interview Question Library',
      description: 'A free library of ' + contentItems.length + ' frontend interview questions, concepts, coding challenges, and solutions — MCQs, output puzzles, system design, CSS, UI build, behavioral and more.',
      path: '/library',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Frontend Interview Question Library',
        description: 'Free frontend interview questions, concepts and challenges with answers and solutions.',
      },
    });
    window.scrollTo(0, 0);
    return () => resetHead();
  }, []);

  return (
    <div className="mx-auto max-w-wide px-4 pb-16 pt-4">
      <h1 className="font-display text-3xl font-semibold text-ink sm:text-4xl">Question &amp; Concept Library</h1>
      <p className="mb-6 mt-1 max-w-2xl text-sm text-inksoft">Every question, concept and challenge in Frontload, browsable as its own page with the answer or reference solution — {contentItems.length} in total. Free to read; each links into the interactive practice mode.</p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {KIND_ORDER.map((kind) => {
          const sec = SECTIONS[kind];
          const count = itemsByKind(kind).length;
          if (!count) return null;
          return (
            <button key={kind} onClick={() => onNavigate({ type: 'content', prefix: sec.prefix })} className="flex flex-col rounded-2xl border border-line bg-bg2 p-4 text-left transition hover:border-amber/40">
              <span className="font-display text-lg font-semibold text-ink">{sec.plural}</span>
              <span className="mt-1 text-xs text-inkfaint">{count} items</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function ContentLibrary({ route, onNavigate }) {
  // route: { type:'library' } or { type:'content', prefix, slug }
  if (route && route.type === 'content') {
    const kind = PREFIX_TO_KIND[route.prefix];
    if (kind && route.slug) {
      const item = findItem(kind, route.slug);
      if (item) return <ItemView item={item} onNavigate={onNavigate} onOpenLibrary={() => onNavigate({ type: 'library' })} />;
    }
    if (kind) return <SectionHub kind={kind} onNavigate={onNavigate} />;
  }
  return <LibraryHome onNavigate={onNavigate} />;
}
