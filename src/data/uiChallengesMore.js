// Additional UI machine-coding challenges, merged into uiChallenges.
// Code is authored in template literals whose CONTENT has no backticks, no
// ${ } and no backslashes (so it survives embedding in the preview sandbox).
export const uiChallengesMore = [
  {
    id: 'otp',
    title: 'OTP / verification code input',
    difficulty: 'Senior',
    tags: ['Forms', 'A11y'],
    prompt:
      'Build a 6-box one-time-code input. Typing a digit fills a box and advances focus; Backspace on an empty box jumps back; arrow keys move between boxes; pasting the whole code fills all boxes. Only digits are allowed, and the completed code is surfaced to assistive tech.',
    starter: {
      jsx: `function App() {
  const LEN = 6;
  const [vals, setVals] = useState(Array(LEN).fill(''));
  // TODO: refs for focus management, onChange (with paste), onKeyDown (backspace/arrows)
  return (
    <div className="otp-wrap">
      <label id="otp-label" className="otp-label">Enter the 6-digit code</label>
      <div className="otp" role="group" aria-labelledby="otp-label">
        {vals.map((v, i) => (
          <input key={i} className="otp-box" value={v} maxLength={1} aria-label={'Digit ' + (i + 1)} />
        ))}
      </div>
      <p className="otp-status" aria-live="polite">{vals.join('').length} of 6</p>
    </div>
  );
}`,
      css: `.otp-wrap { font-family: system-ui; }
.otp-label { display:block; margin-bottom:10px; color:#333; font-weight:600; }
.otp { display:inline-flex; gap:8px; }
.otp-box { width:42px; height:52px; text-align:center; font-size:22px; border:1px solid #ccc; border-radius:10px; }
.otp-box:focus { outline:2px solid #4a90e2; border-color:#4a90e2; }
.otp-status { margin-top:12px; color:#555; }`,
    },
    criteria: [
      { group: 'Functional', text: 'Typing a digit fills the box and moves focus to the next.' },
      { group: 'Functional', text: 'Pasting the full code distributes digits across the boxes.' },
      { group: 'Functional', text: 'The completed 6-digit code is shown / announced when filled.' },
      { group: 'Accessibility', text: 'Backspace on an empty box moves focus to the previous box; arrow keys move between boxes.' },
      { group: 'Accessibility', text: 'Each box has an accessible label and the group is labelled.' },
      { group: 'Edge cases', text: 'Non-digit characters are rejected; only one digit per box.' },
    ],
    solution: { jsx: `function App() {
  const LEN = 6;
  const [vals, setVals] = useState(Array(LEN).fill(''));
  const refs = useRef([]);
  // Strip non-digits (also lets a pasted code through)
  const onlyDigits = (s) => s.split('').filter((c) => c >= '0' && c <= '9').join('');
  function onChange(i, e) {
    const d = onlyDigits(e.target.value);
    if (!d) { const n = vals.slice(); n[i] = ''; setVals(n); return; }
    const chars = d.split('');
    const next = vals.slice();
    let j = i;
    // Spread a multi-character paste across the boxes from here
    for (let k = 0; k < chars.length && j < LEN; k++, j++) next[j] = chars[k];
    setVals(next);
    const to = Math.min(j, LEN - 1);
    if (refs.current[to]) refs.current[to].focus();
  }
  function onKeyDown(i, e) {
    // Backspace on an empty box jumps to the previous one
    if (e.key === 'Backspace' && !vals[i] && i > 0) refs.current[i - 1].focus();
    else if (e.key === 'ArrowLeft' && i > 0) refs.current[i - 1].focus();
    else if (e.key === 'ArrowRight' && i < LEN - 1) refs.current[i + 1].focus();
  }
  const code = vals.join('');
  return (
    <div className="otp-wrap">
      <label id="otp-label" className="otp-label">Enter the 6-digit code</label>
      <div className="otp" role="group" aria-labelledby="otp-label">
        {vals.map((v, i) => (
          <input
            key={i}
            ref={(el) => { refs.current[i] = el; }}
            className="otp-box"
            inputMode="numeric"
            maxLength={1}
            value={v}
            aria-label={'Digit ' + (i + 1)}
            onChange={(e) => onChange(i, e)}
            onKeyDown={(e) => onKeyDown(i, e)}
          />
        ))}
      </div>
      <p className="otp-status" aria-live="polite">{code.length === LEN ? 'Code complete: ' + code : code.length + ' of 6'}</p>
    </div>
  );
}`, css: `.otp-wrap { font-family: system-ui; }
.otp-label { display:block; margin-bottom:10px; color:#333; font-weight:600; }
.otp { display:inline-flex; gap:8px; }
.otp-box { width:42px; height:52px; text-align:center; font-size:22px; border:1px solid #ccc; border-radius:10px; }
.otp-box:focus { outline:2px solid #4a90e2; border-color:#4a90e2; }
.otp-status { margin-top:12px; color:#555; }` },
    hints: [
      'Keep one array in state; render a controlled input per slot with maxLength 1.',
      'Handle paste in onChange — the pasted value can be longer than one char, so spread it across slots.',
      'Store input refs in a useRef array to move focus programmatically.',
    ],
  },

  {
    id: 'wizard',
    title: 'Multi-step form wizard',
    difficulty: 'Core',
    tags: ['Forms', 'State'],
    prompt:
      'Build a 3-step wizard (Account → Profile → Review). Show progress, keep entered data across steps, disable Next until the current step is valid, disable Back on the first step, and show a review of the entered data on the last step.',
    starter: {
      jsx: `function App() {
  const steps = ['Account', 'Profile', 'Review'];
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ email: '', name: '' });
  // TODO: per-step validity, navigation, progress, review
  return (
    <div className="wiz">
      <ol className="wiz-steps">{steps.map((s, i) => <li key={s} className={i === step ? 'on' : ''}>{s}</li>)}</ol>
      <div className="wiz-body">Step {step + 1}</div>
    </div>
  );
}`,
      css: `.wiz { font-family:system-ui; width:min(420px,92vw); }
.wiz-steps { display:flex; gap:8px; list-style:none; padding:0; margin:0 0 16px; }
.wiz-steps li { flex:1; text-align:center; font-size:13px; padding:6px; border-radius:8px; background:#f1f1f1; color:#888; }
.wiz-steps li.on { background:#4a90e2; color:#fff; }
.wiz-steps li.done { background:#dcebff; color:#5b3ca8; }
.wiz-body { min-height:90px; }
.fld { display:flex; flex-direction:column; gap:6px; font-size:14px; color:#333; }
.fld input { padding:8px; border:1px solid #ccc; border-radius:8px; }
.wiz-nav { display:flex; justify-content:space-between; margin-top:16px; }
.wiz-nav button { padding:8px 16px; border-radius:8px; border:1px solid #ccc; background:#fff; cursor:pointer; }
.wiz-nav button:disabled { opacity:.45; cursor:not-allowed; }
.rev p { margin:4px 0; color:#333; }`,
    },
    criteria: [
      { group: 'Functional', text: 'Next/Back move between the three steps and the progress indicator reflects the current step.' },
      { group: 'Functional', text: 'Data entered on earlier steps persists when navigating back and forward.' },
      { group: 'Functional', text: 'The final step shows a review of the entered values.' },
      { group: 'Accessibility', text: 'The active step is marked with aria-current="step".' },
      { group: 'Edge cases', text: 'Next is disabled until the current step is valid; Back is disabled on the first step.' },
    ],
    solution: { jsx: `function App() {
  const steps = ['Account', 'Profile', 'Review'];
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ email: '', name: '' });
  const set = (k, v) => setForm({ ...form, [k]: v });
  const at = form.email.indexOf('@');
  const valid = step === 0 ? (at > 0 && form.email.indexOf('.', at) > at + 1) : step === 1 ? form.name.trim().length > 0 : true;
  return (
    <div className="wiz">
      <ol className="wiz-steps">
        {steps.map((s, i) => (
          <li key={s} className={i === step ? 'on' : i < step ? 'done' : ''} aria-current={i === step ? 'step' : undefined}>{s}</li>
        ))}
      </ol>
      <div className="wiz-body">
        {step === 0 && <label className="fld">Email<input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} /></label>}
        {step === 1 && <label className="fld">Full name<input value={form.name} onChange={(e) => set('name', e.target.value)} /></label>}
        {step === 2 && <div className="rev"><p>Email: {form.email}</p><p>Name: {form.name}</p></div>}
      </div>
      <div className="wiz-nav">
        <button disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
        {step < steps.length - 1
          ? <button disabled={!valid} onClick={() => setStep(step + 1)}>Next</button>
          : <button onClick={() => alert('Submitted: ' + form.name)}>Submit</button>}
      </div>
    </div>
  );
}`, css: `.wiz { font-family:system-ui; width:min(420px,92vw); }
.wiz-steps { display:flex; gap:8px; list-style:none; padding:0; margin:0 0 16px; }
.wiz-steps li { flex:1; text-align:center; font-size:13px; padding:6px; border-radius:8px; background:#f1f1f1; color:#888; }
.wiz-steps li.on { background:#4a90e2; color:#fff; }
.wiz-steps li.done { background:#dcebff; color:#5b3ca8; }
.wiz-body { min-height:90px; }
.fld { display:flex; flex-direction:column; gap:6px; font-size:14px; color:#333; }
.fld input { padding:8px; border:1px solid #ccc; border-radius:8px; }
.wiz-nav { display:flex; justify-content:space-between; margin-top:16px; }
.wiz-nav button { padding:8px 16px; border-radius:8px; border:1px solid #ccc; background:#fff; cursor:pointer; }
.wiz-nav button:disabled { opacity:.45; cursor:not-allowed; }
.rev p { margin:4px 0; color:#333; }` },
    hints: [
      'Hold the whole form in one state object so values survive step changes.',
      'Derive a per-step "valid" boolean and use it to disable Next.',
      'Render step content conditionally; keep navigation in one place.',
    ],
  },

  {
    id: 'toasts',
    title: 'Toast notification stack',
    difficulty: 'Core',
    tags: ['State', 'A11y'],
    prompt:
      'Build a toast system: a button spawns a toast that stacks with any existing ones and auto-dismisses after ~3 seconds. Each toast has a manual dismiss button, and the region is announced to screen readers.',
    starter: {
      jsx: `function App() {
  const [toasts, setToasts] = useState([]);
  // TODO: add() pushes a toast and schedules auto-dismiss; dismiss(id) removes one
  return (
    <div className="toast-demo">
      <button className="btn" onClick={() => {}}>Add toast</button>
      <div className="toasts" role="region" aria-live="polite" aria-label="Notifications" />
    </div>
  );
}`,
      css: `.toast-demo { font-family:system-ui; }
.btn { padding:9px 16px; border:none; border-radius:8px; background:#4a90e2; color:#fff; cursor:pointer; }
.toasts { position:fixed; right:16px; bottom:16px; display:flex; flex-direction:column; gap:8px; }
.toast { display:flex; align-items:center; gap:12px; background:#222; color:#fff; padding:10px 14px; border-radius:10px; box-shadow:0 6px 20px rgba(0,0,0,.25); }
.toast .x { background:none; border:none; color:#bbb; font-size:18px; cursor:pointer; }`,
    },
    criteria: [
      { group: 'Functional', text: 'Clicking the button adds a new toast; multiple toasts stack.' },
      { group: 'Functional', text: 'Each toast auto-dismisses after about 3 seconds.' },
      { group: 'Functional', text: 'Each toast can be dismissed manually before it expires.' },
      { group: 'Accessibility', text: 'Toasts live in an aria-live region and dismiss buttons are labelled.' },
      { group: 'Edge cases', text: 'Dismissing one toast (manually or by timer) does not affect the others.' },
    ],
    solution: { jsx: `function App() {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(1);
  function add() {
    const id = idRef.current++;
    setToasts((t) => t.concat({ id, msg: 'Saved item #' + id }));
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3000);
  }
  const dismiss = (id) => setToasts((t) => t.filter((x) => x.id !== id));
  return (
    <div className="toast-demo">
      <button className="btn" onClick={add}>Add toast</button>
      <div className="toasts" role="region" aria-live="polite" aria-label="Notifications">
        {toasts.map((t) => (
          <div key={t.id} className="toast">
            <span>{t.msg}</span>
            <button className="x" aria-label="Dismiss notification" onClick={() => dismiss(t.id)}>×</button>
          </div>
        ))}
      </div>
    </div>
  );
}`, css: `.toast-demo { font-family:system-ui; }
.btn { padding:9px 16px; border:none; border-radius:8px; background:#4a90e2; color:#fff; cursor:pointer; }
.toasts { position:fixed; right:16px; bottom:16px; display:flex; flex-direction:column; gap:8px; }
.toast { display:flex; align-items:center; gap:12px; background:#222; color:#fff; padding:10px 14px; border-radius:10px; box-shadow:0 6px 20px rgba(0,0,0,.25); }
.toast .x { background:none; border:none; color:#bbb; font-size:18px; cursor:pointer; }` },
    hints: [
      'Give each toast a unique id so timers and dismissals target the right one.',
      'Schedule removal with setTimeout inside add(); filter by id on expiry.',
      'Use a functional state update so concurrent adds/removals do not clobber each other.',
    ],
  },

  {
    id: 'pagination',
    title: 'Pagination control',
    difficulty: 'Core',
    tags: ['Lists', 'A11y'],
    prompt:
      'Paginate a list of 47 items at 5 per page. Render page-number buttons with an ellipsis for large gaps, Prev/Next buttons disabled at the bounds, and mark the current page for assistive tech.',
    starter: {
      jsx: `function App() {
  const TOTAL = 47, PER = 5;
  const pages = Math.ceil(TOTAL / PER);
  const [page, setPage] = useState(1);
  // TODO: slice items for the page; render page buttons + prev/next with bounds
  return <div className="pg">Page {page} of {pages}</div>;
}`,
      css: `.pg { font-family:system-ui; width:min(440px,92vw); }
.pg-list { list-style:none; padding:0; margin:0 0 14px; }
.pg-list li { padding:8px 10px; border-bottom:1px solid #eee; }
.pg-nav { display:flex; flex-wrap:wrap; gap:6px; align-items:center; }
.pg-nav button { min-width:34px; padding:6px 8px; border:1px solid #ccc; background:#fff; border-radius:8px; cursor:pointer; }
.pg-nav button.on { background:#4a90e2; color:#fff; border-color:#4a90e2; }
.pg-nav button:disabled { opacity:.45; cursor:not-allowed; }
.dots { padding:0 4px; color:#999; }`,
    },
    criteria: [
      { group: 'Functional', text: 'Clicking a page number shows that page\u2019s slice of items.' },
      { group: 'Functional', text: 'Page-number buttons collapse into an ellipsis for large gaps (always show first, last, and neighbours).' },
      { group: 'Accessibility', text: 'The current page button is marked with aria-current="page".' },
      { group: 'Edge cases', text: 'Prev is disabled on page 1 and Next is disabled on the last page.' },
    ],
    solution: { jsx: `function App() {
  const TOTAL = 47, PER = 5;
  const pages = Math.ceil(TOTAL / PER);
  const [page, setPage] = useState(1);
  const start = (page - 1) * PER;
  const all = Array.from({ length: TOTAL }, (_, i) => 'Item ' + (i + 1));
  const items = all.slice(start, start + PER);
  function pageList() {
    const out = [];
    for (let p = 1; p <= pages; p++) {
      // Always show first, last, and the neighbours of the current page
      if (p === 1 || p === pages || Math.abs(p - page) <= 1) out.push(p);
      // Collapse the rest into a single ellipsis
      else if (out[out.length - 1] !== '…') out.push('…');
    }
    return out;
  }
  return (
    <div className="pg">
      <ul className="pg-list">{items.map((it) => <li key={it}>{it}</li>)}</ul>
      <nav className="pg-nav" aria-label="Pagination">
        <button disabled={page === 1} onClick={() => setPage(page - 1)}>Prev</button>
        {pageList().map((p, i) => p === '…'
          ? <span key={'e' + i} className="dots">…</span>
          : <button key={p} className={p === page ? 'on' : ''} aria-current={p === page ? 'page' : undefined} onClick={() => setPage(p)}>{p}</button>)}
        <button disabled={page === pages} onClick={() => setPage(page + 1)}>Next</button>
      </nav>
    </div>
  );
}`, css: `.pg { font-family:system-ui; width:min(440px,92vw); }
.pg-list { list-style:none; padding:0; margin:0 0 14px; }
.pg-list li { padding:8px 10px; border-bottom:1px solid #eee; }
.pg-nav { display:flex; flex-wrap:wrap; gap:6px; align-items:center; }
.pg-nav button { min-width:34px; padding:6px 8px; border:1px solid #ccc; background:#fff; border-radius:8px; cursor:pointer; }
.pg-nav button.on { background:#4a90e2; color:#fff; border-color:#4a90e2; }
.pg-nav button:disabled { opacity:.45; cursor:not-allowed; }
.dots { padding:0 4px; color:#999; }` },
    hints: [
      'Compute total pages from length / perPage, then slice the array by the active page.',
      'Build the visible page list by keeping first, last, and pages within 1 of the current; insert a single ellipsis for gaps.',
      'Disable Prev/Next by comparing page to 1 and to the last page.',
    ],
  },

  {
    id: 'tooltip',
    title: 'Accessible tooltip',
    difficulty: 'Senior',
    tags: ['A11y'],
    prompt:
      'Build a tooltip on a button that appears on hover AND keyboard focus, hides on blur / mouse-leave / Escape, and is correctly associated with its trigger for screen readers.',
    starter: {
      jsx: `function App() {
  const [open, setOpen] = useState(false);
  // TODO: show on hover + focus, hide on leave/blur/Escape, link with aria-describedby
  return (
    <div className="tip-demo">
      <button className="tip-trigger">Hover or focus me</button>
    </div>
  );
}`,
      css: `.tip-demo { font-family:system-ui; padding:40px; }
.tip-trigger { position:relative; padding:9px 16px; border:1px solid #ccc; border-radius:8px; background:#fff; cursor:pointer; }
.tip-trigger:focus-visible { outline:2px solid #4a90e2; }
.tip { display:inline-block; margin-left:10px; background:#222; color:#fff; font-size:13px; padding:6px 10px; border-radius:8px; max-width:220px; }`,
    },
    criteria: [
      { group: 'Functional', text: 'Tooltip appears on mouse hover and disappears on mouse-leave.' },
      { group: 'Accessibility', text: 'Tooltip also appears on keyboard focus and disappears on blur.' },
      { group: 'Accessibility', text: 'Pressing Escape while focused hides the tooltip.' },
      { group: 'Accessibility', text: 'Tooltip has role="tooltip" and the trigger references it via aria-describedby when open.' },
    ],
    solution: { jsx: `function App() {
  const [open, setOpen] = useState(false);
  return (
    <div className="tip-demo">
      <button
        className="tip-trigger"
        aria-describedby={open ? 'tip' : undefined}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false); }}
      >
        Hover or focus me
      </button>
      {open && <span role="tooltip" id="tip" className="tip">Saves your draft automatically every 30 seconds.</span>}
    </div>
  );
}`, css: `.tip-demo { font-family:system-ui; padding:40px; }
.tip-trigger { position:relative; padding:9px 16px; border:1px solid #ccc; border-radius:8px; background:#fff; cursor:pointer; }
.tip-trigger:focus-visible { outline:2px solid #4a90e2; }
.tip { display:inline-block; margin-left:10px; background:#222; color:#fff; font-size:13px; padding:6px 10px; border-radius:8px; max-width:220px; }` },
    hints: [
      'Drive visibility from one boolean updated by both pointer (enter/leave) and keyboard (focus/blur) handlers.',
      'Add an onKeyDown that hides on Escape.',
      'Only set aria-describedby when the tooltip is rendered, and give the tooltip role="tooltip".',
    ],
  },

  {
    id: 'reorder',
    title: 'Reorderable list (drag + keyboard)',
    difficulty: 'Senior',
    tags: ['Lists', 'A11y'],
    prompt:
      'Build a list whose items can be reordered by dragging — and, because drag-and-drop alone is inaccessible, also provide per-item up/down controls that move an item and are disabled at the bounds.',
    starter: {
      jsx: `function App() {
  const [items, setItems] = useState(['Write spec', 'Build UI', 'Add tests', 'Ship']);
  // TODO: move(from, to); drag handlers; up/down buttons
  return (
    <ul className="reorder" aria-label="Reorderable list">
      {items.map((it) => <li key={it} className="row">{it}</li>)}
    </ul>
  );
}`,
      css: `.reorder { list-style:none; padding:0; margin:0; width:min(360px,92vw); font-family:system-ui; }
.row { display:flex; align-items:center; gap:10px; padding:10px 12px; border:1px solid #e3e3e3; border-radius:10px; margin-bottom:8px; background:#fff; }
.row .grip { color:#bbb; cursor:grab; }
.row .txt { flex:1; }
.row .mv button { width:28px; height:28px; border:1px solid #ccc; background:#fafafa; border-radius:6px; cursor:pointer; }
.row .mv button:disabled { opacity:.4; cursor:not-allowed; }`,
    },
    criteria: [
      { group: 'Functional', text: 'Dragging an item and dropping it on another reorders the list.' },
      { group: 'Accessibility', text: 'Each item has Up/Down buttons that move it, with accessible labels.' },
      { group: 'Edge cases', text: 'Up is disabled on the first item and Down on the last.' },
      { group: 'Functional', text: 'Item identity is preserved across reorders (stable keys, no duplication/loss).' },
    ],
    solution: { jsx: `function App() {
  const [items, setItems] = useState(['Write spec', 'Build UI', 'Add tests', 'Ship']);
  const dragIdx = useRef(null);
  function move(from, to) {
    if (to < 0 || to >= items.length) return;
    const next = items.slice();
    const moved = next.splice(from, 1)[0];
    next.splice(to, 0, moved);
    setItems(next);
  }
  return (
    <ul className="reorder" aria-label="Reorderable list">
      {items.map((it, i) => (
        <li
          key={it}
          className="row"
          draggable
          onDragStart={() => { dragIdx.current = i; }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={() => { move(dragIdx.current, i); dragIdx.current = null; }}
        >
          <span className="grip" aria-hidden="true">::</span>
          <span className="txt">{it}</span>
          <span className="mv">
            <button aria-label={'Move ' + it + ' up'} disabled={i === 0} onClick={() => move(i, i - 1)}>↑</button>
            <button aria-label={'Move ' + it + ' down'} disabled={i === items.length - 1} onClick={() => move(i, i + 1)}>↓</button>
          </span>
        </li>
      ))}
    </ul>
  );
}`, css: `.reorder { list-style:none; padding:0; margin:0; width:min(360px,92vw); font-family:system-ui; }
.row { display:flex; align-items:center; gap:10px; padding:10px 12px; border:1px solid #e3e3e3; border-radius:10px; margin-bottom:8px; background:#fff; }
.row .grip { color:#bbb; cursor:grab; }
.row .txt { flex:1; }
.row .mv button { width:28px; height:28px; border:1px solid #ccc; background:#fafafa; border-radius:6px; cursor:pointer; }
.row .mv button:disabled { opacity:.4; cursor:not-allowed; }` },
    hints: [
      'Write one move(from, to) that splices the item out and back in; reuse it for drag and buttons.',
      'Track the dragged index in a ref set on dragStart, and call move on drop.',
      'Disable Up on index 0 and Down on the last index.',
    ],
  },
  {
    id: "trafficlight",
    title: "Traffic Light",
    difficulty: "Mid",
    tags: ["Timers", "State"],
    prompt:
      "Build a traffic light that cycles green -> yellow -> red and loops forever. Durations: red 4000ms, yellow 500ms, green 3000ms. Only one light is lit at a time.",
    starter: {
      jsx: `function App() {
  const [active, setActive] = useState('red');
  // TODO: advance red -> green -> yellow -> red on a timer using each light's duration
  return (
    <div className="tl">
      <div className={'lamp red ' + (active === 'red' ? 'on' : '')} />
      <div className={'lamp yellow ' + (active === 'yellow' ? 'on' : '')} />
      <div className={'lamp green ' + (active === 'green' ? 'on' : '')} />
    </div>
  );
}`,
      css: `.tl { width:90px; padding:12px; background:#222; border-radius:16px; display:flex; flex-direction:column; gap:12px; align-items:center; }
.lamp { width:60px; height:60px; border-radius:50%; opacity:0.2; transition:opacity .2s; }
.lamp.red { background:#e53935; }
.lamp.yellow { background:#fdd835; }
.lamp.green { background:#43a047; }
.lamp.on { opacity:1; }`,
    },
    criteria: [
      { group: "Functional", text: "Exactly one light is lit at any time." },
      { group: "Functional", text: "Order cycles green -> yellow -> red and loops indefinitely." },
      { group: "Functional", text: "Durations are respected: red 4000ms, yellow 500ms, green 3000ms." },
      { group: "Edge cases", text: "The timer is cleaned up on unmount (no leaks)." },
    ],
    solution: { jsx: `function App() {
  // A state machine — each colour knows its successor and duration
  const config = { green: { next: 'yellow', ms: 3000 }, yellow: { next: 'red', ms: 500 }, red: { next: 'green', ms: 4000 } };
  const [active, setActive] = useState('red');
  useEffect(() => {
    // After this colour's duration, advance to the next
    const id = setTimeout(() => setActive(config[active].next), config[active].ms);
    return () => clearTimeout(id);
  }, [active]);
  return (
    <div className="tl">
      <div className={'lamp red ' + (active === 'red' ? 'on' : '')} />
      <div className={'lamp yellow ' + (active === 'yellow' ? 'on' : '')} />
      <div className={'lamp green ' + (active === 'green' ? 'on' : '')} />
    </div>
  );
}`, css: `.tl { width:90px; padding:12px; background:#222; border-radius:16px; display:flex; flex-direction:column; gap:12px; align-items:center; }
.lamp { width:60px; height:60px; border-radius:50%; opacity:0.2; transition:opacity .2s; }
.lamp.red { background:#e53935; }
.lamp.yellow { background:#fdd835; }
.lamp.green { background:#43a047; }
.lamp.on { opacity:1; }` },
    hints: [
      "Model each colour as a node with a next colour and a duration: a small state machine.",
      "A single setTimeout in a useEffect keyed on the active colour re-arms itself each transition.",
      "Return a cleanup that clears the timeout so re-renders and unmount do not stack timers.",
    ],
  },
  {
    id: "gridlights",
    title: "Grid Lights",
    difficulty: "Senior",
    tags: ["State", "Timers"],
    prompt:
      "Build a 3x3 grid (center cell removed) of cells. Clicking a cell activates it (turns it on). Once all clickable cells are activated, they deactivate one by one in the REVERSE order they were activated.",
    starter: {
      jsx: `function App() {
  const cells = [0,1,2,3,4,5,6,7,8].filter((i) => i !== 4);
  const [activated, setActivated] = useState([]);
  // TODO: on click push the index; when all are on, unwind in reverse on a timer
  return (
    <div className="grid">
      {[0,1,2,3,4,5,6,7,8].map((i) => (
        i === 4
          ? <div key={i} className="cell gap" />
          : <button key={i} className={'cell ' + (activated.includes(i) ? 'on' : '')} />
      ))}
    </div>
  );
}`,
      css: `.grid { display:grid; grid-template-columns:repeat(3,80px); grid-template-rows:repeat(3,80px); gap:8px; }
.cell { border:1px solid #bbb; border-radius:8px; background:#f3f3f3; cursor:pointer; }
.cell.gap { border:none; background:transparent; cursor:default; }
.cell.on { background:#43a047; border-color:#2e7d32; }`,
    },
    criteria: [
      { group: "Functional", text: "Clicking a cell turns it on; clicking an already-on cell does nothing." },
      { group: "Functional", text: "When every clickable cell is on, they switch off one at a time." },
      { group: "Functional", text: "Deactivation happens in the REVERSE order of activation." },
      { group: "Edge cases", text: "During unwinding, further clicks are ignored / handled gracefully." },
    ],
    solution: { jsx: `function App() {
  const clickable = [0,1,2,3,5,6,7,8];
  const [activated, setActivated] = useState([]);
  const [unwinding, setUnwinding] = useState(false);
  function clickCell(i) {
    if (unwinding) return;
    if (activated.includes(i)) return;
    setActivated((prev) => prev.concat(i));
  }
  useEffect(() => {
    if (activated.length === clickable.length && activated.length > 0) {
      setUnwinding(true);
    }
  }, [activated]);
  useEffect(() => {
    if (!unwinding) return;
    if (activated.length === 0) { setUnwinding(false); return; }
    const id = setTimeout(() => setActivated((prev) => prev.slice(0, -1)), 300);
    return () => clearTimeout(id);
  }, [unwinding, activated]);
  return (
    <div className="grid">
      {[0,1,2,3,4,5,6,7,8].map((i) => (
        i === 4
          ? <div key={i} className="cell gap" />
          : <button key={i} className={'cell ' + (activated.includes(i) ? 'on' : '')} onClick={() => clickCell(i)} />
      ))}
    </div>
  );
}`, css: `.grid { display:grid; grid-template-columns:repeat(3,80px); grid-template-rows:repeat(3,80px); gap:8px; }
.cell { border:1px solid #bbb; border-radius:8px; background:#f3f3f3; cursor:pointer; }
.cell.gap { border:none; background:transparent; cursor:default; }
.cell.on { background:#43a047; border-color:#2e7d32; transition:background .15s; }` },
    hints: [
      "Track activation ORDER in an array (push on click), not a Set, so reverse order is preserved.",
      "When the array length equals the number of clickable cells, flip an unwinding flag.",
      "While unwinding, a timer pops the LAST element each tick (slice(0,-1)) until empty.",
    ],
  },
  {
    id: "progressbar",
    title: "Progress Bar",
    difficulty: "Junior",
    tags: ["State"],
    prompt:
      "Build a progress bar that shows percentage completion. Provide a button that starts filling it from 0 to 100% over a few seconds, and show the numeric percent.",
    starter: {
      jsx: `function App() {
  const [pct, setPct] = useState(0);
  // TODO: a Start button animates pct from 0 to 100
  return (
    <div className="pb-wrap">
      <div className="pb"><div className="pb-fill" style={{ width: pct + '%' }} /></div>
      <div className="pb-label">{pct}%</div>
      <button>Start</button>
    </div>
  );
}`,
      css: `.pb-wrap { font-family:system-ui; width:320px; }
.pb { height:18px; background:#eee; border-radius:999px; overflow:hidden; }
.pb-fill { height:100%; background:#4a90e2; width:0; transition:width .1s linear; }
.pb-label { margin:8px 0; font-variant-numeric:tabular-nums; }
button { font:inherit; padding:6px 14px; border-radius:8px; border:1px solid #ccc; cursor:pointer; }`,
    },
    criteria: [
      { group: "Functional", text: "Clicking Start fills the bar from 0% to 100%." },
      { group: "Functional", text: "The numeric percentage stays in sync with the bar width." },
      { group: "Edge cases", text: "It stops cleanly at 100% (no overshoot) and the interval is cleared." },
    ],
    solution: { jsx: `function App() {
  const [pct, setPct] = useState(0);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    if (pct >= 100) { setRunning(false); return; }
    // Advance 2% every 40ms, capped at 100
    const id = setTimeout(() => setPct((p) => Math.min(100, p + 2)), 40);
    return () => clearTimeout(id);
  }, [running, pct]);
  return (
    <div className="pb-wrap">
      <div className="pb"><div className="pb-fill" style={{ width: pct + '%' }} /></div>
      <div className="pb-label">{pct}%</div>
      <button onClick={() => { setPct(0); setRunning(true); }}>Start</button>
    </div>
  );
}`, css: `.pb-wrap { font-family:system-ui; width:320px; }
.pb { height:18px; background:#eee; border-radius:999px; overflow:hidden; }
.pb-fill { height:100%; background:#4a90e2; width:0; transition:width .1s linear; }
.pb-label { margin:8px 0; font-variant-numeric:tabular-nums; }
button { font:inherit; padding:6px 14px; border-radius:8px; border:1px solid #ccc; cursor:pointer; }` },
    hints: [
      "Drive width from a single pct number; the CSS transition smooths each step.",
      "A timer that bumps pct by a fixed amount until 100 is the simplest approach.",
      "Clamp with Math.min(100, ...) and stop the loop at 100 so it never overshoots.",
    ],
  },
  {
    id: "progressbars2",
    title: "Progress Bars II",
    difficulty: "Mid",
    tags: ["Timers", "State"],
    prompt:
      "Render a list of progress bars. Clicking Add appends a new bar. Bars fill up gradually ONE AT A TIME, in sequence: a bar only starts filling after the previous one reaches 100%.",
    starter: {
      jsx: `function App() {
  const [bars, setBars] = useState([]);
  // TODO: add bars; fill them sequentially, one after another
  return (
    <div className="pbs">
      <button onClick={() => setBars((b) => b.concat(0))}>Add</button>
      {bars.map((v, i) => (
        <div key={i} className="pb"><div className="pb-fill" style={{ width: v + '%' }} /></div>
      ))}
    </div>
  );
}`,
      css: `.pbs { font-family:system-ui; width:340px; display:flex; flex-direction:column; gap:8px; }
.pb { height:16px; background:#eee; border-radius:999px; overflow:hidden; }
.pb-fill { height:100%; background:#7e57c2; width:0; transition:width .1s linear; }
button { align-self:flex-start; font:inherit; padding:6px 14px; border-radius:8px; border:1px solid #ccc; cursor:pointer; }`,
    },
    criteria: [
      { group: "Functional", text: "Add appends a new, empty progress bar." },
      { group: "Functional", text: "Bars fill sequentially: bar N+1 starts only after bar N hits 100%." },
      { group: "Edge cases", text: "Adding while others are filling queues the new bar correctly; timers are cleaned up." },
    ],
    solution: { jsx: `function App() {
  const [bars, setBars] = useState([]);
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    if (current >= bars.length) return;
    if (bars[current] >= 100) { setCurrent((c) => c + 1); return; }
    const id = setTimeout(() => {
      setBars((prev) => prev.map((v, i) => (i === current ? Math.min(100, v + 2) : v)));
    }, 30);
    return () => clearTimeout(id);
  }, [bars, current]);
  return (
    <div className="pbs">
      <button onClick={() => setBars((b) => b.concat(0))}>Add</button>
      {bars.map((v, i) => (
        <div key={i} className="pb"><div className="pb-fill" style={{ width: v + '%' }} /></div>
      ))}
    </div>
  );
}`, css: `.pbs { font-family:system-ui; width:340px; display:flex; flex-direction:column; gap:8px; }
.pb { height:16px; background:#eee; border-radius:999px; overflow:hidden; }
.pb-fill { height:100%; background:#7e57c2; width:0; transition:width .1s linear; }
button { align-self:flex-start; font:inherit; padding:6px 14px; border-radius:8px; border:1px solid #ccc; cursor:pointer; }` },
    hints: [
      "Keep an index of the currently-filling bar; only that bar advances.",
      "When the current bar reaches 100, increment the index to start the next.",
      "Store bar fills as an array of numbers and map the active index each tick.",
    ],
  },
  {
    id: "progressbars3",
    title: "Progress Bars III",
    difficulty: "Senior",
    tags: ["Timers", "Concurrency"],
    prompt:
      "Render a list of progress bars (Add appends one). Bars fill concurrently, but at most 3 may be filling at the same time. When one completes, the next queued bar starts.",
    starter: {
      jsx: `function App() {
  const [bars, setBars] = useState([]);
  // TODO: fill concurrently with a cap of 3 in flight
  return (
    <div className="pbs">
      <button onClick={() => setBars((b) => b.concat(0))}>Add</button>
      {bars.map((v, i) => (
        <div key={i} className="pb"><div className="pb-fill" style={{ width: v + '%' }} /></div>
      ))}
    </div>
  );
}`,
      css: `.pbs { font-family:system-ui; width:340px; display:flex; flex-direction:column; gap:8px; }
.pb { height:16px; background:#eee; border-radius:999px; overflow:hidden; }
.pb-fill { height:100%; background:#26a69a; width:0; transition:width .1s linear; }
button { align-self:flex-start; font:inherit; padding:6px 14px; border-radius:8px; border:1px solid #ccc; cursor:pointer; }`,
    },
    criteria: [
      { group: "Functional", text: "Add appends a new bar at 0%." },
      { group: "Functional", text: "Up to 3 bars fill simultaneously; never more than 3 in progress." },
      { group: "Functional", text: "When a filling bar completes, the next queued bar begins." },
      { group: "Edge cases", text: "Timer is cleaned up; works when fewer than 3 bars exist." },
    ],
    solution: { jsx: `function App() {
  const LIMIT = 3;
  const [bars, setBars] = useState([]);
  useEffect(() => {
    const inProgress = bars.filter((v) => v > 0 && v < 100).length;
    const firstIdle = bars.findIndex((v) => v === 0);
    if (inProgress < LIMIT && firstIdle !== -1) {
      setBars((prev) => prev.map((v, i) => (i === firstIdle ? 1 : v)));
      return;
    }
    const active = bars.some((v) => v > 0 && v < 100);
    if (!active) return;
    const id = setTimeout(() => {
      setBars((prev) => prev.map((v) => (v > 0 && v < 100 ? Math.min(100, v + 2) : v)));
    }, 30);
    return () => clearTimeout(id);
  }, [bars]);
  return (
    <div className="pbs">
      <button onClick={() => setBars((b) => b.concat(0))}>Add</button>
      {bars.map((v, i) => (
        <div key={i} className="pb"><div className="pb-fill" style={{ width: v + '%' }} /></div>
      ))}
    </div>
  );
}`, css: `.pbs { font-family:system-ui; width:340px; display:flex; flex-direction:column; gap:8px; }
.pb { height:16px; background:#eee; border-radius:999px; overflow:hidden; }
.pb-fill { height:100%; background:#26a69a; width:0; transition:width .1s linear; }
button { align-self:flex-start; font:inherit; padding:6px 14px; border-radius:8px; border:1px solid #ccc; cursor:pointer; }` },
    hints: [
      "Encode bar state in its value: 0 = queued, 1..99 = in progress, 100 = done.",
      "Each effect pass: if in-progress count is below the limit and a queued bar exists, start it.",
      "Otherwise advance all in-progress bars on a timer; this naturally caps concurrency at 3.",
    ],
  },
  {
    id: "progressbars4",
    title: "Progress Bars IV",
    difficulty: "Senior",
    tags: ["Timers", "Concurrency", "State"],
    prompt:
      "Extend Progress Bars III: up to 3 bars fill concurrently, AND a Pause/Resume button freezes and resumes all filling. Add appends a bar.",
    starter: {
      jsx: `function App() {
  const [bars, setBars] = useState([]);
  const [paused, setPaused] = useState(false);
  // TODO: concurrency cap of 3, plus pause/resume
  return (
    <div className="pbs">
      <div className="row">
        <button onClick={() => setBars((b) => b.concat(0))}>Add</button>
        <button onClick={() => setPaused((p) => !p)}>{paused ? 'Resume' : 'Pause'}</button>
      </div>
      {bars.map((v, i) => (
        <div key={i} className="pb"><div className="pb-fill" style={{ width: v + '%' }} /></div>
      ))}
    </div>
  );
}`,
      css: `.pbs { font-family:system-ui; width:340px; display:flex; flex-direction:column; gap:8px; }
.row { display:flex; gap:8px; }
.pb { height:16px; background:#eee; border-radius:999px; overflow:hidden; }
.pb-fill { height:100%; background:#ef6c00; width:0; transition:width .1s linear; }
button { font:inherit; padding:6px 14px; border-radius:8px; border:1px solid #ccc; cursor:pointer; }`,
    },
    criteria: [
      { group: "Functional", text: "Up to 3 bars fill at once; the next starts when one finishes." },
      { group: "Functional", text: "Pause freezes all progress; Resume continues from where it stopped." },
      { group: "Functional", text: "The button label toggles between Pause and Resume." },
      { group: "Edge cases", text: "No timers run while paused; cleanup on unmount." },
    ],
    solution: { jsx: `function App() {
  const LIMIT = 3;
  const [bars, setBars] = useState([]);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const inProgress = bars.filter((v) => v > 0 && v < 100).length;
    const firstIdle = bars.findIndex((v) => v === 0);
    if (inProgress < LIMIT && firstIdle !== -1) {
      setBars((prev) => prev.map((v, i) => (i === firstIdle ? 1 : v)));
      return;
    }
    const active = bars.some((v) => v > 0 && v < 100);
    if (!active) return;
    const id = setTimeout(() => {
      setBars((prev) => prev.map((v) => (v > 0 && v < 100 ? Math.min(100, v + 2) : v)));
    }, 30);
    return () => clearTimeout(id);
  }, [bars, paused]);
  return (
    <div className="pbs">
      <div className="row">
        <button onClick={() => setBars((b) => b.concat(0))}>Add</button>
        <button onClick={() => setPaused((p) => !p)}>{paused ? 'Resume' : 'Pause'}</button>
      </div>
      {bars.map((v, i) => (
        <div key={i} className="pb"><div className="pb-fill" style={{ width: v + '%' }} /></div>
      ))}
    </div>
  );
}`, css: `.pbs { font-family:system-ui; width:340px; display:flex; flex-direction:column; gap:8px; }
.row { display:flex; gap:8px; }
.pb { height:16px; background:#eee; border-radius:999px; overflow:hidden; }
.pb-fill { height:100%; background:#ef6c00; width:0; transition:width .1s linear; }
button { font:inherit; padding:6px 14px; border-radius:8px; border:1px solid #ccc; cursor:pointer; }` },
    hints: [
      "Reuse the concurrency-cap logic from Progress Bars III.",
      "Gate the whole effect on a paused flag: if paused, do nothing (and let cleanup clear the timer).",
      "Because progress lives in state, pausing simply stops mutating it; resuming continues from the same values.",
    ],
  },
  {
    id: "modaldialog",
    title: "Modal Dialog",
    difficulty: "Mid",
    tags: ["A11y", "State"],
    prompt:
      "Build a reusable modal dialog. A button opens it; it can be closed via a Close button, clicking the backdrop, or pressing Escape. Focus should move into the dialog when opened.",
    starter: {
      jsx: `function App() {
  const [open, setOpen] = useState(false);
  // TODO: open/close; close on backdrop click and Escape; manage focus
  return (
    <div className="demo">
      <button onClick={() => setOpen(true)}>Open modal</button>
      {open && (
        <div className="backdrop">
          <div className="modal" role="dialog" aria-modal="true" aria-label="Example dialog">
            <h2>Hello</h2>
            <p>This is a modal dialog.</p>
            <button>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}`,
      css: `.demo { font-family:system-ui; padding:20px; }
.backdrop { position:fixed; inset:0; background:rgba(0,0,0,.5); display:grid; place-items:center; }
.modal { background:#fff; padding:24px; border-radius:12px; min-width:260px; box-shadow:0 10px 40px rgba(0,0,0,.3); }
button { font:inherit; padding:6px 14px; border-radius:8px; border:1px solid #ccc; cursor:pointer; }`,
    },
    criteria: [
      { group: "Functional", text: "A button opens the modal; Close button hides it." },
      { group: "Functional", text: "Clicking the backdrop (outside the dialog) closes it." },
      { group: "Accessibility", text: "Escape closes the modal; dialog has role=dialog and aria-modal." },
      { group: "Accessibility", text: "Focus moves into the dialog when it opens." },
    ],
    solution: { jsx: `function App() {
  const [open, setOpen] = useState(false);
  const closeRef = useRef(null);
  useEffect(() => {
    if (!open) return;
    if (closeRef.current) closeRef.current.focus();
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);
  return (
    <div className="demo">
      <button onClick={() => setOpen(true)}>Open modal</button>
      {open && (
        <div className="backdrop" onClick={() => setOpen(false)}>
          <div className="modal" role="dialog" aria-modal="true" aria-label="Example dialog" onClick={(e) => e.stopPropagation()}>
            <h2>Hello</h2>
            <p>This is a modal dialog.</p>
            <button ref={closeRef} onClick={() => setOpen(false)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}`, css: `.demo { font-family:system-ui; padding:20px; }
.backdrop { position:fixed; inset:0; background:rgba(0,0,0,.5); display:grid; place-items:center; }
.modal { background:#fff; padding:24px; border-radius:12px; min-width:260px; box-shadow:0 10px 40px rgba(0,0,0,.3); }
button { font:inherit; padding:6px 14px; border-radius:8px; border:1px solid #ccc; cursor:pointer; }` },
    hints: [
      "Backdrop onClick closes; stopPropagation on the inner dialog so inside clicks do not close it.",
      "Add a keydown listener for Escape in an effect, and remove it on cleanup.",
      "Focus the Close button (a ref) when the modal opens for keyboard users.",
    ],
  },
  {
    id: "wordle",
    title: "Wordle",
    difficulty: "Senior",
    tags: ["Game", "State", "Keyboard"],
    prompt:
      "Build Wordle. The player has 6 guesses to find a 5-letter target word. After each submitted guess, color each tile: green if the letter is correct and in the right position, yellow if the letter is in the word but the wrong position, and grey if it is not in the word. Win on a correct guess; lose after 6 wrong ones.",
    starter: {
      jsx: `function App() {
  const target = 'REACT';
  const [guesses, setGuesses] = useState([]);
  const [current, setCurrent] = useState('');
  // TODO: type letters, submit on Enter, score each tile (green/yellow/grey)
  return (
    <div className="wd">
      <div className="board">
        {guesses.map((g, r) => (
          <div key={r} className="row">
            {g.split('').map((ch, i) => <div key={i} className="tile">{ch}</div>)}
          </div>
        ))}
      </div>
      <input value={current} maxLength={5} placeholder="type a 5-letter word" />
    </div>
  );
}`,
      css: `.wd { font-family:system-ui; text-align:center; }
.board { display:flex; flex-direction:column; gap:6px; align-items:center; margin-bottom:12px; }
.row { display:flex; gap:6px; }
.tile { width:48px; height:48px; display:grid; place-items:center; border:2px solid #d3d6da; border-radius:6px; font-size:24px; font-weight:700; text-transform:uppercase; }
.tile.correct { background:#6aaa64; border-color:#6aaa64; color:#fff; }
.tile.present { background:#c9b458; border-color:#c9b458; color:#fff; }
.tile.absent { background:#787c7e; border-color:#787c7e; color:#fff; }
input { font:inherit; padding:8px 12px; border-radius:8px; border:1px solid #ccc; text-transform:uppercase; }
.msg { margin-top:12px; font-weight:600; }`,
    },
    criteria: [
      { group: "Functional", text: "Typing fills the current guess; Enter submits a complete 5-letter guess." },
      { group: "Functional", text: "Each tile is colored: green (right letter, right spot), yellow (in word, wrong spot), grey (not in word)." },
      { group: "Functional", text: "Winning (correct guess) and losing (6 wrong guesses) are detected and announced." },
      { group: "Edge cases", text: "Duplicate letters are scored correctly (a letter is not marked present more times than it occurs in the target)." },
    ],
    solution: { jsx: `function App() {
  const target = 'REACT';
  const [guesses, setGuesses] = useState([]);
  const [current, setCurrent] = useState('');
  const won = guesses.includes(target);
  const lost = !won && guesses.length >= 6;
  function score(guess) {
    const res = new Array(5).fill('absent');
    const counts = {};
    for (const ch of target) counts[ch] = (counts[ch] || 0) + 1;
    for (let i = 0; i < 5; i++) {
      if (guess[i] === target[i]) { res[i] = 'correct'; counts[guess[i]]--; }
    }
    for (let i = 0; i < 5; i++) {
      if (res[i] === 'correct') continue;
      if (counts[guess[i]] > 0) { res[i] = 'present'; counts[guess[i]]--; }
    }
    return res;
  }
  function onKeyDown(e) {
    if (e.key !== 'Enter') return;
    if (won || lost) return;
    if (current.length !== 5) return;
    setGuesses((g) => g.concat(current.toUpperCase()));
    setCurrent('');
  }
  function onChange(e) {
    const v = e.target.value.toUpperCase().split('').filter((c) => c >= 'A' && c <= 'Z').join('');
    setCurrent(v.slice(0, 5));
  }
  return (
    <div className="wd">
      <div className="board">
        {guesses.map((g, r) => {
          const marks = score(g);
          return (
            <div key={r} className="row">
              {g.split('').map((ch, i) => <div key={i} className={'tile ' + marks[i]}>{ch}</div>)}
            </div>
          );
        })}
      </div>
      {!won && !lost && (
        <input value={current} maxLength={5} placeholder="type a 5-letter word" onChange={onChange} onKeyDown={onKeyDown} autoFocus />
      )}
      {won && <div className="msg">You won in {guesses.length} guess(es)!</div>}
      {lost && <div className="msg">Out of guesses — the word was {target}.</div>}
    </div>
  );
}`, css: `.wd { font-family:system-ui; text-align:center; }
.board { display:flex; flex-direction:column; gap:6px; align-items:center; margin-bottom:12px; }
.row { display:flex; gap:6px; }
.tile { width:48px; height:48px; display:grid; place-items:center; border:2px solid #d3d6da; border-radius:6px; font-size:24px; font-weight:700; text-transform:uppercase; }
.tile.correct { background:#6aaa64; border-color:#6aaa64; color:#fff; }
.tile.present { background:#c9b458; border-color:#c9b458; color:#fff; }
.tile.absent { background:#787c7e; border-color:#787c7e; color:#fff; }
input { font:inherit; padding:8px 12px; border-radius:8px; border:1px solid #ccc; text-transform:uppercase; }
.msg { margin-top:12px; font-weight:600; }` },
    hints: [
      "Scoring is two passes: first mark exact (green) matches and decrement a letter-count map, THEN mark present (yellow) only while counts remain.",
      "The count map is what makes duplicate letters correct \u2014 without it you over-mark yellows.",
      "Keep guesses as an array of submitted strings; derive win/lose from it rather than storing extra state.",
    ],
  },
  {
    id: "stopwatch",
    title: "Stopwatch",
    difficulty: "Mid",
    tags: ["Timers", "State"],
    prompt:
      "Build a stopwatch that measures elapsed time with Start, Stop, and Reset. Display should keep counting while running and show at least tenths of a second.",
    starter: {
      jsx: `function App() {
  const [ms, setMs] = useState(0);
  // TODO: Start/Stop/Reset using an accurate elapsed-time approach
  return (
    <div className="sw">
      <div className="time">{(ms / 1000).toFixed(1)}s</div>
      <div className="row">
        <button>Start</button>
        <button>Stop</button>
        <button>Reset</button>
      </div>
    </div>
  );
}`,
      css: `.sw { font-family:system-ui; text-align:center; }
.time { font-size:40px; font-variant-numeric:tabular-nums; margin-bottom:12px; }
.row { display:flex; gap:8px; justify-content:center; }
button { font:inherit; padding:6px 14px; border-radius:8px; border:1px solid #ccc; cursor:pointer; }`,
    },
    criteria: [
      { group: "Functional", text: "Start begins counting; Stop freezes the elapsed time." },
      { group: "Functional", text: "Reset returns the time to zero (and stops if running)." },
      { group: "Functional", text: "Resuming after Stop continues from the stopped time, not zero." },
      { group: "Edge cases", text: "Time stays accurate over time (based on real timestamps, not tick counting); interval cleaned up." },
    ],
    solution: { jsx: `function App() {
  const [ms, setMs] = useState(0);
  const [running, setRunning] = useState(false);
  const startRef = useRef(0);
  // Elapsed time banked from previous runs
  const baseRef = useRef(0);
  useEffect(() => {
    if (!running) return;
    startRef.current = Date.now();
    const id = setInterval(() => {
      setMs(baseRef.current + (Date.now() - startRef.current));
    }, 50);
    return () => clearInterval(id);
  }, [running]);
  function start() { if (!running) setRunning(true); }
  // Bank the elapsed time so resume continues from here
  function stop() { if (running) { baseRef.current = ms; setRunning(false); } }
  function reset() { setRunning(false); baseRef.current = 0; setMs(0); }
  return (
    <div className="sw">
      <div className="time">{(ms / 1000).toFixed(1)}s</div>
      <div className="row">
        <button onClick={start}>Start</button>
        <button onClick={stop}>Stop</button>
        <button onClick={reset}>Reset</button>
      </div>
    </div>
  );
}`, css: `.sw { font-family:system-ui; text-align:center; }
.time { font-size:40px; font-variant-numeric:tabular-nums; margin-bottom:12px; }
.row { display:flex; gap:8px; justify-content:center; }
button { font:inherit; padding:6px 14px; border-radius:8px; border:1px solid #ccc; cursor:pointer; }` },
    hints: [
      "Do not count ticks (drift). Store a base elapsed value plus the delta since the last Start.",
      "On Start, record Date.now(); the interval sets ms = base + (now - start).",
      "On Stop, fold the current ms into base; Reset zeroes both.",
    ],
  },
  {
    id: "nestedcheckboxes",
    title: "Nested Checkboxes",
    difficulty: "Senior",
    tags: ["State", "Trees"],
    prompt:
      "Build nested checkboxes with parent-child logic: checking a parent checks all descendants; unchecking it unchecks them; when all children of a parent are checked the parent becomes checked, otherwise unchecked.",
    starter: {
      jsx: `function App() {
  const data = { id: 'all', name: 'All', children: [
    { id: 'fruit', name: 'Fruit', children: [ { id: 'apple', name: 'Apple' }, { id: 'banana', name: 'Banana' } ] },
    { id: 'veg', name: 'Vegetables', children: [ { id: 'carrot', name: 'Carrot' } ] },
  ] };
  const [checked, setChecked] = useState({});
  // TODO: toggling a node updates descendants and recomputes ancestors
  return <div className="tree">{renderNode(data, checked, () => {})}</div>;
}
function renderNode(node, checked, onToggle) {
  return (
    <div key={node.id} className="node">
      <label><input type="checkbox" checked={!!checked[node.id]} onChange={() => onToggle(node)} /> {node.name}</label>
      {node.children && <div className="kids">{node.children.map((c) => renderNode(c, checked, onToggle))}</div>}
    </div>
  );
}`,
      css: `.tree { font-family:system-ui; }
.node { margin:4px 0; }
.kids { margin-left:22px; }
label { cursor:pointer; }`,
    },
    criteria: [
      { group: "Functional", text: "Checking a parent checks all of its descendants." },
      { group: "Functional", text: "Unchecking a parent unchecks all of its descendants." },
      { group: "Functional", text: "A parent auto-checks only when every child is checked, else it is unchecked." },
      { group: "Edge cases", text: "Deeply nested levels update correctly in both directions." },
    ],
    solution: { jsx: `function App() {
  const data = { id: 'all', name: 'All', children: [
    { id: 'fruit', name: 'Fruit', children: [ { id: 'apple', name: 'Apple' }, { id: 'banana', name: 'Banana' } ] },
    { id: 'veg', name: 'Vegetables', children: [ { id: 'carrot', name: 'Carrot' } ] },
  ] };
  const [checked, setChecked] = useState({});
  function setSubtree(node, value, map) {
    map[node.id] = value;
    if (node.children) node.children.forEach((c) => setSubtree(c, value, map));
  }
  function recompute(node, map) {
    if (!node.children || node.children.length === 0) return map[node.id] || false;
    const allOn = node.children.every((c) => recompute(c, map));
    map[node.id] = allOn;
    return allOn;
  }
  function onToggle(node) {
    setChecked((prev) => {
      const map = Object.assign({}, prev);
      setSubtree(node, !map[node.id], map);
      recompute(data, map);
      return map;
    });
  }
  return <div className="tree">{renderNode(data, checked, onToggle)}</div>;
}
function renderNode(node, checked, onToggle) {
  return (
    <div key={node.id} className="node">
      <label><input type="checkbox" checked={!!checked[node.id]} onChange={() => onToggle(node)} /> {node.name}</label>
      {node.children && <div className="kids">{node.children.map((c) => renderNode(c, checked, onToggle))}</div>}
    </div>
  );
}`, css: `.tree { font-family:system-ui; }
.node { margin:4px 0; }
.kids { margin-left:22px; }
label { cursor:pointer; }` },
    hints: [
      "Store checked state in a flat map of id -> boolean.",
      "On toggle: set the whole subtree to the new value (downward propagation).",
      "Then walk the tree bottom-up: a parent is checked iff every child is checked (upward recompute).",
    ],
  },
  {
    id: "tictactoe",
    title: "Tic-tac-toe",
    difficulty: "Mid",
    tags: ["State", "Game"],
    prompt:
      "Build a two-player tic-tac-toe. Players alternate X and O by clicking empty cells. Detect and announce a winner or a draw, and offer a reset.",
    starter: {
      jsx: `function App() {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [xNext, setXNext] = useState(true);
  // TODO: place marks, detect winner/draw, reset
  return (
    <div className="ttt">
      <div className="status">Next: X</div>
      <div className="board">
        {board.map((c, i) => <button key={i} className="sq">{c}</button>)}
      </div>
      <button className="reset">Reset</button>
    </div>
  );
}`,
      css: `.ttt { font-family:system-ui; text-align:center; }
.status { margin-bottom:10px; font-weight:600; }
.board { display:grid; grid-template-columns:repeat(3,64px); grid-template-rows:repeat(3,64px); gap:4px; justify-content:center; }
.sq { font-size:28px; font-weight:700; border:1px solid #bbb; background:#fafafa; cursor:pointer; border-radius:8px; }
.reset { margin-top:12px; font:inherit; padding:6px 14px; border-radius:8px; border:1px solid #ccc; cursor:pointer; }`,
    },
    criteria: [
      { group: "Functional", text: "Players alternate placing X and O on empty cells." },
      { group: "Functional", text: "Clicking a filled cell or playing after a win does nothing." },
      { group: "Functional", text: "A winning line is detected and announced; a full board with no winner is a draw." },
      { group: "Functional", text: "Reset clears the board and returns to X's turn." },
    ],
    solution: { jsx: `function App() {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [xNext, setXNext] = useState(true);
  const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  function winner(b) {
    for (const [a,c,d] of lines) { if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a]; }
    return null;
  }
  const win = winner(board);
  const draw = !win && board.every((c) => c !== null);
  function play(i) {
    if (win || board[i]) return;
    setBoard((prev) => prev.map((c, idx) => (idx === i ? (xNext ? 'X' : 'O') : c)));
    setXNext((v) => !v);
  }
  function reset() { setBoard(Array(9).fill(null)); setXNext(true); }
  const status = win ? ('Winner: ' + win) : draw ? 'Draw' : ('Next: ' + (xNext ? 'X' : 'O'));
  return (
    <div className="ttt">
      <div className="status">{status}</div>
      <div className="board">
        {board.map((c, i) => <button key={i} className="sq" onClick={() => play(i)}>{c}</button>)}
      </div>
      <button className="reset" onClick={reset}>Reset</button>
    </div>
  );
}`, css: `.ttt { font-family:system-ui; text-align:center; }
.status { margin-bottom:10px; font-weight:600; }
.board { display:grid; grid-template-columns:repeat(3,64px); grid-template-rows:repeat(3,64px); gap:4px; justify-content:center; }
.sq { font-size:28px; font-weight:700; border:1px solid #bbb; background:#fafafa; cursor:pointer; border-radius:8px; }
.reset { margin-top:12px; font:inherit; padding:6px 14px; border-radius:8px; border:1px solid #ccc; cursor:pointer; }` },
    hints: [
      "Keep the board as a length-9 array of 'X' | 'O' | null and a boolean for whose turn.",
      "Check the 8 winning lines after each move; ignore clicks once there is a winner.",
      "Draw = no winner and no empty cells.",
    ],
  },
  {
    id: "fileexplorer",
    title: "File Explorer",
    difficulty: "Senior",
    tags: ["Trees", "State", "Recursion"],
    prompt:
      "Build a file explorer that renders a tree of folders and files. Clicking a folder expands or collapses its children; files are leaves. Folders should be visually distinguishable and collapsed by default.",
    starter: {
      jsx: `function App() {
  const tree = { name: 'root', type: 'folder', children: [
    { name: 'src', type: 'folder', children: [ { name: 'index.js', type: 'file' }, { name: 'app.js', type: 'file' } ] },
    { name: 'README.md', type: 'file' },
  ] };
  // TODO: recursive Node component with expand/collapse
  return <div className="fe"><Node node={tree} /></div>;
}
function Node({ node }) {
  return <div className="row">{node.name}</div>;
}`,
      css: `.fe { font-family:ui-monospace, monospace; font-size:14px; }
.row { padding:2px 0; cursor:pointer; user-select:none; }
.kids { margin-left:16px; }
.folder { font-weight:600; }
.file { color:#555; }`,
    },
    criteria: [
      { group: "Functional", text: "Folders and files render in a nested tree." },
      { group: "Functional", text: "Clicking a folder toggles its children open/closed." },
      { group: "Functional", text: "Folders are collapsed by default and visually distinct from files." },
      { group: "Edge cases", text: "Empty folders and deep nesting render correctly." },
    ],
    solution: { jsx: `function App() {
  const tree = { name: 'root', type: 'folder', children: [
    { name: 'src', type: 'folder', children: [ { name: 'index.js', type: 'file' }, { name: 'app.js', type: 'file' } ] },
    { name: 'README.md', type: 'file' },
  ] };
  return <div className="fe"><Node node={tree} defaultOpen={true} /></div>;
}
function Node({ node, defaultOpen }) {
  const [open, setOpen] = useState(!!defaultOpen);
  if (node.type === 'file') return <div className="row file">{node.name}</div>;
  return (
    <div>
      <div className="row folder" onClick={() => setOpen((o) => !o)}>{(open ? 'v ' : '> ') + node.name}</div>
      {open && node.children && (
        <div className="kids">{node.children.map((c, i) => <Node key={i} node={c} />)}</div>
      )}
    </div>
  );
}`, css: `.fe { font-family:ui-monospace, monospace; font-size:14px; }
.row { padding:2px 0; cursor:pointer; user-select:none; }
.kids { margin-left:16px; }
.folder { font-weight:600; }
.file { color:#555; cursor:default; }` },
    hints: [
      "Render recursively: a Node renders itself, and if it is an open folder, maps its children to Nodes.",
      "Each folder owns its own open/closed state with useState.",
      "Files are leaves (no toggle); folders show a caret that flips on click.",
    ],
  },
  {
    id: "fileexplorer2",
    title: "File Explorer II",
    difficulty: "Senior",
    tags: ["Trees", "State", "Recursion"],
    prompt:
      "Extend the file explorer: alongside expand/collapse, each folder offers actions to add a file or sub-folder, and every node can be renamed or deleted. The tree updates immutably.",
    starter: {
      jsx: `function App() {
  const initial = { id: 1, name: 'root', type: 'folder', children: [
    { id: 2, name: 'src', type: 'folder', children: [ { id: 3, name: 'index.js', type: 'file' } ] },
  ] };
  const [tree, setTree] = useState(initial);
  // TODO: add, rename, delete nodes immutably
  return <div className="fe"><Node node={tree} onChange={setTree} root={tree} /></div>;
}
function Node({ node }) {
  return <div className="row">{node.name}</div>;
}`,
      css: `.fe { font-family:ui-monospace, monospace; font-size:14px; }
.row { display:flex; align-items:center; gap:6px; padding:2px 0; user-select:none; }
.kids { margin-left:16px; }
.folder { font-weight:600; cursor:pointer; }
.file { color:#555; }
.act { font-size:11px; border:1px solid #ccc; border-radius:6px; background:#f6f6f6; cursor:pointer; padding:0 5px; }
.name { cursor:pointer; }`,
    },
    criteria: [
      { group: "Functional", text: "Folders can add a new file and a new sub-folder." },
      { group: "Functional", text: "Any node can be renamed." },
      { group: "Functional", text: "Any node (except optionally root) can be deleted, removing its subtree." },
      { group: "Functional", text: "Updates are immutable; expand/collapse still works." },
    ],
    solution: { jsx: `let uid = 100;
function App() {
  const initial = { id: 1, name: 'root', type: 'folder', children: [
    { id: 2, name: 'src', type: 'folder', children: [ { id: 3, name: 'index.js', type: 'file' } ] },
  ] };
  const [tree, setTree] = useState(initial);
  function update(node, parentId, fn) {
    if (node.id === parentId) return fn(node);
    if (!node.children) return node;
    return Object.assign({}, node, { children: node.children.map((c) => update(c, parentId, fn)) });
  }
  function removeNode(node, id) {
    if (!node.children) return node;
    return Object.assign({}, node, { children: node.children.filter((c) => c.id !== id).map((c) => removeNode(c, id)) });
  }
  function addChild(parentId, type) {
    setTree((t) => update(t, parentId, (n) => Object.assign({}, n, { children: (n.children || []).concat({ id: ++uid, name: type === 'folder' ? 'new-folder' : 'new-file', type: type, children: type === 'folder' ? [] : undefined }) })));
  }
  function rename(id, name) { setTree((t) => update(t, id, (n) => Object.assign({}, n, { name: name }))); }
  function del(id) { setTree((t) => removeNode(t, id)); }
  return <div className="fe"><Node node={tree} addChild={addChild} rename={rename} del={del} isRoot={true} /></div>;
}
function Node({ node, addChild, rename, del, isRoot }) {
  const [open, setOpen] = useState(true);
  function onRename() { const name = window.prompt('New name', node.name); if (name) rename(node.id, name); }
  if (node.type === 'file') {
    return (
      <div className="row">
        <span className="file name" onClick={onRename}>{node.name}</span>
        <button className="act" onClick={() => del(node.id)}>del</button>
      </div>
    );
  }
  return (
    <div>
      <div className="row">
        <span className="folder name" onClick={() => setOpen((o) => !o)}>{(open ? 'v ' : '> ') + node.name}</span>
        <button className="act" onClick={() => addChild(node.id, 'file')}>+file</button>
        <button className="act" onClick={() => addChild(node.id, 'folder')}>+dir</button>
        <button className="act" onClick={onRename}>edit</button>
        {!isRoot && <button className="act" onClick={() => del(node.id)}>del</button>}
      </div>
      {open && node.children && (
        <div className="kids">{node.children.map((c) => <Node key={c.id} node={c} addChild={addChild} rename={rename} del={del} />)}</div>
      )}
    </div>
  );
}`, css: `.fe { font-family:ui-monospace, monospace; font-size:14px; }
.row { display:flex; align-items:center; gap:6px; padding:2px 0; user-select:none; }
.kids { margin-left:16px; }
.folder { font-weight:600; cursor:pointer; }
.file { color:#555; }
.act { font-size:11px; border:1px solid #ccc; border-radius:6px; background:#f6f6f6; cursor:pointer; padding:0 5px; }
.name { cursor:pointer; }` },
    hints: [
      "Give every node a stable id; write recursive helpers that return NEW objects (immutable update).",
      "update(tree, id, fn) finds the node and replaces it; removeNode filters it out of its parent.",
      "Add buttons call addChild(parentId, type); rename uses window.prompt for simplicity.",
    ],
  },
  {
    id: "streamingtext",
    title: "Streaming Text (Typewriter)",
    difficulty: "Mid",
    tags: ["Async", "Timers", "State"],
    prompt:
      "Stream a hardcoded ~500-character lorem ipsum passage into view one character at a time, like a typewriter / LLM token stream. Provide Start, Pause, and Reset controls and a blinking cursor while streaming. Bonus: a speed control.",
    starter: {
      jsx: `function App() {
  const FULL = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Curabitur pretium tincidunt lacus sed.';
  const [shown, setShown] = useState('');
  // TODO: stream FULL into shown one char at a time with start/pause/reset
  return (
    <div className="st">
      <div className="out">{shown}</div>
      <div className="row"><button>Start</button><button>Pause</button><button>Reset</button></div>
    </div>
  );
}`,
      css: `.st { font-family:system-ui; max-width:520px; }
.out { min-height:160px; line-height:1.6; background:#0f1117; color:#e6e6e6; padding:16px; border-radius:10px; white-space:pre-wrap; }
.cursor { display:inline-block; width:8px; background:#e6e6e6; margin-left:1px; animation:blink 1s steps(2) infinite; }
@keyframes blink { 50% { opacity:0; } }
.row { display:flex; gap:8px; margin-top:12px; }
button { font:inherit; padding:6px 14px; border-radius:8px; border:1px solid #ccc; cursor:pointer; }
input[type=range] { vertical-align:middle; }`,
    },
    criteria: [
      { group: "Functional", text: "Clicking Start reveals the text character by character until complete." },
      { group: "Functional", text: "Pause halts streaming; Start/Resume continues from where it stopped." },
      { group: "Functional", text: "Reset clears the output and stops streaming." },
      { group: "Polish", text: "A blinking cursor is shown while streaming and the timer is cleaned up on unmount." },
    ],
    solution: { jsx: `function App() {
  const FULL = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Curabitur pretium tincidunt lacus sed.';
  const [count, setCount] = useState(0);
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState(20);
  useEffect(() => {
    if (!running) return;
    if (count >= FULL.length) { setRunning(false); return; }
    const id = setTimeout(() => setCount((c) => Math.min(FULL.length, c + 1)), speed);
    return () => clearTimeout(id);
  }, [running, count, speed]);
  const done = count >= FULL.length;
  return (
    <div className="st">
      <div className="out">
        {FULL.slice(0, count)}
        {running && !done && <span className="cursor">&nbsp;</span>}
      </div>
      <div className="row">
        <button onClick={() => { if (done) setCount(0); setRunning(true); }}>{count > 0 && !done ? 'Resume' : 'Start'}</button>
        <button onClick={() => setRunning(false)}>Pause</button>
        <button onClick={() => { setRunning(false); setCount(0); }}>Reset</button>
        <label style={{ marginLeft: 'auto', fontSize: 12 }}>speed
          <input type="range" min="5" max="80" value={85 - speed} onChange={(e) => setSpeed(85 - Number(e.target.value))} />
        </label>
      </div>
    </div>
  );
}`, css: `.st { font-family:system-ui; max-width:520px; }
.out { min-height:160px; line-height:1.6; background:#0f1117; color:#e6e6e6; padding:16px; border-radius:10px; white-space:pre-wrap; }
.cursor { display:inline-block; width:8px; background:#e6e6e6; margin-left:1px; animation:blink 1s steps(2) infinite; }
@keyframes blink { 50% { opacity:0; } }
.row { display:flex; gap:8px; margin-top:12px; align-items:center; }
button { font:inherit; padding:6px 14px; border-radius:8px; border:1px solid #ccc; cursor:pointer; }
input[type=range] { vertical-align:middle; }` },
    hints: [
      "Track a single number: how many characters are revealed. Render FULL.slice(0, count).",
      "A timer in an effect (keyed on running and count) bumps count by 1 each tick; clamp at FULL.length.",
      "Pause just flips running to false; the cleanup clears the pending timeout so it resumes cleanly.",
    ],
  },
  {
    id: "countdown",
    title: "Countdown Timer",
    difficulty: "Junior",
    tags: ["Timers", "State"],
    prompt:
      "Build a countdown timer. Let the user enter a number of seconds, then Start counts down to zero (showing mm:ss), with Pause and Reset. Announce when it reaches zero.",
    starter: {
      jsx: `function App() {
  const [remaining, setRemaining] = useState(60);
  // TODO: start/pause/reset; count down to 0
  return (
    <div className="cd">
      <div className="clock">{remaining}</div>
      <div className="row"><button>Start</button><button>Pause</button><button>Reset</button></div>
    </div>
  );
}`,
      css: `.cd { font-family:system-ui; text-align:center; }
.clock { font-size:48px; font-variant-numeric:tabular-nums; margin-bottom:12px; }
.done { color:#e53935; }
.row { display:flex; gap:8px; justify-content:center; }
button { font:inherit; padding:6px 14px; border-radius:8px; border:1px solid #ccc; cursor:pointer; }
input { font:inherit; width:70px; text-align:center; padding:4px; border-radius:6px; border:1px solid #ccc; }`,
    },
    criteria: [
      { group: "Functional", text: "Start begins counting down once per second; Pause freezes it." },
      { group: "Functional", text: "The display is formatted as mm:ss." },
      { group: "Functional", text: "At zero it stops and shows a finished state." },
      { group: "Functional", text: "Reset restores the entered duration and stops the timer." },
    ],
    solution: { jsx: `function App() {
  const [input, setInput] = useState(60);
  const [remaining, setRemaining] = useState(60);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    // Stop the loop when it hits zero
    if (remaining <= 0) { setRunning(false); return; }
    // Tick down once per second while running
    const id = setTimeout(() => setRemaining((r) => r - 1), 1000);
    return () => clearTimeout(id);
  }, [running, remaining]);
  function fmt(total) {
    const m = Math.floor(total / 60);
    const s = total % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  const done = remaining <= 0;
  return (
    <div className="cd">
      <div className={'clock ' + (done ? 'done' : '')}>{done ? 'Time up!' : fmt(remaining)}</div>
      <div className="row">
        <input type="number" min="0" value={input} onChange={(e) => setInput(Number(e.target.value))} />
        <button onClick={() => { if (done) setRemaining(input); setRunning(true); }}>Start</button>
        <button onClick={() => setRunning(false)}>Pause</button>
        <button onClick={() => { setRunning(false); setRemaining(input); }}>Reset</button>
      </div>
    </div>
  );
}`, css: `.cd { font-family:system-ui; text-align:center; }
.clock { font-size:48px; font-variant-numeric:tabular-nums; margin-bottom:12px; }
.done { color:#e53935; font-size:32px; }
.row { display:flex; gap:8px; justify-content:center; align-items:center; }
button { font:inherit; padding:6px 14px; border-radius:8px; border:1px solid #ccc; cursor:pointer; }
input { font:inherit; width:70px; text-align:center; padding:4px; border-radius:6px; border:1px solid #ccc; }` },
    hints: [
      "A 1000ms timer in an effect (keyed on running and remaining) decrements once per second.",
      "Format mm:ss with Math.floor(total/60) and total%60, zero-padding each.",
      "Stop at zero by flipping running to false; Reset copies the input back into remaining.",
    ],
  },
  {
    id: "pollingbadge",
    title: "Polling Status Badge",
    difficulty: "Senior",
    tags: ["Async", "Timers"],
    prompt:
      "Build a status badge that polls a (simulated) job every interval until it reports complete, then stops polling and shows a success state. Show the attempt count and allow restarting.",
    starter: {
      jsx: `function App() {
  const [status, setStatus] = useState('idle');
  // TODO: poll a fake job until it completes, then stop
  return (
    <div className="poll">
      <span className={'badge ' + status}>{status}</span>
      <button>Start job</button>
    </div>
  );
}`,
      css: `.poll { font-family:system-ui; display:flex; gap:12px; align-items:center; }
.badge { padding:4px 12px; border-radius:999px; font-size:13px; font-weight:600; text-transform:capitalize; }
.badge.idle { background:#eceff1; color:#546e7a; }
.badge.pending { background:#fff3e0; color:#ef6c00; }
.badge.complete { background:#e8f5e9; color:#2e7d32; }
button { font:inherit; padding:6px 14px; border-radius:8px; border:1px solid #ccc; cursor:pointer; }
.tries { color:#777; font-size:12px; }`,
    },
    criteria: [
      { group: "Functional", text: "Clicking Start begins polling and shows a pending state." },
      { group: "Functional", text: "Polling repeats on an interval until the job reports complete." },
      { group: "Functional", text: "Once complete, polling stops and a success state is shown." },
      { group: "Edge cases", text: "The poll timer is cleaned up; restarting works." },
    ],
    solution: { jsx: `function App() {
  const [status, setStatus] = useState('idle');
  const [tries, setTries] = useState(0);
  const targetRef = useRef(3);
  function fakeCheck(n) {
    return new Promise((resolve) => setTimeout(() => resolve(n >= targetRef.current ? 'complete' : 'pending'), 400));
  }
  useEffect(() => {
    if (status !== 'pending') return;
    let cancelled = false;
    const id = setTimeout(() => {
      const n = tries + 1;
      setTries(n);
      fakeCheck(n).then((res) => { if (!cancelled) setStatus(res); });
    }, 500);
    return () => { cancelled = true; clearTimeout(id); };
  }, [status, tries]);
  function start() { targetRef.current = 3; setTries(0); setStatus('pending'); }
  return (
    <div className="poll">
      <span className={'badge ' + status}>{status}</span>
      <span className="tries">attempts: {tries}</span>
      <button onClick={start}>Start job</button>
    </div>
  );
}`, css: `.poll { font-family:system-ui; display:flex; gap:12px; align-items:center; }
.badge { padding:4px 12px; border-radius:999px; font-size:13px; font-weight:600; text-transform:capitalize; }
.badge.idle { background:#eceff1; color:#546e7a; }
.badge.pending { background:#fff3e0; color:#ef6c00; }
.badge.complete { background:#e8f5e9; color:#2e7d32; }
button { font:inherit; padding:6px 14px; border-radius:8px; border:1px solid #ccc; cursor:pointer; }
.tries { color:#777; font-size:12px; }` },
    hints: [
      "Drive polling from a status of idle | pending | complete.",
      "While pending, an effect schedules the next check; when it resolves complete, stop.",
      "Use a cancelled flag in the cleanup so a late resolve cannot update a restarted job.",
    ],
  },
  {
    id: "infinitescroll",
    title: "Infinite Scroll List",
    difficulty: "Senior",
    tags: ["Async", "Observers"],
    prompt:
      "Build a list that loads more items as the user scrolls near the bottom, using IntersectionObserver on a sentinel element. Show a loading row while fetching the next page.",
    starter: {
      jsx: `function App() {
  const [items, setItems] = useState(Array.from({ length: 20 }, (_, i) => i + 1));
  // TODO: observe a sentinel and append more items when it enters view
  return (
    <div className="scroller">
      {items.map((n) => <div key={n} className="item">Item {n}</div>)}
      <div className="sentinel">loading...</div>
    </div>
  );
}`,
      css: `.scroller { font-family:system-ui; height:280px; overflow:auto; border:1px solid #ddd; border-radius:10px; }
.item { padding:12px 16px; border-bottom:1px solid #f0f0f0; }
.sentinel { padding:12px 16px; color:#888; text-align:center; }`,
    },
    criteria: [
      { group: "Functional", text: "Initial items render in a scrollable container." },
      { group: "Functional", text: "Scrolling near the bottom appends the next batch of items." },
      { group: "Functional", text: "A loading indicator appears while the next batch is being fetched." },
      { group: "Edge cases", text: "The observer is set up once and disconnected on unmount." },
    ],
    solution: { jsx: `function App() {
  const [items, setItems] = useState(Array.from({ length: 20 }, (_, i) => i + 1));
  const [loading, setLoading] = useState(false);
  const sentinel = useRef(null);
  const loadingRef = useRef(false);
  function loadMore() {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    setTimeout(() => {
      setItems((prev) => prev.concat(Array.from({ length: 20 }, (_, i) => prev.length + i + 1)));
      setLoading(false);
      loadingRef.current = false;
    }, 500);
  }
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const obs = new IntersectionObserver((entries) => { if (entries[0].isIntersecting) loadMore(); }, { root: el.closest('.scroller'), rootMargin: '80px' });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return (
    <div className="scroller">
      {items.map((n) => <div key={n} className="item">Item {n}</div>)}
      <div className="sentinel" ref={sentinel}>{loading ? 'loading...' : 'scroll for more'}</div>
    </div>
  );
}`, css: `.scroller { font-family:system-ui; height:280px; overflow:auto; border:1px solid #ddd; border-radius:10px; }
.item { padding:12px 16px; border-bottom:1px solid #f0f0f0; }
.sentinel { padding:12px 16px; color:#888; text-align:center; }` },
    hints: [
      "Put a sentinel div at the end of the list and observe it with IntersectionObserver.",
      "When the sentinel intersects, append the next page; guard with a loading ref to avoid double-loads.",
      "Set the observer root to the scroll container and add rootMargin so it triggers a bit early.",
    ],
  },
  {
    id: "lazyimages",
    title: "Lazy-loaded Images",
    difficulty: "Mid",
    tags: ["Observers", "Performance"],
    prompt:
      "Render a grid of image placeholders that only swap in the real image (here, a colored block standing in for a network image) once they scroll into view, using IntersectionObserver.",
    starter: {
      jsx: `function App() {
  const cells = Array.from({ length: 24 }, (_, i) => i + 1);
  // TODO: each cell loads its 'image' only when visible
  return (
    <div className="grid">
      {cells.map((n) => <div key={n} className="cell">{n}</div>)}
    </div>
  );
}`,
      css: `.grid { font-family:system-ui; height:300px; overflow:auto; display:grid; grid-template-columns:repeat(3,1fr); gap:8px; padding:8px; border:1px solid #ddd; border-radius:10px; }
.cell { height:90px; display:grid; place-items:center; border-radius:8px; background:#eee; color:#999; }
.cell.loaded { color:#fff; }`,
    },
    criteria: [
      { group: "Functional", text: "Cells start as placeholders (not loaded)." },
      { group: "Functional", text: "A cell loads its image only when scrolled into view." },
      { group: "Functional", text: "Once loaded, a cell stays loaded (it is not reset when scrolled away)." },
      { group: "Edge cases", text: "Observers are cleaned up; works for cells already in view on mount." },
    ],
    solution: { jsx: `function Cell({ n }) {
  const ref = useRef(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (loaded) return;
    const el = ref.current;
    const obs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) { setLoaded(true); obs.disconnect(); }
    }, { rootMargin: '40px' });
    obs.observe(el);
    return () => obs.disconnect();
  }, [loaded]);
  const hue = (n * 37) % 360;
  return (
    <div ref={ref} className={'cell ' + (loaded ? 'loaded' : '')} style={loaded ? { background: 'hsl(' + hue + ',60%,55%)' } : undefined}>
      {loaded ? 'img ' + n : '...'}
    </div>
  );
}
function App() {
  const cells = Array.from({ length: 24 }, (_, i) => i + 1);
  return (
    <div className="grid">
      {cells.map((n) => <Cell key={n} n={n} />)}
    </div>
  );
}`, css: `.grid { font-family:system-ui; height:300px; overflow:auto; display:grid; grid-template-columns:repeat(3,1fr); gap:8px; padding:8px; border:1px solid #ddd; border-radius:10px; }
.cell { height:90px; display:grid; place-items:center; border-radius:8px; background:#eee; color:#999; transition:background .3s; }
.cell.loaded { color:#fff; }` },
    hints: [
      "Make each cell its own component that owns a loaded flag and a ref.",
      "Observe the cell; on first intersection, set loaded and disconnect so it never reverts.",
      "rootMargin lets images start loading slightly before they are visible.",
    ],
  },
  {
    id: "tagsinput",
    title: "Tags / Chips Input",
    difficulty: "Mid",
    tags: ["Forms", "Keyboard"],
    prompt:
      "Build a tags input. Typing a value and pressing Enter (or comma) adds a chip; Backspace on an empty field removes the last chip; each chip has an x to remove it. Prevent duplicate and empty tags.",
    starter: {
      jsx: `function App() {
  const [tags, setTags] = useState(['react', 'css']);
  const [text, setText] = useState('');
  // TODO: add on Enter/comma, remove last on Backspace, x to remove
  return (
    <div className="tags">
      {tags.map((t) => <span key={t} className="chip">{t}<button className="x">x</button></span>)}
      <input className="tin" value={text} placeholder="add a tag" />
    </div>
  );
}`,
      css: `.tags { font-family:system-ui; display:flex; flex-wrap:wrap; gap:6px; padding:8px; border:1px solid #ccc; border-radius:10px; max-width:420px; }
.chip { display:inline-flex; align-items:center; gap:6px; background:#e3f2fd; color:#1565c0; padding:4px 8px; border-radius:999px; font-size:13px; }
.chip .x { border:none; background:none; cursor:pointer; color:#1565c0; font-size:14px; line-height:1; }
.tin { flex:1; min-width:100px; border:none; outline:none; font:inherit; padding:4px; }`,
    },
    criteria: [
      { group: "Functional", text: "Enter or comma adds the typed value as a chip and clears the input." },
      { group: "Functional", text: "Clicking a chip's x removes that chip." },
      { group: "Functional", text: "Backspace on an empty input removes the last chip." },
      { group: "Edge cases", text: "Empty and duplicate tags are rejected." },
    ],
    solution: { jsx: `function App() {
  const [tags, setTags] = useState(['react', 'css']);
  const [text, setText] = useState('');
  function addTag(raw) {
    const t = raw.trim();
    if (!t) return;
    // Ignore duplicate tags
    if (tags.includes(t)) { setText(''); return; }
    setTags((prev) => prev.concat(t));
    setText('');
  }
  function onKeyDown(e) {
    // Enter or comma commits the current text as a tag
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag(text); }
    // Backspace on an empty field removes the last chip
    else if (e.key === 'Backspace' && text === '' && tags.length) { setTags((prev) => prev.slice(0, -1)); }
  }
  function remove(t) { setTags((prev) => prev.filter((x) => x !== t)); }
  return (
    <div className="tags">
      {tags.map((t) => (
        <span key={t} className="chip">{t}<button className="x" onClick={() => remove(t)} aria-label={'Remove ' + t}>x</button></span>
      ))}
      <input className="tin" value={text} placeholder="add a tag" onChange={(e) => setText(e.target.value)} onKeyDown={onKeyDown} />
    </div>
  );
}`, css: `.tags { font-family:system-ui; display:flex; flex-wrap:wrap; gap:6px; padding:8px; border:1px solid #ccc; border-radius:10px; max-width:420px; }
.chip { display:inline-flex; align-items:center; gap:6px; background:#e3f2fd; color:#1565c0; padding:4px 8px; border-radius:999px; font-size:13px; }
.chip .x { border:none; background:none; cursor:pointer; color:#1565c0; font-size:14px; line-height:1; }
.tin { flex:1; min-width:100px; border:none; outline:none; font:inherit; padding:4px; }` },
    hints: [
      "Keep tags as an array and the in-progress text separately.",
      "On keydown: Enter/comma commits (trim, reject empty/dupes); Backspace on empty text pops the last tag.",
      "Render each chip with an x button that filters it out.",
    ],
  },
  {
    id: "rangeslider",
    title: "Dual Range Slider",
    difficulty: "Senior",
    tags: ["Forms", "State"],
    prompt:
      "Build a min-max range slider with two handles over a 0-100 track. The handles must not cross (min stays below max), and the selected range and values are shown.",
    starter: {
      jsx: `function App() {
  const [min, setMin] = useState(20);
  const [max, setMax] = useState(70);
  // TODO: two sliders that cannot cross; show the selected range
  return (
    <div className="rs">
      <div className="track"><div className="fill" /></div>
      <input type="range" min="0" max="100" value={min} />
      <input type="range" min="0" max="100" value={max} />
      <div className="vals">{min} - {max}</div>
    </div>
  );
}`,
      css: `.rs { font-family:system-ui; width:320px; position:relative; }
.track { height:6px; background:#e0e0e0; border-radius:3px; position:relative; margin:18px 0; }
.fill { position:absolute; height:100%; background:#4a90e2; border-radius:3px; }
input[type=range] { width:100%; }
.vals { font-variant-numeric:tabular-nums; }`,
    },
    criteria: [
      { group: "Functional", text: "Two handles control the lower and upper bound of a range." },
      { group: "Functional", text: "The handles cannot cross; min always stays at or below max." },
      { group: "Functional", text: "The filled portion of the track reflects the selected range." },
      { group: "Functional", text: "The numeric min and max values are displayed and update live." },
    ],
    solution: { jsx: `function App() {
  const [min, setMin] = useState(20);
  const [max, setMax] = useState(70);
  // Clamp the min thumb so it can't cross the max
  function onMin(v) { setMin(Math.min(Number(v), max)); }
  // Clamp the max thumb so it can't cross the min
  function onMax(v) { setMax(Math.max(Number(v), min)); }
  return (
    <div className="rs">
      <div className="track"><div className="fill" style={{ left: min + '%', width: (max - min) + '%' }} /></div>
      <input type="range" min="0" max="100" value={min} onChange={(e) => onMin(e.target.value)} aria-label="Minimum" />
      <input type="range" min="0" max="100" value={max} onChange={(e) => onMax(e.target.value)} aria-label="Maximum" />
      <div className="vals">{min} - {max}</div>
    </div>
  );
}`, css: `.rs { font-family:system-ui; width:320px; position:relative; }
.track { height:6px; background:#e0e0e0; border-radius:3px; position:relative; margin:18px 0; }
.fill { position:absolute; height:100%; background:#4a90e2; border-radius:3px; }
input[type=range] { width:100%; }
.vals { font-variant-numeric:tabular-nums; }` },
    hints: [
      "Clamp on change: the min handle can rise only up to max, the max handle only down to min.",
      "Position the fill with left = min% and width = (max - min)%.",
      "Two stacked range inputs both 0-100 is the simplest cross-browser approach.",
    ],
  },
  {
    id: "inlineedit",
    title: "Click-to-edit Cell",
    difficulty: "Mid",
    tags: ["Forms", "State"],
    prompt:
      "Build an editable text field: it shows as plain text, becomes an input on click, commits on Enter or blur, and cancels (reverts) on Escape.",
    starter: {
      jsx: `function App() {
  const [value, setValue] = useState('Click me to edit');
  const [editing, setEditing] = useState(false);
  // TODO: edit on click; Enter/blur commits; Escape cancels
  return (
    <div className="ie">
      {editing ? <input defaultValue={value} /> : <span className="label">{value}</span>}
    </div>
  );
}`,
      css: `.ie { font-family:system-ui; }
.label { display:inline-block; padding:6px 10px; border-radius:6px; cursor:text; border:1px solid transparent; }
.label:hover { border-color:#ddd; background:#fafafa; }
input { font:inherit; padding:6px 10px; border-radius:6px; border:1px solid #4a90e2; outline:none; }`,
    },
    criteria: [
      { group: "Functional", text: "Clicking the text turns it into an input focused for editing." },
      { group: "Functional", text: "Enter or blur commits the new value." },
      { group: "Functional", text: "Escape cancels and reverts to the previous value." },
      { group: "Accessibility", text: "The input is auto-focused when editing begins." },
    ],
    solution: { jsx: `function App() {
  const [value, setValue] = useState('Click me to edit');
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef(null);
  useEffect(() => { if (editing && inputRef.current) inputRef.current.select(); }, [editing]);
  function begin() { setDraft(value); setEditing(true); }
  // Save the draft back into the value
  function commit() { setValue(draft); setEditing(false); }
  function cancel() { setEditing(false); }
  function onKeyDown(e) {
    // Enter saves, Escape discards
    if (e.key === 'Enter') commit();
    else if (e.key === 'Escape') cancel();
  }
  return (
    <div className="ie">
      {editing ? (
        <input ref={inputRef} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={onKeyDown} onBlur={commit} autoFocus />
      ) : (
        <span className="label" tabIndex={0} onClick={begin} onKeyDown={(e) => { if (e.key === 'Enter') begin(); }}>{value}</span>
      )}
    </div>
  );
}`, css: `.ie { font-family:system-ui; }
.label { display:inline-block; padding:6px 10px; border-radius:6px; cursor:text; border:1px solid transparent; }
.label:hover { border-color:#ddd; background:#fafafa; }
input { font:inherit; padding:6px 10px; border-radius:6px; border:1px solid #4a90e2; outline:none; }` },
    hints: [
      "Keep a committed value and a separate draft used only while editing.",
      "Begin editing copies value into draft; commit writes draft back; cancel just exits.",
      "Focus/select the input in an effect when editing turns true.",
    ],
  },
  {
    id: "formvalidation",
    title: "Form Validation",
    difficulty: "Mid",
    tags: ["Forms", "A11y"],
    prompt:
      "Build a signup form with name (required), email (valid format), and password (min 8 chars). Show inline errors after a field is touched or on submit, and disable submit until valid.",
    starter: {
      jsx: `function App() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  // TODO: validate fields; show errors; disable submit until valid
  return (
    <form className="fv" onSubmit={(e) => e.preventDefault()}>
      <label>Name<input name="name" /></label>
      <label>Email<input name="email" /></label>
      <label>Password<input name="password" type="password" /></label>
      <button>Sign up</button>
    </form>
  );
}`,
      css: `.fv { font-family:system-ui; display:flex; flex-direction:column; gap:12px; max-width:300px; }
.fv label { display:flex; flex-direction:column; gap:4px; font-size:14px; }
.fv input { font:inherit; padding:8px; border-radius:8px; border:1px solid #ccc; }
.fv input.bad { border-color:#e53935; }
.err { color:#e53935; font-size:12px; }
.fv button { font:inherit; padding:8px; border-radius:8px; border:none; background:#4a90e2; color:#fff; cursor:pointer; }
.fv button:disabled { opacity:.5; cursor:not-allowed; }`,
    },
    criteria: [
      { group: "Functional", text: "Name is required; email must be a valid format; password must be at least 8 characters." },
      { group: "Functional", text: "Errors appear inline once a field is touched or on submit attempt." },
      { group: "Functional", text: "The submit button is disabled until the whole form is valid." },
      { group: "Accessibility", text: "Invalid fields are visually marked and associated with their error text." },
    ],
    solution: { jsx: `function App() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  function isEmail(s) {
    const at = s.indexOf('@');
    if (at < 1) return false;
    const dot = s.indexOf('.', at);
    return dot > at + 1 && dot < s.length - 1 && s.indexOf(' ') === -1;
  }
  function validate(f) {
    const e = {};
    if (!f.name.trim()) e.name = 'Name is required.';
    if (!isEmail(f.email)) e.email = 'Enter a valid email.';
    if (f.password.length < 8) e.password = 'At least 8 characters.';
    return e;
  }
  const errors = validate(form);
  const valid = Object.keys(errors).length === 0;
  function show(field) { return (touched[field] || submitted) && errors[field]; }
  function set(field, v) { setForm((p) => Object.assign({}, p, { [field]: v })); }
  function blur(field) { setTouched((t) => Object.assign({}, t, { [field]: true })); }
  function submit(e) { e.preventDefault(); setSubmitted(true); }
  const fields = [['name', 'Name', 'text'], ['email', 'Email', 'text'], ['password', 'Password', 'password']];
  return (
    <form className="fv" onSubmit={submit}>
      {fields.map(([key, label, type]) => (
        <label key={key}>{label}
          <input type={type} value={form[key]} className={show(key) ? 'bad' : ''} aria-invalid={!!show(key)} aria-describedby={show(key) ? key + '-err' : undefined} onChange={(e) => set(key, e.target.value)} onBlur={() => blur(key)} />
          {show(key) && <span className="err" id={key + '-err'}>{errors[key]}</span>}
        </label>
      ))}
      <button disabled={!valid}>Sign up</button>
    </form>
  );
}`, css: `.fv { font-family:system-ui; display:flex; flex-direction:column; gap:12px; max-width:300px; }
.fv label { display:flex; flex-direction:column; gap:4px; font-size:14px; }
.fv input { font:inherit; padding:8px; border-radius:8px; border:1px solid #ccc; }
.fv input.bad { border-color:#e53935; }
.err { color:#e53935; font-size:12px; }
.fv button { font:inherit; padding:8px; border-radius:8px; border:none; background:#4a90e2; color:#fff; cursor:pointer; }
.fv button:disabled { opacity:.5; cursor:not-allowed; }` },
    hints: [
      "Make validation a pure function of the form values that returns an errors object.",
      "Only surface an error once a field is touched (onBlur) or the user has attempted submit.",
      "Disable submit when the errors object is non-empty; wire aria-invalid and aria-describedby.",
    ],
  },
  {
    id: "colorpicker",
    title: "Color Picker",
    difficulty: "Mid",
    tags: ["Forms", "State"],
    prompt:
      "Build a simple color picker: a palette of swatches plus a live preview and the selected hex value. Selecting a swatch updates the preview and value; allow typing a hex too.",
    starter: {
      jsx: `function App() {
  const swatches = ['#e53935', '#8e24aa', '#3949ab', '#039be5', '#00897b', '#43a047', '#fdd835', '#fb8c00'];
  const [color, setColor] = useState('#3949ab');
  // TODO: choose a swatch or type a hex; show preview
  return (
    <div className="cp">
      <div className="preview" style={{ background: color }} />
      <div className="swatches">{swatches.map((c) => <button key={c} className="sw" style={{ background: c }} />)}</div>
      <input value={color} />
    </div>
  );
}`,
      css: `.cp { font-family:system-ui; width:260px; }
.preview { height:80px; border-radius:10px; border:1px solid #ddd; margin-bottom:12px; }
.swatches { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:12px; }
.sw { width:30px; height:30px; border-radius:50%; border:2px solid transparent; cursor:pointer; }
.sw.sel { border-color:#111; }
input { font:inherit; font-family:ui-monospace,monospace; width:100%; padding:6px 10px; border-radius:8px; border:1px solid #ccc; text-transform:uppercase; }`,
    },
    criteria: [
      { group: "Functional", text: "Clicking a swatch sets the preview and the hex value." },
      { group: "Functional", text: "The currently selected swatch is visually marked." },
      { group: "Functional", text: "Typing a hex value updates the preview live." },
      { group: "Edge cases", text: "Only valid-looking hex values change the preview." },
    ],
    solution: { jsx: `function App() {
  const swatches = ['#e53935', '#8e24aa', '#3949ab', '#039be5', '#00897b', '#43a047', '#fdd835', '#fb8c00'];
  const [color, setColor] = useState('#3949ab');
  const valid = /^#[0-9a-fA-F]{6}$/.test(color);
  return (
    <div className="cp">
      <div className="preview" style={{ background: valid ? color : '#fff' }} />
      <div className="swatches">
        {swatches.map((c) => (
          <button key={c} className={'sw ' + (c.toLowerCase() === color.toLowerCase() ? 'sel' : '')} style={{ background: c }} onClick={() => setColor(c)} aria-label={c} />
        ))}
      </div>
      <input value={color} onChange={(e) => setColor(e.target.value)} aria-label="Hex value" />
    </div>
  );
}`, css: `.cp { font-family:system-ui; width:260px; }
.preview { height:80px; border-radius:10px; border:1px solid #ddd; margin-bottom:12px; }
.swatches { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:12px; }
.sw { width:30px; height:30px; border-radius:50%; border:2px solid transparent; cursor:pointer; }
.sw.sel { border-color:#111; }
input { font:inherit; font-family:ui-monospace,monospace; width:100%; padding:6px 10px; border-radius:8px; border:1px solid #ccc; text-transform:uppercase; }` },
    hints: [
      "Store the selected color as a hex string; the swatch list is static data.",
      "Validate the hex with a regex before applying it to the preview background.",
      "Mark the selected swatch by comparing lowercase hex strings.",
    ],
  },
  {
    id: "memorygame",
    title: "Memory / Matching Game",
    difficulty: "Senior",
    tags: ["Game", "State", "Timers"],
    prompt:
      "Build a memory game: a grid of face-down cards hiding pairs of emoji. Flip two cards; if they match they stay revealed, otherwise they flip back after a short delay. Track moves and detect when all pairs are found.",
    starter: {
      jsx: `function App() {
  const symbols = ['A', 'B', 'C', 'D'];
  const [cards, setCards] = useState([]);
  // TODO: shuffle pairs, flip logic, match detection, move counter
  return <div className="mem">setup the board</div>;
}`,
      css: `.mem { font-family:system-ui; text-align:center; }
.board { display:grid; grid-template-columns:repeat(4,60px); gap:8px; justify-content:center; margin:12px 0; }
.card { height:60px; border-radius:8px; border:none; font-size:24px; cursor:pointer; background:#5c6bc0; color:#5c6bc0; }
.card.up { background:#fff; border:2px solid #5c6bc0; color:#222; }
.card.matched { background:#e8f5e9; border:2px solid #43a047; color:#222; cursor:default; }
.hud { color:#555; }`,
    },
    criteria: [
      { group: "Functional", text: "Cards start face down; clicking flips a card face up." },
      { group: "Functional", text: "Two matching cards stay up; two non-matching cards flip back after a delay." },
      { group: "Functional", text: "A move counter increments per pair attempt, and a win is detected when all pairs match." },
      { group: "Edge cases", text: "Clicking a third card while two are being compared is ignored; already-matched cards are not clickable." },
    ],
    solution: { jsx: `function makeDeck(symbols) {
  const pairs = symbols.concat(symbols);
  for (let i = pairs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = pairs[i]; pairs[i] = pairs[j]; pairs[j] = tmp;
  }
  return pairs.map((sym, i) => ({ id: i, sym: sym, up: false, matched: false }));
}
function App() {
  const symbols = ['A', 'B', 'C', 'D'];
  const [cards, setCards] = useState(() => makeDeck(symbols));
  const [picked, setPicked] = useState([]);
  const [moves, setMoves] = useState(0);
  const [lock, setLock] = useState(false);
  const won = cards.length > 0 && cards.every((c) => c.matched);
  function flip(idx) {
    if (lock) return;
    if (cards[idx].up || cards[idx].matched) return;
    const next = cards.map((c, i) => (i === idx ? Object.assign({}, c, { up: true }) : c));
    const nowPicked = picked.concat(idx);
    setCards(next);
    setPicked(nowPicked);
    if (nowPicked.length === 2) {
      setMoves((m) => m + 1);
      setLock(true);
      const [a, b] = nowPicked;
      if (next[a].sym === next[b].sym) {
        setTimeout(() => {
          setCards((cur) => cur.map((c, i) => (i === a || i === b ? Object.assign({}, c, { matched: true }) : c)));
          setPicked([]); setLock(false);
        }, 350);
      } else {
        setTimeout(() => {
          setCards((cur) => cur.map((c, i) => (i === a || i === b ? Object.assign({}, c, { up: false }) : c)));
          setPicked([]); setLock(false);
        }, 700);
      }
    }
  }
  function reset() { setCards(makeDeck(symbols)); setPicked([]); setMoves(0); setLock(false); }
  return (
    <div className="mem">
      <div className="hud">Moves: {moves} {won ? '- You won!' : ''}</div>
      <div className="board">
        {cards.map((c, i) => (
          <button key={c.id} className={'card ' + (c.matched ? 'matched' : c.up ? 'up' : '')} onClick={() => flip(i)}>{(c.up || c.matched) ? c.sym : '?'}</button>
        ))}
      </div>
      <button onClick={reset}>Reset</button>
    </div>
  );
}`, css: `.mem { font-family:system-ui; text-align:center; }
.board { display:grid; grid-template-columns:repeat(4,60px); gap:8px; justify-content:center; margin:12px 0; }
.card { height:60px; border-radius:8px; border:none; font-size:24px; cursor:pointer; background:#5c6bc0; color:#fff; }
.card.up { background:#fff; border:2px solid #5c6bc0; color:#222; }
.card.matched { background:#e8f5e9; border:2px solid #43a047; color:#222; cursor:default; }
.hud { color:#555; margin-bottom:6px; }
button { font:inherit; padding:6px 14px; border-radius:8px; border:1px solid #ccc; cursor:pointer; }` },
    hints: [
      "Build a shuffled deck of paired symbols; each card has up and matched flags.",
      "Track the indices picked this turn; on the second pick, compare and either mark matched or flip back after a timeout.",
      "Lock input while the two cards are being compared so a third click is ignored.",
    ],
  },
  {
    id: "connectfour",
    title: "Connect Four",
    difficulty: "Senior",
    tags: ["Game", "State"],
    prompt:
      "Build Connect Four on a 7-column x 6-row board. Clicking a column drops the current player's disc to the lowest empty slot. Detect four-in-a-row horizontally, vertically, or diagonally, alternate players, and allow reset.",
    starter: {
      jsx: `function App() {
  const COLS = 7, ROWS = 6;
  const [board, setBoard] = useState(Array(ROWS * COLS).fill(null));
  const [red, setRed] = useState(true);
  // TODO: drop disc into column, detect 4-in-a-row
  return <div className="c4">build the grid</div>;
}`,
      css: `.c4 { font-family:system-ui; text-align:center; }
.status { margin-bottom:8px; font-weight:600; }
.grid { display:grid; grid-template-columns:repeat(7,44px); gap:4px; justify-content:center; background:#1565c0; padding:6px; border-radius:10px; }
.slot { width:44px; height:44px; border-radius:50%; background:#fff; border:none; cursor:pointer; }
.slot.R { background:#e53935; }
.slot.Y { background:#fdd835; }
button.reset { margin-top:10px; font:inherit; padding:6px 14px; border-radius:8px; border:1px solid #ccc; cursor:pointer; }`,
    },
    criteria: [
      { group: "Functional", text: "Clicking a column drops a disc to the lowest empty cell of that column." },
      { group: "Functional", text: "Players alternate (red / yellow)." },
      { group: "Functional", text: "Four in a row horizontally, vertically, or diagonally is detected and announced." },
      { group: "Edge cases", text: "Full columns reject further drops; play stops after a win; reset clears the board." },
    ],
    solution: { jsx: `function App() {
  const COLS = 7, ROWS = 6;
  const [board, setBoard] = useState(Array(ROWS * COLS).fill(null));
  const [red, setRed] = useState(true);
  const at = (r, c) => board[r * COLS + c];
  function checkWin(b, mark) {
    const get = (r, c) => (r >= 0 && r < ROWS && c >= 0 && c < COLS ? b[r * COLS + c] : null);
    const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      if (get(r, c) !== mark) continue;
      for (const [dr, dc] of dirs) {
        let k = 1;
        while (k < 4 && get(r + dr * k, c + dc * k) === mark) k++;
        if (k === 4) return true;
      }
    }
    return false;
  }
  const winner = checkWin(board, 'R') ? 'Red' : checkWin(board, 'Y') ? 'Yellow' : null;
  function drop(c) {
    if (winner) return;
    for (let r = ROWS - 1; r >= 0; r--) {
      if (!at(r, c)) {
        const next = board.slice();
        next[r * COLS + c] = red ? 'R' : 'Y';
        setBoard(next);
        setRed((v) => !v);
        return;
      }
    }
  }
  function reset() { setBoard(Array(ROWS * COLS).fill(null)); setRed(true); }
  const status = winner ? (winner + ' wins!') : ('Turn: ' + (red ? 'Red' : 'Yellow'));
  return (
    <div className="c4">
      <div className="status">{status}</div>
      <div className="grid">
        {board.map((cell, i) => (
          <button key={i} className={'slot ' + (cell || '')} onClick={() => drop(i % COLS)} aria-label={'column ' + (i % COLS + 1)} />
        ))}
      </div>
      <button className="reset" onClick={reset}>Reset</button>
    </div>
  );
}`, css: `.c4 { font-family:system-ui; text-align:center; }
.status { margin-bottom:8px; font-weight:600; }
.grid { display:grid; grid-template-columns:repeat(7,44px); gap:4px; justify-content:center; background:#1565c0; padding:6px; border-radius:10px; }
.slot { width:44px; height:44px; border-radius:50%; background:#fff; border:none; cursor:pointer; }
.slot.R { background:#e53935; }
.slot.Y { background:#fdd835; }
button.reset { margin-top:10px; font:inherit; padding:6px 14px; border-radius:8px; border:1px solid #ccc; cursor:pointer; }` },
    hints: [
      "Store the board as a flat ROWS*COLS array; dropping scans a column bottom-up for the first empty cell.",
      "Win check: from each cell matching the mark, extend in 4 directions (horizontal, vertical, two diagonals) counting consecutive marks.",
      "Clicking any cell maps to its column via index % COLS.",
    ],
  },
  {
    id: "whackamole",
    title: "Whack-a-Mole",
    difficulty: "Mid",
    tags: ["Game", "Timers", "State"],
    prompt:
      "Build whack-a-mole: a 3x3 grid where a mole pops up in a random hole at intervals. Clicking the mole scores a point and moves it. Run for a fixed time, then show the final score with a restart.",
    starter: {
      jsx: `function App() {
  const [mole, setMole] = useState(0);
  const [score, setScore] = useState(0);
  // TODO: move mole on a timer, score on hit, run for N seconds
  return <div className="wm">build it</div>;
}`,
      css: `.wm { font-family:system-ui; text-align:center; }
.hud { margin-bottom:8px; }
.grid { display:grid; grid-template-columns:repeat(3,70px); gap:8px; justify-content:center; }
.hole { width:70px; height:70px; border-radius:50%; background:#8d6e63; border:none; cursor:pointer; font-size:28px; }
.hole.mole { background:#43a047; }
button.again { margin-top:10px; font:inherit; padding:6px 14px; border-radius:8px; border:1px solid #ccc; cursor:pointer; }`,
    },
    criteria: [
      { group: "Functional", text: "A mole appears in a random hole and relocates on an interval." },
      { group: "Functional", text: "Clicking the mole increases the score and moves it immediately." },
      { group: "Functional", text: "The game runs for a fixed duration then ends and shows the final score." },
      { group: "Edge cases", text: "Clicking an empty hole does not score; timers are cleaned up; restart works." },
    ],
    solution: { jsx: `function App() {
  const [mole, setMole] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const move = setInterval(() => setMole(Math.floor(Math.random() * 9)), 800);
    return () => clearInterval(move);
  }, [playing]);
  useEffect(() => {
    if (!playing) return;
    if (timeLeft <= 0) { setPlaying(false); return; }
    const id = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [playing, timeLeft]);
  function start() { setScore(0); setTimeLeft(15); setPlaying(true); }
  function whack(i) {
    if (!playing) return;
    if (i === mole) { setScore((s) => s + 1); setMole(Math.floor(Math.random() * 9)); }
  }
  return (
    <div className="wm">
      <div className="hud">Score: {score} - Time: {timeLeft}s</div>
      <div className="grid">
        {Array.from({ length: 9 }, (_, i) => (
          <button key={i} className={'hole ' + (playing && i === mole ? 'mole' : '')} onClick={() => whack(i)}>{playing && i === mole ? 'M' : ''}</button>
        ))}
      </div>
      {!playing && <button className="again" onClick={start}>{timeLeft <= 0 ? 'Play again' : 'Start'}</button>}
    </div>
  );
}`, css: `.wm { font-family:system-ui; text-align:center; }
.hud { margin-bottom:8px; }
.grid { display:grid; grid-template-columns:repeat(3,70px); gap:8px; justify-content:center; }
.hole { width:70px; height:70px; border-radius:50%; background:#8d6e63; border:none; cursor:pointer; font-size:28px; color:#fff; }
.hole.mole { background:#43a047; }
button.again { margin-top:10px; font:inherit; padding:6px 14px; border-radius:8px; border:1px solid #ccc; cursor:pointer; }` },
    hints: [
      "One interval relocates the mole to a random hole; a separate 1s timer counts the clock down.",
      "Scoring only happens when the clicked hole equals the mole index.",
      "Stop both timers when time hits zero by gating the effects on a playing flag.",
    ],
  },
  {
    id: "snake",
    title: "Snake",
    difficulty: "Senior",
    tags: ["Game", "Timers", "Keyboard"],
    prompt:
      "Build the classic Snake game on a grid. Arrow keys steer; the snake moves on an interval, grows when it eats food, and the game ends if it hits a wall or itself. Show the score and allow restart.",
    starter: {
      jsx: `function App() {
  const SIZE = 12;
  const [snake, setSnake] = useState([{ x: 5, y: 5 }]);
  // TODO: move on interval, steer with arrows, eat food, detect collisions
  return <div className="snake">build it</div>;
}`,
      css: `.snake { font-family:system-ui; text-align:center; }
.hud { margin-bottom:8px; }
.board { display:grid; gap:1px; justify-content:center; background:#cfd8dc; padding:2px; border-radius:6px; width:max-content; margin:0 auto; }
.cell { width:18px; height:18px; background:#eceff1; }
.cell.snake { background:#2e7d32; }
.cell.food { background:#e53935; }
button { margin-top:10px; font:inherit; padding:6px 14px; border-radius:8px; border:1px solid #ccc; cursor:pointer; }`,
    },
    criteria: [
      { group: "Functional", text: "Arrow keys change direction; the snake advances automatically on a timer." },
      { group: "Functional", text: "Eating food grows the snake and increases the score; new food appears." },
      { group: "Functional", text: "Hitting a wall or itself ends the game." },
      { group: "Edge cases", text: "The snake cannot reverse directly into itself; timer is cleaned up; restart works." },
    ],
    solution: { jsx: `function App() {
  const SIZE = 12;
  const [snake, setSnake] = useState([{ x: 5, y: 5 }]);
  const [dir, setDir] = useState({ x: 1, y: 0 });
  const [food, setFood] = useState({ x: 8, y: 5 });
  const [over, setOver] = useState(false);
  const dirRef = useRef(dir);
  dirRef.current = dir;
  useEffect(() => {
    function onKey(e) {
      const map = { ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 }, ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 } };
      const nd = map[e.key];
      if (!nd) return;
      const cur = dirRef.current;
      if (nd.x === -cur.x && nd.y === -cur.y) return;
      setDir(nd);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => {
    if (over) return;
    const id = setInterval(() => {
      setSnake((prev) => {
        const d = dirRef.current;
        const head = { x: prev[0].x + d.x, y: prev[0].y + d.y };
        if (head.x < 0 || head.y < 0 || head.x >= SIZE || head.y >= SIZE || prev.some((s) => s.x === head.x && s.y === head.y)) {
          setOver(true);
          return prev;
        }
        const eaten = head.x === food.x && head.y === food.y;
        const body = eaten ? prev : prev.slice(0, -1);
        if (eaten) {
          let nf;
          do { nf = { x: Math.floor(Math.random() * SIZE), y: Math.floor(Math.random() * SIZE) }; } while ([head].concat(body).some((s) => s.x === nf.x && s.y === nf.y));
          setFood(nf);
        }
        return [head].concat(body);
      });
    }, 180);
    return () => clearInterval(id);
  }, [over, food]);
  function restart() { setSnake([{ x: 5, y: 5 }]); setDir({ x: 1, y: 0 }); setFood({ x: 8, y: 5 }); setOver(false); }
  const cells = [];
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const isSnake = snake.some((s) => s.x === x && s.y === y);
    const isFood = food.x === x && food.y === y;
    cells.push(<div key={x + '-' + y} className={'cell ' + (isSnake ? 'snake' : isFood ? 'food' : '')} />);
  }
  return (
    <div className="snake">
      <div className="hud">Score: {snake.length - 1} {over ? '- Game over' : ''}</div>
      <div className="board" style={{ gridTemplateColumns: 'repeat(' + SIZE + ', 18px)' }}>{cells}</div>
      <button onClick={restart}>Restart</button>
      <div style={{ marginTop: 6, fontSize: 12, color: '#777' }}>Use arrow keys (click the board first)</div>
    </div>
  );
}`, css: `.snake { font-family:system-ui; text-align:center; }
.hud { margin-bottom:8px; }
.board { display:grid; gap:1px; justify-content:center; background:#cfd8dc; padding:2px; border-radius:6px; width:max-content; margin:0 auto; }
.cell { width:18px; height:18px; background:#eceff1; }
.cell.snake { background:#2e7d32; }
.cell.food { background:#e53935; }
button { margin-top:10px; font:inherit; padding:6px 14px; border-radius:8px; border:1px solid #ccc; cursor:pointer; }` },
    hints: [
      "Keep the snake as an array of cells; each tick adds a new head and drops the tail (unless food was eaten).",
      "Store direction in a ref so the interval always reads the latest without resubscribing.",
      "Game over when the head leaves the grid or overlaps the body; block 180-degree reversals.",
    ],
  },
  {
    id: "holygrail",
    title: "Holy Grail Layout",
    difficulty: "Junior",
    tags: ["CSS", "Layout"],
    prompt:
      "Build the classic Holy Grail layout: a full-height page with a header, a footer, and a middle row of three columns (fixed-width left nav, fluid center content, fixed-width right sidebar). Use flexbox or grid.",
    starter: {
      jsx: `function App() {
  // TODO: header / [nav | content | aside] / footer, full height
  return (
    <div className="hg">
      <header>Header</header>
      <div className="mid">
        <nav>Nav</nav>
        <main>Content</main>
        <aside>Sidebar</aside>
      </div>
      <footer>Footer</footer>
    </div>
  );
}`,
      css: `.hg { font-family:system-ui; }
header, footer { background:#37474f; color:#fff; padding:14px; text-align:center; }
.mid { display:flex; }
nav, aside { background:#eceff1; padding:14px; }
main { flex:1; padding:14px; }`,
    },
    criteria: [
      { group: "Functional", text: "Header sits on top and footer at the bottom, spanning full width." },
      { group: "Functional", text: "The middle row has three columns: left nav, center content, right sidebar." },
      { group: "Functional", text: "Left and right columns are fixed width; the center flexes to fill remaining space." },
      { group: "Polish", text: "The layout fills the available height with the footer pinned below the content." },
    ],
    solution: { jsx: `function App() {
  return (
    <div className="hg">
      <header>Header</header>
      <div className="mid">
        <nav>Nav</nav>
        <main>Main content area grows to fill the available horizontal and vertical space.</main>
        <aside>Sidebar</aside>
      </div>
      <footer>Footer</footer>
    </div>
  );
}`, css: `.hg { font-family:system-ui; min-height:340px; display:flex; flex-direction:column; border:1px solid #ddd; border-radius:8px; overflow:hidden; }
header, footer { background:#37474f; color:#fff; padding:14px; text-align:center; }
.mid { display:flex; flex:1; }
nav { background:#eceff1; padding:14px; width:120px; flex:0 0 120px; }
aside { background:#eceff1; padding:14px; width:140px; flex:0 0 140px; }
main { flex:1; padding:14px; }` },
    hints: [
      "Make the outer container a vertical flex column at full height so the footer stays at the bottom.",
      "The middle row is a horizontal flex container with flex:1.",
      "Give nav and aside a fixed flex-basis (flex:0 0 Npx) and let main use flex:1.",
    ],
  },
  {
    id: "masonry",
    title: "Masonry Grid",
    difficulty: "Mid",
    tags: ["CSS", "Layout"],
    prompt:
      "Build a Pinterest-style masonry grid: variable-height cards packed into a fixed number of columns with no large vertical gaps. (CSS columns is a clean approach.)",
    starter: {
      jsx: `function App() {
  const cards = Array.from({ length: 12 }, (_, i) => ({ id: i + 1, h: 60 + ((i * 37) % 120) }));
  // TODO: lay these out in a masonry grid
  return (
    <div className="masonry">
      {cards.map((c) => <div key={c.id} className="card" style={{ height: c.h }}>{c.id}</div>)}
    </div>
  );
}`,
      css: `.masonry { font-family:system-ui; }
.card { background:#90caf9; border-radius:8px; margin-bottom:10px; display:grid; place-items:center; color:#0d47a1; font-weight:600; }`,
    },
    criteria: [
      { group: "Functional", text: "Cards of varying heights are arranged into multiple columns." },
      { group: "Functional", text: "Columns pack tightly with no large vertical gaps between cards." },
      { group: "Polish", text: "Cards do not break across column boundaries." },
    ],
    solution: { jsx: `function App() {
  const cards = Array.from({ length: 12 }, (_, i) => ({ id: i + 1, h: 60 + ((i * 37) % 120) }));
  return (
    <div className="masonry">
      {cards.map((c) => <div key={c.id} className="card" style={{ height: c.h }}>{c.id}</div>)}
    </div>
  );
}`, css: `.masonry { font-family:system-ui; column-count:3; column-gap:10px; width:340px; }
.card { background:#90caf9; border-radius:8px; margin-bottom:10px; display:grid; place-items:center; color:#0d47a1; font-weight:600; break-inside:avoid; }` },
    hints: [
      "CSS multi-column layout (column-count + column-gap) gives masonry packing for free.",
      "Add break-inside:avoid so a card is never split across two columns.",
      "Vertical rhythm comes from a consistent margin-bottom on each card.",
    ],
  },
  {
    id: "virtuallist",
    title: "Virtualized List",
    difficulty: "Senior",
    tags: ["Performance", "State"],
    prompt:
      "Render a list of 10,000 rows but only mount the rows currently visible in the viewport (windowing). Use a fixed row height, a spacer for total scroll height, and translate the visible window as the user scrolls.",
    starter: {
      jsx: `function App() {
  const TOTAL = 10000, ROW = 28;
  const [scrollTop, setScrollTop] = useState(0);
  // TODO: render only the visible window of rows
  return <div className="vl">build it</div>;
}`,
      css: `.vl { font-family:ui-monospace, monospace; font-size:13px; height:300px; overflow:auto; border:1px solid #ddd; border-radius:8px; }
.row { height:28px; display:flex; align-items:center; padding:0 12px; border-bottom:1px solid #f2f2f2; box-sizing:border-box; }
.row:nth-child(even) { background:#fafafa; }`,
    },
    criteria: [
      { group: "Functional", text: "A scroll container represents the full height of all 10,000 rows." },
      { group: "Functional", text: "Only the rows within (and slightly around) the viewport are actually rendered." },
      { group: "Functional", text: "Scrolling updates which rows are shown, with correct content and positioning." },
      { group: "Performance", text: "The number of mounted row elements stays small regardless of total count." },
    ],
    solution: { jsx: `function App() {
  const TOTAL = 10000, ROW = 28;
  const [scrollTop, setScrollTop] = useState(0);
  const viewport = 300;
  const overscan = 4;
  const first = Math.max(0, Math.floor(scrollTop / ROW) - overscan);
  const visibleCount = Math.ceil(viewport / ROW) + overscan * 2;
  const last = Math.min(TOTAL, first + visibleCount);
  const rows = [];
  for (let i = first; i < last; i++) {
    rows.push(
      <div key={i} className="row" style={{ position: 'absolute', top: i * ROW, left: 0, right: 0 }}>Row {i + 1}</div>
    );
  }
  return (
    <div className="vl" onScroll={(e) => setScrollTop(e.target.scrollTop)}>
      <div style={{ height: TOTAL * ROW, position: 'relative' }}>{rows}</div>
    </div>
  );
}`, css: `.vl { font-family:ui-monospace, monospace; font-size:13px; height:300px; overflow:auto; border:1px solid #ddd; border-radius:8px; }
.row { height:28px; display:flex; align-items:center; padding:0 12px; border-bottom:1px solid #f2f2f2; box-sizing:border-box; }
.row:nth-child(even) { background:#fafafa; }` },
    hints: [
      "A tall inner spacer (TOTAL * rowHeight) creates the correct scrollbar; position rows absolutely inside it.",
      "From scrollTop compute the first visible index (floor(scrollTop / rowHeight)) and how many fit in the viewport.",
      "Add a few overscan rows above and below to avoid blank edges while scrolling.",
    ],
  },
  {
    id: "kanban",
    title: "Kanban Board",
    difficulty: "Senior",
    tags: ["Drag", "State"],
    prompt:
      "Build a kanban board with three columns (To do / In progress / Done) and draggable cards. Dragging a card to another column moves it there. Use the HTML5 drag-and-drop API.",
    starter: {
      jsx: `function App() {
  const [cols, setCols] = useState({ todo: ['Spec', 'Design'], doing: ['Build UI'], done: ['Setup repo'] });
  // TODO: drag a card from one column to another
  return <div className="kb">build it</div>;
}`,
      css: `.kb { font-family:system-ui; display:flex; gap:12px; }
.col { flex:1; background:#f4f5f7; border-radius:10px; padding:10px; min-height:180px; }
.col h4 { margin:0 0 8px; font-size:13px; text-transform:uppercase; color:#5e6c84; }
.col.over { outline:2px dashed #4a90e2; }
.card { background:#fff; border-radius:6px; padding:8px 10px; margin-bottom:8px; box-shadow:0 1px 2px rgba(0,0,0,.15); cursor:grab; }`,
    },
    criteria: [
      { group: "Functional", text: "Three columns each render their cards." },
      { group: "Functional", text: "A card can be dragged and dropped into another column." },
      { group: "Functional", text: "After a drop, the card appears in the target column and is removed from the source." },
      { group: "Polish", text: "The column under the cursor gives a visual drop indication." },
    ],
    solution: { jsx: `function App() {
  const [cols, setCols] = useState({ todo: ['Spec', 'Design'], doing: ['Build UI'], done: ['Setup repo'] });
  const [over, setOver] = useState(null);
  const dragInfo = useRef(null);
  const labels = { todo: 'To do', doing: 'In progress', done: 'Done' };
  function onDragStart(from, card) { dragInfo.current = { from, card }; }
  function onDrop(to) {
    const info = dragInfo.current;
    setOver(null);
    if (!info || info.from === to) return;
    setCols((prev) => {
      const next = Object.assign({}, prev);
      next[info.from] = next[info.from].filter((c) => c !== info.card);
      next[to] = next[to].concat(info.card);
      return next;
    });
    dragInfo.current = null;
  }
  return (
    <div className="kb">
      {Object.keys(cols).map((key) => (
        <div key={key} className={'col ' + (over === key ? 'over' : '')}
          onDragOver={(e) => { e.preventDefault(); setOver(key); }}
          onDragLeave={() => setOver((o) => (o === key ? null : o))}
          onDrop={() => onDrop(key)}>
          <h4>{labels[key]}</h4>
          {cols[key].map((card) => (
            <div key={card} className="card" draggable onDragStart={() => onDragStart(key, card)}>{card}</div>
          ))}
        </div>
      ))}
    </div>
  );
}`, css: `.kb { font-family:system-ui; display:flex; gap:12px; }
.col { flex:1; background:#f4f5f7; border-radius:10px; padding:10px; min-height:180px; }
.col h4 { margin:0 0 8px; font-size:13px; text-transform:uppercase; color:#5e6c84; }
.col.over { outline:2px dashed #4a90e2; }
.card { background:#fff; border-radius:6px; padding:8px 10px; margin-bottom:8px; box-shadow:0 1px 2px rgba(0,0,0,.15); cursor:grab; }` },
    hints: [
      "Store columns as a map of column-key to an array of card labels.",
      "Remember the dragged card and its source column in a ref on dragStart.",
      "onDragOver must call preventDefault to allow a drop; on drop, move the card between arrays.",
    ],
  },
  {
    id: "calendar",
    title: "Calendar / Date Picker",
    difficulty: "Senior",
    tags: ["State", "Dates"],
    prompt:
      "Build a month-view calendar: show the current month as a grid aligned to weekdays, navigate to previous/next month, and let the user select a day (highlighted). Show the selected date.",
    starter: {
      jsx: `function App() {
  const [view, setView] = useState(new Date());
  const [selected, setSelected] = useState(null);
  // TODO: render the month grid, navigate months, select a day
  return <div className="cal">build it</div>;
}`,
      css: `.cal { font-family:system-ui; width:280px; }
.head { display:flex; align-items:center; justify-content:space-between; margin-bottom:8px; }
.head button { font:inherit; border:1px solid #ccc; background:#fff; border-radius:6px; cursor:pointer; padding:2px 10px; }
.grid { display:grid; grid-template-columns:repeat(7,1fr); gap:2px; }
.dow { text-align:center; font-size:11px; color:#888; padding:4px 0; }
.day { aspect-ratio:1; border:none; background:#f5f5f5; border-radius:6px; cursor:pointer; font:inherit; }
.day.empty { background:transparent; cursor:default; }
.day.sel { background:#4a90e2; color:#fff; }
.out { margin-top:10px; font-size:13px; color:#555; }`,
    },
    criteria: [
      { group: "Functional", text: "The current month renders as a 7-column grid aligned to the correct weekdays." },
      { group: "Functional", text: "Previous/next buttons change the displayed month (and year at boundaries)." },
      { group: "Functional", text: "Clicking a day selects it and highlights it; the selected date is displayed." },
      { group: "Edge cases", text: "Leading blanks before day 1 and correct day counts per month (including Feb) are handled." },
    ],
    solution: { jsx: `function App() {
  const [view, setView] = useState(new Date(2026, 5, 1));
  const [selected, setSelected] = useState(null);
  const year = view.getFullYear();
  const month = view.getMonth();
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const dows = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  const firstDow = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  function prev() { setView(new Date(year, month - 1, 1)); }
  function next() { setView(new Date(year, month + 1, 1)); }
  function pick(d) { setSelected(new Date(year, month, d)); }
  const isSel = (d) => selected && selected.getFullYear() === year && selected.getMonth() === month && selected.getDate() === d;
  return (
    <div className="cal">
      <div className="head">
        <button onClick={prev} aria-label="Previous month">&lt;</button>
        <strong>{monthNames[month]} {year}</strong>
        <button onClick={next} aria-label="Next month">&gt;</button>
      </div>
      <div className="grid">
        {dows.map((d) => <div key={d} className="dow">{d}</div>)}
        {cells.map((d, i) => d === null
          ? <div key={'e' + i} className="day empty" />
          : <button key={d} className={'day ' + (isSel(d) ? 'sel' : '')} onClick={() => pick(d)}>{d}</button>
        )}
      </div>
      <div className="out">{selected ? 'Selected: ' + selected.toDateString() : 'No date selected'}</div>
    </div>
  );
}`, css: `.cal { font-family:system-ui; width:280px; }
.head { display:flex; align-items:center; justify-content:space-between; margin-bottom:8px; }
.head button { font:inherit; border:1px solid #ccc; background:#fff; border-radius:6px; cursor:pointer; padding:2px 10px; }
.grid { display:grid; grid-template-columns:repeat(7,1fr); gap:2px; }
.dow { text-align:center; font-size:11px; color:#888; padding:4px 0; }
.day { aspect-ratio:1; border:none; background:#f5f5f5; border-radius:6px; cursor:pointer; font:inherit; }
.day.empty { background:transparent; cursor:default; }
.day.sel { background:#4a90e2; color:#fff; }
.out { margin-top:10px; font-size:13px; color:#555; }` },
    hints: [
      "new Date(year, month, 1).getDay() gives the weekday of the 1st; new Date(year, month+1, 0).getDate() gives the day count.",
      "Push that many leading null cells, then days 1..N, into a flat array rendered in a 7-column grid.",
      "Navigating months is just constructing a new Date with month +/- 1 (JS handles year rollover).",
    ],
  },
  {
    id: "transferlist",
    title: "Transfer List",
    difficulty: "Mid",
    tags: ["Lists", "State"],
    prompt:
      "Build a transfer list: two lists (Available / Selected). Check items and use Move-right / Move-left buttons to transfer the checked items between lists. Include move-all controls.",
    starter: {
      jsx: `function App() {
  const [left, setLeft] = useState(['Apple', 'Banana', 'Cherry', 'Date']);
  const [right, setRight] = useState(['Elderberry']);
  // TODO: check items, move checked between lists, move all
  return <div className="tl">build it</div>;
}`,
      css: `.tl { font-family:system-ui; display:flex; gap:12px; align-items:center; }
.list { width:140px; border:1px solid #ddd; border-radius:8px; padding:6px; min-height:140px; }
.list h4 { margin:0 0 6px; font-size:12px; text-transform:uppercase; color:#888; }
.item { display:flex; gap:6px; align-items:center; padding:3px 4px; border-radius:4px; cursor:pointer; }
.item:hover { background:#f5f5f5; }
.mid { display:flex; flex-direction:column; gap:6px; }
.mid button { font:inherit; border:1px solid #ccc; background:#fff; border-radius:6px; cursor:pointer; padding:4px 8px; }`,
    },
    criteria: [
      { group: "Functional", text: "Items in each list can be checked/unchecked." },
      { group: "Functional", text: "Move-right transfers checked items from Available to Selected; Move-left does the reverse." },
      { group: "Functional", text: "Move-all transfers every item in a direction." },
      { group: "Edge cases", text: "Checked state is cleared after a transfer; buttons do nothing when nothing is checked." },
    ],
    solution: { jsx: `function App() {
  const [left, setLeft] = useState(['Apple', 'Banana', 'Cherry', 'Date']);
  const [right, setRight] = useState(['Elderberry']);
  const [checked, setChecked] = useState({});
  function toggle(item) { setChecked((c) => Object.assign({}, c, { [item]: !c[item] })); }
  function moveChecked(from, setFrom, to, setTo) {
    const moving = from.filter((i) => checked[i]);
    if (!moving.length) return;
    setFrom(from.filter((i) => !checked[i]));
    setTo(to.concat(moving));
    setChecked((c) => { const n = Object.assign({}, c); moving.forEach((m) => delete n[m]); return n; });
  }
  function moveAll(from, setFrom, to, setTo) {
    if (!from.length) return;
    setTo(to.concat(from)); setFrom([]);
  }
  function List({ title, items }) {
    return (
      <div className="list">
        <h4>{title}</h4>
        {items.map((i) => (
          <label key={i} className="item"><input type="checkbox" checked={!!checked[i]} onChange={() => toggle(i)} />{i}</label>
        ))}
      </div>
    );
  }
  return (
    <div className="tl">
      <List title="Available" items={left} />
      <div className="mid">
        <button onClick={() => moveAll(left, setLeft, right, setRight)} aria-label="Move all right">&gt;&gt;</button>
        <button onClick={() => moveChecked(left, setLeft, right, setRight)} aria-label="Move right">&gt;</button>
        <button onClick={() => moveChecked(right, setRight, left, setLeft)} aria-label="Move left">&lt;</button>
        <button onClick={() => moveAll(right, setRight, left, setLeft)} aria-label="Move all left">&lt;&lt;</button>
      </div>
      <List title="Selected" items={right} />
    </div>
  );
}`, css: `.tl { font-family:system-ui; display:flex; gap:12px; align-items:center; }
.list { width:140px; border:1px solid #ddd; border-radius:8px; padding:6px; min-height:140px; }
.list h4 { margin:0 0 6px; font-size:12px; text-transform:uppercase; color:#888; }
.item { display:flex; gap:6px; align-items:center; padding:3px 4px; border-radius:4px; cursor:pointer; }
.item:hover { background:#f5f5f5; }
.mid { display:flex; flex-direction:column; gap:6px; }
.mid button { font:inherit; border:1px solid #ccc; background:#fff; border-radius:6px; cursor:pointer; padding:4px 8px; }` },
    hints: [
      "Hold the two lists as arrays and a shared checked map keyed by item.",
      "Move-checked filters the checked items out of the source and appends them to the target.",
      "Clear the moved items from the checked map so they do not stay selected in their new list.",
    ],
  },
  {
    id: "commandpalette",
    title: "Command Palette",
    difficulty: "Senior",
    tags: ["Keyboard", "Search", "A11y"],
    prompt:
      "Build a command palette: a search box that filters a list of commands as you type, with Up/Down arrow keys to move the highlighted item and Enter to select it. Show the selected command.",
    starter: {
      jsx: `function App() {
  const commands = ['New File', 'Open Folder', 'Save', 'Save As', 'Toggle Sidebar', 'Find in Files', 'Go to Line', 'Format Document', 'Toggle Terminal', 'Close Tab'];
  const [query, setQuery] = useState('');
  // TODO: filter, arrow-key navigation, Enter to select
  return <div className="cp">build it</div>;
}`,
      css: `.cp { font-family:system-ui; width:320px; }
.cp input { width:100%; font:inherit; padding:10px 12px; border:1px solid #ccc; border-radius:10px; outline:none; box-sizing:border-box; }
.cp input:focus { border-color:#4a90e2; }
.results { list-style:none; margin:8px 0 0; padding:4px; border:1px solid #eee; border-radius:10px; max-height:200px; overflow:auto; }
.results li { padding:8px 10px; border-radius:6px; cursor:pointer; }
.results li.active { background:#e3f2fd; }
.chosen { margin-top:10px; font-size:13px; color:#2e7d32; }`,
    },
    criteria: [
      { group: "Functional", text: "Typing filters the command list (case-insensitive substring match)." },
      { group: "Functional", text: "Up/Down arrows move the highlighted item without leaving the input." },
      { group: "Functional", text: "Enter selects the highlighted command and shows it." },
      { group: "Edge cases", text: "The highlight stays within bounds and resets sensibly when the query changes." },
    ],
    solution: { jsx: `function App() {
  const commands = ['New File', 'Open Folder', 'Save', 'Save As', 'Toggle Sidebar', 'Find in Files', 'Go to Line', 'Format Document', 'Toggle Terminal', 'Close Tab'];
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [chosen, setChosen] = useState(null);
  const filtered = commands.filter((c) => c.toLowerCase().includes(query.toLowerCase()));
  useEffect(() => { setActive(0); }, [query]);
  function onKeyDown(e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(filtered.length - 1, a + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === 'Enter') { if (filtered[active]) setChosen(filtered[active]); }
  }
  return (
    <div className="cp">
      <input value={query} placeholder="Type a command..." onChange={(e) => setQuery(e.target.value)} onKeyDown={onKeyDown} autoFocus aria-label="Command" />
      <ul className="results">
        {filtered.length === 0 && <li>No commands</li>}
        {filtered.map((c, i) => (
          <li key={c} className={i === active ? 'active' : ''} onMouseEnter={() => setActive(i)} onClick={() => setChosen(c)}>{c}</li>
        ))}
      </ul>
      {chosen && <div className="chosen">Ran: {chosen}</div>}
    </div>
  );
}`, css: `.cp { font-family:system-ui; width:320px; }
.cp input { width:100%; font:inherit; padding:10px 12px; border:1px solid #ccc; border-radius:10px; outline:none; box-sizing:border-box; }
.cp input:focus { border-color:#4a90e2; }
.results { list-style:none; margin:8px 0 0; padding:4px; border:1px solid #eee; border-radius:10px; max-height:200px; overflow:auto; }
.results li { padding:8px 10px; border-radius:6px; cursor:pointer; }
.results li.active { background:#e3f2fd; }
.chosen { margin-top:10px; font-size:13px; color:#2e7d32; }` },
    hints: [
      "Derive the filtered list from the query each render (case-insensitive includes).",
      "Keep an active index; Arrow keys clamp it within [0, filtered.length-1].",
      "Reset the active index to 0 whenever the query changes so the highlight is valid.",
    ],
  },
  {
    id: "analogclock",
    title: "Analog Clock",
    difficulty: "Mid",
    tags: ["Timers", "SVG"],
    prompt:
      "Build an analog clock with hour, minute, and second hands that update every second to the current time. Render it with SVG (rotate each hand by the right angle).",
    starter: {
      jsx: `function App() {
  const [now, setNow] = useState(new Date());
  // TODO: tick every second; rotate hands by angle
  return <div className="clock">build it</div>;
}`,
      css: `.clock { font-family:system-ui; display:grid; place-items:center; }
.face { background:#fff; border:4px solid #263238; border-radius:50%; }
.hand { stroke-linecap:round; transform-origin:100px 100px; }
.h { stroke:#263238; stroke-width:6; }
.m { stroke:#455a64; stroke-width:4; }
.s { stroke:#e53935; stroke-width:2; }`,
    },
    criteria: [
      { group: "Functional", text: "Three hands (hour, minute, second) are rendered from a center point." },
      { group: "Functional", text: "The hands point to the correct angles for the current time." },
      { group: "Functional", text: "The clock updates every second (the second hand visibly moves)." },
      { group: "Edge cases", text: "The interval is cleaned up on unmount; hour hand accounts for elapsed minutes." },
    ],
    solution: { jsx: `function App() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const sec = now.getSeconds();
  const min = now.getMinutes();
  const hr = now.getHours() % 12;
  const secAngle = sec * 6;
  const minAngle = min * 6 + sec * 0.1;
  const hrAngle = hr * 30 + min * 0.5;
  function hand(angle, len, cls) {
    const rad = (angle - 90) * Math.PI / 180;
    const x = 100 + len * Math.cos(rad);
    const y = 100 + len * Math.sin(rad);
    return <line className={'hand ' + cls} x1={100} y1={100} x2={x} y2={y} />;
  }
  return (
    <div className="clock">
      <svg className="face" width="200" height="200" viewBox="0 0 200 200">
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * 30 - 90) * Math.PI / 180;
          return <circle key={i} cx={100 + 86 * Math.cos(a)} cy={100 + 86 * Math.sin(a)} r={2} fill="#90a4ae" />;
        })}
        {hand(hrAngle, 50, 'h')}
        {hand(minAngle, 72, 'm')}
        {hand(secAngle, 80, 's')}
        <circle cx={100} cy={100} r={4} fill="#263238" />
      </svg>
      <div style={{ marginTop: 8, fontVariantNumeric: 'tabular-nums' }}>{now.toLocaleTimeString()}</div>
    </div>
  );
}`, css: `.clock { font-family:system-ui; display:grid; place-items:center; }
.face { background:#fff; border:4px solid #263238; border-radius:50%; }
.hand { stroke-linecap:round; }
.h { stroke:#263238; stroke-width:6; }
.m { stroke:#455a64; stroke-width:4; }
.s { stroke:#e53935; stroke-width:2; }` },
    hints: [
      "Tick once per second with setInterval, storing the current Date in state.",
      "Angles: seconds and minutes are 6 deg each; hours are 30 deg plus 0.5 deg per minute.",
      "Compute each hand's endpoint with cos/sin (offset by -90 deg so 0 points up).",
    ],
  },
  {
    id: "likebutton",
    title: "Like Button (Optimistic UI)",
    difficulty: "Senior",
    tags: ["Async", "State"],
    prompt:
      "Build a like button that updates optimistically: clicking toggles liked state and count immediately, then calls a simulated API. If the API fails, roll back to the previous state and show a brief error.",
    starter: {
      jsx: `function App() {
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(10);
  // TODO: optimistic toggle with rollback on failure
  return <div className="like"><button>{liked ? 'Liked' : 'Like'} ({count})</button></div>;
}`,
      css: `.like { font-family:system-ui; }
.like button { font:inherit; padding:8px 16px; border-radius:999px; border:1px solid #e91e63; background:#fff; color:#e91e63; cursor:pointer; }
.like button.on { background:#e91e63; color:#fff; }
.like button:disabled { opacity:.6; cursor:wait; }
.err { color:#e53935; font-size:12px; margin-top:6px; }`,
    },
    criteria: [
      { group: "Functional", text: "Clicking toggles liked state and the count immediately (before the API resolves)." },
      { group: "Functional", text: "On a simulated API failure, the state and count roll back to what they were." },
      { group: "Functional", text: "A brief error message is shown when the request fails." },
      { group: "Edge cases", text: "The button is disabled / not double-fired while a request is in flight." },
    ],
    solution: { jsx: `function App() {
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(10);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  function fakeApi(shouldFail) {
    return new Promise((resolve, reject) => setTimeout(() => (shouldFail ? reject(new Error('Network error')) : resolve()), 500));
  }
  function toggle() {
    if (pending) return;
    // Snapshot state so we can roll back if the request fails
    const prevLiked = liked;
    const prevCount = count;
    const nextLiked = !liked;
    // Optimistic update — flip the UI immediately, before the server replies
    setLiked(nextLiked);
    setCount((c) => c + (nextLiked ? 1 : -1));
    setError('');
    setPending(true);
    fakeApi(Math.random() < 0.4).then(
      () => setPending(false),
      () => { setLiked(prevLiked); setCount(prevCount); setError('Could not save - reverted.'); setPending(false); }
    );
  }
  return (
    <div className="like">
      <button className={liked ? 'on' : ''} onClick={toggle} disabled={pending} aria-pressed={liked}>{liked ? 'Liked' : 'Like'} ({count})</button>
      {error && <div className="err">{error}</div>}
    </div>
  );
}`, css: `.like { font-family:system-ui; }
.like button { font:inherit; padding:8px 16px; border-radius:999px; border:1px solid #e91e63; background:#fff; color:#e91e63; cursor:pointer; }
.like button.on { background:#e91e63; color:#fff; }
.like button:disabled { opacity:.6; cursor:wait; }
.err { color:#e53935; font-size:12px; margin-top:6px; }` },
    hints: [
      "Snapshot the current liked/count before mutating, then update the UI immediately (optimistic).",
      "Call the fake API; on rejection, restore the snapshot and surface an error.",
      "Track a pending flag to disable the button and prevent overlapping requests.",
    ],
  }
];
