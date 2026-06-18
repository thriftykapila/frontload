import { useState, useCallback } from 'react';

// Authored resume-prep checklist for frontend candidates. State persists
// locally so progress survives reloads. Content is original guidance.
const STORE = 'ffm_resume_v1';

const SECTIONS = [
  {
    title: 'Impact over responsibilities',
    items: [
      ['lead-with-impact', 'Each bullet leads with the result, not the task ("Cut LCP 4.1s→1.8s" beats "Worked on performance").'],
      ['metrics', 'Quantify wherever possible — latency, bundle size, conversion, error rate, users, % change.'],
      ['action-verbs', 'Start bullets with strong verbs (Built, Shipped, Reduced, Led) — no "Responsible for".'],
      ['scope', 'Show scope: team size, traffic, data volume, or revenue the work touched.'],
    ],
  },
  {
    title: 'Frontend signal',
    items: [
      ['stack-current', 'Tech stack is current and honest (React/TS, build tools, testing) — only list what you can discuss.'],
      ['depth-not-laundry', 'Avoid a keyword laundry list; show depth in 2–3 areas over shallow breadth in twenty.'],
      ['a11y-perf', 'At least one bullet signals accessibility and/or performance work — strong senior markers.'],
      ['ownership', 'Show end-to-end ownership: design → ship → measure, not just "implemented designs".'],
    ],
  },
  {
    title: 'Form & ATS',
    items: [
      ['one-page', 'One page (two only with 8+ years). Reverse-chronological. Consistent tense and punctuation.'],
      ['ats-safe', 'ATS-safe: real text (not an image), standard headings, no critical info trapped in columns/tables.'],
      ['links', 'Working links to GitHub / portfolio / live projects — and they load fast and look maintained.'],
      ['no-typos', 'Zero typos. Read it aloud and have one other person proofread.'],
      ['pdf', 'Export as PDF with a sensible filename (Firstname-Lastname-Resume.pdf).'],
    ],
  },
  {
    title: 'Tailor & verify',
    items: [
      ['tailor', 'Tailored to the role: mirror the language of the job description where it is truthful.'],
      ['defensible', 'Every line is defensible — you can go deep on any bullet without bluffing.'],
      ['recent-first', 'Most relevant/recent experience is highest and most detailed; trim old or off-track roles.'],
      ['story-ready', 'Each headline project maps to a STAR story you can tell in the behavioral round.'],
    ],
  },
];

const ALL_IDS = SECTIONS.flatMap((s) => s.items.map(([id]) => id));

function load() {
  try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; }
}

export default function ResumeChecklist() {
  const [open, setOpen] = useState(false);
  const [checked, setChecked] = useState(load);
  const done = ALL_IDS.filter((id) => checked[id]).length;

  const toggle = useCallback((id) => {
    setChecked((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try { localStorage.setItem(STORE, JSON.stringify(next)); } catch (e) { /* ignore */ }
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    setChecked({});
    try { localStorage.removeItem(STORE); } catch (e) { /* ignore */ }
  }, []);

  const pct = Math.round((done / ALL_IDS.length) * 100);

  return (
    <section className="mb-6 rounded-2xl border border-line bg-bg2">
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center gap-3 p-4 text-left sm:p-5">
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-lg font-semibold text-ink">Resume-prep checklist</h3>
          <p className="mt-0.5 text-sm text-inksoft">{ALL_IDS.length} checks for a frontend resume that survives the recruiter screen. Progress saves locally.</p>
        </div>
        <span className="shrink-0 text-right">
          <span className="font-display text-xl font-semibold text-amber">{done}</span>
          <span className="font-mono text-xs text-inkfaint">/{ALL_IDS.length}</span>
        </span>
        <svg className={'shrink-0 transition ' + (open ? 'rotate-180' : '')} width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>

      <div className="px-4 pb-1 sm:px-5">
        <div className="h-1.5 overflow-hidden rounded-full bg-bg4">
          <div className="h-full rounded-full bg-amber transition-all" style={{ width: pct + '%' }} />
        </div>
      </div>

      {open && (
        <div className="space-y-5 p-4 pt-4 sm:p-5">
          {SECTIONS.map((sec) => (
            <div key={sec.title}>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-teal">{sec.title}</h4>
              <ul className="space-y-1.5">
                {sec.items.map(([id, label]) => (
                  <li key={id}>
                    <label className="flex cursor-pointer items-start gap-3 rounded-lg px-2 py-1.5 transition hover:bg-bg3">
                      <input
                        type="checkbox"
                        checked={!!checked[id]}
                        onChange={() => toggle(id)}
                        className="mt-0.5 h-4 w-4 shrink-0 accent-amber"
                      />
                      <span className={'text-sm leading-relaxed ' + (checked[id] ? 'text-inkfaint line-through' : 'text-inksoft')}>{label}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="flex items-center justify-between border-t border-line pt-3">
            <span className="text-xs text-inkfaint">{pct}% complete</span>
            <button onClick={reset} className="text-xs text-inksoft transition hover:text-ink">Reset checklist</button>
          </div>
        </div>
      )}
    </section>
  );
}
