import { useEffect, useState } from 'react';
import { useRovingTabs } from '../../lib/a11y.js';
import { ReactBlock } from './ReactQuestions.jsx';
import { VIEW_ICON } from './viewIcons.jsx';
import ShareBar from '../ui/ShareBar.jsx';
import { ORIGIN } from '../../lib/seo.js';
import { pathFor } from '../../lib/router.js';
import {
  aiThemesWithQuestions, aiQuestionBySlug, adjacentAiQuestions,
  aiQuestionCount, isAiAuthored,
} from '../../data/aiQuestions.js';

// AI Frontend interview questions — same reader/block vocab and cards/split/
// ledger layouts as the React track, grouped by theme.

const ACCENT_TEXT = ['text-teal', 'text-violet', 'text-amber', 'text-green', 'text-rose'];
const ACCENT_BG = ['bg-teal', 'bg-violet', 'bg-amber', 'bg-green', 'bg-rose'];
const ACCENT_BORDER = ['border-teal', 'border-violet', 'border-amber', 'border-green', 'border-rose'];
const aT = (i) => ACCENT_TEXT[i % 5];
const aB = (i) => ACCENT_BG[i % 5];
const aBd = (i) => ACCENT_BORDER[i % 5];

const VIEWS = [
  { id: 'cards', label: 'Cards' },
  { id: 'split', label: 'Split' },
  { id: 'ledger', label: 'Ledger' },
];

export function AiQuestionsIndex({ onOpen }) {
  const themes = aiThemesWithQuestions();
  const [view, setView] = useState(() => {
    try { return localStorage.getItem('ffm:ai-q-view') || 'cards'; } catch { return 'cards'; }
  });
  const pick = (v) => { setView(v); try { localStorage.setItem('ffm:ai-q-view', v); } catch { /* ignore */ } };
  const tabs = useRovingTabs();

  const switcher = (
    <div ref={tabs.ref} onKeyDown={tabs.onKeyDown} className="inline-flex shrink-0 rounded-lg border border-line bg-bg2 p-1" role="tablist" aria-label="Question list layout">
      {VIEWS.map((v) => (
        <button
          key={v.id}
          role="tab"
          id={'aq-tab-' + v.id}
          aria-selected={view === v.id}
          aria-controls="aq-panel"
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
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal">AI Frontend · interview questions</p>
          <h1 className="mt-2 font-display text-3xl text-ink sm:text-4xl">AI Frontend interview questions</h1>
          <p className="mt-3 max-w-reading text-[15px] leading-relaxed text-inksoft">
            The questions teams ask when hiring engineers to build AI-powered products — streaming, tool calling,
            agentic flows, conversation state and architecture — each answered in depth. All {aiQuestionCount} are live,
            grouped by theme.
          </p>
        </header>
        {switcher}
      </div>

      <div role="tabpanel" id="aq-panel" aria-labelledby={'aq-tab-' + view}>
        {view === 'cards' && <QCardsView themes={themes} onOpen={onOpen} />}
        {view === 'split' && <QSplitView themes={themes} onOpen={onOpen} />}
        {view === 'ledger' && <QLedgerView themes={themes} onOpen={onOpen} />}
      </div>

      <p className="mt-10 max-w-reading text-[12px] leading-relaxed text-inkfaint">
        Every answer here is original — written in our own words. API examples default to the Claude Messages API with
        equivalents noted; the front-end patterns are provider-agnostic.
      </p>
    </div>
  );
}

function QCardsView({ themes, onOpen }) {
  return (
    <div>
      {themes.map((t, ti) => {
        const live = t.questions.filter(isAiAuthored);
        if (!live.length) return null;
        return (
          <section key={t.id} className="mb-8">
            <div className="mb-3.5 flex items-center gap-3">
              <span className={'h-2 w-2 shrink-0 rounded-sm ' + aB(ti)} />
              <h2 className="font-display text-xl text-ink">{t.title}</h2>
              <span className="font-mono text-[11px] uppercase tracking-wider text-inkfaint">{live.length} {live.length === 1 ? 'question' : 'questions'}</span>
              <span className="h-px flex-1 bg-line" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {live.map((q) => (
                <button key={q.slug} onClick={() => onOpen(q.slug)} className="group flex flex-col gap-2 rounded-xl border border-line bg-bg2 p-3.5 text-left transition hover:border-teal/40">
                  <span className="text-[14px] font-medium leading-snug text-ink transition group-hover:text-teal">{q.title}</span>
                  <span className="line-clamp-2 text-[12.5px] leading-relaxed text-inksoft">{q.tagline}</span>
                  {q.est ? <span className="mt-0.5 font-mono text-[11px] text-inkfaint">{q.est} min</span> : null}
                </button>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function QSplitView({ themes, onOpen }) {
  const [ti, setTi] = useState(0);
  const theme = themes[ti];
  const live = theme.questions.filter(isAiAuthored);
  return (
    <div className="overflow-hidden rounded-xl border border-line">
      <div className="flex flex-col sm:flex-row">
        <div className="border-b border-line p-3 sm:hidden">
          <select value={ti} onChange={(e) => setTi(Number(e.target.value))} className="w-full rounded-md border border-line bg-bg2 px-3 py-2 text-sm text-ink" aria-label="Choose a theme">
            {themes.map((t, i) => <option key={t.id} value={i}>{t.title} ({t.questions.filter(isAiAuthored).length})</option>)}
          </select>
        </div>
        <nav className="hidden w-56 shrink-0 border-r border-line py-3 sm:block">
          <p className="px-4 pb-2 font-mono text-[11px] uppercase tracking-[0.12em] text-inkfaint">{themes.length} themes</p>
          <ul>
            {themes.map((t, i) => (
              <li key={t.id}>
                <button
                  onClick={() => setTi(i)}
                  aria-current={i === ti}
                  className={'flex w-full items-center justify-between py-2 pr-4 text-left text-[13.5px] transition ' +
                    (i === ti ? 'border-l-2 ' + aBd(i) + ' pl-[14px] font-medium ' + aT(i) : 'pl-4 text-inksoft hover:text-ink')}
                >
                  <span className="truncate">{t.title}</span>
                  <span className="ml-2 font-mono text-[11px] text-inkfaint">{t.questions.filter(isAiAuthored).length}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0 flex-1 p-5">
          <h2 className="font-display text-2xl text-ink">{theme.title}</h2>
          <p className="mb-4 mt-0.5 max-w-reading text-[13px] leading-relaxed text-inkfaint">{theme.blurb}</p>
          <div className="flex flex-col gap-3">
            {live.map((q) => (
              <button key={q.slug} onClick={() => onOpen(q.slug)} className="group text-left">
                <span className="text-[14px] font-medium text-ink transition group-hover:text-teal">{q.title}</span>
                <span className="mt-0.5 block text-[12.5px] leading-relaxed text-inksoft">{q.tagline}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function QLedgerView({ themes, onOpen }) {
  const [q, setQ] = useState('');
  const nq = q.trim().toLowerCase();
  const groups = themes
    .map((t, ti) => ({
      t,
      ti,
      qs: t.questions.filter(isAiAuthored).filter((x) => !nq || x.title.toLowerCase().includes(nq) || (x.tagline || '').toLowerCase().includes(nq)),
    }))
    .filter((g) => g.qs.length);

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-2.5">
        <div className="flex min-w-[180px] flex-1 items-center gap-2 rounded-lg border border-line bg-bg2 px-3 py-2">
          <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-inkfaint" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3-3" /></svg>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={'Search ' + aiQuestionCount + ' questions…'} className="w-full bg-transparent text-[13px] text-ink placeholder:text-inkfaint focus:outline-none" aria-label="Search AI Frontend questions" />
        </div>
      </div>
      {groups.length === 0 ? (
        <p className="text-sm text-inksoft">No questions match “{q}”.</p>
      ) : (
        groups.map(({ t, ti, qs }) => (
          <section key={t.id} className="mb-5">
            <div className="mb-2 flex items-center gap-3">
              <span className={'font-mono text-[11px] uppercase tracking-[0.12em] ' + aT(ti)}>{t.title}</span>
              <span className="h-px flex-1 bg-line" />
            </div>
            <div className="grid gap-x-7 sm:grid-cols-2">
              {qs.map((x) => (
                <button key={x.slug} onClick={() => onOpen(x.slug)} className="group flex items-baseline justify-between gap-3 border-b border-dotted border-line py-1.5 text-left">
                  <span className="flex items-baseline gap-2.5">
                    <span className={'mt-0.5 h-3 w-[3px] shrink-0 ' + aB(ti)} />
                    <span className="text-[13.5px] text-ink transition group-hover:text-teal">{x.title}</span>
                  </span>
                  {x.est ? <span className="shrink-0 font-mono text-[11px] text-inkfaint">{x.est}m</span> : null}
                </button>
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}

export function AiQuestionReader({ slug, onOpen, onPractice }) {
  const q = aiQuestionBySlug[slug];
  useEffect(() => {
    if (!q) return;
    const base = document.title;
    document.title = q.title + ' · AI Frontend questions · Tutorials · Frontload';
    return () => { document.title = base; };
  }, [q]);

  if (!q || !isAiAuthored(q)) {
    return (
      <div className="mx-auto max-w-reading px-4 py-12 text-center sm:px-6">
        <p className="text-inksoft">This question is being written.</p>
        <button onClick={() => onOpen(null)} className="mt-4 text-sm text-teal hover:underline">← Back to AI Frontend questions</button>
      </div>
    );
  }

  const { prev, next } = adjacentAiQuestions(slug);
  return (
    <article className="mx-auto max-w-reading px-4 py-8 sm:px-6">
      <nav className="mb-4 flex items-center gap-1.5 font-mono text-[11px] text-inkfaint">
        <button onClick={() => onOpen(null)} className="hover:text-inksoft">AI Frontend questions</button>
        <span>›</span><span className="text-inksoft">{q.title}</span>
      </nav>
      <h1 className="mt-1 font-display text-3xl leading-tight text-ink">{q.title}</h1>
      <p className="mt-2 text-[15px] italic leading-relaxed text-inkfaint">{q.tagline}</p>

      <div className="mt-6">
        {q.blocks.map((b, i) => <ReactBlock key={i} b={b} onPractice={onPractice} />)}
      </div>

      <div className="mt-8">
        <ShareBar url={ORIGIN + pathFor({ type: 'aiq', slug: q.slug })} title={q.title} summary={q.tagline}
          label={'Share this question'} description={'Found this useful? Share it with someone prepping for AI frontend interviews.'} />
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
