// HTML & Web Platform glossary — semantics, document metadata, media, forms,
// web components, and accessibility primitives for senior frontend interview
// prep. Each entry is its own indexable page: a short one-line definition (used
// in the index list and as the SEO meta description), a body of authored
// blocks, optional deep-links into the practice drills, and a few related-term
// cross-links. All prose is original and cross-checked against the documented
// behaviour of the HTML Living Standard / WHATWG / MDN; no text is reproduced
// from any source.
//
// Block vocab (shared with glossaryCore.js):
//   { t:'p'|'h'|'ul'|'ol'|'note'|'warn', v }   prose ('p'/list items may carry authored inline HTML; escape a bare < as &lt;)
//   { t:'code', v, caption? }                   static, highlighted code
//   { t:'cssdemo', html, css, caption? }        live-rendered HTML/CSS in a sandboxed iframe
//
// Entry shape:
//   { term, slug, aliases?, categories[1..3], short, blocks[], practice[0..3], see[3..5] }

export const glossaryHtml = [
  {
    term: 'Semantic HTML',
    slug: 'semantic-html',
    aliases: ['semantic markup', 'semantic elements'],
    categories: ['HTML', 'Accessibility'],
    short: 'Choosing elements by meaning, not appearance, so structure is machine-readable.',
    blocks: [
      { t: 'p', v: '<strong>Semantic HTML</strong> means picking each element for what its content <em>is</em> rather than how it should look. A <code>&lt;button&gt;</code>, a <code>&lt;nav&gt;</code>, an <code>&lt;article&gt;</code> — each carries built-in meaning that browsers, assistive technology, and search engines understand without any extra work from you.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Every semantic element maps to a role and a set of default behaviours in the accessibility tree. A <code>&lt;button&gt;</code> is focusable, fires on Enter and Space, and announces itself as a button to a screen reader. A stack of styled <code>&lt;div&gt;</code>s gives you none of that for free — you would have to re-implement focus, keyboard handling, and roles by hand. Semantics is the difference between describing meaning once and reconstructing it everywhere.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'The same panel, written for meaning rather than for looks.', v: `<!-- Meaningful: structure is conveyed by the elements themselves -->
<article>
  <header>
    <h2>Release notes</h2>
  </header>
  <p>We shipped semantic landmarks this week.</p>
  <footer>
    <button type="button">Share</button>
  </footer>
</article>

<!-- Div soup: looks identical, communicates nothing -->
<div class="article">
  <div class="header"><div class="title">Release notes</div></div>
  <div class="body">We shipped semantic landmarks this week.</div>
  <div class="button" onclick="share()">Share</div>
</div>` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Free accessibility — roles, focus, and keyboard behaviour come built in with the right element.',
        'Document outline and landmarks that let assistive tech jump between regions.',
        'Better SEO and link previews, since crawlers read structure from the tags.',
        'Less CSS and JavaScript — you are not rebuilding behaviour the platform already provides.',
      ] },
      { t: 'warn', v: 'A <code>&lt;div onclick&gt;</code> is not a button: it is not focusable, does not respond to the keyboard, and announces nothing. If you must style a non-interactive element as interactive, you owe it <code>role</code>, <code>tabindex</code>, and key handlers — far more work than reaching for the real element in the first place.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['landmark-roles', 'accessibility-tree', 'tabindex', 'details-summary'],
  },
  {
    term: 'Doctype',
    slug: 'doctype',
    aliases: ['doctype html', 'document type declaration'],
    categories: ['HTML', 'Web Platform'],
    short: 'The first line that tells the browser to render in standards mode.',
    blocks: [
      { t: 'p', v: 'The <strong>doctype</strong> is the <code>&lt;!DOCTYPE html&gt;</code> declaration at the very top of an HTML document. Its one job today is to opt the browser into <em>standards mode</em> rather than the legacy quirks mode kept around for ancient pages.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'When a browser parses a page it picks a rendering mode based on the doctype. A valid <code>&lt;!DOCTYPE html&gt;</code> selects standards mode, where layout follows the modern CSS specifications. A missing or malformed doctype drops the page into quirks mode, which emulates 1990s bugs — most notoriously a different box model where <code>width</code> includes padding and borders. There is also an "almost standards" mode that differs only in inline-image spacing inside table cells.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'The modern doctype is short, case-insensitive, and takes no version.', v: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Standards mode</title>
  </head>
  <body>
    <!-- document.compatMode === 'CSS1Compat' in standards mode -->
    <!-- it would be 'BackCompat' in quirks mode -->
  </body>
</html>` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Guaranteeing the standard box model and predictable, spec-compliant layout.',
        'Avoiding quirks-mode surprises like collapsed margins behaving differently.',
        'Checking the active mode at runtime via <code>document.compatMode</code>.',
      ] },
      { t: 'warn', v: 'The doctype must be the literal first thing in the document — even a stray comment, BOM, or blank server template line above it can trip some browsers into quirks mode. Unlike the old HTML 4 / XHTML doctypes, the HTML5 form carries no DTD and no version number; there is nothing to memorise beyond the seven characters of <code>DOCTYPE html</code>.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['box-model', 'viewport-meta', 'semantic-html', 'specificity'],
  },
  {
    term: 'Viewport meta tag',
    slug: 'viewport-meta',
    aliases: ['viewport meta', 'meta viewport', 'responsive meta tag'],
    categories: ['HTML', 'CSS', 'Performance'],
    short: 'A meta tag that makes mobile browsers lay out pages at device width.',
    blocks: [
      { t: 'p', v: 'The <strong>viewport meta tag</strong> tells a mobile browser how wide to make the layout viewport and whether to scale the page. Without it, phones pretend to be a ~980px desktop and shrink the result to fit, leaving text tiny — the tag is what makes responsive design actually responsive.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Mobile browsers separate the <em>layout viewport</em> (the width CSS lays out against) from the <em>visual viewport</em> (what is on screen). <code>width=device-width</code> sets the layout viewport to the device’s own CSS pixel width, so a media query of <code>max-width: 600px</code> matches a 390px phone as you would expect. <code>initial-scale=1</code> sets the starting zoom to 1:1 so one CSS pixel maps to one device-independent pixel.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'The canonical responsive viewport declaration goes in the head.', v: `<meta name="viewport" content="width=device-width, initial-scale=1" />

<!-- Optional, situational extras: -->
<!-- viewport-fit=cover  — extend under notches/safe areas on modern phones -->
<!-- maximum-scale, user-scalable=no — restrict zoom (avoid: hurts accessibility) -->` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'The foundation of every responsive layout — media queries are meaningless without it.',
        'Mapping CSS pixels 1:1 to device-independent pixels so designs are not auto-shrunk.',
        '<code>viewport-fit=cover</code> plus the <code>env(safe-area-inset-*)</code> values to draw under notches.',
      ] },
      { t: 'warn', v: 'Do not set <code>user-scalable=no</code> or a tight <code>maximum-scale</code> to "lock" the design — it disables pinch-to-zoom and is a genuine accessibility failure for low-vision users. Let people zoom; design so the layout copes when they do.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['doctype', 'core-web-vitals', 'srcset-sizes', 'box-model'],
  },
  {
    term: 'data-* attributes',
    slug: 'data-attributes',
    aliases: ['data attributes', 'dataset', 'custom data attributes'],
    categories: ['HTML', 'JavaScript', 'Web Platform'],
    short: 'A standard way to attach custom data to elements and read it via dataset.',
    blocks: [
      { t: 'p', v: '<strong>data-* attributes</strong> are the sanctioned mechanism for storing custom, page-private data directly on HTML elements. Any attribute prefixed with <code>data-</code> is valid HTML and is exposed to JavaScript through the element’s <code>dataset</code> property.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Each <code>data-*</code> attribute maps to a camelCased key on <code>element.dataset</code>: <code>data-user-id</code> becomes <code>dataset.userId</code>. Reading and writing <code>dataset</code> reflects straight back to the attribute, and values are always strings — there is no type coercion, so <code>data-count="3"</code> reads as the string <code>"3"</code>. The attributes are also matchable in CSS with <code>[data-state="open"]</code> selectors.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'One attribute, three ways to reach it: dataset, getAttribute, and CSS.', v: `<button data-action="delete" data-item-id="42">Remove</button>

<script>
  const btn = document.querySelector('button');
  console.log(btn.dataset.action);  // "delete"
  console.log(btn.dataset.itemId);  // "42"  (data-item-id -> itemId)
  btn.dataset.state = 'busy';       // sets data-state="busy"
</script>

<style>
  button[data-state="busy"] { opacity: 0.5; }
</style>` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Carrying identifiers for event delegation — read <code>event.target.dataset.id</code> on a shared listener.',
        'Driving CSS state with attribute selectors instead of toggling class names.',
        'Hooks for end-to-end tests (<code>data-testid</code>) that survive styling and copy changes.',
        'Passing small config from a server-rendered element to its enhancing script.',
      ] },
      { t: 'warn', v: 'Values are strings and the data lives in the DOM in plain sight, so do not stash large blobs, secrets, or your application’s source of truth there. <code>data-*</code> is for small, non-sensitive hints — not a state store, and never a place for anything a user should not see or tamper with.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['event-delegation', 'semantic-html', 'contenteditable', 'tabindex'],
  },
  {
    term: 'srcset & sizes',
    slug: 'srcset-sizes',
    aliases: ['srcset', 'sizes', 'responsive images'],
    categories: ['HTML', 'Performance', 'Network'],
    short: 'Image attributes that let the browser pick the right resolution for the layout.',
    blocks: [
      { t: 'p', v: '<strong>srcset</strong> and <strong>sizes</strong> turn a single <code>&lt;img&gt;</code> into a responsive image: you list several versions of the same picture at different widths, describe how big the image will render, and the browser downloads the most appropriate file for the device.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'With width descriptors, <code>srcset</code> lists candidate files tagged by their intrinsic pixel width (<code>photo-800.jpg 800w</code>). <code>sizes</code> tells the browser how wide the image will actually display at various breakpoints (<code>(max-width: 600px) 100vw, 400px</code>). The browser combines your <code>sizes</code> hint with the device’s pixel density and viewport to choose a candidate — <em>before</em> it has even applied CSS, which is why <code>sizes</code> exists at all.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Width descriptors plus a sizes hint let the browser fetch only what it needs.', v: `<img
  src="photo-800.jpg"
  srcset="photo-400.jpg 400w,
          photo-800.jpg 800w,
          photo-1600.jpg 1600w"
  sizes="(max-width: 600px) 100vw, 400px"
  alt="A harbour at dawn"
/>

<!-- For simple 1x/2x retina swaps, density descriptors are enough: -->
<img src="logo.png" srcset="logo.png 1x, logo@2x.png 2x" alt="Logo" />` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Shipping smaller files to phones and full-resolution files to large or high-DPI screens.',
        'Cutting bytes and improving Largest Contentful Paint without art-directing each layout.',
        'Density descriptors (<code>1x</code>/<code>2x</code>) for fixed-size assets like logos and icons.',
      ] },
      { t: 'warn', v: 'A wrong <code>sizes</code> value silently wastes bandwidth: claim <code>100vw</code> for an image that renders at 400px and the browser will fetch a needlessly large file. <code>sizes</code> is a promise about layout width — keep it in sync with your CSS, or the whole optimisation backfires.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['picture-element', 'lazy-loading-attr', 'core-web-vitals', 'alt-text'],
  },
  {
    term: 'picture element',
    slug: 'picture-element',
    aliases: ['picture', 'art direction', 'picture tag'],
    categories: ['HTML', 'Performance'],
    short: 'A wrapper that swaps image sources by media query or file format.',
    blocks: [
      { t: 'p', v: 'The <strong>&lt;picture&gt;</strong> element wraps one or more <code>&lt;source&gt;</code> candidates and a mandatory <code>&lt;img&gt;</code> fallback. Where <code>srcset</code> picks between sizes of the <em>same</em> image, <code>&lt;picture&gt;</code> lets you swap to genuinely different images or formats based on media queries or browser support.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'The browser walks the <code>&lt;source&gt;</code> children top to bottom and uses the first whose <code>media</code> condition matches and whose <code>type</code> it can decode. The inner <code>&lt;img&gt;</code> is not optional — it is the element that actually renders, supplies the <code>alt</code> text, and serves as the fallback when no source matches. This is "art direction": a cropped square for phones, a wide banner for desktop, or a modern format with a JPEG safety net.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Prefer AVIF, fall back to JPEG; serve a different crop on small screens.', v: `<picture>
  <!-- Format negotiation: first decodable type wins -->
  <source type="image/avif" srcset="hero.avif" />
  <source type="image/webp" srcset="hero.webp" />

  <!-- Art direction: a tighter crop below 600px -->
  <source media="(max-width: 600px)" srcset="hero-square.jpg" />

  <!-- Required fallback + the alt text live here -->
  <img src="hero.jpg" alt="Team standing on a rooftop" />
</picture>` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Serving next-gen formats (AVIF, WebP) with an automatic fallback for older browsers.',
        'Art direction — a different crop or composition for portrait phones versus wide desktops.',
        'Switching artwork at a breakpoint where simply scaling one image would look wrong.',
      ] },
      { t: 'warn', v: 'Reach for <code>&lt;picture&gt;</code> only when the sources genuinely differ in crop or format; if you just need the same photo at different resolutions, plain <code>&lt;img srcset&gt;</code> with <code>sizes</code> is simpler and lets the browser optimise more freely. And never drop the inner <code>&lt;img&gt;</code> — without it nothing renders and there is no <code>alt</code>.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['srcset-sizes', 'lazy-loading-attr', 'alt-text', 'core-web-vitals'],
  },
  {
    term: 'loading="lazy"',
    slug: 'lazy-loading-attr',
    aliases: ['lazy loading', 'loading lazy', 'native lazy load'],
    categories: ['HTML', 'Performance', 'Network'],
    short: 'A native attribute that defers offscreen images and iframes until needed.',
    blocks: [
      { t: 'p', v: 'The <strong>loading="lazy"</strong> attribute tells the browser to hold off fetching an <code>&lt;img&gt;</code> or <code>&lt;iframe&gt;</code> until it is about to scroll into view. It is built-in lazy loading — no IntersectionObserver, no library, just one attribute.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'With <code>loading="lazy"</code>, the browser skips the resource during initial load and begins fetching it as the user scrolls near it, using its own distance threshold. The default, <code>loading="eager"</code>, fetches immediately. Because the browser needs to reserve layout space for an image it has not downloaded yet, you should always provide <code>width</code> and <code>height</code> (or an aspect ratio) so deferred images do not cause layout shift.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Lazy-load below-the-fold media; keep dimensions to avoid layout shift.', v: `<!-- Offscreen image: defer until near the viewport -->
<img src="gallery-12.jpg" alt="Sunset over the bay"
     width="800" height="600" loading="lazy" />

<!-- Embedded iframe can be lazy too -->
<iframe src="https://example.com/map" loading="lazy"
        width="600" height="400" title="Venue map"></iframe>

<!-- The hero image stays eager so it is not delayed -->
<img src="hero.jpg" alt="" width="1200" height="500" loading="eager" />` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Long galleries, feeds, and articles where most images start below the fold.',
        'Heavy third-party iframes (maps, videos, embeds) that need not load up front.',
        'Cutting initial bytes and bandwidth, improving load time on data-constrained connections.',
      ] },
      { t: 'warn', v: 'Never lazy-load your above-the-fold or Largest Contentful Paint image — deferring it delays the very pixel the metric measures and makes the page feel slower. Lazy loading is for what the user has not reached yet; eagerly load (or even preload) what they see first.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['srcset-sizes', 'iframe', 'core-web-vitals', 'defer-vs-async'],
  },
  {
    term: 'defer vs async',
    slug: 'defer-vs-async',
    aliases: ['script defer', 'script async', 'async vs defer'],
    categories: ['HTML', 'Performance', 'Web Platform'],
    short: 'Two script attributes that control when external JS downloads and runs.',
    blocks: [
      { t: 'p', v: '<strong>defer</strong> and <strong>async</strong> are boolean attributes on <code>&lt;script src&gt;</code> that let the parser keep going while the script downloads, instead of blocking on it. They differ in <em>when</em> the script executes and whether execution order is preserved.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A plain <code>&lt;script&gt;</code> blocks parsing: the browser stops building the DOM, fetches the file, runs it, then resumes. <code>async</code> downloads in parallel and runs the moment it arrives — interrupting parsing whenever that happens, in no guaranteed order between scripts. <code>defer</code> also downloads in parallel but waits to run until parsing finishes, executing deferred scripts in document order, just before <code>DOMContentLoaded</code>.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Same files, three loading strategies with very different timing.', v: `<!-- Blocks the parser while it downloads AND runs -->
<script src="app.js"></script>

<!-- Downloads in parallel; runs ASAP, order NOT guaranteed -->
<script src="analytics.js" async></script>

<!-- Downloads in parallel; runs after parse, IN order -->
<script src="lib.js" defer></script>
<script src="app.js" defer></script>  <!-- runs after lib.js -->` },
      { t: 'h', v: 'When to use which' },
      { t: 'ul', v: [
        '<code>defer</code> — application code that touches the DOM or depends on other scripts; order matters.',
        '<code>async</code> — independent, self-contained scripts like analytics or ads where order is irrelevant.',
        'Neither — a tiny inline bootstrap that must run synchronously before anything else.',
        'ES modules (<code>type="module"</code>) are deferred by default, so they already behave like <code>defer</code>.',
      ] },
      { t: 'warn', v: 'Do not mark interdependent scripts <code>async</code> — they race, and a dependent may run before its dependency has loaded, throwing "is not defined". If load order matters, use <code>defer</code> (or modules). And both attributes are ignored on inline scripts that have no <code>src</code>.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['critical-rendering-path', 'lazy-loading-attr', 'core-web-vitals', 'event-loop'],
  },
  {
    term: 'dialog element',
    slug: 'dialog-element',
    aliases: ['dialog', 'modal', 'native modal'],
    categories: ['HTML', 'Accessibility', 'Web Platform'],
    short: 'A native element for modals with built-in focus trapping and backdrop.',
    blocks: [
      { t: 'p', v: 'The <strong>&lt;dialog&gt;</strong> element is the platform’s native modal. Calling <code>showModal()</code> opens it on the top layer with a backdrop, traps focus inside, makes the rest of the page inert, and closes on the Escape key — behaviour you would otherwise hand-build and frequently get wrong.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: '<code>showModal()</code> opens the dialog modally: it renders above all other content on the <em>top layer</em>, exposes a <code>::backdrop</code> pseudo-element you can style, and confines keyboard focus to its contents until it closes. <code>show()</code> opens it non-modally (no backdrop, no inertness). A <code>&lt;form method="dialog"&gt;</code> inside it closes the dialog on submit and records which button was used in <code>dialog.returnValue</code>.' },
      { t: 'cssdemo', caption: 'A real native modal — open it, press Escape, or click a button to close.', html: '<button id="open">Open dialog</button>\n<p id="result" aria-live="polite"></p>\n\n<dialog id="dlg">\n  <form method="dialog">\n    <h2>Confirm action</h2>\n    <p>Delete this draft? This cannot be undone.</p>\n    <menu>\n      <button value="cancel">Cancel</button>\n      <button value="confirm">Delete</button>\n    </menu>\n  </form>\n</dialog>\n\n<script>\n  const dlg = document.getElementById("dlg");\n  const result = document.getElementById("result");\n  document.getElementById("open").addEventListener("click", () => dlg.showModal());\n  dlg.addEventListener("close", () => {\n    result.textContent = "Closed with: " + (dlg.returnValue || "escape");\n  });\n</script>', css: 'dialog {\n  border: 1px solid #cbd5e1;\n  border-radius: 8px;\n  padding: 1.25rem;\n  max-width: 20rem;\n}\ndialog::backdrop {\n  background: rgba(15, 23, 42, 0.55);\n}\nmenu {\n  display: flex;\n  gap: 0.5rem;\n  justify-content: flex-end;\n  padding: 0;\n  margin: 1rem 0 0;\n}\nbutton {\n  padding: 0.4rem 0.8rem;\n  cursor: pointer;\n}' },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Confirmation prompts and alerts that should block interaction until answered.',
        'Forms and detail panels where focus must stay inside until dismissed.',
        'Replacing the accessibility-fragile <code>div</code>-based modal libraries of the past.',
      ] },
      { t: 'warn', v: 'Open a dialog only with <code>showModal()</code> if you want the modal behaviour — setting the <code>open</code> attribute directly, or calling <code>show()</code>, gives you a dialog with <em>no</em> backdrop, focus trap, or inertness, which defeats the point. Also give it an accessible name (an <code>&lt;h2&gt;</code> referenced by <code>aria-labelledby</code>) so screen readers announce what it is.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['details-summary', 'native-form-validation', 'tabindex', 'semantic-html'],
  },
  {
    term: 'details & summary',
    slug: 'details-summary',
    aliases: ['details', 'summary', 'disclosure widget', 'accordion'],
    categories: ['HTML', 'Accessibility'],
    short: 'A native disclosure widget that expands and collapses with no JavaScript.',
    blocks: [
      { t: 'p', v: 'The <strong>&lt;details&gt;</strong> element with a <strong>&lt;summary&gt;</strong> child is a built-in disclosure widget: a clickable label that toggles a panel of content open and closed. It is keyboard-accessible and announces its state to assistive tech with zero JavaScript.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'The <code>&lt;summary&gt;</code> is the always-visible label; everything else inside <code>&lt;details&gt;</code> is the collapsible content. The browser handles focus, the Enter/Space toggle, and the expanded/collapsed announcement. Adding the boolean <code>open</code> attribute makes it start expanded, and a <code>toggle</code> event fires whenever the state changes so you can react in script if needed.' },
      { t: 'cssdemo', caption: 'A native accordion — click each summary to expand, no script involved.', html: '<details open>\n  <summary>What is a disclosure widget?</summary>\n  <p>A control that shows or hides a section of content on demand.</p>\n</details>\n\n<details>\n  <summary>Does it need JavaScript?</summary>\n  <p>No. The open and close behaviour is entirely native.</p>\n</details>\n\n<details>\n  <summary>Is it accessible?</summary>\n  <p>Yes. It is focusable and announces its expanded state automatically.</p>\n</details>', css: 'details {\n  border: 1px solid #cbd5e1;\n  border-radius: 6px;\n  padding: 0.5rem 0.75rem;\n  margin-bottom: 0.5rem;\n}\nsummary {\n  cursor: pointer;\n  font-weight: 600;\n}\ndetails[open] summary {\n  margin-bottom: 0.5rem;\n}\np {\n  margin: 0;\n  color: #334155;\n}' },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'FAQs and accordions without pulling in a widget library.',
        'Progressive disclosure of advanced options or long details to reduce clutter.',
        '"Show more" expanders and collapsible sidebars or navigation groups.',
      ] },
      { t: 'warn', v: 'Content inside a closed <code>&lt;details&gt;</code> is hidden but still in the DOM, so in-page search (Ctrl+F) and find-on-page may not reveal it in every browser, and the hidden content is still downloaded. It is also not a substitute for a true modal — for that, reach for <code>&lt;dialog&gt;</code>. Style the marker carefully: removing it without a clear alternative affordance hides that the summary is interactive.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['dialog-element', 'semantic-html', 'accessibility-tree', 'tabindex'],
  },
  {
    term: 'Native form validation',
    slug: 'native-form-validation',
    aliases: ['form validation', 'constraint validation', 'html validation'],
    categories: ['HTML', 'Accessibility', 'Web Platform'],
    short: 'Built-in input constraints the browser checks before a form submits.',
    blocks: [
      { t: 'p', v: '<strong>Native form validation</strong> is the browser’s built-in constraint checking. Attributes like <code>required</code>, <code>type="email"</code>, <code>min</code>, <code>pattern</code>, and <code>maxlength</code> declare the rules, and the browser blocks submission and shows a message when an entry breaks one — no JavaScript required.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Each constraint sets a flag on the element’s <code>validity</code> object (<code>valueMissing</code>, <code>typeMismatch</code>, <code>patternMismatch</code>, and so on). On submit the browser runs the Constraint Validation API across the form; if any field is invalid it cancels submission, focuses the first offender, and shows a native bubble. You can also drive it from script with <code>checkValidity()</code>, <code>reportValidity()</code>, and customise the text with <code>setCustomValidity()</code>. CSS pseudo-classes <code>:valid</code>, <code>:invalid</code>, and <code>:user-invalid</code> let you style the states.' },
      { t: 'cssdemo', caption: 'Submit empty or with a bad email — the browser validates natively.', html: '<form id="f">\n  <label>Email\n    <input type="email" name="email" required placeholder="you@example.com" />\n  </label>\n  <label>Age (18 to 99)\n    <input type="number" name="age" min="18" max="99" required />\n  </label>\n  <button>Sign up</button>\n  <p id="ok" aria-live="polite"></p>\n</form>\n\n<script>\n  document.getElementById("f").addEventListener("submit", (e) => {\n    e.preventDefault();\n    document.getElementById("ok").textContent = "Valid! Submitted.";\n  });\n</script>', css: 'form { display: grid; gap: 0.75rem; max-width: 18rem; }\nlabel { display: grid; gap: 0.25rem; font-size: 0.9rem; }\ninput {\n  padding: 0.4rem;\n  border: 1px solid #cbd5e1;\n  border-radius: 4px;\n}\ninput:user-invalid { border-color: #dc2626; }\ninput:valid { border-color: #16a34a; }\nbutton { padding: 0.45rem; cursor: pointer; }\n#ok { color: #16a34a; margin: 0; }' },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Catching empty, malformed, or out-of-range entries before any network round-trip.',
        'Styling validity states with <code>:user-invalid</code> so errors show only after the user engages.',
        'Custom rules and messages via <code>setCustomValidity()</code> when the built-ins are not enough.',
      ] },
      { t: 'warn', v: 'Client-side validation is a usability convenience, never a security boundary — it is trivially bypassed by editing the DOM or posting directly. Always re-validate on the server. And prefer <code>:user-invalid</code> over <code>:invalid</code> for styling: <code>:invalid</code> flags a required field as wrong before the user has typed a single character.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['input-types', 'dialog-element', 'data-attributes', 'semantic-html'],
  },
  {
    term: 'Input types',
    slug: 'input-types',
    aliases: ['input type', 'html input types'],
    categories: ['HTML', 'Accessibility', 'Web Platform'],
    short: 'The type attribute that sets an input’s UI, keyboard, and validation.',
    blocks: [
      { t: 'p', v: 'The <strong>type</strong> attribute on <code>&lt;input&gt;</code> picks the kind of control you get. Beyond plain text it offers <code>email</code>, <code>number</code>, <code>date</code>, <code>tel</code>, <code>url</code>, <code>search</code>, <code>color</code>, <code>range</code>, and more — each bringing its own UI, mobile keyboard, and built-in validation.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'The type changes three things at once: the rendered widget (a date picker for <code>date</code>, a slider for <code>range</code>), the on-screen keyboard a mobile device shows (a numeric pad for <code>number</code>, an @-key for <code>email</code>), and the constraint the browser enforces (a <code>typeMismatch</code> if an <code>email</code> field does not contain a valid address). Unknown types degrade gracefully to <code>text</code>, so newer types are safe to use.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Type drives the widget, the mobile keyboard, and the validation.', v: `<input type="email" name="email" />     <!-- @-keyboard + format check -->
<input type="number" min="1" max="10" /> <!-- numeric keypad + range check -->
<input type="date" name="dob" />         <!-- native date picker -->
<input type="tel" name="phone" />        <!-- phone keypad, no format check -->
<input type="search" name="q" />         <!-- search styling + clear button -->
<input type="range" min="0" max="100" /> <!-- slider -->

<!-- inputmode refines the keyboard without changing validation: -->
<input type="text" inputmode="numeric" pattern="[0-9]*" />` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Showing the right mobile keyboard so users type emails, phone numbers, and digits with ease.',
        'Getting native pickers (date, time, color) without bundling a JavaScript widget.',
        'Free format validation for emails and URLs through the right type.',
        'Using <code>inputmode</code> and <code>autocomplete</code> to fine-tune keyboard and autofill.',
      ] },
      { t: 'warn', v: 'The type is a hint, not a guarantee: <code>type="number"</code> rejects non-numeric input but is awkward for things like zip codes and phone numbers (use <code>type="tel"</code> or <code>inputmode</code> there), and native date pickers vary across browsers. Validate on the server regardless — the type alone is not trustworthy input sanitisation.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['native-form-validation', 'semantic-html', 'data-attributes', 'alt-text'],
  },
  {
    term: 'contenteditable',
    slug: 'contenteditable',
    aliases: ['content editable', 'editable content', 'rich text editing'],
    categories: ['HTML', 'Web Platform', 'JavaScript'],
    short: 'An attribute that makes any element directly editable in the page.',
    blocks: [
      { t: 'p', v: '<strong>contenteditable</strong> is an attribute that turns an ordinary element into an editable region: set <code>contenteditable="true"</code> and the user can type directly into a <code>&lt;div&gt;</code>, <code>&lt;p&gt;</code>, or any other element, with the browser managing the caret and selection.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'An editable element accepts keyboard input and edits its own DOM subtree in place — typing inserts text nodes, Enter inserts elements, and pasting can bring in arbitrary markup. The value lives in the DOM (<code>element.innerHTML</code> / <code>textContent</code>), not in a form <code>value</code>, so it does not submit with a form on its own. The modern <code>beforeinput</code> and <code>input</code> events let you observe and intercept edits.' },
      { t: 'cssdemo', caption: 'Click in and type — the element edits its own content live.', html: '<p>Editable heading (click and type):</p>\n<h3 contenteditable="true">Edit me</h3>\n\n<p>Plain editable region:</p>\n<div id="note" contenteditable="true">Type a note here...</div>\n<p id="count" aria-live="polite"></p>\n\n<script>\n  const note = document.getElementById("note");\n  const count = document.getElementById("count");\n  note.addEventListener("input", () => {\n    count.textContent = note.textContent.length + " characters";\n  });\n</script>', css: 'h3, #note {\n  border: 1px dashed #94a3b8;\n  border-radius: 4px;\n  padding: 0.5rem;\n  outline: none;\n}\nh3:focus, #note:focus {\n  border-color: #2563eb;\n  border-style: solid;\n}\n#count { color: #64748b; font-size: 0.85rem; }' },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'The editable surface underneath rich-text and WYSIWYG editors.',
        'Inline, edit-in-place fields like a renamable document title.',
        'Lightweight comment and note widgets where a full editor would be overkill.',
      ] },
      { t: 'warn', v: 'contenteditable is deceptively hard at scale: browsers normalise markup inconsistently, paste injects foreign HTML (a real XSS vector if you store it without sanitising), and the caret behaviour around nested elements is fiddly. For anything beyond trivial editing, build on a maintained editor framework rather than wrangling raw <code>contenteditable</code> yourself.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['native-form-validation', 'data-attributes', 'shadow-dom', 'semantic-html'],
  },
  {
    term: 'iframe',
    slug: 'iframe',
    aliases: ['iframe', 'inline frame', 'embedded frame'],
    categories: ['HTML', 'Security', 'Web Platform'],
    short: 'An element that embeds another HTML document inside the current page.',
    blocks: [
      { t: 'p', v: 'An <strong>&lt;iframe&gt;</strong> embeds a separate, fully independent HTML document inside the current page. The framed document has its own DOM, its own scripts, and — when the origins differ — its own security boundary that the outer page cannot peer across.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'The browser loads the <code>src</code> URL into a nested browsing context. If that document is same-origin, the parent can reach into it via <code>iframe.contentWindow</code> and <code>contentDocument</code>; if it is cross-origin, the same-origin policy blocks direct DOM access and the two sides may only talk through <code>postMessage</code>. The <code>sandbox</code> attribute strips capabilities (scripts, forms, popups, same-origin treatment) and you re-grant only what you need with tokens like <code>allow-scripts</code>.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A locked-down embed: sandboxed, scoped permissions, lazy-loaded.', v: `<iframe
  src="https://example.com/widget"
  title="Pricing widget"
  sandbox="allow-scripts allow-forms"
  loading="lazy"
  width="600" height="400"
></iframe>

<!-- Talk to a cross-origin frame only via postMessage: -->
<script>
  const frame = document.querySelector('iframe');
  frame.contentWindow.postMessage({ type: 'init' }, 'https://example.com');
  window.addEventListener('message', (e) => {
    if (e.origin !== 'https://example.com') return; // always check origin
    console.log('from frame:', e.data);
  });
</script>` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Embedding third-party content — maps, videos, payment forms, social widgets.',
        'Isolating untrusted or user-supplied HTML behind a sandbox boundary.',
        'Sandboxing live code previews and playgrounds (as this very glossary does).',
      ] },
      { t: 'warn', v: 'Never grant both <code>allow-scripts</code> and <code>allow-same-origin</code> to an iframe holding untrusted content from your own origin — together they let the framed code escape the sandbox and script your page. Always verify <code>event.origin</code> on incoming <code>postMessage</code>, and set <code>title</code> for accessibility plus framing protections (<code>X-Frame-Options</code> / CSP <code>frame-ancestors</code>) on documents you do not want embedded elsewhere.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['shadow-dom', 'cors', 'lazy-loading-attr', 'contenteditable'],
  },
  {
    term: 'Shadow DOM',
    slug: 'shadow-dom',
    aliases: ['shadow dom', 'shadow root', 'shadow tree'],
    categories: ['Web Platform', 'HTML', 'CSS'],
    short: 'An encapsulated DOM subtree with scoped styles, hidden from the main tree.',
    blocks: [
      { t: 'p', v: 'The <strong>Shadow DOM</strong> attaches a private, encapsulated DOM subtree — a <em>shadow tree</em> — to an element. Markup and styles inside it are isolated from the main document: outer CSS does not leak in, inner CSS does not leak out, and the internals are hidden from ordinary DOM queries.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'You attach a shadow root with <code>element.attachShadow({ mode: "open" })</code> and populate it. The shadow tree renders in place of (or alongside, via <code>&lt;slot&gt;</code>) the host’s light-DOM children. Styles defined inside the shadow root are scoped to it; a selector like <code>p { color: red }</code> there affects only the shadow tree’s paragraphs. With <code>mode: "open"</code> the tree is reachable from JavaScript as <code>element.shadowRoot</code>; with <code>"closed"</code> that reference is <code>null</code>. <code>&lt;slot&gt;</code> elements project the host’s real children into the shadow layout.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A shadow root scopes its own styles and slots in light-DOM children.', v: `const host = document.querySelector('#card');
const root = host.attachShadow({ mode: 'open' });

root.innerHTML = [
  '<style>p { color: rebeccapurple; font: 600 1rem sans-serif; }</style>',
  '<p><slot></slot></p>',  // projects the host's children here
].join('');

// <div id="card">Hello</div>  ->  "Hello" rendered purple,
// and the page's global p { color: black } cannot reach inside.` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Building reusable custom elements whose styles cannot collide with the host page.',
        'Shipping widgets that drop into any site without their CSS bleeding in or out.',
        'Slotting consumer-provided content into a component’s internal layout via <code>&lt;slot&gt;</code>.',
      ] },
      { t: 'warn', v: 'Encapsulation cuts both ways: many global styles, themes, and CSS frameworks do not reach inside the shadow tree, so you re-expose theming deliberately with CSS custom properties and the <code>::part</code> pseudo-element. <code>mode: "closed"</code> is not a real security boundary either — it merely hides the <code>shadowRoot</code> reference, not the content.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['custom-elements', 'template-element', 'iframe', 'specificity'],
  },
  {
    term: 'Custom elements',
    slug: 'custom-elements',
    aliases: ['custom element', 'web components', 'autonomous custom element'],
    categories: ['Web Platform', 'HTML', 'JavaScript'],
    short: 'A browser API for defining your own reusable HTML tags with behaviour.',
    blocks: [
      { t: 'p', v: '<strong>Custom elements</strong> let you define your own HTML tags backed by a JavaScript class. Register a class with the browser under a hyphenated name and from then on <code>&lt;my-widget&gt;</code> is a real element with its own lifecycle — the core of the Web Components family.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'You extend <code>HTMLElement</code> and register it with <code>customElements.define("my-widget", MyWidget)</code>. The name must contain a hyphen so it can never clash with a future built-in tag. The browser calls <em>lifecycle callbacks</em> on your instances: <code>connectedCallback</code> when the element enters the DOM, <code>disconnectedCallback</code> when it leaves, and <code>attributeChangedCallback</code> when an observed attribute changes. Custom elements pair naturally with a Shadow DOM for encapsulated internals.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Define a tag, react to its lifecycle, and observe an attribute.', v: `class CounterButton extends HTMLElement {
  static observedAttributes = ['count'];

  connectedCallback() {
    this.render();
    this.addEventListener('click', () => {
      this.setAttribute('count', Number(this.getAttribute('count') || 0) + 1);
    });
  }
  attributeChangedCallback() { this.render(); }
  render() { this.textContent = 'Clicks: ' + (this.getAttribute('count') || 0); }
}

customElements.define('counter-button', CounterButton);
// Now <counter-button count="0"></counter-button> works anywhere.` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Framework-agnostic UI components that work in React, Vue, or plain HTML alike.',
        'Design-system primitives shared across teams and tech stacks.',
        'Progressive enhancement of server-rendered markup with self-contained behaviour.',
      ] },
      { t: 'warn', v: 'The element only upgrades once its definition has run, so a <code>&lt;my-widget&gt;</code> parsed before <code>define()</code> is called sits inert until then (style it via the <code>:defined</code> pseudo-class to avoid a flash). The hyphen in the name is mandatory; <code>customElements.define("widget", …)</code> throws. And the class must extend <code>HTMLElement</code>, not be a plain object.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['shadow-dom', 'template-element', 'semantic-html', 'virtual-dom'],
  },
  {
    term: 'template element',
    slug: 'template-element',
    aliases: ['template', 'html template', 'template tag'],
    categories: ['HTML', 'Web Platform', 'Performance'],
    short: 'An inert markup fragment that is parsed but not rendered until cloned.',
    blocks: [
      { t: 'p', v: 'The <strong>&lt;template&gt;</strong> element holds a chunk of markup that the browser parses but does not render, run, or fetch from. It is an inert blueprint: you clone its contents into the live document when you actually need them.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A template’s children live in a separate, inert <code>DocumentFragment</code> exposed as <code>template.content</code> — not in the main DOM. Because that fragment is inert, scripts inside do not execute, images and media inside do not load, and nothing renders. To use it you <code>cloneNode(true)</code> the content and append the clone to the document; cloning (rather than moving) means one template can stamp out many copies.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Stamp out list rows by cloning an inert template per item.', v: `<template id="row">
  <li><span class="name"></span> — <span class="role"></span></li>
</template>

<ul id="people"></ul>

<script>
  const tpl = document.getElementById('row');
  const list = document.getElementById('people');

  for (const p of [{ name: 'Ada', role: 'Eng' }, { name: 'Grace', role: 'Eng' }]) {
    const row = tpl.content.cloneNode(true);     // deep clone the fragment
    row.querySelector('.name').textContent = p.name;
    row.querySelector('.role').textContent = p.role;
    list.appendChild(row);
  }
</script>` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Reusable markup blueprints stamped out repeatedly without re-parsing HTML strings.',
        'The internal markup of custom elements, cloned into a shadow root on connect.',
        'Holding chunks of UI you reveal later without paying their render or load cost up front.',
      ] },
      { t: 'warn', v: 'Remember that <code>template.content</code> is a <code>DocumentFragment</code>, so query and clone from <code>content</code>, not the <code>&lt;template&gt;</code> element itself. And clone with <code>cloneNode(true)</code> — appending the original content moves it out of the template, so you can only stamp it once.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['custom-elements', 'shadow-dom', 'virtual-dom', 'semantic-html'],
  },
  {
    term: 'Landmark roles',
    slug: 'landmark-roles',
    aliases: ['landmarks', 'aria landmarks', 'landmark regions'],
    categories: ['Accessibility', 'HTML'],
    short: 'Page regions that let assistive tech jump between major sections.',
    blocks: [
      { t: 'p', v: '<strong>Landmark roles</strong> mark the major regions of a page — header, navigation, main content, footer — so assistive technology can list them and jump straight to any one. Screen-reader users navigate by landmarks the way sighted users scan a layout.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Most semantic elements carry an implicit landmark role: <code>&lt;header&gt;</code> maps to <code>banner</code>, <code>&lt;nav&gt;</code> to <code>navigation</code>, <code>&lt;main&gt;</code> to <code>main</code>, <code>&lt;aside&gt;</code> to <code>complementary</code>, and <code>&lt;footer&gt;</code> to <code>contentinfo</code>. A screen reader builds a landmark list from these so the user can skip to "main" or cycle through navigation regions. When two of the same landmark exist, an <code>aria-label</code> distinguishes them (primary nav vs. footer nav).' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Semantic elements provide landmarks for free; label duplicates.', v: `<header>            <!-- role="banner" -->
  <nav aria-label="Primary">…</nav>  <!-- role="navigation" -->
</header>

<main>              <!-- role="main" — one per page -->
  <h1>Page title</h1>
  <article>…</article>
</main>

<aside>…</aside>    <!-- role="complementary" -->

<footer>            <!-- role="contentinfo" -->
  <nav aria-label="Footer">…</nav>  <!-- labelled to differ from primary -->
</footer>` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Letting screen-reader users skip past repeated headers and navigation to the content.',
        'Giving every page a predictable, navigable structure for assistive technology.',
        'Reducing reliance on "skip to content" links by exposing a real <code>main</code> landmark.',
      ] },
      { t: 'warn', v: 'Reach for the semantic element before the explicit ARIA role — write <code>&lt;nav&gt;</code>, not <code>&lt;div role="navigation"&gt;</code>; the element gives you the role plus the right behaviour, while a bare role on a <code>&lt;div&gt;</code> gives only the role. Have exactly one <code>&lt;main&gt;</code> per page, and label duplicate landmarks so they are not announced as indistinguishable.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['semantic-html', 'accessibility-tree', 'tabindex', 'alt-text'],
  },
  {
    term: 'tabindex',
    slug: 'tabindex',
    aliases: ['tab index', 'focusable', 'tab order'],
    categories: ['Accessibility', 'HTML'],
    short: 'An attribute controlling whether and in what order an element is focused.',
    blocks: [
      { t: 'p', v: '<strong>tabindex</strong> controls keyboard focusability and tab order. It decides whether an element can receive focus at all, and where it falls in the sequence the user steps through with the Tab key.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'There are three meaningful cases. <code>tabindex="0"</code> puts an element into the natural tab order at its DOM position — useful for making a custom widget keyboard-reachable. <code>tabindex="-1"</code> makes an element programmatically focusable (via <code>.focus()</code>) but skips it in tab order — useful for moving focus to a region or a just-opened panel. A <em>positive</em> value like <code>tabindex="3"</code> jumps the element ahead in tab order, overriding DOM order, and is almost always a mistake.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Zero joins the tab order; -1 is focus-by-script only; positive is trouble.', v: `<!-- Make a non-interactive element keyboard-focusable -->
<div role="button" tabindex="0" onclick="run()">Custom button</div>

<!-- Focusable only via script: target for "skip to content" or a new panel -->
<section id="results" tabindex="-1">…</section>
<script> document.getElementById('results').focus(); </script>

<!-- Anti-pattern: positive values fight the natural order -->
<input tabindex="2" />
<input tabindex="1" />  <!-- focused FIRST, defying DOM order -->` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        '<code>tabindex="0"</code> to add a custom interactive widget to the keyboard tab order.',
        '<code>tabindex="-1"</code> to move focus programmatically to a heading, dialog, or live region.',
        'Managing a "roving tabindex" in composite widgets like menus, where one item is tabbable at a time.',
      ] },
      { t: 'warn', v: 'Avoid positive <code>tabindex</code> values: they create a separate, brittle tab sequence that overrides DOM order, is a nightmare to maintain, and almost always confuses users. If the tab order is wrong, fix the source order instead. And making something focusable does not make it a button — you still owe it a role and key handlers.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['semantic-html', 'accessibility-tree', 'landmark-roles', 'dialog-element'],
  },
  {
    term: 'alt text',
    slug: 'alt-text',
    aliases: ['alt attribute', 'alternative text', 'image alt'],
    categories: ['Accessibility', 'HTML'],
    short: 'The text alternative that conveys an image’s meaning when it can’t be seen.',
    blocks: [
      { t: 'p', v: '<strong>alt text</strong> is the <code>alt</code> attribute on an image: a text alternative that conveys what the image means to anyone who cannot see it — screen-reader users, people on slow connections where it failed to load, and search crawlers. Good alt text describes purpose, not pixels.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A screen reader announces an image by reading its <code>alt</code> value. If the image is meaningful, the alt should communicate the same information the image does in context. If the image is purely decorative, an <em>empty</em> <code>alt=""</code> tells assistive tech to skip it entirely — which is very different from omitting the attribute, since a missing <code>alt</code> often makes a screen reader read the file name aloud.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Describe meaning in context; use empty alt for decoration.', v: `<!-- Informative: describe what matters here -->
<img src="chart.png" alt="Revenue doubled between Q1 and Q4 2025" />

<!-- Functional (a linked logo): describe the destination, not the picture -->
<a href="/"><img src="logo.svg" alt="Acme home" /></a>

<!-- Decorative: empty alt so it is skipped, NOT a missing attribute -->
<img src="divider.svg" alt="" />

<!-- Wrong: redundant and unhelpful -->
<img src="chart.png" alt="image of a chart" />` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Conveying an informative image’s point in context (what it tells the user, not its appearance).',
        'Empty <code>alt=""</code> for decorative images so screen readers skip them.',
        'Describing the destination for image links and the action for image buttons.',
      ] },
      { t: 'warn', v: 'Prefixes like "image of" or "photo of" are noise — the screen reader already announces it as an image. Never drop the attribute on a meaningful image (assistive tech may then read the file name), and judge alt text by context: the same photo needs different alt as decoration, as an article illustration, or as a link.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['semantic-html', 'accessibility-tree', 'srcset-sizes', 'picture-element'],
  },
  {
    term: 'Open Graph tags',
    slug: 'open-graph-tags',
    aliases: ['open graph', 'og tags', 'social meta tags'],
    categories: ['HTML', 'Network'],
    short: 'Meta tags that control how a page looks when shared on social platforms.',
    blocks: [
      { t: 'p', v: '<strong>Open Graph tags</strong> are <code>&lt;meta&gt;</code> tags in the document head that tell social platforms and chat apps how to render a link preview — the title, description, and image that appear when someone shares your URL. They are the difference between a rich card and a bare blue link.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'When a platform unfurls a URL, its crawler fetches the page and reads <code>&lt;meta property="og:*"&gt;</code> tags from the head — note <code>property</code>, not <code>name</code>, as the Open Graph protocol uses RDFa-style attributes. The core set is <code>og:title</code>, <code>og:description</code>, <code>og:image</code>, <code>og:url</code>, and <code>og:type</code>. Twitter/X layers its own <code>twitter:card</code> tags on top, falling back to Open Graph where they overlap.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'The core Open Graph set plus a Twitter card hint.', v: `<head>
  <meta property="og:title" content="How the event loop works" />
  <meta property="og:description" content="A clear, visual guide to JS scheduling." />
  <meta property="og:image" content="https://example.com/og/event-loop.png" />
  <meta property="og:url" content="https://example.com/event-loop" />
  <meta property="og:type" content="article" />

  <!-- Twitter/X: a large image card -->
  <meta name="twitter:card" content="summary_large_image" />
</head>` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Rich, branded link previews when pages are shared to social media and chat apps.',
        'Higher click-through from social feeds thanks to a compelling image and title.',
        'Per-page control of the preview, set dynamically for articles and product pages.',
      ] },
      { t: 'warn', v: 'Use <code>property=</code> (not <code>name=</code>) for <code>og:*</code> tags, and give <code>og:image</code> an absolute URL — relative paths frequently fail to unfurl. Crawlers also cache aggressively, so an updated tag may not show until you re-scrape via the platform’s debugger; do not expect instant updates.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['canonical-link', 'semantic-html', 'doctype', 'viewport-meta'],
  },
  {
    term: 'Canonical link',
    slug: 'canonical-link',
    aliases: ['canonical', 'rel canonical', 'canonical url'],
    categories: ['HTML', 'Network'],
    short: 'A link tag naming the preferred URL when the same content has several.',
    blocks: [
      { t: 'p', v: 'A <strong>canonical link</strong> is a <code>&lt;link rel="canonical"&gt;</code> tag that names the preferred, definitive URL for a page when the same content is reachable at several addresses. It tells search engines which version to index and credit, consolidating duplicates onto one.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'The same content often lives at many URLs — with and without a trailing slash, with tracking query strings, on HTTP and HTTPS, paginated or filtered variants. Each looks like a distinct page to a crawler, splitting ranking signals. A <code>rel="canonical"</code> in the head points every variant at the one chosen URL, so engines treat them as one page and concentrate authority there. It is a strong <em>hint</em>, not an absolute directive.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Every duplicate variant points at one canonical, absolute URL.', v: `<!-- On https://example.com/post?utm_source=newsletter and other variants: -->
<head>
  <link rel="canonical" href="https://example.com/post" />
</head>

<!-- A page that is its own canonical (self-referential) is fine and common: -->
<link rel="canonical" href="https://example.com/post" />` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Collapsing tracking-parameter and trailing-slash variants onto one indexable URL.',
        'Pointing syndicated or cross-posted copies back at the original article.',
        'Consolidating ranking signals so duplicate URLs do not compete with each other.',
      ] },
      { t: 'warn', v: 'Always use an absolute URL and make sure it points at a real, indexable page — a canonical aimed at a redirected, blocked, or non-existent URL can deindex the content. Avoid canonicalising every page to the homepage (a classic blunder that hides the whole site), and do not combine it with a conflicting <code>noindex</code> on the same URL.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['open-graph-tags', 'semantic-html', 'doctype', 'viewport-meta'],
  },
];
