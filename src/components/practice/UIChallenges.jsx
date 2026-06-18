import { useEffect, useRef, useState } from 'react';
import SearchableSelect from '../ui/SearchableSelect.jsx';
import { uiChallenges } from '../../data/uiChallenges.js';
import MultiFileEditor from './MultiFileEditor.jsx';
import ReactPreview from './ReactPreview.jsx';
import MobileBackBar from './MobileBackBar.jsx';
import { useMobileDetail } from '../../hooks/useMobileDetail.js';
import { useToast } from '../../context/ToastContext.jsx';
import { celebrate } from '../../lib/celebrate.js';
import { useProgress } from '../../context/ProgressContext.jsx';
import { useConfirm } from '../../context/ConfirmContext.jsx';
import { formatCss } from '../../lib/formatCss.js';
import AnnotatedCode from './AnnotatedCode.jsx';

const STORE = 'ffm_ui_v1';

// Normalize a starter/solution into a consistent { jsx, css } shape.
// Historically some challenges defined `solution` as a bare JSX string instead
// of an object; this guards against that (and any future) shape mismatch so a
// single malformed record can never crash the whole Practice view.
function asFiles(value, fallbackCss = '') {
  if (value == null) return { jsx: '', css: formatCss(fallbackCss) };
  if (typeof value === 'string') return { jsx: value, css: formatCss(fallbackCss) };
  return { jsx: value.jsx ?? '', css: formatCss(value.css ?? fallbackCss) };
}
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

function useMedia(query) {
  const [match, setMatch] = useState(() => (typeof window !== 'undefined' ? window.matchMedia(query).matches : false));
  useEffect(() => {
    const mq = window.matchMedia(query);
    const h = (e) => setMatch(e.matches);
    setMatch(mq.matches);
    mq.addEventListener('change', h);
    return () => mq.removeEventListener('change', h);
  }, [query]);
  return match;
}

const btnGhost = 'rounded-lg border border-line bg-bg2 px-3 py-2 text-sm text-inksoft transition hover:text-ink';

export default function UIChallenges({ initial }) {
  const toast = useToast();
  const confirm = useConfirm();
  useMedia('(min-width: 1024px)');

  const [store, setStore] = useState(load);
  const [id, setId] = useState(uiChallenges[0].id);
  const { showDetail, openDetail, backToList, listClass, detailClass } = useMobileDetail();
  const plan = useProgress();
  const ch = uiChallenges.find((c) => c.id === id);
  const saved = store[id] || {};

  const [files, setFiles] = useState(() => { const st = asFiles(ch.starter); return { jsx: saved.jsx ?? st.jsx, css: saved.css ?? st.css }; });
  const [active, setActive] = useState('jsx');
  const [done, setDone] = useState(saved.done || []);
  const [runNonce, setRunNonce] = useState(0);
  const [showHints, setShowHints] = useState(false);
  const [solutionShown, setSolutionShown] = useState(false);
  const [showSolCode, setShowSolCode] = useState(false);

  const [editorPct, setEditorPct] = useState(52);
  const [showPreview, setShowPreview] = useState(true);
  const [focus, setFocus] = useState(false);
  const [showExpected, setShowExpected] = useState(false);
  const [expectedNonce, setExpectedNonce] = useState(0);
  const [pulse, setPulse] = useState(0);
  const rowRef = useRef(null);
  const criteriaRef = useRef(null);
  const dragging = useRef(false);
  const debTimer = useRef(null);

  function selectChallenge(nextId) {
    const next = uiChallenges.find((c) => c.id === nextId);
    const s = store[nextId] || {};
    setId(nextId);
    { const st = asFiles(next.starter); setFiles({ jsx: s.jsx ?? st.jsx, css: s.css ?? st.css }); }
    setDone(s.done || []);
    setActive('jsx');
    setShowHints(false);
    setSolutionShown(false);
    setShowSolCode(false);
    setRunNonce((n) => n + 1);
    setExpectedNonce((n) => n + 1);
    openDetail();
  }

  useEffect(() => { setRunNonce((n) => n + 1); }, []);

  useEffect(() => {
    setStore((prev) => {
      const next = { ...prev, [id]: { ...(prev[id] || {}), jsx: files.jsx, css: files.css, done } };
      save(next);
      return next;
    });
     
  }, [files, done, id]);

  useEffect(() => {
    if (debTimer.current) clearTimeout(debTimer.current);
    debTimer.current = setTimeout(() => setRunNonce((n) => n + 1), 700);
    return () => clearTimeout(debTimer.current);
  }, [files]);

  useEffect(() => {
    if (!focus) return;
    const onKey = (e) => { if (e.key === 'Escape') setFocus(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [focus]);

  useEffect(() => {
    if (initial && initial.refId && uiChallenges.some((c) => c.id === initial.refId)) selectChallenge(initial.refId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial && initial.nonce]);

  function onChangeFile(key, val) { setFiles((f) => ({ ...f, [key]: val })); }
  function run() { setRunNonce((n) => n + 1); }
  function submit() {
    setRunNonce((n) => n + 1);
    setShowExpected(true);
    setExpectedNonce((n) => n + 1);
    toast('Submitted — compare against the target and tick each criterion', 'success');
    requestAnimationFrame(() => { if (criteriaRef.current) criteriaRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  }

  async function reset() {
    const ok = await confirm({ title: 'Reset code', message: 'Reset your code for this challenge back to the starter? Your changes will be lost.', confirmText: 'Reset', danger: true });
    if (!ok) return;
    setFiles(asFiles(ch.starter));
    setDone([]);
    setSolutionShown(false);
    setRunNonce((n) => n + 1);
    toast('Reset to starter', 'info');
  }
  async function loadSolution() {
    const ok = await confirm({ title: 'Load reference solution', message: 'This replaces your current code with the reference solution.', confirmText: 'Load it' });
    if (!ok) return;
    setFiles(asFiles(ch.solution, asFiles(ch.starter).css));
    setSolutionShown(true);
    setRunNonce((n) => n + 1);
    toast('Reference solution loaded', 'success');
  }
  function toggleCriterion(i) {
    setPulse((p) => p + 1);
    setDone((d) => {
      const next = d.includes(i) ? d.filter((x) => x !== i) : d.concat(i);
      if (!d.includes(i) && next.length === ch.criteria.length) { toast('All criteria met — nice work!', 'success'); celebrate(); }
      if (plan && plan.recordPractice) plan.recordPractice('ui', id, { score: ch.criteria.length ? next.length / ch.criteria.length : 0, solved: next.length === ch.criteria.length });
      return next;
    });
  }

  function onDown(e) { dragging.current = true; if (e.currentTarget.setPointerCapture) e.currentTarget.setPointerCapture(e.pointerId); }
  function onMove(e) {
    if (!dragging.current || !rowRef.current) return;
    const r = rowRef.current.getBoundingClientRect();
    const pct = ((e.clientX - r.left) / r.width) * 100;
    setEditorPct(Math.min(80, Math.max(30, pct)));
  }
  function onUp(e) { dragging.current = false; if (e.currentTarget.releasePointerCapture) e.currentTarget.releasePointerCapture(e.pointerId); }

  const total = ch.criteria.length;
  // Derive groups from the data (preserving a preferred order, then any extras)
  // so every criterion is rendered. Hardcoding the list previously hid groups
  // like "Polish"/"Performance", making the visible count disagree with the total.
  const GROUP_ORDER = ['Functional', 'Accessibility', 'Edge cases', 'Performance', 'Polish'];
  const presentGroups = Array.from(new Set((ch.criteria || []).map((c) => c.group)));
  const groups = [
    ...GROUP_ORDER.filter((g) => presentGroups.includes(g)),
    ...presentGroups.filter((g) => !GROUP_ORDER.includes(g)),
  ];

  const editorBox = (
    <div className="flex h-full min-h-0 flex-col">
      <MultiFileEditor files={files} active={active} onActive={setActive} onChange={onChangeFile} onRun={run} fill />
    </div>
  );
  const previewBox = (
    <div className="h-full overflow-hidden rounded-md border border-line bg-bg2">
      <ReactPreview jsx={files.jsx} css={files.css} runNonce={runNonce} />
    </div>
  );
  const splitter = (
    <div
      role="separator"
      aria-orientation="vertical"
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      className="group flex w-3 shrink-0 cursor-col-resize items-center justify-center"
      title="Drag to resize"
    >
      <div className="h-12 w-1 rounded-full bg-line transition group-hover:bg-amber/60" />
    </div>
  );

  function renderWorkspace(big) {
    return (
      <>
        <div ref={rowRef} className="hidden h-full lg:flex" style={big ? undefined : { height: 'clamp(460px, 64vh, 820px)' }}>
          <div className="min-w-0" style={{ width: showPreview ? editorPct + '%' : '100%' }}>{editorBox}</div>
          {showPreview && splitter}
          {showPreview && <div className="min-w-0 flex-1">{previewBox}</div>}
        </div>
        <div className={'flex flex-col gap-3 lg:hidden ' + (big ? 'h-full' : '')}>
          <div className={big ? 'min-h-0 flex-1' : 'h-[58vh] min-h-[320px]'}>{editorBox}</div>
          {showPreview && <div className={big ? 'min-h-0 flex-1' : 'h-[52vh] min-h-[300px]'}>{previewBox}</div>}
        </div>
      </>
    );
  }

  const previewToggleLabel = showPreview ? 'Hide preview' : 'Show preview';

  return (
    <div className="min-w-0">
      <aside className={'lg:hidden ' + listClass}>
        <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-inksoft">Challenges</div>
        <ul className="scroll-thin flex max-h-[34vh] gap-1.5 overflow-auto pb-1 lg:max-h-[70vh] lg:flex-col lg:pr-1">
          {uiChallenges.map((c) => {
            const s = store[c.id];
            const solved = s && s.done && s.done.length === c.criteria.length;
            return (
              <li key={c.id} className="shrink-0 lg:shrink">
                <button
                  onClick={() => selectChallenge(c.id)}
                  className={
                    'flex w-full items-center gap-2 whitespace-nowrap rounded-lg border px-3 py-2 text-left text-sm transition lg:whitespace-normal ' +
                    (c.id === id ? 'border-amber/60 bg-amber/15 text-amber' : 'border-line bg-bg2 text-inksoft hover:text-ink')
                  }
                >
                  <span className={'h-1.5 w-1.5 shrink-0 rounded-full ' + (solved ? 'bg-green' : s ? 'bg-amber/60' : 'bg-inkfaint/40')} />
                  <span className="flex-1">{c.title}</span>
                  <span className="hidden text-[10px] text-inkfaint lg:inline">{c.difficulty}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="pt-2 text-[11px] leading-relaxed text-inkfaint">
          Write a React component named <code className="text-inksoft">App</code>. The preview loads React from a CDN, so it needs an internet connection.
        </p>
      </aside>

      <section className={'min-w-0 ' + detailClass}>
        <MobileBackBar onBack={backToList} title={ch.title} label="challenges" />
        <div className="mb-3 hidden lg:block">
          <label className="mb-1 block font-mono text-[10px] uppercase tracking-wide text-inkfaint">Challenge</label>
          <SearchableSelect
            value={id}
            onChange={selectChallenge}
            options={uiChallenges.map((c) => ({ value: c.id, label: c.title + ' · ' + c.difficulty }))}
            ariaLabel="Choose a UI build challenge"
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

        <div className="mb-3 flex flex-wrap gap-2">
          <button onClick={run} className="rounded-lg border border-line bg-bg3 px-4 py-2 text-sm font-semibold text-ink transition hover:border-amber/50">Run ▷</button>
          <button onClick={submit} className="rounded-lg bg-amber px-4 py-2 text-sm font-semibold text-bg transition hover:bg-amber2">Submit ✓</button>
          <button onClick={reset} className={btnGhost}>Reset</button>
          <button onClick={() => setShowHints((s) => !s)} className={btnGhost}>{showHints ? 'Hide hints' : 'Hints'}</button>
          <button onClick={() => setShowSolCode((v) => !v)} className={showSolCode ? 'rounded-lg border border-amber/50 bg-amber/10 px-3 py-2 text-sm text-amber transition' : btnGhost}>{showSolCode ? 'Hide solution code' : 'Solution code'}</button>
          <button onClick={loadSolution} className={btnGhost}>Load into editor</button>
          <button onClick={() => { setShowExpected((s) => !s); setExpectedNonce((n) => n + 1); }} className={showExpected ? 'rounded-lg border border-teal/50 bg-teal/10 px-3 py-2 text-sm text-teal transition' : btnGhost}>{showExpected ? 'Hide expected' : 'Show expected'}</button>
          <button onClick={() => setShowPreview((s) => !s)} className={btnGhost}>{previewToggleLabel}</button>
          <button onClick={() => setFocus(true)} className="rounded-lg border border-line bg-bg2 px-3 py-2 text-sm text-inksoft transition hover:text-amber">⤢ Focus</button>
        </div>

        {showHints && (
          <ol className="fade-in mb-3 list-decimal space-y-1 rounded-xl border border-line bg-bg2 p-4 pl-8 text-sm text-inksoft">
            {ch.hints.map((h, i) => (<li key={i}>{h}</li>))}
          </ol>
        )}
        {solutionShown && (
          <div className="fade-in mb-3 rounded-xl border border-teal/40 bg-teal/5 p-3 text-xs text-inksoft">
            Reference solution loaded into the editor — compare it against your approach, then Reset to try again from scratch.
          </div>
        )}
        {showSolCode && (() => {
          const sol = asFiles(ch.solution, asFiles(ch.starter).css);
          return (
            <div className="fade-in mb-3 space-y-3">
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-amber">Reference solution · JSX</span>
                  <button onClick={loadSolution} className="text-xs text-inksoft transition hover:text-amber">Load into editor →</button>
                </div>
                <AnnotatedCode code={sol.jsx} lang="jsx" />
              </div>
              {sol.css && sol.css.trim() && (
                <div>
                  <div className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-amber">Reference solution · CSS</div>
                  <AnnotatedCode code={sol.css} lang="css" />
                </div>
              )}
            </div>
          );
        })()}

        {showExpected && (
          <div className="fade-in mb-3 overflow-hidden rounded-xl border border-teal/40 bg-bg2">
            <div className="flex items-center justify-between border-b border-line px-3 py-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-teal">Expected result — interactive target</span>
              <div className="flex items-center gap-3">
                <button onClick={() => setExpectedNonce((n) => n + 1)} className="text-xs text-inksoft transition hover:text-ink" title="Replay">↻ replay</button>
                <button onClick={() => setShowExpected(false)} className="text-xs text-inkfaint transition hover:text-ink" aria-label="Close expected result">×</button>
              </div>
            </div>
            <div className="h-[300px]">
              <ReactPreview jsx={asFiles(ch.solution, asFiles(ch.starter).css).jsx} css={asFiles(ch.solution, asFiles(ch.starter).css).css} runNonce={expectedNonce} />
            </div>
            <p className="border-t border-line px-3 py-1.5 text-[11px] text-inkfaint">
              This is the finished behaviour to aim for — interact with it to understand the requirement, then build your own version on the left. (Code stays hidden; use “Reference solution” if you want to see how it’s done.)
            </p>
          </div>
        )}

        {renderWorkspace(false)}

        <div ref={criteriaRef} className="mt-4 rounded-xl border border-line bg-bg2 p-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="text-xs font-semibold uppercase tracking-wide text-inksoft">Acceptance criteria</div>
            <span key={pulse} className={'pop-once text-xs ' + (done.length === total ? 'text-green' : 'text-inkfaint')}>
              {done.length} / {total} {done.length === total ? '· complete' : 'checked'}
            </span>
          </div>
          <div className={'mb-3 h-1.5 overflow-hidden rounded-full bg-bg4 ' + (done.length === total && total > 0 ? 'flash-ring' : '')}>
            <div className={'h-full rounded-full transition-all duration-300 ' + (done.length === total ? 'bg-green' : 'bg-amber')} style={{ width: (total ? (done.length / total) * 100 : 0) + '%' }} />
          </div>
          <div className="space-y-3">
            {groups.map((g) => {
              const items = ch.criteria.map((c, i) => ({ c, i })).filter((x) => x.c.group === g);
              if (items.length === 0) return null;
              const color = g === 'Functional' ? 'text-amber' : g === 'Accessibility' ? 'text-teal' : 'text-violet';
              return (
                <div key={g}>
                  <div className={'mb-1 text-[11px] font-semibold uppercase tracking-wide ' + color}>{g}</div>
                  <ul className="space-y-1.5">
                    {items.map(({ c, i }) => (
                      <li key={i}>
                        <label className="flex cursor-pointer items-start gap-2.5 text-sm text-inksoft">
                          <input type="checkbox" checked={done.includes(i)} onChange={() => toggleCriterion(i)} className="mt-1 h-4 w-4 shrink-0 accent-amber" />
                          <span className={done.includes(i) ? 'text-ink line-through decoration-inkfaint/60' : ''}>{c.text}</span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-[11px] text-inkfaint">
            Tick each item once you have verified it in the live preview. Completion feeds the &ldquo;UI Coding&rdquo; bar in your Plan.
          </p>
        </div>
      </section>

      {focus && (
        <div className="fade-in fixed inset-0 z-[90] flex flex-col bg-bg p-3">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="font-display text-sm font-semibold text-ink sm:text-base">{ch.title}</span>
            <span className="hidden text-xs text-inkfaint sm:inline">Focus mode</span>
            <div className="ml-auto flex flex-wrap gap-2">
              <button onClick={run} className="rounded-lg bg-amber px-3 py-1.5 text-sm font-semibold text-bg transition hover:bg-amber2">Run ▷</button>
              <button onClick={() => setShowPreview((s) => !s)} className={btnGhost}>{previewToggleLabel}</button>
              <button onClick={() => setFocus(false)} className={btnGhost}>Exit focus ✕ (Esc)</button>
            </div>
          </div>
          <div className="min-h-0 flex-1">{renderWorkspace(true)}</div>
        </div>
      )}
    </div>
  );
}
