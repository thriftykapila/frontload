import { useMemo, useState } from 'react';
import { highlight } from '../../lib/highlight.js';
import { extractAnnotations } from '../../lib/annotateCode.js';

// Renders a solution as syntax-highlighted, read-only code with two extras:
//  • hover annotations — lines whose preceding `//` comment was lifted out get
//    an amber rail + ⓘ; hovering/focusing reveals the explanation.
//  • code folding — a chevron appears on hover over a line number that opens a
//    multi-line bracket block (function/object/array/JSX); clicking collapses
//    the range to a "⋯ N lines" placeholder, like VS Code. Read-only line divs
//    make this safe (unlike a textarea, which can't hide lines).
export default function AnnotatedCode({ code, lang = 'javascript', className = '' }) {
  const { lines, notes } = extractAnnotations(code);
  const folds = useMemo(() => computeFolds(lines), [code]); // { startIdx: endIdx }
  const [open, setOpen] = useState(null); // line index whose note is shown
  const [folded, setFolded] = useState(() => new Set()); // collapsed start indices
  const annotated = Object.keys(notes).length > 0;
  const foldable = Object.keys(folds).length > 0;

  const toggleFold = (i) =>
    setFolded((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i); else next.add(i);
      return next;
    });

  // Walk the lines, skipping the interior of any collapsed range.
  const rows = [];
  let i = 0;
  while (i < lines.length) {
    rows.push(renderLine(i));
    if (folded.has(i) && folds[i] !== undefined) {
      const end = folds[i];
      rows.push(
        <div key={'fold-' + i} className="flex">
          <span className="sticky left-0 z-10 select-none border-r border-line/60 bg-codebg" style={{ minWidth: '3rem' }} aria-hidden="true" />
          <button
            onClick={() => toggleFold(i)}
            className="flex-1 py-0.5 pl-3 pr-3 text-left text-inkfaint transition hover:text-amber"
          >
            ⋯ {end - i} line{end - i === 1 ? '' : 's'} hidden — click to expand
          </button>
        </div>
      );
      i = end + 1;
    } else {
      i++;
    }
  }

  function renderLine(idx) {
    const ln = lines[idx];
    const note = notes[idx];
    const canFold = folds[idx] !== undefined;
    const isFolded = folded.has(idx);
    const html = ln.comment
      ? '<span class="tok-comment">' + escapeHtml(ln.text) + '</span>'
      : (highlight(ln.text, lang) || '\u200b');
    return (
      <div
        key={idx}
        className={'group/line relative flex ' + (note ? 'cursor-help' : '')}
        tabIndex={note ? 0 : -1}
        onMouseEnter={note ? () => setOpen(idx) : undefined}
        onMouseLeave={note ? () => setOpen((o) => (o === idx ? null : o)) : undefined}
        onFocus={note ? () => setOpen(idx) : undefined}
        onBlur={note ? () => setOpen((o) => (o === idx ? null : o)) : undefined}
      >
        <span
          className="sticky left-0 z-10 flex select-none items-center border-r border-line/60 bg-codebg pl-0.5 pr-1.5"
          style={{ minWidth: '3rem' }}
        >
          {canFold ? (
            <button
              onClick={() => toggleFold(idx)}
              className={
                'flex h-4 w-4 shrink-0 items-center justify-center text-inkfaint transition hover:text-amber ' +
                (isFolded ? 'text-amber opacity-100' : 'opacity-0 group-hover/line:opacity-100')
              }
              title={isFolded ? 'Expand the range' : 'Collapse the range'}
              aria-label={isFolded ? 'Expand the range' : 'Collapse the range'}
              aria-expanded={!isFolded}
            >
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden="true" className={'transition-transform ' + (isFolded ? '-rotate-90' : '')}>
                <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          ) : (
            <span className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span className="flex-1 pl-1 text-right tabular-nums text-inkfaint/40" aria-hidden="true">{idx + 1}</span>
        </span>
        <code
          className={'flex-1 py-0.5 pl-3 pr-3 ' + (note ? '-ml-0.5 border-l-2 border-amber/70 bg-amber/[0.06] pl-[calc(0.75rem-2px)]' : '')}
          dangerouslySetInnerHTML={{ __html: html }}
        />
        {isFolded && <span className="select-none px-1 py-0.5 text-inkfaint/60" aria-hidden="true">⋯</span>}
        {note && (
          <>
            <span className="select-none px-2 py-0.5 text-amber/70" aria-hidden="true">ⓘ</span>
            <span
              role="note"
              className={
                'pointer-events-none absolute left-[3rem] top-full z-20 mt-0.5 max-w-md whitespace-normal rounded-lg border border-amber/40 bg-bg2 px-3 py-2 font-sans text-[12px] leading-snug text-inksoft shadow-xl transition-opacity ' +
                (open === idx ? 'opacity-100' : 'opacity-0')
              }
            >
              {note}
            </span>
          </>
        )}
      </div>
    );
  }

  return (
    <div className={'group/code scroll-thin overflow-auto rounded-md border border-line bg-codebg ' + className}>
      <pre className="m-0 min-w-max p-0 font-mono text-[12.5px] leading-6">{rows}</pre>
      {(annotated || foldable) && (
        <div className="border-t border-line px-3 py-1.5 text-[10px] text-inkfaint">
          {annotated && <span><span className="text-amber/70">ⓘ</span> hover a highlighted line for the step explanation</span>}
          {annotated && foldable && <span className="px-2">·</span>}
          {foldable && <span>hover a line number to fold a block</span>}
        </div>
      )}
    </div>
  );
}

// Detect foldable bracket ranges. Returns { startLineIdx: endLineIdx } for
// blocks that span more than one display line. Brackets inside strings,
// template literals and trailing comments are stripped first so they don't
// throw off the depth count.
export function computeFolds(lines) {
  const OPEN = '([{';
  const CLOSE = ')]}';
  const ranges = {};
  const stack = [];
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].comment) continue;
    const s = stripLiterals(lines[i].text);
    for (let k = 0; k < s.length; k++) {
      const ch = s[k];
      if (OPEN.indexOf(ch) !== -1) stack.push(i);
      else if (CLOSE.indexOf(ch) !== -1) {
        const startLine = stack.pop();
        if (startLine !== undefined && startLine < i) {
          if (ranges[startLine] === undefined || i > ranges[startLine]) ranges[startLine] = i;
        }
      }
    }
  }
  return ranges;
}

function stripLiterals(s) {
  return s
    .replace(/\\./g, '__')
    .replace(/'[^']*'/g, "''")
    .replace(/"[^"]*"/g, '""')
    .replace(/`[^`]*`/g, '``')
    .replace(/\/\/.*$/, '');
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
