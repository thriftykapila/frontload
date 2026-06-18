// AI Frontend Engineer interview QUESTIONS (not lessons). Each question is its
// own indexable page. Content is original — written in our own words and
// cross-checked against the documented behaviour of the browser streaming APIs
// and the Anthropic Claude Messages API; no prose or code is reproduced from any
// source.
//
// Block vocab (a subset of the React question schema — no demo/diagram here):
//   { t:'p'|'h'|'ul'|'ol'|'note'|'warn', v }   prose ('p' may contain authored inline HTML; escape bare < as &lt;)
//   { t:'code', v, caption? }                   static, highlighted JS (never executable here)
//   { t:'practice', v:[{mode,id,label}] }        links into real practice drills

export const AI_THEMES = [
  { id: 'apis', title: 'LLM APIs & Streaming', blurb: 'Talking to models from the browser: streaming, tool calls, structured output, cancellation.' },
  { id: 'state', title: 'State & Data Flow', blurb: 'Conversation models, streaming token state, request lifecycle, persistence.' },
  { id: 'ux', title: 'AI UX Patterns', blurb: 'Perceived latency, stop/regenerate, accessibility of streaming, trust & safety.' },
  { id: 'agentic', title: 'Agentic & Tools', blurb: 'Multi-turn orchestration, tool-call loops, approval/human-in-the-loop.' },
  { id: 'arch', title: 'Architecture & Multimodal', blurb: 'Pipelines, reusable components, artifact sandboxing, multimodal inputs.' },
];

// ---- The 18 questions ------------------------------------------------------
// Every question is authored (carries a `blocks` array). The export helpers
// below still filter on `blocks` so a future stub renders correctly.

export const aiQuestions = [
  // ===== Theme 1 — LLM APIs & Streaming =====
  {
    slug: 'consume-streaming-llm-response', theme: 'apis', num: 1, est: 11,
    title: 'Consuming a streaming LLM response in the browser',
    tagline: 'SSE vs fetch + ReadableStream — and why the choice is rarely yours.',
    tags: ['Streaming', 'fetch', 'SSE'],
    blocks: [
      { t: 'p', v: 'Model responses arrive token by token, so you want to render them as they land rather than wait for the whole completion. There are two transports the browser gives you: the dedicated <code>EventSource</code> API (Server-Sent Events) and a plain <code>fetch</code> whose <code>response.body</code> you read as a <code>ReadableStream</code>. They look similar — both deliver a stream of <code>text/event-stream</code> events — but only one of them works for a real chat request.' },
      { t: 'h', v: 'Why EventSource usually loses' },
      { t: 'p', v: '<code>EventSource</code> is the more ergonomic API — automatic reconnection, named events, an <code>onmessage</code> callback — but it is hard-wired to <strong>GET only</strong> and cannot set custom request headers or send a request body. An LLM call is a <code>POST</code> with a JSON body (the messages array, the model, <code>stream: true</code>) and usually an auth header. None of that fits through <code>EventSource</code>. So unless your backend exposes a contrived GET-with-query-string endpoint, you reach for <code>fetch</code>.' },
      { t: 'h', v: 'The fetch + ReadableStream pattern' },
      { t: 'p', v: 'You <code>POST</code> the request, then read <code>response.body.getReader()</code> chunk by chunk, decode the bytes with a <code>TextDecoder</code>, and parse the SSE frames out of the accumulated text. The model emits a sequence of typed events; for the Claude Messages API the ones you care about are <code>content_block_delta</code> (each carries a <code>delta.text</code> fragment) bracketed by <code>message_start</code> and <code>message_stop</code>.' },
      { t: 'code', caption: 'Read the stream, decode bytes, and pull text deltas out of the SSE frames.', v: `async function streamCompletion(messages, onToken, signal) {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ messages, stream: true }),
    signal,
  });
  if (!res.ok || !res.body) throw new Error('Stream failed: ' + res.status);

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    // SSE frames are separated by a blank line.
    const frames = buffer.split('\\n\\n');
    buffer = frames.pop() ?? ''; // keep the trailing partial frame

    for (const frame of frames) {
      const line = frame.split('\\n').find((l) => l.startsWith('data:'));
      if (!line) continue;
      const evt = JSON.parse(line.slice(5).trim());
      if (evt.type === 'content_block_delta' && evt.delta?.type === 'text_delta') {
        onToken(evt.delta.text);
      }
    }
  }
}` },
      { t: 'note', v: 'Pass <code>{ stream: true }</code> to <code>decoder.decode</code> so a multi-byte UTF-8 character split across two chunks is buffered rather than mangled. Forgetting this is the source of the occasional "🤖 turned into garbage" bug in streamed text.' },
      { t: 'h', v: 'Buffer across chunk boundaries' },
      { t: 'p', v: 'A network chunk has nothing to do with an SSE frame boundary — one <code>read()</code> may hand you half a frame, or three frames plus a sliver of a fourth. The pattern above keeps a <code>buffer</code> string, splits on the blank-line frame delimiter, and <em>puts the last (possibly incomplete) piece back</em> for the next iteration. Parsing each <code>read()</code> in isolation is the most common way streaming UIs drop or corrupt tokens under load.' },
      { t: 'h', v: 'A note on the provider shapes' },
      { t: 'p', v: 'The Claude Messages API streams <code>message_start</code> → repeated <code>content_block_delta</code> (with <code>delta.text</code>) → <code>content_block_stop</code> → <code>message_delta</code> (carries the final <code>stop_reason</code>) → <code>message_stop</code>. The OpenAI Chat Completions stream differs in shape — deltas live at <code>choices[0].delta.content</code> and the stream ends with a literal <code>data: [DONE]</code> sentinel. Keep the SSE-parsing layer generic and normalise to your own <code>onToken</code> callback so the rest of the UI never sees the provider difference.' },
      { t: 'warn', v: 'Do not call <code>res.json()</code> on a streaming response — it waits for the body to finish, which defeats the entire point and reintroduces the full-completion latency you were trying to hide. Read the body as a stream or not at all.' },
      { t: 'practice', v: [{ mode: 'ui', id: 'ai-stream-bubble', label: 'Build a message bubble that renders streamed tokens as they arrive' }] },
    ],
  },
  {
    slug: 'never-ship-api-keys-bff', theme: 'apis', num: 2, est: 9,
    title: 'Why API keys never live in the frontend',
    tagline: 'Anything the browser can read, a user can read — the BFF pattern fixes it.',
    tags: ['Security', 'BFF', 'Auth'],
    blocks: [
      { t: 'p', v: 'A provider API key is a bearer credential: whoever holds it can spend money against your account. The frontend is a fundamentally <strong>untrusted, fully inspectable</strong> environment — every byte you ship is readable in DevTools, the bundle, the network tab, and any extension. Putting a key there is not "a bit risky", it is publishing it.' },
      { t: 'h', v: 'The myths that get keys leaked' },
      { t: 'ul', v: [
        '"It is in an environment variable, not the source." Build-time env vars (anything inlined by Vite/webpack into the client bundle) end up as plain strings in the JavaScript you serve. <code>VITE_</code> / <code>NEXT_PUBLIC_</code> prefixes mean <em>shipped to the browser</em>, by design.',
        '"It is obfuscated/minified." Minification is not encryption. The key is still a literal in the bundle and trivially greppable.',
        '"It is only in memory after login." It travels over the wire to get there, and sits in memory the user controls. A breakpoint or a network capture lifts it.',
      ] },
      { t: 'h', v: 'The fix: a backend-for-frontend (BFF)' },
      { t: 'p', v: 'Put a thin server of your own between the browser and the provider. The browser talks to <em>your</em> endpoint with <em>your</em> session auth (a cookie, a short-lived token tied to the logged-in user). Your server holds the provider key, attaches it server-side, calls the model, and streams the response back. The key never leaves your infrastructure.' },
      { t: 'code', caption: 'The browser → your BFF → the provider. The key is only ever on the server.', v: `// browser: no provider key anywhere, just your own session cookie
await fetch('/api/chat', {
  method: 'POST',
  credentials: 'include',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ messages }),
});

// your server (Node BFF): the secret lives here, read from a server-only env var
app.post('/api/chat', requireSession, async (req, res) => {
  const upstream = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': process.env.ANTHROPIC_API_KEY, // server-only, never bundled
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: 'claude-opus-4-8',
      max_tokens: 1024,
      stream: true,
      messages: req.body.messages,
    }),
  });
  upstream.body.pipeTo(/* stream back to the client */);
});` },
      { t: 'h', v: 'What the BFF buys you beyond secrecy' },
      { t: 'ul', v: [
        '<strong>Rate limiting and quotas per user</strong> — you can cap spend before it reaches the provider, instead of discovering it on the bill.',
        '<strong>Input/output policy</strong> — strip PII, enforce a system prompt the client cannot override, redact tool results.',
        '<strong>Provider portability</strong> — swap Claude for another model behind your stable endpoint without touching the frontend.',
        '<strong>Auditing</strong> — one place to log who asked what, for abuse handling and debugging.',
      ] },
      { t: 'note', v: 'The browser still needs <em>some</em> credential — but it should be a credential scoped to <em>your</em> service and tied to the signed-in user, revocable at any time, never the upstream provider key. If a session token leaks, you rotate one user; if the provider key leaks, you rotate your whole product and eat the fraudulent spend.' },
      { t: 'warn', v: 'A "proxy" that simply forwards the provider key to any caller is not a BFF — it is an open relay for your credit card. The BFF must authenticate the caller and enforce limits, or you have just moved the leak one hop away.' },
    ],
  },
  {
    slug: 'tool-function-calling-end-to-end', theme: 'apis', num: 3, est: 13,
    title: 'Implementing tool / function calling end to end',
    tagline: 'The model asks to run a function; your code runs it and hands back the result.',
    tags: ['Tool use', 'Function calling', 'Agentic'],
    blocks: [
      { t: 'p', v: 'Tool calling lets the model do things it cannot do alone — look up live data, hit your database, call an API — by <em>asking your code</em> to run a function and feeding the result back into the conversation. The model never executes anything; it emits a structured request, you execute, and you return a result. Understanding that loop is the whole feature.' },
      { t: 'h', v: 'Step 1 — declare the tools' },
      { t: 'p', v: 'You send a <code>tools</code> array alongside the messages. Each tool has a name, a description (the model reads this to decide <em>when</em> to call it — be prescriptive about the trigger, not just what it does), and a JSON Schema for its input.' },
      { t: 'code', caption: 'A tool definition is a name, a description, and an input schema.', v: `const tools = [{
  name: 'get_weather',
  description: 'Get the current weather for a city. Call this whenever the user asks about current conditions or temperature.',
  input_schema: {
    type: 'object',
    properties: { city: { type: 'string', description: 'City name, e.g. "Paris"' } },
    required: ['city'],
  },
}];` },
      { t: 'h', v: 'Step 2 — the model requests a call' },
      { t: 'p', v: 'If the model decides it needs the tool, the response comes back with <code>stop_reason: "tool_use"</code> and the assistant turn\'s content contains a <code>tool_use</code> block: a unique <code>id</code>, the tool <code>name</code>, and the <code>input</code> the model chose. It has paused, waiting for you.' },
      { t: 'h', v: 'Step 3 — execute and return a tool_result' },
      { t: 'p', v: 'You run the real function with that input, then continue the conversation by appending the assistant\'s <code>tool_use</code> turn <em>and</em> a user turn containing a <code>tool_result</code> block keyed by the same <code>tool_use_id</code>. The model reads the result and produces its final answer (or asks for another tool).' },
      { t: 'code', caption: 'Detect tool_use, run the function, feed the result back keyed by tool_use_id.', v: `let response = await callModel({ messages, tools });

while (response.stop_reason === 'tool_use') {
  const toolUse = response.content.find((b) => b.type === 'tool_use');
  const result = await runTool(toolUse.name, toolUse.input); // your real function

  messages.push({ role: 'assistant', content: response.content });
  messages.push({
    role: 'user',
    content: [{
      type: 'tool_result',
      tool_use_id: toolUse.id,            // must match the request
      content: JSON.stringify(result),
    }],
  });

  response = await callModel({ messages, tools });
}
// response.stop_reason === 'end_turn' → final text answer` },
      { t: 'h', v: 'Things that bite people' },
      { t: 'ul', v: [
        'The <code>tool_result</code> must echo the exact <code>tool_use_id</code> from the request, or the API rejects the turn. With parallel tool calls you get several <code>tool_use</code> blocks in one turn — return <em>all</em> their results in a single user turn.',
        'Append the full assistant <code>content</code> (the <code>tool_use</code> blocks), not a reconstructed summary — the model needs to see its own request to match it to your result.',
        'Tool execution is <em>your</em> code with real side effects. Validate the <code>input</code> against the schema before acting; the model can hallucinate arguments. Treat destructive tools with an approval gate.',
      ] },
      { t: 'note', v: 'The OpenAI equivalent uses the same loop with different names — <code>tool_calls</code> on the assistant message and a <code>role: "tool"</code> message carrying the result. Keep your loop generic and normalise the shapes at the edge.' },
      { t: 'warn', v: 'When streaming, the tool <code>input</code> arrives as incrementally-streamed JSON fragments — do not try to parse it until the block finishes. Accumulate the fragments and <code>JSON.parse</code> once at the <code>content_block_stop</code> for that block.' },
      { t: 'practice', v: [{ mode: 'ui', id: 'ai-tool-timeline', label: 'Render an agent tool-call timeline with inputs and results' }] },
    ],
  },
  {
    slug: 'cancel-in-flight-generation', theme: 'apis', num: 4, est: 9,
    title: 'Cancelling an in-flight generation',
    tagline: 'AbortController stops the client read; tell the server too, or you keep paying.',
    tags: ['AbortController', 'Cancellation', 'fetch'],
    blocks: [
      { t: 'p', v: 'A "Stop" button has two jobs that people conflate: stop <em>rendering</em> tokens in the UI, and stop <em>generating</em> them on the server. Doing only the first leaves the model running — you stop seeing output but the bill keeps climbing and the server keeps working.' },
      { t: 'h', v: 'Client side: AbortController' },
      { t: 'p', v: 'Create an <code>AbortController</code>, pass its <code>signal</code> into <code>fetch</code>, and call <code>controller.abort()</code> to tear down the request. The in-progress <code>reader.read()</code> rejects with an <code>AbortError</code>, the connection closes, and your stream loop ends.' },
      { t: 'code', caption: 'Wire the signal into fetch; abort to tear down the read loop.', v: `const controller = new AbortController();

async function start(messages) {
  try {
    await streamCompletion(messages, appendToken, controller.signal);
  } catch (err) {
    if (err.name === 'AbortError') return; // user stopped — not an error
    throw err;
  }
}

function stop() {
  controller.abort(); // reader.read() rejects with AbortError; the socket closes
}` },
      { t: 'h', v: 'Why closing the socket is usually enough — but verify' },
      { t: 'p', v: 'For a direct streaming HTTP request, aborting closes the TCP connection, and a well-behaved provider/BFF detects the dropped client and halts generation server-side. But that depends on your server actually propagating the cancellation. If your BFF buffers the upstream response, or holds the provider request open after the browser disconnects, the model keeps running. The client abort is necessary; it is not always sufficient.' },
      { t: 'h', v: 'Server stop: make cancellation explicit when it matters' },
      { t: 'ul', v: [
        'In your BFF, listen for the client request\'s <code>close</code>/<code>abort</code> event and abort the <em>upstream</em> provider request with its own <code>AbortController</code>. Now the browser disconnect propagates all the way to the model.',
        'For agentic flows where the work outlives a single HTTP request (a background job, a queue), a socket close cannot reach it — expose an explicit cancel endpoint keyed by a request/run id and have the worker check a cancellation flag between steps.',
      ] },
      { t: 'note', v: 'Reset state cleanly on abort: mark the in-flight message as cancelled (not errored), re-enable the composer, and keep whatever partial text already streamed. A half-finished assistant bubble that says "[stopped]" is honest; one that silently vanishes is confusing.' },
      { t: 'warn', v: 'Reusing one <code>AbortController</code> across requests is a bug — once aborted, its signal stays aborted, so the next <code>fetch</code> fails instantly. Create a fresh controller per generation.' },
      { t: 'practice', v: [{ mode: 'ui', id: 'ai-stop-regenerate', label: 'Add stop / regenerate controls to a streaming chat' }] },
    ],
  },
  {
    slug: 'retries-backoff-rate-limits', theme: 'apis', num: 5, est: 10,
    title: 'Handling retries, backoff, and 429s in the UI',
    tagline: 'Respect Retry-After, back off exponentially, and never silently spin forever.',
    tags: ['Rate limiting', '429', 'Resilience'],
    blocks: [
      { t: 'p', v: 'LLM endpoints are rate-limited and occasionally overloaded. A <code>429</code> (too many requests) or a <code>529</code>/<code>503</code> (overloaded) is not a bug in your code — it is a transient condition you are expected to retry. The frontend\'s job is to retry <em>politely</em> and to keep the user informed instead of either hammering the server or freezing.' },
      { t: 'h', v: 'Which errors are retryable' },
      { t: 'ul', v: [
        'Retryable: <code>429</code> (rate limit), <code>500</code>/<code>502</code>/<code>503</code> (server error), <code>529</code> (overloaded), and network failures. These may succeed if you wait.',
        'Not retryable: <code>400</code> (malformed request), <code>401</code> (bad auth), <code>403</code> (no permission), <code>404</code>. Retrying these just repeats the same failure — surface them to the user or fix the request.',
      ] },
      { t: 'h', v: 'Honour Retry-After first, then back off' },
      { t: 'p', v: 'A <code>429</code> often carries a <code>Retry-After</code> header telling you exactly how long to wait — use it. When there is no header, fall back to <strong>exponential backoff with jitter</strong>: each attempt waits roughly double the previous delay, plus a random fraction so a thundering herd of clients does not all retry on the same tick.' },
      { t: 'code', caption: 'Respect Retry-After; otherwise exponential backoff with jitter and a cap.', v: `async function withRetry(fn, { max = 4 } = {}) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn();
    } catch (err) {
      const retryable = [429, 500, 502, 503, 529].includes(err.status);
      if (!retryable || attempt >= max) throw err;

      const headerWait = Number(err.headers?.get?.('retry-after')) * 1000;
      const backoff = Math.min(1000 * 2 ** attempt, 16000);
      const jitter = Math.random() * 250;
      const wait = Number.isFinite(headerWait) && headerWait > 0 ? headerWait : backoff + jitter;

      await new Promise((r) => setTimeout(r, wait));
    }
  }
}` },
      { t: 'h', v: 'Make the wait visible' },
      { t: 'p', v: 'A retry that the user cannot see looks like a hang. While backing off, show a clear state — "Rate limited, retrying in 3s…" — and ideally a manual "Retry now" / "Cancel" so the user is never trapped. The same <code>AbortController</code> that powers your stop button should cancel a pending retry too.' },
      { t: 'note', v: 'Most official provider SDKs retry <code>429</code>/<code>5xx</code> automatically with backoff (commonly two attempts by default). If your BFF uses one, do not <em>also</em> retry aggressively on the client — you multiply the effective attempts. Decide where retry lives and keep the other layer thin.' },
      { t: 'warn', v: 'Never retry a non-idempotent or non-retryable error blindly, and always cap attempts. An uncapped retry loop on a persistent <code>400</code> is a self-inflicted denial-of-service against your own backend.' },
    ],
  },
  {
    slug: 'structured-json-output-validation', theme: 'apis', num: 6, est: 11,
    title: 'Getting and validating structured (JSON) output',
    tagline: 'Constrain the format, validate what comes back, and recover from partial JSON.',
    tags: ['Structured output', 'JSON', 'Validation'],
    blocks: [
      { t: 'p', v: 'When you need the model\'s answer as data — to drive a form, populate a table, branch your code — free text is not good enough. You want JSON that matches a known shape. There are two halves: <em>asking</em> for the right shape, and <em>not trusting</em> that you got it.' },
      { t: 'h', v: 'Constrain the output' },
      { t: 'p', v: 'The strongest tool is provider-side structured output. The Claude Messages API supports an <code>output_config.format</code> with a JSON schema that constrains the response to valid, parseable JSON matching your shape. A close cousin is <strong>tool calling</strong>: define a single tool whose <code>input_schema</code> is the shape you want and force the model to call it — the tool input <em>is</em> your structured data, schema-validated by the model.' },
      { t: 'code', caption: 'Ask for schema-constrained JSON instead of hoping prose parses.', v: `const body = {
  model: 'claude-opus-4-8',
  max_tokens: 1024,
  messages: [{ role: 'user', content: 'Extract the contact: Jane Doe, jane@co.com, Enterprise plan.' }],
  output_config: {
    format: {
      type: 'json_schema',
      schema: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          email: { type: 'string' },
          plan: { type: 'string' },
        },
        required: ['name', 'email', 'plan'],
        additionalProperties: false,
      },
    },
  },
};` },
      { t: 'h', v: 'Validate on receipt — always' },
      { t: 'p', v: 'Even with schema-constrained output, validate at your boundary before trusting the data. Parse defensively and run it through a runtime validator (Zod, Valibot, JSON Schema) so a missing field or a string-where-you-expected-a-number is caught as a typed error rather than blowing up three components downstream.' },
      { t: 'code', caption: 'Parse, then validate against a runtime schema — never cast and pray.', v: `import { z } from 'zod';

const Contact = z.object({
  name: z.string(),
  email: z.string().email(),
  plan: z.string(),
});

function parseContact(rawText) {
  let json;
  try {
    json = JSON.parse(rawText);
  } catch {
    throw new Error('Model returned non-JSON output');
  }
  const result = Contact.safeParse(json);
  if (!result.success) {
    throw new Error('Output failed validation: ' + result.error.message);
  }
  return result.data; // now safely typed
}` },
      { t: 'h', v: 'Recovering from malformed or partial JSON' },
      { t: 'ul', v: [
        '<strong>Truncation</strong> — if the response hit <code>max_tokens</code> (check <code>stop_reason</code>), the JSON is cut off and will not parse. The fix is more tokens or a smaller schema, not a clever parser.',
        '<strong>Streaming a partial object</strong> — if you want to show fields as they arrive, do <em>not</em> <code>JSON.parse</code> on every chunk. Use a tolerant incremental/partial-JSON parser that yields the keys completed so far, and only treat the object as final at <code>content_block_stop</code>.',
        '<strong>A genuine retry</strong> — if validation fails on a complete response, re-ask once with the validation error fed back in ("Your previous output was missing the <code>email</code> field; return valid JSON matching the schema"). Cap this at one or two attempts.',
      ] },
      { t: 'note', v: 'A refusal can also break the shape: if <code>stop_reason</code> indicates a refusal, the content will not match your schema no matter how you parse it. Branch on <code>stop_reason</code> before trying to parse, and show the refusal rather than a parse error.' },
      { t: 'warn', v: 'Markdown code fences are the classic gotcha — a model may wrap JSON in <code>```json … ```</code>. With provider-side structured output you avoid this; with prompt-only JSON you must strip the fence before parsing. Prefer the constrained path so you are not pattern-matching backticks.' },
    ],
  },

  // ===== Theme 2 — State & Data Flow =====
  {
    slug: 'model-conversation-state', theme: 'state', num: 7, est: 10,
    title: 'How do you model conversation state?',
    tagline: 'The API is stateless; your messages array is the entire memory.',
    tags: ['State', 'Conversation', 'Messages'],
    blocks: [
      { t: 'p', v: 'Chat APIs are <strong>stateless</strong> — the server remembers nothing between requests. The conversation exists only as the array of messages <em>you</em> resend each turn. So "conversation state" on the frontend is really one ordered list of turns, plus a little per-message metadata, plus the lifecycle status of the in-flight request.' },
      { t: 'h', v: 'The core shape' },
      { t: 'p', v: 'A message is a <code>role</code> (<code>user</code> | <code>assistant</code>) and <code>content</code> — which for a rich UI is an array of blocks (text, images, tool_use, tool_result) rather than a bare string. Layer on client-only fields the API never sees: a stable local <code>id</code> for React keys, a <code>status</code> (<code>pending</code> | <code>streaming</code> | <code>complete</code> | <code>error</code>), and a timestamp.' },
      { t: 'code', caption: 'One canonical message shape: API fields plus client-only metadata.', v: `// API fields: role, content. Everything else is local bookkeeping.
const message = {
  id: crypto.randomUUID(),    // stable React key; the API never sees this
  role: 'assistant',
  content: [{ type: 'text', text: '' }],
  status: 'streaming',        // pending | streaming | complete | error
  createdAt: Date.now(),
};

// State = the thread plus the request lifecycle.
const initialState = {
  messages: [],
  requestStatus: 'idle',      // idle | sending | streaming | error
  error: null,
};` },
      { t: 'h', v: 'Separate what the API needs from what the UI needs' },
      { t: 'p', v: 'When you build the request, strip your local metadata and send only <code>role</code> + <code>content</code>. Keeping a clean mapping — a selector that derives the API payload from your richer client state — means the UI can be as elaborate as you like (avatars, retry buttons, edited badges) without ever leaking junk fields into the model request.' },
      { t: 'h', v: 'Where to put it' },
      { t: 'ul', v: [
        'A single thread, simple app: <code>useReducer</code> in a context is plenty — the transitions (start request, append token, finalise, error) map cleanly to actions.',
        'Many threads, persistence, optimistic updates: a dedicated store (Zustand, Redux Toolkit) keeps the thread list, the active thread, and request status out of prop-drilling range.',
        'Treat the model request like server state (TanStack Query–style) only loosely — streaming and the resend-everything model do not fit a pure cache abstraction, so most teams keep conversation state in a normal client store and call the BFF directly.',
      ] },
      { t: 'note', v: 'Model the <em>request lifecycle</em> as an explicit state, not a scatter of booleans. <code>idle | sending | streaming | error</code> in one field makes "disable the composer while streaming", "show a spinner before the first token", and "show a retry on error" trivial and impossible to get into contradictory combinations.' },
      { t: 'warn', v: 'Resending the whole thread every turn means tokens (and cost, and latency) grow with conversation length. Past a threshold you need a strategy — truncate old turns, or summarise/compact them — but do that deliberately, not by accidentally dropping messages and confusing the model.' },
      { t: 'practice', v: [{ mode: 'ui', id: 'ai-chat-thread', label: 'Build a chat thread that manages messages and request lifecycle' }] },
    ],
  },
  {
    slug: 'stream-tokens-without-rerendering-thread', theme: 'state', num: 8, est: 11,
    title: 'Streaming tokens without re-rendering the whole thread',
    tagline: 'A token a millisecond will melt a naive render — isolate the live bubble.',
    tags: ['Performance', 'Rendering', 'Streaming'],
    blocks: [
      { t: 'p', v: 'During a stream you may receive dozens of tokens per second. If every token triggers a re-render of the entire message list, you are re-rendering a long thread of complete, unchanged messages 30+ times a second — wasted work that shows up as jank, dropped frames, and a hot fan. The goal: each token should re-render only the one bubble that is growing.' },
      { t: 'h', v: 'Why the naive version is slow' },
      { t: 'p', v: 'The usual setup keeps <code>messages</code> in one piece of state and appends each token by replacing the last message. Because the array identity changes every token, the list re-renders, and unless every prior bubble is memoised, they all re-render too. Markdown rendering and syntax highlighting make each of those re-renders genuinely expensive.' },
      { t: 'h', v: 'Isolate the streaming message' },
      { t: 'p', v: 'Keep the <em>completed</em> messages in stable state that does not change during a stream, and stream the in-progress text into a <em>separate, isolated</em> piece of state owned by a single component. Only that component re-renders per token; the historical list is untouched until the stream finishes and you commit the final message.' },
      { t: 'code', caption: 'Stream into an isolated component so prior bubbles never re-render per token.', v: `function StreamingBubble({ stream }) {
  const [text, setText] = useState('');
  useEffect(() => {
    let raf = 0, buffer = '';
    const flush = () => { setText((t) => t + buffer); buffer = ''; raf = 0; };
    const unsub = stream.onToken((tok) => {
      buffer += tok;                       // coalesce tokens...
      if (!raf) raf = requestAnimationFrame(flush); // ...and paint once per frame
    });
    return () => { unsub(); cancelAnimationFrame(raf); };
  }, [stream]);
  return <MessageText text={text} />;
}

// The history list renders complete, memoised bubbles and is NOT touched
// while a stream is live — only <StreamingBubble> updates.` },
      { t: 'h', v: 'Coalesce updates to one per frame' },
      { t: 'p', v: 'Even an isolated bubble does not need to <code>setState</code> per token — the screen only paints ~60 times a second. Buffer incoming tokens and flush them on a <code>requestAnimationFrame</code> (or a small interval). You go from 40 renders/second to ~16ms-spaced renders that match the display, with no visible loss of "live typing" feel.' },
      { t: 'h', v: 'Memoise the history' },
      { t: 'ul', v: [
        'Wrap completed message bubbles in <code>React.memo</code> with a stable <code>key</code> (the message id) so they short-circuit when the list re-renders for unrelated reasons.',
        'Memoise the expensive part — Markdown-to-React and syntax highlighting — so a completed message parses once, not on every parent render.',
        'Avoid recreating callbacks/objects passed to memoised bubbles each render, or the memo is defeated.',
      ] },
      { t: 'note', v: 'On commit, fold the finished streamed text back into the canonical <code>messages</code> array as a single complete message and clear the isolated buffer. The history grows by exactly one memoised bubble; nothing thrashes.' },
      { t: 'warn', v: 'Re-parsing Markdown on a partial string every token is the hidden cost that dwarfs React render time. If you render Markdown live, throttle the parse and accept that a half-open code fence may render oddly until the block closes — or render plain text while streaming and parse once at the end.' },
      { t: 'practice', v: [{ mode: 'ui', id: 'ai-markdown-stream', label: 'Stream Markdown content efficiently without re-parsing every token' }] },
    ],
  },
  {
    slug: 'optimistic-user-message-placeholder', theme: 'state', num: 9, est: 8,
    title: 'Optimistic user message + assistant placeholder',
    tagline: 'Render the turn before the network answers so the UI feels instant.',
    tags: ['Optimistic UI', 'State', 'UX'],
    blocks: [
      { t: 'p', v: 'When the user hits send, do not wait for the server. Immediately push their message into the thread and add an empty assistant bubble in a "thinking" state. The conversation visibly advances on the same tick as the keypress, and the assistant placeholder is exactly the element your stream will pour tokens into.' },
      { t: 'h', v: 'The two inserts' },
      { t: 'p', v: 'On submit you append two messages at once: the user\'s text (status <code>complete</code> — it is theirs, it cannot fail to "generate") and an assistant placeholder (status <code>pending</code>, empty content). Clear the composer. The request fires; as tokens arrive you move the placeholder to <code>streaming</code> and append text; on finish, <code>complete</code>.' },
      { t: 'code', caption: 'Insert the user turn and an assistant placeholder synchronously, then stream.', v: `function send(text) {
  const userMsg = { id: crypto.randomUUID(), role: 'user', content: text, status: 'complete' };
  const placeholder = { id: crypto.randomUUID(), role: 'assistant', content: '', status: 'pending' };
  setMessages((m) => [...m, userMsg, placeholder]);
  setComposer('');

  stream(buildPayload([...messages, userMsg]), {
    onFirstToken: () => patch(placeholder.id, { status: 'streaming' }),
    onToken: (tok) => patch(placeholder.id, (msg) => ({ content: msg.content + tok })),
    onDone: () => patch(placeholder.id, { status: 'complete' }),
    onError: () => patch(placeholder.id, { status: 'error' }),
  });
}` },
      { t: 'h', v: 'Why a placeholder, not just the user message' },
      { t: 'p', v: 'The placeholder does double duty. It is the affordance that says "the assistant is responding" (a pulsing cursor or dots), and it is a stable element with a stable <code>id</code> — so when the first token lands you patch <em>that</em> element rather than inserting a new bubble mid-stream, which would jump the scroll position and re-key the list.' },
      { t: 'h', v: 'Handle the unhappy path' },
      { t: 'ul', v: [
        'On error, keep the user message and flip the placeholder to an error state with a "Retry" action — do not silently delete the turn the user just saw appear.',
        'Disable the composer (or queue the next message) while a request is in flight, so the optimistic thread cannot fork into an inconsistent order.',
        'Give the user message a stable id up front; if you later persist to a server that assigns ids, reconcile by replacing the temp id rather than re-rendering the whole list.',
      ] },
      { t: 'note', v: 'Optimism is only safe because the user turn truly cannot fail — it is local text. The assistant turn <em>can</em> fail, which is why it gets a status that can become <code>error</code>. Be optimistic about what you control; be honest about what the network controls.' },
    ],
  },
  {
    slug: 'persist-and-resume-conversation', theme: 'state', num: 10, est: 9,
    title: 'Persisting and resuming a conversation',
    tagline: 'Where the thread lives decides whether it survives a refresh — or a device switch.',
    tags: ['Persistence', 'Storage', 'State'],
    blocks: [
      { t: 'p', v: 'A chat that evaporates on refresh feels broken. Persistence is choosing where the canonical thread lives and how you rehydrate it. The right answer depends on whether the conversation must survive a refresh, a new tab, or a different device — each a bigger blast radius than the last.' },
      { t: 'h', v: 'The storage options, in order of reach' },
      { t: 'ul', v: [
        '<strong>In-memory only</strong> — gone on refresh. Fine for a throwaway widget, never for a product people return to.',
        '<strong>localStorage / sessionStorage</strong> — survives refresh, same browser, same device. Synchronous and size-limited (~5MB), so serialise lean and debounce writes.',
        '<strong>IndexedDB</strong> — survives refresh, handles large/structured data and many threads, async (no main-thread blocking). The right local choice once you have history worth keeping.',
        '<strong>A server (your BFF + a database)</strong> — survives everything, syncs across devices, enables sharing and server-side features. The canonical store for any serious app; local storage becomes a cache/offline layer.',
      ] },
      { t: 'h', v: 'What to persist' },
      { t: 'p', v: 'Persist the canonical messages (roles and content) and enough metadata to render and to rebuild the API payload — ids, timestamps, the model used. Do <em>not</em> persist transient lifecycle state: a message saved mid-stream should be stored as either its completed text or marked interrupted, never frozen in <code>streaming</code>.' },
      { t: 'code', caption: 'Persist only finalised turns; reconcile an interrupted stream on save.', v: `function persistThread(threadId, messages) {
  const safe = messages
    .filter((m) => m.status === 'complete' || m.status === 'error')
    .map(({ id, role, content, createdAt }) => ({ id, role, content, createdAt }));
  // IndexedDB write, keyed by threadId — async, off the main thread.
  return db.put('threads', { id: threadId, messages: safe, updatedAt: Date.now() });
}

async function resumeThread(threadId) {
  const saved = await db.get('threads', threadId);
  return saved?.messages ?? [];
}` },
      { t: 'h', v: 'Resuming cleanly' },
      { t: 'p', v: 'On load, rehydrate the thread, set <code>requestStatus</code> to <code>idle</code>, and make sure no message is left in a live state. If the user closed the tab mid-generation, the partial assistant text is gone unless your server captured it — show what you have and let the user regenerate. Server-side, a resumable model run keyed by a run id lets you genuinely reconnect to a stream, but that is an architecture choice, not a localStorage trick.' },
      { t: 'note', v: 'Debounce or batch writes during a stream — persisting on every token will hammer storage and block the main thread (localStorage) or flood transactions (IndexedDB). Persist on message-complete and on a low-frequency interval, not per token.' },
      { t: 'warn', v: 'Conversations contain user data — treat persisted threads as sensitive. Do not store anything you would not want read off a shared machine, scope per-user storage, and give users a way to delete history. "It is just localStorage" is not a privacy exemption.' },
    ],
  },

  // ===== Theme 3 — AI UX Patterns =====
  {
    slug: 'perceived-latency-streaming', theme: 'ux', num: 11, est: 9,
    title: 'Making streaming feel fast (perceived latency)',
    tagline: 'Time to first token beats total time — fill the gap before it arrives.',
    tags: ['Perceived latency', 'UX', 'Streaming'],
    blocks: [
      { t: 'p', v: 'Generation is slow — a full answer can take many seconds. You cannot make the model faster from the frontend, but you can change how slow it <em>feels</em>. The single most important number is <strong>time to first token</strong> (TTFT): the gap between the user hitting send and the first visible character. Shrink the perceived gap and the rest streams forgivingly.' },
      { t: 'h', v: 'Stream — never wait for the whole answer' },
      { t: 'p', v: 'The baseline win is streaming itself. A response that appears word by word feels alive even if its total duration is identical to a blocking request that shows nothing then dumps everything. Humans read along with the stream, so the wait is masked by the act of reading. A blocking spinner for eight seconds feels broken; eight seconds of visible typing feels like thinking.' },
      { t: 'h', v: 'Fill the pre-first-token gap' },
      { t: 'ul', v: [
        'Render the optimistic user message and an assistant placeholder <em>instantly</em> on submit, so the UI reacts on the same frame as the click.',
        'Show a "thinking" affordance in the placeholder — animated dots, a pulsing cursor — so the gap reads as activity, not a freeze.',
        'If your flow has a reasoning/thinking phase before the answer, surface that ("Thinking…") so even the pre-answer time is legible progress.',
      ] },
      { t: 'h', v: 'Smooth the stream' },
      { t: 'p', v: 'Tokens arrive in bursts, not a smooth flow — you often get a clump, then a pause, then a clump. Rendering raw bursts looks janky. A light technique is to <em>buffer and reveal at a steady cadence</em> (a character or two per frame) so the text appears to type at a comfortable, even speed. You are trading a few milliseconds of absolute latency for a much smoother perceived one.' },
      { t: 'code', caption: 'Reveal buffered tokens at a steady per-frame cadence for smooth "typing".', v: `function useSmoothReveal() {
  const [shown, setShown] = useState('');
  const pending = useRef('');
  useEffect(() => {
    const id = setInterval(() => {
      if (!pending.current) return;
      const next = pending.current.slice(0, 3); // a few chars per tick
      pending.current = pending.current.slice(3);
      setShown((s) => s + next);
    }, 16);
    return () => clearInterval(id);
  }, []);
  return { shown, push: (tok) => { pending.current += tok; } };
}` },
      { t: 'note', v: 'Optimise the start and the feel, not the end. Users barely notice whether the full answer took 6s or 7s; they intensely notice whether <em>something</em> happened in the first 300ms. Spend your effort on TTFT and the first impression.' },
      { t: 'warn', v: 'Do not over-buffer in the name of smoothness — if your reveal cadence is slower than tokens arrive, you add real latency and the cursor lags behind the model. Cap the buffer and speed up the reveal (or flush) when it grows, so smoothing never becomes throttling.' },
    ],
  },
  {
    slug: 'stop-regenerate-edit-resend', theme: 'ux', num: 12, est: 9,
    title: 'Implementing stop, regenerate, and edit-resend',
    tagline: 'Three controls that turn a one-shot chat into something users trust.',
    tags: ['Controls', 'UX', 'State'],
    blocks: [
      { t: 'p', v: 'A grown-up chat UI gives the user control over generation: stop a runaway answer, regenerate a poor one, and edit their own message to try again. All three are really operations on the messages array plus the request lifecycle — get the state transitions right and the buttons are easy.' },
      { t: 'h', v: 'Stop' },
      { t: 'p', v: 'Abort the in-flight request (via its <code>AbortController</code>) and propagate the cancel to the server so generation actually halts. Keep the partial assistant text, mark the message as stopped (not errored), and re-enable the composer. Stop is non-destructive: the user keeps what streamed.' },
      { t: 'h', v: 'Regenerate' },
      { t: 'p', v: 'Regenerate re-runs the model on the same preceding context. The cleanest model: drop the last assistant message, then resend the thread up to and including the last user message. You can keep prior generations as a versioned list ("response 2 of 3") if you want the user to compare.' },
      { t: 'code', caption: 'Regenerate = discard the last assistant turn and re-request the same context.', v: `function regenerate() {
  setMessages((m) => {
    const lastUser = m.findLastIndex((x) => x.role === 'user');
    return m.slice(0, lastUser + 1); // keep through the last user turn
  });
  const context = buildPayload(messagesUpToLastUser());
  send(context); // re-inserts a fresh assistant placeholder and streams
}` },
      { t: 'h', v: 'Edit and resend' },
      { t: 'p', v: 'Editing a past user message forks the conversation: everything after that message is now based on text that no longer exists, so it must be discarded. Replace the edited message, <strong>truncate every turn after it</strong>, and re-request from there. Surfacing this as "this will clear the responses below" keeps the user from being surprised when later turns vanish.' },
      { t: 'ul', v: [
        'Truncate after the edited index — the assistant cannot answer based on a message the user just changed.',
        'Optionally keep the old branch (a conversation tree) so the user can switch back, but most apps simply replace.',
        'Re-key the list carefully on truncation so React unmounts the removed bubbles cleanly rather than reusing them.',
      ] },
      { t: 'note', v: 'All three share one invariant: the messages array must always be a valid, consistently-ordered transcript before you send it. Stop finalises a turn, regenerate trims the tail, edit-resend trims and replaces — none of them should ever leave a dangling placeholder or two assistant turns in a row.' },
      { t: 'warn', v: 'Disable or guard these controls while a request is in flight. Letting the user hit "regenerate" mid-stream without aborting the current request races two streams into the same placeholder and produces interleaved garbage.' },
      { t: 'practice', v: [{ mode: 'ui', id: 'ai-stop-regenerate', label: 'Wire up stop and regenerate against a live stream' }] },
    ],
  },
  {
    slug: 'accessible-streaming-aria-live', theme: 'ux', num: 13, est: 10,
    title: 'Making streaming content accessible',
    tagline: 'A screen reader cannot see tokens appear — aria-live has to announce them.',
    tags: ['Accessibility', 'aria-live', 'a11y'],
    blocks: [
      { t: 'p', v: 'Streamed text is a visual event: characters appear over time. A screen-reader user gets none of that for free — the DOM is changing, but assistive tech only announces dynamic changes inside a <strong>live region</strong>. Accessible streaming is mostly about declaring the right live region and not abusing it.' },
      { t: 'h', v: 'The live region' },
      { t: 'p', v: 'Wrap the assistant response in a container with <code>aria-live="polite"</code>. "Polite" means the screen reader announces updates when the user is idle, rather than interrupting them — correct for an answer streaming in. Add <code>aria-atomic="false"</code> so only the newly added text is announced, not the entire region re-read on every change.' },
      { t: 'code', caption: 'A polite, non-atomic live region announces appended text as it streams.', v: `function AssistantResponse({ text, status }) {
  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      aria-busy={status === 'streaming'}
      role="status"
    >
      {text}
    </div>
  );
}` },
      { t: 'h', v: 'Do not announce every token' },
      { t: 'p', v: 'If you push state on every token, a screen reader may try to announce dozens of fragments a second — an unusable stutter, or it gives up. Announce in <em>meaningful chunks</em>: buffer tokens and update the live region on sentence or clause boundaries (or a throttled interval), so the user hears coherent phrases, not a character storm. The visual stream can stay fast; the announced stream should be chunked.' },
      { t: 'ul', v: [
        'Use <code>aria-busy="true"</code> while streaming and remove it when done, so the state of "still generating" is exposed.',
        'Announce terminal states too — completion, an error, or "generation stopped" — so a non-sighted user knows the turn ended and why.',
        'Make the Stop / Regenerate controls real, focusable <code>&lt;button&gt;</code> elements with clear labels, reachable by keyboard, not click-only icons.',
      ] },
      { t: 'note', v: 'Test with a real screen reader (VoiceOver, NVS, NVDA), not just by reading the attributes. Live-region behaviour varies across screen reader / browser pairs, and the only way to know your chunking is comfortable rather than maddening is to listen to it.' },
      { t: 'warn', v: 'Avoid <code>aria-live="assertive"</code> for streaming answers — it interrupts whatever the user is doing on every update, which for a token stream is hostile. Reserve assertive for genuine, rare, must-hear-now alerts (a hard error), not the normal flow of an answer.' },
    ],
  },
  {
    slug: 'autoscroll-respect-user-scroll', theme: 'ux', num: 14, est: 9,
    title: 'Autoscroll that respects the user scrolling up',
    tagline: 'Pin to the bottom while generating — but let go the instant the user reads back.',
    tags: ['Autoscroll', 'UX', 'Scroll'],
    blocks: [
      { t: 'p', v: 'As an answer streams in, you want the view to follow the newest text — pinned to the bottom. But the moment the user scrolls up to re-read something earlier, yanking them back to the bottom on the next token is infuriating. The pattern: autoscroll <em>only while the user is already at (or near) the bottom</em>, and stop the instant they scroll away.' },
      { t: 'h', v: 'Track "are we at the bottom?"' },
      { t: 'p', v: 'Maintain a single boolean — "stick to bottom" — derived from the scroll position. On each scroll event, recompute whether the container is within a small threshold of the bottom. If yes, the user is following along and autoscroll stays on; if they have scrolled up past the threshold, turn it off.' },
      { t: 'code', caption: 'Only scroll on new content if the user is still pinned near the bottom.', v: `function useStickToBottom(ref) {
  const stick = useRef(true);

  const onScroll = () => {
    const el = ref.current;
    const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
    stick.current = distance < 40; // within 40px of the bottom = "following"
  };

  // Call after each streamed chunk appends:
  const onContent = () => {
    if (stick.current) {
      ref.current.scrollTop = ref.current.scrollHeight;
    }
  };

  return { onScroll, onContent };
}` },
      { t: 'h', v: 'Re-engage gracefully' },
      { t: 'ul', v: [
        'When the user scrolls back to the bottom, flip "stick" back on so autoscroll resumes — they opted back in.',
        'Show a "↓ Jump to latest" affordance while detached, so the user can return to the live edge in one click without scrolling manually.',
        'Distinguish a user-initiated scroll from your own programmatic scroll, or your <code>scrollTop</code> write fires the scroll handler and you fight yourself.',
      ] },
      { t: 'h', v: 'Account for the layout shifting under you' },
      { t: 'p', v: 'Streaming text grows the content height continuously, and Markdown blocks (a code fence opening, an image loading) can jump it. Scroll on content change rather than on a timer, and prefer scrolling a sentinel element into view or writing <code>scrollTop = scrollHeight</code> after the DOM updates, so you land on the true new bottom rather than a stale measurement.' },
      { t: 'note', v: 'The whole feature is one toggle done well: "is the user following the stream, yes or no?" Everything else — jump button, resume, threshold — hangs off that. Resist scrolling on a timer; scroll when content actually changes and only when the user wants it.' },
      { t: 'warn', v: 'Do not use <code>scrollIntoView({ behavior: "smooth" })</code> on every token — smooth scrolls queue up and lag behind a fast stream, and the animation fights the next update. Use an instant jump while streaming; save smooth scrolling for the single "jump to latest" action.' },
    ],
  },

  // ===== Theme 4 — Agentic & Tools =====
  {
    slug: 'render-agent-tool-call-timeline', theme: 'agentic', num: 15, est: 11,
    title: 'Rendering an agent tool-call timeline',
    tagline: 'An agent loop is a sequence of steps — make the invisible work legible.',
    tags: ['Agentic', 'Tool use', 'UX'],
    blocks: [
      { t: 'p', v: 'An agent does not just answer — it loops: think, call a tool, read the result, think again, maybe call another, then respond. To the user that is a black box of latency unless you show the steps. A tool-call timeline turns the loop into a readable trace: each tool invocation, its input, its result, and the final answer.' },
      { t: 'h', v: 'Model the trace as ordered steps' },
      { t: 'p', v: 'Represent the run as an ordered list of typed steps interleaved with the assistant\'s text. Each step has a kind (<code>thinking</code> | <code>tool_call</code> | <code>tool_result</code> | <code>text</code>), a status, and a payload. The conversation\'s assistant turns already contain <code>tool_use</code> blocks and your <code>tool_result</code> turns contain the results — you are mostly projecting that transcript into a UI shape.' },
      { t: 'code', caption: 'Project the agent loop into an ordered, typed step list for rendering.', v: `// Derived from the messages array as the loop runs.
const steps = [
  { id: 's1', kind: 'tool_call', name: 'search_docs',
    input: { query: 'refund policy' }, status: 'running' },
  { id: 's2', kind: 'tool_result', forId: 's1',
    output: '...3 matching sections...', status: 'done' },
  { id: 's3', kind: 'tool_call', name: 'get_order',
    input: { id: 'A-2291' }, status: 'done' },
  { id: 's4', kind: 'text', text: 'Your order qualifies for a refund...', status: 'streaming' },
];` },
      { t: 'h', v: 'Make each step scannable and collapsible' },
      { t: 'ul', v: [
        'Show the tool name and a one-line summary of the input by default; let the user expand to see the full arguments and raw result. Most steps should be quiet.',
        'Give each step a live status — running (spinner), done (check), failed (error) — so a stalled or failed tool call is obvious, not buried.',
        'Pair each <code>tool_result</code> visually with its <code>tool_call</code> (the <code>tool_use_id</code> links them) so the user can see what produced what.',
      ] },
      { t: 'h', v: 'Stream the steps as they happen' },
      { t: 'p', v: 'Do not wait for the whole agent run to finish before rendering. Append a "calling <code>search_docs</code>…" step the moment the model emits the tool_use, flip it to done when your result returns, and stream the final text as it generates. A live timeline is the agent\'s perceived-latency story — the user watches it work instead of staring at a spinner for ten seconds.' },
      { t: 'note', v: 'Truncate noisy payloads. A tool result can be a wall of JSON; show a summary and put the full blob behind "show raw". The timeline\'s job is to make the agent\'s reasoning legible at a glance, not to dump every byte on the screen.' },
      { t: 'warn', v: 'Tool inputs and results can contain sensitive data (queries, record contents, internal ids). Decide deliberately what is safe to surface in the timeline — redact or summarise rather than rendering raw tool I/O that may include PII or secrets.' },
      { t: 'practice', v: [{ mode: 'ui', id: 'ai-tool-timeline', label: 'Build a collapsible tool-call timeline for an agent run' }] },
    ],
  },
  {
    slug: 'approval-human-in-the-loop', theme: 'agentic', num: 16, est: 11,
    title: 'Designing an approval flow for a destructive tool',
    tagline: 'Some tool calls must pause for a human yes before they run.',
    tags: ['Human-in-the-loop', 'Approval', 'Safety'],
    blocks: [
      { t: 'p', v: 'Most tools are safe to run automatically — a search, a read. But a tool that deletes data, sends a message, moves money, or changes production must not fire on the model\'s say-so alone. The pattern is <strong>human-in-the-loop</strong>: when the agent requests a destructive tool, pause the loop, show the user exactly what is about to happen, and wait for explicit approval before executing.' },
      { t: 'h', v: 'Classify tools by reversibility' },
      { t: 'p', v: 'The useful axis is "can this be undone?". Read-only and easily reversible tools run automatically. Hard-to-reverse actions — delete, send, charge, deploy — require confirmation. Mark this on the tool definition (a <code>requiresApproval</code> flag in your harness) so the gate is a property of the tool, not a special case scattered through the UI.' },
      { t: 'h', v: 'Pause, present, then resume' },
      { t: 'p', v: 'When the model emits a <code>tool_use</code> for a gated tool, do <em>not</em> execute it. Park the run in an "awaiting approval" state, render a confirmation card showing the tool name and its exact arguments, and surface Approve / Deny. Only on approve do you run the tool and feed the <code>tool_result</code> back to continue the loop.' },
      { t: 'code', caption: 'Gate destructive tools: pause, await an explicit decision, then continue or deny.', v: `async function handleToolUse(toolUse, messages) {
  if (TOOLS[toolUse.name].requiresApproval) {
    const decision = await askUser({
      tool: toolUse.name,
      input: toolUse.input,        // show the user the exact arguments
    });
    if (decision === 'deny') {
      return {
        type: 'tool_result',
        tool_use_id: toolUse.id,
        content: 'User denied this action.',  // tell the model why, so it adapts
        is_error: true,
      };
    }
  }
  const result = await runTool(toolUse.name, toolUse.input);
  return { type: 'tool_result', tool_use_id: toolUse.id, content: JSON.stringify(result) };
}` },
      { t: 'h', v: 'Designing the confirmation' },
      { t: 'ul', v: [
        'Show the <em>actual</em> arguments, rendered for humans — "Delete invoice #A-2291 for Acme Corp", not a raw JSON blob. The user is approving a specific action, so they must see the specifics.',
        'On deny, return a <code>tool_result</code> with <code>is_error</code> and a short reason so the model can change course rather than blindly retrying the same call.',
        'Make Approve a deliberate act (not the default focus / not a one-key dismiss) for genuinely dangerous operations, and consider a typed confirmation for the most destructive.',
      ] },
      { t: 'note', v: 'The approval gate lives in <em>your</em> harness, not in the model. The model can request anything; whether a request executes is a decision your code and your user own. Never let "the model asked for it" be the authority that runs a destructive action.' },
      { t: 'warn', v: 'Validate the arguments before showing the confirmation and again before executing — the model can request a delete with a hallucinated id. An approval flow that confirms a malformed action is just a slower way to do the wrong thing.' },
      { t: 'practice', v: [{ mode: 'ui', id: 'ai-approval-flow', label: 'Build an approve / deny gate for a destructive tool call' }] },
    ],
  },

  // ===== Theme 5 — Architecture & Multimodal =====
  {
    slug: 'safely-render-ai-artifact', theme: 'arch', num: 17, est: 12,
    title: 'Safely rendering an AI-generated artifact',
    tagline: 'Model output is untrusted input — never run it in your own origin.',
    tags: ['Security', 'Sandboxing', 'iframe'],
    blocks: [
      { t: 'p', v: 'A powerful feature is letting the model generate something you then <em>render live</em> — an HTML page, a React component, a chart, a snippet of code that runs. The catch: model output is untrusted input. Treat AI-generated HTML/JS exactly as you would treat HTML pasted by an anonymous stranger, because functionally that is what it is.' },
      { t: 'h', v: 'The threat' },
      { t: 'p', v: 'If you inject model-generated markup into your page (via <code>innerHTML</code> or <code>dangerouslySetInnerHTML</code>) it runs in <em>your</em> origin — with access to your cookies, your localStorage, your session, your DOM. A prompt-injected or simply careless generation can exfiltrate the user\'s session token or deface your app. This is stored/DOM XSS, handed to you on purpose.' },
      { t: 'h', v: 'Isolate in a sandboxed iframe' },
      { t: 'p', v: 'Render the artifact inside an <code>&lt;iframe&gt;</code> with the <code>sandbox</code> attribute and, critically, a <em>different origin</em> than your app. The <code>sandbox</code> attribute strips capabilities by default — no scripts, no forms, no top-navigation — and you opt back in only what the artifact needs. Crucially, do <strong>not</strong> combine <code>allow-scripts</code> with <code>allow-same-origin</code>, or the sandbox can reach back into the parent.' },
      { t: 'code', caption: 'Render untrusted HTML in a sandboxed, cross-origin iframe via srcdoc.', v: `function ArtifactFrame({ html }) {
  return (
    <iframe
      // allow-scripts lets the artifact run; NO allow-same-origin, so it
      // cannot touch the parent's DOM, cookies, or storage.
      sandbox="allow-scripts"
      // Serve from a separate origin (a sandbox subdomain) so the iframe
      // is on a different document.domain than your app.
      srcDoc={html}
      referrerPolicy="no-referrer"
      title="Generated artifact"
      style={{ width: '100%', border: '1px solid #ddd' }}
    />
  );
}` },
      { t: 'h', v: 'Defence in depth' },
      { t: 'ul', v: [
        'Serve the artifact from a dedicated <strong>sandbox origin</strong> (e.g. a separate subdomain with no auth cookies) so even a sandbox escape lands somewhere with nothing worth stealing.',
        'Apply a strict <strong>Content-Security-Policy</strong> to the artifact frame — block network egress, inline eval as needed — so a malicious artifact cannot phone home.',
        'For non-interactive output (Markdown, plain HTML you do not need to <em>run</em>), skip execution entirely: render Markdown through a parser and <strong>sanitise</strong> the resulting HTML (DOMPurify) instead of injecting raw model output.',
      ] },
      { t: 'note', v: 'Match the isolation to the need. Showing formatted text? Sanitise, do not sandbox-execute. Running model-authored code? Cross-origin sandboxed iframe, no same-origin, strict CSP. The mistake is using the loose option (raw injection) when the artifact is actually executable.' },
      { t: 'warn', v: 'Sanitising HTML with a regex or a hand-rolled tag stripper does not work — there are too many bypasses. Use a maintained sanitiser (DOMPurify) for display, and a real sandbox for execution. Never <code>dangerouslySetInnerHTML</code> raw model output into your own origin.' },
      { t: 'practice', v: [{ mode: 'ui', id: 'ai-artifact-pane', label: 'Render a generated HTML artifact in a sandboxed pane' }] },
    ],
  },
  {
    slug: 'attach-image-multimodal-composer', theme: 'arch', num: 18, est: 10,
    title: 'Attaching an image and previewing before sending',
    tagline: 'Read the file, preview it, and send it as a content block the model can see.',
    tags: ['Multimodal', 'Vision', 'File upload'],
    blocks: [
      { t: 'p', v: 'Multimodal models accept images alongside text. On the frontend that means a composer that lets the user attach a file, shows a preview so they can confirm it before sending, and packages the image into the message as a vision content block. Three concerns: reading the file, previewing it cheaply, and shaping the request.' },
      { t: 'h', v: 'Read the file and preview cheaply' },
      { t: 'p', v: 'When the user picks a file (input, drag-drop, or paste), generate a preview with <code>URL.createObjectURL</code> — it hands you a cheap local URL without reading the whole file into a string. Show the thumbnail, let the user remove it, and remember to <code>revokeObjectURL</code> when the preview is dismissed so you do not leak memory.' },
      { t: 'code', caption: 'Preview with an object URL (cheap); revoke it when done to avoid leaks.', v: `function useImageAttachment() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const attach = (f) => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f)); // local preview, no full read
  };

  const clear = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
  };

  return { file, previewUrl, attach, clear };
}` },
      { t: 'h', v: 'Shape the request' },
      { t: 'p', v: 'For the actual send you need the image as data the API accepts — typically base64. The Claude Messages API takes an <code>image</code> content block with a <code>source</code> that is either a URL or base64 bytes plus a <code>media_type</code>. You interleave the image block with a text block in the user message\'s <code>content</code> array.' },
      { t: 'code', caption: 'Send the image as a base64 content block alongside the text.', v: `async function buildImageMessage(file, text) {
  const base64 = await new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]); // strip the data: prefix
    reader.readAsDataURL(file);
  });
  return {
    role: 'user',
    content: [
      { type: 'image', source: { type: 'base64', media_type: file.type, data: base64 } },
      { type: 'text', text },
    ],
  };
}` },
      { t: 'h', v: 'Validate before you send' },
      { t: 'ul', v: [
        'Check the type (only the formats the model supports — JPEG, PNG, GIF, WebP) and reject others with a clear message rather than a server error.',
        'Check and cap the size; downscale large images client-side before encoding, since base64 inflates payloads ~33% and big images burn input tokens fast.',
        'For repeated use or large files, prefer uploading via your BFF and referencing the image by id/URL rather than re-sending base64 every turn.',
      ] },
      { t: 'note', v: 'Keep the preview and the payload separate concerns: the object URL is for the human eye and costs nothing, the base64 (or uploaded reference) is for the model and should be produced at send time. Do not base64-encode on attach just to show a thumbnail.' },
      { t: 'warn', v: 'Object URLs are a memory leak waiting to happen — every <code>createObjectURL</code> pins the blob in memory until you <code>revokeObjectURL</code> it. Revoke on remove, on send, and on unmount, or a chat session full of image attachments slowly eats the tab.' },
      { t: 'practice', v: [{ mode: 'ui', id: 'ai-multimodal-composer', label: 'Build a composer that attaches and previews an image before sending' }] },
    ],
  },
];

export const aiQuestionBySlug = Object.fromEntries(aiQuestions.map((q) => [q.slug, q]));
export const authoredAiQuestions = aiQuestions.filter((q) => Array.isArray(q.blocks) && q.blocks.length);
export const aiQuestionCount = aiQuestions.length;
export const authoredAiCount = authoredAiQuestions.length;

export function aiThemesWithQuestions() {
  return AI_THEMES.map((t) => ({ ...t, questions: aiQuestions.filter((q) => q.theme === t.id) }));
}

// prev/next across AUTHORED questions only (so the pager never lands on a stub)
export function adjacentAiQuestions(slug) {
  const i = authoredAiQuestions.findIndex((q) => q.slug === slug);
  if (i === -1) return { prev: null, next: null };
  return {
    prev: i > 0 ? authoredAiQuestions[i - 1] : null,
    next: i < authoredAiQuestions.length - 1 ? authoredAiQuestions[i + 1] : null,
  };
}

export function isAiAuthored(q) {
  return !!(q && Array.isArray(q.blocks) && q.blocks.length);
}
