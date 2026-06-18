import { useEffect, useState } from 'react';
import { useRovingTabs } from '../../lib/a11y.js';
import { ReactBlock } from './ReactQuestions.jsx';
import { VIEW_ICON } from './viewIcons.jsx';
import {
  reactTutorialParts, reactLessonBySlug, adjacentReactLessons,
  authoredReactLessonCount, reactLessonCount, isReactLessonAuthored,
} from '../../data/reactLessons.js';

// ── TOC helpers (shared by the three React lesson views). Full literal class
// strings so Tailwind's scanner keeps them (no dynamic interpolation). ──
const ACCENT_TEXT = ['text-amber', 'text-teal', 'text-violet', 'text-green', 'text-rose'];
const ACCENT_BG = ['bg-amber', 'bg-teal', 'bg-violet', 'bg-green', 'bg-rose'];
const ACCENT_BORDER = ['border-amber', 'border-teal', 'border-violet', 'border-green', 'border-rose'];
const rT = (i) => ACCENT_TEXT[i % 5];
const rB = (i) => ACCENT_BG[i % 5];
const rBd = (i) => ACCENT_BORDER[i % 5];
const flattenReact = (part) => part.chapters.flatMap((c) => c.lessons);
const partReactCount = (part) => part.chapters.reduce((n, c) => n + c.lessons.length, 0);
const liveReactCount = (part) => part.chapters.reduce((n, c) => n + c.lessons.filter(isReactLessonAuthored).length, 0);
const hasDemo = (l) => Array.isArray(l.blocks) && l.blocks.some((b) => b.t === 'demo');

const R_VIEWS = [
  { id: 'cards', label: 'Cards' },
  { id: 'split', label: 'Split' },
  { id: 'ledger', label: 'Ledger' },
];

export function ReactLessonsIndex({ onOpen }) {
  const [view, setView] = useState(() => {
    try { return localStorage.getItem('ffm:react-toc-view') || 'cards'; } catch { return 'cards'; }
  });
  const pick = (v) => { setView(v); try { localStorage.setItem('ffm:react-toc-view', v); } catch { /* ignore */ } };
  const tabs = useRovingTabs();

  const switcher = (
    <div ref={tabs.ref} onKeyDown={tabs.onKeyDown} className="inline-flex shrink-0 rounded-lg border border-line bg-bg2 p-1" role="tablist" aria-label="Lesson list layout">
      {R_VIEWS.map((v) => (
        <button
          key={v.id}
          role="tab"
          id={'rl-tab-' + v.id}
          aria-selected={view === v.id}
          aria-controls="rl-panel"
          tabIndex={view === v.id ? 0 : -1}
          onClick={() => pick(v.id)}
          className={'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition ' +
            (view === v.id ? 'bg-violet/10 text-violet ring-1 ring-inset ring-violet/40' : 'text-inksoft hover:text-ink')}
        >
          {VIEW_ICON[v.id]}{v.label}
        </button>
      ))}
    </div>
  );

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <header className="min-w-0">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-violet">React · lessons</p>
          <h1 className="mt-2 font-display text-3xl text-ink sm:text-4xl">Learn React, from the ground up</h1>
          <p className="mt-3 max-w-reading text-[15px] leading-relaxed text-inksoft">
            A guided course modelled on the official React curriculum — describing the UI, adding interactivity, managing
            state, and the escape hatches. All {reactLessonCount} lessons are live, each its own
            page with worked examples and interactive demos.
          </p>
        </header>
        {switcher}
      </div>

      <div role="tabpanel" id="rl-panel" aria-labelledby={'rl-tab-' + view}>
        {view === 'cards' && <ReactCardsView onOpen={onOpen} />}
        {view === 'split' && <ReactSplitView onOpen={onOpen} />}
        {view === 'ledger' && <ReactLedgerView onOpen={onOpen} />}
      </div>

      <p className="mt-10 max-w-reading text-[12px] leading-relaxed text-inkfaint">
        Written in our own words and cross-checked against React's documented behaviour. For interview-style depth on
        specific topics, see the Interview questions tab.
      </p>
    </div>
  );
}

// Cards — browsable lesson cards with a blurb, est time and a Demo badge.
function ReactCardsView({ onOpen }) {
  return (
    <div>
      {reactTutorialParts.map((part, pi) => (
        <section key={part.part} className="mb-8">
          <div className="mb-3.5 flex items-center gap-3">
            <span className={'h-2 w-2 shrink-0 rounded-sm ' + rB(pi)} />
            <h2 className="font-display text-xl text-ink">{part.part}</h2>
            <span className="font-mono text-[11px] uppercase tracking-wider text-inkfaint">Part {pi + 1} · {liveReactCount(part)}/{partReactCount(part)} lessons</span>
            <span className="h-px flex-1 bg-line" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {flattenReact(part).map((l) => {
              const live = isReactLessonAuthored(l);
              return (
                <button
                  key={l.slug}
                  disabled={!live}
                  onClick={() => live && onOpen(l.slug)}
                  className={'group flex flex-col gap-2 rounded-xl border p-3.5 text-left transition ' +
                    (live ? 'border-line bg-bg2 hover:border-violet/40' : 'cursor-default border-transparent bg-bg2/40 opacity-55')}
                >
                  <span className="flex items-center gap-2">
                    <span className={'text-[14px] font-medium leading-snug ' + (live ? 'text-ink transition group-hover:text-violet' : 'text-inksoft')}>{l.title}</span>
                    {!live && <span className="rounded bg-bg3 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wide text-inkfaint">Soon</span>}
                  </span>
                  <span className="line-clamp-2 text-[12.5px] leading-relaxed text-inksoft">{l.summary}</span>
                  <span className="mt-0.5 flex items-center gap-2.5">
                    {l.est ? <span className="font-mono text-[11px] text-inkfaint">{l.est} min</span> : null}
                    {live && hasDemo(l) ? <span className="rounded-md bg-teal/10 px-1.5 py-0.5 font-mono text-[11px] text-teal">Demo</span> : null}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

// Split — docs-style two pane: parts on the left, the active part's lessons on
// the right. The left rail becomes a select on mobile.
function ReactSplitView({ onOpen }) {
  const [pi, setPi] = useState(0);
  const part = reactTutorialParts[pi];
  return (
    <div className="overflow-hidden rounded-xl border border-line">
      <div className="flex flex-col sm:flex-row">
        <div className="border-b border-line p-3 sm:hidden">
          <select
            value={pi}
            onChange={(e) => setPi(Number(e.target.value))}
            className="w-full rounded-md border border-line bg-bg2 px-3 py-2 text-sm text-ink"
            aria-label="Choose a part"
          >
            {reactTutorialParts.map((p, i) => <option key={p.part} value={i}>{p.part} ({partReactCount(p)})</option>)}
          </select>
        </div>
        <nav className="hidden w-52 shrink-0 border-r border-line py-3 sm:block">
          <p className="px-4 pb-2 font-mono text-[11px] uppercase tracking-[0.12em] text-inkfaint">{reactTutorialParts.length} parts</p>
          <ul>
            {reactTutorialParts.map((p, i) => (
              <li key={p.part}>
                <button
                  onClick={() => setPi(i)}
                  aria-current={i === pi}
                  className={'flex w-full items-center justify-between py-2 pr-4 text-left text-[13.5px] transition ' +
                    (i === pi ? 'border-l-2 ' + rBd(i) + ' pl-[14px] font-medium ' + rT(i) : 'pl-4 text-inksoft hover:text-ink')}
                >
                  <span className="truncate">{p.part}</span>
                  <span className="ml-2 font-mono text-[11px] text-inkfaint">{partReactCount(p)}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0 flex-1 p-5">
          <h2 className="font-display text-2xl text-ink">{part.part}</h2>
          <p className="mb-4 mt-0.5 font-mono text-[11px] uppercase tracking-wider text-inkfaint">Part {pi + 1} · {partReactCount(part)} lessons</p>
          <div className="flex flex-col gap-4">
            {part.chapters.map((chap) => (
              <div key={chap.chapter}>
                {part.chapters.length > 1 ? (
                  <p className="mb-1.5 font-mono text-[11px] uppercase tracking-wider text-inkfaint/80">{chap.chapter}</p>
                ) : null}
                <div className="flex flex-col gap-3">
                  {chap.lessons.map((l) => {
                    const live = isReactLessonAuthored(l);
                    return (
                      <button key={l.slug} disabled={!live} onClick={() => live && onOpen(l.slug)} className={'group text-left ' + (live ? '' : 'cursor-default opacity-55')}>
                        <span className="flex items-center gap-2">
                          <span className={'text-[14px] font-medium ' + (live ? 'text-ink transition group-hover:text-violet' : 'text-inksoft')}>{l.title}</span>
                          {live && hasDemo(l) ? <span className="rounded-md bg-teal/10 px-1.5 py-0.5 font-mono text-[11px] text-teal">Demo</span> : null}
                          {!live && <span className="rounded bg-bg3 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wide text-inkfaint">Soon</span>}
                        </span>
                        <span className="mt-0.5 block text-[12.5px] leading-relaxed text-inksoft">{l.summary}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Ledger — a working search + Demos filter over a tight two-column list grouped
// by part, with an accent tick for lessons that ship an interactive demo.
function ReactLedgerView({ onOpen }) {
  const [q, setQ] = useState('');
  const [demosOnly, setDemosOnly] = useState(false);
  const nq = q.trim().toLowerCase();
  const groups = reactTutorialParts
    .map((part, pi) => ({
      part,
      pi,
      ls: flattenReact(part).filter((l) =>
        isReactLessonAuthored(l) &&
        (!demosOnly || hasDemo(l)) &&
        (!nq || l.title.toLowerCase().includes(nq) || (l.summary || '').toLowerCase().includes(nq))
      ),
    }))
    .filter((g) => g.ls.length);
  const chip = (active) =>
    'rounded-md px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider transition ' +
    (active ? 'bg-violet/10 text-violet ring-1 ring-inset ring-violet/40' : 'border border-line bg-bg2 text-inksoft hover:text-ink');

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-2.5">
        <div className="flex min-w-[180px] flex-1 items-center gap-2 rounded-lg border border-line bg-bg2 px-3 py-2">
          <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-inkfaint" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3-3" /></svg>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={'Search ' + authoredReactLessonCount + ' lessons…'}
            className="w-full bg-transparent text-[13px] text-ink placeholder:text-inkfaint focus:outline-none"
            aria-label="Search React lessons"
          />
        </div>
        <button onClick={() => setDemosOnly(false)} className={chip(!demosOnly)}>All</button>
        <button onClick={() => setDemosOnly(true)} className={chip(demosOnly)}>Demos</button>
      </div>

      {groups.length === 0 ? (
        <p className="text-sm text-inksoft">No lessons match “{q}”.</p>
      ) : (
        groups.map(({ part, pi, ls }) => (
          <section key={part.part} className="mb-5">
            <div className="mb-2 flex items-center gap-3">
              <span className={'font-mono text-[11px] uppercase tracking-[0.12em] ' + rT(pi)}>{part.part}</span>
              <span className="h-px flex-1 bg-line" />
            </div>
            <div className="grid gap-x-7 sm:grid-cols-2">
              {ls.map((l) => (
                <button
                  key={l.slug}
                  onClick={() => onOpen(l.slug)}
                  className="group flex items-baseline justify-between gap-3 border-b border-dotted border-line py-1.5 text-left"
                >
                  <span className="flex items-baseline gap-2.5">
                    <span className={'mt-0.5 h-3 w-[3px] shrink-0 ' + (hasDemo(l) ? 'bg-teal' : 'bg-line')} />
                    <span className="text-[13.5px] text-ink transition group-hover:text-violet">{l.title}</span>
                  </span>
                  {l.est ? <span className="shrink-0 font-mono text-[11px] text-inkfaint">{l.est} min</span> : null}
                </button>
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}

export function ReactLessonReader({ slug, onOpen, onPractice }) {
  const l = reactLessonBySlug(slug);
  useEffect(() => {
    if (!l) return;
    const base = document.title;
    document.title = l.title + ' · React lessons · Tutorials · Frontload';
    return () => { document.title = base; };
  }, [l]);

  if (!l || !isReactLessonAuthored(l)) {
    return (
      <div className="mx-auto max-w-reading px-4 py-12 text-center sm:px-6">
        <p className="text-inksoft">This lesson is being written.</p>
        <button onClick={() => onOpen(null)} className="mt-4 text-sm text-violet hover:underline">← Back to React lessons</button>
      </div>
    );
  }

  const { prev, next } = adjacentReactLessons(slug);
  return (
    <article className="mx-auto max-w-reading px-4 py-8 sm:px-6">
      <nav className="mb-4 flex items-center gap-1.5 font-mono text-[11px] text-inkfaint">
        <button onClick={() => onOpen(null)} className="hover:text-inksoft">React lessons</button>
        <span>›</span><span className="text-inksoft">{l.part}</span>
      </nav>
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-violet">{l.chapter}</p>
      <h1 className="mt-2 font-display text-3xl leading-tight text-ink">{l.title}</h1>
      <p className="mt-2 text-[15px] italic leading-relaxed text-inkfaint">{l.summary}</p>

      <div className="mt-6">
        {l.blocks.map((b, i) => <ReactBlock key={i} b={b} onPractice={onPractice} />)}
      </div>

      <nav aria-label="Pager" className="mt-10 flex items-stretch justify-between gap-3 border-t border-line pt-5">
        {prev ? (
          <button onClick={() => onOpen(prev.slug)} className="group/nav flex-1 rounded-lg border border-line bg-bg2 px-4 py-3 text-left transition hover:border-violet/40">
            <div className="text-[11px] text-inkfaint">← Previous</div>
            <div className="mt-0.5 text-[13px] text-violet transition group-hover/nav:text-ink">{prev.title}</div>
          </button>
        ) : <span className="flex-1" />}
        {next ? (
          <button onClick={() => onOpen(next.slug)} className="group/nav flex-1 rounded-lg border border-line bg-bg2 px-4 py-3 text-right transition hover:border-violet/40">
            <div className="text-[11px] text-inkfaint">Next →</div>
            <div className="mt-0.5 text-[13px] text-violet transition group-hover/nav:text-ink">{next.title}</div>
          </button>
        ) : <span className="flex-1" />}
      </nav>
    </article>
  );
}
