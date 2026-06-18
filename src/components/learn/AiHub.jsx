import { useEffect } from 'react';
import { aiLessonCount } from '../../data/aiLessons.js';
import { aiQuestionCount } from '../../data/aiQuestions.js';

// The /ai landing page: explains the AI Frontend Engineer role, then routes into
// the lessons, interview questions, and hands-on UI drills.

const SKILLS = [
  ['LLM APIs', 'Streaming responses, tool calling, structured outputs, retries, cancellation.'],
  ['Agentic experiences', 'Multi-turn conversations, tool-call loops, approval / human-in-the-loop flows.'],
  ['AI UX patterns', 'Perceived latency, stop / regenerate, trust & safety, accessible streaming.'],
  ['Multimodal inputs', 'Text, files, images, audio and context attachment.'],
  ['App architecture', 'Orchestration layers, reusable components, message pipelines, artifact rendering.'],
  ['State management', 'Conversation history, streaming tokens, request lifecycle, errors.'],
];

export default function AiHub({ onNavigate }) {
  useEffect(() => {
    const base = document.title;
    document.title = 'AI Frontend Engineer — build AI-native interfaces · Frontload';
    return () => { document.title = base; };
  }, []);

  const go = (t) => () => onNavigate && onNavigate(t);

  return (
    <div className="mx-auto max-w-wide px-4 pb-16 pt-10 sm:px-6">
      <header className="max-w-reading">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal">New track</p>
        <h1 className="mt-2 font-display text-4xl leading-tight text-ink sm:text-5xl">AI Frontend Engineer</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-inksoft">
          How to build AI-native interfaces at production quality — advanced React patterns and performance for
          AI-native apps.
        </p>
      </header>

      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        <button onClick={go({ type: 'ailesson', slug: null })} className="group rounded-xl border border-line bg-bg2 p-4 text-left transition hover:border-teal/40">
          <div className="font-display text-lg text-ink transition group-hover:text-teal">Lessons →</div>
          <div className="mt-1 text-[13px] text-inksoft">{aiLessonCount} chaptered lessons, from APIs to architecture.</div>
        </button>
        <button onClick={go({ type: 'aiq', slug: null })} className="group rounded-xl border border-line bg-bg2 p-4 text-left transition hover:border-teal/40">
          <div className="font-display text-lg text-ink transition group-hover:text-teal">Interview questions →</div>
          <div className="mt-1 text-[13px] text-inksoft">{aiQuestionCount} deep-dive answers, grouped by theme.</div>
        </button>
        <button onClick={go({ type: 'practice', mode: 'ui', refId: 'ai-chat-thread' })} className="group rounded-xl border border-line bg-bg2 p-4 text-left transition hover:border-teal/40">
          <div className="font-display text-lg text-ink transition group-hover:text-teal">UI coding drills →</div>
          <div className="mt-1 text-[13px] text-inksoft">Build a streaming chat, tool timeline and more, in the sandbox.</div>
        </button>
      </div>

      <section className="mt-12 max-w-reading">
        <h2 className="font-display text-2xl text-ink">What is an AI Frontend Engineer?</h2>
        <p className="mt-3 text-[15px] leading-relaxed text-inksoft">
          An AI Frontend Engineer is a frontend engineer who specializes in building AI-powered products and
          experiences. The AI products you use every day — ChatGPT, Codex, Claude Code, n8n, Lovable — all involve a
          good degree of AI frontend engineering.
        </p>
        <p className="mt-3 text-[15px] leading-relaxed text-inksoft">
          It builds on <strong>core frontend engineering</strong> — UI architecture, design systems, state management,
          routing, performance and accessibility. On top of those fundamentals, AI frontend engineers add:
        </p>
      </section>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SKILLS.map(([title, body]) => (
          <div key={title} className="rounded-xl border border-line bg-bg2 p-4">
            <div className="text-[14px] font-semibold text-ink">{title}</div>
            <p className="mt-1.5 text-[13px] leading-relaxed text-inksoft">{body}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 rounded-xl border border-teal/30 bg-teal/[0.05] p-5">
        <p className="text-[14px] leading-relaxed text-inksoft">
          <strong className="text-ink">A note on the drills:</strong> the practice sandbox has no network and no API
          keys — every drill ships a small mock model (a fake token stream), so you focus purely on the front-end
          craft: streaming UX, conversation state, cancellation and accessibility. Nothing here costs a cent to run.
        </p>
      </div>

      <div className="mt-8">
        <button onClick={go({ type: 'ailesson', slug: null })} className="rounded-lg bg-teal px-5 py-2.5 text-[14px] font-medium text-bg transition hover:opacity-90">
          Start the lessons →
        </button>
      </div>
    </div>
  );
}
