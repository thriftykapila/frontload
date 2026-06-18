// React theory lessons — a react.dev/learn-style course, structured like the
// JavaScript tutorial (parts → chapters → lessons), each lesson its own
// indexable page. All prose and code is original, cross-checked against React's
// documented behaviour. Block vocab matches the React questions reader:
//   p | h | ul | ol | note | warn  (prose; 'p'/li allow authored inline HTML)
//   code { v, caption? }            static code (React/JSX is not run in-browser)
//   demo { id, caption? }           an interactive demo (ReactDemos.jsx)
//   diagram { v, caption? }         inline SVG
//   practice { v:[{mode,id,label}] }
//
// Authored lessons carry `blocks`; the rest carry blocks:null (shown as
// "Being written", excluded from indexing until ready).

export const reactLessons = [
  // ===================== PART 1 — Describing the UI =====================
  {
    slug: 'your-first-component', part: 'Describing the UI', chapter: 'Components & JSX', est: 7,
    title: 'Your first component', summary: 'Components are reusable functions that return markup.',
    blocks: [
      { t: 'p', v: 'React apps are built entirely out of <strong>components</strong>: reusable pieces of UI. A component is a JavaScript function that returns markup. That is the whole idea — your buttons, sidebars and entire pages are all just functions returning what they should look like.' },
      { t: 'h', v: 'Defining a component' },
      { t: 'p', v: 'A component is a function whose name starts with a <strong>capital letter</strong> and which returns JSX (markup).' },
      { t: 'code', caption: 'A component is just a function that returns markup.', v: `function Profile() {
  return <img src="/ada.jpg" alt="Ada Lovelace" />;
}` },
      { t: 'p', v: 'Two non-negotiable rules: the name must be capitalised — React treats a lowercase tag like <code>&lt;profile&gt;</code> as an HTML element, and a capitalised one like <code>&lt;Profile&gt;</code> as your component — and the function must return a single piece of JSX (or <code>null</code>).' },
      { t: 'h', v: 'Using a component' },
      { t: 'p', v: 'Once defined, a component can be nested inside others, as many times as you like.' },
      { t: 'code', caption: 'Gallery renders Profile three times.', v: `function Gallery() {
  return (
    <section>
      <h1>Amazing scientists</h1>
      <Profile />
      <Profile />
      <Profile />
    </section>
  );
}` },
      { t: 'note', v: 'Capitalisation is meaningful. <code>&lt;Profile /&gt;</code> is your component; <code>&lt;profile /&gt;</code> is treated as an unknown HTML tag.' },
      { t: 'warn', v: 'Never define a component inside another component\'s body. Declare components at the top level of a file. A nested definition is recreated on every render, which resets its state and hurts performance.' },
    ],
  },
  {
    slug: 'importing-and-exporting-components', part: 'Describing the UI', chapter: 'Components & JSX', est: 6,
    title: 'Importing and exporting components', summary: 'Split components across files with default and named exports.',
    blocks: [
      { t: 'p', v: 'As an app grows you split components into their own files (modules). A file can have one <strong>default export</strong> and any number of <strong>named exports</strong>.' },
      { t: 'h', v: 'Default exports' },
      { t: 'p', v: 'A file can have at most one default export. The importing file chooses the name.' },
      { t: 'code', caption: 'Default export and import.', v: `// Profile.js
export default function Profile() {
  return <img src="/ada.jpg" alt="Ada" />;
}

// Gallery.js
import Profile from './Profile.js'; // name is up to you` },
      { t: 'h', v: 'Named exports' },
      { t: 'p', v: 'A file can have many named exports. You import them by their exact name, inside braces.' },
      { t: 'code', caption: 'Named exports are imported by exact name.', v: `// utils.js
export function Avatar() { /* ... */ }
export function Bio() { /* ... */ }

// App.js
import { Avatar, Bio } from './utils.js';` },
      { t: 'note', v: 'A common convention: the main component of a file is the default export, and smaller helpers are named exports. Pick a style and keep it consistent within a file.' },
    ],
  },
  {
    slug: 'writing-markup-with-jsx', part: 'Describing the UI', chapter: 'Components & JSX', est: 7,
    title: 'Writing markup with JSX', summary: 'JSX looks like HTML but is stricter JavaScript.',
    blocks: [
      { t: 'p', v: 'JSX is a syntax extension that lets you write markup inside JavaScript. It resembles HTML but is stricter, and it is really JavaScript — it compiles to function calls that create React elements. Markup and the logic that drives it live together in one component.' },
      { t: 'h', v: 'The three rules of JSX' },
      { t: 'ol', v: [
        '<strong>Return a single root element.</strong> Wrap siblings in a parent tag, or in an empty <code>&lt;&gt;…&lt;/&gt;</code> Fragment when you do not want an extra DOM node.',
        '<strong>Close every tag.</strong> Self-closing tags need the slash (<code>&lt;img /&gt;</code>), and wrapping tags need a matching close (<code>&lt;li&gt;…&lt;/li&gt;</code>).',
        '<strong>camelCase most attributes.</strong> Because JSX is JavaScript, attributes become camelCase: <code>className</code> (not <code>class</code>), <code>htmlFor</code> (not <code>for</code>), <code>strokeWidth</code> (not <code>stroke-width</code>).',
      ] },
      { t: 'code', caption: 'A Fragment groups siblings without adding a DOM node.', v: `return (
  <>
    <h1>Ada Lovelace</h1>
    <img src="/ada.jpg" alt="Ada" className="photo" />
  </>
);` },
      { t: 'note', v: '<code>class</code> becomes <code>className</code> because <code>class</code> is a reserved word in JavaScript. When converting HTML, a converter can save time — but knowing the rules makes the errors obvious.' },
    ],
  },
  {
    slug: 'javascript-in-jsx', part: 'Describing the UI', chapter: 'Components & JSX', est: 7,
    title: 'JavaScript in JSX with curly braces', summary: 'Curly braces open a window from markup back to JS.',
    blocks: [
      { t: 'p', v: 'Curly braces <code>{ }</code> let you drop out of markup and back into JavaScript. Inside them you can put any JavaScript <em>expression</em> — a variable, a property access, a function call.' },
      { t: 'code', caption: 'A variable used as text and as an attribute.', v: `const name = 'Ada';
const url = '/ada.jpg';
return <img src={url} alt={'Photo of ' + name} />;` },
      { t: 'h', v: 'Where curly braces work' },
      { t: 'ul', v: [
        'As <strong>text</strong> directly inside a tag: <code>&lt;h1&gt;{name}&apos;s page&lt;/h1&gt;</code>.',
        'As an <strong>attribute value</strong>, right after the <code>=</code>: <code>src={url}</code>.',
      ] },
      { t: 'h', v: 'The "double curly" is just an object' },
      { t: 'p', v: 'You will see <code>{{ }}</code> — that is an object literal inside the JSX curly braces. The most common case is an inline <code>style</code> object, whose keys are camelCased CSS properties.' },
      { t: 'code', caption: 'style takes an object, not a string.', v: `return <div style={{ color: 'crimson', paddingTop: 8 }}>Hi</div>;` },
      { t: 'warn', v: 'Only <em>expressions</em> go inside JSX curly braces — you cannot put an <code>if</code> statement or a <code>for</code> loop there. Use a ternary, <code>&amp;&amp;</code>, or compute the value on a line above the <code>return</code>.' },
    ],
  },
  {
    slug: 'passing-props', part: 'Describing the UI', chapter: 'Props, logic & structure', est: 8,
    title: 'Passing props to a component', summary: 'Props are how a parent passes data to a child.',
    blocks: [
      { t: 'p', v: 'Components talk to each other through <strong>props</strong>, much like function arguments. A parent passes props down; the child reads them. Props can be any JavaScript value — strings, numbers, objects, arrays, even other JSX.' },
      { t: 'code', caption: 'Destructure props in the parameter list.', v: `function Avatar({ name, size }) {
  return <img className="avatar" alt={name} width={size} height={size} />;
}

function App() {
  return <Avatar name="Ada" size={48} />;
}` },
      { t: 'h', v: 'Defaults, spreading and children' },
      { t: 'ul', v: [
        '<strong>Default values</strong> via destructuring: <code>function Avatar({ size = 32 })</code> uses 32 when <code>size</code> is omitted.',
        '<strong>Spread</strong> to forward every prop: <code>&lt;Avatar {...props} /&gt;</code> (use sparingly — it hides what is actually passed).',
        '<strong>children</strong> is a special prop: whatever JSX you nest inside a component arrives as <code>props.children</code>.',
      ] },
      { t: 'code', caption: 'Nested JSX arrives as the children prop.', v: `function Card({ children }) {
  return <div className="card">{children}</div>;
}

// usage
<Card><Avatar name="Ada" size={48} /></Card>` },
      { t: 'demo', id: 'props', caption: 'Change the inputs: the same component re-renders from its new props — it never mutates them.' },
      { t: 'note', v: 'Props are <strong>read-only</strong>. A component must never modify the props it receives. To change what shows on screen, the parent passes <em>different</em> props on the next render (often driven by state).' },
    ],
  },
  {
    slug: 'conditional-rendering', part: 'Describing the UI', chapter: 'Props, logic & structure', est: 7,
    title: 'Conditional rendering', summary: 'Show different UI with if, the ternary, and &&.',
    blocks: [
      { t: 'p', v: 'There is no special template syntax for conditions in React — you use ordinary JavaScript. Three patterns cover almost everything: an <code>if</code> before the return, the ternary operator inside JSX, and the logical <code>&amp;&amp;</code> operator.' },
      { t: 'h', v: 'if / return null' },
      { t: 'p', v: 'Returning <code>null</code> from a component renders nothing.' },
      { t: 'code', caption: 'Return early, or return null to render nothing.', v: `function Item({ name, packed }) {
  if (packed) return <li className="done">{name} ✓</li>;
  return <li>{name}</li>;
}` },
      { t: 'h', v: 'Ternary and && inside JSX' },
      { t: 'code', caption: 'Pick a branch with ?:, or show-or-nothing with &&.', v: `{isLoggedIn ? <Dashboard /> : <LoginForm />}

{unreadCount > 0 && <Badge count={unreadCount} />}` },
      { t: 'demo', id: 'conditional', caption: 'Toggle the condition and the count to see the ternary and && behave.' },
      { t: 'warn', v: 'With <code>&amp;&amp;</code>, watch out for falsy <em>numbers</em>: <code>{count &amp;&amp; &lt;X/&gt;}</code> renders <code>0</code> on screen when <code>count</code> is 0. Write <code>{count &gt; 0 &amp;&amp; …}</code> or use a ternary.' },
    ],
  },
  {
    slug: 'rendering-lists', part: 'Describing the UI', chapter: 'Props, logic & structure', est: 8,
    title: 'Rendering lists', summary: 'Turn arrays into UI with map() and stable keys.',
    blocks: [
      { t: 'p', v: 'You will often render one component per item in an array. Use the JavaScript array methods you already know — <code>map()</code> to transform each item into JSX, and <code>filter()</code> to drop some first.' },
      { t: 'code', caption: 'map() each item to an element; give each a key.', v: `const list = people.map((person) =>
  <li key={person.id}>{person.name}</li>
);
return <ul>{list}</ul>;` },
      { t: 'h', v: 'Keys give items identity' },
      { t: 'p', v: 'Each item in a list needs a <code>key</code> — a string or number that is <strong>unique among its siblings</strong> and <strong>stable across renders</strong>. Keys let React match items between renders so it can keep, move, or remove the right DOM nodes and state.' },
      { t: 'p', v: 'Use an id that comes from your data. Do <em>not</em> use the array index for lists that can reorder, filter, or change length — it causes subtle bugs.' },
      { t: 'demo', id: 'keys', caption: 'Type into each row, then reorder: index keys pin your text to the position; id keys follow the item.' },
      { t: 'note', v: 'Why index keys break, and the three cases where they are acceptable, are covered in depth in the “index as a key” interview question.' },
      { t: 'practice', v: [{ mode: 'ui', id: 'todo', label: 'Todo List — render a list and add/remove items with stable keys' }] },
    ],
  },
  {
    slug: 'keeping-components-pure', part: 'Describing the UI', chapter: 'Props, logic & structure', est: 8,
    title: 'Keeping components pure', summary: 'Same inputs → same output, and no side effects while rendering.',
    blocks: [
      { t: 'p', v: 'React assumes every component is a <strong>pure function</strong> of its props and state: given the same inputs it returns the same JSX, and it does not change anything that existed before it was called (no mutating outside variables, no side effects) while rendering.' },
      { t: 'h', v: 'What impurity looks like' },
      { t: 'code', caption: 'Impure: it mutates a variable from outside its scope.', v: `let guest = 0;
function Cup() {
  guest = guest + 1;            // ❌ side effect during render
  return <h2>Cup for guest #{guest}</h2>;
}` },
      { t: 'code', caption: 'Pure: it computes only from its props.', v: `function Cup({ guest }) {
  return <h2>Cup for guest #{guest}</h2>; // ✅ same prop → same output
}` },
      { t: 'h', v: 'Why purity matters' },
      { t: 'ul', v: [
        'Output is predictable and easy to reason about and test.',
        'React is free to skip a render, re-run one, or render in a different order — which is exactly what concurrent features, Fiber and Strict Mode rely on.',
      ] },
      { t: 'warn', v: 'Side effects — writing to the DOM, fetching, subscriptions, timers — must not run in the render body. They belong in event handlers or in effects. Strict Mode\'s double-render is designed to make accidental impurity loud in development.' },
      { t: 'note', v: 'It is fine to mutate variables and objects you created <em>during</em> this render (local scratch values). The rule is about not touching things that existed before the render began.' },
    ],
  },
  {
    slug: 'ui-as-a-tree', part: 'Describing the UI', chapter: 'Props, logic & structure', est: 6,
    title: 'Understanding your UI as a tree', summary: 'Render trees and module trees explain how React thinks.',
    blocks: [
      { t: 'p', v: 'React models your UI as a <strong>tree</strong>. Seeing it that way explains a lot of behaviour you will meet later — rendering, reconciliation, context, and state preservation.' },
      { t: 'h', v: 'The render tree' },
      { t: 'p', v: 'Each render produces a tree of components: a top-level component renders children, which render their own children, down to the leaves (the host elements like <code>&lt;div&gt;</code>). When a component re-renders, React re-renders its children by default, then diffs the new tree against the previous one (reconciliation) to update the DOM minimally.' },
      { t: 'h', v: 'The module dependency tree' },
      { t: 'p', v: 'Separately, your <code>import</code> statements form a module tree — which file depends on which. Bundlers use it to decide what JavaScript to ship and how to split it into chunks (relevant to code-splitting with <code>React.lazy</code> and Suspense).' },
      { t: 'note', v: 'Thinking in trees pays off: context flows <em>down</em> the render tree, lifting state up means moving it to a common ancestor, and keys are scoped to <em>siblings</em> within a parent — all consequences of the tree shape.' },
    ],
  },

  // ===================== PART 2 — Adding Interactivity =====================
  { slug: 'responding-to-events', part: 'Adding Interactivity', chapter: 'Events & state', est: 7, title: 'Responding to events', summary: 'Event handlers, propagation and passing handlers as props.', blocks: [
    { t: 'p', v: 'You make components interactive by attaching <strong>event handlers</strong> — functions that run in response to clicks, hovers, key presses, form submits, and so on. You pass the function itself as a prop like <code>onClick</code>; you do not call it.' },
    { t: 'code', caption: 'Pass the function, do not call it.', v: `function Button() {
  function handleClick() {
    alert('Clicked!');
  }
  return <button onClick={handleClick}>Click me</button>;
  // onClick={handleClick}  ✅ passes the function
  // onClick={handleClick()} ❌ calls it during render
}` },
    { t: 'h', v: 'Handlers can read props and state' },
    { t: 'p', v: 'Because handlers are defined inside the component, they close over its props and state — which is why a handler "knows" the current values. To pass arguments, wrap the call in an inline arrow: <code>onClick={() =&gt; onDelete(id)}</code>.' },
    { t: 'h', v: 'Passing handlers as props' },
    { t: 'p', v: 'A reusable component usually does not hardcode what happens — it accepts a handler as a prop and calls it. This is how a generic <code>Button</code> lets each parent decide the behaviour.' },
    { t: 'code', caption: 'The parent decides what the click does.', v: `function Button({ onClick, children }) {
  return <button onClick={onClick}>{children}</button>;
}

<Button onClick={() => playMovie()}>Play</Button>` },
    { t: 'h', v: 'Propagation' },
    { t: 'p', v: 'Events <strong>bubble</strong> up the tree: a click on a button inside a div also fires the div\'s <code>onClick</code>. Call <code>e.stopPropagation()</code> to stop that, and <code>e.preventDefault()</code> to cancel default browser behaviour (like a form reloading the page on submit).' },
    { t: 'note', v: 'Handlers are the right place for side effects that respond to a specific interaction — they run because the user did something, not as part of rendering.' },
    { t: 'practice', v: [{ mode: 'ui', id: 'stars', label: 'Star Rating — manage hover and selected state with click handlers' }] },
  ] },
  { slug: 'state-a-components-memory', part: 'Adding Interactivity', chapter: 'Events & state', est: 8, title: "State: a component's memory", summary: 'Why a regular variable is not enough, and how useState works.', blocks: [
    { t: 'p', v: 'Components often need to "remember" something between renders — what the user typed, which tab is open, whether a menu is expanded. A plain local variable cannot do this for two reasons: it is reset to its initial value on every render, and changing it does not tell React to re-render. <strong>State</strong> solves both.' },
    { t: 'demo', id: 'state-memory', caption: 'The plain variable resets to 0 every render; useState remembers and triggers the re-render.' },
    { t: 'h', v: 'useState' },
    { t: 'p', v: 'The <code>useState</code> Hook gives a component a piece of state. It returns the current value and a setter; calling the setter both stores the new value and schedules a re-render.' },
    { t: 'code', caption: 'Read the value, call the setter to update and re-render.', v: `function Counter() {
  const [count, setCount] = useState(0);
  return (
    <button onClick={() => setCount(count + 1)}>
      Clicked {count} times
    </button>
  );
}` },
    { t: 'h', v: 'How React keeps state straight' },
    { t: 'p', v: 'State is not stored in your variable — React stores it internally and hands it back on each render, matched to the Hook by call order (which is why the Rules of Hooks exist). Each component instance has its own independent state: render <code>&lt;Counter /&gt;</code> twice and the two counters do not affect each other.' },
    { t: 'note', v: 'Reach for state only for values that should change over time <em>and</em> drive what is on screen. Values you can compute from props or other state should be derived during render, not stored.' },
  ] },
  { slug: 'render-and-commit', part: 'Adding Interactivity', chapter: 'How rendering works', est: 7, title: 'Render and commit', summary: 'The three steps: trigger, render, commit.', blocks: [
    { t: 'p', v: 'Before a component shows on screen it goes through three steps. Understanding them clears up most "why did/didn\'t it update?" confusion.' },
    { t: 'ol', v: [
      '<strong>Trigger</strong> — a render is requested, either on the initial mount or because some component\'s state was updated (via a setter).',
      '<strong>Render</strong> — React calls your components to work out what should be on screen. On the first render it calls the root; on updates it calls the component whose state changed (and, by default, its children). This step must be pure.',
      '<strong>Commit</strong> — React applies the differences to the real DOM. On first render it inserts all the nodes; on updates it changes only what differs from last time.',
    ] },
    { t: 'h', v: 'Rendering is not painting' },
    { t: 'p', v: '"Render" means React calling your component function to get JSX — it does not by itself touch the DOM. React diffs the result and, in the commit step, makes the minimal DOM changes. If the output is identical to last time, the commit step does nothing to the DOM. After committing, the browser paints.' },
    { t: 'note', v: 'A re-render does not mean a slow DOM update. Most renders are cheap and many commit zero DOM changes. Worry about renders only when a specific one is expensive.' },
  ] },
  { slug: 'state-as-a-snapshot', part: 'Adding Interactivity', chapter: 'How rendering works', est: 8, title: 'State as a snapshot', summary: 'Why state looks "stale" inside the same render.', blocks: [
    { t: 'p', v: 'State behaves less like a variable you can read and write at any moment, and more like a <strong>snapshot</strong> taken for each render. When React renders a component, the state values are fixed for that render — and every function created during it (including event handlers) closes over those fixed values.' },
    { t: 'demo', id: 'state-batching', caption: 'setN(n + 1) three times only adds 1 — all three read the same snapshot of n from this render.' },
    { t: 'h', v: 'Why setting state does not change the variable now' },
    { t: 'p', v: 'Calling a setter does not change the <code>count</code> variable in the currently running code — it asks React to re-render with a new value. Within the same event, <code>count</code> keeps the value it had when the render started. That is why <code>setCount(count + 1)</code> called three times in one handler only increments by one: all three see the same <code>count</code>.' },
    { t: 'code', caption: 'All three reads see the same snapshot.', v: `function handleClick() {
  setCount(count + 1); // count is 0 → schedules 1
  setCount(count + 1); // count is still 0 → schedules 1
  setCount(count + 1); // count is still 0 → schedules 1
  // result: 1, not 3
}` },
    { t: 'note', v: 'This snapshot behaviour is also why a value read inside <code>setTimeout</code> reflects the render it was scheduled in, not "now". To act on the latest value, use the updater form (next lesson) or a ref.' },
  ] },
  { slug: 'queueing-state-updates', part: 'Adding Interactivity', chapter: 'How rendering works', est: 8, title: 'Queueing a series of state updates', summary: 'Batching and the updater function form.', blocks: [
    { t: 'p', v: 'React <strong>batches</strong> state updates: within a single event handler it collects all the setter calls and re-renders once, after the handler finishes. This avoids re-rendering on every individual <code>set</code> and is why state looks like a snapshot during the handler.' },
    { t: 'h', v: 'The updater function' },
    { t: 'p', v: 'When the next value depends on the previous one, pass a function to the setter instead of a value. React queues these updaters and runs them in order, each receiving the result of the last — so they compound instead of overwriting.' },
    { t: 'demo', id: 'state-batching', caption: 'The updater form setN(x => x + 1) ×3 adds 3, because each runs against the latest queued value.' },
    { t: 'code', caption: 'Updater functions compound; plain values overwrite.', v: `setCount(c => c + 1); // queued: takes latest, returns +1
setCount(c => c + 1); // takes that result, returns +1
setCount(c => c + 1); // → total +3` },
    { t: 'note', v: 'Rule of thumb: if the new state is derived from the old state, use the updater form <code>set(x =&gt; …)</code>. It is also the cure for the stale-closure interval bug (see the Hooks question).' },
  ] },
  { slug: 'updating-objects-in-state', part: 'Adding Interactivity', chapter: 'Updating state', est: 8, title: 'Updating objects in state', summary: 'Treat state as immutable; copy, then change.', blocks: [
    { t: 'p', v: 'You can hold objects in state, but you should treat them as <strong>read-only</strong>. Do not mutate an object that is in state — instead create a new object with the changes and pass it to the setter. Mutating in place does not trigger a re-render and breaks React\'s ability to detect changes.' },
    { t: 'code', caption: 'Copy with spread, override the changed field.', v: `const [user, setUser] = useState({ name: 'Ada', city: 'London' });

// ❌ mutates the existing object — no re-render
user.city = 'Paris';

// ✅ new object, changed field overridden
setUser({ ...user, city: 'Paris' });` },
    { t: 'h', v: 'Nested objects' },
    { t: 'p', v: 'Spread is shallow, so for nested updates you copy at each level you change. For deep or complex shapes this gets verbose — that is when an updater library like Immer (or a reducer) earns its place.' },
    { t: 'code', caption: 'Copy each level you touch.', v: `setUser({
  ...user,
  address: { ...user.address, city: 'Paris' },
});` },
    { t: 'warn', v: 'Why immutability matters: React decides whether to re-render by comparing references. If you mutate the same object, the reference is unchanged and React may skip the update. A fresh object guarantees the change is seen.' },
  ] },
  { slug: 'updating-arrays-in-state', part: 'Adding Interactivity', chapter: 'Updating state', est: 8, title: 'Updating arrays in state', summary: 'Add, remove and transform without mutating.', blocks: [
    { t: 'p', v: 'Arrays in state follow the same rule as objects: never mutate them in place. Avoid <code>push</code>, <code>pop</code>, <code>splice</code>, and index assignment; instead build a new array with non-mutating methods and pass it to the setter.' },
    { t: 'demo', id: 'array-state', caption: 'Add with [...prev, x], remove with filter — every change produces a new array.' },
    { t: 'h', v: 'The non-mutating toolkit' },
    { t: 'ul', v: [
      '<strong>Add</strong>: <code>[...arr, newItem]</code> (or <code>[newItem, ...arr]</code> to prepend).',
      '<strong>Remove</strong>: <code>arr.filter((item) =&gt; item.id !== id)</code>.',
      '<strong>Replace/update one</strong>: <code>arr.map((item) =&gt; item.id === id ? next : item)</code>.',
      '<strong>Insert at index</strong>: spread the slices around the new item, or use <code>toSpliced</code>.',
      '<strong>Sort/reverse</strong>: copy first (<code>[...arr].sort(...)</code>) because <code>sort</code>/<code>reverse</code> mutate.',
    ] },
    { t: 'code', caption: 'Updating one item by id without mutation.', v: `setTodos(todos.map((todo) =>
  todo.id === id ? { ...todo, done: !todo.done } : todo
));` },
    { t: 'note', v: 'Arrays of objects compound the rule: to change a property of one item, you make a new array <em>and</em> a new object for that item. <code>map</code> with a spread is the everyday pattern.' },
    { t: 'practice', v: [{ mode: 'debug', id: 'mutate-state', label: 'Fix a todo list that won\'t re-render (array mutation)' }] },
  ] },

  // ===================== PART 3 — Managing State =====================
  { slug: 'reacting-to-input-with-state', part: 'Managing State', chapter: 'Structuring state', est: 8, title: 'Reacting to input with state', summary: 'Think in states, not step-by-step manipulations.', blocks: [
    { t: 'p', v: 'React is <strong>declarative</strong>: you do not write the steps to manipulate the UI (show this, hide that, enable the button). Instead you describe what the UI should look like for each <em>state</em> the component can be in, and let React reconcile the DOM. The shift is from "how do I change the screen?" to "what states can this be in, and what does each look like?".' },
    { t: 'h', v: 'Think in states' },
    { t: 'ol', v: [
      'Identify the component\'s possible <strong>visual states</strong> (empty, typing, submitting, success, error).',
      'Work out what <strong>triggers</strong> the transitions between them (user input, a network response).',
      'Model the state with <code>useState</code> — ideally one value that captures the status, plus any data.',
      'Render each element <em>from</em> that state (disabled, messages, spinners are all derived).',
    ] },
    { t: 'demo', id: 'status-states', caption: 'Every control — the disabled input, the spinner, the messages — is derived from one status value.' },
    { t: 'note', v: 'Avoid driving the UI with a tangle of booleans (<code>isLoading</code>, <code>isError</code>, <code>isSuccess</code>) that can contradict each other. A single <code>status</code> string that can only hold one value at a time is usually clearer and impossible to get into an impossible state.' },
  ] },
  { slug: 'choosing-the-state-structure', part: 'Managing State', chapter: 'Structuring state', est: 8, title: 'Choosing the state structure', summary: 'Avoid redundant and contradictory state.', blocks: [
    { t: 'p', v: 'How you structure state decides how easy a component is to update and debug. A few principles keep it sane.' },
    { t: 'h', v: 'Do not store what you can compute' },
    { t: 'p', v: 'If a value can be calculated from existing props or state during render, calculate it — do not put it in its own state. Redundant state drifts out of sync the moment you forget to update it in one of the places.' },
    { t: 'code', caption: 'Derive during render instead of storing.', v: `// ❌ redundant — fullName can fall out of sync
const [firstName, setFirstName] = useState('Ada');
const [lastName, setLastName] = useState('Lovelace');
const [fullName, setFullName] = useState('Ada Lovelace');

// ✅ derive it
const fullName = firstName + ' ' + lastName;` },
    { t: 'h', v: 'More principles' },
    { t: 'ul', v: [
      '<strong>Group related state</strong> that always changes together (e.g. <code>{ x, y }</code> for a cursor) so you cannot update one without the other.',
      '<strong>Avoid contradictions</strong> — prefer one <code>status</code> over several booleans that could all be true at once.',
      '<strong>Avoid duplication</strong> — do not keep the same object in two pieces of state; store an id and look it up.',
      '<strong>Avoid deeply nested state</strong> — flatten it (normalize by id) so updates do not require copying many levels.',
    ] },
    { t: 'note', v: 'A good test: can your state ever represent something that should be impossible? If yes, restructure so the impossible state cannot be expressed.' },
  ] },
  { slug: 'sharing-state-between-components', part: 'Managing State', chapter: 'Sharing state', est: 9, title: 'Sharing state between components', summary: 'Lifting state up to a common parent.', blocks: [
    { t: 'p', v: 'When two components need to reflect the same data and change together, move the state out of them and up into their closest common parent. This is <strong>lifting state up</strong>: the parent owns the state and passes it down as props, along with handlers to change it. The children become controlled by props.' },
    { t: 'demo', id: 'lifting-state', caption: 'The "which panel is open" state lives in the parent, so opening one panel closes the other.' },
    { t: 'h', v: 'The pattern' },
    { t: 'ol', v: [
      'Remove the state from the child components.',
      'Pass the value down to them as props, and pass handlers down to update it.',
      'Move the <code>useState</code> into the closest parent that contains all the components that need it.',
    ] },
    { t: 'code', caption: 'Parent owns the value; children are controlled.', v: `function Parent() {
  const [active, setActive] = useState(0);
  return (
    <>
      <Panel isActive={active === 0} onShow={() => setActive(0)} />
      <Panel isActive={active === 1} onShow={() => setActive(1)} />
    </>
  );
}` },
    { t: 'note', v: 'There should be a single source of truth for each piece of state, owned by one component. Other components read it via props. If you find yourself syncing two states with an effect, you probably want to lift instead.' },
    { t: 'practice', v: [{ mode: 'ui', id: 'accordion', label: 'Accordion — lift the open-panel state so only one opens at a time' }] },
  ] },
  { slug: 'preserving-and-resetting-state', part: 'Managing State', chapter: 'Sharing state', est: 9, title: 'Preserving and resetting state', summary: 'How position in the tree (and keys) control state.', blocks: [
    { t: 'p', v: 'React associates state with a component\'s <strong>position in the render tree</strong>, not with the variable in your code. As long as the same component renders in the same spot, React keeps its state across renders. Render a different component there, or remove it, and the state is discarded.' },
    { t: 'demo', id: 'preserve-reset', caption: 'Same position keeps the count; a changing key resets it.' },
    { t: 'h', v: 'Same position preserves state' },
    { t: 'p', v: 'If you render <code>&lt;Counter /&gt;</code> at the same position across renders — even with different props — React preserves its state. Conditionally swapping between two <em>different</em> component types at one position resets state, because React tears the old one down.' },
    { t: 'h', v: 'Resetting state with a key' },
    { t: 'p', v: 'To force a reset while keeping the same component type, give it a <code>key</code> that changes. React treats a different key at the same position as a different element, so it unmounts the old one (discarding state) and mounts a fresh one. This is the idiomatic way to reset a form when, say, the selected user changes.' },
    { t: 'code', caption: 'Changing the key resets the subtree.', v: `// Switching users resets the form's internal state:
<EditForm key={selectedUserId} user={user} />` },
    { t: 'warn', v: 'A subtle gotcha: rendering a component at a different position (e.g. inside vs outside a conditional wrapper) counts as a different position and resets state. Keep the tree shape stable, or use a key deliberately.' },
    { t: 'practice', v: [{ mode: 'ui', id: 'tabs', label: 'Tabs — watch how panel state is preserved or reset as tabs change' }] },
  ] },
  { slug: 'extracting-state-into-a-reducer', part: 'Managing State', chapter: 'Reducers & context', est: 9, title: 'Extracting state logic into a reducer', summary: 'Consolidate update logic with useReducer.', blocks: [
    { t: 'p', v: 'When a component accumulates many state updates spread across many handlers, it gets hard to follow. A <strong>reducer</strong> consolidates all of that update logic into a single function outside the component. Components stop calling setters directly and instead <code>dispatch</code> actions — plain objects describing <em>what happened</em>.' },
    { t: 'demo', id: 'reducer', caption: 'Components dispatch add/remove actions; the reducer is the single place that computes the next state.' },
    { t: 'h', v: 'useReducer' },
    { t: 'p', v: 'A reducer is a pure function <code>(state, action) =&gt; nextState</code>. <code>useReducer</code> wires it up, returning the current state and a <code>dispatch</code> function.' },
    { t: 'code', caption: 'A reducer computes the next state from an action.', v: `function reducer(state, action) {
  switch (action.type) {
    case 'add':    return [...state, { id: action.id, text: action.text }];
    case 'remove': return state.filter((t) => t.id !== action.id);
    default:       return state;
  }
}

const [tasks, dispatch] = useReducer(reducer, []);
dispatch({ type: 'add', id: 1, text: 'Learn reducers' });` },
    { t: 'h', v: 'When to prefer a reducer over useState' },
    { t: 'ul', v: [
      'Many related updates with non-trivial logic — the reducer centralizes and names them.',
      'Updates you want to test in isolation — a reducer is a pure function you can unit test without React.',
      'Easier debugging — every change goes through one place, and each action describes intent.',
    ] },
    { t: 'note', v: 'Reducers must be pure and must not mutate state — return new objects/arrays, exactly like with <code>useState</code>. For simple, independent values, plain <code>useState</code> is still the better default.' },
  ] },
  { slug: 'passing-data-deeply-with-context', part: 'Managing State', chapter: 'Reducers & context', est: 9, title: 'Passing data deeply with context', summary: 'Avoid drilling for cross-cutting values.', blocks: [
    { t: 'p', v: 'Context lets a parent make a value available to every component below it, at any depth, without threading it through props. It is the tool for cross-cutting data — the current theme, the logged-in user, the locale — that many components need but few intermediate ones care about.' },
    { t: 'demo', id: 'context-theme', caption: 'The deep child reads the theme directly; the middle component passes nothing.' },
    { t: 'h', v: 'The three pieces' },
    { t: 'ol', v: [
      '<strong>Create</strong> a context: <code>const ThemeContext = createContext("light")</code>.',
      '<strong>Provide</strong> a value: wrap a subtree in <code>&lt;ThemeContext.Provider value={theme}&gt;</code>.',
      '<strong>Consume</strong> it anywhere below: <code>const theme = useContext(ThemeContext)</code>.',
    ] },
    { t: 'warn', v: 'Reach for context after composition. If the data only needs to reach one or two levels, passing props (or composing with <code>children</code>) is simpler. And remember: every consumer re-renders when the context value changes — see the Redux-vs-Context question for the performance details.' },
  ] },
  { slug: 'scaling-up-with-reducer-and-context', part: 'Managing State', chapter: 'Reducers & context', est: 9, title: 'Scaling up with reducer and context', summary: 'Combine the two for app-wide state.', blocks: [
    { t: 'p', v: 'Reducers and context are complementary: a reducer centralizes <em>how</em> state updates, and context delivers that state — and the <code>dispatch</code> function — to any component that needs it, without drilling. Together they give you a lightweight, app-wide state pattern with no external library.' },
    { t: 'h', v: 'The recipe' },
    { t: 'ol', v: [
      'Manage the state with <code>useReducer</code> in a top component.',
      'Create two contexts — one for the state, one for <code>dispatch</code> — and provide both.',
      'Read them anywhere below with <code>useContext</code>.',
    ] },
    { t: 'code', caption: 'Provide state and dispatch via context.', v: `const TasksContext = createContext(null);
const DispatchContext = createContext(null);

function TasksProvider({ children }) {
  const [tasks, dispatch] = useReducer(tasksReducer, []);
  return (
    <TasksContext.Provider value={tasks}>
      <DispatchContext.Provider value={dispatch}>
        {children}
      </DispatchContext.Provider>
    </TasksContext.Provider>
  );
}` },
    { t: 'p', v: 'Wrap the reads in custom hooks (<code>useTasks()</code>, <code>useTasksDispatch()</code>) to hide the context plumbing and give consumers a clean API.' },
    { t: 'note', v: 'Splitting state and dispatch into separate contexts is deliberate: <code>dispatch</code> is stable, so components that only dispatch will not re-render when the state changes. For very high-frequency updates across many consumers, a dedicated store still has the edge (see the State Management questions).' },
  ] },

  // ===================== PART 4 — Escape Hatches =====================
  { slug: 'referencing-values-with-refs', part: 'Escape Hatches', chapter: 'Refs', est: 7, title: 'Referencing values with refs', summary: 'Remembering values without re-rendering.', blocks: [
    { t: 'p', v: 'A <strong>ref</strong> lets a component hold onto a value that persists across renders but is <em>not</em> part of the render output. Unlike state, changing a ref does not trigger a re-render. Reach for one when you need to remember something — a timer id, the previous value, whether you have scrolled — that the UI does not directly display.' },
    { t: 'code', caption: 'useRef returns a stable, mutable container.', v: `const intervalRef = useRef(null);
// read/write without re-rendering:
intervalRef.current = setInterval(tick, 1000);
clearInterval(intervalRef.current);` },
    { t: 'demo', id: 'ref-counter', caption: 'Mutating a ref does not re-render; the UI stays stale until something else triggers a render.' },
    { t: 'h', v: 'Ref vs state, restated' },
    { t: 'ul', v: [
      'Use <strong>state</strong> for information that should appear on screen — changing it should re-render.',
      'Use a <strong>ref</strong> for information the render does not depend on — changing it should <em>not</em> re-render.',
      'Write to <code>ref.current</code> in event handlers or effects, not during render.',
    ] },
    { t: 'note', v: 'Refs are an escape hatch from React\'s data flow. They are perfect for holding values you set and read imperatively, but if a value drives what you render, it belongs in state. More depth in the <code>useRef</code> interview question.' },
  ] },
  { slug: 'manipulating-the-dom-with-refs', part: 'Escape Hatches', chapter: 'Refs', est: 8, title: 'Manipulating the DOM with refs', summary: 'Focus, scroll and measure imperatively.', blocks: [
    { t: 'p', v: 'Most of the time React manages the DOM for you and you never touch it. But some things have no declarative API — focusing an input, scrolling an element into view, measuring its size, integrating a non-React widget. For those, you get a handle to the real DOM node with a ref.' },
    { t: 'code', caption: 'Attach a ref to a host element, then use the node.', v: `function SearchBox() {
  const inputRef = useRef(null);
  return (
    <>
      <input ref={inputRef} />
      <button onClick={() => inputRef.current.focus()}>Focus</button>
    </>
  );
}` },
    { t: 'demo', id: 'dom-ref', caption: 'Focus an input and scroll a container — imperative DOM calls React has no declarative form for.' },
    { t: 'h', v: 'When to do it' },
    { t: 'ul', v: [
      'Managing focus, text selection, or scroll position.',
      'Measuring layout (size/position) — often paired with <code>useLayoutEffect</code>.',
      'Triggering imperative animations or wiring up a third-party DOM library.',
    ] },
    { t: 'warn', v: 'Only use refs for things React does not do declaratively. Do not mutate DOM nodes React manages (changing text, adding/removing children) — React will overwrite or get confused on the next render. Read from the DOM freely; write to it only for nodes React does not control.' },
    { t: 'practice', v: [{ mode: 'ui', id: 'modal', label: 'Modal Dialog — manage focus with a ref' }] },
  ] },
  { slug: 'synchronizing-with-effects', part: 'Escape Hatches', chapter: 'Effects', est: 9, title: 'Synchronizing with effects', summary: 'What effects are for and how cleanup works.', blocks: [
    { t: 'p', v: 'Effects let you step outside React to <strong>synchronize with an external system</strong> — a server connection, a browser API, a non-React widget, a subscription. They run <em>after</em> render (after the DOM is committed and painted), which is exactly when it is safe to touch the outside world.' },
    { t: 'h', v: 'The shape of an effect' },
    { t: 'p', v: 'You pass a setup function and a dependency array. The setup connects to the system; the optional returned <strong>cleanup</strong> disconnects. React runs setup after the component mounts, runs cleanup-then-setup whenever a dependency changes, and runs cleanup when it unmounts.' },
    { t: 'code', caption: 'Setup connects; cleanup disconnects; deps decide when.', v: `useEffect(() => {
  const conn = createConnection(roomId);
  conn.connect();
  return () => conn.disconnect(); // cleanup
}, [roomId]); // re-sync when roomId changes` },
    { t: 'demo', id: 'effect-sync', caption: 'Connect on mount, reconnect when the room changes (cleanup disconnects the old one first).' },
    { t: 'warn', v: 'Cleanup is not optional. Subscriptions, timers and connections must be torn down, or you leak them on every re-sync and unmount. If your effect sets something up, it almost always needs to return a cleanup that tears it down.' },
    { t: 'note', v: 'In development, Strict Mode runs setup → cleanup → setup once on mount to prove your cleanup works. If that breaks something, the cleanup is incomplete — fix it rather than removing Strict Mode.' },
    { t: 'practice', v: [{ mode: 'debug', id: 'resize-leak', label: 'Fix a resize listener that never cleans up' }, { mode: 'debug', id: 'search-race', label: 'Fix a search box that races on every keystroke' }] },
  ] },
  { slug: 'you-might-not-need-an-effect', part: 'Escape Hatches', chapter: 'Effects', est: 9, title: 'You might not need an effect', summary: 'Common effects that should be removed.', blocks: [
    { t: 'p', v: 'Effects are an escape hatch for synchronizing with external systems. If no external system is involved, you usually do not need one — and removing the effect makes the code simpler, faster, and less buggy. Two anti-patterns cover most cases.' },
    { t: 'h', v: '1. Don\'t use an effect to transform data for rendering' },
    { t: 'p', v: 'If you can compute something from props or state, do it during render — not in an effect that writes to extra state. The effect version causes an extra render and can go stale.' },
    { t: 'code', caption: 'Derive during render; drop the effect and the extra state.', v: `// ❌ redundant state + effect
const [fullName, setFullName] = useState('');
useEffect(() => { setFullName(first + ' ' + last); }, [first, last]);

// ✅ just compute it
const fullName = first + ' ' + last;` },
    { t: 'h', v: '2. Don\'t use an effect to handle user events' },
    { t: 'p', v: 'Logic that should run because the user did something (a click, a submit) belongs in the event handler, where you know exactly what happened. An effect cannot tell <em>why</em> it ran, only that a dependency changed.' },
    { t: 'ul', v: [
      'Resetting state when a prop changes? Give the component a <code>key</code> instead.',
      'Adjusting some state when a prop changes? Often you can compute it during render, or set it during render with the "previous value" pattern — no effect.',
      'Caching an expensive calculation? Use <code>useMemo</code>, not an effect that writes state.',
      'Sending a POST on submit? Put it in the submit handler, not an effect.',
    ] },
    { t: 'note', v: 'A quick gut check: is this synchronizing with something <em>outside</em> React (network, DOM API, subscription)? If not, you probably do not need an effect.' },
    { t: 'practice', v: [{ mode: 'debug', id: 'list-perf', label: 'Fix a product filter that re-renders the whole list' }] },
  ] },
  { slug: 'lifecycle-of-reactive-effects', part: 'Escape Hatches', chapter: 'Effects', est: 9, title: 'Lifecycle of reactive effects', summary: 'Effects synchronize; they have their own lifecycle.', blocks: [
    { t: 'p', v: 'It helps to stop thinking of an effect as "run on mount / on update / on unmount" (the class-component mindset) and instead as <strong>starting and stopping synchronization</strong>. An effect describes how to start syncing and how to stop; React starts and stops it as needed.' },
    { t: 'h', v: 'A single synchronization cycle' },
    { t: 'p', v: 'Each time the dependencies change, React performs one cycle: it <strong>stops</strong> the old synchronization (runs cleanup with the previous values) and <strong>starts</strong> a new one (runs setup with the new values). Mount is just the first start; unmount is the final stop. The mental model is "keep this in sync", not "do this once".' },
    { t: 'h', v: 'Dependencies are not a choice' },
    { t: 'p', v: 'The dependency array is determined by the code inside the effect: every <strong>reactive value</strong> it reads (props, state, and anything derived from them) must be listed. You do not get to pick the array to control when it runs — the values your effect reads dictate it. To make it re-sync less often, change the <em>code</em> so it reads fewer reactive values.' },
    { t: 'warn', v: 'Omitting a dependency to "run it less" is the classic bug — it makes the effect read stale values (the stale-closure problem). The linter\'s dependency suggestion is almost always right; satisfy it by restructuring, not by silencing it.' },
    { t: 'practice', v: [{ mode: 'debug', id: 'stale-interval', label: 'Fix a counter that gets stuck at 1 (stale dependency)' }] },
  ] },
  { slug: 'separating-events-from-effects', part: 'Escape Hatches', chapter: 'Effects', est: 8, title: 'Separating events from effects', summary: 'Reactive values vs one-off logic.', blocks: [
    { t: 'p', v: 'Event handlers and effects run for different reasons. An <strong>event handler</strong> runs because of a specific interaction — the user clicked Send. An <strong>effect</strong> runs because it needs to stay synchronized — the component is connected to this room. The trap is mixing logic that should be reactive with logic that should only run on a specific event.' },
    { t: 'h', v: 'Reactive vs non-reactive' },
    { t: 'p', v: 'Inside an effect, every reactive value you read makes the effect re-run when it changes. Sometimes you want the effect to <em>read the latest value</em> of something without re-synchronizing because of it. Example: a chat effect should reconnect when <code>roomId</code> changes (reactive), but a notification it shows should read the current <code>theme</code> without forcing a reconnect (non-reactive).' },
    { t: 'code', caption: 'Reactive (roomId) re-syncs; non-reactive logic should not force it.', v: `useEffect(() => {
  const conn = createConnection(roomId);
  conn.on('connected', () => showToast('Connected!', theme));
  conn.connect();
  return () => conn.disconnect();
}, [roomId]); // reconnecting on theme change would be wrong` },
    { t: 'note', v: 'React is developing an <code>useEffectEvent</code> API for exactly this — extracting the non-reactive part so it always sees the latest props/state without becoming a dependency. Until it lands, a common workaround is a ref that holds the latest value, read inside the effect.' },
  ] },
  { slug: 'removing-effect-dependencies', part: 'Escape Hatches', chapter: 'Effects', est: 9, title: 'Removing effect dependencies', summary: 'Make dependencies honest, then reduce them.', blocks: [
    { t: 'p', v: 'When an effect re-runs too often, the fix is never to lie about its dependencies — it is to change the code so it genuinely reads fewer reactive values. First make the dependency list honest (list everything the effect reads), then remove the <em>need</em> for some of those reads.' },
    { t: 'h', v: 'Techniques to remove a dependency' },
    { t: 'ul', v: [
      '<strong>Is it reactive at all?</strong> Move constants and values that never change out of the component, so they are not dependencies.',
      '<strong>Updater functions</strong> — <code>setCount(c =&gt; c + 1)</code> removes <code>count</code> from the deps, because the effect no longer reads it.',
      '<strong>Move it inside</strong> — if a value is only used by the effect, define it inside the effect rather than in the component body.',
      '<strong>Move it outside</strong> — pure functions and objects defined outside the component are stable and need not be dependencies.',
      '<strong>Compute during render</strong> — if you do not actually need an effect (previous lesson), the dependency question disappears.',
    ] },
    { t: 'code', caption: 'The updater form drops count from the dependency list.', v: `// reads count → must list it → re-subscribes on every tick
useEffect(() => {
  const id = setInterval(() => setCount(count + 1), 1000);
  return () => clearInterval(id);
}, [count]);

// reads nothing reactive → deps can be []
useEffect(() => {
  const id = setInterval(() => setCount(c => c + 1), 1000);
  return () => clearInterval(id);
}, []);` },
    { t: 'warn', v: 'Objects and functions created during render are new every time, so listing them as dependencies makes the effect re-run constantly. Move them outside the component, wrap them in <code>useMemo</code>/<code>useCallback</code>, or create them inside the effect.' },
  ] },
  { slug: 'reusing-logic-with-custom-hooks', part: 'Escape Hatches', chapter: 'Custom hooks', est: 8, title: 'Reusing logic with custom hooks', summary: 'Extract stateful logic into your own hooks.', blocks: [
    { t: 'p', v: 'A <strong>custom hook</strong> is just a function whose name starts with <code>use</code> and which calls other hooks. It lets you extract and share <em>stateful logic</em> between components — the logic, not the state. Each component that calls your hook gets its own independent state.' },
    { t: 'code', caption: 'A custom hook is a function that uses other hooks.', v: `function useCounter(step) {
  const [n, setN] = useState(0);
  return { n, inc: () => setN((v) => v + step), reset: () => setN(0) };
}

function Widget() {
  const a = useCounter(1);
  const b = useCounter(5); // separate, independent state
  // ...
}` },
    { t: 'demo', id: 'custom-hook', caption: 'Two calls to one useCounter hook — shared logic, but each gets its own independent state.' },
    { t: 'h', v: 'What custom hooks are (and are not)' },
    { t: 'ul', v: [
      'They share <strong>logic</strong>, not state — two calls do not share a value, just the behaviour.',
      'They follow the Rules of Hooks: call them at the top level, only from components or other hooks.',
      'Great uses: data fetching wrappers, subscriptions (<code>useOnlineStatus</code>), reading browser state (<code>useWindowSize</code>), form helpers.',
    ] },
    { t: 'note', v: 'Extract a custom hook when the same hook logic appears in more than one place, or when a component\'s effects/state get noisy enough that naming the concern (<code>useChatRoom</code>) makes it clearer. Do not extract prematurely — a hook used once often just adds indirection.' },
    { t: 'practice', v: [{ mode: 'ui', id: 'autocomplete', label: 'Autocomplete — extract the debounced-search logic into a custom hook' }] },
  ] },
];

export const reactLessonBySlug = (slug) => reactLessons.find((l) => l.slug === slug) || null;
export const authoredReactLessons = reactLessons.filter((l) => Array.isArray(l.blocks) && l.blocks.length);
export const reactLessonCount = reactLessons.length;
export const authoredReactLessonCount = authoredReactLessons.length;
export const isReactLessonAuthored = (l) => !!(l && Array.isArray(l.blocks) && l.blocks.length);

// parts → chapters → lessons (preserves source order)
export const reactTutorialParts = (() => {
  const parts = [];
  for (const l of reactLessons) {
    let part = parts.find((p) => p.part === l.part);
    if (!part) { part = { part: l.part, chapters: [] }; parts.push(part); }
    let chap = part.chapters.find((c) => c.chapter === l.chapter);
    if (!chap) { chap = { chapter: l.chapter, lessons: [] }; part.chapters.push(chap); }
    chap.lessons.push(l);
  }
  return parts;
})();

// prev/next across AUTHORED lessons only (so the pager never lands on a stub)
export function adjacentReactLessons(slug) {
  const i = authoredReactLessons.findIndex((l) => l.slug === slug);
  if (i === -1) return { prev: null, next: null };
  return {
    prev: i > 0 ? authoredReactLessons[i - 1] : null,
    next: i < authoredReactLessons.length - 1 ? authoredReactLessons[i + 1] : null,
  };
}
