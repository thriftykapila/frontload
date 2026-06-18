import { createContext, useCallback, useContext, useState } from 'react';

const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);

const ACCENT = {
  success: 'border-l-green',
  error: 'border-l-rose',
  info: 'border-l-amber',
};
const ICON = { success: '✓', error: '!', info: '•' };

function Toast({ message, type, onClose }) {
  const assertive = type === 'error';
  return (
    <div
      role={assertive ? 'alert' : 'status'}
      aria-live={assertive ? 'assertive' : 'polite'}
      className={
        'toast-in pointer-events-auto flex items-start gap-2 rounded-lg border border-line border-l-2 bg-bg2 px-3 py-2 text-sm text-ink shadow-lg ' +
        (ACCENT[type] || ACCENT.info)
      }
    >
      <span aria-hidden="true" className={'mt-0.5 text-xs ' + (type === 'success' ? 'text-green' : type === 'error' ? 'text-rose' : 'text-amber')}>
        {ICON[type] || ICON.info}
      </span>
      <span className="flex-1 leading-snug">{message}</span>
      <button onClick={onClose} className="-mr-1 shrink-0 text-inkfaint hover:text-ink" aria-label="Dismiss notification">×</button>
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const remove = useCallback((id) => setToasts((ts) => ts.filter((t) => t.id !== id)), []);
  const toast = useCallback(
    (message, type = 'info') => {
      const id = Date.now() + Math.random();
      setToasts((ts) => [...ts, { id, message, type }]);
      setTimeout(() => remove(id), 3000);
    },
    [remove]
  );

  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div aria-live="polite" aria-relevant="additions" className="pointer-events-none fixed right-3 top-3 z-[100] flex w-[min(90vw,300px)] flex-col gap-2">
        {toasts.map((t) => (
          <Toast key={t.id} message={t.message} type={t.type} onClose={() => remove(t.id)} />
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
