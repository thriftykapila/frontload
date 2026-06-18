// Central content index — the single source of truth for individually
// indexable content pages. Every MCQ, output puzzle, coding/UI/CSS/debug
// challenge, system-design case, behavioral prompt, trade-off, performance
// scenario and roadmap concept becomes one record with a stable slug, SEO
// title/description, renderable blocks (shown read-only on its own page), and a
// deep link into the live interactive mode.
//
// Used by: the in-app content library (ContentLibrary.jsx), the build-time
// prerenderer (prerender.mjs), the sitemap generator, and the test suite.

import { quizQuestions } from './quizQuestions.js';
import { outputQuestions } from './outputQuestions.js';
import { codingQuestions } from './codingQuestions.js';
import { uiChallenges } from './uiChallenges.js';
import { cssChallenges } from './cssChallenges.js';
import { debugChallenges } from './debugChallenges.js';
import { systemDesign } from './systemDesign.js';
import { behavioralPrompts } from './behavioral.js';
import { tradeoffs } from './tradeoffs.js';
import { perfScenarios } from './perfLab.js';
import { phases } from './roadmap.js';

// strip HTML tags + entities to plain text (questions/explanations contain <code> etc.)
export function stripHtml(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export function slugify(s) {
  return stripHtml(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70)
    .replace(/-+$/g, '');
}

function clip(s, n) {
  const t = stripHtml(s);
  if (t.length <= n) return t;
  return t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…';
}

// Section metadata: path prefix + human labels + how it deep-links into Practice.
// `index: false` keeps a kind out of the sitemap and marks its pages noindex.
// All are indexable by default; flip a kind off if Search Console ever flags it
// as thin/scaled content. (MCQ/output are the thinnest but still carry a full
// answer + explanation, so they remain on by default.)
export const SECTIONS = {
  concept: { prefix: 'concepts', label: 'Concepts', plural: 'Interview concepts', mode: null, index: true, related: 'Learn similar concepts' },
  mcq: { prefix: 'mcq', label: 'MCQ', plural: 'Multiple-choice questions', mode: 'quiz', index: true, related: 'Practice similar questions' },
  output: { prefix: 'output', label: 'Output', plural: 'Guess-the-output questions', mode: 'output', index: true, related: 'Practice similar output questions' },
  coding: { prefix: 'coding', label: 'Coding', plural: 'Coding challenges', mode: 'coding', index: true, related: 'Solve similar challenges' },
  ui: { prefix: 'ui', label: 'UI Build', plural: 'UI component challenges', mode: 'ui', index: true, related: 'Build similar components' },
  css: { prefix: 'css', label: 'CSS', plural: 'CSS challenges', mode: 'css', index: true, related: 'Try similar CSS challenges' },
  debug: { prefix: 'debug', label: 'Debug', plural: 'Debugging challenges', mode: 'debug', index: true, related: 'Fix similar bugs' },
  design: { prefix: 'system-design', label: 'System Design', plural: 'System design questions', mode: 'design', index: true, related: 'Explore similar system design questions' },
  behavioral: { prefix: 'behavioral', label: 'Behavioral', plural: 'Behavioral questions', mode: 'behavioral', index: true, related: 'Practice similar behavioral questions' },
  tradeoff: { prefix: 'trade-offs', label: 'Trade-offs', plural: 'Engineering trade-offs', mode: 'tradeoff', index: true, related: 'Compare similar trade-offs' },
  perf: { prefix: 'performance', label: 'Performance', plural: 'Performance scenarios', mode: 'perf', index: true, related: 'Diagnose similar performance issues' },
};

// block helpers for the read-only content view (kept format-compatible with Articles)
const P = (v) => ({ t: 'p', v });
const H = (v) => ({ t: 'h', v });
const UL = (v) => ({ t: 'ul', v });
const OL = (v) => ({ t: 'ol', v });
const CODE = (v, lang) => ({ t: 'code', v, lang: lang || 'js' });
const ANS = (v) => ({ t: 'answer', v });

// uniqueness guard across a section
function uniqueSlug(used, base, fallbackId) {
  let s = base || ('item-' + fallbackId);
  if (!used.has(s)) { used.add(s); return s; }
  let i = 2;
  while (used.has(s + '-' + i)) i++;
  const out = s + '-' + i;
  used.add(out);
  return out;
}

function build() {
  const items = [];
  const push = (rec) => items.push(rec);

  // ---- Concepts (roadmap topics) ----
  {
    const used = new Set();
    for (const ph of phases) {
      for (const ch of ph.chapters) {
        for (const t of ch.topics) {
          const slug = uniqueSlug(used, slugify(t.t), t.id);
          const blocks = [];
          if (t.p && t.p.length) { blocks.push(H('Key points')); blocks.push(UL(t.p)); }
          if (t.detail && t.detail.why) { blocks.push(H('Why it matters')); blocks.push(P(t.detail.why)); }
          if (t.detail && t.detail.pitfalls && t.detail.pitfalls.length) { blocks.push(H('Common pitfalls')); blocks.push(UL(t.detail.pitfalls)); }
          let desc = clip((t.detail && t.detail.why) || t.p?.[0] || t.t, 155);
          if (desc.length < 50) {
            // pad short concept descriptions with the next key point for a fuller snippet
            const extra = (t.detail && t.detail.why && t.p?.[0]) || t.p?.[1] || ch.title;
            if (extra) desc = clip(desc.replace(/[.\s]+$/, '') + '. ' + extra, 155);
            if (desc.length < 50) desc = clip(desc.replace(/[.\s]+$/, '') + ' — a senior frontend interview topic.', 155);
          }
          push({
            kind: 'concept', id: t.id, slug,
            title: t.t,
            seoTitle: t.t + ' — Frontend Interview Concept',
            description: desc,
            keywords: [t.t.toLowerCase(), 'frontend interview', ch.title.toLowerCase()],
            group: ph.title,
            blocks,
            deep: t.learn ? { type: 'learn', anchor: t.learn } : (t.do ? { type: 'practice', mode: t.do.mode, refId: t.do.ref } : { type: 'roadmap' }),
            deepLabel: t.learn ? 'Study in the guide' : 'Practice this',
          });
        }
      }
    }
  }

  // ---- MCQs ----
  {
    const used = new Set();
    for (const q of quizQuestions) {
      const qText = stripHtml(q.q);
      const slug = uniqueSlug(used, slugify(qText) || slugify(q.topic + ' ' + q.id), q.id);
      const correct = q.options[q.answer];
      const blocks = [
        P(qText),
        UL(q.options.map((o, i) => stripHtml(o) + (i === q.answer ? '  ✓ (correct)' : ''))),
        ANS('Correct answer: ' + stripHtml(correct)),
      ];
      if (q.explanation) { blocks.push(H('Explanation')); blocks.push(P(stripHtml(q.explanation))); }
      push({
        kind: 'mcq', id: q.id, slug,
        title: qText.length > 64 ? qText.slice(0, 63) + '…' : qText,
        seoTitle: qText + ' — Frontend MCQ',
        description: clip(q.explanation || qText, 155),
        keywords: [q.topic.toLowerCase(), 'javascript mcq', 'frontend interview question'],
        group: q.topic,
        blocks,
        deep: { type: 'practice', mode: 'quiz' },
        deepLabel: 'Practice MCQs',
      });
    }
  }

  // ---- Output questions ----
  {
    const used = new Set();
    let n = 0;
    for (const q of outputQuestions) {
      n++;
      const base = slugify('what is the output ' + q.topic + ' ' + n);
      const slug = uniqueSlug(used, base, q.id);
      const correct = q.choices[q.answer];
      const blocks = [
        P('What does the following code output?'),
        CODE(q.code),
        UL(q.choices.map((c, i) => stripHtml(c) + (i === q.answer ? '  ✓ (correct)' : ''))),
        ANS('Output: ' + stripHtml(correct)),
      ];
      if (q.explanation) { blocks.push(H('Why')); blocks.push(P(stripHtml(q.explanation))); }
      push({
        kind: 'output', id: q.id, slug,
        title: 'Guess the output: ' + q.topic + ' (#' + n + ')',
        seoTitle: 'What does this JavaScript code output? ' + q.topic,
        description: clip(q.explanation || ('A ' + q.topic + ' guess-the-output JavaScript interview question with the answer explained.'), 155),
        keywords: [q.topic.toLowerCase(), 'javascript output question', 'guess the output'],
        group: q.topic,
        blocks,
        deep: { type: 'practice', mode: 'output', refId: q.id },
        deepLabel: 'Practice output questions',
      });
    }
  }

  // ---- Coding challenges ----
  {
    const used = new Set();
    for (const c of codingQuestions) {
      const slug = uniqueSlug(used, slugify(c.title), c.id);
      const blocks = [P(stripHtml(c.prompt))];
      if (c.fn) { blocks.push(H('Signature')); blocks.push(CODE(c.fn)); }
      if (c.solution) { blocks.push(H('Reference solution')); blocks.push(CODE(c.solution)); }
      push({
        kind: 'coding', id: c.id, slug,
        title: c.title,
        seoTitle: c.title + ' — JavaScript Coding Interview Challenge',
        description: clip(c.prompt, 155),
        keywords: [(c.cat || 'javascript').toLowerCase(), 'coding interview', 'javascript challenge'],
        group: c.cat || 'Coding',
        blocks,
        deep: { type: 'practice', mode: 'coding', refId: c.id },
        deepLabel: 'Solve interactively',
      });
    }
  }

  // ---- UI build challenges ----
  {
    const used = new Set();
    for (const c of uiChallenges) {
      const slug = uniqueSlug(used, slugify(c.title), c.id);
      const sol = typeof c.solution === 'string' ? c.solution : (c.solution && c.solution.jsx) || '';
      const blocks = [P(stripHtml(c.prompt))];
      if (c.criteria && c.criteria.length) { blocks.push(H('Acceptance criteria')); blocks.push(UL(c.criteria.map(stripHtml))); }
      if (sol) { blocks.push(H('Reference solution')); blocks.push(CODE(sol)); }
      push({
        kind: 'ui', id: c.id, slug,
        title: c.title,
        seoTitle: c.title + ' — React UI Component Interview Challenge',
        description: clip(c.prompt, 155),
        keywords: [...(c.tags || []).map((t) => t.toLowerCase()), 'react ui challenge', 'machine coding'],
        group: c.difficulty || 'UI',
        blocks,
        deep: { type: 'practice', mode: 'ui', refId: c.id },
        deepLabel: 'Build interactively',
      });
    }
  }

  // ---- CSS challenges ----
  {
    const used = new Set();
    for (const c of cssChallenges) {
      const slug = uniqueSlug(used, slugify(c.title), c.id);
      const blocks = [P(stripHtml(c.prompt))];
      if (c.solution) { blocks.push(H('Reference solution (HTML + CSS)')); blocks.push(CODE(c.solution, 'html')); }
      push({
        kind: 'css', id: c.id, slug,
        title: c.title,
        seoTitle: c.title + ' — CSS Challenge (CSS Battle style)',
        description: clip(c.prompt, 155),
        keywords: ['css challenge', 'css battle', (c.difficulty || 'css').toLowerCase()],
        group: c.difficulty || 'CSS',
        blocks,
        deep: { type: 'practice', mode: 'css', refId: c.id },
        deepLabel: 'Try interactively',
      });
    }
  }

  // ---- Debug challenges ----
  {
    const used = new Set();
    for (const c of debugChallenges) {
      const slug = uniqueSlug(used, slugify(c.title), c.id);
      const blocks = [P(stripHtml(c.prompt))];
      if (c.buggy) { blocks.push(H('Buggy code')); blocks.push(CODE(c.buggy)); }
      if (c.issues && c.issues.length) {
        blocks.push(H('The bugs'));
        blocks.push(UL(c.issues.map((is) => stripHtml(is.title || is.label || is.what || (typeof is === 'string' ? is : JSON.stringify(is))))));
      }
      if (c.fixed) { blocks.push(H('Fixed code')); blocks.push(CODE(c.fixed)); }
      if (c.takeaway) { blocks.push(H('Takeaway')); blocks.push(P(stripHtml(c.takeaway))); }
      push({
        kind: 'debug', id: c.id, slug,
        title: c.title,
        seoTitle: c.title + ' — Frontend Debugging Challenge',
        description: clip(c.prompt, 155),
        keywords: [...(c.tags || []).map((t) => t.toLowerCase()), 'debugging', 'frontend bug'],
        group: c.category || 'Debug',
        blocks,
        deep: { type: 'practice', mode: 'debug', refId: c.id },
        deepLabel: 'Debug interactively',
      });
    }
  }

  // ---- System design cases ----
  {
    const used = new Set();
    for (const c of systemDesign) {
      const slug = uniqueSlug(used, slugify(c.title), c.id);
      const blocks = [];
      if (c.tagline) blocks.push(P(stripHtml(c.tagline)));
      for (const b of c.blocks) {
        if (b.t === 'sec' && b.title) blocks.push(H(stripHtml(b.title)));
        else if (b.t === 'p' && b.html) blocks.push(P(stripHtml(b.html)));
        else if (b.t === 'callout' && b.html) { if (b.title) blocks.push(H(stripHtml(b.title))); blocks.push(P(stripHtml(b.html))); }
        else if (b.t === 'ul' && b.items) blocks.push(UL(b.items.map(stripHtml)));
      }
      push({
        kind: 'design', id: c.id, slug,
        title: c.title,
        seoTitle: c.title + ' — Frontend System Design Question',
        description: clip(c.tagline || c.title, 155),
        keywords: ['frontend system design', c.title.toLowerCase().replace(/^design (a |an )?/, ''), 'system design interview'],
        group: 'System Design',
        blocks,
        deep: { type: 'practice', mode: 'design', refId: c.id },
        deepLabel: 'Open the full case',
      });
    }
  }

  // ---- Behavioral prompts ----
  {
    const used = new Set();
    for (const b of behavioralPrompts) {
      const slug = uniqueSlug(used, slugify(b.competency + ' ' + b.prompt), b.id);
      const blocks = [P(stripHtml(b.prompt))];
      if (b.followups && b.followups.length) { blocks.push(H('Likely follow-ups')); blocks.push(UL(b.followups.map(stripHtml))); }
      if (b.hint) { blocks.push(H('How to approach it')); blocks.push(P(stripHtml(b.hint))); }
      const fullTitle = b.competency + ': ' + clip(b.prompt, 50);
      push({
        kind: 'behavioral', id: b.id, slug,
        title: fullTitle.length > 68 ? fullTitle.slice(0, 67).replace(/\s+\S*$/, '') + '…' : fullTitle,
        seoTitle: b.competency + ' — Behavioral Interview Question (STAR)',
        description: clip(b.prompt, 155),
        keywords: [b.competency.toLowerCase(), 'behavioral interview', 'STAR method'],
        group: 'Behavioral',
        blocks,
        deep: { type: 'practice', mode: 'behavioral', refId: b.id },
        deepLabel: 'Practice with STAR scaffold',
      });
    }
  }

  // ---- Trade-offs ----
  {
    const used = new Set();
    for (const t of tradeoffs) {
      const slug = uniqueSlug(used, slugify(t.title), t.id);
      const blocks = [P(stripHtml(t.prompt))];
      for (const o of t.options) {
        blocks.push(H(stripHtml(o.label)));
        if (o.strengths) blocks.push(UL(o.strengths.map((s) => 'Strength: ' + stripHtml(s))));
        if (o.weaknesses) blocks.push(UL(o.weaknesses.map((s) => 'Weakness: ' + stripHtml(s))));
      }
      if (t.seniorTake) { blocks.push(H('The senior take')); blocks.push(P(stripHtml(t.seniorTake))); }
      push({
        kind: 'tradeoff', id: t.id, slug,
        title: t.title,
        seoTitle: t.title + ' — Frontend Engineering Trade-off',
        description: clip(t.prompt, 155),
        keywords: [t.title.toLowerCase(), (t.domain || '').toLowerCase(), 'engineering trade-off'],
        group: t.domain || 'Trade-offs',
        blocks,
        deep: { type: 'practice', mode: 'tradeoff', refId: t.id },
        deepLabel: 'See the full breakdown',
      });
    }
  }

  // ---- Performance scenarios ----
  {
    const used = new Set();
    for (const s of perfScenarios) {
      const slug = uniqueSlug(used, slugify(s.title), s.id);
      const blocks = [];
      if (s.symptom) { blocks.push(H('Symptom')); blocks.push(P(stripHtml(s.symptom))); }
      if (s.cause) { blocks.push(H('Root cause')); blocks.push(P(stripHtml(s.cause))); }
      if (s.fix) { blocks.push(H('The fix')); blocks.push(P(stripHtml(s.fix))); }
      push({
        kind: 'perf', id: s.id, slug,
        title: s.title,
        seoTitle: s.title + ' — Frontend Performance Problem & Fix',
        description: clip(s.symptom || s.title, 155),
        keywords: [s.title.toLowerCase(), 'web performance', (s.metric || '').toLowerCase()],
        group: 'Performance',
        blocks,
        deep: { type: 'practice', mode: 'perf', refId: s.id },
        deepLabel: 'Work through it in the lab',
      });
    }
  }

  // attach canonical path + a ~300-char text preview (used by related cards)
  for (const it of items) {
    it.path = '/' + SECTIONS[it.kind].prefix + '/' + it.slug;
    const text = it.blocks
      .map((b) => {
        if (b.t === 'p' || b.t === 'h' || b.t === 'answer') return b.v;
        if (b.t === 'ul' || b.t === 'ol') return b.v.join('. ');
        if (b.t === 'code') return '';
        return '';
      })
      .filter(Boolean)
      .join(' ');
    it.preview = clip(text || it.description, 300);
  }
  return items;
}

export const contentItems = build();

// lookups
export const contentByPath = Object.fromEntries(contentItems.map((it) => [it.path, it]));
export function itemsByKind(kind) {
  return contentItems.filter((it) => it.kind === kind);
}
export function findItem(kind, slug) {
  return contentItems.find((it) => it.kind === kind && it.slug === slug) || null;
}

// Pick related items for cross-linking: prefer the same topic/group, then the
// same kind, then top up across kinds by shared keyword, guaranteeing at least
// `min` results where the catalog allows.
export function relatedFor(item, n = 6, min = 5) {
  if (!item) return [];
  const sameKind = contentItems.filter((x) => x.kind === item.kind && x.slug !== item.slug);
  const sameGroup = sameKind.filter((x) => x.group === item.group);
  const otherGroup = sameKind.filter((x) => x.group !== item.group);
  const out = [...sameGroup, ...otherGroup].slice(0, n);

  if (out.length < min) {
    const have = new Set(out.map((x) => x.path).concat(item.path));
    const kw = new Set((item.keywords || []).map((k) => k.toLowerCase()));
    const byKeyword = contentItems.filter(
      (x) => !have.has(x.path) && (x.keywords || []).some((k) => kw.has(k.toLowerCase()))
    );
    for (const x of byKeyword) { if (out.length >= n) break; out.push(x); have.add(x.path); }
    // last resort: fill from concepts so we always reach `min`
    if (out.length < min) {
      for (const x of contentItems) {
        if (out.length >= min) break;
        if (!have.has(x.path)) { out.push(x); have.add(x.path); }
      }
    }
  }
  return out.slice(0, n);
}
