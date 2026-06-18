import { useMemo, useState } from 'react';
import { useProgress } from '../context/ProgressContext.jsx';
import CodeBlock from './practice/CodeBlock.jsx';

function shuffle(a) {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

export default function ReviewSession({ queue, title, onDone }) {
  const { recordReview } = useProgress();
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState(null); // for quiz/output
  const [revealed, setRevealed] = useState(false); // for flashcard
  const [recalled, setRecalled] = useState(0);

  const item = queue[idx];

  // pre-shuffle options/choices per item
  const opts = useMemo(() => {
    if (!item) return [];
    if (item.type === 'quiz') return shuffle(item.ref.options.map((t, i) => ({ t, correct: i === item.ref.answer })));
    if (item.type === 'output') return shuffle(item.ref.choices.map((t, i) => ({ t, correct: i === item.ref.answer })));
    return [];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item && item.id]);

  if (!item) return null;

  function advance() {
    if (idx < queue.length - 1) {
      setIdx(idx + 1);
      setSelected(null);
      setRevealed(false);
    } else {
      onDone({ total: queue.length, recalled });
    }
  }

  function chooseAuto(i) {
    if (selected !== null) return;
    setSelected(i);
    const correct = opts[i].correct;
    if (correct) setRecalled((n) => n + 1);
    recordReview(item.id, correct);
  }

  function gradeCard(grade) {
    if (grade === 'good' || grade === 'easy') setRecalled((n) => n + 1);
    recordReview(item.id, grade);
    advance();
  }

  const ref = item.ref;
  const typeLabel = item.type === 'quiz' ? 'Multiple choice' : item.type === 'output' ? 'Guess the output' : 'Flashcard';

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-3 flex items-center justify-between text-sm">
        <button onClick={() => onDone(null)} className="text-inksoft hover:text-ink">← End review</button>
        <span className="text-inksoft">{title} · {idx + 1} / {queue.length}</span>
      </div>
      <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-bg4">
        <div className="h-full rounded-full bg-amber transition-all" style={{ width: ((idx + (selected !== null || revealed ? 1 : 0)) / queue.length) * 100 + '%' }} />
      </div>

      <div className="rounded-2xl border border-line bg-bg2 p-6">
        <div className="mb-3 flex items-center gap-2 text-[11px] uppercase tracking-wide">
          <span className="rounded bg-violet/15 px-2 py-0.5 text-violet">{typeLabel}</span>
          <span className="text-inkfaint">{item.topic}</span>
        </div>

        {/* QUIZ + OUTPUT (auto-graded) */}
        {(item.type === 'quiz' || item.type === 'output') && (
          <>
            {item.type === 'quiz' && (
              <h3 className="rich text-lg leading-relaxed text-ink" dangerouslySetInnerHTML={{ __html: ref.q }} />
            )}
            {item.type === 'output' && <p className="mb-2 text-sm text-inksoft">What does this log?</p>}
            {ref.code && <CodeBlock code={ref.code} className="mt-3" />}

            <div className={'mt-4 grid gap-2 ' + (item.type === 'output' ? 'sm:grid-cols-2' : '')}>
              {opts.map((o, i) => {
                const locked = selected !== null;
                let cls = 'border-line bg-bg3 hover:border-amber/40 hover:bg-bg4 text-ink';
                if (locked) {
                  if (o.correct) cls = 'border-green/60 bg-green/15 text-green';
                  else if (selected === i) cls = 'border-rose/60 bg-rose/15 text-rose';
                  else cls = 'border-line bg-bg3 text-inkfaint';
                }
                return (
                  <button
                    key={i}
                    disabled={locked}
                    onClick={() => chooseAuto(i)}
                    className={'rich rounded-xl border px-4 py-3 text-left text-sm transition ' + cls + (item.type === 'output' ? ' font-mono text-xs' : '')}
                  >
                    {item.type === 'output' ? <pre className="whitespace-pre-wrap">{o.t}</pre> : <span dangerouslySetInnerHTML={{ __html: o.t }} />}
                  </button>
                );
              })}
            </div>

            {selected !== null && (
              <div className="rich mt-4 rounded-xl border border-line bg-bg p-4 text-sm leading-relaxed text-inksoft">
                <span className={'font-semibold ' + (opts[selected].correct ? 'text-green' : 'text-rose')}>
                  {opts[selected].correct ? 'Correct. ' : 'Review this. '}
                </span>
                <span dangerouslySetInnerHTML={{ __html: ref.explanation }} />
              </div>
            )}

            {selected !== null && (
              <button onClick={advance} className="mt-5 w-full rounded-xl bg-amber py-2.5 text-sm font-semibold text-bg hover:bg-amber2">
                {idx < queue.length - 1 ? 'Next' : 'Finish'}
              </button>
            )}
          </>
        )}

        {/* FLASHCARD (self-graded) */}
        {item.type === 'flashcard' && (
          <>
            <div className="rich py-2 text-lg leading-relaxed text-ink" dangerouslySetInnerHTML={{ __html: ref.front }} />
            {!revealed ? (
              <button onClick={() => setRevealed(true)} className="mt-4 w-full rounded-xl border border-line bg-bg3 py-2.5 text-sm font-medium text-ink hover:bg-bg4">
                Show answer
              </button>
            ) : (
              <>
                <div className="rich mt-3 rounded-xl border border-line bg-bg p-4 text-sm leading-relaxed text-inksoft" dangerouslySetInnerHTML={{ __html: ref.back }} />
                <p className="mt-4 text-center text-xs text-inkfaint">How well did you recall it?</p>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  <button onClick={() => gradeCard('again')} className="rounded-xl border border-rose/50 bg-rose/10 py-2.5 text-sm font-medium text-rose hover:bg-rose/20">Again</button>
                  <button onClick={() => gradeCard('good')} className="rounded-xl border border-amber/50 bg-amber/10 py-2.5 text-sm font-medium text-amber hover:bg-amber/20">Good</button>
                  <button onClick={() => gradeCard('easy')} className="rounded-xl border border-green/50 bg-green/10 py-2.5 text-sm font-medium text-green hover:bg-green/20">Easy</button>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
