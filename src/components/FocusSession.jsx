import { useEffect, useRef, useState } from 'react';
import { celebrate } from '../lib/celebrate.js';

const DURATIONS = [15, 25, 45];
const fmt = (s) => { const m = Math.floor(s / 60); return m + ':' + String(s % 60).padStart(2, '0'); };

export default function FocusSession({ recommendations = [], onOpen }) {
  const [phase, setPhase] = useState('idle'); // idle | running | done
  const [mins, setMins] = useState(25);
  const [endAt, setEndAt] = useState(0);
  const [left, setLeft] = useState(0);
  const [done, setDone] = useState({});
  const tick = useRef(null);
  const planned = recommendations.slice(0, 5);

  useEffect(() => {
    if (phase !== 'running') return;
    const update = () => {
      const s = Math.max(0, Math.round((endAt - Date.now()) / 1000));
      setLeft(s);
      if (s <= 0) setPhase('done');
    };
    update();
    tick.current = setInterval(update, 1000);
    return () => clearInterval(tick.current);
  }, [phase, endAt]);

  useEffect(() => { if (phase === 'done') celebrate(); }, [phase]);

  function start(m) {
    setMins(m);
    setDone({});
    setEndAt(Date.now() + m * 60000);
    setLeft(m * 60);
    setPhase('running');
  }
  function end() { setPhase('done'); }
  function reset() { setPhase('idle'); }
  const toggle = (k) => setDone((d) => ({ ...d, [k]: !d[k] }));
  const doneCount = Object.values(done).filter(Boolean).length;
  const pct = phase === 'running' ? Math.round(((mins * 60 - left) / (mins * 60)) * 100) : 0;

  return (
    <div className="mb-6 rounded-2xl border border-teal/30 bg-teal/[0.05] p-5">
      <div className="mb-1 flex items-center justify-between">
        <div className="text-xs font-semibold uppercase tracking-wide text-teal">Focus session</div>
        {phase === 'running' && <span className="font-mono text-sm tabular-nums text-ink">{fmt(left)}</span>}
      </div>

      {phase === 'idle' && (
        <>
          <p className="mb-3 text-xs text-inkfaint">A timed block that pulls your top recommendations into one sitting. Pick a length and go.</p>
          <div className="flex flex-wrap gap-2">
            {DURATIONS.map((m) => (
              <button key={m} onClick={() => start(m)} className="rounded-lg border border-line bg-bg2 px-4 py-2 text-sm text-inksoft transition hover:border-teal/50 hover:text-ink">
                {m} min
              </button>
            ))}
          </div>
        </>
      )}

      {phase === 'running' && (
        <>
          <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-bg4">
            <div className="h-full rounded-full bg-teal transition-all" style={{ width: pct + '%' }} />
          </div>
          {planned.length > 0 ? (
            <ul className="space-y-1.5">
              {planned.map((rec) => (
                <li key={rec.id} className="flex items-center gap-2.5 rounded-lg border border-line bg-bg2 px-3 py-2">
                  <button
                    onClick={() => toggle(rec.id)}
                    aria-pressed={!!done[rec.id]}
                    className={'grid h-5 w-5 shrink-0 place-items-center rounded border text-[11px] transition ' + (done[rec.id] ? 'border-green bg-green/20 text-green' : 'border-line text-transparent hover:border-teal/50')}
                  >
                    ✓
                  </button>
                  <button onClick={() => onOpen && onOpen(rec)} className="min-w-0 flex-1 text-left">
                    <span className={'block truncate text-sm ' + (done[rec.id] ? 'text-inkfaint line-through' : 'text-ink')}>{rec.title}</span>
                    <span className="block truncate text-[11px] text-inkfaint">{rec.reason}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-inkfaint">No specific recommendations yet — practise anything and the plan fills in. The clock is still running.</p>
          )}
          <button onClick={end} className="mt-3 rounded-lg border border-line bg-bg3 px-4 py-2 text-sm text-inksoft hover:text-ink">End session</button>
        </>
      )}

      {phase === 'done' && (
        <div className="fade-in">
          <div className="font-display text-lg font-semibold text-ink">Session complete</div>
          <p className="mt-1 text-sm text-inksoft">
            You worked through <span className="font-semibold text-green">{doneCount}</span>
            {planned.length ? ' of ' + planned.length : ''} planned item{doneCount === 1 ? '' : 's'} in a {mins}-minute block.
          </p>
          <button onClick={reset} className="mt-3 rounded-lg border border-teal/50 bg-teal/10 px-4 py-2 text-sm text-teal transition hover:bg-teal/20">Start another</button>
        </div>
      )}
    </div>
  );
}
