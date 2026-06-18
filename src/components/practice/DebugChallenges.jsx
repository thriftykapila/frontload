import { useEffect, useMemo, useRef, useState } from 'react';
import SearchableSelect from '../ui/SearchableSelect.jsx';
import { debugChallenges } from '../../data/debugChallenges.js';
import { debugAnchors } from '../../data/debugAnchors.js';
import CodeEditor from './CodeEditor.jsx';
import MobileBackBar from './MobileBackBar.jsx';
import { useMobileDetail } from '../../hooks/useMobileDetail.js';
import CodePreview from './CodePreview.jsx';
import { highlight } from '../../lib/highlight.js';
import { diffLines } from '../../lib/diffLines.js';
import { useToast } from '../../context/ToastContext.jsx';
import { useProgress } from '../../context/ProgressContext.jsx';
import { useConfirm } from '../../context/ConfirmContext.jsx';

const STORE = 'ffm_debug_v1';
const load = () => {
  try {
    const raw = window.localStorage.getItem(STORE);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
};
const save = (s) => {
  try {
    window.localStorage.setItem(STORE, JSON.stringify(s));
  } catch (e) {
    /* ignore */
  }
};

const TAG_STYLE = {
  Bug: 'bg-rose/15 text-rose',
  Logic: 'bg-rose/15 text-rose',
  'Memory leak': 'bg-rose/15 text-rose',
  Async: 'bg-violet/15 text-violet',
  Closures: 'bg-violet/15 text-violet',
  React: 'bg-violet/15 text-violet',
  Performance: 'bg-amber/15 text-amber',
  'Best practice': 'bg-teal/15 text-teal',
  Immutability: 'bg-teal/15 text-teal',
  Forms: 'bg-teal/15 text-teal',
  Accessibility: 'bg-green/15 text-green',
  Convention: 'bg-bg4 text-inksoft',
};
const tagStyle = (t) => TAG_STYLE[t] || 'bg-bg4 text-inksoft';

// Lines (1-based) in `code` that contain any of the issue's anchor substrings.
function linesForIssue(code, subs) {
  if (!subs) return [];
  const lines = code.split('\n');
  const set = new Set();
  lines.forEach((ln, idx) => {
    if (subs.some((s) => ln.includes(s))) set.add(idx + 1);
  });
  return [...set];
}

// Line-numbered, syntax-highlighted view of the fixed code with line highlighting.
function SolutionViewer({ code, activeLines }) {
  const boxRef = useRef(null);
  const lines = code.replace(/\n$/, '').split('\n');
  const active = new Set(activeLines);

  useEffect(() => {
    if (!activeLines.length || !boxRef.current) return;
    const el = boxRef.current.querySelector('[data-ln="' + activeLines[0] + '"]');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [activeLines]);

  return (
    <div ref={boxRef} className="scroll-thin max-h-[70vh] overflow-auto rounded-xl border border-line bg-codebg font-mono text-[12.5px] leading-6">
      <div className="min-w-max">
        {lines.map((ln, i) => {
          const n = i + 1;
          const on = active.has(n);
          return (
            <div
              key={n}
              data-ln={n}
              className={'flex transition-colors ' + (on ? 'bg-amber/15' : '')}
            >
              <span className={'sticky left-0 select-none border-r px-2 text-right ' + (on ? 'border-amber/50 bg-amber/15 text-amber' : 'border-line bg-codebg text-inkfaint/50')} style={{ minWidth: '2.6rem' }}>
                {n}
              </span>
              <code
                className={'block flex-1 px-3 ' + (on ? 'text-ink' : 'text-ink/90')}
                dangerouslySetInnerHTML={{ __html: highlight(ln, 'jsx') || '&nbsp;' }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

const btnGhost = 'rounded-lg border border-line bg-bg2 px-3 py-2 text-sm text-inksoft transition hover:text-ink';

// Added (vs your code) / removed line view.
function DiffView({ from, to }) {
  const rows = diffLines(from, to);
  return (
    <div className="scroll-thin max-h-[70vh] overflow-auto rounded-xl border border-line bg-codebg font-mono text-[12.5px] leading-6">
      <div className="min-w-max">
        {rows.map((r, i) => {
          const tint = r.type === 'add' ? 'bg-green/12' : r.type === 'del' ? 'bg-rose/12' : '';
          const sign = r.type === 'add' ? '+' : r.type === 'del' ? '−' : ' ';
          const signColor = r.type === 'add' ? 'text-green' : r.type === 'del' ? 'text-rose' : 'text-inkfaint/40';
          const textColor = r.type === 'del' ? 'text-rose/90 line-through decoration-rose/40' : r.type === 'add' ? 'text-green' : 'text-ink/80';
          return (
            <div key={i} className={'flex ' + tint}>
              <span className={'w-6 shrink-0 select-none border-r border-line text-center ' + signColor}>{sign}</span>
              <code
                className={'block flex-1 px-3 ' + textColor}
                dangerouslySetInnerHTML={{ __html: highlight(r.text, 'jsx') || '&nbsp;' }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function DebugChallenges({ initial }) {
  const toast = useToast();
  const confirm = useConfirm();
  const [store, setStore] = useState(load);
  const plan = useProgress();
  const [id, setId] = useState(debugChallenges[0].id);
  const { showDetail, openDetail, backToList, listClass, detailClass } = useMobileDetail();
  const ch = debugChallenges.find((c) => c.id === id);
  const saved = store[id] || {};

  const [code, setCode] = useState(saved.code ?? ch.buggy);
  const [revealed, setRevealed] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [runNonce, setRunNonce] = useState(0);
  const [activeIssue, setActiveIssue] = useState(null);
  const [viewerMode, setViewerMode] = useState('fix');
  const reviewRef = useRef(null);

  const anchors = debugAnchors[id] || [];
  const activeLines = useMemo(
    () => (activeIssue == null ? [] : linesForIssue(ch.fixed, anchors[activeIssue])),
    [activeIssue, ch.fixed, anchors]
  );

  function select(nextId) {
    const next = debugChallenges.find((c) => c.id === nextId);
    const s = store[nextId] || {};
    setId(nextId);
    setCode(s.code ?? next.buggy);
    setRevealed(false);
    setShowHint(false);
    setRunNonce(0);
    setActiveIssue(null);
    setViewerMode('fix');
    openDetail();
  }

  useEffect(() => {
    setStore((prev) => {
      const next = { ...prev, [id]: { ...(prev[id] || {}), code } };
      save(next);
      return next;
    });
     
  }, [code, id]);

  async function reset() {
    const ok = await confirm({ title: 'Reset snippet', message: 'Reset this snippet back to the original buggy version? Your edits will be lost.', confirmText: 'Reset', danger: true });
    if (!ok) return;
    setCode(ch.buggy);
    setRevealed(false);
    setRunNonce(0);
    setActiveIssue(null);
    toast('Reset to original', 'info');
  }
  function run() {
    setRunNonce((n) => n + 1);
    toast('Running your code', 'info');
  }
  function submit() {
    setRevealed(true);
    if (plan && plan.recordPractice) plan.recordPractice('debug', id, { score: 0.6 });
    setActiveIssue(null);
    toast('Review ready below', 'success');
    requestAnimationFrame(() => {
      if (reviewRef.current) reviewRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  const uniqueTags = [...new Set(ch.issues.map((i) => i.tag))];

  return (
    <div className="min-w-0">
      {/* list (mobile master-detail only; desktop uses the switcher) */}
      <aside className={'lg:hidden ' + listClass}>
        <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-inksoft">
          Debug &amp; refactor <span className="text-inkfaint">({debugChallenges.length})</span>
        </div>
        <ul className="scroll-thin flex max-h-[36vh] gap-1.5 overflow-auto pb-1 lg:max-h-[74vh] lg:flex-col lg:pr-1">
          {debugChallenges.map((c) => {
            const seen = store[c.id] && store[c.id].code && store[c.id].code !== c.buggy;
            return (
              <li key={c.id} className="shrink-0 lg:shrink">
                <button
                  onClick={() => select(c.id)}
                  className={
                    'flex w-full items-center gap-2 whitespace-nowrap rounded-lg border px-3 py-2 text-left text-sm transition lg:whitespace-normal ' +
                    (c.id === id ? 'border-amber/60 bg-amber/15 text-amber' : 'border-line bg-bg2 text-inksoft hover:text-ink')
                  }
                >
                  <span className={'h-1.5 w-1.5 shrink-0 rounded-full ' + (seen ? 'bg-amber/70' : 'bg-inkfaint/40')} />
                  <span className="flex-1">{c.title}</span>
                  <span className="hidden text-[10px] text-inkfaint lg:inline">{c.category}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      {/* workspace */}
      <section className={'min-w-0 ' + detailClass}>
        <MobileBackBar onBack={backToList} title={ch.title} label="challenges" />
        <div className="mb-3 hidden lg:block">
          <label className="mb-1 block font-mono text-[10px] uppercase tracking-wide text-inkfaint">Challenge</label>
          <SearchableSelect
            value={id}
            onChange={select}
            options={debugChallenges.map((c) => ({ value: c.id, label: c.title + ' · ' + c.category }))}
            ariaLabel="Choose a debug challenge"
            className="max-w-md"
          />
        </div>
        <header className="mb-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">{ch.title}</h2>
            <span className="rounded-full bg-bg3 px-2 py-0.5 text-[11px] text-inksoft">{ch.difficulty}</span>
            {ch.tags.map((t) => (
              <span key={t} className="rounded-full border border-line px-2 py-0.5 text-[10px] text-inkfaint">{t}</span>
            ))}
          </div>
          <p className="mt-2 text-sm leading-relaxed text-inksoft">{ch.prompt}</p>
        </header>

        <div className="mb-2 text-[11px] uppercase tracking-wide text-inkfaint">Your fix — edit the code</div>
        <div className="min-w-0">
          <CodeEditor value={code} onChange={setCode} onRunTests={run} />
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={run} className="rounded-lg border border-line bg-bg3 px-4 py-2 text-sm font-semibold text-ink transition hover:border-amber/50">
            Run ▷
          </button>
          <button onClick={submit} className="rounded-lg bg-amber px-4 py-2 text-sm font-semibold text-bg transition hover:bg-amber2">
            Submit &amp; review →
          </button>
          <button onClick={reset} className={btnGhost}>Reset</button>
          <button onClick={() => setShowHint((s) => !s)} className={btnGhost}>
            {showHint ? 'Hide hint' : 'Hint'}
          </button>
          <span className="ml-auto self-center text-[11px] text-inkfaint">⌘/Ctrl+Enter to run</span>
        </div>

        {runNonce > 0 && <CodePreview code={code} runNonce={runNonce} />}

        {showHint && !revealed && (
          <div className="fade-in mt-3 rounded-xl border border-line bg-bg2 p-3 text-sm text-inksoft">
            There {ch.issues.length === 1 ? 'is' : 'are'} <span className="font-semibold text-ink">{ch.issues.length}</span> issue{ch.issues.length === 1 ? '' : 's'} to find, spanning:{' '}
            {uniqueTags.map((t, i) => (
              <span key={t}>
                <span className={'rounded px-1.5 py-0.5 text-[11px] ' + tagStyle(t)}>{t}</span>
                {i < uniqueTags.length - 1 ? ' ' : ''}
              </span>
            ))}
          </div>
        )}

        {/* review */}
        {revealed && (
          <div ref={reviewRef} className="mt-6">
            <div className="mb-3">
              <h3 className="mb-1 font-display text-lg font-semibold text-ink">Code review</h3>
              <p className="text-xs text-inkfaint">
                {ch.issues.length} issue{ch.issues.length === 1 ? '' : 's'} a senior reviewer would flag. Click one to highlight exactly where it&apos;s fixed in the code →
              </p>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              {/* issues */}
              <ol className="space-y-3">
                {ch.issues.map((it, i) => {
                  const on = activeIssue === i;
                  return (
                    <li key={i}>
                      <button
                        onClick={() => { setViewerMode('fix'); setActiveIssue(on ? null : i); }}
                        className={
                          'w-full rounded-xl border p-4 text-left transition ' +
                          (on ? 'border-amber/60 bg-amber/10' : 'border-line bg-bg2 hover:border-amber/40')
                        }
                        aria-pressed={on}
                      >
                        <div className="flex items-center gap-2">
                          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-amber/15 text-xs font-bold text-amber">{i + 1}</span>
                          <span className={'rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ' + tagStyle(it.tag)}>{it.tag}</span>
                          <span className="font-medium text-ink">{it.title}</span>
                          <span className={'ml-auto text-[10px] uppercase tracking-wide transition ' + (on ? 'text-amber' : 'text-inkfaint')}>
                            {on ? 'showing' : 'show'}
                          </span>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-inksoft">{it.detail}</p>
                      </button>
                    </li>
                  );
                })}
              </ol>

              {/* solution viewer */}
              <div className="lg:sticky lg:top-20 lg:self-start">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-teal">Refactored solution</span>
                  <div className="flex items-center gap-1 rounded-lg border border-line bg-bg3 p-0.5">
                    <button onClick={() => setViewerMode('fix')} className={'rounded-md px-2 py-0.5 text-[11px] transition ' + (viewerMode === 'fix' ? 'bg-amber text-bg' : 'text-inksoft hover:text-ink')}>Fix highlights</button>
                    <button onClick={() => setViewerMode('diff')} className={'rounded-md px-2 py-0.5 text-[11px] transition ' + (viewerMode === 'diff' ? 'bg-amber text-bg' : 'text-inksoft hover:text-ink')}>Changes vs your code</button>
                  </div>
                </div>
                {viewerMode === 'fix' ? (
                  <>
                    <div className="mb-1 text-[11px] text-inkfaint">{activeIssue == null ? 'Select an issue to highlight its fix' : 'Highlighting fix #' + (activeIssue + 1)}</div>
                    <SolutionViewer code={ch.fixed} activeLines={activeLines} />
                  </>
                ) : (
                  <>
                    <div className="mb-1 text-[11px] text-inkfaint"><span className="text-green">+ added</span> · <span className="text-rose">− removed</span> — diff from your current code to the reference fix.</div>
                    <DiffView from={code} to={ch.fixed} />
                  </>
                )}
              </div>
            </div>

            {ch.takeaway && (
              <div className="mt-5 rounded-xl border border-amber/40 bg-amber/10 p-4">
                <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-amber">Takeaway</div>
                <p className="text-sm leading-relaxed text-inksoft">{ch.takeaway}</p>
              </div>
            )}

            <button onClick={reset} className="mt-5 rounded-lg border border-line bg-bg2 px-3 py-2 text-sm text-inksoft transition hover:text-ink">
              Try another pass (reset)
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
