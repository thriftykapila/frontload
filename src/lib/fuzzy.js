// Subsequence ("fuzzy") matching, in the spirit of fzf / Sublime's command
// palette. fuzzyScore(q, text) returns a positive score when every character
// of `q` appears in `text` in order (not necessarily adjacent), and -1 when it
// doesn't. Higher scores mean a tighter match: contiguous runs, matches at word
// boundaries, and earlier matches all score higher — so "plic" hits "splice"
// and "tuc" hits "toUpperCase", while still ranking the closest symbol first.
//
// This is approximate string matching; the bonus scheme is a lightweight
// Smith-Waterman-style heuristic rather than the full alignment algorithm.

export function fuzzyScore(q, text) {
  if (!q) return 0;
  if (!text) return -1;
  q = q.toLowerCase();
  text = text.toLowerCase();
  let qi = 0;
  let score = 0;
  let run = 0; // length of the current contiguous run of matches
  let prevIdx = -1;
  for (let i = 0; i < text.length && qi < q.length; i++) {
    if (text[i] === q[qi]) {
      let bonus = 1;
      if (i === prevIdx + 1) { run += 1; bonus += run * 2; } // contiguous chars
      else run = 0;
      const prev = i > 0 ? text[i - 1] : '';
      if (i === 0 || prev === ' ' || prev === '.' || prev === '-' || prev === '_' || prev === '/') bonus += 4; // word boundary
      bonus += Math.max(0, 2 - i * 0.04); // mild earliness preference
      score += bonus;
      prevIdx = i;
      qi += 1;
    }
  }
  return qi === q.length ? score : -1;
}

export function isSubsequence(q, text) {
  return fuzzyScore(q, text) >= 0;
}
