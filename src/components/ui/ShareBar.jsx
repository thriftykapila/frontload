// Reusable social-share bar. One consistent layout for every shareable surface
// (articles, guides, glossary, resources): brand intent links + Copy Link, with
// toast feedback and a native-share shortcut on devices that support it.
//
//   <ShareBar url={absoluteUrl} title="…" summary="…" />               // full card
//   <ShareBar url={absoluteUrl} title="…" compact />                   // button row only
//
// All buttons expose accessible names; brand glyphs are aria-hidden. Intent
// links open in a new tab with rel="noopener noreferrer".

import { useToast } from '../../context/ToastContext.jsx';

function TwitterIcon() {
  return (
    <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}
function LinkedInIcon() {
  return (
    <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46zM5.34 7.43a2.06 2.06 0 110-4.13 2.06 2.06 0 010 4.13zM7.12 20.45H3.55V9h3.57zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.22.79 24 1.77 24h20.45c.98 0 1.78-.78 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
    </svg>
  );
}
function RedditIcon() {
  return (
    <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0a12 12 0 100 24 12 12 0 000-24zm5.01 13.47c.02.14.03.29.03.44 0 2.25-2.62 4.07-5.85 4.07s-5.85-1.82-5.85-4.07c0-.15.01-.3.03-.44a1.31 1.31 0 01.71-2.43c.35 0 .67.14.9.36a6.42 6.42 0 013.5-1.11l.66-3.11a.27.27 0 01.32-.21l2.19.46a.93.93 0 11-.12.42l-1.96-.41-.59 2.79a6.4 6.4 0 013.45 1.11c.23-.22.55-.36.9-.36a1.31 1.31 0 01.7 2.43zM9.1 13.04a.93.93 0 100 1.86.93.93 0 000-1.86zm5.8 0a.93.93 0 100 1.86.93.93 0 000-1.86zm-.42 3.05a.32.32 0 00-.45.01 2.7 2.7 0 01-1.95.66h-.02c-.74 0-1.45-.18-1.97-.67a.32.32 0 10-.44.46c.66.62 1.54.82 2.41.82h.02c.87 0 1.75-.2 2.41-.82a.32.32 0 00-.01-.46z" />
    </svg>
  );
}
function LinkIcon() {
  return (
    <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 13a5 5 0 007.07 0l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 00-7.07 0l-3 3a5 5 0 007.07 7.07l1.71-1.71" />
    </svg>
  );
}
function ShareIcon() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
      <path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98" />
    </svg>
  );
}

// Each network: brand intent URL + a hover tint pulled from the theme palette.
const NETWORKS = [
  { id: 'twitter', label: 'Twitter', Icon: TwitterIcon, hover: 'hover:border-teal/50 hover:text-teal',
    href: ({ u, t }) => `https://twitter.com/intent/tweet?url=${u}&text=${t}` },
  { id: 'linkedin', label: 'LinkedIn', Icon: LinkedInIcon, hover: 'hover:border-violet/50 hover:text-violet',
    href: ({ u }) => `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
  { id: 'reddit', label: 'Reddit', Icon: RedditIcon, hover: 'hover:border-amber/50 hover:text-amber',
    href: ({ u, t }) => `https://www.reddit.com/submit?url=${u}&title=${t}` },
];

const BTN = 'inline-flex items-center gap-2 rounded-lg border border-line bg-bg2 px-3 py-1.5 text-sm font-medium text-inksoft transition';

export default function ShareBar({
  url,
  title = 'Frontload',
  summary = '',
  networks,
  compact = false,
  label = 'Share this resource',
  description = 'Help other developers level up by sharing this.',
  className = '',
}) {
  const toast = useToast();
  const shareUrl = url || (typeof window !== 'undefined' ? window.location.href : '');
  const list = networks ? NETWORKS.filter((n) => networks.includes(n.id)) : NETWORKS;
  const enc = { u: encodeURIComponent(shareUrl), t: encodeURIComponent(title) };

  async function copy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast('Link copied to clipboard', 'success');
    } catch (e) {
      toast('Copy failed — your browser blocked clipboard access', 'error');
    }
  }

  async function nativeShare() {
    try {
      await navigator.share({ title, text: summary || title, url: shareUrl });
    } catch (e) { /* user dismissed or unsupported — no-op */ }
  }

  const hasNative = typeof navigator !== 'undefined' && !!navigator.share;

  const buttons = (
    <div className="flex flex-wrap items-center gap-2">
      {hasNative && (
        <button type="button" onClick={nativeShare} aria-label="Share via your device"
          className={BTN + ' hover:border-violet/50 hover:text-violet sm:hidden'}>
          <ShareIcon /> Share
        </button>
      )}
      {list.map((n) => (
        <a key={n.id} href={n.href(enc)} target="_blank" rel="noopener noreferrer"
          aria-label={`Share on ${n.label} (opens in a new tab)`} className={BTN + ' ' + n.hover}>
          <n.Icon /> {n.label}
        </a>
      ))}
      <button type="button" onClick={copy} aria-label="Copy link to clipboard"
        className={BTN + ' hover:border-amber/50 hover:text-ink'}>
        <LinkIcon /> Copy Link
      </button>
    </div>
  );

  if (compact) {
    return <div role="group" aria-label={label} className={className}>{buttons}</div>;
  }

  return (
    <section aria-label={label}
      className={'flex flex-col gap-4 rounded-2xl border border-line bg-bg2/60 p-4 sm:flex-row sm:items-center sm:justify-between ' + className}>
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-teal/10 text-teal">
          <ShareIcon />
        </span>
        <div className="min-w-0">
          <div className="text-sm font-semibold text-ink">{label}</div>
          <div className="text-[13px] text-inksoft">{description}</div>
        </div>
      </div>
      {buttons}
    </section>
  );
}
