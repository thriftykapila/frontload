// Company focus: research-derived patterns for how specific companies run
// frontend interviews. These are synthesized in our own words from publicly
// described interview formats and engineering signals — not reproduced question
// banks. Each company links to existing practice in the app so the focus area
// connects to real drills.
//
// Shape per company:
//   { id, name, blurb, tags[],
//     loop: [ 'round one', ... ],            // the rounds you tend to see
//     focus: [ { area, detail, practice? } ] // what to drill, with optional links
//     samples: [ 'paraphrased prompt', ... ] // representative prompts (our wording)
//     signals: [ 'what they reward' ],
//     pitfalls: [ 'common ways people lose points' ] }
//
// practice link shape: { mode, refId? } where mode is one of
//   'coding' | 'ui' | 'css' | 'debug' | 'quiz' | 'output' | 'design' | 'tradeoff' | 'perf'

export const companies = [
  {
    id: 'airbnb',
    name: 'Airbnb',
    blurb:
      'Machine-coding heavy: build real, runnable UI components to a rubric. Strong emphasis on clean component architecture, reusable abstractions, and rendering performance on large lists — plus a values-driven behavioral round.',
    tags: ['Machine coding', 'React', 'Components', 'Performance'],
    loop: [
      'Recruiter screen (fit + logistics)',
      'Technical phone screen — live coding (real runnable JS, no pseudocode)',
      'Onsite: 1–2 component build rounds (build a working UI to a rubric)',
      'Onsite: a UI-flavored DS&A / data-manipulation round',
      'Onsite: behavioral rounds anchored on "Belonging" and being a host',
    ],
    focus: [
      { area: 'Reusable components', detail: 'Build accessible, composable widgets from scratch — tabs (with ARIA), dropdown with search, star rating, typeahead. Get the keyboard and focus behavior right.', practice: { mode: 'ui', refId: 'tagsinput' } },
      { area: 'Custom hooks & data fetching', detail: 'A hook that fetches, caches, and exposes loading/error/data with cancellation is a common ask.', practice: { mode: 'coding', refId: 'asyncmemoize' } },
      { area: 'List rendering performance', detail: 'Render 10k rows without jank: windowing/virtualization, avoiding unnecessary re-renders, stable keys.', practice: { mode: 'ui', refId: 'virtuallist' } },
      { area: 'UI-flavored DS&A', detail: 'Lighter than backend loops, but expect string processing, hashing, and data-shaping under a 45-min clock.', practice: { mode: 'coding', refId: 'groupanagrams' } },
    ],
    samples: [
      'Build a star-rating widget: hover preview, keyboard selection, controlled value.',
      'Build a tabs component with correct ARIA roles, states, and arrow-key navigation.',
      'Write a custom hook that fetches and caches data, exposing { data, loading, error }.',
      'Given a list of 10,000 items, make it scroll smoothly — explain your approach.',
    ],
    signals: ['Real, working code (they do not accept pseudocode)', 'Clean component boundaries and naming', 'Tests / edge cases called out before being asked', 'Clear narration of trade-offs'],
    pitfalls: ['Pseudocode or "I would roughly do this"', 'Ignoring accessibility on interactive widgets', 'Re-rendering the whole list on every change'],
  },
  {
    id: 'stripe',
    name: 'Stripe',
    blurb:
      'Famously practical and "less LeetCode, more real work." Two signature rounds define it: Bug Squash (diagnose and fix a defect in unfamiliar code) and Integration (build a small feature against a real API). Correctness and judgement beat cleverness; AI assistants are explicitly disallowed.',
    tags: ['Bug squash', 'Integration', 'APIs', 'TypeScript'],
    loop: [
      'Recruiter screen',
      'Technical screen — practical coding (working code, correctness-first)',
      'Bug Squash — find and fix defects in a pre-existing codebase',
      'Integration — implement a feature against a real/SDK API (auth, pagination, retries, errors)',
      'System / API design + behavioral (Experience & Goals)',
    ],
    focus: [
      { area: 'Debugging unfamiliar code', detail: 'Read code you did not write, form a hypothesis, isolate the root cause, and fix it without thrashing. Race conditions and missing edge checks are common.', practice: { mode: 'debug' } },
      { area: 'API integration & async', detail: 'Consume an API: handle pagination, retries with backoff, auth, partial failures, and surface the right fields. Reason about correctness under failure.', practice: { mode: 'coding', refId: 'retrypromise' } },
      { area: 'Resilient async patterns', detail: 'Timeouts, cancellation, idempotency, and "what happens when the network flakes" are recurring themes.', practice: { mode: 'coding', refId: 'polluntil' } },
      { area: 'API / interface design', detail: 'Because Stripe is API-first, they watch how you name things, shape requests/responses, and think about developer experience.', practice: { mode: 'design' } },
    ],
    samples: [
      'Here is a small library with a failing test — find and fix the bug, and explain why nothing else needs to change.',
      'Build a function that pages through an API, retries transient failures, and returns a flattened result.',
      'A read-modify-write under concurrency is losing updates — diagnose and fix it.',
      'Design the request/response shape for a payments-style endpoint; justify your choices.',
    ],
    signals: ['Calm, methodical root-cause analysis', 'Correctness and readability over micro-optimization', 'Incremental validation (run it, prove it)', 'Thinking about failure modes and developer experience'],
    pitfalls: ['Rewriting code you do not understand yet', 'Ignoring error/edge/failure handling', 'Optimizing complexity nobody asked about', 'Trying to use AI assistants (prohibited)'],
  },
  {
    id: 'figma',
    name: 'Figma',
    blurb:
      'Unusually deep frontend bar centered on the canvas. Expect rendering tradeoffs (Canvas/WebGL vs DOM), undo/redo via the command pattern, input handling (IME, pointer, gestures), memory profiling, and frontend-flavored DSA mapped onto document/layer trees. Tight design–engineering collaboration is part of the signal.',
    tags: ['Canvas / WebGL', 'Undo/redo', 'Rendering perf', 'CRDT'],
    loop: [
      'Recruiter + hiring-manager conversations',
      'Technical phone screen — practical coding (often a Figma-shaped feature)',
      'Onsite: applied coding (build a feature: selection, undo/redo, tree ops)',
      'Onsite: a classic DSA round (trees/structured data with a frontend flavor)',
      'Onsite: frontend deep-dive (rendering pipeline, memory, input) + product/craft + behavioral',
    ],
    focus: [
      { area: 'Rendering & performance', detail: 'Reason about reflow/repaint, Canvas vs DOM vs WebGL tradeoffs, and finding a leak in a long-running SPA. Have real opinions, not just React lifecycle recall.', practice: { mode: 'perf' } },
      { area: 'Undo/redo & command pattern', detail: 'Model edits as commands so they can be applied, inverted, and replayed — the backbone of an editor.', practice: { mode: 'coding', refId: 'emitter' } },
      { area: 'Input handling', detail: 'Pointer events, gesture recognition, IME composition, and focus management across deep UI trees.', practice: { mode: 'ui', refId: 'analogclock' } },
      { area: 'Structured-data DSA', detail: 'Trees and structured state: DOM/layer diffing, selection ranges, flattening nested structures, merge intervals.', practice: { mode: 'coding', refId: 'mergeintervals' } },
      { area: 'Real-time collaboration', detail: 'Design questions trend toward multiplayer: CRDTs/OT, conflict resolution, optimistic UI, partial failure.', practice: { mode: 'design' } },
    ],
    samples: [
      'Implement undo/redo for a small editor using the command pattern.',
      'How would you render 50,000 shapes at 60fps? Walk through Canvas vs DOM vs WebGL.',
      'Find and fix a memory leak in a long-running single-page app.',
      'Design the real-time sync model for a collaborative canvas.',
    ],
    signals: ['Going 20 minutes deep on one topic (depth over breadth)', 'TypeScript-idiomatic code', 'Engaging with the product as a user', 'Design–engineering collaboration stories'],
    pitfalls: ['Only knowing React, no browser/rendering depth', 'Hand-waving performance ("just memoize it")', 'Not handling concurrency in collab design'],
  },
  {
    id: 'vercel',
    name: 'Vercel',
    blurb:
      'The team behind Next.js. Interviews reward deep React-ecosystem and web-platform knowledge plus product intuition for developer tools. Expect the rendering pipeline (RSC, streaming SSR, hydration, Suspense), ISR/caching, edge-runtime tradeoffs, and Core Web Vitals.',
    tags: ['Next.js / RSC', 'Streaming SSR', 'Edge', 'Web Vitals'],
    loop: [
      'Recruiter + hiring-manager',
      'Technical coding (practical, ecosystem-aware — not competitive programming)',
      'Frontend / web-platform deep-dive (rendering, hydration, performance APIs, tooling)',
      'Platform-flavored system design (caching, ISR, edge regions)',
      'Product sense (improve a dev-tool surface) + behavioral',
    ],
    focus: [
      { area: 'Rendering strategies', detail: 'CSR vs SSR vs SSG vs ISR, React Server Components, streaming SSR with Suspense, and the hydration model. Know when each applies and why.', practice: { mode: 'quiz', refId: 'q56' } },
      { area: 'Core Web Vitals', detail: 'Optimize LCP, INP, and CLS: image optimization, critical CSS, code-splitting, reducing main-thread work.', practice: { mode: 'perf' } },
      { area: 'Caching & ISR', detail: 'Per-route revalidation, cache invalidation, CDN behavior, and cold-start tradeoffs on the edge.', practice: { mode: 'design' } },
      { area: 'Async & data fetching', detail: 'Server-side data fetching, request waterfalls vs parallel fetches, and client cache patterns (SWR-style).', practice: { mode: 'coding', refId: 'mapasynclimit' } },
    ],
    samples: [
      'Explain the difference between SSR, SSG, ISR, and RSC, and when you would reach for each.',
      'Design an ISR implementation for a 1M-page site with per-route revalidation.',
      'A page has poor INP — walk through how you would diagnose and fix it.',
      'Show me a Vercel/dev-tool feature you would improve and why.',
    ],
    signals: ['Genuine product intuition for developer tools', 'Full-stack/web-platform fluency', 'Having shipped real projects', 'Bias toward shipping'],
    pitfalls: ['Infra knowledge with no user-experience engagement', 'Surface-level "Next.js does it automatically" answers', 'Not knowing the hydration/streaming model'],
  },
  {
    id: 'linear',
    name: 'Linear',
    blurb:
      'Craft- and performance-obsessed. The distinctive technical theme is local-first / offline sync (optimistic updates, conflict resolution, CRDTs/OT) and "native-speed" feel (command-palette latency, virtualization). Expect strict TypeScript and a decisive take-home.',
    tags: ['Local-first sync', 'Performance', 'TypeScript', 'Take-home'],
    loop: [
      'Recruiter / hiring-manager',
      'Take-home assignment (a real, polished slice — the decisive step)',
      'Technical review of the take-home + extensions',
      'Coding / architecture conversation (sync, state, performance)',
      'Behavioral / craft + team fit (remote-first)',
    ],
    focus: [
      { area: 'Optimistic UI & sync', detail: 'Apply changes locally first, reconcile with the server, and roll back on failure. Conflict resolution and merge semantics matter.', practice: { mode: 'ui', refId: 'likebutton' } },
      { area: 'Perceived performance', detail: 'Sub-frame interactions: command-palette latency, virtualization of long lists, avoiding layout thrash.', practice: { mode: 'ui', refId: 'commandpalette' } },
      { area: 'Strict TypeScript craft', detail: 'Discriminated unions, generics, immutable update patterns, exhaustive handling. Clean code is non-negotiable.', practice: { mode: 'quiz', refId: 'q12' } },
      { area: 'Client-side data modeling', detail: 'Normalized stores, caching, and partial sync of a large issue graph.', practice: { mode: 'coding', refId: 'lrucache' } },
    ],
    samples: [
      'Build an optimistic "update" interaction that rolls back cleanly when the server rejects it.',
      'Implement a command palette: fuzzy filter, full keyboard control, instant feel.',
      'How would you keep a large list of issues in sync across tabs while offline?',
      'Model the client-side cache for an issue tracker; how do you handle conflicts?',
    ],
    signals: ['Visible craft and polish in the take-home', 'Performance instincts (it must feel instant)', 'High-quality, strict TypeScript', 'Product taste'],
    pitfalls: ['A take-home that "works" but feels rough', 'Loose typing / any everywhere', 'Ignoring offline / conflict cases'],
  },
  {
    id: 'notion',
    name: 'Notion',
    blurb:
      'Product-minded, collaborative engineering on a block-based document model. Practical coding (React + TypeScript) tied to Notion-shaped problems: nested tree rendering, rich-text/contenteditable, and a user-first mindset with strong cross-functional collaboration.',
    tags: ['Block model', 'Tree rendering', 'Rich text', 'React'],
    loop: [
      'Recruiter screen',
      'Technical phone screen — practical coding (feature-shaped, React/TS)',
      'Onsite: feature implementation + a coding/DSA round',
      'Onsite: frontend/architecture discussion',
      'Onsite: behavioral (collaboration, user impact, pragmatism)',
    ],
    focus: [
      { area: 'Block / document model', detail: 'Render and edit a tree of nested blocks; insert, move, and delete with correct parent/child updates.', practice: { mode: 'coding', refId: 'flattenobject' } },
      { area: 'Rich-text editing', detail: 'contenteditable, selection/caret handling, and keeping a document model in sync with the DOM.', practice: { mode: 'ui', refId: 'inlineedit' } },
      { area: 'Recursive tree UI', detail: 'Render arbitrarily nested structures, collapse/expand, and keep updates efficient.', practice: { mode: 'ui', refId: 'kanban' } },
      { area: 'Pragmatic product coding', detail: 'Balance technical quality with user impact; explain your reasoning clearly as you build.', practice: { mode: 'coding', refId: 'debounce' } },
    ],
    samples: [
      'Render a tree of nested blocks and support moving a block (and its children) to a new parent.',
      'Implement an inline-editable text block that commits on blur and cancels on Escape.',
      'Build a collapsible nested outline (like Notion toggles) that stays performant when deep.',
      'Walk through how you would keep a contenteditable document model in sync with the DOM.',
    ],
    signals: ['User-first reasoning', 'Clear communication while coding', 'Pragmatism over premature abstraction', 'Cross-functional collaboration'],
    pitfalls: ['Over-engineering before shipping the basics', 'Ignoring the tree/parent-child update edge cases', 'Forgetting selection/caret handling in rich text'],
  },
  {
    id: 'meta',
    name: 'Meta',
    blurb:
      'The frontend-specialist loop is the canonical mix: two coding rounds (DOM/JS utilities and algorithms), a UI build, a frontend system-design round, and behavioral ("Jedi"). Strong signal on vanilla JS/DOM fundamentals — not just framework familiarity.',
    tags: ['Vanilla JS/DOM', 'Algorithms', 'System design', 'Behavioral'],
    loop: [
      'Recruiter screen + role calibration (FE specialist vs generalist)',
      'Coding: JS/DOM utilities and algorithms (45 min, real code)',
      'Onsite: UI build round (a working component, often vanilla)',
      'Onsite: frontend system design (a client-heavy product)',
      'Onsite: behavioral ("Jedi") — ownership, conflict, impact',
    ],
    focus: [
      { area: 'Vanilla JS/DOM utilities', detail: 'Implement things the framework usually hides: event delegation, a small DOM diff, debounce/throttle, an observer. They probe whether you understand the platform underneath React.', practice: { mode: 'coding', refId: 'debounce' } },
      { area: 'Algorithms under a clock', detail: 'Practical DS&A — strings, hashing, intervals, trees-lite. Narrate brute force → optimise.', practice: { mode: 'coding', refId: 'groupanagrams' } },
      { area: 'UI build', detail: 'Build an accessible, interactive component to a rubric; state, keyboard, and edge cases matter.', practice: { mode: 'ui', refId: 'autocomplete' } },
      { area: 'Frontend system design', detail: 'Design a news feed / chat / typeahead at scale: data model, API, rendering strategy, caching, pagination.', practice: { mode: 'design', refId: 'chat' } },
    ],
    samples: [
      'Implement event delegation that handles clicks for dynamically added items.',
      'Build a typeahead with debounced fetch, keyboard nav, and cancellation.',
      'Design a news feed: pagination, ranking boundary, optimistic interactions.',
      'Write debounce with leading/trailing options and a cancel method.',
    ],
    signals: ['Platform fluency (JS/DOM without a framework crutch)', 'Brute-force-then-optimise narration', 'Accessible, keyboard-complete components', 'Clear scoping in system design'],
    pitfalls: ['Reaching for a framework when asked for vanilla', 'Jumping to code before clarifying requirements', 'Skipping complexity analysis'],
  },
  {
    id: 'google',
    name: 'Google',
    blurb:
      'More algorithm-weighted than most frontend loops: expect solid DS&A alongside frontend rounds. Frontend-specialist tracks add a UI build and a frontend system-design round, but data structures and clean problem-solving carry heavy signal throughout.',
    tags: ['Algorithms', 'DS&A', 'Frontend', 'System design'],
    loop: [
      'Recruiter screen + role/track calibration',
      'Phone screen: algorithms / data structures (often shared doc)',
      'Onsite: 1–2 DS&A rounds (correctness, complexity, edge cases)',
      'Onsite: frontend round — UI build and/or DOM/JS coding',
      'Onsite: frontend system design + Googleyness/leadership',
    ],
    focus: [
      { area: 'Data structures & algorithms', detail: 'Hash maps, two-pointers, intervals, recursion/trees, graphs-lite. Optimal complexity and clean code are the bar.', practice: { mode: 'coding', refId: 'groupanagrams' } },
      { area: 'DOM/JS coding', detail: 'On FE tracks: implement utilities and small DOM interactions cleanly, with tests in mind.', practice: { mode: 'coding', refId: 'deepclone' } },
      { area: 'UI build', detail: 'A working, accessible component; reason about state and rendering.', practice: { mode: 'ui', refId: 'tabs' } },
      { area: 'Frontend system design', detail: 'Design a large client app surface — autocomplete at scale, a Maps-like viewport — with data, API, and perf trade-offs.', practice: { mode: 'design', refId: 'rte' } },
    ],
    samples: [
      'Group anagrams; explain the hashing key and complexity.',
      'Implement deepClone handling cycles and special types.',
      'Build an accessible tabs component with arrow-key navigation.',
      'Design autocomplete: debouncing, caching, ranking, and request cancellation.',
    ],
    signals: ['Optimal complexity with clear reasoning', 'Clean, tested code', 'Methodical edge-case handling', 'Structured system-design scoping'],
    pitfalls: ['Hand-waving complexity', 'Skipping clarifying questions', 'Treating the FE round as "just CSS"'],
  },
];

// Company × format matrix — typical emphasis only (orientation, not a guarantee;
// loops change and vary by team/level). 0 = rarely, 1 = sometimes, 2 = core.
export const FORMAT_COLS = [
  { key: 'quiz', label: 'Quiz / trivia' },
  { key: 'algo', label: 'Algorithms' },
  { key: 'jscoding', label: 'JS coding' },
  { key: 'ui', label: 'UI / machine-coding' },
  { key: 'design', label: 'System design' },
  { key: 'behavioral', label: 'Behavioral' },
];

export const companyFormats = {
  airbnb: { quiz: 0, algo: 1, jscoding: 1, ui: 2, design: 1, behavioral: 2 },
  stripe: { quiz: 0, algo: 1, jscoding: 2, ui: 1, design: 1, behavioral: 1 },
  figma:  { quiz: 0, algo: 1, jscoding: 1, ui: 2, design: 2, behavioral: 1 },
  vercel: { quiz: 1, algo: 1, jscoding: 2, ui: 1, design: 1, behavioral: 1 },
  linear: { quiz: 0, algo: 1, jscoding: 1, ui: 2, design: 1, behavioral: 1 },
  notion: { quiz: 0, algo: 1, jscoding: 1, ui: 1, design: 2, behavioral: 1 },
  meta:   { quiz: 0, algo: 2, jscoding: 2, ui: 2, design: 2, behavioral: 2 },
  google: { quiz: 0, algo: 2, jscoding: 1, ui: 1, design: 1, behavioral: 1 },
};

export const companyTopics = [
  'Machine-coding component builds (build a real, working widget to a rubric)',
  'Debugging unfamiliar code (form a hypothesis, isolate root cause, fix without thrashing)',
  'API integration (pagination, retries, auth, partial failures)',
  'Rendering & performance (reflow/repaint, virtualization, Canvas vs DOM vs WebGL, Web Vitals)',
  'Undo/redo and editor state (command pattern, immutable updates)',
  'Local-first sync (optimistic updates, conflict resolution, CRDTs/OT)',
  'Next.js rendering model (SSR/SSG/ISR/RSC, streaming, hydration)',
  'Tree / document models (nested blocks, recursive rendering, contenteditable)',
];
