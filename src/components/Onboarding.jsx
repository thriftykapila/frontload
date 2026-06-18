import { useRef, useState } from 'react';
import { TIMELINES, LEVELS, saveProfile, markOnboarded } from '../lib/profile.js';
import { useFocusTrap } from '../lib/a11y.js';

// First-run onboarding. Two quick taps — timeline and level — then we persist
// the profile, set the guide track to match the timeline, and hand the user to
// a personalised dashboard. Fully skippable; we never block access to the app
// behind it. (Target companies are an optional preference set later in Settings.)
export default function Onboarding({ onDone, onSkip }) {
  const [step, setStep] = useState(0);
  const [timeline, setTimeline] = useState(null);
  const [level, setLevel] = useState(null);
  const dialogRef = useRef(null);

  const skip = () => { markOnboarded(); onSkip(); };
  // trap focus inside the modal; Escape skips onboarding (it's optional)
  useFocusTrap(dialogRef, true, skip);

  const steps = ['timeline', 'level'];
  const canNext = (step === 0 && timeline) || (step === 1 && level);

  const finish = () => {
    const tl = TIMELINES.find((t) => t.id === timeline);
    const profile = {
      timeline: timeline || 'week',
      level: level || 'senior',
      companies: [],
      track: (tl && tl.track) || 'regular',
      createdAt: Date.now(),
    };
    saveProfile(profile);
    // align the Learn guide track with the chosen timeline
    try { localStorage.setItem('ffm_learn_mode', profile.track); } catch (e) { /* ignore */ }
    onDone(profile);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Set up your prep">
      <div className="absolute inset-0 bg-bg/80 backdrop-blur-sm" />
      <div ref={dialogRef} className="modal-in relative flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-line bg-bg2 shadow-2xl">
        {/* progress dots */}
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <div className="flex items-center gap-2">
            <img src="/logo.svg" alt="" width="22" height="22" className="rounded" />
            <span className="font-display text-sm font-semibold text-ink">Set up your prep</span>
          </div>
          <div className="flex gap-1.5" aria-hidden="true">
            {steps.map((_, i) => (
              <span key={i} className={'h-1.5 w-6 rounded-full transition ' + (i <= step ? 'bg-amber' : 'bg-line')} />
            ))}
          </div>
        </div>

        <div className="scroll-thin min-h-0 flex-1 overflow-auto p-5">
          {step === 0 && (
            <Stepper
              eyebrow="Step 1 of 2"
              title="When's your interview?"
              desc="We'll tune the depth and the daily load to fit."
            >
              {TIMELINES.map((t) => (
                <Choice key={t.id} active={timeline === t.id} onClick={() => setTimeline(t.id)} title={t.label} hint={t.hint} />
              ))}
            </Stepper>
          )}
          {step === 1 && (
            <Stepper
              eyebrow="Step 2 of 2"
              title="What level are you targeting?"
              desc="This shapes which topics we emphasise. You can pick target companies anytime in Settings."
            >
              {LEVELS.map((l) => (
                <Choice key={l.id} active={level === l.id} onClick={() => setLevel(l.id)} title={l.label} hint={l.hint} />
              ))}
            </Stepper>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3">
          <button onClick={skip} className="text-sm text-inkfaint transition hover:text-ink">Skip for now</button>
          <div className="flex gap-2">
            {step > 0 && (
              <button onClick={() => setStep((s) => s - 1)} className="rounded-lg border border-line bg-bg3 px-4 py-2 text-sm text-inksoft transition hover:text-ink">Back</button>
            )}
            {step < steps.length - 1 ? (
              <button onClick={() => canNext && setStep((s) => s + 1)} disabled={!canNext} className="rounded-lg bg-amber px-5 py-2 text-sm font-semibold text-bg transition hover:bg-amber2 disabled:opacity-40">Continue</button>
            ) : (
              <button onClick={finish} disabled={!canNext} className="rounded-lg bg-amber px-5 py-2 text-sm font-semibold text-bg transition hover:bg-amber2 disabled:opacity-40">Build my plan</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Stepper({ eyebrow, title, desc, children }) {
  return (
    <div className="fade-in">
      <div className="mb-1 font-mono text-[11px] uppercase tracking-[0.16em] text-teal">{eyebrow}</div>
      <h2 className="font-display text-xl font-semibold text-ink">{title}</h2>
      <p className="mb-4 mt-1 text-sm text-inksoft">{desc}</p>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function Choice({ active, onClick, title, hint }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={'flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition ' + (active ? 'border-amber/60 bg-amber/10' : 'border-line bg-bg3 hover:border-line hover:bg-bg4')}
    >
      <span>
        <span className={'block text-sm font-semibold ' + (active ? 'text-amber' : 'text-ink')}>{title}</span>
        <span className="block text-xs text-inkfaint">{hint}</span>
      </span>
      <span className={'flex h-5 w-5 items-center justify-center rounded-full border ' + (active ? 'border-amber bg-amber text-bg' : 'border-line')}>
        {active && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>}
      </span>
    </button>
  );
}
