import { useEffect, useRef, useState } from 'react';

const CDN_REACT = 'https://unpkg.com/react@18.2.0/umd/react.development.js';
const CDN_RDOM = 'https://unpkg.com/react-dom@18.2.0/umd/react-dom.development.js';
const CDN_BABEL = 'https://unpkg.com/@babel/standalone@7.23.6/babel.min.js';
const SC = '<' + '/script>';

function buildDoc(code) {
  const userJSON = JSON.stringify(code == null ? '' : code);
  return [
    '<!doctype html><html><head><meta charset="utf-8">',
    '<style>*{box-sizing:border-box}html,body{margin:0}body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding:14px;color:#111;background:#fff}.ffm-note{color:#6b7280;font:13px/1.5 system-ui;padding:8px}</style>',
    '<script src="' + CDN_REACT + '">' + SC,
    '<script src="' + CDN_RDOM + '">' + SC,
    '<script src="' + CDN_BABEL + '">' + SC,
    '</head><body><div id="root"></div>',
    '<script>',
    '(function(){function send(l,a){try{parent.postMessage({__ffmrun:1,level:l,text:a.map(function(x){try{return typeof x==="object"?JSON.stringify(x):String(x)}catch(e){return String(x)}}).join(" ")},"*")}catch(e){}}',
    '["log","info","warn","error"].forEach(function(k){var o=console[k];console[k]=function(){send(k,[].slice.call(arguments));try{o.apply(console,arguments)}catch(e){}}});',
    'window.addEventListener("error",function(e){send("error",[e.message])});',
    'window.addEventListener("unhandledrejection",function(e){send("error",[(e.reason&&e.reason.message)||String(e.reason)])});})();',
    SC,
    '<script>',
    '(function(){',
    'function status(s,m){try{parent.postMessage({__ffmrun:1,status:s,text:m||""},"*")}catch(e){}}',
    'function note(t){var r=document.getElementById("root");if(r){var d=document.createElement("div");d.className="ffm-note";d.textContent=t;r.appendChild(d);}}',
    'try{',
    'if(!window.Babel){return status("error","Could not load the compiler from the CDN. Running needs an internet connection.");}',
    'var USER=' + userJSON + ';',
    'var PRE="const {useState,useEffect,useRef,useMemo,useCallback,useReducer,useContext,createContext,Fragment,memo} = React;\\n";',
    'var out=Babel.transform(PRE+USER,{presets:["react"]}).code;',
    '(0,eval)(out);',
    'if(typeof App!=="undefined"){var e=React.createElement(App);if(ReactDOM.createRoot){ReactDOM.createRoot(document.getElementById("root")).render(e);}else{ReactDOM.render(e,document.getElementById("root"));}status("ok","Rendered <App />.");}',
    'else{note("Compiled successfully. No component named App to preview — check the console for any output, then Submit for the full review.");status("ok","Compiled — no App to render.");}',
    '}catch(err){note(String((err&&err.message)||err));status("error",String((err&&err.message)||err));}',
    '})();',
    SC,
    '</body></html>',
  ].join('\n');
}

export default function CodePreview({ code, runNonce }) {
  const [logs, setLogs] = useState([]);
  const [status, setStatus] = useState(null);
  const [doc, setDoc] = useState('');
  const firstRun = useRef(true);

  useEffect(() => {
    if (firstRun.current && !runNonce) { firstRun.current = false; return; }
    setLogs([]);
    setStatus(null);
    setDoc(buildDoc(code));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runNonce]);

  useEffect(() => {
    function onMsg(e) {
      const d = e.data;
      if (!d || !d.__ffmrun) return;
      if (d.status) setStatus({ kind: d.status, text: d.text });
      else setLogs((p) => p.concat({ level: d.level, text: d.text }).slice(-60));
    }
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  if (!doc) return null;
  const errCount = logs.filter((l) => l.level === 'error').length;

  return (
    <div className="mt-3 overflow-hidden rounded-xl border border-line bg-bg2">
      <div className="flex items-center justify-between border-b border-line px-3 py-1.5 text-[11px] uppercase tracking-wide text-inkfaint">
        <span>Run output</span>
        {status && (
          <span className={status.kind === 'error' ? 'text-rose' : 'text-green'}>
            {status.kind === 'error' ? 'Error' : 'Compiled ✓'}
          </span>
        )}
      </div>
      <iframe
        title="Run preview"
        sandbox="allow-scripts allow-modals"
        srcDoc={doc}
        className="min-h-[140px] w-full bg-white"
        style={{ border: 'none' }}
      />
      <div className="scroll-thin max-h-28 overflow-auto border-t border-line bg-codebg px-3 py-2 font-mono text-[11px] leading-5">
        {logs.length === 0 ? (
          <span className="text-inkfaint">{errCount === 0 ? 'console output appears here…' : ''}</span>
        ) : (
          logs.map((l, i) => (
            <div key={i} className={l.level === 'error' ? 'text-rose' : l.level === 'warn' ? 'text-amber' : 'text-inksoft'}>
              <span className="text-inkfaint">{l.level}</span> {l.text}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
