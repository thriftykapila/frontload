import React from 'react';

const RELOAD_KEY = 'ffm:eb-reload';

function isChunkLoadError(error) {
  const msg = (error && (error.message || String(error))) || '';
  return (
    /Loading chunk [\d]+ failed/i.test(msg) ||
    /Loading CSS chunk/i.test(msg) ||
    /Failed to fetch dynamically imported module/i.test(msg) ||
    /error loading dynamically imported module/i.test(msg) ||
    /Importing a module script failed/i.test(msg) ||
    (error && error.name === 'ChunkLoadError')
  );
}

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null, info: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    this.setState({ info });
    // eslint-disable-next-line no-console
    console.error('Frontload caught an error:', error, info);
    // A stale/failed chunk after a new build is transient — reload once to fetch
    // the fresh bundle instead of showing a dead-end error card.
    if (isChunkLoadError(error)) {
      let already = false;
      try { already = sessionStorage.getItem(RELOAD_KEY) === '1'; } catch (e) { void e; }
      if (!already) {
        try { sessionStorage.setItem(RELOAD_KEY, '1'); } catch (e) { void e; }
        if (typeof window !== 'undefined' && window.location) window.location.reload();
      }
    }
  }
  reset = () => {
    // clear the reload guard so a future transient chunk error can self-heal again
    try { sessionStorage.removeItem(RELOAD_KEY); } catch (e) { void e; }
    this.setState({ error: null, info: null });
  };
  render() {
    if (this.state.error) {
      const err = this.state.error;
      const detail = (err && (err.stack || err.message)) || String(err);
      const chunk = isChunkLoadError(err);
      return (
        <div role="alert" className="mx-auto mt-16 max-w-md px-4 text-center">
          <div className="rounded-2xl border border-line bg-bg2 p-8">
            <div className="font-display text-xl font-semibold text-ink">Something went wrong here</div>
            <p className="mt-2 text-sm text-inksoft">
              {chunk
                ? 'A part of the app failed to load — usually a stale tab after an update. Reloading should fix it. Your saved progress is safe.'
                : 'A part of the app hit an unexpected error. Your saved progress is safe. Try going back, or reload the page.'}
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <button onClick={this.reset} className="rounded-lg bg-amber px-4 py-2 text-sm font-semibold text-bg transition hover:bg-amber2">Try again</button>
              <button onClick={() => window.location.reload()} className="rounded-lg border border-line bg-bg3 px-4 py-2 text-sm text-inksoft transition hover:text-ink">Reload</button>
            </div>
            <details className="mt-5 text-left">
              <summary className="cursor-pointer text-xs text-inkfaint transition hover:text-inksoft">Technical details</summary>
              <pre className="scroll-thin mt-2 max-h-48 overflow-auto whitespace-pre-wrap rounded-lg border border-line bg-bg3/60 p-3 text-[11px] leading-relaxed text-inksoft">{detail}</pre>
            </details>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
