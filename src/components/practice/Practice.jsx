import { Suspense, useEffect, useState } from 'react';
import { lazyWithRetry } from '../../lib/lazyWithRetry.js';

// Lazy-load each mode so the initial bundle stays small; the active mode's
// chunk is fetched on demand. This is a real load-performance win.
// lazyWithRetry retries transient import failures and reloads once on a stale
// chunk, so a flaky fetch never hard-crashes a mode into the error boundary.
const CodingPractice = lazyWithRetry(() => import('./CodingPractice.jsx'));
const QuizMode = lazyWithRetry(() => import('./QuizMode.jsx'));
const OutputMode = lazyWithRetry(() => import('./OutputMode.jsx'));
const SystemDesign = lazyWithRetry(() => import('./SystemDesign.jsx'));
const UIChallenges = lazyWithRetry(() => import('./UIChallenges.jsx'));
const DebugChallenges = lazyWithRetry(() => import('./DebugChallenges.jsx'));
const CssChallenges = lazyWithRetry(() => import('./CssChallenges.jsx'));
const MockInterview = lazyWithRetry(() => import('./MockInterview.jsx'));
const Behavioral = lazyWithRetry(() => import('./Behavioral.jsx'));
const Tradeoffs = lazyWithRetry(() => import('./Tradeoffs.jsx'));
const PerfLab = lazyWithRetry(() => import('./PerfLab.jsx'));
const FlashcardMode = lazyWithRetry(() => import('./FlashcardMode.jsx'));

const MODES = [
  ['mock', 'Mock Interview'],
  ['coding', 'Coding Drills'],
  ['quiz', 'MCQ Quiz'],
  ['flashcards', 'Flashcards'],
  ['output', 'Guess the Output'],
  ['design', 'System Design'],
  ['ui', 'UI Build'],
  ['css', 'CSS Challenge'],
  ['debug', 'Debug'],
  ['behavioral', 'Behavioral'],
  ['tradeoff', 'Tradeoffs'],
  ['perf', 'Performance Lab'],
];

function Fallback() {
  return <div className="py-16 text-center text-sm text-inkfaint" role="status" aria-live="polite">Loading…</div>;
}

export default function Practice({ active, onGoToLearn, intent }) {
  const [mode, setMode] = useState('coding');
  const [sel, setSel] = useState(null); // { refId, nonce } forwarded to the active child

  // honor a deep-link request from the Plan tab
  useEffect(() => {
    if (!intent || !intent.nonce) return;
    if (intent.mode) setMode(intent.mode);
    if (intent.refId) setSel({ refId: intent.refId, nonce: intent.nonce });
    else setSel(null);
  }, [intent]);

  // Header "Practice ▾" menu can request a specific mode (e.g. Mock interview).
  useEffect(() => {
    const onNav = (e) => { const m = e.detail && e.detail.mode; if (m) setMode(m); };
    window.addEventListener('ffm:nav-practice', onNav);
    return () => window.removeEventListener('ffm:nav-practice', onNav);
  }, []);

  const childInitial = sel; // each child reads { refId, nonce }

  return (
    <div className="mx-auto max-w-full px-3 py-6 sm:px-4 lg:px-5">
      <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Practice modes">
        {MODES.map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={mode === id}
            onClick={() => setMode(id)}
            className={
              'rounded-lg border px-4 py-2 text-sm font-medium transition ' +
              (mode === id
                ? 'border-amber/60 bg-amber/15 text-amber'
                : 'border-line bg-bg2 text-inksoft hover:text-ink')
            }
          >
            {label}
          </button>
        ))}
      </div>
      <Suspense fallback={<Fallback />}>
        {mode === 'mock' && <MockInterview />}
        {mode === 'coding' && <CodingPractice initial={childInitial} />}
        {mode === 'quiz' && <QuizMode active={active && mode === 'quiz'} />}
        {mode === 'output' && <OutputMode initial={childInitial} />}
        {mode === 'design' && <SystemDesign onGoToLearn={onGoToLearn} initial={childInitial} />}
        {mode === 'ui' && <UIChallenges initial={childInitial} />}
        {mode === 'css' && <CssChallenges initial={childInitial} />}
        {mode === 'debug' && <DebugChallenges initial={childInitial} />}
        {mode === 'behavioral' && <Behavioral initial={childInitial} />}
        {mode === 'tradeoff' && <Tradeoffs initial={childInitial} />}
        {mode === 'perf' && <PerfLab initial={childInitial} />}
        {mode === 'flashcards' && <FlashcardMode />}
      </Suspense>
    </div>
  );
}
