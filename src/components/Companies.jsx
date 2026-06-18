import { useState } from 'react';
import { companies, companyTopics, FORMAT_COLS, companyFormats } from '../data/companies.js';

const MODE_LABEL = {
  coding: 'Coding drill',
  ui: 'UI build',
  css: 'CSS challenge',
  debug: 'Debug challenge',
  quiz: 'Quiz',
  output: 'Guess the output',
  design: 'System design',
  tradeoff: 'Tradeoffs',
  perf: 'Performance Lab',
};

function Pill({ children }) {
  return (
    <span className="rounded-full border border-line bg-bg3 px-2.5 py-0.5 text-[11px] text-inksoft">{children}</span>
  );
}

function CompanyCard({ c, onOpen }) {
  return (
    <button
      onClick={() => onOpen(c.id)}
      className="flex flex-col items-start gap-2 rounded-xl border border-line bg-bg2 p-4 text-left transition hover:border-amber/50 hover:bg-bg3"
    >
      <span className="font-display text-lg font-semibold text-ink">{c.name}</span>
      <span className="flex flex-wrap gap-1.5">
        {c.tags.map((t) => (
          <Pill key={t}>{t}</Pill>
        ))}
      </span>
      <span className="text-sm leading-relaxed text-inksoft">{c.blurb}</span>
      <span className="mt-1 text-xs font-semibold text-amber">View focus areas →</span>
    </button>
  );
}

function CompanyDetail({ c, onBack, goToPractice }) {
  return (
    <div>
      <button onClick={onBack} className="mb-4 text-sm text-inksoft transition hover:text-ink">
        ← All companies
      </button>
      <header className="mb-5">
        <h2 className="font-display text-2xl font-semibold text-ink">{c.name}</h2>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {c.tags.map((t) => (
            <Pill key={t}>{t}</Pill>
          ))}
        </div>
        <p className="mt-3 text-sm leading-relaxed text-inksoft">{c.blurb}</p>
      </header>

      <section className="mb-6">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-amber">The loop</h3>
        <ol className="space-y-1.5 text-sm text-inksoft">
          {c.loop.map((r, i) => (
            <li key={i} className="flex gap-2">
              <span className="mt-0.5 font-mono text-xs text-inkfaint">{i + 1}</span>
              <span>{r}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="mb-6">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-teal">What to drill</h3>
        <div className="space-y-3">
          {c.focus.map((f, i) => (
            <div key={i} className="rounded-xl border border-line bg-bg2 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-ink">{f.area}</span>
                {f.practice && (
                  <button
                    onClick={() => goToPractice(f.practice.mode, f.practice.refId)}
                    className="rounded-lg border border-teal/40 bg-teal/10 px-2.5 py-1 text-xs text-teal transition hover:bg-teal/20"
                  >
                    Practice: {MODE_LABEL[f.practice.mode] || f.practice.mode} →
                  </button>
                )}
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-inksoft">{f.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-6">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-violet">Representative prompts</h3>
        <p className="mb-2 text-xs text-inkfaint">
          Paraphrased patterns in our own words — representative of the round, not transcribed questions.
        </p>
        <ul className="space-y-1.5 text-sm text-inksoft">
          {c.samples.map((s, i) => (
            <li key={i} className="flex gap-2">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-violet/60" />
              <span>{s}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <section className="rounded-xl border border-green/30 bg-green/5 p-4">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-green">What they reward</h3>
          <ul className="space-y-1.5 text-sm text-inksoft">
            {c.signals.map((s, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-green">✓</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className="rounded-xl border border-rose/30 bg-rose/5 p-4">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-rose">Common pitfalls</h3>
          <ul className="space-y-1.5 text-sm text-inksoft">
            {c.pitfalls.map((p, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-rose">✕</span>
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

export default function Companies({ goToPractice }) {
  const [openId, setOpenId] = useState(null);
  const open = openId ? companies.find((c) => c.id === openId) : null;
  const safeGoToPractice = typeof goToPractice === 'function' ? goToPractice : () => {};

  return (
    <div className="mx-auto max-w-wide px-4 py-6">
      {!open ? (
        <>
          <header className="mb-5">
            <h2 className="font-display text-2xl font-semibold text-ink">Company focus</h2>
            <p className="mt-1 text-sm text-inksoft">
              How specific companies run their frontend loops — the rounds, what each one tests, and the drills
              to prepare. Patterns are synthesized from publicly described formats, not reproduced question banks.
            </p>
          </header>

          <div className="mb-6 grid gap-3 sm:grid-cols-2">
            {companies.map((c) => (
              <CompanyCard key={c.id} c={c} onOpen={setOpenId} />
            ))}
          </div>

          <section className="mb-6 rounded-xl border border-line bg-bg2 p-4">
            <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-amber">Format matrix · what each loop emphasizes</h3>
            <p className="mb-3 text-xs text-inkfaint">Typical emphasis only — orientation, not a guarantee. Loops change and vary by team and level. ●● core · ● sometimes · — rare.</p>
            <div className="scroll-thin overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-sm">
                <thead>
                  <tr className="text-left text-[11px] uppercase tracking-wide text-inksoft">
                    <th className="sticky left-0 bg-bg2 px-2 py-2 font-semibold">Company</th>
                    {FORMAT_COLS.map((f) => (
                      <th key={f.key} className="px-2 py-2 text-center font-semibold">{f.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {companies.map((c) => {
                    const row = companyFormats[c.id] || {};
                    return (
                      <tr key={c.id} className="border-t border-line">
                        <td className="sticky left-0 bg-bg2 px-2 py-2">
                          <button onClick={() => setOpenId(c.id)} className="font-medium text-ink transition hover:text-amber">{c.name}</button>
                        </td>
                        {FORMAT_COLS.map((f) => {
                          const v = row[f.key] || 0;
                          const mark = v === 2 ? '●●' : v === 1 ? '●' : '—';
                          const cls = v === 2 ? 'text-amber' : v === 1 ? 'text-inksoft' : 'text-inkfaint/40';
                          return <td key={f.key} className={'px-2 py-2 text-center font-mono ' + cls} aria-label={f.label + ': ' + (v === 2 ? 'core' : v === 1 ? 'sometimes' : 'rare')}>{mark}</td>;
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mb-6 rounded-xl border border-line bg-bg2 p-4">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-teal">Interview formats — what to expect</h3>
            <ul className="space-y-2.5 text-sm leading-relaxed text-inksoft">
              <li><b className="text-ink">Quiz / trivia.</b> Short recall in recruiter or warm-up rounds — "what is a closure," "explain the box model." Drill these with <span className="text-amber">Flashcards</span> and the <span className="text-amber">MCQ Quiz</span>.</li>
              <li><b className="text-ink">Algorithms (DS&amp;A).</b> Practical data-structures problems under a clock — narrate brute-force then optimise, and state complexity. Practice in <span className="text-amber">Coding Drills</span>.</li>
              <li><b className="text-ink">JS coding / utilities.</b> Implement what frameworks hide — debounce, deep-clone, event delegation, a small polyfill. Also <span className="text-amber">Coding Drills</span>.</li>
              <li><b className="text-ink">UI / machine-coding.</b> Build a real, accessible, interactive component to a rubric. Practice in <span className="text-amber">UI Build</span> and <span className="text-amber">CSS Challenge</span>.</li>
              <li><b className="text-ink">Frontend system design.</b> Architect a client-heavy product. Use the <span className="text-amber">System Design</span> mode and its RADIO scaffold (Requirements → Architecture → Data → Interface → Optimizations).</li>
              <li><b className="text-ink">Behavioral.</b> Ownership, conflict, impact — answered in STAR form. Practice in <span className="text-amber">Behavioral</span>.</li>
            </ul>
          </section>

          <section className="rounded-xl border border-line bg-bg2 p-4">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-inksoft">
              Themes that cut across companies
            </h3>
            <ul className="space-y-1.5 text-sm text-inksoft">
              {companyTopics.map((t, i) => (
                <li key={i} className="flex gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber/60" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </section>
        </>
      ) : (
        <CompanyDetail c={open} onBack={() => setOpenId(null)} goToPractice={safeGoToPractice} />
      )}
    </div>
  );
}
