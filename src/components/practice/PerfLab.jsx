import { useEffect, useState } from 'react';
import { perfScenarios, analysisWorkflow, perfStepsById } from '../../data/perfLab.js';
import CodeBlock from './CodeBlock.jsx';
import MobileBackBar from './MobileBackBar.jsx';
import { useMobileDetail } from '../../hooks/useMobileDetail.js';
import { useToast } from '../../context/ToastContext.jsx';
import { useProgress } from '../../context/ProgressContext.jsx';

const STORE = 'ffm_perf_v1';
const load = () => { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } };
const save = (s) => { try { localStorage.setItem(STORE, JSON.stringify(s)); } catch (e) { /* ignore */ } };

const FLAME_COLORS = ['#ff7a18', '#ffb000', '#4fd1c5', '#b794f6', '#9ae66e'];

function tone(metric, v) {
  if (metric === 'lcp') return v <= 2.5 ? 'text-green' : v <= 4 ? 'text-amber' : 'text-rose';
  if (metric === 'cls') return v <= 0.1 ? 'text-green' : v <= 0.25 ? 'text-amber' : 'text-rose';
  if (metric === 'inp') return v <= 200 ? 'text-green' : v <= 500 ? 'text-amber' : 'text-rose';
  if (metric === 'score') return v >= 90 ? 'text-green' : v >= 50 ? 'text-amber' : 'text-rose';
  return 'text-ink';
}

function CWV({ d }) {
  const tile = (label, val, metric, unit) => (
    <div className="rounded-lg border border-line bg-bg3/50 px-2.5 py-1.5 text-center">
      <div className="text-[9px] uppercase tracking-wide text-inkfaint">{label}</div>
      <div className={'font-mono text-sm font-semibold ' + tone(metric, val)}>{val}{unit}</div>
    </div>
  );
  return (
    <div className="grid grid-cols-4 gap-2">
      {tile('LCP', d.lcp, 'lcp', 's')}
      {tile('CLS', d.cls, 'cls', '')}
      {tile('INP', d.inp, 'inp', 'ms')}
      {tile('Perf', d.score, 'score', '')}
    </div>
  );
}

function Flame({ rows, max }) {
  const total = rows.reduce((s, r) => s + r.ms, 0);
  if (total === 0) {
    return <div className="flex flex-wrap gap-1.5">{rows.map((r, i) => <span key={i} className="rounded border border-line bg-bg3/60 px-2 py-0.5 text-[10px] text-inksoft">{r.name}</span>)}</div>;
  }
  return (
    <div>
      <div className="flex h-5 w-full overflow-hidden rounded" style={{ width: max ? (total / max) * 100 + '%' : '100%', minWidth: '40%' }}>
        {rows.map((r, i) => (
          <div key={i} title={r.name + ' · ' + r.ms + 'ms'} style={{ width: (r.ms / total) * 100 + '%', background: FLAME_COLORS[i % FLAME_COLORS.length] }} className="h-full" />
        ))}
      </div>
      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5">
        {rows.map((r, i) => (
          <span key={i} className="inline-flex items-center gap-1 text-[10px] text-inksoft">
            <span className="h-2 w-2 rounded-sm" style={{ background: FLAME_COLORS[i % FLAME_COLORS.length] }} />{r.name} <span className="text-inkfaint">{r.ms}ms</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function Profiler({ rows }) {
  const max = Math.max(1, ...rows.map((r) => r.ms));
  return (
    <table className="w-full text-[11px]">
      <thead><tr className="text-inkfaint"><th className="py-1 text-left font-medium">Component</th><th className="text-right font-medium">Renders</th><th className="text-right font-medium">ms</th></tr></thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i} className="border-t border-line">
            <td className="py-1 text-ink">{r.c}{r.note && <span className="text-inkfaint"> · {r.note}</span>}</td>
            <td className="text-right font-mono text-inksoft">{r.renders}</td>
            <td className="py-1 pl-2 text-right">
              <span className="inline-flex items-center gap-1.5">
                <span className="hidden h-1.5 rounded-full bg-amber sm:inline-block" style={{ width: 6 + (r.ms / max) * 48 + 'px' }} />
                <span className="font-mono text-inksoft">{r.ms}</span>
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Metrics({ label, cwv, flame, profiler, flameMax, accent }) {
  return (
    <div className="rounded-xl border border-line bg-bg2 p-3">
      <div className={'mb-2 text-xs font-semibold uppercase tracking-wide ' + accent}>{label}</div>
      <CWV d={cwv} />
      <div className="mt-3">
        <div className="mb-1 text-[10px] uppercase tracking-wide text-inkfaint">Render-cost breakdown (flamegraph-style)</div>
        <Flame rows={flame} max={flameMax} />
      </div>
      <div className="mt-3">
        <div className="mb-1 text-[10px] uppercase tracking-wide text-inkfaint">Profiler</div>
        <Profiler rows={profiler} />
      </div>
    </div>
  );
}

function Workflow({ open, onToggle }) {
  return (
    <div className="rounded-2xl border border-line bg-bg2">
      <button onClick={onToggle} className="flex w-full items-center justify-between gap-3 p-4 text-left">
        <span className="min-w-0">
          <span className="block text-sm font-semibold text-ink">How to analyse performance with DevTools</span>
          <span className="block text-[11px] text-inkfaint">A repeatable method — measure a baseline, profile, fix one thing, re-measure.</span>
        </span>
        <span className="shrink-0 text-inkfaint">{open ? '\u25be Hide' : '\u25b8 Show'}</span>
      </button>
      {open && (
        <div className="border-t border-line p-4 pt-3">
          <ol className="space-y-3">
            {analysisWorkflow.map((st, i) => (
              <li key={i}>
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-amber text-[10px] font-bold text-bg">{i + 1}</span>
                  <span className="text-sm font-medium text-ink">{st.stage}</span>
                  <span className="rounded border border-line px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-teal">{st.tool}</span>
                </div>
                <ul className="ml-7 space-y-0.5">
                  {st.steps.map((x, j) => <li key={j} className="text-[12px] leading-relaxed text-inksoft">\u2022 {x}</li>)}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

export default function PerfLab({ initial }) {
  const toast = useToast();
  const plan = useProgress();
  const [store, setStore] = useState(load);
  const [id, setId] = useState(perfScenarios[0].id);
  const { showDetail, openDetail, backToList, listClass, detailClass } = useMobileDetail();
  const s = perfScenarios.find((x) => x.id === id);
  const rec = store[id] || {};
  const [picked, setPicked] = useState(rec.picked != null ? rec.picked : null);
  const [revealed, setRevealed] = useState(!!rec.revealed);
  const [showFlow, setShowFlow] = useState(false);

  useEffect(() => {
    if (initial && initial.refId && perfScenarios.some((x) => x.id === initial.refId)) { setId(initial.refId); openDetail(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial && initial.nonce]);

  function selectS(nextId) {
    const r = store[nextId] || {};
    setId(nextId); setPicked(r.picked != null ? r.picked : null); setRevealed(!!r.revealed);
    openDetail();
  }
  function persist(next) { setStore((prev) => { const n = { ...prev, [id]: { ...prev[id], ...next } }; save(n); return n; }); }
  function answer(i) {
    if (picked != null) return;
    setPicked(i);
    const correct = i === s.answer;
    persist({ picked: i });
    if (plan && plan.recordPractice) plan.recordPractice('perf', id, { correct });
    toast(correct ? 'Correct diagnosis ✓' : 'Not quite — see the root cause', correct ? 'success' : 'info');
    setRevealed(true);
    persist({ revealed: true });
  }

  const flameMax = Math.max(s.flameBefore.reduce((a, r) => a + r.ms, 0), s.flameAfter.reduce((a, r) => a + r.ms, 0)) || 1;
  const solved = (x) => { const r = store[x]; return r && r.picked === perfScenarios.find((p) => p.id === x).answer; };

  return (
    <div className="space-y-5">
      <Workflow open={showFlow} onToggle={() => setShowFlow((v) => !v)} />
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      <aside className={'lg:sticky lg:top-20 lg:self-start ' + listClass}>
        <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-inksoft">Performance lab <span className="text-inkfaint">({perfScenarios.length})</span></div>
        <ul className="scroll-thin flex max-h-[34vh] gap-1.5 overflow-auto pb-1 lg:max-h-[74vh] lg:flex-col lg:pr-1">
          {perfScenarios.map((x) => (
            <li key={x.id} className="shrink-0 lg:shrink">
              <button onClick={() => selectS(x.id)} className={'flex w-full items-center gap-2 whitespace-nowrap rounded-lg border px-3 py-2 text-left text-sm transition lg:whitespace-normal ' + (x.id === id ? 'border-amber/60 bg-amber/15 text-amber' : 'border-line bg-bg2 text-inksoft hover:text-ink')}>
                <span className={'h-1.5 w-1.5 shrink-0 rounded-full ' + (solved(x.id) ? 'bg-green' : store[x.id] ? 'bg-amber/70' : 'bg-inkfaint/40')} />
                <span className="flex-1">{x.title}</span>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <section className={'min-w-0 ' + detailClass}>
        <MobileBackBar onBack={backToList} title={s.title} label="scenarios" />
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-rose/15 px-2 py-0.5 text-[11px] font-medium text-rose">{s.metric}</span>
          <span className="rounded-full border border-line px-2 py-0.5 text-[11px] text-inksoft">{s.task}</span>
        </div>
        <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">{s.title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-inksoft">{s.symptom}</p>

        <p className="mt-3 rounded-lg border border-line bg-bg2 px-3 py-2 text-[11px] leading-relaxed text-inkfaint">
          The metrics, flamegraph and profiler below are <span className="text-inksoft">illustrative models</span> to practise reading the tools and reasoning about impact — they are not captured from a live Lighthouse / Chrome / React Profiler run.
        </p>

        <div className="mt-3">
          <Metrics label="Before" cwv={s.before} flame={s.flameBefore} profiler={s.profilerBefore} flameMax={flameMax} accent="text-rose" />
        </div>

        <div className="mt-4">
          <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-inksoft">The code</div>
          <CodeBlock code={s.code} language="jsx" />
        </div>

        {/* diagnose */}
        <div className="mt-4 rounded-xl border border-line bg-bg2 p-4">
          <div className="mb-2 text-sm font-medium text-ink">{s.diagnoseQ}</div>
          <div className="space-y-2">
            {s.choices.map((c, i) => {
              const isPicked = picked === i;
              const isAnswer = i === s.answer;
              let cls = 'border-line bg-bg3/40 text-inksoft hover:text-ink';
              if (picked != null) {
                if (isAnswer) cls = 'border-green/60 bg-green/10 text-green';
                else if (isPicked) cls = 'border-rose/60 bg-rose/10 text-rose';
                else cls = 'border-line bg-bg3/30 text-inkfaint';
              }
              return (
                <button key={i} onClick={() => answer(i)} disabled={picked != null}
                  className={'flex w-full items-start gap-2.5 rounded-lg border px-3 py-2 text-left text-[13px] transition ' + cls}>
                  <span className="mt-0.5 shrink-0 font-mono text-[11px]">{String.fromCharCode(65 + i)}</span>
                  <span>{c}</span>
                  {picked != null && isAnswer && <span className="ml-auto shrink-0 text-[11px]">✓</span>}
                </button>
              );
            })}
          </div>
        </div>

        {revealed && (
          <div className="fade-in mt-4 space-y-4">
            <div className="rounded-xl border border-amber/40 bg-amber/[0.06] p-4">
              <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-amber">Root cause</div>
              <p className="text-sm leading-relaxed text-inksoft">{s.cause}</p>
            </div>

            <div>
              <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-violet">Analyse &amp; fix — step by step (DevTools)</div>
              <ol className="space-y-1.5">
                {(perfStepsById[id] || []).map((st, i) => (
                  <li key={i} className="flex items-start gap-2.5 rounded-lg border border-line bg-bg2 px-3 py-2">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-violet/15 text-[10px] font-semibold text-violet">{i + 1}</span>
                    <span className="min-w-0">
                      <span className="mr-1.5 rounded border border-line px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-inkfaint">{st.tool}</span>
                      <span className="text-[12.5px] leading-relaxed text-inksoft">{st.text}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            <div>
              <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-teal">The fix</div>
              <ul className="mb-2 space-y-1">
                {s.fixNotes.map((n, i) => <li key={i} className="text-[12.5px] leading-relaxed text-inksoft">• {n}</li>)}
              </ul>
              <CodeBlock code={s.fix} language="jsx" />
            </div>

            <Metrics label="After the fix" cwv={s.after} flame={s.flameAfter} profiler={s.profilerAfter} flameMax={flameMax} accent="text-green" />
          </div>
        )}
      </section>
      </div>
    </div>
  );
}
