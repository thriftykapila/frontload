// Debug & refactor challenges. Each presents production-style code with real
// issues (bugs, logic, perf, a11y, conventions). The user fixes it, submits,
// then sees the corrected code + a step-by-step review. Code strings avoid
// backticks/${} so they nest safely in this module.
export const debugChallenges = [
  {
    id: 'search-race',
    title: 'Search box that fetches on every keystroke',
    category: 'React',
    difficulty: 'Senior',
    tags: ['React', 'Async', 'Performance'],
    prompt:
      'This live-search component is supposed to fetch matching users as you type and render them. Review it like a PR: fix the bugs and refactor it to production quality.',
    buggy:
      "function SearchUsers() {\n" +
      "  const [query, setQuery] = useState('');\n" +
      "  const [results, setResults] = useState([]);\n\n" +
      "  useEffect(() => {\n" +
      "    fetch('/api/users?q=' + query)\n" +
      "      .then(res => res.json())\n" +
      "      .then(data => setResults(data));\n" +
      "  });\n\n" +
      "  return (\n" +
      "    <div>\n" +
      "      <input value={query} onChange={e => setQuery(e.target.value)} />\n" +
      "      <ul>\n" +
      "        {results.map((u, i) => <li key={i}>{u.name}</li>)}\n" +
      "      </ul>\n" +
      "    </div>\n" +
      "  );\n" +
      "}\n",
    issues: [
      { tag: 'Bug', title: 'Effect has no dependency array', detail: 'The effect runs after EVERY render. Each fetch calls setResults, which re-renders, which fires the effect again — an unbounded request loop. Scope it with a dependency array keyed on the query.' },
      { tag: 'Performance', title: 'A request per keystroke', detail: 'Typing "alice" fires five requests. Debounce the input (e.g. wait ~300ms after the last keystroke) so you only hit the network once the user pauses.' },
      { tag: 'Bug', title: 'Race condition on out-of-order responses', detail: 'A slow response for "al" can resolve after "alice" and overwrite the newer results. Cancel the in-flight request with an AbortController in the cleanup (or ignore stale responses).' },
      { tag: 'Best practice', title: 'No error handling / no empty-query guard', detail: 'A failed request silently does nothing; an empty query still hits the server. Guard the empty case and surface errors.' },
      { tag: 'Convention', title: 'Array index as key', detail: 'Index keys break reconciliation when the list reorders. Key by a stable id, and encode the query into the URL.' },
    ],
    fixed:
      "function SearchUsers() {\n" +
      "  const [query, setQuery] = useState('');\n" +
      "  const [results, setResults] = useState([]);\n" +
      "  const [error, setError] = useState(null);\n\n" +
      "  useEffect(() => {\n" +
      "    const q = query.trim();\n" +
      "    if (!q) { setResults([]); return; }\n" +
      "    const controller = new AbortController();\n" +
      "    const timer = setTimeout(() => {\n" +
      "      fetch('/api/users?q=' + encodeURIComponent(q), { signal: controller.signal })\n" +
      "        .then(res => { if (!res.ok) throw new Error('Request failed'); return res.json(); })\n" +
      "        .then(setResults)\n" +
      "        .catch(err => { if (err.name !== 'AbortError') setError(err.message); });\n" +
      "    }, 300);\n" +
      "    return () => { clearTimeout(timer); controller.abort(); };\n" +
      "  }, [query]);\n\n" +
      "  return (\n" +
      "    <div>\n" +
      "      <label htmlFor=\"user-search\">Search users</label>\n" +
      "      <input id=\"user-search\" value={query} onChange={e => setQuery(e.target.value)} />\n" +
      "      {error && <p role=\"alert\">{error}</p>}\n" +
      "      <ul>\n" +
      "        {results.map(u => <li key={u.id}>{u.name}</li>)}\n" +
      "      </ul>\n" +
      "    </div>\n" +
      "  );\n" +
      "}\n",
    takeaway: 'Data-fetching effects need three things juniors miss: a dependency array, debouncing, and cancellation to avoid races.',
  },

  {
    id: 'resize-leak',
    title: 'Resize listener that never cleans up',
    category: 'React',
    difficulty: 'Core',
    tags: ['React', 'Memory leak'],
    prompt: 'A hook that tracks the window width. It works at first but leaks. Review and fix it.',
    buggy:
      "function useWindowWidth() {\n" +
      "  const [width, setWidth] = useState(window.innerWidth);\n" +
      "  useEffect(() => {\n" +
      "    window.addEventListener('resize', () => setWidth(window.innerWidth));\n" +
      "  }, []);\n" +
      "  return width;\n" +
      "}\n",
    issues: [
      { tag: 'Memory leak', title: 'Listener is never removed', detail: 'The effect adds a resize listener but returns no cleanup. Every time a component using this hook unmounts, the listener stays attached and keeps calling setState on an unmounted component.' },
      { tag: 'Bug', title: 'Anonymous handler can\'t be removed', detail: 'Even with a cleanup, you can\'t removeEventListener an inline arrow — you need a named reference so add and remove target the same function.' },
      { tag: 'Best practice', title: 'Lazy initial state', detail: 'Reading window.innerWidth eagerly runs on every render of the parent before the hook; pass an initializer function so it is only read once.' },
    ],
    fixed:
      "function useWindowWidth() {\n" +
      "  const [width, setWidth] = useState(() => window.innerWidth);\n" +
      "  useEffect(() => {\n" +
      "    const onResize = () => setWidth(window.innerWidth);\n" +
      "    window.addEventListener('resize', onResize);\n" +
      "    return () => window.removeEventListener('resize', onResize);\n" +
      "  }, []);\n" +
      "  return width;\n" +
      "}\n",
    takeaway: 'Any subscription created in an effect must be torn down in its cleanup, using a stable handler reference.',
  },

  {
    id: 'stale-interval',
    title: 'Counter that gets stuck at 1',
    category: 'React',
    difficulty: 'Senior',
    tags: ['React', 'Closures'],
    prompt: 'This timer should increment every second but it sticks at 1. Find out why and fix it.',
    buggy:
      "function Timer() {\n" +
      "  const [count, setCount] = useState(0);\n" +
      "  useEffect(() => {\n" +
      "    const id = setInterval(() => {\n" +
      "      setCount(count + 1);\n" +
      "    }, 1000);\n" +
      "  }, []);\n" +
      "  return <p>{count}</p>;\n" +
      "}\n",
    issues: [
      { tag: 'Bug', title: 'Stale closure over count', detail: 'The effect runs once, so the interval callback closes over count = 0 forever. Every tick computes 0 + 1. Use the functional updater setCount(c => c + 1) so it always sees the latest value.' },
      { tag: 'Memory leak', title: 'Interval is never cleared', detail: 'No cleanup means the interval keeps running after unmount. Return clearInterval(id) from the effect.' },
    ],
    fixed:
      "function Timer() {\n" +
      "  const [count, setCount] = useState(0);\n" +
      "  useEffect(() => {\n" +
      "    const id = setInterval(() => setCount(c => c + 1), 1000);\n" +
      "    return () => clearInterval(id);\n" +
      "  }, []);\n" +
      "  return <p>{count}</p>;\n" +
      "}\n",
    takeaway: 'When the next state depends on the previous and the setter is captured in a long-lived closure, use the functional updater.',
  },

  {
    id: 'mutate-state',
    title: 'Todo list that won\'t re-render',
    category: 'React',
    difficulty: 'Core',
    tags: ['React', 'Immutability'],
    prompt: 'Adding a todo updates the array but the UI does not refresh. Review and fix.',
    buggy:
      "function TodoList({ initial }) {\n" +
      "  const [todos, setTodos] = useState(initial);\n" +
      "  function addTodo(text) {\n" +
      "    todos.push({ id: Date.now(), text });\n" +
      "    setTodos(todos);\n" +
      "  }\n" +
      "  return (\n" +
      "    <ul>\n" +
      "      {todos.map((t, i) => <li key={i}>{t.text}</li>)}\n" +
      "    </ul>\n" +
      "  );\n" +
      "}\n",
    issues: [
      { tag: 'Bug', title: 'State is mutated, then set to the same reference', detail: 'todos.push mutates the existing array and setTodos(todos) passes the same reference. React bails out because the reference did not change, so it may not re-render. Create a new array instead.' },
      { tag: 'Best practice', title: 'Use the functional updater', detail: 'addTodo should not read todos from the closure; setTodos(prev => [...prev, item]) is correct under batching and rapid updates.' },
      { tag: 'Convention', title: 'Index keys', detail: 'Key by a stable id so reconciliation is correct when items are inserted/removed.' },
    ],
    fixed:
      "function TodoList({ initial }) {\n" +
      "  const [todos, setTodos] = useState(initial);\n" +
      "  function addTodo(text) {\n" +
      "    setTodos(prev => [...prev, { id: crypto.randomUUID(), text }]);\n" +
      "  }\n" +
      "  return (\n" +
      "    <ul>\n" +
      "      {todos.map(t => <li key={t.id}>{t.text}</li>)}\n" +
      "    </ul>\n" +
      "  );\n" +
      "}\n",
    takeaway: 'Never mutate state. Produce a new value (spread/map/filter) so React sees a changed reference and re-renders.',
  },

  {
    id: 'sum-evens',
    title: 'Sum of even numbers',
    category: 'JavaScript',
    difficulty: 'Core',
    tags: ['Logic', 'Convention'],
    prompt: 'This utility should return the sum of the even numbers in an array. It has an off-by-one and some smells. Fix and refactor.',
    buggy:
      "function sumOfEvens(numbers) {\n" +
      "  var total = 0;\n" +
      "  for (var i = 0; i <= numbers.length; i++) {\n" +
      "    if (numbers[i] % 2 == 0) {\n" +
      "      total += numbers[i];\n" +
      "    }\n" +
      "  }\n" +
      "  return total;\n" +
      "}\n",
    issues: [
      { tag: 'Bug', title: 'Off-by-one in the loop bound', detail: 'i <= numbers.length reads one past the end (numbers[length] is undefined). It should be i < numbers.length. The stray undefined happens to not add to the sum, but the read is still a bug waiting to bite.' },
      { tag: 'Convention', title: 'Loose equality and var', detail: 'Use === over == and let/const over var. Here == hides intent.' },
      { tag: 'Best practice', title: 'Prefer declarative array methods', detail: 'filter + reduce expresses the intent directly and removes the manual index bookkeeping where the bug lived.' },
    ],
    fixed:
      "function sumOfEvens(numbers) {\n" +
      "  return numbers\n" +
      "    .filter(n => n % 2 === 0)\n" +
      "    .reduce((sum, n) => sum + n, 0);\n" +
      "}\n",
    takeaway: 'Manual index loops are where off-by-one bugs live; declarative methods remove the class of error entirely.',
  },

  {
    id: 'sequential-fetch',
    title: 'Dashboard loads one user at a time',
    category: 'Async',
    difficulty: 'Senior',
    tags: ['Async', 'Performance'],
    prompt: 'This loads several users for a dashboard but feels slow. Review the async behaviour and refactor.',
    buggy:
      "async function loadDashboard(userIds) {\n" +
      "  const users = [];\n" +
      "  for (let i = 0; i < userIds.length; i++) {\n" +
      "    const res = await fetch('/api/users/' + userIds[i]);\n" +
      "    const user = await res.json();\n" +
      "    users.push(user);\n" +
      "  }\n" +
      "  return users;\n" +
      "}\n",
    issues: [
      { tag: 'Performance', title: 'Requests run sequentially', detail: 'Each await blocks the loop until the previous request finishes, so total time is the sum of all requests. These are independent — fire them in parallel and total time becomes the slowest single request.' },
      { tag: 'Best practice', title: 'No error handling', detail: 'A single failed request rejects the whole thing with an opaque error. Check res.ok and throw a meaningful error (or use allSettled if partial results are acceptable).' },
      { tag: 'Convention', title: 'Imperative accumulation', detail: 'map + Promise.all expresses "load all of these" directly.' },
    ],
    fixed:
      "async function loadDashboard(userIds) {\n" +
      "  return Promise.all(\n" +
      "    userIds.map(async (id) => {\n" +
      "      const res = await fetch('/api/users/' + id);\n" +
      "      if (!res.ok) throw new Error('Failed to load user ' + id);\n" +
      "      return res.json();\n" +
      "    })\n" +
      "  );\n" +
      "}\n",
    takeaway: 'await in a loop is sequential. For independent work, map to promises and await them together with Promise.all (or allSettled).',
  },

  {
    id: 'debounce-impl',
    title: 'A debounce that drops its arguments',
    category: 'JavaScript',
    difficulty: 'Senior',
    tags: ['Logic', 'Closures'],
    prompt: 'This debounce delays calls correctly but the wrapped function gets the wrong this and no arguments. Fix it.',
    buggy:
      "function debounce(fn, delay) {\n" +
      "  let timer;\n" +
      "  return function () {\n" +
      "    clearTimeout(timer);\n" +
      "    timer = setTimeout(fn, delay);\n" +
      "  };\n" +
      "}\n",
    issues: [
      { tag: 'Bug', title: 'Arguments are not forwarded', detail: 'setTimeout(fn, delay) calls fn with no arguments, so a debounced event handler loses its event. Capture (...args) and forward them.' },
      { tag: 'Bug', title: 'this is lost', detail: 'fn is called with the timer\'s this (undefined/global). Preserve the caller\'s this with fn.apply(this, args) — and use an arrow in setTimeout so this is the outer wrapper\'s this.' },
    ],
    fixed:
      "function debounce(fn, delay) {\n" +
      "  let timer;\n" +
      "  return function (...args) {\n" +
      "    clearTimeout(timer);\n" +
      "    timer = setTimeout(() => fn.apply(this, args), delay);\n" +
      "  };\n" +
      "}\n",
    takeaway: 'A correct wrapper is transparent: it must forward both the arguments and the this binding of the original call.',
  },

  {
    id: 'dedupe',
    title: 'Remove duplicates from an array',
    category: 'JavaScript',
    difficulty: 'Core',
    tags: ['Performance', 'Convention'],
    prompt: 'This dedupe works but does not scale and has smells. Review and refactor.',
    buggy:
      "function removeDuplicates(arr) {\n" +
      "  var result = [];\n" +
      "  for (var i = 0; i < arr.length; i++) {\n" +
      "    if (result.indexOf(arr[i]) == -1) {\n" +
      "      result.push(arr[i]);\n" +
      "    }\n" +
      "  }\n" +
      "  return result;\n" +
      "}\n",
    issues: [
      { tag: 'Performance', title: 'O(n^2) lookups', detail: 'result.indexOf inside the loop is linear, making the whole thing quadratic. A Set gives O(1) membership and O(n) overall.' },
      { tag: 'Convention', title: 'var and loose equality', detail: 'Prefer const/let and ===.' },
      { tag: 'Best practice', title: 'Express intent directly', detail: '[...new Set(arr)] is the idiomatic dedupe. (Note: Set also correctly dedupes NaN, which indexOf cannot match.)' },
    ],
    fixed: "function removeDuplicates(arr) {\n  return [...new Set(arr)];\n}\n",
    takeaway: 'Reach for the right data structure: a Set turns an accidental O(n^2) into a clean O(n).',
  },

  {
    id: 'login-form',
    title: 'Login form with a read-only input',
    category: 'React',
    difficulty: 'Core',
    tags: ['React', 'Accessibility', 'Forms'],
    prompt: 'Users can\'t type in this form and it is not accessible. Review and fix the bugs and a11y issues.',
    buggy:
      "function LoginForm() {\n" +
      "  const [email, setEmail] = useState('');\n" +
      "  return (\n" +
      "    <form>\n" +
      "      <input type=\"text\" value={email} />\n" +
      "      <div onClick={submit}>Login</div>\n" +
      "    </form>\n" +
      "  );\n" +
      "}\n",
    issues: [
      { tag: 'Bug', title: 'Controlled input with no onChange', detail: 'value={email} with no onChange makes the field read-only (React even warns). Wire up onChange to update state.' },
      { tag: 'Accessibility', title: 'A div is not a button', detail: 'A clickable div is not focusable or operable by keyboard and has no role. Use a real <button type="submit">.' },
      { tag: 'Accessibility', title: 'Missing label and input type', detail: 'The input has no associated <label>, and an email field should use type="email".' },
      { tag: 'Bug', title: 'Submit does not prevent default', detail: 'Handle the form\'s onSubmit and call preventDefault so the page does not reload.' },
    ],
    fixed:
      "function LoginForm({ onLogin }) {\n" +
      "  const [email, setEmail] = useState('');\n" +
      "  function handleSubmit(e) {\n" +
      "    e.preventDefault();\n" +
      "    onLogin(email);\n" +
      "  }\n" +
      "  return (\n" +
      "    <form onSubmit={handleSubmit}>\n" +
      "      <label htmlFor=\"email\">Email</label>\n" +
      "      <input id=\"email\" type=\"email\" value={email} onChange={e => setEmail(e.target.value)} />\n" +
      "      <button type=\"submit\">Login</button>\n" +
      "    </form>\n" +
      "  );\n" +
      "}\n",
    takeaway: 'Use native semantic elements (form/label/button) — they give you keyboard, focus, and submit behaviour for free.',
  },

  {
    id: 'price-rounding',
    title: 'Discounted price drops the cents',
    category: 'JavaScript',
    difficulty: 'Core',
    tags: ['Logic', 'Convention'],
    prompt: 'This returns a final price after a percentage discount, but it mangles money. Review and fix.',
    buggy:
      "function finalPrice(price, discount) {\n" +
      "  if (discount == undefined) discount = 0;\n" +
      "  let result = price - (price * discount / 100);\n" +
      "  if (result < 0) result = 0;\n" +
      "  return parseInt(result);\n" +
      "}\n",
    issues: [
      { tag: 'Bug', title: 'parseInt truncates currency', detail: 'parseInt(19.99) is 19 — you lose the cents (and parseInt is for parsing strings, not rounding numbers). Round to 2 decimals with Math.round(x * 100) / 100.' },
      { tag: 'Convention', title: 'Manual undefined check', detail: 'Replace the if (discount == undefined) guard with a default parameter discount = 0.' },
      { tag: 'Best practice', title: 'Clamp declaratively', detail: 'Math.max(0, value) reads better than a mutating if.' },
    ],
    fixed:
      "function finalPrice(price, discount = 0) {\n" +
      "  const discounted = price - (price * discount) / 100;\n" +
      "  return Math.max(0, Math.round(discounted * 100) / 100);\n" +
      "}\n",
    takeaway: 'parseInt is not a rounding function; for money, round explicitly to the precision you need.',
  },

  {
    id: 'list-perf',
    title: 'Product filter re-renders the whole list',
    category: 'React',
    difficulty: 'Senior',
    tags: ['React', 'Performance'],
    prompt: 'Filtering this large product list is janky on every keystroke. Review the render path and optimise it.',
    buggy:
      "function ProductList({ products, onSelect }) {\n" +
      "  const [query, setQuery] = useState('');\n" +
      "  const visible = products.filter(p =>\n" +
      "    p.name.toLowerCase().includes(query.toLowerCase())\n" +
      "  );\n" +
      "  return (\n" +
      "    <div>\n" +
      "      <input value={query} onChange={e => setQuery(e.target.value)} />\n" +
      "      {visible.map((p, i) => (\n" +
      "        <Row key={i} product={p} onSelect={() => onSelect(p)} />\n" +
      "      ))}\n" +
      "    </div>\n" +
      "  );\n" +
      "}\n",
    issues: [
      { tag: 'Performance', title: 'Filter recomputed every render', detail: 'For a large list, recomputing the filter on every render (including unrelated re-renders) is wasteful. Memoize it with useMemo keyed on [products, query].' },
      { tag: 'Performance', title: 'New onSelect function per row per render', detail: 'The inline arrow creates a fresh function for every row on every render, defeating React.memo on Row. Pass a stable callback (useCallback) and have Row call onSelect(product).' },
      { tag: 'Bug', title: 'query.toLowerCase() runs per item', detail: 'Lowercasing the query inside the filter callback repeats it for every product. Hoist it out of the loop.' },
      { tag: 'Convention', title: 'Index keys', detail: 'Key by p.id so memoized rows map to stable identities.' },
    ],
    fixed:
      "function ProductList({ products, onSelect }) {\n" +
      "  const [query, setQuery] = useState('');\n" +
      "  const visible = useMemo(() => {\n" +
      "    const q = query.trim().toLowerCase();\n" +
      "    return q ? products.filter(p => p.name.toLowerCase().includes(q)) : products;\n" +
      "  }, [products, query]);\n" +
      "  const handleSelect = useCallback((p) => onSelect(p), [onSelect]);\n" +
      "  return (\n" +
      "    <div>\n" +
      "      <input value={query} onChange={e => setQuery(e.target.value)} />\n" +
      "      {visible.map(p => (\n" +
      "        <Row key={p.id} product={p} onSelect={handleSelect} />\n" +
      "      ))}\n" +
      "    </div>\n" +
      "  );\n" +
      "}\n",
    takeaway: 'Memoize expensive derivations (useMemo) and stabilise callback identities (useCallback) so memoized children actually skip re-rendering.',
  },

  {
    id: 'clickable-card',
    title: 'Clickable card with no keyboard access',
    category: 'React',
    difficulty: 'Core',
    tags: ['Accessibility'],
    prompt: 'This card opens a detail view when clicked, but keyboard and screen-reader users are locked out. Fix the accessibility issues.',
    buggy:
      "function Card({ title, img, onOpen }) {\n" +
      "  return (\n" +
      "    <div className=\"card\" onClick={onOpen}>\n" +
      "      <img src={img} />\n" +
      "      <span>{title}</span>\n" +
      "    </div>\n" +
      "  );\n" +
      "}\n",
    issues: [
      { tag: 'Accessibility', title: 'Non-interactive element handles a click', detail: 'A div is not focusable and has no role, so keyboard users cannot reach or activate it. Use a real <button> (or, if you must keep the div, add role="button", tabIndex={0}, and an onKeyDown for Enter/Space).' },
      { tag: 'Accessibility', title: 'Image has no alt text', detail: 'Every img needs an alt attribute. Here the title is visible text, so the image is decorative — use alt="" so screen readers skip it instead of announcing a filename.' },
    ],
    fixed:
      "function Card({ title, img, onOpen }) {\n" +
      "  return (\n" +
      "    <button type=\"button\" className=\"card\" onClick={onOpen}>\n" +
      "      <img src={img} alt=\"\" />\n" +
      "      <span>{title}</span>\n" +
      "    </button>\n" +
      "  );\n" +
      "}\n",
    takeaway: 'If it behaves like a button, make it a button. Native elements bring focus, keyboard activation, and the right role for free.',
  },

  {
    id: 'foreach-async',
    title: 'Async work inside forEach returns nothing',
    category: 'Async',
    difficulty: 'Senior',
    tags: ['Async', 'Logic'],
    prompt: 'This is supposed to process every item and return the results, but callers always get an empty array. Find out why and fix it.',
    buggy:
      "function processAll(items) {\n" +
      "  const results = [];\n" +
      "  items.forEach(async (item) => {\n" +
      "    const r = await doWork(item);\n" +
      "    results.push(r);\n" +
      "  });\n" +
      "  return results;\n" +
      "}\n",
    issues: [
      { tag: 'Bug', title: 'forEach does not await', detail: 'forEach ignores the promises returned by the async callback, so the function returns the still-empty results array synchronously, before any work has finished.' },
      { tag: 'Best practice', title: 'Make the function async and collect properly', detail: 'Map each item to a promise and await them with Promise.all, which also preserves input order — no manual push needed.' },
    ],
    fixed:
      "async function processAll(items) {\n" +
      "  return Promise.all(items.map(item => doWork(item)));\n" +
      "}\n",
    takeaway: 'forEach is not async-aware. To wait for async work over a list, use map + Promise.all (or a for...of with await for sequential work).',
  },
];
