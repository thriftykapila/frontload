// Senior-level architecture/tooling trade-off debates. The learner picks a
// position and argues it, then reveals a balanced breakdown plus what a
// hiring manager is actually listening for.

export const tradeoffs = [
  {
    id: 'zustand-redux',
    title: 'Zustand vs Redux Toolkit',
    domain: 'React',
    prompt: 'A growing React app needs shared client state across many features. The team is debating Zustand vs Redux Toolkit. Which do you argue for, and why?',
    options: [
      {
        id: 'zustand', label: 'Zustand',
        strengths: ['Tiny API and bundle; minimal boilerplate', 'No provider/wrapping required; hooks-first', 'Selectors avoid unnecessary re-renders out of the box'],
        weaknesses: ['Fewer guard rails — easy to create ad-hoc, untracked stores', 'Less standardized middleware/devtools ecosystem', 'Time-travel and strict action logs are not first-class'],
        pickWhen: 'Small-to-mid apps, teams that value velocity, or local/feature stores.',
      },
      {
        id: 'redux', label: 'Redux Toolkit',
        strengths: ['Explicit, traceable actions; excellent devtools & time-travel', 'Mature middleware (RTK Query, sagas) and conventions', 'Scales well across large teams with shared patterns'],
        weaknesses: ['More boilerplate and concepts even with RTK', 'Heavier; provider + store wiring', 'Overkill for simple shared state'],
        pickWhen: 'Large teams/codebases, complex flows, strong auditability/devtools needs.',
      },
    ],
    expects: [
      'Separates SERVER cache (React Query/RTK Query) from client/UI state — the most common senior insight',
      'Ties the choice to team size, traceability needs, and complexity, not personal preference',
      'Mentions re-render control (selectors) and devtools/middleware needs explicitly',
      'Acknowledges you can start small and adopt structure as it grows',
    ],
    seniorTake: 'The strongest answer reframes the question: most "state" is really server cache and belongs in a data-fetching layer. For the genuinely-client state that remains, Zustand wins on velocity for most teams, while Redux Toolkit earns its weight when you need auditability, shared conventions across many engineers, or rich devtools. Lead with the decision criteria, not the library.',
  },
  {
    id: 'csr-ssr-ssg',
    title: 'CSR vs SSR vs SSG',
    domain: 'System Design',
    prompt: 'You are choosing a rendering strategy for a new product. Argue for CSR, SSR, or SSG (or a blend) and justify it.',
    options: [
      {
        id: 'csr', label: 'CSR (client-side)',
        strengths: ['Simple hosting (static + API); cheap to scale', 'Rich app-like interactivity after load', 'Clear client/server separation'],
        weaknesses: ['Slow first paint / poor LCP on weak devices', 'Weaker SEO without extra work', 'Large JS shipped before anything renders'],
        pickWhen: 'Authenticated dashboards / internal tools where SEO and first paint matter less.',
      },
      {
        id: 'ssr', label: 'SSR (server-rendered)',
        strengths: ['Fast first contentful paint; good SEO', 'Personalized, always-fresh HTML', 'Works for dynamic, per-request content'],
        weaknesses: ['Server cost & complexity; needs caching', 'TTFB sensitive to backend latency', 'Hydration cost & mismatches'],
        pickWhen: 'Content that is dynamic AND must be fast/SEO-friendly (e-commerce, news).',
      },
      {
        id: 'ssg', label: 'SSG (static generation)',
        strengths: ['Fastest possible delivery from a CDN', 'Cheap, scalable, secure (no per-request server)', 'Great SEO'],
        weaknesses: ['Build-time data only; stale without ISR/revalidation', 'Long builds for huge sites', 'Not for per-user content'],
        pickWhen: 'Mostly-static content: docs, marketing, blogs (add ISR for freshness).',
      },
    ],
    expects: [
      'Treats it per-route, not whole-app — different pages want different strategies',
      'Names the axes: data freshness, personalization, SEO, TTFB/LCP, and cost',
      'Mentions modern blends: ISR, streaming SSR, and React Server Components',
      'Connects hydration cost to interactivity (INP) trade-offs',
    ],
    seniorTake: 'Seniors refuse the false trichotomy: pick per route. Static-generate the marketing and docs, server-render dynamic SEO pages (with caching/streaming), and client-render the authenticated app shell. The real skill is mapping each route to the right point on the freshness/personalization/cost curve, and knowing ISR and RSC blur the lines.',
  },
  {
    id: 'react-query-swr',
    title: 'React Query vs SWR',
    domain: 'React',
    prompt: 'You need a server-cache / data-fetching layer for a React app. Argue for React Query (TanStack Query) or SWR.',
    options: [
      {
        id: 'rq', label: 'React Query (TanStack)',
        strengths: ['Powerful mutations, invalidation, and cache control', 'Devtools; pagination/infinite queries built in', 'Framework-agnostic core, large ecosystem'],
        weaknesses: ['Larger API surface and bundle', 'More concepts to learn', 'Can be overkill for simple GET-only apps'],
        pickWhen: 'Apps with real write flows, optimistic updates, and complex caching.',
      },
      {
        id: 'swr', label: 'SWR',
        strengths: ['Tiny, focused API; fast to adopt', 'Excellent stale-while-revalidate defaults', 'Great for read-heavy UIs'],
        weaknesses: ['Mutations/invalidation less batteries-included', 'Smaller feature set for complex flows', 'Fewer built-in tools for pagination patterns'],
        pickWhen: 'Read-mostly apps, simpler caching needs, minimal footprint.',
      },
    ],
    expects: [
      'Frames BOTH as server-cache libraries, not "state management" — the key distinction',
      'Brings up cache invalidation, dedupe, and stale-while-revalidate by name',
      'Weighs mutation/optimistic-update needs against bundle/simplicity',
      'Notes both remove a whole class of useEffect-fetch bugs (races, loading/error states)',
    ],
    seniorTake: 'Either is a great answer if you first establish that this is a server-cache concern, distinct from client state. React Query is the safer default once you have non-trivial mutations and invalidation; SWR shines when the app is read-heavy and you want the smallest, simplest surface. The anti-pattern to call out: hand-rolled useEffect fetching with its race conditions.',
  },
  {
    id: 'rest-graphql',
    title: 'REST vs GraphQL',
    domain: 'System Design',
    prompt: 'The frontend needs an API contract for a data-rich product with many clients. Argue for REST or GraphQL.',
    options: [
      {
        id: 'rest', label: 'REST',
        strengths: ['Simple, cacheable over HTTP (CDN, etags)', 'Ubiquitous tooling and understanding', 'Clear resource semantics & status codes'],
        weaknesses: ['Over/under-fetching; many round trips', 'Versioning churn', 'Multiple endpoints to assemble a view'],
        pickWhen: 'Resource-oriented APIs, heavy HTTP caching, simple or public APIs.',
      },
      {
        id: 'graphql', label: 'GraphQL',
        strengths: ['Clients fetch exactly what they need in one request', 'Strong typed schema; great for many varied clients', 'Schema evolution without versioned endpoints'],
        weaknesses: ['HTTP caching is harder (POST, single endpoint)', 'Server complexity; N+1 risks needing dataloaders', 'Easy to write expensive queries without guards'],
        pickWhen: 'Many clients with divergent data needs; deeply nested/related data.',
      },
    ],
    expects: [
      'Centers over/under-fetching and round-trips as the core motivation for GraphQL',
      'Raises caching: REST gets HTTP caching cheaply; GraphQL needs client/persisted-query strategies',
      'Mentions N+1, query cost limits, and schema/type benefits',
      'Notes the frontend impact: typed schema + codegen vs simple cacheable resources',
    ],
    seniorTake: 'Frame it around data shape and clients. GraphQL earns its complexity when many clients need different slices of deeply-related data and a typed schema pays off; REST stays compelling for resource-oriented, heavily-cacheable, or public APIs. Seniors mention the operational realities GraphQL adds — caching strategy, query-cost limits, N+1/dataloaders — rather than treating it as a free win.',
  },
  {
    id: 'monorepo-polyrepo',
    title: 'Monorepo vs Polyrepo',
    domain: 'System Design',
    prompt: 'An org with several frontend apps and shared libraries is choosing a repository strategy. Argue for a monorepo or polyrepo.',
    options: [
      {
        id: 'mono', label: 'Monorepo',
        strengths: ['Atomic cross-project changes; one source of truth', 'Easy code sharing & consistent tooling/versions', 'Refactors and dependency upgrades land everywhere at once'],
        weaknesses: ['Needs strong tooling (Nx/Turborepo) to stay fast', 'CI must be smart (affected-only) or it crawls', 'Coarser access control; larger clone/checkout'],
        pickWhen: 'Tightly-coupled apps + shared libs, one platform team, shared standards.',
      },
      {
        id: 'poly', label: 'Polyrepo',
        strengths: ['Clear ownership boundaries & access control', 'Independent release cadence per repo', 'Smaller, simpler individual CI'],
        weaknesses: ['Cross-repo changes are painful & non-atomic', 'Version drift across shared packages', 'Duplicated tooling/config'],
        pickWhen: 'Loosely-coupled teams/products with independent lifecycles.',
      },
    ],
    expects: [
      'Ties the choice to org structure and coupling (Conway\u2019s Law), not just tech',
      'Names the tooling tax of monorepos: affected-graph CI, caching, Nx/Turborepo',
      'Raises versioning/release cadence and code-sharing trade-offs',
      'Mentions access control and ownership boundaries',
    ],
    seniorTake: 'The honest answer is "it depends on coupling and org shape." Monorepos win when apps share a lot and you can invest in build tooling (affected-only CI, remote caching); polyrepos win for independent teams with separate release cycles. The mature signal is acknowledging the tooling investment a monorepo demands to not become slow.',
  },
  {
    id: 'context-redux',
    title: 'React Context vs a state library',
    domain: 'React',
    prompt: 'A teammate proposes putting all global state in React Context. Argue for Context, or for reaching for a dedicated state library.',
    options: [
      {
        id: 'context', label: 'Plain Context',
        strengths: ['Built in; zero dependencies', 'Perfect for low-frequency, truly-global values (theme, auth, locale)', 'Simple mental model'],
        weaknesses: ['Any context value change re-renders ALL consumers', 'No selectors; easy to cause render storms', 'Awkward for frequently-updated state'],
        pickWhen: 'Static or rarely-changing global values; small trees.',
      },
      {
        id: 'lib', label: 'State library (Zustand/Redux/Jotai)',
        strengths: ['Selector-based subscriptions avoid over-rendering', 'Devtools, middleware, persistence', 'Scales to frequent updates'],
        weaknesses: ['Extra dependency & concepts', 'Can be overkill for a theme toggle', 'Another thing to learn/standardize'],
        pickWhen: 'Frequently-updated or large shared state with performance needs.',
      },
    ],
    expects: [
      'Knows Context is a dependency-injection tool, not a performance-optimized store',
      'Explains the "every consumer re-renders" pitfall and how libraries use selectors',
      'Matches update frequency to the tool (theme → Context; cart/live data → library)',
      'Avoids dogma — both are right in their lane',
    ],
    seniorTake: 'Context is for dependency injection of stable values, not a high-frequency store — its lack of selectors means every consumer re-renders on any change. Use it for theme/auth/locale; reach for a selector-based library when state changes often or the tree is large. Naming that distinction is the senior signal.',
  },
  {
    id: 'cssmod-cssinjs',
    title: 'CSS Modules vs CSS-in-JS',
    domain: 'Rendering & CSS',
    prompt: 'A design-system team debates CSS Modules (or utility CSS) vs runtime CSS-in-JS. Argue a side.',
    options: [
      {
        id: 'modules', label: 'CSS Modules / utility / zero-runtime',
        strengths: ['No runtime cost; styles extracted at build time', 'SSR-friendly, smaller JS bundle', 'Great caching of static CSS'],
        weaknesses: ['Dynamic, prop-driven styles are clunkier', 'Theming needs CSS variables/conventions', 'Less colocation of logic + styles'],
        pickWhen: 'Performance/SSR-sensitive apps and design systems.',
      },
      {
        id: 'cssinjs', label: 'Runtime CSS-in-JS',
        strengths: ['Styles colocated with components; dynamic by props', 'Powerful theming APIs', 'Scoped by construction'],
        weaknesses: ['Runtime serialization cost; larger JS', 'SSR setup complexity; hydration overhead', 'Can hurt INP/TTI on heavy pages'],
        pickWhen: 'Highly dynamic, prop-driven styling where DX outweighs runtime cost.',
      },
    ],
    expects: [
      'Raises the runtime cost of CSS-in-JS and its SSR/hydration implications',
      'Notes CSS variables make theming possible without a runtime',
      'Mentions the industry shift toward zero-runtime (extracted) solutions for perf',
      'Weighs DX/colocation against bundle and INP',
    ],
    seniorTake: 'The trend at scale is toward zero-runtime/extracted CSS (CSS Modules, utility CSS, compiled CSS-in-JS) because runtime style serialization shows up in INP/TTI and complicates SSR. Runtime CSS-in-JS still wins for highly dynamic, prop-driven styling where developer ergonomics matter more than a few ms. CSS variables cover most theming without any runtime.',
  },
];
