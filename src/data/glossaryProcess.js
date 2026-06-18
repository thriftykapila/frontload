// Process glossary — internationalization, theming, delivery, and progressive
// front-end practices for senior interview prep. Each entry is its own
// indexable page: a short one-line definition (used in the index list and as
// the SEO meta description), a body of authored blocks, optional deep-links
// into the practice drills, and a few related-term cross-links. All prose is
// original and cross-checked against documented platform behaviour per MDN and
// the relevant web standards; no text is reproduced from any source.
//
// Block vocab (shared with glossaryCore.js):
//   { t:'p'|'h'|'ul'|'ol'|'note'|'warn', v }   prose (escape a bare < as &lt;)
//   { t:'code', v, caption? }                   static, highlighted code
//   { t:'cssdemo', css, html, caption? }        live CSS preview
//
// Entry shape:
//   { term, slug, aliases?, categories[1..3], short, blocks[], practice[0..3], see[3..5] }

export const glossaryProcess = [
  {
    term: 'Internationalization',
    slug: 'i18n',
    aliases: ['internationalisation', 'i18n'],
    categories: ['Web Platform', 'Accessibility', 'Patterns'],
    short: 'Designing an app so it can adapt to many languages and regions.',
    blocks: [
      { t: 'p', v: '<strong>Internationalization</strong> (abbreviated <em>i18n</em> — i, eighteen letters, n) is the up-front engineering work that lets a product be adapted to different languages, regions, and cultural conventions <em>without</em> reworking its code. It is the enabling step; the actual per-locale adaptation is <a href="#/glossary/l10n">localization</a>.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'You design so nothing locale-specific is hard-coded. User-facing strings move out of markup into resource files keyed by message id. Dates, numbers, currencies, and plural rules are formatted through the platform <code>Intl</code> APIs rather than hand-rolled. Layout tolerates text that grows or shrinks and flips for right-to-left scripts. The result is one codebase that a translator and a config can retarget.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Format through Intl instead of concatenating locale-specific pieces by hand.', v: `// Bad: hard-coded English assumptions
const label = "You have " + n + " messages";

// Good: locale-aware formatting via the platform Intl APIs
const nf = new Intl.NumberFormat("de-DE");
nf.format(1234567.89); // "1.234.567,89"

const dtf = new Intl.DateTimeFormat("ja-JP", { dateStyle: "long" });
dtf.format(new Date(2026, 5, 19)); // localized Japanese date

// Plural rules differ per language — let Intl decide the category
const pr = new Intl.PluralRules("en-US");
pr.select(1); // "one"
pr.select(2); // "other"` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Extracting every user-facing string into translatable message catalogues.',
        'Formatting dates, times, numbers, currencies, and lists through <code>Intl</code>.',
        'Handling plural and gender rules that differ wildly between languages.',
        'Preparing layouts to tolerate text expansion and bidirectional scripts.',
      ] },
      { t: 'warn', v: 'i18n is far cheaper to build in from the start than to retrofit. Concatenating sentence fragments (<code>greeting + name + "!"</code>) is the classic trap: word order, gender agreement, and pluralization vary by language, so always translate whole messages with named placeholders, never glued-together pieces.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['l10n', 'rtl-support', 'feature-detection'],
  },
  {
    term: 'Localization',
    slug: 'l10n',
    aliases: ['localisation', 'l10n'],
    categories: ['Web Platform', 'Accessibility'],
    short: 'Adapting an internationalized product to one specific locale.',
    blocks: [
      { t: 'p', v: '<strong>Localization</strong> (<em>l10n</em> — l, ten letters, n) is the act of adapting an already-internationalized product to a particular locale: translating its text and adjusting formats, imagery, and conventions so it feels native to that audience. Where <a href="#/glossary/i18n">i18n</a> builds the capability, l10n exercises it for each market.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A locale is more than a language — it is a language plus a region, like <code>en-GB</code> versus <code>en-US</code>, which differ in spelling, date order, and currency. Translators fill message catalogues; the app selects the active locale (from the URL, a user setting, or the <code>Accept-Language</code> header) and resolves each message id against the matching catalogue, falling back to a default when a translation is missing.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A locale picks both the strings and the formatting conventions.', v: `// Same logical content, two locales
const catalogs = {
  "en-US": { cartTotal: "Cart total" },
  "fr-FR": { cartTotal: "Total du panier" },
};

function money(amount, locale, currency) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
  }).format(amount);
}

money(1299.5, "en-US", "USD"); // "$1,299.50"
money(1299.5, "fr-FR", "EUR"); // "1 299,50 EUR"` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Translating message catalogues per target language and region.',
        'Swapping locale-specific imagery, examples, and legal or payment details.',
        'Choosing the active locale and providing a sensible fallback chain.',
        'Adjusting reading direction and typography for the target script.',
      ] },
      { t: 'note', v: 'A practical fallback chain resolves from most to least specific: <code>fr-CA</code> &rarr; <code>fr</code> &rarr; the default locale. Design catalogues so a missing regional translation gracefully borrows the base language rather than showing a raw key.' },
      { t: 'warn', v: 'Translated text is often 30 to 50 percent longer than English, and some scripts are taller. Fixed-width buttons and single-line labels that look fine in English overflow or truncate once localized — test layouts with the longest expected translations, not just placeholder text.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['i18n', 'rtl-support', 'design-tokens'],
  },
  {
    term: 'RTL support',
    slug: 'rtl-support',
    aliases: ['right-to-left', 'bidi', 'bidirectional text'],
    categories: ['CSS', 'Accessibility', 'Web Platform'],
    short: 'Mirroring layout and flow for right-to-left scripts like Arabic.',
    blocks: [
      { t: 'p', v: '<strong>RTL support</strong> means a UI works correctly for right-to-left scripts — Arabic, Hebrew, Persian, Urdu — where text reads from right to left and the whole visual layout mirrors. Reading order reverses, the start edge of a row moves to the right, and many icons and progress directions flip with it.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'You set <code>dir="rtl"</code> on the <code>&lt;html&gt;</code> element (or a subtree) and let the browser handle the bidirectional algorithm and base direction. The real work is in your CSS: replace physical properties like <code>margin-left</code> and <code>left</code> with <em>logical</em> properties — <code>margin-inline-start</code>, <code>inset-inline-start</code>, <code>padding-block</code> — which resolve relative to the writing direction and therefore mirror automatically.' },
      { t: 'h', v: 'Example' },
      { t: 'cssdemo', caption: 'The same logical CSS mirrors automatically when direction flips to RTL.', css: `.row { display: flex; gap: 12px; }
.card {
  padding-inline-start: 20px;
  border-inline-start: 4px solid #6366f1;
  background: #1e293b;
  color: #e2e8f0;
  border-radius: 8px;
  padding-block: 12px;
}
.rtl { direction: rtl; margin-top: 12px; }`, html: `<div class="row">
  <div class="card">LTR: bar sits on the left (start)</div>
</div>
<div class="row rtl">
  <div class="card">RTL: bar mirrors to the right (start)</div>
</div>` },
      { t: 'h', v: 'What to mirror' },
      { t: 'ul', v: [
        'Use logical properties (<code>inline-start</code>/<code>inline-end</code>) instead of <code>left</code>/<code>right</code>.',
        'Flip directional icons — back arrows, chevrons, progress — but not logos or playback controls.',
        'Let flexbox and grid reorder naturally; avoid absolute pixel offsets tied to one side.',
        'Handle mixed-direction text (an English brand name inside Arabic) via the bidi algorithm.',
      ] },
      { t: 'warn', v: 'Not everything mirrors. Numbers, clocks, media scrubbers, and most brand logos keep their orientation in RTL; blindly flipping the entire interface with a CSS transform produces broken, reversed iconography. Mirror layout and directional affordances, leave intrinsically directional content alone.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['i18n', 'l10n', 'responsive-design'],
  },
  {
    term: 'Design tokens',
    slug: 'design-tokens',
    aliases: ['design token', 'theme tokens'],
    categories: ['CSS', 'Patterns', 'System Design'],
    short: 'Named design values shared as the single source of truth for UI.',
    blocks: [
      { t: 'p', v: '<strong>Design tokens</strong> are named, platform-agnostic design decisions — a color, a spacing step, a font size, a radius — stored as data and referenced everywhere instead of hard-coded literals. They are the contract between design and engineering: change the token once and every consumer updates.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Tokens are usually authored in a neutral format (often JSON) and compiled into whatever each platform needs — CSS custom properties for the web, constants for native apps. A useful split is <em>primitive</em> tokens (raw values like <code>blue-500</code>) and <em>semantic</em> tokens (intent like <code>color-action</code>) that reference primitives, so themes remap meaning without touching components.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Semantic tokens reference primitives; components consume only the semantic layer.', v: `:root {
  /* primitives — the raw palette */
  --blue-500: #6366f1;
  --gray-900: #0f172a;
  --space-2: 8px;

  /* semantic — intent that maps onto primitives */
  --color-action: var(--blue-500);
  --color-surface: var(--gray-900);
  --gap-inline: var(--space-2);
}

.button {
  background: var(--color-action);
  padding-inline: var(--gap-inline);
}` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'A single source of truth shared across web, iOS, Android, and design tools.',
        'Theming and dark mode by swapping the values a semantic token points to.',
        'Enforcing consistent spacing, type scales, and color use across teams.',
        'Rebranding by editing tokens rather than hunting hard-coded values.',
      ] },
      { t: 'warn', v: 'Tokens add value only when components consume them exclusively. If half the codebase reads <code>--color-action</code> and the other half hard-codes <code>#6366f1</code>, a theme change leaves a trail of off-brand stragglers. Lint against raw color and spacing literals to keep the token layer authoritative.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['theming', 'dark-mode', 'l10n'],
  },
  {
    term: 'Theming',
    slug: 'theming',
    aliases: ['themes', 'skinning'],
    categories: ['CSS', 'Patterns', 'System Design'],
    short: 'Swapping coordinated sets of design values to restyle a whole UI.',
    blocks: [
      { t: 'p', v: '<strong>Theming</strong> is restyling an entire interface by swapping a coordinated set of values — colors, surfaces, typography — rather than editing individual components. Light and dark are the obvious example, but theming also covers per-brand white-labeling and user-chosen accent schemes.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'The web-native approach is CSS custom properties scoped to a selector. Components read semantic variables (<code>var(--color-surface)</code>); a theme is just a different set of values applied higher up the tree, typically via a <code>data-theme</code> attribute or a class on the root. Because custom properties cascade and inherit, flipping the attribute restyles every descendant with no re-render.' },
      { t: 'h', v: 'Example' },
      { t: 'cssdemo', caption: 'Two themes defined as variable sets; the data attribute selects one.', css: `[data-theme="ocean"] {
  --bg: #0c4a6e;
  --fg: #e0f2fe;
  --accent: #38bdf8;
}
[data-theme="forest"] {
  --bg: #14532d;
  --fg: #dcfce7;
  --accent: #4ade80;
}
.panel {
  background: var(--bg);
  color: var(--fg);
  border-left: 5px solid var(--accent);
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 10px;
}`, html: `<div data-theme="ocean" class="panel">Ocean theme — same component</div>
<div data-theme="forest" class="panel">Forest theme — only the tokens changed</div>` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Light, dark, and high-contrast modes that share one component set.',
        'White-labeling a product for multiple brands from one codebase.',
        'User-selectable accent colors or density presets.',
        'Seasonal or campaign reskins without touching component logic.',
      ] },
      { t: 'note', v: 'Scope theme variables to a wrapper element rather than only <code>:root</code> so you can preview or nest themes — for example, a settings panel showing a live swatch of each theme without affecting the rest of the page.' },
      { t: 'warn', v: 'If components reference raw values instead of semantic variables, a new theme cannot reach them. Theming only works end-to-end when the variable layer is the sole styling input — build on <a href="#/glossary/design-tokens">design tokens</a> rather than scattering color literals through component CSS.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['design-tokens', 'dark-mode', 'feature-flags'],
  },
  {
    term: 'Dark mode',
    slug: 'dark-mode',
    aliases: ['dark theme', 'color scheme'],
    categories: ['CSS', 'Accessibility', 'Web Platform'],
    short: 'A dark color theme that respects the user system preference.',
    blocks: [
      { t: 'p', v: '<strong>Dark mode</strong> is a theme using dark surfaces with light text, surfaced as a first-class platform preference. The browser exposes the user choice through the <code>prefers-color-scheme</code> media feature, so a site can honor the operating-system setting automatically.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Declare which schemes you support with the <code>color-scheme</code> property (so native form controls and scrollbars adapt too), then provide light and dark variable sets. A media query keyed on <code>prefers-color-scheme: dark</code> applies the dark values by default; a manual toggle overrides it by setting an explicit attribute on the root, which you persist so the choice survives reloads.' },
      { t: 'h', v: 'Example' },
      { t: 'cssdemo', caption: 'Variables driven by the system preference, with surfaces that adapt.', css: `.app {
  color-scheme: light dark;
  --bg: #ffffff;
  --fg: #0f172a;
  background: var(--bg);
  color: var(--fg);
  padding: 16px;
  border-radius: 8px;
}
@media (prefers-color-scheme: dark) {
  .app { --bg: #0f172a; --fg: #e2e8f0; }
}`, html: `<div class="app">
  This panel follows your system light or dark setting.
</div>` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Respecting the OS-level appearance setting out of the box.',
        'Offering a manual override that overrides the system default.',
        'Reducing glare and battery use on OLED screens in low light.',
        'Persisting the user choice across sessions and pre-applying it to avoid a flash.',
      ] },
      { t: 'warn', v: 'A naive toggle that flips classes after hydration causes a jarring flash of the wrong theme on first paint. Read the stored preference and set the theme attribute in a tiny inline script <em>before</em> the page renders, and never simply invert colors — dark mode needs its own tuned palette, not a programmatic negative.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['theming', 'design-tokens', 'feature-detection'],
  },
  {
    term: 'Feature flags',
    slug: 'feature-flags',
    aliases: ['feature toggles', 'feature flag', 'flags'],
    categories: ['System Design', 'Patterns', 'Tooling'],
    short: 'Runtime switches that turn functionality on or off without deploys.',
    blocks: [
      { t: 'p', v: '<strong>Feature flags</strong> (feature toggles) are runtime switches that decide whether a piece of functionality is active, decoupling <em>deploying</em> code from <em>releasing</em> a feature. Code ships dark behind a flag and is turned on later — for everyone, a cohort, or a single tester — without another deploy.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A flag service holds rules; the app fetches flag values for the current user context (id, region, plan) and branches on them. Flags range from simple boolean release toggles to targeted rollouts (enable for 5 percent of users) and kill switches that instantly disable a misbehaving feature. The branch lives in code, so the feature can be revealed or hidden by changing configuration alone.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Branch on a flag resolved from user context, with a safe default.', v: `// Resolve flags for the current user; default to off if the service is down
const flags = await loadFlags(user);

function CheckoutPage() {
  if (flags.isEnabled("new-checkout", { fallback: false })) {
    return new Checkout();   // the dark-shipped version, now lit up
  }
  return legacyCheckout();   // the stable path everyone else still sees
}` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Decoupling deploy from release — merge to main continuously, reveal later.',
        'Gradual rollouts and canary releases to a small percentage first.',
        'Kill switches to disable a broken feature instantly without a rollback.',
        'Gating beta features to internal users or specific plans.',
      ] },
      { t: 'warn', v: 'Flags are technical debt with a half-life. A flag left in the code long after a feature is fully launched becomes dead branching that confuses readers and multiplies untested code paths. Track flags, set removal dates, and prune them once a rollout is complete — and always provide a safe default if the flag service is unreachable.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['ab-testing', 'ci-cd', 'error-monitoring'],
  },
  {
    term: 'A/B testing',
    slug: 'ab-testing',
    aliases: ['split testing', 'a/b test', 'experimentation'],
    categories: ['System Design', 'Performance', 'Patterns'],
    short: 'Comparing two UI variants on live traffic to measure which wins.',
    blocks: [
      { t: 'p', v: '<strong>A/B testing</strong> is a controlled experiment that splits live users between two or more variants and measures which performs better on a chosen metric. It replaces opinion with evidence: rather than debating whether a green or blue button converts better, you ship both and let the data decide.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Each user is deterministically assigned to a variant — typically by hashing a stable user id into buckets so the same person always sees the same arm. The app renders the assigned variant, logs an exposure event, and tracks the outcome metric (clicks, signups, revenue). Statistical analysis then judges whether any difference between arms is real or just noise.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Deterministic, sticky bucketing so a user always sees the same arm.', v: `function bucket(userId, experiment, arms) {
  // Hash user + experiment into a stable number in [0, 1)
  let h = 0;
  const key = userId + ":" + experiment;
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const r = (h % 1000) / 1000;
  return arms[Math.floor(r * arms.length)];
}

const arm = bucket(user.id, "cta-color", ["control", "variant"]);
trackExposure("cta-color", arm); // record which arm the user saw` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Comparing copy, layout, or pricing changes against the current design.',
        'Validating that a redesign actually improves the target metric before full rollout.',
        'Tuning conversion funnels with measured, reversible changes.',
        'Combining with <a href="#/glossary/feature-flags">feature flags</a> to deliver each variant.',
      ] },
      { t: 'warn', v: 'Peeking at results and stopping the moment a variant looks ahead inflates false positives — run to a pre-computed sample size and duration. Watch for assignment that is not sticky (users flipping arms mid-session pollutes the data) and remember that a statistically significant lift can still be a practically meaningless one.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['feature-flags', 'web-analytics', 'error-monitoring'],
  },
  {
    term: 'Error monitoring',
    slug: 'error-monitoring',
    aliases: ['error tracking', 'crash reporting', 'exception tracking'],
    categories: ['Tooling', 'Performance', 'System Design'],
    short: 'Capturing and aggregating runtime errors from real user sessions.',
    blocks: [
      { t: 'p', v: '<strong>Error monitoring</strong> is the practice of capturing unhandled exceptions and rejected promises from real browsers, enriching them with context, and aggregating them so you learn about failures your users hit before they tell you. It turns silent client-side breakage into actionable, deduplicated alerts.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A small SDK hooks the global <code>error</code> and <code>unhandledrejection</code> events, captures the stack trace, and ships it with context — release version, browser, user id, and a trail of recent breadcrumbs. The backend groups identical stacks into a single issue, counts occurrences, and maps minified frames back to source via uploaded source maps so the stack is readable.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'The two global hooks every browser error monitor relies on.', v: `// Synchronous errors that bubble to the top
window.addEventListener("error", (event) => {
  report({
    message: event.message,
    stack: event.error && event.error.stack,
    source: event.filename,
  });
});

// Promise rejections with no .catch anywhere in the chain
window.addEventListener("unhandledrejection", (event) => {
  report({ message: "Unhandled rejection", reason: event.reason });
});` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Alerting on a spike in errors right after a new release.',
        'Reproducing bugs with breadcrumbs, browser, and user context attached.',
        'Prioritizing fixes by how many users each error affects.',
        'Verifying that a fix actually drove an error count to zero in production.',
      ] },
      { t: 'warn', v: 'Without source maps your stacks are unreadable minified gibberish; upload them per release and keep them out of public bundles. Sample high-volume errors and scrub personal data before sending — an error payload can leak emails or tokens, and an unsampled error storm can become its own denial-of-service against your ingest.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['client-logging', 'web-analytics', 'ci-cd'],
  },
  {
    term: 'Client logging',
    slug: 'client-logging',
    aliases: ['browser logging', 'frontend logging'],
    categories: ['Tooling', 'Performance', 'Security'],
    short: 'Recording structured events from the browser for later diagnosis.',
    blocks: [
      { t: 'p', v: '<strong>Client logging</strong> is recording structured events from the browser — user actions, state transitions, warnings, timing — and optionally shipping them to a backend for diagnosis. Where <a href="#/glossary/error-monitoring">error monitoring</a> focuses on crashes, logging captures the surrounding narrative that explains how a session reached a bad state.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A logger wraps the console with leveled methods (<code>debug</code>, <code>info</code>, <code>warn</code>, <code>error</code>) and a configurable threshold so verbose logs stay silent in production. Important events are buffered and flushed to an endpoint in batches — using <code>navigator.sendBeacon</code> so logs survive the page unloading. Logs carry structured fields (a session id, a route) so they can be filtered and correlated server-side.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A leveled logger that batches and survives unload via sendBeacon.', v: `const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };
const threshold = LEVELS.warn; // drop debug/info in production
const buffer = [];

function log(level, message, fields) {
  if (LEVELS[level] < threshold) return;
  buffer.push({ level, message, ts: Date.now(), ...fields });
}

function flush() {
  if (!buffer.length) return;
  navigator.sendBeacon("/logs", JSON.stringify(buffer.splice(0)));
}
addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") flush();
});` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Reconstructing the sequence of actions that led to a reported bug.',
        'Diagnosing issues that reproduce only on specific devices or networks.',
        'Recording performance timings and feature usage for later analysis.',
        'Feeding breadcrumbs into an error monitor for richer crash context.',
      ] },
      { t: 'warn', v: 'Logs are a privacy and cost liability. Never log passwords, tokens, or personal data; redact at the source, not the server. Gate verbose levels behind a threshold so you do not flood the network or the user console, and batch with <code>sendBeacon</code> instead of firing a request per event.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['error-monitoring', 'web-analytics', 'feature-flags'],
  },
  {
    term: 'Web analytics',
    slug: 'web-analytics',
    aliases: ['analytics', 'product analytics', 'event tracking'],
    categories: ['System Design', 'Performance', 'Security'],
    short: 'Measuring user behavior and product usage from real sessions.',
    blocks: [
      { t: 'p', v: '<strong>Web analytics</strong> is the measurement of how people use a site — page views, navigation paths, conversions, and custom product events — to inform product and business decisions. It answers questions about <em>behavior</em> in aggregate, distinct from the per-error focus of monitoring or the developer-facing detail of logging.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'The client emits events — a page view on navigation, a tracked action on a click — each carrying properties and a session or anonymous id. These are batched and sent to an analytics backend, often via <code>navigator.sendBeacon</code> so the final event of a session is not lost when the page unloads. The backend aggregates events into funnels, retention curves, and dashboards.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A minimal page-view and event tracker that batches reliably.', v: `function track(event, props) {
  const payload = JSON.stringify({
    event,
    props,
    ts: Date.now(),
    sessionId: getSessionId(),
    path: location.pathname,
  });
  // Reliable even as the page is being unloaded
  navigator.sendBeacon("/collect", payload);
}

track("page_view");
track("cta_clicked", { id: "hero-signup" });` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Understanding which features and pages users actually engage with.',
        'Measuring conversion funnels and where users drop off.',
        'Quantifying the outcome metric for an A/B test.',
        'Tracking retention and the impact of a release on engagement.',
      ] },
      { t: 'warn', v: 'Analytics is heavily constrained by privacy law and ad blockers. Respect consent and the <code>Do-Not-Track</code> signal, avoid collecting personal data you do not need, and never block rendering on the analytics script. A first-party, server-side collection endpoint is more resilient to blockers than a third-party tag — but it is still your responsibility to disclose and obtain consent.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['ab-testing', 'client-logging', 'error-monitoring'],
  },
  {
    term: 'CI/CD',
    slug: 'ci-cd',
    aliases: ['continuous integration', 'continuous delivery', 'pipeline'],
    categories: ['Tooling', 'Testing', 'System Design'],
    short: 'Automating build, test, and release so changes ship safely and often.',
    blocks: [
      { t: 'p', v: '<strong>CI/CD</strong> pairs <em>continuous integration</em> — merging and automatically verifying changes frequently — with <em>continuous delivery/deployment</em>, automating the path from a merged commit to a release. The goal is small, frequent, low-risk changes validated by machines rather than large, scary, manual deploys.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A pipeline triggers on each push or pull request and runs ordered stages: install, lint, type-check, unit and integration tests, and a production build. Only if every gate passes does the artifact advance — to a preview environment, then staging, then production. Continuous <em>delivery</em> keeps every passing build releasable on a button press; continuous <em>deployment</em> goes further and ships automatically.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A typical front-end pipeline: every stage gates the next.', v: `# pipeline stages, run on every pull request
steps:
  - install:    npm ci
  - lint:       npm run lint
  - typecheck:  npm run typecheck
  - test:       npm test -- --coverage
  - build:      npm run build
  - preview:    deploy to an ephemeral URL for review
  # merge to main -> promote the same artifact to production` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Catching lint, type, and test failures on the pull request, not in production.',
        'Spinning up a preview deployment per branch for review and QA.',
        'Promoting one immutable build artifact through staging to production.',
        'Pairing automated deploys with feature flags to control actual release.',
      ] },
      { t: 'warn', v: 'A pipeline only protects you if it is fast and trustworthy. Slow pipelines tempt engineers to skip them; flaky tests that fail randomly train everyone to re-run until green, which erodes the whole safety net. Keep the critical path quick, quarantine flaky tests, and never make the merge gate optional.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['feature-flags', 'error-monitoring', 'ab-testing'],
  },
  {
    term: 'Progressive enhancement',
    slug: 'progressive-enhancement',
    aliases: ['progressive-enhancement', 'pe'],
    categories: ['Web Platform', 'Accessibility', 'Performance'],
    short: 'Build a working baseline first, then layer on richer capabilities.',
    blocks: [
      { t: 'p', v: '<strong>Progressive enhancement</strong> is a strategy of building from a robust baseline outward: start with semantic HTML that works for everyone, layer on CSS for presentation, then add JavaScript for richer interaction. Each layer enhances the one below without being required for the core experience to function.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'The content and core actions live in real HTML — links navigate, forms submit — so the page works before any CSS or script loads. CSS then styles it, and JavaScript detects support and progressively upgrades behavior: intercepting a form to submit via fetch, turning a list of links into a single-page router. If a layer fails to load, the layer beneath still does its job.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A form that works as a normal POST, then upgrades to fetch if JS runs.', v: `<!-- Works with zero JavaScript: a real form submission -->
<form action="/search" method="GET">
  <input name="q" />
  <button>Search</button>
</form>

<script>
  // Enhancement: intercept and submit via fetch, but only if we can
  const form = document.querySelector("form");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    fetch(form.action + "?q=" + encodeURIComponent(form.q.value))
      .then((r) => r.text())
      .then(render);
  });
</script>` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Forms and navigation that work even before or without JavaScript.',
        'Content that is readable and indexable on the slowest, oldest clients.',
        'Resilience against a failed or blocked script not breaking the whole page.',
        'Layering advanced CSS or JS APIs only where the browser supports them.',
      ] },
      { t: 'note', v: 'Progressive enhancement builds <em>up</em> from a baseline; <a href="#/glossary/graceful-degradation">graceful degradation</a> builds <em>down</em> from a rich version and ensures it fails acceptably. They are two directions toward the same resilience goal.' },
      { t: 'warn', v: 'Enhancement is not an excuse to skip the baseline. A button that does nothing without JavaScript, or a link rendered as a <code>&lt;div&gt;</code> with a click handler, breaks the contract — keyboard users, crawlers, and slow-loading sessions get a dead interface. Make the HTML genuinely functional first.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['graceful-degradation', 'feature-detection', 'progressive-web-app'],
  },
  {
    term: 'Graceful degradation',
    slug: 'graceful-degradation',
    aliases: ['graceful-degradation', 'fault tolerance'],
    categories: ['Web Platform', 'Performance', 'Accessibility'],
    short: 'Ensure a rich experience still fails usably on weaker clients.',
    blocks: [
      { t: 'p', v: '<strong>Graceful degradation</strong> is designing a full-featured experience so that, when a capability is missing or a part fails, the result remains usable rather than broken. The product targets modern browsers but is engineered to fall back acceptably on older or constrained ones.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'You build the rich version, then add fallbacks for what might be absent: a static image where a video cannot play, a simpler layout where a new CSS feature is unsupported, a default value where an API call fails. The fallback need not match the full experience — it only has to keep the user able to accomplish the task.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'CSS feature query: enhance with grid, but fall back to flexbox cleanly.', v: `.gallery {
  display: flex;        /* baseline layout every browser understands */
  flex-wrap: wrap;
  gap: 12px;
}

@supports (display: grid) {
  .gallery {
    display: grid;      /* upgrade where grid is available */
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  }
}` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Falling back to a static poster when a video format is unsupported.',
        'Showing cached or default content when a network request fails.',
        'Using <code>@supports</code> to provide a simpler layout for missing CSS features.',
        'Keeping a feature partly usable when a non-critical dependency errors.',
      ] },
      { t: 'note', v: 'Graceful degradation and <a href="#/glossary/progressive-enhancement">progressive enhancement</a> reach the same place from opposite directions: one starts rich and adds fallbacks, the other starts minimal and adds enhancements. Both lean on <a href="#/glossary/feature-detection">feature detection</a>.' },
      { t: 'warn', v: 'Degradation is only graceful if you actually test the degraded path. A fallback you never exercise tends to be broken when it finally runs — disable JavaScript, simulate a failed request, and try an unsupported feature so you see what real users on weaker clients see.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['progressive-enhancement', 'feature-detection', 'progressive-web-app'],
  },
  {
    term: 'Responsive design',
    slug: 'responsive-design',
    aliases: ['responsive web design', 'rwd'],
    categories: ['CSS', 'Accessibility', 'Performance'],
    short: 'One layout that adapts fluidly across screen sizes and devices.',
    blocks: [
      { t: 'p', v: '<strong>Responsive design</strong> is building a single layout that adapts to any viewport — phone, tablet, desktop, anything in between — instead of shipping separate sites per device. Its three classic ingredients are fluid grids, flexible images, and media queries that reflow the layout at chosen thresholds.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'You set the viewport meta tag so mobile browsers use the real device width, then size with relative units and intrinsic layout (flexbox, grid, percentages) so content flows to fit. Media queries — or modern container queries — restructure the layout at <a href="#/glossary/breakpoints">breakpoints</a>, and images scale within their containers rather than forcing horizontal scroll.' },
      { t: 'h', v: 'Example' },
      { t: 'cssdemo', caption: 'An auto-fitting grid reflows columns to the available width — no media query needed.', css: `.grid {
  display: grid;
  gap: 10px;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
}
.cell {
  background: #6366f1;
  color: #fff;
  padding: 18px;
  border-radius: 6px;
  text-align: center;
}`, html: `<div class="grid">
  <div class="cell">1</div>
  <div class="cell">2</div>
  <div class="cell">3</div>
  <div class="cell">4</div>
</div>` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Serving one URL and codebase to every device size.',
        'Reflowing multi-column layouts into a single column on narrow screens.',
        'Scaling images and media to fit without overflow.',
        'Adapting navigation — a full menu on desktop, a compact one on mobile.',
      ] },
      { t: 'warn', v: 'Omitting <code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code> makes mobile browsers render at a fake desktop width and shrink the page, defeating every media query. And never disable user zoom with <code>maximum-scale=1</code> or <code>user-scalable=no</code> — it locks out low-vision users who need to pinch-zoom.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['mobile-first', 'breakpoints', 'fluid-typography'],
  },
  {
    term: 'Mobile-first',
    slug: 'mobile-first',
    aliases: ['mobile first', 'mobile-first design'],
    categories: ['CSS', 'Performance', 'Accessibility'],
    short: 'Design the smallest screen first, then enhance upward for larger ones.',
    blocks: [
      { t: 'p', v: '<strong>Mobile-first</strong> is an approach to responsive design where you author the smallest-screen layout as the default and layer on complexity for larger viewports, rather than designing for desktop and squeezing it down. In CSS terms, your base styles target mobile and <code>min-width</code> media queries add desktop refinements.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Base styles — outside any media query — describe the single-column mobile layout. Then <code>min-width</code> queries progressively add multi-column layouts, larger type, and richer spacing as the viewport grows. This forces you to prioritize essential content first, and it tends to ship lighter CSS and assets to the constrained devices that need them most.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Base styles are mobile; min-width queries enhance upward.', v: `/* Base: mobile — a single column, no media query */
.layout {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}

/* Enhance upward as the viewport grows */
@media (min-width: 768px) {
  .layout { grid-template-columns: 220px 1fr; }
}
@media (min-width: 1200px) {
  .layout { grid-template-columns: 260px 1fr 320px; }
}` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Prioritizing core content and actions for the smallest screen first.',
        'Shipping lighter CSS and assets to mobile by adding desktop styles via queries.',
        'Building layouts that grow with <code>min-width</code> rather than shrink with <code>max-width</code>.',
        'Aligning with the reality that most traffic is mobile for many products.',
      ] },
      { t: 'warn', v: 'Mobile-first is about source order and defaults, not about ignoring desktop. If you cram everything into the mobile base and pile on overrides, you fight specificity at every breakpoint. Keep the base genuinely minimal so each <code>min-width</code> query only <em>adds</em>, rather than undoing what came before.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['responsive-design', 'breakpoints', 'fluid-typography'],
  },
  {
    term: 'Breakpoints',
    slug: 'breakpoints',
    aliases: ['breakpoint', 'media query breakpoints'],
    categories: ['CSS', 'Performance'],
    short: 'Viewport widths where a responsive layout changes structure.',
    blocks: [
      { t: 'p', v: '<strong>Breakpoints</strong> are the viewport (or container) widths at which a responsive layout changes — where a media query kicks in to reflow columns, resize type, or reveal navigation. They are the hinge points that turn a fluid design into a set of deliberate layouts.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A media query like <code>@media (min-width: 768px)</code> applies its rules only above that width. The modern guidance is to choose breakpoints where <em>your content</em> starts to break — a line gets too long, a grid looks cramped — rather than chasing specific device dimensions, which are a moving target. Container queries push this further by reacting to a component container width instead of the viewport.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Content-driven breakpoints, plus a container query for component-level reflow.', v: `/* Viewport breakpoints chosen where the content needs them */
.cols { columns: 1; }
@media (min-width: 600px) { .cols { columns: 2; } }
@media (min-width: 960px) { .cols { columns: 3; } }

/* Container query: react to the component box, not the page */
.card-list { container-type: inline-size; }
@container (min-width: 400px) {
  .card { display: grid; grid-template-columns: 100px 1fr; }
}` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Switching a layout from one to multiple columns as width allows.',
        'Collapsing a horizontal nav into a menu below a chosen width.',
        'Adjusting type scale and spacing at structural thresholds.',
        'Using container queries so a component adapts wherever it is placed.',
      ] },
      { t: 'warn', v: 'Hard-coding breakpoints to yesterday device sizes (320, 768, 1024) ages badly as new devices fill every gap. Prefer a few content-driven breakpoints, and lean on intrinsic techniques — <code>auto-fit</code> grids, <code>clamp()</code>, container queries — that adapt continuously and need fewer hard thresholds in the first place.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['responsive-design', 'mobile-first', 'fluid-typography'],
  },
  {
    term: 'Fluid typography',
    slug: 'fluid-typography',
    aliases: ['fluid type', 'responsive type', 'clamp typography'],
    categories: ['CSS', 'Accessibility', 'Performance'],
    short: 'Type that scales smoothly with viewport size using clamp().',
    blocks: [
      { t: 'p', v: '<strong>Fluid typography</strong> is sizing text so it scales smoothly between a minimum and maximum across viewport widths, instead of jumping in steps at each breakpoint. The modern tool is the CSS <code>clamp()</code> function, which expresses a lower bound, a viewport-relative preferred value, and an upper bound in one declaration.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: '<code>clamp(min, preferred, max)</code> returns the preferred value, but never below <code>min</code> or above <code>max</code>. Mixing a fixed unit with a viewport unit in the preferred term — for example <code>1rem + 2vw</code> — makes the text grow with the viewport while the clamp keeps it readable at the extremes. The result scales continuously with no media queries.' },
      { t: 'h', v: 'Example' },
      { t: 'cssdemo', caption: 'Resize the preview width: the heading scales smoothly within its bounds.', css: `.fluid-heading {
  font-size: clamp(1.5rem, 1rem + 4vw, 3rem);
  line-height: 1.1;
  color: #e2e8f0;
  margin: 0;
}
.box { background: #0f172a; padding: 20px; border-radius: 8px; }`, html: `<div class="box">
  <h2 class="fluid-heading">Fluid heading scales with width</h2>
</div>` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Headings that scale smoothly from phone to desktop without breakpoint jumps.',
        'Fluid spacing and gaps using <code>clamp()</code> the same way as type.',
        'A type scale that stays proportional across the whole viewport range.',
        'Reducing the number of media queries needed for typographic adjustments.',
      ] },
      { t: 'warn', v: 'A purely viewport-based size like <code>font-size: 4vw</code> defeats user zoom and accessibility — at very small viewports text becomes unreadable, and it ignores the user font preference. Always anchor the preferred term with a <code>rem</code>-based component (<code>1rem + 2vw</code>) and set sane <code>min</code>/<code>max</code> bounds so text stays legible and zoomable.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['responsive-design', 'breakpoints', 'mobile-first'],
  },
  {
    term: 'Feature detection',
    slug: 'feature-detection',
    aliases: ['feature detect', 'capability detection'],
    categories: ['JavaScript', 'Web Platform', 'CSS'],
    short: 'Testing whether a capability exists before relying on it.',
    blocks: [
      { t: 'p', v: '<strong>Feature detection</strong> is checking whether a browser actually supports a capability before using it, then branching to a fallback when it does not. It is the reliable alternative to <em>user-agent sniffing</em> — inferring support from the browser identity string, which is brittle, spoofable, and perpetually out of date.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'In JavaScript you test for the thing itself: does the property or method exist on the relevant object? In CSS you use the <code>@supports</code> at-rule (or the <code>CSS.supports()</code> method) to apply rules only when a property/value pair is understood. Either way you ask "is this here?" rather than "which browser is this?", which keeps working as browsers evolve.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Test for the capability itself, in both JS and CSS.', v: `// JavaScript: does the API exist?
if ("IntersectionObserver" in window) {
  observeWithIO();
} else {
  fallbackScrollHandler(); // older path
}

// Checking a method on a prototype
if (typeof navigator.share === "function") {
  showNativeShareButton();
}

// CSS, via the DOM
if (CSS.supports("display", "grid")) {
  document.documentElement.classList.add("has-grid");
}` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Guarding a newer Web API behind an existence check, with a fallback.',
        'Applying CSS only where supported via <code>@supports</code>.',
        'Underpinning both progressive enhancement and graceful degradation.',
        'Loading a polyfill only when the native feature is genuinely absent.',
      ] },
      { t: 'warn', v: 'Detect the feature, never the browser. User-agent sniffing breaks the moment a new browser version or device ships, and a present-but-buggy API can still pass a crude existence check — when behavior matters, test the actual behavior (a tiny functional probe), not just that the symbol exists.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['progressive-enhancement', 'graceful-degradation', 'progressive-web-app'],
  },
  {
    term: 'Progressive Web App',
    slug: 'progressive-web-app',
    aliases: ['pwa', 'progressive web application'],
    categories: ['Web Platform', 'Performance', 'Network'],
    short: 'A web app that is installable, offline-capable, and app-like.',
    blocks: [
      { t: 'p', v: 'A <strong>Progressive Web App</strong> (PWA) is a website built with capabilities that make it behave like an installed app: it can be added to the home screen, launch in its own window, work offline, and receive push notifications — all from the same URL, using web standards rather than an app-store binary.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Two pieces are core. A <em>web app manifest</em> (a JSON file) declares the name, icons, theme color, and display mode so the browser can offer installation. A <em>service worker</em> — a script that runs separately from the page and intercepts network requests — provides caching and offline support. Served over HTTPS, these turn a normal site into an installable, resilient app.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A minimal manifest plus a service worker that serves a cache-first shell.', v: `// manifest.webmanifest
{
  "name": "My App",
  "start_url": "/",
  "display": "standalone",
  "theme_color": "#0f172a",
  "icons": [{ "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" }]
}

// service-worker.js — cache-first for the app shell
self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((hit) => hit || fetch(event.request))
  );
});` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Offline or flaky-network access via a cached app shell.',
        'Home-screen installation and a standalone, chrome-less window.',
        'Push notifications and background sync where supported.',
        'Reaching users without an app-store submission and review cycle.',
      ] },
      { t: 'warn', v: 'A service worker is powerful enough to be dangerous: a bad caching strategy can pin stale assets so users never see updates, and a buggy worker can take a whole site offline. Version your caches, clean up old ones on <code>activate</code>, and always require HTTPS — service workers are disabled on insecure origins for exactly this reason.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['feature-detection', 'progressive-enhancement', 'graceful-degradation'],
  },
];
