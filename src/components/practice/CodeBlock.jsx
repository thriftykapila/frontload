import { useState } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { highlight } from '../../lib/highlight.js';

// A code block that preserves line breaks, WRAPS long lines (so it never
// overflows its container), and offers a Copy button.
export default function CodeBlock({ code, className = '', language = 'jsx' }) {
  const [copied, setCopied] = useState(false);
  const toast = useToast();

  function copy() {
    try {
      navigator.clipboard.writeText(code);
      setCopied(true);
      if (toast) toast('Copied to clipboard', 'success');
      setTimeout(() => setCopied(false), 1200);
    } catch (e) {
      /* ignore */
    }
  }

  return (
    <div className={'relative rounded-lg border border-line bg-codebg ' + className}>
      <button
        onClick={copy}
        className="absolute right-2 top-2 z-10 rounded border border-line bg-bg3/90 px-2 py-1 text-[11px] text-inksoft backdrop-blur hover:text-ink"
      >
        {copied ? 'Copied ✓' : 'Copy'}
      </button>
      <pre
        className="scroll-thin m-0 overflow-x-auto whitespace-pre-wrap break-words p-4 pr-16 font-mono text-[12.5px] leading-5 text-ink"
        dangerouslySetInnerHTML={{ __html: highlight(code, language) }}
      />
    </div>
  );
}
