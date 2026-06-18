import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useFocusTrap } from '../lib/a11y.js';

const ConfirmCtx = createContext(() => Promise.resolve(false));
export const useConfirm = () => useContext(ConfirmCtx);

export function ConfirmProvider({ children }) {
  const [state, setState] = useState(null);
  const dialogRef = useRef(null);

  const confirm = useCallback(
    (opts) => new Promise((resolve) => setState({ ...opts, resolve })),
    []
  );

  const settle = useCallback(
    (val) => {
      setState((s) => {
        if (s) s.resolve(val);
        return null;
      });
    },
    []
  );

  // focus trap + restore + Escape-to-cancel
  useFocusTrap(dialogRef, !!state, () => settle(false));

  // Enter confirms (when focus is on the dialog, not while typing elsewhere)
  useEffect(() => {
    if (!state) return;
    const onKey = (e) => {
      if (e.key === 'Enter' && dialogRef.current && dialogRef.current.contains(document.activeElement)) {
        settle(true);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [state, settle]);

  return (
    <ConfirmCtx.Provider value={confirm}>
      {children}
      {state && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onMouseDown={(e) => { if (e.target === e.currentTarget) settle(false); }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={state.title ? 'confirm-title' : undefined}
            aria-label={state.title ? undefined : 'Confirm'}
            aria-describedby={state.message ? 'confirm-desc' : undefined}
            className="modal-in w-full max-w-sm rounded-2xl border border-line bg-bg2 p-5 shadow-2xl"
          >
            {state.title && <h2 id="confirm-title" className="font-display text-lg font-semibold text-ink">{state.title}</h2>}
            {state.message && <p id="confirm-desc" className="mt-1.5 text-sm leading-relaxed text-inksoft">{state.message}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => settle(false)}
                className="rounded-lg border border-line bg-bg3 px-4 py-2 text-sm text-inksoft hover:text-ink"
              >
                {state.cancelText || 'Cancel'}
              </button>
              <button
                data-autofocus
                onClick={() => settle(true)}
                className={
                  'rounded-lg px-4 py-2 text-sm font-semibold ' +
                  (state.danger ? 'bg-rose text-white hover:opacity-90' : 'bg-amber text-bg hover:bg-amber2')
                }
              >
                {state.confirmText || 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmCtx.Provider>
  );
}
