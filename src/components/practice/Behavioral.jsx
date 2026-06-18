import { useEffect, useRef, useState } from 'react';
import { behavioralPrompts, behavioralRubric, sampleStories } from '../../data/behavioral.js';
import { useToast } from '../../context/ToastContext.jsx';
import MobileBackBar from './MobileBackBar.jsx';
import { useMobileDetail } from '../../hooks/useMobileDetail.js';
import { useProgress } from '../../context/ProgressContext.jsx';

const STORE = 'ffm_behavioral_v1';
const load = () => { try { const r = window.localStorage.getItem(STORE); return r ? JSON.parse(r) : {}; } catch (e) { return {}; } };
const save = (s) => { try { window.localStorage.setItem(STORE, JSON.stringify(s)); } catch (e) { /* ignore */ } };

const LEVELS = ['Missing', 'Basic', 'Solid', 'Strong'];
const FIELDS = [
  ['s', 'Situation', 'Set the scene briefly — context, stakes, your role. 1–2 sentences.'],
  ['t', 'Task', 'What were you specifically responsible for? What was the goal or constraint?'],
  ['a', 'Action', 'What did YOU do? Decisions, trade-offs, how you influenced others. The bulk of the answer.'],
  ['r', 'Result', 'Outcome with metrics if possible, plus what you learned / would change.'],
];

function fmt(s) { const m = Math.floor(s / 60); return m + ':' + String(s % 60).padStart(2, '0'); }
const btnGhost = 'rounded-lg border border-line bg-bg2 px-3 py-2 text-sm text-inksoft transition hover:text-ink';

export default function Behavioral({ initial }) {
  const toast = useToast();
  const plan = useProgress();
  const [store, setStore] = useState(load);
  const [id, setId] = useState(behavioralPrompts[0].id);
  const { showDetail, openDetail, backToList, listClass, detailClass } = useMobileDetail();
  const prompt = behavioralPrompts.find((p) => p.id === id);
  const rec = store[id] || {};

  const [draft, setDraft] = useState({ s: rec.s || '', t: rec.t || '', a: rec.a || '', r: rec.r || '' });
  const [scores, setScores] = useState(rec.scores || {});
  const [showStory, setShowStory] = useState(false);

  // 2-minute answer clock
  const [secs, setSecs] = useState(0);
  const [running, setRunning] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!running) return;
    timerRef.current = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(timerRef.current);
  }, [running]);

  useEffect(() => {
    if (initial && initial.refId && behavioralPrompts.some((p) => p.id === initial.refId)) { setId(initial.refId); openDetail(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial && initial.nonce]);

  function select(nextId) {
    const s = store[nextId] || {};
    setId(nextId);
    setDraft({ s: s.s || '', t: s.t || '', a: s.a || '', r: s.r || '' });
    setScores(s.scores || {});
    setShowStory(false);
    setRunning(false);
    setSecs(0);
    openDetail();
  }

  function persist(nextDraft, nextScores) {
    const entry = { ...nextDraft, scores: nextScores, ts: Date.now() };
    setStore((prev) => {
      const next = { ...prev, [id]: entry };
      save(next);
      return next;
    });
    const vals = Object.values(nextScores);
    const avg = vals.length ? vals.reduce((s, v) => s + v, 0) / (vals.length * 3) : 0;
    if (plan && plan.recordPractice) plan.recordPractice('behavioral', id, { score: avg });
  }

  function onField(key, val) {
    const next = { ...draft, [key]: val };
    setDraft(next);
  }
  function onBlur() { persist(draft, scores); }
  function setScore(key, val) {
    const next = { ...scores, [key]: val };
    setScores(next);
    persist(draft, next);
  }
  function saveNow() { persist(draft, scores); toast('Saved your answer', 'success'); }

  const rubricTotal = behavioralRubric.reduce((s, r) => s + (scores[r.key] || 0), 0);
  const maxTotal = behavioralRubric.length * 3;
  const story = sampleStories.find((x) => x.id === prompt.id) || sampleStories.find((x) => x.competency === prompt.competency) || sampleStories[0];
  const answered = (id2) => { const e = store[id2]; return e && (e.s || e.t || e.a || e.r || (e.scores && Object.keys(e.scores).length)); };

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
      {/* list */}
      <aside className={'lg:sticky lg:top-20 lg:self-start ' + listClass}>
        <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-inksoft">
          Behavioral prompts <span className="text-inkfaint">({behavioralPrompts.length})</span>
        </div>
        <ul className="scroll-thin flex max-h-[36vh] gap-1.5 overflow-auto pb-1 lg:max-h-[74vh] lg:flex-col lg:pr-1">
          {behavioralPrompts.map((p) => (
            <li key={p.id} className="shrink-0 lg:shrink">
              <button
                onClick={() => select(p.id)}
                className={
                  'flex w-full items-center gap-2 whitespace-nowrap rounded-lg border px-3 py-2 text-left text-sm transition lg:whitespace-normal ' +
                  (p.id === id ? 'border-amber/60 bg-amber/15 text-amber' : 'border-line bg-bg2 text-inksoft hover:text-ink')
                }
              >
                <span className={'h-1.5 w-1.5 shrink-0 rounded-full ' + (answered(p.id) ? 'bg-amber/70' : 'bg-inkfaint/40')} />
                <span className="flex-1">{p.competency}</span>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      {/* workspace */}
      <section className={'min-w-0 ' + detailClass}>
        <MobileBackBar onBack={backToList} title={prompt.competency} label="prompts" />
        <header className="mb-3">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-violet/15 px-2 py-0.5 text-[11px] font-medium text-violet">{prompt.competency}</span>
            <div className="ml-auto flex items-center gap-2">
              <span className={'font-mono text-sm tabular-nums ' + (secs > 150 ? 'text-rose' : 'text-inksoft')}>{fmt(secs)}</span>
              <button onClick={() => setRunning((r) => !r)} className={btnGhost} title="A strong answer lands in about 2 minutes">
                {running ? 'Pause' : secs ? 'Resume' : 'Answer clock'}
              </button>
            </div>
          </div>
          <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">{prompt.prompt}</h2>
          <p className="mt-2 text-sm leading-relaxed text-inksoft">{prompt.hint}</p>
          {prompt.followups && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {prompt.followups.map((f, i) => (
                <span key={i} className="rounded-full border border-line px-2 py-0.5 text-[11px] text-inkfaint">↳ {f}</span>
              ))}
            </div>
          )}
        </header>

        {/* STAR scaffold */}
        <div className="space-y-3">
          {FIELDS.map(([key, label, ph]) => (
            <div key={key} className="rounded-xl border border-line bg-bg2 p-3">
              <div className="mb-1.5 flex items-center gap-2">
                <span className="grid h-5 w-5 place-items-center rounded bg-amber/15 text-[11px] font-bold text-amber">{label[0]}</span>
                <span className="text-sm font-medium text-ink">{label}</span>
              </div>
              <textarea
                value={draft[key]}
                onChange={(e) => onField(key, e.target.value)}
                onBlur={onBlur}
                placeholder={ph}
                className={'scroll-thin w-full resize-y rounded-lg border border-line bg-codebg p-3 text-[13px] leading-6 text-ink outline-none focus:border-amber/50 ' + (key === 'a' ? 'h-28' : 'h-16')}
              />
            </div>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={saveNow} className="rounded-lg bg-amber px-4 py-2 text-sm font-semibold text-bg transition hover:bg-amber2">Save</button>
          <button onClick={() => setShowStory((s) => !s)} className={btnGhost}>{showStory ? 'Hide model answer' : 'Show a model answer'}</button>
        </div>

        {/* self-review rubric */}
        <div className="mt-4 rounded-xl border border-line bg-bg2 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-inksoft">Self-review (score like an interviewer)</span>
            <span className={'text-sm font-semibold ' + (rubricTotal >= maxTotal * 0.73 ? 'text-green' : rubricTotal >= maxTotal * 0.47 ? 'text-amber' : 'text-inksoft')}>{rubricTotal} / {maxTotal}</span>
          </div>
          <div className="space-y-3">
            {behavioralRubric.map((r) => (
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

        {/* model answer */}
        {showStory && (
          <div className="fade-in mt-4 rounded-xl border border-teal/40 bg-teal/5 p-4">
            <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-teal">Model answer · {story.title}</div>
            <p className="text-[11px] text-inkfaint">Adapt the structure to your own experience — don&apos;t memorize it.</p>
            <dl className="mt-3 space-y-2 text-sm leading-relaxed">
              {FIELDS.map(([key, label]) => (
                <div key={key}>
                  <dt className="text-[11px] font-semibold uppercase tracking-wide text-amber">{label}</dt>
                  <dd className="text-inksoft">{story[key]}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </section>
    </div>
  );
}
