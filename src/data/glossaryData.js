// Data-fetching, routing, and forms glossary — React-centric terms for senior
// frontend interview prep. Each entry is its own indexable page: a short
// one-line definition (used in the index list and as the SEO meta description),
// a body of authored blocks, optional deep-links into the practice drills, and a
// few related-term cross-links. All prose is original and cross-checked against
// the documented behaviour of the relevant libraries and the web platform; no
// text is reproduced from any source.
//
// Block vocab (shared with glossaryCore.js):
//   { t:'p'|'h'|'ul'|'ol'|'note'|'warn', v }   prose ('p'/list items may carry authored inline HTML; escape a bare < as &lt;)
//   { t:'code', v, caption? }                   static, highlighted code
//
// Entry shape:
//   { term, slug, aliases?, categories[1..3], short, blocks[], practice[0..3], see[3..5] }

export const glossaryData = [
  {
    term: 'TanStack Query',
    slug: 'tanstack-query',
    aliases: ['react-query', 'react query'],
    categories: ['React', 'Network', 'Patterns'],
    short: 'A library that manages server state — fetching, caching, and syncing.',
    blocks: [
      { t: 'p', v: '<strong>TanStack Query</strong> (formerly React Query) is a library for managing <em>server state</em>: data that lives on a remote server and is fetched asynchronously. Rather than storing responses in a client state container by hand, you declare a query keyed by its inputs and the library handles caching, background refetching, deduplication, and invalidation for you.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Every query is identified by a serialisable <em>query key</em> and backed by a fetcher function. The first time a component mounts a query, the library calls the fetcher and stores the result in an in-memory cache under that key. Other components asking for the same key read the cached value instead of fetching again. Cached data is marked <em>stale</em> after a configurable interval, after which the library quietly refetches in the background while still showing the last value, so the UI never goes blank.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A query keyed by its inputs; the hook returns status flags and data.', v: `import { useQuery } from '@tanstack/react-query';

function UserProfile({ id }) {
  const { data, isPending, isError, error } = useQuery({
    queryKey: ['user', id],
    queryFn: () => fetch('/api/users/' + id).then((r) => r.json()),
    staleTime: 30000,
  });

  if (isPending) return 'Loading...';
  if (isError) return 'Error: ' + error.message;
  return data.name;
}` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Read-heavy data that several components share — a user, a settings object, a list.',
        'Lists that need background refresh without a spinner on every navigation.',
        'Paginated and infinite feeds, where the cache keeps previous pages around.',
        'Coordinating optimistic updates and invalidation after a mutation.',
      ] },
      { t: 'warn', v: 'TanStack Query is for <em>server</em> state, not client state. Do not push purely local UI state (a modal open flag, a form draft) through it — that belongs in <code>useState</code> or a client store. Mixing the two muddies the cache and gives you stale, hard-to-reason-about UI state keyed as if it came from a server.' },
    ],
    practice: [
      { mode: 'reactq', label: 'React interview questions' },
      { mode: 'quiz', label: 'MCQ quiz' },
    ],
    see: ['swr', 'cache-invalidation', 'stale-while-revalidate', 'request-deduplication', 'infinite-scroll'],
  },
  {
    term: 'SWR',
    slug: 'swr',
    aliases: ['useSWR', 'vercel swr'],
    categories: ['React', 'Network', 'Patterns'],
    short: 'A small React hook for data fetching built on stale-while-revalidate.',
    blocks: [
      { t: 'p', v: '<strong>SWR</strong> is a lightweight React data-fetching library from Vercel, named after the <em>stale-while-revalidate</em> caching strategy it implements. You call <code>useSWR(key, fetcher)</code> and it returns cached data immediately while revalidating in the background, so screens render instantly from cache and then update to fresh data.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A query is identified by a <em>key</em> — usually the request URL string. SWR keeps a global cache keyed by that string. When a component requests a key, SWR returns whatever it has cached (possibly nothing on first load) and kicks off the fetcher to get fresh data. It also revalidates automatically on events: window focus, network reconnect, and an optional polling interval. Requests for the same key are deduplicated within a short window so duplicate mounts share one network call.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'useSWR returns data and error; the cache is keyed by the string key.', v: `import useSWR from 'swr';

const fetcher = (url) => fetch(url).then((r) => r.json());

function Profile({ id }) {
  const { data, error, isLoading } = useSWR('/api/users/' + id, fetcher);

  if (isLoading) return 'Loading...';
  if (error) return 'Failed to load';
  return data.name;
}` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Dashboards and read views where instant-from-cache rendering matters.',
        'Data that benefits from auto-refresh on focus or reconnect.',
        'Lightweight apps that want caching without a larger client-state setup.',
        'Polling endpoints with <code>refreshInterval</code> for near-real-time views.',
      ] },
      { t: 'warn', v: 'A <code>null</code> or falsy key tells SWR to <em>skip</em> the request — handy for conditional fetching, but a silent footgun if you compute a key that is accidentally falsy and then wonder why no request fires. Pass a function key (<code>() =&gt; deps &amp;&amp; url</code>) so dependency errors throw instead of silently disabling the fetch.' },
    ],
    practice: [
      { mode: 'reactq', label: 'React interview questions' },
      { mode: 'quiz', label: 'MCQ quiz' },
    ],
    see: ['tanstack-query', 'stale-while-revalidate', 'cache-invalidation', 'request-deduplication'],
  },
  {
    term: 'Apollo Client',
    slug: 'apollo-client',
    aliases: ['apollo', 'apollo graphql'],
    categories: ['React', 'Network', 'Patterns'],
    short: 'A GraphQL client with a normalized cache for React applications.',
    blocks: [
      { t: 'p', v: '<strong>Apollo Client</strong> is a state-management and data-fetching library for GraphQL. It sends queries and mutations to a GraphQL endpoint and stores the results in a <em>normalized</em> cache, so the same entity referenced from different queries is stored once and updated everywhere it appears.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Apollo parses each GraphQL response and splits it into individual objects keyed by their type and id (for example <code>User:1</code>). This is <em>normalization</em>: instead of caching whole query results as opaque blobs, it stores a flat map of entities and rebuilds query shapes from it. When a mutation returns an updated entity, every query that references that entity sees the new value automatically — no manual cache surgery for the common case.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'useQuery runs a GraphQL document and reads from the normalized cache.', v: `import { useQuery, gql } from '@apollo/client';

const GET_USER = gql(['query GetUser($id: ID!) { user(id: $id) { id name } }']);

function User({ id }) {
  const { data, loading, error } = useQuery(GET_USER, { variables: { id } });

  if (loading) return 'Loading...';
  if (error) return 'Error';
  return data.user.name;
}` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Apps with a GraphQL backend that want automatic cache consistency across views.',
        'UIs where many components read overlapping slices of the same entities.',
        'Coordinating mutations with cache updates and optimistic responses.',
        'Combining server data with local-only fields via reactive variables.',
      ] },
      { t: 'warn', v: 'Normalization only works when objects carry a stable identity. If a type has no <code>id</code> (or you forget to request it), Apollo cannot key the entity and falls back to caching it under its parent — so updates from one query will not propagate to another. Always select the id field, or configure a custom <code>keyFields</code>, for any type you expect to share across queries.' },
    ],
    practice: [
      { mode: 'reactq', label: 'React interview questions' },
    ],
    see: ['graphql-mutations', 'graphql-subscriptions', 'cache-invalidation', 'tanstack-query'],
  },
  {
    term: 'GraphQL mutations',
    slug: 'graphql-mutations',
    aliases: ['mutation', 'graphql mutation'],
    categories: ['Network', 'Patterns'],
    short: 'GraphQL operations that write data and return the updated result.',
    blocks: [
      { t: 'p', v: 'A <strong>GraphQL mutation</strong> is the operation type used to <em>change</em> server data — create, update, or delete. Like a query it is a single typed operation against the schema, but it is declared with the <code>mutation</code> keyword and, by convention, expresses a side effect. Crucially, a mutation returns a selection set just like a query, so the same round trip that writes can also read back the new state.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'You define mutation fields in the schema with arguments (often a single <em>input</em> object) and a return type. The client sends the mutation document with variables; the server runs the resolver, performs the write, and returns the selected fields of the result. Unlike queries, multiple top-level mutation fields in one document execute <em>serially</em>, in the order written — so dependent writes are predictable.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A mutation takes an input and returns the fields you want back.', v: `import { useMutation, gql } from '@apollo/client';

const ADD_TODO = gql([
  'mutation AddTodo($text: String!) { addTodo(text: $text) { id text done } }'
]);

function AddTodo() {
  const [addTodo, { loading }] = useMutation(ADD_TODO);
  return (
    <button onClick={() => addTodo({ variables: { text: 'Ship it' } })} disabled={loading}>
      Add
    </button>
  );
}` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Creating, updating, and deleting records from a form submission.',
        'Returning the mutated entity so the client cache updates without a refetch.',
        'Optimistic UI — render the expected result instantly, reconcile on response.',
        'Batching a write and its dependent reads into one network round trip.',
      ] },
      { t: 'warn', v: 'A mutation that does not return enough of the changed entity leaves the client cache inconsistent — the write succeeded on the server but the UI still shows old data. Either select the updated fields (including the id) in the mutation response, or explicitly refetch or invalidate the affected queries afterward.' },
    ],
    practice: [
      { mode: 'quiz', label: 'MCQ quiz' },
    ],
    see: ['apollo-client', 'graphql-subscriptions', 'cache-invalidation', 'schema-validation'],
  },
  {
    term: 'GraphQL subscriptions',
    slug: 'graphql-subscriptions',
    aliases: ['subscription', 'graphql subscription'],
    categories: ['Network', 'Patterns'],
    short: 'GraphQL operations that stream live updates over a persistent connection.',
    blocks: [
      { t: 'p', v: 'A <strong>GraphQL subscription</strong> is the third operation type, alongside queries and mutations, used for <em>real-time</em> data. Where a query returns once, a subscription opens a long-lived connection and pushes a new result to the client every time a relevant server-side event occurs.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Subscriptions need a transport that supports server push — almost always a WebSocket, using a protocol such as graphql-ws. The client sends a subscription document; the server registers it against an event source (a pub/sub channel) and emits a payload shaped by the selection set whenever that event fires. The connection stays open until the client unsubscribes or it drops, at which point a robust client reconnects and resubscribes.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'useSubscription delivers a fresh payload on every server event.', v: `import { useSubscription, gql } from '@apollo/client';

const ON_MESSAGE = gql([
  'subscription OnMessage($room: ID!) { messageAdded(room: $room) { id body } }'
]);

function Chat({ room }) {
  const { data } = useSubscription(ON_MESSAGE, { variables: { room } });
  return data ? data.messageAdded.body : 'Waiting...';
}` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Chat and comment threads that update as others post.',
        'Live dashboards, prices, and presence indicators.',
        'Collaborative editing where many clients see each other’s changes.',
        'Notifications pushed from the server without polling.',
      ] },
      { t: 'warn', v: 'Subscriptions are expensive — each one pins an open connection and server-side state. Do not reach for a subscription when periodic polling or a query refetch would do; reserve them for genuinely low-latency, high-frequency updates, and always handle reconnection and resubscription, because a dropped socket silently stops delivering data.' },
    ],
    practice: [
      { mode: 'quiz', label: 'MCQ quiz' },
    ],
    see: ['graphql-mutations', 'apollo-client', 'websockets-react'],
  },
  {
    term: 'React Router',
    slug: 'react-router',
    aliases: ['react-router-dom', 'routing'],
    categories: ['React', 'Patterns'],
    short: 'The standard client-side routing library for React applications.',
    blocks: [
      { t: 'p', v: '<strong>React Router</strong> is the de facto routing library for React. It maps the browser URL to a tree of components, so navigating between views updates the page without a full reload. It synchronises your UI with the address bar — back/forward buttons, deep links, and bookmarks all work as users expect in a single-page app.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'You declare a set of <em>routes</em> that pair a URL path with the component to render. A router component subscribes to the History API and, on each navigation, matches the current location against your route definitions and renders the matching element. Because matching is hierarchical, a route can have child routes whose elements render inside the parent through an <code>Outlet</code>. Links use a <code>Link</code> component that intercepts the click and performs a client-side transition instead of a hard navigation.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A small route tree with a shared layout and an index route.', v: `import { createBrowserRouter, RouterProvider } from 'react-router-dom';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'users/:id', element: <User /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Multi-view single-page apps that need real URLs and browser navigation.',
        'Deep linking and shareable URLs that restore a specific view.',
        'Shared layouts (nav, sidebar) that persist across child route changes.',
        'Reading URL params and search params to drive what a page shows.',
      ] },
      { t: 'warn', v: 'Client-side routing changes the URL without a server request, so a deep link only works if the server is configured to serve your app shell for unknown paths. Without a catch-all rewrite, refreshing on <code>/users/42</code> hits the server, finds no such file, and returns a 404. Configure the host to fall back to <code>index.html</code>.' },
    ],
    practice: [
      { mode: 'reactq', label: 'React interview questions' },
    ],
    see: ['nested-routes', 'route-loaders', 'pagination'],
  },
  {
    term: 'Nested routes',
    slug: 'nested-routes',
    aliases: ['nested routing', 'outlet'],
    categories: ['React', 'Patterns'],
    short: 'Routes composed in a tree so child views render inside parent layouts.',
    blocks: [
      { t: 'p', v: '<strong>Nested routes</strong> let you build a route as a tree rather than a flat list. A parent route owns a layout — navigation, a sidebar, a shell — and its child routes render <em>inside</em> that layout. As the URL goes deeper, more specific child segments render without re-rendering the shared parent chrome.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A parent route renders a layout component that includes an <code>Outlet</code> — a placeholder marking where the matched child should appear. When the URL matches <code>/dashboard/settings</code>, React Router renders the dashboard layout and slots the settings element into its outlet. Each level matches a URL segment, so the rendered component tree mirrors the URL structure. An <em>index</em> route fills the outlet when the parent path matches exactly with nothing more specific.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'The layout renders shared chrome plus an Outlet for the active child.', v: `import { Outlet, Link } from 'react-router-dom';

function DashboardLayout() {
  return (
    <div>
      <nav>
        <Link to="overview">Overview</Link>
        <Link to="settings">Settings</Link>
      </nav>
      <Outlet />
    </div>
  );
}` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'A persistent layout (header, sidebar) that survives child navigation.',
        'Tabbed sections where each tab is its own URL under a shared parent.',
        'Master/detail views — a list route with a selected-item child route.',
        'Scoping data and access checks at a parent that all children inherit.',
      ] },
      { t: 'warn', v: 'Child route paths are relative to the parent, so a leading slash breaks nesting — <code>path: "/settings"</code> under a <code>/dashboard</code> parent matches <code>/settings</code>, not <code>/dashboard/settings</code>. Likewise a relative <code>Link to="settings"</code> appends to the current path, while <code>to="/settings"</code> is absolute. Mind the slash.' },
    ],
    practice: [
      { mode: 'reactq', label: 'React interview questions' },
    ],
    see: ['react-router', 'route-loaders', 'pagination'],
  },
  {
    term: 'Route loaders',
    slug: 'route-loaders',
    aliases: ['loader', 'data router', 'route data'],
    categories: ['React', 'Network', 'Patterns'],
    short: 'Functions that fetch a route’s data before its component renders.',
    blocks: [
      { t: 'p', v: 'A <strong>route loader</strong> is a function attached to a route that fetches the data that route needs <em>before</em> its component renders. Instead of rendering, then firing a fetch in an effect, then showing a spinner, the router runs the loader during the navigation and only commits the new view once the data is ready.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'When a navigation matches a route that has a loader, the router calls it with the request and the parsed URL params, and waits for the returned promise. The component then reads the resolved data with a hook such as <code>useLoaderData</code>. Because loaders for all matched routes run in parallel as the transition begins, this avoids the request <em>waterfall</em> you get when each nested component fetches its own data only after its parent has rendered.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'The loader fetches before render; the component reads the result.', v: `const route = {
  path: 'users/:id',
  loader: async ({ params }) => {
    const res = await fetch('/api/users/' + params.id);
    if (!res.ok) throw new Response('Not found', { status: 404 });
    return res.json();
  },
  element: <User />,
};

function User() {
  const user = useLoaderData();
  return user.name;
}` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Avoiding render-then-fetch waterfalls on navigation between pages.',
        'Guaranteeing a view has its data before it appears, no in-component spinner.',
        'Throwing a Response to route to an error or not-found boundary cleanly.',
        'Parallelising data loads across a nested route match.',
      ] },
      { t: 'warn', v: 'A loader runs on every navigation to that route and has no cache of its own, so naively it refetches each visit. Pair loaders with a caching layer (or the router’s revalidation controls) when the data is expensive, and keep loaders fast — a slow loader blocks the whole transition, leaving the user on the old page with no feedback unless you render pending UI.' },
    ],
    practice: [
      { mode: 'reactq', label: 'React interview questions' },
    ],
    see: ['react-router', 'nested-routes', 'stale-while-revalidate', 'cache-invalidation'],
  },
  {
    term: 'Infinite scroll',
    slug: 'infinite-scroll',
    aliases: ['infinite scrolling', 'endless scroll', 'load more'],
    categories: ['React', 'Performance', 'Patterns'],
    short: 'Load more content automatically as the user nears the end of a list.',
    blocks: [
      { t: 'p', v: '<strong>Infinite scroll</strong> loads additional content as the user approaches the bottom of a list, creating a continuous feed instead of discrete pages. Each time the user nears the end, the app fetches the next batch and appends it, so the list grows seamlessly without an explicit click.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'You detect when the user is near the end — historically with scroll-position math, today most cleanly with an <code>IntersectionObserver</code> watching a sentinel element placed after the last item. When that sentinel scrolls into view, you request the next page (by cursor or offset) and append the results. A guard flag prevents firing a second request while one is in flight, and a "has more" flag stops fetching once the server reports no further pages.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'An IntersectionObserver watching a sentinel triggers the next page.', v: `function useInfiniteScroll(loadMore) {
  const sentinel = useRef(null);
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const obs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) loadMore();
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, [loadMore]);
  return sentinel;
}` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Social feeds, image galleries, and search results browsed casually.',
        'Mobile experiences where tapping pagination controls is awkward.',
        'Content where there is no meaningful "page" the user wants to revisit.',
        'Pairing with a windowing/virtualization layer for very long lists.',
      ] },
      { t: 'warn', v: 'Infinite scroll harms discoverability and accessibility: the footer becomes unreachable, deep links to a position are hard, and the DOM grows unbounded until the page janks. Prefer pagination for content users need to find again or cite, and if you do use infinite scroll, virtualize the list and offer a real "load more" button as an accessible fallback.' },
    ],
    practice: [
      { mode: 'reactq', label: 'React interview questions' },
    ],
    see: ['pagination', 'tanstack-query', 'request-deduplication'],
  },
  {
    term: 'Pagination',
    slug: 'pagination',
    aliases: ['paging', 'cursor pagination', 'offset pagination'],
    categories: ['Network', 'Performance', 'Patterns'],
    short: 'Split a large dataset into discrete pages fetched on demand.',
    blocks: [
      { t: 'p', v: '<strong>Pagination</strong> serves a large collection in bounded chunks — pages — rather than all at once. The client requests one page, the server returns that slice plus enough metadata to fetch the next, and the user moves through the set with explicit controls. It keeps payloads small and lets users navigate to and cite a specific position.' },
      { t: 'h', v: 'Two strategies' },
      { t: 'p', v: 'Two approaches dominate. <em>Offset</em> pagination asks for "skip N, take M" (<code>?offset=40&amp;limit=20</code>) — simple, supports jumping to a page number, but slow on huge tables and prone to skipped or duplicated rows when items are inserted between requests. <em>Cursor</em> (keyset) pagination asks for "items after this opaque cursor" — it is stable under inserts and fast at any depth, but you cannot jump to an arbitrary page number, only step forward and back.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A cursor-based endpoint returns items plus the next cursor.', v: `async function fetchPage(cursor) {
  const url = cursor ? '/api/items?after=' + cursor : '/api/items';
  const res = await fetch(url);
  const { items, nextCursor } = await res.json();
  return { items, nextCursor };
}

// Step forward: pass the previous response's nextCursor to get the next page.` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Tables and search results where users jump to a specific page (offset).',
        'Large or fast-changing feeds where stability matters (cursor).',
        'Keeping response sizes bounded and predictable for the server.',
        'Letting users bookmark and share a precise position in a dataset.',
      ] },
      { t: 'warn', v: 'Offset pagination over a list that changes between requests double-counts and skips rows: insert one item at the top and "page 2" now repeats the last row of "page 1". For any feed where items are added or removed while a user browses, prefer cursor pagination, which anchors to a stable key rather than a shifting position.' },
    ],
    practice: [
      { mode: 'quiz', label: 'MCQ quiz' },
    ],
    see: ['infinite-scroll', 'tanstack-query', 'cache-invalidation'],
  },
  {
    term: 'Cache invalidation',
    slug: 'cache-invalidation',
    aliases: ['invalidation', 'invalidate cache'],
    categories: ['Network', 'Performance', 'Patterns'],
    short: 'Marking cached data stale or removing it so fresh data is fetched.',
    blocks: [
      { t: 'p', v: '<strong>Cache invalidation</strong> is the act of deciding when cached data is no longer trustworthy and must be refreshed or discarded. A cache speeds reads by serving stored copies, but those copies drift from the source over time; invalidation is the policy that keeps the cache honest without throwing away its benefits.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'There are two broad levers. <em>Time-based</em> invalidation marks an entry stale after a TTL elapses, so the next read triggers a refresh. <em>Event-based</em> invalidation discards or refetches entries in response to a known change — typically after a mutation, you invalidate the queries whose data that write affected. Client libraries expose this as invalidating by key: tell the cache which keys are now stale, and it refetches the active ones and drops the inactive ones.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'After a mutation succeeds, invalidate the affected query keys.', v: `import { useMutation, useQueryClient } from '@tanstack/react-query';

function useAddTodo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (text) => fetch('/api/todos', { method: 'POST', body: text }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['todos'] });
    },
  });
}` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Refetching a list after creating, editing, or deleting one of its items.',
        'Expiring cached data with a TTL so it cannot grow arbitrarily stale.',
        'Cache-busting static assets by versioning their URLs on deploy.',
        'Coordinating dependent data — invalidate a summary when a detail changes.',
      ] },
      { t: 'warn', v: 'Over-invalidation is as harmful as under-invalidation: invalidating a broad key prefix after every tiny change forces sweeping refetches and undoes the cache’s value, while invalidating too narrowly leaves stale data on screen. Invalidate exactly the keys a change actually touched — no more, no less.' },
    ],
    practice: [
      { mode: 'quiz', label: 'MCQ quiz' },
    ],
    see: ['stale-while-revalidate', 'tanstack-query', 'swr', 'request-deduplication'],
  },
  {
    term: 'stale-while-revalidate',
    slug: 'stale-while-revalidate',
    aliases: ['swr strategy', 'stale while revalidate'],
    categories: ['Network', 'Performance', 'Patterns'],
    short: 'Serve cached data instantly, then refresh it in the background.',
    blocks: [
      { t: 'p', v: '<strong>stale-while-revalidate</strong> is a caching strategy: when data is requested, return the cached copy immediately even if it is stale, and simultaneously fetch a fresh copy in the background to update the cache for next time. The user sees something instantly and the data converges to fresh without a blocking wait.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'An entry has a freshness window. Within it, the cache is served with no network call. Once it passes, the entry becomes <em>stale but usable</em>: the next request still returns the stale value right away, and that request also triggers a revalidation that replaces the entry. The strategy originates in the HTTP <code>Cache-Control</code> directive of the same name, and client libraries like SWR and TanStack Query implement the identical idea in JavaScript.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'An HTTP response that may be served stale for 60s while revalidating.', v: `// Server response header:
// Cache-Control: max-age=10, stale-while-revalidate=60
//
// 0-10s:   fresh, served from cache, no revalidation
// 10-70s:  stale, served from cache AND revalidated in the background
// 70s+:    too stale, the client must wait for a fresh fetch` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Read-heavy views where instant render beats guaranteed freshness.',
        'Data that changes slowly enough that a brief staleness is acceptable.',
        'Smoothing over navigation — show the last value, update quietly.',
        'CDN and edge caching of API responses with the HTTP directive.',
      ] },
      { t: 'warn', v: 'The whole point is that users sometimes see stale data, so it is wrong for anything that must be exact at the moment of display — account balances, inventory counts, security-sensitive state. For those, fetch fresh and block, or pair the stale render with a clear "updating" indicator so the user knows a number may still move.' },
    ],
    practice: [
      { mode: 'quiz', label: 'MCQ quiz' },
    ],
    see: ['swr', 'tanstack-query', 'cache-invalidation', 'request-deduplication'],
  },
  {
    term: 'Request deduplication',
    slug: 'request-deduplication',
    aliases: ['dedupe requests', 'request coalescing', 'in-flight dedup'],
    categories: ['Network', 'Performance', 'Patterns'],
    short: 'Collapse identical concurrent requests into a single network call.',
    blocks: [
      { t: 'p', v: '<strong>Request deduplication</strong> ensures that multiple identical requests fired around the same time share a single underlying network call. If three components mount and each asks for the same user, the data layer makes one request and hands its result to all three, rather than three duplicate fetches.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'The data layer keeps a map of <em>in-flight</em> promises keyed by request identity (the URL, or a query key). When a request comes in, it checks the map: if a matching promise is already pending, it returns that same promise instead of starting a new fetch; only a cache miss with no in-flight match actually hits the network. The entry is cleared when the promise settles. Libraries like SWR also apply a short time window in which repeat requests for a key are coalesced.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A minimal dedup wrapper: share the in-flight promise per key.', v: `const inflight = new Map();

function dedupedFetch(url) {
  if (inflight.has(url)) return inflight.get(url);
  const p = fetch(url)
    .then((r) => r.json())
    .finally(() => inflight.delete(url));
  inflight.set(url, p);
  return p;
}` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Many components independently requesting the same shared resource on mount.',
        'A burst of revalidations triggered by a single window-focus event.',
        'Preventing duplicate submissions from a double-clicked button.',
        'Reducing load on a backend when traffic spikes hit the same endpoint.',
      ] },
      { t: 'warn', v: 'Deduplication is only safe for requests that are genuinely identical and side-effect free — that is, idempotent reads. Never dedupe non-idempotent writes (a POST that creates a record) by key, or you will silently merge two distinct submissions into one. And be precise about the key: collapsing requests that differ in headers or auth can hand one user another’s data.' },
    ],
    practice: [
      { mode: 'quiz', label: 'MCQ quiz' },
    ],
    see: ['stale-while-revalidate', 'swr', 'tanstack-query', 'cache-invalidation'],
  },
  {
    term: 'React Hook Form',
    slug: 'react-hook-form',
    aliases: ['rhf', 'useForm'],
    categories: ['React', 'Performance', 'Patterns'],
    short: 'A form library that minimizes re-renders by using uncontrolled inputs.',
    blocks: [
      { t: 'p', v: '<strong>React Hook Form</strong> is a form library built around <em>uncontrolled</em> inputs and a single <code>useForm</code> hook. Rather than storing each field’s value in React state and re-rendering on every keystroke, it registers inputs with refs and reads their values when it needs them — which keeps a large form fast.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'You call <code>register</code> on each input, which wires up a ref and the necessary event handlers. The library tracks values, touched/dirty state, and errors internally without forcing a render on every change. It only re-renders the components that actually subscribe to a given piece of state — so typing in one field does not re-render the whole form. Validation runs on a configurable trigger and populates an <code>errors</code> object you read where you display messages.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'register wires inputs to refs; handleSubmit gathers values.', v: `import { useForm } from 'react-hook-form';

function SignupForm() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const onSubmit = (data) => console.log(data);

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register('email', { required: true })} />
      {errors.email && <span>Email is required</span>}
      <button type="submit">Sign up</button>
    </form>
  );
}` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Large or performance-sensitive forms where per-keystroke renders hurt.',
        'Integrating a schema validator (Zod, Yup) via a resolver.',
        'Wiring up controlled third-party inputs with the <code>Controller</code> component.',
        'Forms that need rich state — dirty, touched, isSubmitting — with little code.',
      ] },
      { t: 'warn', v: 'Because inputs are uncontrolled by default, custom or third-party components that do not forward a ref (many UI-kit selects, date pickers) will not register correctly — you must wrap them in <code>Controller</code> to bridge them into controlled state. Forgetting this is the most common reason a field’s value silently never reaches the submit handler.' },
    ],
    practice: [
      { mode: 'reactq', label: 'React interview questions' },
    ],
    see: ['formik', 'controlled-form-state', 'schema-validation', 'zod'],
  },
  {
    term: 'Formik',
    slug: 'formik',
    aliases: ['formik forms'],
    categories: ['React', 'Patterns'],
    short: 'A React form library built around controlled state and a central store.',
    blocks: [
      { t: 'p', v: '<strong>Formik</strong> is a React form library that manages form state — values, errors, touched, submission — in a central store and exposes it through a hook or render-prop components. It leans on <em>controlled</em> inputs, where each field’s value lives in Formik state and flows back down as a prop.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'You give Formik an <code>initialValues</code> object and a submit handler. It tracks the live values, which fields have been touched, and validation errors, and provides <code>handleChange</code>/<code>handleBlur</code> handlers to wire to inputs. Because state is controlled, the form (or subtree) re-renders as values change. Validation can be a function or a schema (commonly Yup), run on change, blur, or submit.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'useFormik centralizes values, handlers, and submission.', v: `import { useFormik } from 'formik';

function LoginForm() {
  const formik = useFormik({
    initialValues: { email: '' },
    onSubmit: (values) => console.log(values),
  });

  return (
    <form onSubmit={formik.handleSubmit}>
      <input name="email" value={formik.values.email} onChange={formik.handleChange} />
      <button type="submit">Log in</button>
    </form>
  );
}` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Small to medium forms where the controlled model is easy to reason about.',
        'Teams already invested in Formik and Yup who want explicit state.',
        'Multi-step wizards where reading live values across steps is convenient.',
        'Cases where you want form state visible and inspectable as plain props.',
      ] },
      { t: 'warn', v: 'Because Formik is controlled, every keystroke updates state and re-renders, which can become a performance problem on large forms with many fields — the cost that uncontrolled libraries like React Hook Form were designed to avoid. For big forms, isolate fields into memoized components or reach for an uncontrolled approach.' },
    ],
    practice: [
      { mode: 'reactq', label: 'React interview questions' },
    ],
    see: ['react-hook-form', 'controlled-form-state', 'schema-validation'],
  },
  {
    term: 'Schema validation',
    slug: 'schema-validation',
    aliases: ['validation schema', 'data validation'],
    categories: ['JavaScript', 'Patterns', 'TypeScript'],
    short: 'Validate data against a declared shape before trusting or using it.',
    blocks: [
      { t: 'p', v: '<strong>Schema validation</strong> is checking that a piece of data matches a declared shape — the right fields, types, and constraints — before your code relies on it. Instead of scattering manual <code>if</code> checks, you define the expected structure once as a schema and validate inputs against it at the boundaries of your system.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A schema is a declarative description: this field is a string of at least 8 characters, that one is an optional number, this object has exactly these keys. A validation library walks the data against the schema and either returns it (often coerced and typed) or reports structured errors pointing at the offending fields. Run validation wherever untrusted data enters — form submissions, API responses, URL params, environment variables.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A schema declares the shape; parse returns typed data or throws.', v: `import { z } from 'zod';

const SignupSchema = z.object({
  email: z.string().email(),
  age: z.number().int().min(18),
});

const result = SignupSchema.safeParse(formData);
if (!result.success) {
  console.log(result.error.issues); // structured, field-level errors
}` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Validating form input on the client before submission.',
        'Guarding API responses so an unexpected payload fails loudly, not silently.',
        'Validating environment variables and config at startup.',
        'Deriving static types from a runtime schema to keep both in sync.',
      ] },
      { t: 'warn', v: 'Client-side schema validation is for user experience, not security — anyone can bypass it and call your API directly. Always re-validate the same data on the server. Treat the client schema as a courtesy that catches honest mistakes early, and the server schema as the real gatekeeper that protects your data.' },
    ],
    practice: [
      { mode: 'quiz', label: 'MCQ quiz' },
    ],
    see: ['zod', 'react-hook-form', 'formik', 'controlled-form-state'],
  },
  {
    term: 'Zod',
    slug: 'zod',
    aliases: ['zod schema'],
    categories: ['TypeScript', 'JavaScript', 'Patterns'],
    short: 'A TypeScript-first schema library that validates and infers types.',
    blocks: [
      { t: 'p', v: '<strong>Zod</strong> is a TypeScript-first schema declaration and validation library. You describe data with a fluent schema builder, and Zod gives you both a runtime validator and a <em>static type</em> inferred from that same schema — so your compile-time types and runtime checks can never drift apart.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'You compose schemas from primitives (<code>z.string()</code>, <code>z.number()</code>) and combinators (<code>z.object</code>, <code>z.array</code>, <code>z.union</code>), chaining refinements like <code>.min()</code> or <code>.email()</code>. Calling <code>.parse(data)</code> validates and returns the typed value or throws a detailed error; <code>.safeParse(data)</code> returns a result object instead of throwing. The matching TypeScript type comes for free via <code>z.infer&lt;typeof Schema&gt;</code> — one source of truth for shape and type.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'One schema yields both runtime validation and a static type.', v: `import { z } from 'zod';

const User = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  email: z.string().email(),
});

type User = z.infer<typeof User>; // { id: string; name: string; email: string }

const parsed = User.parse(await res.json()); // validated AND typed` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Validating and typing API responses in one step.',
        'Form validation via a resolver in React Hook Form.',
        'Parsing environment variables and config into a typed object.',
        'Sharing one schema between client and server for end-to-end safety.',
      ] },
      { t: 'warn', v: 'A static TypeScript type is erased at runtime and asserts nothing about real data — an <code>as User</code> cast on a JSON response is a lie if the payload is wrong. Zod’s value is that it checks at runtime <em>and</em> derives the type, so reaching for a raw cast to silence the compiler throws away the very guarantee Zod exists to provide.' },
    ],
    practice: [
      { mode: 'quiz', label: 'MCQ quiz' },
    ],
    see: ['schema-validation', 'react-hook-form', 'formik'],
  },
  {
    term: 'Controlled form state',
    slug: 'controlled-form-state',
    aliases: ['controlled inputs', 'controlled components', 'uncontrolled inputs'],
    categories: ['React', 'Patterns'],
    short: 'Inputs whose value is driven by React state rather than the DOM.',
    blocks: [
      { t: 'p', v: 'A <strong>controlled</strong> input is one whose displayed value is supplied by React state: you pass <code>value</code> and an <code>onChange</code> handler, so the DOM never holds its own truth — React does. Its opposite is an <em>uncontrolled</em> input, which keeps its value in the DOM and is read on demand via a ref.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'In the controlled pattern, the input renders whatever <code>value</code> you give it. On each keystroke its <code>onChange</code> fires, you update state, and the re-render feeds the new value back in. The state is the single source of truth, which makes the value easy to read, transform, validate, or reset programmatically. An uncontrolled input instead lets the browser manage the value; you set an initial <code>defaultValue</code> and pull the current value from a ref when you need it.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Controlled: state drives the value; onChange writes it back.', v: `function NameField() {
  const [name, setName] = useState('');
  return (
    <input
      value={name}
      onChange={(e) => setName(e.target.value)}
    />
  );
}
// Uncontrolled equivalent: <input defaultValue="" ref={inputRef} />` },
      { t: 'h', v: 'When to use which' },
      { t: 'ul', v: [
        'Controlled — when you need to read, validate, format, or conditionally enable based on the live value.',
        'Controlled — when the value must stay in sync with other state or be reset programmatically.',
        'Uncontrolled — simple forms read only on submit, where per-keystroke renders are wasted work.',
        'Uncontrolled — file inputs, which are always uncontrolled because the DOM owns the selection.',
      ] },
      { t: 'warn', v: 'Passing a <code>value</code> with no <code>onChange</code> makes a read-only input and logs a warning — React expects either a controlled pair or an uncontrolled <code>defaultValue</code>. Switching an input between controlled and uncontrolled across renders (a <code>value</code> that flips between a string and <code>undefined</code>) also warns and causes glitches; pick one model and keep the value defined.' },
    ],
    practice: [
      { mode: 'reactq', label: 'React interview questions' },
    ],
    see: ['react-hook-form', 'formik', 'file-upload', 'schema-validation'],
  },
  {
    term: 'File upload',
    slug: 'file-upload',
    aliases: ['file uploads', 'uploading files', 'formdata upload'],
    categories: ['Web Platform', 'Network', 'React'],
    short: 'Sending files from the browser to a server, often via FormData.',
    blocks: [
      { t: 'p', v: '<strong>File upload</strong> is the process of sending a user-selected file from the browser to a server. The user picks files through an <code>&lt;input type="file"&gt;</code> (or a drag-and-drop zone), the browser exposes them as <code>File</code> objects, and you transmit them — usually as <code>multipart/form-data</code> via a <code>FormData</code> body.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A file input is always <em>uncontrolled</em> — for security the browser owns the selection and you cannot set its value from script. You read the chosen files from the input’s <code>files</code> list, append them to a <code>FormData</code> object, and pass that as the <code>fetch</code> body. Do not set the <code>Content-Type</code> header yourself: the browser sets it to <code>multipart/form-data</code> with the correct boundary automatically. To show progress you historically needed <code>XMLHttpRequest</code>, since <code>fetch</code> does not expose upload progress events directly.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Append files to FormData and let the browser set the headers.', v: `async function upload(event) {
  const files = event.target.files;
  const body = new FormData();
  for (const file of files) {
    body.append('files', file, file.name);
  }
  await fetch('/api/upload', { method: 'POST', body });
  // Note: no Content-Type header — the browser adds the boundary for you.
}` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Avatar and image uploads with a client-side preview from an object URL.',
        'Document submission in a form alongside text fields.',
        'Large media uploads, often chunked or sent directly to object storage.',
        'Drag-and-drop zones reading files from the drop event.',
      ] },
      { t: 'warn', v: 'Never trust client-reported file type or size — the MIME type from the browser is a hint, easily spoofed, and the real bytes can be anything. Always validate type, size, and content on the server, store uploads outside the web root or in dedicated object storage, and enforce limits, or you open the door to oversized payloads and malicious files.' },
    ],
    practice: [
      { mode: 'reactq', label: 'React interview questions' },
    ],
    see: ['controlled-form-state', 'react-hook-form', 'websockets-react'],
  },
  {
    term: 'WebSockets in React',
    slug: 'websockets-react',
    aliases: ['websocket react', 'react websockets', 'ws react'],
    categories: ['React', 'Network', 'Patterns'],
    short: 'Managing a persistent two-way socket connection inside a React app.',
    blocks: [
      { t: 'p', v: '<strong>WebSockets in React</strong> is the pattern of managing a persistent, full-duplex connection — opened once, kept alive, and used to push and receive messages — within React’s component lifecycle. The challenge is owning a long-lived, stateful resource inside a model built around re-rendering and effects.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A WebSocket is opened in an effect and torn down in that effect’s cleanup, so it is created once when the component mounts and closed when it unmounts — not recreated on every render. You attach <code>message</code>, <code>open</code>, <code>close</code>, and <code>error</code> listeners, route incoming messages into state, and send via the socket from event handlers. Because a socket outlives renders, you usually hold it in a ref rather than state, and a robust implementation reconnects with backoff when the connection drops.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Open the socket in an effect; clean it up on unmount.', v: `function useSocket(url, onMessage) {
  useEffect(() => {
    const ws = new WebSocket(url);
    ws.addEventListener('message', (e) => onMessage(JSON.parse(e.data)));
    return () => ws.close();
  }, [url, onMessage]);
}

// Pass a stable onMessage (useCallback) so the effect does not reconnect.` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Chat, comments, and presence where latency must be low.',
        'Live dashboards, prices, and collaborative editing.',
        'Driving GraphQL subscriptions over a socket transport.',
        'Server-pushed notifications without polling.',
      ] },
      { t: 'warn', v: 'Putting the socket URL or callback in the effect’s dependency array without stabilising them tears down and reopens the connection on every render — a thrashing reconnect loop. Memoize the URL and wrap handlers in <code>useCallback</code>, and remember Strict Mode mounts effects twice in development, so your cleanup must reliably close the socket or you will leak connections.' },
    ],
    practice: [
      { mode: 'reactq', label: 'React interview questions' },
    ],
    see: ['graphql-subscriptions', 'file-upload', 'tanstack-query'],
  },
];
