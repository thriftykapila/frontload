// Mobile-only bottom tab bar. Rendered only below the `lg` breakpoint
// (lg:hidden), so the desktop layout is completely unaffected. Mirrors the most
// useful top-nav destinations for thumb reach on phones.
import { useProgress } from '../context/ProgressContext.jsx';

const ICONS = {
  learn: (
    <path d="M4 5h10a3 3 0 0 1 3 3v11a2.5 2.5 0 0 0-2.5-2.5H4z M20 5H10" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" fill="none" />
  ),
  practice: (
    <path d="M8 6l-4 6 4 6 M16 6l4 6-4 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  ),
  browse: (
    <g stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round"><rect x="4" y="5" width="16" height="3.5" rx="1" /><rect x="4" y="11" width="16" height="3.5" rx="1" /><path d="M4 18h10" /></g>
  ),
  plan: (
    <g stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="5" width="16" height="16" rx="2" /><path d="M4 9h16 M8 3v4 M16 3v4 M9 14l2 2 4-4" /></g>
  ),
  companies: (
    <g stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinejoin="round"><rect x="4" y="8" width="16" height="12" rx="1.5" /><path d="M9 8V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3" /></g>
  ),
  more: (
    <g stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M5 12h.01M12 12h.01M19 12h.01" /></g>
  ),
};

const TABS = [
  ['learn', 'Learn'],
  ['browse', 'Browse'],
  ['practice', 'Practice'],
  ['plan', 'Plan'],
];

export default function BottomNav({ view, onChange, onMore }) {
  const progress = useProgress();
  const streak = (progress && progress.streak && progress.streak.current) || 0;

  return (
    <nav
      aria-label="Primary (mobile)"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-bg/95 backdrop-blur lg:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="mx-auto grid max-w-md grid-cols-5">
        {TABS.map(([id, label]) => {
          const activeTab = view === id;
          return (
            <button
              key={id}
              onClick={() => onChange(id)}
              aria-current={activeTab ? 'page' : undefined}
              className={
                'flex min-h-[56px] flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[10px] font-medium transition ' +
                (activeTab ? 'text-amber' : 'text-inksoft')
              }
            >
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">{ICONS[id]}</svg>
              <span>{label}</span>
            </button>
          );
        })}
        <button
          onClick={onMore}
          className="relative flex min-h-[56px] flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[10px] font-medium text-inksoft transition"
          aria-label="More: articles, resources, search"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">{ICONS.more}</svg>
          <span>More</span>
          {streak > 0 && (
            <span className="absolute right-3 top-1.5 h-1.5 w-1.5 rounded-full bg-amber" aria-hidden="true" />
          )}
        </button>
      </div>
    </nav>
  );
}
