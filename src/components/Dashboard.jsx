import { useMemo } from 'react';
import { useProgress, titleOfPractice } from '../context/ProgressContext.jsx';
import { readProfile, LEVELS } from '../lib/profile.js';
import { companies } from '../data/companies.js';
import Flame, { milestoneProgress } from './Flame.jsx';
import SkillRadar from './SkillRadar.jsx';

// Personalised home. Pulls everything from on-device progress + the onboarding
// profile: a greeting, the question to resume, today's review, the current
// streak, the weakest area, a few recommended next steps, and any target-company
// shortcuts. Every card is an action — nothing here is decorative.
const MODE_LABEL = {
  coding: 'Coding drill', ui: 'UI build', css: 'CSS challenge', debug: 'Debug',
  design: 'System design', behavioral: 'Behavioral', tradeoff: 'Trade-off', perf: 'Performance', quiz: 'Quiz', output: 'Guess output', learn: 'Study',
};

export default function Dashboard({ goToPractice, onNavigate }) {
  const progress = useProgress();
  const profile = readProfile();
  const { counts, streak, practice } = progress;

  const resume = useMemo(() => {
    const entries = Object.values(practice || {}).filter((p) => p.ts);
    if (!entries.length) return null;
    return entries.sort((a, b) => b.ts - a.ts)[0];
  }, [practice]);

  const recs = useMemo(() => progress.getRecommendations().slice(0, 4), [progress]);
  const readiness = useMemo(() => progress.getReadiness(), [progress]);
  const weak = useMemo(() => readiness.domains.filter((d) => d.label !== 'Solid').sort((a, b) => a.score - b.score)[0] || null, [readiness]);
  const strong = useMemo(() => readiness.domains.filter((d) => d.seen > 0).sort((a, b) => b.score - a.score)[0] || null, [readiness]);
  const hasSkillData = readiness.domains.some((d) => d.seen > 0);

  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const levelLabel = profile && (LEVELS.find((l) => l.id === profile.level) || {}).label;
  const targetCompanies = profile ? companies.filter((c) => (profile.companies || []).includes(c.id)) : [];

  const openRec = (rec) => {
    if (rec.mode === 'learn') onNavigate({ type: 'learn', anchor: rec.anchor || null });
    else goToPractice(rec.mode, rec.refId || null);
  };

  const ms = (streak.current || 0) > 0 ? milestoneProgress(streak.current) : null;

  return (
    <div className="mx-auto max-w-wide px-4 py-6 lg:py-8">
      <div className="mb-6">
        <div className="mb-1 font-mono text-[11px] uppercase tracking-[0.18em] text-teal">Your dashboard</div>
        <h1 className="font-display text-3xl font-semibold text-ink sm:text-4xl">
          {greet}.
        </h1>
        <p className="mt-2 text-sm text-inksoft">
          {profile ? (
            <>Prepping for a <span className="text-ink">{levelLabel || 'senior'}</span> role
            {profile.timeline === 'day' ? ', interviewing very soon' : profile.timeline === 'week' ? ', about a week out' : ', with time to go deep'}. Here's where to pick up.</>
          ) : (
            <>Here's where to pick up your prep.</>
          )}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {/* Resume */}
        <Card className="sm:col-span-2">
          {resume ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="font-mono text-[11px] uppercase tracking-wide text-amber">Resume where you left off</div>
                <div className="mt-1 truncate font-display text-lg font-semibold text-ink">{titleOf(resume)}</div>
                <div className="text-xs text-inkfaint">{MODE_LABEL[resume.kind] || resume.kind}{resume.solves > 0 ? ' · solved' : resume.attempts > 0 ? ' · in progress' : ''}</div>
              </div>
              <button onClick={() => goToPractice(resume.kind, resume.refId)} className="shrink-0 rounded-xl bg-amber px-5 py-2.5 text-sm font-semibold text-bg transition hover:bg-amber2">Continue →</button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-wide text-amber">Start here</div>
                <div className="mt-1 font-display text-lg font-semibold text-ink">Pick your first question</div>
                <div className="text-xs text-inkfaint">Browse the full library and jump into any problem.</div>
              </div>
              <button onClick={() => onNavigate({ type: 'view', view: 'browse' })} className="shrink-0 rounded-xl bg-amber px-5 py-2.5 text-sm font-semibold text-bg transition hover:bg-amber2">Browse questions →</button>
            </div>
          )}
        </Card>

        {/* Today's review */}
        <Card>
          <div className="font-mono text-[11px] uppercase tracking-wide text-amber">Today's review</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-display text-4xl font-semibold text-ink">{counts.due}</span>
            <span className="text-sm text-inksoft">due</span>
          </div>
          <p className="mt-1 text-xs text-inkfaint">{counts.new} new available · {counts.seen} of {counts.total} started</p>
          <button onClick={() => onNavigate({ type: 'view', view: 'plan' })} className="mt-3 w-full rounded-xl border border-line bg-bg3 py-2.5 text-sm font-medium text-ink transition hover:bg-bg4">
            {counts.due > 0 ? 'Start review' : 'Open Plan'}
          </button>
        </Card>

        {/* Streak */}
        <Card>
          <div className="font-mono text-[11px] uppercase tracking-wide text-amber">Streak</div>
          <div className="mt-1 flex items-center gap-3">
            <Flame size={40} dim={(streak.current || 0) === 0} ring={ms ? ms.progress : null} />
            <div>
              <div className="font-display text-2xl font-semibold leading-none text-ink">{streak.current || 0} <span className="text-sm font-normal text-inksoft">day{(streak.current || 0) === 1 ? '' : 's'}</span></div>
              <div className="mt-1 text-xs text-inkfaint">{ms ? Math.max(1, ms.next - streak.current) + ' to a ' + ms.next + '-day streak' : 'Check in on Plan to start a streak'}</div>
            </div>
          </div>
        </Card>

        {/* Weakest area */}
        {weak && (
          <Card>
            <div className="font-mono text-[11px] uppercase tracking-wide text-rose">Focus area</div>
            <div className="mt-1 font-display text-lg font-semibold text-ink">{weak.domain}</div>
            <div className="mb-2 text-xs text-inkfaint">{weak.label} · {weak.score}% ready</div>
            <div className="h-1.5 overflow-hidden rounded-full bg-bg4">
              <div className="h-full rounded-full bg-rose" style={{ width: weak.score + '%' }} />
            </div>
          </Card>
        )}

        {/* Recommended next */}
        <Card className={weak ? '' : 'sm:col-span-2'}>
          <div className="mb-2 font-mono text-[11px] uppercase tracking-wide text-teal">Recommended next</div>
          {recs.length ? (
            <ul className="space-y-1.5">
              {recs.map((rec) => (
                <li key={rec.id}>
                  <button onClick={() => openRec(rec)} className="flex w-full items-center gap-3 rounded-lg border border-line bg-bg3 px-3 py-2 text-left transition hover:border-amber/40 hover:bg-bg4">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-ink">{rec.title}</span>
                      <span className="block truncate text-[11px] text-inkfaint">{rec.reason}</span>
                    </span>
                    <span aria-hidden="true" className="shrink-0 text-inkfaint">→</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-inkfaint">Practice a few questions and tailored recommendations will appear here.</p>
          )}
        </Card>
      </div>

      {/* Skill map */}
      <div className="mt-4">
        <Card>
          <div className="mb-2 font-mono text-[11px] uppercase tracking-wide text-teal">Skill map</div>
          {hasSkillData ? (
            <div className="flex flex-col items-center gap-5 sm:flex-row sm:gap-7">
              <div className="w-full max-w-[300px] shrink-0">
                <SkillRadar domains={readiness.domains} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-4xl font-semibold text-ink">{readiness.overall}%</span>
                  <span className="text-sm text-inksoft">overall readiness</span>
                </div>
                <p className="mt-1 text-xs text-inkfaint">Coverage × strength across your practised domains. The further each spoke reaches, the more solid that area.</p>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {strong && (
                    <div className="rounded-lg border border-line bg-bg3 px-3 py-2">
                      <div className="font-mono text-[10px] uppercase tracking-wide text-teal">Strongest</div>
                      <div className="mt-0.5 truncate text-sm font-medium text-ink">{strong.domain}</div>
                      <div className="text-[11px] text-inkfaint">{strong.label} · {strong.score}%</div>
                    </div>
                  )}
                  {weak && (
                    <button onClick={() => weak.anchor ? onNavigate({ type: 'learn', anchor: weak.anchor }) : onNavigate({ type: 'view', view: 'browse' })} className="rounded-lg border border-line bg-bg3 px-3 py-2 text-left transition hover:border-amber/40 hover:bg-bg4">
                      <div className="font-mono text-[10px] uppercase tracking-wide text-rose">Needs work</div>
                      <div className="mt-0.5 truncate text-sm font-medium text-ink">{weak.domain}</div>
                      <div className="text-[11px] text-inkfaint">{weak.label} · {weak.score}% — study →</div>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-inkfaint">Solve and review questions across a few domains and your skill map will take shape here — a spoke for each area, reaching further as you get solid.</p>
          )}
        </Card>
      </div>

      {/* Target companies */}
      {targetCompanies.length > 0 && (
        <div className="mt-6">
          <div className="mb-2 font-mono text-[11px] uppercase tracking-wide text-inkfaint">Your target companies</div>
          <div className="flex flex-wrap gap-2">
            {targetCompanies.map((c) => (
              <button key={c.id} onClick={() => onNavigate({ type: 'view', view: 'companies' })} className="rounded-xl border border-line bg-bg2 px-4 py-2 text-sm text-ink transition hover:border-amber/40 hover:bg-bg3">
                {c.name} →
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function titleOf(rec) {
  return titleOfPractice(rec.kind, rec.refId) || rec.refId;
}

function Card({ children, className = '' }) {
  return <div className={'rounded-2xl border border-line bg-bg2 p-5 ' + className}>{children}</div>;
}
