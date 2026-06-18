import { useEffect, useState } from 'react';
import { tradeoffs } from '../../data/tradeoffs.js';
import { useProgress } from '../../context/ProgressContext.jsx';
import MobileBackBar from './MobileBackBar.jsx';
import { useMobileDetail } from '../../hooks/useMobileDetail.js';

export default function Tradeoffs({ initial }) {
  const plan = useProgress();
  const [id, setId] = useState(tradeoffs[0].id);
  const { showDetail, openDetail, backToList, listClass, detailClass } = useMobileDetail();
  const t = tradeoffs.find((x) => x.id === id);

  useEffect(() => {
    if (initial && initial.refId && tradeoffs.some((x) => x.id === initial.refId)) { setId(initial.refId); openDetail(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial && initial.nonce]);

  // mark as studied so it feeds the adaptive plan (no input required)
  useEffect(() => {
    if (plan && plan.recordPractice) plan.recordPractice('tradeoff', id, { score: 0.7 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const viewed = (x) => plan && plan.practice && plan.practice['tradeoff:' + x];

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      <aside className={'lg:sticky lg:top-20 lg:self-start ' + listClass}>
        <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-inksoft">Trade-off debates <span className="text-inkfaint">({tradeoffs.length})</span></div>
        <ul className="scroll-thin flex max-h-[34vh] gap-1.5 overflow-auto pb-1 lg:max-h-[74vh] lg:flex-col lg:pr-1">
          {tradeoffs.map((x) => (
            <li key={x.id} className="shrink-0 lg:shrink">
              <button onClick={() => { setId(x.id); openDetail(); }} className={'flex w-full items-center gap-2 whitespace-nowrap rounded-lg border px-3 py-2 text-left text-sm transition lg:whitespace-normal ' + (x.id === id ? 'border-amber/60 bg-amber/15 text-amber' : 'border-line bg-bg2 text-inksoft hover:text-ink')}>
                <span className={'h-1.5 w-1.5 shrink-0 rounded-full ' + (viewed(x.id) ? 'bg-amber/70' : 'bg-inkfaint/40')} />
                <span className="flex-1">{x.title}</span>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <section className={'min-w-0 ' + detailClass}>
        <MobileBackBar onBack={backToList} title={t.title} label="debates" />
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-violet/15 px-2 py-0.5 text-[11px] font-medium text-violet">{t.domain}</span>
          <span className="text-[11px] text-inkfaint">Senior trade-off</span>
        </div>
        <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">{t.title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-inksoft">{t.prompt}</p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {t.options.map((o) => (
            <div key={o.id} className="rounded-xl border border-line bg-bg2 p-3.5">
              <h3 className="mb-2 text-sm font-semibold text-ink">{o.label}</h3>
              <div className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-green">Strengths</div>
              <ul className="mb-2 space-y-1">
                {o.strengths.map((sx, i) => <li key={i} className="text-[12px] leading-relaxed text-inksoft"><span className="text-green">+</span> {sx}</li>)}
              </ul>
              <div className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-rose">Weaknesses</div>
              <ul className="space-y-1">
                {o.weaknesses.map((wx, i) => <li key={i} className="text-[12px] leading-relaxed text-inksoft"><span className="text-rose">−</span> {wx}</li>)}
              </ul>
              <p className="mt-2 border-t border-line pt-2 text-[11px] text-inkfaint"><span className="font-semibold text-teal">Pick when:</span> {o.pickWhen}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-xl border border-line bg-bg2 p-4">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-amber">What a hiring manager listens for</div>
          <ul className="space-y-1.5">
            {t.expects.map((e, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-amber/15 text-[9px] text-amber">{i + 1}</span>
                <span className="text-[12.5px] leading-relaxed text-inksoft">{e}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-4 rounded-xl border border-teal/40 bg-teal/5 p-4">
          <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-teal">The senior take</div>
          <p className="text-sm leading-relaxed text-inksoft">{t.seniorTake}</p>
        </div>
      </section>
    </div>
  );
}
