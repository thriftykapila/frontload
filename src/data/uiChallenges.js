// React UI machine-coding challenges. Each renders in a sandboxed iframe with
// React + Babel from a CDN. The user's component must be named `App`.
// Code strings intentionally avoid backticks / ${} so they nest safely here.

import { uiChallengesMore } from './uiChallengesMore.js';
import { aiUiChallenges } from './aiUiChallenges.js';
import { aiUiChallengesMore } from './aiUiChallengesMore.js';
import { uiChallengesNested } from './uiChallengesNested.js';
const uiChallengesBase = [
  {
    id: 'stars',
    title: 'Star Rating',
    difficulty: 'Core',
    tags: ['Forms', 'A11y'],
    prompt:
      'Build a 5-star rating widget. Hovering a star previews that rating; clicking sets it. It must be operable by keyboard as a radio group (arrow keys change the value), and expose the selected value to assistive tech. Show the current rating as text.',
    starter: {
      jsx:
        "function App() {\n" +
        "  // TODO: render 5 stars. Hover previews, click selects.\n" +
        "  // Make it a keyboard-accessible radio group.\n" +
        "  const [value, setValue] = useState(0);\n" +
        "  return (\n" +
        "    <div className=\"rating-wrap\">\n" +
        "      <h3>Rate it</h3>\n" +
        "      {/* build the stars here */}\n" +
        "      <p className=\"label\">Current: {value}</p>\n" +
        "    </div>\n" +
        "  );\n" +
        "}\n",
      css:
        ".stars { display: inline-flex; gap: 4px; }\n.star { font-size: 30px; background: none; border: none; cursor: pointer; color: #d4d4d4; padding: 2px; }\n.star.on { color: #f5a623; }\n.star:focus-visible { outline: 2px solid #4a90e2; border-radius: 6px; }\n.label { margin-top: 8px; color: #444; }\n",
    },
    criteria: [
      { group: 'Functional', text: 'Hovering a star highlights it and all stars before it.' },
      { group: 'Functional', text: 'Clicking a star sets the rating; moving the mouse away keeps the selected value.' },
      { group: 'Functional', text: 'The current value is shown as text (e.g. "3 of 5").' },
      { group: 'Accessibility', text: 'Implemented as role="radiogroup" with role="radio" stars and aria-checked.' },
      { group: 'Accessibility', text: 'Arrow keys change the rating; focus is visible.' },
      { group: 'Edge cases', text: 'Initial state shows "no rating"; value cannot exceed the bounds (1..5).' },
    ],
    hints: [
      'Track two pieces of state: the committed value and a transient hover value. Render fill = hover || value.',
      'Reset hover on the container\'s onMouseLeave so the committed value shows again.',
      'For keyboard: put role="radio" on each star, aria-checked on the selected one, and handle ArrowLeft/Right.',
    ],
    solution: {
      jsx:
        "function App() {\n" +
        "  const total = 5;\n" +
        "  const [value, setValue] = useState(0);\n" +
        "  const [hover, setHover] = useState(0);\n" +
        "  // Show the hover value while hovering, otherwise the committed rating\n" +
        "  const active = hover || value;\n" +
        "  function onKey(e) {\n" +
        "    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); setValue(Math.min(total, (value || 0) + 1)); }\n" +
        "    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); setValue(Math.max(1, (value || 1) - 1)); }\n" +
        "  }\n" +
        "  return (\n" +
        "    <div className=\"rating-wrap\">\n" +
        "      <div role=\"radiogroup\" aria-label=\"Rating\" className=\"stars\" onMouseLeave={() => setHover(0)} onKeyDown={onKey}>\n" +
        "        {Array.from({ length: total }, (_, k) => k + 1).map((i) => (\n" +
        "          <button key={i} type=\"button\" role=\"radio\" aria-checked={i === value}\n" +
        "            aria-label={i + (i === 1 ? ' star' : ' stars')}\n" +
        "            tabIndex={(value === i) || (value === 0 && i === 1) ? 0 : -1}\n" +
        "            className={'star' + (i <= active ? ' on' : '')}\n" +
        "            onMouseEnter={() => setHover(i)} onClick={() => setValue(i)}>\n" +
        "            \u2605\n" +
        "          </button>\n" +
        "        ))}\n" +
        "      </div>\n" +
        "      <p className=\"label\">{value ? value + ' of ' + total : 'No rating yet'}</p>\n" +
        "    </div>\n" +
        "  );\n" +
        "}\n",
      css:
        ".stars { display: inline-flex; gap: 4px; }\n.star { font-size: 30px; line-height: 1; background: none; border: none; cursor: pointer; color: #d4d4d4; padding: 2px; transition: color .12s; }\n.star.on { color: #f5a623; }\n.star:focus-visible { outline: 2px solid #4a90e2; border-radius: 6px; }\n.label { margin-top: 8px; color: #444; }\n",
    },
  },

  {
    id: 'accordion',
    title: 'Accordion',
    difficulty: 'Core',
    tags: ['A11y'],
    prompt:
      'Build an accordion from a list of question/answer items. Clicking a header expands or collapses its panel (multiple may be open). Wire up the correct ARIA so screen readers announce the expanded state and the header-to-panel relationship.',
    starter: {
      jsx:
        "function App() {\n" +
        "  const items = [\n" +
        "    { q: 'What is the return policy?', a: 'Thirty days, no questions asked.' },\n" +
        "    { q: 'Do you ship internationally?', a: 'Yes, to most countries.' },\n" +
        "    { q: 'How do I track my order?', a: 'Use the link in your confirmation email.' },\n" +
        "  ];\n" +
        "  // TODO: render each item with a header button and a collapsible panel.\n" +
        "  return <div className=\"acc\">{/* build it */}</div>;\n" +
        "}\n",
      css:
        ".acc { max-width: 460px; border: 1px solid #e2e2e2; border-radius: 10px; overflow: hidden; }\n.item + .item { border-top: 1px solid #e2e2e2; }\n.head button { width: 100%; display: flex; justify-content: space-between; gap: 12px; padding: 14px 16px; background: #fafafa; border: none; font-size: 15px; cursor: pointer; text-align: left; }\n.head button:hover { background: #f0f0f0; }\n.panel { padding: 12px 16px; color: #444; }\n.head { margin: 0; }\n",
    },
    criteria: [
      { group: 'Functional', text: 'Clicking a header toggles its panel open/closed.' },
      { group: 'Functional', text: 'Multiple panels can be open at once (independent state).' },
      { group: 'Accessibility', text: 'Each header is a <button> with aria-expanded reflecting state.' },
      { group: 'Accessibility', text: 'aria-controls / aria-labelledby link header and panel; collapsed panels use hidden.' },
      { group: 'Edge cases', text: 'Works with the keyboard (native button behaviour) and shows a clear expand/collapse indicator.' },
    ],
    hints: [
      'Store open state per index in an object/map; toggle on click.',
      'Render the header inside a heading element with a <button> inside it.',
      'Use hidden on the panel when closed so it is removed from the a11y tree.',
    ],
    solution: {
      jsx:
        "function App() {\n" +
        "  const items = [\n" +
        "    { q: 'What is the return policy?', a: 'Thirty days, no questions asked.' },\n" +
        "    { q: 'Do you ship internationally?', a: 'Yes, to most countries.' },\n" +
        "    { q: 'How do I track my order?', a: 'Use the link in your confirmation email.' },\n" +
        "  ];\n" +
        "  const [open, setOpen] = useState({});\n" +
        "  // Flip one panel without disturbing the others\n" +
        "  const toggle = (i) => setOpen((o) => ({ ...o, [i]: !o[i] }));\n" +
        "  return (\n" +
        "    <div className=\"acc\">\n" +
        "      {items.map((it, i) => (\n" +
        "        <div className=\"item\" key={i}>\n" +
        "          <h3 className=\"head\">\n" +
        "            <button aria-expanded={!!open[i]} aria-controls={'panel-' + i} id={'head-' + i} onClick={() => toggle(i)}>\n" +
        "              <span>{it.q}</span><span aria-hidden=\"true\">{open[i] ? '\u2212' : '+'}</span>\n" +
        "            </button>\n" +
        "          </h3>\n" +
        "          <div id={'panel-' + i} role=\"region\" aria-labelledby={'head-' + i} hidden={!open[i]} className=\"panel\">{it.a}</div>\n" +
        "        </div>\n" +
        "      ))}\n" +
        "    </div>\n" +
        "  );\n" +
        "}\n",
      css:
        ".acc { max-width: 460px; border: 1px solid #e2e2e2; border-radius: 10px; overflow: hidden; }\n.item + .item { border-top: 1px solid #e2e2e2; }\n.head { margin: 0; }\n.head button { width: 100%; display: flex; justify-content: space-between; gap: 12px; padding: 14px 16px; background: #fafafa; border: none; font-size: 15px; cursor: pointer; text-align: left; }\n.head button:hover { background: #f0f0f0; }\n.panel { padding: 12px 16px; color: #444; }\n",
    },
  },

  {
    id: 'tabs',
    title: 'Tabs',
    difficulty: 'Senior',
    tags: ['A11y'],
    prompt:
      'Build a tabbed interface following the ARIA tabs pattern: a tablist of tabs and matching tabpanels. Clicking or using arrow keys (with roving tabindex) changes the active tab. Home/End jump to the first/last tab.',
    starter: {
      jsx:
        "function App() {\n" +
        "  const tabs = [\n" +
        "    { id: 'overview', label: 'Overview', body: 'High-level summary of the product.' },\n" +
        "    { id: 'specs', label: 'Specs', body: 'Detailed technical specifications.' },\n" +
        "    { id: 'reviews', label: 'Reviews', body: 'What customers are saying.' },\n" +
        "  ];\n" +
        "  const [active, setActive] = useState(0);\n" +
        "  // TODO: render a role=tablist with tabs, and role=tabpanel panels.\n" +
        "  return <div className=\"tabs\">{/* build it */}</div>;\n" +
        "}\n",
      css:
        ".tablist { display: flex; gap: 4px; border-bottom: 2px solid #eee; }\n.tab { padding: 8px 14px; border: none; background: none; cursor: pointer; font-size: 14px; color: #555; border-bottom: 2px solid transparent; margin-bottom: -2px; }\n.tab.active { color: #111; border-bottom-color: #4a90e2; font-weight: 600; }\n.tab:focus-visible { outline: 2px solid #4a90e2; }\n.panel { padding: 16px 4px; color: #333; }\n",
    },
    criteria: [
      { group: 'Functional', text: 'Clicking a tab shows its panel and hides the others.' },
      { group: 'Functional', text: 'ArrowLeft/Right move between tabs; Home/End jump to first/last.' },
      { group: 'Accessibility', text: 'role="tablist", role="tab" (with aria-selected), role="tabpanel" (linked via aria-controls/aria-labelledby).' },
      { group: 'Accessibility', text: 'Roving tabindex: only the active tab is in the tab order (tabIndex 0), others -1.' },
      { group: 'Edge cases', text: 'Arrow navigation wraps around at the ends; focus follows selection.' },
    ],
    hints: [
      'Keep refs to each tab button so you can call .focus() on arrow navigation.',
      'Active tab gets tabIndex={0} and aria-selected={true}; the rest get -1 / false.',
      'Use modulo arithmetic to wrap ArrowLeft/Right around the ends.',
    ],
    solution: {
      jsx:
        "function App() {\n" +
        "  const tabs = [\n" +
        "    { id: 'overview', label: 'Overview', body: 'High-level summary of the product.' },\n" +
        "    { id: 'specs', label: 'Specs', body: 'Detailed technical specifications.' },\n" +
        "    { id: 'reviews', label: 'Reviews', body: 'What customers are saying.' },\n" +
        "  ];\n" +
        "  const [active, setActive] = useState(0);\n" +
        "  // Hold each tab button so focus can move programmatically\n" +
        "  const refs = useRef([]);\n" +
        "  // Select and focus together — the roving-tabindex pattern\n" +
        "  function focusTab(n) { setActive(n); if (refs.current[n]) refs.current[n].focus(); }\n" +
        "  function onKey(e) {\n" +
        "    if (e.key === 'ArrowRight') { e.preventDefault(); focusTab((active + 1) % tabs.length); }\n" +
        "    else if (e.key === 'ArrowLeft') { e.preventDefault(); focusTab((active - 1 + tabs.length) % tabs.length); }\n" +
        "    else if (e.key === 'Home') { e.preventDefault(); focusTab(0); }\n" +
        "    else if (e.key === 'End') { e.preventDefault(); focusTab(tabs.length - 1); }\n" +
        "  }\n" +
        "  return (\n" +
        "    <div className=\"tabs\">\n" +
        "      <div role=\"tablist\" aria-label=\"Product info\" className=\"tablist\" onKeyDown={onKey}>\n" +
        "        {tabs.map((t, i) => (\n" +
        "          <button key={t.id} role=\"tab\" id={'tab-' + t.id} aria-selected={active === i} aria-controls={'p-' + t.id}\n" +
        "            tabIndex={active === i ? 0 : -1} ref={(el) => (refs.current[i] = el)}\n" +
        "            className={'tab' + (active === i ? ' active' : '')} onClick={() => setActive(i)}>{t.label}</button>\n" +
        "        ))}\n" +
        "      </div>\n" +
        "      {tabs.map((t, i) => (\n" +
        "        <div key={t.id} role=\"tabpanel\" id={'p-' + t.id} aria-labelledby={'tab-' + t.id} hidden={active !== i} tabIndex={0} className=\"panel\">{t.body}</div>\n" +
        "      ))}\n" +
        "    </div>\n" +
        "  );\n" +
        "}\n",
      css:
        ".tablist { display: flex; gap: 4px; border-bottom: 2px solid #eee; }\n.tab { padding: 8px 14px; border: none; background: none; cursor: pointer; font-size: 14px; color: #555; border-bottom: 2px solid transparent; margin-bottom: -2px; }\n.tab.active { color: #111; border-bottom-color: #4a90e2; font-weight: 600; }\n.tab:focus-visible { outline: 2px solid #4a90e2; }\n.panel { padding: 16px 4px; color: #333; }\n",
    },
  },

  {
    id: 'autocomplete',
    title: 'Autocomplete / Debounced Search',
    difficulty: 'Senior',
    tags: ['Async', 'A11y'],
    prompt:
      'Build a search input that filters a list as you type, debounced so it does not filter on every keystroke. Show a dropdown of matches that is navigable by keyboard (Up/Down to move, Enter to select, Esc to close). Show a "no matches" state.',
    starter: {
      jsx:
        "function App() {\n" +
        "  const ALL = ['Apple','Banana','Blueberry','Cherry','Date','Grape','Kiwi','Lemon','Mango','Orange','Peach','Pear','Pineapple','Raspberry','Strawberry','Watermelon'];\n" +
        "  const [q, setQ] = useState('');\n" +
        "  // TODO: debounce q, compute matches, render a keyboard-navigable listbox.\n" +
        "  return (\n" +
        "    <div className=\"ac\">\n" +
        "      <label htmlFor=\"ac-input\">Search fruit</label>\n" +
        "      <input id=\"ac-input\" value={q} onChange={(e) => setQ(e.target.value)} autoComplete=\"off\" />\n" +
        "    </div>\n" +
        "  );\n" +
        "}\n",
      css:
        ".ac { position: relative; max-width: 320px; }\n.ac label { display: block; font-size: 13px; color: #555; margin-bottom: 4px; }\n.ac input { width: 100%; padding: 8px 10px; font-size: 14px; border: 1px solid #ccc; border-radius: 8px; }\n.list { list-style: none; margin: 4px 0 0; padding: 4px; border: 1px solid #ddd; border-radius: 8px; position: absolute; left: 0; right: 0; background: #fff; box-shadow: 0 6px 20px rgba(0,0,0,.08); max-height: 220px; overflow: auto; }\n.opt { padding: 7px 9px; border-radius: 6px; cursor: pointer; }\n.opt.active, .opt:hover { background: #eef4ff; }\n.empty { margin-top: 6px; color: #999; font-size: 13px; }\n",
    },
    criteria: [
      { group: 'Functional', text: 'Typing filters the list (case-insensitive substring match).' },
      { group: 'Functional', text: 'Filtering is debounced (does not run on every keystroke).' },
      { group: 'Functional', text: 'Up/Down highlight options; Enter selects the highlighted one into the input.' },
      { group: 'Accessibility', text: 'Input has role="combobox" with aria-expanded / aria-controls; options use role="option" with aria-selected.' },
      { group: 'Edge cases', text: 'Empty query shows nothing; a non-matching query shows a "no matches" message; Esc closes the menu.' },
    ],
    hints: [
      'Debounce with a useEffect: set a timeout that copies q into a debounced state, and clear it on cleanup.',
      'Derive matches with useMemo from the debounced value.',
      'Use onMouseDown (not onClick) on options so selection fires before the input blurs.',
    ],
    solution: {
      jsx:
        "function App() {\n" +
        "  const ALL = ['Apple','Banana','Blueberry','Cherry','Date','Grape','Kiwi','Lemon','Mango','Orange','Peach','Pear','Pineapple','Raspberry','Strawberry','Watermelon'];\n" +
        "  const [q, setQ] = useState('');\n" +
        "  const [debounced, setDebounced] = useState('');\n" +
        "  const [openIdx, setOpenIdx] = useState(-1);\n" +
        "  const [show, setShow] = useState(false);\n" +
        "  // Debounce — only commit the query 250ms after typing stops\n" +
        "  useEffect(() => { const t = setTimeout(() => setDebounced(q), 250); return () => clearTimeout(t); }, [q]);\n" +
        "  const matches = useMemo(() => {\n" +
        "    const s = debounced.trim().toLowerCase();\n" +
        "    if (!s) return [];\n" +
        "    // Filter the list against the debounced, lowercased query\n" +
        "    return ALL.filter((x) => x.toLowerCase().includes(s));\n" +
        "  }, [debounced]);\n" +
        "  function choose(v) { setQ(v); setShow(false); setOpenIdx(-1); }\n" +
        "  function onKey(e) {\n" +
        "    if (!show || matches.length === 0) return;\n" +
        "    if (e.key === 'ArrowDown') { e.preventDefault(); setOpenIdx((i) => Math.min(matches.length - 1, i + 1)); }\n" +
        "    else if (e.key === 'ArrowUp') { e.preventDefault(); setOpenIdx((i) => Math.max(0, i - 1)); }\n" +
        "    else if (e.key === 'Enter' && openIdx >= 0) { e.preventDefault(); choose(matches[openIdx]); }\n" +
        "    else if (e.key === 'Escape') { setShow(false); }\n" +
        "  }\n" +
        "  return (\n" +
        "    <div className=\"ac\">\n" +
        "      <label htmlFor=\"ac-input\">Search fruit</label>\n" +
        "      <input id=\"ac-input\" role=\"combobox\" aria-expanded={show && matches.length > 0} aria-controls=\"ac-list\" aria-autocomplete=\"list\"\n" +
        "        value={q} autoComplete=\"off\" onChange={(e) => { setQ(e.target.value); setShow(true); setOpenIdx(-1); }}\n" +
        "        onFocus={() => setShow(true)} onKeyDown={onKey} />\n" +
        "      {show && matches.length > 0 && (\n" +
        "        <ul id=\"ac-list\" role=\"listbox\" className=\"list\">\n" +
        "          {matches.map((m, i) => (\n" +
        "            <li key={m} role=\"option\" aria-selected={i === openIdx} className={'opt' + (i === openIdx ? ' active' : '')}\n" +
        "              onMouseEnter={() => setOpenIdx(i)} onMouseDown={() => choose(m)}>{m}</li>\n" +
        "          ))}\n" +
        "        </ul>\n" +
        "      )}\n" +
        "      {show && debounced.trim() && matches.length === 0 && <div className=\"empty\">No matches</div>}\n" +
        "    </div>\n" +
        "  );\n" +
        "}\n",
      css:
        ".ac { position: relative; max-width: 320px; }\n.ac label { display: block; font-size: 13px; color: #555; margin-bottom: 4px; }\n.ac input { width: 100%; padding: 8px 10px; font-size: 14px; border: 1px solid #ccc; border-radius: 8px; }\n.list { list-style: none; margin: 4px 0 0; padding: 4px; border: 1px solid #ddd; border-radius: 8px; position: absolute; left: 0; right: 0; background: #fff; box-shadow: 0 6px 20px rgba(0,0,0,.08); max-height: 220px; overflow: auto; }\n.opt { padding: 7px 9px; border-radius: 6px; cursor: pointer; }\n.opt.active { background: #eef4ff; }\n.empty { margin-top: 6px; color: #999; font-size: 13px; }\n",
    },
  },

  {
    id: 'todo',
    title: 'Todo List',
    difficulty: 'Core',
    tags: ['Forms'],
    prompt:
      'Build a todo list: add tasks via a form, toggle them complete, delete them, and filter by All / Active / Done. Show how many tasks remain and an empty state when there are none.',
    starter: {
      jsx:
        "function App() {\n" +
        "  const [items, setItems] = useState([]);\n" +
        "  const [text, setText] = useState('');\n" +
        "  // TODO: add, toggle, delete, filter, remaining count, empty state.\n" +
        "  return (\n" +
        "    <div className=\"todo\">\n" +
        "      <form className=\"row\"><input value={text} onChange={(e) => setText(e.target.value)} placeholder=\"Add a task\" /><button>Add</button></form>\n" +
        "    </div>\n" +
        "  );\n" +
        "}\n",
      css:
        ".todo { max-width: 380px; }\n.row { display: flex; gap: 8px; }\n.row input { flex: 1; padding: 8px 10px; border: 1px solid #ccc; border-radius: 8px; }\n.row button { padding: 8px 14px; border: none; border-radius: 8px; background: #4a90e2; color: #fff; cursor: pointer; }\n.filters { display: flex; gap: 6px; margin: 12px 0; }\n.filters button { padding: 4px 10px; border: 1px solid #ddd; border-radius: 999px; background: #fff; cursor: pointer; font-size: 13px; }\n.filters button.on { background: #111; color: #fff; border-color: #111; }\n.list { list-style: none; padding: 0; margin: 0; }\n.list li { display: flex; align-items: center; gap: 8px; padding: 6px 0; border-bottom: 1px solid #f0f0f0; }\n.list label { flex: 1; }\n.list label.done { text-decoration: line-through; color: #999; }\n.del { margin-left: auto; border: none; background: none; color: #c00; font-size: 18px; cursor: pointer; }\n.empty { color: #999; }\n.count { color: #666; font-size: 13px; }\n",
    },
    criteria: [
      { group: 'Functional', text: 'Submitting the form adds a task and clears the input.' },
      { group: 'Functional', text: 'A checkbox toggles completion; a delete control removes the task.' },
      { group: 'Functional', text: 'Filters show All / Active / Done correctly; a count shows tasks remaining.' },
      { group: 'Accessibility', text: 'The input is labelled; delete buttons have descriptive accessible names.' },
      { group: 'Edge cases', text: 'Blank/whitespace-only tasks are rejected; an empty state shows when the list is empty.' },
    ],
    hints: [
      'Give each item a stable id (e.g. Date.now() or a counter), not the array index.',
      'Derive the filtered list and remaining count from state during render.',
      'Trim the input and ignore empty submissions.',
    ],
    solution: {
      jsx:
        "function App() {\n" +
        "  const [items, setItems] = useState([]);\n" +
        "  const [text, setText] = useState('');\n" +
        "  const [filter, setFilter] = useState('all');\n" +
        "  function add(e) { e.preventDefault(); const t = text.trim(); if (!t) return; setItems((xs) => xs.concat({ id: Date.now(), text: t, done: false })); setText(''); }\n" +
        "  // Toggle done immutably by mapping to a new array\n" +
        "  const toggle = (id) => setItems((xs) => xs.map((x) => x.id === id ? { ...x, done: !x.done } : x));\n" +
        "  const remove = (id) => setItems((xs) => xs.filter((x) => x.id !== id));\n" +
        "  // Derive the visible list from items + filter — don't store it\n" +
        "  const shown = items.filter((x) => filter === 'all' ? true : filter === 'active' ? !x.done : x.done);\n" +
        "  // Count of remaining active items\n" +
        "  const left = items.filter((x) => !x.done).length;\n" +
        "  return (\n" +
        "    <div className=\"todo\">\n" +
        "      <form className=\"row\" onSubmit={add}>\n" +
        "        <input value={text} onChange={(e) => setText(e.target.value)} placeholder=\"Add a task\" aria-label=\"New task\" />\n" +
        "        <button type=\"submit\">Add</button>\n" +
        "      </form>\n" +
        "      <div className=\"filters\">\n" +
        "        {['all','active','done'].map((f) => (\n" +
        "          <button key={f} className={filter === f ? 'on' : ''} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</button>\n" +
        "        ))}\n" +
        "      </div>\n" +
        "      {shown.length === 0 ? <p className=\"empty\">Nothing here.</p> : (\n" +
        "        <ul className=\"list\">\n" +
        "          {shown.map((x) => (\n" +
        "            <li key={x.id}>\n" +
        "              <label className={x.done ? 'done' : ''}><input type=\"checkbox\" checked={x.done} onChange={() => toggle(x.id)} /> {x.text}</label>\n" +
        "              <button className=\"del\" aria-label={'Delete ' + x.text} onClick={() => remove(x.id)}>\u00d7</button>\n" +
        "            </li>\n" +
        "          ))}\n" +
        "        </ul>\n" +
        "      )}\n" +
        "      <p className=\"count\">{left} left</p>\n" +
        "    </div>\n" +
        "  );\n" +
        "}\n",
      css:
        ".todo { max-width: 380px; }\n.row { display: flex; gap: 8px; }\n.row input { flex: 1; padding: 8px 10px; border: 1px solid #ccc; border-radius: 8px; }\n.row button { padding: 8px 14px; border: none; border-radius: 8px; background: #4a90e2; color: #fff; cursor: pointer; }\n.filters { display: flex; gap: 6px; margin: 12px 0; }\n.filters button { padding: 4px 10px; border: 1px solid #ddd; border-radius: 999px; background: #fff; cursor: pointer; font-size: 13px; }\n.filters button.on { background: #111; color: #fff; border-color: #111; }\n.list { list-style: none; padding: 0; margin: 0; }\n.list li { display: flex; align-items: center; gap: 8px; padding: 6px 0; border-bottom: 1px solid #f0f0f0; }\n.list label { flex: 1; }\n.list label.done { text-decoration: line-through; color: #999; }\n.del { margin-left: auto; border: none; background: none; color: #c00; font-size: 18px; cursor: pointer; }\n.empty { color: #999; }\n.count { color: #666; font-size: 13px; }\n",
    },
  },

  {
    id: 'modal',
    title: 'Modal Dialog',
    difficulty: 'Senior',
    tags: ['A11y'],
    prompt:
      'Build an accessible modal dialog. A button opens it; it closes on the close button, the Escape key, and a backdrop click. While open, focus is trapped inside the dialog, and on close focus returns to the trigger.',
    starter: {
      jsx:
        "function App() {\n" +
        "  const [open, setOpen] = useState(false);\n" +
        "  // TODO: render a dialog with focus trap, Esc + backdrop close, return focus.\n" +
        "  return (\n" +
        "    <div>\n" +
        "      <button onClick={() => setOpen(true)}>Open dialog</button>\n" +
        "    </div>\n" +
        "  );\n" +
        "}\n",
      css:
        ".backdrop { position: fixed; inset: 0; background: rgba(0,0,0,.45); display: grid; place-items: center; }\n.dialog { background: #fff; border-radius: 12px; padding: 22px; width: min(420px, 92vw); box-shadow: 0 20px 60px rgba(0,0,0,.3); }\n.dialog h2 { margin: 0 0 8px; }\n.dialog p { margin: 0 0 16px; color: #444; }\n.actions { display: flex; justify-content: flex-end; gap: 8px; }\n.actions button { padding: 8px 14px; border-radius: 8px; border: 1px solid #ccc; background: #fff; cursor: pointer; }\n.actions .primary { background: #4a90e2; border-color: #4a90e2; color: #fff; }\n",
    },
    criteria: [
      { group: 'Functional', text: 'A button opens the dialog; it overlays the page with a backdrop.' },
      { group: 'Functional', text: 'Closes on the close/cancel button, Escape, and clicking the backdrop (not the dialog body).' },
      { group: 'Accessibility', text: 'role="dialog" with aria-modal="true" and an accessible name (aria-labelledby).' },
      { group: 'Accessibility', text: 'Focus moves into the dialog on open and is trapped (Tab cycles within); returns to the trigger on close.' },
      { group: 'Edge cases', text: 'Escape and backdrop both close; clicking inside the dialog does not close it.' },
    ],
    hints: [
      'On open, record document.activeElement and focus the first focusable element in the dialog.',
      'Trap Tab by intercepting it on the first/last focusable element; close on Escape via a keydown listener.',
      'Return focus in the effect cleanup; for the backdrop, only close if e.target === e.currentTarget.',
    ],
    solution: {
      jsx:
        "function App() {\n" +
        "  const [open, setOpen] = useState(false);\n" +
        "  const dialogRef = useRef(null);\n" +
        "  useEffect(() => {\n" +
        "    if (!open) return;\n" +
        "    // Remember what had focus, to restore it on close\n" +
        "    const prev = document.activeElement;\n" +
        "    const dlg = dialogRef.current;\n" +
        "    const focusables = dlg.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex=\"-1\"])');\n" +
        "    // Move focus into the dialog when it opens\n" +
        "    if (focusables[0]) focusables[0].focus();\n" +
        "    function onKey(e) {\n" +
        "      if (e.key === 'Escape') { setOpen(false); return; }\n" +
        "      // Trap Tab so focus cycles within the dialog\n" +
        "      if (e.key === 'Tab' && focusables.length) {\n" +
        "        const first = focusables[0], last = focusables[focusables.length - 1];\n" +
        "        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }\n" +
        "        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }\n" +
        "      }\n" +
        "    }\n" +
        "    document.addEventListener('keydown', onKey);\n" +
        "    // Cleanup — drop the listener and return focus to the trigger\n" +
        "    return () => { document.removeEventListener('keydown', onKey); if (prev && prev.focus) prev.focus(); };\n" +
        "  }, [open]);\n" +
        "  return (\n" +
        "    <div>\n" +
        "      <button onClick={() => setOpen(true)}>Open dialog</button>\n" +
        "      {open && (\n" +
        "        <div className=\"backdrop\" onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>\n" +
        "          <div className=\"dialog\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"dlg-title\" ref={dialogRef}>\n" +
        "            <h2 id=\"dlg-title\">Confirm action</h2>\n" +
        "            <p>Are you sure you want to continue?</p>\n" +
        "            <div className=\"actions\">\n" +
        "              <button onClick={() => setOpen(false)}>Cancel</button>\n" +
        "              <button className=\"primary\" onClick={() => setOpen(false)}>Confirm</button>\n" +
        "            </div>\n" +
        "          </div>\n" +
        "        </div>\n" +
        "      )}\n" +
        "    </div>\n" +
        "  );\n" +
        "}\n",
      css:
        ".backdrop { position: fixed; inset: 0; background: rgba(0,0,0,.45); display: grid; place-items: center; }\n.dialog { background: #fff; border-radius: 12px; padding: 22px; width: min(420px, 92vw); box-shadow: 0 20px 60px rgba(0,0,0,.3); }\n.dialog h2 { margin: 0 0 8px; }\n.dialog p { margin: 0 0 16px; color: #444; }\n.actions { display: flex; justify-content: flex-end; gap: 8px; }\n.actions button { padding: 8px 14px; border-radius: 8px; border: 1px solid #ccc; background: #fff; cursor: pointer; }\n.actions .primary { background: #4a90e2; border-color: #4a90e2; color: #fff; }\n",
    },
  },

  {
    id: 'carousel',
    title: 'Image Carousel',
    difficulty: 'Core',
    tags: ['A11y'],
    prompt:
      'Build a carousel that shows one slide at a time with Previous / Next controls that wrap around, clickable dots that jump to a slide, and keyboard arrow support. Announce the current slide to assistive tech.',
    starter: {
      jsx:
        "function App() {\n" +
        "  const slides = [\n" +
        "    { c: '#ffb3ba', t: 'Slide 1' }, { c: '#bae1ff', t: 'Slide 2' }, { c: '#baffc9', t: 'Slide 3' }, { c: '#ffffba', t: 'Slide 4' }\n" +
        "  ];\n" +
        "  const [i, setI] = useState(0);\n" +
        "  // TODO: prev/next (wrap), dots, keyboard, current-slide announcement.\n" +
        "  return <div className=\"carousel\">{/* build it */}</div>;\n" +
        "}\n",
      css:
        ".carousel { position: relative; width: min(420px, 92vw); }\n.viewport { border-radius: 12px; overflow: hidden; }\n.slide { height: 200px; display: grid; place-items: center; font-size: 20px; font-weight: 600; color: #333; }\n.nav { position: absolute; top: 90px; border: none; width: 36px; height: 36px; border-radius: 999px; background: rgba(0,0,0,.55); color: #fff; font-size: 20px; cursor: pointer; }\n.nav.prev { left: 8px; } .nav.next { right: 8px; }\n.dots { display: flex; gap: 6px; justify-content: center; margin-top: 10px; }\n.dot { width: 10px; height: 10px; border-radius: 999px; border: none; background: #ccc; cursor: pointer; padding: 0; }\n.dot.on { background: #4a90e2; }\n.carousel:focus-visible { outline: 2px solid #4a90e2; }\n",
    },
    criteria: [
      { group: 'Functional', text: 'Next/Prev change the visible slide and wrap around at the ends.' },
      { group: 'Functional', text: 'Dots reflect and set the current slide.' },
      { group: 'Accessibility', text: 'Left/Right arrow keys navigate when the carousel is focused; controls have accessible names.' },
      { group: 'Accessibility', text: 'The current slide / position is announced (aria-live), and the active dot uses aria-current.' },
      { group: 'Edge cases', text: 'Wrapping is correct in both directions; works with any number of slides.' },
    ],
    hints: [
      'Compute the next index with modulo: (i + dir + n) % n.',
      'Put tabIndex={0} and an onKeyDown on the carousel container for arrow keys.',
      'Wrap the visible slide content in an aria-live="polite" region so changes are announced.',
    ],
    solution: {
      jsx:
        "function App() {\n" +
        "  const slides = [\n" +
        "    { c: '#ffb3ba', t: 'Slide 1' }, { c: '#bae1ff', t: 'Slide 2' }, { c: '#baffc9', t: 'Slide 3' }, { c: '#ffffba', t: 'Slide 4' }\n" +
        "  ];\n" +
        "  const [i, setI] = useState(0);\n" +
        "  const n = slides.length;\n" +
        "  // Wrap around with modulo so it loops in both directions\n" +
        "  const go = (d) => setI((p) => (p + d + n) % n);\n" +
        "  function onKey(e) {\n" +
        "    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }\n" +
        "    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }\n" +
        "  }\n" +
        "  return (\n" +
        "    <div className=\"carousel\" role=\"group\" aria-roledescription=\"carousel\" aria-label=\"Gallery\" tabIndex={0} onKeyDown={onKey}>\n" +
        "      <div className=\"viewport\">\n" +
        "        <div className=\"slide\" style={{ background: slides[i].c }} aria-live=\"polite\">{slides[i].t} ({i + 1} of {n})</div>\n" +
        "      </div>\n" +
        "      <button className=\"nav prev\" aria-label=\"Previous slide\" onClick={() => go(-1)}>\u2039</button>\n" +
        "      <button className=\"nav next\" aria-label=\"Next slide\" onClick={() => go(1)}>\u203a</button>\n" +
        "      <div className=\"dots\">\n" +
        "        {slides.map((s, k) => (\n" +
        "          <button key={k} className={'dot' + (k === i ? ' on' : '')} aria-label={'Go to slide ' + (k + 1)} aria-current={k === i} onClick={() => setI(k)} />\n" +
        "        ))}\n" +
        "      </div>\n" +
        "    </div>\n" +
        "  );\n" +
        "}\n",
      css:
        ".carousel { position: relative; width: min(420px, 92vw); }\n.viewport { border-radius: 12px; overflow: hidden; }\n.slide { height: 200px; display: grid; place-items: center; font-size: 20px; font-weight: 600; color: #333; }\n.nav { position: absolute; top: 90px; border: none; width: 36px; height: 36px; border-radius: 999px; background: rgba(0,0,0,.55); color: #fff; font-size: 20px; cursor: pointer; }\n.nav.prev { left: 8px; } .nav.next { right: 8px; }\n.dots { display: flex; gap: 6px; justify-content: center; margin-top: 10px; }\n.dot { width: 10px; height: 10px; border-radius: 999px; border: none; background: #ccc; cursor: pointer; padding: 0; }\n.dot.on { background: #4a90e2; }\n.carousel:focus-visible { outline: 2px solid #4a90e2; }\n",
    },
  },

  {
    id: 'table',
    title: 'Sortable Data Table',
    difficulty: 'Senior',
    tags: ['DSA', 'A11y'],
    prompt:
      'Build a data table that sorts by any column. Clicking a column header sorts ascending; clicking again toggles to descending. Numeric and string columns sort correctly, the active column shows a direction indicator, and the sort state is exposed via aria-sort.',
    starter: {
      jsx:
        "function App() {\n" +
        "  const data = [\n" +
        "    { name: 'Alice', age: 30, score: 88 }, { name: 'Bob', age: 24, score: 95 },\n" +
        "    { name: 'Carol', age: 29, score: 72 }, { name: 'Dave', age: 35, score: 88 }\n" +
        "  ];\n" +
        "  // TODO: sort by clicked column, toggle asc/desc, indicator + aria-sort.\n" +
        "  return <table className=\"tbl\"><tbody><tr><td>build me</td></tr></tbody></table>;\n" +
        "}\n",
      css:
        ".tbl { border-collapse: collapse; width: min(440px, 92vw); }\n.tbl th, .tbl td { border-bottom: 1px solid #eee; padding: 8px 12px; text-align: left; }\n.tbl th { background: #fafafa; }\n.tbl th button { background: none; border: none; font: inherit; font-weight: 600; cursor: pointer; padding: 0; }\n.tbl th button:focus-visible { outline: 2px solid #4a90e2; }\n",
    },
    criteria: [
      { group: 'Functional', text: 'Clicking a header sorts by that column ascending; clicking again toggles descending.' },
      { group: 'Functional', text: 'Numeric columns sort numerically; string columns sort alphabetically.' },
      { group: 'Functional', text: 'Switching to a new column starts ascending.' },
      { group: 'Accessibility', text: 'Header cells set aria-sort (ascending/descending/none); the sort control is a real button.' },
      { group: 'Edge cases', text: 'A visible direction indicator (▲/▼) shows on the active column only; ties keep a stable order.' },
    ],
    hints: [
      'Track { key, dir } in state; clicking the same key flips dir, a new key resets to asc.',
      'Branch the comparator on typeof value: subtract for numbers, localeCompare for strings.',
      'Sort a copy of the data (do not mutate the source) and derive it with useMemo.',
    ],
    solution: {
      jsx:
        "function App() {\n" +
        "  const data = [\n" +
        "    { name: 'Alice', age: 30, score: 88 }, { name: 'Bob', age: 24, score: 95 },\n" +
        "    { name: 'Carol', age: 29, score: 72 }, { name: 'Dave', age: 35, score: 88 }\n" +
        "  ];\n" +
        "  const cols = [ { key: 'name', label: 'Name' }, { key: 'age', label: 'Age' }, { key: 'score', label: 'Score' } ];\n" +
        "  const [sort, setSort] = useState({ key: 'name', dir: 'asc' });\n" +
        "  function clickHead(key) { setSort((s) => s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }); }\n" +
        "  const rows = useMemo(() => {\n" +
        "    const copy = data.slice();\n" +
        "    copy.sort((a, b) => {\n" +
        "      const av = a[sort.key], bv = b[sort.key];\n" +
        "      const r = typeof av === 'number' ? av - bv : String(av).localeCompare(String(bv));\n" +
        "      return sort.dir === 'asc' ? r : -r;\n" +
        "    });\n" +
        "    return copy;\n" +
        "  }, [sort]);\n" +
        "  return (\n" +
        "    <table className=\"tbl\">\n" +
        "      <thead>\n" +
        "        <tr>\n" +
        "          {cols.map((c) => (\n" +
        "            <th key={c.key} aria-sort={sort.key === c.key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>\n" +
        "              <button onClick={() => clickHead(c.key)}>{c.label}{sort.key === c.key ? (sort.dir === 'asc' ? ' \u25b2' : ' \u25bc') : ''}</button>\n" +
        "            </th>\n" +
        "          ))}\n" +
        "        </tr>\n" +
        "      </thead>\n" +
        "      <tbody>\n" +
        "        {rows.map((r, i) => (<tr key={i}><td>{r.name}</td><td>{r.age}</td><td>{r.score}</td></tr>))}\n" +
        "      </tbody>\n" +
        "    </table>\n" +
        "  );\n" +
        "}\n",
      css:
        ".tbl { border-collapse: collapse; width: min(440px, 92vw); }\n.tbl th, .tbl td { border-bottom: 1px solid #eee; padding: 8px 12px; text-align: left; }\n.tbl th { background: #fafafa; }\n.tbl th button { background: none; border: none; font: inherit; font-weight: 600; cursor: pointer; padding: 0; }\n.tbl th button:focus-visible { outline: 2px solid #4a90e2; }\n",
    },
  },
];

export const uiChallenges = uiChallengesBase.concat(uiChallengesMore, aiUiChallenges, aiUiChallengesMore, uiChallengesNested);
