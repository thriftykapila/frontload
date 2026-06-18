import { useEffect, useRef, useState } from 'react';

const CDN_REACT = 'https://unpkg.com/react@18.2.0/umd/react.development.js';
const CDN_RDOM = 'https://unpkg.com/react-dom@18.2.0/umd/react-dom.development.js';
const CDN_BABEL = 'https://unpkg.com/@babel/standalone@7.23.6/babel.min.js';
const SC = '<' + '/script>';

export function buildDoc(jsx, css) {
  const userJSON = JSON.stringify(jsx == null ? '' : jsx);
  return [
    '<!doctype html><html><head><meta charset="utf-8">',
    '<style>*{box-sizing:border-box}html,body{margin:0}body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding:16px;color:#111;background:#fff}button{font:inherit}</style>',
    '<style>' + (css || '') + '</style>',
    '<script src="' + CDN_REACT + '">' + SC,
    '<script src="' + CDN_RDOM + '">' + SC,
    '<script src="' + CDN_BABEL + '">' + SC,
    '</head><body><div id="root"></div>',
    '<script>',
    '(function(){function send(l,a){try{parent.postMessage({__uireact:1,level:l,text:a.map(function(x){try{return typeof x==="object"?JSON.stringify(x):String(x)}catch(e){return String(x)}}).join(" ")},"*")}catch(e){}}',
    '["log","info","warn","error"].forEach(function(k){var o=console[k];console[k]=function(){send(k,[].slice.call(arguments));try{o.apply(console,arguments)}catch(e){}}});',
    'window.addEventListener("error",function(e){send("error",[e.message])});',
    'window.addEventListener("unhandledrejection",function(e){send("error",[(e.reason&&e.reason.message)||String(e.reason)])});})();',
    SC,
    '<script>',
    '(function(){',
    'function fail(msg){var r=document.getElementById("root");if(r){r.innerHTML="";var d=document.createElement("pre");d.style.cssText="color:#b00020;white-space:pre-wrap;font:12px/1.5 ui-monospace,monospace;padding:10px;background:#fff5f5;border:1px solid #f0c4c4;border-radius:8px;margin:0";d.textContent=String(msg);r.appendChild(d);}try{parent.postMessage({__uireact:1,level:"error",text:String(msg)},"*")}catch(e){}}',
    'function ready(){return window.React&&window.ReactDOM&&window.Babel;}',
    'function boot(){try{',
    'var USER=' + userJSON + ';',
    'var PRE="const {useState,useEffect,useRef,useMemo,useCallback,useReducer,useContext,createContext,Fragment,memo} = React;\\n";',
    'var BOOT="\\n;(function(){var el=document.getElementById(\'root\');if(typeof App===\'undefined\'){throw new Error(\'Define a component named App so it can be rendered.\');}var e=React.createElement(App);if(ReactDOM.createRoot){ReactDOM.createRoot(el).render(e);}else{ReactDOM.render(e,el);}})();";',
    'var out=Babel.transform(PRE+USER+BOOT,{presets:["react"]}).code;',
    '(0,eval)(out);',
    '}catch(e){fail((e&&e.stack)?e.stack:((e&&e.message)||e));}}',
    // Poll for the CDN libraries instead of assuming they are already present.
    // Classic scripts usually run in order, but in sandboxed/slow-network frames
    // the inline script can occasionally execute before the externals finish.
    'var tries=0;(function wait(){if(ready()){boot();return;}tries++;if(tries>200){fail("Could not load React from the CDN. The live preview needs an internet connection.");return;}setTimeout(wait,25);})();',
    '})();',
    SC,
    '</body></html>',
  ].join('\n');
}

export default function ReactPreview({ jsx, css, runNonce }) {
  const [logs, setLogs] = useState([]);
  const [doc, setDoc] = useState(() => buildDoc(jsx, css));

  // Rebuild whenever the code changes or an explicit run/replay is requested.
  // Depending on jsx/css (not just runNonce) guarantees the iframe is populated
  // on first mount — e.g. when the "Expected result" panel is first shown.
  useEffect(() => {
    setLogs([]);
    setDoc(buildDoc(jsx, css));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runNonce, jsx, css]);

  useEffect(() => {
    function onMsg(e) {
      const d = e.data;
      if (!d || !d.__uireact) return;
      setLogs((prev) => prev.concat({ level: d.level, text: d.text }).slice(-60));
    }
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  const errCount = logs.filter((l) => l.level === 'error').length;

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-line px-3 py-1.5 text-[11px] uppercase tracking-wide text-inkfaint">
        <span>Live preview</span>
        {errCount > 0 && <span className="text-rose">{errCount} error{errCount > 1 ? 's' : ''}</span>}
      </div>
      <iframe
        key={runNonce}
        title="React preview"
        sandbox="allow-scripts allow-modals"
        srcDoc={doc}
        className="min-h-[260px] flex-1 rounded-b-none bg-white"
        style={{ width: '100%', border: 'none' }}
      />
      <div className="scroll-thin max-h-28 overflow-auto border-t border-line bg-codebg px-3 py-2 font-mono text-[11px] leading-5">
        {logs.length === 0 ? (
          <span className="text-inkfaint">console output appears here…</span>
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
