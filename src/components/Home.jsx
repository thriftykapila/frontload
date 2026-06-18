import { tutorialParts, lessonCount } from '../data/lessons.js';
import { companies } from '../data/companies.js';

// Marketing landing page — the app's default view. No accounts, pricing, reviews
// or usage stats are claimed (we don't have that data); every feature named here
// is one the app actually ships. The hero is intentionally static; the looping
// CSS demos ("clips") of real features live in the features section, with
// reduced-motion fallbacks that rest on a sensible static frame.

const PRACTICE_FORMATS = [
  'Coding drills', 'UI builds', 'CSS challenges', 'Debugging', 'Quizzes',
  'Guess the output', 'System design', 'Behavioral', 'Mock interview',
];
const STATS = [
  { n: String(lessonCount), l: 'Lessons' },
  { n: String(tutorialParts.length), l: 'Parts' },
  { n: '117', l: 'Reference symbols' },
  { n: String(PRACTICE_FORMATS.length), l: 'Practice formats' },
];
const partCount = (p) => p.chapters.reduce((n, c) => n + c.lessons.length, 0);

// Unique at-a-glance pointers lifted from the old guide hero — the ones the
// stats strip below doesn't already cover. Counts are real (company guides is
// derived from the data, not a hardcoded number).
const HERO_POINTERS = [
  { n: '350+', l: 'questions', accent: 'text-amber' },
  { n: '9', l: 'live diagrams', accent: 'text-amber' },
  { n: 'Adaptive', l: 'review plan', accent: 'text-teal' },
  { n: String(companies.length), l: 'company guides', accent: 'text-amber' },
];

export default function Home({ onChangeView, goToPractice, onNavigate }) {
  return (
    <div className="overflow-hidden">
      {/* ── Hero (static) ── */}
      <section className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              'linear-gradient(rgb(var(--c-line)/0.5) 1px, transparent 1px), linear-gradient(90deg, rgb(var(--c-line)/0.5) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
            maskImage: 'radial-gradient(115% 80% at 30% 0%, #000 30%, transparent 78%)',
            WebkitMaskImage: 'radial-gradient(115% 80% at 30% 0%, #000 30%, transparent 78%)',
          }}
        />
        <div className="relative mx-auto grid max-w-wide items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:py-28">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-amber">Frontend interview prep, end to end</p>
            <h1 className="mt-5 font-display text-5xl leading-[1.0] tracking-[-0.02em] text-ink sm:text-[4.25rem]">
              Prepare the way<br className="hidden sm:block" /> you’ll actually work.
            </h1>
            <p className="mt-6 max-w-[34rem] text-[16px] leading-relaxed text-inksoft">
              Frontload keeps the learning, the runnable practice and your study plan in one workspace. Open it in the
              browser and start — no account, and your progress stays on your device.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button onClick={() => onChangeView('lessons')} className="rounded-full bg-amber px-6 py-3 text-sm font-semibold text-bg transition hover:brightness-110">
                Start the JS tutorial
              </button>
              <button onClick={() => goToPractice()} className="rounded-full border border-line px-6 py-3 text-sm font-medium text-ink transition hover:border-amber/40">
                Explore practice
              </button>
            </div>
            <p className="mt-6 font-mono text-[11px] tracking-wide text-inkfaint">
              {lessonCount} lessons · {PRACTICE_FORMATS.length} practice formats · runs in your browser
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {HERO_POINTERS.map((p) => (
                <span key={p.l} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-bg2/60 px-3 py-1.5 font-mono text-[11px] text-inkfaint">
                  <b className={'font-semibold ' + p.accent}>{p.n}</b> {p.l}
                </span>
              ))}
            </div>
          </div>

          {/* static field-manual contents card */}
          <div className="lg:pl-6">
            <div className="rounded-2xl border border-line bg-bg2/70 p-5 sm:p-6">
              <div className="flex items-baseline justify-between border-b border-line pb-3">
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-inkfaint">Contents</span>
                <span className="font-mono text-[11px] text-inkfaint">{tutorialParts.length} parts · {lessonCount} lessons</span>
              </div>
              <ul className="mt-4 space-y-3">
                {tutorialParts.slice(0, 7).map((p, i) => (
                  <li key={p.part} className="flex items-baseline gap-3">
                    <span className="font-mono text-[11px] text-inkfaint">{String(i + 1).padStart(2, '0')}</span>
                    <span className="text-[13.5px] text-ink">{p.part}</span>
                    <span aria-hidden="true" className="flex-1 translate-y-[-3px] border-b border-dotted border-line" />
                    <span className="font-mono text-[11px] text-inkfaint">{partCount(p)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                <span className="font-mono text-[11px] text-inkfaint">+ {tutorialParts.length - 7} more parts</span>
                <button onClick={() => onChangeView('lessons')} className="font-mono text-[11px] text-amber transition hover:underline">Open the tutorial →</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats strip (real counts) ── */}
      <section className="mx-auto max-w-wide px-5 sm:px-8">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.l} className="bg-bg2 px-5 py-7 text-center">
              <div className="font-display text-3xl text-ink sm:text-4xl">{s.n}</div>
              <div className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-inkfaint">{s.l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <Feature
        eyebrow="Learn by doing" accent="text-teal"
        title={'A ' + lessonCount + '-lesson course you can run'}
        body="From variables to web workers, the DOM, async, security and a TypeScript primer — every concept in plain language with examples you edit and execute on the page. Browse the contents as cards, a docs-style split, or a compact ledger."
        cta="Open the tutorial →" onCta={() => onChangeView('lessons')}
        clip={<TutorialClip />} flip
      />
      <Feature
        eyebrow="Write it, run it" accent="text-amber"
        title="Run your code and watch it pass"
        body="Every tutorial example and coding drill runs in your browser against a real console and a test harness in a web worker. Edit the code, hit run, and see the tests go green — worked solutions come with inline annotations and code folding."
        cta="Try a coding drill →" onCta={() => goToPractice()}
        clip={<RunClip />}
      />
      <Feature
        eyebrow="Jump anywhere" accent="text-violet"
        title="One keystroke to anything"
        body={<>Press <kbd className="rounded border border-line bg-bg3/60 px-1.5 py-0.5 font-mono text-[11px] text-ink">⌘K</kbd> and fuzzy-search every lesson, drill and topic — typos and abbreviations still land (“dbnce” finds debounce). Look up any of 117 built-in JavaScript reference symbols inline, then open the lesson behind it.</>}
        cta="Browse the question bank →" onCta={() => onChangeView('browse')}
        clip={<PaletteClip />} flip
      />

      <Divider />

      {/* ── Practice formats ── */}
      <section className="mx-auto max-w-wide px-5 py-16 sm:px-8 sm:py-20">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-amber">Practice every format</p>
        <h2 className="mt-3 max-w-[24ch] font-display text-3xl leading-tight text-ink sm:text-4xl">The formats interviewers actually use</h2>
        <p className="mt-4 max-w-[44rem] text-[15px] leading-relaxed text-inksoft">
          Real interviews aren’t just algorithms. Frontload drills the full range — each with worked solutions, inline
          annotations and a real console — plus a timed mock round that mixes them.
        </p>
        <div className="mt-7 flex flex-wrap gap-2.5">
          {PRACTICE_FORMATS.map((f) => (
            <button key={f} onClick={() => goToPractice()} className="rounded-lg border border-line bg-bg2 px-4 py-2.5 font-mono text-[12px] text-inksoft transition hover:border-amber/40 hover:text-ink">
              {f}
            </button>
          ))}
        </div>
      </section>

      <Divider />

      {/* ── Why Frontload ── */}
      <section className="mx-auto max-w-wide px-5 py-16 sm:px-8 sm:py-20">
        <h2 className="font-display text-3xl text-ink sm:text-4xl">Why prep with Frontload</h2>
        <div className="mt-9 grid gap-x-10 gap-y-9 sm:grid-cols-2">
          <Value accent="text-amber" title="Everything in one place" body="Learn, practice, plan and reference in a single workspace — no juggling a course, a code playground and a spreadsheet." icon={<><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>} />
          <Value accent="text-teal" title="Runnable, not just readable" body="Every example and drill runs in your browser against a real console and test harness — edit the code and see it pass." icon={<><path d="M8 6l-4 6 4 6" /><path d="M16 6l4 6-4 6" /></>} />
          <Value accent="text-violet" title="Built around real interviews" body="Coding, UI, CSS, debugging, system design and behavioral — the question types front-end interviews actually use, with worked solutions by format." icon={<><circle cx="12" cy="8" r="3.4" /><path d="M5 20a7 7 0 0 1 14 0" /></>} />
        </div>
      </section>

      {/* ── Plan callout ── */}
      <section className="mx-auto max-w-wide px-5 pb-4 sm:px-8">
        <div className="rounded-2xl border border-line bg-bg2 p-7 sm:p-9">
          <div className="grid items-center gap-6 sm:grid-cols-[1fr_auto]">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-rose">Stay on track</p>
              <h2 className="mt-3 font-display text-2xl text-ink sm:text-3xl">An adaptive plan that schedules itself</h2>
              <p className="mt-3 max-w-[42rem] text-[14px] leading-relaxed text-inksoft">
                Tell Frontload your timeline and target companies. It builds a study plan and uses spaced repetition to
                resurface what you’re about to forget — so each session shows the highest-value thing to do next.
              </p>
            </div>
            <button onClick={() => onChangeView('plan')} className="justify-self-start rounded-full border border-line px-6 py-3 text-sm font-medium text-ink transition hover:border-amber/40 sm:justify-self-end">
              Build my plan
            </button>
          </div>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="mx-auto max-w-wide px-5 pb-24 pt-16 sm:px-8">
        <div className="rounded-2xl border border-amber/30 bg-amber/[0.06] px-6 py-14 text-center sm:py-20">
          <h2 className="mx-auto max-w-[20ch] font-display text-3xl leading-tight text-ink sm:text-[2.75rem]">Start where you are, today</h2>
          <p className="mx-auto mt-4 max-w-[40rem] text-[15px] leading-relaxed text-inksoft">
            Read a lesson, run a drill, or let the plan choose for you. It’s all here, and it’s ready now.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button onClick={() => onChangeView('lessons')} className="rounded-full bg-amber px-6 py-3 text-sm font-semibold text-bg transition hover:brightness-110">Start learning</button>
            <button onClick={() => onNavigate({ type: 'roadmap' })} className="rounded-full border border-line px-6 py-3 text-sm font-medium text-ink transition hover:border-amber/40">See the roadmap</button>
          </div>
        </div>
      </section>
    </div>
  );
}

function Divider() {
  return <div className="mx-auto max-w-wide px-5 sm:px-8"><div className="h-px bg-line" /></div>;
}

function Feature({ eyebrow, accent, title, body, cta, onCta, clip, flip }) {
  return (
    <section className="mx-auto max-w-wide px-5 py-16 sm:px-8 sm:py-20">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div className={flip ? 'order-2 lg:order-1' : ''}>{clip}</div>
        <div className={flip ? 'order-1 lg:order-2' : ''}>
          <p className={'font-mono text-[11px] uppercase tracking-[0.18em] ' + accent}>{eyebrow}</p>
          <h2 className="mt-3 max-w-[20ch] font-display text-3xl leading-tight text-ink sm:text-4xl">{title}</h2>
          <p className="mt-4 max-w-[40rem] text-[15px] leading-relaxed text-inksoft">{body}</p>
          <button onClick={onCta} className="mt-6 text-sm font-medium text-amber transition hover:underline">{cta}</button>
        </div>
      </div>
    </section>
  );
}

function Value({ accent, title, body, icon }) {
  return (
    <div className="flex gap-4">
      <span className={'mt-0.5 shrink-0 ' + accent}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icon}</svg>
      </span>
      <div>
        <h3 className="text-[15px] font-semibold text-ink">{title}</h3>
        <p className="mt-1.5 max-w-[40rem] text-[13.5px] leading-relaxed text-inksoft">{body}</p>
      </div>
    </div>
  );
}

// ── Clip 1: write code → run → tests pass → drill complete ──
const TESTS = ['debounce delays the call', 'only the last call fires', 'forwards the arguments', 'preserves this'];
function RunClip() {
  return (
    <div className="lp-float relative w-full overflow-hidden rounded-xl border border-line bg-codebg shadow-[0_24px_60px_-30px_rgba(0,0,0,0.7)]">
      <div className="flex items-center gap-1.5 border-b border-line bg-bg3/60 px-3 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-rose/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-green/70" />
        <span className="ml-2 font-mono text-[11px] text-inkfaint">debounce.js</span>
      </div>
      <div className="overflow-x-auto px-4 py-3.5 font-mono text-[12px] leading-[1.65]">
        <div className="whitespace-pre"><span className="text-violet">export default function </span><span className="text-teal">debounce</span><span className="text-inksoft">(fn, wait) {'{'}</span></div>
        <div className="whitespace-pre text-inksoft">{'  '}<span className="text-violet">let</span> t;</div>
        <div className="whitespace-pre text-inksoft">{'  '}<span className="text-violet">return</span> (...args) =&gt; {'{'}</div>
        <div className="whitespace-pre text-inksoft">{'    '}<span className="text-teal">clearTimeout</span>(t);</div>
        <div className="whitespace-pre text-inksoft">{'    '}t = <span className="text-teal">setTimeout</span>(() =&gt; fn.<span className="text-teal">apply</span>(<span className="text-violet">this</span>, args), wait);</div>
        <div className="whitespace-pre text-inksoft">{'  '}{'}'};</div>
        <div className="whitespace-pre text-inksoft">{'}'}</div>
      </div>
      <div className="flex items-center justify-between border-t border-line px-3 py-2.5">
        <span className="lp-run rounded-md px-3 py-1.5 font-mono text-[11px] font-medium">▶ Run tests</span>
        <span className="font-mono text-[10px] text-inkfaint">worker · 4s timeout</span>
      </div>
      <div className="space-y-2 border-t border-line bg-bg2/40 px-4 py-3">
        {TESTS.map((t, i) => (
          <div key={t} className="relative flex h-[18px] items-center text-[11.5px]">
            <span className="flex items-center gap-2 text-inkfaint">
              <span className="h-3 w-3 rounded-full border border-inkfaint/50" />{t}
            </span>
            <span style={{ opacity: 1 }} className={'lp-t' + (i + 1) + ' absolute inset-0 flex items-center gap-2 bg-bg2/40 text-inksoft'}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-green"><path d="M5 12l4 4 10-11" /></svg>{t}
            </span>
          </div>
        ))}
      </div>
      <div className="relative flex h-12 items-center border-t border-line px-4">
        <span className="font-mono text-[11px] text-inkfaint">4 tests · all passing</span>
        <div style={{ opacity: 0 }} className="lp-toast pointer-events-none absolute inset-x-3 inset-y-0 flex items-center">
          <span className="flex w-full items-center gap-2 rounded-lg border border-line border-l-2 border-l-green bg-bg2 px-3 py-2 text-[11.5px] font-medium text-green">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><path d="M5 12l4 4 10-11" /></svg>
            All tests passed — drill complete
          </span>
        </div>
      </div>
    </div>
  );
}

// ── Clip 2: ⌘K fuzzy search → filtered result + syntax peek ──
function PaletteClip() {
  return (
    <div className="w-full rounded-xl border border-line bg-bg2 p-3 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.7)]">
      <div className="flex items-center gap-2 rounded-lg border border-line bg-bg3/60 px-3 py-2.5">
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-inkfaint" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3-3" /></svg>
        <span className="font-mono text-[13px] text-ink">
          <span className="lp-type" style={{ '--lp-w': '5ch' }}>dbnce</span><span className="lp-caret text-amber">▍</span>
        </span>
        <span className="ml-auto rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-inkfaint">⌘K</span>
      </div>
      <div className="relative mt-2 min-h-[152px]">
        <div className="lp-fade1 space-y-1" style={{ opacity: 0 }}>
          {['Data types', 'Closures', 'The event loop', 'Promise combinators'].map((r) => (
            <div key={r} className="rounded-lg px-3 py-2 text-[12.5px] text-inksoft">{r}</div>
          ))}
        </div>
        <div className="lp-fade2 absolute inset-0" style={{ opacity: 1 }}>
          <div className="flex items-center gap-2 rounded-lg bg-amber/10 px-3 py-2 text-[12.5px] text-amber ring-1 ring-inset ring-amber/40">
            Implement debounce
            <span className="ml-auto font-mono text-[10px] text-amber/70">coding drill</span>
          </div>
          <div className="mt-1 rounded-lg px-3 py-2 text-[12.5px] text-inksoft">Debounce a promise-returning function</div>
          <div className="lp-peek mt-2 rounded-lg border border-violet/40 bg-violet/[0.08] p-3" style={{ opacity: 1 }}>
            <div className="flex items-center gap-2">
              <span className="rounded bg-violet/15 px-1.5 py-0.5 font-mono text-[10px] text-violet">function</span>
              <span className="font-mono text-[12px] text-ink">debounce(fn, wait)</span>
            </div>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-inksoft">Returns a wrapped fn that delays calling fn until wait ms after the last call. Resets the timer on every call.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Clip 3: tutorial contents view toggle (Cards / Split / Ledger) ──
function TutorialClip() {
  return (
    <div className="w-full rounded-xl border border-line bg-bg2 p-3 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.7)]">
      <div className="relative mb-3 inline-flex rounded-lg border border-line bg-bg3/60 p-1 font-mono text-[11px]">
        <span className="lp-toggle absolute bottom-1 left-1 top-1 w-16 rounded-md bg-amber/15 ring-1 ring-inset ring-amber/40" style={{ transform: 'translateX(0)' }} />
        <span className="relative z-10 w-16 py-1 text-center text-amber">Cards</span>
        <span className="relative z-10 w-16 py-1 text-center text-inksoft">Split</span>
        <span className="relative z-10 w-16 py-1 text-center text-inksoft">Ledger</span>
      </div>
      <div className="relative min-h-[160px]">
        <div className="lp-v1 grid grid-cols-2 gap-2" style={{ opacity: 1 }}>
          {['Variables', 'Closures', 'The event loop', 'Web workers'].map((t) => (
            <div key={t} className="rounded-lg border border-line bg-bg3/50 p-2.5">
              <div className="text-[12px] font-medium text-ink">{t}</div>
              <div className="mt-1 h-1 w-3/4 rounded bg-line" />
              <div className="mt-2 flex gap-1.5">
                <span className="font-mono text-[9px] text-inkfaint">7 min</span>
                <span className="rounded bg-teal/10 px-1 font-mono text-[9px] text-teal">Run</span>
              </div>
            </div>
          ))}
        </div>
        <div className="lp-v2 absolute inset-0 flex gap-2" style={{ opacity: 0 }}>
          <div className="w-1/3 space-y-1 border-r border-line pr-2">
            {['Fundamentals', 'Functions', 'Async', 'Network'].map((p, i) => (
              <div key={p} className={'truncate rounded px-1.5 py-1 text-[10.5px] ' + (i === 0 ? 'border-l-2 border-amber pl-1 text-amber' : 'text-inksoft')}>{p}</div>
            ))}
          </div>
          <div className="flex-1 space-y-2 pl-1">
            {['Variables: let, const & var', 'Data types', 'Type conversions'].map((t) => (
              <div key={t}>
                <div className="text-[11.5px] font-medium text-ink">{t}</div>
                <div className="mt-1 h-1 w-full rounded bg-line" />
              </div>
            ))}
          </div>
        </div>
        <div className="lp-v3 absolute inset-0" style={{ opacity: 0 }}>
          <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-teal">Fundamentals</div>
          <div className="mt-1.5 grid grid-cols-2 gap-x-4">
            {['Variables', 'Data types', 'Operators', 'Modern JS', 'Strings', 'Regular expressions'].map((t) => (
              <div key={t} className="flex items-center justify-between gap-2 border-b border-dotted border-line py-1">
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-[3px] bg-teal" /><span className="text-[11.5px] text-ink">{t}</span></span>
                <span className="font-mono text-[9px] text-inkfaint">7m</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
