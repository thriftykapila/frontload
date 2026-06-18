import CodeEditor from './CodeEditor.jsx';

const FILES = [
  ['jsx', 'App.jsx'],
  ['css', 'styles.css'],
];

export default function MultiFileEditor({ files, active, onActive, onChange, onRun, fill = false }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-1 border-b border-line pb-2">
        {FILES.map(([k, label]) => (
          <button
            key={k}
            onClick={() => onActive(k)}
            className={
              'rounded-md px-3 py-1 font-mono text-xs transition ' +
              (active === k ? 'bg-bg4 text-amber' : 'text-inksoft hover:text-ink')
            }
          >
            {label}
          </button>
        ))}
        <span className="ml-auto pr-1 text-[10px] text-inkfaint">⌘/Ctrl+Enter to run</span>
      </div>
      <div className="mt-2 min-h-0 flex-1">
        <CodeEditor value={files[active]} onChange={(v) => onChange(active, v)} onRunTests={onRun} fill={fill} language={active === 'css' ? 'css' : 'jsx'} />
      </div>
    </div>
  );
}
