import { useEffect, useMemo, useRef, useState } from 'react';
import { outputQuestions } from '../../data/outputQuestions.js';
import CodeBlock from './CodeBlock.jsx';
import { highlight } from '../../lib/highlight.js';
import { useProgress } from '../../context/ProgressContext.jsx';

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function TraceView({ code, activeLine }) {
  const lines = code.replace(/\n$/, '').split('\n');
  return (
    <div className="scroll-thin overflow-auto rounded-lg border border-line bg-codebg font-mono text-[12.5px] leading-6">
      {lines.map((ln, i) => {
        const on = i === activeLine;
        return (
          <div key={i} data-tl={i} className={'flex transition-colors ' + (on ? 'bg-amber/20' : '')}>
            <span className={'w-9 shrink-0 select-none border-r px-2 text-right ' + (on ? 'border-amber/50 text-amber' : 'border-line text-inkfaint/50')}>{i + 1}</span>
            <code className="block flex-1 px-3 text-ink/90" dangerouslySetInnerHTML={{ __html: highlight(ln, 'jsx') || '&nbsp;' }} />
          </div>
        );
      })}
    </div>
  );
}

function OutputCard({ q, round }) {
  const [selected, setSelected] = useState(null);
  const progress = useProgress();

  const choices = useMemo(
    () => shuffle(q.choices.map((text, i) => ({ text, correct: i === q.answer }))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [q.id, round]
  );

  const locked = selected !== null;
  const reduce = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [traceOn, setTraceOn] = useState(false);
  const [traceLine, setTraceLine] = useState(-1);
  const [traceDone, setTraceDone] = useState(false);
  const timerRef = useRef(null);
  const lineCount = q.code.replace(/\n$/, '').split('\n').length;

  useEffect(() => () => clearInterval(timerRef.current), []);
  useEffect(() => { stopTrace();   }, [q.id, round]);

  function startTrace() {
    clearInterval(timerRef.current);
    setTraceOn(true);
    setTraceDone(false);
    setTraceLine(0);
    let i = 0;
    timerRef.current = setInterval(() => {
      i += 1;
      if (i >= lineCount) {
        clearInterval(timerRef.current);
        setTraceLine(lineCount - 1);
        setTraceDone(true);
      } else {
        setTraceLine(i);
      }
    }, reduce ? 120 : 600);
  }
  function stopTrace() {
    clearInterval(timerRef.current);
    setTraceOn(false);
    setTraceLine(-1);
    setTraceDone(false);
  }

  return (
    <div className="rounded-2xl border border-line bg-bg2 p-5">
      <div className="mb-3 flex items-center gap-2">
        <span className="rounded bg-violet/15 px-2 py-0.5 text-[11px] font-medium text-violet">{q.topic}</span>
        <span className="text-xs text-inkfaint">What does this log?</span>
      </div>

      {traceOn ? <TraceView code={q.code} activeLine={traceLine} /> : <CodeBlock code={q.code} />}

      <div className="mt-2 flex items-center gap-3">
        {!traceOn ? (
          <button onClick={startTrace} className="text-xs font-medium text-amber hover:underline">Walk through ▷</button>
        ) : (
          <button onClick={stopTrace} className="text-xs font-medium text-inkfaint hover:text-ink">Stop walkthrough</button>
        )}
        <span className="text-[11px] text-inkfaint">Steps line by line, then reveals what it logs.</span>
      </div>

      {traceOn && traceDone && (
        <div className="fade-in mt-3 rounded-lg border border-line bg-codebg p-3">
          <div className="mb-1 text-[10px] uppercase tracking-wide text-inkfaint">Console — what it logs</div>
          <pre className="whitespace-pre-wrap font-mono text-[12px] leading-5 text-green">{q.choices[q.answer]}</pre>
        </div>
      )}

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {choices.map((c, i) => {
          let cls = 'border-line bg-bg3 hover:border-amber/40 hover:bg-bg4 text-ink';
          if (locked) {
            if (c.correct) cls = 'border-green/60 bg-green/15 text-green';
            else if (selected === i) cls = 'border-rose/60 bg-rose/15 text-rose';
            else cls = 'border-line bg-bg3 text-inkfaint';
          }
          return (
            <button
              key={i}
              disabled={locked}
              onClick={() => { if (!locked) { setSelected(i); if (progress) progress.recordReview('out:' + q.id, c.correct, q.topic); } }}
              className={'rounded-xl border px-3 py-2 text-left font-mono text-xs leading-5 transition ' + cls}
            >
              <pre className="whitespace-pre-wrap">{c.text}</pre>
            </button>
          );
        })}
      </div>

      {locked && (
        <div className="rich mt-4 rounded-xl border border-line bg-bg p-4 text-sm leading-relaxed text-inksoft">
          <span className={'font-semibold ' + (choices[selected].correct ? 'text-green' : 'text-rose')}>
            {choices[selected].correct ? 'Correct. ' : 'Not quite. '}
          </span>
          <span dangerouslySetInnerHTML={{ __html: q.explanation }} />
        </div>
      )}
    </div>
  );
}

export default function OutputMode({ initial }) {
  const [round, setRound] = useState(0);
  const order = useMemo(() => shuffle(outputQuestions), [round]);

  useEffect(() => {
    if (!initial || !initial.refId) return;
    const raf = window.requestAnimationFrame(() => {
      const el = document.getElementById('out-' + initial.refId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.classList.add('flash-ring');
        setTimeout(() => el.classList.remove('flash-ring'), 1200);
      }
    });
    return () => window.cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial && initial.nonce]);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-ink">Guess the Output</h2>
          <p className="mt-1 text-sm text-inksoft">
            {outputQuestions.length} classic JavaScript gotchas. Pick the output, then read why.
          </p>
        </div>
        <button
          onClick={() => setRound((r) => r + 1)}
          className="rounded-lg border border-line bg-bg2 px-4 py-2 text-sm text-inksoft hover:text-ink"
        >
          Reshuffle
        </button>
      </div>

      <div className="space-y-4">
        {order.map((q) => (
          <div key={q.id + '_' + round} id={'out-' + q.id} className="scroll-mt-24">
            <OutputCard q={q} round={round} />
          </div>
        ))}
      </div>
    </div>
  );
}
