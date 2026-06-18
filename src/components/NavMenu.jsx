import { useEffect, useId, useRef, useState } from 'react';

// Accessible hover/click dropdown for the header nav. Opens on click (and on
// hover for pointer users), closes on outside-click, Escape, or selection.
// Keyboard: Enter/Space/ArrowDown opens and focuses the first item.
// An item may carry a `submenu` array — hovering/clicking it opens a second
// panel to the right listing those entries (used for the practice modes).
// An item (or submenu entry) of the form { heading: 'Label' } renders as a small
// non-interactive group label, so a flat list can be visually grouped.
// `compact` renders the trigger as a small chip (used by the context row).
export default function NavMenu({ label, active, items, onSelect, compact, mega, currentLabel }) {
  const [open, setOpen] = useState(false);
  const [openSub, setOpenSub] = useState(null); // key of the item whose submenu is open
  const wrapRef = useRef(null);
  const btnRef = useRef(null);
  const firstItemRef = useRef(null);
  const id = useId();
  const hoverTimer = useRef(null);
  const subTimer = useRef(null);

  const firstIdx = items.findIndex((x) => !x.heading);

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

  const Heading = ({ text }) => (
    <div className="px-3 pb-1 pt-2.5 font-mono text-[10px] uppercase tracking-wider text-inkfaint first:pt-1">{text}</div>
  );

  // Split a flat list (with { heading } markers) into groups for the mega layout.
  const toGroups = (list) => {
    const groups = [];
    let cur = null;
    for (const it of list) {
      if (it.heading) { cur = { heading: it.heading, items: [] }; groups.push(cur); }
      else { if (!cur) { cur = { heading: null, items: [] }; groups.push(cur); } cur.items.push(it); }
    }
    return groups;
  };

  // Subgroups as horizontal columns (GreatFrontend-style), each column a heading
  // with its options stacked vertically. Shared by the top-level mega dropdown
  // and a mega submenu.
  const MegaGrid = ({ list, withFirstRef }) => (
    <div className="grid grid-cols-2 gap-x-3 gap-y-3 sm:grid-cols-4">
      {toGroups(list).map((g, gi) => (
        <div key={g.heading || gi}>
          {g.heading && <div className="mb-1.5 px-1 font-mono text-[10px] uppercase tracking-wider text-inkfaint">{g.heading}</div>}
          <div className="flex flex-col gap-0.5">
            {g.items.map((it2, idx) => (
              <button
                key={it2.key || it2.label}
                ref={withFirstRef && gi === 0 && idx === 0 ? firstItemRef : null}
                role="menuitem"
                onClick={() => choose(it2)}
                className={'flex items-start gap-2 rounded-lg px-2 py-1.5 text-left transition hover:bg-bg3 ' + (it2.current ? 'bg-amber/10' : '')}
              >
                {it2.dot && <span className={'mt-1 h-2 w-2 shrink-0 rounded-full ' + it2.dot} aria-hidden="true" />}
                <span className="min-w-0">
                  <span className={'block text-[13px] font-medium leading-tight ' + (it2.current ? 'text-amber' : 'text-ink')}>{it2.label}</span>
                  {it2.desc && <span className="mt-0.5 block text-[10.5px] leading-snug text-inkfaint">{it2.desc}</span>}
                </span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );

  const triggerClass = compact
    ? ('inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[12px] font-medium transition ' +
       (open ? 'border-amber/50 text-ink' : 'border-line text-inksoft hover:text-ink'))
    : ('flex items-center gap-1 whitespace-nowrap rounded-full px-3.5 py-1 text-sm font-medium transition sm:px-4 ' +
       (active ? 'bg-amber text-bg' : 'text-inksoft hover:text-ink'));

  return (
    <div ref={wrapRef} className="relative" onMouseEnter={openHover} onMouseLeave={closeHover}>
      <button
        ref={btnRef}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); } }}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={id}
        className={triggerClass}
      >
        {label}
        <svg className={'transition ' + (open ? 'rotate-180' : '')} width={compact ? 11 : 13} height={compact ? 11 : 13} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {currentLabel && !open && (
        <span className="pointer-events-none absolute left-1/2 top-full z-40 mt-0.5 max-w-[8rem] -translate-x-1/2 truncate rounded-full border border-amber/30 bg-amber/[0.06] px-2 py-0 text-[9px] font-medium text-amber/90" title={currentLabel}>
          {currentLabel}
        </span>
      )}

      {open && mega && (
        <div
          id={id}
          role="menu"
          aria-label={label}
          className="modal-in absolute left-0 top-full z-50 mt-1.5 max-h-[80vh] w-[min(92vw,40rem)] overflow-auto rounded-2xl border border-line bg-bg2 p-3 shadow-2xl"
        >
          <MegaGrid list={items} withFirstRef />
        </div>
      )}

      {open && !mega && (
        <div
          id={id}
          role="menu"
          aria-label={label}
          className="modal-in absolute left-0 top-full z-50 mt-1.5 w-60 rounded-2xl border border-line bg-bg2 p-1.5 shadow-2xl"
        >
          {items.map((it, i) => {
            if (it.heading) return <Heading key={'h-' + it.heading} text={it.heading} />;
            const hasSub = Array.isArray(it.submenu) && it.submenu.length > 0;
            const subOpen = hasSub && openSub === (it.key || it.label);
            return (
              <div key={it.key || it.label} className="relative" onMouseEnter={hasSub ? () => enterSub(it) : undefined} onMouseLeave={hasSub ? leaveSub : undefined}>
                <button
                  ref={i === firstIdx ? firstItemRef : null}
                  role="menuitem"
                  aria-haspopup={hasSub ? 'menu' : undefined}
                  aria-expanded={hasSub ? subOpen : undefined}
                  onClick={() => (hasSub ? setOpenSub(subOpen ? null : (it.key || it.label)) : choose(it))}
                  className={
                    'flex w-full items-start gap-3 rounded-xl px-3 py-2 text-left transition hover:bg-bg3 ' +
                    (it.current || subOpen ? 'bg-amber/10' : '')
                  }
                >
                  {it.dot && <span className={'mt-1.5 h-2 w-2 shrink-0 rounded-full ' + it.dot} aria-hidden="true" />}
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

                {subOpen && it.mega && (
                  <div
                    role="menu"
                    aria-label={it.label}
                    onMouseEnter={() => enterSub(it)}
                    onMouseLeave={leaveSub}
                    className="modal-in absolute -top-12 left-full z-50 ml-1.5 max-h-[80vh] w-[min(88vw,38rem)] overflow-auto rounded-2xl border border-line bg-bg2 p-3 shadow-2xl"
                  >
                    <MegaGrid list={it.submenu} />
                  </div>
                )}

                {subOpen && !it.mega && (
                  <div
                    role="menu"
                    aria-label={it.label}
                    onMouseEnter={() => enterSub(it)}
                    onMouseLeave={leaveSub}
                    className="modal-in absolute left-full top-0 z-50 ml-1.5 max-h-[70vh] w-64 overflow-auto rounded-2xl border border-line bg-bg2 p-1.5 shadow-2xl"
                  >
                    {it.submenu.map((s) => (
                      s.heading
                        ? <Heading key={'h-' + s.heading} text={s.heading} />
                        : (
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
                        )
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
