# Frontload — Senior Frontend Interview Prep

A free, self-contained web app to prepare for senior frontend interviews: a guided roadmap, a learning guide, eleven practice modes, an adaptive study plan, and a library of shareable articles. React + Vite + Tailwind, client-only (your progress stays in your browser).

## Production & quality
- **Fast install (StackBlitz / WebContainer friendly)**: the default `npm install` pulls only the runtime + build toolchain (Vite, React, Tailwind) so the in-browser sandbox boots quickly. The test/lint toolchain (Vitest, jsdom, ESLint + plugins) is opt-in — run `npm run test:setup` once to add it, then `npm test` / `npm run lint` work as usual. A committed `package-lock.json` keeps installs deterministic and fast.
- **Unit tests** (Vitest): run `npm run test:setup` then `npm test`. Covers the SRS engine, line-diff, syntax highlighter (incl. XSS-escaping), the global search index, the SEO head manager, and data integrity across articles, roadmap, trade-offs, perf lab, behavioral, and CSS/UI challenges.
- **Lint** (ESLint flat config + `react-hooks`): run `npm run lint`. Enforces `no-undef` and the Rules of Hooks so missing-import and conditional-hook bugs fail at lint time, not at render time.
- **Error boundary** wraps the app so a single component failure shows a friendly recovery card instead of a white screen.
- **Code-splitting**: each practice mode is lazy-loaded, shrinking the initial bundle.
- **Accessibility (screen-reader friendly)**: skip-to-content link, semantic landmarks, one `<h1>` per view, visible focus rings, reduced-motion-safe animations. SPA route changes are announced via a polite live region; toasts announce as status/alert; the Confirm, Shortcuts and Search (Spotlight) dialogs have `role="dialog"`/`aria-modal`, proper labelling, focus trap, and focus restore; Spotlight uses combobox/listbox semantics with `aria-activedescendant` and a live result count; tabs expose tab/`aria-selected` roles; icon-only buttons have `aria-label`s and decorative SVGs are `aria-hidden`.
- **Crawlable SEO (prerendered)**: `npm run build` runs `vite build` then `prerender.mjs`, emitting static, fully-readable HTML for the home page, the articles index, all 23 articles, and the static pages — each with per-page title/description/canonical/OG/Twitter and JSON-LD (`Article` + `BreadcrumbList`, `ItemList`, `WebApplication`) and the real text in the served markup. Routing uses clean History-API URLs (e.g. `/articles/react-interview-questions`) with a legacy-hash fallback. `vercel.json` and `public/_redirects` give SPA fallback on common hosts. See `SEO-STRATEGY.md`. Home page carries a JSON-LD `@graph` (`WebApplication` + `WebSite`/`SearchAction` + `Organization`); articles set `og:type=article`, dates, and `Article`+`BreadcrumbList` data; an RSS `feed.xml` is generated and linked; unknown URLs hit a `noindex` 404 (static `404.html` + in-app view); `npm run size` enforces a bundle budget.
- **Branding**: the app is named **Frontload**; logo, favicon and apple-touch icons live in `public/`.
- **Static pages**: About, Contact, and Privacy, reachable from the footer.

---


A one-stop interview prep app for senior (8+ yrs) frontend engineers, built with **React 18 + Vite + Tailwind CSS**.

Two areas:

- **Plan** — opens with a **Daily Check-In** streak card (tap the flame in the header from anywhere to check in). Then a genuinely **adaptive study plan**: a **Recommended next** panel that surfaces specific items to do now — spaced-repetition re-attempts due across *every* mode, topics you keep getting wrong, and your weakest domains — each as a button that **deep-links straight into the right drill, challenge, or case**. Below it, a spaced-repetition review queue (MCQs, guess-the-output, flashcards), a readiness dashboard scoring 12 domains (Untouched / Shaky / Building / Solid) by blending coverage and retention, trend sparklines, and a check-in heatmap. **Every practice mode — coding, UI, CSS, debug, system design, behavioral, quizzes — writes to the plan**, and weak areas are derived from your actual wrong answers, not just coverage.
- **Resources** — a filterable list (Articles / Videos, plus topic chips and search) of curated frontend system-design and performance resources, including the classic PWA/performance case studies (Twitter Lite, Netflix, Tinder, Pinterest, Treebo, Google Photos, facebook.com rebuild).
- **Learn** — a **Regular / Advanced / Roadmap** study guide. Regular: the original animated guide (10 sections, 150+ Q&A, interactive diagrams). Advanced: a senior track (16 sections, **84** deep Q&A, plus interactive Fiber / microtask / OT-vs-CRDT visualizers). **Roadmap**: a structured, multi-week curriculum (11 phases, 22 chapters, 76 topics) spanning HTML, CSS, JavaScript, async, the web platform, tooling/CI, React (incl. Server Components), TypeScript, testing, performance, security and system design. Most topics carry a **why-it-matters** note and **common pitfalls**, plus deep links into the guide and a matching practice drill. Four views — a phased **Plan** timeline, a **Board** of columns, an interactive **Knowledge graph** (9 domains, 37 nodes, 44 prerequisite edges), and a **Visuals** gallery of **8 animated, theme-aware SVG diagrams** (event loop, rendering pipeline, CSR/SSR/SSG, React data flow, box model, flexbox axes, stale-while-revalidate caching, and code-splitting). Diagrams are reduced-motion-safe and can be opened inline from individual topics.
- **Practice** — three hands-on modes:
  - **Coding Drills** — 35 machine-coding problems with a live in-browser JavaScript runner, hidden test suites, progressive hints, reference solutions, and attempt tracking. Includes polyfills, async, higher-order functions, patterns, and **basic DSA** (arrays, strings, objects, maps).
  - **MCQ Quiz** — a timed multiple-choice quiz. Choose **10–100** questions with a slider (step 10); questions and answer options are **reshuffled every attempt**; wrong answers turn **red** and the correct one **green**; each question has a toggleable **detailed explanation**.
  - **Guess the Output** — 73 classic JavaScript gotchas. Pick the output and read a detailed explanation of why.
  - **UI Build** — **14** live React machine-coding challenges (star rating, accordion, tabs, autocomplete/debounced search, todo, modal, carousel, sortable table, **OTP code input, multi-step wizard, toast stack, pagination, accessible tooltip, drag/keyboard reorder**). Write a React component + CSS in-browser, see it render live in a sandboxed iframe (React via CDN), and tick off an acceptance-criteria rubric (Functional / Accessibility / Edge cases); hints and a reference solution included. Completion feeds a "UI Coding" bar in the Plan.
  - **Debug** — production-style code with real bugs, logic errors, perf issues, a11y gaps, and bad conventions. Fix/refactor it like a PR, submit, and get a step-by-step review (each issue tagged Bug / Logic / Performance / Accessibility / Best practice) plus the refactored solution. 13 challenges across React, JS, and async.
  - **System Design** — **21** interview-length HLD/LLD case studies (Rich Text Editor, AI Chat UI, Messaging, News Feed, Google Docs, Figma, Netflix, Spotify, Zoom, Airbnb, Amazon, Sheets, Instagram, Outlook, a media editor, a workflow builder, and now **Notifications/inbox, an Analytics dashboard, and a Design-System/component library**) with multiple approaches, decision trees, API contracts, SVG architecture diagrams, and security/scaling/a11y/perf sections. Concepts cross-link into the Learn tab.
  - **Behavioral (STAR)** — a senior behavioral round: 12 competency-tagged prompts (technical disagreement, failure/incident, ambiguity, influence without authority, mentoring, trade-offs, measurable impact, and more) with follow-ups, a **STAR scaffold** (Situation / Task / Action / Result), an optional 2-minute answer clock, a 5-point **self-review rubric** (structure / specificity / ownership / impact / reflection), and **worked model answers** to adapt. Self-scores feed a "Behavioral & Leadership" readiness domain and the Plan.
  - **Tradeoffs (Senior Trade-off Arena)** — 7 architecture/tooling debates (Zustand vs Redux, CSR vs SSR vs SSG, React Query vs SWR, REST vs GraphQL, Monorepo vs Polyrepo, Context vs a state library, CSS Modules vs CSS-in-JS) presented as a **reference**: for each, the full breakdown of every option’s strengths/weaknesses, when to pick it, **what a hiring manager listens for**, and the nuanced “senior take.”
  - **Performance Lab** — 5 guided profiling exercises (runaway re-renders, oversized bundle, slow LCP image, layout shift/CLS, janky long list) plus a reusable **“How to analyse performance with DevTools”** workflow (an 8-step method across Lighthouse, Network, Performance, Coverage, React Profiler, Rendering and Memory panels). Each scenario shows the symptom, an illustrative Core Web Vitals scorecard + flamegraph-style render breakdown + React-Profiler-style render list, the offending code, a diagnose-the-cause question, then the root cause, a **step-by-step DevTools analyse-and-fix flow**, the fix, and the improved after-metrics. (Metrics are honest illustrative models, not captured from a live run.)

Question topics are inspired by common senior-level sources such as BigFrontend.dev, GreatFrontend, LearnersBucket, and the Frontend Interview Handbook.

## Power features (all client-side, zero-cost)

- **Spotlight search (⌘K / Ctrl-K)** — one search box over *everything*: Learn concepts, coding drills, UI/CSS/debug challenges, system-design cases, behavioral prompts, guess-the-output snippets, MCQs, and resources. Type to get a grouped, ranked autosuggest dropdown; arrow keys + Enter to jump straight to the item (or open a resource link). Also reachable via the search button in the header. (Note: macOS reserves ⌘+Space for Spotlight, so the in-app shortcut is ⌘K.)
- **Shareable deep links** — the URL hash reflects exactly where you are (e.g. `#/practice/ui/otp`, `#/learn/async`, `#/plan`), so any drill, challenge, case, or guide section can be bookmarked or shared, and back/forward works.
- **Printable exports (browser → Save as PDF)** — a one-click **weak-areas report** from the Plan (overall + per-domain readiness, weakest areas, missed topics, recommended next), and a **printable Shorthands cheat sheet** from the Learn header.
- **Focus session** — a timed 15/25/45-minute block on the Plan that pulls your top recommendations into one checklist with a countdown and an end-of-session recap.


## Getting started

```bash
npm install
npm run dev      # start the dev server (http://localhost:5173)
npm run build    # production build into dist/
npm run preview  # preview the production build
```

Requires Node 18+.

## Project structure

```
src/
  main.jsx                 React entry
  App.jsx                  Top-level Learn / Practice tabs
  index.css                Tailwind layers + dark theme base
  assets/
    learn.html             The Learn guide markup (injected as raw HTML)
    learn.css              The guide's original design-system CSS
  lib/
    runner.js              Sandboxed JS runner for the coding drills
    learnInit.js           The guide's interactivity (event-loop sim, etc.)
  hooks/
    useLocalStorage.js     Safe persisted state
  data/
    codingQuestions.js     35 coding drills (prompt, starter, hints, solution, tests)
    quizQuestions.js       60 MCQ questions
    outputQuestions.js     73 guess-the-output snippets
  components/
    AppBar.jsx
    Learn.jsx
    practice/
      Practice.jsx         Sub-mode tabs
      CodingPractice.jsx   Coding drills engine
      CodeEditor.jsx       Textarea editor with gutter + shortcuts
      QuizMode.jsx         Timed, shuffling MCQ quiz
      OutputMode.jsx       Guess-the-output cards
```

## Extending the banks

All three banks are plain arrays of objects — append new entries and they appear automatically.

**Coding drill** (`src/data/codingQuestions.js`):

```js
{
  id: 'unique-id',
  title: 'Human title',
  cat: 'DSA · Arrays',          // category (used for the filter)
  level: 'core',                 // 'core' | 'sr' | 'hard'
  fn: 'signature(shown to user)',
  prompt: 'HTML allowed, e.g. <code>x</code>',
  starter: 'function x() {\n}\n',
  hints: ['hint 1', 'hint 2'],
  solution: 'function x() { ... }',
  tests: [
    // each body is run with `return ...`; helpers __eq(a,b) and __sleep(ms) are available
    { name: 'does the thing', body: "return x(2) === 4;" }
  ]
}
```

**MCQ question** (`src/data/quizQuestions.js`) — put the correct option **first**; the component shuffles options on every play:

```js
{ id:'qN', topic:'Async', q:'Question? <code>code</code> ok',
  options:['correct answer','wrong','wrong','wrong'], answer:0,
  explanation:'Detailed why.' }
```

**Guess-the-output** (`src/data/outputQuestions.js`) — correct output **first** (`answer: 0`):

```js
{ id:'oN', topic:'Closures',
  code:'console.log(1);',
  choices:['1','2','undefined'], answer:0,
  explanation:'Detailed why.' }
```

## What's in Learn

10 sections of the original animated guide plus an added **System Design & Architecture Patterns** section (rendering strategies, state, data fetching/caching, real-time transport, offline, virtualization, micro-frontends) and extra drill questions across Async, Rendering, Performance, and Web. The System Design case studies in Practice link directly to the matching Learn section.

## Visual feedback upgrades

Major:
- **CSS Challenge pixel score** — a *Score* button rasterizes both canvases and reports a real match % plus a red **mismatch heatmap** (best-effort; falls back to the visual diff if the browser blocks pixel reads).
- **Advanced Learn visualizers** — three interactive, step-through diagrams: React **Fiber render-vs-commit**, **microtasks vs macrotasks**, and **OT vs CRDT** convergence.
- **Coding Drills per-test detail** — each test row expands to show **expected vs actual** and a **timing (ms)** chip, not just pass/fail.
- **Guess-the-Output walkthrough** — a *Walk through* button steps the snippet line-by-line and then reveals what it logs.
- **Plan trends + heatmap** — a readiness **sparkline** (overall and per-domain) and a GitHub-style **check-in activity heatmap** (history is recorded going forward).

Minor:
- **Confetti** micro-celebration on perfect quizzes, all UI/CSS criteria met, first coding solve, and strong mock rounds (reduced-motion aware).
- **Debug diff view** — toggle the solution between *fix highlights* and a *changes-vs-your-code* line diff (added/removed).
- **Shareable result cards** — copy/download a result image from a Mock round or a CSS challenge.
- **Keyboard-shortcut overlay** — press `?` anytime for a per-area shortcut cheatsheet (plus a floating ? button).
- **Criteria-met pulse** — ticking a UI-Build criterion pops the counter and animates a progress bar, flashing green when complete.

## Mock Interview (timed full-round simulation)

- A flagship **Mock Interview** mode in Practice that bundles the pieces into one realistic, clock-driven round: a **warm-up MCQ** (feeds your readiness via recorded answers), a **live machine-coding task** (real editor + preview + rubric), and a **system-design prompt** scored against a 5-point self-rubric (requirements, component/data model, trade-offs, accessibility, performance).
- One shared **countdown** (30/45/60 min) runs the whole time, with pause/resume and a suggested per-phase split, so you practise *pacing and structuring under pressure* — the thing that actually trips people up.
- Includes a **“what a typical product-company loop looks like”** map (recruiter screen → phone screen → onsite coding / system design / behavioural → debrief) with the simulated rounds highlighted, plus a **debrief** with sub-scores, time used, and targeted “where to focus next” advice.

## Run / Submit & clearer feedback

- **Debug** and **UI Build** now have separate **Run** and **Submit** buttons. In Debug, *Run* compiles and executes your code in a sandbox (console + errors, renders `App` if present) so you can observe the bug; *Submit* reveals the review. In UI Build, *Run* re-renders and *Submit* reveals the expected target and jumps you to the rubric.
- In the Debug review, the issues are now **clickable** — selecting one highlights the exact line(s) where it&apos;s fixed in a line-numbered, syntax-highlighted solution viewer (with auto-scroll), so you can see precisely what changed.

## CSS Challenge (CSS Battle–style)

- A new **CSS Challenge** mode in Practice: recreate a fixed-canvas target with HTML + CSS (no JavaScript runs). Fourteen targets ship (squares, splits, circles, gradients, stripes, a checkerboard, concentric rings, border triangles, a folded-corner card, and more), each with a prompt, difficulty, the **canvas size**, a copy-to-clipboard **palette**, hints, and a working reference solution.
- **Three comparison modes**, mirroring CSS Battle: **side-by-side** (your output next to the target), **Slide & Compare** (drag a wipe handle across one overlaid canvas), and **Diff** (your output blended over the target with `mix-blend-mode: difference` — identical pixels go black, so the goal is an all-black canvas).
- Live, debounced preview; **character count** (the code-golf metric); a self-reported “Mark as matched” that persists; and the HTML editor uses the new HTML syntax highlighting (with embedded `<style>` highlighted as CSS).

## Learn: Regular / Advanced tracks

- The Learn tab has a **Regular / Advanced** toggle (persisted). **Regular** is the original one-day crash guide; **Advanced** is a new staff/principal-level track with **16 deep sections and 80 senior Q&A**: JS engine internals (hidden classes, deopts, GC), advanced async/concurrency (cancellation, concurrency limiter, backoff), advanced TypeScript (narrowing, variance, mapped/conditional types), React internals & Fiber, React performance, SSR/Next.js/RSC, browser rendering internals, CSS architecture at scale, **state management & Redux**, **testing strategy**, accessibility, performance engineering & production debugging, architecture & scalability, security, build tooling & CI/CD, and behavioral/leadership.
- Both guides reuse the same styling and re-theme with light/dark. The Advanced track's reveal/scroll-spy is namespaced so it never collides with the Regular guide.
- The **MCQ Quiz** bank grew from 60 to **90 questions**, adding TypeScript, React internals, Redux, SSR/RSC, browser internals, testing, accessibility, security, tooling, performance and architecture items. New topics feed the existing readiness domains in the Plan.

## Code & UI Build

- **Syntax highlighting everywhere** — a lightweight, dependency-free, theme-aware tokenizer highlights every code editor (Coding Drills, Debug, and both files in UI Build) and every read-only code block. In UI Build the editor highlights JSX or CSS depending on the active tab. The editor uses a transparent-textarea-over-highlight overlay, so the line-number gutter and caret stay perfectly aligned.
- **Expected result (visual target)** in UI Build — a “Show expected” toggle renders the finished reference component *live and interactive* (animations included) as the target to build toward, without revealing its code. Use it to understand the requirement visually; use “Reference solution” separately if you want to read the implementation.

## Theme & UX

- **Light / dark theme** — toggle (sun/moon) in the header; preference persists, with a no-flash boot script and smooth colour transitions. The whole app (and the variable-driven Learn guide) re-themes.
- **UI Build workspace** — resizable editor/preview split (drag the divider), a hide/show-preview toggle, and a Focus (full-view) mode that fills the screen and can also hide the preview (Esc to exit). The editor and preview are much larger by default.
- **No native dialogs** — all confirms are in-app modals; **toasts** (top-right, compact, 3s auto-dismiss) confirm actions like reset, solution-loaded, check-in, and copy.
- **Micro-interactions** — button press feedback, hover lifts, view fade-ins, animated toasts/modals, and a pulsing streak flame, all gated by `prefers-reduced-motion`.

## Notes

- The coding runner executes your code directly in the page. Avoid infinite loops — they will hang the tab, just like a browser console would.
- All 35 reference solutions were verified against their own test suites (115/115 passing), and every guess-the-output answer was confirmed by executing the snippet.
- Progress (solved/attempts/your code) is saved to `localStorage`.


## Testing & quality gates

Run `npm run verify` for the full pre-launch gate: **lint → tests → build (incl. SEO check + prerender) → bundle budget**. It exits non-zero on any error.

- **`npm test`** — 67 tests across 12 files (Vitest):
  - **Render smoke tests** (`render-smoke.test.jsx`, jsdom): actually mount `<App/>` and every one of the 11 practice modes, run their effects, switch through all top-level views and a deep content URL + a 404, and assert the ErrorBoundary fallback never appears. This catches runtime crashes (bad hook order, missing imports, broken renders) automatically.
  - **Link/cross-reference integrity** (`links-integrity.test.js`): every content deep-link resolves to a real practice mode + source item; every quiz/output answer index is in range; every article CTA anchor and roadmap reference points at a real target.
  - **Content/SEO** (`content-index.test.js`, `seo-consistency.test.js`, `data-integrity.test.js`): unique slugs/paths, title/description lengths, ≥2 keywords, ≥5 related items, valid structured data.
  - Plus unit tests for the router, search, SRS, diff, highlighter, a11y announcer, and SEO head manager.
- **`npm run lint`** — ESLint flat config; `react-hooks/rules-of-hooks` is an error (no conditional hooks), `react/jsx-uses-vars` gives accurate unused-var detection. 0 errors required.
- **`npm run seo:check`** — validates every article + library item against SEO best practices.
- **`npm run size`** — gzip bundle budget (entry/total JS, CSS).

A clean-room `npm install` from this package builds and passes `verify` with no extra setup.
