// Phase 6 of the Frontload JS Tutorial — regex deep-dives and web components.
// Same block vocabulary as lessons.js. All prose and runnable examples are
// original, grounded in standard behaviour; no source text is reproduced. Regex
// topics run in the in-page runner; web components are reference snippets. Tag
// names in prose use &lt; / &gt; so they render as text, not real elements.

export const moreLessons5 = [
  // ───────────── Fundamentals · Built-in types (regex deep-dives) ─────────────
  {
    slug: 'regex-classes-anchors',
    part: 'Fundamentals',
    chapter: 'Built-in types',
    title: 'Regex: character classes, anchors & boundaries',
    summary: 'Matching sets of characters and positions — the building blocks beneath every pattern.',
    est: 9,
    blocks: [
      { t: 'p', v: 'Building on the Regular expressions lesson, this covers the two ideas most patterns rest on: <strong>character classes</strong> (which characters match) and <strong>anchors/boundaries</strong> (which positions match).' },
      { t: 'h', v: 'Character classes' },
      { t: 'ul', v: [
        '<code>\\d</code> digit · <code>\\w</code> word char (letters, digits, _) · <code>\\s</code> whitespace',
        '<code>\\D</code> <code>\\W</code> <code>\\S</code> — the negations',
        '<code>[abc]</code> a set · <code>[a-z]</code> a range · <code>[^0-9]</code> anything but',
        '<code>.</code> any char except newline (add the <code>s</code> flag to include newlines)',
      ] },
      { t: 'code', run: true, v: "console.log('a1 b2 c3'.match(/\\d/g));      // ['1','2','3']\nconsole.log('Hello, World!'.match(/\\w+/g)); // ['Hello','World']\nconsole.log('a1b2'.match(/[a-z]/g));        // ['a','b']\nconsole.log('a1b2'.match(/[^a-z]/g));       // ['1','2']" },
      { t: 'h', v: 'Anchors & boundaries' },
      { t: 'p', v: '<code>^</code> and <code>$</code> match the start and end (of the string, or of each line with the <code>m</code> flag). <code>\\b</code> matches a <em>word boundary</em> — the edge between a word char and a non-word char.' },
      { t: 'code', run: true, v: "console.log(/^\\d{4}$/.test('2026'));   // true  — exactly four digits, whole string\nconsole.log(/^\\d{4}$/.test('2026px')); // false — anchors reject extra chars\nconsole.log('cat cats category'.match(/\\bcat\\b/g)); // ['cat'] — whole word only\nconsole.log('  hi  '.replace(/^\\s+|\\s+$/g, '')); // 'hi' — a trim()" },
      { t: 'note', v: 'Inside a class most metacharacters lose their meaning, so <code>[.+*]</code> matches a literal dot, plus, or star. With the <code>u</code> flag you can match Unicode categories: <code>/\\p{Letter}/u</code>.' },
    ],
  },
  {
    slug: 'regex-groups-lookaround',
    part: 'Fundamentals',
    chapter: 'Built-in types',
    title: 'Regex: groups, lookaround & backreferences',
    summary: 'Capturing parts of a match, asserting context without consuming it, and the backtracking trap.',
    est: 10,
    blocks: [
      { t: 'p', v: 'Groups let you capture pieces of a match; lookaround lets you assert what’s around a match without including it. These are what turn regex from “find text” into “parse text”.' },
      { t: 'h', v: 'Capturing & named groups' },
      { t: 'code', run: true, v: "const re = /(?<key>\\w+)=(?<val>\\w+)/g;\nfor (const m of 'a=1;b=2'.matchAll(re)) {\n  console.log(m.groups.key, '->', m.groups.val); // a -> 1 / b -> 2\n}\n// (?:...) is a NON-capturing group — group without saving the text\nconsole.log('2026-06'.replace(/(\\d{4})-(?:\\d{2})/, '$1')); // '2026'" },
      { t: 'h', v: 'Backreferences' },
      { t: 'p', v: 'A backreference (<code>\\1</code>, or <code>\\k&lt;name&gt;</code>) matches the same text a previous group captured — handy for finding repeats or matching paired quotes.' },
      { t: 'code', run: true, v: "console.log(/\\b(\\w+)\\s+\\1\\b/.test('hello hello')); // true — a doubled word\nconsole.log(/\\b(\\w+)\\s+\\1\\b/.test('hello world')); // false" },
      { t: 'h', v: 'Lookahead & lookbehind' },
      { t: 'p', v: '<code>(?=…)</code> asserts what follows, <code>(?!…)</code> asserts what does <em>not</em> follow; <code>(?&lt;=…)</code> and <code>(?&lt;!…)</code> do the same looking backwards. The asserted text is not consumed.' },
      { t: 'code', run: true, v: "// password: 6+ chars AND contains a digit\nconst strong = /^(?=.*\\d).{6,}$/;\nconsole.log(strong.test('abc123')); // true\nconsole.log(strong.test('abcdef')); // false (no digit)\n// lookbehind: the number after a $\nconsole.log('it costs $42 today'.match(/(?<=\\$)\\d+/)[0]); // '42'" },
      { t: 'warn', v: 'Nested quantifiers on overlapping patterns (like <code>(a+)+$</code> against a long non-match) can cause <em>catastrophic backtracking</em> — the engine tries exponentially many combinations and hangs. Keep patterns specific and avoid ambiguous nesting.' },
      { t: 'practice', v: [{ mode: 'coding', id: 'camelcase', label: 'Convert to camelCase' }] },
    ],
  },
  // ───────────── Web components ─────────────
  {
    slug: 'web-components',
    part: 'Web components',
    chapter: 'Components',
    title: 'Web Components: custom elements & Shadow DOM',
    summary: 'Building reusable, framework-agnostic elements with encapsulated markup and styles.',
    est: 11,
    blocks: [
      { t: 'p', v: '<strong>Web Components</strong> let you define your own HTML elements with self-contained behaviour, markup and styles that work in any framework or none. They rest on three pillars: custom elements, Shadow DOM, and the &lt;template&gt; element. (Reference snippets — no document in the runner.)' },
      { t: 'h', v: 'Custom elements' },
      { t: 'p', v: 'Extend <code>HTMLElement</code>, register a tag name (which must contain a hyphen), and hook into lifecycle callbacks.' },
      { t: 'code', v: "class CounterButton extends HTMLElement {\n  connectedCallback() {        // runs when added to the DOM\n    this.count = 0;\n    this.textContent = 'Count: 0';\n    this.addEventListener('click', () => {\n      this.textContent = 'Count: ' + (++this.count);\n    });\n  }\n  disconnectedCallback() { /* clean up listeners/timers here */ }\n  static get observedAttributes() { return ['label']; }\n  attributeChangedCallback(name, oldVal, newVal) { /* react to attribute changes */ }\n}\ncustomElements.define('counter-button', CounterButton);\n// Use it in HTML as: &lt;counter-button&gt;&lt;/counter-button&gt;" },
      { t: 'h', v: 'Shadow DOM — encapsulation' },
      { t: 'p', v: 'Attaching a <em>shadow root</em> gives the element its own private DOM subtree whose styles don’t leak out and aren’t affected by the page’s CSS. A <code>&lt;slot&gt;</code> projects the element’s light-DOM children into the shadow tree.' },
      { t: 'code', v: "class FancyCard extends HTMLElement {\n  constructor() {\n    super();\n    const root = this.attachShadow({ mode: 'open' });\n    root.innerHTML = `\n      <style>.box { border: 1px solid; padding: 1rem; }</style>\n      <div class=\"box\"><slot></slot></div>\n    `; // these styles are scoped to this component only\n  }\n}\ncustomElements.define('fancy-card', FancyCard);" },
      { t: 'note', v: 'Shadow-DOM style isolation is why design systems (and many built-in elements like the video controls) use web components. Events from inside a shadow tree need <code>composed: true</code> to cross the boundary (see Custom events).' },
      { t: 'warn', v: 'A hyphen in the tag name is mandatory (<code>my-widget</code>, not <code>widget</code>) — it’s how the parser tells custom elements apart from current and future built-in ones.' },
    ],
  },
];
