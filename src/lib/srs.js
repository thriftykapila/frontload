// Minimal Leitner-style spaced-repetition scheduler (pure, no React).
// A record advances through boxes with growing intervals; a miss resets it.
const DAY = 86400000;
export const INTERVALS = [0, 1, 3, 7, 16, 35, 75]; // days per box
export const MAX_BOX = INTERVALS.length - 1;

export function newRecord() {
  return { box: 0, due: 0, reps: 0, lapses: 0, last: 0, seen: false };
}

export function isDue(rec, now = Date.now()) {
  return !!rec && rec.seen && rec.due <= now;
}

// grade: boolean (auto-graded MCQ/output) OR 'again' | 'good' | 'easy' (flashcards)
export function schedule(rec, grade, now = Date.now()) {
  const base = rec || newRecord();
  const r = { ...base, seen: true, last: now, reps: base.reps + 1 };
  let box = base.box;
  if (grade === 'again' || grade === false) {
    box = 0;
    r.lapses = base.lapses + 1;
  } else if (grade === 'easy') {
    box = Math.min(box + 2, MAX_BOX);
  } else {
    // 'good' or true
    box = Math.min(box + 1, MAX_BOX);
  }
  r.box = box;
  r.due = now + INTERVALS[box] * DAY;
  return r;
}

// retention strength of a single record, 0..1
export function strength(rec) {
  if (!rec || !rec.seen) return 0;
  return rec.box / MAX_BOX;
}
