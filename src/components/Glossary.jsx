import { useEffect, useMemo, useRef, useState } from 'react';
import { ReactBlock } from './learn/ReactQuestions.jsx';
import ReactPreview from './practice/ReactPreview.jsx';
import { highlight } from '../lib/highlight.js';
import ShareBar from './ui/ShareBar.jsx';
import { ORIGIN } from '../lib/seo.js';
import { pathFor } from '../lib/router.js';
import {
  glossary, glossaryBySlug, glossaryByLetter, glossaryLetters, glossaryCount,
  adjacentGlossary, GLOSSARY_CATEGORIES, categoryDot,
} from '../data/glossary.js';

const MODE_LABEL = { coding: 'Coding drill', ui: 'UI build', css: 'CSS', debug: 'Debug', quiz: 'Quiz', output: 'Guess output', reactq: 'React Q' };

const ALL_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

// Category tag pill.
function Tag({ id }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-line px-1.5 py-0.5 font-mono text-[10px] text-inkfaint">
      <span className={'h-1.5 w-1.5 shrink-0 rounded-full ' + categoryDot(id)} aria-hidden="true" />{id}
    </span>
  );
}

// A live, sandboxed CSS/HTML preview (no scripts → safe under the strict app
// CSP). Used by glossary `cssdemo` blocks so CSS concepts render, not just show.
function CssPreview({ html, css }) {
  const doc = '<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0}body{font-family:system-ui,sans-serif;padding:16px;color:#111;background:#fff}'
    + (css || '') + '</style></head><body>' + (html || '') + '</body></html>';
  return (
    <iframe
      title="CSS preview"
      sandbox=""
      srcDoc={doc}
      className="w-full rounded-lg border border-line bg-white"
      style={{ minHeight: 160, border: 'none' }}
    />
  );
}

function CodeStatic({ code, lang }) {
  return (
    <pre className="scroll-thin my-2 overflow-auto rounded-lg border border-line bg-codebg px-3 py-2.5 font-mono text-[12.5px] leading-6">
      <code dangerouslySetInnerHTML={{ __html: highlight(code, lang || 'javascript') || code }} />
    </pre>
  );
}

// Glossary block renderer: adds live CSS + React previews on top of the shared
// block vocab. Everything else delegates to the standard ReactBlock.
function GlossaryBlock({ b, onPractice }) {
  if (b.t === 'cssdemo') {
    return (
      <figure className="my-5">
        <div className="mb-1 font-mono text-[10px] uppercase tracking-wide text-teal">Live preview{b.caption ? ' — ' + b.caption : ''}</div>
        <CssPreview html={b.html} css={b.css} />
        {b.css ? <CodeStatic code={b.css} lang="css" /> : null}
        {b.html ? <CodeStatic code={b.html} lang="html" /> : null}
      </figure>
    );
  }
  if (b.t === 'reactdemo') {
    return (
      <figure className="my-5">
        <div className="mb-1 font-mono text-[10px] uppercase tracking-wide text-teal">Live preview{b.caption ? ' — ' + b.caption : ''}</div>
        <div className="overflow-hidden rounded-lg border border-line">
          <ReactPreview jsx={b.jsx} css={b.css} runNonce={0} />
        </div>
        {b.jsx ? <CodeStatic code={b.jsx} lang="javascript" /> : null}
      </figure>
    );
  }
  return <ReactBlock b={b} onPractice={onPractice} />;
}

export default function Glossary({ slug, onOpen, onPractice }) {
  if (slug) return <TermReader slug={slug} onOpen={onOpen} onPractice={onPractice} />;
  return <GlossaryIndex onOpen={onOpen} />;
}

function GlossaryIndex({ onOpen }) {
  const [q, setQ] = useState('');
  const [cats, setCats] = useState(() => new Set());
  const rootRef = useRef(null);

  useEffect(() => {
    const base = document.title;
    document.title = 'Glossary — frontend terms & concepts · Frontload';
    return () => { document.title = base; };
  }, []);

  const nq = q.trim().toLowerCase();
  const groups = useMemo(() => {
    const match = (e) =>
      (!cats.size || e.categories.some((c) => cats.has(c))) &&
      (!nq || e.term.toLowerCase().includes(nq) || (e.short || '').toLowerCase().includes(nq) || (e.aliases || []).some((a) => a.includes(nq)));
    return glossaryByLetter()
      .map((g) => ({ ...g, entries: g.entries.filter(match) }))
      .filter((g) => g.entries.length);
  }, [nq, cats]);

  const visibleLetters = new Set(groups.map((g) => g.letter));
  const total = groups.reduce((n, g) => n + g.entries.length, 0);

  const jump = (letter) => {
    const el = rootRef.current && rootRef.current.querySelector('#gl-' + letter);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const toggleCat = (id) => setCats((prev) => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });

  return (
    <div ref={rootRef} className="mx-auto max-w-wide px-4 py-6 lg:py-8">
      <header className="mb-5 max-w-reading">
        <div className="mb-1 font-mono text-[11px] uppercase tracking-[0.18em] text-teal">Reference</div>
        <h1 className="font-display text-3xl font-semibold text-ink sm:text-4xl">Glossary</h1>
        <p className="mt-2 text-sm text-inksoft">
          {glossaryCount} senior-frontend terms — concepts, syntax, patterns and conventions. Each links into the drills
          and lessons to practise it. Search, or jump by letter.
        </p>
      </header>

      {/* search */}
      <div className="mb-3 flex items-center gap-2 rounded-xl border border-line bg-bg2 px-3 py-2">
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-inkfaint" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3-3" /></svg>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={'Search ' + glossaryCount + ' terms — try “debounce”, “diffing”, “specificity”…'}
          className="w-full bg-transparent text-sm text-ink placeholder:text-inkfaint focus:outline-none"
          aria-label="Search the glossary"
        />
        {q && <button onClick={() => setQ('')} className="text-inkfaint hover:text-ink" aria-label="Clear search">✕</button>}
      </div>

      {/* category filters */}
      <div className="mb-4 flex flex-wrap gap-2">
        {GLOSSARY_CATEGORIES.filter((c) => glossary.some((e) => e.categories.includes(c.id))).map((c) => {
          const on = cats.has(c.id);
          return (
            <button key={c.id} onClick={() => toggleCat(c.id)} aria-pressed={on}
              className={'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition ' + (on ? 'border-amber/60 bg-amber/15 text-amber' : 'border-line bg-bg2 text-inksoft hover:text-ink')}>
              <span className={'h-2 w-2 shrink-0 rounded-full ' + categoryDot(c.id)} aria-hidden="true" />{c.id}
            </button>
          );
        })}
        {cats.size > 0 && <button onClick={() => setCats(new Set())} className="rounded-full px-2.5 py-1 text-xs text-inkfaint hover:text-ink">Clear</button>}
      </div>

      <div className="flex gap-5">
        {/* A–Z rail */}
        <nav aria-label="Jump to letter" className="sticky top-20 hidden h-max shrink-0 flex-col items-center gap-0.5 rounded-xl border border-line bg-bg2 p-1.5 sm:flex">
          {ALL_LETTERS.map((L) => {
            const has = visibleLetters.has(L);
            return (
              <button key={L} disabled={!has} onClick={() => jump(L)}
                className={'grid h-6 w-6 place-items-center rounded font-mono text-[11px] transition ' + (has ? 'text-inksoft hover:bg-amber/10 hover:text-amber' : 'cursor-default text-inkfaint/30')}>
                {L}
              </button>
            );
          })}
        </nav>

        {/* entries */}
        <div className="min-w-0 flex-1">
          {total === 0 ? (
            <p className="py-12 text-center text-sm text-inksoft">No terms match — try a different search or clear the filters.</p>
          ) : (
            groups.map((g) => (
              <section key={g.letter} id={'gl-' + g.letter} className="mb-6 scroll-mt-24">
                <h2 className="mb-2 border-b border-line pb-1 font-display text-2xl text-amber">{g.letter}</h2>
                <div className="grid gap-x-7 gap-y-1 sm:grid-cols-2">
                  {g.entries.map((e) => (
                    <button key={e.slug} onClick={() => onOpen(e.slug)} className="group border-b border-dotted border-line py-2 text-left">
                      <span className="flex flex-wrap items-baseline gap-x-2">
                        <span className="text-[15px] font-semibold text-ink transition group-hover:text-amber">{e.term}</span>
                        {e.categories.slice(0, 2).map((c) => <Tag key={c} id={c} />)}
                      </span>
                      <span className="mt-0.5 block text-[12.5px] leading-snug text-inksoft">{e.short}</span>
                    </button>
                  ))}
                </div>
              </section>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function TermReader({ slug, onOpen, onPractice }) {
  const e = glossaryBySlug[slug];
  useEffect(() => {
    if (!e) return;
    const base = document.title;
    document.title = e.term + ' — Glossary · Frontload';
    return () => { document.title = base; };
  }, [e]);

  if (!e) {
    return (
      <div className="mx-auto max-w-reading px-4 py-16 text-center">
        <p className="text-inksoft">That term isn’t in the glossary.</p>
        <button onClick={() => onOpen(null)} className="mt-3 text-sm text-amber hover:underline">← Back to the glossary</button>
      </div>
    );
  }

  const { prev, next } = adjacentGlossary(slug);
  const seeEntries = (e.see || []).map((s) => glossaryBySlug[s]).filter(Boolean);

  return (
    <article className="mx-auto max-w-reading px-4 py-8 sm:px-6">
      <nav className="mb-4 flex items-center gap-1.5 font-mono text-[11px] text-inkfaint">
        <button onClick={() => onOpen(null)} className="hover:text-inksoft">Glossary</button>
        <span>›</span><span className="text-inksoft">{e.term}</span>
      </nav>
      <h1 className="font-display text-3xl leading-tight text-ink sm:text-4xl">{e.term}</h1>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        {e.categories.map((c) => <Tag key={c} id={c} />)}
      </div>
      {e.aliases && e.aliases.length > 0 && <p className="mt-1.5 text-[13px] italic text-inkfaint">Also: {e.aliases.join(' · ')}</p>}

      <div className="mt-6">
        {e.blocks.map((b, i) => <GlossaryBlock key={i} b={b} onPractice={onPractice} />)}
      </div>

      {e.practice && e.practice.length > 0 && (
        <div className="mt-6 rounded-lg border border-amber/30 bg-amber/[0.05] p-4">
          <div className="mb-2 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wide text-amber"><span aria-hidden="true">▶</span> Practice this</div>
          <ul className="space-y-1.5">
            {e.practice.map((p, i) => (
              <li key={i}>
                <button onClick={() => onPractice && onPractice(p.mode, p.id)} className="group/pr flex w-full items-baseline gap-2 text-left text-[14px] text-teal transition hover:text-amber">
                  <span className="font-mono text-[10px] text-inkfaint">{MODE_LABEL[p.mode] || p.mode}</span>
                  <span className="underline-offset-2 group-hover/pr:underline">{p.label}</span>
                  <span aria-hidden="true" className="text-inkfaint transition group-hover/pr:text-amber">→</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {seeEntries.length > 0 && (
        <div className="mt-6">
          <div className="mb-1.5 font-mono text-[11px] uppercase tracking-wide text-inkfaint">See also</div>
          <div className="flex flex-wrap gap-2">
            {seeEntries.map((s) => (
              <button key={s.slug} onClick={() => onOpen(s.slug)} className="rounded-full border border-line bg-bg2 px-3 py-1 text-[13px] text-amber transition hover:border-amber/40">{s.term}</button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-8">
        <ShareBar url={ORIGIN + pathFor({ type: 'glossary', slug: e.slug })} title={e.term + ' — frontend glossary'} summary={e.short}
          label={'Share this term'} description={'Know someone who’d find this definition handy? Pass it on.'} />
      </div>

      <nav aria-label="Pager" className="mt-10 flex items-stretch justify-between gap-3 border-t border-line pt-5">
        {prev ? (
          <button onClick={() => onOpen(prev.slug)} className="group/nav flex-1 rounded-lg border border-line bg-bg2 px-4 py-3 text-left transition hover:border-amber/40">
            <div className="text-[11px] text-inkfaint">← Previous</div>
            <div className="mt-0.5 text-[13px] text-amber transition group-hover/nav:text-ink">{prev.term}</div>
          </button>
        ) : <span className="flex-1" />}
        {next ? (
          <button onClick={() => onOpen(next.slug)} className="group/nav flex-1 rounded-lg border border-line bg-bg2 px-4 py-3 text-right transition hover:border-amber/40">
            <div className="text-[11px] text-inkfaint">Next →</div>
            <div className="mt-0.5 text-[13px] text-amber transition group-hover/nav:text-ink">{next.term}</div>
          </button>
        ) : <span className="flex-1" />}
      </nav>
    </article>
  );
}
