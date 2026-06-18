// Redux & state-management glossary — store, action, reducer, middleware,
// modern Redux Toolkit, the surrounding ecosystem (Reselect, Immer, Zustand,
// Jotai, Recoil), and the patterns that frame them all (Flux, normalized state,
// state machines, optimistic updates). Each entry is its own indexable page: a
// short one-line definition (used in the index list and as the SEO meta
// description), a body of authored blocks, optional deep-links into the practice
// drills, and a few related-term cross-links. All prose is original and
// cross-checked against the documented behaviour of Redux / Redux Toolkit and
// the libraries described; no text is reproduced from any source.
//
// Block vocab (shared with glossaryCore.js):
//   { t:'p'|'h'|'ul'|'ol'|'note'|'warn', v }   prose ('p'/list items may carry authored inline HTML; escape a bare < as &lt;)
//   { t:'code', v, caption? }                   static, highlighted code
//   { t:'code', run:true, v, caption? }         editable + runnable snippet (plain JS Web Worker, console captured)
//
// Entry shape:
//   { term, slug, aliases?, categories[1..3], short, blocks[], practice[0..3], see[3..5] }

export const glossaryRedux = [
  {
    term: 'Redux store',
    slug: 'redux-store',
    aliases: ['store', 'redux state container'],
    categories: ['React', 'Patterns'],
    short: 'The single object that holds an app’s whole state tree.',
    blocks: [
      { t: 'p', v: 'A <strong>Redux store</strong> is the one object that holds the entire state tree of an application. There is a single store per app, and it is the only thing that owns state — components read from it and request changes through it, but never mutate it directly.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'The store is created from a single root reducer. It exposes a tiny surface: <code>getState()</code> returns the current state, <code>dispatch(action)</code> runs the reducer to produce the next state, and <code>subscribe(listener)</code> registers a callback that fires after every dispatch. State is never replaced piecemeal — each dispatch swaps the whole tree for a new immutable one returned by the reducer.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `// A miniature store, the same shape Redux exposes.
function createStore(reducer) {
  let state = reducer(undefined, { type: '@@INIT' });
  const listeners = [];
  return {
    getState: () => state,
    dispatch(action) {
      state = reducer(state, action);
      listeners.forEach((fn) => fn());
    },
    subscribe(fn) { listeners.push(fn); },
  };
}

const counter = (state = 0, action) =>
  action.type === 'inc' ? state + 1 : state;

const store = createStore(counter);
store.subscribe(() => console.log('state is now', store.getState()));
store.dispatch({ type: 'inc' }); // state is now 1
store.dispatch({ type: 'inc' }); // state is now 2` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'A shared source of truth that many distant components read from and write to.',
        'Predictable state transitions that are easy to log, replay, and time-travel debug.',
        'Decoupling components from each other — they talk to the store, not to one another.',
        'State that must outlive any single screen (auth, cart, cached entities).',
      ] },
      { t: 'warn', v: 'One store does not mean one giant flat object you read everywhere — slice the tree by domain and read narrow selections. And do not reach into <code>store.getState()</code> inside render code; subscribe through <code>useSelector</code> so React re-renders when the slice you care about actually changes.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['redux-reducer', 'dispatch', 'redux-action', 'redux-selector', 'flux-architecture'],
  },
  {
    term: 'Action',
    slug: 'redux-action',
    aliases: ['redux action', 'action creator', 'action type'],
    categories: ['React', 'Patterns'],
    short: 'A plain object describing what happened, sent to the store.',
    blocks: [
      { t: 'p', v: 'An <strong>action</strong> is a plain object that describes <em>something that happened</em> in the app. It is the only way to get data into a Redux store: you build an action and <code>dispatch</code> it. By convention every action has a string <code>type</code> field and may carry a <code>payload</code> with the relevant data.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Actions are intentionally dumb — they state a fact (<em>"a todo was added"</em>) but contain no logic about how state should change. The reducer owns that logic. An <em>action creator</em> is just a function that returns an action object, which keeps the <code>type</code> string in one place and makes dispatch sites read like verbs.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `// Action creators return plain action objects.
const addTodo = (text) => ({ type: 'todos/added', payload: { text } });
const toggleTodo = (id) => ({ type: 'todos/toggled', payload: { id } });

console.log(addTodo('Learn Redux'));
// { type: 'todos/added', payload: { text: 'Learn Redux' } }
console.log(toggleTodo(3));
// { type: 'todos/toggled', payload: { id: 3 } }` },
      { t: 'h', v: 'Conventions worth following' },
      { t: 'ul', v: [
        'Name types as <code>domain/eventName</code> (<code>cart/itemAdded</code>) — readable and collision-free.',
        'Model actions as events that <em>happened</em>, not commands that <em>set</em> a value, so one event can update several slices.',
        'Keep the shape flat and serialisable — the Flux Standard Action shape (<code>type</code>, <code>payload</code>, <code>error</code>, <code>meta</code>) is a good default.',
        'Use action creators (or Redux Toolkit’s generated ones) rather than hand-writing literals at every call site.',
      ] },
      { t: 'warn', v: 'Keep actions serialisable: no <code>Promise</code>, function, or class instance in the payload, or you break time-travel debugging and the ability to persist and replay actions. Async work belongs in middleware (a thunk or saga), not inside the action object itself.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['redux-reducer', 'dispatch', 'redux-store', 'createslice', 'flux-architecture'],
  },
  {
    term: 'Reducer',
    slug: 'redux-reducer',
    aliases: ['reducer function', 'redux reducer', 'root reducer'],
    categories: ['React', 'Patterns'],
    short: 'A pure function that returns the next state from state and action.',
    blocks: [
      { t: 'p', v: 'A <strong>reducer</strong> is a pure function with the signature <code>(state, action) =&gt; newState</code>. Given the current state and an action describing what happened, it computes and returns the next state. It is the only place in Redux where state transitions are defined.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Reducers must be <em>pure</em>: same inputs always yield the same output, no side effects, and no mutation of the existing state. Instead of changing the state argument, a reducer returns a new value — typically by spreading the old state and overriding the fields that changed. When given an unknown action it must return the current state untouched, and when given <code>undefined</code> state it returns the initial state.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `function todos(state = [], action) {
  switch (action.type) {
    case 'todos/added':
      return [...state, { id: action.payload.id, text: action.payload.text, done: false }];
    case 'todos/toggled':
      return state.map((t) =>
        t.id === action.payload.id ? { ...t, done: !t.done } : t
      );
    default:
      return state; // unknown action — return state unchanged
  }
}

let state = todos(undefined, { type: '@@INIT' });
state = todos(state, { type: 'todos/added', payload: { id: 1, text: 'Ship' } });
state = todos(state, { type: 'todos/toggled', payload: { id: 1 } });
console.log(state); // [{ id: 1, text: 'Ship', done: true }]` },
      { t: 'h', v: 'Rules to keep' },
      { t: 'ul', v: [
        'Never mutate <code>state</code> — return a new object/array (or use Immer to write mutating-looking code safely).',
        'No side effects: no API calls, no <code>Date.now()</code>, no random values, no dispatching inside.',
        'Always handle the default case by returning the existing state.',
        'Split a large reducer into per-slice reducers and recombine with <code>combineReducers</code>.',
      ] },
      { t: 'warn', v: 'Accidental mutation is the most common Redux bug. Calling <code>state.push(...)</code> or <code>state.user.name = ...</code> changes the existing object, so reference-equality checks see no change and components fail to re-render. Always produce new references along the path you touch — or adopt Redux Toolkit, which wraps reducers in Immer so mutating syntax is safe.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['redux-action', 'redux-store', 'immer', 'pure-function', 'immutability'],
  },
  {
    term: 'dispatch',
    slug: 'dispatch',
    aliases: ['store.dispatch', 'dispatch action'],
    categories: ['React', 'Patterns'],
    short: 'The store method that sends an action to run the reducer.',
    blocks: [
      { t: 'p', v: '<strong>dispatch</strong> is the store method you call to send an action. It is the single trigger for state change in Redux: <code>store.dispatch(action)</code> runs the root reducer with the current state and that action, stores the result as the new state, and notifies every subscriber.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Calling <code>dispatch</code> is synchronous by default. The store passes the action through any middleware chain first, then to the reducer, swaps in the returned state, and finally calls each subscriber so views can re-read what they need. In React you get <code>dispatch</code> from the <code>useDispatch</code> hook and call it from event handlers or effects.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `function createStore(reducer) {
  let state = reducer(undefined, { type: '@@INIT' });
  return {
    getState: () => state,
    dispatch(action) {
      console.log('dispatching', action.type);
      state = reducer(state, action);
      return action; // dispatch returns the action it received
    },
  };
}

const counter = (s = 0, a) => (a.type === 'inc' ? s + a.by : s);
const store = createStore(counter);

store.dispatch({ type: 'inc', by: 5 });
store.dispatch({ type: 'inc', by: 2 });
console.log('final', store.getState()); // final 7` },
      { t: 'h', v: 'Things to know' },
      { t: 'ul', v: [
        'Plain <code>dispatch</code> accepts only plain action objects — middleware is what lets it accept functions (thunks) or other values.',
        'It returns the action it was given (or, with middleware like thunk, whatever the middleware returns).',
        'In React Redux, read it via <code>const dispatch = useDispatch()</code>; the reference is stable across renders.',
        'Dispatching is the <em>only</em> sanctioned way to change state — never assign to the state tree directly.',
      ] },
      { t: 'warn', v: 'Never call <code>dispatch</code> from inside a reducer — reducers must stay pure, and dispatching during reduction causes re-entrancy and infinite loops. Dispatch from event handlers, effects, or middleware instead. Also avoid dispatching unconditionally inside a render body, which can loop forever.' },
    ],
    practice: [{ mode: 'reactq', label: 'React interview questions' }],
    see: ['redux-action', 'redux-reducer', 'redux-store', 'redux-middleware', 'redux-thunk'],
  },
  {
    term: 'Middleware',
    slug: 'redux-middleware',
    aliases: ['redux middleware', 'middleware chain', 'applyMiddleware'],
    categories: ['React', 'Patterns'],
    short: 'A layer that intercepts dispatched actions before the reducer.',
    blocks: [
      { t: 'p', v: '<strong>Middleware</strong> sits between <code>dispatch</code> and the reducer. It is a function that wraps the store’s <code>dispatch</code>, so every dispatched action passes through it — letting you log, transform, delay, or short-circuit actions, or kick off async work, without touching reducers.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A Redux middleware is a curried triple: <code>store =&gt; next =&gt; action =&gt; result</code>. The store hands each middleware the previous one’s <code>next</code> so they form a pipeline. Each link can inspect the action, call <code>next(action)</code> to pass it down the chain (eventually reaching the reducer), dispatch something else, or stop the action entirely by not calling <code>next</code>.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `// A logger middleware in its native curried form.
const logger = (store) => (next) => (action) => {
  console.log('before:', store.getState());
  const result = next(action);          // pass down the chain
  console.log('after :', store.getState(), 'via', action.type);
  return result;
};

// Stand-in store + applyMiddleware to show the wiring.
function makeDispatch(reducer, middleware) {
  let state = reducer(undefined, { type: '@@INIT' });
  const base = (action) => { state = reducer(state, action); return action; };
  const store = { getState: () => state };
  return middleware(store)(base);
}

const counter = (s = 0, a) => (a.type === 'inc' ? s + 1 : s);
const dispatch = makeDispatch(counter, logger);
dispatch({ type: 'inc' });
// before: 0  /  after: 1 via inc` },
      { t: 'h', v: 'What middleware is good for' },
      { t: 'ul', v: [
        'Async side effects — thunks and sagas are middleware that let you dispatch functions or watch action streams.',
        'Cross-cutting concerns: logging, crash reporting, analytics, persistence.',
        'Transforming or normalising actions before they hit reducers.',
        'Gating actions — debouncing, throttling, or blocking ones that fail a check.',
      ] },
      { t: 'warn', v: 'Order matters: middleware run in the sequence you register them, so a logger placed before an async middleware will not see the follow-up actions that middleware dispatches. And a middleware that forgets to call <code>next(action)</code> silently swallows the action — the reducer never sees it.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['dispatch', 'redux-thunk', 'redux-saga', 'redux-store', 'redux-toolkit'],
  },
  {
    term: 'Redux Thunk',
    slug: 'redux-thunk',
    aliases: ['thunk', 'redux-thunk', 'async action'],
    categories: ['React', 'Patterns'],
    short: 'Middleware that lets you dispatch functions for async logic.',
    blocks: [
      { t: 'p', v: '<strong>Redux Thunk</strong> is a small middleware that lets you dispatch a <em>function</em> instead of a plain action. That function — the thunk — receives <code>dispatch</code> and <code>getState</code>, so it can run async work and dispatch real actions when the work resolves. It is the most common way to handle side effects in Redux.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'The thunk middleware checks each dispatched value: if it is a function, the middleware calls it with <code>(dispatch, getState)</code> and returns its result instead of forwarding it to the reducer; if it is a plain object, it passes it along normally. This is just enough indirection to defer logic and read current state, while reducers stay pure.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `// The entire thunk middleware is just this check.
const thunk = (store) => (next) => (action) =>
  typeof action === 'function'
    ? action(store.dispatch, store.getState)
    : next(action);

// A thunk that "fetches" then dispatches a result action.
const loadUser = (id) => async (dispatch) => {
  dispatch({ type: 'user/loading' });
  const user = await Promise.resolve({ id, name: 'Ada' }); // stand-in fetch
  dispatch({ type: 'user/loaded', payload: user });
};

let log = [];
const store = { dispatch: (a) => (typeof a === 'function' ? a(store.dispatch) : log.push(a.type)), getState: () => ({}) };
const dispatch = thunk(store)(() => {});
dispatch(loadUser(1));
setTimeout(() => console.log('actions:', log), 0); // ['user/loading','user/loaded']` },
      { t: 'h', v: 'When to reach for it' },
      { t: 'ul', v: [
        'Data fetching with loading / success / error action sequences.',
        'Conditional dispatch — read <code>getState()</code> and decide whether to act.',
        'Sequencing a couple of async steps without the ceremony of a saga.',
        'It is bundled into Redux Toolkit by default, so you usually already have it.',
      ] },
      { t: 'warn', v: 'Thunks are great for simple async, but complex flows — debounced searches, cancellation, racing requests, long-lived background tasks — get tangled fast. When orchestration grows, reach for a saga or RTK Query rather than nesting more logic inside thunks. And remember the thunk function itself is not serialisable, so the async logic lives outside the action log.' },
    ],
    practice: [{ mode: 'reactq', label: 'React interview questions' }],
    see: ['redux-middleware', 'redux-saga', 'dispatch', 'redux-toolkit', 'async-await'],
  },
  {
    term: 'Redux Saga',
    slug: 'redux-saga',
    aliases: ['saga', 'redux-saga', 'sagas'],
    categories: ['React', 'Patterns'],
    short: 'Middleware that models side effects as generator-based workflows.',
    blocks: [
      { t: 'p', v: '<strong>Redux Saga</strong> is middleware that handles side effects using generator functions. Instead of dispatching async logic ad hoc, you write long-running "sagas" that watch for actions and describe complex flows — fetch, retry, debounce, cancel, race — as readable, testable sequences of <em>effects</em>.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A saga is a generator that <code>yield</code>s plain effect descriptions — objects like "call this function", "take that action", "put this action". The saga middleware interprets each yielded effect and resumes the generator with the result. Because the saga only yields <em>descriptions</em> of work (not the work itself), the logic is pure and trivially testable by stepping the generator.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A watcher saga that fetches a user whenever the request action fires.', v: `import { call, put, takeLatest } from 'redux-saga/effects';

function* fetchUser(action) {
  try {
    const user = yield call(api.getUser, action.payload.id); // yield a "call" effect
    yield put({ type: 'user/loaded', payload: user });       // yield a "put" (dispatch)
  } catch (err) {
    yield put({ type: 'user/failed', error: err.message });
  }
}

function* rootSaga() {
  // takeLatest cancels an in-flight fetch if a newer request arrives.
  yield takeLatest('user/requested', fetchUser);
}` },
      { t: 'h', v: 'Where sagas shine' },
      { t: 'ul', v: [
        'Cancellation and racing — <code>takeLatest</code>, <code>race</code>, and <code>cancel</code> handle superseded requests cleanly.',
        'Debouncing and throttling action streams declaratively.',
        'Multi-step workflows: wait for one action, then another, then dispatch a result.',
        'Highly testable side-effect logic — assert on the yielded effects, no mocks needed.',
      ] },
      { t: 'warn', v: 'Sagas add a real learning curve (generators, effect creators, channels) and a lot of boilerplate for simple cases. For straightforward data fetching they are overkill — prefer thunks or RTK Query. Reach for sagas only when you genuinely need their cancellation and orchestration power.' },
    ],
    practice: [{ mode: 'reactq', label: 'React interview questions' }],
    see: ['redux-middleware', 'redux-thunk', 'dispatch', 'redux-toolkit', 'optimistic-update'],
  },
  {
    term: 'Redux Toolkit',
    slug: 'redux-toolkit',
    aliases: ['rtk', 'redux toolkit', 'configureStore'],
    categories: ['React', 'Patterns'],
    short: 'The official, batteries-included way to write modern Redux.',
    blocks: [
      { t: 'p', v: '<strong>Redux Toolkit</strong> (RTK) is the official, opinionated toolset for writing Redux. It exists to kill the boilerplate that made classic Redux painful — manual action types, hand-written immutable updates, store wiring — by bundling sensible defaults and helpers like <code>configureStore</code>, <code>createSlice</code>, and <code>createAsyncThunk</code>.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'RTK keeps the core Redux model (store, actions, reducers, dispatch) but wraps it in ergonomic APIs. <code>configureStore</code> sets up the store with good defaults (thunk middleware, Redux DevTools, immutability and serializability checks in development). <code>createSlice</code> generates action creators and types from a set of reducer functions, and runs those reducers through Immer so you can write mutating-looking code safely.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A complete counter feature in a few lines of RTK.', v: `import { configureStore, createSlice } from '@reduxjs/toolkit';

const counterSlice = createSlice({
  name: 'counter',
  initialState: { value: 0 },
  reducers: {
    incremented: (state) => { state.value += 1; },        // Immer makes this safe
    addedBy: (state, action) => { state.value += action.payload; },
  },
});

export const { incremented, addedBy } = counterSlice.actions;

const store = configureStore({ reducer: { counter: counterSlice.reducer } });
store.dispatch(incremented());
store.dispatch(addedBy(5));
// store.getState().counter.value === 6` },
      { t: 'h', v: 'What it gives you' },
      { t: 'ul', v: [
        '<code>configureStore</code> — store setup with DevTools and good middleware out of the box.',
        '<code>createSlice</code> — reducers plus auto-generated actions and types in one place.',
        '<code>createAsyncThunk</code> — a standard pattern for pending/fulfilled/rejected async flows.',
        'RTK Query — a full data-fetching and caching layer that removes most fetch-related reducers entirely.',
      ] },
      { t: 'warn', v: 'RTK is now the recommended default — hand-rolling action-type constants and switch-statement reducers is discouraged for new code. One gotcha: the dev-mode immutability and serializability checks can be slow on very large state trees, so know how to tune or disable them rather than fighting the warnings.' },
    ],
    practice: [{ mode: 'reactq', label: 'React interview questions' }],
    see: ['createslice', 'immer', 'redux-thunk', 'redux-store', 'normalized-state'],
  },
  {
    term: 'createSlice',
    slug: 'createslice',
    aliases: ['create slice', 'slice', 'rtk slice'],
    categories: ['React', 'Patterns'],
    short: 'RTK helper that generates a reducer plus its actions in one place.',
    blocks: [
      { t: 'p', v: '<strong>createSlice</strong> is the centerpiece of Redux Toolkit. You give it a name, an initial state, and an object of reducer functions; it returns a slice reducer plus a matching set of auto-generated action creators and type strings. One declaration replaces the action constants, action creators, and switch-statement reducer of classic Redux.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'For each key in <code>reducers</code>, createSlice generates an action creator whose type is <code>sliceName/keyName</code>, and wires that key’s function as the handler. The reducer functions run inside Immer, so writing <code>state.value += 1</code> produces a correct immutable update under the hood. The returned <code>slice.reducer</code> plugs straight into <code>configureStore</code>, and <code>slice.actions</code> exposes the creators.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A todos slice — actions and reducer generated together.', v: `import { createSlice } from '@reduxjs/toolkit';

const todosSlice = createSlice({
  name: 'todos',
  initialState: [],
  reducers: {
    added: (state, action) => {
      state.push({ id: action.payload.id, text: action.payload.text, done: false });
    },
    toggled: (state, action) => {
      const todo = state.find((t) => t.id === action.payload);
      if (todo) todo.done = !todo.done; // mutation is Immer-safe here
    },
  },
});

export const { added, toggled } = todosSlice.actions;
export default todosSlice.reducer;
// added({ id: 1, text: 'Ship' }) -> { type: 'todos/added', payload: {...} }` },
      { t: 'h', v: 'Useful extras' },
      { t: 'ul', v: [
        '<code>extraReducers</code> — respond to actions defined elsewhere, including <code>createAsyncThunk</code> lifecycle actions.',
        'The <code>prepare</code> callback lets you customise the payload before it reaches the reducer.',
        'Each reducer key’s action creator carries its <code>type</code> as <code>actionCreator.type</code> and via <code>.match()</code>.',
        'Slices compose cleanly: pass each <code>slice.reducer</code> to <code>configureStore</code>’s reducer map.',
      ] },
      { t: 'warn', v: 'The mutating syntax only works because Immer wraps these reducers — the same code in a plain Redux reducer is a real mutation bug. Also, do not return a brand-new value <em>and</em> mutate the draft in the same reducer; pick one. Returning a value replaces the state, mutating the draft amends it.' },
    ],
    practice: [{ mode: 'reactq', label: 'React interview questions' }],
    see: ['redux-toolkit', 'immer', 'redux-reducer', 'redux-action', 'normalized-state'],
  },
  {
    term: 'Immer',
    slug: 'immer',
    aliases: ['immer', 'produce', 'draft state'],
    categories: ['JavaScript', 'React', 'Patterns'],
    short: 'A library that turns mutating syntax into safe immutable updates.',
    blocks: [
      { t: 'p', v: '<strong>Immer</strong> lets you write immutable updates using ordinary mutating syntax. You describe the change against a <em>draft</em> of the state — pushing, assigning, deleting as if it were mutable — and Immer produces a correctly copied, untouched-where-possible next state. It is what powers Redux Toolkit’s reducers.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Immer’s <code>produce(baseState, recipe)</code> hands your recipe a <em>proxy</em> draft of the base state. Every mutation you make is recorded against the proxy; nothing in the original is changed. When the recipe finishes, Immer builds the next state by copying only the branches you touched and structurally sharing the rest, then deep-freezes it in development.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `// A tiny stand-in for Immer's produce to show the contract:
// you "mutate" a draft, the original is never changed.
function produce(base, recipe) {
  const draft = structuredClone(base); // real Immer uses proxies + structural sharing
  recipe(draft);
  return draft;
}

const state = { user: { name: 'Ada' }, tags: ['a'] };
const next = produce(state, (draft) => {
  draft.user.name = 'Grace'; // looks like mutation...
  draft.tags.push('b');
});

console.log(state.user.name);  // 'Ada'  — original untouched
console.log(next.user.name);   // 'Grace'
console.log(state !== next);   // true — new top-level reference` },
      { t: 'h', v: 'Why it is useful' },
      { t: 'ul', v: [
        'Removes the error-prone spread-everything-along-the-path dance for deeply nested updates.',
        'Guarantees the original is never mutated, so reference-equality change detection stays correct.',
        'Structural sharing means unchanged branches keep the same reference — cheap and memo-friendly.',
        'It is built into Redux Toolkit, and <code>useState</code> updates can use it via <code>use-immer</code>.',
      ] },
      { t: 'warn', v: 'Inside a <code>produce</code> recipe, either mutate the draft <em>or</em> return a new value — never both. Returning a value while also mutating the draft throws. Also, do not mutate the draft asynchronously after the recipe returns; the draft is revoked once <code>produce</code> finishes.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['immutability', 'redux-reducer', 'createslice', 'redux-toolkit', 'deep-clone'],
  },
  {
    term: 'Selector',
    slug: 'redux-selector',
    aliases: ['selector', 'useSelector', 'state selector'],
    categories: ['React', 'Patterns'],
    short: 'A function that reads and derives a slice of state from the store.',
    blocks: [
      { t: 'p', v: 'A <strong>selector</strong> is a function that takes the Redux state and returns some piece of it — or a value derived from it. Selectors are the read side of Redux: components ask for exactly the data they need through a selector rather than reaching into the raw state shape directly.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A selector is just <code>(state) =&gt; value</code>. In React Redux you pass one to <code>useSelector</code>, which runs it after every dispatch and re-renders the component only when the returned value changes (by reference equality by default). Because selectors centralise <em>how</em> state is read, you can reshape the underlying state without touching every component.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `const state = {
  todos: [
    { id: 1, text: 'Ship', done: true },
    { id: 2, text: 'Test', done: false },
  ],
  filter: 'active',
};

// Plain selectors: read and derive.
const selectTodos = (s) => s.todos;
const selectFilter = (s) => s.filter;
const selectVisible = (s) =>
  selectTodos(s).filter((t) => (selectFilter(s) === 'active' ? !t.done : true));

console.log(selectVisible(state)); // [{ id: 2, text: 'Test', done: false }]` },
      { t: 'h', v: 'Why use selectors' },
      { t: 'ul', v: [
        'Decouple components from the state shape — refactor state in one place.',
        'Co-locate derived data (totals, filtered lists) so components stay declarative.',
        'Composable: build bigger selectors from smaller ones.',
        'Reusable across components and easy to unit test as pure functions.',
      ] },
      { t: 'warn', v: 'A selector that builds a new array or object on every call (<code>todos.filter(...)</code>) returns a new reference each time, so <code>useSelector</code> sees a change and re-renders even when nothing meaningful changed. Memoise such derived selectors with Reselect, or have <code>useSelector</code> compare with a shallow-equality function.' },
    ],
    practice: [{ mode: 'reactq', label: 'React interview questions' }],
    see: ['reselect', 'redux-store', 'normalized-state', 'redux-toolkit', 'memoization'],
  },
  {
    term: 'Reselect',
    slug: 'reselect',
    aliases: ['reselect', 'createSelector', 'memoized selector'],
    categories: ['React', 'Patterns'],
    short: 'A library for memoized, composable selectors over Redux state.',
    blocks: [
      { t: 'p', v: '<strong>Reselect</strong> is the standard library for building <em>memoized</em> selectors. Its <code>createSelector</code> composes one or more input selectors with a result function, recomputing the result only when an input actually changes — and returning the exact same reference when they have not.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: '<code>createSelector</code> takes a list of input selectors and a combiner. On each call it runs the input selectors and compares their outputs to the previous run (by reference equality). If every input is unchanged, it skips the combiner and returns the cached result; if any changed, it recomputes and caches the new result. This stable output is what stops needless re-renders from derived data.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `// A minimal memoizer with the same contract as createSelector.
function createSelector(inputs, combiner) {
  let lastArgs = null;
  let lastResult;
  return (state) => {
    const args = inputs.map((fn) => fn(state));
    if (lastArgs && args.every((a, i) => a === lastArgs[i])) return lastResult;
    lastArgs = args;
    lastResult = combiner(...args);
    return lastResult;
  };
}

const selectTodos = (s) => s.todos;
const selectDone = createSelector([selectTodos], (todos) => {
  console.log('recomputing'); // logs only when todos changes by reference
  return todos.filter((t) => t.done);
});

const state = { todos: [{ done: true }, { done: false }] };
selectDone(state);            // recomputing
const same = selectDone(state); // (no log — cached)
console.log(same.length);     // 1` },
      { t: 'h', v: 'When it helps' },
      { t: 'ul', v: [
        'Expensive derivations (sorting, filtering, aggregating) that would otherwise rerun every render.',
        'Returning stable references so <code>useSelector</code> and <code>React.memo</code> can skip re-renders.',
        'Composing layered derived data from smaller selectors.',
        'RTK ships <code>createSelector</code> re-exported, and slices expose <code>getInitialState</code> + entity selectors to feed it.',
      ] },
      { t: 'warn', v: 'The default cache size is <em>one</em> — a single selector instance memoises only its last call. Calling the same selector for two different list items in the same render thrashes the cache and recomputes every time. Use a per-component selector instance (a factory) or <code>createSelector</code>’s cache options when a selector is parameterised.' },
    ],
    practice: [{ mode: 'reactq', label: 'React interview questions' }],
    see: ['redux-selector', 'normalized-state', 'memoization', 'redux-toolkit', 'pure-function'],
  },
  {
    term: 'Normalized state',
    slug: 'normalized-state',
    aliases: ['normalization', 'normalized data', 'entity adapter'],
    categories: ['React', 'Patterns'],
    short: 'Storing entities by id in a flat lookup, like a tiny database.',
    blocks: [
      { t: 'p', v: '<strong>Normalized state</strong> means storing collections the way a database does: each entity once, keyed by its id in a lookup object, with an array of ids tracking order. Instead of deeply nested arrays of objects, you keep a flat <code>byId</code> map and an <code>allIds</code> list.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A normalized slice typically looks like <code>{ ids: [...], entities: { [id]: entity } }</code>. Look-ups are O(1) by id, updates touch only the one entity that changed (keeping references stable elsewhere), and there is exactly one copy of each record — so updating it updates it everywhere. Relationships are stored as ids that point into other normalized slices, never as nested duplicates.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `// Nested (denormalized) vs flat (normalized).
const normalized = {
  ids: [1, 2],
  entities: {
    1: { id: 1, text: 'Ship', done: true },
    2: { id: 2, text: 'Test', done: false },
  },
};

// O(1) lookup by id, no scanning the whole list.
console.log(normalized.entities[2].text); // 'Test'

// Update one entity without rebuilding the array.
const next = {
  ...normalized,
  entities: { ...normalized.entities, 2: { ...normalized.entities[2], done: true } },
};
console.log(next.entities[2].done);        // true
console.log(normalized.entities[1] === next.entities[1]); // true — untouched, shared` },
      { t: 'h', v: 'Why normalize' },
      { t: 'ul', v: [
        'No duplicated records to keep in sync — one source of truth per entity.',
        'Fast, direct access by id instead of <code>.find()</code> scans.',
        'Stable references for unchanged entities, which keeps memoised selectors and re-renders efficient.',
        'RTK’s <code>createEntityAdapter</code> generates the reducers and selectors for this shape for you.',
      ] },
      { t: 'warn', v: 'Normalization adds indirection: rendering an ordered list now means mapping <code>ids</code> through <code>entities</code>, and you must keep the id list and the entity map consistent on every add/remove. Do not over-normalize trivial, never-shared data — the bookkeeping only pays off for sizeable, relational, frequently-updated collections.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['redux-selector', 'reselect', 'redux-toolkit', 'redux-store', 'immutability'],
  },
  {
    term: 'Flux architecture',
    slug: 'flux-architecture',
    aliases: ['flux', 'unidirectional data flow', 'flux pattern'],
    categories: ['React', 'Patterns'],
    short: 'The unidirectional data-flow pattern that Redux is built on.',
    blocks: [
      { t: 'p', v: '<strong>Flux</strong> is an application architecture for unidirectional data flow, introduced to manage state in React apps. Data moves in one direction — <em>action → dispatcher → store → view</em> — and the view can only trigger new actions, never write to stores directly. Redux is a streamlined descendant of this idea.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A user interaction creates an <em>action</em>. A central <em>dispatcher</em> broadcasts it to the <em>stores</em>, which hold state and update themselves in response. The <em>views</em> subscribe to the stores and re-render when they change. Because data only ever flows one way and views cannot mutate stores, the source of every change is traceable — the core promise of the pattern.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `// Unidirectional flow in miniature: view dispatches, store updates, view reads.
function createStore(reducer) {
  let state = reducer(undefined, { type: '@@INIT' });
  const subs = [];
  return {
    getState: () => state,
    dispatch: (a) => { state = reducer(state, a); subs.forEach((f) => f()); },
    subscribe: (f) => subs.push(f),
  };
}

const reducer = (s = { count: 0 }, a) =>
  a.type === 'inc' ? { count: s.count + 1 } : s;

const store = createStore(reducer);
store.subscribe(() => console.log('view re-renders with', store.getState()));
store.dispatch({ type: 'inc' }); // action -> store -> view
store.dispatch({ type: 'inc' });` },
      { t: 'h', v: 'How Redux differs from classic Flux' },
      { t: 'ul', v: [
        'One store, not many — Redux keeps a single state tree instead of multiple stores.',
        'No separate dispatcher object — the store’s <code>dispatch</code> plays that role.',
        'Reducers are pure functions that return new state, replacing stores with mutable update methods.',
        'The same principle survives: strictly one-way data flow and traceable changes.',
      ] },
      { t: 'warn', v: 'Unidirectional flow is a discipline, not free — short-circuiting it (mutating a store directly, or letting a view write shared state) reintroduces exactly the tangled two-way updates Flux was created to prevent. The value comes from never breaking the loop, even when a direct mutation looks more convenient.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['redux-store', 'redux-action', 'dispatch', 'redux-reducer', 'context-vs-redux'],
  },
  {
    term: 'Context vs Redux',
    slug: 'context-vs-redux',
    aliases: ['context or redux', 'react context vs redux', 'when to use redux'],
    categories: ['React', 'Patterns'],
    short: 'When React Context is enough and when you really want Redux.',
    blocks: [
      { t: 'p', v: 'A perennial decision: should shared state live in <strong>React Context</strong> or in <strong>Redux</strong>? They solve overlapping but different problems. Context is a <em>dependency-injection</em> mechanism for passing a value down the tree; Redux is a <em>state-management</em> system with a single store, predictable updates, and an ecosystem of tooling.' },
      { t: 'h', v: 'How they differ' },
      { t: 'p', v: 'Context by itself does not manage or update state — it just makes a value available to descendants without prop drilling, and you pair it with <code>useState</code> or <code>useReducer</code> to hold the value. Crucially, every consumer re-renders whenever the context value changes, with no built-in way to subscribe to part of it. Redux adds selective subscriptions (selectors), DevTools, middleware, and a strict update model on top.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Context provides a value; consumers re-render when it changes.', v: `const ThemeContext = React.createContext('light');

function App() {
  const [theme, setTheme] = React.useState('light');
  // Every consumer re-renders when the theme value changes.
  return (
    React.createElement(ThemeContext.Provider, { value: theme },
      React.createElement(Toolbar, null))
  );
}

function ThemedButton() {
  const theme = React.useContext(ThemeContext); // injected, no prop drilling
  return React.createElement('button', { className: theme }, 'Click');
}` },
      { t: 'h', v: 'Choosing between them' },
      { t: 'ul', v: [
        'Reach for <strong>Context</strong> for low-frequency, app-wide values: theme, locale, the current user, a feature flag.',
        'Reach for <strong>Redux</strong> for complex, frequently-updated state shared across many features that benefits from selectors, middleware, and DevTools.',
        'Context plus <code>useReducer</code> covers a surprising amount — try it before adding Redux.',
        'They coexist: many apps use Context for injection and Redux (or Zustand/Jotai) for serious state.',
      ] },
      { t: 'warn', v: 'Do not use Context as a high-frequency global store. Because every consumer re-renders on any change to the value, a fast-changing value in one big context can re-render half your tree. Split contexts by concern, memoise the provided value, or use a real state library when updates are frequent.' },
    ],
    practice: [{ mode: 'reactq', label: 'React interview questions' }],
    see: ['react-context', 'redux-store', 'zustand', 'jotai', 'redux-selector'],
  },
  {
    term: 'Zustand',
    slug: 'zustand',
    aliases: ['zustand', 'create store hook'],
    categories: ['React', 'Patterns'],
    short: 'A tiny hook-based state library with no boilerplate or providers.',
    blocks: [
      { t: 'p', v: '<strong>Zustand</strong> is a small state-management library built around a single <code>create</code> call that returns a hook. There is no provider to wrap your app in, no actions or reducers to declare — you define state and the functions that update it in one place, and read it with a selector hook anywhere.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'You call <code>create((set, get) =&gt; ({ ...state, ...actions }))</code> and get back a hook. State updates go through <code>set</code>, which shallow-merges by default. Components subscribe by passing a selector to the hook (<code>useStore((s) =&gt; s.count)</code>); a component re-renders only when its selected slice changes. The store lives outside React, so you can read and update it from anywhere.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A complete Zustand store — state plus updaters, no provider.', v: `import { create } from 'zustand';

const useCounter = create((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 })),
  addBy: (n) => set((state) => ({ count: state.count + n })),
  reset: () => set({ count: 0 }),
}));

function Counter() {
  const count = useCounter((s) => s.count);       // subscribe to a slice
  const increment = useCounter((s) => s.increment);
  return React.createElement('button', { onClick: increment }, count);
}` },
      { t: 'h', v: 'Why people like it' },
      { t: 'ul', v: [
        'Minimal API and almost no boilerplate compared with classic Redux.',
        'No context provider, so no provider-nesting and no extra re-render boundaries.',
        'Selector-based subscriptions keep re-renders narrow out of the box.',
        'Middleware for persistence, immer-style updates, and Redux DevTools is available.',
      ] },
      { t: 'warn', v: 'The freedom cuts both ways: with no enforced action/reducer structure, large Zustand stores can drift toward ad-hoc mutations scattered across the codebase. Returning a new object from a selector each render (<code>(s) =&gt; ({ a: s.a, b: s.b })</code>) also re-renders every time unless you use the shallow-equality comparator.' },
    ],
    practice: [{ mode: 'reactq', label: 'React interview questions' }],
    see: ['jotai', 'recoil', 'context-vs-redux', 'redux-store', 'redux-selector'],
  },
  {
    term: 'Jotai',
    slug: 'jotai',
    aliases: ['jotai', 'atomic state', 'atoms'],
    categories: ['React', 'Patterns'],
    short: 'Atomic, bottom-up state where small atoms compose into derived state.',
    blocks: [
      { t: 'p', v: '<strong>Jotai</strong> is an atomic state-management library. State is built from small, independent units called <em>atoms</em>; components subscribe to exactly the atoms they use, and derived atoms compute values from other atoms. It takes a bottom-up approach — you compose state from atoms rather than slicing one big store from the top down.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'An <code>atom</code> is the smallest unit of state, created with <code>atom(initialValue)</code>. A component reads and writes it with <code>useAtom(myAtom)</code>, which works like a shared <code>useState</code>. A <em>derived</em> atom takes a read function that depends on other atoms; it recomputes only when those dependencies change, and only components reading it re-render. Atoms are referenced by identity, so there are no string keys to manage.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A base atom and a derived atom that depends on it.', v: `import { atom, useAtom } from 'jotai';

const countAtom = atom(0);                     // primitive atom
const doubledAtom = atom((get) => get(countAtom) * 2); // derived, read-only

function Counter() {
  const [count, setCount] = useAtom(countAtom);
  const [doubled] = useAtom(doubledAtom);      // recomputes when count changes
  return React.createElement('button',
    { onClick: () => setCount((c) => c + 1) },
    count + ' / ' + doubled);
}` },
      { t: 'h', v: 'Strengths' },
      { t: 'ul', v: [
        'Fine-grained reactivity — only components using a changed atom re-render.',
        'No selectors or memoisation needed for derived state; derived atoms handle it.',
        'Composable from the bottom up, which sidesteps the "where does this slice go" question.',
        'Tiny API surface and a React-first feel that mirrors <code>useState</code>.',
      ] },
      { t: 'warn', v: 'Atomic state scatters: with many interdependent atoms it can get hard to see the whole picture or the full dependency graph at a glance. There is also no single serialisable store by default, so global persistence, hydration, and time-travel debugging take more deliberate setup than a single-store model.' },
    ],
    practice: [{ mode: 'reactq', label: 'React interview questions' }],
    see: ['recoil', 'zustand', 'context-vs-redux', 'redux-store', 'redux-selector'],
  },
  {
    term: 'Recoil',
    slug: 'recoil',
    aliases: ['recoil', 'atoms and selectors', 'recoil state'],
    categories: ['React', 'Patterns'],
    short: 'An atom-and-selector state library with first-class async support.',
    blocks: [
      { t: 'p', v: '<strong>Recoil</strong> is an experimental state library from Meta built on <em>atoms</em> (units of state) and <em>selectors</em> (pure functions that derive state from atoms or other selectors). Like Jotai it is atomic and fine-grained, but it identifies atoms by unique string keys and bakes in first-class support for async derived state.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'You create an <code>atom({ key, default })</code> and read or write it with <code>useRecoilState</code>. A <code>selector({ key, get })</code> derives a value from other atoms or selectors and recomputes only when its dependencies change. Selectors may return promises, so async data fits the same model and integrates with Suspense. Everything must be wrapped in a <code>RecoilRoot</code> provider.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A keyed atom and a derived selector.', v: `import { atom, selector, useRecoilState, useRecoilValue } from 'recoil';

const countState = atom({ key: 'count', default: 0 });

const doubledState = selector({
  key: 'doubled',
  get: ({ get }) => get(countState) * 2, // recomputes when count changes
});

function Counter() {
  const [count, setCount] = useRecoilState(countState);
  const doubled = useRecoilValue(doubledState);
  return React.createElement('button',
    { onClick: () => setCount((c) => c + 1) },
    count + ' / ' + doubled);
}` },
      { t: 'h', v: 'Notable features' },
      { t: 'ul', v: [
        'Fine-grained subscriptions — only components reading a changed atom/selector re-render.',
        'Async selectors that return promises and integrate with React Suspense.',
        'Derived state via selectors with automatic dependency tracking.',
        'Atom families for parameterised, per-item state.',
      ] },
      { t: 'warn', v: 'Recoil never reached a stable 1.0 and its maintenance has effectively stalled, so for new projects most teams now choose Jotai or Zustand instead. Its required unique string keys are also a foot-gun — duplicate keys across modules cause confusing runtime errors. Weigh that before adopting it in production.' },
    ],
    practice: [{ mode: 'reactq', label: 'React interview questions' }],
    see: ['jotai', 'zustand', 'context-vs-redux', 'redux-selector', 'redux-store'],
  },
  {
    term: 'State machine',
    slug: 'state-machine',
    aliases: ['finite state machine', 'fsm', 'statechart', 'xstate'],
    categories: ['JavaScript', 'Patterns'],
    short: 'Model UI as explicit states with allowed transitions between them.',
    blocks: [
      { t: 'p', v: 'A <strong>state machine</strong> models a system as a finite set of named states with explicit, allowed transitions between them. At any moment the system is in exactly one state, and an event can only move it to a state the current one permits — making impossible combinations literally unrepresentable.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'You define the possible states, and for each state which events are accepted and which state each event leads to. A transition is a pure function of <em>(current state, event)</em>, much like a reducer. Because every legal path is declared up front, the machine rejects events that make no sense in the current state instead of silently entering a broken combination.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `// A fetch lifecycle as a finite state machine.
const machine = {
  idle:    { FETCH: 'loading' },
  loading: { SUCCESS: 'success', ERROR: 'failure' },
  success: { FETCH: 'loading' },
  failure: { RETRY: 'loading' },
};

function transition(state, event) {
  const next = machine[state][event];
  return next || state; // ignore events the current state does not allow
}

let state = 'idle';
state = transition(state, 'FETCH');   // loading
state = transition(state, 'SUCCESS'); // success
state = transition(state, 'ERROR');   // success — illegal here, ignored
console.log('final state:', state);   // final state: success` },
      { t: 'h', v: 'Why model UI this way' },
      { t: 'ul', v: [
        'Eliminates impossible states — no more "loading and error and data" all true at once.',
        'Makes every transition explicit and reviewable, which doubles as documentation.',
        'Pairs naturally with reducers; libraries like XState add guards, nested states, and side effects.',
        'Great for wizards, async flows, media players, and anything with clear modes.',
      ] },
      { t: 'warn', v: 'Not every piece of state needs a machine — modelling a single boolean toggle as a full statechart is over-engineering. Reach for explicit machines when a feature has several interacting modes and you keep hitting "impossible state" bugs from loose boolean flags.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['redux-reducer', 'pure-function', 'optimistic-update', 'redux-store', 'immutability'],
  },
  {
    term: 'Optimistic update',
    slug: 'optimistic-update',
    aliases: ['optimistic ui', 'optimistic updates', 'rollback'],
    categories: ['React', 'Patterns', 'Network'],
    short: 'Update the UI immediately, then reconcile with the server result.',
    blocks: [
      { t: 'p', v: 'An <strong>optimistic update</strong> applies a change to the UI <em>immediately</em> — assuming the server request will succeed — instead of waiting for the response. If the request later fails, you roll the change back. The result is an interface that feels instant even though the network is slow.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'On the user action you update local state right away and fire the request in the background. You keep enough information (the previous value, or the action to undo) to reverse the change. If the server confirms, you keep the optimistic state (or replace it with the authoritative response); if it rejects, you restore the saved previous state and surface an error.' },
      { t: 'h', v: 'Example' },
      { t: 'code', run: true, caption: 'Run it', v: `// Reducer-style optimistic toggle with rollback on failure.
function reducer(state, action) {
  switch (action.type) {
    case 'like/optimistic':
      return { ...state, liked: true, prev: state.liked };
    case 'like/confirmed':
      return { ...state, prev: undefined };
    case 'like/rolledBack':
      return { ...state, liked: state.prev, prev: undefined };
    default:
      return state;
  }
}

let state = { liked: false };
state = reducer(state, { type: 'like/optimistic' });
console.log('immediately:', state.liked); // true — UI updates now
// ...request fails...
state = reducer(state, { type: 'like/rolledBack' });
console.log('after failure:', state.liked); // false — restored` },
      { t: 'h', v: 'Where it fits' },
      { t: 'ul', v: [
        'Lightweight, usually-successful actions: likes, toggles, reordering, adding a comment.',
        'High-latency networks where waiting for confirmation feels sluggish.',
        'RTK Query and React Query both provide built-in optimistic-update + rollback patterns.',
        'Anywhere the action is reversible and a rare failure can be undone cleanly.',
      ] },
      { t: 'warn', v: 'Optimism is risky when the action is hard to reverse or when failures are common — a botched rollback leaves the UI lying about server state. Always save the pre-update value, handle the rejection path explicitly, and tell the user when a change was undone. For irreversible or money-moving actions, prefer a confirmed (pessimistic) update.' },
    ],
    practice: [{ mode: 'reactq', label: 'React interview questions' }],
    see: ['redux-reducer', 'redux-thunk', 'state-machine', 'redux-saga', 'immutability'],
  },
];
