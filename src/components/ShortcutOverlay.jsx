import { useEffect, useRef, useState } from 'react';
import { useFocusTrap } from '../lib/a11y.js';

const GROUPS = [
  {
    title: 'Global',
    items: [
      ['⌘/Ctrl + K', 'Search everything (concepts, drills, challenges, cases, questions)'],
      ['?', 'Open / close this shortcuts help'],
      ['Esc', 'Close dialogs & overlays'],
    ],
  },
  {
    title: 'Code editors (Coding, Debug, UI Build, CSS)',
    items: [
      ['Tab', 'Insert two spaces'],
      ['⌘/Ctrl + Enter', 'Run (or run tests / submit)'],
    ],
  },
  {
    title: 'UI Build & CSS Challenge',
    items: [
      ['Run', 'Re-render the live preview'],
      ['Submit', 'Reveal the target & self-review'],
      ['Esc', 'Exit Focus / full-view'],
    ],
  },
  {
    title: 'Mock Interview',
    items: [
      ['Pause / Resume', 'Stop or restart the round clock'],
      ['Phase buttons', 'Move warm-up → coding → design'],
    ],
  },
];

export default function ShortcutOverlay() {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef(null);

  useFocusTrap(dialogRef, open, () => setOpen(false));

  useEffect(() => {
    function onKey(e) {
      const t = e.target;
      const typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
      if (e.key === '?' && !typing) {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        title="Keyboard shortcuts (?)"
        aria-label="Keyboard shortcuts"
        aria-haspopup="dialog"
        aria-expanded={open}
        className="fixed bottom-4 right-4 z-40 grid h-9 w-9 place-items-center rounded-full border border-line bg-bg2/90 text-sm font-semibold text-inksoft shadow-lg backdrop-blur transition hover:text-amber"
      >
        <span aria-hidden="true">?</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[115] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}
        >
          <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="shortcuts-title" className="modal-in w-full max-w-lg rounded-2xl border border-line bg-bg2 p-5 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <h2 id="shortcuts-title" className="font-display text-lg font-semibold text-ink">Keyboard shortcuts</h2>
              <button onClick={() => setOpen(false)} className="text-inkfaint hover:text-ink" aria-label="Close keyboard shortcuts"><span aria-hidden="true">×</span></button>
            </div>
            <div className="space-y-4">
              {GROUPS.map((g) => (
                <div key={g.title}>
                  <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-amber">{g.title}</div>
                  <ul className="space-y-1.5">
                    {g.items.map(([k, d]) => (
                      <li key={k} className="flex items-center justify-between gap-3 text-sm">
                        <span className="text-inksoft">{d}</span>
                        <kbd className="shrink-0 rounded-md border border-line bg-bg3 px-2 py-0.5 font-mono text-[11px] text-ink">{k}</kbd>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <p className="mt-4 text-[11px] text-inkfaint">Press <kbd className="rounded border border-line bg-bg3 px-1 font-mono">?</kbd> anytime to toggle this panel.</p>
          </div>
        </div>
      )}
    </>
  );
}
