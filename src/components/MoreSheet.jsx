// Mobile "More" bottom sheet — opened from the bottom nav. Holds the secondary
// destinations (Articles, Resources, Library), search, theme, and the
// "Install / Download offline" action. Mobile-only; never rendered on desktop.
import { useEffect, useState } from 'react';
import ThemeToggle from './ThemeToggle.jsx';
import { getInstallPrompt, promptInstall } from '../lib/pwa.js';

const MORE_LINKS = [
  ['dashboard', 'Dashboard'],
  ['companies', 'Companies'],
  ['articles', 'Articles'],
  ['resources', 'Resources'],
  ['library', 'Library'],
  ['settings', 'Settings'],
];

export default function MoreSheet({ open, onClose, onChange }) {
  const [canInstall, setCanInstall] = useState(!!getInstallPrompt());
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const onInstallable = () => setCanInstall(true);
    const onInstalled = () => { setCanInstall(false); setInstalled(true); };
    window.addEventListener('ffm:installable', onInstallable);
    window.addEventListener('ffm:installed', onInstalled);
    return () => {
      window.removeEventListener('ffm:installable', onInstallable);
      window.removeEventListener('ffm:installed', onInstalled);
    };
  }, []);

  // Close on Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const go = (v) => { onChange(v); onClose(); };
  const doInstall = async () => {
    const outcome = await promptInstall();
    if (outcome === 'accepted') setInstalled(true);
    setCanInstall(!!getInstallPrompt());
  };

  return (
    <div className="fixed inset-0 z-[120] lg:hidden" role="dialog" aria-modal="true" aria-label="More">
      <button aria-label="Close menu" onClick={onClose} className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      <div
        className="absolute inset-x-0 bottom-0 rounded-t-2xl border-t border-line bg-bg2 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-2xl"
        style={{ animation: 'sheet-up 0.18s ease-out' }}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line" aria-hidden="true" />
        <div className="grid grid-cols-3 gap-2">
          {MORE_LINKS.map(([v, label]) => (
            <button
              key={v}
              onClick={() => go(v)}
              className="rounded-xl border border-line bg-bg3 px-3 py-3 text-sm font-medium text-ink transition active:scale-95"
            >
              {label}
            </button>
          ))}
        </div>

        <div className="mt-3 flex items-center gap-2">
          <button
            onClick={() => { onClose(); window.dispatchEvent(new CustomEvent('ffm:search')); }}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-line bg-bg3 px-3 py-3 text-sm font-medium text-ink transition active:scale-95"
          >
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" /><path d="M20 20l-3-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            Search
          </button>
          <div className="flex items-center justify-center rounded-xl border border-line bg-bg3 px-2 py-1">
            <ThemeToggle />
          </div>
        </div>

        {(canInstall || installed) && (
          <button
            onClick={doInstall}
            disabled={installed || !canInstall}
            className={
              'mt-3 flex w-full items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold transition active:scale-95 ' +
              (installed ? 'cursor-default border border-line bg-bg3 text-inkfaint' : 'bg-amber text-bg')
            }
          >
            {installed ? (
              'Installed — available offline ✓'
            ) : (
              <>
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                Install app · download offline
              </>
            )}
          </button>
        )}
        <p className="mt-2 text-center text-[11px] text-inkfaint">
          {canInstall
            ? 'Installs as an app and works fully offline.'
            : 'Add to Home Screen from your browser menu to use Frontload offline.'}
        </p>
      </div>
    </div>
  );
}
