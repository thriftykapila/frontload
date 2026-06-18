import { useMemo, useState, useEffect, useCallback } from 'react';
import { flashcards } from '../../data/flashcards.js';
import { useProgress } from '../../context/ProgressContext.jsx';

// Concept-recall drill. Front → think → reveal → self-rate. Ratings feed the
// same spaced-repetition engine as the Plan (ids namespaced `card:<id>` to
// match reviewCatalog), so practice here resurfaces cards on the right day.
const TOPICS = ['All', ...Array.from(new Set(flashcards.map((c) => c.topic)))];

function shuffle(a) {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}

export default function FlashcardMode() {
  const { recordReview } = useProgress();
  const [topic, setTopic] = useState('All');
  const [shuffled, setShuffled] = useState(false);
  const [seed, setSeed] = useState(0);
  const [idx, setIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [reviewed, setReviewed] = useState(0);

  const deck = useMemo(() => {
    const pool = topic === 'All' ? flashcards : flashcards.filter((c) => c.topic === topic);
    return shuffled ? shuffle(pool) : pool;
     
  }, [topic, shuffled, seed]);

  // keep the index in range whenever the deck changes
  useEffect(() => { setIdx(0); setRevealed(false); }, [topic, shuffled, seed]);

  const card = deck[idx] || deck[0];

  const advance = useCallback(() => {
    setRevealed(false);
    setIdx((i) => (i + 1) % deck.length);
  }, [deck.length]);

  const grade = useCallback((g) => {
    if (card) recordReview('card:' + card.id, g, card.topic);
    setReviewed((n) => n + 1);
    advance();
  }, [card, recordReview, advance]);

  // keyboard: space/enter reveals then advances; 1/2/3 grade
  useEffect(() => {
    const onKey = (e) => {
      if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); revealed ? advance() : setRevealed(true); }
      else if (revealed && (e.key === '1' || e.key === '2' || e.key === '3')) {
        e.preventDefault();
        grade(e.key === '1' ? 'again' : e.key === '2' ? 'good' : 'easy');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [revealed, advance, grade]);

  if (!card) return <div className="py-16 text-center text-sm text-inkfaint">No cards in this topic.</div>;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4">
        <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">Flashcards</h2>
        <p className="mt-1 text-sm text-inksoft">Rapid recall — say the answer out loud, then reveal and rate yourself. Ratings feed your review plan.</p>
      </div>

      {/* topic filter */}
      <div className="scroll-thin -mx-1 mb-3 flex gap-1.5 overflow-x-auto px-1 pb-1">
        {TOPICS.map((t) => (
          <button
            key={t}
            onClick={() => setTopic(t)}
            className={
              'shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition ' +
              (t === topic ? 'border-amber/60 bg-amber/15 text-amber' : 'border-line bg-bg2 text-inksoft hover:text-ink')
            }
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mb-3 flex items-center justify-between text-xs text-inkfaint">
        <span className="font-mono">{idx + 1} / {deck.length}{topic !== 'All' ? ' · ' + topic : ''}</span>
        <div className="flex items-center gap-3">
          <span>{reviewed} reviewed</span>
          <button
            onClick={() => { setShuffled((s) => !s); setSeed((n) => n + 1); }}
            className={'rounded-full border px-2.5 py-1 transition ' + (shuffled ? 'border-amber/60 text-amber' : 'border-line text-inksoft hover:text-ink')}
            aria-pressed={shuffled}
          >
            ⤮ Shuffle
          </button>
        </div>
      </div>

      {/* card */}
      <div className="rounded-2xl border border-line bg-bg2 p-6 shadow-lg sm:p-8">
        <div className="mb-2 font-mono text-[11px] uppercase tracking-wide text-teal">{card.topic}</div>
        <div className="rich text-lg leading-relaxed text-ink" dangerouslySetInnerHTML={{ __html: card.front }} />

        {!revealed ? (
          <button
            onClick={() => setRevealed(true)}
            className="mt-6 w-full rounded-xl border border-line bg-bg3 py-3 text-sm font-medium text-ink transition hover:bg-bg4"
          >
            Show answer <span className="text-inkfaint">· Space</span>
          </button>
        ) : (
          <>
            <div className="rich mt-4 rounded-xl border border-line bg-bg p-4 text-sm leading-relaxed text-inksoft" dangerouslySetInnerHTML={{ __html: card.back }} />
            <p className="mt-5 text-center text-xs text-inkfaint">How well did you recall it?</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              <button onClick={() => grade('again')} className="rounded-xl border border-rose/50 bg-rose/10 py-3 text-sm font-medium text-rose transition hover:bg-rose/20">Again <span className="opacity-60">1</span></button>
              <button onClick={() => grade('good')} className="rounded-xl border border-amber/50 bg-amber/10 py-3 text-sm font-medium text-amber transition hover:bg-amber/20">Good <span className="opacity-60">2</span></button>
              <button onClick={() => grade('easy')} className="rounded-xl border border-green/50 bg-green/10 py-3 text-sm font-medium text-green transition hover:bg-green/20">Easy <span className="opacity-60">3</span></button>
            </div>
          </>
        )}
      </div>

      <div className="mt-3 flex justify-between text-xs">
        <button onClick={advance} className="text-inkfaint transition hover:text-ink">Skip →</button>
        <span className="text-inkfaint">Cards rated here resurface in your Plan.</span>
      </div>
    </div>
  );
}
