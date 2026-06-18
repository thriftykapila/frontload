import { useEffect, useMemo, useState } from 'react';
import { codingQuestions } from '../../data/codingQuestions.js';
import { runCode } from '../../lib/runner.js';
import { useLocalStorage } from '../../hooks/useLocalStorage.js';
import { useMobileDetail } from '../../hooks/useMobileDetail.js';
import CodeEditor from './CodeEditor.jsx';
import MobileBackBar from './MobileBackBar.jsx';
import WorkspaceLayout from './WorkspaceLayout.jsx';
import { useProgress } from '../../context/ProgressContext.jsx';
import { celebrate } from '../../lib/celebrate.js';
import AnnotatedCode from './AnnotatedCode.jsx';
import SearchableSelect from '../ui/SearchableSelect.jsx';

const STORE_KEY = 'ffm_react_coding_v1';

const LEVELS = { core: ['Core', 'text-teal'], sr: ['Senior', 'text-amber'], hard: ['Hard', 'text-rose'] };

function emptyRec() {
  return { attempts: 0, solves: 0, solved: false, code: null };
}

export default function CodingPractice({ initial }) {
  const [progress, setProgress] = useLocalStorage(STORE_KEY, {});
  const plan = useProgress();
  const [filter, setFilter] = useState('All');
  const [curId, setCurId] = useState(codingQuestions[0].id);
  const { showDetail, openDetail, backToList, listClass, detailClass } = useMobileDetail();
  const cur = useMemo(() => codingQuestions.find((q) => q.id === curId), [curId]);

  const [code, setCode] = useState(cur.starter);
  const [hintShown, setHintShown] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [showDetailed, setShowDetailed] = useState(false);
  const [out, setOut] = useState(null); // { out:[], error } | null
  const [results, setResults] = useState(null); // [{name,pass,err}] | null
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [openTest, setOpenTest] = useState(null);

  // load editor + reset panels when the selected question changes
  useEffect(() => {
    const r = progress[curId];
    setCode(r && r.code != null ? r.code : cur.starter);
    setHintShown(0);
    setShowAnswer(false);
    setShowDetailed(false);
    setOut(null);
    setResults(null);
    setOpenTest(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [curId]);

  useEffect(() => {
    if (initial && initial.refId && codingQuestions.some((q) => q.id === initial.refId)) {
      setCurId(initial.refId);
      const q = codingQuestions.find((x) => x.id === initial.refId);
      if (q) setFilter(q.cat);
      openDetail();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial && initial.nonce]);

  const categories = useMemo(() => {
    const seen = [];
    codingQuestions.forEach((q) => {
      if (!seen.includes(q.cat)) seen.push(q.cat);
    });
    return ['All', ...seen];
  }, []);

  const list = codingQuestions.filter((q) => filter === 'All' || q.cat === filter);

  // When the active filter no longer contains the selected question, jump to the
  // first question in the filtered list so the editor always reflects the list.
  useEffect(() => {
    if (list.length && !list.some((q) => q.id === curId)) {
      setCurId(list[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const stats = useMemo(() => {
    let solved = 0;
    let attempts = 0;
    codingQuestions.forEach((q) => {
      const r = progress[q.id];
      if (r) {
        if (r.solved) solved += 1;
        attempts += r.attempts || 0;
      }
    });
    return { solved, attempts, total: codingQuestions.length };
  }, [progress]);

  function patchRec(id, patch) {
    setProgress((prev) => ({ ...prev, [id]: { ...emptyRec(), ...(prev[id] || {}), ...patch } }));
  }

  function onCodeChange(v) {
    setCode(v);
    patchRec(curId, { code: v });
  }

  async function run(withTests) {
    setBusy(true);
    const res = await runCode(code, cur.tests, withTests);
    setOut({ out: res.out, error: res.error });
    if (withTests) {
      setResults(res.results);
      const allPass = !!(res.results && res.results.length && res.results.every((r) => r.pass));
      if (allPass) { const prevSolved = (progress[curId] || {}).solved; if (!prevSolved) celebrate(); }
      if (res.results && res.results.length && plan && plan.recordPractice) {
        const pc = res.results.filter((r) => r.pass).length;
        plan.recordPractice('coding', curId, { solved: allPass, score: pc / res.results.length });
      }
      setProgress((prev) => {
        const r = prev[curId] || emptyRec();
        return {
          ...prev,
          [curId]: {
            ...r,
            code,
            attempts: (r.attempts || 0) + 1,
            solves: (r.solves || 0) + (allPass ? 1 : 0),
            solved: r.solved || allPass,
          },
        };
      });
    }
    setBusy(false);
  }

  const rec = progress[curId] || emptyRec();
  const passCount = results ? results.filter((r) => r.pass).length : 0;
  const allPass = results && results.length > 0 && passCount === results.length;
  const [lvlLabel, lvlColor] = LEVELS[cur.level] || [cur.level, 'text-inksoft'];

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_1fr] xl:grid-cols-1">
      {/* ------- left: list + stats (hidden at xl, where the 3-pane workspace takes over; use Browse to switch) ------- */}
      <aside className={'space-y-4 xl:hidden ' + listClass}>
        <div className="rounded-xl border border-line bg-bg2 p-4">
          <div className="mb-2 flex items-baseline justify-between">
            <span className="text-sm font-semibold text-ink">Progress</span>
            <span className="text-xs text-inksoft">
              {stats.solved} / {stats.total} solved
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-bg4">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber to-amber2 transition-all"
              style={{ width: (stats.total ? (stats.solved / stats.total) * 100 : 0) + '%' }}
            />
          </div>
          <div className="mt-2 text-xs text-inkfaint">{stats.attempts} total test runs</div>
        </div>

        <div className="scroll-thin -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 max-lg:flex-nowrap lg:flex-wrap">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setFilter(c)}
              className={
                'shrink-0 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs transition ' +
                (c === filter
                  ? 'border-amber/60 bg-amber/15 text-amber'
                  : 'border-line bg-bg2 text-inksoft hover:text-ink')
              }
            >
              {c}
            </button>
          ))}
        </div>

        <ul className="scroll-thin space-y-1.5 overflow-auto pr-1 max-lg:max-h-none lg:max-h-[60vh]">
          {list.map((q) => {
            const r = progress[q.id] || emptyRec();
            const active = q.id === curId;
            return (
              <li key={q.id}>
                <button
                  onClick={() => { setCurId(q.id); openDetail(); }}
                  className={
                    'w-full rounded-lg border px-3 py-2.5 text-left transition active:scale-[0.99] ' +
                    (active
                      ? 'border-amber/50 bg-amber/10'
                      : 'border-line bg-bg2 hover:border-line hover:bg-bg3')
                  }
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-ink">{q.title}</span>
                    {r.solved ? (
                      <span className="shrink-0 rounded bg-green/15 px-1.5 py-0.5 text-[10px] font-semibold text-green">
                        ✓ {r.solves}×
                      </span>
                    ) : r.attempts > 0 ? (
                      <span className="shrink-0 rounded bg-bg4 px-1.5 py-0.5 text-[10px] text-inksoft">
                        {r.attempts} tried
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-0.5 text-[11px] text-inkfaint">{q.cat}</div>
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      {/* ------- right: workspace (3-pane on desktop, stacked on mobile) ------- */}
      <div className={detailClass}>
      <WorkspaceLayout
        mobileBack={<MobileBackBar onBack={backToList} title={cur.title} />}
        infoTabs={[
          {
            key: 'desc',
            label: 'Description',
            render: () => (
              <div className="space-y-3">
                <div className="hidden xl:block">
                  <label className="mb-1 block font-mono text-[10px] uppercase tracking-wide text-inkfaint">Question</label>
                  <SearchableSelect
                    value={curId}
                    onChange={setCurId}
                    options={list.map((q) => ({ value: q.id, label: q.title }))}
                    ariaLabel="Choose a coding drill"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-xl font-semibold text-ink">{cur.title}</h2>
                  <span className={'text-xs font-semibold ' + lvlColor}>{lvlLabel}</span>
                  <span className="rounded bg-bg4 px-2 py-0.5 text-[11px] text-inksoft">{cur.cat}</span>
                  {rec.solved && <span className="rounded bg-green/15 px-2 py-0.5 text-[11px] font-semibold text-green">Solved</span>}
                </div>
                <p className="rich text-sm leading-relaxed text-inksoft" dangerouslySetInnerHTML={{ __html: cur.prompt }} />
                <div className="font-mono text-xs text-teal">{cur.fn}</div>
                {rec.attempts > 0 && (
                  <div className="text-[11px] text-inkfaint">{rec.attempts} attempt{rec.attempts > 1 ? 's' : ''} · {rec.solves} passing</div>
                )}
                <div className="border-t border-line pt-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wide text-violet">Hints</span>
                    <button
                      onClick={() => setHintShown((n) => Math.min(n + 1, cur.hints.length))}
                      disabled={hintShown >= cur.hints.length}
                      className="rounded-lg border border-line bg-bg3 px-2.5 py-1 text-xs text-inksoft hover:text-ink disabled:opacity-40"
                    >
                      Reveal hint ({Math.min(hintShown, cur.hints.length)}/{cur.hints.length})
                    </button>
                  </div>
                  {hintShown > 0 ? (
                    <ol className="rich list-decimal space-y-1 pl-5 text-sm text-inksoft">
                      {cur.hints.slice(0, hintShown).map((h, i) => <li key={i} dangerouslySetInnerHTML={{ __html: h }} />)}
                    </ol>
                  ) : (
                    <p className="text-xs text-inkfaint">Stuck? Reveal hints one at a time — try the tests first.</p>
                  )}
                </div>
              </div>
            ),
          },
          {
            key: 'solution',
            label: 'Solution',
            render: () => (
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-amber">Reference solution</span>
                  <div className="flex gap-2">
                    <button onClick={() => onCodeChange(cur.solution)} className="rounded border border-line bg-bg3 px-2.5 py-1 text-xs text-inksoft hover:text-ink">Load into editor</button>
                    <button
                      onClick={() => { try { navigator.clipboard.writeText(cur.solution); setCopied(true); setTimeout(() => setCopied(false), 1200); } catch (e) {} }}
                      className="rounded border border-line bg-bg3 px-2.5 py-1 text-xs text-inksoft hover:text-ink"
                    >{copied ? 'Copied' : 'Copy'}</button>
                  </div>
                </div>
                <AnnotatedCode code={cur.solution} lang="javascript" className="p-0" />
                {cur.walkthrough && (
                  <div className="mt-4">
                    <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-teal">Step-by-step explanation</div>
                    <div className="rich space-y-2 text-sm leading-relaxed text-inksoft" dangerouslySetInnerHTML={{ __html: cur.walkthrough }} />
                  </div>
                )}
                {cur.demo && (
                  <div className="mt-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wide text-violet">Visualize it — runnable example</span>
                      <button onClick={() => onCodeChange((cur.solution || '') + '\n\n' + cur.demo)} className="rounded border border-line bg-bg3 px-2.5 py-1 text-xs text-inksoft hover:text-ink">Run in editor</button>
                    </div>
                    <p className="mb-2 text-[12px] leading-relaxed text-inkfaint">Click “Run in editor” to load the solution plus a worked example with console logs, then press <span className="font-mono">▷ Run</span>.</p>
                    <pre className="scroll-thin overflow-auto rounded-lg bg-codebg p-3 font-mono text-[12px] leading-5 text-ink">{cur.demo}</pre>
                  </div>
                )}
              </div>
            ),
          },
          cur.detailed && {
            key: 'detailed',
            label: 'Walkthrough',
            render: () => <DetailedSolution d={cur.detailed} />,
          },
        ]}
        editor={<CodeEditor value={code} onChange={onCodeChange} onRunTests={() => run(true)} fill />}
        actions={
          <div className="flex flex-wrap gap-2">
            <button onClick={() => run(false)} disabled={busy} className="rounded-lg border border-line bg-bg3 px-4 py-2 text-sm font-medium text-ink hover:bg-bg4 disabled:opacity-50">▷ Run</button>
            <button onClick={() => run(true)} disabled={busy} className="rounded-lg bg-amber px-4 py-2 text-sm font-semibold text-bg hover:bg-amber2 disabled:opacity-50">✓ Run tests</button>
            <button onClick={() => onCodeChange(cur.starter)} className="rounded-lg border border-line bg-bg2 px-4 py-2 text-sm text-inksoft hover:text-ink">Reset</button>
            <span className="ml-auto self-center text-[11px] text-inkfaint">Cmd/Ctrl + Enter runs tests</span>
          </div>
        }
        output={
          <>
            <div className="text-xs font-semibold uppercase tracking-wide text-inksoft">Output</div>
            {!results && !out && (
              <div className="rounded-lg border border-dashed border-line px-4 py-8 text-center text-sm text-inkfaint">
                Run your code to see test results and console output here.
              </div>
            )}
            {results && (
              <div className="rounded-xl border border-line bg-bg3/40 p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-inksoft">Tests</span>
                  <span className={'rounded px-2 py-0.5 text-xs font-semibold ' + (allPass ? 'bg-green/15 text-green' : 'bg-rose/15 text-rose')}>{passCount} / {results.length} passing</span>
                </div>
                <ul className="space-y-1.5">
                  {results.map((r, i) => {
                    const hasDetail = r.actual !== undefined || r.err;
                    const open = openTest === i;
                    return (
                      <li key={i} className="rounded-lg border border-line bg-bg2">
                        <button onClick={() => hasDetail && setOpenTest(open ? null : i)} className={'flex w-full items-center gap-2 px-3 py-2 text-left text-sm ' + (hasDetail ? 'cursor-pointer' : 'cursor-default')}>
                          <span className={r.pass ? 'text-green' : 'text-rose'}>{r.pass ? '✓' : '✗'}</span>
                          <span className="flex-1 text-inksoft">{r.name}</span>
                          {typeof r.ms === 'number' && <span className="rounded bg-bg4 px-1.5 py-0.5 font-mono text-[10px] text-inkfaint">{r.ms} ms</span>}
                          {hasDetail && <span className="text-[10px] text-inkfaint">{open ? '▾' : '▸'}</span>}
                        </button>
                        {open && hasDetail && (
                          <div className="fade-in space-y-1.5 border-t border-line px-3 py-2 font-mono text-[11px] leading-5">
                            {r.err ? <div className="text-rose">threw: {r.err}</div> : (
                              <>
                                <div className="flex gap-2"><span className="w-16 shrink-0 text-inkfaint">expected</span><span className="text-green break-all">{r.expected}</span></div>
                                <div className="flex gap-2"><span className="w-16 shrink-0 text-inkfaint">actual</span><span className={(r.pass ? 'text-green' : 'text-rose') + ' break-all'}>{r.actual}</span></div>
                              </>
                            )}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
            {out && (out.error || (out.out && out.out.length > 0)) && (
              <div className="rounded-xl border border-line bg-codebg p-3">
                <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-inksoft">Console</div>
                <pre className="scroll-thin max-h-60 overflow-auto font-mono text-[12px] leading-5">
                  {out.error && <div className="text-rose">{out.error}</div>}
                  {(() => {
                    // Collapse consecutive identical lines into one with a ×N
                    // badge (like browser devtools) — running tests calls the
                    // user's fn once per test, so a log inside it repeats.
                    const rows = [];
                    for (const o of (out.out || [])) {
                      const last = rows[rows.length - 1];
                      if (last && last.lvl === o.lvl && last.text === o.text) last.count++;
                      else rows.push({ lvl: o.lvl, text: o.text, count: 1 });
                    }
                    return rows.map((o, i) => (
                      <div key={i} className={o.lvl === 'error' ? 'text-rose' : o.lvl === 'warn' ? 'text-amber' : 'text-inksoft'}>
                        {o.text}
                        {o.count > 1 && <span className="ml-2 rounded bg-bg4 px-1.5 py-0.5 text-[10px] text-inkfaint">×{o.count}</span>}
                      </div>
                    ));
                  })()}
                </pre>
              </div>
            )}
          </>
        }
      />
      </div>
    </div>
  );
}

function DetailedSolution({ d }) {
  return (
    <div className="space-y-4 text-sm leading-relaxed text-inksoft">
      {d.problem && (
        <section>
          <h4 className="mb-1 font-semibold text-ink">1 · Understand the problem</h4>
          <p dangerouslySetInnerHTML={{ __html: d.problem }} />
        </section>
      )}
      {d.intuition && (
        <section>
          <h4 className="mb-1 font-semibold text-ink">2 · Intuition &amp; approach</h4>
          <p dangerouslySetInnerHTML={{ __html: d.intuition }} />
        </section>
      )}
      {Array.isArray(d.steps) && d.steps.length > 0 && (
        <section>
          <h4 className="mb-1 font-semibold text-ink">3 · Step by step</h4>
          <ol className="list-decimal space-y-1.5 pl-5">
            {d.steps.map((s, i) => (
              <li key={i} dangerouslySetInnerHTML={{ __html: s }} />
            ))}
          </ol>
        </section>
      )}
      {d.complexity && (
        <section>
          <h4 className="mb-1 font-semibold text-ink">4 · Complexity</h4>
          <p>
            <span className="font-mono text-teal">Time</span> {d.complexity.time}
            {d.complexity.space ? (
              <>
                {' · '}
                <span className="font-mono text-teal">Space</span> {d.complexity.space}
              </>
            ) : null}
          </p>
          {d.complexity.note && (
            <p className="mt-1 text-inkfaint" dangerouslySetInnerHTML={{ __html: d.complexity.note }} />
          )}
        </section>
      )}
      {Array.isArray(d.pitfalls) && d.pitfalls.length > 0 && (
        <section>
          <h4 className="mb-1 font-semibold text-ink">5 · Edge cases &amp; pitfalls</h4>
          <ul className="list-disc space-y-1.5 pl-5">
            {d.pitfalls.map((p, i) => (
              <li key={i} dangerouslySetInnerHTML={{ __html: p }} />
            ))}
          </ul>
        </section>
      )}
      {d.takeaway && (
        <section className="rounded-lg border border-line bg-bg3 p-3">
          <h4 className="mb-1 font-semibold text-amber">Key takeaway</h4>
          <p dangerouslySetInnerHTML={{ __html: d.takeaway }} />
        </section>
      )}
    </div>
  );
}
