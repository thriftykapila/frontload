import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import SearchableSelect from '../ui/SearchableSelect.jsx';
import { cssChallenges } from '../../data/cssChallenges.js';
import CodeEditor from './CodeEditor.jsx';
import MobileBackBar from './MobileBackBar.jsx';
import { useMobileDetail } from '../../hooks/useMobileDetail.js';
import { useToast } from '../../context/ToastContext.jsx';
import { useConfirm } from '../../context/ConfirmContext.jsx';
import { scoreMatch } from '../../lib/rasterize.js';
import { celebrate } from '../../lib/celebrate.js';
import { makeCard, downloadCard, copyCard } from '../../lib/shareCard.js';
import { useProgress } from '../../context/ProgressContext.jsx';

const STORE = 'ffm_css_v1';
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

// Self-contained document for a fixed canvas. No scripts run (sandbox=""),
// so these are pure HTML+CSS renders.
function buildDoc(html, w, h) {
  return [
    '<!doctype html><html><head><meta charset="utf-8">',
    '<style>html,body{margin:0;padding:0;width:' + w + 'px;height:' + h + 'px;overflow:hidden}*{box-sizing:border-box}</style>',
    '</head><body>',
    html || '',
    '</body></html>',
  ].join('');
}

function useMedia(query) {
  const [m, setM] = useState(() => (typeof window !== 'undefined' ? window.matchMedia(query).matches : false));
  useEffect(() => {
    const mq = window.matchMedia(query);
    const h = (e) => setM(e.matches);
    setM(mq.matches);
    mq.addEventListener('change', h);
    return () => mq.removeEventListener('change', h);
  }, [query]);
  return m;
}

function useWidth(ref) {
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    if (!ref.current) return;
    const el = ref.current;
    const update = () => setW(el.clientWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return w;
}

// One scaled canvas render. The iframe stays at native w×h and is visually scaled.
// sandbox="allow-same-origin" lets the srcDoc document paint reliably across
// browsers (incl. StackBlitz/WebContainers); no scripts run, so it stays safe.
function Frame({ html, w, h, scale, blend }) {
  const s = scale > 0 ? scale : 1;
  return (
    <div className="relative overflow-hidden rounded" style={{ width: w * s, height: h * s, background: '#fff' }}>
      <iframe
        title="css-canvas"
        sandbox="allow-same-origin"
        srcDoc={buildDoc(html, w, h)}
        style={{
          width: w,
          height: h,
          border: 0,
          background: '#fff',
          position: 'absolute',
          top: 0,
          left: 0,
          transformOrigin: 'top left',
          transform: 'scale(' + s + ')',
          mixBlendMode: blend || 'normal',
        }}
      />
    </div>
  );
}

const btnGhost = 'rounded-lg border border-line bg-bg2 px-3 py-2 text-sm text-inksoft transition hover:text-ink';

function CheckToggle({ label, on, onClick }) {
  return (
    <button onClick={onClick} className="flex items-center gap-2 text-sm transition" aria-pressed={on}>
      <span
        className={
          'grid h-[18px] w-[18px] place-items-center rounded border transition ' +
          (on ? 'border-amber bg-amber text-bg' : 'border-inkfaint/50 bg-transparent text-transparent')
        }
      >
        <svg aria-hidden="true" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12l5 5L20 6" />
        </svg>
      </span>
      <span className={on ? 'text-ink' : 'text-inksoft'}>{label}</span>
    </button>
  );
}

export default function CssChallenges({ initial }) {
  const toast = useToast();
  const confirm = useConfirm();
  const wide = useMedia('(min-width: 768px)');

  const [store, setStore] = useState(load);
  const [id, setId] = useState(cssChallenges[0].id);
  const { showDetail, openDetail, backToList, listClass, detailClass } = useMobileDetail();
  const plan = useProgress();
  const ch = cssChallenges.find((c) => c.id === id);
  const saved = store[id] || {};

  const [html, setHtml] = useState(saved.html ?? ch.starter);
  const [committed, setCommitted] = useState(saved.html ?? ch.starter);
  const [view, setView] = useState('split'); // split | slide | diff
  const [slide, setSlide] = useState(50);
  const [showHints, setShowHints] = useState(false);
  const [solutionShown, setSolutionShown] = useState(false);
  const [scoring, setScoring] = useState(false);
  const [score, setScore] = useState(null);
  const [heatmap, setHeatmap] = useState(null);
  const [scoreErr, setScoreErr] = useState(null);

  const stageRef = useRef(null);
  const measureRef = useRef(null);
  const stageW = useWidth(measureRef);
  const debTimer = useRef(null);
  const dragging = useRef(false);

  function selectChallenge(nextId) {
    const next = cssChallenges.find((c) => c.id === nextId);
    const s = store[nextId] || {};
    setId(nextId);
    setHtml(s.html ?? next.starter);
    setCommitted(s.html ?? next.starter);
    setShowHints(false);
    setSolutionShown(false);
    setScore(null); setHeatmap(null); setScoreErr(null);
    openDetail();
  }

  useEffect(() => {
    if (initial && initial.refId && cssChallenges.some((c) => c.id === initial.refId)) { setId(initial.refId); openDetail(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial && initial.nonce]);

  // persist + debounced live render
  useEffect(() => {
    setStore((prev) => {
      const next = { ...prev, [id]: { ...(prev[id] || {}), html, done: (prev[id] || {}).done } };
      save(next);
      return next;
    });
    if (debTimer.current) clearTimeout(debTimer.current);
    debTimer.current = setTimeout(() => setCommitted(html), 600);
    return () => clearTimeout(debTimer.current);
     
  }, [html, id]);

  function run() {
    if (debTimer.current) clearTimeout(debTimer.current);
    setCommitted(html);
  }
  async function reset() {
    const ok = await confirm({ title: 'Reset code', message: 'Reset this challenge back to the starter? Your CSS will be lost.', confirmText: 'Reset', danger: true });
    if (!ok) return;
    setHtml(ch.starter);
    setCommitted(ch.starter);
    setSolutionShown(false);
    toast('Reset to starter', 'info');
  }
  async function loadSolution() {
    const ok = await confirm({ title: 'Load reference solution', message: 'This replaces your code with one working solution (there are many).', confirmText: 'Load it' });
    if (!ok) return;
    setHtml(ch.solution);
    setCommitted(ch.solution);
    setSolutionShown(true);
    toast('Reference solution loaded', 'success');
  }
  function markMatched() {
    setStore((prev) => {
      const wasDone = prev[id] && prev[id].done;
      const next = { ...prev, [id]: { ...(prev[id] || {}), html, done: !wasDone } };
      save(next);
      return next;
    });
    const nowDone = !(store[id] && store[id].done);
    if (nowDone) celebrate();
    if (plan && plan.recordPractice) plan.recordPractice('css', id, { solved: nowDone });
    toast(nowDone ? 'Marked as matched ✓' : 'Unmarked', nowDone ? 'success' : 'info');
  }

  async function scoreNow() {
    setScoring(true); setScoreErr(null);
    try {
      const r = await scoreMatch(html, ch.solution, ch.width, ch.height);
      setScore(r.score); setHeatmap(r.heatmap);
      if (plan && plan.recordPractice) plan.recordPractice('css', id, { score: r.score / 100, solved: r.score >= 99 });
      if (r.score >= 99) { celebrate(); toast('Pixel-perfect — ' + r.score + '%! ', 'success'); }
      else toast('Pixel match: ' + r.score + '%', r.score >= 90 ? 'success' : 'info');
    } catch (e) {
      setScore(null); setHeatmap(null);
      setScoreErr('Your browser blocked reading the rendered pixels, so an exact score is not available here. Use Slide & Compare and Diff instead — they always work.');
    }
    setScoring(false);
  }
  async function share() {
    const card = makeCard({
      title: ch.title,
      subtitle: 'CSS Challenge · ' + ch.width + '×' + ch.height,
      accent: '#4fd1c5',
      stats: [
        { label: 'Match', value: score != null ? score + '%' : '—', sub: score != null ? 'pixel score' : 'run Score first' },
        { label: 'Chars', value: html.length, sub: 'HTML length' },
      ],
      note: 'Recreated the target with hand-written HTML + CSS in Frontload.',
    });
    const ok = await copyCard(card);
    if (ok) toast('Result card copied to clipboard', 'success');
    else { await downloadCard(card, 'css-' + ch.id + '.png'); toast('Result card downloaded', 'success'); }
  }

  // slider drag
  function onStagePointer(e) {
    if (!dragging.current || !stageRef.current) return;
    const r = stageRef.current.getBoundingClientRect();
    setSlide(Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)));
  }

  const { width: W, height: H } = ch;
  const gap = 12;
  const innerW = Math.max(0, stageW - 24); // minus p-3 padding
  const panelW = wide && view === 'split' ? (innerW - gap) / 2 : innerW;
  const scale = innerW > 0 ? Math.min(1, panelW / W) : 0;
  const contentW = W * scale;
  const contentH = H * scale;
  const sizeLabel = W + 'px × ' + H + 'px';
  const done = store[id] && store[id].done;

  return (
    <div className="min-w-0">
      {/* challenge list (mobile master-detail only; desktop uses the switcher) */}
      <aside className={'lg:hidden ' + listClass}>
        <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-inksoft">Targets</div>
        <ul className="scroll-thin flex max-h-[34vh] gap-1.5 overflow-auto pb-1 lg:max-h-[70vh] lg:flex-col lg:pr-1">
          {cssChallenges.map((c) => {
            const s = store[c.id];
            return (
              <li key={c.id} className="shrink-0 lg:shrink">
                <button
                  onClick={() => selectChallenge(c.id)}
                  className={
                    'flex w-full items-center gap-2 whitespace-nowrap rounded-lg border px-3 py-2 text-left text-sm transition lg:whitespace-normal ' +
                    (c.id === id ? 'border-amber/60 bg-amber/15 text-amber' : 'border-line bg-bg2 text-inksoft hover:text-ink')
                  }
                >
                  <span className={'h-1.5 w-1.5 shrink-0 rounded-full ' + (s && s.done ? 'bg-green' : s ? 'bg-amber/60' : 'bg-inkfaint/40')} />
                  <span className="flex-1">{c.title}</span>
                  <span className="hidden text-[10px] text-inkfaint lg:inline">{c.difficulty}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="pt-2 text-[11px] leading-relaxed text-inkfaint">
          Recreate each target with HTML + CSS on a fixed canvas. No JavaScript runs — pure markup and styles, CSS Battle–style.
        </p>
      </aside>

      {/* workspace */}
      <section className={'min-w-0 ' + detailClass}>
        <MobileBackBar onBack={backToList} title={ch.title} label="challenges" />
        <div className="mb-3 hidden lg:block">
          <label className="mb-1 block font-mono text-[10px] uppercase tracking-wide text-inkfaint">Target</label>
          <SearchableSelect
            value={id}
            onChange={selectChallenge}
            options={cssChallenges.map((c) => ({ value: c.id, label: c.title + ' · ' + c.difficulty }))}
            ariaLabel="Choose a CSS challenge"
            className="max-w-md"
          />
        </div>
        <header className="mb-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">{ch.title}</h2>
            <span className="rounded-full bg-bg3 px-2 py-0.5 text-[11px] text-inksoft">{ch.difficulty}</span>
            <span className="rounded-full border border-line px-2 py-0.5 text-[10px] text-inkfaint">{sizeLabel}</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-inksoft">{ch.prompt}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="text-[11px] uppercase tracking-wide text-inkfaint">Palette</span>
            {ch.colors.map((hex) => (
              <button
                key={hex}
                onClick={() => { navigator.clipboard && navigator.clipboard.writeText(hex); toast('Copied ' + hex, 'success'); }}
                title={'Copy ' + hex}
                className="flex items-center gap-1.5 rounded-md border border-line bg-bg2 py-0.5 pl-1 pr-2 font-mono text-[11px] text-inksoft transition hover:text-ink"
              >
                <span className="h-3.5 w-3.5 rounded-sm" style={{ background: hex }} />
                {hex}
              </button>
            ))}
          </div>
        </header>

        <div className="mb-3 flex flex-wrap gap-2">
          <button onClick={run} className="rounded-lg bg-amber px-4 py-2 text-sm font-semibold text-bg transition hover:bg-amber2">Run ▷</button>
          <button onClick={reset} className={btnGhost}>Reset</button>
          <button onClick={() => setShowHints((s) => !s)} className={btnGhost}>{showHints ? 'Hide hints' : 'Hints'}</button>
          <button onClick={loadSolution} className={btnGhost}>Reference solution</button>
          <button onClick={markMatched} className={done ? 'rounded-lg border border-green/50 bg-green/10 px-3 py-2 text-sm text-green transition' : btnGhost}>
            {done ? 'Matched ✓' : 'Mark as matched'}
          </button>
          <button onClick={scoreNow} disabled={scoring} className="rounded-lg border border-teal/50 bg-teal/10 px-3 py-2 text-sm font-semibold text-teal transition hover:bg-teal/20 disabled:opacity-60">
            {scoring ? 'Scoring…' : 'Score ⊹'}
          </button>
          <button onClick={share} className={btnGhost}>Share</button>
          <span className="ml-auto self-center rounded-lg border border-line bg-bg2 px-3 py-2 font-mono text-xs text-inksoft" title="Characters of HTML — the CSS Battle code-golf metric">
            {html.length} chars
          </span>
        </div>

        {(score != null || scoreErr) && (
          <div className="fade-in mb-3 rounded-xl border border-line bg-bg2 p-4">
            {scoreErr ? (
              <p className="text-sm text-inksoft">{scoreErr}</p>
            ) : (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <div className={'font-display text-3xl font-semibold ' + (score >= 99 ? 'text-green' : score >= 90 ? 'text-amber' : 'text-inksoft')}>{score}%</div>
                  <div className="text-xs text-inkfaint">pixel match<br />vs the target</div>
                </div>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-bg4">
                  <div className={'h-full rounded-full transition-all ' + (score >= 99 ? 'bg-green' : score >= 90 ? 'bg-amber' : 'bg-rose')} style={{ width: score + '%' }} />
                </div>
                {heatmap && (
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] uppercase tracking-wide text-inkfaint">Mismatch map</span>
                    <img src={heatmap} alt="Mismatch heatmap" width={ch.width} height={ch.height} className="rounded border border-line" style={{ width: 120, height: (120 * ch.height) / ch.width, background: '#111' }} />
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {showHints && (
          <ol className="fade-in mb-3 list-decimal space-y-1 rounded-xl border border-line bg-bg2 p-4 pl-8 text-sm text-inksoft">
            {ch.hints.map((h, i) => (<li key={i}>{h}</li>))}
          </ol>
        )}
        {solutionShown && (
          <div className="fade-in mb-3 rounded-xl border border-teal/40 bg-teal/5 p-3 text-xs text-inksoft">
            Reference solution loaded — there's usually more than one way and shorter answers score better. Reset to try your own.
          </div>
        )}

        {/* compare stage */}
        <div className="overflow-hidden rounded-xl border border-line bg-bg2">
          {/* header strip (CSS Battle style) */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-3 py-2">
            <span className="text-sm font-semibold text-ink">Code output</span>
            <div className="flex items-center gap-4">
              <CheckToggle label="Slide & Compare" on={view === 'slide'} onClick={() => setView((v) => (v === 'slide' ? 'split' : 'slide'))} />
              <CheckToggle label="Diff" on={view === 'diff'} onClick={() => setView((v) => (v === 'diff' ? 'split' : 'diff'))} />
            </div>
            <div className="ml-auto flex items-center gap-3">
              <span className="text-sm font-semibold text-ink">Recreate this target</span>
              <span className="font-mono text-xs text-inkfaint">{sizeLabel}</span>
            </div>
          </div>

          <div ref={measureRef} className="bg-bg p-3">
            {view === 'split' && (
              <div className="flex flex-col gap-3 md:flex-row md:items-start">
                <div className="flex flex-col items-center gap-1.5">
                  <Frame html={committed} w={W} h={H} scale={scale} />
                  <span className="text-[10px] uppercase tracking-wide text-inkfaint">Your output</span>
                </div>
                <div className="hidden self-stretch border-l border-line md:block" />
                <div className="flex flex-col items-center gap-1.5">
                  <Frame html={ch.solution} w={W} h={H} scale={scale} />
                  <span className="text-[10px] uppercase tracking-wide text-inkfaint">Target</span>
                </div>
              </div>
            )}

            {view === 'slide' && (
              <div className="flex flex-col items-center gap-2">
                <div
                  ref={stageRef}
                  className="relative select-none touch-none"
                  style={{ width: contentW, height: contentH }}
                  onPointerDown={(e) => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); onStagePointer(e); }}
                  onPointerMove={onStagePointer}
                  onPointerUp={(e) => { dragging.current = false; e.currentTarget.releasePointerCapture(e.pointerId); }}
                >
                  {/* target underneath (visual only — must not eat drag events) */}
                  <div className="pointer-events-none absolute inset-0"><Frame html={ch.solution} w={W} h={H} scale={scale} /></div>
                  {/* your output clipped to slider width */}
                  <div className="pointer-events-none absolute inset-y-0 left-0 overflow-hidden" style={{ width: (slide / 100) * contentW }}>
                    <div style={{ width: contentW, height: contentH }}><Frame html={committed} w={W} h={H} scale={scale} /></div>
                  </div>
                  {/* transparent drag surface above the iframes */}
                  <div className="absolute inset-0 z-10 cursor-col-resize" aria-hidden="true" />
                  {/* handle */}
                  <div className="pointer-events-none absolute inset-y-0 z-20" style={{ left: (slide / 100) * contentW - 1 }}>
                    <div className="h-full w-0.5 bg-amber" />
                    <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-amber bg-bg px-1.5 py-0.5 text-[10px] text-amber">↔</div>
                  </div>
                </div>
                <span className="text-[11px] text-inkfaint">Drag across the canvas — left of the line is <span className="text-inksoft">your output</span>, right is the <span className="text-inksoft">target</span>.</span>
              </div>
            )}

            {view === 'diff' && (
              <div className="flex flex-col items-center gap-2">
                <div className="relative" style={{ width: contentW, height: contentH, isolation: 'isolate', background: '#000' }}>
                  <div className="absolute inset-0"><Frame html={ch.solution} w={W} h={H} scale={scale} /></div>
                  <div className="absolute inset-0"><Frame html={committed} w={W} h={H} scale={scale} blend="difference" /></div>
                </div>
                <span className="text-[11px] text-inkfaint">Identical pixels turn <span className="text-inksoft">black</span>; any colour is a mismatch. Aim for an all-black canvas.</span>
              </div>
            )}
          </div>
        </div>

        {/* editor */}
        <div className="mt-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono text-xs text-amber">index.html</span>
            <span className="text-[11px] text-inkfaint">⌘/Ctrl+Enter to run</span>
          </div>
          <CodeEditor value={html} onChange={setHtml} onRunTests={run} language="html" />
        </div>
      </section>
    </div>
  );
}
