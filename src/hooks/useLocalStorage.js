import { useState, useCallback } from 'react';

// Safe localStorage-backed state. Falls back to in-memory if storage is
// unavailable (private mode, sandboxed iframe, etc.).
export function useLocalStorage(key, initialValue) {
  const [stored, setStored] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key);
      return raw != null ? JSON.parse(raw) : initialValue;
    } catch (e) {
      return initialValue;
    }
  });

  const setValue = useCallback(
    (value) => {
      setStored((prev) => {
        const next = typeof value === 'function' ? value(prev) : value;
        try {
          window.localStorage.setItem(key, JSON.stringify(next));
        } catch (e) {
          /* ignore write failures */
        }
        return next;
      });
    },
    [key]
  );

  return [stored, setValue];
}
