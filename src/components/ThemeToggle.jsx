import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

const currentTheme = () =>
  typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';

export default function ThemeToggle() {
  const [theme, setTheme] = useState(currentTheme);
  const animTimer = useRef(null);

  // Apply a theme. With a click `origin` and View Transitions support, the new
  // theme wipes in as a circle expanding from that point; otherwise it falls
  // back to a full-page crossfade, or an instant switch when motion is reduced.
  const applyTheme = useCallback((next, origin) => {
    if (next !== 'light' && next !== 'dark') return;
    const root = document.documentElement;
    const reduce =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)').matches || root.hasAttribute('data-reduce-motion')
        : false;
    const setAttr = () => {
      if (next === 'light') root.setAttribute('data-theme', 'light');
      else root.removeAttribute('data-theme');
    };
    try { localStorage.setItem('ffm_theme', next); } catch (e) { /* ignore */ }

    const supportsVT = typeof document !== 'undefined' && typeof document.startViewTransition === 'function';

    if (supportsVT && !reduce && origin) {
      // Suppress the standing color transition so the captured "new" snapshot
      // shows the final theme instantly rather than a mid-transition frame.
      root.classList.add('theme-instant');
      const cleanup = () => root.classList.remove('theme-instant');
      const vt = document.startViewTransition(() => {
        flushSync(() => setTheme(next)); // toggle the icon inside the snapshot
        setAttr();
      });
      vt.ready
        .then(() => {
          cleanup();
          const { x, y } = origin;
          const end = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
          document.documentElement.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
            { duration: 430, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' }
          );
        })
        .catch(cleanup);
      vt.finished.finally(cleanup);
      return;
    }

    // Fallback: full-page crossfade (no View Transitions, or no click origin),
    // or an instant switch when motion is reduced.
    if (!reduce) {
      root.classList.add('theme-anim');
      clearTimeout(animTimer.current);
      animTimer.current = setTimeout(() => root.classList.remove('theme-anim'), 360);
    }
    setAttr();
    setTheme(next);
  }, []);

  const toggle = useCallback(
    (origin) => applyTheme(currentTheme() === 'light' ? 'dark' : 'light', origin),
    [applyTheme]
  );

  // Command palette and Settings can change the theme too (no click origin →
  // these crossfade rather than reveal from a point).
  useEffect(() => {
    const onToggle = () => toggle();
    const onSet = (e) => { const t = e.detail && e.detail.theme; if (t === 'light' || t === 'dark') applyTheme(t); };
    window.addEventListener('ffm:toggle-theme', onToggle);
    window.addEventListener('ffm:set-theme', onSet);
    return () => {
      window.removeEventListener('ffm:toggle-theme', onToggle);
      window.removeEventListener('ffm:set-theme', onSet);
    };
  }, [toggle, applyTheme]);

  const isLight = theme === 'light';
  return (
    <button
      onClick={(e) => {
        let x = e.clientX;
        let y = e.clientY;
        if (!x && !y) {
          // keyboard activation has no pointer coords — reveal from the button
          const r = e.currentTarget.getBoundingClientRect();
          x = r.left + r.width / 2;
          y = r.top + r.height / 2;
        }
        toggle({ x, y });
      }}
      title={isLight ? 'Switch to dark' : 'Switch to light'}
      aria-label="Toggle light or dark theme"
      className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-bg2 text-inksoft transition hover:text-amber"
    >
      {isLight ? (
        <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        </svg>
      ) : (
        <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" />
        </svg>
      )}
    </button>
  );
}
