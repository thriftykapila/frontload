import { useEffect, useMemo, useState } from 'react';
import { useRovingTabs } from '../../lib/a11y.js';
import { lessons, tutorialParts, lessonBySlug, adjacentLessons, lessonCount } from '../../data/lessons.js';
import { highlight } from '../../lib/highlight.js';
import RunnableExample from './RunnableExample.jsx';
import { ReactQuestionsIndex, ReactQuestionReader } from './ReactQuestions.jsx';
import { ReactLessonsIndex, ReactLessonReader } from './ReactLessons.jsx';
import { AiQuestionsIndex, AiQuestionReader } from './AiQuestions.jsx';
import { AiLessonsIndex, AiLessonReader } from './AiLessons.jsx';
import { JsQuestionsIndex, JsQuestionReader } from './JsQuestions.jsx';
import { VIEW_ICON } from './viewIcons.jsx';
import ShareBar from '../ui/ShareBar.jsx';
import { ORIGIN } from '../../lib/seo.js';
import { pathFor } from '../../lib/router.js';

const MODE_LABEL = { coding: 'Coding drill', ui: 'UI build', css: 'CSS', debug: 'Debug', quiz: 'Quiz', output: 'Guess output' };

// "Tutorials" view: a JavaScript tab (this chaptered course) and a React tab
// (interview questions, theory later). Readers (one lesson / one React question)
// render on their own; index views carry the JavaScript|React tab bar. Lessons
// and authored React questions are also prerendered as standalone indexable pages.
export default function JsTutorial({ slug, reactSlug, reactLessonSlug, aiSlug, aiLessonSlug, jsSlug, tab = 'js', reactSection = 'lessons', aiSection = 'lessons', jsSection = 'lessons', onOpenLesson, onOpenReactQuestion, onOpenReactLesson, onOpenAiQuestion, onOpenAiLesson, onOpenJsQuestion, onChangeTab, onChangeReactSection, onChangeAiSection, onChangeJsSection, onPractice }) {
  const lesson = slug ? lessonBySlug(slug) : null;

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const base = 'Frontload';
    if (lesson) document.title = lesson.title + ' · JavaScript · Tutorials · ' + base;
    return () => { document.title = base; };
  }, [lesson]);

  // ── Readers (no tab bar; they have their own breadcrumb) ──
  if (tab === 'react' && reactSection === 'questions' && reactSlug) {
    return <ReactQuestionReader slug={reactSlug} onOpen={onOpenReactQuestion} onPractice={onPractice} />;
  }
  if (tab === 'react' && reactSection === 'lessons' && reactLessonSlug) {
    return <ReactLessonReader slug={reactLessonSlug} onOpen={onOpenReactLesson} onPractice={onPractice} />;
  }
  if (tab === 'ai' && aiSection === 'questions' && aiSlug) {
    return <AiQuestionReader slug={aiSlug} onOpen={onOpenAiQuestion} onPractice={onPractice} />;
  }
  if (tab === 'ai' && aiSection === 'lessons' && aiLessonSlug) {
    return <AiLessonReader slug={aiLessonSlug} onOpen={onOpenAiLesson} onPractice={onPractice} />;
  }
  if (tab === 'js' && jsSection === 'questions' && jsSlug) {
    return <JsQuestionReader slug={jsSlug} onOpen={onOpenJsQuestion} onPractice={onPractice} />;
  }
  if (slug && !lesson) {
    return (
      <div className="mx-auto max-w-reading px-4 py-16 text-center">
        <p className="text-inksoft">That lesson doesn’t exist.</p>
        <button onClick={() => onOpenLesson(null)} className="mt-3 text-sm text-amber hover:underline">← Back to the tutorial</button>
      </div>
    );
  }
  if (lesson) return <LessonReader lesson={lesson} onOpenLesson={onOpenLesson} onPractice={onPractice} />;

  // ── Index views with the Tutorials tab bar ──
  return (
    <div>
      <div className="mx-auto max-w-wide px-4 pt-8 sm:px-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-inkfaint">Tutorials</p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-full border border-line bg-bg2 p-1">
            {[['js', 'JavaScript'], ['react', 'React'], ['ai', 'AI Frontend']].map(([id, label]) => (
              <button
                key={id}
                onClick={() => onChangeTab && onChangeTab(id)}
                aria-current={tab === id ? 'page' : undefined}
                className={'rounded-full px-5 py-1.5 text-sm font-medium transition ' + (tab === id ? 'bg-amber text-bg' : 'text-inksoft hover:text-ink')}
              >
                {label}
              </button>
            ))}
          </div>
          {tab === 'react' && (
            <div className="inline-flex shrink-0 rounded-lg border border-line bg-bg2 p-0.5">
              {[['lessons', 'Lessons'], ['questions', 'Interview questions']].map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => onChangeReactSection && onChangeReactSection(id)}
                  aria-current={reactSection === id ? 'page' : undefined}
                  className={'rounded-md px-3 py-1 text-[12px] font-medium transition ' + (reactSection === id ? 'bg-violet/15 text-violet ring-1 ring-inset ring-violet/40' : 'text-inksoft hover:text-ink')}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          {tab === 'ai' && (
            <div className="inline-flex shrink-0 rounded-lg border border-line bg-bg2 p-0.5">
              {[['lessons', 'Lessons'], ['questions', 'Interview questions']].map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => onChangeAiSection && onChangeAiSection(id)}
                  aria-current={aiSection === id ? 'page' : undefined}
                  className={'rounded-md px-3 py-1 text-[12px] font-medium transition ' + (aiSection === id ? 'bg-teal/15 text-teal ring-1 ring-inset ring-teal/40' : 'text-inksoft hover:text-ink')}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          {tab === 'js' && (
            <div className="inline-flex shrink-0 rounded-lg border border-line bg-bg2 p-0.5">
              {[['lessons', 'Lessons'], ['questions', 'Interview questions']].map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => onChangeJsSection && onChangeJsSection(id)}
                  aria-current={jsSection === id ? 'page' : undefined}
                  className={'rounded-md px-3 py-1 text-[12px] font-medium transition ' + (jsSection === id ? 'bg-amber/15 text-amber ring-1 ring-inset ring-amber/40' : 'text-inksoft hover:text-ink')}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      {tab === 'react'
        ? (
          <div className="mx-auto max-w-wide px-4 pb-14 pt-6 sm:px-6">
            {reactSection === 'questions'
              ? <ReactQuestionsIndex onOpen={onOpenReactQuestion} />
              : <ReactLessonsIndex onOpen={onOpenReactLesson} />}
          </div>
        )
        : tab === 'ai'
        ? (
          <div className="mx-auto max-w-wide px-4 pb-14 pt-6 sm:px-6">
            {aiSection === 'questions'
              ? <AiQuestionsIndex onOpen={onOpenAiQuestion} />
              : <AiLessonsIndex onOpen={onOpenAiLesson} />}
          </div>
        )
        : tab === 'js' && jsSection === 'questions'
        ? (
          <div className="mx-auto max-w-wide px-4 pb-14 pt-6 sm:px-6">
            <JsQuestionsIndex onOpen={onOpenJsQuestion} />
          </div>
        )
        : <TableOfContents onOpenLesson={onOpenLesson} />}
    </div>
  );
}

// ── TOC helpers (shared by the three views) ──
const flattenLessons = (part) => part.chapters.flatMap((c) => c.lessons);
const partLessonCount = (part) => part.chapters.reduce((n, c) => n + c.lessons.length, 0);
const isRunnable = (l) => l.blocks.some((b) => b.t === 'code' && b.run);
// Full literal class strings so Tailwind's scanner keeps them (no dynamic interpolation).
const ACCENT_TEXT = ['text-amber', 'text-teal', 'text-violet', 'text-green', 'text-rose'];
const ACCENT_BG = ['bg-amber', 'bg-teal', 'bg-violet', 'bg-green', 'bg-rose'];
const ACCENT_BORDER = ['border-amber', 'border-teal', 'border-violet', 'border-green', 'border-rose'];
const aT = (i) => ACCENT_TEXT[i % 5];
const aB = (i) => ACCENT_BG[i % 5];
const aBd = (i) => ACCENT_BORDER[i % 5];

const VIEWS = [
  { id: 'cards', label: 'Cards' },
  { id: 'split', label: 'Split' },
  { id: 'ledger', label: 'Ledger' },
];

export function TableOfContents({ onOpenLesson, embedded }) {
  const [view, setView] = useState(() => {
    try { return localStorage.getItem('ffm:toc-view') || 'cards'; } catch { return 'cards'; }
  });
  const pick = (v) => { setView(v); try { localStorage.setItem('ffm:toc-view', v); } catch { /* ignore */ } };
  const tabs = useRovingTabs();

  const switcher = (
    <div ref={tabs.ref} onKeyDown={tabs.onKeyDown} className="inline-flex shrink-0 rounded-lg border border-line bg-bg2 p-1" role="tablist" aria-label="Table of contents layout">
      {VIEWS.map((v) => (
        <button
          key={v.id}
          role="tab"
          id={'toc-tab-' + v.id}
          aria-selected={view === v.id}
          aria-controls="toc-panel"
          tabIndex={view === v.id ? 0 : -1}
          onClick={() => pick(v.id)}
          className={'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition ' +
            (view === v.id ? 'bg-amber/10 text-amber ring-1 ring-inset ring-amber/40' : 'text-inksoft hover:text-ink')}
        >
          {VIEW_ICON[v.id]}{v.label}
        </button>
      ))}
    </div>
  );

  const views = (
    <div role="tabpanel" id="toc-panel" aria-labelledby={'toc-tab-' + view}>
      {view === 'cards' && <CardsView onOpenLesson={onOpenLesson} />}
      {view === 'split' && <SplitView onOpenLesson={onOpenLesson} />}
      {view === 'ledger' && <LedgerView onOpenLesson={onOpenLesson} />}
    </div>
  );

  if (embedded) {
    return (
      <div>
        <div className="mb-5 flex items-center justify-between gap-3">
          <p className="text-sm text-inksoft">{lessonCount} lessons — pick a layout:</p>
          {switcher}
        </div>
        {views}
        <button onClick={() => onOpenLesson(null)} className="mt-5 text-[12px] text-amber transition hover:underline">Open the full tutorial →</button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-wide px-4 pb-12 pt-6 sm:px-6">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <header className="min-w-0">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-amber">JavaScript · the full course</p>
          <h1 className="mt-2 font-display text-3xl text-ink sm:text-4xl">JavaScript, from the ground up</h1>
          <p className="mt-3 max-w-reading text-[15px] leading-relaxed text-inksoft">
            {lessonCount} focused lessons with runnable examples you can execute right on the page. Each topic is its own
            page, links out to related practice drills, and is written to be skimmed before an interview or read end to end.
          </p>
        </header>
        {switcher}
      </div>

      {views}

      <p className="mt-10 max-w-reading text-[12px] leading-relaxed text-inkfaint">
        Every lesson is standard language and web-platform behaviour explained in our own words, cross-checked against
        MDN; all prose and runnable examples are original.
      </p>
    </div>
  );
}

// Option 1 — browsable lesson cards with a blurb, est time and a Run badge.
function CardsView({ onOpenLesson }) {
  return (
    <div>
      {tutorialParts.map((part, pi) => (
        <section key={part.part} className="mb-8">
          <div className="mb-3.5 flex items-center gap-3">
            <span className={'h-2 w-2 shrink-0 rounded-sm ' + aB(pi)} />
            <h2 className="font-display text-xl text-ink">{part.part}</h2>
            <span className="font-mono text-[11px] uppercase tracking-wider text-inkfaint">Part {pi + 1} · {partLessonCount(part)} lessons</span>
            <span className="h-px flex-1 bg-line" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {flattenLessons(part).map((l) => (
              <button
                key={l.slug}
                onClick={() => onOpenLesson(l.slug)}
                className="group flex flex-col gap-2 rounded-xl border border-line bg-bg2 p-3.5 text-left transition hover:border-amber/40"
              >
                <span className="text-[14px] font-medium leading-snug text-ink transition group-hover:text-amber">{l.title}</span>
                <span className="line-clamp-2 text-[12.5px] leading-relaxed text-inksoft">{l.summary}</span>
                <span className="mt-0.5 flex items-center gap-2.5">
                  {l.est ? <span className="font-mono text-[11px] text-inkfaint">{l.est} min</span> : null}
                  {isRunnable(l) ? <span className="rounded-md bg-teal/10 px-1.5 py-0.5 font-mono text-[11px] text-teal">Run</span> : null}
                </span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

// Option 3 — docs-style two pane: parts on the left, the active part's lessons
// with descriptions on the right. The left rail becomes a select on mobile.
function SplitView({ onOpenLesson }) {
  const [pi, setPi] = useState(0);
  const part = tutorialParts[pi];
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
            {tutorialParts.map((p, i) => <option key={p.part} value={i}>{p.part} ({partLessonCount(p)})</option>)}
          </select>
        </div>
        <nav className="hidden w-52 shrink-0 border-r border-line py-3 sm:block">
          <p className="px-4 pb-2 font-mono text-[11px] uppercase tracking-[0.12em] text-inkfaint">{tutorialParts.length} parts</p>
          <ul>
            {tutorialParts.map((p, i) => (
              <li key={p.part}>
                <button
                  onClick={() => setPi(i)}
                  aria-current={i === pi}
                  className={'flex w-full items-center justify-between py-2 pr-4 text-left text-[13.5px] transition ' +
                    (i === pi ? 'border-l-2 ' + aBd(i) + ' pl-[14px] font-medium ' + aT(i) : 'pl-4 text-inksoft hover:text-ink')}
                >
                  <span className="truncate">{p.part}</span>
                  <span className="ml-2 font-mono text-[11px] text-inkfaint">{partLessonCount(p)}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0 flex-1 p-5">
          <h2 className="font-display text-2xl text-ink">{part.part}</h2>
          <p className="mb-4 mt-0.5 font-mono text-[11px] uppercase tracking-wider text-inkfaint">Part {pi + 1} · {partLessonCount(part)} lessons</p>
          <div className="flex flex-col gap-4">
            {part.chapters.map((chap) => (
              <div key={chap.chapter}>
                {part.chapters.length > 1 ? (
                  <p className="mb-1.5 font-mono text-[11px] uppercase tracking-wider text-inkfaint/80">{chap.chapter}</p>
                ) : null}
                <div className="flex flex-col gap-3">
                  {chap.lessons.map((l) => (
                    <button key={l.slug} onClick={() => onOpenLesson(l.slug)} className="group text-left">
                      <span className="flex items-center gap-2">
                        <span className="text-[14px] font-medium text-ink transition group-hover:text-amber">{l.title}</span>
                        {isRunnable(l) ? <span className="rounded-md bg-teal/10 px-1.5 py-0.5 font-mono text-[11px] text-teal">Run</span> : null}
                      </span>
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

// Option 5 — field-manual ledger: a working search + runnable filter over a
// tight two-column list grouped by part, with an accent tick for runnable lessons.
function LedgerView({ onOpenLesson }) {
  const [q, setQ] = useState('');
  const [runnableOnly, setRunnableOnly] = useState(false);
  const nq = q.trim().toLowerCase();
  const groups = tutorialParts
    .map((part, pi) => ({
      part,
      pi,
      ls: flattenLessons(part).filter((l) =>
        (!runnableOnly || isRunnable(l)) &&
        (!nq || l.title.toLowerCase().includes(nq) || (l.summary || '').toLowerCase().includes(nq))
      ),
    }))
    .filter((g) => g.ls.length);
  const chip = (active) =>
    'rounded-md px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider transition ' +
    (active ? 'bg-amber/10 text-amber ring-1 ring-inset ring-amber/40' : 'border border-line bg-bg2 text-inksoft hover:text-ink');

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-2.5">
        <div className="flex min-w-[180px] flex-1 items-center gap-2 rounded-lg border border-line bg-bg2 px-3 py-2">
          <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-inkfaint" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3-3" /></svg>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={'Search ' + lessonCount + ' lessons…'}
            className="w-full bg-transparent text-[13px] text-ink placeholder:text-inkfaint focus:outline-none"
            aria-label="Search lessons"
          />
        </div>
        <button onClick={() => setRunnableOnly(false)} className={chip(!runnableOnly)}>All</button>
        <button onClick={() => setRunnableOnly(true)} className={chip(runnableOnly)}>Runnable</button>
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
                <button
                  key={l.slug}
                  onClick={() => onOpenLesson(l.slug)}
                  className="group flex items-baseline justify-between gap-3 border-b border-dotted border-line py-1.5 text-left"
                >
                  <span className="flex items-baseline gap-2.5">
                    <span className={'mt-0.5 h-3 w-[3px] shrink-0 ' + (isRunnable(l) ? 'bg-teal' : 'bg-line')} />
                    <span className="text-[13.5px] text-ink transition group-hover:text-amber">{l.title}</span>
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

function LessonReader({ lesson, onOpenLesson, onPractice }) {
  const { prev, next } = useMemo(() => adjacentLessons(lesson.slug), [lesson.slug]);

  return (
    <article className="mx-auto max-w-reading px-4 py-8 sm:px-6">
      <nav aria-label="Breadcrumb" className="mb-4 text-[12px] text-inkfaint">
        <button onClick={() => onOpenLesson(null)} className="hover:text-inksoft">JavaScript</button>
        <span className="px-1.5">›</span>
        <span className="text-inksoft">{lesson.part}</span>
      </nav>

      <header className="mb-6">
        <h1 className="font-display text-3xl text-ink">{lesson.title}</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-inksoft">{lesson.summary}</p>
        <p className="mt-2 font-mono text-[11px] text-inkfaint">~{lesson.est} min · {lesson.chapter}</p>
      </header>

      <div className="lesson-body">
        {lesson.blocks.map((b, i) => <Block key={i} b={b} onPractice={onPractice} />)}
      </div>

      <div className="mt-8">
        <ShareBar url={ORIGIN + pathFor({ type: 'lesson', slug: lesson.slug })} title={lesson.title} summary={lesson.summary}
          label={'Share this lesson'} description={'Found this useful? Share it with someone learning JavaScript.'} />
      </div>

      <nav className="mt-10 flex items-stretch justify-between gap-3 border-t border-line pt-5">
        {prev ? (
          <button onClick={() => onOpenLesson(prev.slug)} className="group/nav flex-1 rounded-lg border border-line bg-bg2 px-4 py-3 text-left transition hover:border-amber/40">
            <div className="text-[11px] text-inkfaint">← Previous</div>
            <div className="mt-0.5 text-[13px] text-teal transition group-hover/nav:text-amber">{prev.title}</div>
          </button>
        ) : <span className="flex-1" />}
        {next ? (
          <button onClick={() => onOpenLesson(next.slug)} className="group/nav flex-1 rounded-lg border border-line bg-bg2 px-4 py-3 text-right transition hover:border-amber/40">
            <div className="text-[11px] text-inkfaint">Next →</div>
            <div className="mt-0.5 text-[13px] text-teal transition group-hover/nav:text-amber">{next.title}</div>
          </button>
        ) : <span className="flex-1" />}
      </nav>
    </article>
  );
}

function Block({ b, onPractice }) {
  if (b.t === 'p') return <p className="my-3 text-[15px] leading-[1.7] text-inksoft" dangerouslySetInnerHTML={{ __html: b.v }} />;
  if (b.t === 'h') return <h2 className="mb-2 mt-7 font-display text-xl text-ink">{b.v}</h2>;
  if (b.t === 'ul') return <ul className="my-3 list-disc space-y-1.5 pl-5 text-[15px] leading-[1.6] text-inksoft">{b.v.map((x, i) => <li key={i} dangerouslySetInnerHTML={{ __html: x }} />)}</ul>;
  if (b.t === 'ol') return <ol className="my-3 list-decimal space-y-1.5 pl-5 text-[15px] leading-[1.6] text-inksoft">{b.v.map((x, i) => <li key={i} dangerouslySetInnerHTML={{ __html: x }} />)}</ol>;
  if (b.t === 'code' && b.run) return <RunnableExample code={b.v} caption={b.caption} />;
  if (b.t === 'code') {
    return (
      <pre className="scroll-thin my-4 overflow-auto rounded-lg border border-line bg-codebg px-3 py-2.5 font-mono text-[12.5px] leading-6">
        <code dangerouslySetInnerHTML={{ __html: highlight(b.v, 'javascript') || b.v }} />
      </pre>
    );
  }
  if (b.t === 'note') return <Callout tone="teal" label="Note">{b.v}</Callout>;
  if (b.t === 'warn') return <Callout tone="amber" label="Gotcha">{b.v}</Callout>;
  if (b.t === 'diagram') return <figure className="my-5 overflow-x-auto rounded-xl border border-line bg-bg2 p-4" dangerouslySetInnerHTML={{ __html: b.v }} />;
  if (b.t === 'practice') {
    return (
      <div className="my-5 rounded-lg border border-amber/30 bg-amber/[0.05] p-4">
        <div className="mb-2 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wide text-amber">
          <span aria-hidden="true">▶</span> Practice questions
        </div>
        <ul className="space-y-1.5">
          {b.v.map((p, i) => (
            <li key={i}>
              <button
                onClick={() => onPractice && onPractice(p.mode, p.id)}
                className="group/pr flex w-full items-baseline gap-2 text-left text-[14px] text-teal transition hover:text-amber"
              >
                <span className="font-mono text-[10px] text-inkfaint">{MODE_LABEL[p.mode] || p.mode}</span>
                <span className="underline-offset-2 group-hover/pr:underline">{p.label}</span>
                <span aria-hidden="true" className="text-inkfaint transition group-hover/pr:text-amber">→</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }
  return null;
}

function Callout({ tone, label, children }) {
  const ring = tone === 'amber' ? 'border-amber/40 bg-amber/[0.06]' : 'border-teal/40 bg-teal/[0.06]';
  const text = tone === 'amber' ? 'text-amber' : 'text-teal';
  return (
    <div className={'my-4 rounded-lg border-l-2 px-4 py-3 ' + ring}>
      <div className={'mb-1 text-[11px] font-semibold uppercase tracking-wide ' + text}>{label}</div>
      <p className="text-[14px] leading-relaxed text-inksoft" dangerouslySetInnerHTML={{ __html: children }} />
    </div>
  );
}
