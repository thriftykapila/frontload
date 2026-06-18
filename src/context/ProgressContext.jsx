import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { reviewItems } from '../data/reviewCatalog.js';
import { codingQuestions } from '../data/codingQuestions.js';
import { uiChallenges } from '../data/uiChallenges.js';
import { cssChallenges } from '../data/cssChallenges.js';
import { debugChallenges } from '../data/debugChallenges.js';
import { behavioralPrompts } from '../data/behavioral.js';
import { tradeoffs } from '../data/tradeoffs.js';
import { perfScenarios } from '../data/perfLab.js';
import { newRecord, schedule, isDue, strength, INTERVALS } from '../lib/srs.js';

const STORE_KEY = 'ffm_plan_v1';
const CODING_KEY = 'ffm_react_coding_v1';
const UI_KEY = 'ffm_ui_v1';
const CSS_KEY = 'ffm_css_v1';
const DEBUG_KEY = 'ffm_debug_v1';
const BEH_KEY = 'ffm_behavioral_v1';
const DAY = 86400000;

// ---- domain taxonomy ----
export const DOMAINS = [
  'JavaScript Core',
  'Async & Event Loop',
  'Rendering & CSS',
  'Web Platform',
  'Network & Security',
  'React',
  'Performance',
  'DSA & Patterns',
  'UI Coding',
  'System Design',
  'TypeScript & Testing',
  'Behavioral & Leadership',
];

export const DOMAIN_ANCHOR = {
  'JavaScript Core': 'js',
  'Async & Event Loop': 'async',
  'Rendering & CSS': 'render',
  'Web Platform': 'web',
  'Network & Security': 'net',
  React: null,
  Performance: 'perf',
  'DSA & Patterns': 'dsa',
  'UI Coding': null,
  'System Design': 'design',
  'TypeScript & Testing': null,
  'Behavioral & Leadership': null,
};

const TOPIC_DOMAIN = {
  Types: 'JavaScript Core', Coercion: 'JavaScript Core', Scope: 'JavaScript Core', this: 'JavaScript Core',
  Closures: 'JavaScript Core', Prototypes: 'JavaScript Core', 'ES6+': 'JavaScript Core', Arrays: 'JavaScript Core',
  Equality: 'JavaScript Core', JS: 'JavaScript Core', Functions: 'JavaScript Core', Modules: 'JavaScript Core',
  Truthiness: 'JavaScript Core', Hoisting: 'JavaScript Core', TDZ: 'JavaScript Core', Numbers: 'JavaScript Core',
  Objects: 'JavaScript Core', References: 'JavaScript Core', Operators: 'JavaScript Core', Strings: 'JavaScript Core',
  Async: 'Async & Event Loop', async: 'Async & Event Loop', 'Event loop': 'Async & Event Loop', Promises: 'Async & Event Loop',
  Rendering: 'Rendering & CSS', CSS: 'Rendering & CSS', HTML: 'Rendering & CSS',
  Web: 'Web Platform',
  Network: 'Network & Security', Security: 'Network & Security',
  React: 'React',
  Performance: 'Performance',
  DSA: 'DSA & Patterns',
  'System Design': 'System Design',
  TypeScript: 'TypeScript & Testing', Testing: 'TypeScript & Testing',
  Redux: 'React', 'State Management': 'React', SSR: 'React', 'Next.js': 'React',
  Browser: 'Rendering & CSS', Accessibility: 'Web Platform', A11y: 'Web Platform',
  Tooling: 'Performance', Build: 'Performance', Architecture: 'System Design',
};

const CODING_DOMAIN = {
  Polyfills: 'JavaScript Core', Async: 'Async & Event Loop', 'Higher-Order Fns': 'JavaScript Core',
  Arrays: 'DSA & Patterns', Patterns: 'DSA & Patterns', 'DSA · Arrays': 'DSA & Patterns',
  'DSA · Strings': 'DSA & Patterns', Utilities: 'JavaScript Core',
};

const DEBUG_DOMAIN = {
  React: 'React', JavaScript: 'JavaScript Core', Async: 'Async & Event Loop',
};

const domainOfTopic = (t) => TOPIC_DOMAIN[t] || 'JavaScript Core';
const domainOfCoding = (c) => CODING_DOMAIN[c] || 'JavaScript Core';

// ---- practice-item lookups (for adaptive recommendations) ----
const CODING_BY_ID = Object.fromEntries(codingQuestions.map((q) => [q.id, q]));
const UI_BY_ID = Object.fromEntries(uiChallenges.map((q) => [q.id, q]));
const CSS_BY_ID = Object.fromEntries(cssChallenges.map((q) => [q.id, q]));
const DEBUG_BY_ID = Object.fromEntries(debugChallenges.map((q) => [q.id, q]));
const BEH_BY_ID = Object.fromEntries(behavioralPrompts.map((q) => [q.id, q]));
const TRADEOFF_BY_ID = Object.fromEntries(tradeoffs.map((q) => [q.id, q]));
const PERF_BY_ID = Object.fromEntries(perfScenarios.map((q) => [q.id, q]));

const MODE_OF_KIND = { coding: 'coding', ui: 'ui', css: 'css', debug: 'debug', design: 'design', behavioral: 'behavioral', tradeoff: 'tradeoff', perf: 'perf', quiz: 'quiz', out: 'output' };

function domainOfPractice(kind, refId) {
  if (kind === 'coding') return domainOfCoding((CODING_BY_ID[refId] || {}).cat);
  if (kind === 'ui') return 'UI Coding';
  if (kind === 'css') return 'Rendering & CSS';
  if (kind === 'debug') return DEBUG_DOMAIN[(DEBUG_BY_ID[refId] || {}).category] || 'JavaScript Core';
  if (kind === 'design') return 'System Design';
  if (kind === 'behavioral') return 'Behavioral & Leadership';
  if (kind === 'tradeoff') return (TRADEOFF_BY_ID[refId] || {}).domain || 'System Design';
  if (kind === 'perf') return 'Performance';
  return 'JavaScript Core';
}
export function titleOfPractice(kind, refId) {
  if (kind === 'coding') return (CODING_BY_ID[refId] || {}).title || refId;
  if (kind === 'ui') return (UI_BY_ID[refId] || {}).title || refId;
  if (kind === 'css') return (CSS_BY_ID[refId] || {}).title || refId;
  if (kind === 'debug') return (DEBUG_BY_ID[refId] || {}).title || refId;
  if (kind === 'behavioral') return (BEH_BY_ID[refId] || {}).competency || refId;
  if (kind === 'tradeoff') return (TRADEOFF_BY_ID[refId] || {}).title || refId;
  if (kind === 'perf') return (PERF_BY_ID[refId] || {}).title || refId;
  return refId;
}

function dayKey(ts) {
  const d = new Date(ts);
  return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
}

function readStore(key) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

function behSeen(e) {
  if (!e) return false;
  if (e.scores && Object.keys(e.scores).length) return true;
  return !!(e.s || e.t || e.a || e.r);
}
function behStrength(e) {
  if (!e || !e.scores) return 0.3;
  const vals = Object.values(e.scores);
  if (!vals.length) return 0.3;
  return Math.min(1, vals.reduce((s, v) => s + v, 0) / (vals.length * 3));
}

const ProgressContext = createContext(null);

const BASE = () => ({ srs: {}, streak: { day: null, current: 0, longest: 0 }, activity: {}, trend: [], practice: {}, topics: {}, log: [] });

export function ProgressProvider({ children }) {
  const [state, setState] = useState(() => {
    try {
      const raw = window.localStorage.getItem(STORE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      if (parsed && parsed.srs) return { ...BASE(), ...parsed };
      return BASE();
    } catch (e) {
      return BASE();
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (e) {
      /* ignore */
    }
  }, [state]);

  // record one review outcome for a catalog item id (quiz / output / flashcard)
  const recordReview = useCallback((id, grade, topic) => {
    const now = Date.now();
    setState((prev) => {
      const rec = schedule(prev.srs[id] || newRecord(), grade, now);
      const today = dayKey(now);
      let streak = prev.streak;
      if (streak.day !== today) {
        const yest = dayKey(now - DAY);
        const current = streak.day === yest ? (streak.current || 0) + 1 : 1;
        streak = { day: today, current, longest: Math.max(streak.longest || 0, current) };
      }
      const activity = { ...(prev.activity || {}) };
      activity[today] = (activity[today] || 0) + 1;
      let topics = prev.topics;
      if (topic) {
        topics = { ...prev.topics };
        const t = { ...(topics[topic] || { seen: 0, miss: 0 }) };
        t.seen += 1;
        if (!grade) t.miss += 1;
        topics[topic] = t;
      }
      return { ...prev, srs: { ...prev.srs, [id]: rec }, streak, activity, topics };
    });
  }, []);

  // record an attempt for any non-review practice mode (coding/ui/css/debug/design/behavioral)
  const recordPractice = useCallback((kind, refId, opts = {}) => {
    const now = Date.now();
    setState((prev) => {
      const key = kind + ':' + refId;
      const cur = prev.practice[key] || { kind, refId, box: 0, attempts: 0, solves: 0, due: 0, ts: 0, domain: domainOfPractice(kind, refId) };
      const good = opts.solved === true || opts.correct === true || (typeof opts.score === 'number' && opts.score >= 0.8);
      const partial = !good && typeof opts.score === 'number' && opts.score >= 0.4;
      let box = cur.box || 0;
      if (good) box = Math.min(box + 1, INTERVALS.length - 1);
      else if (partial) box = Math.max(1, box);
      else box = 0;
      const next = {
        ...cur,
        box,
        attempts: (cur.attempts || 0) + 1,
        solves: (cur.solves || 0) + (good ? 1 : 0),
        due: now + INTERVALS[box] * DAY,
        ts: now,
        domain: cur.domain || domainOfPractice(kind, refId),
      };
      const today = dayKey(now);
      const activity = { ...(prev.activity || {}) };
      activity[today] = (activity[today] || 0) + 1;
      const log = [{ kind, refId, good, ts: now }].concat(prev.log || []).slice(0, 200);
      return { ...prev, practice: { ...prev.practice, [key]: next }, activity, log };
    });
  }, []);

  const reset = useCallback(() => setState(BASE()), []);

  const checkIn = useCallback(() => {
    const now = Date.now();
    setState((prev) => {
      const today = dayKey(now);
      if (prev.streak.day === today) return prev;
      const yest = dayKey(now - DAY);
      const current = prev.streak.day === yest ? (prev.streak.current || 0) + 1 : 1;
      const activity = { ...(prev.activity || {}) };
      activity[today] = activity[today] || 1;
      return { ...prev, streak: { day: today, current, longest: Math.max(prev.streak.longest || 0, current) }, activity };
    });
  }, []);

  // ---- derived: counts ----
  const counts = useMemo(() => {
    const now = Date.now();
    let due = 0, seen = 0, newish = 0;
    for (const it of reviewItems) {
      const rec = state.srs[it.id];
      if (!rec || !rec.seen) newish += 1;
      else {
        seen += 1;
        if (isDue(rec, now)) due += 1;
      }
    }
    return { due, seen, new: newish, total: reviewItems.length };
  }, [state.srs]);

  // ---- derived: readiness per domain (folds in every mode's store) ----
  const getReadiness = useCallback(() => {
    const now = Date.now();
    const coding = readStore(CODING_KEY);
    const ui = readStore(UI_KEY);
    const css = readStore(CSS_KEY);
    const dbg = readStore(DEBUG_KEY);
    const beh = readStore(BEH_KEY);
    const acc = {};
    DOMAINS.forEach((d) => (acc[d] = { domain: d, total: 0, seen: 0, strengthSum: 0, due: 0 }));

    for (const it of reviewItems) {
      const a = acc[domainOfTopic(it.topic)];
      a.total += 1;
      const rec = state.srs[it.id];
      if (rec && rec.seen) {
        a.seen += 1;
        a.strengthSum += strength(rec);
        if (isDue(rec, now)) a.due += 1;
      }
    }
    for (const q of codingQuestions) {
      const a = acc[domainOfCoding(q.cat)];
      a.total += 1;
      const r = coding[q.id];
      if (r && (r.attempts > 0 || r.solved)) {
        a.seen += 1;
        a.strengthSum += r.solved ? 1 : 0.3;
      }
    }
    for (const c of uiChallenges) {
      const a = acc['UI Coding'];
      a.total += 1;
      const e = ui[c.id];
      const dn = e && Array.isArray(e.done) ? e.done.length : 0;
      if (e && (dn > 0 || e.jsx)) {
        a.seen += 1;
        a.strengthSum += c.criteria.length ? dn / c.criteria.length : 0;
      }
    }
    for (const c of cssChallenges) {
      const a = acc['Rendering & CSS'];
      a.total += 1;
      const e = css[c.id];
      if (e && (e.done || (e.code && e.code !== c.starter))) {
        a.seen += 1;
        a.strengthSum += e.done ? 1 : 0.5;
      }
    }
    for (const c of debugChallenges) {
      const a = acc[DEBUG_DOMAIN[c.category] || 'JavaScript Core'];
      a.total += 1;
      const e = dbg[c.id];
      if (e && e.code && e.code !== c.buggy) {
        a.seen += 1;
        a.strengthSum += 0.6;
      }
    }
    for (const p of behavioralPrompts) {
      const a = acc['Behavioral & Leadership'];
      a.total += 1;
      const e = beh[p.id];
      if (behSeen(e)) {
        a.seen += 1;
        a.strengthSum += behStrength(e);
      }
    }

    const domains = DOMAINS.map((d) => {
      const a = acc[d];
      const coverage = a.total ? a.seen / a.total : 0;
      const strengthAvg = a.seen ? a.strengthSum / a.seen : 0;
      const score = Math.round(100 * (0.45 * coverage + 0.55 * strengthAvg));
      let label = 'Untouched';
      if (a.seen > 0) label = score < 40 ? 'Shaky' : score < 70 ? 'Building' : 'Solid';
      return { domain: d, score, label, total: a.total, seen: a.seen, due: a.due, anchor: DOMAIN_ANCHOR[d] };
    }).filter((d) => d.total > 0);

    const weightTotal = domains.reduce((s, d) => s + d.total, 0);
    const overall = weightTotal ? Math.round(domains.reduce((s, d) => s + d.score * d.total, 0) / weightTotal) : 0;
    return { overall, domains };
  }, [state.srs]);

  // ---- derived: weak topics from wrong answers ----
  const getWeakTopics = useCallback(() => {
    const out = [];
    for (const topic in state.topics) {
      const t = state.topics[topic];
      if (t.seen >= 2 && t.miss / t.seen >= 0.4) {
        const domain = domainOfTopic(topic);
        out.push({ topic, domain, anchor: DOMAIN_ANCHOR[domain], seen: t.seen, miss: t.miss, rate: t.miss / t.seen });
      }
    }
    return out.sort((a, b) => b.rate - a.rate || b.miss - a.miss).slice(0, 5);
  }, [state.topics]);

  // ---- derived: concrete next actions across every mode ----
  const getRecommendations = useCallback(() => {
    const now = Date.now();
    const recs = [];
    const seenRef = new Set();

    // 1) practice items that are due to re-attempt (spaced repetition across modes)
    Object.values(state.practice)
      .filter((p) => p.due && p.due <= now)
      .sort((a, b) => (a.box - b.box) || (a.due - b.due))
      .forEach((p) => {
        const k = p.kind + ':' + p.refId;
        if (seenRef.has(k)) return;
        seenRef.add(k);
        recs.push({
          id: k,
          mode: MODE_OF_KIND[p.kind] || 'coding',
          refId: p.refId,
          title: titleOfPractice(p.kind, p.refId),
          reason: p.box >= 2 ? 'Spaced review — due again' : p.solves > 0 ? 'Reinforce a recent solve' : 'Needs another pass',
          domain: p.domain,
          weight: 200 - (p.box || 0) * 10,
        });
      });

    // 2) weak topics from wrong answers → study in Learn
    getWeakTopics().forEach((t) => {
      recs.push({
        id: 'topic:' + t.topic,
        mode: 'learn',
        anchor: t.anchor,
        title: 'Review: ' + t.topic,
        reason: 'Missed ' + t.miss + ' of last ' + t.seen,
        domain: t.domain,
        weight: 150 + Math.round(t.rate * 30),
      });
    });

    // 3) weakest domains overall → study or open the right mode
    const r = getReadiness();
    r.domains
      .filter((d) => d.label !== 'Solid')
      .sort((a, b) => a.score - b.score)
      .slice(0, 4)
      .forEach((d) => {
        let mode = 'learn';
        if (!d.anchor) {
          if (d.domain === 'UI Coding') mode = 'ui';
          else if (d.domain === 'System Design') mode = 'design';
          else if (d.domain === 'Behavioral & Leadership') mode = 'behavioral';
          else if (d.domain === 'React') mode = 'quiz';
          else if (d.domain === 'TypeScript & Testing') mode = 'quiz';
          else mode = 'quiz';
        }
        recs.push({
          id: 'domain:' + d.domain,
          mode,
          anchor: d.anchor || null,
          title: (mode === 'learn' ? 'Study ' : 'Practice ') + d.domain,
          reason: d.label + ' · ' + d.score + '%' + (d.due ? ' · ' + d.due + ' due' : ''),
          domain: d.domain,
          weight: 100 - d.score,
        });
      });

    // dedupe by domain so the list isn't dominated by one area
    const byDomain = {};
    const final = [];
    recs.sort((a, b) => b.weight - a.weight).forEach((rec) => {
      const c = byDomain[rec.domain] || 0;
      if (c >= 2) return;
      byDomain[rec.domain] = c + 1;
      final.push(rec);
    });
    return final.slice(0, 6);
  }, [state.practice, getWeakTopics, getReadiness]);

  // ---- build a review queue (quiz / output / flashcards) ----
  const buildQueue = useCallback((opts = {}) => {
    const now = Date.now();
    const cap = opts.cap || 20;
    const newPerDay = opts.newPerDay != null ? opts.newPerDay : 8;
    const inScope = (it) => {
      if (opts.domains && !opts.domains.includes(domainOfTopic(it.topic))) return false;
      return true;
    };
    const due = [];
    const fresh = [];
    for (const it of reviewItems) {
      if (!inScope(it)) continue;
      const rec = state.srs[it.id];
      if (rec && rec.seen) {
        if (isDue(rec, now)) due.push(it);
      } else {
        fresh.push(it);
      }
    }
    const shuffle = (a) => {
      const r = a.slice();
      for (let i = r.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [r[i], r[j]] = [r[j], r[i]];
      }
      return r;
    };
    return shuffle(due).concat(shuffle(fresh).slice(0, newPerDay)).slice(0, cap);
  }, [state.srs]);

  // snapshot a daily readiness point
  useEffect(() => {
    const g = getReadiness();
    const today = dayKey(Date.now());
    const dmap = {};
    g.domains.forEach((d) => (dmap[d.domain] = d.score));
    setState((prev) => {
      const trend = (prev.trend || []).slice();
      const last = trend[trend.length - 1];
      if (last && last.day === today) {
        if (last.overall === g.overall) return prev;
        trend[trend.length - 1] = { day: today, overall: g.overall, d: dmap };
      } else {
        trend.push({ day: today, overall: g.overall, d: dmap });
      }
      return { ...prev, trend: trend.slice(-120) };
    });
     
  }, [state.srs, state.streak.day, state.practice, getReadiness]);

  const checkedInToday = state.streak.day === dayKey(Date.now());

  const value = useMemo(
    () => ({
      streak: state.streak, checkedInToday, counts, recordReview, recordPractice, checkIn, reset,
      getReadiness, getRecommendations, getWeakTopics, buildQueue,
      activity: state.activity || {}, trend: state.trend || [], practice: state.practice || {},
    }),
    [state.streak, checkedInToday, counts, recordReview, recordPractice, checkIn, reset, getReadiness, getRecommendations, getWeakTopics, buildQueue, state.activity, state.trend, state.practice]
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  return ctx;
}
