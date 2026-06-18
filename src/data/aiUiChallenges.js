// AI-focused UI machine-coding challenges for Frontload (senior frontend prep).
// Each challenge's `jsx` runs in a sandboxed iframe that prepends
//   const {useState,useEffect,useRef,useMemo,useCallback,useReducer,useContext,createContext,Fragment,memo} = React;
// and renders a component that MUST be named `App`. So: no imports, no exports,
// just define function App() {...} (plus optional helpers/consts above it).
//
// CODE-STRING RULES: the jsx/css values are template-literal strings. Their
// CONTENT must NOT use backticks, ${ } interpolation, or backslashes. Build
// dynamic strings with concatenation ('Step ' + (i + 1)); never use "\n" escapes.
// No network: every streaming challenge ships a deterministic setTimeout/
// setInterval mock over a hardcoded array of tokens.

export const aiUiChallenges = [
  // ---------------------------------------------------------------- CORE ----
  {
    id: 'ai-stream-bubble',
    title: 'Streaming message bubble',
    difficulty: 'Core',
    tags: ['AI', 'Streaming', 'State'],
    prompt:
      'Render an assistant message that streams in token-by-token from a mock stream. While tokens are still arriving, show a blinking caret at the end of the text. When the stream completes, hide the caret. Provide a button to replay the stream.',
    starter: {
      jsx: `function mockStream(onToken, onDone) {
  // Emits tokens one at a time with a small delay, then signals completion.
  var tokens = ['Hello', ' there', '! ', 'I am ', 'streaming ', 'one ', 'token ', 'at ', 'a ', 'time.'];
  var i = 0;
  var id = setInterval(function () {
    if (i >= tokens.length) { clearInterval(id); onDone(); return; }
    onToken(tokens[i]);
    i = i + 1;
  }, 220);
  return function cancel() { clearInterval(id); };
}

function App() {
  const [text, setText] = useState('');
  const [streaming, setStreaming] = useState(false);
  // TODO: on mount (and on replay) start mockStream, append each token to text,
  // set streaming false on done, and render a blinking caret while streaming.
  return (
    <div className="sb-wrap">
      <div className="sb-bubble">{text}</div>
      <button className="sb-btn">Replay</button>
    </div>
  );
}`,
      css: `.sb-wrap { font-family:system-ui; width:min(440px,92vw); }
.sb-bubble { background:#f1f5ff; border:1px solid #d6e0ff; border-radius:14px; padding:12px 14px; color:#1f2937; min-height:24px; line-height:1.5; }
.sb-caret { display:inline-block; width:8px; height:1.05em; margin-left:2px; background:#4a90e2; vertical-align:text-bottom; animation:sb-blink 1s steps(1) infinite; }
@keyframes sb-blink { 50% { opacity:0; } }
.sb-btn { margin-top:12px; padding:8px 16px; border:1px solid #ccc; border-radius:8px; background:#fff; cursor:pointer; }
.sb-btn:disabled { opacity:.45; cursor:not-allowed; }`,
    },
    criteria: [
      { group: 'Functional', text: 'Tokens appear incrementally rather than all at once.' },
      { group: 'Functional', text: 'A blinking caret is shown while streaming and removed when the stream completes.' },
      { group: 'Functional', text: 'Replay clears the text and re-runs the stream from the start.' },
      { group: 'Edge cases', text: 'Replaying mid-stream cancels the previous stream so tokens do not interleave.' },
      { group: 'Accessibility', text: 'The streaming text region is announced (aria-live) as it updates.' },
    ],
    hints: [
      'Append tokens with the functional updater: setText(function (t) { return t + token; }).',
      'Keep the cancel function returned by mockStream in a ref so you can stop it before replaying.',
      'Render the caret as a sibling span shown only while streaming; animate it with CSS keyframes.',
    ],
    solution: {
      jsx: `function mockStream(onToken, onDone) {
  var tokens = ['Hello', ' there', '! ', 'I am ', 'streaming ', 'one ', 'token ', 'at ', 'a ', 'time.'];
  var i = 0;
  var id = setInterval(function () {
    if (i >= tokens.length) { clearInterval(id); onDone(); return; }
    onToken(tokens[i]);
    i = i + 1;
  }, 220);
  return function cancel() { clearInterval(id); };
}

function App() {
  const [text, setText] = useState('');
  const [streaming, setStreaming] = useState(false);
  const cancelRef = useRef(null);
  const start = useCallback(function () {
    if (cancelRef.current) cancelRef.current();
    setText('');
    setStreaming(true);
    cancelRef.current = mockStream(
      function (tok) { setText(function (t) { return t + tok; }); },
      function () { setStreaming(false); cancelRef.current = null; }
    );
  }, []);
  useEffect(function () {
    start();
    return function () { if (cancelRef.current) cancelRef.current(); };
  }, [start]);
  return (
    <div className="sb-wrap">
      <div className="sb-bubble" aria-live="polite">
        {text}
        {streaming ? <span className="sb-caret" aria-hidden="true" /> : null}
      </div>
      <button className="sb-btn" onClick={start} disabled={streaming}>Replay</button>
    </div>
  );
}`,
      css: `.sb-wrap { font-family:system-ui; width:min(440px,92vw); }
.sb-bubble { background:#f1f5ff; border:1px solid #d6e0ff; border-radius:14px; padding:12px 14px; color:#1f2937; min-height:24px; line-height:1.5; }
.sb-caret { display:inline-block; width:8px; height:1.05em; margin-left:2px; background:#4a90e2; vertical-align:text-bottom; animation:sb-blink 1s steps(1) infinite; }
@keyframes sb-blink { 50% { opacity:0; } }
.sb-btn { margin-top:12px; padding:8px 16px; border:1px solid #ccc; border-radius:8px; background:#fff; cursor:pointer; }
.sb-btn:disabled { opacity:.45; cursor:not-allowed; }`,
    },
  },

  {
    id: 'ai-chat-composer',
    title: 'Auto-growing chat composer',
    difficulty: 'Core',
    tags: ['AI', 'Forms', 'A11y'],
    prompt:
      'Build a chat composer textarea that grows with its content up to a max height, then scrolls. Enter sends the message and Shift+Enter inserts a newline. The composer is disabled while a reply is "streaming". Show an approximate token counter (about one token per 4 characters).',
    starter: {
      jsx: `function App() {
  const [value, setValue] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [sent, setSent] = useState([]);
  const taRef = useRef(null);
  // TODO: auto-grow the textarea, handle Enter vs Shift+Enter, disable while
  // streaming, and show an approximate token count.
  return (
    <div className="cc-wrap">
      <ul className="cc-sent">{sent.map((m, i) => <li key={i}>{m}</li>)}</ul>
      <textarea ref={taRef} className="cc-ta" value={value} onChange={function (e) { setValue(e.target.value); }} />
      <div className="cc-row">
        <span className="cc-count">0 tokens</span>
        <button className="cc-send">Send</button>
      </div>
    </div>
  );
}`,
      css: `.cc-wrap { font-family:system-ui; width:min(460px,92vw); }
.cc-sent { list-style:none; margin:0 0 10px; padding:0; display:flex; flex-direction:column; gap:6px; }
.cc-sent li { background:#e7f0ff; border-radius:10px; padding:8px 12px; align-self:flex-end; max-width:80%; color:#1f2937; }
.cc-ta { width:100%; box-sizing:border-box; resize:none; overflow-y:auto; min-height:42px; max-height:140px; padding:10px 12px; border:1px solid #ccc; border-radius:10px; font:inherit; line-height:1.4; }
.cc-ta:disabled { background:#f5f5f5; }
.cc-row { display:flex; align-items:center; justify-content:space-between; margin-top:8px; }
.cc-count { font-size:12px; color:#777; }
.cc-send { padding:8px 16px; border:none; border-radius:8px; background:#4a90e2; color:#fff; cursor:pointer; }
.cc-send:disabled { opacity:.45; cursor:not-allowed; }`,
    },
    criteria: [
      { group: 'Functional', text: 'The textarea height grows with content up to a max, then scrolls.' },
      { group: 'Functional', text: 'Enter sends the message; Shift+Enter inserts a newline without sending.' },
      { group: 'Functional', text: 'An approximate token count updates as the user types.' },
      { group: 'Edge cases', text: 'Sending an empty or whitespace-only message is prevented.' },
      { group: 'Accessibility', text: 'The composer and Send button are disabled while a reply is streaming.' },
    ],
    hints: [
      'Auto-grow by resetting style.height to auto then setting it to scrollHeight in an effect on value.',
      'In onKeyDown, send when e.key is Enter and not e.shiftKey, and call e.preventDefault().',
      'Approximate tokens with Math.ceil(value.trim().length / 4).',
    ],
    solution: {
      jsx: `function App() {
  const [value, setValue] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [sent, setSent] = useState([]);
  const taRef = useRef(null);
  useEffect(function () {
    var el = taRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 140) + 'px';
  }, [value]);
  const tokens = Math.ceil(value.trim().length / 4);
  function send() {
    var text = value.trim();
    if (!text || streaming) return;
    setSent(function (s) { return s.concat([text]); });
    setValue('');
    setStreaming(true);
    // Mock a streaming reply that locks the composer briefly.
    setTimeout(function () { setStreaming(false); }, 1200);
  }
  function onKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  }
  return (
    <div className="cc-wrap">
      <ul className="cc-sent">{sent.map(function (m, i) { return <li key={i}>{m}</li>; })}</ul>
      <textarea
        ref={taRef}
        className="cc-ta"
        value={value}
        disabled={streaming}
        placeholder={streaming ? 'Waiting for reply...' : 'Message the assistant'}
        aria-label="Message the assistant"
        onChange={function (e) { setValue(e.target.value); }}
        onKeyDown={onKeyDown}
      />
      <div className="cc-row">
        <span className="cc-count">{tokens} {tokens === 1 ? 'token' : 'tokens'}</span>
        <button className="cc-send" onClick={send} disabled={streaming || !value.trim()}>Send</button>
      </div>
    </div>
  );
}`,
      css: `.cc-wrap { font-family:system-ui; width:min(460px,92vw); }
.cc-sent { list-style:none; margin:0 0 10px; padding:0; display:flex; flex-direction:column; gap:6px; }
.cc-sent li { background:#e7f0ff; border-radius:10px; padding:8px 12px; align-self:flex-end; max-width:80%; color:#1f2937; white-space:pre-wrap; }
.cc-ta { width:100%; box-sizing:border-box; resize:none; overflow-y:auto; min-height:42px; max-height:140px; padding:10px 12px; border:1px solid #ccc; border-radius:10px; font:inherit; line-height:1.4; }
.cc-ta:disabled { background:#f5f5f5; }
.cc-row { display:flex; align-items:center; justify-content:space-between; margin-top:8px; }
.cc-count { font-size:12px; color:#777; }
.cc-send { padding:8px 16px; border:none; border-radius:8px; background:#4a90e2; color:#fff; cursor:pointer; }
.cc-send:disabled { opacity:.45; cursor:not-allowed; }`,
    },
  },

  {
    id: 'ai-typing-indicator',
    title: 'Typing indicator',
    difficulty: 'Core',
    tags: ['AI', 'Streaming', 'A11y'],
    prompt:
      'Show an animated typing indicator (three bouncing dots) only while the assistant is preparing the first token of a reply. Once the first token arrives, hide the indicator and show the streamed text. Include a button to trigger a new reply.',
    starter: {
      jsx: `function App() {
  const [pending, setPending] = useState(false);
  const [text, setText] = useState('');
  // TODO: when asking, set pending=true; after a delay the first token arrives,
  // then hide the indicator and stream the rest of the text.
  return (
    <div className="ti-wrap">
      <button className="ti-btn">Ask</button>
      <div className="ti-bubble">
        {/* Show three bouncing dots while pending, otherwise the text */}
        {text}
      </div>
    </div>
  );
}`,
      css: `.ti-wrap { font-family:system-ui; width:min(420px,92vw); }
.ti-btn { padding:8px 16px; border:none; border-radius:8px; background:#4a90e2; color:#fff; cursor:pointer; margin-bottom:12px; }
.ti-btn:disabled { opacity:.45; cursor:not-allowed; }
.ti-bubble { background:#f1f5ff; border:1px solid #d6e0ff; border-radius:14px; padding:12px 14px; min-height:24px; color:#1f2937; line-height:1.5; }
.ti-dots { display:inline-flex; gap:5px; }
.ti-dots span { width:8px; height:8px; border-radius:50%; background:#9bb4dd; animation:ti-bounce 1.2s infinite ease-in-out; }
.ti-dots span:nth-child(2) { animation-delay:.15s; }
.ti-dots span:nth-child(3) { animation-delay:.3s; }
@keyframes ti-bounce { 0%,80%,100% { transform:translateY(0); opacity:.5; } 40% { transform:translateY(-5px); opacity:1; } }`,
    },
    criteria: [
      { group: 'Functional', text: 'The three-dot indicator is shown only before the first token arrives.' },
      { group: 'Functional', text: 'When the first token arrives the indicator disappears and text streams in.' },
      { group: 'Edge cases', text: 'Triggering a new reply while one is pending does not stack indicators.' },
      { group: 'Accessibility', text: 'The pending state is announced (e.g. aria-label "Assistant is typing").' },
    ],
    hints: [
      'Track two flags: pending (awaiting first token) and the accumulated text.',
      'Use a setTimeout to simulate latency before the first token, then setInterval to stream the rest.',
      'Animate the dots purely in CSS with staggered animation-delay values.',
    ],
    solution: {
      jsx: `function App() {
  const [pending, setPending] = useState(false);
  const [text, setText] = useState('');
  const timers = useRef([]);
  function clearAll() { timers.current.forEach(function (t) { clearTimeout(t); clearInterval(t); }); timers.current = []; }
  function ask() {
    clearAll();
    setText('');
    setPending(true);
    var tokens = ['Sure', ', here ', 'is ', 'the ', 'answer ', 'you ', 'asked ', 'for.'];
    var first = setTimeout(function () {
      setPending(false);
      var i = 0;
      var id = setInterval(function () {
        if (i >= tokens.length) { clearInterval(id); return; }
        setText(function (t) { return t + tokens[i]; });
        i = i + 1;
      }, 200);
      timers.current.push(id);
    }, 1100);
    timers.current.push(first);
  }
  useEffect(function () { return clearAll; }, []);
  return (
    <div className="ti-wrap">
      <button className="ti-btn" onClick={ask} disabled={pending}>Ask</button>
      <div className="ti-bubble" aria-live="polite">
        {pending
          ? <span className="ti-dots" role="status" aria-label="Assistant is typing"><span /><span /><span /></span>
          : text}
      </div>
    </div>
  );
}`,
      css: `.ti-wrap { font-family:system-ui; width:min(420px,92vw); }
.ti-btn { padding:8px 16px; border:none; border-radius:8px; background:#4a90e2; color:#fff; cursor:pointer; margin-bottom:12px; }
.ti-btn:disabled { opacity:.45; cursor:not-allowed; }
.ti-bubble { background:#f1f5ff; border:1px solid #d6e0ff; border-radius:14px; padding:12px 14px; min-height:24px; color:#1f2937; line-height:1.5; }
.ti-dots { display:inline-flex; gap:5px; }
.ti-dots span { width:8px; height:8px; border-radius:50%; background:#9bb4dd; animation:ti-bounce 1.2s infinite ease-in-out; }
.ti-dots span:nth-child(2) { animation-delay:.15s; }
.ti-dots span:nth-child(3) { animation-delay:.3s; }
@keyframes ti-bounce { 0%,80%,100% { transform:translateY(0); opacity:.5; } 40% { transform:translateY(-5px); opacity:1; } }`,
    },
  },

  // ----------------------------------------------------------------- MID ----
  {
    id: 'ai-chat-thread',
    title: 'Chat thread with autoscroll',
    difficulty: 'Mid',
    tags: ['AI', 'Streaming', 'State'],
    prompt:
      'Build a full chat thread: a scrollable message list, a composer, and a mock streaming assistant reply. Add the user message optimistically, then stream the assistant reply. Autoscroll to the bottom while pinned to it, but if the user scrolls up show a "Jump to latest" button instead of yanking them down.',
    starter: {
      jsx: `function App() {
  const [messages, setMessages] = useState([]);
  const [value, setValue] = useState('');
  const listRef = useRef(null);
  // TODO: send adds an optimistic user message then streams an assistant reply.
  // Track whether the user is pinned to the bottom; autoscroll only when pinned,
  // otherwise show a Jump-to-latest button.
  return (
    <div className="ct-wrap">
      <div className="ct-list" ref={listRef}>
        {messages.map(function (m, i) { return <div key={i} className={'ct-msg ct-' + m.role}>{m.text}</div>; })}
      </div>
      <form className="ct-form" onSubmit={function (e) { e.preventDefault(); }}>
        <input className="ct-input" value={value} onChange={function (e) { setValue(e.target.value); }} />
        <button className="ct-send">Send</button>
      </form>
    </div>
  );
}`,
      css: `.ct-wrap { font-family:system-ui; width:min(460px,92vw); position:relative; }
.ct-list { height:280px; overflow-y:auto; border:1px solid #e5e7eb; border-radius:12px; padding:12px; display:flex; flex-direction:column; gap:8px; background:#fff; }
.ct-msg { max-width:80%; padding:8px 12px; border-radius:12px; line-height:1.45; white-space:pre-wrap; }
.ct-user { align-self:flex-end; background:#4a90e2; color:#fff; }
.ct-assistant { align-self:flex-start; background:#f1f5ff; color:#1f2937; }
.ct-form { display:flex; gap:8px; margin-top:10px; }
.ct-input { flex:1; padding:9px 12px; border:1px solid #ccc; border-radius:10px; font:inherit; }
.ct-send { padding:9px 16px; border:none; border-radius:10px; background:#4a90e2; color:#fff; cursor:pointer; }
.ct-jump { position:absolute; left:50%; transform:translateX(-50%); bottom:64px; padding:6px 14px; border:none; border-radius:999px; background:#1f2937; color:#fff; font-size:13px; cursor:pointer; box-shadow:0 2px 8px rgba(0,0,0,.2); }`,
    },
    criteria: [
      { group: 'Functional', text: 'Sending adds the user message immediately and streams an assistant reply.' },
      { group: 'Functional', text: 'When pinned to the bottom, new tokens keep the view scrolled to the latest.' },
      { group: 'Functional', text: 'Scrolling up reveals a "Jump to latest" button and suppresses autoscroll.' },
      { group: 'Edge cases', text: 'Clicking "Jump to latest" scrolls to the bottom and hides the button.' },
      { group: 'Accessibility', text: 'The message list is scrollable and reachable; the jump button has clear text.' },
    ],
    hints: [
      'Determine "pinned" by comparing scrollTop + clientHeight to scrollHeight (within a small threshold) on scroll.',
      'After messages change, only set scrollTop = scrollHeight when pinned is true.',
      'Stream the reply by appending tokens to the last assistant message via the functional updater.',
    ],
    solution: {
      jsx: `var REPLY = ['Thanks ', 'for ', 'the ', 'message. ', 'Here ', 'is ', 'a ', 'streamed ', 'reply ', 'token ', 'by ', 'token.'];

function App() {
  const [messages, setMessages] = useState([]);
  const [value, setValue] = useState('');
  const [pinned, setPinned] = useState(true);
  const listRef = useRef(null);
  const timer = useRef(null);
  useEffect(function () {
    if (pinned && listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, pinned]);
  function onScroll() {
    var el = listRef.current;
    var atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
    setPinned(atBottom);
  }
  function jump() {
    var el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
    setPinned(true);
  }
  function send(e) {
    e.preventDefault();
    var text = value.trim();
    if (!text) return;
    setValue('');
    setMessages(function (m) { return m.concat([{ role: 'user', text: text }, { role: 'assistant', text: '' }]); });
    var i = 0;
    if (timer.current) clearInterval(timer.current);
    timer.current = setInterval(function () {
      if (i >= REPLY.length) { clearInterval(timer.current); return; }
      var tok = REPLY[i];
      setMessages(function (m) {
        var copy = m.slice();
        var last = copy[copy.length - 1];
        copy[copy.length - 1] = { role: 'assistant', text: last.text + tok };
        return copy;
      });
      i = i + 1;
    }, 160);
  }
  useEffect(function () { return function () { if (timer.current) clearInterval(timer.current); }; }, []);
  return (
    <div className="ct-wrap">
      <div className="ct-list" ref={listRef} onScroll={onScroll}>
        {messages.map(function (m, i) { return <div key={i} className={'ct-msg ct-' + m.role}>{m.text}</div>; })}
      </div>
      {!pinned ? <button className="ct-jump" onClick={jump}>Jump to latest</button> : null}
      <form className="ct-form" onSubmit={send}>
        <input className="ct-input" value={value} aria-label="Message" onChange={function (e) { setValue(e.target.value); }} placeholder="Say something" />
        <button className="ct-send" type="submit">Send</button>
      </form>
    </div>
  );
}`,
      css: `.ct-wrap { font-family:system-ui; width:min(460px,92vw); position:relative; }
.ct-list { height:280px; overflow-y:auto; border:1px solid #e5e7eb; border-radius:12px; padding:12px; display:flex; flex-direction:column; gap:8px; background:#fff; }
.ct-msg { max-width:80%; padding:8px 12px; border-radius:12px; line-height:1.45; white-space:pre-wrap; }
.ct-user { align-self:flex-end; background:#4a90e2; color:#fff; }
.ct-assistant { align-self:flex-start; background:#f1f5ff; color:#1f2937; }
.ct-form { display:flex; gap:8px; margin-top:10px; }
.ct-input { flex:1; padding:9px 12px; border:1px solid #ccc; border-radius:10px; font:inherit; }
.ct-send { padding:9px 16px; border:none; border-radius:10px; background:#4a90e2; color:#fff; cursor:pointer; }
.ct-jump { position:absolute; left:50%; transform:translateX(-50%); bottom:64px; padding:6px 14px; border:none; border-radius:999px; background:#1f2937; color:#fff; font-size:13px; cursor:pointer; box-shadow:0 2px 8px rgba(0,0,0,.2); }`,
    },
  },

  {
    id: 'ai-stop-regenerate',
    title: 'Stop & Regenerate',
    difficulty: 'Mid',
    tags: ['AI', 'Streaming', 'State'],
    prompt:
      'Stream an assistant reply with a button that reads "Stop" while streaming (aborting the in-flight stream mid-way) and "Regenerate" once finished or stopped. Regenerate discards the partial text and re-runs the same assistant turn from scratch.',
    starter: {
      jsx: `function App() {
  const [text, setText] = useState('');
  const [streaming, setStreaming] = useState(false);
  // TODO: start streaming on Regenerate; Stop aborts the in-flight stream and
  // keeps whatever has streamed so far.
  return (
    <div className="sr-wrap">
      <div className="sr-bubble">{text}</div>
      <button className="sr-btn">Regenerate</button>
    </div>
  );
}`,
      css: `.sr-wrap { font-family:system-ui; width:min(440px,92vw); }
.sr-bubble { background:#f1f5ff; border:1px solid #d6e0ff; border-radius:14px; padding:12px 14px; min-height:48px; color:#1f2937; line-height:1.5; }
.sr-btn { margin-top:12px; padding:8px 18px; border:1px solid #ccc; border-radius:8px; background:#fff; cursor:pointer; }
.sr-btn.stop { border-color:#d9534f; color:#d9534f; }`,
    },
    criteria: [
      { group: 'Functional', text: 'Regenerate streams a reply token by token and clears any previous text first.' },
      { group: 'Functional', text: 'While streaming the button shows "Stop" and clicking it aborts mid-stream.' },
      { group: 'Functional', text: 'After stopping or finishing, the button shows "Regenerate" again.' },
      { group: 'Edge cases', text: 'Stopping keeps the partial text already streamed; no further tokens appear.' },
      { group: 'Accessibility', text: 'The button label communicates the current action; text region is aria-live.' },
    ],
    hints: [
      'Hold the interval id (or a cancel function) in a ref so Stop can clear it immediately.',
      'On Regenerate, cancel any running stream, reset text, then start a fresh interval.',
      'Drive the label and handler off the single `streaming` boolean.',
    ],
    solution: {
      jsx: `var TOKENS = ['Regenerating ', 'gives ', 'you ', 'a ', 'fresh ', 'response ', 'that ', 'you ', 'can ', 'interrupt ', 'at ', 'any ', 'time.'];

function App() {
  const [text, setText] = useState('');
  const [streaming, setStreaming] = useState(false);
  const idRef = useRef(null);
  function stop() {
    if (idRef.current) { clearInterval(idRef.current); idRef.current = null; }
    setStreaming(false);
  }
  function regenerate() {
    if (idRef.current) clearInterval(idRef.current);
    setText('');
    setStreaming(true);
    var i = 0;
    idRef.current = setInterval(function () {
      if (i >= TOKENS.length) { clearInterval(idRef.current); idRef.current = null; setStreaming(false); return; }
      setText(function (t) { return t + TOKENS[i]; });
      i = i + 1;
    }, 180);
  }
  useEffect(function () { return function () { if (idRef.current) clearInterval(idRef.current); }; }, []);
  return (
    <div className="sr-wrap">
      <div className="sr-bubble" aria-live="polite">{text || 'Press Regenerate to stream a reply.'}</div>
      <button
        className={streaming ? 'sr-btn stop' : 'sr-btn'}
        onClick={streaming ? stop : regenerate}
      >
        {streaming ? 'Stop' : 'Regenerate'}
      </button>
    </div>
  );
}`,
      css: `.sr-wrap { font-family:system-ui; width:min(440px,92vw); }
.sr-bubble { background:#f1f5ff; border:1px solid #d6e0ff; border-radius:14px; padding:12px 14px; min-height:48px; color:#1f2937; line-height:1.5; }
.sr-btn { margin-top:12px; padding:8px 18px; border:1px solid #ccc; border-radius:8px; background:#fff; cursor:pointer; }
.sr-btn.stop { border-color:#d9534f; color:#d9534f; }`,
    },
  },

  {
    id: 'ai-markdown-stream',
    title: 'Streaming markdown renderer',
    difficulty: 'Mid',
    tags: ['AI', 'Streaming', 'Performance'],
    prompt:
      'Incrementally render a small markdown subset as tokens stream in: headings (# ), bullet lists (- ), inline bold (double asterisks) and inline code (backtick-wrapped). Parse the accumulated text into React elements every time it grows. Do NOT inject raw model text as HTML.',
    starter: {
      jsx: `function renderInline(text) {
  // TODO: split on inline bold and inline code, returning an array of React nodes.
  return text;
}

function renderMarkdown(src) {
  // TODO: split into lines; map # headings and - bullets to elements,
  // everything else to paragraphs. Use renderInline for inline spans.
  return null;
}

function App() {
  const [src, setSrc] = useState('');
  // TODO: stream the markdown source token-by-token, re-parsing on each update.
  return (
    <div className="md-wrap">
      <div className="md-out">{renderMarkdown(src)}</div>
    </div>
  );
}`,
      css: `.md-wrap { font-family:system-ui; width:min(480px,92vw); }
.md-out { background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:14px 16px; min-height:120px; color:#1f2937; line-height:1.55; }
.md-out h2 { font-size:18px; margin:10px 0 6px; }
.md-out ul { margin:6px 0; padding-left:20px; }
.md-out p { margin:6px 0; }
.md-out code { background:#f1f1f4; padding:1px 5px; border-radius:5px; font-family:ui-monospace,Menlo,monospace; font-size:.92em; }
.md-out strong { font-weight:700; }`,
    },
    criteria: [
      { group: 'Functional', text: 'Headings, bullet lists, bold, and inline code render as the source streams in.' },
      { group: 'Functional', text: 'Output updates incrementally as more tokens arrive.' },
      { group: 'Edge cases', text: 'Partially-streamed markup (an unclosed bold/code marker) does not crash rendering.' },
      { group: 'Performance', text: 'Parsing is done by building React elements, not by setting innerHTML / dangerouslySetInnerHTML.' },
      { group: 'Accessibility', text: 'Semantic elements (headings, lists) are produced, not styled divs.' },
    ],
    hints: [
      'Tokenize inline text by scanning for the markers and pushing plain strings and <strong>/<code> nodes in order.',
      'For block level, split on a newline character (String.fromCharCode(10)) since literal newlines are not allowed in this code.',
      'An unmatched marker should just render as literal text; guard your splits so they never throw.',
    ],
    solution: {
      jsx: `function renderInline(text, keyBase) {
  var nodes = [];
  var i = 0;
  var buf = '';
  var k = 0;
  function flush() { if (buf) { nodes.push(buf); buf = ''; } }
  while (i < text.length) {
    var two = text.substr(i, 2);
    if (two === '**') {
      var end = text.indexOf('**', i + 2);
      if (end === -1) { buf = buf + text.slice(i); break; }
      flush();
      nodes.push(<strong key={keyBase + '-b' + k}>{text.slice(i + 2, end)}</strong>);
      k = k + 1;
      i = end + 2;
    } else if (text[i] === String.fromCharCode(96)) {
      var ce = text.indexOf(String.fromCharCode(96), i + 1);
      if (ce === -1) { buf = buf + text.slice(i); break; }
      flush();
      nodes.push(<code key={keyBase + '-c' + k}>{text.slice(i + 1, ce)}</code>);
      k = k + 1;
      i = ce + 1;
    } else {
      buf = buf + text[i];
      i = i + 1;
    }
  }
  flush();
  return nodes;
}

function renderMarkdown(src) {
  var lines = src.split(String.fromCharCode(10));
  var out = [];
  var bullets = null;
  function closeList() {
    if (bullets) { out.push(<ul key={'ul' + out.length}>{bullets}</ul>); bullets = null; }
  }
  lines.forEach(function (line, idx) {
    if (line.indexOf('# ') === 0) {
      closeList();
      out.push(<h2 key={'h' + idx}>{renderInline(line.slice(2), 'h' + idx)}</h2>);
    } else if (line.indexOf('- ') === 0) {
      if (!bullets) bullets = [];
      bullets.push(<li key={'li' + idx}>{renderInline(line.slice(2), 'li' + idx)}</li>);
    } else if (line.trim() === '') {
      closeList();
    } else {
      closeList();
      out.push(<p key={'p' + idx}>{renderInline(line, 'p' + idx)}</p>);
    }
  });
  closeList();
  return out;
}

var SRC_TOKENS = ['# Re', 'cipe', String.fromCharCode(10), 'Make ', 'it ', '**bold', '** and ', 'add ', String.fromCharCode(96) + 'code' + String.fromCharCode(96), '.', String.fromCharCode(10), '- One', String.fromCharCode(10), '- Two'];

function App() {
  const [src, setSrc] = useState('');
  const idRef = useRef(null);
  useEffect(function () {
    var i = 0;
    idRef.current = setInterval(function () {
      if (i >= SRC_TOKENS.length) { clearInterval(idRef.current); return; }
      setSrc(function (s) { return s + SRC_TOKENS[i]; });
      i = i + 1;
    }, 260);
    return function () { clearInterval(idRef.current); };
  }, []);
  const rendered = useMemo(function () { return renderMarkdown(src); }, [src]);
  return (
    <div className="md-wrap">
      <div className="md-out" aria-live="polite">{rendered}</div>
    </div>
  );
}`,
      css: `.md-wrap { font-family:system-ui; width:min(480px,92vw); }
.md-out { background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:14px 16px; min-height:120px; color:#1f2937; line-height:1.55; }
.md-out h2 { font-size:18px; margin:10px 0 6px; }
.md-out ul { margin:6px 0; padding-left:20px; }
.md-out p { margin:6px 0; }
.md-out code { background:#f1f1f4; padding:1px 5px; border-radius:5px; font-family:ui-monospace,Menlo,monospace; font-size:.92em; }
.md-out strong { font-weight:700; }`,
    },
  },

  {
    id: 'ai-prompt-suggestions',
    title: 'Suggested-prompt chips',
    difficulty: 'Mid',
    tags: ['AI', 'Forms', 'A11y'],
    prompt:
      'On an empty chat, show a set of suggested-prompt chips. Clicking a chip prefills the composer with that prompt and moves focus into the textarea (caret at the end) so the user can edit or send. The chips disappear once the conversation has any messages.',
    starter: {
      jsx: `function App() {
  const SUGGESTIONS = ['Summarize this article', 'Write a SQL query', 'Explain like I am five', 'Draft a polite reply'];
  const [value, setValue] = useState('');
  const [messages, setMessages] = useState([]);
  const taRef = useRef(null);
  // TODO: clicking a chip should prefill the composer and focus it; hide chips
  // once messages exist.
  return (
    <div className="ps-wrap">
      <div className="ps-chips">
        {SUGGESTIONS.map(function (s) { return <button key={s} className="ps-chip">{s}</button>; })}
      </div>
      <textarea ref={taRef} className="ps-ta" value={value} onChange={function (e) { setValue(e.target.value); }} />
      <button className="ps-send">Send</button>
    </div>
  );
}`,
      css: `.ps-wrap { font-family:system-ui; width:min(460px,92vw); }
.ps-chips { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:12px; }
.ps-chip { padding:8px 12px; border:1px solid #d6e0ff; border-radius:999px; background:#f7faff; color:#1f3b66; cursor:pointer; font:inherit; font-size:13px; }
.ps-chip:hover { background:#e7f0ff; }
.ps-chip:focus-visible { outline:2px solid #4a90e2; }
.ps-ta { width:100%; box-sizing:border-box; min-height:56px; padding:10px 12px; border:1px solid #ccc; border-radius:10px; font:inherit; resize:none; }
.ps-msgs { list-style:none; padding:0; margin:0 0 12px; display:flex; flex-direction:column; gap:6px; }
.ps-msgs li { background:#e7f0ff; border-radius:10px; padding:8px 12px; align-self:flex-end; }
.ps-send { margin-top:10px; padding:8px 16px; border:none; border-radius:8px; background:#4a90e2; color:#fff; cursor:pointer; }
.ps-send:disabled { opacity:.45; cursor:not-allowed; }`,
    },
    criteria: [
      { group: 'Functional', text: 'Suggested-prompt chips are shown only while the thread is empty.' },
      { group: 'Functional', text: 'Clicking a chip sets the composer value to that prompt text.' },
      { group: 'Functional', text: 'After clicking a chip, focus moves into the textarea with the caret at the end.' },
      { group: 'Edge cases', text: 'Sending a message hides the chips and they do not reappear.' },
      { group: 'Accessibility', text: 'Chips are real buttons, reachable by keyboard with visible focus.' },
    ],
    hints: [
      'After setValue, call taRef.current.focus() and set selectionStart/selectionEnd to the value length.',
      'Do the focus in a microtask/timeout or effect so the textarea has the new value first.',
      'Show chips only when messages.length is zero.',
    ],
    solution: {
      jsx: `function App() {
  const SUGGESTIONS = ['Summarize this article', 'Write a SQL query', 'Explain like I am five', 'Draft a polite reply'];
  const [value, setValue] = useState('');
  const [messages, setMessages] = useState([]);
  const taRef = useRef(null);
  function pick(text) {
    setValue(text);
    setTimeout(function () {
      var el = taRef.current;
      if (el) { el.focus(); el.setSelectionRange(text.length, text.length); }
    }, 0);
  }
  function send() {
    var text = value.trim();
    if (!text) return;
    setMessages(function (m) { return m.concat([text]); });
    setValue('');
  }
  return (
    <div className="ps-wrap">
      {messages.length > 0
        ? <ul className="ps-msgs">{messages.map(function (m, i) { return <li key={i}>{m}</li>; })}</ul>
        : (
          <div className="ps-chips" role="group" aria-label="Suggested prompts">
            {SUGGESTIONS.map(function (s) {
              return <button key={s} type="button" className="ps-chip" onClick={function () { pick(s); }}>{s}</button>;
            })}
          </div>
        )}
      <textarea
        ref={taRef}
        className="ps-ta"
        value={value}
        aria-label="Message the assistant"
        placeholder="Ask anything"
        onChange={function (e) { setValue(e.target.value); }}
      />
      <button className="ps-send" onClick={send} disabled={!value.trim()}>Send</button>
    </div>
  );
}`,
      css: `.ps-wrap { font-family:system-ui; width:min(460px,92vw); }
.ps-chips { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:12px; }
.ps-chip { padding:8px 12px; border:1px solid #d6e0ff; border-radius:999px; background:#f7faff; color:#1f3b66; cursor:pointer; font:inherit; font-size:13px; }
.ps-chip:hover { background:#e7f0ff; }
.ps-chip:focus-visible { outline:2px solid #4a90e2; }
.ps-ta { width:100%; box-sizing:border-box; min-height:56px; padding:10px 12px; border:1px solid #ccc; border-radius:10px; font:inherit; resize:none; }
.ps-msgs { list-style:none; padding:0; margin:0 0 12px; display:flex; flex-direction:column; gap:6px; }
.ps-msgs li { background:#e7f0ff; border-radius:10px; padding:8px 12px; align-self:flex-end; }
.ps-send { margin-top:10px; padding:8px 16px; border:none; border-radius:8px; background:#4a90e2; color:#fff; cursor:pointer; }
.ps-send:disabled { opacity:.45; cursor:not-allowed; }`,
    },
  },

  {
    id: 'ai-token-meter',
    title: 'Token-usage meter',
    difficulty: 'Mid',
    tags: ['AI', 'State', 'A11y'],
    prompt:
      'Build a live token-usage meter for a context window. As the user types, estimate token usage (about one token per 4 characters) and fill a progress bar toward a fixed context limit. Past a warning threshold the bar turns amber; at or over the limit it turns red and surfaces an over-limit message.',
    starter: {
      jsx: `function App() {
  const LIMIT = 200;
  const WARN = 0.8;
  const [text, setText] = useState('');
  // TODO: estimate tokens from text length, compute the fill ratio, and pick a
  // status (ok / warn / over) to style the meter.
  return (
    <div className="tm-wrap">
      <textarea className="tm-ta" value={text} onChange={function (e) { setText(e.target.value); }} />
      <div className="tm-bar"><div className="tm-fill" /></div>
      <p className="tm-label">0 / {LIMIT} tokens</p>
    </div>
  );
}`,
      css: `.tm-wrap { font-family:system-ui; width:min(460px,92vw); }
.tm-ta { width:100%; box-sizing:border-box; min-height:90px; padding:10px 12px; border:1px solid #ccc; border-radius:10px; font:inherit; resize:vertical; }
.tm-bar { height:10px; background:#eef0f4; border-radius:999px; overflow:hidden; margin-top:12px; }
.tm-fill { height:100%; width:0%; background:#4a90e2; transition:width .15s ease; }
.tm-fill.warn { background:#e8a33d; }
.tm-fill.over { background:#d9534f; }
.tm-label { margin-top:8px; font-size:13px; color:#555; }
.tm-label.over { color:#d9534f; font-weight:600; }`,
    },
    criteria: [
      { group: 'Functional', text: 'Estimated token count and the bar fill update live as the user types.' },
      { group: 'Functional', text: 'Past the warning threshold the bar changes color (amber).' },
      { group: 'Edge cases', text: 'At or above the limit the bar turns red and an over-limit message is shown.' },
      { group: 'Edge cases', text: 'The visual fill is capped at 100% even when usage exceeds the limit.' },
      { group: 'Accessibility', text: 'The meter exposes role="progressbar" with aria-valuenow/min/max.' },
    ],
    hints: [
      'tokens = Math.ceil(text.length / 4); ratio = tokens / LIMIT.',
      'Pick status from ratio: over if >= 1, warn if >= WARN, else ok.',
      'Cap the CSS width at Math.min(ratio, 1) * 100 so it never overflows.',
    ],
    solution: {
      jsx: `function App() {
  const LIMIT = 200;
  const WARN = 0.8;
  const [text, setText] = useState('');
  const tokens = Math.ceil(text.length / 4);
  const ratio = tokens / LIMIT;
  const status = ratio >= 1 ? 'over' : ratio >= WARN ? 'warn' : 'ok';
  const width = Math.min(ratio, 1) * 100;
  return (
    <div className="tm-wrap">
      <textarea
        className="tm-ta"
        value={text}
        aria-label="Prompt"
        placeholder="Type to fill the context window"
        onChange={function (e) { setText(e.target.value); }}
      />
      <div
        className="tm-bar"
        role="progressbar"
        aria-valuenow={tokens}
        aria-valuemin={0}
        aria-valuemax={LIMIT}
        aria-label="Context window usage"
      >
        <div className={'tm-fill ' + status} style={{ width: width + '%' }} />
      </div>
      <p className={status === 'over' ? 'tm-label over' : 'tm-label'} aria-live="polite">
        {tokens} / {LIMIT} tokens{status === 'over' ? ' - over the context limit' : status === 'warn' ? ' - approaching the limit' : ''}
      </p>
    </div>
  );
}`,
      css: `.tm-wrap { font-family:system-ui; width:min(460px,92vw); }
.tm-ta { width:100%; box-sizing:border-box; min-height:90px; padding:10px 12px; border:1px solid #ccc; border-radius:10px; font:inherit; resize:vertical; }
.tm-bar { height:10px; background:#eef0f4; border-radius:999px; overflow:hidden; margin-top:12px; }
.tm-fill { height:100%; width:0%; background:#4a90e2; transition:width .15s ease; }
.tm-fill.warn { background:#e8a33d; }
.tm-fill.over { background:#d9534f; }
.tm-label { margin-top:8px; font-size:13px; color:#555; }
.tm-label.over { color:#d9534f; font-weight:600; }`,
    },
  },

  {
    id: 'ai-feedback-actions',
    title: 'Message feedback actions',
    difficulty: 'Mid',
    tags: ['AI', 'A11y', 'State'],
    prompt:
      'Add per-message action controls under each assistant message: Copy, thumbs up, and thumbs down. Copy writes the text to the clipboard and shows a brief "Copied" confirmation via an aria-live region. Thumbs up/down are toggle buttons that are mutually exclusive and expose their pressed state.',
    starter: {
      jsx: `function App() {
  const messages = ['The capital of France is Paris.', 'Water boils at 100 degrees Celsius at sea level.'];
  const [feedback, setFeedback] = useState({});
  // TODO: implement Copy (with confirmation) and mutually exclusive up/down votes.
  return (
    <div className="fa-wrap">
      {messages.map(function (m, i) {
        return (
          <div key={i} className="fa-msg">
            <p className="fa-text">{m}</p>
            <div className="fa-actions">
              <button className="fa-btn">Copy</button>
              <button className="fa-btn">Up</button>
              <button className="fa-btn">Down</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}`,
      css: `.fa-wrap { font-family:system-ui; width:min(480px,92vw); display:flex; flex-direction:column; gap:14px; }
.fa-msg { background:#f1f5ff; border:1px solid #d6e0ff; border-radius:14px; padding:12px 14px; }
.fa-text { margin:0 0 8px; color:#1f2937; line-height:1.5; }
.fa-actions { display:flex; gap:6px; }
.fa-btn { padding:5px 10px; border:1px solid #cdd6e6; border-radius:8px; background:#fff; cursor:pointer; font-size:13px; }
.fa-btn:hover { background:#eef3fb; }
.fa-btn:focus-visible { outline:2px solid #4a90e2; }
.fa-btn[aria-pressed="true"] { background:#dcebff; border-color:#4a90e2; color:#1f3b66; }
.fa-live { position:absolute; left:-9999px; }
.fa-toast { font-size:12px; color:#2e7d32; margin-left:6px; }`,
    },
    criteria: [
      { group: 'Functional', text: 'Copy writes the message text to the clipboard.' },
      { group: 'Functional', text: 'Thumbs up and down toggle and are mutually exclusive per message.' },
      { group: 'Accessibility', text: 'A "Copied" confirmation is announced via an aria-live region.' },
      { group: 'Accessibility', text: 'Up/down buttons expose aria-pressed reflecting the current vote.' },
      { group: 'Edge cases', text: 'Copying succeeds even when the Clipboard API is unavailable (graceful fallback).' },
    ],
    hints: [
      'Store feedback per message index: { vote: "up" | "down" | null }.',
      'Use navigator.clipboard.writeText when present; otherwise fall back to a temporary textarea + document.execCommand("copy").',
      'Keep one polite aria-live region; set its text to "Copied" and clear it after a moment.',
    ],
    solution: {
      jsx: `function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text);
    return;
  }
  var ta = document.createElement('textarea');
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); } catch (e) { /* ignore */ }
  document.body.removeChild(ta);
}

function App() {
  const messages = ['The capital of France is Paris.', 'Water boils at 100 degrees Celsius at sea level.'];
  const [feedback, setFeedback] = useState({});
  const [announce, setAnnounce] = useState('');
  const toastTimer = useRef(null);
  function vote(i, dir) {
    setFeedback(function (f) {
      var cur = f[i] && f[i].vote;
      var next = cur === dir ? null : dir;
      var copy = Object.assign({}, f);
      copy[i] = { vote: next };
      return copy;
    });
  }
  function copy(text) {
    copyText(text);
    setAnnounce('Copied');
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(function () { setAnnounce(''); }, 1500);
  }
  useEffect(function () { return function () { if (toastTimer.current) clearTimeout(toastTimer.current); }; }, []);
  return (
    <div className="fa-wrap">
      <span className="fa-live" role="status" aria-live="polite">{announce}</span>
      {messages.map(function (m, i) {
        var vt = feedback[i] && feedback[i].vote;
        return (
          <div key={i} className="fa-msg">
            <p className="fa-text">{m}</p>
            <div className="fa-actions">
              <button className="fa-btn" onClick={function () { copy(m); }} aria-label="Copy message">Copy</button>
              <button className="fa-btn" aria-pressed={vt === 'up'} aria-label="Good response" onClick={function () { vote(i, 'up'); }}>Up</button>
              <button className="fa-btn" aria-pressed={vt === 'down'} aria-label="Bad response" onClick={function () { vote(i, 'down'); }}>Down</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}`,
      css: `.fa-wrap { font-family:system-ui; width:min(480px,92vw); display:flex; flex-direction:column; gap:14px; }
.fa-msg { background:#f1f5ff; border:1px solid #d6e0ff; border-radius:14px; padding:12px 14px; }
.fa-text { margin:0 0 8px; color:#1f2937; line-height:1.5; }
.fa-actions { display:flex; gap:6px; }
.fa-btn { padding:5px 10px; border:1px solid #cdd6e6; border-radius:8px; background:#fff; cursor:pointer; font-size:13px; }
.fa-btn:hover { background:#eef3fb; }
.fa-btn:focus-visible { outline:2px solid #4a90e2; }
.fa-btn[aria-pressed="true"] { background:#dcebff; border-color:#4a90e2; color:#1f3b66; }
.fa-live { position:absolute; left:-9999px; }`,
    },
  },

  // --------------------------------------------------------------- SENIOR ----
  {
    id: 'ai-tool-timeline',
    title: 'Agent tool-call timeline',
    difficulty: 'Senior',
    tags: ['AI', 'Streaming', 'State'],
    prompt:
      'Render an agent tool-call timeline driven by a mock event stream. Each step starts as a "call", transitions to "running", then resolves to a "result". Show a status icon per step and surface the produced result text. Steps appear and update as their events arrive.',
    starter: {
      jsx: `function mockEvents(emit) {
  // TODO: emit a sequence of { id, name, status, result } events over time.
  var id = setTimeout(function () { emit({ id: 1, name: 'search', status: 'call' }); }, 200);
  return function cancel() { clearTimeout(id); };
}

function App() {
  const [steps, setSteps] = useState([]);
  // TODO: subscribe to mockEvents and merge each event into the matching step.
  return (
    <ol className="tl">
      {steps.map(function (s) { return <li key={s.id} className="tl-step">{s.name}: {s.status}</li>; })}
    </ol>
  );
}`,
      css: `.tl { font-family:system-ui; width:min(460px,92vw); list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:10px; }
.tl-step { display:flex; align-items:flex-start; gap:10px; border:1px solid #e5e7eb; border-radius:12px; padding:10px 12px; background:#fff; }
.tl-icon { width:22px; height:22px; flex:none; border-radius:50%; display:grid; place-items:center; font-size:13px; color:#fff; }
.tl-icon.call { background:#9aa3b2; }
.tl-icon.running { background:#4a90e2; animation:tl-spin 1s linear infinite; }
.tl-icon.result { background:#2e9e5b; }
.tl-body { display:flex; flex-direction:column; gap:2px; }
.tl-name { font-weight:600; color:#1f2937; }
.tl-status { font-size:12px; color:#777; text-transform:capitalize; }
.tl-result { font-size:13px; color:#1f3b66; margin-top:2px; }
@keyframes tl-spin { to { transform:rotate(360deg); } }`,
    },
    criteria: [
      { group: 'Functional', text: 'Each step renders and progresses call -> running -> result as events arrive.' },
      { group: 'Functional', text: 'A distinct status icon reflects each phase (pending, spinning, done).' },
      { group: 'Functional', text: 'Resolved steps display their result text.' },
      { group: 'Edge cases', text: 'Out-of-order or repeated events for a step update the existing step rather than duplicating it.' },
      { group: 'Accessibility', text: 'Status changes are announced (aria-live) and icons are not the only status cue.' },
    ],
    hints: [
      'Key steps by id; merge an incoming event into the matching step or append a new one.',
      'Drive icon and label off step.status; render result only when status is "result".',
      'Use a series of setTimeouts in the mock to advance each step through its phases.',
    ],
    solution: {
      jsx: `function mockEvents(emit) {
  var timers = [];
  var plan = [
    { id: 1, name: 'search', result: 'Found 3 documents' },
    { id: 2, name: 'fetch_page', result: 'Loaded 1,200 words' },
    { id: 3, name: 'summarize', result: 'Drafted a 2-line summary' }
  ];
  var t = 300;
  plan.forEach(function (p) {
    timers.push(setTimeout(function () { emit({ id: p.id, name: p.name, status: 'call' }); }, t));
    timers.push(setTimeout(function () { emit({ id: p.id, name: p.name, status: 'running' }); }, t + 400));
    timers.push(setTimeout(function () { emit({ id: p.id, name: p.name, status: 'result', result: p.result }); }, t + 1100));
    t = t + 1400;
  });
  return function cancel() { timers.forEach(function (x) { clearTimeout(x); }); };
}

function icon(status) {
  if (status === 'result') return 'done';
  if (status === 'running') return '...';
  return '-';
}

function App() {
  const [steps, setSteps] = useState([]);
  useEffect(function () {
    var cancel = mockEvents(function (ev) {
      setSteps(function (prev) {
        var idx = prev.findIndex(function (s) { return s.id === ev.id; });
        if (idx === -1) return prev.concat([ev]);
        var copy = prev.slice();
        copy[idx] = Object.assign({}, copy[idx], ev);
        return copy;
      });
    });
    return cancel;
  }, []);
  return (
    <ol className="tl" aria-live="polite">
      {steps.map(function (s) {
        return (
          <li key={s.id} className="tl-step">
            <span className={'tl-icon ' + s.status} aria-hidden="true">{icon(s.status)}</span>
            <span className="tl-body">
              <span className="tl-name">{s.name}</span>
              <span className="tl-status">{s.status}</span>
              {s.status === 'result' ? <span className="tl-result">{s.result}</span> : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}`,
      css: `.tl { font-family:system-ui; width:min(460px,92vw); list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:10px; }
.tl-step { display:flex; align-items:flex-start; gap:10px; border:1px solid #e5e7eb; border-radius:12px; padding:10px 12px; background:#fff; }
.tl-icon { width:22px; height:22px; flex:none; border-radius:50%; display:grid; place-items:center; font-size:11px; color:#fff; }
.tl-icon.call { background:#9aa3b2; }
.tl-icon.running { background:#4a90e2; }
.tl-icon.result { background:#2e9e5b; }
.tl-body { display:flex; flex-direction:column; gap:2px; }
.tl-name { font-weight:600; color:#1f2937; }
.tl-status { font-size:12px; color:#777; text-transform:capitalize; }
.tl-result { font-size:13px; color:#1f3b66; margin-top:2px; }`,
    },
  },

  {
    id: 'ai-approval-flow',
    title: 'Human-in-the-loop approval',
    difficulty: 'Senior',
    tags: ['AI', 'State', 'A11y'],
    prompt:
      'Run a mock agent that pauses when it reaches a tool call requiring confirmation. The UI must block on Approve / Deny: Approve runs the step and continues to the next, while Deny cancels that step and halts the run. Show the status of every step.',
    starter: {
      jsx: `var STEPS = [
  { id: 1, name: 'read_file', needsApproval: false },
  { id: 2, name: 'delete_records', needsApproval: true },
  { id: 3, name: 'send_email', needsApproval: true }
];

function App() {
  const [statuses, setStatuses] = useState({});
  const [cursor, setCursor] = useState(0);
  const [awaiting, setAwaiting] = useState(false);
  // TODO: advance through STEPS; when a step needsApproval, pause and wait for
  // Approve (run + continue) or Deny (cancel + halt).
  return (
    <div className="ap-wrap">
      <ol className="ap-list">
        {STEPS.map(function (s) { return <li key={s.id}>{s.name}: {statuses[s.id] || 'pending'}</li>; })}
      </ol>
    </div>
  );
}`,
      css: `.ap-wrap { font-family:system-ui; width:min(460px,92vw); }
.ap-list { list-style:none; margin:0 0 14px; padding:0; display:flex; flex-direction:column; gap:8px; }
.ap-list li { border:1px solid #e5e7eb; border-radius:10px; padding:9px 12px; display:flex; justify-content:space-between; color:#1f2937; }
.ap-tag { font-size:12px; text-transform:capitalize; }
.ap-tag.done { color:#2e9e5b; }
.ap-tag.denied { color:#d9534f; }
.ap-tag.running { color:#4a90e2; }
.ap-prompt { border:1px solid #ffd9a8; background:#fff7ec; border-radius:12px; padding:12px 14px; }
.ap-prompt p { margin:0 0 10px; color:#7a4b00; }
.ap-btns { display:flex; gap:8px; }
.ap-btns button { padding:7px 16px; border-radius:8px; border:1px solid #ccc; background:#fff; cursor:pointer; }
.ap-approve { border-color:#2e9e5b !important; color:#2e9e5b; }
.ap-deny { border-color:#d9534f !important; color:#d9534f; }`,
    },
    criteria: [
      { group: 'Functional', text: 'Steps without approval run automatically and mark themselves done.' },
      { group: 'Functional', text: 'A step that needs approval pauses the run and shows Approve / Deny.' },
      { group: 'Functional', text: 'Approve runs the step and proceeds to the next; the run continues.' },
      { group: 'Edge cases', text: 'Deny marks the step denied and halts the run (no later steps execute).' },
      { group: 'Accessibility', text: 'The approval prompt is announced and Approve/Deny are real, focusable buttons.' },
    ],
    hints: [
      'Drive progression from an effect on cursor: auto-run non-approval steps, set awaiting for approval steps.',
      'Approve: mark running -> done after a short delay, then advance the cursor.',
      'Deny: mark the step denied and stop advancing the cursor.',
    ],
    solution: {
      jsx: `var STEPS = [
  { id: 1, name: 'read_file', needsApproval: false },
  { id: 2, name: 'delete_records', needsApproval: true },
  { id: 3, name: 'send_email', needsApproval: true }
];

function App() {
  const [statuses, setStatuses] = useState({});
  const [cursor, setCursor] = useState(0);
  const [awaiting, setAwaiting] = useState(false);
  const [halted, setHalted] = useState(false);
  function setStatus(id, val) {
    setStatuses(function (s) { var c = Object.assign({}, s); c[id] = val; return c; });
  }
  function runStep(step, after) {
    setStatus(step.id, 'running');
    setTimeout(function () { setStatus(step.id, 'done'); after(); }, 600);
  }
  useEffect(function () {
    if (halted || cursor >= STEPS.length) return;
    var step = STEPS[cursor];
    if (step.needsApproval) { setAwaiting(true); return; }
    runStep(step, function () { setCursor(function (c) { return c + 1; }); });
  }, [cursor, halted]);
  function approve() {
    setAwaiting(false);
    var step = STEPS[cursor];
    runStep(step, function () { setCursor(function (c) { return c + 1; }); });
  }
  function deny() {
    setAwaiting(false);
    setStatus(STEPS[cursor].id, 'denied');
    setHalted(true);
  }
  var current = STEPS[cursor];
  return (
    <div className="ap-wrap">
      <ol className="ap-list">
        {STEPS.map(function (s) {
          var st = statuses[s.id] || 'pending';
          return (
            <li key={s.id}>
              <span>{s.name}</span>
              <span className={'ap-tag ' + st}>{st}</span>
            </li>
          );
        })}
      </ol>
      {awaiting && current ? (
        <div className="ap-prompt" role="alertdialog" aria-label="Approval required">
          <p>Approve running "{current.name}"? This step needs your confirmation.</p>
          <div className="ap-btns">
            <button className="ap-approve" onClick={approve}>Approve</button>
            <button className="ap-deny" onClick={deny}>Deny</button>
          </div>
        </div>
      ) : null}
      {halted ? <p role="status">Run halted.</p> : null}
      {!halted && cursor >= STEPS.length ? <p role="status">Run complete.</p> : null}
    </div>
  );
}`,
      css: `.ap-wrap { font-family:system-ui; width:min(460px,92vw); }
.ap-list { list-style:none; margin:0 0 14px; padding:0; display:flex; flex-direction:column; gap:8px; }
.ap-list li { border:1px solid #e5e7eb; border-radius:10px; padding:9px 12px; display:flex; justify-content:space-between; color:#1f2937; }
.ap-tag { font-size:12px; text-transform:capitalize; }
.ap-tag.done { color:#2e9e5b; }
.ap-tag.denied { color:#d9534f; }
.ap-tag.running { color:#4a90e2; }
.ap-prompt { border:1px solid #ffd9a8; background:#fff7ec; border-radius:12px; padding:12px 14px; }
.ap-prompt p { margin:0 0 10px; color:#7a4b00; }
.ap-btns { display:flex; gap:8px; }
.ap-btns button { padding:7px 16px; border-radius:8px; border:1px solid #ccc; background:#fff; cursor:pointer; }
.ap-approve { border-color:#2e9e5b !important; color:#2e9e5b; }
.ap-deny { border-color:#d9534f !important; color:#d9534f; }`,
    },
  },

  {
    id: 'ai-edit-resend',
    title: 'Edit & resend a user message',
    difficulty: 'Senior',
    tags: ['AI', 'State', 'Streaming'],
    prompt:
      'Allow editing a prior USER message in a thread. Saving an edit replaces that message, truncates every message after it, and re-runs a mock assistant reply from that point. Provide inline edit controls (Save / Cancel) on each user message.',
    starter: {
      jsx: `var SEED = [
  { role: 'user', text: 'What is 2 + 2?' },
  { role: 'assistant', text: 'It is 4.' },
  { role: 'user', text: 'And 3 + 3?' },
  { role: 'assistant', text: 'It is 6.' }
];

function App() {
  const [messages, setMessages] = useState(SEED);
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState('');
  // TODO: editing a user message truncates messages after it, replaces its text,
  // and streams a new assistant reply.
  return (
    <div className="er-wrap">
      {messages.map(function (m, i) { return <div key={i} className={'er-msg er-' + m.role}>{m.text}</div>; })}
    </div>
  );
}`,
      css: `.er-wrap { font-family:system-ui; width:min(480px,92vw); display:flex; flex-direction:column; gap:8px; }
.er-msg { max-width:82%; padding:8px 12px; border-radius:12px; line-height:1.45; white-space:pre-wrap; position:relative; }
.er-user { align-self:flex-end; background:#4a90e2; color:#fff; }
.er-assistant { align-self:flex-start; background:#f1f5ff; color:#1f2937; }
.er-edit { background:none; border:none; color:inherit; font-size:12px; opacity:.85; cursor:pointer; text-decoration:underline; margin-top:4px; display:block; }
.er-editor { align-self:flex-end; width:82%; display:flex; flex-direction:column; gap:6px; }
.er-editor textarea { width:100%; box-sizing:border-box; padding:8px; border-radius:10px; border:1px solid #ccc; font:inherit; resize:vertical; }
.er-editor .er-row { display:flex; gap:6px; justify-content:flex-end; }
.er-editor button { padding:5px 12px; border-radius:8px; border:1px solid #ccc; background:#fff; cursor:pointer; font-size:13px; }`,
    },
    criteria: [
      { group: 'Functional', text: 'Each user message has an Edit control that opens an inline editor with its current text.' },
      { group: 'Functional', text: 'Saving replaces the message text and removes all messages after it.' },
      { group: 'Functional', text: 'After saving, a new assistant reply streams in for the edited turn.' },
      { group: 'Edge cases', text: 'Cancel closes the editor without changing the thread; empty edits are rejected.' },
      { group: 'Accessibility', text: 'Edit controls are buttons; the editor textarea is labelled.' },
    ],
    hints: [
      'On Save at index i, build messages.slice(0, i), push the edited user message, then a blank assistant message to stream into.',
      'Stream the reply with a setInterval that appends tokens to the last message via the functional updater.',
      'Track which index is being edited and the draft text in state.',
    ],
    solution: {
      jsx: `var SEED = [
  { role: 'user', text: 'What is 2 + 2?' },
  { role: 'assistant', text: 'It is 4.' },
  { role: 'user', text: 'And 3 + 3?' },
  { role: 'assistant', text: 'It is 6.' }
];
var REPLY = ['Recomputing ', 'from ', 'your ', 'edit', '... ', 'done.'];

function App() {
  const [messages, setMessages] = useState(SEED);
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState('');
  const timer = useRef(null);
  function streamReply() {
    var i = 0;
    if (timer.current) clearInterval(timer.current);
    timer.current = setInterval(function () {
      if (i >= REPLY.length) { clearInterval(timer.current); return; }
      var tok = REPLY[i];
      setMessages(function (m) {
        var copy = m.slice();
        var last = copy[copy.length - 1];
        copy[copy.length - 1] = { role: 'assistant', text: last.text + tok };
        return copy;
      });
      i = i + 1;
    }, 180);
  }
  function startEdit(i, text) { setEditing(i); setDraft(text); }
  function cancel() { setEditing(null); setDraft(''); }
  function save(i) {
    var text = draft.trim();
    if (!text) return;
    setMessages(function (m) {
      return m.slice(0, i).concat([{ role: 'user', text: text }, { role: 'assistant', text: '' }]);
    });
    setEditing(null);
    setDraft('');
    streamReply();
  }
  useEffect(function () { return function () { if (timer.current) clearInterval(timer.current); }; }, []);
  return (
    <div className="er-wrap">
      {messages.map(function (m, i) {
        if (editing === i) {
          return (
            <div key={i} className="er-editor">
              <textarea value={draft} aria-label="Edit message" onChange={function (e) { setDraft(e.target.value); }} />
              <div className="er-row">
                <button onClick={cancel}>Cancel</button>
                <button onClick={function () { save(i); }}>Save</button>
              </div>
            </div>
          );
        }
        return (
          <div key={i} className={'er-msg er-' + m.role}>
            {m.text}
            {m.role === 'user' ? <button className="er-edit" onClick={function () { startEdit(i, m.text); }}>Edit</button> : null}
          </div>
        );
      })}
    </div>
  );
}`,
      css: `.er-wrap { font-family:system-ui; width:min(480px,92vw); display:flex; flex-direction:column; gap:8px; }
.er-msg { max-width:82%; padding:8px 12px; border-radius:12px; line-height:1.45; white-space:pre-wrap; position:relative; }
.er-user { align-self:flex-end; background:#4a90e2; color:#fff; }
.er-assistant { align-self:flex-start; background:#f1f5ff; color:#1f2937; }
.er-edit { background:none; border:none; color:inherit; font-size:12px; opacity:.85; cursor:pointer; text-decoration:underline; margin-top:4px; display:block; }
.er-editor { align-self:flex-end; width:82%; display:flex; flex-direction:column; gap:6px; }
.er-editor textarea { width:100%; box-sizing:border-box; padding:8px; border-radius:10px; border:1px solid #ccc; font:inherit; resize:vertical; }
.er-editor .er-row { display:flex; gap:6px; justify-content:flex-end; }
.er-editor button { padding:5px 12px; border-radius:8px; border:1px solid #ccc; background:#fff; cursor:pointer; font-size:13px; }`,
    },
  },

  {
    id: 'ai-multimodal-composer',
    title: 'Multimodal composer',
    difficulty: 'Senior',
    tags: ['AI', 'Forms', 'A11y'],
    prompt:
      'Build a composer that accepts text and image attachments. A file input adds image attachments shown as preview chips (use a data URL from FileReader); each chip has a remove button. Send is disabled until there is either text or at least one attachment. Sending clears the composer.',
    starter: {
      jsx: `function App() {
  const [text, setText] = useState('');
  const [attachments, setAttachments] = useState([]);
  const fileRef = useRef(null);
  // TODO: read picked images into data URLs, show removable preview chips, and
  // gate Send on (text OR attachments).
  return (
    <div className="mm-wrap">
      <div className="mm-chips" />
      <textarea className="mm-ta" value={text} onChange={function (e) { setText(e.target.value); }} />
      <div className="mm-row">
        <input ref={fileRef} type="file" accept="image/*" />
        <button className="mm-send">Send</button>
      </div>
    </div>
  );
}`,
      css: `.mm-wrap { font-family:system-ui; width:min(480px,92vw); }
.mm-chips { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:10px; }
.mm-chip { position:relative; width:64px; height:64px; border-radius:10px; overflow:hidden; border:1px solid #d6e0ff; }
.mm-chip img { width:100%; height:100%; object-fit:cover; display:block; }
.mm-chip-x { position:absolute; top:2px; right:2px; width:18px; height:18px; border:none; border-radius:50%; background:rgba(0,0,0,.6); color:#fff; cursor:pointer; font-size:12px; line-height:1; }
.mm-ta { width:100%; box-sizing:border-box; min-height:56px; padding:10px 12px; border:1px solid #ccc; border-radius:10px; font:inherit; resize:none; }
.mm-row { display:flex; align-items:center; justify-content:space-between; margin-top:10px; gap:10px; }
.mm-send { padding:8px 18px; border:none; border-radius:8px; background:#4a90e2; color:#fff; cursor:pointer; }
.mm-send:disabled { opacity:.45; cursor:not-allowed; }`,
    },
    criteria: [
      { group: 'Functional', text: 'Picking an image adds a preview chip showing the image.' },
      { group: 'Functional', text: 'Each attachment chip has a working remove button.' },
      { group: 'Functional', text: 'Send is disabled until there is text or at least one attachment.' },
      { group: 'Edge cases', text: 'Sending clears the text and all attachments and resets the file input.' },
      { group: 'Accessibility', text: 'Previews have alt text and remove buttons have accessible labels.' },
    ],
    hints: [
      'Use a FileReader with readAsDataURL to get a preview string; store { id, name, url } per attachment.',
      'Reset fileRef.current.value after reading so the same file can be picked again.',
      'Disable Send when text.trim() is empty AND attachments.length is 0.',
    ],
    solution: {
      jsx: `function App() {
  const [text, setText] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [sent, setSent] = useState(null);
  const fileRef = useRef(null);
  const seq = useRef(0);
  function onPick(e) {
    var files = Array.prototype.slice.call(e.target.files || []);
    files.forEach(function (file) {
      var reader = new FileReader();
      reader.onload = function () {
        seq.current = seq.current + 1;
        var id = seq.current;
        setAttachments(function (a) { return a.concat([{ id: id, name: file.name, url: reader.result }]); });
      };
      reader.readAsDataURL(file);
    });
    if (fileRef.current) fileRef.current.value = '';
  }
  function remove(id) {
    setAttachments(function (a) { return a.filter(function (x) { return x.id !== id; }); });
  }
  var canSend = text.trim().length > 0 || attachments.length > 0;
  function send() {
    if (!canSend) return;
    setSent({ text: text.trim(), count: attachments.length });
    setText('');
    setAttachments([]);
    if (fileRef.current) fileRef.current.value = '';
  }
  return (
    <div className="mm-wrap">
      {attachments.length > 0 ? (
        <div className="mm-chips">
          {attachments.map(function (a) {
            return (
              <div key={a.id} className="mm-chip">
                <img src={a.url} alt={'Attachment ' + a.name} />
                <button className="mm-chip-x" aria-label={'Remove ' + a.name} onClick={function () { remove(a.id); }}>x</button>
              </div>
            );
          })}
        </div>
      ) : null}
      <textarea
        className="mm-ta"
        value={text}
        aria-label="Message"
        placeholder="Add text or attach an image"
        onChange={function (e) { setText(e.target.value); }}
      />
      <div className="mm-row">
        <input ref={fileRef} type="file" accept="image/*" multiple aria-label="Attach images" onChange={onPick} />
        <button className="mm-send" onClick={send} disabled={!canSend}>Send</button>
      </div>
      {sent ? <p className="mm-status" role="status">Sent: "{sent.text}" with {sent.count} attachment(s)</p> : null}
    </div>
  );
}`,
      css: `.mm-wrap { font-family:system-ui; width:min(480px,92vw); }
.mm-chips { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:10px; }
.mm-chip { position:relative; width:64px; height:64px; border-radius:10px; overflow:hidden; border:1px solid #d6e0ff; }
.mm-chip img { width:100%; height:100%; object-fit:cover; display:block; }
.mm-chip-x { position:absolute; top:2px; right:2px; width:18px; height:18px; border:none; border-radius:50%; background:rgba(0,0,0,.6); color:#fff; cursor:pointer; font-size:12px; line-height:1; }
.mm-ta { width:100%; box-sizing:border-box; min-height:56px; padding:10px 12px; border:1px solid #ccc; border-radius:10px; font:inherit; resize:none; }
.mm-row { display:flex; align-items:center; justify-content:space-between; margin-top:10px; gap:10px; }
.mm-send { padding:8px 18px; border:none; border-radius:8px; background:#4a90e2; color:#fff; cursor:pointer; }
.mm-send:disabled { opacity:.45; cursor:not-allowed; }
.mm-status { font-size:13px; color:#2e7d32; margin-top:8px; }`,
    },
  },

  {
    id: 'ai-artifact-pane',
    title: 'Artifact pane (Code / Preview)',
    difficulty: 'Senior',
    tags: ['AI', 'A11y', 'Performance'],
    prompt:
      'Build a two-tab artifact pane for a model-produced HTML artifact: a Code tab showing the source and a Preview tab that renders it inside a sandboxed iframe via srcDoc. The tabs follow the ARIA tabs pattern. The preview must be isolated from the host page.',
    starter: {
      jsx: `var ARTIFACT = '<h1>Hello</h1><button onclick="alert(1)">Click</button><p>Generated by a model.</p>';

function App() {
  const [tab, setTab] = useState('code');
  // TODO: render Code and Preview tabs. Preview uses a sandboxed iframe + srcDoc.
  return (
    <div className="art-wrap">
      <div className="art-tabs" role="tablist">
        <button role="tab" className="art-tab">Code</button>
        <button role="tab" className="art-tab">Preview</button>
      </div>
      <div className="art-body" />
    </div>
  );
}`,
      css: `.art-wrap { font-family:system-ui; width:min(480px,92vw); border:1px solid #e5e7eb; border-radius:12px; overflow:hidden; }
.art-tabs { display:flex; background:#f6f7f9; border-bottom:1px solid #e5e7eb; }
.art-tab { padding:9px 16px; border:none; background:none; cursor:pointer; font:inherit; color:#555; border-bottom:2px solid transparent; }
.art-tab[aria-selected="true"] { color:#1f3b66; border-bottom-color:#4a90e2; font-weight:600; }
.art-body { padding:14px; min-height:160px; }
.art-code { margin:0; white-space:pre-wrap; word-break:break-word; font-family:ui-monospace,Menlo,monospace; font-size:13px; color:#1f2937; background:#f6f7f9; padding:12px; border-radius:8px; }
.art-frame { width:100%; height:180px; border:1px solid #e5e7eb; border-radius:8px; background:#fff; }`,
    },
    criteria: [
      { group: 'Functional', text: 'Code tab shows the artifact source; Preview tab renders it.' },
      { group: 'Functional', text: 'The preview renders inside an iframe using srcDoc.' },
      { group: 'Accessibility', text: 'Tabs use role="tablist"/"tab"/"tabpanel" with aria-selected on the active tab.' },
      { group: 'Performance', text: 'The iframe carries a sandbox attribute so untrusted model HTML cannot script the host.' },
      { group: 'Edge cases', text: 'Switching tabs preserves the artifact content (no loss on toggle).' },
    ],
    hints: [
      'Use the sandbox attribute (e.g. sandbox="allow-same-origin" or no allow-scripts) to isolate untrusted HTML.',
      'Pass the artifact string to the iframe via the srcDoc prop, not by writing to the host DOM.',
      'Wire aria-selected and aria-controls/ id on tab + tabpanel for the ARIA tabs pattern.',
    ],
    solution: {
      jsx: `var ARTIFACT = '<h1>Hello</h1><button onclick="alert(1)">Click</button><p>Generated by a model.</p>';

function App() {
  const [tab, setTab] = useState('code');
  // Model-produced HTML is UNTRUSTED. Rendering it in a sandboxed iframe means
  // its scripts cannot touch the host DOM, cookies, or storage. Omitting
  // allow-scripts (or scoping sandbox tightly) neutralizes inline handlers like
  // the onclick above, so a malicious artifact cannot run privileged code.
  return (
    <div className="art-wrap">
      <div className="art-tabs" role="tablist" aria-label="Artifact view">
        <button
          role="tab"
          id="tab-code"
          aria-controls="panel-code"
          aria-selected={tab === 'code'}
          className="art-tab"
          onClick={function () { setTab('code'); }}
        >Code</button>
        <button
          role="tab"
          id="tab-preview"
          aria-controls="panel-preview"
          aria-selected={tab === 'preview'}
          className="art-tab"
          onClick={function () { setTab('preview'); }}
        >Preview</button>
      </div>
      <div className="art-body">
        {tab === 'code' ? (
          <pre id="panel-code" role="tabpanel" aria-labelledby="tab-code" className="art-code">{ARTIFACT}</pre>
        ) : (
          <iframe
            id="panel-preview"
            role="tabpanel"
            aria-labelledby="tab-preview"
            className="art-frame"
            title="Artifact preview"
            sandbox=""
            srcDoc={ARTIFACT}
          />
        )}
      </div>
    </div>
  );
}`,
      css: `.art-wrap { font-family:system-ui; width:min(480px,92vw); border:1px solid #e5e7eb; border-radius:12px; overflow:hidden; }
.art-tabs { display:flex; background:#f6f7f9; border-bottom:1px solid #e5e7eb; }
.art-tab { padding:9px 16px; border:none; background:none; cursor:pointer; font:inherit; color:#555; border-bottom:2px solid transparent; }
.art-tab[aria-selected="true"] { color:#1f3b66; border-bottom-color:#4a90e2; font-weight:600; }
.art-body { padding:14px; min-height:160px; }
.art-code { margin:0; white-space:pre-wrap; word-break:break-word; font-family:ui-monospace,Menlo,monospace; font-size:13px; color:#1f2937; background:#f6f7f9; padding:12px; border-radius:8px; }
.art-frame { width:100%; height:180px; border:1px solid #e5e7eb; border-radius:8px; background:#fff; }`,
    },
  },

  {
    id: 'ai-virtual-chat',
    title: 'Virtualized chat list',
    difficulty: 'Senior',
    tags: ['AI', 'Performance', 'State'],
    prompt:
      'Render a 1000-message chat thread efficiently by windowing: on scroll, render only the slice of messages currently visible (plus a small overscan), positioned with a spacer so the scrollbar matches the full height. The list must stay smooth and not mount 1000 DOM nodes at once.',
    starter: {
      jsx: `var ROW_H = 56;
var MESSAGES = Array.from({ length: 1000 }, function (_, i) {
  return { role: i % 2 === 0 ? 'user' : 'assistant', text: 'Message number ' + (i + 1) };
});

function App() {
  const [scrollTop, setScrollTop] = useState(0);
  const viewRef = useRef(null);
  // TODO: compute the visible window from scrollTop and the viewport height,
  // render only that slice, and offset it with a spacer of total height.
  return (
    <div className="vc-view" ref={viewRef} onScroll={function (e) { setScrollTop(e.target.scrollTop); }}>
      <div className="vc-inner" />
    </div>
  );
}`,
      css: `.vc-view { font-family:system-ui; width:min(460px,92vw); height:336px; overflow-y:auto; border:1px solid #e5e7eb; border-radius:12px; background:#fff; }
.vc-inner { position:relative; width:100%; }
.vc-row { position:absolute; left:0; right:0; height:56px; box-sizing:border-box; padding:10px 14px; display:flex; align-items:center; border-bottom:1px solid #f0f0f3; }
.vc-row .bubble { max-width:80%; padding:6px 10px; border-radius:10px; font-size:14px; }
.vc-user .bubble { margin-left:auto; background:#4a90e2; color:#fff; }
.vc-assistant .bubble { background:#f1f5ff; color:#1f2937; }`,
    },
    criteria: [
      { group: 'Functional', text: 'Only the visible rows (plus a small overscan) are rendered to the DOM.' },
      { group: 'Functional', text: 'The scroll container height reflects all 1000 rows so the scrollbar is correct.' },
      { group: 'Functional', text: 'Scrolling reveals the correct messages at the correct positions.' },
      { group: 'Performance', text: 'The rendered node count stays small and constant regardless of total messages.' },
      { group: 'Edge cases', text: 'Start/end indices are clamped so the top and bottom of the list render correctly.' },
    ],
    hints: [
      'totalHeight = MESSAGES.length * ROW_H sets the inner spacer height.',
      'start = floor(scrollTop / ROW_H) - overscan; end = start + ceil(viewportH / ROW_H) + 2*overscan; clamp both.',
      'Absolutely position each rendered row at top = index * ROW_H.',
    ],
    solution: {
      jsx: `var ROW_H = 56;
var VIEW_H = 336;
var OVERSCAN = 3;
var MESSAGES = Array.from({ length: 1000 }, function (_, i) {
  return { role: i % 2 === 0 ? 'user' : 'assistant', text: 'Message number ' + (i + 1) };
});

function App() {
  const [scrollTop, setScrollTop] = useState(0);
  const total = MESSAGES.length;
  const totalHeight = total * ROW_H;
  const visibleCount = Math.ceil(VIEW_H / ROW_H);
  var start = Math.floor(scrollTop / ROW_H) - OVERSCAN;
  if (start < 0) start = 0;
  var end = start + visibleCount + OVERSCAN * 2;
  if (end > total) end = total;
  const slice = [];
  for (var i = start; i < end; i++) slice.push({ index: i, msg: MESSAGES[i] });
  return (
    <div className="vc-view" onScroll={function (e) { setScrollTop(e.target.scrollTop); }}>
      <div className="vc-inner" style={{ height: totalHeight + 'px' }}>
        {slice.map(function (row) {
          return (
            <div
              key={row.index}
              className={'vc-row vc-' + row.msg.role}
              style={{ top: (row.index * ROW_H) + 'px' }}
            >
              <span className="bubble">{row.msg.text}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}`,
      css: `.vc-view { font-family:system-ui; width:min(460px,92vw); height:336px; overflow-y:auto; border:1px solid #e5e7eb; border-radius:12px; background:#fff; }
.vc-inner { position:relative; width:100%; }
.vc-row { position:absolute; left:0; right:0; height:56px; box-sizing:border-box; padding:10px 14px; display:flex; align-items:center; border-bottom:1px solid #f0f0f3; }
.vc-row .bubble { max-width:80%; padding:6px 10px; border-radius:10px; font-size:14px; }
.vc-user .bubble { margin-left:auto; background:#4a90e2; color:#fff; }
.vc-assistant .bubble { background:#f1f5ff; color:#1f2937; }`,
    },
  },
];
