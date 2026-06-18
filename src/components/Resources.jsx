import { useMemo, useState } from 'react';
import ResumeChecklist from './ResumeChecklist.jsx';
import { resources } from '../data/resources.js';
import ShareBar from './ui/ShareBar.jsx';
import { ORIGIN } from '../lib/seo.js';
import { pathFor } from '../lib/router.js';

const TYPES = [
  ['all', 'All'],
  ['article', 'Articles'],
  ['video', 'Videos'],
];

export default function Resources() {
  const [type, setType] = useState('all');
  const [topic, setTopic] = useState('All');
  const [q, setQ] = useState('');

  const topics = useMemo(() => {
    const set = new Set();
    resources.forEach((r) => r.tags.forEach((t) => set.add(t)));
    return ['All', ...[...set].sort()];
  }, []);

  const counts = useMemo(
    () => ({
      all: resources.length,
      article: resources.filter((r) => r.type === 'article').length,
      video: resources.filter((r) => r.type === 'video').length,
    }),
    []
  );

  const filtered = resources.filter((r) => {
    if (type !== 'all' && r.type !== type) return false;
    if (topic !== 'All' && !r.tags.includes(topic)) return false;
    if (q.trim()) {
      const hay = (r.title + ' ' + r.source + ' ' + r.tags.join(' ') + ' ' + (r.note || '')).toLowerCase();
      if (!hay.includes(q.trim().toLowerCase())) return false;
    }
    return true;
  });

  return (
    <div className="mx-auto max-w-wide px-4 py-6">
      <header className="mb-5">
        <h2 className="font-display text-2xl font-semibold text-ink">Resources</h2>
        <p className="mt-1 text-sm text-inksoft">
          Hand-picked frontend system-design and performance reading and talks — including the classic PWA /
          performance case studies. Filter by type or topic.
        </p>
      </header>

      <ResumeChecklist />

      {/* type filter */}
      <div className="mb-3 flex flex-wrap gap-2">
        {TYPES.map(([id, label]) => (
          <button
            key={id}
            onClick={() => setType(id)}
            className={
              'rounded-lg border px-4 py-2 text-sm font-medium transition ' +
              (type === id
                ? 'border-amber/60 bg-amber/15 text-amber'
                : 'border-line bg-bg2 text-inksoft hover:text-ink')
            }
          >
            {label} <span className="opacity-60">({counts[id]})</span>
          </button>
        ))}
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search resources…"
          className="ml-auto w-full rounded-lg border border-line bg-bg2 px-3 py-2 text-sm text-ink outline-none placeholder:text-inkfaint focus:border-amber/50 sm:w-56"
        />
      </div>

      {/* topic chips */}
      <div className="mb-5 flex flex-wrap gap-1.5">
        {topics.map((t) => (
          <button
            key={t}
            onClick={() => setTopic(t)}
            className={
              'rounded-full border px-2.5 py-1 text-xs transition ' +
              (t === topic
                ? 'border-teal/50 bg-teal/15 text-teal'
                : 'border-line bg-bg2 text-inksoft hover:text-ink')
            }
          >
            {t}
          </button>
        ))}
      </div>

      {/* list */}
      <div className="space-y-3">
        {filtered.map((r) => (
          <a
            key={r.id}
            href={r.url}
            target="_blank"
            rel="noopener noreferrer"
            className="lift group flex gap-4 rounded-xl border border-line bg-bg2 p-4 transition hover:border-amber/40 hover:bg-bg3"
          >
            <span
              className={
                'mt-0.5 shrink-0 rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ' +
                (r.type === 'video' ? 'bg-violet/15 text-violet' : 'bg-teal/15 text-teal')
              }
            >
              {r.type === 'video' ? '▶ Video' : '◰ Article'}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-medium text-ink group-hover:text-amber">{r.title}</h3>
                <span className="shrink-0 text-xs text-inkfaint group-hover:text-inksoft">↗</span>
              </div>
              <div className="mt-0.5 text-xs text-inkfaint">
                {r.source}
                {r.search && <span className="ml-2 rounded bg-bg4 px-1.5 py-0.5">opens a search</span>}
              </div>
              {r.note && <p className="mt-1.5 text-sm leading-relaxed text-inksoft">{r.note}</p>}
              <div className="mt-2 flex flex-wrap gap-1.5">
                {r.tags.map((t) => (
                  <span key={t} className="rounded-full border border-line px-2 py-0.5 text-[10px] text-inkfaint">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </a>
        ))}
        {filtered.length === 0 && (
          <p className="py-12 text-center text-sm text-inkfaint">No resources match those filters.</p>
        )}
      </div>

      <p className="mt-6 text-xs text-inkfaint">
        Links open in a new tab. A few talks point to a YouTube search (labelled “opens a search”) so they resolve
        to the current best upload rather than a stale video id.
      </p>

      <div className="mt-6">
        <ShareBar url={ORIGIN + pathFor({ type: 'view', view: 'resources' })}
          title={'Frontend interview prep — curated resources'}
          summary={'Hand-picked frontend system-design and performance reading and talks.'}
          label={'Share this study guide'}
          description={'Help other developers level up by sharing this resource list.'} />
      </div>
    </div>
  );
}
