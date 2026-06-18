// Web platform & DOM API glossary — browser APIs senior frontend engineers
// reach for in interviews and production. Each entry is its own indexable
// page: a short one-line definition (used in the index list and as the SEO
// meta description), a body of authored blocks, optional deep-links into the
// practice drills, and a few related-term cross-links. All prose is original
// and cross-checked against the documented behaviour of the platform per MDN /
// WHATWG / W3C specs; no text is reproduced from any source. Code samples here
// touch the DOM and browser objects, so they are static (not run in the JS
// worker).
//
// Block vocab (shared with glossaryCore.js / aiQuestions.js):
//   { t:'p'|'h'|'ul'|'ol'|'note'|'warn', v }   prose ('p'/list items may carry authored inline HTML; escape a bare < as &lt;)
//   { t:'code', v, caption? }                   static, highlighted code
//
// Entry shape:
//   { term, slug, aliases?, categories[1..3], short, blocks[], practice[0..3], see[3..5] }

export const glossaryWebapi = [
  {
    term: 'IntersectionObserver',
    slug: 'intersection-observer',
    aliases: ['intersection observer', 'viewport observer'],
    categories: ['Web Platform', 'Performance'],
    short: 'Asynchronously watch when an element enters or leaves the viewport.',
    blocks: [
      { t: 'p', v: 'The <strong>IntersectionObserver</strong> API tells you, asynchronously and off the main scroll path, when a target element crosses a threshold of visibility relative to an ancestor or the viewport. It replaces the old pattern of listening to <code>scroll</code> and calling <code>getBoundingClientRect</code> on every frame.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'You construct an observer with a callback and an options object (<code>root</code>, <code>rootMargin</code>, <code>threshold</code>), then call <code>observe(element)</code> for each target. The browser computes intersections on its own schedule and batches changes into the callback, which receives an array of <code>IntersectionObserverEntry</code> objects. Each entry carries <code>isIntersecting</code>, an <code>intersectionRatio</code>, and the geometry rectangles — no layout reads from your code, no scroll handler.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Lazy-load images as they approach the viewport.', v: `const io = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    const img = entry.target;
    img.src = img.dataset.src;          // swap in the real source
    io.unobserve(img);                  // load once, then stop watching
  }
}, { rootMargin: '200px' });            // start a little before it scrolls in

document.querySelectorAll('img[data-src]').forEach((img) => io.observe(img));` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Lazy-loading images, iframes, and below-the-fold components only when they near the viewport.',
        'Infinite scroll — observe a sentinel element at the list end and fetch the next page when it appears.',
        'Firing analytics impressions when an ad or section becomes genuinely visible.',
        'Triggering scroll-linked animations or sticky-header state changes without a scroll listener.',
      ] },
      { t: 'warn', v: 'The callback is asynchronous and may lag the actual scroll position by a frame or two, so it is wrong for anything that must be pixel-perfect with the cursor. The first callback also fires once on <code>observe</code> with the current state — do not assume it only fires on a change. And always <code>disconnect()</code> or <code>unobserve()</code> when done so the observer does not pin detached nodes.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['resize-observer', 'mutation-observer', 'page-visibility', 'throttle'],
  },
  {
    term: 'MutationObserver',
    slug: 'mutation-observer',
    aliases: ['mutation observer', 'dom mutation'],
    categories: ['Web Platform', 'Performance'],
    short: 'Watch the DOM for changes to children, attributes, or text.',
    blocks: [
      { t: 'p', v: 'The <strong>MutationObserver</strong> API reports changes to the DOM tree — nodes added or removed, attributes altered, character data edited — and delivers them in batches as microtasks rather than firing synchronously on every edit. It is the modern, performant replacement for the deprecated mutation events.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'You create an observer with a callback, then call <code>observe(target, options)</code> where the options opt into what to watch: <code>childList</code>, <code>attributes</code>, <code>subtree</code>, <code>characterData</code>, and <code>attributeOldValue</code>. The browser records mutations and, once the current task finishes, hands the queued <code>MutationRecord</code> objects to your callback as a single microtask. This batching means a hundred DOM edits in a loop produce one callback, not a hundred.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'React to nodes inserted into a container by code you do not control.', v: `const observer = new MutationObserver((records) => {
  for (const record of records) {
    for (const node of record.addedNodes) {
      if (node.nodeType === 1) enhance(node); // only element nodes
    }
  }
});

observer.observe(document.querySelector('#feed'), {
  childList: true,
  subtree: true,
});

// Later, when the widget unmounts:
observer.disconnect();` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Reacting to DOM injected by third-party scripts, CMS embeds, or another framework.',
        'Auto-enhancing elements (syntax highlighting, tooltips) as they appear, without rebinding.',
        'Detecting attribute changes — e.g. a class toggled by an external library — to sync state.',
        'Building polyfills and dev tools that need to mirror the live tree.',
      ] },
      { t: 'warn', v: 'A subtree observer on a large container can fire constantly and become a performance sink — scope <code>observe</code> to the smallest node and the narrowest options you need. Beware feedback loops: mutating the DOM inside the callback queues more records, which can spiral. Mutation callbacks run as microtasks, so they share the same starvation risks as any microtask.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['intersection-observer', 'resize-observer', 'dom-events', 'custom-events'],
  },
  {
    term: 'ResizeObserver',
    slug: 'resize-observer',
    aliases: ['resize observer', 'element resize'],
    categories: ['Web Platform', 'Performance'],
    short: 'Observe an element changing size without a window resize listener.',
    blocks: [
      { t: 'p', v: 'The <strong>ResizeObserver</strong> API notifies you when an element’s content or border box changes size — for any reason, not just a window resize. It fills the gap left by <code>window.onresize</code>, which only fires for the viewport and tells you nothing about an individual element reflowing.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'You construct an observer with a callback and call <code>observe(element)</code>. The browser checks observed elements after layout, before paint, and invokes the callback with an array of <code>ResizeObserverEntry</code> objects. Each entry exposes <code>contentRect</code> plus the more precise <code>borderBoxSize</code> and <code>contentBoxSize</code> arrays. Because it runs in the layout-to-paint window, you can adjust the DOM in response and the browser folds it into the same frame.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Implement container queries by hand: switch a layout class on width.', v: `const ro = new ResizeObserver((entries) => {
  for (const entry of entries) {
    const width = entry.contentRect.width;
    entry.target.classList.toggle('is-narrow', width < 400);
  }
});

ro.observe(document.querySelector('.card'));
// The card restyles itself based on its OWN width, not the viewport.` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Container-query-style responsiveness based on an element’s size rather than the viewport.',
        'Resizing a canvas, chart, or map to exactly fill its parent.',
        'Recomputing virtualised list row counts when a panel is dragged wider or narrower.',
        'Auto-growing a textarea, or repositioning a tooltip when its anchor resizes.',
      ] },
      { t: 'warn', v: 'Writing styles in the callback that change the observed element’s size can trigger a resize loop; the browser guards against this by logging a "ResizeObserver loop limit exceeded" warning and deferring the extra work to the next frame, but you should still avoid feeding size back into the same element. Always <code>disconnect()</code> on teardown.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['intersection-observer', 'mutation-observer', 'media-queries-js', 'dom-events'],
  },
  {
    term: 'History API',
    slug: 'history-api',
    aliases: ['history', 'pushState', 'popstate', 'spa routing'],
    categories: ['Web Platform', 'Network'],
    short: 'Change the URL and manage session history without a page reload.',
    blocks: [
      { t: 'p', v: 'The <strong>History API</strong> lets a page update the address bar and the browser’s session history without triggering a full navigation. It is the foundation of client-side routing: a single-page app swaps views while <code>history.pushState</code> keeps the URL honest and the back button working.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: '<code>history.pushState(state, title, url)</code> adds a new entry to the history stack and changes the URL; <code>history.replaceState</code> overwrites the current entry instead. Neither fires a navigation or a <code>popstate</code> event — your router renders the new view itself. When the user presses back or forward, the browser fires <code>popstate</code> with the stored <code>state</code> object, and you re-render accordingly. <code>history.back()</code>, <code>forward()</code>, and <code>go(n)</code> move through the stack programmatically.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A minimal client-side router built on pushState and popstate.', v: `function navigate(path) {
  history.pushState({ path }, '', path); // update URL, no reload
  render(path);                          // your app draws the new view
}

// Back / forward buttons fire popstate — re-render from the stored state
window.addEventListener('popstate', (event) => {
  const path = event.state?.path ?? location.pathname;
  render(path);
});

document.addEventListener('click', (event) => {
  const link = event.target.closest('a[data-spa]');
  if (!link) return;
  event.preventDefault();                // do not let the browser navigate
  navigate(new URL(link.href).pathname);
});` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Client-side routing in SPAs — every major framework router is built on this API.',
        'Preserving filter, tab, or pagination state in a shareable, bookmarkable URL.',
        'Replacing the URL (via <code>replaceState</code>) after a redirect so back does not return to it.',
        'Storing lightweight view state in the history entry to restore scroll or form position.',
      ] },
      { t: 'warn', v: '<code>pushState</code> does <em>not</em> fire <code>popstate</code>, so do not rely on that event to react to your own navigations — call your render function directly. Keep the serialisable <code>state</code> object small (browsers cap it, often around 640KB) and never put sensitive data in the URL. Ensure your server returns the app for deep links, or a refresh on a pushed path 404s.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['url-api', 'dom-events', 'navigator-api', 'event-delegation'],
  },
  {
    term: 'URL & URLSearchParams',
    slug: 'url-api',
    aliases: ['URL', 'URLSearchParams', 'query string'],
    categories: ['Web Platform', 'Network'],
    short: 'Parse, build, and edit URLs and query strings without string hacks.',
    blocks: [
      { t: 'p', v: 'The <strong>URL</strong> and <strong>URLSearchParams</strong> interfaces parse and manipulate URLs structurally, replacing brittle regex and manual string splitting. <code>URL</code> breaks an address into its parts; <code>URLSearchParams</code> reads and edits the query string with correct encoding handled for you.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A <code>new URL(href, base)</code> exposes typed components — <code>protocol</code>, <code>hostname</code>, <code>port</code>, <code>pathname</code>, <code>search</code>, <code>hash</code> — and a live <code>searchParams</code> object. <code>URLSearchParams</code> offers <code>get</code>, <code>getAll</code>, <code>set</code>, <code>append</code>, <code>delete</code>, and <code>has</code>, automatically percent-encoding values and decoding them on read. It is iterable, so you can spread it into entries or build it from an object. Mutating <code>searchParams</code> updates the URL’s <code>search</code> string in place.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Parse a URL and update its query string safely.', v: `const url = new URL('https://shop.example.com/search?q=shoes&page=1');

console.log(url.hostname);              // 'shop.example.com'
console.log(url.searchParams.get('q')); // 'shoes'

url.searchParams.set('page', '2');      // overwrite
url.searchParams.append('sort', 'new'); // add another
url.searchParams.delete('q');

console.log(url.toString());
// https://shop.example.com/search?page=2&sort=new

// Build a query string from an object — encoding handled automatically:
const qs = new URLSearchParams({ q: 'a&b', tag: 'café' }).toString();
console.log(qs); // q=a%26b&tag=caf%C3%A9` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Reading and updating query parameters for filters, search, and pagination state.',
        'Building request URLs for <code>fetch</code> with correctly encoded parameters.',
        'Validating or normalising a user-supplied URL before using it.',
        'Resolving a relative path against a base URL (the second argument to <code>new URL</code>).',
      ] },
      { t: 'warn', v: 'An invalid URL string throws a <code>TypeError</code> in the <code>URL</code> constructor, so wrap untrusted input in <code>try/catch</code> (or use <code>URL.canParse</code>). <code>URLSearchParams</code> treats <code>+</code> as a space when parsing <code>application/x-www-form-urlencoded</code> data, which can surprise you with already-encoded strings. And <code>set</code> replaces all occurrences of a key, while <code>append</code> keeps duplicates — pick deliberately.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['history-api', 'formdata', 'navigator-api', 'web-share-api'],
  },
  {
    term: 'FormData',
    slug: 'formdata',
    aliases: ['form data', 'multipart form'],
    categories: ['Web Platform', 'Network'],
    short: 'Collect form fields and files into a body ready for submission.',
    blocks: [
      { t: 'p', v: '<strong>FormData</strong> assembles a set of key/value pairs representing form fields — including file inputs — into an object you can read, edit, and send with <code>fetch</code>. When passed as a request body it serialises as <code>multipart/form-data</code>, the format the browser uses for native form submissions with file uploads.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Construct it from a form element (<code>new FormData(formEl)</code>) to snapshot every named control, or build one manually with <code>append</code>. It offers <code>get</code>, <code>getAll</code>, <code>set</code>, <code>has</code>, and <code>delete</code>, and it is iterable over its entries. Hand it directly to <code>fetch(url, { method: "POST", body: formData })</code> and the browser sets the correct <code>Content-Type</code> with the multipart boundary itself — you must <em>not</em> set that header manually.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Submit a form with a file via fetch, without reloading the page.', v: `const form = document.querySelector('#upload');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = new FormData(form);        // grabs every named field + files
  data.append('source', 'web');           // add an extra field

  const res = await fetch('/api/upload', {
    method: 'POST',
    body: data,                           // do NOT set Content-Type yourself
  });
  console.log(await res.json());
});

// Convert to a plain object when you want JSON instead:
const obj = Object.fromEntries(new FormData(form));` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Uploading files alongside text fields in a single multipart request.',
        'Progressive enhancement — submit a real form via <code>fetch</code> while keeping the no-JS fallback.',
        'Collecting all named inputs without manually reading each one by id.',
        'Reusing the same payload shape your backend already expects from native form posts.',
      ] },
      { t: 'warn', v: 'Setting <code>Content-Type</code> yourself breaks the upload — the browser must generate the multipart boundary, and overriding it produces a malformed body the server cannot parse. <code>new FormData(form)</code> only includes controls with a <code>name</code> attribute and excludes disabled ones. To send JSON instead, convert with <code>Object.fromEntries</code>, but note that loses duplicate keys and files.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['blob-and-file', 'url-api', 'history-api', 'navigator-api'],
  },
  {
    term: 'Blob & File',
    slug: 'blob-and-file',
    aliases: ['Blob', 'File', 'binary data', 'object url'],
    categories: ['Web Platform', 'Network'],
    short: 'Represent raw binary data and user files for upload or download.',
    blocks: [
      { t: 'p', v: 'A <strong>Blob</strong> (Binary Large OBject) is an immutable chunk of raw data with a MIME type; a <strong>File</strong> is a <code>Blob</code> with a name and last-modified time, which is what a file input or drag-and-drop hands you. Together they are how the platform models binary content for upload, download, and in-memory processing.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'You create a blob from parts — strings, typed arrays, other blobs — with <code>new Blob(parts, { type })</code>. To read its contents you use the async methods <code>text()</code>, <code>arrayBuffer()</code>, and <code>stream()</code>, or a <code>FileReader</code>. To reference a blob from the DOM (an <code>img.src</code>, a download link) you mint a temporary <code>blob:</code> URL with <code>URL.createObjectURL(blob)</code>, and you must release it later with <code>URL.revokeObjectURL</code>. <code>slice()</code> returns a sub-range without copying eagerly, which enables chunked uploads.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Generate a file in memory and trigger a download.', v: `const report = JSON.stringify({ total: 42 }, null, 2);
const blob = new Blob([report], { type: 'application/json' });

const url = URL.createObjectURL(blob);   // temporary blob: URL
const a = document.createElement('a');
a.href = url;
a.download = 'report.json';              // suggested filename
a.click();

URL.revokeObjectURL(url);                // free the object URL when done

// Reading a user-selected file:
input.addEventListener('change', async () => {
  const file = input.files[0];           // a File (a Blob with a name)
  console.log(file.name, file.size, await file.text());
});` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Client-side file downloads (CSV/JSON exports) generated entirely in the browser.',
        'Previewing a user-selected image with an object URL before uploading it.',
        'Chunked or resumable uploads using <code>blob.slice()</code> to send ranges.',
        'Processing fetched binary responses via <code>response.blob()</code>.',
      ] },
      { t: 'warn', v: 'Every <code>createObjectURL</code> holds its blob in memory until you call <code>revokeObjectURL</code> — forgetting to revoke leaks memory, especially for large media or in long-lived apps. Blobs are immutable: methods like <code>slice</code> return a new blob rather than mutating. Reading a large file fully into memory with <code>text()</code>/<code>arrayBuffer()</code> can blow the heap; stream it instead.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['formdata', 'clipboard-api', 'drag-and-drop', 'url-api'],
  },
  {
    term: 'Clipboard API',
    slug: 'clipboard-api',
    aliases: ['clipboard', 'copy paste', 'navigator.clipboard'],
    categories: ['Web Platform', 'Security'],
    short: 'Read and write the system clipboard asynchronously and securely.',
    blocks: [
      { t: 'p', v: 'The async <strong>Clipboard API</strong> (<code>navigator.clipboard</code>) lets a page read from and write to the system clipboard with promises, replacing the synchronous, deprecated <code>document.execCommand("copy")</code>. It supports plain text directly and richer content (HTML, images) via clipboard items.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: '<code>navigator.clipboard.writeText(str)</code> returns a promise that resolves when the text is on the clipboard; <code>readText()</code> resolves with its current contents. For non-text data you use <code>write</code>/<code>read</code> with <code>ClipboardItem</code> objects keyed by MIME type. The API is gated: it requires a secure context (HTTPS), the document must be focused, and reading in particular usually requires the <code>clipboard-read</code> permission or a direct user gesture.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Copy text to the clipboard on a button click, with a fallback.', v: `async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast('Copied');
  } catch (err) {
    // Permission denied, not focused, or insecure context
    console.warn('Clipboard write failed', err);
  }
}

document.querySelector('#copy-link').addEventListener('click', () => {
  copy(location.href);                   // must run inside a user gesture
});

// Reading (often needs the clipboard-read permission):
async function paste() {
  const text = await navigator.clipboard.readText();
  return text;
}` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Copy-to-clipboard buttons for share links, coupon codes, or code snippets.',
        '"Paste from clipboard" shortcuts in editors and form fields.',
        'Copying rich content or images via <code>ClipboardItem</code> in a design tool.',
        'Reading a pasted image to upload it without a file picker.',
      ] },
      { t: 'warn', v: 'Clipboard access is heavily restricted for privacy: it works only in a secure context, the call should originate from a user gesture, and reading may prompt the user or be blocked outright. Always handle the rejected promise — denial is normal, not exceptional — and consider a copyable text field as a fallback when the API is unavailable.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['permissions-api', 'blob-and-file', 'navigator-api', 'web-share-api'],
  },
  {
    term: 'Geolocation API',
    slug: 'geolocation-api',
    aliases: ['geolocation', 'getCurrentPosition', 'location'],
    categories: ['Web Platform', 'Security'],
    short: 'Get the user’s location with their explicit, revocable permission.',
    blocks: [
      { t: 'p', v: 'The <strong>Geolocation API</strong> (<code>navigator.geolocation</code>) gives a page the device’s position — latitude, longitude, accuracy, and optionally altitude and speed — but only after the user grants permission through a browser prompt. It is the canonical example of a privacy-gated, user-consent-required platform capability.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: '<code>getCurrentPosition(success, error, options)</code> requests a one-off reading; <code>watchPosition</code> returns an id and calls back repeatedly as the device moves, until you call <code>clearWatch(id)</code>. The success callback receives a <code>GeolocationPosition</code> with a <code>coords</code> object; the error callback receives a code distinguishing permission denied, position unavailable, and timeout. Options let you request <code>enableHighAccuracy</code>, a <code>timeout</code>, and a <code>maximumAge</code> for cached readings.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Request the user’s position once, handling denial and timeout.', v: `navigator.geolocation.getCurrentPosition(
  (position) => {
    const { latitude, longitude, accuracy } = position.coords;
    console.log(latitude, longitude, 'accurate to', accuracy, 'm');
  },
  (error) => {
    if (error.code === error.PERMISSION_DENIED) showManualEntry();
    else console.warn('Location unavailable', error.message);
  },
  { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
);

// Continuous tracking — remember to stop it:
const id = navigator.geolocation.watchPosition(onMove);
// ...later: navigator.geolocation.clearWatch(id);` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Showing nearby stores, restaurants, or services on a map.',
        'Pre-filling a delivery address or detecting the user’s region.',
        'Live tracking for ride-sharing, fitness, or delivery routes via <code>watchPosition</code>.',
        'Geofencing — triggering UI when the user enters or leaves an area.',
      ] },
      { t: 'warn', v: 'It requires a secure context and an explicit user grant — the prompt cannot be bypassed, and a denial is permanent until the user changes site settings. <code>enableHighAccuracy</code> drains battery and may use GPS, so request it only when you truly need precision. Always supply a <code>timeout</code>, and never silently track — leave a running <code>watchPosition</code> and you keep the sensor (and the privacy indicator) active.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['permissions-api', 'notification-api', 'navigator-api', 'page-visibility'],
  },
  {
    term: 'Notifications API',
    slug: 'notification-api',
    aliases: ['notifications', 'web notifications', 'Notification'],
    categories: ['Web Platform', 'Security'],
    short: 'Show system-level notifications outside the page, with permission.',
    blocks: [
      { t: 'p', v: 'The <strong>Notifications API</strong> lets a web page display OS-level notifications — the toasts that appear outside the browser window — after the user grants permission. Combined with a service worker it underpins push notifications, but the basic API can also fire notifications while a tab is open.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'You first check and request permission via <code>Notification.requestPermission()</code>, which resolves to <code>"granted"</code>, <code>"denied"</code>, or <code>"default"</code>. Once granted, <code>new Notification(title, options)</code> shows one immediately, with options like <code>body</code>, <code>icon</code>, <code>tag</code> (to coalesce duplicates), and <code>data</code>. You can listen for its <code>click</code> event to focus the tab or navigate. For notifications that arrive when no tab is open, you instead use <code>registration.showNotification</code> from a service worker driven by the Push API.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Request permission from a user gesture, then notify.', v: `async function notify(title, body) {
  if (Notification.permission === 'default') {
    // Ask only in response to a user action, never on page load
    const result = await Notification.requestPermission();
    if (result !== 'granted') return;
  }
  if (Notification.permission !== 'granted') return;

  const n = new Notification(title, { body, icon: '/icon.png', tag: 'chat' });
  n.addEventListener('click', () => {
    window.focus();                      // bring the tab forward
    n.close();
  });
}

document.querySelector('#enable').addEventListener('click', () => {
  notify('Message received', 'Ada sent you a file');
});` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Chat and email apps alerting the user to new messages while the tab is backgrounded.',
        'Long-running task completion (a build finished, an export is ready).',
        'Reminders and calendar alerts, often paired with the Push API and a service worker.',
        'Surfacing collaboration events — someone mentioned you, a doc was shared.',
      ] },
      { t: 'warn', v: 'Requesting permission on page load is an anti-pattern that gets denied (and modern browsers may block the prompt entirely) — ask only after a user action that explains the value. A denial is sticky; you cannot re-prompt. Notifications need a secure context, respect the OS Do Not Disturb state, and the <code>tag</code> option prevents flooding the user with duplicates.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['permissions-api', 'page-visibility', 'navigator-api', 'geolocation-api'],
  },
  {
    term: 'Page Visibility API',
    slug: 'page-visibility',
    aliases: ['page visibility', 'visibilitychange', 'document.hidden'],
    categories: ['Web Platform', 'Performance'],
    short: 'Know when your tab is hidden so you can pause needless work.',
    blocks: [
      { t: 'p', v: 'The <strong>Page Visibility API</strong> tells you whether the page is currently visible to the user or hidden — backgrounded behind another tab, minimised, or on a locked screen. It lets an app stop doing work nobody can see: pausing animation, polling, video, or audio when the tab is not in front.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'You read <code>document.visibilityState</code> (<code>"visible"</code> or <code>"hidden"</code>) and the boolean <code>document.hidden</code>, and you listen for the <code>visibilitychange</code> event on <code>document</code> to react to transitions. Browsers already throttle background tabs (timers clamp, <code>requestAnimationFrame</code> stops), but this API lets you proactively pause and resume your own expensive work. The related <code>pagehide</code>/<code>pageshow</code> events cover the bfcache lifecycle.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Pause polling and a video when the tab goes to the background.', v: `let pollId = null;

function startPolling() {
  pollId = setInterval(fetchUpdates, 5000);
}
function stopPolling() {
  clearInterval(pollId);
  pollId = null;
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stopPolling();
    video.pause();
  } else {
    startPolling();
    fetchUpdates();                      // catch up immediately on return
  }
});

startPolling();` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Pausing polling, websockets, or animations when the tab is not visible to save battery and data.',
        'Auto-pausing video or audio when the user switches away (and resuming on return).',
        'Pausing a game or stopping a countdown while backgrounded.',
        'Recording analytics on how long content was actually visible.',
      ] },
      { t: 'warn', v: '<code>visibilitychange</code> does not reliably fire when the page is being unloaded — for save-on-exit logic use the <code>"hidden"</code> state and the <code>pagehide</code> event, which are the recommended last reliable points to persist data. Do not assume hidden means closed; the page may return at any time, so resume cleanly rather than tearing everything down.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['navigator-api', 'dom-events', 'intersection-observer', 'notification-api'],
  },
  {
    term: 'Navigator',
    slug: 'navigator-api',
    aliases: ['navigator', 'window.navigator', 'user agent'],
    categories: ['Web Platform', 'Network'],
    short: 'The object exposing browser and device capabilities and state.',
    blocks: [
      { t: 'p', v: 'The <strong>Navigator</strong> object (<code>window.navigator</code>) is the entry point to information and capabilities about the browser, the device, and the network. Many modern platform APIs hang off it — <code>navigator.clipboard</code>, <code>navigator.geolocation</code>, <code>navigator.share</code>, <code>navigator.permissions</code>, <code>navigator.mediaDevices</code> — alongside status properties like <code>onLine</code> and <code>language</code>.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: '<code>navigator</code> is a read-only object on the global <code>window</code>. Some members are plain properties (<code>navigator.language</code>, <code>navigator.languages</code>, <code>navigator.onLine</code>, <code>navigator.hardwareConcurrency</code>); others are namespaces for whole APIs. <code>navigator.userAgent</code> is the legacy UA string, now widely frozen or reduced for privacy, with <code>navigator.userAgentData</code> (Client Hints) as the structured successor. Network status changes fire <code>online</code>/<code>offline</code> events on <code>window</code>.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Read locale and network status; react to going offline.', v: `console.log(navigator.language);          // e.g. 'en-US'
console.log(navigator.languages);         // ordered preference list
console.log(navigator.onLine);            // true / false (best-effort)
console.log(navigator.hardwareConcurrency); // logical CPU cores

window.addEventListener('offline', () => showBanner('You are offline'));
window.addEventListener('online', () => {
  hideBanner();
  syncQueuedChanges();                    // flush anything saved while offline
});

// Feature-detect before using a capability:
if ('share' in navigator) enableShareButton();` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Feature detection — checking <code>"x" in navigator</code> before using clipboard, share, or geolocation.',
        'Reading the user’s preferred language to pick a locale.',
        'Reacting to connectivity changes with offline banners and deferred sync.',
        'Sizing worker pools by <code>hardwareConcurrency</code>.',
      ] },
      { t: 'warn', v: 'Do not user-agent sniff: the UA string is spoofable, frozen, and brittle — feature-detect the capability you actually need instead. <code>navigator.onLine</code> only means the device has <em>a</em> network connection, not that your server is reachable, so treat it as a hint and confirm with a real request. Many <code>navigator</code> APIs require a secure context.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['permissions-api', 'clipboard-api', 'geolocation-api', 'web-share-api'],
  },
  {
    term: 'DOM events',
    slug: 'dom-events',
    aliases: ['addEventListener', 'event listener', 'events'],
    categories: ['Web Platform', 'JavaScript'],
    short: 'The model for listening and responding to things happening in the DOM.',
    blocks: [
      { t: 'p', v: '<strong>DOM events</strong> are the notifications the browser dispatches when something happens — a click, a keypress, a load, a network state change. You subscribe with <code>addEventListener(type, handler, options)</code> and the browser calls your handler with an <code>Event</code> object describing what occurred.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'When an event fires on a target, it travels through three phases: <em>capture</em> (root down to the target), the <em>target</em> itself, then <em>bubble</em> (target back up to the root). Listeners run in registration order within a phase. The <code>Event</code> object exposes <code>type</code>, <code>target</code> (where it originated) versus <code>currentTarget</code> (where the handler is bound), <code>preventDefault()</code> to cancel default behaviour, and <code>stopPropagation()</code> to halt the journey. The <code>options</code> argument controls <code>capture</code>, <code>once</code>, <code>passive</code>, and an abort <code>signal</code>.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Listener options: once, passive, and signal-based removal.', v: `const controller = new AbortController();

button.addEventListener('click', (event) => {
  console.log(event.type, event.target);
});

// Fires at most once, then auto-removes:
button.addEventListener('click', handleFirstClick, { once: true });

// Promise the browser you will not preventDefault — lets it scroll smoothly:
scroller.addEventListener('scroll', onScroll, { passive: true });

// Remove a whole group of listeners at once by aborting their signal:
window.addEventListener('resize', onResize, { signal: controller.signal });
controller.abort();                      // detaches the resize listener` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Wiring up UI interactions — clicks, input, keyboard shortcuts, focus management.',
        'Using <code>{ once: true }</code> for one-shot handlers without manual cleanup.',
        'Marking scroll/touch handlers <code>{ passive: true }</code> to keep scrolling smooth.',
        'Tying listener lifetime to an <code>AbortSignal</code> for clean teardown in components.',
      ] },
      { t: 'warn', v: '<code>removeEventListener</code> only works with the <em>same</em> function reference you added — an inline arrow can never be removed, leaking the listener. Match <code>capture</code> on add and remove, too. A non-passive scroll/touch handler that calls <code>preventDefault</code> blocks the compositor and janks scrolling; mark handlers <code>passive</code> unless you truly need to cancel.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }, { mode: 'ui', label: 'UI build drills' }],
    see: ['event-bubbling-capturing', 'custom-events', 'event-delegation', 'pointer-events'],
  },
  {
    term: 'Bubbling & capturing',
    slug: 'event-bubbling-capturing',
    aliases: ['bubbling', 'capturing', 'event propagation', 'event phases'],
    categories: ['Web Platform', 'JavaScript'],
    short: 'The three-phase path an event travels through the DOM tree.',
    blocks: [
      { t: 'p', v: '<strong>Bubbling and capturing</strong> describe how an event propagates through the DOM. After dispatch, an event does not just fire on its target — it travels down from the document root to the target (the <em>capture</em> phase) and then back up to the root (the <em>bubble</em> phase), giving ancestor elements a chance to handle it on either leg.' },
      { t: 'h', v: 'The three phases' },
      { t: 'ol', v: [
        '<strong>Capture</strong> — the event descends from the root toward the target; listeners added with <code>{ capture: true }</code> run here, outermost first.',
        '<strong>Target</strong> — the event reaches the element it originated on; its own listeners run.',
        '<strong>Bubble</strong> — the event ascends back to the root; normal (non-capture) listeners run here, innermost first.',
      ] },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'By default <code>addEventListener</code> registers a listener for the bubble phase, which is why a click on a button also triggers a handler on its containing <code>&lt;div&gt;</code>. Pass <code>{ capture: true }</code> to run during the descent instead. <code>stopPropagation()</code> halts further travel; <code>stopImmediatePropagation()</code> also prevents other listeners on the <em>same</em> element from running. Not every event bubbles — <code>focus</code>, <code>blur</code>, and <code>scroll</code> do not.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Observe the order: capture descends, then bubble ascends.', v: `outer.addEventListener('click', () => console.log('outer capture'), true);
outer.addEventListener('click', () => console.log('outer bubble'));
inner.addEventListener('click', () => console.log('inner target'));

// Clicking #inner logs:
//   outer capture   (descending capture phase)
//   inner target    (reached the target)
//   outer bubble    (ascending bubble phase)

// stopPropagation on inner would prevent 'outer bubble' from ever logging.` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Event delegation relies on bubbling — one ancestor listener handles many descendants.',
        'Capture-phase listeners to intercept an event before inner handlers see it (e.g. a global shortcut guard).',
        'Catching non-bubbling events like <code>focus</code> at a container using capture or the <code>focusin</code> variant.',
        'Deciding where to call <code>stopPropagation</code> to contain an interaction.',
      ] },
      { t: 'warn', v: 'Reaching for <code>stopPropagation()</code> to fix a bug often hides one — it silently breaks delegated handlers and analytics bound higher up the tree. Prefer checking <code>event.target</code> over stopping propagation. Remember <code>target</code> (origin) is not <code>currentTarget</code> (the bound element), and that capture and bubble are separate registrations needing matching removal.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['event-delegation', 'dom-events', 'custom-events', 'pointer-events'],
  },
  {
    term: 'Custom events',
    slug: 'custom-events',
    aliases: ['CustomEvent', 'dispatchEvent', 'custom event'],
    categories: ['Web Platform', 'JavaScript', 'Patterns'],
    short: 'Dispatch your own named DOM events to decouple components.',
    blocks: [
      { t: 'p', v: '<strong>Custom events</strong> let you dispatch your own named events through the DOM, carrying arbitrary data, so components can communicate without holding direct references to each other. You create one with the <code>CustomEvent</code> constructor and fire it with <code>dispatchEvent</code>; listeners subscribe with <code>addEventListener</code> exactly as they would for a built-in event.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: '<code>new CustomEvent(type, { detail, bubbles, cancelable })</code> builds the event; the <code>detail</code> property carries your payload. Dispatching it on an element with <code>el.dispatchEvent(event)</code> runs synchronously through the normal capture/target/bubble phases, so a custom event with <code>bubbles: true</code> can be caught by an ancestor — enabling delegation and loose coupling. This is the native event-bus mechanism behind web components.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A child component announces an event; an ancestor reacts.', v: `// Inside a component — announce that an item was selected:
function selectItem(item) {
  const event = new CustomEvent('item:select', {
    detail: { id: item.id, name: item.name },
    bubbles: true,                       // let ancestors hear it
  });
  itemElement.dispatchEvent(event);      // fires synchronously
}

// Anywhere up the tree — no direct reference to the child needed:
list.addEventListener('item:select', (event) => {
  console.log('selected', event.detail.id, event.detail.name);
});` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Web components emitting events for their host app to consume.',
        'Decoupling sibling or distant components without a shared parent passing callbacks.',
        'A lightweight DOM-based event bus instead of pulling in a state library.',
        'Signalling cross-cutting concerns (a toast request, an analytics event) up the tree.',
      ] },
      { t: 'warn', v: 'Custom events dispatch <em>synchronously</em> — <code>dispatchEvent</code> returns only after every listener has run, so a slow handler blocks your code. Namespace your event types (e.g. <code>"cart:add"</code>) to avoid colliding with built-ins or other libraries. Without <code>bubbles: true</code> the event only reaches listeners on the exact target, which surprises people expecting delegation.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['dom-events', 'event-bubbling-capturing', 'event-delegation', 'mutation-observer'],
  },
  {
    term: 'Pointer events',
    slug: 'pointer-events',
    aliases: ['PointerEvent', 'pointerdown', 'touch mouse pen'],
    categories: ['Web Platform', 'Accessibility'],
    short: 'One unified event model for mouse, touch, and pen input.',
    blocks: [
      { t: 'p', v: '<strong>Pointer events</strong> unify mouse, touch, and stylus input under one event model, so you write a single set of handlers instead of juggling separate mouse and touch code paths. A <code>PointerEvent</code> extends <code>MouseEvent</code> with the input type, pressure, tilt, and a stable pointer id for multi-touch.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'The events mirror the mouse ones — <code>pointerdown</code>, <code>pointermove</code>, <code>pointerup</code>, <code>pointercancel</code>, <code>pointerenter</code>/<code>pointerleave</code> — but each event reports <code>pointerType</code> (<code>"mouse"</code>, <code>"touch"</code>, or <code>"pen"</code>), a <code>pointerId</code>, plus <code>pressure</code>, <code>width</code>/<code>height</code>, and tilt. <code>element.setPointerCapture(pointerId)</code> routes all subsequent events for that pointer to the element even if the pointer leaves it — essential for drag and slider interactions that must not lose tracking.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A drag handler that works for mouse, touch, and pen alike.', v: `slider.addEventListener('pointerdown', (event) => {
  slider.setPointerCapture(event.pointerId); // keep receiving moves
  slider.addEventListener('pointermove', onMove);
});

function onMove(event) {
  if (event.pointerType === 'pen') {
    useThickness(event.pressure);        // pen-only: pressure sensitivity
  }
  updatePosition(event.clientX);
}

slider.addEventListener('pointerup', (event) => {
  slider.releasePointerCapture(event.pointerId);
  slider.removeEventListener('pointermove', onMove);
});` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Drag-and-drop, sliders, and resizers that must behave identically across input types.',
        'Drawing and signature pads using <code>pressure</code> and tilt from a stylus.',
        'Multi-touch gestures tracked by distinct <code>pointerId</code> values.',
        'Replacing parallel <code>mouse*</code> and <code>touch*</code> handlers with one code path.',
      ] },
      { t: 'warn', v: 'Use <code>setPointerCapture</code> for drags so a fast move outside the element does not drop the gesture, and handle <code>pointercancel</code> (the system can steal the pointer, e.g. for a browser gesture). For accessibility, never rely on pointer events alone — keyboard users need <code>keydown</code> equivalents, and a control driven only by pointer is unusable without a mouse or touchscreen.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }, { mode: 'ui', label: 'UI build drills' }],
    see: ['dom-events', 'drag-and-drop', 'event-bubbling-capturing', 'web-animations-api'],
  },
  {
    term: 'Drag & drop',
    slug: 'drag-and-drop',
    aliases: ['drag and drop', 'HTML5 drag drop', 'dataTransfer'],
    categories: ['Web Platform', 'Accessibility'],
    short: 'The native HTML API for dragging elements and dropping files in.',
    blocks: [
      { t: 'p', v: 'The native <strong>Drag and Drop</strong> API lets the user drag an element (or a file from the desktop) and drop it onto a target, coordinated through a sequence of drag events and a shared <code>dataTransfer</code> object. It is the built-in way to accept dropped files and to move items between regions.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Mark a source draggable with the <code>draggable</code> attribute; it fires <code>dragstart</code>, where you put data on <code>event.dataTransfer</code>. A potential drop target fires <code>dragenter</code>, <code>dragover</code>, and <code>drop</code> — and crucially you must call <code>event.preventDefault()</code> on <code>dragover</code> to mark the element as a valid drop zone, otherwise <code>drop</code> never fires. On <code>drop</code> you read <code>dataTransfer</code>: <code>getData</code> for serialised data, or <code>files</code> for dropped OS files.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A drop zone that accepts files dropped from the desktop.', v: `const zone = document.querySelector('#dropzone');

zone.addEventListener('dragover', (event) => {
  event.preventDefault();                // REQUIRED to allow a drop
  zone.classList.add('is-over');
});

zone.addEventListener('dragleave', () => zone.classList.remove('is-over'));

zone.addEventListener('drop', (event) => {
  event.preventDefault();                // stop the browser opening the file
  zone.classList.remove('is-over');
  const files = [...event.dataTransfer.files];
  files.forEach(upload);
});` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Accepting files dropped from the desktop into an upload zone.',
        'Reordering list items or kanban cards by dragging.',
        'Moving items between columns, trees, or panels.',
        'Dragging content out of the page into other apps via <code>dataTransfer</code>.',
      ] },
      { t: 'warn', v: 'The most common bug is forgetting <code>preventDefault</code> on <code>dragover</code> — without it the element is never a valid target and <code>drop</code> silently never fires. The native API is also famously awkward (drag image control, flicker, mobile gaps); many teams build custom drag with pointer events instead. Always add a keyboard-accessible alternative — drag-and-drop alone fails accessibility.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }, { mode: 'ui', label: 'UI build drills' }],
    see: ['pointer-events', 'blob-and-file', 'dom-events', 'formdata'],
  },
  {
    term: 'Fullscreen API',
    slug: 'fullscreen-api',
    aliases: ['fullscreen', 'requestFullscreen', 'full screen'],
    categories: ['Web Platform', 'Accessibility'],
    short: 'Make an element fill the whole screen, with the user’s consent.',
    blocks: [
      { t: 'p', v: 'The <strong>Fullscreen API</strong> lets a single element — a video player, an image, a game canvas, the whole app — expand to fill the entire screen, hiding browser chrome and other applications. It can only be entered in response to a user gesture, and the user can always exit with Escape.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: '<code>element.requestFullscreen()</code> returns a promise and must be called from within a user gesture (a click). <code>document.exitFullscreen()</code> leaves it, and <code>document.fullscreenElement</code> tells you which element (if any) is currently fullscreen — null when not. The <code>fullscreenchange</code> event fires on entering and leaving so you can update your UI (swap the icon, resize a canvas), and <code>fullscreenerror</code> fires if the request is rejected.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Toggle fullscreen on a player element from a button.', v: `const player = document.querySelector('#player');
const btn = document.querySelector('#fs-toggle');

btn.addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else {
      await player.requestFullscreen();  // must be inside a user gesture
    }
  } catch (err) {
    console.warn('Fullscreen request failed', err);
  }
});

document.addEventListener('fullscreenchange', () => {
  btn.textContent = document.fullscreenElement ? 'Exit' : 'Fullscreen';
});` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Video and media players expanding to fill the screen.',
        'Presentations, slideshows, and image lightboxes.',
        'Games and immersive canvas experiences.',
        'Distraction-free editing or reading modes.',
      ] },
      { t: 'warn', v: 'A fullscreen request outside a user gesture is rejected, so wire it to a click, not page load. The user can exit at any time with Escape — never assume you stay fullscreen — and you must listen to <code>fullscreenchange</code> to keep your UI in sync. Some browsers still prefix or vary the API, and an iframe needs <code>allowfullscreen</code> to be permitted to request it.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['web-animations-api', 'page-visibility', 'dom-events', 'media-queries-js'],
  },
  {
    term: 'Web Animations API',
    slug: 'web-animations-api',
    aliases: ['WAAPI', 'element.animate', 'web animations'],
    categories: ['Web Platform', 'Performance'],
    short: 'Create and control animations in JavaScript with native playback.',
    blocks: [
      { t: 'p', v: 'The <strong>Web Animations API</strong> (WAAPI) drives animations from JavaScript with the same engine that powers CSS animations and transitions. <code>element.animate(keyframes, options)</code> returns an <code>Animation</code> object you can play, pause, reverse, seek, and speed up — combining the performance of CSS with the control of code.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'You pass an array of keyframe objects (the CSS properties at each step) and a timing object (<code>duration</code>, <code>easing</code>, <code>iterations</code>, <code>delay</code>, <code>fill</code>). The returned <code>Animation</code> exposes <code>play()</code>, <code>pause()</code>, <code>reverse()</code>, <code>cancel()</code>, a <code>currentTime</code> you can set to scrub, a <code>playbackRate</code>, and a <code>finished</code> promise that resolves when it completes. Because the browser can run these animations off the main thread (for compositor-friendly properties like <code>transform</code> and <code>opacity</code>), they stay smooth even under load.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Animate an element and await completion with the finished promise.', v: `const animation = box.animate(
  [
    { transform: 'translateX(0)', opacity: 1 },
    { transform: 'translateX(300px)', opacity: 0.2 },
  ],
  { duration: 600, easing: 'ease-in-out', fill: 'forwards' },
);

animation.pause();                       // full programmatic control
playButton.addEventListener('click', () => animation.play());

await animation.finished;                // a promise that settles when done
console.log('animation complete');` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Dynamic animations whose values are computed at runtime, awkward to express in static CSS.',
        'Coordinating sequences with the <code>finished</code> promise instead of <code>animationend</code> events.',
        'Scrubbable, reversible, or speed-controllable animations (a draggable progress).',
        'Pausing and resuming animations in response to app state or visibility.',
      ] },
      { t: 'warn', v: 'Animating layout-affecting properties (<code>width</code>, <code>top</code>, <code>margin</code>) forces reflow on every frame and janks — prefer <code>transform</code> and <code>opacity</code>, which the compositor handles cheaply. Honour <code>prefers-reduced-motion</code> for accessibility, and remember a <code>fill: "forwards"</code> animation keeps overriding the element’s style after it ends, which can confuse later updates.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }, { mode: 'ui', label: 'UI build drills' }],
    see: ['media-queries-js', 'pointer-events', 'fullscreen-api', 'page-visibility'],
  },
  {
    term: 'matchMedia',
    slug: 'media-queries-js',
    aliases: ['matchMedia', 'MediaQueryList', 'media queries in JS'],
    categories: ['Web Platform', 'CSS'],
    short: 'Evaluate CSS media queries from JavaScript and react to changes.',
    blocks: [
      { t: 'p', v: '<strong>window.matchMedia</strong> evaluates a CSS media query in JavaScript and lets you react when its result changes. It is how code reads the same breakpoints, color-scheme, and motion preferences that CSS uses — without parsing <code>window.innerWidth</code> by hand or attaching a resize listener.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: '<code>matchMedia(queryString)</code> returns a <code>MediaQueryList</code> whose <code>matches</code> boolean tells you if the query currently holds. You listen for changes with <code>mql.addEventListener("change", handler)</code>; the handler receives an event whose <code>matches</code> reflects the new state. This is far more efficient than a resize handler because the browser only notifies you when the query actually flips, not on every pixel of resize.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'React to dark mode and reduced-motion preferences from JS.', v: `const dark = matchMedia('(prefers-color-scheme: dark)');
applyTheme(dark.matches ? 'dark' : 'light');
dark.addEventListener('change', (event) => {
  applyTheme(event.matches ? 'dark' : 'light');
});

// Respect the user's motion preference before animating:
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
if (!reduce.matches) startAnimation();

// A breakpoint, evaluated once and on every flip:
const wide = matchMedia('(min-width: 768px)');
wide.addEventListener('change', (event) => layout(event.matches ? 'wide' : 'narrow'));` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Reading the user’s <code>prefers-color-scheme</code> to set a default theme.',
        'Honouring <code>prefers-reduced-motion</code> before triggering animations.',
        'Switching JS-driven layout or behaviour at the same breakpoints as your CSS.',
        'Detecting hover capability, orientation, or pointer type for adaptive UI.',
      ] },
      { t: 'warn', v: 'Read <code>matches</code> for the initial state <em>and</em> add the <code>change</code> listener — the listener does not fire on registration, so relying on it alone misses the starting value. The older <code>mql.addListener</code>/<code>removeListener</code> API is deprecated in favour of <code>addEventListener("change")</code>; use the latter. Keep JS breakpoints in sync with your CSS or behaviour and styling will disagree.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['resize-observer', 'web-animations-api', 'navigator-api', 'page-visibility'],
  },
  {
    term: 'Web Share API',
    slug: 'web-share-api',
    aliases: ['navigator.share', 'web share', 'native share sheet'],
    categories: ['Web Platform', 'Network'],
    short: 'Invoke the OS native share sheet to share text, links, or files.',
    blocks: [
      { t: 'p', v: 'The <strong>Web Share API</strong> (<code>navigator.share</code>) lets a web page trigger the operating system’s native share sheet, handing a URL, text, or files to whatever apps the user has installed — messaging, mail, social, notes. It gives web apps the same one-tap sharing native apps enjoy, without you building a custom share menu.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: '<code>navigator.share({ title, text, url, files })</code> returns a promise that resolves once the user completes or dismisses the share, and rejects if it fails or is cancelled (an <code>AbortError</code>). It must be called from a user gesture and only works in a secure context. Sharing files additionally requires checking <code>navigator.canShare({ files })</code> first, since file sharing has narrower support than text and URLs.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Share a link via the native sheet, falling back to copy.', v: `async function share() {
  const data = { title: 'GoodAds', text: 'Check this out', url: location.href };

  if (navigator.share) {
    try {
      await navigator.share(data);       // opens the OS share sheet
    } catch (err) {
      if (err.name !== 'AbortError') console.warn(err); // user cancelled is fine
    }
  } else {
    await navigator.clipboard.writeText(data.url); // fallback for desktop
    showToast('Link copied');
  }
}

shareButton.addEventListener('click', share); // must be a user gesture` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Share buttons on articles, products, or media that open the native share sheet.',
        'Sharing generated files (an exported image or PDF) via <code>files</code> after a <code>canShare</code> check.',
        'Letting mobile users send a link to any installed app without a custom menu.',
        'Progressive enhancement — native share where supported, copy-link fallback elsewhere.',
      ] },
      { t: 'warn', v: 'Support is mainly mobile and Safari; many desktop browsers lack it, so always feature-detect with <code>"share" in navigator</code> and provide a fallback. It requires a secure context and a user gesture — calling it on load is rejected. Treat a rejected promise carefully: an <code>AbortError</code> usually means the user simply cancelled, not that anything broke.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['navigator-api', 'clipboard-api', 'permissions-api', 'url-api'],
  },
  {
    term: 'Permissions API',
    slug: 'permissions-api',
    aliases: ['navigator.permissions', 'permissions', 'permission state'],
    categories: ['Web Platform', 'Security'],
    short: 'Query the status of powerful permissions without triggering a prompt.',
    blocks: [
      { t: 'p', v: 'The <strong>Permissions API</strong> (<code>navigator.permissions</code>) lets you query the current state of a powerful capability — geolocation, notifications, camera, clipboard — and observe when it changes, all <em>without</em> triggering the permission prompt. It lets you adapt your UI to what the user has already granted, denied, or not yet been asked.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: '<code>navigator.permissions.query({ name })</code> returns a promise resolving to a <code>PermissionStatus</code> whose <code>state</code> is <code>"granted"</code>, <code>"denied"</code>, or <code>"prompt"</code> (not yet decided). The status object fires a <code>change</code> event when the state shifts — for instance if the user revokes access in site settings — so your UI can update live. Querying never shows a prompt; only the underlying API call (like <code>getCurrentPosition</code>) does.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Tailor the UI to the current permission state, then react to changes.', v: `const status = await navigator.permissions.query({ name: 'geolocation' });

function reflect(state) {
  if (state === 'granted') showLocationFeatures();
  else if (state === 'denied') showManualEntry();
  else promptToEnable();                 // 'prompt' — not yet asked
}

reflect(status.state);
status.addEventListener('change', () => reflect(status.state));
// e.g. the user revokes access in site settings — UI updates without a reload.` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Deciding whether to show an "enable location/notifications" call-to-action or the feature itself.',
        'Reacting live when a user revokes a permission in browser settings.',
        'Avoiding a jarring prompt by checking state and explaining value first.',
        'Gating optional enhancements (camera, clipboard read) behind a granted check.',
      ] },
      { t: 'warn', v: 'Querying tells you state but does not request it — you still call the real API (within a user gesture) to actually prompt. Permission name support is uneven across browsers, so wrap <code>query</code> in <code>try/catch</code> and feature-detect. A <code>"prompt"</code> state does not guarantee the prompt will appear (it may be blocked), so never block core flows on a permission you cannot guarantee.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['geolocation-api', 'notification-api', 'clipboard-api', 'navigator-api'],
  },
];
