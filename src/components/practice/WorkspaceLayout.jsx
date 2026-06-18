import { useState } from 'react';

// Three-region workspace used by the editor practice modes (coding / UI / CSS).
// On wide screens it lays the regions out side by side like a real IDE:
//   [ info: prompt + solution ]  [ editor + actions ]  [ output: tests/console/preview ]
// Below xl it stacks them vertically (info → editor → output), which is also
// exactly what mobile master-detail wants. The info and output panels scroll
// independently on desktop so the editor stays put.
//
// `infoTabs` is an array of { key, label, badge?, render() }. The editor and
// output slots are passed as nodes. `actions` renders under the editor.
export default function WorkspaceLayout({ infoTabs, editor, actions, output, mobileBack }) {
  const tabs = infoTabs.filter(Boolean);
  const [tab, setTab] = useState(tabs[0] && tabs[0].key);
  const active = tabs.find((t) => t.key === tab) || tabs[0];

  return (
    <div className="flex flex-col gap-4 xl:grid xl:h-[calc(100vh-7rem)] xl:grid-cols-[minmax(280px,0.95fr)_1.2fr_minmax(280px,0.95fr)] xl:gap-3">
      {mobileBack}

      {/* Info panel — tabbed (Description / Solution / …) */}
      <section className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-line bg-bg2 xl:order-1">
        <div role="tablist" aria-label="Question information" className="flex shrink-0 gap-1 border-b border-line bg-bg2 p-1.5">
          {tabs.map((t) => (
            <button
              key={t.key}
              role="tab"
              aria-selected={active.key === t.key}
              onClick={() => setTab(t.key)}
              className={
                'rounded-lg px-3 py-1.5 text-sm font-medium transition ' +
                (active.key === t.key ? 'bg-bg4 text-ink' : 'text-inksoft hover:text-ink')
              }
            >
              {t.label}
              {t.badge != null && <span className="ml-1.5 rounded-full bg-amber/20 px-1.5 text-[10px] font-semibold text-amber">{t.badge}</span>}
            </button>
          ))}
        </div>
        <div className="scroll-thin min-h-0 flex-1 overflow-auto p-4 xl:p-5">{active.render()}</div>
      </section>

      {/* Editor panel */}
      <section className="flex min-h-0 flex-col gap-3 xl:order-2 xl:overflow-hidden">
        <div className="h-[60vh] min-h-0 xl:h-auto xl:flex-1 xl:overflow-hidden">{editor}</div>
        {actions && <div className="shrink-0">{actions}</div>}
      </section>

      {/* Output panel — tests / console / preview */}
      <section className="scroll-thin flex min-h-0 flex-col gap-3 overflow-auto rounded-xl border border-line bg-bg2 p-4 xl:order-3 xl:p-4">
        {output}
      </section>
    </div>
  );
}
