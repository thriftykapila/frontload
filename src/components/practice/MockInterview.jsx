import { useEffect, useMemo, useRef, useState } from 'react';
import { quizQuestions } from '../../data/quizQuestions.js';
import { uiChallenges } from '../../data/uiChallenges.js';
import MultiFileEditor from './MultiFileEditor.jsx';
import ReactPreview from './ReactPreview.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useConfirm } from '../../context/ConfirmContext.jsx';
import { useProgress } from '../../context/ProgressContext.jsx';
import { celebrate } from '../../lib/celebrate.js';
import { makeCard, copyCard, downloadCard } from '../../lib/shareCard.js';

// Self-contained system-design prompts (kept independent of the System Design tab).
const DESIGN_PROMPTS = [
  { title: 'Design a typeahead / autocomplete search', prompt: 'Design the front-end for a search box that suggests results as the user types (think the search bar on a large e-commerce site). Walk through requirements, the component/data model, network strategy, and how you keep it fast and accessible.' },
  { title: 'Design a news feed', prompt: 'Design an infinite, real-time-ish news feed (posts with media, likes, comments). Cover data fetching/pagination, rendering performance for long lists, optimistic interactions, and accessibility.' },
  { title: 'Design a collaborative document editor', prompt: 'Design the front-end for a Google-Docs-style editor where multiple people edit simultaneously. Cover the data/sync model (OT vs CRDT), conflict handling, offline, and how you keep typing smooth.' },
  { title: 'Design a Kanban board', prompt: 'Design a Trello-style board with draggable cards across columns. Cover the data model, drag-and-drop interactions, optimistic updates with rollback, keyboard accessibility, and performance with many cards.' },
  { title: 'Design an image gallery / lightbox', prompt: 'Design a responsive media gallery with a full-screen lightbox. Cover image loading strategy (lazy/responsive), virtualization, keyboard/focus management in the lightbox, and perceived performance.' },
];

const RUBRIC = [
  { key: 'requirements', label: 'Requirements & scope', good: 'Clarified users, constraints, and explicit in/out-of-scope before designing.' },
  { key: 'dataModel', label: 'Component & data model', good: 'Named the key components, state ownership, and the API/data shape.' },
  { key: 'tradeoffs', label: 'Trade-offs & decisions', good: 'Offered options and justified choices (e.g. SSR vs CSR, library vs hand-rolled).' },
  { key: 'a11y', label: 'Accessibility', good: 'Addressed semantics, keyboard, focus, and screen-reader behaviour proactively.' },
  { key: 'perf', label: 'Performance & scale', good: 'Covered list virtualization, caching, bundle/render cost, and degradation.' },
];
const LEVELS = ['Missing', 'Basic', 'Solid', 'Strong'];

const LOOP = [
  { round: 'Recruiter screen', time: '~30 min', note: 'Motivation, background, logistics, level calibration.', sim: false },
  { round: 'Technical phone screen', time: '45–60 min', note: 'One coding problem — narrate your thinking while you solve.', sim: true },
  { round: 'Take-home / online assessment', time: 'varies', note: 'Sometimes: build a small feature with clean code and tests.', sim: false },
  { round: 'Onsite: machine coding', time: '45–60 min', note: 'Build a working UI component live, to a rubric.', sim: true },
  { round: 'Onsite: system design', time: '45–60 min', note: 'Front-end architecture, trade-offs, scale, a11y.', sim: true },
  { round: 'Onsite: behavioural', time: '45 min', note: 'Ownership, conflict, impact — usually STAR-structured.', sim: false },
  { round: 'Debrief & team match', time: '—', note: 'Interviewers align; recruiter discusses team & offer.', sim: false },
];

const PHASES = [
  { key: 'warmup', label: 'Warm-up', mins: 5 },
  { key: 'coding', label: 'Machine coding', mins: 25 },
  { key: 'design', label: 'System design', mins: 15 },
];

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function pick(arr, n) {
  return shuffle(arr).slice(0, n);
}
function fmt(s) {
  const m = Math.floor(s / 60);
  const ss = String(s % 60).padStart(2, '0');
  return m + ':' + ss;
}

const btnGhost = 'rounded-lg border border-line bg-bg2 px-3 py-2 text-sm text-inksoft transition hover:text-ink';

export default function MockInterview() {
  const toast = useToast();
  const confirm = useConfirm();
  const progress = useProgress();

  const [phase, setPhase] = useState('intro'); // intro | warmup | coding | design | debrief
  const [lengthMin, setLengthMin] = useState(45);
  const [secondsLeft, setSecondsLeft] = useState(45 * 60);
  const [running, setRunning] = useState(false);

  // round content (chosen at start)
  const [warmup, setWarmup] = useState([]); // [{q, options, correct, topic, id}]
  const [wIdx, setWIdx] = useState(0);
  const [wPicked, setWPicked] = useState(null);
  const [wAnswers, setWAnswers] = useState([]); // booleans

  const [coding, setCoding] = useState(null);
  const [files, setFiles] = useState({ jsx: '', css: '' });
  const [active, setActive] = useState('jsx');
  const [runNonce, setRunNonce] = useState(0);
  const [codingDone, setCodingDone] = useState([]);

  const [design, setDesign] = useState(null);
  const [notes, setNotes] = useState('');
  const [scores, setScores] = useState({});

  const timerRef = useRef(null);

  useEffect(() => {
    if (!running) return;
    timerRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(timerRef.current);
          setRunning(false);
          toast("Time's up — wrap up your current thought", 'error');
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [running, toast]);

  // celebrate a strong debrief — hook runs every render, gated by phase inside
  useEffect(() => {
    if (phase !== 'debrief') return;
    const wPct = warmup.length ? Math.round((wAnswers.filter(Boolean).length / warmup.length) * 100) : 0;
    const cPct = coding && coding.criteria.length ? Math.round((codingDone.length / coding.criteria.length) * 100) : 0;
    const dPct = Math.round((RUBRIC.reduce((s, r) => s + (scores[r.key] || 0), 0) / 15) * 100);
    if (Math.round((wPct + cPct + dPct) / 3) >= 80) celebrate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  function startRound() {
    const wq = pick(quizQuestions, 4).map((q) => {
      const order = shuffle(q.options.map((opt, i) => ({ opt, i })));
      return { id: q.id, q: q.q, topic: q.topic, explanation: q.explanation, options: order.map((o) => o.opt), correct: order.findIndex((o) => o.i === 0) };
    });
    const c = pick(uiChallenges, 1)[0];
    const d = pick(DESIGN_PROMPTS, 1)[0];
    setWarmup(wq);
    setWIdx(0); setWPicked(null); setWAnswers([]);
    setCoding(c);
    setFiles({ jsx: c.starter.jsx, css: c.starter.css });
    setActive('jsx'); setRunNonce(1); setCodingDone([]);
    setDesign(d); setNotes(''); setScores({});
    setSecondsLeft(lengthMin * 60);
    setRunning(true);
    setPhase('warmup');
  }

  async function quit() {
    const ok = await confirm({ title: 'End the round?', message: 'This ends the mock interview and discards the current attempt.', confirmText: 'End round', danger: true });
    if (!ok) return;
    setRunning(false);
    setPhase('intro');
  }

  // warm-up handlers
  function answerWarmup(i) {
    if (wPicked != null) return;
    setWPicked(i);
    const correct = i === warmup[wIdx].correct;
    setWAnswers((a) => a.concat(correct));
    if (progress && progress.recordReview) progress.recordReview('quiz:' + warmup[wIdx].id, correct);
  }
  function nextWarmup() {
    if (wIdx + 1 < warmup.length) { setWIdx(wIdx + 1); setWPicked(null); }
    else setPhase('coding');
  }

  function toggleCriterion(i) {
    setCodingDone((d) => (d.includes(i) ? d.filter((x) => x !== i) : d.concat(i)));
  }
  function setScore(key, val) {
    setScores((s) => ({ ...s, [key]: val }));
  }

  function finish() {
    setRunning(false);
    setPhase('debrief');
  }

  // ---------- INTRO ----------
  if (phase === 'intro') {
    return (
      <div className="mx-auto max-w-3xl">
        <h2 className="font-display text-2xl font-semibold text-ink">Timed mock interview</h2>
        <p className="mt-2 text-sm leading-relaxed text-inksoft">
          The skill that fails people in senior loops usually isn&apos;t knowledge — it&apos;s performing under a clock and structuring an answer. This bundles a realistic round into one sitting: a quick MCQ warm-up, a live machine-coding task, and a system-design prompt scored against a rubric. One clock runs the whole time.
        </p>

        <div className="mt-6 rounded-2xl border border-line bg-bg2 p-5">
          <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-amber">What a typical product-company loop looks like</div>
          <ol className="relative space-y-0">
            {LOOP.map((r, i) => (
              <li key={i} className="flex gap-3 pb-4 last:pb-0">
                <div className="flex flex-col items-center">
                  <span className={'grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ' + (r.sim ? 'bg-amber text-bg' : 'border border-line bg-bg3 text-inksoft')}>{i + 1}</span>
                  {i < LOOP.length - 1 && <span className="mt-1 w-px flex-1 bg-line" />}
                </div>
                <div className="pb-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-ink">{r.round}</span>
                    <span className="text-[11px] text-inkfaint">{r.time}</span>
                    {r.sim && <span className="rounded-full bg-amber/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber">simulated here</span>}
                  </div>
                  <p className="mt-0.5 text-sm text-inksoft">{r.note}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-6 rounded-2xl border border-line bg-bg2 p-5">
          <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-inksoft">Round length</div>
          <div className="flex flex-wrap gap-2">
            {[30, 45, 60].map((m) => (
              <button
                key={m}
                onClick={() => { setLengthMin(m); setSecondsLeft(m * 60); }}
                className={'rounded-lg border px-4 py-2 text-sm font-medium transition ' + (lengthMin === m ? 'border-amber/60 bg-amber/15 text-amber' : 'border-line bg-bg3 text-inksoft hover:text-ink')}
              >
                {m} min
              </button>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-inkfaint">
            Suggested split: {PHASES.map((p, i) => (i ? ', ' : '') + p.label.toLowerCase() + ' ~' + p.mins + 'm')}. The clock is shared — practise pacing yourself across all three.
          </p>
          <button onClick={startRound} className="mt-4 rounded-lg bg-amber px-5 py-2.5 text-sm font-semibold text-bg transition hover:bg-amber2">
            Start the round ▷
          </button>
        </div>
      </div>
    );
  }

  // ---------- shared phase bar ----------
  const lowTime = secondsLeft <= 60;
  const phaseBar = (
    <div className="mb-5 flex flex-wrap items-center gap-3 rounded-xl border border-line bg-bg2 px-3 py-2">
      <div className="flex flex-wrap gap-1.5">
        {PHASES.map((p) => (
          <span
            key={p.key}
            className={
              'rounded-full px-3 py-1 text-xs font-medium ' +
              (phase === p.key ? 'bg-amber text-bg' : 'bg-bg3 text-inksoft')
            }
          >
            {p.label}
          </span>
        ))}
      </div>
      <div className="ml-auto flex items-center gap-2">
        <span className={'font-mono text-lg font-semibold tabular-nums ' + (lowTime ? 'text-rose' : 'text-ink')}>{fmt(secondsLeft)}</span>
        <button onClick={() => setRunning((r) => !r)} className={btnGhost} title={running ? 'Pause' : 'Resume'}>
          {running ? 'Pause' : 'Resume'}
        </button>
        <button onClick={quit} className="rounded-lg border border-line bg-bg2 px-3 py-2 text-sm text-inksoft transition hover:text-rose">End</button>
      </div>
    </div>
  );

  // ---------- WARM-UP ----------
  if (phase === 'warmup') {
    const q = warmup[wIdx];
    const answered = wPicked != null;
    return (
      <div className="mx-auto max-w-3xl">
        {phaseBar}
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-ink">Warm-up · question {wIdx + 1} of {warmup.length}</h3>
          <span className="rounded-full border border-line px-2 py-0.5 text-[10px] text-inkfaint">{q.topic}</span>
        </div>
        <div className="rounded-2xl border border-line bg-bg2 p-5">
          <p className="text-sm leading-relaxed text-ink" dangerouslySetInnerHTML={{ __html: q.q }} />
          <div className="mt-4 space-y-2">
            {q.options.map((opt, i) => {
              const isCorrect = i === q.correct;
              const isPicked = i === wPicked;
              let cls = 'border-line bg-bg3 text-inksoft hover:text-ink';
              if (answered && isCorrect) cls = 'border-green/60 bg-green/10 text-green';
              else if (answered && isPicked) cls = 'border-rose/60 bg-rose/10 text-rose';
              return (
                <button
                  key={i}
                  disabled={answered}
                  onClick={() => answerWarmup(i)}
                  className={'block w-full rounded-lg border px-4 py-2.5 text-left text-sm transition ' + cls}
                  dangerouslySetInnerHTML={{ __html: opt }}
                />
              );
            })}
          </div>
          {answered && (
            <div className="fade-in mt-4 rounded-lg border border-line bg-bg3 p-3 text-sm text-inksoft">
              <span className={wPicked === q.correct ? 'font-semibold text-green' : 'font-semibold text-rose'}>
                {wPicked === q.correct ? 'Correct. ' : 'Not quite. '}
              </span>
              <span dangerouslySetInnerHTML={{ __html: q.explanation }} />
            </div>
          )}
          <div className="mt-4 flex justify-end">
            <button onClick={nextWarmup} disabled={!answered} className={answered ? 'rounded-lg bg-amber px-5 py-2 text-sm font-semibold text-bg transition hover:bg-amber2' : 'rounded-lg bg-bg4 px-5 py-2 text-sm text-inkfaint'}>
              {wIdx + 1 < warmup.length ? 'Next →' : 'To machine coding →'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ---------- CODING ----------
  if (phase === 'coding') {
    return (
      <div className="mx-auto max-w-6xl">
        {phaseBar}
        <div className="mb-3">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-lg font-semibold text-ink sm:text-xl">{coding.title}</h3>
            <span className="rounded-full bg-bg3 px-2 py-0.5 text-[11px] text-inksoft">{coding.difficulty}</span>
            {coding.tags.map((t) => <span key={t} className="rounded-full border border-line px-2 py-0.5 text-[10px] text-inkfaint">{t}</span>)}
          </div>
          <p className="mt-2 text-sm leading-relaxed text-inksoft">{coding.prompt}</p>
        </div>

        <div className="mb-3 flex flex-wrap gap-2">
          <button onClick={() => setRunNonce((n) => n + 1)} className="rounded-lg bg-amber px-4 py-2 text-sm font-semibold text-bg transition hover:bg-amber2">Run ▷</button>
          <button onClick={() => setPhase('design')} className={btnGhost}>To system design →</button>
        </div>

        <div className="grid gap-3 lg:grid-cols-2">
          <div className="rounded-xl border border-line bg-bg2 p-3" style={{ height: 'clamp(380px, 56vh, 640px)' }}>
            <MultiFileEditor files={files} active={active} onActive={setActive} onChange={(k, v) => setFiles((f) => ({ ...f, [k]: v }))} onRun={() => setRunNonce((n) => n + 1)} fill />
          </div>
          <div className="overflow-hidden rounded-xl border border-line bg-bg2" style={{ height: 'clamp(380px, 56vh, 640px)' }}>
            <ReactPreview jsx={files.jsx} css={files.css} runNonce={runNonce} />
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-line bg-bg2 p-4">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-inksoft">Self-check against the rubric ({codingDone.length}/{coding.criteria.length})</div>
          <ul className="grid gap-1.5 sm:grid-cols-2">
            {coding.criteria.map((c, i) => (
              <li key={i}>
                <label className="flex cursor-pointer items-start gap-2.5 text-sm text-inksoft">
                  <input type="checkbox" checked={codingDone.includes(i)} onChange={() => toggleCriterion(i)} className="mt-1 h-4 w-4 shrink-0 accent-amber" />
                  <span className={codingDone.includes(i) ? 'text-ink line-through decoration-inkfaint/60' : ''}>{c.text}</span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  // ---------- DESIGN ----------
  if (phase === 'design') {
    const rubricTotal = RUBRIC.reduce((s, r) => s + (scores[r.key] || 0), 0);
    return (
      <div className="mx-auto max-w-3xl">
        {phaseBar}
        <div className="mb-3">
          <h3 className="font-display text-lg font-semibold text-ink sm:text-xl">{design.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-inksoft">{design.prompt}</p>
        </div>

        <div className="rounded-2xl border border-line bg-bg2 p-4">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-inksoft">Your notes / structure</div>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={'Sketch your answer out loud, then jot the skeleton here:\n• Requirements & scope\n• Components & data model\n• Key trade-offs\n• Accessibility\n• Performance & scale'}
            className="scroll-thin h-48 w-full resize-y rounded-lg border border-line bg-codebg p-3 font-mono text-[13px] leading-6 text-ink outline-none focus:border-amber/50"
          />
        </div>

        <div className="mt-4 rounded-2xl border border-line bg-bg2 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-inksoft">Self-score (be honest — like an interviewer)</span>
            <span className={'text-sm font-semibold ' + (rubricTotal >= 11 ? 'text-green' : rubricTotal >= 7 ? 'text-amber' : 'text-inksoft')}>{rubricTotal} / 15</span>
          </div>
          <div className="space-y-3">
            {RUBRIC.map((r) => (
              <div key={r.key}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm text-ink">{r.label}</span>
                  <div className="flex gap-1">
                    {LEVELS.map((lvl, v) => (
                      <button
                        key={v}
                        onClick={() => setScore(r.key, v)}
                        className={'rounded-md px-2 py-1 text-[11px] transition ' + ((scores[r.key] || 0) === v ? 'bg-amber text-bg' : 'bg-bg3 text-inksoft hover:text-ink')}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="mt-1 text-[11px] text-inkfaint">{r.good}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button onClick={finish} className="rounded-lg bg-amber px-5 py-2.5 text-sm font-semibold text-bg transition hover:bg-amber2">Finish & see debrief →</button>
        </div>
      </div>
    );
  }

  // ---------- DEBRIEF ----------
  const warmupScore = wAnswers.filter(Boolean).length;
  const codingScore = codingDone.length;
  const rubricTotal = RUBRIC.reduce((s, r) => s + (scores[r.key] || 0), 0);
  const usedSec = lengthMin * 60 - secondsLeft;
  const advice = [];
  if (warmup.length && warmupScore / warmup.length < 0.5) advice.push('Warm-up fundamentals were shaky — a few minutes of MCQ/flashcard review in the Plan tab will firm them up.');
  if (coding && codingScore / coding.criteria.length < 0.6) advice.push('You left machine-coding criteria unmet — practise finishing a working, accessible component within the clock.');
  RUBRIC.forEach((r) => { if ((scores[r.key] || 0) <= 1) advice.push('System design: strengthen “' + r.label + '” — ' + r.good); });
  if (usedSec < lengthMin * 60 * 0.4) advice.push('You finished with lots of time left — in real loops, use it to handle edge cases and articulate trade-offs.');
  if (!advice.length) advice.push('Strong, well-paced round across all three phases. Keep simulating to make this your default under pressure.');

  const designPct = Math.round((rubricTotal / 15) * 100);
  const warmPct = warmup.length ? Math.round((warmupScore / warmup.length) * 100) : 0;
  const codePct = coding && coding.criteria.length ? Math.round((codingScore / coding.criteria.length) * 100) : 0;
  const combined = Math.round((warmPct + codePct + designPct) / 3);

  async function shareCard() {
    const card = makeCard({
      title: 'Mock interview',
      subtitle: lengthMin + '-min round · combined ' + combined + '%',
      accent: '#ffb000',
      stats: [
        { label: 'Warm-up', value: warmupScore + '/' + warmup.length, sub: 'MCQ' },
        { label: 'Coding', value: codingScore + '/' + (coding ? coding.criteria.length : 0), sub: 'criteria' },
        { label: 'Design', value: rubricTotal + '/15', sub: 'rubric' },
        { label: 'Time', value: fmt(usedSec), sub: 'used' },
      ],
      note: 'A full timed round — warm-up, machine coding, and system design — in Frontload.',
    });
    const ok = await copyCard(card);
    if (ok) toast('Result card copied to clipboard', 'success');
    else { await downloadCard(card, 'mock-interview.png'); toast('Result card downloaded', 'success'); }
  }

  const Stat = ({ label, value, sub }) => (
    <div className="rounded-xl border border-line bg-bg2 p-4">
      <div className="text-[11px] uppercase tracking-wide text-inkfaint">{label}</div>
      <div className="mt-1 font-display text-2xl font-semibold text-ink">{value}</div>
      <div className="text-[11px] text-inksoft">{sub}</div>
    </div>
  );

  return (
    <div className="mx-auto max-w-3xl">
      <h2 className="font-display text-2xl font-semibold text-ink">Round debrief</h2>
      <p className="mt-1 text-sm text-inksoft">Self-reported — the value is in the pattern over many rounds, not any single score.</p>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Warm-up" value={warmupScore + '/' + warmup.length} sub="MCQ correct" />
        <Stat label="Machine coding" value={codingScore + '/' + (coding ? coding.criteria.length : 0)} sub="criteria met" />
        <Stat label="System design" value={rubricTotal + '/15'} sub="rubric self-score" />
        <Stat label="Time used" value={fmt(usedSec)} sub={'of ' + lengthMin + ':00'} />
      </div>

      <div className="mt-5 rounded-2xl border border-line bg-bg2 p-5">
        <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-amber">Where to focus next</div>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-inksoft">
          {advice.map((a, i) => <li key={i}>{a}</li>)}
        </ul>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <button onClick={() => { setPhase('intro'); }} className="rounded-lg bg-amber px-5 py-2.5 text-sm font-semibold text-bg transition hover:bg-amber2">New round</button>
        <button onClick={startRound} className={btnGhost}>Run another immediately</button>
        <button onClick={shareCard} className={btnGhost}>Share result</button>
      </div>
    </div>
  );
}
