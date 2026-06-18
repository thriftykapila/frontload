import { useEffect, useState } from 'react';
import { useRovingTabs } from '../../lib/a11y.js';
import ShareBar from '../ui/ShareBar.jsx';
import { ORIGIN } from '../../lib/seo.js';
import { pathFor } from '../../lib/router.js';
import RunnableExample from './RunnableExample.jsx';
import ReactDemo from './ReactDemos.jsx';
import { VIEW_ICON } from './viewIcons.jsx';
import {
  reactThemesWithQuestions, reactQuestionBySlug, adjacentReactQuestions,
  authoredReactCount, reactQuestionCount, isAuthored,
} from '../../data/reactQuestions.js';

const html = (s) => ({ __html: s });

const MODE_LABEL = { coding: 'Coding drill', ui: 'UI build', css: 'CSS', debug: 'Debug', quiz: 'Quiz', output: 'Guess output' };

function Callout({ tone, label, children }) {
  const tones = {
    note: 'border-l-teal bg-teal/[0.06]',
    warn: 'border-l-amber bg-amber/[0.06]',
  };
  return (
    <div className={'my-4 rounded-r-lg border-l-2 px-4 py-3 ' + (tones[tone] || tones.note)}>
      <span className={'font-mono text-[10px] uppercase tracking-wider ' + (tone === 'warn' ? 'text-amber' : 'text-teal')}>{label}</span>
      <div className="mt-1 text-[14px] leading-relaxed text-inksoft" dangerouslySetInnerHTML={html(children)} />
    </div>
  );
}

export function ReactBlock({ b, onPractice }) {
  switch (b.t) {
    case 'p':
      return <p className="my-3.5 text-[15px] leading-relaxed text-inksoft" dangerouslySetInnerHTML={html(b.v)} />;
    case 'h':
      return <h2 className="mt-8 mb-2 font-display text-xl text-ink">{b.v}</h2>;
    case 'ul':
      return <ul className="my-3 list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed text-inksoft">{b.v.map((x, i) => <li key={i} dangerouslySetInnerHTML={html(x)} />)}</ul>;
    case 'ol':
      return <ol className="my-3 list-decimal space-y-1.5 pl-5 text-[15px] leading-relaxed text-inksoft">{b.v.map((x, i) => <li key={i} dangerouslySetInnerHTML={html(x)} />)}</ol>;
    case 'note':
      return <Callout tone="note" label="Note">{b.v}</Callout>;
    case 'warn':
      return <Callout tone="warn" label="Gotcha">{b.v}</Callout>;
    case 'code':
      return b.run
        ? <div className="my-4"><RunnableExample code={b.v} caption={b.caption} /></div>
        : (
          <figure className="my-4">
            <pre className="overflow-x-auto rounded-xl border border-line bg-codebg p-4 font-mono text-[12.5px] leading-relaxed text-inksoft"><code>{b.v}</code></pre>
            {b.caption && <figcaption className="mt-1.5 text-[12px] text-inkfaint">{b.caption}</figcaption>}
          </figure>
        );
    case 'demo':
      return (
        <figure className="my-5">
          <ReactDemo id={b.id} />
          {b.caption && <figcaption className="mt-2 text-[12px] leading-relaxed text-inkfaint">{b.caption}</figcaption>}
        </figure>
      );
    case 'diagram':
      return (
        <figure className="my-5 overflow-hidden rounded-xl border border-line bg-bg2 p-4">
          <div dangerouslySetInnerHTML={html(b.v)} />
          {b.caption && <figcaption className="mt-2 text-center text-[12px] text-inkfaint">{b.caption}</figcaption>}
        </figure>
      );
    case 'practice':
      return (
        <div className="my-5 rounded-lg border border-amber/30 bg-amber/[0.05] p-4">
          <div className="mb-2 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wide text-amber">
            <span aria-hidden="true">▶</span> Practice this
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
    default:
      return null;
  }
}

// ── Questions index view helpers (Tailwind-safe literal class strings) ──
const QACCENT_TEXT = ['text-amber', 'text-teal', 'text-violet', 'text-green', 'text-rose'];
const QACCENT_BG = ['bg-amber', 'bg-teal', 'bg-violet', 'bg-green', 'bg-rose'];
const QACCENT_BORDER = ['border-amber', 'border-teal', 'border-violet', 'border-green', 'border-rose'];
const qT = (i) => QACCENT_TEXT[i % 5];
const qB = (i) => QACCENT_BG[i % 5];
const qBd = (i) => QACCENT_BORDER[i % 5];
const qHasDemo = (q) => Array.isArray(q.blocks) && q.blocks.some((b) => b.t === 'demo');
const qLive = (t) => t.questions.filter(isAuthored).length;
const Q_VIEWS = [
  { id: 'cards', label: 'Cards' },
  { id: 'split', label: 'Split' },
  { id: 'ledger', label: 'Ledger' },
];

export function ReactQuestionsIndex({ onOpen }) {
  const themes = reactThemesWithQuestions();
  const [view, setView] = useState(() => {
    try { return localStorage.getItem('ffm:react-q-view') || 'cards'; } catch { return 'cards'; }
  });
  const pick = (v) => { setView(v); try { localStorage.setItem('ffm:react-q-view', v); } catch { /* ignore */ } };
  const tabs = useRovingTabs();

  const switcher = (
    <div ref={tabs.ref} onKeyDown={tabs.onKeyDown} className="inline-flex shrink-0 rounded-lg border border-line bg-bg2 p-1" role="tablist" aria-label="Question list layout">
      {Q_VIEWS.map((v) => (
        <button
          key={v.id}
          role="tab"
          id={'rq-tab-' + v.id}
          aria-selected={view === v.id}
          aria-controls="rq-panel"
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
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-violet">React · interview questions</p>
          <h1 className="mt-2 font-display text-3xl text-ink sm:text-4xl">React interview questions</h1>
          <p className="mt-3 max-w-reading text-[15px] leading-relaxed text-inksoft">
            The questions senior front-end interviews actually ask about React — each answered in depth, with diagrams and
            interactive demos you can poke at. All {reactQuestionCount} are live, grouped by theme.
          </p>
        </header>
        {switcher}
      </div>

      <div role="tabpanel" id="rq-panel" aria-labelledby={'rq-tab-' + view}>
        {view === 'cards' && <QCardsView themes={themes} onOpen={onOpen} />}
        {view === 'split' && <QSplitView themes={themes} onOpen={onOpen} />}
        {view === 'ledger' && <QLedgerView themes={themes} onOpen={onOpen} />}
      </div>

      <p className="mt-10 max-w-reading text-[12px] leading-relaxed text-inkfaint">
        Every answer, diagram and demo here is original — written in our own words and cross-checked against React's
        documented behaviour. Nothing is reproduced from other sources.
      </p>
    </div>
  );
}

// Cards — one card per question, grouped by theme, with a Demo badge.
function QCardsView({ themes, onOpen }) {
  return (
    <div>
      {themes.map((theme, ti) => (
        <section key={theme.id} className="mb-8">
          <div className="mb-3.5 flex items-center gap-3">
            <span className={'h-2 w-2 shrink-0 rounded-sm ' + qB(ti)} />
            <h2 className="font-display text-xl text-ink">{theme.title}</h2>
            <span className="font-mono text-[11px] uppercase tracking-wider text-inkfaint">{qLive(theme)}/{theme.questions.length}</span>
            <span className="h-px flex-1 bg-line" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {theme.questions.map((q) => {
              const live = isAuthored(q);
              return (
                <button
                  key={q.slug}
                  disabled={!live}
                  onClick={() => live && onOpen(q.slug)}
                  className={'group flex flex-col gap-2 rounded-xl border p-3.5 text-left transition ' +
                    (live ? 'border-line bg-bg2 hover:border-violet/40' : 'cursor-default border-transparent bg-bg2/40 opacity-55')}
                >
                  <span className="flex items-baseline gap-2">
                    <span className="font-mono text-[11px] text-inkfaint">{String(q.num).padStart(2, '0')}</span>
                    <span className={'text-[14px] font-medium leading-snug ' + (live ? 'text-ink transition group-hover:text-violet' : 'text-inksoft')}>{q.title}</span>
                  </span>
                  <span className="line-clamp-2 text-[12.5px] leading-relaxed text-inksoft">{q.tagline}</span>
                  <span className="mt-0.5 flex items-center gap-2.5">
                    {live ? <span className="font-mono text-[11px] text-inkfaint">{q.est} min</span> : <span className="rounded bg-bg3 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wide text-inkfaint">Being written</span>}
                    {live && qHasDemo(q) ? <span className="rounded-md bg-teal/10 px-1.5 py-0.5 font-mono text-[11px] text-teal">Demo</span> : null}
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

// Split — themes in a left rail, the active theme's questions on the right.
function QSplitView({ themes, onOpen }) {
  const [ti, setTi] = useState(0);
  const theme = themes[ti];
  return (
    <div className="overflow-hidden rounded-xl border border-line">
      <div className="flex flex-col sm:flex-row">
        <div className="border-b border-line p-3 sm:hidden">
          <select
            value={ti}
            onChange={(e) => setTi(Number(e.target.value))}
            className="w-full rounded-md border border-line bg-bg2 px-3 py-2 text-sm text-ink"
            aria-label="Choose a theme"
          >
            {themes.map((t, i) => <option key={t.id} value={i}>{t.title} ({t.questions.length})</option>)}
          </select>
        </div>
        <nav className="hidden w-60 shrink-0 border-r border-line py-3 sm:block">
          <p className="px-4 pb-2 font-mono text-[11px] uppercase tracking-[0.12em] text-inkfaint">{themes.length} themes</p>
          <ul>
            {themes.map((t, i) => (
              <li key={t.id}>
                <button
                  onClick={() => setTi(i)}
                  aria-current={i === ti}
                  className={'flex w-full items-center justify-between gap-2 py-2 pr-4 text-left text-[13px] transition ' +
                    (i === ti ? 'border-l-2 ' + qBd(i) + ' pl-[14px] font-medium ' + qT(i) : 'pl-4 text-inksoft hover:text-ink')}
                >
                  <span className="min-w-0 truncate">{t.title}</span>
                  <span className="ml-1 shrink-0 font-mono text-[11px] text-inkfaint">{t.questions.length}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0 flex-1 p-5">
          <h2 className="font-display text-2xl text-ink">{theme.title}</h2>
          <p className="mb-4 mt-1 max-w-reading text-[13px] leading-relaxed text-inksoft">{theme.blurb}</p>
          <div className="flex flex-col gap-3">
            {theme.questions.map((q) => {
              const live = isAuthored(q);
              return (
                <button key={q.slug} disabled={!live} onClick={() => live && onOpen(q.slug)} className={'group text-left ' + (live ? '' : 'cursor-default opacity-55')}>
                  <span className="flex items-baseline gap-2">
                    <span className="font-mono text-[11px] text-inkfaint">{String(q.num).padStart(2, '0')}</span>
                    <span className={'text-[14px] font-medium ' + (live ? 'text-ink transition group-hover:text-violet' : 'text-inksoft')}>{q.title}</span>
                    {live && qHasDemo(q) ? <span className="rounded-md bg-teal/10 px-1.5 py-0.5 font-mono text-[11px] text-teal">Demo</span> : null}
                    {!live && <span className="rounded bg-bg3 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wide text-inkfaint">Soon</span>}
                  </span>
                  <span className="mt-0.5 block text-[12.5px] leading-relaxed text-inksoft">{q.tagline}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// Ledger — search + Demos filter over a two-column list grouped by theme.
function QLedgerView({ themes, onOpen }) {
  const [q, setQ] = useState('');
  const [demosOnly, setDemosOnly] = useState(false);
  const nq = q.trim().toLowerCase();
  const groups = themes
    .map((theme, ti) => ({
      theme,
      ti,
      qs: theme.questions.filter((x) =>
        isAuthored(x) &&
        (!demosOnly || qHasDemo(x)) &&
        (!nq || x.title.toLowerCase().includes(nq) || (x.tagline || '').toLowerCase().includes(nq))
      ),
    }))
    .filter((g) => g.qs.length);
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
            placeholder={'Search ' + authoredReactCount + ' questions…'}
            className="w-full bg-transparent text-[13px] text-ink placeholder:text-inkfaint focus:outline-none"
            aria-label="Search React questions"
          />
        </div>
        <button onClick={() => setDemosOnly(false)} className={chip(!demosOnly)}>All</button>
        <button onClick={() => setDemosOnly(true)} className={chip(demosOnly)}>Demos</button>
      </div>

      {groups.length === 0 ? (
        <p className="text-sm text-inksoft">No questions match “{q}”.</p>
      ) : (
        groups.map(({ theme, ti, qs }) => (
          <section key={theme.id} className="mb-5">
            <div className="mb-2 flex items-center gap-3">
              <span className={'font-mono text-[11px] uppercase tracking-[0.12em] ' + qT(ti)}>{theme.title}</span>
              <span className="h-px flex-1 bg-line" />
            </div>
            <div className="grid gap-x-7 sm:grid-cols-2">
              {qs.map((x) => (
                <button
                  key={x.slug}
                  onClick={() => onOpen(x.slug)}
                  className="group flex items-baseline justify-between gap-3 border-b border-dotted border-line py-1.5 text-left"
                >
                  <span className="flex items-baseline gap-2.5">
                    <span className={'mt-0.5 h-3 w-[3px] shrink-0 ' + (qHasDemo(x) ? 'bg-teal' : 'bg-line')} />
                    <span className="font-mono text-[11px] text-inkfaint">{String(x.num).padStart(2, '0')}</span>
                    <span className="text-[13.5px] text-ink transition group-hover:text-violet">{x.title}</span>
                  </span>
                  {x.est ? <span className="shrink-0 font-mono text-[11px] text-inkfaint">{x.est} min</span> : null}
                </button>
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}

export function ReactQuestionReader({ slug, onOpen, onPractice }) {
  const q = reactQuestionBySlug[slug];
  useEffect(() => {
    if (!q) return;
    const base = document.title;
    document.title = q.title + ' · React · Tutorials · Frontload';
    return () => { document.title = base; };
  }, [q]);

  if (!q || !isAuthored(q)) {
    return (
      <div className="mx-auto max-w-reading px-4 py-12 text-center sm:px-6">
        <p className="text-inksoft">This question is being written.</p>
        <button onClick={() => onOpen(null)} className="mt-4 text-sm text-violet hover:underline">← Back to React questions</button>
      </div>
    );
  }

  const { prev, next } = adjacentReactQuestions(slug);
  return (
    <article className="mx-auto max-w-reading px-4 py-8 sm:px-6">
      <nav className="mb-4 flex items-center gap-1.5 font-mono text-[11px] text-inkfaint">
        <button onClick={() => onOpen(null)} className="hover:text-inksoft">React questions</button>
        <span>›</span><span className="text-inksoft">Q{q.num}</span>
      </nav>
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-violet">{q.tags.join(' · ')}</p>
      <h1 className="mt-2 font-display text-3xl leading-tight text-ink">{q.title}</h1>
      <p className="mt-2 text-[15px] italic leading-relaxed text-inkfaint">{q.tagline}</p>

      <div className="mt-6">
        {q.blocks.map((b, i) => <ReactBlock key={i} b={b} onPractice={onPractice} />)}
      </div>

      <div className="mt-8">
        <ShareBar url={ORIGIN + pathFor({ type: 'reactq', slug: q.slug })} title={q.title} summary={q.tagline}
          label={'Share this question'} description={'Found this useful? Share it with someone prepping for React interviews.'} />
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
