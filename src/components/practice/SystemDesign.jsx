import { useState, useEffect } from 'react';
import { systemDesign, learnTopicLabels } from '../../data/systemDesign.js';
import { useProgress } from '../../context/ProgressContext.jsx';
import MobileBackBar from './MobileBackBar.jsx';
import { useMobileDetail } from '../../hooks/useMobileDetail.js';

function LearnChips({ anchors, onGoToLearn }) {
  return (
    <div className="my-4 flex flex-wrap items-center gap-2 rounded-xl border border-teal/30 bg-teal/5 px-3 py-2">
      <span className="text-[11px] font-semibold uppercase tracking-wide text-teal">Related in Learn</span>
      {anchors.map((a) => (
        <button
          key={a}
          onClick={() => onGoToLearn && onGoToLearn(a)}
          className="rounded-full border border-teal/40 bg-teal/10 px-2.5 py-1 text-xs font-medium text-teal transition hover:bg-teal/20"
          title={'Jump to “' + (learnTopicLabels[a] || a) + '” in the Learn tab'}
        >
          ↗ {learnTopicLabels[a] || a}
        </button>
      ))}
    </div>
  );
}

const CALLOUT = {
  key: ['border-amber/40 bg-amber/10', 'text-amber'],
  tip: ['border-teal/40 bg-teal/5', 'text-teal'],
  warn: ['border-rose/40 bg-rose/10', 'text-rose'],
};

function Block({ b, onGoToLearn }) {
  switch (b.t) {
    case 'sec':
      return (
        <h3 className="mb-3 mt-8 flex items-center gap-3 border-b border-line pb-2 font-display text-xl font-semibold text-ink">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-amber/15 text-sm font-bold text-amber">
            {b.n}
          </span>
          {b.label}
        </h3>
      );
    case 'p':
      return <p className="rich my-3 text-sm leading-relaxed text-inksoft" dangerouslySetInnerHTML={{ __html: b.html }} />;
    case 'ul':
      return (
        <ul className="rich my-3 space-y-1.5 text-sm leading-relaxed text-inksoft">
          {b.items.map((it, i) => (
            <li key={i} className="flex gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber/70" />
              <span dangerouslySetInnerHTML={{ __html: it }} />
            </li>
          ))}
        </ul>
      );
    case 'ol':
      return (
        <ol className="rich my-3 list-decimal space-y-1.5 pl-6 text-sm leading-relaxed text-inksoft">
          {b.items.map((it, i) => (
            <li key={i} dangerouslySetInnerHTML={{ __html: it }} />
          ))}
        </ol>
      );
    case 'links':
      return <LearnChips anchors={b.anchors} onGoToLearn={onGoToLearn} />;
    case 'diagram':
      return (
        <figure className="my-5 rounded-xl border border-line bg-bg2 p-4">
          <figcaption className="mb-3 text-xs font-semibold uppercase tracking-wide text-violet">{b.title}</figcaption>
          <div className="overflow-x-auto" dangerouslySetInnerHTML={{ __html: b.svg }} />
          {b.cap && <p className="mt-3 text-xs leading-relaxed text-inkfaint">{b.cap}</p>}
        </figure>
      );
    case 'table':
      return (
        <div className="my-5 overflow-x-auto rounded-xl border border-line">
          {b.title && (
            <div className="border-b border-line bg-bg3 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-inksoft">
              {b.title}
            </div>
          )}
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-bg2 text-left">
                {b.headers.map((h, i) => (
                  <th key={i} className="border-b border-line px-3 py-2 font-semibold text-ink">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((row, r) => (
                <tr key={r} className="align-top">
                  {row.map((cell, c) => (
                    <td
                      key={c}
                      className={'border-b border-line/60 px-3 py-2 text-inksoft ' + (c === 0 ? 'font-mono text-xs text-teal whitespace-nowrap' : '')}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'approaches':
      return (
        <div className="my-5">
          {b.title && <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-inksoft">{b.title}</div>}
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {b.items.map((a, i) => (
              <div key={i} className="flex flex-col rounded-xl border border-line bg-bg2 p-4">
                <div className="font-semibold text-ink">{a.name}</div>
                <p className="rich mt-1 text-xs leading-relaxed text-inksoft" dangerouslySetInnerHTML={{ __html: a.body }} />
                <div className="mt-3 space-y-1 text-xs">
                  {a.pros.map((p, j) => (
                    <div key={'p' + j} className="flex gap-1.5 text-green"><span>+</span><span className="text-inksoft">{p}</span></div>
                  ))}
                  {a.cons.map((c, j) => (
                    <div key={'c' + j} className="flex gap-1.5 text-rose"><span>−</span><span className="text-inksoft">{c}</span></div>
                  ))}
                </div>
                {a.pick && (
                  <div className="mt-3 rounded-lg bg-bg3 px-2.5 py-1.5 text-[11px] text-amber">
                    <span className="font-semibold">Use when: </span>{a.pick}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      );
    case 'decision':
      return (
        <div className="my-5 rounded-xl border border-line bg-bg2 p-4">
          {b.title && <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-violet">{b.title}</div>}
          <ul className="space-y-2">
            {b.items.map((d, i) => (
              <li key={i} className="flex flex-col gap-1 text-sm sm:flex-row sm:items-center sm:gap-3">
                <span className="rounded-lg bg-bg3 px-3 py-1.5 text-inksoft sm:w-1/2">{d.cond}</span>
                <span className="text-amber sm:px-1">→</span>
                <span className="font-medium text-ink sm:flex-1">{d.pick}</span>
              </li>
            ))}
          </ul>
        </div>
      );
    case 'callout': {
      const [box, head] = CALLOUT[b.kind] || CALLOUT.tip;
      return (
        <div className={'my-5 rounded-xl border p-4 ' + box}>
          <div className={'mb-1 text-xs font-semibold uppercase tracking-wide ' + head}>{b.title}</div>
          <p className="rich text-sm leading-relaxed text-inksoft" dangerouslySetInnerHTML={{ __html: b.html }} />
        </div>
      );
    }
    default:
      return null;
  }
}

const RADIO_STORE = 'ffm_radio_v1';
// RADIO is GreatFrontEnd's framework for structuring front-end system-design
// answers; the stage prompts below are written in our own words.
const RADIO_STAGES = [
  { k: 'R', name: 'Requirements', app: 'Scope, users, functional vs non-functional, constraints, scale. State assumptions out loud and confirm what “done” means.', ui: 'What does the component do? Variants, states, controlled vs uncontrolled, a11y needs, and what the consumer can customise.' },
  { k: 'A', name: 'Architecture', app: 'High-level pieces and how they talk: client, server, data stores, transport. Draw the boxes before any detail.', ui: 'Break it into sub-components and their boundaries. Where does state live? What renders what?' },
  { k: 'D', name: 'Data model', app: 'Core entities and their shape; the single source of truth vs derived state; how data is normalised and cached.', ui: 'Component state and props shape; the single source of truth; what is derived; how state flows down and events flow up.' },
  { k: 'I', name: 'Interface / API', app: 'The contract: REST/GraphQL endpoints, payloads, pagination, and any real-time (WebSocket) messages.', ui: 'The component API: props, events/callbacks, imperative handles, slots/children, and sensible defaults.' },
  { k: 'O', name: 'Optimizations', app: 'Performance, caching, error/edge cases, scaling, observability. Pick 1–2 to go deep where the interviewer steers.', ui: 'Performance (memo, virtualization), accessibility, error/empty/loading states, i18n. Go deep where prompted.' },
];

function loadRadio() { try { return JSON.parse(localStorage.getItem(RADIO_STORE)) || {}; } catch (e) { return {}; } }

function RadioScaffold({ caseId }) {
  const [open, setOpen] = useState(false);
  const [all, setAll] = useState(loadRadio);
  const entry = all[caseId] || { kind: 'app', notes: {} };
  const setEntry = (next) => {
    const merged = { ...all, [caseId]: next };
    setAll(merged);
    try { localStorage.setItem(RADIO_STORE, JSON.stringify(merged)); } catch (e) { /* ignore */ }
  };
  const filled = RADIO_STAGES.filter((s) => (entry.notes[s.k] || '').trim()).length;

  return (
    <div className="mb-5 rounded-xl border border-line bg-bg2">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 px-4 py-3 text-left"
      >
        <span className="font-mono text-xs font-semibold uppercase tracking-wide text-teal">RADIO scaffold</span>
        <span className="text-[11px] text-inkfaint">Requirements · Architecture · Data · Interface · Optimizations</span>
        <span className="ml-auto flex items-center gap-2">
          <span className="rounded-full bg-bg3 px-2 py-0.5 font-mono text-[10px] text-inksoft">{filled}/5</span>
          <svg className={'transition ' + (open ? 'rotate-180' : '')} width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
      </button>
      {open && (
        <div className="border-t border-line p-4">
          <div className="mb-3 flex items-center gap-2">
            <span className="text-[11px] uppercase tracking-wide text-inkfaint">Question type</span>
            <div className="inline-flex rounded-lg border border-line p-0.5">
              {[['app', 'Application'], ['ui', 'UI component']].map(([k, lbl]) => (
                <button
                  key={k}
                  onClick={() => setEntry({ ...entry, kind: k })}
                  className={'rounded-md px-3 py-1 text-xs font-medium transition ' + (entry.kind === k ? 'bg-amber text-bg' : 'text-inksoft hover:text-ink')}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <span className="ml-auto text-[11px] text-inkfaint">Notes save locally · per case</span>
          </div>
          <ol className="space-y-3">
            {RADIO_STAGES.map((s) => (
              <li key={s.k} className="grid grid-cols-[2rem_1fr] gap-3">
                <span className="mt-0.5 flex h-7 w-7 items-center justify-center rounded-md bg-amber/15 font-mono text-sm font-bold text-amber">{s.k}</span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-ink">{s.name}</div>
                  <p className="mt-0.5 text-xs leading-relaxed text-inkfaint">{entry.kind === 'ui' ? s.ui : s.app}</p>
                  <textarea
                    value={entry.notes[s.k] || ''}
                    onChange={(e) => setEntry({ ...entry, notes: { ...entry.notes, [s.k]: e.target.value } })}
                    placeholder={'Your ' + s.name.toLowerCase() + ' notes…'}
                    rows={2}
                    className="mt-1.5 w-full resize-y rounded-lg border border-line bg-bg px-3 py-2 text-sm text-ink outline-none transition focus:border-amber/50"
                  />
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

export default function SystemDesign({ onGoToLearn, initial }) {
  const [caseId, setCaseId] = useState(systemDesign[0].id);
  const { showDetail, openDetail, backToList, listClass, detailClass } = useMobileDetail();
  const plan = useProgress();
  useEffect(() => {
    if (initial && initial.refId && systemDesign.some((c) => c.id === initial.refId)) { setCaseId(initial.refId); openDetail(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial && initial.nonce]);
  useEffect(() => {
    if (plan && plan.recordPractice) plan.recordPractice('design', caseId, { score: 0.6 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caseId]);
  const current = systemDesign.find((c) => c.id === caseId);
  const label = (c) => c.title.replace('Design a ', '').replace('Design an ', '');

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
      <aside className={'lg:sticky lg:top-20 lg:self-start ' + listClass}>
        <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-inksoft">
          Case studies <span className="text-inkfaint">({systemDesign.length})</span>
        </div>
        <ul className="scroll-thin flex max-h-[36vh] gap-1.5 overflow-auto pb-1 lg:max-h-[74vh] lg:flex-col lg:pr-1">
          {systemDesign.map((c) => (
            <li key={c.id} className="shrink-0 lg:shrink">
              <button
                onClick={() => { setCaseId(c.id); openDetail(); }}
                className={
                  'w-full whitespace-nowrap rounded-lg border px-3 py-2 text-left text-sm transition lg:whitespace-normal ' +
                  (c.id === caseId
                    ? 'border-amber/60 bg-amber/15 text-amber'
                    : 'border-line bg-bg2 text-inksoft hover:text-ink')
                }
              >
                {label(c)}
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <article className={'min-w-0 ' + detailClass}>
        <MobileBackBar onBack={backToList} title={current.title} label="cases" />
        <header className="mb-2">
          <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">{current.title}</h2>
          <p className="mt-1 text-sm text-inksoft">{current.tagline}</p>
          <p className="mt-2 text-xs text-inkfaint">
            Interview-length walkthrough · multiple approaches, decision trees, API contracts, diagrams, and the
            trade-offs to say out loud. Teal chips jump to the matching Learn topic.
          </p>
        </header>
        <RadioScaffold caseId={caseId} />
        {current.blocks.map((b, i) => (
          <Block key={i} b={b} onGoToLearn={onGoToLearn} />
        ))}
      </article>
    </div>
  );
}
