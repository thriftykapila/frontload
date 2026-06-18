// System Design case studies (HLD + LLD), interview-grade depth.
// Block types consumed by SystemDesign.jsx:
//   {t:'sec', n, label}                       subsection heading
//   {t:'p', html}                             rich paragraph
//   {t:'ul'|'ol', items:[html]}               list
//   {t:'links', anchors:[...]}                related Learn topics (clickable)
//   {t:'diagram', title, cap, svg}            inline SVG
//   {t:'table', title, headers:[], rows:[[]]} contract / comparison table
//   {t:'approaches', title, items:[{name, body, pros:[], cons:[], pick}]}
//   {t:'decision', title, items:[{cond, pick}]}
//   {t:'callout', kind:'key'|'tip'|'warn', title, html}

const C = '#231f17', L = 'rgba(236,230,216,.14)', INK = '#ece6d8', SOFT = '#bdb4a2',
  AMB = '#ffb000', TEAL = '#4fd1c5', VIO = '#b794f6', GRN = '#9ae66e';

// ---- shared tiny SVG helpers (returned as strings) ----
const arrowDefs = `<defs><marker id="ah" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto" markerUnits="strokeWidth"><path d="M0,0 L7,3 L0,6 z" fill="${SOFT}"/></marker></defs>`;

function box(x, y, w, h, title, sub, stroke = L, accent = INK) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${C}" stroke="${stroke}"/>` +
    `<text x="${x + w / 2}" y="${y + (sub ? 21 : h / 2 + 4)}" text-anchor="middle" font-size="13" font-weight="600" fill="${accent}">${title}</text>` +
    (sub ? `<text x="${x + w / 2}" y="${y + 38}" text-anchor="middle" font-size="10.5" fill="${SOFT}">${sub}</text>` : '');
}
function line(x1, y1, x2, y2) {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${SOFT}" stroke-width="1.5" marker-end="url(#ah)"/>`;
}
function svg(h, body) {
  return `<svg viewBox="0 0 820 ${h}" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto">${arrowDefs}${body}</svg>`;
}

/* =====================================================================
   CASE 1 — RICH TEXT EDITOR
   ===================================================================== */
const rteArch = svg(360,
  box(30, 20, 200, 64, 'View / Renderer', 'model → DOM, selection map', TEAL, TEAL) +
  box(310, 20, 200, 64, 'Editor Core', 'transactions, history', AMB, AMB) +
  box(590, 20, 200, 64, 'Plugin System', 'commands · schema · decorations', VIO, VIO) +
  box(310, 150, 200, 64, 'Document Model', 'block tree + inline marks') +
  box(30, 150, 200, 64, 'Input / Events', 'keys, paste, IME, pointer') +
  box(590, 150, 200, 64, 'Collab Engine', 'OT / CRDT + presence') +
  box(310, 276, 200, 60, 'Persistence', 'autosave · snapshots') +
  line(230, 52, 308, 52) + line(510, 52, 588, 52) +
  line(410, 84, 410, 148) +
  line(230, 182, 308, 182) + line(510, 182, 588, 182) +
  line(410, 214, 410, 274) +
  line(410, 84, 410, 148)
);

const rteModel = svg(300,
  `<text x="20" y="24" font-size="12" font-weight="600" fill="${AMB}">Document = ordered tree of block nodes; text holds inline marks</text>` +
  box(20, 44, 160, 48, 'doc', 'root', L, INK) +
  box(20, 120, 160, 48, 'paragraph', 'block', TEAL, TEAL) +
  box(210, 120, 160, 48, 'heading', 'block (level 2)', TEAL, TEAL) +
  box(400, 120, 180, 48, 'image', 'leaf / embed', VIO, VIO) +
  box(20, 196, 250, 56, 'text "Hello"', "marks: [bold, link→/x]", AMB, AMB) +
  box(300, 196, 240, 56, 'text "world"', 'marks: []') +
  line(100, 92, 100, 118) + line(150, 92, 285, 118) + line(160, 92, 480, 118) +
  line(90, 168, 90, 194) + line(150, 168, 380, 194)
);

const rteCollab = svg(220,
  box(30, 80, 150, 56, 'Client A', 'local ops', TEAL, TEAL) +
  box(640, 80, 150, 56, 'Client B', 'local ops', TEAL, TEAL) +
  box(335, 20, 170, 56, 'Server / Relay', 'authority + log', AMB, AMB) +
  box(310, 150, 220, 50, 'Op log (versioned)', 'rebase / merge') +
  line(180, 96, 333, 60) + line(505, 60, 660, 96) +
  line(420, 76, 420, 148) +
  `<text x="410" y="214" text-anchor="middle" font-size="10.5" fill="${SOFT}">OT: transform against concurrent ops · CRDT: commutative merge, no central transform</text>`
);

const richTextEditor = {
  id: 'rte',
  title: 'Design a Rich Text Editor',
  tagline: 'Notion / Google-Docs-lite — document model, rendering pipeline, plugins, real-time collaboration.',
  blocks: [
    { t: 'callout', kind: 'key', title: 'How to open (first 5 min)', html: `Frame it as <strong>three hard problems stacked</strong>: (1) a <em>document model</em> that is the single source of truth, (2) a <em>rendering pipeline</em> that maps model → DOM and DOM selection → model positions, and (3) <em>collaboration</em> on top. State explicitly that you will <strong>not</strong> rely on the browser to be the source of truth — <code>contentEditable</code> is the renderer, never the model.` },

    { t: 'sec', n: 1, label: 'Requirements & scope' },
    { t: 'p', html: `Pin functional vs non-functional before drawing anything. Ask: single doc or multi-doc? max document size? which formats (bold/italic, lists, headings, tables, code, images/embeds)? collaboration now or later? offline? mobile + IME?` },
    { t: 'ul', items: [
      `<strong>Functional:</strong> inline formatting, block types (paragraph, heading, list, quote, code, divider), embeds (image, video, link cards), copy/paste with sanitization, undo/redo, slash-commands, comments/mentions, real-time multi-cursor.`,
      `<strong>Non-functional:</strong> typing latency &lt; 1 frame (no jank on a 50k-word doc), deterministic selection, no data loss (autosave + offline), accessible to screen readers, extensible (plugins), XSS-safe paste/embeds.`,
      `<strong>Explicitly out of scope</strong> (say it): pixel-perfect print layout, full spreadsheet engine, server rendering of the doc.`,
    ] },

    { t: 'sec', n: 2, label: 'The core decision: contentEditable vs custom' },
    { t: 'approaches', title: 'Three editor architectures', items: [
      { name: 'Raw contentEditable', body: `Let the browser edit the DOM directly and read it back.`, pros: ['Trivial to start', 'Native caret/IME for free'], cons: ['Browser DOM is non-deterministic across engines', 'Impossible to reason about/collaborate', 'State lives in the DOM — the cardinal sin'], pick: 'Prototype only.' },
      { name: 'Model-first over contentEditable (recommended)', body: `Keep a JS document model as the source of truth. <code>contentEditable</code> is just a paint target; you intercept input, apply changes to the model, then re-render. ProseMirror, Slate, Lexical, TipTap all do this.`, pros: ['Deterministic, testable model', 'Selection mapped explicitly', 'Plugins + collaboration are tractable', 'Reuses native caret/IME'], cons: ['Selection-mapping and IME handling are genuinely hard', 'More upfront machinery'], pick: 'The senior answer.' },
      { name: 'Fully custom (canvas / custom caret)', body: `Render to canvas or absolutely-positioned spans; implement your own caret and text layout (Google Docs renders to canvas).`, pros: ['Total control, identical across browsers', 'No contentEditable quirks'], cons: ['Reimplement caret, IME, a11y, selection, RTL, ligatures — enormous', 'Accessibility is very hard'], pick: 'Only at Google-Docs scale.' },
    ] },
    { t: 'decision', title: 'Decision tree', items: [
      { cond: 'Prototype / time-boxed demo', pick: 'Raw contentEditable.' },
      { cond: 'Production editor, collaboration, plugins (most cases)', pick: 'Model-first over contentEditable (Lexical/ProseMirror-style).' },
      { cond: 'Google-Docs-class fidelity, cross-engine identical layout', pick: 'Custom canvas renderer.' },
    ] },

    { t: 'sec', n: 3, label: 'Document model (LLD)' },
    { t: 'p', html: `Model the document as an <strong>ordered tree of block nodes</strong>; text nodes carry <strong>inline marks</strong> as ranges/attributes rather than nested tags. This separates structure (blocks) from styling (marks) and makes diffing, serialization, and collaborative transforms tractable.` },
    { t: 'diagram', title: 'Document model', cap: 'A normalized tree: blocks for structure, marks for inline styling. Positions are integer offsets into this tree.', svg: rteModel },
    { t: 'p', html: `A node: <code>{ id, type, attrs, children | text, marks }</code>. Keep a <strong>schema</strong> (which nodes may contain which) so the model can be <em>normalized</em> after every change — invalid states (e.g., a list item outside a list) are repaired automatically. Every edit is a <strong>transaction</strong> producing a new immutable model + a <strong>selection</strong>; transactions are what you push to undo history and to the network.` },
    { t: 'callout', kind: 'tip', title: 'Why not just store HTML?', html: `HTML conflates structure and style, has many ways to express the same thing, and is unsafe to round-trip. A typed model gives you one canonical form, cheap diffs, and a clean serialization boundary (model ⇄ HTML/Markdown only at the edges).` },
    { t: 'links', anchors: ['dsa', 'js'] },

    { t: 'sec', n: 4, label: 'Frontend architecture (HLD)' },
    { t: 'diagram', title: 'Editor architecture', cap: 'Input flows into the core, which applies transactions to the model; the view re-renders and remaps selection; plugins and the collab engine hook the transaction stream.', svg: rteArch },
    { t: 'ul', items: [
      `<strong>Input layer:</strong> beforeinput / key / paste / IME composition events are intercepted and translated into intents, never applied directly to the DOM.`,
      `<strong>Editor core:</strong> applies transactions, maintains selection, owns undo/redo (grouped transactions), exposes a command API.`,
      `<strong>View/renderer:</strong> reconciles model → DOM (a virtual-DOM-style diff), then restores the native selection from model positions.`,
      `<strong>Plugin system:</strong> plugins register node/mark types, commands, keymaps, input rules, and decorations.`,
      `<strong>Collab + persistence:</strong> subscribe to the transaction stream; send ops to the server and apply remote ops back as transactions.`,
    ] },

    { t: 'sec', n: 5, label: 'Rendering pipeline & selection' },
    { t: 'p', html: `On each transaction: diff the new model against the old, patch only changed DOM subtrees (keyed by node <code>id</code>), then <strong>map the model selection back to a DOM Range</strong> and set it. The inverse — mapping a DOM selection to model positions on input — is the trickiest part; you walk from the DOM node/offset to the owning model node via a node↔DOM map.` },
    { t: 'ul', items: [
      `Batch DOM writes in a microtask/rAF so a burst of keystrokes paints once (avoid layout thrash).`,
      `IME composition: suspend model updates during <code>compositionstart…compositionend</code>, then commit the composed text as one transaction.`,
      `Decorations (spelling squiggles, collab cursors, search highlights) are rendered as an overlay layer so they never pollute the model.`,
    ] },
    { t: 'links', anchors: ['render', 'async'] },

    { t: 'sec', n: 6, label: 'Plugin architecture' },
    { t: 'p', html: `A plugin is a bundle of: <em>schema</em> contributions (new node/mark types), <em>commands</em> (pure functions model→transaction), <em>keymaps</em>, <em>input rules</em> (e.g., <code>"# "</code> → heading), and <em>decorations</em>. Plugins observe the transaction stream and may append their own transactions (e.g., auto-link detection). Keep them <strong>ordered and composable</strong>; the core just folds them over each transaction.` },
    { t: 'callout', kind: 'tip', title: 'Extensibility test', html: `If adding tables, a mention <code>@user</code>, or a math block requires editing core, the plugin boundary is wrong. Each should be a self-contained plugin.` },

    { t: 'sec', n: 7, label: 'Real-time collaboration' },
    { t: 'approaches', title: 'OT vs CRDT', items: [
      { name: 'Operational Transformation (OT)', body: `Clients send ops; a central server transforms concurrent ops against each other and rebroadcasts a canonical order (Google Docs).`, pros: ['Compact ops', 'Mature for text', 'Central authority simplifies ordering'], cons: ['Transform functions are notoriously hard to get right', 'Requires a server in the loop'], pick: 'Central server, text-heavy.' },
      { name: 'CRDT', body: `Each character/op carries metadata so merges are commutative and convergent without a central transform (Yjs, Automerge).`, pros: ['Peer-to-peer / offline-friendly', 'No central transform logic', 'Strong eventual consistency'], cons: ['Metadata overhead (tombstones)', 'Harder to enforce server-side schema/permissions'], pick: 'Offline-first / decentralized.' },
    ] },
    { t: 'diagram', title: 'Collaboration sync', cap: 'Local ops apply optimistically, sync through a versioned log; OT transforms concurrent ops, CRDT merges them commutatively.', svg: rteCollab },
    { t: 'ul', items: [
      `<strong>Presence</strong> (cursors, selections, avatars) is ephemeral — send over a separate lightweight channel, never persisted with the doc.`,
      `Apply local ops optimistically; reconcile when the server acks with the authoritative version.`,
      `Awareness throttled (~20–30 Hz); ops batched per animation frame.`,
    ] },
    { t: 'links', anchors: ['net', 'async'] },

    { t: 'sec', n: 8, label: 'API contracts' },
    { t: 'table', title: 'Document REST API', headers: ['Method', 'Path', 'Purpose', 'Notes'], rows: [
      ['GET', '/docs/:id', 'Load doc + latest version', 'Returns model JSON + version vector'],
      ['POST', '/docs', 'Create doc', 'Returns id'],
      ['POST', '/docs/:id/snapshot', 'Persist a snapshot', 'Periodic compaction of the op log'],
      ['GET', '/docs/:id/history', 'Version history', 'For time-travel / restore'],
    ] },
    { t: 'table', title: 'Collab WebSocket messages', headers: ['Direction', 'Type', 'Payload'], rows: [
      ['client→server', 'op', '{ docId, version, steps[] }'],
      ['server→client', 'op', '{ version, steps[], clientID }'],
      ['server→client', 'ack', '{ version }'],
      ['client→server', 'presence', '{ cursor, selection, user }'],
      ['server→client', 'presence', '{ userId, cursor, color }'],
    ] },

    { t: 'sec', n: 9, label: 'Performance' },
    { t: 'ul', items: [
      `<strong>Render only what changed</strong> — keyed diff by node id; never re-serialize the whole doc to HTML on each keystroke.`,
      `<strong>Virtualize blocks</strong> for very long docs: render the viewport ± overscan; keep off-screen blocks as lightweight placeholders with measured heights.`,
      `<strong>Debounce autosave</strong> and <strong>batch ops</strong> per frame; coalesce rapid typing into grouped undo steps.`,
      `Move expensive work (large paste parsing, syntax highlighting, diffing) to a <strong>Web Worker</strong> to keep the main thread free.`,
      `Avoid re-layout: write DOM in rAF, read measurements separately.`,
    ] },
    { t: 'links', anchors: ['perf', 'async'] },

    { t: 'sec', n: 10, label: 'Accessibility' },
    { t: 'ul', items: [
      `Use real semantic output where possible (headings as <code>h1–h6</code>, lists as <code>ul/ol</code>) so the accessibility tree is meaningful.`,
      `Keep the native caret (don't fake it) so screen readers and braille displays track position; expose formatting state via <code>aria-pressed</code> on toolbar buttons.`,
      `Full keyboard support for every command; announce structural changes (e.g., "heading level 2") via a polite live region.`,
      `Respect <code>prefers-reduced-motion</code> for collab cursor animations.`,
    ] },
    { t: 'links', anchors: ['web'] },

    { t: 'sec', n: 11, label: 'Security' },
    { t: 'ul', items: [
      `<strong>Sanitize on paste and on embed</strong>: HTML pasted from other apps is hostile — parse it through your schema (drop unknown tags/attrs, neutralize <code>javascript:</code> URLs, strip event handlers).`,
      `Render embeds in <strong>sandboxed iframes</strong> with an allowlist; never <code>dangerouslySetInnerHTML</code> raw user content.`,
      `Serialize to your model, not to live HTML; apply a strict <strong>Content-Security-Policy</strong>.`,
      `Server enforces document ACLs on every op (never trust the client's claimed permissions).`,
    ] },
    { t: 'links', anchors: ['net'] },

    { t: 'sec', n: 12, label: 'Edge cases & scaling' },
    { t: 'ul', items: [
      `Op-log compaction: periodically snapshot so new clients don't replay millions of ops.`,
      `Conflict on concurrent block deletion vs edit — define resolution (tombstones / last-writer-wins on attrs).`,
      `Large images: upload out-of-band, store a reference in the model, lazy-load with placeholders.`,
      `Multi-tab same user: a leader tab owns the socket (via BroadcastChannel) to avoid duplicate ops.`,
    ] },

    { t: 'callout', kind: 'key', title: 'One-line summary', html: `A typed, normalized document model is the source of truth; <code>contentEditable</code> is a render target; transactions feed undo, plugins, and a collab engine (OT for central authority, CRDT for offline-first); virtualize and worker-offload for scale; sanitize everything that crosses the boundary.` },
  ],
};

/* =====================================================================
   CASE 2 — AI CHAT UI
   ===================================================================== */
const chatArch = svg(330,
  box(30, 24, 170, 60, 'Composer', 'input · send · abort', TEAL, TEAL) +
  box(325, 24, 170, 60, 'Transport', 'SSE / fetch stream', AMB, AMB) +
  box(620, 24, 170, 60, 'Stream parser', 'tokens → deltas', VIO, VIO) +
  box(620, 150, 170, 60, 'Message store', 'turns + status FSM') +
  box(325, 150, 170, 60, 'Virtualized list', 'windowed turns') +
  box(30, 150, 170, 60, 'Renderer', 'markdown + code hl', TEAL, TEAL) +
  box(325, 256, 170, 56, 'Live region', 'a11y announcements') +
  line(200, 54, 323, 54) + line(495, 54, 618, 54) +
  line(705, 84, 705, 148) +
  line(620, 180, 497, 180) + line(325, 180, 202, 180) +
  line(410, 210, 410, 254)
);

const chatFSM = svg(170,
  box(20, 60, 120, 50, 'queued', 'optimistic', SOFT) +
  box(190, 60, 120, 50, 'streaming', 'tokens in', TEAL, TEAL) +
  box(360, 60, 120, 50, 'complete', 'done', GRN, GRN) +
  box(530, 20, 120, 50, 'error', 'failed', '#ff6b6b', '#ff6b6b') +
  box(530, 110, 120, 50, 'aborted', 'user stop', SOFT) +
  line(140, 85, 188, 85) + line(310, 85, 358, 85) +
  line(250, 60, 590, 70) + line(250, 110, 590, 130) +
  `<text x="600" y="92" text-anchor="middle" font-size="10" fill="${SOFT}">retry ↺</text>`
);

const aiChatUI = {
  id: 'chat',
  title: 'Design an AI Chat UI',
  tagline: 'ChatGPT-style frontend — streaming, multi-turn, code highlighting, graceful error/retry, perceived performance, a11y.',
  blocks: [
    { t: 'callout', kind: 'key', title: 'How to open', html: `The whole product is judged on <strong>perceived performance</strong> during streaming. Center the design on: a robust <em>streaming transport</em>, an <em>append-only render</em> that never re-parses the whole transcript, and a <em>state machine</em> per message so error/abort/retry are first-class — all while staying accessible to a screen-reader user who can't see tokens arrive.` },

    { t: 'sec', n: 1, label: 'Requirements & scope' },
    { t: 'ul', items: [
      `<strong>Functional:</strong> multi-turn conversation, streaming assistant responses, Markdown + syntax-highlighted code with copy buttons, stop-generating, regenerate/retry, edit-and-resend, conversation list, attachments (optional).`,
      `<strong>Non-functional:</strong> first token feels instant; smooth token rendering with no jank; resilient to dropped connections; accessible (streaming announced, keyboard-complete); works on long conversations without memory blowup.`,
      `Clarify: which transport does the backend expose (SSE vs WebSocket vs chunked fetch)? token-level or chunk-level deltas? do we persist history server-side?`,
    ] },

    { t: 'sec', n: 2, label: 'Frontend architecture (HLD)' },
    { t: 'diagram', title: 'Chat architecture', cap: 'Composer triggers a streaming request; the parser turns the byte stream into deltas that append into the store; the virtualized list + memoized renderer paint; a live region announces progress.', svg: chatArch },

    { t: 'sec', n: 3, label: 'Streaming transport — approaches' },
    { t: 'approaches', title: 'How to stream tokens', items: [
      { name: 'Server-Sent Events (EventSource)', body: `One-way server→client text stream over HTTP.`, pros: ['Dead simple, auto-reconnect built in', 'Great fit for one-way token streams', 'Works over plain HTTP/2'], cons: ['One-way only', 'Native EventSource can\'t set headers (use fetch+ReadableStream to send auth)'], pick: 'Default for LLM token streaming.' },
      { name: 'fetch + ReadableStream', body: `POST the prompt, read the response body as a stream and parse SSE/JSON-lines yourself.`, pros: ['Full control of headers/body/abort', 'Works with POST + auth', 'AbortController for cancel'], cons: ['Parse framing yourself', 'No built-in reconnect'], pick: 'Most production chat UIs (need POST + abort).' },
      { name: 'WebSocket', body: `Full-duplex channel.`, pros: ['Bidirectional (typing, tools, interrupts)', 'Low overhead per message'], cons: ['Heavier infra (sticky sessions, scaling)', 'Overkill if only the server streams'], pick: 'When you need rich bidirectional control.' },
    ] },
    { t: 'decision', title: 'Decision tree', items: [
      { cond: 'One-way token stream, no custom headers', pick: 'EventSource (SSE).' },
      { cond: 'Need POST body, auth headers, and cancel (typical)', pick: 'fetch() + ReadableStream + AbortController.' },
      { cond: 'Bidirectional tools / interrupts / multi-agent', pick: 'WebSocket.' },
    ] },
    { t: 'links', anchors: ['net', 'async'] },

    { t: 'sec', n: 4, label: 'Data model & state' },
    { t: 'p', html: `Normalize: <code>conversations: {id → {title, messageIds[]}}</code> and <code>messages: {id → {role, content, status, error?, createdAt}}</code>. The streaming assistant message has a mutable <code>content</code> buffer that grows as deltas arrive. Keep a single <strong>append</strong> reducer so a delta is O(1) and never rebuilds prior turns.` },
    { t: 'callout', kind: 'warn', title: 'The #1 perf trap', html: `Re-rendering or re-parsing the entire transcript on every token. Tokens arrive ~50–100×/sec. If each one re-renders the whole list, you get jank and burning CPU. Only the streaming message should update, and ideally only its tail.` },

    { t: 'sec', n: 5, label: 'Message lifecycle (state machine)' },
    { t: 'diagram', title: 'Per-message status FSM', cap: 'Every assistant turn moves through an explicit machine so the UI for spinner / stop / error / retry is derived from state, not ad-hoc booleans.', svg: chatFSM },
    { t: 'ul', items: [
      `<code>queued</code>: optimistic user echo + assistant placeholder shown immediately.`,
      `<code>streaming</code>: deltas append; show a caret/typing affordance and a Stop button.`,
      `<code>complete</code>: finalize, run full Markdown/code pass, enable copy/regenerate.`,
      `<code>error</code> / <code>aborted</code>: show inline message + Retry; preserve partial content.`,
    ] },

    { t: 'sec', n: 6, label: 'Rendering: markdown + code' },
    { t: 'ul', items: [
      `<strong>While streaming</strong>: render the growing buffer cheaply (lightweight/incremental Markdown or even plain text with soft formatting), and <strong>defer expensive syntax highlighting</strong> until a code block is closed or the turn completes.`,
      `<strong>Memoize</strong> each completed message (<code>React.memo</code> keyed by id+status) so finished turns never re-render when a new one streams.`,
      `Highlight code in a <strong>Web Worker</strong> (or idle callback) to avoid blocking token append; show the raw code first, enhance after.`,
      `Add per-code-block <strong>Copy</strong> buttons; sanitize rendered HTML.`,
    ] },
    { t: 'links', anchors: ['render', 'perf'] },

    { t: 'sec', n: 7, label: 'Perceived performance' },
    { t: 'ul', items: [
      `<strong>Optimistic echo</strong>: the user's message and an assistant placeholder appear on submit — zero perceived latency before first token.`,
      `<strong>Batch token paints to rAF</strong>: buffer deltas and flush once per frame (~60fps) instead of per token; the eye can't see faster anyway.`,
      `<strong>Stick-to-bottom autoscroll</strong> only when the user is already at the bottom; if they scrolled up to read, don't yank them down — show a "jump to latest" pill.`,
      `Skeleton / shimmer for the first token; stream into a stable layout to avoid CLS.`,
    ] },
    { t: 'links', anchors: ['perf', 'render'] },

    { t: 'sec', n: 8, label: 'Errors, abort & retry' },
    { t: 'ul', items: [
      `<strong>AbortController</strong> wired to the Stop button and to unmount; aborting keeps partial text and sets <code>aborted</code>.`,
      `Network/stream errors → <code>error</code> with a Retry that re-sends the same turn; <strong>exponential backoff with jitter</strong> for transient 429/5xx.`,
      `Detect a dropped stream (no token for N seconds / connection closed mid-stream) and surface a resumable error rather than hanging.`,
      `Idempotency: a client-generated request id so a retry doesn't double-create a turn server-side.`,
    ] },
    { t: 'links', anchors: ['async'] },

    { t: 'sec', n: 9, label: 'API contract' },
    { t: 'table', title: 'Streaming completion', headers: ['Item', 'Value'], rows: [
      ['Request', 'POST /chat { conversationId, messages[], clientRequestId }'],
      ['Response', 'text/event-stream (or application/x-ndjson)'],
      ['Event: delta', '{ "type":"delta", "content":"par" }'],
      ['Event: done', '{ "type":"done", "finishReason":"stop", "usage":{...} }'],
      ['Event: error', '{ "type":"error", "code":"rate_limited", "retryable":true }'],
      ['Cancel', 'client aborts the fetch; server stops generation'],
    ] },

    { t: 'sec', n: 10, label: 'Accessibility' },
    { t: 'ul', items: [
      `Transcript is a <code>role="log"</code> region; the streaming message lives in an <code>aria-live="polite"</code> area so updates are announced without stealing focus. Throttle announcements (announce on sentence/turn boundaries, not per token) to avoid screen-reader spam.`,
      `Mark the generating turn with <code>aria-busy="true"</code>; move focus to the response (or its start) when complete.`,
      `Stop/Retry are real buttons with labels; the composer is keyboard-first (Enter to send, Shift+Enter newline) with an accessible name.`,
      `Respect <code>prefers-reduced-motion</code> (no caret blink/shimmer); ensure code blocks meet contrast.`,
    ] },
    { t: 'links', anchors: ['web'] },

    { t: 'sec', n: 11, label: 'Security' },
    { t: 'ul', items: [
      `Model output is <strong>untrusted</strong>: render Markdown through a sanitizer (allowlist), never raw <code>innerHTML</code>; strip <code>javascript:</code>/data URLs; open links with <code>rel="noopener noreferrer"</code>.`,
      `Guard against <strong>prompt-injection-as-UI</strong>: don't auto-execute or auto-fetch URLs the model emits; render tool calls as inert, user-confirmed actions.`,
      `Strict CSP; keep API keys server-side (browser talks to your backend proxy, never the model vendor directly).`,
    ] },
    { t: 'links', anchors: ['net'] },

    { t: 'sec', n: 12, label: 'Scaling & edge cases' },
    { t: 'ul', items: [
      `Very long conversations: virtualize the transcript and/or window the context; lazy-render far-up turns.`,
      `Memory: cap retained DOM; collapse/trim huge code outputs with "show more".`,
      `Multi-tab/session sync via storage events or a shared backend; resume an in-flight stream after reload using the conversation id.`,
      `Offline submit → queue and send on reconnect.`,
    ] },

    { t: 'callout', kind: 'key', title: 'One-line summary', html: `Stream over fetch+ReadableStream with AbortController; append-only store with a per-message FSM; batch token paints to rAF and memoize finished turns; defer code highlighting to a worker; announce progress in a polite live region; sanitize all model output.` },
  ],
};

/* =====================================================================
   CASE 3 — MESSAGING WITH VIRTUALISATION
   ===================================================================== */
const msgArch = svg(340,
  box(30, 24, 170, 60, 'WebSocket client', 'reconnect + heartbeat', AMB, AMB) +
  box(325, 24, 170, 60, 'Sync engine', 'cursors · catch-up', VIO, VIO) +
  box(620, 24, 170, 60, 'Local store', 'IndexedDB cache', TEAL, TEAL) +
  box(620, 150, 170, 60, 'Outbox queue', 'pending sends') +
  box(325, 150, 170, 60, 'Message store', 'normalized + ordered') +
  box(30, 150, 170, 60, 'Virtualized list', 'windowed render', TEAL, TEAL) +
  box(325, 260, 170, 56, 'Service Worker', 'offline / push') +
  line(200, 54, 323, 54) + line(495, 54, 618, 54) +
  line(705, 84, 705, 148) +
  line(620, 180, 497, 180) + line(325, 180, 202, 180) +
  line(410, 84, 410, 148) + line(410, 210, 410, 258)
);

const msgFSM = svg(150,
  box(20, 50, 110, 50, 'composing', '', SOFT) +
  box(170, 50, 110, 50, 'queued', 'outbox', SOFT) +
  box(320, 50, 110, 50, 'sending', '', TEAL, TEAL) +
  box(470, 50, 110, 50, 'sent', 'server ack', GRN, GRN) +
  box(620, 50, 110, 50, 'delivered', '✓✓', GRN, GRN) +
  line(130, 75, 168, 75) + line(280, 75, 318, 75) + line(430, 75, 468, 75) + line(580, 75, 618, 75) +
  `<text x="375" y="128" text-anchor="middle" font-size="10" fill="${SOFT}">fail → back to queued (retry w/ backoff) · offline → stays queued</text>`
);

const messaging = {
  id: 'msg',
  title: 'Design a Messaging System (Virtualised)',
  tagline: 'Slack / WhatsApp-Web frontend — queued sends, offline support, and a virtualised list over hundreds of thousands of messages.',
  blocks: [
    { t: 'callout', kind: 'key', title: 'How to open', html: `Three pillars: (1) a <em>virtualised message list</em> that stays smooth at 100k+ messages, (2) a <em>queued/outbox send pipeline</em> with optimistic UI and reliable delivery, and (3) <em>offline-first</em> storage with reconnect + catch-up. The hardest UX detail is <strong>scroll anchoring</strong> so prepended history and incoming messages never make the view jump.` },

    { t: 'sec', n: 1, label: 'Requirements & scope' },
    { t: 'ul', items: [
      `<strong>Functional:</strong> channels/DMs, send/receive in real time, delivery + read receipts, history (infinite scroll up), typing indicators, presence, attachments, edit/delete, jump-to-message / unread divider.`,
      `<strong>Non-functional:</strong> 60fps scroll over 100k+ messages, instant optimistic send, no scroll jump on prepend/incoming, works offline and reconciles on reconnect, low memory, accessible.`,
      `Clarify: ordering guarantees? edits/deletes? E2E encryption? max channel size?`,
    ] },

    { t: 'sec', n: 2, label: 'Frontend architecture (HLD)' },
    { t: 'diagram', title: 'Messaging architecture', cap: 'A reconnecting WebSocket feeds the sync engine; messages land in a normalized store backed by IndexedDB; sends go through an outbox; a virtualized list renders only the visible window.', svg: msgArch },

    { t: 'sec', n: 3, label: 'Virtualised list — approaches' },
    { t: 'approaches', title: 'Rendering 100k+ messages', items: [
      { name: 'Render everything', body: `Mount every message node.`, pros: ['Trivial; native scrolling/anchoring'], cons: ['100k nodes = huge memory + slow layout', 'Jank, long paint, GC pressure'], pick: 'Never at this scale.' },
      { name: 'Windowing / virtualization (recommended)', body: `Render only the visible range ± overscan; position with a spacer/translate; recycle rows.`, pros: ['Constant DOM size → smooth scroll', 'Low memory'], cons: ['Variable heights need measurement + a cache', 'Scroll anchoring is non-trivial'], pick: 'The answer.' },
      { name: 'Paginated pages (chunked windows)', body: `Render in page-sized chunks, mount/unmount whole pages.`, pros: ['Simpler than per-row windowing', 'Good for append-only feeds'], cons: ['Coarser; can still mount large pages', 'Jump-to-message harder'], pick: 'Simpler feeds; fallback.' },
    ] },
    { t: 'decision', title: 'Decision tree', items: [
      { cond: 'Uniform row height, modest count', pick: 'Fixed-height windowing (simplest, exact math).' },
      { cond: 'Variable heights (the real world: media, multi-line)', pick: 'Dynamic windowing with a measurement cache + estimated heights.' },
      { cond: 'Hundreds of thousands + infinite scroll both ways', pick: 'Dynamic windowing + scroll anchoring + bidirectional paging.' },
    ] },
    { t: 'links', anchors: ['perf', 'render', 'dsa'] },

    { t: 'sec', n: 4, label: 'Data model & ordering' },
    { t: 'p', html: `Normalize: <code>channels: {id → meta}</code>, <code>messages: {id → msg}</code>, and per channel an <strong>ordered index</strong> of message ids. Each message has a server <code>id</code>, a <code>clientId</code> (for optimistic dedupe), a monotonic <code>seq</code>/timestamp for ordering, and a <code>status</code>. Dedupe incoming by matching server ack's <code>clientId</code> to the optimistic row. Order by <code>seq</code>, not arrival.` },
    { t: 'callout', kind: 'tip', title: 'Stable keys', html: `Key rows by stable message id (never array index) so windowing/recycling and React reconciliation don't mis-associate content when the list mutates.` },

    { t: 'sec', n: 5, label: 'Queued / outbox send pipeline' },
    { t: 'diagram', title: 'Outgoing message FSM', cap: 'Sends are enqueued in a durable outbox and shown optimistically; they progress to sent/delivered or fall back to queued for retry. Offline simply leaves them queued.', svg: msgFSM },
    { t: 'ul', items: [
      `On send: write an optimistic message (status <code>queued</code>) to the store + a durable <strong>outbox</strong> (IndexedDB), render immediately.`,
      `A sender loop drains the outbox over the socket; on ack, reconcile (swap clientId→serverId, status <code>sent</code>); on failure, retry with <strong>exponential backoff + jitter</strong>.`,
      `Preserve order: FIFO per channel; don't send message N+1 before N is acked if ordering matters (or allow out-of-order with seq reconciliation).`,
      `Idempotency via <code>clientId</code> so a retry never duplicates server-side.`,
    ] },
    { t: 'links', anchors: ['async'] },

    { t: 'sec', n: 6, label: 'Offline support' },
    { t: 'ul', items: [
      `<strong>IndexedDB</strong> is the local source of truth (messages, outbox, cursors); the UI reads from the store, which is hydrated from cache instantly on load, then reconciled with the server.`,
      `A <strong>Service Worker</strong> enables app-shell offline and (optionally) background sync / push.`,
      `On reconnect: flush the outbox, then <strong>catch up</strong> by requesting messages since the last known cursor; reconcile edits/deletes (tombstones), resolve conflicts (server wins on content, keep local pending).`,
    ] },
    { t: 'links', anchors: ['web'] },

    { t: 'sec', n: 7, label: 'Real-time transport' },
    { t: 'ul', items: [
      `<strong>WebSocket</strong> with heartbeats (ping/pong) to detect dead connections; reconnect with exponential backoff + jitter; on reconnect, resubscribe and request catch-up via cursor.`,
      `Multiplex channels over one socket; server pushes new messages, receipts, presence, typing.`,
      `Backpressure: if a burst arrives, batch store updates per frame; coalesce typing/presence (throttle).`,
    ] },
    { t: 'links', anchors: ['net'] },

    { t: 'sec', n: 8, label: 'Virtualization deep-dive (the hard parts)' },
    { t: 'ul', items: [
      `<strong>Measurement cache</strong>: start with an estimated row height; measure on mount (ResizeObserver) and store actual heights; total scroll height = sum of known + estimated unknown.`,
      `<strong>Scroll anchoring</strong>: when prepending history (scroll up), the browser would jump — after prepend, adjust <code>scrollTop</code> by the inserted block's height (or use CSS <code>overflow-anchor</code>) so the user's view stays put.`,
      `<strong>Incoming at bottom</strong>: only autoscroll if pinned to bottom; otherwise bump an unread pill.`,
      `<strong>Jump-to-message</strong>: estimate offset from index, scroll near it, then correct after measuring real heights (two-pass).`,
      `Recycle row components; avoid re-creating nodes on every scroll (translate a pooled window).`,
    ] },
    { t: 'links', anchors: ['perf', 'dsa'] },

    { t: 'sec', n: 9, label: 'API / WS contract' },
    { t: 'table', title: 'WebSocket messages', headers: ['Direction', 'Type', 'Payload'], rows: [
      ['client→server', 'send', '{ channelId, clientId, body }'],
      ['server→client', 'ack', '{ clientId, id, seq, ts }'],
      ['server→client', 'message', '{ id, channelId, seq, sender, body }'],
      ['server→client', 'receipt', '{ id, status:"delivered"|"read", userId }'],
      ['client→server', 'typing', '{ channelId }'],
      ['both', 'presence', '{ userId, online }'],
    ] },
    { t: 'table', title: 'History (REST, paged)', headers: ['Method', 'Path', 'Purpose'], rows: [
      ['GET', '/channels/:id/messages?before=cursor&limit=50', 'Older page (scroll up)'],
      ['GET', '/channels/:id/messages?after=cursor', 'Catch-up after reconnect'],
    ] },

    { t: 'sec', n: 10, label: 'Performance' },
    { t: 'ul', items: [
      `Constant DOM via windowing; lazy-load media (IntersectionObserver) with reserved dimensions to prevent CLS.`,
      `Cap retained messages in memory (e.g., keep N around the viewport; evict far pages back to IndexedDB).`,
      `Batch socket-driven store writes per animation frame; debounce typing; memoize rows.`,
      `Avoid layout thrash: read measurements, then write, in separate phases.`,
    ] },
    { t: 'links', anchors: ['perf'] },

    { t: 'sec', n: 11, label: 'Accessibility' },
    { t: 'ul', items: [
      `Message list as <code>role="log"</code> with <code>aria-live="polite"</code>; announce new incoming messages succinctly (sender + text), not every receipt.`,
      `Keyboard navigation between messages and actions; <strong>retain focus</strong> when the list virtualizes/prepends (don't lose the user's place).`,
      `Unread divider and "jump to latest" are reachable and announced; inputs labeled; status (sent/delivered) exposed as text, not color alone.`,
    ] },
    { t: 'links', anchors: ['web'] },

    { t: 'sec', n: 12, label: 'Security' },
    { t: 'ul', items: [
      `Escape/sanitize message bodies (XSS); render links safely (<code>rel="noopener"</code>, no auto-exec).`,
      `Auth: short-lived token on the socket; re-auth on reconnect; server authorizes channel membership per message.`,
      `If E2E: encrypt client-side, store ciphertext locally, never send plaintext or keys to the server (note the trade-off vs server-side search).`,
      `Validate/limit attachment types and sizes; scan server-side.`,
    ] },
    { t: 'links', anchors: ['net'] },

    { t: 'sec', n: 13, label: 'Edge cases & scaling' },
    { t: 'ul', items: [
      `Clock skew → order by server <code>seq</code>, not client time.`,
      `Duplicate delivery → dedupe by id/clientId (idempotent apply).`,
      `Massive channel + fast firehose → server-side rate of pushes, client batching, and "you're catching up" state.`,
      `Editing/deleting a message that's currently off-screen in the window → update the store; the row re-renders when it scrolls in.`,
    ] },

    { t: 'callout', kind: 'key', title: 'One-line summary', html: `Normalized store ordered by server seq, backed by IndexedDB; optimistic sends through a durable outbox with backoff + idempotent clientId; reconnecting WebSocket with cursor catch-up; a dynamic windowed list with a measurement cache and scroll anchoring so nothing ever jumps.` },
  ],
};

import { moreCases } from './systemDesignMore.js';

export const systemDesign = [richTextEditor, aiChatUI, messaging, ...moreCases];

// anchor → human label (for the "Related Learn topics" chips)
export const learnTopicLabels = {
  js: 'JavaScript Core',
  async: 'Async & Event Loop',
  web: 'Web & CSS Fundamentals',
  render: 'Rendering Pipeline',
  net: 'Network & Security',
  dsa: 'DSA & Patterns',
  perf: 'Performance',
  design: 'System Design',
};
