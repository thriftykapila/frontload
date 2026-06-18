// React interview QUESTIONS (not lessons). Each question is its own indexable
// page. Content is original — written in our own words and cross-checked against
// React's documented behaviour; no prose or code is reproduced from any source.
//
// Block vocab (a superset of the JS tutorial's):
//   { t:'p'|'h'|'ul'|'ol'|'note'|'warn', v }   prose ('p' may contain authored inline HTML; escape bare < as &lt;)
//   { t:'code', v, run?, caption? }             code; run:true makes it executable JS (worker)
//   { t:'demo', id, caption? }                  an interactive React demo (see ReactDemos.jsx)
//   { t:'diagram', v, caption? }                an inline SVG infographic (themed via CSS vars)
//   { t:'practice', v:[{mode,id,label}] }        links into real practice drills

export const REACT_THEMES = [
  { id: 'core', title: 'The Rendering Engine & Core Architecture', blurb: 'How React turns your components into DOM, and why it is fast.' },
  { id: 'hooks', title: 'The Hooks Paradigm', blurb: 'The rules, the escape hatches, and the closures that trip everyone up.' },
  { id: 'state', title: 'State Management', blurb: 'Composition, Context, Redux and the client-vs-server-state split.' },
  { id: 'perf', title: 'Performance & System Design', blurb: 'Race conditions, virtualization, resilience and rendering strategy.' },
  { id: 'advanced', title: 'Advanced Features', blurb: 'Strict Mode, Suspense, Server Components and the React Compiler.' },
];

// ---- Reusable SVG infographics (themed with CSS variables) ----------------

const diffTreeSvg = `<svg viewBox="0 0 640 250" role="img" aria-label="React compares the previous element tree with the next one and updates only the node that changed" style="width:100%;height:auto">
  <style>
    .lbl{font:600 12px ui-sans-serif,system-ui;fill:rgb(var(--c-inksoft))}
    .cap{font:11px ui-monospace,monospace;fill:rgb(var(--c-inkfaint))}
    .node{fill:rgb(var(--c-bg3));stroke:rgb(var(--c-line))}
    .same{stroke:rgb(var(--c-line))}
    .changed{fill:rgb(var(--c-amber)/0.16);stroke:rgb(var(--c-amber))}
    .edge{stroke:rgb(var(--c-line));fill:none}
    .t{font:600 12px ui-monospace,monospace;fill:rgb(var(--c-ink))}
  </style>
  <text x="20" y="22" class="lbl">Previous tree</text>
  <text x="360" y="22" class="lbl">Next tree</text>
  <line x1="320" y1="10" x2="320" y2="240" class="edge" stroke-dasharray="4 4"/>
  <!-- previous -->
  <path d="M70 60 V100 M70 100 H40 V120 M70 100 H100 V120 M160 100 H130" class="edge"/>
  <rect x="40" y="36" width="60" height="24" rx="6" class="node"/><text x="70" y="52" text-anchor="middle" class="t">ul</text>
  <rect x="20" y="120" width="40" height="24" rx="6" class="node"/><text x="40" y="136" text-anchor="middle" class="t">li</text>
  <rect x="80" y="120" width="40" height="24" rx="6" class="node"/><text x="100" y="136" text-anchor="middle" class="t">li</text>
  <text x="40" y="166" text-anchor="middle" class="cap">"A"</text>
  <text x="100" y="166" text-anchor="middle" class="cap">"B"</text>
  <!-- next -->
  <path d="M420 60 V100 M420 100 H390 V120 M420 100 H450 V120" class="edge"/>
  <rect x="390" y="36" width="60" height="24" rx="6" class="node"/><text x="420" y="52" text-anchor="middle" class="t">ul</text>
  <rect x="370" y="120" width="40" height="24" rx="6" class="node"/><text x="390" y="136" text-anchor="middle" class="t">li</text>
  <rect x="430" y="120" width="40" height="24" rx="6" class="changed"/><text x="450" y="136" text-anchor="middle" class="t">li</text>
  <text x="390" y="166" text-anchor="middle" class="cap">"A"</text>
  <text x="450" y="186" text-anchor="middle" class="cap" fill="rgb(var(--c-amber))">"B" → "C"</text>
  <text x="360" y="226" class="cap">Same type + position → React keeps the DOM node and patches only the changed text.</text>
</svg>`;

const fiberSvg = `<svg viewBox="0 0 640 250" role="img" aria-label="The stack reconciler ran as one uninterruptible recursion; Fiber splits work into resumable units" style="width:100%;height:auto">
  <style>
    .lbl{font:600 12px ui-sans-serif,system-ui;fill:rgb(var(--c-inksoft))}
    .cap{font:11px ui-monospace,monospace;fill:rgb(var(--c-inkfaint))}
    .bar{fill:rgb(var(--c-rose)/0.5)}
    .unit{fill:rgb(var(--c-teal)/0.55);stroke:rgb(var(--c-teal))}
    .gap{fill:rgb(var(--c-green)/0.7)}
    .axis{stroke:rgb(var(--c-line))}
  </style>
  <text x="20" y="22" class="lbl">Stack reconciler — one long, blocking frame</text>
  <line x1="20" y1="70" x2="620" y2="70" class="axis"/>
  <rect x="20" y="40" width="520" height="22" rx="3" class="bar"/>
  <text x="20" y="92" class="cap">The browser cannot paint or handle input until the whole recursion finishes.</text>
  <text x="20" y="150" class="lbl">Fiber — interruptible units of work</text>
  <line x1="20" y1="198" x2="620" y2="198" class="axis"/>
  <rect x="20" y="168" width="70" height="22" rx="3" class="unit"/>
  <rect x="96" y="168" width="10" height="22" rx="2" class="gap"/>
  <rect x="112" y="168" width="70" height="22" rx="3" class="unit"/>
  <rect x="188" y="168" width="10" height="22" rx="2" class="gap"/>
  <rect x="204" y="168" width="70" height="22" rx="3" class="unit"/>
  <rect x="280" y="168" width="10" height="22" rx="2" class="gap"/>
  <rect x="296" y="168" width="70" height="22" rx="3" class="unit"/>
  <text x="20" y="222" class="cap">Green gaps = React yields to the browser so high-priority paint/input can run.</text>
</svg>`;

const hookSlotsSvg = `<svg viewBox="0 0 640 200" role="img" aria-label="React matches Hooks to stored state by call order; a Hook inside a condition shifts every later Hook onto the wrong stored value" style="width:100%;height:auto">
  <style>
    .t{font:600 11px ui-monospace,monospace;fill:rgb(var(--c-ink))}
    .s{font:11px ui-monospace,monospace;fill:rgb(var(--c-inksoft))}
    .cap{font:10px ui-monospace,monospace;fill:rgb(var(--c-inkfaint))}
    .lbl{font:600 11px ui-sans-serif,system-ui;fill:rgb(var(--c-inksoft))}
    .call{fill:rgb(var(--c-bg3));stroke:rgb(var(--c-line))}
    .ok{fill:rgb(var(--c-green)/0.14);stroke:rgb(var(--c-green))}
    .bad{fill:rgb(var(--c-rose)/0.16);stroke:rgb(var(--c-rose))}
    .edge{stroke:rgb(var(--c-line));fill:none}
    .badedge{stroke:rgb(var(--c-rose));fill:none}
  </style>
  <text x="16" y="16" class="lbl">Same order every render ✓</text>
  <line x1="320" y1="6" x2="320" y2="194" class="edge" stroke-dasharray="4 4"/>
  <rect x="16" y="30" width="150" height="26" rx="5" class="call"/><text x="24" y="47" class="t">useState(name)</text>
  <line x1="166" y1="43" x2="196" y2="43" class="edge"/><rect x="196" y="30" width="110" height="26" rx="5" class="ok"/><text x="204" y="47" class="s">slot 0 · name</text>
  <rect x="16" y="66" width="150" height="26" rx="5" class="call"/><text x="24" y="83" class="t">useState(email)</text>
  <line x1="166" y1="79" x2="196" y2="79" class="edge"/><rect x="196" y="66" width="110" height="26" rx="5" class="ok"/><text x="204" y="83" class="s">slot 1 · email</text>
  <rect x="16" y="102" width="150" height="26" rx="5" class="call"/><text x="24" y="119" class="t">useEffect(…)</text>
  <line x1="166" y1="115" x2="196" y2="115" class="edge"/><rect x="196" y="102" width="110" height="26" rx="5" class="ok"/><text x="204" y="119" class="s">slot 2 · effect</text>
  <text x="336" y="16" class="lbl">Hook inside an if → shift ✗</text>
  <rect x="336" y="30" width="150" height="26" rx="5" class="call"/><text x="344" y="47" class="t">useState(name)</text>
  <line x1="486" y1="43" x2="516" y2="43" class="edge"/><rect x="516" y="30" width="110" height="26" rx="5" class="ok"/><text x="524" y="47" class="s">slot 0 · name</text>
  <rect x="336" y="66" width="150" height="26" rx="5" class="call" stroke-dasharray="4 3" opacity="0.5"/><text x="344" y="83" class="cap">if(x) useState(email) — skipped</text>
  <rect x="336" y="102" width="150" height="26" rx="5" class="call"/><text x="344" y="119" class="t">useEffect(…)</text>
  <path d="M486 115 H500 V79 H516" class="badedge"/><rect x="516" y="66" width="110" height="26" rx="5" class="bad"/><text x="524" y="83" class="s">slot 1 · email</text>
  <text x="336" y="150" class="cap">The effect now reads email's stored value.</text>
  <text x="336" y="166" class="cap">State leaks between Hooks.</text>
</svg>`;

const effectTimelineSvg = `<svg viewBox="0 0 640 150" role="img" aria-label="Render, then commit DOM, then useLayoutEffect before the browser paints, then useEffect after paint" style="width:100%;height:auto">
  <style>
    .ax{stroke:rgb(var(--c-line))}
    .n{fill:rgb(var(--c-bg3));stroke:rgb(var(--c-line))}
    .lay{fill:rgb(var(--c-amber)/0.16);stroke:rgb(var(--c-amber))}
    .pas{fill:rgb(var(--c-teal)/0.16);stroke:rgb(var(--c-teal))}
    .paint{fill:rgb(var(--c-violet)/0.18);stroke:rgb(var(--c-violet))}
    .l{font:600 10px ui-monospace,monospace;fill:rgb(var(--c-ink))}
    .c{font:10px ui-sans-serif,system-ui;fill:rgb(var(--c-inkfaint))}
  </style>
  <line x1="20" y1="74" x2="620" y2="74" class="ax"/>
  <rect x="24" y="58" width="92" height="32" rx="6" class="n"/><text x="70" y="78" text-anchor="middle" class="l">render</text>
  <rect x="126" y="58" width="96" height="32" rx="6" class="n"/><text x="174" y="78" text-anchor="middle" class="l">commit DOM</text>
  <rect x="232" y="58" width="134" height="32" rx="6" class="lay"/><text x="299" y="78" text-anchor="middle" class="l">useLayoutEffect</text>
  <rect x="376" y="58" width="96" height="32" rx="6" class="paint"/><text x="424" y="78" text-anchor="middle" class="l">paint</text>
  <rect x="482" y="58" width="120" height="32" rx="6" class="pas"/><text x="542" y="78" text-anchor="middle" class="l">useEffect</text>
  <text x="232" y="40" class="c">— before the browser paints —</text>
  <text x="482" y="40" class="c">— after paint —</text>
  <text x="24" y="118" class="c">useLayoutEffect can measure/position synchronously, so the user never sees the intermediate frame.</text>
</svg>`;

// ---- The 21 questions ------------------------------------------------------
// Authored questions carry `blocks`. The rest carry blocks:null (shown as
// "Being written" in the list and excluded from indexing/Browse until ready).

const propDrillSvg = `<svg viewBox="0 0 640 240" role="img" aria-label="Prop drilling threads a value through components that do not use it; composition hands the built element straight to where it is needed" style="width:100%;height:auto">
  <style>
    .box{fill:rgb(var(--c-bg3));stroke:rgb(var(--c-line))}
    .has{fill:rgb(var(--c-green)/0.14);stroke:rgb(var(--c-green))}
    .t{font:600 12px ui-monospace,monospace;fill:rgb(var(--c-ink))}
    .lbl{font:600 11px ui-sans-serif,system-ui;fill:rgb(var(--c-inksoft))}
    .tag{font:10px ui-monospace,monospace;fill:rgb(var(--c-rose))}
    .tagok{font:10px ui-monospace,monospace;fill:rgb(var(--c-green))}
    .e{stroke:rgb(var(--c-rose));fill:none}
    .eok{stroke:rgb(var(--c-green));fill:none}
  </style>
  <text x="20" y="16" class="lbl">Prop drilling ✗</text>
  <line x1="320" y1="6" x2="320" y2="234" stroke="rgb(var(--c-line))" stroke-dasharray="4 4"/>
  <rect x="60" y="26" width="140" height="26" rx="5" class="has"/><text x="70" y="43" class="t">App (has user)</text>
  <path d="M130 52 V70" class="e" marker-end=""/><text x="136" y="66" class="tag">user ↓</text>
  <rect x="60" y="70" width="140" height="26" rx="5" class="box"/><text x="70" y="87" class="t">Layout</text>
  <path d="M130 96 V114" class="e"/><text x="136" y="110" class="tag">user ↓</text>
  <rect x="60" y="114" width="140" height="26" rx="5" class="box"/><text x="70" y="131" class="t">Sidebar</text>
  <path d="M130 140 V158" class="e"/><text x="136" y="154" class="tag">user ↓</text>
  <rect x="60" y="158" width="140" height="26" rx="5" class="has"/><text x="70" y="175" class="t">Avatar (uses)</text>
  <text x="20" y="208" class="tag">Layout &amp; Sidebar never use user — they just pass it.</text>
  <text x="340" y="16" class="lbl">Composition ✓</text>
  <rect x="380" y="26" width="150" height="26" rx="5" class="has"/><text x="390" y="43" class="t">App (has user)</text>
  <path d="M455 52 C455 80 470 86 500 104" class="eok"/>
  <rect x="380" y="70" width="150" height="26" rx="5" class="box"/><text x="390" y="87" class="t">Layout {slot}</text>
  <path d="M455 96 V114" class="eok" stroke-dasharray="3 3"/>
  <rect x="380" y="114" width="150" height="26" rx="5" class="has"/><text x="390" y="131" class="t">&lt;Avatar user /&gt;</text>
  <text x="340" y="170" class="tagok">App builds Avatar and passes it as a slot.</text>
  <text x="340" y="186" class="tagok">Layout renders {children} — never sees user.</text>
</svg>`;

const csrSsrSvg = `<svg viewBox="0 0 640 210" role="img" aria-label="Client rendering shows a blank page until JS runs; server rendering paints HTML first, then hydrates" style="width:100%;height:auto">
  <style>
    .lbl{font:600 12px ui-sans-serif,system-ui;fill:rgb(var(--c-inksoft))}
    .c{font:10px ui-monospace,monospace;fill:rgb(var(--c-inkfaint))}
    .blank{fill:rgb(var(--c-rose)/0.4)}
    .js{fill:rgb(var(--c-amber)/0.55)}
    .html{fill:rgb(var(--c-green)/0.6)}
    .hyd{fill:rgb(var(--c-violet)/0.55)}
    .ax{stroke:rgb(var(--c-line))}
    .paint{font:10px ui-sans-serif,system-ui;fill:rgb(var(--c-green))}
  </style>
  <text x="20" y="20" class="lbl">CSR — blank until the bundle runs</text>
  <line x1="20" y1="58" x2="620" y2="58" class="ax"/>
  <rect x="20" y="34" width="150" height="20" rx="3" class="blank"/><text x="24" y="78" class="c">blank shell</text>
  <rect x="172" y="34" width="190" height="20" rx="3" class="js"/><text x="176" y="78" class="c">download + run JS</text>
  <rect x="364" y="34" width="120" height="20" rx="3" class="html"/><text x="368" y="78" class="c">render → paint</text>
  <text x="364" y="96" class="paint">first paint (late)</text>
  <text x="20" y="138" class="lbl">SSR — HTML paints first, then hydrates</text>
  <line x1="20" y1="176" x2="620" y2="176" class="ax"/>
  <rect x="20" y="152" width="150" height="20" rx="3" class="html"/><text x="24" y="196" class="c">server renders HTML</text>
  <text x="172" y="148" class="paint">first paint (early)</text>
  <rect x="172" y="152" width="180" height="20" rx="3" class="hyd"/><text x="176" y="196" class="c">hydrate (attach handlers)</text>
  <rect x="354" y="152" width="120" height="20" rx="3" class="js"/><text x="358" y="196" class="c">interactive</text>
</svg>`;

const rscSvg = `<svg viewBox="0 0 640 210" role="img" aria-label="Server Components run on the server and send a serialized UI payload; client components ship JavaScript and are interactive" style="width:100%;height:auto">
  <style>
    .lbl{font:600 12px ui-monospace,monospace;fill:rgb(var(--c-ink))}
    .sub{font:10px ui-sans-serif,system-ui;fill:rgb(var(--c-inkfaint))}
    .cap{font:11px ui-sans-serif,system-ui;fill:rgb(var(--c-inksoft))}
    .srv{fill:rgb(var(--c-green)/0.12);stroke:rgb(var(--c-green))}
    .cli{fill:rgb(var(--c-violet)/0.14);stroke:rgb(var(--c-violet))}
    .wire{stroke:rgb(var(--c-line));fill:none}
    .dot{fill:rgb(var(--c-amber))}
    @media (prefers-reduced-motion: no-preference){ .dot{animation:rscflow 2.4s ease-in-out infinite} }
    @keyframes rscflow{0%{transform:translateX(0);opacity:0}15%{opacity:1}85%{opacity:1}100%{transform:translateX(214px);opacity:0}}
  </style>
  <rect x="20" y="48" width="190" height="80" rx="10" class="srv"/>
  <text x="38" y="78" class="lbl">Server Component</text>
  <text x="38" y="98" class="sub">runs on the server</text>
  <text x="38" y="114" class="sub">0 KB JS shipped · can touch the DB</text>
  <line x1="214" y1="88" x2="428" y2="88" class="wire"/>
  <circle cx="214" cy="88" r="5" class="dot"/>
  <text x="232" y="78" class="sub">RSC payload</text>
  <text x="232" y="108" class="sub">(serialized UI, not JS)</text>
  <rect x="430" y="48" width="190" height="80" rx="10" class="cli"/>
  <text x="448" y="78" class="lbl">Client Component</text>
  <text x="448" y="98" class="sub">ships JS · hydrates</text>
  <text x="448" y="114" class="sub">state, effects, handlers</text>
  <text x="20" y="168" class="cap">Server Components render on the server and stream their output; only components marked 'use client' send JS to the browser.</text>
</svg>`;

const compilerSvg = `<svg viewBox="0 0 640 210" role="img" aria-label="The React Compiler transforms ordinary components into memoized output, inserting caching automatically" style="width:100%;height:auto">
  <style>
    .lbl{font:600 11px ui-monospace,monospace;fill:rgb(var(--c-ink))}
    .sub{font:10px ui-sans-serif,system-ui;fill:rgb(var(--c-inkfaint))}
    .cap{font:11px ui-sans-serif,system-ui;fill:rgb(var(--c-inksoft))}
    .src{fill:rgb(var(--c-bg3));stroke:rgb(var(--c-line))}
    .out{fill:rgb(var(--c-teal)/0.12);stroke:rgb(var(--c-teal))}
    .comp{fill:rgb(var(--c-amber)/0.16);stroke:rgb(var(--c-amber))}
    .wire{stroke:rgb(var(--c-line));fill:none}
    .badge{fill:rgb(var(--c-teal)/0.22);stroke:rgb(var(--c-teal))}
    @media (prefers-reduced-motion: no-preference){ .badge{animation:pulse 2s ease-in-out infinite;transform-origin:center} }
    @keyframes pulse{0%,100%{opacity:0.55}50%{opacity:1}}
  </style>
  <rect x="16" y="56" width="170" height="74" rx="10" class="src"/>
  <text x="30" y="82" class="lbl">function List() {</text>
  <text x="30" y="100" class="lbl">&#160;&#160;const v = filter(…)</text>
  <text x="30" y="118" class="lbl">}</text>
  <text x="30" y="144" class="sub">no manual memo</text>
  <line x1="186" y1="92" x2="246" y2="92" class="wire"/>
  <rect x="246" y="66" width="148" height="52" rx="10" class="comp"/>
  <text x="320" y="88" text-anchor="middle" class="lbl">React Compiler</text>
  <text x="320" y="104" text-anchor="middle" class="sub">build-time transform</text>
  <line x1="394" y1="92" x2="454" y2="92" class="wire"/>
  <rect x="454" y="56" width="170" height="74" rx="10" class="out"/>
  <text x="468" y="82" class="lbl">memoized List()</text>
  <rect x="468" y="92" width="120" height="20" rx="5" class="badge"/>
  <text x="476" y="106" class="sub">auto useMemo cache</text>
  <text x="468" y="126" class="sub">recompute only on change</text>
  <text x="16" y="176" class="cap">You write plain components; the compiler inserts the memoization that you would otherwise hand-write.</text>
</svg>`;

export const reactQuestions = [
  // ===== Theme 1 — Rendering Engine & Core Architecture (BATCH 1) =====
  {
    slug: 'virtual-dom-reconciliation', theme: 'core', num: 1, est: 9,
    title: 'The Virtual DOM & how reconciliation works',
    tagline: 'What the diffing algorithm actually does — and what it does not.',
    tags: ['Virtual DOM', 'Reconciliation', 'Rendering'],
    blocks: [
      { t: 'p', v: 'The Virtual DOM (VDOM) is a lightweight, in-memory description of what the UI should look like. When a component renders, React builds a tree of plain JavaScript objects — React elements — rather than touching the real DOM directly. <strong>Reconciliation</strong> is the process of comparing the newly produced tree against the previous one and working out the smallest set of real DOM mutations needed to make them match.' },
      { t: 'p', v: 'The motivation is that direct DOM manipulation is expensive and easy to get wrong. Touching the DOM forces style and layout recalculation; doing it imperatively across a large app leads to scattered, hard-to-track updates. React lets you describe the <em>result</em> you want for the current state, then it figures out the diff.' },
      { t: 'h', v: 'The diffing heuristics' },
      { t: 'p', v: 'A general tree-diff is O(n³), which is far too slow for UI. React makes it roughly O(n) by leaning on two assumptions that hold for almost all real interfaces:' },
      { t: 'ul', v: [
        'Two elements of <strong>different types</strong> produce different trees. If a <code>&lt;div&gt;</code> becomes a <code>&lt;span&gt;</code>, or <code>ComponentA</code> becomes <code>ComponentB</code>, React tears the old subtree down (unmounting its components and discarding their state) and builds the new one from scratch — it does not try to reuse anything inside.',
        'Elements of the <strong>same type</strong> are reused. React keeps the same DOM node, compares the props, and patches only the attributes that changed; then it recurses into the children.',
        'For lists of children, a <strong>key</strong> tells React which item is which across renders, so it can match items by identity instead of by position.',
      ] },
      { t: 'diagram', v: diffTreeSvg, caption: 'Same type and position: React keeps the node and patches only what changed.' },
      { t: 'h', v: 'Render, then commit' },
      { t: 'p', v: 'It helps to separate two phases. In the <strong>render phase</strong> React calls your components and builds the new element tree, diffing it against the old one to produce a list of effects ("change this text", "insert this node"). This phase is pure and produces no visible change. In the <strong>commit phase</strong> React applies those effects to the real DOM in one batch, then runs layout effects and, later, passive effects.' },
      { t: 'note', v: 'Rendering is <em>not</em> the same as updating the DOM. A component can render — React can call your function and diff the output — and result in zero DOM mutations because nothing changed. "Re-render" means "React called the component again", not "the browser repainted".' },
      { t: 'h', v: 'Seeing a render that touches nothing' },
      { t: 'p', v: 'Bumping a parent\'s state re-renders the parent and, by default, all of its children — even children whose props did not change. The diff then finds nothing to do for those children, so there is no DOM work, but the component functions still ran. This is exactly what <code>React.memo</code> targets: skip calling a child when its props are referentially equal.' },
      { t: 'demo', id: 'render-count', caption: 'Bump the parent. The plain child re-renders every time; the memoized child only renders when its props actually change.' },
      { t: 'h', v: 'Common misconceptions' },
      { t: 'ul', v: [
        '"The Virtual DOM is faster than the real DOM." It is not a speed-up of the DOM itself — it is a way to <em>batch and minimize</em> real DOM writes. Hand-tuned imperative code can be faster; the VDOM trades a little overhead for a much simpler programming model.',
        '"A re-render rebuilds the whole DOM." No — reconciliation diffs and patches. Most renders touch a handful of nodes or none.',
        '"Re-rendering is always bad." Renders are cheap; the cost is in <em>expensive</em> renders (big subtrees, heavy computation). Optimize those specifically rather than fearing renders in general.',
      ] },
      { t: 'warn', v: 'Because a type change throws away the subtree and its state, conditionally rendering two <em>different</em> component types in the same slot will reset state every time you toggle. Keep the type stable (or lift the state) if you need it to persist.' },
    ],
  },
  {
    slug: 'react-fiber-architecture', theme: 'core', num: 2, est: 9,
    title: 'React Fiber: how it unblocked the main thread',
    tagline: 'Why the rewrite from the stack reconciler made rendering interruptible.',
    tags: ['Fiber', 'Concurrency', 'Internals'],
    blocks: [
      { t: 'p', v: 'Fiber is the reimplementation of React\'s core that shipped in React 16. The headline change: reconciliation became <strong>interruptible</strong>. Before Fiber, rendering a large update was a single, synchronous, recursive call stack that ran to completion — and while it ran, the browser could not paint, scroll, or respond to input.' },
      { t: 'h', v: 'Why the stack reconciler blocked' },
      { t: 'p', v: 'The old reconciler walked the component tree using the JavaScript call stack: render a component, recurse into its children, and so on. A recursion cannot be paused and resumed — once you are deep in the stack, you must unwind it. For a big tree that meant one long task on the main thread, and anything past ~16ms causes dropped frames and visible jank.' },
      { t: 'diagram', v: fiberSvg, caption: 'Fiber breaks the single blocking frame into small units React can pause between.' },
      { t: 'h', v: 'What Fiber introduced' },
      { t: 'p', v: 'Fiber replaces the call stack with its own data structure. Each element gets a <strong>fiber node</strong> — a plain object holding its type, props, the matching DOM node, and pointers to its child, sibling, and parent. Because the traversal state lives in these objects rather than on the call stack, React can stop after any unit of work and pick up exactly where it left off. That unlocks:' },
      { t: 'ul', v: [
        '<strong>Incremental rendering</strong> — split work into units and spread them across multiple frames.',
        '<strong>Yielding</strong> — after a unit, check "is the browser waiting on something more important?" and hand control back if so.',
        '<strong>Priorities</strong> — an urgent update (typing in an input) can interrupt a low-priority one (re-rendering a huge list). This is what later powered concurrent features like <code>useTransition</code>.',
        '<strong>Abort and restart</strong> — because the in-progress work is separate, React can throw away a half-done render if a newer, higher-priority update arrives.',
      ] },
      { t: 'h', v: 'Double buffering: current vs work-in-progress' },
      { t: 'p', v: 'React keeps two trees. The <strong>current</strong> tree is what is on screen. When an update comes in, React builds a <strong>work-in-progress</strong> tree alongside it, reusing untouched fibers. Only when the whole work-in-progress tree is ready does React commit it and swap the pointers in one step — so the user never sees a half-updated UI.' },
      { t: 'note', v: 'This split is also why the render phase must be pure and can be run more than once. React may start rendering, discard it, and start again. Side effects belong in the commit phase (effects/refs), not in the body of your component.' },
      { t: 'h', v: 'What Fiber did not change' },
      { t: 'p', v: 'Fiber did not change the mental model. The diffing heuristics (type-based reuse, keys for lists) are the same. Async rendering also does not mean your components run on another thread — it is all still the single main thread, just sliced into pieces with the ability to yield between them.' },
    ],
  },
  {
    slug: 'keys-anti-pattern', theme: 'core', num: 3, est: 8,
    title: 'Why using array index as a key is dangerous',
    tagline: 'Keys are identity, not order — and the bug is invisible until you reorder.',
    tags: ['Keys', 'Lists', 'Reconciliation'],
    blocks: [
      { t: 'p', v: 'When you render a list, React needs to match each item to the same item from the previous render so it can move, keep, or remove the right DOM nodes. The <code>key</code> prop is how you give each item a stable identity. The rule of thumb: a key should come from the <em>data</em> (a database id, a unique slug) — something that stays attached to the item no matter where it sits in the array.' },
      { t: 'h', v: 'See the bug' },
      { t: 'p', v: 'The classic failure is using the array index as the key. It looks fine until the list reorders. Type something into each row below, then reorder — with index keys, the typed text stays glued to the <em>position</em> instead of following the item.' },
      { t: 'demo', id: 'keys', caption: 'Toggle between index keys and stable id keys, then reorder the list while inputs hold text.' },
      { t: 'h', v: 'Why index-as-key breaks' },
      { t: 'p', v: 'With <code>key={index}</code>, the first item is always "key 0", the second "key 1", and so on. When you move an item, its data moves but its key does not — the item that is now first inherits key 0 and therefore the previous first item\'s DOM node and component state. React thinks "key 0 is the same element, just with new props", so it reuses the existing input (with its typed value, focus, scroll position, animation state) and only patches the props. The visible value comes from the DOM/state of the wrong row.' },
      { t: 'ul', v: [
        'Component state and uncontrolled input values attach to the wrong item.',
        'Focus and selection jump to the wrong row.',
        'Insertions/removals at the front re-key everything, so React updates many nodes instead of inserting one — quietly slower.',
      ] },
      { t: 'h', v: 'When index keys are acceptable' },
      { t: 'p', v: 'Index keys are fine when all three are true: the list is <strong>static</strong> (never reordered), items are never <strong>inserted or removed</strong> from the middle, and the items have no <strong>state or identity</strong> of their own. A render-once list of read-only labels is a reasonable case. The moment any of those stops being true, switch to a stable id.' },
      { t: 'code', caption: 'Prefer a stable id; fall back to index only for static, stateless lists.', v: `// Risky — breaks on reorder/insert/remove:
items.map((item, i) => <Row key={i} {...item} />)

// Stable — identity follows the data:
items.map((item) => <Row key={item.id} {...item} />)` },
      { t: 'warn', v: 'Do not reach for <code>Math.random()</code> or <code>Date.now()</code> as a key to "make it unique". A key that changes every render gives every item a brand-new identity, so React unmounts and remounts the whole list each time — losing state, breaking focus, and discarding any DOM you wanted to keep.' },
    ],
  },
  {
    slug: 'controlled-vs-uncontrolled', theme: 'core', num: 4, est: 8,
    title: 'Controlled vs uncontrolled components',
    tagline: 'Who owns the input value — React state or the DOM — and the performance trade-off.',
    tags: ['Forms', 'State', 'Performance'],
    blocks: [
      { t: 'p', v: 'For form inputs there are two ways to manage the value. A <strong>controlled</strong> component stores the value in React state and feeds it back via the <code>value</code> prop, so React is the single source of truth. An <strong>uncontrolled</strong> component lets the DOM keep the value, and you read it only when you need it (via a ref).' },
      { t: 'h', v: 'Controlled' },
      { t: 'p', v: 'Every keystroke fires <code>onChange</code>, you call <code>setState</code>, the component re-renders, and the input shows the new state. Because the value flows through state, validation, formatting, conditional disabling and "submit disabled until valid" all become trivial — the UI is always a function of state.' },
      { t: 'code', caption: 'Controlled: state is the source of truth.', v: `function NameField() {
  const [name, setName] = useState('');
  return (
    <input
      value={name}
      onChange={(e) => setName(e.target.value)}
    />
  );
}` },
      { t: 'h', v: 'Uncontrolled' },
      { t: 'p', v: 'You let the DOM own the value, optionally seed it with <code>defaultValue</code>, and grab it on demand with a ref. There is no re-render per keystroke because React is not tracking the value.' },
      { t: 'code', caption: 'Uncontrolled: the DOM owns the value; read it via a ref.', v: `function NameField() {
  const ref = useRef(null);
  const submit = () => alert(ref.current.value);
  return (
    <>
      <input ref={ref} defaultValue="" />
      <button onClick={submit}>Submit</button>
    </>
  );
}` },
      { t: 'demo', id: 'controlled', caption: 'The controlled field updates state (and re-renders) on every keystroke; the uncontrolled field is only read when you submit.' },
      { t: 'h', v: 'Performance implications' },
      { t: 'p', v: 'A controlled input re-renders its owner on every keystroke. For a single field that is nothing. For a <em>large</em> form — dozens of controlled fields whose state lives in one big component — every keystroke re-renders the entire form, which can feel laggy. Strategies:' },
      { t: 'ul', v: [
        'Keep each field\'s state local to a small component so a keystroke only re-renders that field, not the whole form.',
        'Use uncontrolled inputs with refs (or a form library built on them) when you only need the values at submit time.',
        'If you must keep a value controlled but expensive work depends on it, debounce the derived work rather than the input itself.',
      ] },
      { t: 'note', v: 'Default to controlled — it is the more predictable model and what most validation/UX needs. Reach for uncontrolled deliberately, as a performance or integration choice (e.g. wrapping a non-React widget), not as the default.' },
      { t: 'practice', v: [{ mode: 'debug', id: 'login-form', label: 'Fix a login form whose input is stuck read-only (a broken controlled input)' }] },
    ],
  },

  // ===== Theme 2 — The Hooks Paradigm =====
  { slug: 'rules-of-hooks', theme: 'hooks', num: 5, est: 8, title: 'The Rules of Hooks: why no loops or conditions', tagline: 'Hooks are matched by call order, not by name.', tags: ['Hooks', 'Rules'], blocks: [
    { t: 'p', v: 'There are two rules. <strong>Only call Hooks at the top level</strong> — never inside loops, conditions, or nested functions. And <strong>only call Hooks from React functions</strong> — components, or custom Hooks. They feel arbitrary until you see how React stores Hook state.' },
    { t: 'h', v: 'Hooks are matched by call order' },
    { t: 'p', v: 'React does not know the <em>name</em> of your Hook. For each component it keeps an ordered list of slots — one per Hook call — and matches them purely by the order the calls run in. The first <code>useState</code> takes slot 0, the second takes slot 1, a <code>useEffect</code> takes slot 2, and so on. On the next render the same calls fire in the same order, so each Hook lines up with the slot holding its value.' },
    { t: 'diagram', v: hookSlotsSvg, caption: 'Slots are positional. Skip a call and every later Hook inherits the wrong slot.' },
    { t: 'h', v: 'Why a condition breaks it' },
    { t: 'p', v: 'Put a Hook inside an <code>if</code> and, on a render where the branch is false, that call is skipped. Every later Hook then shifts up one slot, and React hands the wrong stored value to the wrong Hook — your effect suddenly reads another piece of state, or a setter updates the wrong cell. The bug is silent and confusing because nothing throws; the values are just wired up wrong.' },
    { t: 'code', caption: 'Branch on the value, not on whether the Hook runs.', v: `// ❌ The number of Hook calls changes between renders
function Form({ showEmail }) {
  const [name, setName] = useState('');
  if (showEmail) {
    const [email, setEmail] = useState(''); // skipped some renders → slots shift
  }
}

// ✅ Always call in the same order; branch on the result
function Form({ showEmail }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  return showEmail ? <EmailField value={email} onChange={setEmail} /> : null;
}` },
    { t: 'warn', v: 'An early <code>return</code> before a Hook is the same trap as an <code>if</code>: on renders that hit the early return, the Hooks below it are skipped and everything shifts. Keep every Hook call above any conditional return.' },
    { t: 'h', v: 'The second rule: only from React functions' },
    { t: 'p', v: 'Hooks only work while React is rendering a component or running a custom Hook (a function whose name starts with <code>use</code>). Call one from a plain event handler, a class, or an ordinary utility and there is no component being rendered for React to attach the slot to.' },
    { t: 'ul', v: [
      'Share Hook logic by extracting a <strong>custom Hook</strong> — <code>useWindowSize</code>, <code>useDebouncedValue</code>. It is just a function that calls other Hooks; the same ordering rule applies inside it.',
      'Need conditional behaviour? Put the condition <em>inside</em> the Hook (pass an <code>enabled</code> flag and early-return in the effect body), not around the Hook call.',
    ] },
    { t: 'note', v: 'This is exactly what <code>eslint-plugin-react-hooks</code> enforces — it flags conditional or looped Hook calls statically, before they turn into a runtime mystery. Trust it.' },
  ] },
  { slug: 'useref-escape-hatch', theme: 'hooks', num: 6, est: 8, title: 'useRef: the escape hatch from the render cycle', tagline: 'Mutable values that survive renders without causing them.', tags: ['useRef', 'Mutability'], blocks: [
    { t: 'p', v: '<code>useRef</code> returns a mutable object — <code>{ current }</code> — that React keeps the <em>same</em> across every render. It has two superpowers: you can read and write <code>.current</code> without triggering a re-render, and the value persists between renders. It is the escape hatch for anything that should not be part of the render output.' },
    { t: 'h', v: 'Two jobs' },
    { t: 'ul', v: [
      '<strong>A handle to a DOM node</strong> — <code>&lt;input ref={inputRef} /&gt;</code>, then <code>inputRef.current.focus()</code> in an effect or handler.',
      '<strong>A mutable instance variable</strong> — a timer id, the previous value of a prop, a "have we mounted yet" flag, a latest-value cache — held across renders without being state.',
    ] },
    { t: 'h', v: 'ref vs state' },
    { t: 'p', v: 'State is for values the UI is a function of: change it and you <em>want</em> a re-render. A ref is for values the render output does not depend on: change it and nothing should redraw. Because writing to <code>.current</code> is a side effect, do it in effects or event handlers — not in the render body, where it would make rendering impure.' },
    { t: 'demo', id: 'ref-counter', caption: 'Mutating a ref does not re-render — the UI shows a stale number until something else triggers a render, then it catches up.' },
    { t: 'h', v: 'The "previous value" pattern' },
    { t: 'p', v: 'Because a ref survives renders, you can stash the current value in an effect and read it on the next render to compare — a tidy way to answer "what was this prop a moment ago?".' },
    { t: 'code', caption: 'A ref written in an effect lags one render by design — which is exactly the trick.', v: `function usePrevious(value) {
  const ref = useRef();
  useEffect(() => { ref.current = value; }, [value]);
  return ref.current; // the value from the previous render
}` },
    { t: 'warn', v: 'Do not use a ref to dodge a re-render you actually need. If the UI should reflect the value, it is state. Refs that secretly drive what you render produce screens that quietly fail to update.' },
  ] },
  { slug: 'stale-closures', theme: 'hooks', num: 7, est: 9, title: 'Stale closures: why your effect sees old state', tagline: 'Each render closes over its own snapshot of props and state.', tags: ['Closures', 'useEffect'], blocks: [
    { t: 'p', v: 'Every render is a snapshot. The functions created during a render — event handlers, effect callbacks, timeouts — close over the props and state <em>as they were that render</em>. If one of those functions runs later, it still sees that old snapshot. That is a stale closure, and it is behind most "why is my count stuck?" bugs.' },
    { t: 'h', v: 'The classic interval bug' },
    { t: 'p', v: 'An effect that sets up <code>setInterval</code> with an empty dependency array runs once, on mount. Its callback closed over <code>count</code> from the first render — <code>0</code> — for good. Every tick reads <code>0</code> and sets <code>1</code>, so the counter freezes at 1.' },
    { t: 'demo', id: 'stale-closure', caption: 'Broken mode closes over count = 0 and sticks at 1; the fixed mode uses a functional update and climbs.' },
    { t: 'h', v: 'Three ways to fix it' },
    { t: 'ul', v: [
      '<strong>Functional updates</strong> — <code>setCount(c =&gt; c + 1)</code>. The updater receives the latest value from React, so the closure does not need <code>count</code> at all. Best when you only update based on previous state.',
      '<strong>Correct dependencies</strong> — list <code>count</code> in the dep array so the effect re-subscribes with a fresh closure when it changes (here that re-creates the interval, which is not always what you want for timers).',
      '<strong>A ref for the latest value</strong> — keep <code>countRef.current</code> updated each render and read the ref inside the callback when you need the current value without re-subscribing.',
    ] },
    { t: 'code', caption: 'The functional update needs nothing from the stale snapshot.', v: `// ❌ stale: closes over count = 0 once
useEffect(() => {
  const id = setInterval(() => setCount(count + 1), 1000);
  return () => clearInterval(id);
}, []);

// ✅ functional update: no dependency on the stale value
useEffect(() => {
  const id = setInterval(() => setCount(c => c + 1), 1000);
  return () => clearInterval(id);
}, []);` },
    { t: 'note', v: 'This is not a React quirk — it is how JavaScript closures have always worked. React just creates a lot of functions per render, so the trap is easy to hit. The mental model "each render has its own everything" is the cure.' },
    { t: 'warn', v: 'The dependency array is not a "run when I feel like it" knob — it is the list of values your effect\'s closure reads. Omitting a dep to avoid re-runs is exactly what creates stale closures. Fix the closure (functional update or ref), do not silence the linter.' },
    { t: 'practice', v: [{ mode: 'debug', id: 'stale-interval', label: 'Fix a counter that gets stuck at 1 (a stale closure in an effect)' }] },
  ] },
  { slug: 'useeffect-vs-uselayouteffect', theme: 'hooks', num: 8, est: 8, title: 'useEffect vs useLayoutEffect: when to block the paint', tagline: 'Passive after paint, or synchronous before it.', tags: ['Effects', 'Timing'], blocks: [
    { t: 'p', v: 'Both run after render, but at different moments relative to the browser painting. <code>useEffect</code> is <strong>passive</strong>: it fires <em>after</em> the browser has painted the frame. <code>useLayoutEffect</code> fires <strong>synchronously after the DOM is mutated but before paint</strong> — the browser shows the result only once it returns.' },
    { t: 'diagram', v: effectTimelineSvg, caption: 'Render → commit → useLayoutEffect (before paint) → paint → useEffect (after paint).' },
    { t: 'demo', id: 'effect-timing', caption: 'Run a render and watch the order: the layout effect is recorded before the passive effect, every time.' },
    { t: 'h', v: 'When the difference matters' },
    { t: 'p', v: 'Almost always, <code>useEffect</code> is the right choice — data fetching, subscriptions, logging, anything the user does not need resolved before the frame. Reach for <code>useLayoutEffect</code> only when you must read layout and synchronously change something from it, to avoid a visible flash of the wrong state.' },
    { t: 'ul', v: [
      'Measuring an element (width, height, position) and positioning something from it — a tooltip, a popover, custom scroll restoration.',
      'Synchronously fixing up the DOM before paint so the user never sees the intermediate state.',
    ] },
    { t: 'h', v: 'The cost' },
    { t: 'p', v: 'Because <code>useLayoutEffect</code> is synchronous and blocks paint, heavy work inside it janks the frame — the browser cannot draw until it returns. Keep it tiny. It also does not run during server rendering (there is no layout to measure), so SSR components that use it warn; guard the work or prefer <code>useEffect</code> there.' },
    { t: 'note', v: 'Rule of thumb: start with <code>useEffect</code>. If you see a flicker because the user briefly sees an unmeasured or unpositioned state, switch that one effect to <code>useLayoutEffect</code>.' },
  ] },
  { slug: 'usememo-vs-usecallback', theme: 'hooks', num: 9, est: 8, title: 'useMemo vs useCallback, and when memoizing is premature', tagline: 'Caching values vs caching functions — and the cost of caching.', tags: ['Memoization', 'Performance'], blocks: [
    { t: 'p', v: 'Both cache something across renders so it is not recreated every time, keyed by a dependency array. <code>useMemo</code> caches a <strong>computed value</strong>; <code>useCallback</code> caches a <strong>function</strong>. They are the same tool — <code>useCallback(fn, deps)</code> is literally <code>useMemo(() =&gt; fn, deps)</code>, just specialised for functions.' },
    { t: 'h', v: 'useMemo — skip expensive recomputation' },
    { t: 'p', v: 'If a render does real work — filtering and sorting a big array, heavy math — and the inputs have not changed, <code>useMemo</code> returns the cached result instead of redoing it.' },
    { t: 'demo', id: 'usememo', caption: 'Bump the unrelated state: memoized, the calculation is cached; unmemoized, it recomputes on every render.' },
    { t: 'code', caption: 'Only re-runs when items or the predicate change.', v: `const visible = useMemo(
  () => items.filter(matches).sort(byName),
  [items, matches]
);` },
    { t: 'h', v: 'useCallback — keep a function reference stable' },
    { t: 'p', v: 'Functions are recreated every render, so a child wrapped in <code>React.memo</code> (or an effect that depends on the function) sees a brand-new prop each time and runs anyway. <code>useCallback</code> hands back the same function instance while its deps are equal, so the memoized child actually stays skipped.' },
    { t: 'code', caption: 'Now the memoized child skips renders when nothing else changed.', v: `const onSelect = useCallback(
  (id) => dispatch(select(id)),
  [dispatch]
);
// <MemoChild onSelect={onSelect} />` },
    { t: 'h', v: 'When NOT to memoize' },
    { t: 'p', v: 'Memoization is not free — it costs memory and a dependency comparison on every render, and it adds noise to the code. For cheap values and functions that are not passed to memoized children, it often costs more than it saves.' },
    { t: 'ul', v: [
      'The computation is cheap (a string concat, a small map) — just compute it inline.',
      'The function or value is not a dependency of a memoized child or an effect — stability buys nothing.',
      'You are adding it "just in case" without measuring — profile first, memoize the hot path.',
    ] },
    { t: 'note', v: 'The React Compiler (a later question) automates most of this — it inserts memoization for you, so hand-written <code>useMemo</code> and <code>useCallback</code> become a smaller part of everyday code. Until it is everywhere, memoize deliberately and measure.' },
  ] },

  // ===== Theme 3 — State Management =====
  { slug: 'prop-drilling-vs-composition', theme: 'state', num: 10, est: 8, title: 'Solving prop drilling without Context', tagline: 'Component composition and "children as a slot".', tags: ['Composition', 'Props'], blocks: [
    { t: 'p', v: 'Prop drilling is passing a prop through layers of components that do not use it themselves, only to reach a deep child. A level or two is fine; threaded far enough it couples everything in the chain and makes refactoring miserable. The reflex is "reach for Context" — but often the better fix is to <strong>restructure with composition</strong>.' },
    { t: 'diagram', v: propDrillSvg, caption: 'Composition lets the component that has the data build the child and hand it in as a slot.' },
    { t: 'h', v: 'Composition: pass elements, not data' },
    { t: 'p', v: 'Instead of an intermediate component creating a deep child and threading data down to it, let the component that <em>has</em> the data create the child and pass it in as <code>children</code> (or a named slot prop). The middle components just render what they are given — they never see, or depend on, the data inside.' },
    { t: 'code', caption: 'The middle layers stop knowing about user.', v: `// ❌ thread user through Layout + Sidebar to reach Avatar
<Layout user={user}>
  <Sidebar user={user}>
    <Avatar user={user} />
  </Sidebar>
</Layout>

// ✅ App owns user, builds Avatar, hands it in as a slot
<Layout sidebar={<Sidebar avatar={<Avatar user={user} />} />} />
// Layout and Sidebar just render their slot — they never see user` },
    { t: 'h', v: 'When to reach for Context instead' },
    { t: 'p', v: 'Composition handles most drilling. Context is for genuinely cross-cutting values that many components read at different depths — theme, current user, locale — where threading slots would be awkward. Even then, try composition first; Context carries its own re-render cost (the next question).' },
    { t: 'note', v: '<code>children</code> is the most underused tool here. If a component only needs to render something it is handed, take it as <code>children</code> rather than as data plus instructions for how to build it.' },
  ] },
  { slug: 'redux-vs-context', theme: 'state', num: 11, est: 9, title: 'Redux vs Context: what forces a re-render', tagline: 'A dependency-injection tool vs a state-management library.', tags: ['Redux', 'Context'], blocks: [
    { t: 'p', v: 'A classic interview trap: "just use Context instead of Redux." They overlap but are not the same tool. <strong>Context is dependency injection</strong> — a way to pass a value down the tree without drilling. <strong>Redux is a state-management library</strong> — a store, explicit update rules (actions/reducers), middleware, devtools, and, crucially, selective subscriptions.' },
    { t: 'h', v: 'What forces a re-render' },
    { t: 'p', v: 'This is the heart of the comparison. When a Context value changes, <em>every</em> component consuming that context re-renders — React cannot tell that a consumer only reads one field. Redux with <code>useSelector</code> subscribes each component to a specific slice, so it re-renders only when that slice changes.' },
    { t: 'demo', id: 'context-rerender', caption: 'Update count and watch both consumers re-render — including the one that only reads an unchanging field.' },
    { t: 'h', v: 'When Context is enough' },
    { t: 'ul', v: [
      'Low-frequency, cross-cutting values: theme, locale, the authenticated user, feature flags. They change rarely, so "all consumers re-render" almost never fires.',
      'Small apps where Redux\'s extra concepts are not worth the ceremony.',
    ] },
    { t: 'h', v: 'When a store earns its place' },
    { t: 'ul', v: [
      'High-frequency updates read by many components, where fine-grained subscriptions avoid re-rendering the world.',
      'Complex update logic you want centralized, testable and traceable — devtools time-travel, middleware, predictable actions.',
      'Larger teams/apps that benefit from one enforced, predictable update pattern.',
    ] },
    { t: 'note', v: 'You can blunt Context\'s re-render problem: split into several focused contexts, memoize the provider value, and push state down. But once you are hand-rolling selectors on top of Context, a real store (Redux Toolkit, Zustand, Jotai) is usually the cleaner answer.' },
  ] },
  { slug: 'server-state-vs-client-state', theme: 'state', num: 12, est: 8, title: 'Server state vs client state', tagline: 'Why cached server data wants a different tool than UI state.', tags: ['React Query', 'Data'], blocks: [
    { t: 'p', v: 'Much "state management" pain comes from treating two different things the same way. <strong>Client state</strong> is owned by your UI — a modal\'s open/closed, the active tab, form inputs. <strong>Server state</strong> is data that lives on a server, which you fetch, cache, and only ever hold a <em>copy</em> of — the user list, a product, the current order.' },
    { t: 'h', v: 'Why server state is different' },
    { t: 'ul', v: [
      'It is <strong>shared and remote</strong> — others can change it, so your copy can go stale.',
      'It is <strong>asynchronous</strong> — loading, success and error are first-class states, not afterthoughts.',
      'It needs <strong>caching, deduping and revalidation</strong> — refetch on focus, retry on failure, update in the background.',
    ] },
    { t: 'p', v: 'Holding server data in <code>useState</code> or Redux means re-implementing all of that by hand: loading flags, cache keys, invalidation, request dedupe, retries. That is exactly why dedicated tools exist — TanStack Query (React Query), SWR, RTK Query. They own the server cache so your components simply declare what they need.' },
    { t: 'code', caption: 'The library owns loading, caching, deduping and refetch.', v: `const { data, isLoading, error } = useQuery({
  queryKey: ['user', id],
  queryFn: () => fetchUser(id),
});` },
    { t: 'note', v: 'The mental split is the win: keep UI state local (<code>useState</code>/Context) and let a query library own anything that comes from the network. Most "do I need Redux?" questions dissolve once server state moves out of your global store.' },
  ] },

  // ===== Theme 4 — Performance & System Design =====
  { slug: 'race-conditions', theme: 'perf', num: 13, est: 9, title: 'Race conditions in data fetching', tagline: 'When request A resolves after request B.', tags: ['Async', 'Cleanup'], blocks: [
    { t: 'p', v: 'When a component fetches based on changing input — a search box, a route param — responses can arrive out of order. Type "a" then "ab": the request for "a" may come back <em>after</em> "ab" and overwrite the newer results with stale ones. The same bug appears on fast tab switches or repeated refetches.' },
    { t: 'demo', id: 'race-condition', caption: 'Fire a slow request then a fast one. Without cleanup the slow (stale) response wins; with cleanup it is ignored.' },
    { t: 'h', v: 'The fix: ignore stale responses in cleanup' },
    { t: 'p', v: 'Each effect run gets a cleanup function. Set a local <code>ignore</code> flag in it so that when the input changes, the in-flight response from the previous run is discarded instead of applied. Because the flag is captured per render, each request only commits if it is still the current one.' },
    { t: 'code', caption: 'The cleanup neutralizes the previous run\'s pending response.', v: `useEffect(() => {
  let ignore = false;
  fetchResults(query).then((data) => {
    if (!ignore) setResults(data); // drop stale responses
  });
  return () => { ignore = true; };
}, [query]);` },
    { t: 'ul', v: [
      '<code>AbortController</code> is better where supported — actually cancel the request: pass <code>signal</code> to <code>fetch</code> and call <code>controller.abort()</code> in cleanup.',
      'Query libraries solve this for you — responses are keyed by their query, so a stale key\'s response cannot clobber the current one.',
    ] },
    { t: 'note', v: 'This is the same shape as unsubscribing — undoing what this render\'s effect started is the cleanup function\'s entire job.' },
    { t: 'practice', v: [{ mode: 'debug', id: 'search-race', label: 'Fix a search box that races on every keystroke' }] },
  ] },
  { slug: 'large-lists-virtualization', theme: 'perf', num: 14, est: 9, title: 'Rendering 10,000 items efficiently', tagline: 'Windowing/virtualization and why the DOM is the bottleneck.', tags: ['Virtualization', 'Lists'], blocks: [
    { t: 'p', v: 'With thousands of rows the bottleneck is not React\'s diff — it is the <strong>DOM</strong>. Ten thousand real nodes cost memory, layout and paint, and every update has to walk them. The fix is to not create them: render only the rows actually visible in the viewport. That is <strong>windowing</strong> (a.k.a. virtualization).' },
    { t: 'demo', id: 'virtual-list', caption: 'Toggle windowing vs rendering all 5,000 rows, and watch the DOM node count — and the scroll smoothness — change.' },
    { t: 'h', v: 'How windowing works' },
    { t: 'p', v: 'Give the scroll container the full height (rows × row height) so the scrollbar is correct. As the user scrolls, compute which slice of items is in view from <code>scrollTop</code> and render only those, absolutely positioned at their offset. Hundreds of rows collapse to a couple of dozen in the DOM.' },
    { t: 'ul', v: [
      'Use a library — <code>react-window</code> or <code>@tanstack/react-virtual</code> — instead of hand-rolling; they handle variable heights, overscan and edge cases.',
      'Pair it with pagination or infinite scroll so you also fetch in chunks rather than all 10k at once.',
      'Keep row components light and memoized — they mount and unmount constantly while scrolling.',
    ] },
    { t: 'warn', v: 'Windowing breaks in-page Ctrl+F (off-screen rows are not in the DOM) and naive anchor links. It is a trade-off you make only when the list is genuinely large.' },
    { t: 'practice', v: [{ mode: 'debug', id: 'list-perf', label: 'Fix a product filter that re-renders the whole list' }] },
  ] },
  { slug: 'error-boundaries', theme: 'perf', num: 15, est: 8, title: 'Error boundaries and the white screen of death', tagline: 'Catching render errors so one component cannot kill the app.', tags: ['Error Boundary', 'Resilience'], blocks: [
    { t: 'p', v: 'By default, an error thrown while rendering unmounts React\'s entire component tree — the user gets a blank white screen. An <strong>error boundary</strong> is a component that catches errors in its subtree (during render, in lifecycle methods, and in constructors) and shows a fallback UI instead.' },
    { t: 'demo', id: 'error-boundary', caption: 'Break the child: the boundary catches it and shows a fallback, and the rest of the page keeps working.' },
    { t: 'h', v: 'They are class components (for now)' },
    { t: 'p', v: 'There is no Hook equivalent yet. A boundary implements <code>static getDerivedStateFromError</code> (to render a fallback) and/or <code>componentDidCatch</code> (to log it). Write one once and reuse it, or use the <code>react-error-boundary</code> package.' },
    { t: 'code', caption: 'A minimal reusable boundary.', v: `class ErrorBoundary extends React.Component {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error, info) { logToService(error, info); }
  render() {
    return this.state.hasError ? <Fallback /> : this.props.children;
  }
}` },
    { t: 'h', v: 'What they do NOT catch' },
    { t: 'ul', v: [
      'Errors in <strong>event handlers</strong> — those do not happen during render; use try/catch there.',
      '<strong>Asynchronous</strong> errors (setTimeout, fetch callbacks).',
      'Errors thrown in the boundary itself, and errors during server rendering.',
    ] },
    { t: 'note', v: 'Place boundaries at sensible seams — around a route, a dashboard panel, a risky widget — so one failing section degrades gracefully. A single top-level boundary is far better than none, but granular boundaries fail smaller.' },
  ] },
  { slug: 'csr-vs-ssr', theme: 'perf', num: 16, est: 9, title: 'CSR vs SSR, and when to reach for Next.js', tagline: 'Trade-offs across first paint, interactivity, SEO and complexity.', tags: ['SSR', 'Next.js'], blocks: [
    { t: 'p', v: '<strong>Client-side rendering (CSR)</strong>: the server sends a near-empty HTML shell plus a JS bundle; the browser downloads it, runs React, and builds the DOM. <strong>Server-side rendering (SSR)</strong>: the server runs React to produce real HTML, sends that so the browser paints immediately, then <strong>hydrates</strong> — attaching event listeners to make the markup interactive.' },
    { t: 'diagram', v: csrSsrSvg, caption: 'SSR paints content earlier but still needs hydration before the page responds to input.' },
    { t: 'h', v: 'The trade-offs' },
    { t: 'ul', v: [
      '<strong>First paint / perceived speed</strong>: SSR shows content sooner; CSR shows a blank screen or spinner until the JS loads and runs.',
      '<strong>SEO &amp; link previews</strong>: SSR serves complete HTML that crawlers and scrapers read directly; CSR depends on the crawler executing your JS.',
      '<strong>Time to interactive</strong>: SSR can paint fast but still needs hydration before clicks work — a window where the page looks ready but is not.',
      '<strong>Server cost &amp; complexity</strong>: SSR renders on every request (CPU, a running server, a caching strategy); CSR is just static files on a CDN.',
    ] },
    { t: 'h', v: 'When to reach for a framework' },
    { t: 'p', v: 'Next.js and Remix give you SSR, static generation (SSG), streaming and per-route choices without wiring it yourself — plus newer models like React Server Components (the next questions). Reach for one when first paint, SEO, or data-on-the-server matter. A pure SPA on a CDN is still fine for app-like, behind-login dashboards.' },
    { t: 'note', v: 'It is rarely all-or-nothing. Modern frameworks mix static, server-rendered and client-rendered per route — render marketing pages statically, stream the dashboard, keep deeply interactive widgets client-side.' },
  ] },
  { slug: 'profiler-wasted-renders', theme: 'perf', num: 17, est: 8, title: 'Using the Profiler to find wasted renders', tagline: 'Measure before you memoize.', tags: ['Profiler', 'DevTools'], blocks: [
    { t: 'p', v: 'The golden rule of React performance: <strong>measure first</strong>. Optimizations added by guesswork — memoizing everything — add complexity without moving the needle and can even slow things down. The React DevTools Profiler shows you where time actually goes.' },
    { t: 'h', v: 'Reading the Profiler' },
    { t: 'ul', v: [
      'Record an interaction; each <strong>commit</strong> shows which components rendered and how long each took (the flamegraph or ranked chart).',
      'Turn on "Why did this render?" — it tells you whether props, state or hooks changed, or whether the parent simply re-rendered.',
      'A <strong>wasted render</strong> is a component that re-rendered but produced the same output. A few are harmless; a wide, expensive subtree re-rendering on every keystroke is the thing to fix.',
    ] },
    { t: 'demo', id: 'render-count', caption: 'A wasted render in miniature: the plain child re-renders with its parent though its props never change; React.memo skips it.' },
    { t: 'h', v: 'From measurement to fix' },
    { t: 'ol', v: [
      'Find the expensive commits and the components dominating them.',
      'Identify <em>why</em> they render — usually an unstable prop (a fresh object/array/function each render) or a state update placed too high.',
      'Apply the specific fix: <code>React.memo</code> the child, <code>useMemo</code>/<code>useCallback</code> the unstable prop, lift or colocate state, or virtualize a big list.',
      'Re-profile to confirm it actually helped.',
    ] },
    { t: 'note', v: 'Use the browser\'s Performance panel too — long tasks, layout thrash and paint are not visible to the React Profiler alone.' },
  ] },

  // ===== Theme 5 — Advanced Features =====
  { slug: 'strict-mode', theme: 'advanced', num: 18, est: 7, title: 'What React Strict Mode actually does', tagline: 'Double-invoking to surface impure renders and missing cleanup.', tags: ['Strict Mode'], blocks: [
    { t: 'p', v: '<code>&lt;StrictMode&gt;</code> is a development-only wrapper that adds extra checks to help you find bugs early. It renders nothing itself and has <strong>zero effect in production</strong>. Its most talked-about behaviour: in development it deliberately <strong>double-invokes</strong> certain functions to flush out code that is not as pure or as well-cleaned-up as you assumed.' },
    { t: 'h', v: 'What gets run twice (in dev)' },
    { t: 'ul', v: [
      '<strong>Component render functions</strong> — called twice so that if rendering has a side effect (mutating a variable, pushing to an array outside state), you see the doubled result and notice the impurity.',
      '<strong>Effects</strong> — on mount, React runs setup, then cleanup, then setup again. An effect that is missing its cleanup (a subscription that is never removed) shows up immediately as a leak.',
      '<strong>State updater and some other functions</strong> — invoked twice to catch accidental mutation.',
    ] },
    { t: 'demo', id: 'strict-mode', caption: 'Mount the child under StrictMode (in dev): a correct effect logs setup → cleanup → setup. Plain mode runs it once.' },
    { t: 'h', v: 'Why this is a feature, not noise' },
    { t: 'p', v: 'The double-invoke makes two classes of bug loud during development: impure renders, and effects that do not clean up after themselves. Both are invisible most of the time but cause leaks, duplicated subscriptions, or doubled network calls under fast remounts and the upcoming concurrent features. If your code breaks under StrictMode, it has a latent bug — the fix is to make render pure and give every effect a correct cleanup, not to remove StrictMode.' },
    { t: 'note', v: 'The doubled work is dev-only and does not ship. A common false alarm: "my API is called twice." In dev that is StrictMode exercising your effect — add cleanup (abort/ignore) and it is correct; production calls it once.' },
  ] },
  { slug: 'suspense', theme: 'advanced', num: 19, est: 8, title: 'Suspense: declarative loading states', tagline: 'Letting components "wait" without manual loading flags.', tags: ['Suspense'], blocks: [
    { t: 'p', v: '<code>&lt;Suspense&gt;</code> lets a part of the tree "wait" for something before rendering, and shows a <code>fallback</code> in the meantime — declaratively. Instead of every component juggling its own <code>isLoading</code> flag, a child signals "I am not ready" and React walks up to the nearest Suspense boundary and renders its fallback until the child can proceed.' },
    { t: 'demo', id: 'suspense', caption: 'The child reads data that is not ready, so it suspends — React shows the fallback, then the content, with no loading flag in your code.' },
    { t: 'h', v: 'How a component "suspends"' },
    { t: 'p', v: 'At the low level, a component suspends by throwing a promise during render. React catches it at the boundary, shows the fallback, and re-renders the subtree when the promise resolves. You rarely write that by hand — it is the mechanism behind <code>React.lazy</code> for code-splitting and behind data libraries and frameworks that integrate with Suspense.' },
    { t: 'ul', v: [
      '<strong>Code-splitting</strong>: <code>const Chart = React.lazy(() =&gt; import("./Chart"))</code> wrapped in a Suspense boundary shows a fallback while the chunk downloads.',
      '<strong>Data fetching</strong>: frameworks (Next.js) and libraries let you read data that suspends, so loading UI is colocated at boundaries rather than scattered through components.',
      '<strong>Streaming SSR</strong>: the server can send the shell with fallbacks immediately and stream in each boundary\'s real content as it becomes ready.',
    ] },
    { t: 'note', v: 'Place boundaries where a coherent chunk of UI can show a single loading state — a panel, a route, a below-the-fold section — rather than wrapping every leaf. Pair with an error boundary so a failed load shows an error, not a fallback that never resolves.' },
  ] },
  { slug: 'react-server-components', theme: 'advanced', num: 20, est: 9, title: 'React Server Components explained', tagline: 'Components that render on the server and ship zero JS.', tags: ['RSC'], blocks: [
    { t: 'p', v: 'React Server Components (RSC) run <strong>only on the server</strong>. They render to a special serialized description of the UI that is streamed to the browser — and critically, their own code is <strong>never sent to the client as JavaScript</strong>. This is different from SSR: SSR runs your normal (client) components on the server to produce HTML, then ships their JS to hydrate; a Server Component ships no JS at all.' },
    { t: 'diagram', v: rscSvg, caption: 'Server Components render on the server and stream a payload; only "use client" components ship JS.' },
    { t: 'h', v: 'The two kinds of component' },
    { t: 'ul', v: [
      '<strong>Server Components</strong> (the default in an RSC framework) can read the database or filesystem directly, keep secrets server-side, and use heavy dependencies without bloating the bundle — but they cannot use state, effects, or event handlers, because they do not run in the browser.',
      '<strong>Client Components</strong> (opt in with the <code>"use client"</code> directive) are the React you already know — interactive, with <code>useState</code>, effects and handlers — and they ship their JS as usual.',
    ] },
    { t: 'p', v: 'You compose them together: a Server Component fetches data and renders mostly static UI, dropping in Client Components only where interactivity is needed. The result is less JavaScript shipped, data access without an API layer, and a clean split between "render once on the server" and "interactive on the client".' },
    { t: 'h', v: 'Where you meet them' },
    { t: 'p', v: 'RSC needs a framework/bundler that understands the model — most prominently the Next.js App Router. They are not something you switch on in a plain client-side React app; the framework orchestrates the server render, the payload format, and the client boundaries.' },
    { t: 'warn', v: 'The mental trap is treating Server Components like normal components. No <code>useState</code>, no <code>useEffect</code>, no browser APIs, no event handlers — if you need any of those, it is a Client Component. The boundary is the directive, and it is one-directional: client components cannot import server components as children-by-reference, only receive them as props/children.' },
  ] },
  { slug: 'react-compiler', theme: 'advanced', num: 21, est: 8, title: 'The React Compiler', tagline: 'Auto-memoization so you stop hand-writing useMemo.', tags: ['Compiler'], blocks: [
    { t: 'p', v: 'The React Compiler is a build-time tool that automatically memoizes your components — inserting the equivalent of <code>useMemo</code>, <code>useCallback</code> and <code>React.memo</code> for you, so re-renders skip work that has not changed. The goal: you write plain, idiomatic React, and the compiler handles the optimization that today is tedious, error-prone hand-work.' },
    { t: 'diagram', v: compilerSvg, caption: 'You write ordinary components; the compiler rewrites them to cache values and skip unchanged work.' },
    { t: 'h', v: 'Why it exists' },
    { t: 'p', v: 'Manual memoization is a constant tax: deciding what to wrap, keeping dependency arrays correct, and re-checking as code changes. Get it wrong and you either leak stale values or memoize so much that the bookkeeping costs more than it saves. The compiler analyses your code at build time and applies fine-grained caching consistently, based on what each piece of UI actually depends on.' },
    { t: 'ul', v: [
      'It relies on your components following the <strong>Rules of React</strong> — pure render, no mutation of props/state — which is exactly what StrictMode helps you verify.',
      'It does not change behaviour; it only skips recomputation and re-rendering that would have produced the same result.',
      'Where it is in use, hand-written <code>useMemo</code>/<code>useCallback</code> become largely unnecessary — though understanding them still matters for reading existing code and reasoning about renders.',
    ] },
    { t: 'note', v: 'Treat this as the direction of travel rather than a reason to stop learning memoization. The earlier performance questions still describe what is happening under the hood — the compiler just automates the application of those techniques.' },
  ] },
];

export const reactQuestionBySlug = Object.fromEntries(reactQuestions.map((q) => [q.slug, q]));
export const authoredReactQuestions = reactQuestions.filter((q) => Array.isArray(q.blocks) && q.blocks.length);
export const reactQuestionCount = reactQuestions.length;
export const authoredReactCount = authoredReactQuestions.length;

export function reactThemesWithQuestions() {
  return REACT_THEMES.map((t) => ({ ...t, questions: reactQuestions.filter((q) => q.theme === t.id) }));
}

// prev/next across AUTHORED questions only (so the pager never lands on a stub)
export function adjacentReactQuestions(slug) {
  const i = authoredReactQuestions.findIndex((q) => q.slug === slug);
  if (i === -1) return { prev: null, next: null };
  return {
    prev: i > 0 ? authoredReactQuestions[i - 1] : null,
    next: i < authoredReactQuestions.length - 1 ? authoredReactQuestions[i + 1] : null,
  };
}

export function isAuthored(q) {
  return !!(q && Array.isArray(q.blocks) && q.blocks.length);
}
