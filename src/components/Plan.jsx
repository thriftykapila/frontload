import { useMemo, useState, useEffect } from 'react';
import { useProgress } from '../context/ProgressContext.jsx';
import ReviewSession from './ReviewSession.jsx';
import Flame, { milestoneProgress } from './Flame.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useConfirm } from '../context/ConfirmContext.jsx';
import FocusSession from './FocusSession.jsx';
import { printHTML } from '../lib/print.js';
import { readSettings, writeSettings } from '../lib/settings.js';

function Spark({ points, color }) {
  if (!points || points.length < 2) return <span className="text-[10px] text-inkfaint">—</span>;
  const w = 64, h = 18, max = 100, min = 0;
  const step = w / (points.length - 1);
  const d = points.map((v, i) => (i === 0 ? 'M' : 'L') + (i * step).toFixed(1) + ',' + (h - ((v - min) / (max - min)) * h).toFixed(1)).join(' ');
  return (
    <svg width={w} height={h} className="overflow-visible" aria-hidden="true">
      <path d={d} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

function dayKeyOf(ts) { const d = new Date(ts); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }

function Heatmap({ activity }) {
  const DAY = 86400000;
  const weeks = 17;
  const cells = weeks * 7; // ~119 days
  const today = new Date();
  const start = today.getTime() - (cells - 1) * DAY;
  const cols = [];
  for (let w = 0; w < weeks; w++) {
    const col = [];
    for (let r = 0; r < 7; r++) {
      const idx = w * 7 + r;
      const ts = start + idx * DAY;
      const k = dayKeyOf(ts);
      const c = activity[k] || 0;
      col.push({ k, c, future: ts > today.getTime() });
    }
    cols.push(col);
  }
  const level = (c) => (c === 0 ? 'bg-bg4' : c < 3 ? 'bg-green/40' : c < 6 ? 'bg-green/70' : 'bg-green');
  return (
    <div className="flex gap-[3px]">
      {cols.map((col, i) => (
        <div key={i} className="flex flex-col gap-[3px]">
          {col.map((cell, j) => (
            <span
              key={j}
              title={cell.k + (cell.c ? ' · ' + cell.c + ' active' : '')}
              className={'h-2.5 w-2.5 rounded-sm ' + (cell.future ? 'bg-transparent' : level(cell.c))}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

const LABEL_STYLE = {
  Untouched: 'bg-bg4 text-inkfaint',
  Shaky: 'bg-rose/15 text-rose',
  Building: 'bg-amber/15 text-amber',
  Solid: 'bg-green/15 text-green',
};
const BAR_COLOR = {
  Untouched: 'bg-inkfaint/40',
  Shaky: 'bg-rose',
  Building: 'bg-amber',
  Solid: 'bg-green',
};

export default function Plan({ onGoToLearn, onGoToPractice }) {
  const progress = useProgress();
  const toast = useToast();
  const confirm = useConfirm();
  const [intensity, setIntensity] = useState(() => readSettings().newPerDay);
  async function resetPlan() {
    const ok = await confirm({ title: 'Reset plan data', message: 'This clears all spaced-repetition progress and your streak. This cannot be undone.', confirmText: 'Reset everything', danger: true });
    if (ok) { progress.reset(); toast('Plan data reset', 'info'); }
  }
  function doCheckIn() { if (checkIn) { checkIn(); toast('Checked in — streak kept alive!', 'success'); } }
  const [session, setSession] = useState(null); // { queue, title } | null
  const [summary, setSummary] = useState(null);

  const readiness = useMemo(() => progress.getReadiness(), [progress]);
  const { counts, streak, checkIn, checkedInToday, activity, trend } = progress;
  const recommendations = useMemo(() => (progress.getRecommendations ? progress.getRecommendations() : []), [progress]);
  const weakTopics = useMemo(() => (progress.getWeakTopics ? progress.getWeakTopics() : []), [progress]);

  const MODE_LABEL = { coding: 'Coding', ui: 'UI Build', css: 'CSS', debug: 'Debug', design: 'System Design', behavioral: 'Behavioral', quiz: 'Quiz', output: 'Output', learn: 'Learn' };
  function openRec(rec) {
    if (rec.mode === 'learn') { if (rec.anchor && onGoToLearn) onGoToLearn(rec.anchor); }
    else if (onGoToPractice) onGoToPractice(rec.mode, rec.refId);
  }

  function printReport() {
    const r = progress.getReadiness ? progress.getReadiness() : { overall: 0, domains: [] };
    const wt = progress.getWeakTopics ? progress.getWeakTopics() : [];
    const recs = recommendations || [];
    const esc = (x) => String(x == null ? '' : x).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
    const bar = (n) => '<div class="bar"><span style="width:' + n + '%"></span></div>';
    const date = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
    const sorted = r.domains.slice().sort((a, b) => a.score - b.score);
    let html = '<h1>Weak-areas report</h1>';
    html += '<p class="muted">Frontload &middot; ' + date + '</p>';
    html += '<div class="row"><b>Overall readiness</b><b>' + r.overall + '%</b></div>' + bar(r.overall);
    html += '<div class="row"><span>Streak: ' + ((streak && streak.current) || 0) + ' day(s)</span><span>Reviews due: ' + (counts.due || 0) + '</span></div>';
    html += '<h2>Focus first &mdash; weakest domains</h2><ul>';
    sorted.filter((d) => d.label !== 'Solid').slice(0, 5).forEach((d) => { html += '<li><b>' + esc(d.domain) + '</b> &mdash; ' + d.score + '% (' + esc(d.label) + ')</li>'; });
    html += '</ul>';
    html += '<h2>Readiness by domain</h2>';
    sorted.forEach((d) => { html += '<div class="row"><span>' + esc(d.domain) + ' <span class="muted">(' + esc(d.label) + ')</span></span><span>' + d.score + '%</span></div>' + bar(d.score); });
    if (wt.length) {
      html += '<h2>Topics you keep missing</h2><p>';
      wt.forEach((t) => { html += '<span class="chip">' + esc(t.topic) + ' &middot; ' + t.miss + '/' + t.seen + '</span>'; });
      html += '</p>';
    }
    if (recs.length) {
      html += '<h2>Recommended next</h2><ul>';
      recs.forEach((rec) => { html += '<li><b>' + esc(rec.title) + '</b> &mdash; ' + esc(rec.reason) + '</li>'; });
      html += '</ul>';
    }
    html += '<p class="muted">Generated from locally-stored progress. Self-reported scores (behavioral, system design) are included as you rated them.</p>';
    const ok = printHTML('Weak-areas report — Frontload', html);
    if (!ok) toast('Could not open the print view', 'error');
  }

  // weakest domains that have been started or are partly covered
  const weak = useMemo(
    () => readiness.domains.filter((d) => d.label !== 'Solid').sort((a, b) => a.score - b.score).slice(0, 3),
    [readiness]
  );

  function startReview(opts, title) {
    let newPerDay;
    try { newPerDay = (JSON.parse(localStorage.getItem('ffm_settings_v1')) || {}).newPerDay; } catch (e) { /* ignore */ }
    const queue = progress.buildQueue({ ...(opts || {}), ...(newPerDay ? { newPerDay } : {}) });
    if (queue.length === 0) {
      setSummary({ empty: true });
      return;
    }
    setSummary(null);
    setSession({ queue, title: title || 'Daily review' });
  }

  useEffect(() => {
    const onStart = () => startReview({ cap: 20 }, 'Daily review');
    window.addEventListener('ffm:start-review', onStart);
    return () => window.removeEventListener('ffm:start-review', onStart);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress]);

  if (session) {
    return (
      <div className="mx-auto max-w-wide px-4 py-6">
        <ReviewSession
          queue={session.queue}
          title={session.title}
          onDone={(res) => {
            setSession(null);
            if (res) setSummary(res);
          }}
        />
      </div>
    );
  }

  const overall = readiness.overall;
  const overallLabel = overall >= 70 ? 'Interview-ready' : overall >= 40 ? 'Getting there' : overall > 0 ? 'Early days' : 'Just starting';

  return (
    <div className="mx-auto max-w-wide px-4 py-6">
      <header className="mb-4">
        <h2 className="font-display text-2xl font-semibold text-ink">Your Plan</h2>
        <p className="mt-1 text-sm text-inksoft">A daily review queue (spaced repetition) and a readiness read across every topic.</p>
      </header>

      {/* Study-plan presets — set the daily review pace to match your runway */}
      <div className="mb-5 rounded-2xl border border-line bg-bg2 p-4 sm:p-5">
        <div className="mb-1 flex items-baseline justify-between">
          <h3 className="font-display text-lg font-semibold text-ink">Study pace</h3>
          <span className="text-xs text-inkfaint">{intensity} new cards/day</span>
        </div>
        <p className="mb-3 text-sm text-inksoft">Pick a runway. This sets how many new items spaced repetition introduces each day — reviews of due items always come first.</p>
        <div className="grid gap-2.5 sm:grid-cols-3">
          {[
            { n: 15, name: 'Sprint', when: '~1 week', desc: 'Cramming before an onsite — heavy daily volume.' },
            { n: 8, name: 'Steady', when: '~1 month', desc: 'Balanced pace for a typical job search.' },
            { n: 4, name: 'Marathon', when: '~3 months', desc: 'Long runway — light daily load, high retention.' },
          ].map((p) => {
            const active = intensity === p.n;
            return (
              <button
                key={p.n}
                onClick={() => { writeSettings({ newPerDay: p.n }); setIntensity(p.n); toast('Study pace: ' + p.name + ' (' + p.n + ' new/day)', 'success'); }}
                aria-pressed={active}
                className={
                  'rounded-xl border p-3 text-left transition ' +
                  (active ? 'border-amber/70 bg-amber/10' : 'border-line bg-bg3 hover:border-amber/40')
                }
              >
                <div className="flex items-baseline justify-between">
                  <span className={'font-semibold ' + (active ? 'text-amber' : 'text-ink')}>{p.name}</span>
                  <span className="font-mono text-[11px] text-inkfaint">{p.when}</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-inksoft">{p.desc}</p>
                <span className="mt-1.5 inline-block font-mono text-[11px] text-inkfaint">{p.n} new/day</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Daily check-in */}
      <div className="mb-5 rounded-2xl border border-line bg-bg2 p-4 sm:flex sm:flex-wrap sm:items-center sm:gap-x-5 sm:gap-y-3 sm:p-5">
        <div className="flex items-center gap-3 sm:flex-col sm:items-center sm:gap-1">
          <Flame size={44} dim={(streak.current || 0) === 0} ring={(streak.current || 0) > 0 ? milestoneProgress(streak.current).progress : null} />
          <div className="flex items-baseline gap-2 sm:flex-col sm:items-center sm:gap-1">
            <span className="font-display text-2xl font-semibold leading-none text-amber">{streak.current || 0}</span>
            <h3 className="font-display text-lg font-semibold text-ink sm:hidden">Daily Check-In</h3>
          </div>
        </div>
        <div className="mt-2 min-w-0 sm:mt-0 sm:flex-1">
          <h3 className="hidden font-display text-lg font-semibold text-ink sm:block">Daily Check-In</h3>
          <p className="text-sm text-inksoft">
            Keep your streak alive to stay sharp for interview day.
            {streak.longest ? ' Best: ' + streak.longest + (streak.longest === 1 ? ' day.' : ' days.') : ''}
          </p>
          {(streak.current || 0) > 0 && (
            <p className="mt-1 text-xs text-amber">
              {Math.max(1, milestoneProgress(streak.current).next - streak.current)} day{milestoneProgress(streak.current).next - streak.current === 1 ? '' : 's'} to a {milestoneProgress(streak.current).next}-day streak.
            </p>
          )}
        </div>
        <button
          onClick={doCheckIn}
          disabled={checkedInToday}
          className={
            'mt-3 w-full shrink-0 rounded-xl px-5 py-2.5 text-sm font-semibold transition sm:mt-0 sm:w-auto ' +
            (checkedInToday ? 'cursor-default border border-line bg-bg3 text-inkfaint' : 'bg-amber text-bg hover:bg-amber2')
          }
        >
          {checkedInToday ? 'Checked in ✓' : 'Check in'}
        </button>
      </div>

      {summary && (
        <div className="mb-5 rounded-xl border border-green/40 bg-green/10 p-4 text-sm text-inksoft">
          {summary.empty ? (
            <span>You are all caught up — nothing is due right now. Come back tomorrow, or practice freely in the Practice tab.</span>
          ) : (
            <span><span className="font-semibold text-green">Review complete.</span> {summary.recalled} of {summary.total} recalled. Items you missed will resurface sooner.</span>
          )}
        </div>
      )}

      {/* Today's plan */}
      <div className="mb-6 grid gap-4 sm:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl border border-line bg-bg2 p-5">
          <div className="text-xs font-semibold uppercase tracking-wide text-amber">What to do today</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-4xl font-semibold text-ink">{counts.due}</span>
            <span className="text-sm text-inksoft">due for review</span>
          </div>
          <p className="mt-1 text-xs text-inkfaint">
            {counts.new} new items available · {counts.seen} of {counts.total} items started
          </p>
          <button
            onClick={() => startReview({ cap: 20 }, 'Daily review')}
            className="mt-4 w-full rounded-xl bg-amber py-3 text-sm font-semibold text-bg hover:bg-amber2"
          >
            {counts.due > 0 ? 'Start review · ' + Math.min(counts.due + 8, 20) + ' cards' : 'Learn new cards'}
          </button>
          {weak.length > 0 && (
            <button
              onClick={() => startReview({ domains: weak.map((w) => w.domain), cap: 15 }, 'Weak-area focus')}
              className="mt-2 w-full rounded-xl border border-line bg-bg3 py-2.5 text-sm text-inksoft hover:text-ink"
            >
              Focus on weak areas
            </button>
          )}
        </div>

        <div className="rounded-2xl border border-line bg-bg2 p-5">
          <div className="flex items-center justify-between">
            <div className="text-xs font-semibold uppercase tracking-wide text-teal">Overall readiness</div>
            <button onClick={printReport} title="Print / Save as PDF" className="rounded-lg border border-line px-2 py-1 text-[11px] text-inksoft transition hover:text-ink">⎙ Report</button>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-4xl font-semibold text-ink">{overall}<span className="text-lg text-inksoft">%</span></span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-bg4">
            <div
              className={'h-full rounded-full ' + (overall >= 70 ? 'bg-green' : overall >= 40 ? 'bg-amber' : 'bg-rose')}
              style={{ width: overall + '%' }}
            />
          </div>
          <p className="mt-2 text-xs text-inkfaint">{overallLabel} · blends coverage and retention across all topics, including coding drills.</p>
          {trend && trend.length >= 2 && (
            <div className="mt-3 flex items-center gap-2 border-t border-line pt-3">
              <span className="text-[10px] uppercase tracking-wide text-inkfaint">Trend</span>
              <Spark points={trend.map((t) => t.overall)} color="rgb(var(--c-teal))" />
              <span className="text-[10px] text-inkfaint">{trend.length}d</span>
            </div>
          )}
        </div>
      </div>

      {/* Recommended next — adaptive across every mode */}
      {recommendations.length > 0 && (
        <div className="mb-6 rounded-2xl border border-amber/30 bg-amber/[0.06] p-5">
          <div className="mb-1 flex items-center justify-between">
            <div className="text-xs font-semibold uppercase tracking-wide text-amber">Recommended next</div>
            <span className="text-[11px] text-inkfaint">adaptive · drawn from every mode you practise</span>
          </div>
          <p className="mb-3 text-xs text-inkfaint">Specific items to do now — due re-attempts, topics you keep missing, and your weakest areas. Each jumps straight there.</p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {recommendations.map((rec) => (
              <li key={rec.id}>
                <button onClick={() => openRec(rec)} className="group flex w-full items-center gap-3 rounded-xl border border-line bg-bg2 px-3.5 py-2.5 text-left transition hover:border-amber/50">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-bg3 text-[10px] font-semibold uppercase text-inksoft">{(MODE_LABEL[rec.mode] || rec.mode).slice(0, 4)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-ink">{rec.title}</span>
                    <span className="block truncate text-[11px] text-inkfaint">{rec.reason}</span>
                  </span>
                  <span className="shrink-0 text-inkfaint transition group-hover:text-amber">→</span>
                </button>
              </li>
            ))}
          </ul>
          {weakTopics.length > 0 && (
            <div className="mt-3 border-t border-line pt-3">
              <span className="text-[11px] uppercase tracking-wide text-inkfaint">From your wrong answers: </span>
              {weakTopics.map((t) => (
                <button
                  key={t.topic}
                  onClick={() => (t.anchor ? onGoToLearn && onGoToLearn(t.anchor) : onGoToPractice && onGoToPractice('quiz'))}
                  className="mr-1.5 mt-1 inline-flex items-center gap-1 rounded-full border border-rose/40 bg-rose/10 px-2 py-0.5 text-[11px] text-rose transition hover:bg-rose/20"
                  title={'Missed ' + t.miss + ' of last ' + t.seen}
                >
                  {t.topic} <span className="opacity-70">{t.miss}/{t.seen}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <FocusSession recommendations={recommendations} onOpen={openRec} />

      {/* Readiness by topic */}
      <div className="rounded-2xl border border-line bg-bg2 p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="text-xs font-semibold uppercase tracking-wide text-inksoft">Readiness by topic</div>
          <span className="text-[11px] text-inkfaint">Untouched · Shaky · Building · Solid</span>
        </div>
        <div className="space-y-2.5">
          {readiness.domains.map((d) => (
            <div key={d.domain} className="flex items-center gap-3">
              <div className="w-24 shrink-0 truncate text-xs text-ink sm:w-44 sm:text-sm" title={d.domain}>{d.domain}</div>
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-bg4">
                <div className={'h-full rounded-full ' + BAR_COLOR[d.label]} style={{ width: Math.max(d.score, d.seen ? 4 : 0) + '%' }} />
              </div>
              <span className={'w-16 shrink-0 rounded-full px-1.5 py-0.5 text-center text-[10px] font-medium sm:w-20 sm:text-[11px] ' + LABEL_STYLE[d.label]}>
                {d.label}
              </span>
              <span className="hidden w-16 shrink-0 sm:block" title="Readiness trend">
                <Spark points={(trend || []).map((t) => (t.d ? t.d[d.domain] : undefined)).filter((v) => typeof v === 'number')} color="rgb(var(--c-teal))" />
              </span>
              {d.anchor ? (
                <button
                  onClick={() => onGoToLearn && onGoToLearn(d.anchor)}
                  className="w-14 shrink-0 text-right text-[11px] text-teal hover:underline"
                  title={'Study ' + d.domain + ' in Learn'}
                >
                  Study ↗
                </button>
              ) : (
                <span className="w-14 shrink-0" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* check-in heatmap */}
      <div className="mt-5 rounded-2xl border border-line bg-bg2 p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="text-xs font-semibold uppercase tracking-wide text-inksoft">Activity · last ~17 weeks</div>
          <span className="text-[11px] text-inkfaint">Each square is a day; greener = more reviews</span>
        </div>
        <div className="scroll-thin overflow-x-auto pb-1">
          <Heatmap activity={activity || {}} />
        </div>
      </div>

      {/* suggestions */}
      {weak.length > 0 && (
        <div className="mt-5 rounded-2xl border border-line bg-bg2 p-5">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-rose">Focus next on</div>
          <ul className="space-y-1.5 text-sm text-inksoft">
            {weak.map((w) => (
              <li key={w.domain} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-rose" />
                <span className="text-ink">{w.domain}</span>
                <span className="text-inkfaint">— {w.label.toLowerCase()} ({w.score}%{w.due ? ', ' + w.due + ' due' : ''})</span>
                {w.anchor && (
                  <button onClick={() => onGoToLearn && onGoToLearn(w.anchor)} className="ml-auto text-[11px] text-teal hover:underline">
                    Review in Learn ↗
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6 flex items-center justify-between text-xs text-inkfaint">
        <span>Every mode — coding, UI, CSS, debug, design, behavioral, quizzes — feeds this plan.</span>
        <button
          onClick={resetPlan}
          className="text-inkfaint hover:text-rose"
        >
          Reset plan data
        </button>
      </div>
    </div>
  );
}
