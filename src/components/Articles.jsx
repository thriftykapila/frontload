import { useEffect, useMemo, useState } from 'react';
import { articles, articleCategories, articleBySlug } from '../data/articles.js';
import { applyHead, resetHead, ORIGIN } from '../lib/seo.js';
import { useToast } from '../context/ToastContext.jsx';

const CAT_LABEL = Object.fromEntries(articleCategories.map((c) => [c.id, c.label]));

function Block({ b, onGoToLearn, onGoToPractice }) {
  if (b.t === 'p') return <p className="mb-4 leading-relaxed text-inksoft">{b.v}</p>;
  if (b.t === 'h') return <h2 className="mb-2 mt-7 font-display text-xl font-semibold text-ink">{b.v}</h2>;
  if (b.t === 'ul')
    return <ul className="mb-4 space-y-1.5">{b.v.map((x, i) => <li key={i} className="flex gap-2 leading-relaxed text-inksoft"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-amber" />{x}</li>)}</ul>;
  if (b.t === 'ol')
    return <ol className="mb-4 space-y-1.5">{b.v.map((x, i) => <li key={i} className="flex gap-2.5 leading-relaxed text-inksoft"><span className="font-mono text-xs text-amber">{i + 1}.</span>{x}</li>)}</ol>;
  if (b.t === 'list')
    return (
      <div className="mb-4 space-y-2.5">
        {b.v.map((c, i) => (
          <div key={i} className="rounded-xl border border-line bg-bg2 p-3.5">
            <div className="flex items-baseline gap-2.5">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-amber/15 text-xs font-bold text-amber">{c.n}</span>
              <h3 className="text-sm font-semibold text-ink">{c.title}</h3>
            </div>
            <p className="mt-1.5 pl-9 text-[13px] leading-relaxed text-inksoft">{c.body}</p>
          </div>
        ))}
      </div>
    );
  if (b.t === 'tip')
    return <div className="mb-4 rounded-xl border border-amber/30 bg-amber/[0.06] p-3.5 text-[13px] leading-relaxed text-inksoft"><span className="font-semibold text-amber">Tip — </span>{b.v}</div>;
  if (b.t === 'cta')
    return (
      <div className="my-5 flex flex-col gap-2 rounded-xl border border-teal/30 bg-teal/5 p-4 sm:flex-row sm:items-center">
        <p className="flex-1 text-[13px] leading-relaxed text-inksoft">{b.text}</p>
        <button
          onClick={() => (b.mode ? onGoToPractice(b.mode, b.refId) : onGoToLearn(b.anchor))}
          className="shrink-0 rounded-lg bg-amber px-4 py-2 text-sm font-semibold text-bg transition hover:bg-amber2"
        >
          {b.label} →
        </button>
      </div>
    );
  return null;
}

function ArticleView({ slug, onOpen, onBack, onGoToLearn, onGoToPractice }) {
  const toast = useToast();
  const a = articleBySlug[slug];

  useEffect(() => {
    if (!a) return;
    applyHead({
      title: a.title,
      description: a.description,
      path: '/articles/' + a.slug,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: a.title,
          description: a.description,
          keywords: (a.keywords || []).join(', '),
          author: { '@type': 'Organization', name: 'Frontload' },
          publisher: { '@type': 'Organization', name: 'Frontload' },
          mainEntityOfPage: ORIGIN + '/articles/' + a.slug,
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: ORIGIN + '/' },
            { '@type': 'ListItem', position: 2, name: 'Articles', item: ORIGIN + '/articles' },
            { '@type': 'ListItem', position: 3, name: a.title, item: ORIGIN + '/articles/' + a.slug },
          ],
        },
      ],
    });
    window.scrollTo(0, 0);
    return () => resetHead();
  }, [a]);

  if (!a) return null;
  const url = ORIGIN + '/articles/' + a.slug;

  async function share() {
    try {
      if (navigator.share) { await navigator.share({ title: a.title, text: a.dek, url }); return; }
    } catch (e) { /* fall through to copy */ }
    try {
      await navigator.clipboard.writeText(url);
      toast('Article link copied', 'success');
    } catch (e) {
      toast('Copy failed — your browser blocked clipboard access', 'error');
    }
  }

  const related = articles.filter((x) => x.category === a.category && x.slug !== a.slug).slice(0, 3);

  return (
    <article className="mx-auto max-w-reading px-4 pb-16 pt-4">
      <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap items-center gap-1.5 text-[12px] text-inkfaint">
        <button onClick={onBack} className="transition hover:text-ink">Articles</button>
        <span aria-hidden="true">›</span>
        <span className="text-inksoft" aria-current="page">{CAT_LABEL[a.category]}</span>
      </nav>
      <div className="mb-2 flex flex-wrap items-center gap-2 text-[11px]">
        <span className="rounded-full bg-violet/15 px-2 py-0.5 font-medium text-violet">{CAT_LABEL[a.category]}</span>
        <span className="text-inkfaint">{a.read} min read</span>
      </div>
      <h1 className="font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">{a.title}</h1>
      <p className="mt-3 text-lg leading-relaxed text-inksoft">{a.dek}</p>
      <div className="mt-4 mb-6 flex items-center gap-3 border-y border-line py-3">
        <button onClick={share} className="inline-flex items-center gap-2 rounded-lg border border-line bg-bg2 px-3 py-1.5 text-sm text-inksoft transition hover:text-ink">
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M4 12v7a1 1 0 001 1h14a1 1 0 001-1v-7M16 6l-4-4-4 4M12 2v13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          Share
        </button>
      </div>

      <div className="text-[15px]">
        {a.blocks.map((b, i) => <Block key={i} b={b} onGoToLearn={onGoToLearn} onGoToPractice={onGoToPractice} />)}
      </div>

      {related.length > 0 && (
        <div className="mt-10 border-t border-line pt-5">
          <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-inksoft">Related articles</div>
          <ul className="space-y-2">
            {related.map((r) => (
              <li key={r.slug}>
                <button onClick={() => { if (onOpen) onOpen(r.slug); }} className="text-left text-sm font-medium text-teal transition hover:underline">{r.title}</button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}

export default function Articles({ slug, onOpen, onBack, onGoToLearn, onGoToPractice }) {
  const [cat, setCat] = useState('all');

  useEffect(() => {
    if (!slug) {
      applyHead({
        title: 'Frontend Interview Articles & Guides',
        description: 'Free articles and guides on senior frontend interviews: system design, React, JavaScript, performance, behavioral and more.',
        path: '/articles',
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: 'Frontend Interview Articles',
          itemListElement: articles.map((a, i) => ({ '@type': 'ListItem', position: i + 1, url: ORIGIN + '/articles/' + a.slug, name: a.title })),
        },
      });
      return () => resetHead();
    }
  }, [slug]);

  const list = useMemo(() => (cat === 'all' ? articles : articles.filter((a) => a.category === cat)), [cat]);

  if (slug && articleBySlug[slug]) {
    return <ArticleView slug={slug} onOpen={onOpen} onBack={onBack} onGoToLearn={onGoToLearn} onGoToPractice={onGoToPractice} />;
  }

  return (
    <div className="mx-auto max-w-wide px-4 pb-16 pt-4">
      <header className="mb-5">
        <h1 className="font-display text-3xl font-semibold text-ink sm:text-4xl">Articles &amp; Guides</h1>
        <p className="mt-1 max-w-2xl text-sm text-inksoft">Free, shareable guides and lists on senior frontend interview preparation — drawn from the same material that powers the app. Each links into the relevant practice mode.</p>
      </header>

      <div className="mb-5 flex flex-wrap gap-1.5">
        <FilterChip label="All" on={cat === 'all'} onClick={() => setCat('all')} />
        {articleCategories.map((c) => <FilterChip key={c.id} label={c.label} on={cat === c.id} onClick={() => setCat(c.id)} />)}
      </div>

      <ul className="grid gap-3 sm:grid-cols-2">
        {list.map((a) => (
          <li key={a.slug}>
            <button onClick={() => onOpen(a.slug)} className="group flex h-full w-full flex-col rounded-2xl border border-line bg-bg2 p-4 text-left transition hover:border-amber/40">
              <div className="mb-2 flex items-center gap-2 text-[11px]">
                <span className="rounded-full bg-violet/15 px-2 py-0.5 font-medium text-violet">{CAT_LABEL[a.category]}</span>
                <span className="text-inkfaint">{a.read} min</span>
              </div>
              <h2 className="font-display text-lg font-semibold leading-snug text-ink transition group-hover:text-amber">{a.title}</h2>
              <p className="mt-1.5 flex-1 text-[13px] leading-relaxed text-inksoft">{a.dek}</p>
              <span className="mt-3 text-xs font-medium text-teal">Read →</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FilterChip({ label, on, onClick }) {
  return (
    <button onClick={onClick} aria-pressed={on} className={'rounded-full border px-3 py-1.5 text-sm transition ' + (on ? 'border-amber/60 bg-amber/15 text-amber' : 'border-line bg-bg2 text-inksoft hover:text-ink')}>
      {label}
    </button>
  );
}
