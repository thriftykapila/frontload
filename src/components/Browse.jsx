import { useEffect, useMemo, useState } from 'react';
import SearchableSelect from './ui/SearchableSelect.jsx';
import { browseItems, FORMATS, DIFFICULTIES, allTopics } from '../data/browseIndex.js';
import { useProgress } from '../context/ProgressContext.jsx';
import { DIFF_PILL, FORMAT_DOT, statusOf } from '../lib/statusStyles.js';

// GreatFrontend-inspired (not copied) browse surface: one searchable, sortable,
// filterable list spanning every hands-on format, native to Frontload's field-
// manual identity (Fraunces display, mono labels, amber/teal on near-black).
// Selecting a question opens its mode workspace via goToPractice(mode, refId).

const SORTS = [
  ['relevance', 'Best match'],
  ['title', 'A → Z'],
  ['difficulty', 'Easiest first'],
  ['difficulty-desc', 'Hardest first'],
];
const DIFF_ORDER = { Easy: 0, Medium: 1, Hard: 2 };

export default function Browse({ goToPractice }) {
  const progress = useProgress();
  const practice = (progress && progress.practice) || {};

  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('relevance');
  const [formats, setFormats] = useState(() => new Set());
  const [diffs, setDiffs] = useState(() => new Set());
  const [topics, setTopics] = useState(() => new Set());
  const [topicSearch, setTopicSearch] = useState('');
  const [railOpen, setRailOpen] = useState(false); // mobile filter sheet

  useEffect(() => {
    if (!railOpen) return;
    const onKey = (e) => { if (e.key === 'Escape') setRailOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [railOpen]);

  const solvedKey = (it) => {
    const rec = practice[it.mode + ':' + it.refId];
    return rec && (rec.solves > 0);
  };

  const toggle = (setFn) => (val) =>
    setFn((prev) => {
      const next = new Set(prev);
      next.has(val) ? next.delete(val) : next.add(val);
      return next;
    });
  const toggleFormat = toggle(setFormats);
  const toggleDiff = toggle(setDiffs);
  const toggleTopic = toggle(setTopics);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = browseItems.filter((it) => {
      if (formats.size && !formats.has(it.format)) return false;
      if (diffs.size && !diffs.has(it.difficulty)) return false;
      if (topics.size && !it.topics.some((t) => topics.has(t))) return false;
      if (q && !it.search.includes(q)) return false;
      return true;
    });
    if (sort === 'title') list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    else if (sort === 'difficulty') list = [...list].sort((a, b) => DIFF_ORDER[a.difficulty] - DIFF_ORDER[b.difficulty]);
    else if (sort === 'difficulty-desc') list = [...list].sort((a, b) => DIFF_ORDER[b.difficulty] - DIFF_ORDER[a.difficulty]);
    return list;
  }, [query, sort, formats, diffs, topics]);

  const activeFilterCount = formats.size + diffs.size + topics.size;
  const clearAll = () => { setFormats(new Set()); setDiffs(new Set()); setTopics(new Set()); setQuery(''); };

  const shownTopics = useMemo(() => {
    const s = topicSearch.trim().toLowerCase();
    return allTopics.filter((t) => !s || t.name.toLowerCase().includes(s));
  }, [topicSearch]);

  const solvedCount = results.filter(solvedKey).length;

  const Rail = (
    <div className="space-y-6">
      <FilterGroup title="Difficulty">
        {DIFFICULTIES.map((d) => (
          <Check key={d} checked={diffs.has(d)} onChange={() => toggleDiff(d)} label={d} />
        ))}
      </FilterGroup>
      <FilterGroup title="Topic">
        <input
          value={topicSearch}
          onChange={(e) => setTopicSearch(e.target.value)}
          placeholder="Filter topics…"
          className="mb-2 w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm text-ink outline-none placeholder:text-inkfaint focus:border-amber/50"
        />
        <div className="scroll-thin max-h-64 space-y-0.5 overflow-auto pr-1">
          {shownTopics.map((t) => (
            <Check key={t.name} checked={topics.has(t.name)} onChange={() => toggleTopic(t.name)} label={t.name} count={t.count} />
          ))}
        </div>
      </FilterGroup>
    </div>
  );

  return (
    <div className="mx-auto max-w-wide px-4 py-6 lg:py-8">
      {/* header */}
      <div className="mb-6">
        <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.18em] text-teal">Practice library</div>
        <h1 className="font-display text-3xl font-semibold text-ink sm:text-4xl">Browse every question</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-inksoft">
          {browseItems.length} hands-on problems and concept questions across JavaScript, UI, CSS, debugging and React — each with tests, live criteria or a worked answer.
          Filter to what you want to drill, then jump straight into the workspace.
        </p>
      </div>

      {/* controls */}
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <svg aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-inkfaint" width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" /><path d="M20 20l-3-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search questions, topics…"
            aria-label="Search questions"
            className="w-full rounded-xl border border-line bg-bg2 py-2.5 pl-9 pr-3 text-sm text-ink outline-none placeholder:text-inkfaint focus:border-amber/50"
          />
        </div>
        <label className="flex shrink-0 items-center gap-2 text-sm text-inksoft">
          <span className="font-mono text-[11px] uppercase tracking-wide text-inkfaint">Sort</span>
          <SearchableSelect value={sort} onChange={setSort} options={SORTS.map(([v, l]) => ({ value: v, label: l }))} ariaLabel="Sort questions" className="min-w-[9rem]" buttonClassName="rounded-lg py-1.5 bg-bg2" />
        </label>
        <button
          onClick={() => setRailOpen(true)}
          className="flex items-center justify-center gap-2 rounded-xl border border-line bg-bg2 px-4 py-2.5 text-sm font-medium text-ink lg:hidden"
        >
          Filters{activeFilterCount > 0 && <span className="rounded-full bg-amber px-1.5 text-[11px] font-semibold text-bg">{activeFilterCount}</span>}
        </button>
      </div>

      {/* format quick-chips (horizontal scroll on mobile) */}
      <div className="scroll-thin scroll-fade-x -mx-1 mb-5 flex gap-2 overflow-x-auto px-1 pb-1">
        {FORMATS.map((f) => {
          const on = formats.has(f.id);
          return (
            <button
              key={f.id}
              onClick={() => toggleFormat(f.id)}
              aria-pressed={on}
              className={'flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-medium transition ' + (on ? 'border-amber/60 bg-amber/15 text-amber' : 'border-line bg-bg2 text-inksoft hover:text-ink')}
            >
              <span className={'h-2 w-2 rounded-full ' + FORMAT_DOT[f.id]} />
              {f.label}
            </button>
          );
        })}
        {activeFilterCount > 0 && (
          <button onClick={clearAll} className="shrink-0 whitespace-nowrap rounded-full border border-line px-3.5 py-1.5 text-sm text-inkfaint hover:text-ink">
            Clear all
          </button>
        )}
      </div>

      {/* body: list + rail */}
      <div className="lg:grid lg:grid-cols-[1fr_240px] lg:gap-8">
        <div>
          <div className="mb-3 flex items-baseline justify-between">
            <span className="font-mono text-[11px] uppercase tracking-wide text-inkfaint">
              {results.length} {results.length === 1 ? 'question' : 'questions'}
              {solvedCount > 0 && <span className="text-green"> · {solvedCount} solved</span>}
            </span>
          </div>

          {results.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line bg-bg2 px-6 py-12 text-center">
              <p className="text-sm text-inksoft">No questions match those filters.</p>
              <button onClick={clearAll} className="mt-3 rounded-lg border border-line bg-bg3 px-4 py-2 text-sm font-medium text-ink hover:bg-bg4">Clear filters</button>
            </div>
          ) : (
            <ul className="space-y-2">
              {results.map((it) => {
                const st = statusOf(practice[it.mode + ':' + it.refId]);
                return (
                  <li key={it.key}>
                    <button
                      onClick={() => goToPractice(it.mode, it.refId)}
                      className="lift group flex w-full items-center gap-4 rounded-xl border border-line bg-bg2 px-4 py-3 text-left transition hover:border-amber/40 hover:bg-bg3"
                    >
                      <span className={'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[11px] ' + st.cls} aria-label={st.label}>
                        {st.mark || <span className={'h-2 w-2 rounded-full ' + FORMAT_DOT[it.format]} />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-base font-semibold text-ink">{it.title}</span>
                          <span className={'rounded-full border px-2 py-0.5 text-[10px] font-semibold ' + DIFF_PILL[it.difficulty]}>{it.difficulty}</span>
                        </span>
                        <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-inkfaint">
                          <span className="font-mono uppercase tracking-wide">{it.formatLabel}</span>
                          {it.topics.slice(0, 3).map((t) => (
                            <span key={t} className="rounded bg-bg4 px-1.5 py-0.5 text-inksoft">{t}</span>
                          ))}
                        </span>
                      </span>
                      <svg className="shrink-0 text-inkfaint transition group-hover:translate-x-0.5 group-hover:text-amber" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* desktop filter rail */}
        <aside className="hidden lg:block">
          <div className="sticky top-20">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-display text-sm font-semibold text-ink">Filters</span>
            </div>
            {Rail}
          </div>
        </aside>
      </div>

      {/* mobile filter sheet */}
      {railOpen && (
        <div className="fixed inset-0 z-[120] lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <button aria-label="Close filters" onClick={() => setRailOpen(false)} className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
          <div className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-auto rounded-t-2xl border-t border-line bg-bg2 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]" style={{ animation: 'sheet-up 0.18s ease-out' }}>
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line" aria-hidden="true" />
            <div className="mb-3 flex items-center justify-between">
              <span className="font-display text-base font-semibold text-ink">Filters</span>
              {activeFilterCount > 0 && <button onClick={clearAll} className="text-xs text-inkfaint hover:text-amber">Clear all</button>}
            </div>
            {Rail}
            <button onClick={() => setRailOpen(false)} className="mt-4 w-full rounded-xl bg-amber py-3 text-sm font-semibold text-bg">
              Show {results.length} {results.length === 1 ? 'question' : 'questions'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function FilterGroup({ title, children }) {
  return (
    <div>
      <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.14em] text-inkfaint">{title}</div>
      <div className="space-y-0.5">{children}</div>
    </div>
  );
}

function Check({ checked, onChange, label, count, dot }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm text-inksoft transition hover:bg-bg3 hover:text-ink">
      <span className={'flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ' + (checked ? 'border-amber bg-amber text-bg' : 'border-line')}>
        {checked && <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>}
      </span>
      <input type="checkbox" checked={checked} onChange={onChange} className="sr-only" />
      {dot && <span className={'h-2 w-2 rounded-full ' + dot} />}
      <span className="flex-1">{label}</span>
      {count != null && <span className="font-mono text-[10px] text-inkfaint">{count}</span>}
    </label>
  );
}
