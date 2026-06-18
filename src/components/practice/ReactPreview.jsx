import { useCallback, useEffect, useRef, useState } from 'react';

// Live React preview. The actual execution happens in /preview-sandbox.html — a
// separate same-origin document loaded as an <iframe src> so it carries its OWN
// relaxed CSP (CDN + eval) while the main app keeps a strict script-src 'self'.
// The frame is sandboxed (allow-scripts, no allow-same-origin → opaque origin),
// so it cannot reach the parent. We hand the user's code in via postMessage and
// receive console/error output back the same way.

export default function ReactPreview({ jsx, css, runNonce }) {
  const [logs, setLogs] = useState([]);
  const iframeRef = useRef(null);
  const readyRef = useRef(false);

  const postCode = useCallback(() => {
    const w = iframeRef.current && iframeRef.current.contentWindow;
    if (!w) return;
    w.postMessage({ __uireactRun: 1, jsx: jsx == null ? '' : jsx, css: css || '' }, '*');
  }, [jsx, css]);

  // Re-send the code whenever it changes or an explicit run/replay is requested.
  // (The sandbox buffers it if the CDN libraries are not loaded yet.)
  useEffect(() => {
    setLogs([]);
    if (readyRef.current) postCode();
  }, [runNonce, jsx, css, postCode]);

  useEffect(() => {
    function onMsg(e) {
      const d = e.data;
      if (!d || !d.__uireact) return;
      if (d.ready) { readyRef.current = true; postCode(); return; }
      setLogs((prev) => prev.concat({ level: d.level, text: d.text }).slice(-60));
    }
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, [postCode]);

  const errCount = logs.filter((l) => l.level === 'error').length;

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-line px-3 py-1.5 text-[11px] uppercase tracking-wide text-inkfaint">
        <span>Live preview</span>
        {errCount > 0 && <span className="text-rose">{errCount} error{errCount > 1 ? 's' : ''}</span>}
      </div>
      <iframe
        ref={iframeRef}
        title="React preview"
        sandbox="allow-scripts allow-modals"
        src="/preview-sandbox.html"
        onLoad={() => { readyRef.current = true; setLogs([]); postCode(); }}
        className="min-h-[260px] flex-1 rounded-b-none bg-white"
        style={{ width: '100%', border: 'none' }}
      />
      {logs.length > 0 && (
        <div className="scroll-thin max-h-28 overflow-auto border-t border-line bg-codebg px-3 py-2 font-mono text-[11px] leading-5">
          {logs.map((l, i) => (
            <div key={i} className={l.level === 'error' ? 'text-rose' : l.level === 'warn' ? 'text-amber' : 'text-inksoft'}>
              <span className="text-inkfaint">{l.level}</span> {l.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
