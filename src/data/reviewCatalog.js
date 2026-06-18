// Unified pool of spaced-repetition review items, drawn from the MCQ bank,
// the guess-the-output bank, and the flashcard bank. Ids are namespaced so
// they never collide across sources.
import { quizQuestions } from './quizQuestions.js';
import { outputQuestions } from './outputQuestions.js';
import { flashcards } from './flashcards.js';

export const reviewItems = [
  ...quizQuestions.map((q) => ({ id: 'quiz:' + q.id, type: 'quiz', topic: q.topic, ref: q })),
  ...outputQuestions.map((o) => ({ id: 'out:' + o.id, type: 'output', topic: o.topic, ref: o })),
  ...flashcards.map((f) => ({ id: 'card:' + f.id, type: 'flashcard', topic: f.topic, ref: f })),
];

export const reviewById = reviewItems.reduce((m, it) => {
  m[it.id] = it;
  return m;
}, {});
