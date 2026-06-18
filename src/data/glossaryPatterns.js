// Patterns & system-design glossary — classic software design patterns and
// front-end architecture terms for senior interview prep. Same entry shape and
// block vocab as glossaryCore.js; all prose is original and cross-checked
// against the documented behaviour of the patterns it describes, not
// reproduced from any source.
//
// Block vocab (shared with glossaryCore.js / aiQuestions.js):
//   { t:'p'|'h'|'ul'|'ol'|'note'|'warn', v }   prose ('p'/list items may carry authored inline HTML; escape a bare < as &lt;)
//   { t:'code', v, caption? }                   static, highlighted code
//   { t:'code', run:true, v, caption? }         editable + runnable snippet (plain JS Web Worker, console captured)
//
// Entry shape:
//   { term, slug, aliases?, categories[1..3], short, blocks[], practice[0..3], see[3..5] }

export const glossaryPatterns = [
  {
    term: 'Observer pattern',
    slug: 'observer-pattern',
    aliases: ['observer', 'observers', 'subject-observer'],
    categories: ['Patterns'],
    short: 'A subject keeps a list of observers and notifies them on change.',
    blocks: [
      { t: 'p', v: 'The <strong>observer pattern</strong> defines a one-to-many dependency between objects: a single <em>subject</em> holds a list of <em>observers</em> and pushes a notification to every one of them whenever its state changes. The observers never poll — they are told.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'The subject exposes <code>subscribe</code> and <code>unsubscribe</code> methods that add or remove observers from an internal list, plus a <code>notify</code> step that walks that list and calls each observer with the new state. Observers depend on the subject’s interface, not the other way around, so the subject stays ignorant of what its listeners actually do. This inversion is what keeps the two sides loosely coupled.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `class Subject {
  constructor() { this.observers = []; }
  subscribe(fn) { this.observers.push(fn); }
  unsubscribe(fn) { this.observers = this.observers.filter((o) => o !== fn); }
  notify(data) { this.observers.forEach((fn) => fn(data)); }
}

const temperature = new Subject();
const logger = (t) => console.log('logger sees', t);
temperature.subscribe(logger);
temperature.subscribe((t) => console.log('display sees', t));

temperature.notify(21); // both observers fire
temperature.unsubscribe(logger);
temperature.notify(22); // only the display observer fires now` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'UI state stores that re-render subscribed components when their data changes.',
        'DOM <code>addEventListener</code> is the observer pattern in disguise — the element is the subject.',
        'Reactive primitives (signals, RxJS observables) generalise the same idea over streams.',
        'Model-to-view binding, where the view observes the model and refreshes on update.',
      ] },
      { t: 'warn', v: 'Observers that never unsubscribe are a classic memory leak: the subject keeps a reference to each callback, so neither the observer nor anything it closes over can be collected. Always pair a subscribe with an unsubscribe in teardown, and be wary of notification storms where one update cascades into many.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['pub-sub', 'event-driven-architecture', 'mvvm', 'react-context', 'higher-order-function'],
  },
  {
    term: 'Publish/subscribe',
    slug: 'pub-sub',
    aliases: ['pubsub', 'publish-subscribe', 'event bus', 'message bus'],
    categories: ['Patterns', 'System Design'],
    short: 'Publishers and subscribers communicate through a shared broker.',
    blocks: [
      { t: 'p', v: '<strong>Publish/subscribe</strong> (pub/sub) decouples senders from receivers through an intermediary. Publishers emit messages on named <em>topics</em> without knowing who listens; subscribers register interest in topics without knowing who publishes. A broker in the middle routes each message to the matching subscribers.' },
      { t: 'h', v: 'How it differs from observer' },
      { t: 'p', v: 'Both are notification patterns, but the wiring differs. In the observer pattern the subject holds direct references to its observers and calls them itself. In pub/sub there is a separate <em>broker</em> (an event bus) between the two ends, so a publisher and a subscriber never reference each other at all — they only know the topic name. That extra hop buys looser coupling at the cost of harder-to-trace flow.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `function createBus() {
  const topics = {};
  return {
    subscribe(topic, fn) {
      (topics[topic] ||= []).push(fn);
      return () => { topics[topic] = topics[topic].filter((f) => f !== fn); };
    },
    publish(topic, payload) {
      (topics[topic] || []).forEach((fn) => fn(payload));
    },
  };
}

const bus = createBus();
const off = bus.subscribe('order:placed', (o) => console.log('email', o.id));
bus.subscribe('order:placed', (o) => console.log('analytics', o.id));

bus.publish('order:placed', { id: 42 }); // both subscribers run
off();                                    // first subscriber leaves
bus.publish('order:placed', { id: 43 }); // only analytics runs` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Cross-component messaging in a front-end app without prop-drilling or shared parents.',
        'Decoupling micro-frontends or widgets that must react to each other but ship separately.',
        'Backend message queues and streaming platforms (Kafka, Redis pub/sub, MQTT).',
        'Domain events in an event-driven system, where many handlers react to one fact.',
      ] },
      { t: 'warn', v: 'The decoupling cuts both ways: with no compile-time link between publisher and subscriber, a renamed topic or a dropped subscriber fails silently, and the flow of control becomes hard to follow. Keep topic names in one place, document the payload shape per topic, and resist routing everything through a global bus.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['observer-pattern', 'event-driven-architecture', 'micro-frontends', 'module-pattern'],
  },
  {
    term: 'Singleton',
    slug: 'singleton',
    aliases: ['singleton pattern', 'single instance'],
    categories: ['Patterns'],
    short: 'Guarantee a class has exactly one shared instance and a global access point.',
    blocks: [
      { t: 'p', v: 'A <strong>singleton</strong> ensures a class is instantiated at most once and provides a single shared point of access to that instance. Every caller that asks for it receives the same object, which is how you model things there should only ever be one of — a configuration, a connection pool, a cache.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'The instance is created lazily on first request and cached; every subsequent request returns the cached one. In JavaScript a module already behaves like a singleton — a module body runs once and its exports are shared — so you often get the pattern for free simply by exporting an object from a module.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `const Config = (function () {
  let instance;
  function create() {
    return { apiUrl: '/api', loadedAt: 'once' };
  }
  return {
    get() {
      if (!instance) instance = create(); // built lazily, then cached
      return instance;
    },
  };
})();

const a = Config.get();
const b = Config.get();
console.log(a === b);        // true — same instance
a.apiUrl = '/v2';
console.log(b.apiUrl);       // '/v2' — both names point at one object` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Application configuration read from many places but owned by one source of truth.',
        'A single shared cache, logger, or connection pool across the whole app.',
        'A central store instance (the Redux store is effectively a singleton).',
        'Feature-flag or theme registries that everything should read consistently.',
      ] },
      { t: 'warn', v: 'A singleton is global mutable state wearing a hat. It couples every consumer to one hidden instance, makes tests order-dependent (state leaks between them unless you reset it), and hides dependencies that <em>dependency injection</em> would make explicit. Reach for it sparingly, and prefer passing the instance in over reaching for a global.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['module-pattern', 'factory-pattern', 'dependency-injection', 'solid-principles'],
  },
  {
    term: 'Factory pattern',
    slug: 'factory-pattern',
    aliases: ['factory', 'factory function', 'factory method'],
    categories: ['Patterns'],
    short: 'Centralise object creation behind a function that picks the concrete type.',
    blocks: [
      { t: 'p', v: 'A <strong>factory</strong> is a function or method whose job is to create objects, hiding the decision of <em>which</em> concrete type to build behind a single call. Callers ask the factory for a thing and get back a ready-made object, without using <code>new</code> on a specific class themselves.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'The factory inspects its arguments (or some configuration) and returns the appropriate object, all behind one stable interface. Because construction lives in one place, callers stay decoupled from concrete classes: add a new variant by extending the factory, and every call site picks it up without change. In JavaScript a plain factory function that returns an object literal is often all you need — no class required.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `function createButton(kind) {
  const base = { render() { return '[' + this.label + ']'; } };
  switch (kind) {
    case 'primary': return { ...base, label: 'OK', variant: 'primary' };
    case 'danger':  return { ...base, label: 'Delete', variant: 'danger' };
    default:        return { ...base, label: '...', variant: 'default' };
  }
}

const ok = createButton('primary');
const del = createButton('danger');
console.log(ok.render(), ok.variant);   // [OK] primary
console.log(del.render(), del.variant); // [Delete] danger` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Choosing a concrete implementation by config or platform (a storage adapter, a parser per file type).',
        'Hiding messy or multi-step construction behind one friendly call.',
        'Returning different shapes by input — component factories in UI libraries, for example.',
        'Producing many similar objects with consistent defaults baked in.',
      ] },
      { t: 'warn', v: 'A factory earns its keep when construction is genuinely variable or complex. Wrapping a single <code>new Foo()</code> in a factory that never branches just adds indirection for its own sake — introduce the pattern when you actually have more than one thing to build or a decision to encapsulate.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['singleton', 'module-pattern', 'composition-over-inheritance', 'dependency-injection'],
  },
  {
    term: 'Module pattern',
    slug: 'module-pattern',
    aliases: ['module', 'iife module', 'revealing module pattern'],
    categories: ['Patterns', 'JavaScript'],
    short: 'Use a closure to expose a public API while hiding private state.',
    blocks: [
      { t: 'p', v: 'The <strong>module pattern</strong> uses a function scope to create privacy: variables and helpers declared inside stay private, and the function returns an object exposing only the pieces meant to be public. It was the classic way to get encapsulation in JavaScript before <code>class</code> private fields and ES modules existed.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'An immediately-invoked function expression (IIFE) runs once and returns an object. The returned methods <em>close over</em> the inner variables, so they keep working after the IIFE has finished, while nothing outside can reach those variables directly. The <em>revealing</em> variant defines everything privately and then returns an object that maps public names to the chosen internals.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `const counter = (function () {
  let count = 0;                 // private — unreachable from outside
  function log() { console.log('count is', count); } // private helper

  return {                       // the revealed public API
    increment() { count += 1; log(); },
    reset() { count = 0; },
  };
})();

counter.increment();   // count is 1
counter.increment();   // count is 2
counter.reset();
console.log(counter.count); // undefined — truly private` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Encapsulating state and helpers behind a small public surface (a namespace).',
        'Implementing a singleton — the IIFE runs once and shares its returned object.',
        'Legacy or no-build scripts that need privacy without ES modules.',
        'Plugin and library APIs that want to hide internals from consumers.',
      ] },
      { t: 'warn', v: 'In modern code, ES modules give you file-level privacy (only <code>export</code>ed names escape) and <code>class</code> gives you <code>#private</code> fields — both are clearer than hand-rolled IIFEs. Know the module pattern because you will read it in older code and interviews, but reach for native modules first in new work.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['closure', 'singleton', 'factory-pattern', 'pub-sub', 'immutability'],
  },
  {
    term: 'MVC',
    slug: 'mvc',
    aliases: ['model-view-controller', 'model view controller'],
    categories: ['Patterns', 'System Design'],
    short: 'Split an app into model, view, and controller to separate concerns.',
    blocks: [
      { t: 'p', v: '<strong>MVC</strong> (Model–View–Controller) is an architectural pattern that splits an application into three roles: the <em>model</em> owns data and business rules, the <em>view</em> renders that data to the user, and the <em>controller</em> handles input and coordinates the two. The point is separation of concerns — each part has one reason to change.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A user action goes to the controller, which updates the model. The model holds the application state and the logic that operates on it, knowing nothing about how it is displayed. The view reads from the model and renders it, and re-renders when the model changes. Because the model is independent of the view, the same data can drive multiple views, and the rendering can be swapped without touching the business rules.' },
      { t: 'h', v: 'The three roles' },
      { t: 'ul', v: [
        '<strong>Model</strong> — data, validation, and business logic; the source of truth, UI-agnostic.',
        '<strong>View</strong> — presentation only; turns model data into what the user sees.',
        '<strong>Controller</strong> — interprets user input, invokes model changes, selects the view to show.',
      ] },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Server-side web frameworks (Rails, Django, Spring MVC, Laravel) are built around it.',
        'Classic desktop and early client-side frameworks organised UI this way.',
        'Any app where you want testable business logic isolated from the display layer.',
      ] },
      { t: 'warn', v: 'MVC is a family of interpretations, not one strict spec — "controller" means different things server-side versus client-side, and the lines between view and controller blur in practice. Modern component frameworks like React do not map cleanly onto it; reaching for related patterns such as <em>MVVM</em> or <em>container/presentational</em> often describes them better.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['mvvm', 'container-presentational', 'solid-principles', 'event-driven-architecture'],
  },
  {
    term: 'MVVM',
    slug: 'mvvm',
    aliases: ['model-view-viewmodel', 'model view viewmodel'],
    categories: ['Patterns', 'System Design'],
    short: 'A view-model mediates between view and model via data binding.',
    blocks: [
      { t: 'p', v: '<strong>MVVM</strong> (Model–View–ViewModel) is a variant of MVC built around <em>data binding</em>. A <em>view-model</em> exposes the model’s data in a shape the view can consume, and a binding layer keeps view and view-model in sync automatically, so you rarely write code that manually pushes values into the UI.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'The view binds declaratively to properties and commands on the view-model. When the view-model’s state changes, the binding updates the view; when the user interacts, the binding pushes the change back into the view-model — often two-way. The view-model holds presentation state and translates the raw model into something display-ready, while staying free of any direct reference to the view, which keeps it unit-testable on its own.' },
      { t: 'h', v: 'The three roles' },
      { t: 'ul', v: [
        '<strong>Model</strong> — the domain data and business rules, exactly as in MVC.',
        '<strong>View</strong> — the UI, bound declaratively to the view-model; contains little logic.',
        '<strong>ViewModel</strong> — presentation state and commands; an adapter between model and view that the view observes.',
      ] },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Frameworks with first-class data binding — Angular, Vue, WPF, and Knockout popularised it.',
        'UI with lots of stateful form fields that must mirror underlying data both ways.',
        'Teams that want presentation logic tested without rendering a real view.',
      ] },
      { t: 'warn', v: 'Two-way binding is convenient until the page is large — cascading updates become hard to trace, and "magic" syncing can hide expensive work. This is partly why React deliberately chose one-way data flow instead. Keep view-models thin and avoid binding chains that trigger one another.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['mvc', 'observer-pattern', 'container-presentational', 'react-context', 'virtual-dom'],
  },
  {
    term: 'Dependency injection',
    slug: 'dependency-injection',
    aliases: ['di', 'inversion of control', 'ioc'],
    categories: ['Patterns', 'System Design'],
    short: 'Pass a component its dependencies instead of letting it create them.',
    blocks: [
      { t: 'p', v: '<strong>Dependency injection</strong> (DI) is the practice of giving an object its dependencies from the outside rather than having it construct or look them up itself. Instead of a class reaching for a concrete collaborator, the collaborator is handed in — through the constructor, a parameter, or a setter.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'DI is one form of <em>inversion of control</em>: the decision of which concrete dependency to use moves out of the consumer and up to whoever wires the app together. The consumer depends on an interface or shape, not a specific implementation, so you can substitute a real service, a stub, or a mock at the boundary without editing the consumer at all. That substitutability is what makes DI so valuable for testing.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `// Without DI: the service hard-wires its own dependency, hard to test.
// With DI: the dependency is passed in, so a fake slots right in.
function createUserService(httpClient) {
  return {
    getName: (id) => httpClient.get('/users/' + id).then((u) => u.name),
  };
}

const realClient = { get: (url) => Promise.resolve({ name: 'from ' + url }) };
const fakeClient = { get: () => Promise.resolve({ name: 'TEST USER' }) };

createUserService(realClient).getName(1).then((n) => console.log(n));
createUserService(fakeClient).getName(1).then((n) => console.log(n));` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Swapping a real API client for a fake in unit tests with no code change.',
        'Configuring environment-specific implementations (a memory store in dev, a database in prod).',
        'React composition — passing services or clients down via props or context is DI by another name.',
        'Frameworks (Angular, NestJS) that resolve and inject dependencies from a container for you.',
      ] },
      { t: 'warn', v: 'DI is the inversion principle from <em>SOLID</em> made concrete, but heavy DI containers can add ceremony and hide where objects come from. In JavaScript, plain constructor or function arguments deliver most of the benefit with none of the framework weight — do not introduce a container until manual wiring genuinely hurts.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['solid-principles', 'singleton', 'factory-pattern', 'composition-over-inheritance', 'pure-function'],
  },
  {
    term: 'Composition over inheritance',
    slug: 'composition-over-inheritance',
    aliases: ['composition', 'favor composition', 'has-a over is-a'],
    categories: ['Patterns', 'JavaScript'],
    short: 'Build behaviour by combining small parts rather than deep class hierarchies.',
    blocks: [
      { t: 'p', v: '<strong>Composition over inheritance</strong> is the principle of assembling behaviour from small, focused pieces (a "has-a" relationship) instead of inheriting it down a class tree (an "is-a" relationship). You combine capabilities like building blocks rather than locking objects into a rigid taxonomy.' },
      { t: 'h', v: 'Why inheritance gets brittle' },
      { t: 'p', v: 'Deep inheritance hierarchies couple subclasses to the internals of their parents, so a change up top ripples down unpredictably — the "fragile base class" problem. Real-world types also rarely form a clean single tree: a class often needs behaviour from two unrelated places, which single inheritance cannot express. Composition sidesteps both by treating behaviours as independent units you mix in where needed.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `// Behaviours as small factories you compose onto an object
const canFly = (state) => ({ fly: () => state.name + ' flies' });
const canSwim = (state) => ({ swim: () => state.name + ' swims' });

function createDuck(name) {
  const state = { name };
  return { ...state, ...canFly(state), ...canSwim(state) };
}

function createFish(name) {
  const state = { name };
  return { ...state, ...canSwim(state) }; // only what it needs
}

const duck = createDuck('Donald');
console.log(duck.fly(), '/', duck.swim()); // Donald flies / Donald swims
console.log(createFish('Nemo').swim());    // Nemo swims` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'React favours composition — nesting components and passing children instead of subclassing.',
        'Mixing capabilities (logging, validation) into many object types without a shared base class.',
        'Replacing a sprawling class hierarchy with small functions or objects you combine on demand.',
        'Hooks and higher-order functions compose behaviour functionally instead of inheriting it.',
      ] },
      { t: 'warn', v: 'This is a default, not a ban on inheritance — a genuine, shallow "is-a" relationship (a class extending a framework base) can be perfectly clear. The smell to avoid is reaching for <code>extends</code> just to reuse code; if the relationship is really "has-a" or "uses-a", compose instead.' },
    ],
    practice: [{ mode: 'reactq', label: 'React interview questions' }],
    see: ['solid-principles', 'factory-pattern', 'higher-order-function', 'container-presentational', 'dry-principle'],
  },
  {
    term: 'SOLID',
    slug: 'solid-principles',
    aliases: ['solid', 'solid principles'],
    categories: ['Patterns', 'System Design'],
    short: 'Five object-oriented design principles for maintainable, flexible code.',
    blocks: [
      { t: 'p', v: '<strong>SOLID</strong> is a mnemonic for five object-oriented design principles, popularised by Robert C. Martin, that together push code toward being easier to change without breaking. They are guidelines for managing dependencies and responsibilities, not laws — useful as a lens, not a checklist to obey blindly.' },
      { t: 'h', v: 'The five principles' },
      { t: 'ol', v: [
        '<strong>S — Single responsibility</strong>: a module should have one reason to change; keep one job per unit.',
        '<strong>O — Open/closed</strong>: open for extension, closed for modification; add behaviour without editing tested code.',
        '<strong>L — Liskov substitution</strong>: a subtype must be usable anywhere its base type is, without surprising the caller.',
        '<strong>I — Interface segregation</strong>: prefer several small, focused interfaces over one fat one nobody fully needs.',
        '<strong>D — Dependency inversion</strong>: depend on abstractions, not concretions — the basis of dependency injection.',
      ] },
      { t: 'h', v: 'In front-end terms' },
      { t: 'ul', v: [
        'Single responsibility: a component that both fetches data and renders it is doing two jobs — split them.',
        'Open/closed: extend a component through props and composition instead of editing it for each new case.',
        'Dependency inversion: pass a client or service in (via props/context) rather than importing a concrete one.',
        'Interface segregation: do not force a component to accept a giant prop bag it only partly uses.',
      ] },
      { t: 'warn', v: 'SOLID came from class-heavy OO and applies loosely to functional and component code. Taken too literally it breeds over-abstraction — a maze of tiny interfaces and indirection for a problem that did not need it. Treat the principles as pressure toward low coupling and high cohesion, and stop when the abstraction stops paying for itself.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['dry-principle', 'dependency-injection', 'composition-over-inheritance', 'mvc', 'pure-function'],
  },
  {
    term: 'DRY',
    slug: 'dry-principle',
    aliases: ['dry principle', "don't repeat yourself", 'dont repeat yourself'],
    categories: ['Patterns'],
    short: 'Every piece of knowledge should have one authoritative representation.',
    blocks: [
      { t: 'p', v: '<strong>DRY</strong> — "Don’t Repeat Yourself" — holds that every piece of knowledge in a system should have a single, unambiguous, authoritative representation. The aim is that when something changes, you change it in exactly one place, so duplicated knowledge cannot drift out of sync.' },
      { t: 'h', v: 'What DRY is really about' },
      { t: 'p', v: 'DRY is about duplicated <em>knowledge</em>, not duplicated <em>text</em>. Two snippets that look identical today but represent different decisions — a tax rate and an unrelated discount that both happen to be 0.2 — are not a DRY violation, and merging them couples things that should evolve separately. Genuine duplication is the same rule expressed in many places; that is what you extract.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `// WET: the same rounding rule copy-pasted, easy to update one and forget another
const priceA = Math.round(19.99 * 100) / 100;
const priceB = Math.round(5.5 * 100) / 100;

// DRY: one definition of the rule, reused everywhere
const toMoney = (n) => Math.round(n * 100) / 100;
console.log(toMoney(19.99), toMoney(5.5), toMoney(3.14159));
// Change the rounding rule once and every call follows.` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Extracting a repeated calculation or validation rule into one shared function.',
        'A single source of truth for constants, config, and design tokens.',
        'Generating code, types, or docs from one schema rather than hand-syncing copies.',
        'Shared UI primitives in a design system instead of re-styling buttons per page.',
      ] },
      { t: 'warn', v: 'Over-applied, DRY produces the wrong abstraction — forcing two things that merely look alike to share code couples them, and the shared helper grows flags and branches to serve both. The counter-maxim WET ("write everything twice") and the rule of three say: tolerate a little duplication until the real, repeated pattern is obvious, then extract.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['solid-principles', 'composition-over-inheritance', 'design-system', 'pure-function'],
  },
  {
    term: 'Event-driven architecture',
    slug: 'event-driven-architecture',
    aliases: ['eda', 'event driven', 'event-driven'],
    categories: ['System Design', 'Patterns'],
    short: 'Components communicate by producing and reacting to events.',
    blocks: [
      { t: 'p', v: '<strong>Event-driven architecture</strong> (EDA) is a style in which components communicate by emitting and reacting to <em>events</em> — notifications that something happened — rather than calling each other directly. Producers announce facts; consumers decide independently how to respond, without the producer knowing they exist.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'An event represents something that already occurred (<code>OrderPlaced</code>, <code>UserSignedUp</code>) and is broadcast through a channel — an in-process event bus, or a message broker between services. Consumers subscribe to the events they care about and run their own logic. Because producers and consumers are decoupled in both knowledge and time, you can add new reactions to an existing event without touching the code that emits it.' },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Microservices reacting to domain events instead of making synchronous calls to each other.',
        'Front-end apps where many independent features respond to one user action.',
        'Real-time pipelines — streaming analytics, notifications, audit logs fed from a single event stream.',
        'Workflows where one fact (a payment) fans out to email, fulfilment, and reporting.',
      ] },
      { t: 'h', v: 'Trade-offs' },
      { t: 'ul', v: [
        'Strong decoupling and easy extensibility — add consumers without editing producers.',
        'Natural fit for asynchronous, scalable, resilient systems.',
        'But the overall flow is implicit and harder to trace end to end than a direct call.',
        'Demands care around event ordering, duplicate delivery, and eventual consistency.',
      ] },
      { t: 'warn', v: 'EDA trades a clear call stack for loose coupling, and that flow becomes hard to debug — "what reacts to this event?" has no single answer you can read off the code. Invest in tracing, schema/versioning for event payloads, and idempotent consumers, because at-least-once delivery means a handler may see the same event more than once.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['pub-sub', 'observer-pattern', 'micro-frontends', 'mvc'],
  },
  {
    term: 'Micro-frontends',
    slug: 'micro-frontends',
    aliases: ['micro frontends', 'microfrontends', 'mfe'],
    categories: ['System Design', 'Patterns'],
    short: 'Split a front-end into independently built and deployed pieces.',
    blocks: [
      { t: 'p', v: '<strong>Micro-frontends</strong> extend the microservices idea to the browser: a large front-end is split into smaller apps, each owned by a different team and built, tested, and deployed independently, then composed into one experience the user sees as a single product.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Each micro-frontend is responsible for a feature or a route. They are stitched together at one of several layers — a server or edge that assembles the page, build-time integration, or run-time composition in the browser via iframes, web components, or module federation. A thin shell (the "container" app) handles shared routing, layout, and cross-cutting concerns, while each piece ships on its own cadence.' },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Large organisations where many teams need to ship independently without a single release train.',
        'Incrementally migrating a legacy front-end, replacing it one slice at a time.',
        'Composing a product from features built in different frameworks or by acquired teams.',
        'Letting teams own a vertical slice end to end, from UI to its own backend.',
      ] },
      { t: 'h', v: 'Trade-offs' },
      { t: 'ul', v: [
        'Independent deploys and clear team ownership are the main wins.',
        'But shipping multiple frameworks or duplicated dependencies bloats what the user downloads.',
        'Consistent look and feel needs deliberate effort — typically a shared design system.',
        'Cross-app communication, shared auth, and routing add real integration complexity.',
      ] },
      { t: 'warn', v: 'Micro-frontends are an organisational solution to a coordination problem, not a default architecture. For a single team they usually add more overhead — bundle bloat, integration glue, versioning headaches — than they remove. Adopt them when independent team delivery is the actual bottleneck, and lean on a shared <em>design system</em> to hold the UI together.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['design-system', 'event-driven-architecture', 'pub-sub', 'code-splitting', 'rendering-strategies'],
  },
  {
    term: 'Design system',
    slug: 'design-system',
    aliases: ['design systems', 'component library', 'ui kit'],
    categories: ['System Design', 'Patterns'],
    short: 'A shared source of reusable components, tokens, and usage rules.',
    blocks: [
      { t: 'p', v: 'A <strong>design system</strong> is the single, shared source of truth for how a product looks and behaves: reusable UI components, <em>design tokens</em> (colours, spacing, typography), usage guidelines, and the documentation that ties them together. It is bigger than a component library — it includes the rules and the shared language, not just the code.' },
      { t: 'h', v: 'What it contains' },
      { t: 'ul', v: [
        '<strong>Design tokens</strong> — named primitives for colour, spacing, type, and radius, defined once and consumed everywhere.',
        '<strong>Components</strong> — accessible, tested building blocks (buttons, inputs, modals) with a stable API.',
        '<strong>Guidelines</strong> — when and how to use each piece, plus content and accessibility rules.',
        '<strong>Documentation</strong> — a living reference (often Storybook) so designers and engineers share one vocabulary.',
      ] },
      { t: 'h', v: 'Why teams build one' },
      { t: 'ul', v: [
        'Consistency — the same button behaves and looks the same on every screen.',
        'Velocity — teams assemble from vetted parts instead of rebuilding primitives each time.',
        'Quality — accessibility and edge cases are solved once, in the shared component.',
        'A shared language between design and engineering that shortens the handoff.',
      ] },
      { t: 'note', v: 'A design system is a product with its own users (the teams that consume it). It needs versioning, a changelog, and a maintainer; treated as a one-off side project it rots as soon as the original authors move on.' },
      { t: 'warn', v: 'A design system only pays off if it is adopted — a beautiful library nobody uses is wasted effort, and one that is too rigid gets bypassed with one-off overrides that fragment the UI it was meant to unify. Govern tokens centrally, but leave components flexible enough that teams reach for them rather than around them.' },
    ],
    practice: [{ mode: 'reactq', label: 'React interview questions' }],
    see: ['atomic-design', 'dry-principle', 'micro-frontends', 'bem', 'composition-over-inheritance'],
  },
  {
    term: 'Atomic design',
    slug: 'atomic-design',
    aliases: ['atomic design methodology', 'atoms molecules organisms'],
    categories: ['Patterns', 'System Design'],
    short: 'Organise UI components into a hierarchy from atoms up to pages.',
    blocks: [
      { t: 'p', v: '<strong>Atomic design</strong>, coined by Brad Frost, is a methodology for structuring a UI as a hierarchy of components borrowed from chemistry: small <em>atoms</em> combine into <em>molecules</em>, which combine into <em>organisms</em>, then <em>templates</em>, then full <em>pages</em>. It gives a design system a shared vocabulary for granularity.' },
      { t: 'h', v: 'The five levels' },
      { t: 'ol', v: [
        '<strong>Atoms</strong> — the smallest building blocks: a label, an input, a button, a colour token.',
        '<strong>Molecules</strong> — a few atoms bonded into a unit with one job, like a labelled search field.',
        '<strong>Organisms</strong> — groups of molecules forming a distinct section, such as a site header or a product card grid.',
        '<strong>Templates</strong> — page-level layouts that arrange organisms, with placeholder content.',
        '<strong>Pages</strong> — templates filled with real content, the concrete thing the user actually sees.',
      ] },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Giving a component library a consistent naming and folder structure by granularity.',
        'Helping designers and developers agree on what counts as reusable versus one-off.',
        'Driving bottom-up component thinking — build the small, shared pieces first.',
        'Underpinning a design system’s organisation and its Storybook hierarchy.',
      ] },
      { t: 'warn', v: 'The categories are deliberately fuzzy — teams burn real time arguing whether something is a molecule or an organism, which is effort that produces no working software. Treat the levels as a loose guide to granularity and composition, not a rigid taxonomy you must classify every component into perfectly.' },
    ],
    practice: [{ mode: 'reactq', label: 'React interview questions' }],
    see: ['design-system', 'composition-over-inheritance', 'container-presentational', 'bem', 'dry-principle'],
  },
  {
    term: 'Container/presentational',
    slug: 'container-presentational',
    aliases: ['smart and dumb components', 'container presentational', 'presentational components'],
    categories: ['Patterns', 'React'],
    short: 'Separate components that fetch and manage state from those that just render.',
    blocks: [
      { t: 'p', v: 'The <strong>container/presentational</strong> pattern (also "smart vs dumb" components) splits a component in two: a <em>container</em> owns data fetching, state, and behaviour, while a <em>presentational</em> component receives data and callbacks purely as props and concerns itself only with markup. The render stays pure and easy to reuse.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'The presentational component takes everything it needs through props and renders — no fetching, no store access, ideally no internal state beyond UI niceties. The container sits above it, gathers the data and handlers, and passes them down. Because the presentational piece is a pure function of its props, it is trivial to test, reuse across containers, and preview in isolation (Storybook).' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Container holds the data; presentational just renders props.', v: `// Presentational: pure, props in, markup out — no fetching, no state.
function UserList({ users, onSelect }) {
  return (
    &lt;ul&gt;
      {users.map((u) => (
        &lt;li key={u.id} onClick={() => onSelect(u.id)}&gt;{u.name}&lt;/li&gt;
      ))}
    &lt;/ul&gt;
  );
}

// Container: owns the data and behaviour, delegates rendering.
function UserListContainer() {
  const [users, setUsers] = useState([]);
  useEffect(() => { fetchUsers().then(setUsers); }, []);
  return &lt;UserList users={users} onSelect={openUser} /&gt;;
}` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Keeping render logic pure and reusable across different data sources.',
        'Previewing UI in isolation with mock props (Storybook, visual tests).',
        'Separating "where the data comes from" from "how it looks" so each can change alone.',
        'Making the presentational layer trivially testable as a function of its props.',
      ] },
      { t: 'warn', v: 'Hooks have largely absorbed this pattern: a custom hook (<code>useUsers()</code>) now extracts the container’s logic without forcing a second component, so the strict split is no longer the default it once was. Keep the spirit — separate data concerns from rendering — but reach for a hook before mechanically wrapping everything in a container.' },
    ],
    practice: [{ mode: 'reactq', label: 'React interview questions' }],
    see: ['composition-over-inheritance', 'mvc', 'mvvm', 'pure-function', 'react-context'],
  },
];
