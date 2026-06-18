// One source of truth for how difficulty, format, and solved-status look across
// the app (Browse, practice lists, cards). Keeping these here means the visual
// language stays consistent everywhere instead of each component inventing its
// own colors.

// Difficulty → pill classes (normalised buckets: Easy / Medium / Hard).
export const DIFF_PILL = {
  Easy: 'text-green border-green/40 bg-green/10',
  Medium: 'text-amber border-amber/40 bg-amber/10',
  Hard: 'text-rose border-rose/40 bg-rose/10',
};

// Format → accent dot color.
export const FORMAT_DOT = {
  coding: 'bg-amber',
  ui: 'bg-teal',
  css: 'bg-violet',
  debug: 'bg-rose',
  conceptual: 'bg-green',
};

// Map the many raw difficulty vocabularies onto the 3 display buckets.
const DIFF_RANK = { 'Warm-up': 0, Junior: 0, Easy: 1, core: 1, Core: 1, Mid: 1, Medium: 2, sr: 2, Senior: 2, hard: 3, Hard: 3 };
export function normDifficulty(raw) {
  const r = DIFF_RANK[raw];
  if (r === 0 || r === 1) return 'Easy';
  if (r === 3) return 'Hard';
  return 'Medium';
}

// Solved/attempted/unseen → small status descriptor for list rows.
export function statusOf(rec) {
  if (rec && rec.solves > 0) return { key: 'solved', label: 'Solved', cls: 'border-green/50 bg-green/15 text-green', mark: '✓' };
  if (rec && rec.attempts > 0) return { key: 'attempted', label: 'Attempted', cls: 'border-amber/40 bg-amber/10 text-amber', mark: '•' };
  return { key: 'new', label: 'Not started', cls: 'border-line text-inkfaint', mark: '' };
}
