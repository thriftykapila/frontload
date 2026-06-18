import { useEffect, useState } from 'react';
import { useRovingTabs } from '../../lib/a11y.js';
import { ReactBlock } from './ReactQuestions.jsx';
import { VIEW_ICON } from './viewIcons.jsx';
import {
  aiTutorialParts, aiLessonBySlug, adjacentAiLessons,
  aiLessonCount, isAiLessonAuthored,
} from '../../data/aiLessons.js';

// AI Frontend lessons — a chaptered course on building AI-native interfaces.
// Same reader/block vocab and cards/split/ledger layouts as the React track.

const ACCENT_TEXT = ['text-teal', 'text-violet', 'text-amber', 'text-green', 'text-rose'];
const ACCENT_BG = ['bg-teal', 'bg-violet', 'bg-amber', 'bg-green', 'bg-rose'];
const ACCENT_BORDER = ['border-teal', 'border-violet', 'border-amber', 'border-green', 'border-rose'];
const aT = (i) => ACCENT_TEXT[i % 5];
const aB = (i) => ACCENT_BG[i % 5];
const aBd = (i) => ACCENT_BORDER[i % 5];
const flatten = (part) => part.chapters.flatMap((c) => c.lessons);
const partCount = (part) => part.chapters.reduce((n, c) => n + c.lessons.length, 0);

const VIEWS = [
  { id: 'cards', label: 'Cards' },
  { id: 'split', label: 'Split' },
  { id: 'ledger', label: 'Ledger' },
];

export function AiLessonsIndex({ onOpen }) {
  const [view, setView] = useState(() => {
    try { return localStorage.getItem('ffm:ai-toc-view') || 'cards'; } catch { return 'cards'; }
  });
  const pick = (v) => { setView(v); try { localStorage.setItem('ffm:ai-toc-view', v); } catch { /* ignore */ } };
  const tabs = useRovingTabs();

  const switcher = (
    <div ref={tabs.ref} onKeyDown={tabs.onKeyDown} className="inline-flex shrink-0 rounded-lg border border-line bg-bg2 p-1" role="tablist" aria-label="Lesson list layout">
      {VIEWS.map((v) => (
        <button
          key={v.id}
          role="tab"
          id={'al-tab-' + v.id}
          aria-selected={view === v.id}
          aria-controls="al-panel"
          tabIndex={view === v.id ? 0 : -1}
          onClick={() => pick(v.id)}
          className={'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition ' +
            (view === v.id ? 'bg-teal/10 text-teal ring-1 ring-inset ring-teal/40' : 'text-inksoft hover:text-ink')}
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
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal">AI Frontend · lessons</p>
          <h1 className="mt-2 font-display text-3xl text-ink sm:text-4xl">Build AI-native interfaces</h1>
          <p className="mt-3 max-w-reading text-[15px] leading-relaxed text-inksoft">
            A chaptered course on the frontend craft behind AI products — talking to LLM APIs, streaming, conversation
            state, agentic flows, multimodal input and production architecture. All {aiLessonCount} lessons are live,
            each its own page.
          </p>
        </header>
        {switcher}
      </div>

      <div role="tabpanel" id="al-panel" aria-labelledby={'al-tab-' + view}>
        {view === 'cards' && <CardsView onOpen={onOpen} />}
        {view === 'split' && <SplitView onOpen={onOpen} />}
        {view === 'ledger' && <LedgerView onOpen={onOpen} />}
      </div>

      <p className="mt-10 max-w-reading text-[12px] leading-relaxed text-inkfaint">
        Original throughout. Concrete API examples default to the Claude Messages API (OpenAI equivalents noted); the
        front-end patterns apply to any provider.
      </p>
    </div>
  );
}

function CardsView({ onOpen }) {
  return (
    <div>
      {aiTutorialParts.map((part, pi) => (
        <section key={part.part} className="mb-8">
          <div className="mb-3.5 flex items-center gap-3">
            <span className={'h-2 w-2 shrink-0 rounded-sm ' + aB(pi)} />
            <h2 className="font-display text-xl text-ink">{part.part}</h2>
            <span className="font-mono text-[11px] uppercase tracking-wider text-inkfaint">Part {pi + 1} · {partCount(part)} lessons</span>
            <span className="h-px flex-1 bg-line" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {flatten(part).map((l) => (
              <button
                key={l.slug}
                disabled={!isAiLessonAuthored(l)}
                onClick={() => isAiLessonAuthored(l) && onOpen(l.slug)}
                className="group flex flex-col gap-2 rounded-xl border border-line bg-bg2 p-3.5 text-left transition hover:border-teal/40"
              >
                <span className="text-[14px] font-medium leading-snug text-ink transition group-hover:text-teal">{l.title}</span>
                <span className="line-clamp-2 text-[12.5px] leading-relaxed text-inksoft">{l.summary}</span>
                {l.est ? <span className="mt-0.5 font-mono text-[11px] text-inkfaint">{l.est} min</span> : null}
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function SplitView({ onOpen }) {
  const [pi, setPi] = useState(0);
  const part = aiTutorialParts[pi];
  return (
    <div className="overflow-hidden rounded-xl border border-line">
      <div className="flex flex-col sm:flex-row">
        <div className="border-b border-line p-3 sm:hidden">
          <select value={pi} onChange={(e) => setPi(Number(e.target.value))} className="w-full rounded-md border border-line bg-bg2 px-3 py-2 text-sm text-ink" aria-label="Choose a part">
            {aiTutorialParts.map((p, i) => <option key={p.part} value={i}>{p.part} ({partCount(p)})</option>)}
          </select>
        </div>
        <nav className="hidden w-52 shrink-0 border-r border-line py-3 sm:block">
          <p className="px-4 pb-2 font-mono text-[11px] uppercase tracking-[0.12em] text-inkfaint">{aiTutorialParts.length} parts</p>
          <ul>
            {aiTutorialParts.map((p, i) => (
              <li key={p.part}>
                <button
                  onClick={() => setPi(i)}
                  aria-current={i === pi}
                  className={'flex w-full items-center justify-between py-2 pr-4 text-left text-[13.5px] transition ' +
                    (i === pi ? 'border-l-2 ' + aBd(i) + ' pl-[14px] font-medium ' + aT(i) : 'pl-4 text-inksoft hover:text-ink')}
                >
                  <span className="truncate">{p.part}</span>
                  <span className="ml-2 font-mono text-[11px] text-inkfaint">{partCount(p)}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0 flex-1 p-5">
          <h2 className="font-display text-2xl text-ink">{part.part}</h2>
          <p className="mb-4 mt-0.5 font-mono text-[11px] uppercase tracking-wider text-inkfaint">Part {pi + 1} · {partCount(part)} lessons</p>
          <div className="flex flex-col gap-4">
            {part.chapters.map((chap) => (
              <div key={chap.chapter}>
                {part.chapters.length > 1 ? <p className="mb-1.5 font-mono text-[11px] uppercase tracking-wider text-inkfaint/80">{chap.chapter}</p> : null}
                <div className="flex flex-col gap-3">
                  {chap.lessons.map((l) => (
                    <button key={l.slug} disabled={!isAiLessonAuthored(l)} onClick={() => isAiLessonAuthored(l) && onOpen(l.slug)} className="group text-left">
                      <span className="text-[14px] font-medium text-ink transition group-hover:text-teal">{l.title}</span>
                      <span className="mt-0.5 block text-[12.5px] leading-relaxed text-inksoft">{l.summary}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function LedgerView({ onOpen }) {
  const [q, setQ] = useState('');
  const nq = q.trim().toLowerCase();
  const groups = aiTutorialParts
    .map((part, pi) => ({
      part,
      pi,
      ls: flatten(part).filter((l) => !nq || l.title.toLowerCase().includes(nq) || (l.summary || '').toLowerCase().includes(nq)),
    }))
    .filter((g) => g.ls.length);

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-2.5">
        <div className="flex min-w-[180px] flex-1 items-center gap-2 rounded-lg border border-line bg-bg2 px-3 py-2">
          <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-inkfaint" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3-3" /></svg>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={'Search ' + aiLessonCount + ' lessons…'} className="w-full bg-transparent text-[13px] text-ink placeholder:text-inkfaint focus:outline-none" aria-label="Search AI Frontend lessons" />
        </div>
      </div>
      {groups.length === 0 ? (
        <p className="text-sm text-inksoft">No lessons match “{q}”.</p>
      ) : (
        groups.map(({ part, pi, ls }) => (
          <section key={part.part} className="mb-5">
            <div className="mb-2 flex items-center gap-3">
              <span className={'font-mono text-[11px] uppercase tracking-[0.12em] ' + aT(pi)}>{part.part}</span>
              <span className="h-px flex-1 bg-line" />
            </div>
            <div className="grid gap-x-7 sm:grid-cols-2">
              {ls.map((l) => (
                <button key={l.slug} onClick={() => onOpen(l.slug)} className="group flex items-baseline justify-between gap-3 border-b border-dotted border-line py-1.5 text-left">
                  <span className="flex items-baseline gap-2.5">
                    <span className={'mt-0.5 h-3 w-[3px] shrink-0 ' + aB(pi)} />
                    <span className="text-[13.5px] text-ink transition group-hover:text-teal">{l.title}</span>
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

export function AiLessonReader({ slug, onOpen, onPractice }) {
  const l = aiLessonBySlug(slug);
  useEffect(() => {
    if (!l) return;
    const base = document.title;
    document.title = l.title + ' · AI Frontend lessons · Tutorials · Frontload';
    return () => { document.title = base; };
  }, [l]);

  if (!l || !isAiLessonAuthored(l)) {
    return (
      <div className="mx-auto max-w-reading px-4 py-12 text-center sm:px-6">
        <p className="text-inksoft">This lesson is being written.</p>
        <button onClick={() => onOpen(null)} className="mt-4 text-sm text-teal hover:underline">← Back to AI Frontend lessons</button>
      </div>
    );
  }

  const { prev, next } = adjacentAiLessons(slug);
  return (
    <article className="mx-auto max-w-reading px-4 py-8 sm:px-6">
      <nav className="mb-4 flex items-center gap-1.5 font-mono text-[11px] text-inkfaint">
        <button onClick={() => onOpen(null)} className="hover:text-inksoft">AI Frontend lessons</button>
        <span>›</span><span className="text-inksoft">{l.part}</span>
      </nav>
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-teal">{l.chapter}</p>
      <h1 className="mt-2 font-display text-3xl leading-tight text-ink">{l.title}</h1>
      <p className="mt-2 text-[15px] italic leading-relaxed text-inkfaint">{l.summary}</p>

      <div className="mt-6">
        {l.blocks.map((b, i) => <ReactBlock key={i} b={b} onPractice={onPractice} />)}
      </div>

      <nav aria-label="Pager" className="mt-10 flex items-stretch justify-between gap-3 border-t border-line pt-5">
        {prev ? (
          <button onClick={() => onOpen(prev.slug)} className="group/nav flex-1 rounded-lg border border-line bg-bg2 px-4 py-3 text-left transition hover:border-teal/40">
            <div className="text-[11px] text-inkfaint">← Previous</div>
            <div className="mt-0.5 text-[13px] text-teal transition group-hover/nav:text-ink">{prev.title}</div>
          </button>
        ) : <span className="flex-1" />}
        {next ? (
          <button onClick={() => onOpen(next.slug)} className="group/nav flex-1 rounded-lg border border-line bg-bg2 px-4 py-3 text-right transition hover:border-teal/40">
            <div className="text-[11px] text-inkfaint">Next →</div>
            <div className="mt-0.5 text-[13px] text-teal transition group-hover/nav:text-ink">{next.title}</div>
          </button>
        ) : <span className="flex-1" />}
      </nav>
    </article>
  );
}
