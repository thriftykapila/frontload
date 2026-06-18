// For each debug challenge, an array (parallel to `issues`) of substring lists.
// Each issue's substrings are searched in that challenge's `fixed` code to find
// the line(s) to highlight when the issue is clicked in the review.
export const debugAnchors = {
  'search-race': [
    ['}, [query]);'],
    ['const timer = setTimeout', '}, 300);'],
    ['new AbortController()', 'signal: controller.signal', 'controller.abort()'],
    ['if (!q) { setResults([]); return; }', '.catch(err =>', "<p role=\"alert\">"],
    ['key={u.id}', 'encodeURIComponent'],
  ],
  'resize-leak': [
    ['return () => window.removeEventListener'],
    ['const onResize = () =>'],
    ['useState(() => window.innerWidth)'],
  ],
  'stale-interval': [
    ['setCount(c => c + 1)'],
    ['clearInterval(id)'],
  ],
  'mutate-state': [
    ['[...prev,'],
    ['setTodos(prev =>'],
    ['key={t.id}'],
  ],
  'sum-evens': [
    ['.filter(n => n % 2 === 0)'],
    ['% 2 === 0'],
    ['.reduce((sum, n) => sum + n, 0)'],
  ],
  'sequential-fetch': [
    ['Promise.all('],
    ['if (!res.ok) throw new Error'],
    ['userIds.map(async (id) =>'],
  ],
  'debounce-impl': [
    ['return function (...args)'],
    ['fn.apply(this, args)'],
  ],
  dedupe: [
    ['new Set(arr)'],
    ['[...new Set(arr)]'],
    ['[...new Set(arr)]'],
  ],
  'login-form': [
    ['onChange={e => setEmail(e.target.value)}'],
    ['<button type=\"submit\">Login</button>'],
    ['<label htmlFor=\"email\">Email</label>', 'type=\"email\"'],
    ['e.preventDefault();', 'onSubmit={handleSubmit}'],
  ],
  'price-rounding': [
    ['Math.round(discounted * 100) / 100'],
    ['discount = 0'],
    ['Math.max(0,'],
  ],
  'list-perf': [
    ['const visible = useMemo(() => {'],
    ['useCallback((p) => onSelect(p)', 'onSelect={handleSelect}'],
    ['const q = query.trim().toLowerCase();'],
    ['key={p.id}'],
  ],
  'foreach-async': [
    ['Promise.all('],
    ['items.map(item => doWork(item))'],
  ],
  'clickable-card': [
    ['<button type=\"button\" className=\"card\" onClick={onOpen}>'],
    ['alt=\"\"'],
  ],
};
