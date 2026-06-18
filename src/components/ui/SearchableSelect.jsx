import { useEffect, useRef, useState } from 'react';

// Accessible custom dropdown: a trigger button + a popover listbox with an
// optional search box (shown when the list is long). Replaces native <select>
// so long option lists (80 drills, 50 UI builds…) are filterable and themed.
// Keyboard: ↑/↓ move, Enter selects, Esc closes, type to filter, Home/End jump.
export default function SearchableSelect({
  value,
  onChange,
  options,
  ariaLabel,
  placeholder = 'Select…',
  searchThreshold = 8,
  className = '',
  buttonClassName = '',
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const rootRef = useRef(null);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const selected = options.find((o) => o.value === value);
  const showSearch = options.length > searchThreshold;
  const filtered = q
    ? options.filter((o) => o.label.toLowerCase().includes(q.toLowerCase()))
    : options;

  useEffect(() => {
    if (!open) return;
    setQ('');
    const i = options.findIndex((o) => o.value === value);
    setActive(i >= 0 ? i : 0);
    const t = setTimeout(() => {
      if (showSearch && inputRef.current) inputRef.current.focus();
      else if (listRef.current) listRef.current.focus();
    }, 0);
    return () => clearTimeout(t);
     
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => { if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  useEffect(() => { setActive((a) => Math.min(a, Math.max(0, filtered.length - 1))); }, [q, filtered.length]);

  useEffect(() => {
    if (!open || !listRef.current) return;
    const el = listRef.current.querySelector('[data-active="true"]');
    if (el) el.scrollIntoView({ block: 'nearest' });
  }, [active, open]);

  function choose(o) { if (!o) return; onChange(o.value); setOpen(false); }

  function onKey(e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(filtered.length - 1, a + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); choose(filtered[active]); }
    else if (e.key === 'Escape') { e.preventDefault(); setOpen(false); }
    else if (e.key === 'Home') { e.preventDefault(); setActive(0); }
    else if (e.key === 'End') { e.preventDefault(); setActive(filtered.length - 1); }
  }

  return (
    <div ref={rootRef} className={'relative ' + className}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => { if (!open && (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setOpen(true); } }}
        className={'flex w-full items-center gap-2 rounded-md border border-line bg-bg px-2.5 py-2 text-left text-sm text-ink outline-none transition focus:border-amber/50 ' + buttonClassName}
      >
        <span className="flex-1 truncate">{selected ? selected.label : placeholder}</span>
        <svg className={'shrink-0 transition ' + (open ? 'rotate-180' : '')} width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      {open && (
        <div className="absolute z-30 mt-1 w-full min-w-[15rem] max-w-[min(30rem,92vw)] overflow-hidden rounded-lg border border-line bg-bg2 shadow-2xl">
          {showSearch && (
            <div className="border-b border-line p-2">
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={onKey}
                placeholder="Search…"
                aria-label="Filter options"
                className="w-full rounded-md border border-line bg-bg px-2.5 py-1.5 text-sm text-ink outline-none focus:border-amber/50"
              />
            </div>
          )}
          <ul
            ref={listRef}
            role="listbox"
            aria-label={ariaLabel}
            tabIndex={-1}
            onKeyDown={onKey}
            className="scroll-thin max-h-72 overflow-auto py-1 outline-none"
          >
            {filtered.length === 0 && <li className="px-3 py-2 text-sm text-inkfaint">No matches</li>}
            {filtered.map((o, i) => (
              <li
                key={o.value}
                role="option"
                aria-selected={o.value === value}
                data-active={i === active}
                onMouseEnter={() => setActive(i)}
                onClick={() => choose(o)}
                className={
                  'flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-sm transition ' +
                  (i === active ? 'bg-amber/15 text-amber' : 'text-inksoft') +
                  (o.value === value ? ' font-semibold' : '')
                }
              >
                <span className={'w-3 shrink-0 ' + (o.value === value ? 'text-amber' : 'text-transparent')}>✓</span>
                <span className="truncate">{o.label}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
