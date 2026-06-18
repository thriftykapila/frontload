import { useEffect, useMemo, useState } from 'react';
import learnHtml from '../assets/learn.html?raw';
import advancedHtml from '../assets/learn-advanced.html?raw';
import '../assets/learn.css';
import { initLearn } from '../lib/learnInit.js';
import { initLearnAdvanced } from '../lib/learnAdvancedInit.js';
import Roadmap from './Roadmap.jsx';

const readMode = () => {
  try { const m = localStorage.getItem('ffm_learn_mode'); return ['advanced', 'roadmap', 'cheats'].includes(m) ? m : 'regular'; }
  catch (e) { return 'regular'; }
};

// Standalone, self-contained stylesheet for the downloaded cheatsheet (no app CSS
// variables — uses literal colours so the file looks right anywhere, and prints clean).
const CHEAT_CSS = `*{box-sizing:border-box}
body{margin:0;background:#1a1714;color:#e9e3d6;font:15px/1.6 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;padding:32px}
.wrap{max-width:820px;margin:0 auto}
.sec{margin:0}
.sec-head{display:flex;gap:10px;align-items:flex-start;margin-bottom:6px}
.sec-num{color:#f5a623;font-size:20px;line-height:1}
h2{font-size:22px;margin:0}
.sec-sub,.lead-in{color:#a89f8d;font-size:13px;margin:6px 0}
.card{border:1px solid #36302a;background:#211d19;border-radius:14px;padding:16px;margin:14px 0;opacity:1!important;transform:none!important}
h3.tl{display:flex;gap:8px;align-items:center;font-size:15px;margin:0 0 8px}
.ic{color:#5bb3a6}
pre{background:#14110e;border:1px solid #36302a;border-radius:10px;padding:12px;overflow:auto;font:12.5px/1.6 'JetBrains Mono',ui-monospace,Menlo,monospace;color:#e9e3d6}
code{font-family:inherit}
.c{color:#7d8b7a;font-style:italic}
a{color:#5bb3a6}
footer{color:#6f6757;font-size:11px;margin-top:28px;text-align:center}
@media print{body{background:#fff;color:#111;padding:0}.card{background:#fff;border-color:#ddd}pre{background:#f6f6f4;color:#111}.c{color:#5a7a58}.sec-sub,.lead-in{color:#555}}`;

export default function Learn({ onGoToPractice, anchor }) {
  const [mode, setMode] = useState(readMode);

  // Extract just the "Shorthands & Cheats" section from the guide, once.
  // Strip its id so it can't collide with the (hidden) copy in the full guide.
  const cheatsHtml = useMemo(() => {
    try {
      const doc = new DOMParser().parseFromString(learnHtml, 'text/html');
      const node = doc.getElementById('cheats');
      if (!node) return '';
      node.removeAttribute('id');
      return node.outerHTML;
    } catch (e) { return ''; }
  }, []);

  // open the roadmap track from elsewhere (e.g. Spotlight search)
  useEffect(() => {
    const go = () => { setMode('roadmap'); try { localStorage.setItem('ffm_learn_mode', 'roadmap'); } catch (e) { /* ignore */ } };
    window.addEventListener('ffm:learn-roadmap', go);
    const setM = (e) => {
      const m = e.detail && e.detail.mode;
      if (['regular', 'advanced', 'roadmap', 'cheats'].includes(m)) {
        setMode(m);
        try { localStorage.setItem('ffm_learn_mode', m); } catch (err) { /* ignore */ }
      }
    };
    window.addEventListener('ffm:learn-mode', setM);
    return () => { window.removeEventListener('ffm:learn-roadmap', go); window.removeEventListener('ffm:learn-mode', setM); };
  }, []);

  // Both guides are mounted; each runs its own (namespaced) init once.
  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      initLearn();
      initLearnAdvanced();
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  // The cheats view is rendered fresh, so reveal its cards immediately.
  useEffect(() => {
    if (mode !== 'cheats') return;
    const id = window.requestAnimationFrame(() => {
      document.querySelectorAll('.learn-cheats .reveal').forEach((el) => el.classList.add('in'));
    });
    return () => window.cancelAnimationFrame(id);
  }, [mode]);

  function choose(next) {
    if (next === mode) return;
    setMode(next);
    try { localStorage.setItem('ffm_learn_mode', next); } catch (e) { /* ignore */ }
    // Reveal the target guide's content immediately and jump to top.
    window.requestAnimationFrame(() => {
      const root = next === 'advanced' ? '.learn-adv' : '.learn-reg';
      document.querySelectorAll(root + ' .reveal').forEach((el) => el.classList.add('in'));
      window.scrollTo({ top: 0, behavior: 'auto' });
    });
  }

  // Sticky AppBar (~58px) + sticky Track toolbar (~50px) — scroll a little above.
  const SCROLL_OFFSET = 116;

  function scrollToId(id) {
    if (!id || id === 'top') { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    let tries = 0;
    const step = () => {
      const el = document.getElementById(id);
      if (el && el.offsetParent !== null) {
        const y = el.getBoundingClientRect().top + window.scrollY - SCROLL_OFFSET;
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      } else if (tries++ < 30) {
        window.requestAnimationFrame(step);
      }
    };
    window.requestAnimationFrame(step);
  }

  function openGuide(targetAnchor) {
    setMode('regular');
    try { localStorage.setItem('ffm_learn_mode', 'regular'); } catch (e) { /* ignore */ }
    window.requestAnimationFrame(() => {
      document.querySelectorAll('.learn-reg .reveal').forEach((el) => el.classList.add('in'));
      scrollToId(targetAnchor);
    });
  }

  // React to a Learn anchor coming from elsewhere (article CTA, Spotlight, direct URL)
  useEffect(() => {
    if (anchor && anchor.anchor) openGuide(anchor.anchor);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anchor]);

  // Intercept the guide's own in-page anchor links (sidebar TOC, inline links) so
  // they scroll smoothly with the right offset — and DON'T let the app router's
  // hashchange handler hijack them.
  useEffect(() => {
    function onClick(e) {
      const navEl = e.target.closest && e.target.closest('.learn-root a[data-nav]');
      if (navEl) {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('ffm:navigate', { detail: { type: 'view', view: navEl.getAttribute('data-nav') } }));
        return;
      }
      const a = e.target.closest && e.target.closest('.learn-root a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href').slice(1);
      e.preventDefault();
      scrollToId(id);
      try { window.history.replaceState({}, '', '/learn' + (id && id !== 'top' ? '/' + id : '')); } catch (err) { /* ignore */ }
    }
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
     
  }, []);

  // Show the dedicated cheatsheet view (its own page, not the regular guide).
  function viewCheats() {
    setMode('cheats');
    try { localStorage.setItem('ffm_learn_mode', 'cheats'); } catch (e) { /* ignore */ }
    window.requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'auto' }));
  }

  // Directly download a self-contained HTML cheatsheet — no print dialog.
  function downloadCheats() {
    if (!cheatsHtml) return;
    const doc = `<!doctype html><html lang="en"><head><meta charset="utf-8" />` +
      `<meta name="viewport" content="width=device-width, initial-scale=1" />` +
      `<title>Frontend Interview Cheatsheet — Frontload</title><style>${CHEAT_CSS}</style></head>` +
      `<body><div class="wrap">${cheatsHtml}` +
      `<footer>Frontload — Senior Frontend Interview Prep · frontload.app</footer></div></body></html>`;
    const blob = new Blob([doc], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'frontload-cheatsheet.html';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const seg = (id, label) => (
    <button
      onClick={() => choose(id)}
      aria-pressed={mode === id}
      className={
        'rounded-full px-4 py-1.5 text-sm font-medium transition ' +
        (mode === id ? 'bg-amber text-bg' : 'text-inksoft hover:text-ink')
      }
    >
      {label}
    </button>
  );

  return (
    <>
      {mode === 'cheats' && (
        <div className="fade-in mx-auto max-w-reading px-4 pb-16 pt-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <button onClick={() => choose('regular')} className="text-sm text-inksoft transition hover:text-ink">← Back to full guide</button>
            <button
              onClick={downloadCheats}
              className="inline-flex items-center gap-2 rounded-lg bg-amber px-3.5 py-2 text-sm font-semibold text-bg transition hover:bg-amber2"
            >
              <span aria-hidden="true">⤓</span> Download cheatsheet
            </button>
          </div>
          <div className="learn-root learn-cheats" dangerouslySetInnerHTML={{ __html: cheatsHtml }} />
        </div>
      )}
      <div
        className="learn-root learn-reg"
        style={{ display: mode === 'regular' ? 'block' : 'none' }}
        dangerouslySetInnerHTML={{ __html: learnHtml }}
      />
      <div
        className="learn-root learn-adv"
        style={{ display: mode === 'advanced' ? 'block' : 'none' }}
        dangerouslySetInnerHTML={{ __html: advancedHtml }}
      />
      {mode === 'roadmap' && (
        <div className="fade-in">
          <Roadmap onGoToPractice={onGoToPractice} onOpenGuide={openGuide} />
        </div>
      )}
    </>
  );
}
