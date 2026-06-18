// Sticky-feel back bar shown at the top of a detail view on mobile only
// (lg:hidden). Lets the user return to the list with a thumb-reachable tap and
// shows the current item's title for orientation. Never rendered on desktop.
export default function MobileBackBar({ onBack, title, label = 'All questions' }) {
  return (
    <div className="mb-3 flex items-center gap-2 lg:hidden">
      <button
        onClick={onBack}
        className="flex min-h-[40px] items-center gap-1.5 rounded-lg border border-line bg-bg2 px-3 py-2 text-sm font-medium text-inksoft transition active:scale-95"
        aria-label={'Back to ' + label}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M15 19l-7-7 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Back
      </button>
      {title && <span className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">{title}</span>}
    </div>
  );
}
