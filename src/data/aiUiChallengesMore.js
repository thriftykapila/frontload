// More AI-focused UI machine-coding challenges for Frontload (senior frontend prep).
// Each challenge's `jsx` runs in a sandboxed iframe that prepends
//   const {useState,useEffect,useRef,useMemo,useCallback,useReducer,useContext,createContext,Fragment,memo} = React;
// and renders a component that MUST be named `App`. So: no imports, no exports,
// just define function App() {...} (plus optional helpers/consts above it).
//
// CODE-STRING RULES: the jsx/css values are template-literal strings. Their
// CONTENT must NOT use backticks, ${ } interpolation, or backslashes. Build
// dynamic strings with concatenation ('Step ' + (i + 1)); never use "\n" escapes.
// For a literal newline character at runtime use String.fromCharCode(10).
// No network: every mock model uses a deterministic setTimeout/setInterval over a
// hardcoded array. No Math.random / Date.now; vary by index/counter.

export const aiUiChallengesMore = [
  {
    id: 'ai-suggestion-diff',
    title: 'AI edit suggestion diff',
    difficulty: 'Senior',
    tags: ['AI', 'State', 'A11y'],
    prompt:
      'Show an AI-proposed edit to a block of text as an inline line-by-line diff: unchanged lines are plain, removed lines are struck-through/red, added lines are green. Provide Accept and Reject buttons. Accept replaces the shown text with the proposed version; Reject discards the suggestion and keeps the original. After resolving, the diff is dismissed.',
    starter: {
      jsx: `var NL = String.fromCharCode(10);
var ORIGINAL = ['function add(a, b) {', '  return a - b;', '}'].join(NL);
var PROPOSED = ['function add(a, b) {', '  // fix the operator', '  return a + b;', '}'].join(NL);

function diffLines(oldText, newText) {
  // TODO: produce an array of { type: 'same' | 'add' | 'remove', text } rows
  // describing how to turn oldText into newText.
  return [];
}

function App() {
  const [text, setText] = useState(ORIGINAL);
  const [suggestion, setSuggestion] = useState(PROPOSED);
  // TODO: render the diff between text and suggestion. Accept applies the
  // suggestion to text; Reject discards it. Hide the diff once resolved.
  return (
    <div className="sd-wrap">
      <pre className="sd-current">{text}</pre>
    </div>
  );
}`,
      css: `.sd-wrap { font-family:system-ui; width:min(520px,92vw); }
.sd-current { background:#f6f7f9; border:1px solid #e5e7eb; border-radius:10px; padding:12px; margin:0 0 12px; font-family:ui-monospace,Menlo,monospace; font-size:13px; white-space:pre-wrap; color:#1f2937; }
.sd-diff { border:1px solid #d6e0ff; border-radius:12px; overflow:hidden; }
.sd-diff-head { background:#f1f5ff; padding:8px 12px; font-size:13px; color:#1f3b66; border-bottom:1px solid #d6e0ff; }
.sd-lines { margin:0; padding:0; list-style:none; font-family:ui-monospace,Menlo,monospace; font-size:13px; }
.sd-line { display:flex; gap:8px; padding:2px 12px; white-space:pre-wrap; }
.sd-line .sd-sign { width:12px; flex:none; color:#888; }
.sd-add { background:#e6f6ec; color:#176c3a; }
.sd-add .sd-sign { color:#176c3a; }
.sd-remove { background:#fdecec; color:#9b1c1c; text-decoration:line-through; }
.sd-remove .sd-sign { color:#9b1c1c; }
.sd-btns { display:flex; gap:8px; padding:10px 12px; background:#fafbff; border-top:1px solid #d6e0ff; }
.sd-btn { padding:7px 16px; border-radius:8px; border:1px solid #ccc; background:#fff; cursor:pointer; font:inherit; font-size:13px; }
.sd-accept { border-color:#2e9e5b; color:#2e9e5b; }
.sd-reject { border-color:#d9534f; color:#d9534f; }
.sd-status { font-size:13px; color:#555; margin-top:10px; }`,
    },
    criteria: [
      { group: 'Functional', text: 'The diff shows unchanged, added, and removed lines with distinct styling.' },
      { group: 'Functional', text: 'Accept replaces the shown text with the proposed version.' },
      { group: 'Functional', text: 'Reject keeps the original text and discards the suggestion.' },
      { group: 'Edge cases', text: 'After Accept or Reject the diff is dismissed and not shown again.' },
      { group: 'Accessibility', text: 'Added/removed lines carry a textual cue (a + / - sign), not color alone; buttons are real and labelled.' },
    ],
    hints: [
      'Split each text on String.fromCharCode(10) to get arrays of lines, then compare positionally for a simple diff.',
      'For a basic diff: lines equal at the same index are "same"; otherwise emit the old line as "remove" and the new line as "add".',
      'Track a resolved/visible flag; Accept calls setText(suggestion) and hides the diff, Reject just hides it.',
    ],
    solution: {
      jsx: `var NL = String.fromCharCode(10);
var ORIGINAL = ['function add(a, b) {', '  return a - b;', '}'].join(NL);
var PROPOSED = ['function add(a, b) {', '  // fix the operator', '  return a + b;', '}'].join(NL);

function diffLines(oldText, newText) {
  var oldLines = oldText.split(NL);
  var newLines = newText.split(NL);
  var rows = [];
  var i = 0;
  var j = 0;
  while (i < oldLines.length || j < newLines.length) {
    var o = i < oldLines.length ? oldLines[i] : null;
    var n = j < newLines.length ? newLines[j] : null;
    if (o !== null && n !== null && o === n) {
      rows.push({ type: 'same', text: o });
      i = i + 1; j = j + 1;
    } else if (n !== null && oldLines.indexOf(n, i) === -1) {
      rows.push({ type: 'add', text: n });
      j = j + 1;
    } else if (o !== null && newLines.indexOf(o, j) === -1) {
      rows.push({ type: 'remove', text: o });
      i = i + 1;
    } else {
      if (o !== null) { rows.push({ type: 'remove', text: o }); i = i + 1; }
      if (n !== null) { rows.push({ type: 'add', text: n }); j = j + 1; }
    }
  }
  return rows;
}

function App() {
  const [text, setText] = useState(ORIGINAL);
  const [suggestion, setSuggestion] = useState(PROPOSED);
  const [resolved, setResolved] = useState('');
  const rows = useMemo(function () {
    return suggestion ? diffLines(text, suggestion) : [];
  }, [text, suggestion]);
  function accept() {
    setText(suggestion);
    setSuggestion(null);
    setResolved('Suggestion applied.');
  }
  function reject() {
    setSuggestion(null);
    setResolved('Suggestion rejected.');
  }
  function sign(type) {
    if (type === 'add') return '+';
    if (type === 'remove') return '-';
    return '';
  }
  return (
    <div className="sd-wrap">
      <pre className="sd-current" aria-label="Current text">{text}</pre>
      {suggestion ? (
        <div className="sd-diff" role="region" aria-label="Proposed edit">
          <div className="sd-diff-head">Suggested edit</div>
          <ul className="sd-lines">
            {rows.map(function (r, idx) {
              return (
                <li key={idx} className={'sd-line ' + (r.type === 'add' ? 'sd-add' : r.type === 'remove' ? 'sd-remove' : '')}>
                  <span className="sd-sign" aria-hidden="true">{sign(r.type)}</span>
                  <span>{r.text || ' '}</span>
                </li>
              );
            })}
          </ul>
          <div className="sd-btns">
            <button className="sd-btn sd-accept" onClick={accept}>Accept</button>
            <button className="sd-btn sd-reject" onClick={reject}>Reject</button>
          </div>
        </div>
      ) : (
        <p className="sd-status" role="status">{resolved}</p>
      )}
    </div>
  );
}`,
      css: `.sd-wrap { font-family:system-ui; width:min(520px,92vw); }
.sd-current { background:#f6f7f9; border:1px solid #e5e7eb; border-radius:10px; padding:12px; margin:0 0 12px; font-family:ui-monospace,Menlo,monospace; font-size:13px; white-space:pre-wrap; color:#1f2937; }
.sd-diff { border:1px solid #d6e0ff; border-radius:12px; overflow:hidden; }
.sd-diff-head { background:#f1f5ff; padding:8px 12px; font-size:13px; color:#1f3b66; border-bottom:1px solid #d6e0ff; }
.sd-lines { margin:0; padding:0; list-style:none; font-family:ui-monospace,Menlo,monospace; font-size:13px; }
.sd-line { display:flex; gap:8px; padding:2px 12px; white-space:pre-wrap; }
.sd-line .sd-sign { width:12px; flex:none; color:#888; }
.sd-add { background:#e6f6ec; color:#176c3a; }
.sd-add .sd-sign { color:#176c3a; }
.sd-remove { background:#fdecec; color:#9b1c1c; text-decoration:line-through; }
.sd-remove .sd-sign { color:#9b1c1c; }
.sd-btns { display:flex; gap:8px; padding:10px 12px; background:#fafbff; border-top:1px solid #d6e0ff; }
.sd-btn { padding:7px 16px; border-radius:8px; border:1px solid #ccc; background:#fff; cursor:pointer; font:inherit; font-size:13px; }
.sd-accept { border-color:#2e9e5b; color:#2e9e5b; }
.sd-reject { border-color:#d9534f; color:#d9534f; }
.sd-status { font-size:13px; color:#555; margin-top:10px; }`,
    },
  },

  {
    id: 'ai-slash-commands',
    title: 'Slash command menu',
    difficulty: 'Mid',
    tags: ['AI', 'Forms', 'A11y'],
    prompt:
      'Build a composer where typing "/" at the start of an empty input opens a filterable command menu (e.g. /summarize, /translate, /explain, /fix). As the user types after the slash, filter the list. Arrow Up/Down move the highlight, Enter selects the highlighted command (inserting it into the input), and Escape closes the menu.',
    starter: {
      jsx: `var COMMANDS = [
  { name: 'summarize', desc: 'Summarize the text' },
  { name: 'translate', desc: 'Translate to another language' },
  { name: 'explain', desc: 'Explain in simple terms' },
  { name: 'fix', desc: 'Fix grammar and spelling' }
];

function App() {
  const [value, setValue] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  // TODO: open the menu when value starts with "/"; filter by the text after the
  // slash; support ArrowUp/ArrowDown/Enter/Escape; selecting inserts the command.
  return (
    <div className="slc-wrap">
      <input
        className="slc-input"
        value={value}
        onChange={function (e) { setValue(e.target.value); }}
        placeholder="Type / for commands"
      />
      {/* Render the menu here when open */}
    </div>
  );
}`,
      css: `.slc-wrap { font-family:system-ui; width:min(420px,92vw); position:relative; }
.slc-input { width:100%; box-sizing:border-box; padding:10px 12px; border:1px solid #ccc; border-radius:10px; font:inherit; }
.slc-menu { position:absolute; left:0; right:0; bottom:calc(100% + 6px); background:#fff; border:1px solid #d6e0ff; border-radius:12px; box-shadow:0 6px 20px rgba(0,0,0,.12); overflow:hidden; list-style:none; margin:0; padding:4px; }
.slc-item { display:flex; flex-direction:column; gap:1px; padding:8px 10px; border-radius:8px; cursor:pointer; }
.slc-item.active { background:#eaf2ff; }
.slc-name { font-weight:600; color:#1f3b66; font-size:14px; }
.slc-desc { font-size:12px; color:#777; }
.slc-empty { padding:10px; font-size:13px; color:#888; }`,
    },
    criteria: [
      { group: 'Functional', text: 'Typing "/" at the start opens the command menu.' },
      { group: 'Functional', text: 'Text after the slash filters the command list.' },
      { group: 'Functional', text: 'Arrow Up/Down move the highlight; Enter inserts the highlighted command.' },
      { group: 'Edge cases', text: 'Escape closes the menu; an empty filter result shows a no-matches state.' },
      { group: 'Accessibility', text: 'The menu uses role="listbox"/"option" with aria-activedescendant or aria-selected on the active option.' },
    ],
    hints: [
      'Open the menu when value[0] is "/"; derive the filter query from value.slice(1).',
      'Keep an active index; clamp it within the filtered list and reset it when the filter changes.',
      'In onKeyDown handle ArrowDown/ArrowUp (preventDefault + move active), Enter (select), Escape (close).',
    ],
    solution: {
      jsx: `var COMMANDS = [
  { name: 'summarize', desc: 'Summarize the text' },
  { name: 'translate', desc: 'Translate to another language' },
  { name: 'explain', desc: 'Explain in simple terms' },
  { name: 'fix', desc: 'Fix grammar and spelling' }
];

function App() {
  const [value, setValue] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const query = value.indexOf('/') === 0 ? value.slice(1).toLowerCase() : null;
  const filtered = useMemo(function () {
    if (query === null) return [];
    return COMMANDS.filter(function (c) { return c.name.indexOf(query) === 0; });
  }, [query]);
  useEffect(function () {
    setOpen(query !== null);
    setActive(0);
  }, [query]);
  function select(cmd) {
    setValue('/' + cmd.name + ' ');
    setOpen(false);
    if (inputRef.current) inputRef.current.focus();
  }
  function onKeyDown(e) {
    if (!open || filtered.length === 0) {
      if (e.key === 'Escape') setOpen(false);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive(function (a) { return (a + 1) % filtered.length; });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive(function (a) { return (a - 1 + filtered.length) % filtered.length; });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      select(filtered[active]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
    }
  }
  return (
    <div className="slc-wrap">
      <input
        ref={inputRef}
        className="slc-input"
        value={value}
        role="combobox"
        aria-expanded={open}
        aria-controls="slc-listbox"
        aria-autocomplete="list"
        aria-activedescendant={open && filtered[active] ? 'slc-opt-' + filtered[active].name : undefined}
        aria-label="Message with slash commands"
        onChange={function (e) { setValue(e.target.value); }}
        onKeyDown={onKeyDown}
        placeholder="Type / for commands"
      />
      {open ? (
        filtered.length > 0 ? (
          <ul className="slc-menu" id="slc-listbox" role="listbox" aria-label="Commands">
            {filtered.map(function (c, i) {
              return (
                <li
                  key={c.name}
                  id={'slc-opt-' + c.name}
                  role="option"
                  aria-selected={i === active}
                  className={i === active ? 'slc-item active' : 'slc-item'}
                  onMouseEnter={function () { setActive(i); }}
                  onMouseDown={function (e) { e.preventDefault(); select(c); }}
                >
                  <span className="slc-name">/{c.name}</span>
                  <span className="slc-desc">{c.desc}</span>
                </li>
              );
            })}
          </ul>
        ) : (
          <ul className="slc-menu" id="slc-listbox" role="listbox" aria-label="Commands">
            <li className="slc-empty" role="option" aria-selected={false}>No matching commands</li>
          </ul>
        )
      ) : null}
    </div>
  );
}`,
      css: `.slc-wrap { font-family:system-ui; width:min(420px,92vw); position:relative; }
.slc-input { width:100%; box-sizing:border-box; padding:10px 12px; border:1px solid #ccc; border-radius:10px; font:inherit; }
.slc-menu { position:absolute; left:0; right:0; bottom:calc(100% + 6px); background:#fff; border:1px solid #d6e0ff; border-radius:12px; box-shadow:0 6px 20px rgba(0,0,0,.12); overflow:hidden; list-style:none; margin:0; padding:4px; }
.slc-item { display:flex; flex-direction:column; gap:1px; padding:8px 10px; border-radius:8px; cursor:pointer; }
.slc-item.active { background:#eaf2ff; }
.slc-name { font-weight:600; color:#1f3b66; font-size:14px; }
.slc-desc { font-size:12px; color:#777; }
.slc-empty { padding:10px; font-size:13px; color:#888; }`,
    },
  },

  {
    id: 'ai-citations',
    title: 'Inline citations with sources',
    difficulty: 'Mid',
    tags: ['AI', 'Streaming', 'A11y'],
    prompt:
      'Stream an assistant answer (mock) that contains numbered inline citation markers like [1] [2]. Render each marker as a clickable control. Show a numbered sources panel beside the answer. Clicking an inline marker highlights and scrolls to the matching source; clicking a source highlights it too. Keep it accessible.',
    starter: {
      jsx: `var SOURCES = [
  { id: 1, title: 'React docs: useEffect', url: 'react.dev/useEffect' },
  { id: 2, title: 'MDN: setInterval', url: 'mdn.io/setInterval' },
  { id: 3, title: 'WAI-ARIA: live regions', url: 'w3.org/aria-live' }
];
var ANSWER_TOKENS = ['Effects ', 'run ', 'after ', 'render ', '[1]', ', and ', 'timers ', 'use ', 'setInterval ', '[2]', '. ', 'Announce ', 'updates ', 'with ', 'live ', 'regions ', '[3]', '.'];

function App() {
  const [text, setText] = useState('');
  const [activeSource, setActiveSource] = useState(null);
  // TODO: stream the answer; parse [n] markers into clickable buttons; clicking a
  // marker or a source highlights the matching source.
  return (
    <div className="cit-wrap">
      <div className="cit-answer">{text}</div>
      <ol className="cit-sources" />
    </div>
  );
}`,
      css: `.cit-wrap { font-family:system-ui; width:min(560px,94vw); display:grid; grid-template-columns:1fr 200px; gap:16px; align-items:start; }
.cit-answer { background:#f1f5ff; border:1px solid #d6e0ff; border-radius:14px; padding:12px 14px; color:#1f2937; line-height:1.6; min-height:80px; }
.cit-marker { border:none; background:#dcebff; color:#1f3b66; border-radius:5px; padding:0 5px; margin:0 1px; font-size:.8em; cursor:pointer; vertical-align:super; line-height:1; }
.cit-marker:hover, .cit-marker:focus-visible { background:#bcd8ff; outline:none; }
.cit-sources { list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:8px; }
.cit-src { border:1px solid #e5e7eb; border-radius:10px; padding:8px 10px; background:#fff; cursor:pointer; text-align:left; font:inherit; width:100%; }
.cit-src.active { border-color:#4a90e2; background:#eaf2ff; }
.cit-src-n { font-weight:700; color:#1f3b66; margin-right:6px; }
.cit-src-title { font-size:13px; color:#1f2937; }
.cit-src-url { font-size:11px; color:#888; display:block; margin-top:2px; }
@media (max-width:560px) { .cit-wrap { grid-template-columns:1fr; } }`,
    },
    criteria: [
      { group: 'Functional', text: 'The answer streams in and renders [n] markers as clickable controls.' },
      { group: 'Functional', text: 'Clicking an inline marker highlights the matching source in the panel.' },
      { group: 'Functional', text: 'Clicking a source in the panel highlights it as the active source.' },
      { group: 'Edge cases', text: 'A marker that points to a missing source does nothing harmful (guarded).' },
      { group: 'Accessibility', text: 'Markers and sources are real buttons with descriptive labels (e.g. "Source 1").' },
    ],
    hints: [
      'Parse the accumulated text by splitting on the [n] pattern; render plain segments as text and matches as <button> markers.',
      'Hold an activeSource id in state; both the marker click and source click set it.',
      'Give each source a ref (or id) so you can scrollIntoView when its marker is clicked.',
    ],
    solution: {
      jsx: `var SOURCES = [
  { id: 1, title: 'React docs: useEffect', url: 'react.dev/useEffect' },
  { id: 2, title: 'MDN: setInterval', url: 'mdn.io/setInterval' },
  { id: 3, title: 'WAI-ARIA: live regions', url: 'w3.org/aria-live' }
];
var ANSWER_TOKENS = ['Effects ', 'run ', 'after ', 'render ', '[1]', ', and ', 'timers ', 'use ', 'setInterval ', '[2]', '. ', 'Announce ', 'updates ', 'with ', 'live ', 'regions ', '[3]', '.'];

function App() {
  const [text, setText] = useState('');
  const [activeSource, setActiveSource] = useState(null);
  const idRef = useRef(null);
  const srcRefs = useRef({});
  useEffect(function () {
    var i = 0;
    idRef.current = setInterval(function () {
      if (i >= ANSWER_TOKENS.length) { clearInterval(idRef.current); return; }
      setText(function (t) { return t + ANSWER_TOKENS[i]; });
      i = i + 1;
    }, 200);
    return function () { clearInterval(idRef.current); };
  }, []);
  function focusSource(n) {
    if (!SOURCES.some(function (s) { return s.id === n; })) return;
    setActiveSource(n);
    var el = srcRefs.current[n];
    if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
  }
  function renderAnswer() {
    var nodes = [];
    var rest = text;
    var key = 0;
    while (rest.length > 0) {
      var open = rest.indexOf('[');
      if (open === -1) { nodes.push(rest); break; }
      var close = rest.indexOf(']', open);
      var num = close !== -1 ? parseInt(rest.slice(open + 1, close), 10) : NaN;
      if (close !== -1 && !isNaN(num)) {
        if (open > 0) nodes.push(rest.slice(0, open));
        var n = num;
        nodes.push(
          <button
            key={'m' + (key++)}
            className="cit-marker"
            aria-label={'Source ' + n}
            onClick={function () { focusSource(n); }}
          >{n}</button>
        );
        rest = rest.slice(close + 1);
      } else {
        nodes.push(rest);
        break;
      }
    }
    return nodes;
  }
  return (
    <div className="cit-wrap">
      <div className="cit-answer" aria-live="polite">{renderAnswer()}</div>
      <ol className="cit-sources" aria-label="Sources">
        {SOURCES.map(function (s) {
          return (
            <li key={s.id}>
              <button
                ref={function (el) { srcRefs.current[s.id] = el; }}
                className={activeSource === s.id ? 'cit-src active' : 'cit-src'}
                aria-pressed={activeSource === s.id}
                aria-label={'Source ' + s.id + ': ' + s.title}
                onClick={function () { setActiveSource(s.id); }}
              >
                <span className="cit-src-n">{s.id}.</span>
                <span className="cit-src-title">{s.title}</span>
                <span className="cit-src-url">{s.url}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}`,
      css: `.cit-wrap { font-family:system-ui; width:min(560px,94vw); display:grid; grid-template-columns:1fr 200px; gap:16px; align-items:start; }
.cit-answer { background:#f1f5ff; border:1px solid #d6e0ff; border-radius:14px; padding:12px 14px; color:#1f2937; line-height:1.6; min-height:80px; }
.cit-marker { border:none; background:#dcebff; color:#1f3b66; border-radius:5px; padding:0 5px; margin:0 1px; font-size:.8em; cursor:pointer; vertical-align:super; line-height:1; }
.cit-marker:hover, .cit-marker:focus-visible { background:#bcd8ff; outline:none; }
.cit-sources { list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:8px; }
.cit-src { border:1px solid #e5e7eb; border-radius:10px; padding:8px 10px; background:#fff; cursor:pointer; text-align:left; font:inherit; width:100%; }
.cit-src.active { border-color:#4a90e2; background:#eaf2ff; }
.cit-src-n { font-weight:700; color:#1f3b66; margin-right:6px; }
.cit-src-title { font-size:13px; color:#1f2937; }
.cit-src-url { font-size:11px; color:#888; display:block; margin-top:2px; }
@media (max-width:560px) { .cit-wrap { grid-template-columns:1fr; } }`,
    },
  },

  {
    id: 'ai-retry-backoff',
    title: 'Retry with exponential backoff',
    difficulty: 'Mid',
    tags: ['AI', 'State', 'A11y'],
    prompt:
      'A mock request fails its first couple of attempts, then succeeds. On failure show an error state and schedule an automatic retry with exponential backoff (2s, 4s, 8s) shown as a live countdown. Offer a "Retry now" button that skips the wait. Show a success state once it resolves. Surface attempt count and state changes to assistive tech.',
    starter: {
      jsx: `function mockRequest(attempt, onResult) {
  // Fails on attempts 1 and 2, succeeds on attempt 3+. Vary by attempt, not random.
  var id = setTimeout(function () {
    onResult(attempt >= 3 ? { ok: true } : { ok: false });
  }, 500);
  return function cancel() { clearTimeout(id); };
}

function App() {
  const [attempt, setAttempt] = useState(1);
  const [status, setStatus] = useState('loading'); // loading | error | success
  const [countdown, setCountdown] = useState(0);
  // TODO: run the request; on failure schedule a backoff retry (2s,4s,8s) with a
  // live countdown and a manual "Retry now"; show success when it resolves.
  return (
    <div className="rb-wrap">
      <div className="rb-status">{status}</div>
    </div>
  );
}`,
      css: `.rb-wrap { font-family:system-ui; width:min(440px,92vw); border:1px solid #e5e7eb; border-radius:12px; padding:16px; background:#fff; }
.rb-row { display:flex; align-items:center; gap:8px; }
.rb-spinner { width:18px; height:18px; border:3px solid #d6e0ff; border-top-color:#4a90e2; border-radius:50%; animation:rb-spin 0.8s linear infinite; }
@keyframes rb-spin { to { transform:rotate(360deg); } }
.rb-title { font-weight:600; color:#1f2937; }
.rb-title.err { color:#b42318; }
.rb-title.ok { color:#176c3a; }
.rb-sub { font-size:13px; color:#666; margin:8px 0 0; }
.rb-btn { margin-top:12px; padding:8px 16px; border:1px solid #4a90e2; border-radius:8px; background:#fff; color:#1f3b66; cursor:pointer; font:inherit; }
.rb-btn:hover { background:#eaf2ff; }`,
    },
    criteria: [
      { group: 'Functional', text: 'The request fails the first attempts and the UI shows an error state.' },
      { group: 'Functional', text: 'After a failure a retry is scheduled with exponential backoff (2s, 4s, 8s).' },
      { group: 'Functional', text: 'A live countdown ticks down and "Retry now" triggers the retry immediately.' },
      { group: 'Edge cases', text: 'Timers are cleared on unmount and when retrying early so no stray retries fire.' },
      { group: 'Accessibility', text: 'Status and attempt changes are announced via a polite live region (role="status").' },
    ],
    hints: [
      'Backoff delay in ms: Math.pow(2, attempt) * 1000 (2s, 4s, 8s for attempts 1, 2, 3).',
      'Run a setInterval to decrement the countdown each second; when it reaches 0, fire the retry by bumping attempt.',
      'Keep request-cancel and timer ids in refs and clear them in cleanup and before any new retry.',
    ],
    solution: {
      jsx: `function mockRequest(attempt, onResult) {
  var id = setTimeout(function () {
    onResult(attempt >= 3 ? { ok: true } : { ok: false });
  }, 500);
  return function cancel() { clearTimeout(id); };
}

function App() {
  const [attempt, setAttempt] = useState(1);
  const [status, setStatus] = useState('loading');
  const [countdown, setCountdown] = useState(0);
  const cancelRef = useRef(null);
  const tickRef = useRef(null);
  function clearTick() { if (tickRef.current) { clearInterval(tickRef.current); tickRef.current = null; } }
  function retryNow() {
    clearTick();
    setCountdown(0);
    setAttempt(function (a) { return a + 1; });
  }
  useEffect(function () {
    setStatus('loading');
    if (cancelRef.current) cancelRef.current();
    cancelRef.current = mockRequest(attempt, function (res) {
      if (res.ok) {
        setStatus('success');
      } else {
        setStatus('error');
        var wait = Math.pow(2, attempt);
        setCountdown(wait);
        clearTick();
        tickRef.current = setInterval(function () {
          setCountdown(function (c) {
            if (c <= 1) {
              clearTick();
              setAttempt(function (a) { return a + 1; });
              return 0;
            }
            return c - 1;
          });
        }, 1000);
      }
    });
    return function () {
      if (cancelRef.current) cancelRef.current();
      clearTick();
    };
  }, [attempt]);
  return (
    <div className="rb-wrap">
      <div role="status" aria-live="polite">
        {status === 'loading' ? (
          <div className="rb-row">
            <span className="rb-spinner" aria-hidden="true" />
            <span className="rb-title">Loading (attempt {attempt})...</span>
          </div>
        ) : null}
        {status === 'error' ? (
          <div>
            <div className="rb-row"><span className="rb-title err">Request failed (attempt {attempt})</span></div>
            <p className="rb-sub">Retrying in {countdown} second{countdown === 1 ? '' : 's'}...</p>
          </div>
        ) : null}
        {status === 'success' ? (
          <div className="rb-row"><span className="rb-title ok">Success after {attempt} attempt{attempt === 1 ? '' : 's'}.</span></div>
        ) : null}
      </div>
      {status === 'error' ? (
        <button className="rb-btn" onClick={retryNow}>Retry now</button>
      ) : null}
    </div>
  );
}`,
      css: `.rb-wrap { font-family:system-ui; width:min(440px,92vw); border:1px solid #e5e7eb; border-radius:12px; padding:16px; background:#fff; }
.rb-row { display:flex; align-items:center; gap:8px; }
.rb-spinner { width:18px; height:18px; border:3px solid #d6e0ff; border-top-color:#4a90e2; border-radius:50%; animation:rb-spin 0.8s linear infinite; }
@keyframes rb-spin { to { transform:rotate(360deg); } }
.rb-title { font-weight:600; color:#1f2937; }
.rb-title.err { color:#b42318; }
.rb-title.ok { color:#176c3a; }
.rb-sub { font-size:13px; color:#666; margin:8px 0 0; }
.rb-btn { margin-top:12px; padding:8px 16px; border:1px solid #4a90e2; border-radius:8px; background:#fff; color:#1f3b66; cursor:pointer; font:inherit; }
.rb-btn:hover { background:#eaf2ff; }`,
    },
  },

  {
    id: 'ai-response-versions',
    title: 'Regenerate & compare versions',
    difficulty: 'Senior',
    tags: ['AI', 'State', 'Streaming'],
    prompt:
      'An assistant answer can be Regenerated (mock) to produce alternate versions. Keep every version in state and let the user page between them with a "‹ 2 / 3 ›" control. Regenerate appends a new version and jumps to it; the prev/next arrows navigate without losing any version. Show which version is currently active.',
    starter: {
      jsx: `var VARIANTS = [
  'Paris is the capital of France.',
  'The capital of France is Paris, a city on the Seine.',
  'France is governed from its capital, Paris.'
];

function App() {
  const [versions, setVersions] = useState([VARIANTS[0]]);
  const [index, setIndex] = useState(0);
  // TODO: Regenerate appends the next variant and selects it. Prev/next arrows
  // move through versions. Show "n / total" and the active version's text.
  return (
    <div className="rv-wrap">
      <div className="rv-bubble">{versions[index]}</div>
    </div>
  );
}`,
      css: `.rv-wrap { font-family:system-ui; width:min(460px,92vw); }
.rv-bubble { background:#f1f5ff; border:1px solid #d6e0ff; border-radius:14px; padding:12px 14px; color:#1f2937; line-height:1.55; min-height:48px; }
.rv-bar { display:flex; align-items:center; justify-content:space-between; margin-top:12px; }
.rv-pager { display:flex; align-items:center; gap:6px; }
.rv-arrow { width:30px; height:30px; border:1px solid #ccc; border-radius:8px; background:#fff; cursor:pointer; font-size:15px; line-height:1; }
.rv-arrow:disabled { opacity:.4; cursor:not-allowed; }
.rv-count { font-size:13px; color:#555; min-width:48px; text-align:center; }
.rv-regen { padding:8px 16px; border:1px solid #4a90e2; border-radius:8px; background:#fff; color:#1f3b66; cursor:pointer; font:inherit; }
.rv-regen:disabled { opacity:.5; cursor:not-allowed; }`,
    },
    criteria: [
      { group: 'Functional', text: 'Regenerate produces a new version, appends it, and makes it active.' },
      { group: 'Functional', text: 'Prev/next arrows move between versions without discarding any.' },
      { group: 'Functional', text: 'The control shows the active version number and total (e.g. 2 / 3).' },
      { group: 'Edge cases', text: 'Prev is disabled on the first version and next on the last; the active text updates with navigation.' },
      { group: 'Accessibility', text: 'Arrows and Regenerate are real buttons with accessible labels; the active version is announced.' },
    ],
    hints: [
      'Store versions as an array and a current index; the visible text is versions[index].',
      'Regenerate: pick the next variant (by versions.length, clamped) via mock streaming, append it, set index to the new last.',
      'Disable prev when index === 0 and next when index === versions.length - 1.',
    ],
    solution: {
      jsx: `var VARIANTS = [
  'Paris is the capital of France.',
  'The capital of France is Paris, a city on the Seine.',
  'France is governed from its capital, Paris.',
  'In France, the seat of government is Paris.'
];

function App() {
  const [versions, setVersions] = useState([VARIANTS[0]]);
  const [index, setIndex] = useState(0);
  const [streaming, setStreaming] = useState(false);
  const idRef = useRef(null);
  function regenerate() {
    if (streaming) return;
    var next = VARIANTS[versions.length % VARIANTS.length];
    var newIndex = versions.length;
    setVersions(function (v) { return v.concat(['']); });
    setIndex(newIndex);
    setStreaming(true);
    var words = next.split(' ');
    var i = 0;
    if (idRef.current) clearInterval(idRef.current);
    idRef.current = setInterval(function () {
      if (i >= words.length) { clearInterval(idRef.current); idRef.current = null; setStreaming(false); return; }
      var w = words[i];
      setVersions(function (v) {
        var copy = v.slice();
        copy[newIndex] = copy[newIndex] ? copy[newIndex] + ' ' + w : w;
        return copy;
      });
      i = i + 1;
    }, 120);
  }
  useEffect(function () { return function () { if (idRef.current) clearInterval(idRef.current); }; }, []);
  var total = versions.length;
  return (
    <div className="rv-wrap">
      <div className="rv-bubble" aria-live="polite">{versions[index] || ' '}</div>
      <div className="rv-bar">
        <div className="rv-pager">
          <button
            className="rv-arrow"
            aria-label="Previous version"
            disabled={index === 0}
            onClick={function () { setIndex(function (i) { return Math.max(0, i - 1); }); }}
          >&lsaquo;</button>
          <span className="rv-count" role="status" aria-label={'Version ' + (index + 1) + ' of ' + total}>{index + 1} / {total}</span>
          <button
            className="rv-arrow"
            aria-label="Next version"
            disabled={index === total - 1}
            onClick={function () { setIndex(function (i) { return Math.min(total - 1, i + 1); }); }}
          >&rsaquo;</button>
        </div>
        <button className="rv-regen" onClick={regenerate} disabled={streaming}>Regenerate</button>
      </div>
    </div>
  );
}`,
      css: `.rv-wrap { font-family:system-ui; width:min(460px,92vw); }
.rv-bubble { background:#f1f5ff; border:1px solid #d6e0ff; border-radius:14px; padding:12px 14px; color:#1f2937; line-height:1.55; min-height:48px; }
.rv-bar { display:flex; align-items:center; justify-content:space-between; margin-top:12px; }
.rv-pager { display:flex; align-items:center; gap:6px; }
.rv-arrow { width:30px; height:30px; border:1px solid #ccc; border-radius:8px; background:#fff; cursor:pointer; font-size:15px; line-height:1; }
.rv-arrow:disabled { opacity:.4; cursor:not-allowed; }
.rv-count { font-size:13px; color:#555; min-width:48px; text-align:center; }
.rv-regen { padding:8px 16px; border:1px solid #4a90e2; border-radius:8px; background:#fff; color:#1f3b66; cursor:pointer; font:inherit; }
.rv-regen:disabled { opacity:.5; cursor:not-allowed; }`,
    },
  },
];
