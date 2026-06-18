import { useEffect, useId, useRef, useState } from 'react';

// Accessible hover/click dropdown for the header nav. Opens on click (and on
// hover for pointer users), closes on outside-click, Escape, or selection.
// Keyboard: Enter/Space/ArrowDown opens and focuses the first item.
// An item may carry a `submenu` array — hovering/clicking it opens a second
// panel to the right listing those entries (used for the practice modes).
export default function NavMenu({ label, active, items, onSelect }) {
  const [open, setOpen] = useState(false);
  const [openSub, setOpenSub] = useState(null); // key of the item whose submenu is open
  const wrapRef = useRef(null);
  const btnRef = useRef(null);
  const firstItemRef = useRef(null);
  const id = useId();
  const hoverTimer = useRef(null);
  const subTimer = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) { setOpen(false); setOpenSub(null); } };
    const onKey = (e) => { if (e.key === 'Escape') { if (openSub) { setOpenSub(null); } else { setOpen(false); btnRef.current && btnRef.current.focus(); } } };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey); };
  }, [open, openSub]);

  useEffect(() => {
    if (open && firstItemRef.current) firstItemRef.current.focus();
    if (!open) setOpenSub(null);
  }, [open]);

  const hoverCapable = () => typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(hover: hover)').matches;
  const openHover = () => { if (hoverCapable()) { clearTimeout(hoverTimer.current); setOpen(true); } };
  const closeHover = () => { if (hoverCapable()) { hoverTimer.current = setTimeout(() => { setOpen(false); setOpenSub(null); }, 140); } };

  const choose = (it) => { setOpen(false); setOpenSub(null); onSelect(it); };
  const enterSub = (it) => { clearTimeout(subTimer.current); setOpenSub(it.key || it.label); };
  const leaveSub = () => { subTimer.current = setTimeout(() => setOpenSub(null), 140); };

  return (
    <div ref={wrapRef} className="relative" onMouseEnter={openHover} onMouseLeave={closeHover}>
      <button
        ref={btnRef}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); } }}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={id}
        className={
          'flex items-center gap-1 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition sm:px-4 ' +
          (active ? 'bg-amber text-bg' : 'text-inksoft hover:text-ink')
        }
      >
        {label}
        <svg className={'transition ' + (open ? 'rotate-180' : '')} width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div
          id={id}
          role="menu"
          aria-label={label}
          className="modal-in absolute left-0 top-full z-50 mt-1.5 w-60 rounded-2xl border border-line bg-bg2 p-1.5 shadow-2xl"
        >
          {items.map((it, i) => {
            const hasSub = Array.isArray(it.submenu) && it.submenu.length > 0;
            const subOpen = hasSub && openSub === (it.key || it.label);
            return (
              <div key={it.key || it.label} className="relative" onMouseEnter={hasSub ? () => enterSub(it) : undefined} onMouseLeave={hasSub ? leaveSub : undefined}>
                <button
                  ref={i === 0 ? firstItemRef : null}
                  role={hasSub ? 'menuitem' : 'menuitem'}
                  aria-haspopup={hasSub ? 'menu' : undefined}
                  aria-expanded={hasSub ? subOpen : undefined}
                  onClick={() => (hasSub ? setOpenSub(subOpen ? null : (it.key || it.label)) : choose(it))}
                  className={
                    'flex w-full items-start gap-3 rounded-xl px-3 py-2 text-left transition hover:bg-bg3 ' +
                    (it.current || subOpen ? 'bg-amber/10' : '')
                  }
                >
                  {it.icon && <span className={'mt-0.5 shrink-0 ' + (it.current ? 'text-amber' : 'text-inkfaint')} aria-hidden="true">{it.icon}</span>}
                  <span className="min-w-0 flex-1">
                    <span className={'block text-sm font-medium ' + (it.current ? 'text-amber' : 'text-ink')}>{it.label}</span>
                    {it.desc && <span className="mt-0.5 block text-[11px] leading-snug text-inkfaint">{it.desc}</span>}
                  </span>
                  {hasSub && (
                    <svg className="mt-1 shrink-0 text-inkfaint" width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </button>

                {subOpen && (
                  <div
                    role="menu"
                    aria-label={it.label}
                    onMouseEnter={() => enterSub(it)}
                    onMouseLeave={leaveSub}
                    className="modal-in absolute left-full top-0 z-50 ml-1.5 max-h-[70vh] w-64 overflow-auto rounded-2xl border border-line bg-bg2 p-1.5 shadow-2xl"
                  >
                    {it.submenu.map((s) => (
                      <button
                        key={s.key || s.label}
                        role="menuitem"
                        onClick={() => choose(s)}
                        className={'flex w-full items-start gap-3 rounded-xl px-3 py-2 text-left transition hover:bg-bg3 ' + (s.current ? 'bg-amber/10' : '')}
                      >
                        {s.dot && <span className={'mt-1.5 h-2 w-2 shrink-0 rounded-full ' + s.dot} aria-hidden="true" />}
                        <span className="min-w-0">
                          <span className={'block text-sm font-medium ' + (s.current ? 'text-amber' : 'text-ink')}>{s.label}</span>
                          {s.desc && <span className="mt-0.5 block text-[11px] leading-snug text-inkfaint">{s.desc}</span>}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
