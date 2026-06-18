import { useEffect, useRef, useState } from 'react';
import { quizQuestions } from '../../data/quizQuestions.js';
import CodeBlock from './CodeBlock.jsx';
import { useProgress } from '../../context/ProgressContext.jsx';
import { celebrate } from '../../lib/celebrate.js';

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Build a fresh, jumbled set of `count` questions with options shuffled too.
function buildSet(count) {
  let pool = shuffle(quizQuestions);
  let chosen = [];
  while (chosen.length < count) {
    const need = count - chosen.length;
    if (pool.length >= need) {
      chosen = chosen.concat(pool.slice(0, need));
    } else {
      chosen = chosen.concat(pool);
      pool = shuffle(quizQuestions);
    }
  }
  return chosen.map((q, idx) => {
    const options = shuffle(q.options.map((text, i) => ({ text, correct: i === q.answer })));
    return {
      key: q.id + '_' + idx,
      id: q.id,
      topic: q.topic,
      q: q.q,
      code: q.code || null,
      explanation: q.explanation,
      options,
      correctIndex: options.findIndex((o) => o.correct),
    };
  });
}

function mmss(total) {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}

export default function QuizMode({ active }) {
  const progress = useProgress();
  const [phase, setPhase] = useState('config'); // 'config' | 'quiz' | 'result'
  const [count, setCount] = useState(10);
  const [showReason, setShowReason] = useState(true);

  const [set, setSet] = useState([]);
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [revealReason, setRevealReason] = useState(false);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState([]); // booleans

  const [elapsed, setElapsed] = useState(0);
  const timerRef = useRef(null);

  // count-up timer, paused when the tab is not active or quiz not running
  useEffect(() => {
    if (phase === 'quiz' && active) {
      timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
      return () => clearInterval(timerRef.current);
    }
  }, [phase, active]);

  // celebrate a perfect score when the result screen appears (hook must run every render)
  useEffect(() => {
    if (phase === 'result' && set.length > 0 && score === set.length) celebrate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  function start() {
    setSet(buildSet(count));
    setIdx(0);
    setSelected(null);
    setRevealReason(false);
    setScore(0);
    setAnswers([]);
    setElapsed(0);
    setPhase('quiz');
  }

  function choose(optionIndex) {
    if (selected !== null) return;
    setSelected(optionIndex);
    const correct = set[idx].options[optionIndex].correct;
    if (correct) setScore((s) => s + 1);
    if (progress) progress.recordReview('quiz:' + set[idx].id, correct, set[idx].topic);
    setAnswers((a) => [...a, correct]);
    if (showReason) setRevealReason(true);
  }

  function next() {
    if (idx < set.length - 1) {
      setIdx((i) => i + 1);
      setSelected(null);
      setRevealReason(false);
    } else {
      clearInterval(timerRef.current);
      setPhase('result');
    }
  }

  // ----- config screen -----
  if (phase === 'config') {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="rounded-2xl border border-line bg-bg2 p-6">
          <h2 className="font-display text-2xl font-semibold text-ink">MCQ Quiz</h2>
          <p className="mt-1 text-sm text-inksoft">
            Rapid-fire multiple choice across JavaScript, async, the browser, CSS, and React. Questions
            and answer options are reshuffled every attempt.
          </p>

          <div className="mt-6">
            <div className="mb-2 flex items-baseline justify-between">
              <label className="text-sm font-medium text-ink">Number of questions</label>
              <span className="font-mono text-lg font-semibold text-amber">{count}</span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              step={10}
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="w-full accent-amber"
            />
            <div className="mt-1 flex justify-between text-[11px] text-inkfaint">
              <span>10</span>
              <span>100</span>
            </div>
            <p className="mt-2 text-xs text-inkfaint">
              Bank has {quizQuestions.length} unique questions; longer quizzes reshuffle to fill the count.
            </p>
          </div>

          <label className="mt-5 flex cursor-pointer items-center gap-2 text-sm text-inksoft">
            <input
              type="checkbox"
              checked={showReason}
              onChange={(e) => setShowReason(e.target.checked)}
              className="h-4 w-4 accent-amber"
            />
            Reveal the explanation automatically after answering
          </label>

          <button
            onClick={start}
            className="mt-6 w-full rounded-xl bg-amber py-3 text-sm font-semibold text-bg hover:bg-amber2"
          >
            Start quiz · {count} questions
          </button>
        </div>
      </div>
    );
  }

  // ----- result screen -----
  if (phase === 'result') {
    const pct = Math.round((score / set.length) * 100);
    return (
      <div className="mx-auto max-w-2xl">
        <div className="rounded-2xl border border-line bg-bg2 p-8 text-center">
          <div className="text-xs uppercase tracking-[0.2em] text-inkfaint">Quiz complete</div>
          <div className="mt-3 font-display text-5xl font-semibold text-amber">
            {score}
            <span className="text-2xl text-inksoft"> / {set.length}</span>
          </div>
          <div className="mt-2 text-sm text-inksoft">
            {pct}% correct · time {mmss(elapsed)}
          </div>
          <div className="mx-auto mt-5 h-2 max-w-sm overflow-hidden rounded-full bg-bg4">
            <div
              className={'h-full rounded-full ' + (pct >= 70 ? 'bg-green' : pct >= 40 ? 'bg-amber' : 'bg-rose')}
              style={{ width: pct + '%' }}
            />
          </div>
          <div className="mt-6 flex justify-center gap-3">
            <button
              onClick={start}
              className="rounded-xl bg-amber px-5 py-2.5 text-sm font-semibold text-bg hover:bg-amber2"
            >
              Retake (reshuffle)
            </button>
            <button
              onClick={() => setPhase('config')}
              className="rounded-xl border border-line bg-bg3 px-5 py-2.5 text-sm text-inksoft hover:text-ink"
            >
              Change settings
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ----- quiz screen -----
  const cur = set[idx];
  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 flex items-center justify-between text-sm">
        <span className="text-inksoft">
          Question <span className="font-semibold text-ink">{idx + 1}</span> / {set.length}
        </span>
        <div className="flex items-center gap-3">
          <span className="text-green">{score} correct</span>
          <span className="rounded-lg border border-line bg-bg2 px-2.5 py-1 font-mono text-amber">
            {mmss(elapsed)}
          </span>
        </div>
      </div>
      <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-bg4">
        <div
          className="h-full rounded-full bg-amber transition-all"
          style={{ width: ((idx + (selected !== null ? 1 : 0)) / set.length) * 100 + '%' }}
        />
      </div>

      <div className="rounded-2xl border border-line bg-bg2 p-6">
        <div className="mb-3 text-[11px] uppercase tracking-wide text-violet">{cur.topic}</div>
        <h3 className="rich text-lg leading-relaxed text-ink" dangerouslySetInnerHTML={{ __html: cur.q }} />
        {cur.code && <CodeBlock code={cur.code} className="mt-3" />}

        <div className="mt-5 space-y-2">
          {cur.options.map((opt, i) => {
            const isChosen = selected === i;
            const locked = selected !== null;
            let cls = 'border-line bg-bg3 hover:border-amber/40 hover:bg-bg4 text-ink';
            if (locked) {
              if (opt.correct) cls = 'border-green/60 bg-green/15 text-green';
              else if (isChosen) cls = 'border-rose/60 bg-rose/15 text-rose';
              else cls = 'border-line bg-bg3 text-inkfaint';
            }
            return (
              <button
                key={i}
                disabled={locked}
                onClick={() => choose(i)}
                className={'rich flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ' + cls}
              >
                <span className="font-mono text-xs opacity-60">{String.fromCharCode(65 + i)}</span>
                <span dangerouslySetInnerHTML={{ __html: opt.text }} />
                {locked && opt.correct && <span className="ml-auto">✓</span>}
                {locked && isChosen && !opt.correct && <span className="ml-auto">✗</span>}
              </button>
            );
          })}
        </div>

        {selected !== null && (
          <div className="mt-4">
            {!showReason && (
              <button
                onClick={() => setRevealReason((r) => !r)}
                className="text-xs font-medium text-amber hover:underline"
              >
                {revealReason ? 'Hide explanation' : 'Show explanation'}
              </button>
            )}
            {revealReason && (
              <div className="rich mt-2 rounded-xl border border-line bg-bg p-4 text-sm leading-relaxed text-inksoft">
                <span className="font-semibold text-ink">Why: </span>
                <span dangerouslySetInnerHTML={{ __html: cur.explanation }} />
              </div>
            )}
          </div>
        )}

        {selected !== null && (
          <button
            onClick={next}
            className="mt-5 w-full rounded-xl bg-amber py-2.5 text-sm font-semibold text-bg hover:bg-amber2"
          >
            {idx < set.length - 1 ? 'Next question' : 'See results'}
          </button>
        )}
      </div>
    </div>
  );
}
