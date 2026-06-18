// Content-shaped skeleton shown while a lazy view loads, instead of a bare
// "Loading…". The shimmer animation is defined in index.css (.skeleton) and is
// disabled under prefers-reduced-motion. Kept generic: a title block, a couple
// of lines, then a grid of cards — close enough to most views to ease the
// perceived load without pretending to be any specific screen.
function Bar({ className = '' }) {
  return <div className={'skeleton rounded-md ' + className} />;
}

export default function ViewSkeleton() {
  return (
    <div className="mx-auto max-w-wide px-4 py-8" aria-hidden="true">
      <div className="mb-6">
        <Bar className="mb-3 h-3 w-28" />
        <Bar className="mb-3 h-9 w-2/3 max-w-md" />
        <Bar className="h-4 w-full max-w-xl" />
      </div>
      <div className="mb-5 flex gap-2">
        <Bar className="h-9 w-28 rounded-full" />
        <Bar className="h-9 w-24 rounded-full" />
        <Bar className="h-9 w-20 rounded-full" />
      </div>
      <div className="space-y-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 rounded-xl border border-line bg-bg2 px-4 py-3">
            <Bar className="h-7 w-7 shrink-0 rounded-full" />
            <div className="flex-1">
              <Bar className="mb-2 h-4 w-1/2" />
              <Bar className="h-3 w-1/3" />
            </div>
          </div>
        ))}
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  );
}
