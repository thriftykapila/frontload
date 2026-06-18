import { useEffect, useRef, useState } from 'react';
import { highlight } from '../../lib/highlight.js';
import { readSettings, writeSettings } from '../../lib/settings.js';

// Shared text metrics so the highlight layer and the textarea align exactly.
const TXT = 'm-0 whitespace-pre py-3 pl-3 pr-3 font-mono leading-6';

const PAIRS = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'", '`': '`' };
const CLOSERS = new Set([')', ']', '}', '"', "'", '`']);
const OPENERS = new Set(['(', '[', '{']);

// Comment tokens per language for the toggle-comment command.
function lineCommentToken(language) {
  if (language === 'css') return null; // CSS has no line comment; skip
  if (language === 'html') return null;
  return '//';
}

export default function CodeEditor({ value, onChange, onRunTests, fill = false, language = 'jsx' }) {
  const gutRef = useRef(null);
  const hlRef = useRef(null);
  const taRef = useRef(null);
  // Caret operations queue a selection to restore after React re-renders the value.
  const pendingSel = useRef(null);

  const [fontSize, setFontSize] = useState(() => readSettings().editorFontSize || 13);
  useEffect(() => { writeSettings({ editorFontSize: fontSize }); }, [fontSize]);
  const [wrap, setWrap] = useState(false);
  const [pos, setPos] = useState({ line: 1, col: 1 });

  const lines = value.split('\n');
  const html = highlight(value, language) + (value.endsWith('\n') ? '\n' : '');

  // Restore caret/selection after a programmatic value change.
  useEffect(() => {
    if (pendingSel.current != null && taRef.current) {
      const { start, end } = pendingSel.current;
      taRef.current.selectionStart = start;
      taRef.current.selectionEnd = end;
      pendingSel.current = null;
      updateStatus(taRef.current);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  function setValueAndCaret(next, selStart, selEnd) {
    pendingSel.current = { start: selStart, end: selEnd == null ? selStart : selEnd };
    onChange(next);
  }

  function updateStatus(ta) {
    const upto = ta.value.slice(0, ta.selectionStart);
    const nl = upto.split('\n');
    setPos({ line: nl.length, col: nl[nl.length - 1].length + 1 });
  }

  function syncScroll(e) {
    const t = e.target;
    if (hlRef.current) {
      hlRef.current.scrollTop = t.scrollTop;
      hlRef.current.scrollLeft = t.scrollLeft;
    }
    if (gutRef.current) gutRef.current.scrollTop = t.scrollTop;
  }

  // ---- line helpers ----
  function lineBounds(text, pos) {
    const start = text.lastIndexOf('\n', pos - 1) + 1;
    let end = text.indexOf('\n', pos);
    if (end === -1) end = text.length;
    return { start, end };
  }
  function selectedLineRange(text, selStart, selEnd) {
    const first = text.lastIndexOf('\n', selStart - 1) + 1;
    let last = text.indexOf('\n', selEnd);
    if (last === -1) last = text.length;
    return { first, last };
  }

  function handleKeyDown(e) {
    const ta = e.target;
    const s = ta.selectionStart;
    const en = ta.selectionEnd;
    const hasSel = s !== en;
    const meta = e.metaKey || e.ctrlKey;

    // Run
    if (meta && e.key === 'Enter') {
      e.preventDefault();
      if (onRunTests) onRunTests();
      return;
    }

    // Toggle line comment: Cmd/Ctrl + /
    if (meta && e.key === '/') {
      const token = lineCommentToken(language);
      if (!token) return;
      e.preventDefault();
      const { first, last } = selectedLineRange(value, s, en);
      const block = value.slice(first, last);
      const blockLines = block.split('\n');
      const allCommented = blockLines.every((l) => l.trim() === '' || l.trimStart().startsWith(token + ' ') || l.trimStart().startsWith(token));
      let delta0 = 0;
      let deltaTotal = 0;
      const out = blockLines.map((l, idx) => {
        if (l.trim() === '') return l;
        const indent = l.length - l.trimStart().length;
        if (allCommented) {
          // remove token (and one following space)
          const rest = l.slice(indent);
          let stripped = rest.startsWith(token + ' ') ? rest.slice(token.length + 1) : rest.slice(token.length);
          const removed = rest.length - stripped.length;
          if (idx === 0) delta0 -= removed;
          deltaTotal -= removed;
          return l.slice(0, indent) + stripped;
        } else {
          const added = token.length + 1;
          if (idx === 0) delta0 += added;
          deltaTotal += added;
          return l.slice(0, indent) + token + ' ' + l.slice(indent);
        }
      });
      const next = value.slice(0, first) + out.join('\n') + value.slice(last);
      setValueAndCaret(next, Math.max(first, s + delta0), en + deltaTotal);
      return;
    }

    // Duplicate line/selection: Cmd/Ctrl + D
    if (meta && (e.key === 'd' || e.key === 'D')) {
      e.preventDefault();
      if (hasSel) {
        const seg = value.slice(s, en);
        const next = value.slice(0, en) + seg + value.slice(en);
        setValueAndCaret(next, en, en + seg.length);
      } else {
        const { start, end } = lineBounds(value, s);
        const lineText = value.slice(start, end);
        const next = value.slice(0, end) + '\n' + lineText + value.slice(end);
        const caret = s + (end - start) + 1;
        setValueAndCaret(next, caret, caret);
      }
      return;
    }

    // Move line(s) up/down: Alt + ArrowUp / ArrowDown
    if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
      const arr = value.split('\n');
      // figure out which line indices the selection covers
      const before = value.slice(0, s).split('\n').length - 1;
      const after = value.slice(0, en).split('\n').length - 1;
      if (e.key === 'ArrowUp') {
        if (before === 0) return;
        const moved = arr.splice(before, after - before + 1);
        arr.splice(before - 1, 0, ...moved);
      } else {
        if (after === arr.length - 1) return;
        const moved = arr.splice(before, after - before + 1);
        arr.splice(before + 1, 0, ...moved);
      }
      const next = arr.join('\n');
      // recompute caret offset by shifting one line up/down
      const shift = (e.key === 'ArrowUp' ? -1 : 1);
      const lineLenAdjust = shift * 0; // approximate; recompute via line starts
      // recompute absolute positions
      const startsOf = (text) => {
        const res = [0];
        for (let i = 0; i < text.length; i++) if (text[i] === '\n') res.push(i + 1);
        return res;
      };
      const oldStarts = startsOf(value);
      const newStarts = startsOf(next);
      const newFirst = before + shift;
      const colS = s - oldStarts[before];
      const colE = en - oldStarts[after];
      const ns = newStarts[newFirst] + colS;
      const ne = newStarts[newFirst + (after - before)] + colE;
      setValueAndCaret(next, ns, ne);
      return;
    }

    // Smart Home: jump to first non-whitespace, then column 0
    if (e.key === 'Home' && !e.shiftKey) {
      const { start } = lineBounds(value, s);
      const lineText = value.slice(start);
      const firstNonWs = start + (lineText.length - lineText.trimStart().length);
      if (s !== firstNonWs) {
        e.preventDefault();
        setValueAndCaret(value, firstNonWs, firstNonWs);
      }
      return;
    }

    // Tab / Shift+Tab — indent/outdent
    if (e.key === 'Tab') {
      e.preventDefault();
      if (hasSel || e.shiftKey) {
        const { first, last } = selectedLineRange(value, s, en);
        const block = value.slice(first, last);
        const blockLines = block.split('\n');
        if (e.shiftKey) {
          let removedFirst = 0;
          let removedTotal = 0;
          const out = blockLines.map((l, idx) => {
            let rm = 0;
            if (l.startsWith('  ')) rm = 2;
            else if (l.startsWith(' ')) rm = 1;
            else if (l.startsWith('\t')) rm = 1;
            if (idx === 0) removedFirst = rm;
            removedTotal += rm;
            return l.slice(rm);
          });
          const next = value.slice(0, first) + out.join('\n') + value.slice(last);
          setValueAndCaret(next, Math.max(first, s - removedFirst), en - removedTotal);
        } else {
          const out = blockLines.map((l) => '  ' + l);
          const next = value.slice(0, first) + out.join('\n') + value.slice(last);
          setValueAndCaret(next, s + 2, en + 2 * blockLines.length);
        }
      } else {
        const next = value.slice(0, s) + '  ' + value.slice(en);
        setValueAndCaret(next, s + 2, s + 2);
      }
      return;
    }

    // Enter — auto-indent (and expand bracket pair onto its own line)
    if (e.key === 'Enter') {
      const { start } = lineBounds(value, s);
      const lineText = value.slice(start, s);
      const indent = lineText.slice(0, lineText.length - lineText.trimStart().length);
      const prevChar = value[s - 1];
      const nextChar = value[s];
      e.preventDefault();
      if (OPENERS.has(prevChar) && PAIRS[prevChar] === nextChar) {
        // split the pair: cursor on a new indented line, closer dedented below
        const inner = '\n' + indent + '  ';
        const outer = '\n' + indent;
        const next = value.slice(0, s) + inner + outer + value.slice(en);
        const caret = s + inner.length;
        setValueAndCaret(next, caret, caret);
      } else {
        const extra = OPENERS.has(prevChar) ? '  ' : '';
        const insert = '\n' + indent + extra;
        const next = value.slice(0, s) + insert + value.slice(en);
        const caret = s + insert.length;
        setValueAndCaret(next, caret, caret);
      }
      return;
    }

    // Auto-close pairs / wrap selection / skip-over
    if (PAIRS[e.key]) {
      const open = e.key;
      const close = PAIRS[open];
      if (hasSel) {
        e.preventDefault();
        const seg = value.slice(s, en);
        const next = value.slice(0, s) + open + seg + close + value.slice(en);
        setValueAndCaret(next, s + 1, en + 1);
        return;
      }
      // For quotes: if the char under the caret is the same quote, skip over it
      if (!OPENERS.has(open) && value[s] === close) {
        e.preventDefault();
        setValueAndCaret(value, s + 1, s + 1);
        return;
      }
      e.preventDefault();
      const next = value.slice(0, s) + open + close + value.slice(en);
      setValueAndCaret(next, s + 1, s + 1);
      return;
    }

    // Skip over a closing bracket if it's already there
    if (CLOSERS.has(e.key) && value[s] === e.key && !hasSel) {
      e.preventDefault();
      setValueAndCaret(value, s + 1, s + 1);
      return;
    }

    // Backspace inside an empty pair removes both chars
    if (e.key === 'Backspace' && !hasSel) {
      const before = value[s - 1];
      const after = value[s];
      if (before && PAIRS[before] === after) {
        e.preventDefault();
        const next = value.slice(0, s - 1) + value.slice(s + 1);
        setValueAndCaret(next, s - 1, s - 1);
        return;
      }
    }
  }

  // Normalize tabs to spaces on paste.
  function handlePaste(e) {
    const text = e.clipboardData.getData('text');
    if (!text.includes('\t')) return;
    e.preventDefault();
    const ta = e.target;
    const s = ta.selectionStart;
    const en = ta.selectionEnd;
    const normalized = text.replace(/\t/g, '  ');
    const next = value.slice(0, s) + normalized + value.slice(en);
    setValueAndCaret(next, s + normalized.length, s + normalized.length);
  }

  const fs = fontSize + 'px';
  // Height tracks content so the gutter and code never desync: grow with the
  // line count up to a generous cap, then scroll inside. `fill` defers to the
  // parent (used by the coding editor that fills its column).
  const LINE_H = 24; // leading-6
  const rowH = fill ? undefined : Math.min(720, Math.max(320, lines.length * LINE_H + 24));

  return (
    <div className={'flex flex-col overflow-hidden rounded-md border border-line bg-codebg ' + (fill ? 'h-full' : '')}>
      <div className="flex items-center gap-1 border-b border-line px-3 py-1.5 text-[11px] text-inkfaint">
        <span className="font-mono uppercase tracking-wider">{language}</span>
        <span className="ml-auto flex items-center gap-1">
          <button data-compact onClick={() => setFontSize((n) => Math.max(11, n - 1))} className="rounded px-1.5 py-1 leading-none hover:bg-bg3 hover:text-ink" title="Decrease font size" aria-label="Decrease font size">A−</button>
          <button data-compact onClick={() => setFontSize((n) => Math.min(20, n + 1))} className="rounded px-1.5 py-1 leading-none hover:bg-bg3 hover:text-ink" title="Increase font size" aria-label="Increase font size">A+</button>
          <button data-compact onClick={() => setWrap((w) => !w)} className={'rounded px-1.5 py-1 leading-none hover:bg-bg3 hover:text-ink ' + (wrap ? 'text-amber' : '')} title="Toggle word wrap" aria-label="Toggle word wrap">wrap</button>
        </span>
      </div>
      <div className={'flex overflow-hidden ' + (fill ? 'flex-1' : '')} style={fill ? undefined : { height: rowH }}>
        <pre
          ref={gutRef}
          className="m-0 h-full select-none overflow-hidden border-r border-line/70 py-3 pl-3 pr-2.5 text-right font-mono leading-6"
          style={{ minWidth: '3rem', fontSize: fs }}
          aria-hidden="true"
        >
          {lines.map((_, i) => (
            <div key={i} className={i + 1 === pos.line ? 'text-ink' : 'text-inkfaint/40'}>{i + 1}</div>
          ))}
        </pre>
        <div className="relative h-full flex-1 overflow-hidden">
          <pre
            ref={hlRef}
            aria-hidden="true"
            className={'pointer-events-none absolute inset-0 overflow-hidden text-ink ' + TXT + (wrap ? ' whitespace-pre-wrap break-words' : '')}
            style={{ fontSize: fs }}
            dangerouslySetInnerHTML={{ __html: html }}
          />
          <textarea
            ref={taRef}
            value={value}
            onChange={(e) => { onChange(e.target.value); updateStatus(e.target); }}
            onKeyDown={handleKeyDown}
            onKeyUp={(e) => updateStatus(e.target)}
            onClick={(e) => updateStatus(e.target)}
            onPaste={handlePaste}
            onScroll={syncScroll}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            autoComplete="off"
            data-gramm="false"
            wrap={wrap ? 'soft' : 'off'}
            className={'scroll-thin absolute inset-0 resize-none overflow-auto bg-transparent text-transparent outline-none ' + TXT + (wrap ? ' whitespace-pre-wrap break-words' : '')}
            style={{ caretColor: 'rgb(var(--c-ink))', fontSize: fs }}
          />
        </div>
      </div>
      <div className="flex items-center gap-3 border-t border-line px-3 py-1 font-mono text-[10px] text-inkfaint">
        <span>Ln {pos.line}, Col {pos.col}</span>
        <span className="ml-auto">⌘/Ctrl+Enter run · ⌘/Ctrl+/ comment · ⌘/Ctrl+D dup · Alt+↑↓ move</span>
      </div>
    </div>
  );
}
