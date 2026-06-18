// Action commands surfaced in the command palette (⌘K), alongside content
// search results. Each action has an id, label, hint, keywords for matching,
// and a run() that performs it via existing app events / navigation.
//
// run() receives a small context: { navigate, setTheme }. navigate(target)
// reuses the same target shape the search results use (see searchIndex / App
// onNavigate). Theme + review + guide-mode are driven by custom events the
// relevant components already listen for (or we add lightweight listeners).

export function buildCommands(ctx) {
  const go = (view) => () => ctx.navigate({ type: 'view', view });
  const cmds = [
    { id: 'go-learn', label: 'Go to Learn', hint: 'Study guide', keys: 'learn guide study revise', run: go('learn') },
    { id: 'go-dashboard', label: 'Go to Dashboard', hint: 'Your home', keys: 'dashboard home resume overview', run: go('dashboard') },
    { id: 'go-browse', label: 'Browse questions', hint: 'Filterable list', keys: 'browse questions filter search problems', run: go('browse') },
    { id: 'go-practice', label: 'Go to Practice', hint: 'All modes', keys: 'practice drills modes', run: go('practice') },
    { id: 'go-plan', label: 'Go to Plan', hint: 'Review queue', keys: 'plan review spaced repetition srs', run: go('plan') },
    { id: 'go-companies', label: 'Company focus', hint: 'What teams ask', keys: 'companies airbnb stripe figma vercel', run: go('companies') },
    { id: 'go-articles', label: 'Articles', hint: 'Deep-dives', keys: 'articles blog reading', run: go('articles') },
    { id: 'go-resources', label: 'Resources', hint: 'Curated links', keys: 'resources links references', run: go('resources') },
    { id: 'go-library', label: 'Content library', hint: 'Everything indexed', keys: 'library index all content', run: go('library') },
    { id: 'go-settings', label: 'Open Settings', hint: 'Preferences', keys: 'settings preferences profile theme account options', run: go('settings') },

    { id: 'start-review', label: 'Start daily review', hint: 'Spaced repetition', keys: 'review start cards srs due practice', run: () => { ctx.navigate({ type: 'view', view: 'plan' }); requestAnimationFrame(() => window.dispatchEvent(new CustomEvent('ffm:start-review'))); } },
    { id: 'mock', label: 'Start mock interview', hint: 'Timed mixed round', keys: 'mock interview timed simulate', run: () => { window.dispatchEvent(new CustomEvent('ffm:nav-practice', { detail: { mode: 'mock' } })); ctx.navigate({ type: 'view', view: 'practice' }); } },

    { id: 'guide-regular', label: 'Open guide: Regular track', hint: 'Learn', keys: 'guide regular learn track', run: () => { ctx.navigate({ type: 'view', view: 'learn' }); requestAnimationFrame(() => window.dispatchEvent(new CustomEvent('ffm:learn-mode', { detail: { mode: 'regular' } }))); } },
    { id: 'guide-advanced', label: 'Open guide: Advanced track', hint: 'Learn', keys: 'guide advanced learn track deep', run: () => { ctx.navigate({ type: 'view', view: 'learn' }); requestAnimationFrame(() => window.dispatchEvent(new CustomEvent('ffm:learn-mode', { detail: { mode: 'advanced' } }))); } },
    { id: 'guide-roadmap', label: 'Open the roadmap', hint: 'Learn', keys: 'roadmap path sequence plan', run: () => { ctx.navigate({ type: 'view', view: 'learn' }); requestAnimationFrame(() => window.dispatchEvent(new CustomEvent('ffm:learn-mode', { detail: { mode: 'roadmap' } }))); } },

    { id: 'theme-toggle', label: 'Toggle light / dark theme', hint: 'Appearance', keys: 'theme dark light mode appearance toggle', run: () => window.dispatchEvent(new CustomEvent('ffm:toggle-theme')) },
  ];
  return cmds;
}

export function matchCommands(cmds, q) {
  const s = (q || '').trim().toLowerCase();
  if (!s) return cmds;
  return cmds.filter((c) => (c.label + ' ' + c.hint + ' ' + c.keys).toLowerCase().includes(s));
}
