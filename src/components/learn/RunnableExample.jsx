import { useRef, useState } from 'react';
import { highlight } from '../../lib/highlight.js';
import { runCode } from '../../lib/runner.js';

// An EDITABLE, syntax-highlighted code sample with Run / Copy / Reset.
// The textarea sits transparently over a highlight layer (they share exact
// metrics so they align). Running executes the *current* edited code with no
// tests; output is captured and shown, with consecutive duplicate lines
// collapsed to a ×N badge. Running goes through the Web Worker runner, which
// enforces a timeout, so an edited infinite loop can't freeze the page.
export default function RunnableExample({ code, caption }) {
  const [src, setSrc] = useState(code);
  const [out, setOut] = useState(null); // { out:[], error } | null
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const taRef = useRef(null);
  const edited = src !== code;
  const html = (highlight(src, 'javascript') || src) + (src.endsWith('\n') ? '\n' : '');

  async function run() {
    setBusy(true);
    try {
      const res = await runCode(src, null, false);
      setOut({ out: res.out || [], error: res.error || null });
    } catch (e) {
      setOut({ out: [], error: String((e && e.message) || e) });
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(src);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch (e) { /* clipboard blocked — ignore */ }
  }

  function reset() {
    setSrc(code);
    setOut(null);
  }

  function onKeyDown(e) {
    // Tab inserts two spaces instead of leaving the field.
    if (e.key === 'Tab') {
      e.preventDefault();
      const ta = e.target;
      const s = ta.selectionStart;
      const en = ta.selectionEnd;
      const next = src.slice(0, s) + '  ' + src.slice(en);
      setSrc(next);
      requestAnimationFrame(() => { if (taRef.current) taRef.current.selectionStart = taRef.current.selectionEnd = s + 2; });
    }
  }

  // collapse consecutive identical console lines
  const rows = [];
  for (const o of (out && out.out) || []) {
    const last = rows[rows.length - 1];
    if (last && last.lvl === o.lvl && last.text === o.text) last.count++;
    else rows.push({ lvl: o.lvl, text: o.text, count: 1 });
  }

  const btn = 'rounded-md border px-2.5 py-0.5 text-[11px] font-semibold transition disabled:opacity-50';

  return (
    <div className="my-4 overflow-hidden rounded-lg border border-line bg-codebg">
      <div className="flex items-center justify-between gap-2 border-b border-line/70 px-3 py-1.5">
        <span className="font-mono text-[10px] uppercase tracking-wide text-inkfaint">{caption || 'Example'} · editable</span>
        <div className="flex items-center gap-2">
          {edited && <button onClick={reset} className="text-[11px] text-inkfaint transition hover:text-inksoft">Reset</button>}
          {out && <button onClick={() => setOut(null)} className="text-[11px] text-inkfaint transition hover:text-inksoft">Clear</button>}
          <button onClick={copy} className={btn + ' border-line text-inksoft hover:border-inkfaint hover:text-ink'}>
            {copied ? '✓ Copied' : 'Copy'}
          </button>
          <button onClick={run} disabled={busy} className={btn + ' border-green/40 bg-green/10 text-green hover:bg-green/20'}>
            {busy ? 'Running…' : '▷ Run'}
          </button>
        </div>
      </div>

      <div className="scroll-thin overflow-x-auto">
        <div className="relative min-w-max">
          <pre aria-hidden="true" className="pointer-events-none m-0 whitespace-pre px-3 py-2.5 font-mono text-[12.5px] leading-6">
            <code dangerouslySetInnerHTML={{ __html: html }} />
          </pre>
          <textarea
            ref={taRef}
            value={src}
            onChange={(e) => setSrc(e.target.value)}
            onKeyDown={onKeyDown}
            spellCheck="false"
            autoCapitalize="off"
            autoCorrect="off"
            wrap="off"
            aria-label={(caption || 'Code') + ' — editable example'}
            className="absolute inset-0 m-0 resize-none whitespace-pre border-0 bg-transparent px-3 py-2.5 font-mono text-[12.5px] leading-6 text-transparent caret-amber outline-none focus:outline-none focus-visible:outline-none"
          />
        </div>
      </div>

      {out && (
        <div className="border-t border-line/70 bg-bg2/40 px-3 py-2">
          <div className="mb-1 font-mono text-[10px] uppercase tracking-wide text-inkfaint">Console</div>
          {out.error ? (
            <pre className="whitespace-pre-wrap font-mono text-[12px] leading-5 text-rose">{out.error}</pre>
          ) : rows.length === 0 ? (
            <div className="font-mono text-[12px] text-inkfaint">(no output)</div>
          ) : (
            <pre className="scroll-thin max-h-48 overflow-auto font-mono text-[12px] leading-5">
              {rows.map((o, i) => (
                <div key={i} className={o.lvl === 'error' ? 'text-rose' : o.lvl === 'warn' ? 'text-amber' : 'text-inksoft'}>
                  {o.text}
                  {o.count > 1 && <span className="ml-2 rounded bg-bg4 px-1.5 py-0.5 text-[10px] text-inkfaint">×{o.count}</span>}
                </div>
              ))}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
