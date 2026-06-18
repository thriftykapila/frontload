// Additional System Design case studies. Reuses the same block schema as
// systemDesign.js and is concatenated into the exported list there.

const C = '#231f17', L = 'rgba(236,230,216,.14)', INK = '#ece6d8', SOFT = '#bdb4a2',
  AMB = '#ffb000', TEAL = '#4fd1c5', VIO = '#b794f6', GRN = '#9ae66e';
const arrowDefs = `<defs><marker id="ah" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto" markerUnits="strokeWidth"><path d="M0,0 L7,3 L0,6 z" fill="${SOFT}"/></marker></defs>`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const line = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${SOFT}" stroke-width="1.5" marker-end="url(#ah)"/>`;

// rows: array of rows; each row is an array of nodes {t, s?, c?}
function arch(rows) {
  const W = 820, BH = 58, RG = 44, PAD = 18;
  const parts = [arrowDefs];
  const centers = [];
  let y = 18;
  rows.forEach((row) => {
    const n = row.length, gap = 14;
    const bw = (W - 2 * PAD - (n - 1) * gap) / n;
    const cy = y + BH / 2;
    centers.push(cy);
    row.forEach((node, i) => {
      const x = PAD + i * (bw + gap);
      const stroke = node.c || L, accent = node.c || INK;
      parts.push(`<rect x="${x}" y="${y}" width="${bw}" height="${BH}" rx="9" fill="${C}" stroke="${stroke}"/>`);
      parts.push(`<text x="${x + bw / 2}" y="${y + (node.s ? 21 : BH / 2 + 4)}" text-anchor="middle" font-size="12" font-weight="600" fill="${accent}">${esc(node.t)}</text>`);
      if (node.s) parts.push(`<text x="${x + bw / 2}" y="${y + 37}" text-anchor="middle" font-size="9.5" fill="${SOFT}">${esc(node.s)}</text>`);
      if (i > 0) {
        const px = PAD + (i - 1) * (bw + gap) + bw;
        parts.push(line(px, cy, x, cy));
      }
    });
    y += BH + RG;
  });
  for (let r = 0; r < centers.length - 1; r++) parts.push(line(W / 2, centers[r] + BH / 2, W / 2, centers[r + 1] - BH / 2));
  const h = y - RG + 18;
  return `<svg viewBox="0 0 ${W} ${h}" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto">${parts.join('')}</svg>`;
}

// small block helpers
const sec = (n, label) => ({ t: 'sec', n, label });
const p = (html) => ({ t: 'p', html });
const ul = (...items) => ({ t: 'ul', items });
const links = (...anchors) => ({ t: 'links', anchors });
const key = (title, html) => ({ t: 'callout', kind: 'key', title, html });
const tip = (title, html) => ({ t: 'callout', kind: 'tip', title, html });
const dia = (title, cap, svg) => ({ t: 'diagram', title, cap, svg });

const newsFeed = {
  id: 'feed', title: 'News Feed (Facebook)',
  tagline: 'An infinite, ranked, media-rich feed with optimistic interactions and freshness.',
  blocks: [
    key('Core challenge', 'A feed is a <strong>cursor-paginated, virtualized, infinite list</strong> of heterogeneous posts, kept fresh, with <strong>optimistic</strong> like/comment so interactions feel instant. The frontend does not rank — it renders a server-ranked stream efficiently and keeps scroll smooth while media loads.'),
    sec(1, 'Requirements'),
    ul(
      '<strong>Functional:</strong> infinite scroll of posts (text/image/video), like/comment/share, new-content indicator, real-time updates, media autoplay rules.',
      '<strong>Non-functional:</strong> fast first content, 60fps scroll, minimal layout shift, low data on mobile, accessible.'),
    dia('Architecture', 'A cursor-paginated feed API hydrates a normalized store; a virtualized list renders the window; interactions update optimistically.',
      arch([[{ t: 'Feed API', s: 'cursor paginated', c: AMB }, { t: 'Normalized store', s: 'posts·users·comments' }, { t: 'Virtualized list', s: 'windowed', c: TEAL }], [{ t: 'Interactions', s: 'optimistic like/comment' }, { t: 'Media', s: 'lazy + autoplay rules' }, { t: 'Realtime', s: 'new-post pings' }]])),
    sec(2, 'Key decisions'),
    { t: 'decision', title: 'Decision tree', items: [
      { cond: 'Pagination over a mutating, ranked feed', pick: 'Cursor (keyset) pagination — offset breaks when items shift.' },
      { cond: 'Load strategy', pick: 'Infinite scroll with prefetch of the next page near the bottom (+ a manual fallback for a11y).' },
      { cond: 'Huge feed in the DOM', pick: 'Windowing with stable keys + measured heights.' }] },
    sec(3, 'Data & API'),
    { t: 'table', title: 'API', headers: ['Method', 'Path', 'Notes'], rows: [
      ['GET', '/feed?cursor=', 'Returns posts + next cursor; normalize on receipt'],
      ['POST', '/posts/:id/reactions', 'Optimistic; reconcile on ack, roll back on error'],
      ['WS', 'feed:updates', 'Lightweight "N new posts" signal, not full payloads']] },
    sec(4, 'Performance'),
    ul('Windowing + recycle rows; memoize rendered posts.', 'Images: responsive <code>srcset</code>, lazy-load, reserve space with <code>aspect-ratio</code> to kill CLS.', 'Prefetch the next page on approach; code-split heavy embeds; pause off-screen video.'),
    links('perf', 'render'),
    sec(5, 'Accessibility'),
    ul('Feed as a labelled region; retain focus when content prepends; announce "new posts" politely; reactions are real buttons with state.'),
    links('web'),
    sec(6, 'Security'),
    ul('Sanitize all user-generated content; render links with <code>rel="noopener"</code>; never inject raw HTML; rate-limit + idempotent reactions.'),
    links('net'),
    key('One-line summary', 'Cursor-paginated server-ranked stream → normalized store → virtualized list; optimistic reactions; lazy reserved-space media; announce freshness; sanitize UGC.'),
  ],
};

const messenger = {
  id: 'messenger', title: 'Chat (Messenger)',
  tagline: 'Real-time 1:1 / group chat: conversation list + thread, presence, receipts, optimistic + offline sends.',
  blocks: [
    key('Core challenge', 'Real-time messaging over a <strong>reconnecting WebSocket</strong> with an <strong>optimistic outbox</strong>, delivery/read receipts, presence and typing — and a thread that stays ordered and smooth.'),
    tip('Related case', 'The <strong>Messaging System (Virtualised)</strong> study covers the virtualized list, outbox FSM, IndexedDB offline, and scroll anchoring in depth — this one frames the broader Messenger product around it.'),
    sec(1, 'Requirements'),
    ul('<strong>Functional:</strong> conversation list, message thread, send/receive realtime, typing + presence, delivery/read receipts, attachments, edit/delete.', '<strong>Non-functional:</strong> instant optimistic send, ordered + de-duplicated, offline-tolerant, smooth long threads, accessible.'),
    dia('Architecture', 'A reconnecting socket feeds a normalized store backed by IndexedDB; sends flow through a durable outbox; threads render virtualized.',
      arch([[{ t: 'WebSocket', s: 'reconnect + heartbeat', c: AMB }, { t: 'Sync engine', s: 'cursor catch-up', c: VIO }, { t: 'Local store', s: 'IndexedDB', c: TEAL }], [{ t: 'Conversation list' }, { t: 'Thread (virtualized)', c: TEAL }, { t: 'Outbox', s: 'optimistic sends' }]])),
    sec(2, 'Key decisions'),
    ul('Order by server <code>seq</code>, not client time; dedupe by <code>clientId</code> on ack.', 'Optimistic send → durable outbox → retry with backoff; FIFO per conversation.', 'Presence/typing on a throttled ephemeral channel, never persisted.'),
    sec(3, 'Contract'),
    { t: 'table', title: 'WebSocket', headers: ['Direction', 'Type', 'Payload'], rows: [
      ['c→s', 'send', '{ convId, clientId, body }'],
      ['s→c', 'ack', '{ clientId, id, seq }'],
      ['s→c', 'message / receipt / typing', 'pushed events']] },
    sec(4, 'Performance & offline'),
    ul('Virtualize threads; cap retained DOM; lazy media.', 'IndexedDB is the local source of truth; reconcile via cursor on reconnect.'),
    links('async', 'net', 'perf'),
    sec(5, 'Accessibility & security'),
    ul('Thread as <code>role="log"</code>, announce incoming succinctly, retain focus on prepend.', 'Sanitize bodies; authorize membership per message; short-lived socket token.'),
    links('web', 'net'),
    key('One-line summary', 'Reconnecting WS + outbox + IndexedDB; seq-ordered, clientId-deduped; optimistic sends; virtualized thread; ephemeral presence.'),
  ],
};

const pinterest = {
  id: 'pinterest', title: 'Pinterest',
  tagline: 'A virtualized masonry image grid with infinite scroll and aggressive image performance.',
  blocks: [
    key('Core challenge', 'A <strong>masonry</strong> (variable-height, multi-column) grid that must <strong>virtualize</strong> while staying gap-free, plus image performance that avoids layout shift on a media-only page.'),
    sec(1, 'Requirements'),
    ul('<strong>Functional:</strong> masonry grid of pins, infinite scroll, hover/long-press actions, save to board, pin detail (lightbox).', '<strong>Non-functional:</strong> smooth scroll over thousands of pins, fast image loads, no reflow/jank, responsive columns.'),
    dia('Architecture', 'A cursor feed hydrates a store; a layout engine computes column placement; a virtualized canvas of absolutely-positioned tiles renders the window.',
      arch([[{ t: 'Pins API', s: 'cursor', c: AMB }, { t: 'Layout engine', s: 'column packing' }, { t: 'Virtualized masonry', s: 'abs-positioned tiles', c: TEAL }], [{ t: 'Image pipeline', s: 'srcset · LQIP · lazy' }, { t: 'Detail / lightbox' }]])),
    sec(2, 'Approaches'),
    { t: 'approaches', title: 'Masonry layout', items: [
      { name: 'CSS columns', body: 'Pure CSS multi-column.', pros: ['Zero JS'], cons: ['Fills top-to-bottom per column (wrong order)', 'No virtualization'], pick: 'Tiny static grids.' },
      { name: 'CSS Grid + row-span', body: 'Grid with computed row spans from measured heights.', pros: ['Native, ordered'], cons: ['Needs measurement', 'Virtualization still manual'], pick: 'Moderate lists.' },
      { name: 'JS absolute positioning (recommended)', body: 'Compute x/y per tile (shortest-column packing) and absolutely position; render only the visible window.', pros: ['Correct order', 'Virtualizable to any size'], cons: ['Most code; recompute on resize'], pick: 'Pinterest scale.' }] },
    sec(3, 'Performance'),
    ul('Known image aspect ratios → reserve space → zero CLS; blur-up/LQIP placeholders.', 'Responsive <code>srcset</code>/sizes; lazy-load via IntersectionObserver; decode async.', 'Windowing keeps DOM constant; recompute layout off the main thread for large sets.'),
    links('perf', 'render', 'dsa'),
    sec(4, 'Accessibility & security'),
    ul('Grid is keyboard-navigable; tiles have accessible names/alt; lightbox traps focus and restores it.', 'Sanitize pin metadata; safe external links; validate uploaded media.'),
    links('web', 'net'),
    key('One-line summary', 'Shortest-column packing + absolute positioning + windowing; aspect-ratio reservations + lazy responsive images; off-thread layout for scale.'),
  ],
};

const gdocs = {
  id: 'gdocs', title: 'Collaborative Editor (Docs)',
  tagline: 'Real-time multi-cursor document editing with consistency, presence, and offline.',
  blocks: [
    key('Core challenge', 'Many users editing one document concurrently with <strong>convergent consistency</strong> (OT or CRDT), live cursors/selections, and offline edits that reconcile — on top of a typed document model.'),
    tip('Related case', 'See the <strong>Rich Text Editor</strong> study for the document model, rendering pipeline, and plugin architecture; this one centers on the <em>collaboration</em> layer.'),
    sec(1, 'Requirements'),
    ul('<strong>Functional:</strong> concurrent editing, multi-cursor presence, comments/suggestions, version history, offline editing.', '<strong>Non-functional:</strong> low-latency local edits, eventual convergence, no lost updates, accessible editing.'),
    dia('Architecture', 'Local ops apply optimistically to the model, sync through a versioned op log; OT transforms concurrent ops, CRDT merges them; presence rides a separate channel.',
      arch([[{ t: 'Editor model', s: 'typed doc', c: TEAL }, { t: 'Op generator', s: 'local edits' }, { t: 'Sync (WS)', s: 'versioned log', c: AMB }], [{ t: 'OT / CRDT engine', s: 'converge', c: VIO }, { t: 'Presence', s: 'cursors (ephemeral)' }, { t: 'Persistence', s: 'snapshots + log' }]])),
    sec(2, 'Approaches'),
    { t: 'approaches', title: 'Consistency model', items: [
      { name: 'OT', body: 'Central server transforms concurrent ops into a canonical order.', pros: ['Compact ops', 'Mature for text'], cons: ['Hard transform functions', 'Needs server authority'], pick: 'Central, text-centric (Google Docs).' },
      { name: 'CRDT', body: 'Ops carry metadata so merges are commutative without a central transform.', pros: ['Offline/P2P-friendly', 'No transform logic'], cons: ['Metadata/tombstone overhead'], pick: 'Offline-first / decentralized.' }] },
    sec(3, 'Rendering & cursors'),
    ul('Google Docs renders to <strong>canvas</strong> for cross-browser fidelity; most others use a model over <code>contentEditable</code>.', 'Remote cursors/selections are decorations in an overlay layer; awareness throttled ~20–30 Hz.'),
    links('render', 'net', 'async'),
    sec(4, 'Performance, a11y, security'),
    ul('Batch ops per frame; compact the op log via snapshots; debounce autosave.', 'Keep semantic output for screen readers; announce structural changes.', 'Server enforces ACLs on every op; sanitize pasted content.'),
    links('perf', 'web'),
    key('One-line summary', 'Typed model + optimistic local ops; OT (central) or CRDT (offline) for convergence; overlay cursors; snapshot-compacted log; per-op ACLs.'),
  ],
};

const netflix = {
  id: 'netflix', title: 'Video Streaming (Netflix)',
  tagline: 'A browse experience of lazy rows plus an adaptive-bitrate video player.',
  blocks: [
    key('Core challenge', 'Two problems: a <strong>fast browse UI</strong> (rows of titles, lazy + prefetch, SSR for first paint/SEO) and a <strong>player</strong> using adaptive bitrate streaming (MSE + HLS/DASH) with DRM.'),
    sec(1, 'Requirements'),
    ul('<strong>Functional:</strong> rows of titles, hover preview, title page, video player with quality/captions, continue-watching.', '<strong>Non-functional:</strong> instant browse, smooth playback that adapts to bandwidth, low rebuffer, DRM-protected, accessible.'),
    dia('Architecture', 'Browse data renders SSR rows that virtualize horizontally; the player uses Media Source Extensions with an ABR controller pulling segments from a CDN.',
      arch([[{ t: 'Browse API', s: 'rows', c: AMB }, { t: 'Row UI', s: 'SSR + lazy + h-virtualized', c: TEAL }, { t: 'Prefetch', s: 'on hover/route' }], [{ t: 'CDN', s: 'manifest + segments' }, { t: 'Player (MSE)', s: 'ABR controller', c: VIO }, { t: 'DRM (EME)', s: 'Widevine/FairPlay' }]])),
    sec(2, 'Approaches'),
    { t: 'decision', title: 'Decision tree', items: [
      { cond: 'Streaming protocol', pick: 'HLS or DASH over MSE; pick by platform/DRM support.' },
      { cond: 'Quality selection', pick: 'Adaptive bitrate — measure bandwidth + buffer, switch rendition at segment boundaries.' },
      { cond: 'Browse first paint / SEO', pick: 'SSR (or streaming SSR) the above-the-fold rows; hydrate interactivity.' }] },
    sec(3, 'Performance'),
    ul('Code-split the player off the browse bundle; lazy-load rows and below-the-fold imagery.', 'Prefetch the title page and start manifest on hover; warm the first segments.', 'Reserve image dimensions; cap concurrent network on mobile.'),
    links('perf', 'render', 'net'),
    sec(4, 'Accessibility & security'),
    ul('Keyboard-operable player, captions/subtitles, focus management, reduced-motion for previews.', 'DRM via EME; signed/expiring segment URLs; token auth.'),
    links('web', 'net'),
    key('One-line summary', 'SSR + horizontally-virtualized browse with prefetch; MSE player with ABR over HLS/DASH; EME DRM; code-split the player.'),
  ],
};

const figma = {
  id: 'figma', title: 'Drawing Tool (Figma)',
  tagline: 'An infinite vector canvas with real-time multiplayer and high-performance rendering.',
  blocks: [
    key('Core challenge', 'Render thousands of vector nodes on an <strong>infinite, pan/zoom canvas</strong> at 60fps, with <strong>multiplayer</strong> editing (CRDT) and fast hit-testing — the DOM cannot do this, so you render to Canvas/WebGL.'),
    sec(1, 'Requirements'),
    ul('<strong>Functional:</strong> create/move/resize/style shapes, layers, pan/zoom, multiplayer cursors + edits, undo/redo, components.', '<strong>Non-functional:</strong> 60fps with large scenes, low-latency local edits, convergent collaboration, precise hit-testing.'),
    dia('Architecture', 'Input drives a scene graph (CRDT doc); a renderer paints only the visible, culled nodes to Canvas/WebGL; a collab engine syncs ops.',
      arch([[{ t: 'Tools / input' }, { t: 'Scene graph', s: 'CRDT doc', c: VIO }, { t: 'Renderer', s: 'Canvas / WebGL', c: TEAL }], [{ t: 'Viewport', s: 'pan/zoom + culling' }, { t: 'Spatial index', s: 'quadtree (hit-test)' }, { t: 'Collab (WS)', s: 'awareness', c: AMB }]])),
    sec(2, 'Approaches'),
    { t: 'approaches', title: 'Rendering surface', items: [
      { name: 'DOM / SVG', body: 'One node per element.', pros: ['Easy events/a11y'], cons: ['Dies past a few thousand nodes'], pick: 'Simple diagrams.' },
      { name: 'Canvas 2D', body: 'Immediate-mode draw of visible nodes.', pros: ['Handles many nodes', 'Full control'], cons: ['Manual hit-testing/text/a11y'], pick: 'Most 2D editors.' },
      { name: 'WebGL', body: 'GPU-accelerated batched rendering.', pros: ['Massive scenes, effects'], cons: ['Most complex; text/AA hard'], pick: 'Figma-scale.' }] },
    sec(3, 'Performance'),
    ul('<strong>Cull</strong> to the viewport via a spatial index (quadtree/R-tree); draw only visible nodes.', 'Dirty-rectangle / layer caching; redraw in <code>requestAnimationFrame</code>; coalesce ops per frame.', 'Offload heavy geometry to Web Workers / WASM; use OffscreenCanvas.'),
    links('perf', 'render', 'dsa'),
    sec(4, 'Collaboration & a11y'),
    ul('CRDT for commutative merges; ephemeral awareness (cursors/selections) throttled.', 'Provide keyboard operations and an accessible object list (canvas content is invisible to AT otherwise).'),
    links('async', 'web'),
    key('One-line summary', 'CRDT scene graph; Canvas/WebGL renderer with viewport culling via a spatial index; rAF + dirty rects + workers; throttled awareness.'),
  ],
};

const spotify = {
  id: 'spotify', title: 'Music Streaming (Spotify)',
  tagline: 'Browse/search with a persistent audio player that survives navigation.',
  blocks: [
    key('Core challenge', 'A <strong>persistent player</strong> that keeps playing across route changes (so it must live above the router), streaming audio with a queue, plus virtualized long playlists.'),
    sec(1, 'Requirements'),
    ul('<strong>Functional:</strong> browse/search, play/pause/seek, queue, persistent now-playing bar, playlists, offline/cached tracks.', '<strong>Non-functional:</strong> uninterrupted playback during navigation, gapless, fast seek, low data.'),
    dia('Architecture', 'Routed views render content; a singleton player + audio engine sits outside the router; a global queue/playback store coordinates them.',
      arch([[{ t: 'Browse / Search API', s: '', c: AMB }, { t: 'Routed UI', s: 'virtualized lists', c: TEAL }], [{ t: 'Playback store', s: 'queue · state' }, { t: 'Persistent player', s: 'singleton bar', c: VIO }, { t: 'Audio engine', s: 'MSE / <audio>' }]])),
    sec(2, 'Key decisions'),
    ul('Player is an app-shell <strong>singleton</strong> mounted above route transitions — never unmounts on navigation.', 'Audio via <code>&lt;audio&gt;</code> for simple streaming, or Web Audio + MSE for gapless/crossfade and adaptive segments.', 'Prefetch the next track near track-end; cache via Service Worker for offline.'),
    sec(3, 'Performance & a11y'),
    ul('Virtualize long playlists; lazy art with reserved dimensions; debounce search.', 'Media controls are keyboard-operable with labels; reflect state via ARIA; respect Media Session API for OS controls.'),
    links('perf', 'web'),
    sec(4, 'Security'),
    ul('Signed/expiring stream URLs; token auth; do not expose raw media endpoints.'),
    links('net'),
    key('One-line summary', 'Singleton persistent player above the router; queue store + MSE/audio engine; prefetch next track; virtualized playlists; Media Session + signed URLs.'),
  ],
};

const zoom = {
  id: 'zoom', title: 'Video Conferencing (Zoom)',
  tagline: 'Real-time multi-party audio/video over WebRTC with a scalable tile grid.',
  blocks: [
    key('Core challenge', 'Low-latency many-party media via <strong>WebRTC</strong>, scaled with an <strong>SFU</strong>, plus a tile grid that only renders/decodes the streams you can actually see.'),
    sec(1, 'Requirements'),
    ul('<strong>Functional:</strong> join with cam/mic, gallery + active-speaker layouts, screen share, mute, device selection, chat.', '<strong>Non-functional:</strong> low latency, resilient to packet loss/bandwidth, scales to many participants, accessible.'),
    dia('Architecture', 'Signaling sets up peer connections to an SFU that forwards streams; only visible tiles are rendered and decoded; local media comes from getUserMedia.',
      arch([[{ t: 'Signaling (WS)', s: 'SDP/ICE', c: AMB }, { t: 'WebRTC', s: 'PeerConnection' }, { t: 'SFU', s: 'forwards streams', c: VIO }], [{ t: 'getUserMedia', s: 'cam/mic + devices' }, { t: 'Tile grid', s: 'render visible only', c: TEAL }, { t: 'Screen share', s: 'getDisplayMedia' }]])),
    sec(2, 'Approaches'),
    { t: 'approaches', title: 'Topology', items: [
      { name: 'Mesh (P2P)', body: 'Everyone connects to everyone.', pros: ['No media server'], cons: ['O(n²) uploads — dies past ~4'], pick: 'Tiny calls.' },
      { name: 'SFU (recommended)', body: 'Each client sends once to a server that forwards.', pros: ['Scales to many', 'Per-stream control + simulcast'], cons: ['Needs media infra'], pick: 'Group calls.' },
      { name: 'MCU', body: 'Server mixes into one stream.', pros: ['Cheap client'], cons: ['Server CPU heavy, less flexible'], pick: 'Constrained clients.' }] },
    sec(3, 'Performance & a11y'),
    ul('Render only on-screen tiles; pause/downscale (low simulcast layer) for off-screen/small tiles; audio-only fallback under low bandwidth.', 'Keyboard controls, live captions, focus management, visible speaking indicators (not color-only).'),
    links('net', 'perf', 'web'),
    sec(4, 'Security'),
    ul('DTLS-SRTP encrypts media; authenticate join; waiting-room/permissions; optional E2EE with key exchange.'),
    links('net'),
    key('One-line summary', 'WebRTC + SFU + simulcast; render/decode only visible tiles, downscale the rest; getUserMedia/DisplayMedia; DTLS-SRTP + access control.'),
  ],
};

const airbnb = {
  id: 'airbnb', title: 'Travel Booking (Airbnb)',
  tagline: 'Search + filters + map, listing pages (SSR/SEO), and a multi-step booking funnel.',
  blocks: [
    key('Core challenge', 'A <strong>search experience</strong> where filters, results, and a map stay in sync (and in the URL), <strong>SSR</strong> listing pages for SEO, and a reliable, accessible <strong>booking funnel</strong> with payments.'),
    sec(1, 'Requirements'),
    ul('<strong>Functional:</strong> search with filters + dates + guests, results list synced to a map, listing detail, availability calendar, booking + payment.', '<strong>Non-functional:</strong> SEO-friendly listings, fast results, shareable/back-button-safe state, secure payments, accessible.'),
    dia('Architecture', 'Filters live in URL state and drive a results API; the list and map share state and refetch on viewport move; listing pages are SSR; booking is a guarded multi-step flow.',
      arch([[{ t: 'Filters', s: 'URL state', c: AMB }, { t: 'Results API', s: 'paged' }, { t: 'List + Map', s: 'synced, debounced', c: TEAL }], [{ t: 'Listing page', s: 'SSR / ISR', c: VIO }, { t: 'Availability', s: 'calendar' }, { t: 'Booking funnel', s: 'steps + payment' }]])),
    sec(2, 'Key decisions'),
    ul('Filter/search state in the <strong>URL</strong> (shareable, back/forward-safe, SSR-hydratable).', 'List ⇄ map sync: debounce map-move, fetch by viewport bounds, highlight on hover both ways.', 'SSR/ISR listing pages for SEO + fast first paint; CSR for the interactive funnel.'),
    sec(3, 'Performance, a11y, security'),
    ul('Image optimization (srcset, lazy, blur-up); code-split the funnel and map; prefetch listing on hover.', 'Accessible date picker + forms; map has a non-map list alternative; focus management between steps.', 'Payments tokenized client-side (e.g., hosted fields) — no raw card data touches your servers; CSRF protection on mutations.'),
    links('render', 'perf', 'net', 'web'),
    key('One-line summary', 'URL-driven filters; viewport-synced list+map with debounced fetch; SSR/ISR listings for SEO; guarded multi-step funnel with tokenized payments.'),
  ],
};

const amazon = {
  id: 'amazon', title: 'E-commerce (Amazon)',
  tagline: 'Catalog, search, product pages (SEO), cart, and a reliable checkout.',
  blocks: [
    key('Core challenge', 'SEO-critical, fast <strong>product/listing pages</strong> (SSR/streaming), a <strong>cart</strong> that is optimistic yet consistent across tabs/devices, and a robust multi-step <strong>checkout</strong>.'),
    sec(1, 'Requirements'),
    ul('<strong>Functional:</strong> search + filters, listing (PLP) + product (PDP) pages, add-to-cart, cart, checkout, reviews, recommendations.', '<strong>Non-functional:</strong> SEO, fast TTFB/LCP, resilient checkout, consistent cart, accessible, secure payments.'),
    dia('Architecture', 'PLP/PDP are server-rendered for SEO/first paint; the cart is server-synced with optimistic updates; checkout is a guarded step machine.',
      arch([[{ t: 'Search / Catalog API', s: '', c: AMB }, { t: 'PLP', s: 'SSR + facets', c: VIO }, { t: 'PDP', s: 'SSR + streaming', c: VIO }], [{ t: 'Cart', s: 'optimistic + synced', c: TEAL }, { t: 'Checkout', s: 'multi-step FSM' }, { t: 'Payments', s: 'tokenized' }]])),
    sec(2, 'Key decisions'),
    ul('<strong>SSR/SSG</strong> PDP/PLP for SEO + LCP; stream the shell, defer reviews/recommendations.', 'Cart: server-authoritative with optimistic UI; reconcile across tabs (storage events) and devices (on login merge).', 'Checkout as a resumable step machine; idempotent order creation.'),
    sec(3, 'Performance, a11y, security'),
    ul('Image optimization, route/code splitting, prefetch on hover, edge caching of catalog pages.', 'Accessible forms with clear errors; focus moves to first error; status announced.', 'Tokenized payments (PCI scope off your servers); sanitize reviews (XSS); CSRF on cart/checkout.'),
    links('render', 'perf', 'net', 'web'),
    key('One-line summary', 'SSR/streaming PDP/PLP for SEO+LCP; optimistic server-authoritative cart synced across tabs/devices; resumable idempotent checkout; tokenized payments.'),
  ],
};

const sheets = {
  id: 'sheets', title: 'Collaborative Spreadsheet (Sheets)',
  tagline: 'A virtualized 100k-cell grid with a formula dependency engine and real-time collaboration.',
  blocks: [
    key('Core challenge', 'Three stacked problems: a <strong>2-D virtualized grid</strong> (rows × columns), a <strong>formula engine</strong> that recalculates via a dependency graph, and <strong>collaborative</strong> cell edits.'),
    sec(1, 'Requirements'),
    ul('<strong>Functional:</strong> huge grid, edit cells, formulas + references, selection/range ops, freeze panes, multi-user editing.', '<strong>Non-functional:</strong> smooth scroll/typing over 100k+ cells, fast incremental recalc, convergent collaboration.'),
    dia('Architecture', 'A sparse cell model feeds a dependency-graph formula engine; only visible cells render (often to canvas); a collab engine syncs cell ops.',
      arch([[{ t: 'Cell model', s: 'sparse map', c: TEAL }, { t: 'Formula engine', s: 'dependency DAG', c: VIO }, { t: 'Renderer', s: 'canvas / windowed DOM' }], [{ t: '2-D virtualization', s: 'row+col windowing' }, { t: 'Collab (WS)', s: 'CRDT/OT on cells', c: AMB }, { t: 'Worker', s: 'heavy recalc' }]])),
    sec(2, 'Key decisions'),
    ul('Render only the visible cell window (canvas at extreme scale); recycle/translate the viewport.', 'Recalc only <strong>dirty</strong> cells: build a dependency DAG, topologically order, propagate changes; detect cycles.', 'Collaborate at the cell level (CRDT/OT); offload large recalcs to a Web Worker.'),
    links('perf', 'render', 'dsa', 'async'),
    sec(3, 'Performance & edge cases'),
    ul('Incremental, memoized recalculation; batch UI updates per frame.', 'Cycle detection (<code>#REF!</code>/error state); huge ranges; lazy-load far regions.'),
    sec(4, 'A11y & security'),
    ul('Grid keyboard navigation (arrows/tab), cell announcements, focus management; canvas needs an accessible cell model.', 'Sanitize cell content; authorize per-sheet; never eval untrusted formula text — parse to an AST.'),
    links('web', 'net'),
    key('One-line summary', '2-D windowed grid (canvas at scale) + dependency-DAG incremental recalc (cycle-safe, worker-offloaded) + cell-level CRDT/OT collaboration.'),
  ],
};

const instagram = {
  id: 'instagram', title: 'Photo Sharing (Instagram)',
  tagline: 'A media feed, stories, an explore grid, and client-side upload processing.',
  blocks: [
    key('Core challenge', 'Media-heavy <strong>feed</strong> + <strong>stories</strong> (preload + gestures + progress) + an <strong>upload</strong> pipeline that resizes/compresses on the client and strips EXIF before sending.'),
    sec(1, 'Requirements'),
    ul('<strong>Functional:</strong> feed (photos/video/carousels), stories with timers, explore grid, like/comment, upload + edit.', '<strong>Non-functional:</strong> fast media, smooth stories, low upload data, no layout shift, accessible.'),
    dia('Architecture', 'A cursor feed virtualizes; a stories player preloads the next item; uploads are resized/compressed/EXIF-stripped client-side then chunk-uploaded.',
      arch([[{ t: 'Feed API', s: 'cursor', c: AMB }, { t: 'Virtualized feed', s: 'lazy media', c: TEAL }, { t: 'Explore grid', s: 'windowed' }], [{ t: 'Stories player', s: 'preload + gestures', c: VIO }, { t: 'Upload', s: 'resize→compress→strip EXIF' }, { t: 'Chunked upload', s: 'resumable' }]])),
    sec(2, 'Key decisions'),
    ul('Client-side image processing via <code>&lt;canvas&gt;</code>/OffscreenCanvas (resize, compress, strip GPS/EXIF) before upload.', 'Stories: preload the next 1–2 media, timed progress, pause on hold, swipe gestures, keyboard.', 'Respect autoplay policies (muted, in-view via IntersectionObserver).'),
    sec(3, 'Performance, a11y, security'),
    ul('Responsive <code>srcset</code>, lazy-load, reserve dimensions; virtualize feed/grid; resumable chunked uploads with progress.', 'Alt text, captions, focus management in stories, reduced-motion.', 'Strip EXIF/GPS (privacy); sanitize captions; validate/limit media types and size server-side.'),
    links('perf', 'render', 'web', 'net'),
    key('One-line summary', 'Virtualized media feed + preloading stories player + client-side resize/compress/EXIF-strip with chunked resumable upload; lazy responsive media.'),
  ],
};

const outlook = {
  id: 'outlook', title: 'Email Client (Outlook)',
  tagline: 'A 3-pane client: virtualized message list, threaded reading, offline, and safe HTML-email rendering.',
  blocks: [
    key('Core challenge', 'A <strong>virtualized list</strong> of thousands of messages, <strong>threading</strong>, <strong>offline</strong> via IndexedDB, and the big one: rendering <strong>untrusted HTML email</strong> safely.'),
    sec(1, 'Requirements'),
    ul('<strong>Functional:</strong> folders, message list, reading pane, threading, compose, search, labels, offline.', '<strong>Non-functional:</strong> smooth huge lists, fast switching, works offline, secure email rendering, accessible.'),
    dia('Architecture', 'A mail API hydrates an IndexedDB-backed store; a virtualized list + thread render; bodies render in a sandboxed iframe; compose goes through an outbox.',
      arch([[{ t: 'Mail API', s: 'sync', c: AMB }, { t: 'Local store', s: 'IndexedDB', c: TEAL }, { t: 'Virtualized list', s: 'threaded', c: TEAL }], [{ t: 'Reading pane', s: 'sandboxed iframe', c: VIO }, { t: 'Compose / outbox', s: 'optimistic' }, { t: 'Search', s: 'local + server' }]])),
    sec(2, 'Key decisions'),
    ul('Three-pane layout; virtualize the message list; lazy-load bodies; prefetch on hover.', 'Offline-first: IndexedDB is the source of truth, reconcile on reconnect; outbox for sends.', '<strong>Render email HTML in a sandboxed <code>&lt;iframe&gt;</code></strong> with sanitization + CSP; block remote images by default (privacy/tracking pixels) with an explicit "load images".'),
    links('perf', 'web', 'net'),
    sec(3, 'A11y & security'),
    ul('List/tree keyboard navigation + shortcuts; focus retention on virtualization; announce new mail.', 'Sanitize + sandbox HTML email; strip scripts; neutralize <code>javascript:</code>; CSP; block auto-loading remote content.'),
    links('web', 'net'),
    key('One-line summary', '3-pane, virtualized threaded list, IndexedDB offline + outbox; render untrusted email in a sandboxed sanitized iframe with remote images blocked by default.'),
  ],
};

const mediaEditor = {
  id: 'mediaeditor', title: 'Image / Video Editor',
  tagline: 'Canvas-based editing with layers, GPU filters, and heavy processing kept off the main thread.',
  blocks: [
    key('Core challenge', 'High-performance pixel/vector editing: a <strong>layer model</strong>, <strong>GPU-accelerated filters</strong> (WebGL), and heavy work moved to <strong>workers/WASM</strong> so the UI stays at 60fps; video adds frame decoding (WebCodecs).'),
    sec(1, 'Requirements'),
    ul('<strong>Functional:</strong> import media, layers, crop/transform, filters/adjustments, text/shapes, undo/redo, export; (video) trim, timeline, effects.', '<strong>Non-functional:</strong> responsive editing on large media, non-destructive edits, fast preview, reliable export.'),
    dia('Architecture', 'Imported media becomes a layered document; a WebGL/Canvas renderer composites; filters and encode/decode run in workers/WASM; export encodes the result.',
      arch([[{ t: 'Import', s: 'file / WebCodecs' }, { t: 'Editor model', s: 'layers (non-destructive)', c: TEAL }, { t: 'Renderer', s: 'WebGL / Canvas', c: VIO }], [{ t: 'Filters', s: 'shaders / WASM', c: AMB }, { t: 'Worker / OffscreenCanvas', s: 'off main thread' }, { t: 'Export', s: 'encode' }]])),
    sec(2, 'Approaches'),
    { t: 'approaches', title: 'Processing surface', items: [
      { name: 'Canvas 2D (main thread)', body: 'Simple pixel ops.', pros: ['Easy'], cons: ['Blocks UI on big images', 'No GPU'], pick: 'Light edits.' },
      { name: 'WebGL shaders', body: 'Filters as GPU fragment shaders.', pros: ['Real-time on large media'], cons: ['Shader complexity'], pick: 'Real-time filters.' },
      { name: 'Worker + WASM + OffscreenCanvas (recommended)', body: 'Heavy decode/encode/processing off the main thread.', pros: ['UI stays responsive', 'Native-speed via WASM'], cons: ['Most setup'], pick: 'Serious editor.' }] },
    sec(3, 'Performance & edge cases'),
    ul('Non-destructive layer/effect stack; debounce live preview; render at preview resolution, export at full.', 'Tile very large images; virtualize the video timeline; cap memory; revoke object URLs.'),
    links('perf', 'render', 'dsa', 'async'),
    sec(4, 'A11y & security'),
    ul('Keyboard-operable tools and accessible controls; the canvas needs an accessible description/layer list.', 'Process locally where possible; validate file types/sizes; strip metadata on export; sandbox any third-party plugins.'),
    links('web', 'net'),
    key('One-line summary', 'Non-destructive layer model; WebGL filters; OffscreenCanvas + Worker + WASM for heavy decode/encode; preview-res live, full-res export; tiling for huge media.'),
  ],
};

const workflow = {
  id: 'workflow', title: 'Workflow Tool (Zapier / n8n)',
  tagline: 'A node-based automation builder: an infinite canvas DAG editor with config and run state.',
  blocks: [
    key('Core challenge', 'A <strong>node graph editor</strong> on an infinite pan/zoom canvas: draggable nodes and connections form a <strong>DAG</strong> you must keep acyclic and valid, with per-node config and live run status.'),
    sec(1, 'Requirements'),
    ul('<strong>Functional:</strong> add/connect/move nodes (trigger → actions), config panel per node, validation, test/run with per-node status, save/version.', '<strong>Non-functional:</strong> smooth drag/zoom with many nodes, no invalid graphs (cycles), clear run feedback, accessible.'),
    dia('Architecture', 'A palette feeds a pan/zoom canvas backed by a DAG model; selecting a node opens a config panel; a run engine streams per-node status back onto the graph.',
      arch([[{ t: 'Palette / toolbar', s: '', c: AMB }, { t: 'Canvas', s: 'pan/zoom + culling', c: TEAL }, { t: 'Graph model', s: 'DAG (nodes+edges)', c: VIO }], [{ t: 'Node config panel', s: 'schema-driven form' }, { t: 'Validation', s: 'cycle + type check' }, { t: 'Run engine', s: 'per-node status' }]])),
    sec(2, 'Key decisions'),
    ul('Render nodes as DOM/SVG for easy events/a11y at modest scale; switch to Canvas + culling for large graphs.', 'Model as a <strong>DAG</strong>: adjacency list + topological order; reject edges that introduce a <strong>cycle</strong> (DFS/Kahn check) on connect.', 'Config forms are schema-driven (JSON-schema → fields); validate inputs and edge type-compatibility.'),
    links('render', 'dsa', 'perf'),
    sec(3, 'Performance & a11y'),
    ul('Cull off-screen nodes/edges; batch edge redraws; <code>requestAnimationFrame</code> for drag; memoize node components; virtualize large graphs.', 'Keyboard add/connect/navigate nodes; focus management; accessible names; status announced (not color-only).'),
    links('web'),
    sec(4, 'Security & edge cases'),
    ul('Validate/sanitize node config; never execute arbitrary client code; run untrusted steps server-side/sandboxed.', 'Orphan nodes, disconnected triggers, partial runs, and undo/redo of graph mutations.'),
    links('net'),
    key('One-line summary', 'Infinite pan/zoom canvas + DAG model with cycle-rejecting validation; schema-driven config; culling/virtualization + rAF for scale; status streamed onto the graph.'),
  ],
};

const notif = {
  id: 'notif', title: 'Notifications & activity inbox',
  tagline: 'Real-time bell with unread counts, a paginated inbox, and reliable read-state across tabs.',
  blocks: [
    key('Core challenge', 'A notifications system is a <strong>real-time unread counter</strong> plus a <strong>paginated, mark-readable inbox</strong>. The hard parts are keeping the badge accurate across tabs and reconnects, updating read-state optimistically, and not hammering the server when many notifications arrive at once.'),
    sec(1, 'Requirements'),
    ul(
      '<strong>Functional:</strong> bell with unread count, dropdown of recent items, full inbox with infinite scroll, mark one / mark all read, deep-link to each source.',
      '<strong>Non-functional:</strong> near-real-time delivery, accurate count across tabs, recovers after offline/reconnect, accessible and announced politely.'),
    dia('Architecture', 'A WebSocket pushes new-notification pings; a normalized store holds items; read-state is optimistic and reconciled.',
      arch([[{ t: 'WebSocket', s: 'pings + count', c: AMB }, { t: 'Notif store', s: 'normalized by id', c: TEAL }, { t: 'Inbox API', s: 'cursor paginated' }], [{ t: 'Bell + badge' }, { t: 'Dropdown', s: 'recent N' }, { t: 'Read-state', s: 'optimistic + sync', c: VIO }]])),
    sec(2, 'Key decisions'),
    { t: 'decision', title: 'Decision tree', items: [
      { cond: 'Real-time transport', pick: 'WebSocket for pings; fall back to polling (every ~60s) when the socket is down.' },
      { cond: 'What a ping carries', pick: 'A lightweight signal (new id / count), then fetch details lazily — keeps the socket cheap and resilient.' },
      { cond: 'Count accuracy across tabs', pick: 'Broadcast read events via BroadcastChannel / storage so every tab updates without refetching.' } ] },
    sec(3, 'Data & API'),
    { t: 'table', title: 'API', headers: ['Method', 'Path', 'Notes'], rows: [
      ['GET', '/notifications?cursor=', 'Cursor-paginated list; also returns unread count'],
      ['POST', '/notifications/read', 'Mark ids (or all) read; optimistic, reconcile on ack'],
      ['WS', 'notif:new', 'Push id + new unread count, not full bodies'] ] },
    sec(4, 'Performance & resilience'),
    ul('Coalesce bursts of pings; cap the dropdown to recent N and lazy-load the full inbox.', 'On reconnect, fetch the count once and diff rather than replaying every missed event.', 'Virtualize the full inbox list and memoize rows.'),
    links('async', 'perf'),
    sec(5, 'Accessibility'),
    ul('Bell is a button exposing the unread count via <code>aria-label</code>; new items announced through a polite live region; the dropdown is a focus-trapped menu closable with Escape.'),
    links('web'),
    key('One-line summary', 'WebSocket pings (poll fallback) to a normalized store, badge + virtualized inbox; optimistic read-state synced across tabs; announce politely; lazy bodies.'),
  ],
};

const dashboard = {
  id: 'dashboard', title: 'Analytics dashboard',
  tagline: 'Many widgets, shared date-range and segment filters, heavy data and exports, kept fast.',
  blocks: [
    key('Core challenge', 'A dashboard fans <strong>one set of filters</strong> out to <strong>many independent widgets</strong>, each fetching and rendering its own (often large) dataset. The job is to share filter state, avoid waterfalls and duplicate fetches, keep charts at 60fps, and stay responsive while data streams in.'),
    sec(1, 'Requirements'),
    ul(
      '<strong>Functional:</strong> grid of chart/table widgets, global date-range + segment filters, drill-down, CSV/PNG export, saved views.',
      '<strong>Non-functional:</strong> fast initial paint, no UI freeze on big aggregations, cached so re-filtering is instant, accessible charts.'),
    dia('Architecture', 'Shared filter state drives a cached query layer; each widget subscribes and renders independently; heavy work runs off the main thread.',
      arch([[{ t: 'Filter store', s: 'range · segments', c: AMB }, { t: 'Query cache', s: 'keyed by filter+widget', c: VIO }, { t: 'Fetch layer', s: 'batched / parallel' }], [{ t: 'Widget grid' }, { t: 'Chart renderer', s: 'canvas for big series', c: TEAL }, { t: 'Worker', s: 'aggregate / CSV', c: GRN }]])),
    sec(2, 'Approaches'),
    { t: 'approaches', title: 'Rendering many data points', items: [
      { name: 'SVG charts', body: 'One node per point.', pros: ['Crisp', 'Easy interactivity + a11y'], cons: ['Falls over past ~1-2k nodes'], pick: 'Small / medium series.' },
      { name: 'Canvas', body: 'Draw the series imperatively.', pros: ['Tens of thousands of points', '60fps'], cons: ['Manual hit-testing + a11y'], pick: 'Large / dense time series.' },
      { name: 'Server-side downsampling', body: 'Bucket/aggregate before sending.', pros: ['Tiny payloads', 'Fast paint'], cons: ['Less client-side zoom flexibility'], pick: 'Huge ranges; pair with canvas.' } ] },
    sec(3, 'Data & caching'),
    ul('Key the cache by (widget + serialized filters) so returning to a prior view is instant; dedupe in-flight requests.', 'Batch widget queries on a filter change to avoid a request storm; render each widget as its data lands, never all-or-nothing.', 'Stale-while-revalidate: show cached data immediately, refresh in the background.'),
    links('perf', 'async'),
    sec(4, 'Performance'),
    ul('Run aggregation and CSV building in a Web Worker so the grid never freezes.', 'Memoize derived series; virtualize big tables; lazy-mount off-screen widgets.', 'Debounce filter changes and cancel superseded fetches with AbortController.'),
    links('perf'),
    sec(5, 'Accessibility'),
    ul('Every chart needs a text alternative or data table; never encode meaning by colour alone; keyboard-navigable legends and tooltips; respect reduced-motion for transitions.'),
    links('web'),
    key('One-line summary', 'Shared filter store to a filter-keyed query cache (SWR + dedupe), independent widgets; canvas + worker for heavy series; render as data lands; chart text alternatives.'),
  ],
};

const designSys = {
  id: 'designsys', title: 'Design system & component library',
  tagline: 'Themeable, accessible, tree-shakeable components shared across many apps and teams.',
  blocks: [
    key('Core challenge', 'A design system is a <strong>versioned, shared dependency</strong> consumed by many apps. The hard parts are theming via tokens, baking accessibility into every primitive, keeping the bundle tree-shakeable and SSR-safe, and evolving the API without breaking every consumer.'),
    sec(1, 'Requirements'),
    ul(
      '<strong>Functional:</strong> primitives (button, input, modal, menu, etc.), design tokens + theming, docs/playground, light/dark and brand themes.',
      '<strong>Non-functional:</strong> accessible by default, tree-shakeable, SSR-safe, semantically versioned, consistent across the suite.'),
    dia('Architecture', 'Tokens feed themed primitives; components ship as tree-shakeable ESM; a docs site documents and tests them.',
      arch([[{ t: 'Design tokens', s: 'color · space · type', c: AMB }, { t: 'Primitives', s: 'a11y baked in', c: TEAL }, { t: 'Theme provider', s: 'CSS variables', c: VIO }], [{ t: 'ESM build', s: 'tree-shakeable' }, { t: 'Docs / playground' }, { t: 'Tests', s: 'a11y + visual', c: GRN }]])),
    sec(2, 'Key decisions'),
    { t: 'decision', title: 'Decision tree', items: [
      { cond: 'Theming mechanism', pick: 'CSS custom properties from tokens — runtime theme switch with no rebuild, and SSR-safe.' },
      { cond: 'Controlled vs uncontrolled', pick: 'Support both: uncontrolled by default for ergonomics, controlled props for power users.' },
      { cond: 'Styling approach', pick: 'Prefer build-time / zero-runtime CSS over heavy runtime CSS-in-JS for bundle size and SSR.' } ] },
    sec(3, 'API & versioning'),
    ul('Per-component entry points plus <code>sideEffects:false</code> so unused components shake out of consumer bundles.', 'Semantic versioning; deprecate with codemods and console warnings before removal.', 'Polymorphic <code>as</code> prop and forwarded refs; spread remaining props onto the underlying element.'),
    links('js'),
    sec(4, 'Accessibility'),
    ul('Bake in focus management, roving tabindex for composites, correct ARIA roles and labelling, so consumers cannot forget it.', 'Test with axe and real screen readers; document the keyboard model for each component.'),
    links('web'),
    sec(5, 'Quality & DX'),
    ul('Visual-regression and interaction tests in CI; a living docs site is the contract between the system and its consumers.', 'Strong TypeScript types are part of the public API — treat type changes as potentially breaking.'),
    key('One-line summary', 'Tokens to CSS-variable theming and accessible primitives; tree-shakeable SSR-safe ESM; controlled + uncontrolled; semver + codemods; visual/a11y tests as the contract.'),
  ],
};

export const moreCases = [
  newsFeed, messenger, pinterest, gdocs, netflix, figma, spotify, zoom,
  airbnb, amazon, sheets, instagram, outlook, mediaEditor, workflow,
  notif, dashboard, designSys,
];
