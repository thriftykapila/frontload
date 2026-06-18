import { useMemo, useState } from 'react';
import { phases, graph, allTopicIds } from '../data/roadmap.js';
import { RoadmapViz, ROADMAP_VIZ } from './roadmap/RoadmapVisuals.jsx';
import { reactThemesWithQuestions, isAuthored, authoredReactCount } from '../data/reactQuestions.js';
import { aiThemesWithQuestions, isAiAuthored, authoredAiCount } from '../data/aiQuestions.js';
import { TableOfContents } from './learn/JsTutorial.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useConfirm } from '../context/ConfirmContext.jsx';

const STORE = 'ffm_roadmap_v1';
const VIEW_KEY = 'ffm_roadmap_view';
const loadDone = () => { try { const r = JSON.parse(localStorage.getItem(STORE)); return (r && r.done) || {}; } catch (e) { return {}; } };
const saveDone = (done) => { try { localStorage.setItem(STORE, JSON.stringify({ done })); } catch (e) { /* ignore */ } };

const MODE_LABEL = { coding: 'Coding', ui: 'UI Build', css: 'CSS', debug: 'Debug', design: 'System Design', behavioral: 'Behavioral', quiz: 'Quiz', output: 'Guess Output', mock: 'Mock' };

const topicById = {};
phases.forEach((ph) => ph.chapters.forEach((c) => c.topics.forEach((t) => { topicById[t.id] = t; })));

function Ring({ pct, size = 34 }) {
  const r = (size - 5) / 2, c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} className="shrink-0 -rotate-90" role="img" aria-label={Math.round(pct) + "% complete"}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(var(--c-bg4))" strokeWidth="3.5" />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(var(--c-amber))" strokeWidth="3.5" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} />
    </svg>
  );
}

export default function Roadmap({ onGoToPractice, onOpenGuide }) {
  const toast = useToast();
  const confirm = useConfirm();
  const [done, setDone] = useState(loadDone);
  const [view, setView] = useState(() => { try { return localStorage.getItem(VIEW_KEY) || 'plan'; } catch (e) { return 'plan'; } });
  const [open, setOpen] = useState({ [phases[0].id]: true });
  const [vizOpen, setVizOpen] = useState({});
  const [flashId, setFlashId] = useState(null);
  const [tutTab, setTutTab] = useState('js');

  const total = allTopicIds.length;
  const doneCount = allTopicIds.filter((id) => done[id]).length;
  const overall = total ? Math.round((doneCount / total) * 100) : 0;

  function setViewP(v) { setView(v); try { localStorage.setItem(VIEW_KEY, v); } catch (e) { /* ignore */ } }
  function toggle(id) { setDone((d) => { const n = { ...d, [id]: !d[id] }; if (!n[id]) delete n[id]; saveDone(n); return n; }); }
  function phaseStats(ph) { const ids = ph.chapters.flatMap((c) => c.topics.map((t) => t.id)); const dn = ids.filter((id) => done[id]).length; return { dn, n: ids.length, pct: ids.length ? Math.round((dn / ids.length) * 100) : 0 }; }
  function study(t) { if (t.learn && onOpenGuide) onOpenGuide(t.learn); }
  function practice(t) { if (t.do && onGoToPractice) onGoToPractice(t.do.mode, t.do.ref); }
  async function reset() {
    const ok = await confirm({ title: 'Reset roadmap progress?', message: 'This clears every checked-off topic. Your other progress is untouched.', confirmText: 'Reset', danger: true });
    if (!ok) return;
    setDone({}); saveDone({}); toast('Roadmap progress reset', 'info');
  }

  function revealInPlan(topicId) {
    const ph = phases.find((p) => p.chapters.some((c) => c.topics.some((t) => t.id === topicId)));
    if (ph) setOpen((o) => ({ ...o, [ph.id]: true }));
    setViewP('plan');
    setFlashId(topicId);
    setTimeout(() => { const el = document.getElementById('rm-topic-' + topicId); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 80);
    setTimeout(() => setFlashId(null), 2000);
  }

  function nodeAction(n) {
    const t = topicById[n.topic];
    if (!t) return;
    if (t.learn) study(t);
    else if (t.do) practice(t);
    else revealInPlan(t.id); // no direct study/drill link → jump to its place in the Plan
  }

  const seg = (id, label) => (
    <button onClick={() => setViewP(id)} aria-pressed={view === id}
      className={'rounded-full px-3.5 py-1.5 text-sm font-medium transition ' + (view === id ? 'bg-amber text-bg' : 'text-inksoft hover:text-ink')}>
      {label}
    </button>
  );

  return (
    <div className="mx-auto max-w-wide px-4 pb-16 pt-2">
      {/* header */}
      <div className="mb-5">
        <h1 className="font-display text-3xl font-semibold text-ink sm:text-4xl">Frontend Roadmap</h1>
        <p className="mt-1 max-w-2xl text-sm text-inksoft">A structured, multi-week path from markup to system design — broken into phases, chapters and topics. Every topic links straight into the guide to study and a drill to practise.</p>
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-bg2 p-4">
        <Ring pct={overall} />
        <div className="min-w-0">
          <div className="text-sm font-semibold text-ink">{doneCount} of {total} topics</div>
          <div className="text-[11px] text-inkfaint">{overall}% of the roadmap complete</div>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-1 rounded-full border border-line bg-bg p-1">
          {seg('plan', 'Plan')}{seg('tutorial', 'Tutorials')}{seg('board', 'Board')}{seg('graph', 'Knowledge graph')}{seg('visuals', 'Visuals')}
        </div>
        <button onClick={reset} className="rounded-lg border border-line px-2.5 py-1 text-[11px] text-inksoft transition hover:text-rose">Reset</button>
      </div>

      {/* ---------------- PLAN (timeline) ---------------- */}
      {view === 'plan' && (
        <ol className="relative space-y-3 before:absolute before:left-[15px] before:top-2 before:bottom-2 before:w-px before:bg-line">
          {phases.map((ph, pi) => {
            const st = phaseStats(ph);
            const isOpen = !!open[ph.id];
            return (
              <li key={ph.id} className="relative pl-10">
                <span className={'absolute left-[7px] top-4 grid h-4 w-4 place-items-center rounded-full border-2 ' + (st.pct === 100 ? 'border-green bg-green' : st.pct > 0 ? 'border-amber bg-bg' : 'border-line bg-bg')}>
                  {st.pct === 100 && <span className="text-[8px] font-bold text-bg">✓</span>}
                </span>
                <div className="overflow-hidden rounded-2xl border border-line bg-bg2">
                  <button onClick={() => setOpen((o) => ({ ...o, [ph.id]: !o[ph.id] }))} aria-expanded={isOpen} className="flex w-full items-start gap-3 p-4 text-left">
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                        <span className="font-display text-lg font-semibold text-ink">{pi + 1}. {ph.title}</span>
                        <span className="rounded-full border border-line px-2 py-0.5 text-[10px] uppercase tracking-wide text-amber">{ph.weeks}</span>
                      </span>
                      <span className="mt-1 block text-sm text-inksoft">{ph.summary}</span>
                    </span>
                    <span className="flex shrink-0 flex-col items-end gap-1">
                      <span className="text-[11px] text-inkfaint">{st.dn}/{st.n}</span>
                      <span className="h-1.5 w-16 overflow-hidden rounded-full bg-bg4"><span className="block h-full rounded-full bg-amber" style={{ width: st.pct + '%' }} /></span>
                      <span aria-hidden="true" className="text-inkfaint">{isOpen ? '▾' : '▸'}</span>
                    </span>
                  </button>

                  {isOpen && (
                    <div className="border-t border-line p-4 pt-3">
                      {ph.chapters.map((ch) => (
                        <div key={ch.id} className="mb-4 last:mb-0">
                          <div className="mb-2 flex items-baseline gap-2">
                            <h3 className="text-sm font-semibold text-teal">{ch.title}</h3>
                            <span className="text-[10px] uppercase tracking-wide text-inkfaint">{ch.time}</span>
                          </div>
                          <ul className="space-y-2">
                            {ch.topics.map((t) => (
                              <li key={t.id} id={'rm-topic-' + t.id} className={'scroll-mt-24 rounded-xl border bg-bg3/40 p-3 transition-colors ' + (flashId === t.id ? 'border-amber ring-2 ring-amber/50' : 'border-line')}>
                                <div className="flex items-start gap-3">
                                  <button onClick={() => toggle(t.id)} role="checkbox" aria-checked={!!done[t.id]}
                                    aria-label={(done[t.id] ? 'Mark as not done: ' : 'Mark as done: ') + t.t}
                                    className={'mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded border text-[11px] transition ' + (done[t.id] ? 'border-green bg-green/20 text-green' : 'border-line text-transparent hover:border-amber/60')}><span aria-hidden="true">✓</span></button>
                                  <div className="min-w-0 flex-1">
                                    <div className={'text-sm font-medium ' + (done[t.id] ? 'text-inkfaint line-through' : 'text-ink')}>{t.t}</div>
                                    <ul className="mt-1 space-y-0.5">
                                      {t.p.map((pt, i) => <li key={i} className="text-[12px] leading-relaxed text-inksoft">• {pt}</li>)}
                                    </ul>
                                    {t.build && <div className="mt-1 text-[11px] italic text-violet">Build: {t.build}</div>}
                                    {t.detail && (
                                      <div className="mt-2 rounded-lg border border-line bg-bg2/60 p-2.5">
                                        <p className="text-[11.5px] leading-relaxed text-inksoft"><span className="font-semibold text-amber">Why it matters: </span>{t.detail.why}</p>
                                        {t.detail.pitfalls && t.detail.pitfalls.length > 0 && (
                                          <div className="mt-1.5">
                                            <span className="text-[10px] font-semibold uppercase tracking-wide text-rose">Common pitfalls</span>
                                            <ul className="mt-0.5 space-y-0.5">
                                              {t.detail.pitfalls.map((pf, i) => <li key={i} className="text-[11.5px] leading-relaxed text-inkfaint">– {pf}</li>)}
                                            </ul>
                                          </div>
                                        )}
                                      </div>
                                    )}
                                    <div className="mt-2 flex flex-wrap gap-1.5">
                                      {t.learn && <button onClick={() => study(t)} aria-label={'Study: ' + t.t} className="rounded-md border border-teal/40 bg-teal/10 px-2 py-0.5 text-[11px] text-teal transition hover:bg-teal/20">Study <span aria-hidden="true">↗</span></button>}
                                      {t.do && <button onClick={() => practice(t)} aria-label={'Practice ' + t.t + ' · ' + (MODE_LABEL[t.do.mode] || t.do.mode)} className="rounded-md border border-amber/40 bg-amber/10 px-2 py-0.5 text-[11px] text-amber transition hover:bg-amber/20">Practice · {MODE_LABEL[t.do.mode] || t.do.mode} <span aria-hidden="true">→</span></button>}
                                      {t.viz && <button onClick={() => setVizOpen((v) => ({ ...v, [t.id]: !v[t.id] }))} aria-expanded={!!vizOpen[t.id]} className="rounded-md border border-violet/40 bg-violet/10 px-2 py-0.5 text-[11px] text-violet transition hover:bg-violet/20">{vizOpen[t.id] ? 'Hide diagram' : <>Visualize <span aria-hidden="true">◆</span></>}</button>}
                                    </div>
                                    {t.viz && vizOpen[t.id] && <div className="mt-2"><RoadmapViz id={t.viz} caption /></div>}
                                  </div>
                                </div>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {/* ---------------- BOARD (columns) ---------------- */}
      {view === 'board' && (
        <div className="scroll-thin -mx-4 overflow-x-auto px-4 pb-3">
          <div className="flex w-max gap-3">
            {phases.map((ph, pi) => {
              const st = phaseStats(ph);
              return (
                <div key={ph.id} className="w-64 shrink-0 rounded-2xl border border-line bg-bg2 p-3">
                  <div className="mb-1 text-[10px] uppercase tracking-wide text-amber">{ph.weeks}</div>
                  <div className="font-display text-sm font-semibold text-ink">{pi + 1}. {ph.title}</div>
                  <div className="mb-3 mt-1.5 flex items-center gap-2">
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-bg4"><span className="block h-full rounded-full bg-amber" style={{ width: st.pct + '%' }} /></span>
                    <span className="text-[10px] text-inkfaint">{st.dn}/{st.n}</span>
                  </div>
                  <ul className="space-y-1.5">
                    {ph.chapters.flatMap((c) => c.topics).map((t) => (
                      <li key={t.id} className="flex items-center gap-2 rounded-lg border border-line bg-bg3/40 px-2.5 py-1.5">
                        <button onClick={() => toggle(t.id)} role="checkbox" aria-checked={!!done[t.id]}
                          aria-label={(done[t.id] ? 'Mark as not done: ' : 'Mark as done: ') + t.t}
                          className={'grid h-4 w-4 shrink-0 place-items-center rounded border text-[9px] transition ' + (done[t.id] ? 'border-green bg-green/20 text-green' : 'border-line text-transparent hover:border-amber/60')}><span aria-hidden="true">✓</span></button>
                        <span className={'min-w-0 flex-1 truncate text-[12px] ' + (done[t.id] ? 'text-inkfaint line-through' : 'text-ink')} title={t.t}>{t.t}</span>
                        {t.do && <button onClick={() => practice(t)} title={'Practice · ' + (MODE_LABEL[t.do.mode] || t.do.mode)} aria-label={'Practice ' + t.t + ' · ' + (MODE_LABEL[t.do.mode] || t.do.mode)} className="shrink-0 text-[11px] text-amber hover:text-amber2"><span aria-hidden="true">→</span></button>}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ---------------- KNOWLEDGE GRAPH ---------------- */}
      {view === 'graph' && <KnowledgeGraph done={done} onNode={nodeAction} />}

      {view === 'tutorial' && (
        <div>
          <div className="mb-4 inline-flex rounded-full border border-line bg-bg2 p-1">
            {[['js', 'JavaScript'], ['react', 'React'], ['ai', 'AI Frontend']].map(([id, label]) => (
              <button key={id} onClick={() => setTutTab(id)} aria-pressed={tutTab === id}
                className={'rounded-full px-4 py-1.5 text-sm font-medium transition ' + (tutTab === id ? 'bg-amber text-bg' : 'text-inksoft hover:text-ink')}>{label}</button>
            ))}
          </div>
          {tutTab === 'ai' ? (
            <div>
              <p className="mb-4 max-w-2xl text-sm text-inksoft">AI Frontend interview questions — {authoredAiCount} answered in depth: streaming, tool calling, agentic flows, conversation state and architecture. Each is its own page you can bookmark and share.</p>
              {aiThemesWithQuestions().map((theme, pi) => {
                const acc = ['text-teal', 'text-violet', 'text-amber', 'text-green', 'text-rose'][pi % 5];
                return (
                  <section key={theme.id} className="mb-4">
                    <div className="mb-1.5 flex items-center gap-3">
                      <span className={'font-mono text-[11px] uppercase tracking-[0.12em] ' + acc}>{theme.title}</span>
                      <span className="h-px flex-1 bg-line" />
                    </div>
                    <div className="grid gap-x-6 sm:grid-cols-2">
                      {theme.questions.map((q) => {
                        const live = isAiAuthored(q);
                        return (
                          <button key={q.slug} disabled={!live}
                            onClick={() => live && window.dispatchEvent(new CustomEvent('ffm:navigate', { detail: { type: 'aiq', slug: q.slug } }))}
                            className={'flex items-baseline justify-between gap-3 border-b border-dotted border-line py-1 text-left ' + (live ? 'group/l' : 'cursor-default opacity-55')}>
                            <span className="flex items-baseline gap-2">
                              <span className={'mt-0.5 h-2.5 w-[3px] shrink-0 ' + (live ? 'bg-teal' : 'bg-line')} />
                              <span className={'text-[13px] ' + (live ? 'text-ink transition group-hover/l:text-amber' : 'text-inksoft')}>{q.title}</span>
                            </span>
                            {live ? <span className="shrink-0 font-mono text-[10px] text-inkfaint">{q.est}m</span> : <span className="shrink-0 font-mono text-[9px] uppercase tracking-wide text-inkfaint">soon</span>}
                          </button>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
              <button onClick={() => window.dispatchEvent(new CustomEvent('ffm:navigate', { detail: { type: 'aihub' } }))}
                className="mt-2 text-[12px] text-amber transition hover:underline">Open the AI Frontend track →</button>
            </div>
          ) : tutTab === 'react' ? (
            <div>
              <p className="mb-4 max-w-2xl text-sm text-inksoft">React interview questions — {authoredReactCount} answered in depth with diagrams and interactive demos, the rest on the way. Each is its own page you can bookmark and share.</p>
              {reactThemesWithQuestions().map((theme, pi) => {
                const acc = ['text-amber', 'text-teal', 'text-violet', 'text-green', 'text-rose'][pi % 5];
                return (
                  <section key={theme.id} className="mb-4">
                    <div className="mb-1.5 flex items-center gap-3">
                      <span className={'font-mono text-[11px] uppercase tracking-[0.12em] ' + acc}>{theme.title}</span>
                      <span className="h-px flex-1 bg-line" />
                    </div>
                    <div className="grid gap-x-6 sm:grid-cols-2">
                      {theme.questions.map((q) => {
                        const live = isAuthored(q);
                        return (
                          <button key={q.slug} disabled={!live}
                            onClick={() => live && window.dispatchEvent(new CustomEvent('ffm:open-reactq', { detail: { slug: q.slug } }))}
                            className={'flex items-baseline justify-between gap-3 border-b border-dotted border-line py-1 text-left ' + (live ? 'group/l' : 'cursor-default opacity-55')}>
                            <span className="flex items-baseline gap-2">
                              <span className={'mt-0.5 h-2.5 w-[3px] shrink-0 ' + (live ? 'bg-violet' : 'bg-line')} />
                              <span className={'text-[13px] ' + (live ? 'text-ink transition group-hover/l:text-amber' : 'text-inksoft')}>{q.title}</span>
                            </span>
                            {live ? <span className="shrink-0 font-mono text-[10px] text-inkfaint">{q.est}m</span> : <span className="shrink-0 font-mono text-[9px] uppercase tracking-wide text-inkfaint">soon</span>}
                          </button>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
              <button onClick={() => window.dispatchEvent(new CustomEvent('ffm:open-reactq', { detail: { slug: null } }))}
                className="mt-2 text-[12px] text-amber transition hover:underline">Open all React questions →</button>
            </div>
          ) : (
            <TableOfContents
              embedded
              onOpenLesson={(slug) => window.dispatchEvent(new CustomEvent('ffm:open-lesson', { detail: { slug } }))}
            />
          )}
        </div>
      )}

      {view === 'visuals' && (
        <div>
          <p className="mb-4 text-sm text-inksoft">Animated diagrams of the concepts that are hardest to hold in your head. Each links to the full theory in the guide. They follow the theme and respect reduced-motion.</p>
          <div className="grid gap-5 xl:grid-cols-2">
            {Object.keys(ROADMAP_VIZ).map((vid) => {
              const v = ROADMAP_VIZ[vid];
              return (
                <div key={vid} className="rounded-2xl border border-line bg-bg2 p-4">
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <div className="text-sm font-semibold text-ink">{v.title}</div>
                    {v.anchor && onOpenGuide && (
                      <button onClick={() => onOpenGuide(v.anchor)} className="shrink-0 rounded-md border border-teal/40 bg-teal/10 px-2 py-0.5 text-[11px] text-teal transition hover:bg-teal/20">Read the theory ↗</button>
                    )}
                  </div>
                  <RoadmapViz id={vid} caption />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function KnowledgeGraph({ done, onNode }) {
  const LANE_LABEL = 96, NODE_W = 132, NODE_H = 42, GAP_X = 26, GAP_Y = 40, PAD = 16;
  const layout = useMemo(() => {
    const byDomain = {};
    graph.domains.forEach((d, i) => (byDomain[d.id] = { d, i, count: 0 }));
    const pos = {};
    let maxCols = 0;
    graph.nodes.forEach((n) => {
      const lane = byDomain[n.domain];
      const col = lane.count++;
      maxCols = Math.max(maxCols, lane.count);
      const x = LANE_LABEL + PAD + col * (NODE_W + GAP_X);
      const y = PAD + lane.i * (NODE_H + GAP_Y);
      pos[n.id] = { x, y, cx: x + NODE_W / 2, cy: y + NODE_H / 2 };
    });
    const width = LANE_LABEL + PAD * 2 + maxCols * (NODE_W + GAP_X);
    const height = PAD * 2 + graph.domains.length * (NODE_H + GAP_Y);
    return { pos, width, height, byDomain };
  }, []);

  const colorOf = (id) => (graph.domains.find((d) => d.id === id) || {}).color || '#888';

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-x-3 gap-y-1">
        {graph.domains.map((d) => (
          <span key={d.id} className="inline-flex items-center gap-1.5 text-[11px] text-inksoft">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: d.color }} />{d.label}
          </span>
        ))}
      </div>
      <p className="mb-3 text-[11px] text-inkfaint">Arrows point from a prerequisite to what it unlocks. Tap any node to jump to its material. Scroll sideways to see the full graph.</p>
      <div className="scroll-thin -mx-4 overflow-x-auto px-4 pb-2">
        <div className="relative" style={{ width: layout.width, height: layout.height }}>
          {/* lane labels + edges */}
          <svg aria-hidden="true" className="absolute inset-0" width={layout.width} height={layout.height} style={{ overflow: 'visible' }}>
            {graph.domains.map((d, i) => (
              <text key={d.id} x={4} y={PAD + i * (NODE_H + GAP_Y) + NODE_H / 2 + 4} fontSize="11" fontWeight="600" fill={d.color}>{d.label}</text>
            ))}
            {graph.edges.map(([a, b], i) => {
              const pa = layout.pos[a], pb = layout.pos[b];
              if (!pa || !pb) return null;
              const dx = (pb.cx - pa.cx) * 0.45;
              const path = 'M' + pa.cx + ',' + pa.cy + ' C' + (pa.cx + dx) + ',' + pa.cy + ' ' + (pb.cx - dx) + ',' + pb.cy + ' ' + pb.cx + ',' + pb.cy;
              const c = colorOf(graph.nodes.find((n) => n.id === a).domain);
              return <path key={i} d={path} fill="none" stroke={c} strokeOpacity="0.28" strokeWidth="1.5" />;
            })}
          </svg>
          {/* nodes */}
          {graph.nodes.map((n) => {
            const p = layout.pos[n.id];
            const c = colorOf(n.domain);
            const isDone = done[n.topic];
            return (
              <button key={n.id} onClick={() => onNode(n)}
                className="absolute flex items-center justify-center rounded-lg border bg-bg2 px-2 text-center text-[11.5px] font-medium leading-tight text-ink shadow-sm transition hover:bg-bg3"
                style={{ left: p.x, top: p.y, width: NODE_W, height: NODE_H, borderColor: c, borderLeftWidth: 4 }}
                title={n.label} aria-label={n.label + (isDone ? ' (completed)' : '')}>
                {isDone && <span aria-hidden="true" className="absolute -right-1.5 -top-1.5 grid h-4 w-4 place-items-center rounded-full bg-green text-[9px] font-bold text-bg">✓</span>}
                <span className="truncate">{n.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
