// AI Frontend Engineer theory lessons — a react.dev/learn-style course for
// building production LLM-powered UIs, structured like the JavaScript and React
// tutorials (parts → chapters → lessons), each lesson its own indexable page.
// All prose and code is original, cross-checked against documented browser and
// provider behaviour. Concrete LLM examples default to the Anthropic Claude
// Messages API; the frontend always talks to your own backend-for-frontend, and
// the BFF talks to the provider. Block vocab matches the questions reader:
//   p | h | ul | ol | note | warn  (prose; 'p'/li allow authored inline HTML)
//   code { v, caption? }            static code (shown highlighted as JS; never run)
//   practice { v:[{mode,id,label}] }
// There is no AI demo registry, so these lessons never use 'demo' blocks —
// concepts are carried by prose and 'code' instead.
//
// Authored lessons carry `blocks`; the rest carry blocks:null (shown as
// "Being written", excluded from indexing until ready).

export const aiLessons = [
  // ============== PART 1 — The AI Frontend discipline ==============
  {
    slug: 'what-is-an-ai-frontend-engineer', part: 'The AI Frontend discipline', chapter: 'Why the role exists', est: 7,
    title: 'What an AI Frontend Engineer is', summary: 'A frontend specialty that owns the experience of streaming, fallible models.',
    blocks: [
      { t: 'p', v: 'An <strong>AI Frontend Engineer</strong> builds the user-facing layer of products powered by large language models: chat surfaces, agent timelines, assistants embedded in larger apps. The job is ordinary frontend work — components, state, accessibility — applied to a backend that is <em>slow</em>, <em>streaming</em>, and <em>probabilistic</em>. Those three properties reshape almost every decision you make.' },
      { t: 'h', v: 'Why it is its own discipline' },
      { t: 'p', v: 'A typical REST call returns in tens of milliseconds with a deterministic shape you can trust. A model call takes seconds, arrives token by token, and may return something different each time — including malformed output or an outright refusal. A UI that assumes a fast, single, well-formed response will feel broken the moment it meets a real model.' },
      { t: 'ul', v: [
        '<strong>Latency is the default</strong>, not the exception — perceived speed becomes a first-class design problem.',
        '<strong>Output streams in</strong>, so your render path must cope with partial, growing content without thrashing.',
        '<strong>Output is fallible</strong>, so the UI must let users stop, retry, edit, and recover, and must signal that answers can be wrong.',
      ] },
      { t: 'h', v: 'What you own' },
      { t: 'p', v: 'You own the conversation model in the client, the streaming render loop, the request lifecycle (idle → submitting → streaming → done → error → aborted), and the trust surface — the disclaimers, the copy buttons, the citation chips. You generally do <em>not</em> own the prompt engineering or the model choice; those live on the server.' },
      { t: 'note', v: 'Note — "AI Frontend" is not "use an AI to write your frontend". It is the engineering of interfaces <em>to</em> AI systems. The skills transfer across providers: the patterns here apply whether the model behind your proxy is Claude, GPT, or an open-weight model you host.' },
      { t: 'h', v: 'The mental shift' },
      { t: 'p', v: 'In a CRUD app you ask "what is the state, and how do I render it?". In an AI app you also ask "how does this state <em>arrive</em>, how do I keep the UI alive while it arrives, and what happens when it never finishes?". Hold those questions in mind through the rest of the course.' },
    ],
  },
  {
    slug: 'anatomy-of-an-ai-app', part: 'The AI Frontend discipline', chapter: 'Why the role exists', est: 8,
    title: 'Anatomy of an AI app', summary: 'Three tiers: client, orchestration/BFF, and the model provider.',
    blocks: [
      { t: 'p', v: 'Almost every production AI app has three tiers. Drawing the boundary clearly is the single most important architectural decision you will make, because it dictates where secrets live, where retries happen, and what the browser is even allowed to see.' },
      { t: 'h', v: 'The three tiers' },
      { t: 'ol', v: [
        '<strong>Client</strong> — the browser. Renders the conversation, captures input, manages streaming UI state. Holds <em>no</em> provider credentials.',
        '<strong>Orchestration / BFF</strong> — your backend-for-frontend. Holds the API key, builds the provider request (system prompt, tools, model choice), and proxies the streamed response down to the client. This is where prompt logic, rate limiting, auth, and logging live.',
        '<strong>Model provider</strong> — the LLM API (e.g. Anthropic\'s <code>POST /v1/messages</code>). Your BFF is its only client; the browser never reaches it directly.',
      ] },
      { t: 'code', caption: 'The request path. The browser only ever talks to your own server.', v: `Browser  ──HTTPS──▶  Your BFF (/api/chat)  ──HTTPS──▶  Provider /v1/messages
   ▲                       │                                   │
   └────── stream ─────────┘◀──────────── stream ──────────────┘` },
      { t: 'h', v: 'Why the middle tier is not optional' },
      { t: 'p', v: 'You might be tempted to call the provider straight from the browser to save a hop. Do not — the next lesson explains why in detail. Beyond secrets, the BFF is where you do the things the browser cannot do safely: enforce per-user rate limits, attach the authenticated user\'s identity, choose and version the model and system prompt, and transform the provider\'s wire format into something your client finds convenient.' },
      { t: 'note', v: 'Note — "BFF" (backend-for-frontend) just means a thin server tailored to one frontend\'s needs. It can be a Next.js route handler, an Express endpoint, an edge function — anything that can hold a secret and stream a response.' },
      { t: 'p', v: 'Keep this diagram in your head for the rest of the course. When we say "send the request", we mean the client sends it to <em>your</em> server; your server calls the provider. When we say "the model streams back", the provider streams to your server, which relays the stream to the client.' },
    ],
  },
  {
    slug: 'the-golden-rule-never-ship-keys', part: 'The AI Frontend discipline', chapter: 'The golden rule', est: 8,
    title: 'The golden rule: keys never ship to the client', summary: 'Provider credentials live on the server, behind a BFF proxy — always.',
    blocks: [
      { t: 'p', v: 'There is exactly one rule in AI frontend work that you must never break: <strong>provider API keys never reach the browser</strong>. Not in JavaScript, not in environment variables prefixed for the client, not in a "temporary" hardcode. Anything shipped to the browser is readable by anyone who opens devtools.' },
      { t: 'h', v: 'Why it is fatal' },
      { t: 'ul', v: [
        'A leaked key is a <strong>billing liability</strong> — anyone can spend your quota until you rotate it.',
        'It bypasses your <strong>rate limits and auth</strong> — abusers hit the provider directly with your identity.',
        'Bundlers <em>inline</em> client env vars at build time; a key in <code>VITE_</code> or <code>NEXT_PUBLIC_</code> is baked into the shipped JavaScript.',
      ] },
      { t: 'warn', v: 'Gotcha — a key in a client-side environment variable is <em>not</em> hidden. Build tools replace <code>import.meta.env.VITE_X</code> with the literal string at build time. It ends up in your minified bundle in plain text.' },
      { t: 'h', v: 'The fix: a backend-for-frontend proxy' },
      { t: 'p', v: 'The browser calls <em>your</em> endpoint. Your endpoint reads the key from a server-only secret and calls the provider, then streams the result back. The key exists only in the server process.' },
      { t: 'code', caption: 'A minimal BFF proxy (server-side). The key is read from process env, never sent down.', v: `// POST /api/chat  — runs on your server, not in the browser
export async function POST(request) {
  const { messages } = await request.json();

  const upstream = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY, // server-only secret
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-opus-4-8',
      max_tokens: 1024,
      stream: true,
      messages, // forwarded from the client
    }),
  });

  // Relay the provider's stream straight to the client.
  return new Response(upstream.body, {
    headers: { 'content-type': 'text/event-stream' },
  });
}` },
      { t: 'p', v: 'Notice the browser never sees <code>x-api-key</code>. It sends only its message list to <code>/api/chat</code>; the server attaches the credential. (The OpenAI Chat Completions API is structurally identical here — same proxy shape, <code>Authorization: Bearer</code> instead of <code>x-api-key</code>.)' },
      { t: 'note', v: 'Note — the BFF is also your enforcement point. Validate and authenticate the request before forwarding it, so a hostile client cannot make your server run arbitrary expensive prompts on your dime.' },
    ],
  },

  // ============== PART 2 — Talking to LLM APIs ==============
  {
    slug: 'the-messages-model', part: 'Talking to LLM APIs', chapter: 'The request shape', est: 8,
    title: 'The messages model', summary: 'Roles, multi-turn history, and the system prompt.',
    blocks: [
      { t: 'p', v: 'Modern chat APIs are built around a list of <strong>messages</strong>, each tagged with a <strong>role</strong>. You do not send "the latest question" — you send the <em>entire</em> relevant conversation every time, because the API is stateless. The model reads the whole list and produces the next assistant message.' },
      { t: 'h', v: 'The roles' },
      { t: 'ul', v: [
        '<strong>system</strong> — instructions that shape behaviour (persona, rules, format). On the Claude Messages API this is a top-level <code>system</code> field, not a message in the array.',
        '<strong>user</strong> — what the human said.',
        '<strong>assistant</strong> — what the model said on previous turns. You replay these so the model has its own prior output as context.',
      ] },
      { t: 'code', caption: 'A multi-turn request. The full history is sent every time.', v: `{
  "model": "claude-opus-4-8",
  "max_tokens": 1024,
  "system": "You are a concise assistant. Prefer short answers.",
  "messages": [
    { "role": "user",      "content": "What is a closure?" },
    { "role": "assistant", "content": "A function plus the scope it was created in." },
    { "role": "user",      "content": "Show me one." }
  ]
}` },
      { t: 'p', v: 'On the OpenAI Chat Completions API the system prompt is instead the first entry in the <code>messages</code> array with <code>role: "system"</code>. The idea is the same; only the placement differs.' },
      { t: 'h', v: 'Why this matters to the frontend' },
      { t: 'p', v: 'Because the API is stateless, <em>your client</em> (or your BFF) is the keeper of conversation history. Every turn, you append the new user message, send the whole list, and append the assistant\'s reply when it completes. This is why conversation state modelling (Part 3) is so central: the message array <em>is</em> your application state.' },
      { t: 'warn', v: 'Gotcha — messages must form a coherent alternation. You cannot send two <code>user</code> turns in a row with nothing between them and expect sensible behaviour, and the first message should be from the user. Build your array deliberately, not by accident.' },
      { t: 'note', v: 'Note — <code>content</code> can be a plain string or an array of typed <em>blocks</em> (text, image, tool results). We start with strings; multimodal blocks arrive in Part 6.' },
    ],
  },
  {
    slug: 'streaming-responses', part: 'Talking to LLM APIs', chapter: 'Streaming', est: 11,
    title: 'Streaming responses', summary: 'fetch + ReadableStream + TextDecoder, and why not EventSource.',
    blocks: [
      { t: 'p', v: 'A non-streaming call makes the user stare at a spinner for several seconds, then dumps the whole answer at once. <strong>Streaming</strong> delivers the response token by token as the model generates it, so text appears almost immediately. This is the single biggest perceived-performance win in AI UIs.' },
      { t: 'h', v: 'Why not EventSource?' },
      { t: 'p', v: 'The browser\'s built-in <code>EventSource</code> speaks Server-Sent Events, which sounds perfect — but it is <strong>GET-only</strong> and <strong>cannot set request headers or a body</strong>. Chat requests are POSTs with a JSON body (your message list) and often need auth headers. So <code>EventSource</code> is a poor fit, and the standard approach is <code>fetch()</code> with a streaming response body.' },
      { t: 'warn', v: 'Gotcha — people reach for <code>EventSource</code> because the provider emits SSE-formatted data. But you consume that SSE over a <code>fetch</code> POST, reading the body yourself. Do not let "the provider uses SSE" trick you into using the GET-only <code>EventSource</code> client.' },
      { t: 'h', v: 'Reading a stream with fetch' },
      { t: 'p', v: 'A streamed <code>fetch</code> response exposes <code>response.body</code> as a <code>ReadableStream</code> of bytes. You pull chunks with a reader, decode the bytes to text with <code>TextDecoder</code>, and process each chunk as it arrives.' },
      { t: 'code', caption: 'The canonical browser streaming loop: getReader + TextDecoder.', v: `const response = await fetch('/api/chat', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ messages }),
  signal,
});

const reader = response.body.getReader();
const decoder = new TextDecoder();

while (true) {
  const { value, done } = await reader.read();
  if (done) break;
  const chunk = decoder.decode(value, { stream: true }); // bytes → text
  handleChunk(chunk);
}` },
      { t: 'p', v: 'The <code>{ stream: true }</code> option on <code>decode</code> matters: a multi-byte UTF-8 character can be split across two network chunks, and that flag tells the decoder to buffer the trailing partial bytes instead of emitting garbage.' },
      { t: 'h', v: 'Parsing the provider\'s event format' },
      { t: 'p', v: 'The Claude Messages API streams Server-Sent Events. The browser receives lines like <code>event: content_block_delta</code> followed by <code>data: {...}</code>. The events you care about: <code>message_start</code> (the turn began), <code>content_block_delta</code> (a chunk of text — the actual token, in <code>delta.text</code>), and <code>message_stop</code> (the turn is complete).' },
      { t: 'code', caption: 'Parsing SSE lines and pulling the token delta out of each event.', v: `let buffer = '';
function handleChunk(chunk) {
  buffer += chunk;
  const lines = buffer.split('\\n');
  buffer = lines.pop(); // keep the trailing partial line for next time

  for (const line of lines) {
    if (!line.startsWith('data:')) continue;
    const json = line.slice(5).trim();
    if (!json) continue;
    const event = JSON.parse(json);
    if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
      appendToken(event.delta.text); // the streamed token
    }
  }
}` },
      { t: 'note', v: 'Note — buffer across chunks. SSE events are newline-delimited, and a single event can be split across network chunks. Always keep the trailing partial line and prepend it to the next chunk, exactly as the <code>buffer</code> handling above does. (OpenAI streams the same SSE shape; the delta lives at <code>choices[0].delta.content</code> and the stream ends with a literal <code>data: [DONE]</code> line.)' },
      { t: 'practice', v: [{ mode: 'ui', id: 'ai-stream-bubble', label: 'Streaming Bubble — render tokens into a message bubble as they arrive' }] },
    ],
  },
  {
    slug: 'tool-and-function-calling', part: 'Talking to LLM APIs', chapter: 'Beyond plain text', est: 10,
    title: 'Tool / function calling', summary: 'The round-trip: model requests a tool, you run it, you return the result.',
    blocks: [
      { t: 'p', v: '<strong>Tool calling</strong> (also "function calling") lets the model ask <em>your</em> code to do something it cannot — look up live data, query a database, hit an external API — and then continue with the result. The model never runs the tool itself; it emits a <em>request</em>, you execute it, and you feed the answer back. It is a request/response round-trip, not magic.' },
      { t: 'h', v: 'The four steps of a tool round-trip' },
      { t: 'ol', v: [
        '<strong>Declare</strong> the tools in the request — each with a name, description, and an input JSON Schema.',
        '<strong>Model decides</strong> — it may respond with a <code>tool_use</code> content block instead of text, naming a tool and supplying arguments.',
        '<strong>You execute</strong> — your BFF runs the actual function with those arguments.',
        '<strong>You return</strong> — you append the assistant\'s <code>tool_use</code> turn and a <code>tool_result</code> block, then call the API again so the model can finish.',
      ] },
      { t: 'code', caption: 'Declaring a tool and detecting that the model wants to use it.', v: `// In the request body:
{
  "model": "claude-opus-4-8",
  "max_tokens": 1024,
  "tools": [{
    "name": "get_weather",
    "description": "Get the current weather for a city.",
    "input_schema": {
      "type": "object",
      "properties": { "city": { "type": "string" } },
      "required": ["city"]
    }
  }],
  "messages": [{ "role": "user", "content": "Weather in Paris?" }]
}

// The model replies with stop_reason "tool_use" and a content block:
// { "type": "tool_use", "id": "toolu_01", "name": "get_weather",
//   "input": { "city": "Paris" } }` },
      { t: 'code', caption: 'Returning the result so the model can finish its answer.', v: `// Append the assistant's tool_use turn, then a user turn with the result:
messages.push({ role: 'assistant', content: assistantContent }); // includes the tool_use block
messages.push({
  role: 'user',
  content: [{
    type: 'tool_result',
    tool_use_id: 'toolu_01',
    content: '18°C, light rain',
  }],
});
// Call the API again — now it answers in plain text using the result.` },
      { t: 'h', v: 'Where the frontend fits' },
      { t: 'p', v: 'The execution lives on the BFF (the tool often needs secrets or server access). But the frontend has its own job: <strong>showing</strong> the tool step. Users should see "looking up the weather…" while the tool runs, then the final answer. This is the foundation of the agent timeline in Part 5.' },
      { t: 'warn', v: 'Gotcha — the <code>tool_use_id</code> on your result must match the id the model emitted, and you must echo the assistant\'s <code>tool_use</code> turn back in the history. Drop either and the next call errors or loses the thread.' },
      { t: 'note', v: 'Note — OpenAI calls these <code>tools</code> with <code>type: "function"</code>; the model returns <code>tool_calls</code> and you reply with a <code>role: "tool"</code> message. The round-trip shape is the same; the field names differ.' },
    ],
  },
  {
    slug: 'structured-outputs', part: 'Talking to LLM APIs', chapter: 'Beyond plain text', est: 9,
    title: 'Structured outputs and validating them', summary: 'Ask for JSON against a schema — then validate it anyway.',
    blocks: [
      { t: 'p', v: 'Sometimes you do not want prose — you want <strong>data</strong>: a list of extracted entities, a classification label, a form pre-fill. You can ask the model to emit JSON matching a schema. But because output is probabilistic, you must treat that JSON as <em>untrusted input</em> and validate it before you render or store it.' },
      { t: 'h', v: 'Constraining the format' },
      { t: 'p', v: 'The Claude Messages API supports an <code>output_config.format</code> with a JSON Schema, which constrains the response to that shape. (Tool calling with a single forced tool is another way to get structured output — the tool\'s <code>input_schema</code> becomes your data contract.)' },
      { t: 'code', caption: 'Requesting JSON against a schema.', v: `{
  "model": "claude-opus-4-8",
  "max_tokens": 1024,
  "output_config": {
    "format": {
      "type": "json_schema",
      "schema": {
        "type": "object",
        "properties": {
          "sentiment": { "type": "string", "enum": ["pos", "neg", "neutral"] },
          "score": { "type": "number" }
        },
        "required": ["sentiment", "score"]
      }
    }
  },
  "messages": [{ "role": "user", "content": "Review: it was fine, nothing special." }]
}` },
      { t: 'h', v: 'Validate on receipt — always' },
      { t: 'p', v: 'Even with a schema constraint, defend against malformed or truncated output (a hit <code>max_tokens</code> limit can cut JSON off mid-object). Parse inside a <code>try/catch</code>, then validate the shape with a runtime validator before trusting it.' },
      { t: 'code', caption: 'Parse defensively, then validate against the expected shape.', v: `function parseResult(raw) {
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return { ok: false, error: 'not valid JSON' };
  }
  const okSentiment = ['pos', 'neg', 'neutral'].includes(data?.sentiment);
  const okScore = typeof data?.score === 'number';
  if (!okSentiment || !okScore) return { ok: false, error: 'shape mismatch' };
  return { ok: true, data };
}` },
      { t: 'warn', v: 'Gotcha — never <code>JSON.parse</code> model output without a <code>try/catch</code>, and never render fields without checking they exist and have the right type. "The schema guarantees it" is not a guarantee when the output can be truncated or the request refused.' },
      { t: 'note', v: 'Note — a schema-validation library (Zod, Valibot, Ajv) turns the hand-rolled checks above into a one-line <code>schema.safeParse(data)</code>. Worth adopting once you have more than one structured endpoint.' },
    ],
  },
  {
    slug: 'retries-backoff-rate-limits', part: 'Talking to LLM APIs', chapter: 'Resilience', est: 9,
    title: 'Retries, backoff, and rate limits', summary: 'Handle 429 and 5xx with exponential backoff and Retry-After.',
    blocks: [
      { t: 'p', v: 'Model APIs fail in ways HTTP people will recognise but with their own rhythm. The two you handle most: <strong>429</strong> (rate limited — you are sending too fast) and <strong>5xx / 529</strong> (the service is overloaded or erroring). Both are <em>transient</em> and worth retrying; a 400 or 401 is not.' },
      { t: 'h', v: 'Respect Retry-After first' },
      { t: 'p', v: 'A 429 response often includes a <code>Retry-After</code> header telling you exactly how many seconds to wait. When it is present, honour it — do not guess a shorter delay and hammer the endpoint.' },
      { t: 'code', caption: 'Exponential backoff with jitter, honouring Retry-After.', v: `async function callWithRetry(fn, max = 4) {
  for (let attempt = 0; ; attempt++) {
    const res = await fn();
    if (res.status !== 429 && res.status < 500) return res; // success or non-retryable
    if (attempt >= max) return res; // give up, surface the error

    const retryAfter = res.headers.get('retry-after');
    const base = retryAfter
      ? Number(retryAfter) * 1000
      : Math.min(1000 * 2 ** attempt, 16000); // 1s, 2s, 4s, 8s, capped
    const jitter = Math.random() * 250; // spread out concurrent clients
    await new Promise((r) => setTimeout(r, base + jitter));
  }
}` },
      { t: 'h', v: 'Where retries belong' },
      { t: 'p', v: 'Prefer retrying on the <strong>BFF</strong>, not the browser. The server is closer to the provider, can hold the key, and can implement a shared rate-limit budget across users. A browser retry loop is acceptable for whole-request failures the user can see, but never silently retry a request that already produced partial billed output.' },
      { t: 'warn', v: 'Gotcha — do not retry a 400 (bad request) or 401 (bad key). They are deterministic; retrying just wastes time and quota. Branch on the status: retry 429 and 5xx/529, surface everything else.' },
      { t: 'warn', v: 'Gotcha — fixed-delay retries from many clients cause a "thundering herd": everyone retries at the same instant and re-triggers the overload. The random <code>jitter</code> above is not optional at scale.' },
      { t: 'note', v: 'Note — official provider SDKs (used on your server) retry 429/5xx with backoff automatically. If your BFF uses one, you may not need to hand-roll this at all — but you still need to surface the <em>final</em> failure to the client gracefully.' },
    ],
  },
  {
    slug: 'cancellation-with-abortcontroller', part: 'Talking to LLM APIs', chapter: 'Resilience', est: 8,
    title: 'Cancellation with AbortController', summary: 'Stop and regenerate cleanly with signals.',
    blocks: [
      { t: 'p', v: 'Long streaming responses make <strong>cancellation</strong> a core feature, not a nicety. The user must be able to hit "Stop" when the answer is going nowhere, and "Regenerate" to try again. The browser primitive for both is <code>AbortController</code>.' },
      { t: 'h', v: 'How AbortController works' },
      { t: 'p', v: 'You create a controller, pass its <code>signal</code> to <code>fetch</code>, and call <code>controller.abort()</code> to cancel. The in-flight <code>fetch</code> (and its stream reader) rejects with an <code>AbortError</code>, which you catch and treat as a clean stop rather than a failure.' },
      { t: 'code', caption: 'Wire a controller to the request; abort() stops the stream.', v: `let controller = null;

async function send(messages) {
  controller = new AbortController();
  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      body: JSON.stringify({ messages }),
      signal: controller.signal, // ← cancellation hook
    });
    await readStream(res); // throws AbortError if aborted mid-stream
  } catch (err) {
    if (err.name === 'AbortError') return; // user stopped — not an error
    throw err; // real failure
  }
}

function stop() {
  controller?.abort();
}` },
      { t: 'h', v: 'Stop vs regenerate' },
      { t: 'p', v: '<strong>Stop</strong> aborts the current request and keeps whatever text already streamed in — mark the message as "stopped" so the user knows it is partial. <strong>Regenerate</strong> aborts (if still running), discards the current assistant message, and re-sends the same history to produce a fresh answer.' },
      { t: 'warn', v: 'Gotcha — abort the previous controller before starting a new request, and create a <em>new</em> controller each time. A single reused controller stays "aborted" forever after its first <code>abort()</code>, so the next fetch dies immediately.' },
      { t: 'note', v: 'Note — aborting the client <code>fetch</code> stops <em>you</em> from receiving more tokens, but the provider may keep generating (and billing) briefly. For hard server-side cancellation, your BFF should also tear down its upstream request when the client disconnects.' },
      { t: 'practice', v: [{ mode: 'ui', id: 'ai-stop-regenerate', label: 'Stop & Regenerate — abort an in-flight stream and re-run the last turn' }] },
    ],
  },

  // ============== PART 3 — State management for AI UIs ==============
  {
    slug: 'modeling-conversation-history', part: 'State management for AI UIs', chapter: 'Shaping the data', est: 9,
    title: 'Modeling conversation history', summary: 'Messages with id, role, content, and status.',
    blocks: [
      { t: 'p', v: 'The conversation is your application\'s core state. Model it deliberately. The naive shape — an array of <code>{ role, content }</code> matching the API — is not enough for a real UI, because a message also has a <em>status</em> (is it still streaming?) and needs a <em>stable identity</em> for React keys and updates.' },
      { t: 'h', v: 'The message shape' },
      { t: 'p', v: 'A robust client message carries more than the API needs:' },
      { t: 'code', caption: 'A client-side message: identity, role, content, and lifecycle status.', v: `// One message in the conversation
{
  id: 'm_8f2a',          // stable, client-generated; used as the React key
  role: 'assistant',     // 'user' | 'assistant'
  content: '',           // grows as tokens stream in
  status: 'streaming',   // 'pending' | 'streaming' | 'done' | 'error' | 'aborted'
  createdAt: 1718800000, // for ordering and display
}` },
      { t: 'h', v: 'Why each field earns its place' },
      { t: 'ul', v: [
        '<strong>id</strong> — assign it on the client the instant the message is created, so the React key is stable from the first render through every streaming update. Never key by array index.',
        '<strong>status</strong> — drives the UI: a typing indicator while <code>streaming</code>, a retry button on <code>error</code>, a "stopped" badge on <code>aborted</code>.',
        '<strong>content</strong> — for assistant messages this starts empty and is appended to on every token.',
      ] },
      { t: 'h', v: 'Sending to the API vs storing locally' },
      { t: 'p', v: 'Your client model is richer than the wire format. When you call the API, map your messages down to just <code>{ role, content }</code> (dropping <code>id</code>, <code>status</code>, etc.). Keep the rich shape in state; send the lean shape over the wire.' },
      { t: 'note', v: 'Note — a single <code>status</code> string is far better than a pile of booleans (<code>isStreaming</code>, <code>isError</code>, <code>isDone</code>) that can contradict each other. One field can only hold one value, so impossible states become unrepresentable.' },
    ],
  },
  {
    slug: 'streaming-token-state', part: 'State management for AI UIs', chapter: 'The streaming render loop', est: 11,
    title: 'Streaming token state without re-render thrash', summary: 'Buffer tokens, use refs, and flush on a cadence.',
    blocks: [
      { t: 'p', v: 'Tokens can arrive dozens of times per second. If you call <code>setState</code> on every single token, you trigger a render per token — and with a long conversation in the DOM, that quickly becomes janky. The skill here is decoupling <em>how fast tokens arrive</em> from <em>how often you re-render</em>.' },
      { t: 'h', v: 'The problem with naive append' },
      { t: 'code', caption: 'The naive approach: one re-render per token. Fine for short replies, janky for long ones.', v: `// ❌ re-renders on every token — can be 50+ renders/second
function onToken(text) {
  setMessages((prev) => prev.map((m) =>
    m.id === activeId ? { ...m, content: m.content + text } : m
  ));
}` },
      { t: 'h', v: 'Buffer in a ref, flush on a cadence' },
      { t: 'p', v: 'Accumulate incoming tokens in a <em>ref</em> (which does not trigger renders), and flush the buffer to state on a fixed cadence — every animation frame, or every ~50ms. The user cannot perceive the difference between 60 updates/second and 20, but your render count drops by 3×.' },
      { t: 'code', caption: 'Buffer tokens in a ref; flush to state on requestAnimationFrame.', v: `const bufferRef = useRef('');
const rafRef = useRef(0);

function onToken(text) {
  bufferRef.current += text;       // accumulate without rendering
  if (rafRef.current) return;      // a flush is already scheduled
  rafRef.current = requestAnimationFrame(() => {
    rafRef.current = 0;
    const chunk = bufferRef.current;
    bufferRef.current = '';
    setMessages((prev) => prev.map((m) =>          // functional update
      m.id === activeId ? { ...m, content: m.content + chunk } : m
    ));
  });
}` },
      { t: 'h', v: 'Always use the functional updater' },
      { t: 'p', v: 'Notice <code>setMessages((prev) =&gt; ...)</code> rather than <code>setMessages([...messages])</code>. Streaming updates fire rapidly and can overlap with other state changes; the functional form always builds on the latest committed state, avoiding the "stale snapshot" bug where reads see an old value.' },
      { t: 'warn', v: 'Gotcha — do not store the streaming buffer in plain state and the displayed text in other state and try to keep them in sync. The ref-buffer + periodic-flush pattern keeps a single source of truth (state) and uses the ref purely as a non-rendering accumulator.' },
      { t: 'note', v: 'Note — flush any remaining buffer when the stream ends (<code>message_stop</code>), and cancel the pending <code>requestAnimationFrame</code> on unmount, so the last few tokens are not lost and you do not call <code>setState</code> after the component is gone.' },
      { t: 'practice', v: [{ mode: 'ui', id: 'ai-stream-bubble', label: 'Streaming Bubble — buffer tokens and flush on a cadence' }] },
    ],
  },
  {
    slug: 'the-request-lifecycle', part: 'State management for AI UIs', chapter: 'The streaming render loop', est: 8,
    title: 'The request lifecycle', summary: 'idle → submitting → streaming → done → error → aborted.',
    blocks: [
      { t: 'p', v: 'Every assistant turn moves through a small state machine. Modelling it explicitly — rather than inferring it from scattered booleans — makes the UI predictable and the bugs obvious. There are six states, and only certain transitions between them are legal.' },
      { t: 'h', v: 'The states' },
      { t: 'ul', v: [
        '<strong>idle</strong> — nothing in flight; the composer is ready for input.',
        '<strong>submitting</strong> — request sent, no tokens yet; show a thinking/skeleton state.',
        '<strong>streaming</strong> — tokens are arriving; show them live, offer a Stop button.',
        '<strong>done</strong> — the turn completed normally.',
        '<strong>error</strong> — the request failed; offer Retry.',
        '<strong>aborted</strong> — the user stopped it; keep partial text, offer Regenerate.',
      ] },
      { t: 'code', caption: 'A single status value drives the whole turn; transitions are explicit.', v: `// Legal transitions:
//   idle       → submitting
//   submitting → streaming | error
//   streaming  → done | error | aborted
//   done|error|aborted → idle (on next send)

function reducer(state, action) {
  switch (action.type) {
    case 'send':       return { ...state, status: 'submitting' };
    case 'firstToken': return { ...state, status: 'streaming' };
    case 'finish':     return { ...state, status: 'done' };
    case 'fail':       return { ...state, status: 'error', error: action.error };
    case 'abort':      return { ...state, status: 'aborted' };
    default:           return state;
  }
}` },
      { t: 'h', v: 'Driving the UI from the state' },
      { t: 'p', v: 'Every control derives from <code>status</code>: the send button is disabled unless <code>idle</code>; the Stop button shows only during <code>submitting</code> or <code>streaming</code>; the Retry button shows only on <code>error</code>. Because one value can hold only one state, you cannot accidentally show Stop and Retry at the same time.' },
      { t: 'note', v: 'Note — the gap between <code>submitting</code> and <code>streaming</code> is where perceived latency lives. The faster you move out of <code>submitting</code> (i.e. the sooner the first token arrives), the more alive the app feels. Part 4 is largely about shrinking that gap.' },
    ],
  },
  {
    slug: 'optimistic-user-message', part: 'State management for AI UIs', chapter: 'Making it feel instant', est: 8,
    title: 'Optimistic user message + assistant placeholder', summary: 'Render the turn before the server responds.',
    blocks: [
      { t: 'p', v: 'When the user hits send, do not wait for the server to render their message. Add it to the conversation <em>immediately</em> (optimistically), and add an empty assistant placeholder right after it. The UI feels instant, and the placeholder is the target your streaming tokens flow into.' },
      { t: 'h', v: 'The two-insert pattern' },
      { t: 'code', caption: 'On send: insert the user message and an empty assistant placeholder at once.', v: `function send(text) {
  const userMsg = { id: uid(), role: 'user', content: text, status: 'done' };
  const placeholder = { id: uid(), role: 'assistant', content: '', status: 'submitting' };

  // One state update adds both — the UI updates in a single render.
  setMessages((prev) => [...prev, userMsg, placeholder]);

  // Stream tokens into the placeholder by its id.
  startStream(placeholder.id, [...messages, userMsg]);
}` },
      { t: 'p', v: 'The placeholder gives you something to show a typing indicator on, and a stable <code>id</code> to append streamed tokens to. When tokens begin, flip its status to <code>streaming</code>; when the stream ends, flip it to <code>done</code>.' },
      { t: 'h', v: 'Reconcile on failure' },
      { t: 'p', v: 'Optimism means you committed to the UI before knowing the outcome. If the request fails, you must <em>reconcile</em>: mark the placeholder\'s status as <code>error</code> and surface a retry affordance. Do not silently drop it — the user already saw their message appear.' },
      { t: 'warn', v: 'Gotcha — generate the <code>id</code> on the client (e.g. <code>crypto.randomUUID()</code>), not from the server response. You need the id <em>before</em> the response exists, because the placeholder is rendered first and the stream targets it by id.' },
      { t: 'note', v: 'Note — keep the user\'s typed text until the send fully succeeds (or at least until the request is accepted). If the send fails outright, restoring it to the composer so they need not retype is a small touch that users notice.' },
      { t: 'practice', v: [{ mode: 'ui', id: 'ai-chat-thread', label: 'Chat Thread — optimistic user message plus a streaming assistant placeholder' }] },
    ],
  },
  {
    slug: 'persistence-resume-and-branching', part: 'State management for AI UIs', chapter: 'Persistence', est: 9,
    title: 'Persistence, resume, and edit/branch', summary: 'localStorage/IndexedDB, resuming, and editing a past turn.',
    blocks: [
      { t: 'p', v: 'A conversation that vanishes on refresh feels broken. Persist it. Where you persist depends on size: small histories fit in <strong>localStorage</strong>; large or multi-conversation apps want <strong>IndexedDB</strong>, which is asynchronous and holds far more.' },
      { t: 'h', v: 'Choosing a store' },
      { t: 'ul', v: [
        '<strong>localStorage</strong> — synchronous, string-only, ~5MB cap. Fine for a single recent conversation. <code>JSON.stringify</code> the messages and write on each change (debounced).',
        '<strong>IndexedDB</strong> — asynchronous, structured, large capacity. Right for storing many conversations, attachments, or long histories. Wrap it in a small library to avoid the verbose raw API.',
      ] },
      { t: 'code', caption: 'Persist to localStorage, debounced so you do not write on every token.', v: `const KEY = 'conversation:active';

// Save (debounced) whenever messages change and a turn is settled.
function persist(messages) {
  localStorage.setItem(KEY, JSON.stringify(messages));
}

// Restore on load.
function restore() {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]');
  } catch {
    return []; // corrupt or absent — start fresh
  }
}` },
      { t: 'h', v: 'Resume' },
      { t: 'p', v: 'On mount, restore the saved messages into state. One edge case to handle: a message left in <code>streaming</code> status when the tab closed. On restore, downgrade any non-terminal status to <code>aborted</code> (or drop the empty placeholder), so you do not show a forever-typing indicator for a request that will never resume.' },
      { t: 'h', v: 'Edit and branch' },
      { t: 'p', v: 'A powerful pattern: let the user <strong>edit a past user message</strong> and re-run from there. Editing turn <em>N</em> means truncating everything after it and re-sending the history up to the edited message — the later turns are now stale, because they responded to the old text. This is "branching": you can keep the old branch around or replace it.' },
      { t: 'code', caption: 'Editing turn N truncates the tail and re-runs from there.', v: `function editAndRerun(messageId, newText) {
  setMessages((prev) => {
    const i = prev.findIndex((m) => m.id === messageId);
    const head = prev.slice(0, i);                       // everything before
    const edited = { ...prev[i], content: newText };      // the edited turn
    return [...head, edited];                             // tail is discarded
  });
  // then start a fresh assistant turn from the truncated history
}` },
      { t: 'warn', v: 'Gotcha — debounce persistence. Writing to localStorage on every streamed token is a needless synchronous cost on the main thread. Persist on settled turns, or on a timer, not per token.' },
      { t: 'note', v: 'Note — never persist anything sensitive client-side as if it were secure. Browser storage is readable by any script on the page and by the user. Conversation text is fine; tokens and keys are not.' },
    ],
  },

  // ============== PART 4 — UX patterns in AI apps ==============
  {
    slug: 'perceived-latency', part: 'UX patterns in AI apps', chapter: 'Feeling alive', est: 9,
    title: 'Perceived latency: making it feel alive', summary: 'Skeletons, typing indicators, and first-token speed.',
    blocks: [
      { t: 'p', v: 'Model responses are slow in absolute terms — but users judge speed by <em>feedback</em>, not wall-clock time. An app that shows something happening within ~100ms feels responsive even if the full answer takes ten seconds. This is <strong>perceived latency</strong>, and it is mostly a frontend problem.' },
      { t: 'h', v: 'The metric that matters: time to first token' },
      { t: 'p', v: 'The longest, most painful wait is between hitting send and seeing the <em>first</em> token. Streaming exists precisely to shrink this. Once text starts flowing, the user is engaged and the remaining seconds feel shorter. Optimise relentlessly for first-token speed: keep the BFF thin, start streaming the moment the provider does, and never buffer the whole response server-side before relaying it.' },
      { t: 'h', v: 'Fill the gap before the first token' },
      { t: 'ul', v: [
        '<strong>Skeleton</strong> — a shimmer placeholder where the message will appear, shown the instant you enter <code>submitting</code>.',
        '<strong>Typing indicator</strong> — the animated dots; a strong "the assistant is thinking" signal that costs nothing.',
        '<strong>Disable the send button</strong> — and show the Stop affordance, so the UI clearly reflects "working".',
      ] },
      { t: 'code', caption: 'Branch the placeholder UI on status: dots before tokens, text after.', v: `function AssistantBubble({ message }) {
  if (message.status === 'submitting') {
    return <TypingDots aria-label="Assistant is thinking" />;
  }
  return <Markdown text={message.content} />;
}` },
      { t: 'note', v: 'Note — the typing indicator should appear in <code>submitting</code> and disappear the moment the first token lands (transition to <code>streaming</code>). Leaving it up <em>alongside</em> streaming text reads as a glitch.' },
      { t: 'warn', v: 'Gotcha — do not fake progress bars for streaming. You do not know how long the answer will be, so a percentage bar will lie. Indeterminate signals (dots, shimmer) are honest; fake determinate ones erode trust when they stall at 90%.' },
    ],
  },
  {
    slug: 'stop-regenerate-edit-retry', part: 'UX patterns in AI apps', chapter: 'Recovery affordances', est: 8,
    title: 'Stop, regenerate, edit, retry', summary: 'The four controls that let users recover from a bad turn.',
    blocks: [
      { t: 'p', v: 'Because output is fallible, every turn needs an escape hatch. Four affordances cover the cases, and each maps to a specific lifecycle state. Showing the right one at the right time is the whole game.' },
      { t: 'h', v: 'The four controls' },
      { t: 'ul', v: [
        '<strong>Stop</strong> — visible during <code>submitting</code>/<code>streaming</code>. Aborts the request, keeps partial text, marks the message <code>aborted</code>.',
        '<strong>Regenerate</strong> — visible on a <code>done</code> or <code>aborted</code> assistant message. Re-runs the same history for a fresh answer.',
        '<strong>Edit</strong> — on a <em>user</em> message. Lets the user fix their prompt and re-run from that point (truncating the tail, as in the branching lesson).',
        '<strong>Retry</strong> — on an <code>error</code> message. Re-sends the failed request unchanged.',
      ] },
      { t: 'code', caption: 'Derive which controls to show from the message status — never from ad-hoc flags.', v: `function controlsFor(message) {
  switch (message.status) {
    case 'submitting':
    case 'streaming': return ['stop'];
    case 'error':     return ['retry', 'edit'];
    case 'aborted':   return ['regenerate', 'edit'];
    case 'done':      return ['regenerate', 'copy'];
    default:          return [];
  }
}` },
      { t: 'h', v: 'Regenerate vs retry — they differ' },
      { t: 'p', v: '<strong>Retry</strong> implies the previous attempt <em>failed</em> (network error, 500) and you are re-sending the same request. <strong>Regenerate</strong> implies the previous attempt <em>succeeded</em> but the user wants a different answer. They feel similar but signal different things; using the right label avoids confusing the user about whether their last answer "counted".' },
      { t: 'note', v: 'Note — these affordances all build on Part 2\'s <code>AbortController</code> (for stop) and Part 3\'s branching (for edit). The UX layer here is just choosing which to surface, and when.' },
      { t: 'practice', v: [{ mode: 'ui', id: 'ai-stop-regenerate', label: 'Stop & Regenerate — surface the right control for each turn status' }] },
    ],
  },
  {
    slug: 'showing-reasoning-and-tool-steps', part: 'UX patterns in AI apps', chapter: 'Transparency', est: 8,
    title: 'Showing reasoning, tool steps, and citations', summary: 'Surface the work without drowning the answer.',
    blocks: [
      { t: 'p', v: 'Modern models can show their <em>reasoning</em>, call <em>tools</em>, and cite <em>sources</em>. Surfacing these builds trust and lets users verify — but if you dump it all inline, the actual answer drowns. The pattern is <strong>progressive disclosure</strong>: show the answer prominently, tuck the work away but within reach.' },
      { t: 'h', v: 'Reasoning' },
      { t: 'p', v: 'Some APIs return a separate reasoning/thinking stream (on the Claude Messages API these arrive as <code>thinking</code> content blocks). Render it in a collapsed, visually de-emphasised panel — "Show thinking" — not as part of the main answer. Most users want the conclusion; the curious can expand.' },
      { t: 'h', v: 'Tool steps' },
      { t: 'p', v: 'When the model calls a tool (Part 2), show it as a discrete step in the message: a small chip or row reading "Searched the web" or "Queried orders", with a status (running → done) and optionally the result on expand. This makes the assistant\'s actions legible rather than mysterious.' },
      { t: 'code', caption: 'A tool step rendered as a status chip the user can expand.', v: `function ToolStep({ step }) {
  return (
    <details className="tool-step">
      <summary>
        <ToolIcon name={step.name} />
        <span>{labelFor(step.name)}</span>
        <StatusDot status={step.status} /> {/* running | done | error */}
      </summary>
      <pre>{step.result}</pre>
    </details>
  );
}` },
      { t: 'h', v: 'Citations' },
      { t: 'p', v: 'If the answer draws on sources, render inline citation markers that link to the source, plus a sources list. Citations are the user\'s primary tool for verifying a fallible answer — make them easy to follow, and never fabricate them client-side.' },
      { t: 'note', v: 'Note — order matters in a streaming UI. A tool step often arrives <em>before</em> the final text (the model searches, then answers). Render steps inline in the order they occur, so the timeline reads as a coherent sequence rather than appearing after the fact.' },
      { t: 'practice', v: [{ mode: 'ui', id: 'ai-tool-timeline', label: 'Tool Timeline — render reasoning and tool steps as collapsible rows' }] },
    ],
  },
  {
    slug: 'trust-and-safety-ux', part: 'UX patterns in AI apps', chapter: 'Trust', est: 7,
    title: 'Trust and safety UX', summary: 'Disclaimers, feedback, and copy affordances.',
    blocks: [
      { t: 'p', v: 'Models are confidently wrong sometimes. A responsible AI UI sets expectations and gives users ways to act on bad output. None of this is decoration — it is the difference between a tool people trust appropriately and one that misleads them.' },
      { t: 'h', v: 'Set expectations' },
      { t: 'p', v: 'A small, persistent disclaimer — "AI can make mistakes. Verify important information." — near the input or under each answer calibrates trust. It is not legal boilerplate to hide; it is an honest signal that the output is generated, not authoritative.' },
      { t: 'h', v: 'Make output actionable' },
      { t: 'ul', v: [
        '<strong>Copy</strong> — a one-click copy button on each answer (and code blocks). Use the Clipboard API and confirm with a brief "Copied".',
        '<strong>Feedback</strong> — thumbs up/down lets users flag good and bad answers. Send the signal to your backend; it is gold for evaluation (Part 7).',
        '<strong>Regenerate</strong> — already covered, but it belongs in the trust toolkit too: the fastest recovery from a wrong answer.',
      ] },
      { t: 'code', caption: 'A copy button using the async Clipboard API with a confirmation state.', v: `function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }
  return (
    <button onClick={copy} aria-label="Copy message">
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}` },
      { t: 'warn', v: 'Gotcha — <code>navigator.clipboard.writeText</code> requires a secure context (HTTPS or localhost) and a user gesture. It can reject; wrap it and fall back gracefully rather than assuming it always succeeds.' },
      { t: 'note', v: 'Note — thumbs feedback is most useful when you capture <em>context</em> with it: which message, the conversation id, the model version. A bare thumbs-down with no context tells you nothing about <em>what</em> went wrong.' },
    ],
  },
  {
    slug: 'autoscroll-that-respects-the-user', part: 'UX patterns in AI apps', chapter: 'Scroll & focus', est: 8,
    title: 'Autoscroll that respects user scroll', summary: 'Stick to the bottom — unless the user scrolled up.',
    blocks: [
      { t: 'p', v: 'While an answer streams, the view should follow the new text and stay pinned to the bottom. But the moment the user scrolls <em>up</em> to read something earlier, autoscroll must back off — yanking them back to the bottom on every token is one of the most hated bugs in chat UIs.' },
      { t: 'h', v: 'The "stick to bottom" rule' },
      { t: 'p', v: 'Track whether the user is currently at (or very near) the bottom. Autoscroll on each new token <em>only</em> when they are. If they have scrolled away, stop autoscrolling and instead show a "Jump to latest" affordance they can tap to re-pin.' },
      { t: 'code', caption: 'Only autoscroll when the user is already near the bottom.', v: `const NEAR_BOTTOM_PX = 80;
const stickRef = useRef(true);

function onScroll(el) {
  const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
  stickRef.current = distance < NEAR_BOTTOM_PX; // user is at the bottom?
}

function onToken() {
  if (!stickRef.current) return;                // they scrolled up — leave them
  scrollContainer.scrollTop = scrollContainer.scrollHeight;
}` },
      { t: 'warn', v: 'Gotcha — distinguish <em>your</em> programmatic scroll from the <em>user\'s</em> scroll. If you naively recompute "near bottom" after your own autoscroll, you can fight yourself. Set the flag from user-initiated scroll events, and treat programmatic scrolls as not changing intent.' },
      { t: 'note', v: 'Note — when streaming finishes, do not force a final jump to the bottom if the user has scrolled up to read. Respect their position; the "Jump to latest" button is enough.' },
      { t: 'note', v: 'Note — for the actual scroll, prefer setting <code>scrollTop</code> directly (or <code>scrollIntoView</code> on a sentinel element) over smooth-scrolling on every token; smooth animation can never keep up with token cadence and looks choppy.' },
    ],
  },
  {
    slug: 'accessible-streaming', part: 'UX patterns in AI apps', chapter: 'Scroll & focus', est: 8,
    title: 'Accessible streaming', summary: 'aria-live regions and focus management for streamed answers.',
    blocks: [
      { t: 'p', v: 'Streaming text is a particular accessibility challenge: content appears gradually, and screen-reader users need to know an answer is coming and be able to read it without being spammed by every token. Get this right with <code>aria-live</code> and deliberate focus management.' },
      { t: 'h', v: 'aria-live for the streamed answer' },
      { t: 'p', v: 'Wrap the assistant message in an <code>aria-live</code> region so assistive tech announces updates. Use <code>polite</code> (not <code>assertive</code>) so it waits for a pause rather than interrupting — and announce the <em>settled</em> answer, not every token, to avoid a barrage.' },
      { t: 'code', caption: 'A polite live region; announce status changes, not every token.', v: `function AssistantBubble({ message }) {
  return (
    <div aria-live="polite" aria-busy={message.status === 'streaming'}>
      {message.status === 'submitting'
        ? <span className="sr-only">Assistant is generating a response</span>
        : <Markdown text={message.content} />}
    </div>
  );
}` },
      { t: 'p', v: 'The <code>aria-busy</code> attribute signals that the region is still updating; flip it to <code>false</code> when the turn settles. Many screen readers will then read the completed content cleanly.' },
      { t: 'h', v: 'Focus management' },
      { t: 'ul', v: [
        'After sending, keep focus in the composer (or move it predictably) so keyboard users are not stranded.',
        'When a turn completes, do not steal focus to the new message — that can interrupt the user. Announce via the live region instead.',
        'Ensure Stop, Regenerate, Copy and feedback controls are reachable by keyboard and have clear labels.',
      ] },
      { t: 'warn', v: 'Gotcha — <code>aria-live="assertive"</code> on streaming text is hostile: it interrupts the user constantly as tokens arrive. Reserve <code>assertive</code> for genuinely urgent messages (errors), and use <code>polite</code> for normal answers.' },
      { t: 'note', v: 'Note — provide an <code>sr-only</code> ("screen-reader only") status announcement when generation starts and when it ends, so non-sighted users get the same "it is working / it is done" feedback that the typing dots give sighted users.' },
    ],
  },

  // ============== PART 5 — Agentic experiences ==============
  {
    slug: 'multi-turn-orchestration', part: 'Agentic experiences', chapter: 'The agent loop', est: 9,
    title: 'Multi-turn orchestration on the client', summary: 'When one user turn drives several model turns.',
    blocks: [
      { t: 'p', v: 'A plain chat is one user turn → one assistant turn. An <strong>agent</strong> is different: one user request can drive <em>several</em> model turns, because the model calls tools, reads the results, and continues — looping until it has an answer. Orchestrating that loop, and reflecting it in the UI, is what makes an agentic experience.' },
      { t: 'h', v: 'The orchestration loop' },
      { t: 'p', v: 'After each model response, you inspect why it stopped. If it stopped to use a tool (<code>stop_reason: "tool_use"</code>), you run the tool, append the result, and call again. If it stopped naturally (<code>end_turn</code>), the loop ends. The user typed once; the loop ran several iterations underneath.' },
      { t: 'code', caption: 'The agent loop: keep calling while the model wants to use tools.', v: `async function runAgent(messages, tools, maxSteps = 8) {
  for (let step = 0; step < maxSteps; step++) {
    const res = await callModel(messages, tools);
    messages.push({ role: 'assistant', content: res.content });

    if (res.stop_reason !== 'tool_use') return messages; // done

    // Run every tool the model requested this turn.
    const results = await Promise.all(
      toolUses(res.content).map(runTool)
    );
    messages.push({ role: 'user', content: results }); // tool_result blocks
  }
  return messages; // hit the step cap — stop deliberately
}` },
      { t: 'h', v: 'Where the loop runs' },
      { t: 'p', v: 'The loop usually lives on the <strong>BFF</strong> (tools need server access and secrets), and the BFF streams a richer event stream down — not just text tokens, but "tool started", "tool finished", "thinking", "final text". The client renders those events as a timeline. The frontend\'s job is to make a multi-step process feel like one coherent answer.' },
      { t: 'warn', v: 'Gotcha — always cap the loop (<code>maxSteps</code>). A model that keeps deciding to call tools can loop indefinitely, burning tokens and time. A hard ceiling turns a runaway into a graceful "I could not complete this" rather than an infinite spend.' },
      { t: 'note', v: 'Note — the official SDKs offer a "tool runner" that drives this loop for you on the server. Reach for the manual loop when you need fine-grained control: per-step logging, human-in-the-loop approval (next lessons), or conditional execution.' },
    ],
  },
  {
    slug: 'tool-call-loops-and-the-timeline', part: 'Agentic experiences', chapter: 'The agent loop', est: 9,
    title: 'Tool-call loops and the agent timeline', summary: 'Render call → running → result as a live sequence.',
    blocks: [
      { t: 'p', v: 'An agent\'s value is partly in <em>showing its work</em>. The <strong>agent timeline</strong> renders each step — every tool call, its running state, and its result — in order, as it happens. Done well, the user watches the agent reason and act rather than staring at a spinner for thirty seconds.' },
      { t: 'h', v: 'Modelling timeline steps' },
      { t: 'p', v: 'Extend your message model with a list of steps. Each step has a kind (<code>thinking</code> | <code>tool</code> | <code>text</code>), a status (<code>running</code> | <code>done</code> | <code>error</code>), and a payload. Steps are appended as events arrive and updated in place as they progress.' },
      { t: 'code', caption: 'A tool step transitions call → running → result, in place.', v: `// Append on tool_use, then update the same step by id on tool_result:
function onAgentEvent(event) {
  setSteps((prev) => {
    if (event.type === 'tool_use') {
      return [...prev, {
        id: event.id, kind: 'tool', name: event.name,
        input: event.input, status: 'running', result: null,
      }];
    }
    if (event.type === 'tool_result') {
      return prev.map((s) =>
        s.id === event.tool_use_id
          ? { ...s, status: event.is_error ? 'error' : 'done', result: event.content }
          : s
      );
    }
    return prev;
  });
}` },
      { t: 'h', v: 'Reading order' },
      { t: 'p', v: 'Render steps in occurrence order: a "Searching…" row appears with a spinner, flips to a checkmark with the result when the tool returns, and the final text streams in below. The timeline becomes a legible narrative of what the agent did.' },
      { t: 'warn', v: 'Gotcha — match results to calls by id. In a single turn the model can fire several tools in parallel; their results come back possibly out of order. Without the <code>tool_use_id</code> match (Part 2), you will update the wrong step.' },
      { t: 'note', v: 'Note — keep finished steps collapsed by default once the agent moves on, with the final answer prominent. The timeline is for verification and trust, not for forcing the user to read every intermediate detail.' },
      { t: 'practice', v: [{ mode: 'ui', id: 'ai-tool-timeline', label: 'Tool Timeline — render call → running → result steps live' }] },
    ],
  },
  {
    slug: 'human-in-the-loop-approval', part: 'Agentic experiences', chapter: 'Control', est: 9,
    title: 'Approval gates: human-in-the-loop', summary: 'Pause before risky tools and require confirmation.',
    blocks: [
      { t: 'p', v: 'Some tools are dangerous: sending an email, deleting a record, spending money, pushing code. For these, the agent should <strong>pause and ask</strong> before acting. A human-in-the-loop approval gate puts the user in control of irreversible actions while letting the agent handle everything reversible on its own.' },
      { t: 'h', v: 'Classify tools by risk' },
      { t: 'p', v: 'Mark each tool as auto-run or requires-approval. Read-only tools (search, fetch, query) auto-run. Write/destructive/external-effect tools (send, delete, pay) require explicit confirmation. The classification lives in your orchestration layer; the gate surfaces in the UI.' },
      { t: 'code', caption: 'Pause the agent loop when a risky tool is requested; wait for the user.', v: `const REQUIRES_APPROVAL = new Set(['send_email', 'delete_record', 'make_payment']);

async function maybeRunTool(toolUse, askUser) {
  if (REQUIRES_APPROVAL.has(toolUse.name)) {
    const decision = await askUser(toolUse); // renders an approval card, awaits click
    if (decision === 'deny') {
      return { tool_use_id: toolUse.id, is_error: true,
               content: 'User declined this action.' };
    }
  }
  return runTool(toolUse);
}` },
      { t: 'h', v: 'The approval UI' },
      { t: 'p', v: 'Render an approval card in the timeline: what the agent wants to do, with what arguments, and Approve / Deny buttons. The agent loop is genuinely paused — your <code>askUser</code> promise does not resolve until the user clicks. On deny, feed a <code>tool_result</code> with an error/explanation back to the model so it can choose another path.' },
      { t: 'warn', v: 'Gotcha — the deny path must return a real <code>tool_result</code> (marked as an error or carrying the decline message), not nothing. The model needs a result for its <code>tool_use</code> request, or the next call is malformed. "User said no" is a perfectly good result to hand back.' },
      { t: 'note', v: 'Note — show the exact arguments in the approval card. "Send an email" is not enough; "Send an email to <code>boss@co.com</code> with subject \'Resignation\'" lets the user actually judge whether to approve.' },
      { t: 'practice', v: [{ mode: 'ui', id: 'ai-approval-flow', label: 'Approval Flow — gate a risky tool behind an Approve/Deny card' }] },
    ],
  },
  {
    slug: 'long-running-tasks', part: 'Agentic experiences', chapter: 'Control', est: 8,
    title: 'Long-running tasks', summary: 'Progress, interrupt, and resume for minutes-long agents.',
    blocks: [
      { t: 'p', v: 'Some agent tasks run for minutes, not seconds — a research sweep, a multi-file refactor, an overnight job. A single open <code>fetch</code> is the wrong model for these: connections drop, tabs close, users wander off. Long-running tasks need their own UX: progress, interruption, and resumption.' },
      { t: 'h', v: 'Decouple the task from the connection' },
      { t: 'p', v: 'Instead of holding one long stream, the BFF runs the task as a server-side job and the client subscribes to its events. If the connection drops, the job keeps going; the client reconnects and catches up. The task\'s identity is a job id, not an open socket.' },
      { t: 'ul', v: [
        '<strong>Progress</strong> — the agent emits interim updates ("step 3 of ~8: analysing results"); render them so the user knows it is alive and roughly how far along it is.',
        '<strong>Interrupt</strong> — a Stop that signals the <em>server</em> to halt the job (not just close the client stream), so you actually stop the work and the billing.',
        '<strong>Resume</strong> — on reconnect, fetch the events emitted while disconnected, then tail the live stream. Dedupe by event id so you do not double-render.',
      ] },
      { t: 'code', caption: 'Reconnect by fetching missed events, then tailing live — dedupe by id.', v: `async function reconnect(jobId, onEvent) {
  const seen = new Set();
  // 1. Catch up on everything that happened while we were away.
  const history = await fetch('/api/jobs/' + jobId + '/events').then((r) => r.json());
  for (const ev of history) { seen.add(ev.id); onEvent(ev); }

  // 2. Tail the live stream, skipping anything already seen.
  const live = await fetch('/api/jobs/' + jobId + '/stream');
  for await (const ev of parseEvents(live)) {
    if (seen.has(ev.id)) continue;
    seen.add(ev.id);
    onEvent(ev);
  }
}` },
      { t: 'warn', v: 'Gotcha — interrupting only the client stream does not stop the server job. The agent keeps working (and billing). A real Stop must send an interrupt signal the server acts on; closing the browser tab should not silently leave a job running forever.' },
      { t: 'note', v: 'Note — server-sent events have no built-in replay. The catch-up-then-tail pattern above is the standard way to make a long-running agent survive dropped connections without losing or duplicating events.' },
    ],
  },

  // ============== PART 6 — Multimodal inputs ==============
  {
    slug: 'attachment-architecture', part: 'Multimodal inputs', chapter: 'Modelling inputs', est: 8,
    title: 'Attachment architecture', summary: 'A content model for text plus files, images, and audio.',
    blocks: [
      { t: 'p', v: 'Once an app accepts more than text, a message\'s <code>content</code> stops being a string and becomes a <strong>list of typed blocks</strong>. Designing that content model up front — before you bolt on image upload — keeps the rest of the app sane.' },
      { t: 'h', v: 'Content as an array of blocks' },
      { t: 'p', v: 'The Claude Messages API already models content this way: a message\'s <code>content</code> can be an array mixing <code>text</code>, <code>image</code>, and other block types. Your client should mirror it. A user turn might be "[image] What is this?" — an image block followed by a text block.' },
      { t: 'code', caption: 'A multimodal user message: an image block plus a text block.', v: `{
  role: 'user',
  content: [
    {
      type: 'image',
      source: { type: 'base64', media_type: 'image/png', data: '<base64>' },
    },
    { type: 'text', text: 'What is in this image?' },
  ],
}` },
      { t: 'h', v: 'A staging area for pending attachments' },
      { t: 'p', v: 'Before send, attachments live in a composer "draft" — a list of pending items the user can preview and remove. On send, you convert them into content blocks and prepend them to the text. Model the draft separately from the committed message so the user can edit it freely.' },
      { t: 'code', caption: 'A pending attachment in the composer draft, before it becomes a content block.', v: `// Composer state, not yet sent:
{
  attachments: [
    { id: 'a1', kind: 'image', name: 'diagram.png', previewUrl: 'blob:...', dataUrl: '...' },
  ],
  text: 'Explain this diagram',
}` },
      { t: 'warn', v: 'Gotcha — providers differ on what they accept and how big. Images have size and resolution limits; not every model takes audio directly (you often transcribe first — next lessons). Validate type and size client-side before you let the user attach, and certainly before you send.' },
      { t: 'note', v: 'Note — design the block model to be open. Today it is text + image; tomorrow it is documents, audio transcripts, tool results. An array of <code>{ type, ... }</code> blocks absorbs new kinds without reshaping every message.' },
    ],
  },
  {
    slug: 'image-input', part: 'Multimodal inputs', chapter: 'Images', est: 9,
    title: 'Image input', summary: 'Paste, drag, and upload with data-URL previews.',
    blocks: [
      { t: 'p', v: 'Image input has three entry points users expect: <strong>paste</strong> (Cmd/Ctrl-V a screenshot), <strong>drag and drop</strong>, and a <strong>file picker</strong>. All three end in the same place — a <code>File</code> object you preview and eventually encode for the API.' },
      { t: 'h', v: 'Capturing from paste and drop' },
      { t: 'code', caption: 'Paste and drop both yield File objects from the event.', v: `function onPaste(e) {
  const files = [...e.clipboardData.items]
    .filter((item) => item.type.startsWith('image/'))
    .map((item) => item.getAsFile());
  addAttachments(files);
}

function onDrop(e) {
  e.preventDefault();
  const files = [...e.dataTransfer.files].filter((f) => f.type.startsWith('image/'));
  addAttachments(files);
}` },
      { t: 'h', v: 'Previewing without re-reading the file' },
      { t: 'p', v: 'For an instant preview, <code>URL.createObjectURL(file)</code> gives you a <code>blob:</code> URL you can drop straight into an <code>&lt;img&gt;</code>. It is cheap and synchronous. Revoke it with <code>URL.revokeObjectURL</code> when the preview is removed, to avoid leaking memory.' },
      { t: 'h', v: 'Encoding for the API' },
      { t: 'p', v: 'To send an image you need its bytes as base64 (for the inline <code>base64</code> source shape). Read the file with <code>FileReader</code> as a data URL, then strip the <code>data:...;base64,</code> prefix to get the raw base64 the API expects.' },
      { t: 'code', caption: 'Read a File to base64 for the image content block.', v: `function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;            // "data:image/png;base64,AAAA..."
      resolve(dataUrl.split(',')[1]);            // strip the prefix → raw base64
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}` },
      { t: 'warn', v: 'Gotcha — base64 inflates payload size by ~33%. Large images can blow past request limits or be needlessly slow. Downscale big images client-side (draw to a <code>&lt;canvas&gt;</code> at a capped dimension, re-export) before encoding, unless full resolution genuinely matters.' },
      { t: 'note', v: 'Note — use the cheap <code>blob:</code> URL for the on-screen preview and the base64 encoding only when you actually send. Encoding every pasted image immediately wastes work on images the user removes before sending.' },
    ],
  },
  {
    slug: 'audio-input', part: 'Multimodal inputs', chapter: 'Audio', est: 8,
    title: 'Audio input', summary: 'Recording and the transcription UX.',
    blocks: [
      { t: 'p', v: 'Voice input means capturing audio in the browser and usually <strong>transcribing</strong> it to text before sending — most chat models take text, not raw audio. The capture side uses <code>MediaRecorder</code>; the transcription goes through your BFF to a speech-to-text service.' },
      { t: 'h', v: 'Recording with MediaRecorder' },
      { t: 'code', caption: 'Request the mic, record, and collect chunks into a Blob.', v: `let recorder, chunks = [];

async function startRecording() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  recorder = new MediaRecorder(stream);
  chunks = [];
  recorder.ondataavailable = (e) => chunks.push(e.data);
  recorder.start();
}

function stopRecording() {
  return new Promise((resolve) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: 'audio/webm' }));
    recorder.stop();
    recorder.stream.getTracks().forEach((t) => t.stop()); // release the mic
  });
}` },
      { t: 'h', v: 'The transcription UX' },
      { t: 'p', v: 'Recording is a multi-step interaction; reflect each step. Show a clear recording indicator (a pulsing dot, elapsed time), then a "transcribing…" state while the audio is processed, then drop the resulting text into the composer where the user can edit it before sending. Editing-before-send matters: transcription is itself fallible.' },
      { t: 'ul', v: [
        '<strong>Permission</strong> — <code>getUserMedia</code> prompts for mic access; handle denial gracefully with a clear message, not a silent failure.',
        '<strong>Recording</strong> — visible indicator and a Stop control; long recordings need a visible timer.',
        '<strong>Transcribing</strong> — a pending state while the BFF returns text.',
        '<strong>Review</strong> — put the text in the editable composer, not straight into a sent message.',
      ] },
      { t: 'warn', v: 'Gotcha — <code>getUserMedia</code> requires a secure context and a user gesture, and the user can deny or revoke permission at any time. Always release the mic tracks (<code>track.stop()</code>) when done, or the browser shows a persistent "recording" indicator and the mic stays hot.' },
      { t: 'note', v: 'Note — keep transcription on the BFF, like every other provider call. The browser records the audio and uploads it to <em>your</em> server; your server calls the speech-to-text API with the key and returns text.' },
    ],
  },
  {
    slug: 'context-chips-and-token-accounting', part: 'Multimodal inputs', chapter: 'Context budget', est: 8,
    title: 'Context attachment chips and token accounting', summary: 'Show attached context and budget the context window.',
    blocks: [
      { t: 'p', v: 'As users attach files, images, and pasted context, two things must stay visible: <em>what</em> is attached (so they can remove it) and <em>how much</em> of the context window it consumes (so they do not blow the limit). Context chips and a token meter handle both.' },
      { t: 'h', v: 'Context chips' },
      { t: 'p', v: 'Render each attached item as a removable chip near the composer: a filename, an icon, a size, and an × to detach. This makes the request\'s inputs legible — the user can see they accidentally attached the wrong PDF before sending it to the model.' },
      { t: 'code', caption: 'A row of removable context chips driven by the composer draft.', v: `function ContextChips({ attachments, onRemove }) {
  return (
    <div className="chips">
      {attachments.map((a) => (
        <span className="chip" key={a.id}>
          <FileIcon kind={a.kind} />
          {a.name}
          <button onClick={() => onRemove(a.id)} aria-label={'Remove ' + a.name}>×</button>
        </span>
      ))}
    </div>
  );
}` },
      { t: 'h', v: 'Token accounting' },
      { t: 'p', v: 'Every model has a finite <strong>context window</strong> — a token budget shared across the system prompt, the whole conversation history, and the attachments. Track an estimate of how many tokens the current request will use, and warn before it exceeds the window. The conversation grows every turn, so this budget shrinks as the chat goes on.' },
      { t: 'warn', v: 'Gotcha — do not estimate tokens with a character or word count; tokenization is not 1:1 with characters, and is wildly off for code, non-English text, and images. For accuracy, call a token-counting endpoint on your BFF; for a rough client gauge, use a conservative ratio and treat it as an upper-bound warning only.' },
      { t: 'note', v: 'Note — when the budget is exceeded you have choices: warn the user, drop the oldest turns, or summarise older history into a compact form. Surface the situation rather than silently truncating, which is the worst option — the user loses context without knowing why the answers got worse.' },
      { t: 'note', v: 'Note — images and audio consume the budget too, often substantially. A token meter that only counts text will under-report badly in a multimodal conversation.' },
    ],
  },

  // ============== PART 7 — Complex AI app architecture ==============
  {
    slug: 'provider-agnostic-pipeline', part: 'Complex AI app architecture', chapter: 'Orchestration layer', est: 10,
    title: 'A provider-agnostic message pipeline', summary: 'Normalise providers behind one internal event stream.',
    blocks: [
      { t: 'p', v: 'Providers differ in wire format — field names, event types, the shape of tool calls. Hard-coding one provider\'s shape throughout your app makes switching (or supporting several) painful. The fix is a <strong>provider-agnostic pipeline</strong>: an internal, normalised event model that your UI consumes, with thin adapters that translate each provider into it.' },
      { t: 'h', v: 'Define your own internal events' },
      { t: 'p', v: 'Decide on a small vocabulary of normalised events your frontend understands — independent of any provider. Everything upstream translates <em>into</em> these; everything downstream renders <em>from</em> them.' },
      { t: 'code', caption: 'A normalised internal event stream the UI consumes.', v: `// Your internal event shapes — provider-independent:
// { type: 'text.delta',   text }
// { type: 'tool.start',   id, name, input }
// { type: 'tool.result',  id, output, isError }
// { type: 'message.done',  stopReason }
// { type: 'error',         message, retryable }` },
      { t: 'h', v: 'Adapters per provider' },
      { t: 'p', v: 'Each provider gets an adapter that consumes its native stream and emits your internal events. The Claude adapter maps <code>content_block_delta</code> → <code>text.delta</code> and <code>tool_use</code> → <code>tool.start</code>; an OpenAI adapter maps <code>choices[0].delta.content</code> → <code>text.delta</code> and <code>tool_calls</code> → <code>tool.start</code>. The UI never knows which ran.' },
      { t: 'code', caption: 'A Claude adapter normalising provider SSE into internal events.', v: `function* claudeAdapter(events) {
  for (const e of events) {
    if (e.type === 'content_block_delta' && e.delta.type === 'text_delta') {
      yield { type: 'text.delta', text: e.delta.text };
    } else if (e.type === 'content_block_start' && e.content_block.type === 'tool_use') {
      yield { type: 'tool.start', id: e.content_block.id,
              name: e.content_block.name, input: e.content_block.input };
    } else if (e.type === 'message_stop') {
      yield { type: 'message.done', stopReason: 'end_turn' };
    }
  }
}` },
      { t: 'warn', v: 'Gotcha — keep the adapter as the <em>only</em> place provider-specific knowledge lives. The moment a <code>content_block_delta</code> string leaks into a component, you have coupled your UI to one provider and lost the abstraction.' },
      { t: 'note', v: 'Note — this is the backend-for-frontend earning its keep. The adapter lives on the BFF, alongside the key; the browser receives only your clean internal event stream, never the raw provider format.' },
    ],
  },
  {
    slug: 'reusable-chat-component-system', part: 'Complex AI app architecture', chapter: 'Component system', est: 9,
    title: 'A reusable chat component system', summary: 'MessageList, Message, Composer, ToolCall, Artifact.',
    blocks: [
      { t: 'p', v: 'Once you build more than one AI surface, you want a <strong>component system</strong> rather than a one-off chat screen. A small, well-factored set of components composes into chat, agent, and assistant UIs alike. Design them around the message/event model from earlier parts.' },
      { t: 'h', v: 'The core components' },
      { t: 'ul', v: [
        '<strong>MessageList</strong> — owns scroll behaviour (autoscroll + respect-user-scroll) and renders messages in order. Virtualise it for long histories.',
        '<strong>Message</strong> — renders one turn: routes by role and by content-block type to the right sub-renderer (text, tool call, artifact).',
        '<strong>Composer</strong> — the input: text area, attachments, send/stop, keyboard handling. Owns the draft state.',
        '<strong>ToolCall</strong> — the timeline step from Part 5: name, status, expandable result.',
        '<strong>Artifact</strong> — a rendered output (a chart, a rendered doc, generated HTML — see the sandboxing lesson).',
      ] },
      { t: 'code', caption: 'Message routes by content-block type to a focused sub-renderer.', v: `function Message({ message }) {
  return (
    <article data-role={message.role}>
      {message.blocks.map((block) => {
        switch (block.type) {
          case 'text':     return <MarkdownBlock key={block.id} text={block.text} />;
          case 'tool':     return <ToolCall key={block.id} step={block} />;
          case 'artifact': return <Artifact key={block.id} artifact={block} />;
          default:         return null;
        }
      })}
    </article>
  );
}` },
      { t: 'h', v: 'Keep components dumb; lift the orchestration' },
      { t: 'p', v: 'These components should be presentational — they render props and emit callbacks. The orchestration (the agent loop, the streaming buffer, the lifecycle state machine) lives in a hook or controller above them. That separation lets you reuse the same <code>MessageList</code> in a chat, an agent, and a sidebar assistant without copy-pasting logic.' },
      { t: 'note', v: 'Note — design <code>Message</code> to dispatch on block <em>type</em>, not on a giant conditional. New output kinds (a new artifact type, a new tool renderer) become a new case, not a rewrite — the same open-ended principle as the content-block model in Part 6.' },
      { t: 'practice', v: [{ mode: 'ui', id: 'ai-chat-thread', label: 'Chat Thread — compose MessageList, Message, and Composer' }] },
    ],
  },
  {
    slug: 'artifact-sandboxing', part: 'Complex AI app architecture', chapter: 'Rendering model output', est: 10,
    title: 'Artifacts and sandboxing untrusted output', summary: 'Render model-generated HTML/JS without trusting it.',
    blocks: [
      { t: 'p', v: 'A powerful feature: let the model produce an <strong>artifact</strong> — a chart, a small app, a rendered document — and show it live. But model-generated HTML and JavaScript is <em>untrusted code</em>. Rendering it carelessly is a textbook XSS hole: a generated <code>&lt;script&gt;</code> or <code>onerror</code> handler runs in your origin, with access to your cookies and tokens.' },
      { t: 'warn', v: 'Gotcha — never inject model output into the page with <code>innerHTML</code> / <code>dangerouslySetInnerHTML</code>. That executes any script the model emitted, in your origin. This is the single most dangerous mistake in artifact rendering.' },
      { t: 'h', v: 'Sandbox in an iframe' },
      { t: 'p', v: 'Render untrusted HTML/JS inside a <strong>sandboxed iframe</strong>. The <code>sandbox</code> attribute strips capabilities by default; you opt back in to only what is needed. Crucially, do <em>not</em> grant <code>allow-same-origin</code> alongside <code>allow-scripts</code> for untrusted content — together they let the frame reach back into your origin and defeat the sandbox.' },
      { t: 'code', caption: 'A sandboxed iframe: scripts may run, but the frame is isolated from your origin.', v: `function Artifact({ artifact }) {
  return (
    <iframe
      title="Generated artifact"
      // scripts allowed, but NOT allow-same-origin → isolated origin
      sandbox="allow-scripts"
      srcDoc={artifact.html}            // model output, contained inside the frame
      style={{ width: '100%', border: 0 }}
    />
  );
}` },
      { t: 'p', v: 'With <code>srcDoc</code> the HTML runs in a null origin, so even if the model wrote malicious script, it cannot read your cookies, your <code>localStorage</code>, or make authenticated requests as your user. Communicate with it only through <code>postMessage</code> with strict origin checks.' },
      { t: 'h', v: 'Defence in depth' },
      { t: 'ul', v: [
        '<strong>Sandboxed iframe</strong> — the primary boundary, as above.',
        '<strong>Content Security Policy</strong> — set a strict CSP on the frame so even allowed scripts cannot exfiltrate to arbitrary hosts.',
        '<strong>Sanitise</strong> — if you must render model HTML <em>inline</em> (not in an iframe), run it through a vetted sanitiser (e.g. DOMPurify) first. The iframe is still safer.',
      ] },
      { t: 'note', v: 'Note — treat the artifact frame as hostile by default and grant the minimum. Adding <code>allow-same-origin</code> "to make something work" usually means you have just punched a hole through the sandbox. If the frame needs to talk to your app, use <code>postMessage</code>, not shared origin.' },
    ],
  },
  {
    slug: 'streaming-markdown-pipeline', part: 'Complex AI app architecture', chapter: 'Rendering model output', est: 9,
    title: 'Streaming-Markdown and code highlighting', summary: 'Render Markdown safely as it streams, without flicker.',
    blocks: [
      { t: 'p', v: 'Model output is usually Markdown — headings, lists, bold, and fenced code blocks. Rendering it <em>as it streams</em> brings two challenges: the Markdown is constantly <em>incomplete</em> (a code fence may be half-open), and re-parsing the whole thing on every token is wasteful. And, as always, the source is untrusted.' },
      { t: 'h', v: 'Parsing incomplete Markdown' },
      { t: 'p', v: 'Mid-stream you frequently hold malformed Markdown: an opened <code>```</code> fence with no close, a half-written link. A good streaming renderer tolerates this — it renders what it can and treats the dangling syntax gracefully (e.g. an unclosed fence renders as a code block in progress) rather than flickering between interpretations on each token.' },
      { t: 'code', caption: 'Parse the accumulated content to safe HTML on each flush; memoize to avoid rework.', v: `function StreamingMarkdown({ content }) {
  // content grows as tokens arrive; re-parse only when it changes.
  const html = useMemo(() => {
    const rawHtml = markdownToHtml(content); // your Markdown parser
    return sanitize(rawHtml);                // strip scripts/handlers — untrusted!
  }, [content]);
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}` },
      { t: 'warn', v: 'Gotcha — Markdown output is untrusted. Markdown allows raw HTML, so a model can emit <code>&lt;img onerror=...&gt;</code> or a <code>&lt;script&gt;</code> through the Markdown. Always sanitise the parser\'s HTML output before inserting it. "It is just Markdown" is not a safety guarantee.' },
      { t: 'h', v: 'Code highlighting' },
      { t: 'p', v: 'Fenced code blocks want syntax highlighting and a copy button. Highlighting is comparatively expensive, so do not re-highlight the whole document on every token. Highlight a code block only once it is <em>complete</em> (the closing fence arrived), and show the streaming-in code as plain monospace until then.' },
      { t: 'note', v: 'Note — memoize the parse. Wrap the Markdown-to-HTML step so it only re-runs when the accumulated content actually changes, and pair it with the buffer-and-flush cadence from Part 3 so you parse a few times per second, not per token. The two optimisations compound.' },
      { t: 'practice', v: [{ mode: 'ui', id: 'ai-markdown-stream', label: 'Markdown Stream — render streaming Markdown safely with highlighted code' }] },
    ],
  },
  {
    slug: 'caching-dedup-coalescing', part: 'Complex AI app architecture', chapter: 'Efficiency', est: 8,
    title: 'Caching, dedup, and request coalescing', summary: 'Avoid paying for the same model call twice.',
    blocks: [
      { t: 'p', v: 'Model calls are slow and metered, so not repeating work is a real feature. Three related techniques: <strong>caching</strong> identical requests, <strong>deduplicating</strong> concurrent identical requests, and <strong>coalescing</strong> rapid-fire triggers into one call.' },
      { t: 'h', v: 'Dedup in-flight requests' },
      { t: 'p', v: 'If two parts of the UI request the same thing at once (or the user double-clicks send), do not fire two calls. Key in-flight requests by their inputs and return the same promise to every caller until it settles.' },
      { t: 'code', caption: 'Coalesce concurrent identical requests into one shared promise.', v: `const inflight = new Map();

function dedupedCall(key, makeRequest) {
  if (inflight.has(key)) return inflight.get(key); // reuse the in-flight call
  const promise = makeRequest().finally(() => inflight.delete(key));
  inflight.set(key, promise);
  return promise;
}` },
      { t: 'h', v: 'Cache settled results' },
      { t: 'p', v: 'For deterministic-enough, repeatable requests (a classification of a fixed input, a summary of an unchanged document), cache the result keyed by input. A short-lived in-memory cache on the client avoids re-asking within a session; a server cache shares results across users. Be honest about staleness — model output is not perfectly reproducible, so cache where the input truly determines the output.' },
      { t: 'h', v: 'Coalesce rapid triggers' },
      { t: 'p', v: 'For things like "explain as the user types", debounce so you fire one request after the user pauses, not one per keystroke. This is the same debounce you use for search — but here each saved call is real money and latency, so it matters more.' },
      { t: 'warn', v: 'Gotcha — providers also offer their own <em>prompt caching</em> (caching a large stable prefix server-side). That is a different layer from your client cache and they compose: prompt caching makes each call cheaper; your dedup/coalescing makes <em>fewer</em> calls. Use both, but do not confuse them.' },
      { t: 'note', v: 'Note — never dedup or cache a <em>streaming chat turn</em> the way you would a one-shot classification. Each conversational turn depends on the full evolving history and the user expects a fresh generation. Caching is for stable, repeatable inputs, not the live conversation.' },
    ],
  },
  {
    slug: 'observability-and-evals', part: 'Complex AI app architecture', chapter: 'Efficiency', est: 9,
    title: 'Client observability and evals', summary: 'Measure latency, failures, and answer quality.',
    blocks: [
      { t: 'p', v: 'You cannot improve what you do not measure, and AI UIs have failure modes ordinary apps do not: slow first tokens, mid-stream errors, refusals, and simply <em>wrong</em> answers. Closing the loop means instrumenting both the <strong>mechanics</strong> (did it work, how fast) and the <strong>quality</strong> (was it good).' },
      { t: 'h', v: 'Mechanical metrics worth capturing' },
      { t: 'ul', v: [
        '<strong>Time to first token</strong> — the perceived-latency metric. Track its distribution, not just the average; the tail is what users feel.',
        '<strong>Total stream duration</strong> and <strong>tokens streamed</strong> — for cost and capacity.',
        '<strong>Outcome</strong> — completed, aborted by user, errored, refused. The lifecycle states from Part 3 are exactly your telemetry buckets.',
        '<strong>Retries</strong> — how often you hit 429/5xx; a spike signals provider trouble or your own rate misconfiguration.',
      ] },
      { t: 'code', caption: 'Instrument the lifecycle: record first-token time and the final outcome.', v: `function instrumentTurn(turnId) {
  const sentAt = performance.now();
  let firstTokenAt = null;
  return {
    onFirstToken() { firstTokenAt = performance.now(); },
    onSettle(outcome) {
      report('ai_turn', {
        turnId, outcome,                                   // done|aborted|error|refusal
        ttft: firstTokenAt && firstTokenAt - sentAt,       // time to first token
        total: performance.now() - sentAt,
      });
    },
  };
}` },
      { t: 'h', v: 'Evals: measuring quality' },
      { t: 'p', v: '<strong>Evals</strong> are how you measure whether answers are <em>good</em>, systematically. The frontend feeds the pipeline: thumbs feedback (Part 4), copy/regenerate signals, and explicit "report" actions become labelled data. A regenerate is a weak negative; a copy is a weak positive; an explicit thumbs-down is a strong one. Funnel these to your eval system so you can compare prompt and model versions on real usage.' },
      { t: 'warn', v: 'Gotcha — never log full conversation content to a third-party analytics tool without consent and scrubbing. Conversations contain user data. Log metrics and coarse outcomes freely; log content only into systems you control, with the same care you would give any PII.' },
      { t: 'note', v: 'Note — tie every metric and feedback signal to the <em>model and prompt version</em> that produced it. Without that, you cannot tell whether last week\'s prompt change helped or hurt — and shipping prompt changes blind is how AI products silently regress.' },
    ],
  },
];

export const aiLessonBySlug = (slug) => aiLessons.find((l) => l.slug === slug) || null;
export const authoredAiLessons = aiLessons.filter((l) => Array.isArray(l.blocks) && l.blocks.length);
export const aiLessonCount = aiLessons.length;
export const authoredAiLessonCount = authoredAiLessons.length;
export const isAiLessonAuthored = (l) => !!(l && Array.isArray(l.blocks) && l.blocks.length);

// parts → chapters → lessons (preserves source order)
export const aiTutorialParts = (() => {
  const parts = [];
  for (const l of aiLessons) {
    let part = parts.find((p) => p.part === l.part);
    if (!part) { part = { part: l.part, chapters: [] }; parts.push(part); }
    let chap = part.chapters.find((c) => c.chapter === l.chapter);
    if (!chap) { chap = { chapter: l.chapter, lessons: [] }; part.chapters.push(chap); }
    chap.lessons.push(l);
  }
  return parts;
})();

// prev/next across AUTHORED lessons only (so the pager never lands on a stub)
export function adjacentAiLessons(slug) {
  const i = authoredAiLessons.findIndex((l) => l.slug === slug);
  if (i === -1) return { prev: null, next: null };
  return {
    prev: i > 0 ? authoredAiLessons[i - 1] : null,
    next: i < authoredAiLessons.length - 1 ? authoredAiLessons[i + 1] : null,
  };
}
