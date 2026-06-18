import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { searchAll } from '../data/searchIndex.js';
import { lookupSymbol } from '../data/jsReference.js';
import { buildCommands, matchCommands } from '../lib/commands.js';
import { useFocusTrap } from '../lib/a11y.js';

const GROUP_TONE = {
  Commands: 'text-amber',
  Learn: 'text-teal',
  'Coding Drills': 'text-amber',
  'UI Build': 'text-violet',
  'CSS Challenge': 'text-violet',
  Debug: 'text-rose',
  'System Design': 'text-teal',
  Behavioral: 'text-amber',
  'Trade-offs': 'text-violet',
  'Performance Lab': 'text-rose',
  'Guess the Output': 'text-amber',
  'MCQ Quiz': 'text-amber',
  Resources: 'text-inksoft',
  'Go to': 'text-inkfaint',
};

function Highlight({ text, q }) {
  const t = (q || '').trim().split(/\s+/)[0];
  if (!t) return <>{text}</>;
  const i = text.toLowerCase().indexOf(t.toLowerCase());
  if (i === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="bg-transparent text-amber">{text.slice(i, i + t.length)}</mark>
      {text.slice(i + t.length)}
    </>
  );
}

export default function Spotlight({ onNavigate }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const dialogRef = useRef(null);

  const commands = useMemo(() => buildCommands({ navigate: onNavigate }), [onNavigate]);
  const results = useMemo(() => {
    if (!open) return [];
    const content = searchAll(q, 40);
    const cmds = matchCommands(commands, q).map((c) => ({
      key: 'cmd:' + c.id, group: 'Commands', type: 'command', title: c.label, sub: c.hint, run: c.run,
    }));
    // when searching, show only a few top commands so content isn't buried
    const limited = q.trim() ? cmds.slice(0, 5) : cmds;
    return [...limited, ...content];
  }, [open, q, commands]);

  const close = useCallback(() => { setOpen(false); setQ(''); setActive(0); }, []);
  const openIt = useCallback(() => { setOpen(true); setQ(''); setActive(0); }, []);

  // Syntax peek: if the query names a built-in method/keyword, show a quick-info
  // card (signature + summary + example) above the results, like an IDE hover.
  const peek = useMemo(() => (open && q.trim() ? lookupSymbol(q) : null), [open, q]);

  // trap focus within the search dialog and restore it on close
  useFocusTrap(dialogRef, open, close);

  // global open: Cmd/Ctrl-K, or a button elsewhere dispatching 'ffm:search'
  useEffect(() => {
    const onKey = (e) => {
      const k = e.key.toLowerCase();
      if ((e.metaKey || e.ctrlKey) && k === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
        setQ('');
        setActive(0);
      }
    };
    const onEvt = () => openIt();
    window.addEventListener('keydown', onKey);
    window.addEventListener('ffm:search', onEvt);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('ffm:search', onEvt);
    };
  }, [openIt]);

  useEffect(() => {
    if (open && inputRef.current) inputRef.current.setAttribute('data-autofocus', 'true');
  }, [open]);

  // keep active item in view
  useEffect(() => {
    if (!open || !listRef.current) return;
    const el = listRef.current.querySelector('[data-active="true"]');
    if (el) el.scrollIntoView({ block: 'nearest' });
  }, [active, open, results]);

  const select = useCallback(
    (entry) => {
      if (!entry) return;
      close();
      if (entry.type === 'command') { try { entry.run(); } catch (e) { /* ignore */ } return; }
      if (entry.type === 'resource') {
        try { window.open(entry.url, '_blank', 'noopener'); } catch (e) { /* ignore */ }
        return;
      }
      onNavigate(entry);
    },
    [close, onNavigate]
  );

  function onInputKey(e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); select(results[active]); }
    else if (e.key === 'Escape') { e.preventDefault(); close(); }
  }

  if (!open) return null;

  // group consecutive results by group label (already sorted)
  let lastGroup = null;
  const activeId = results[active] ? 'spotlight-opt-' + active : undefined;

  return (
    <div className="fixed inset-0 z-[120] flex items-start justify-center px-4 pt-[12vh]" role="dialog" aria-modal="true" aria-label="Search Frontload">
      <div className="absolute inset-0 bg-bg/70 backdrop-blur-sm" onClick={close} />
      <div ref={dialogRef} className="modal-in relative w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-bg2 shadow-2xl">
        <div className="flex items-center gap-2 border-b border-line px-4">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" className="shrink-0 text-inkfaint">
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
            <path d="M20 20l-3-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => { setQ(e.target.value); setActive(0); }}
            onKeyDown={onInputKey}
            placeholder="Search concepts, drills, challenges, cases, questions…"
            className="w-full bg-transparent py-3.5 text-[15px] text-ink outline-none focus:outline-none focus-visible:outline-none placeholder:text-inkfaint"
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="spotlight-listbox"
            aria-activedescendant={activeId}
            aria-autocomplete="list"
            aria-label="Search"
            autoComplete="off"
            spellCheck="false"
          />
          <kbd className="hidden shrink-0 rounded border border-line px-1.5 py-0.5 text-[10px] text-inkfaint sm:block">esc</kbd>
        </div>

        <div ref={listRef} id="spotlight-listbox" role="listbox" aria-label="Search results" className="scroll-thin max-h-[52vh] overflow-y-auto py-1">
          {peek && (
            <div className="mx-2 mb-1 mt-1 rounded-xl border border-violet/30 bg-violet/[0.06] p-3">
              <div className="flex items-center gap-2">
                <span className="rounded bg-violet/15 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-violet">
                  {peek.owner === 'keyword' ? 'keyword' : peek.owner === 'global' ? 'global' : peek.owner + ' · method'}
                </span>
                <code className="font-mono text-[12.5px] text-ink">{peek.sig}</code>
              </div>
              <p className="mt-1.5 text-[13px] leading-relaxed text-inksoft">{peek.summary}</p>
              <pre className="scroll-thin mt-2 overflow-auto rounded-md border border-line bg-codebg px-2.5 py-1.5 font-mono text-[12px] leading-5 text-inksoft">{peek.ex}</pre>
              <div className="mt-2 flex items-center gap-4">
                {peek.lesson && (
                  <button
                    onClick={() => { close(); onNavigate({ type: 'lesson', slug: peek.lesson }); }}
                    className="text-[12px] font-semibold text-violet transition hover:text-amber"
                  >
                    Learn more →
                  </button>
                )}
                {peek.mdn && (
                  <a href={peek.mdn} target="_blank" rel="noopener noreferrer" className="text-[12px] text-inkfaint transition hover:text-inksoft">
                    MDN reference ↗
                  </a>
                )}
              </div>
            </div>
          )}
          {results.length === 0 && !peek && (
            <div className="px-4 py-8 text-center text-sm text-inkfaint">No matches for “{q}”.</div>
          )}
          {results.map((e, i) => {
            const showHeader = e.group !== lastGroup;
            lastGroup = e.group;
            const isActive = i === active;
            return (
              <div key={e.key}>
                {showHeader && (
                  <div role="presentation" className={'px-4 pb-1 pt-2.5 text-[10px] font-semibold uppercase tracking-wider ' + (GROUP_TONE[e.group] || 'text-inkfaint')}>
                    {e.group}
                  </div>
                )}
                <button
                  id={'spotlight-opt-' + i}
                  role="option"
                  aria-selected={isActive}
                  data-active={isActive ? 'true' : 'false'}
                  tabIndex={-1}
                  onMouseMove={() => setActive(i)}
                  onClick={() => select(e)}
                  className={'flex w-full items-center gap-3 rounded-lg px-4 py-2 text-left transition ' + (isActive ? 'bg-amber/10 ring-1 ring-inset ring-amber/40' : 'hover:bg-bg3')}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm text-ink"><Highlight text={e.title} q={q} /></span>
                    {e.sub && <span className="block truncate text-[11px] text-inkfaint">{e.sub}{e.group ? ' · ' + e.group : ''}</span>}
                  </span>
                  {e.type === 'resource' && <span className="shrink-0 text-[10px] text-inkfaint">↗ <span className="sr-only">opens in a new tab</span><span aria-hidden="true">link</span></span>}
                  {isActive && e.type !== 'resource' && <span aria-hidden="true" className="shrink-0 text-inkfaint">↵</span>}
                </button>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between border-t border-line px-4 py-2 text-[11px] text-inkfaint">
          <span aria-live="polite" aria-atomic="true">{results.length} result{results.length === 1 ? '' : 's'}</span>
          <span className="flex items-center gap-2" aria-hidden="true">
            <kbd className="rounded border border-line px-1 py-0.5">↑↓</kbd> move
            <kbd className="rounded border border-line px-1 py-0.5">↵</kbd> open
            <kbd className="rounded border border-line px-1 py-0.5">⌘K</kbd> toggle
          </span>
        </div>
      </div>
    </div>
  );
}
