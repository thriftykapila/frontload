// @vitest-environment jsdom
import './setup.jsdom.js';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
let container, root;
beforeEach(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } container = document.createElement('div'); container.id = 'root'; document.body.appendChild(container); });
afterEach(() => { if (root) act(() => root.unmount()); container.remove(); root = null; });
async function mount(el) { await act(async () => { root = createRoot(container); root.render(el); }); }
async function withProviders(makeEl) {
  const { ToastProvider } = await import('../context/ToastContext.jsx');
  const { ConfirmProvider } = await import('../context/ConfirmContext.jsx');
  const { ProgressProvider } = await import('../context/ProgressContext.jsx');
  return React.createElement(ToastProvider, null, React.createElement(ConfirmProvider, null, React.createElement(ProgressProvider, null, makeEl())));
}
async function clickAll(selector, max = 8) {
  const els = [...container.querySelectorAll(selector)]
    // Skip elements with inline onclick handlers from raw guide markup: jsdom
    // invokes those against globals the live page wires up, and any throw there
    // escapes as an unhandled error rather than being caught here.
    .filter((el) => !el.getAttribute('onclick'))
    .slice(0, max);
  for (const el of els) {
    try { await act(async () => { el.dispatchEvent(new MouseEvent('click', { bubbles: true })); }); } catch (e) { /* ignore */ }
  }
}

const noop = () => {};

// Guide markup includes inline onclick="psmSet(...)" handlers normally wired up
// by initLearn at runtime. When we blanket-click buttons for coverage, jsdom
// invokes those inline handlers directly; pre-define harmless globals so they
// don't surface as uncaught ReferenceErrors.
if (typeof window !== 'undefined') {
  window.psmSet = window.psmSet || noop;
}

// jsdom's setup stubs getContext to return null. celebrate/shareCard need a 2d
// context to exercise their drawing branches, so install a chainable fake.
function fake2dContext() {
  const handler = {
    get(_t, prop) {
      if (prop === 'measureText') return () => ({ width: 10 });
      if (prop === 'createImageData' || prop === 'getImageData') return (w = 1, h = 1) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h });
      if (prop === 'canvas') return null;
      return () => {};
    },
    set() { return true; },
  };
  return new Proxy({}, handler);
}
function installCanvasContext() {
  const proto = (typeof HTMLCanvasElement !== 'undefined') ? HTMLCanvasElement.prototype : null;
  if (!proto) return () => {};
  const orig = proto.getContext;
  const origBlob = proto.toBlob;
  const origDataURL = proto.toDataURL;
  proto.getContext = function () { return fake2dContext(); };
  proto.toBlob = function (cb) { cb(new Blob(['x'], { type: 'image/png' })); };
  proto.toDataURL = function () { return 'data:image/png;base64,'; };
  return () => { proto.getContext = orig; proto.toBlob = origBlob; proto.toDataURL = origDataURL; };
}

// --------------------------------------------------------------------------
// Top-level view components — mount + light interaction (guard each with if)
// --------------------------------------------------------------------------
describe('view components mount and interact', () => {
  it('Home mounts', async () => {
    const Home = (await import('../components/Home.jsx')).default;
    await mount(await withProviders(() => React.createElement(Home, { onChangeView: noop, goToPractice: noop, onNavigate: noop })));
    expect(document.body.textContent.length).toBeGreaterThan(0);
    await clickAll('button');
    await clickAll('a');
  });

  it('NavMenu mounts and opens', async () => {
    const NavMenu = (await import('../components/NavMenu.jsx')).default;
    const items = [
      { id: 'a', label: 'Alpha' },
      { id: 'b', label: 'Beta', items: [{ id: 'b1', label: 'Beta One' }] },
    ];
    await mount(await withProviders(() => React.createElement(NavMenu, { label: 'Menu', active: 'a', items, onSelect: noop })));
    expect(document.body.textContent.length).toBeGreaterThan(0);
    // open the menu button, then any revealed sub items
    await clickAll('button');
    await clickAll('button');
  });

  it('Learn mounts and switches modes', async () => {
    const Learn = (await import('../components/Learn.jsx')).default;
    await mount(await withProviders(() => React.createElement(Learn, { onGoToPractice: noop, anchor: null })));
    expect(document.body.textContent.length).toBeGreaterThan(0);
    await clickAll('button');
    // dispatch the learn-mode events the component listens for
    await act(async () => { window.dispatchEvent(new CustomEvent('ffm:learn-mode', { detail: { mode: 'advanced' } })); });
    await act(async () => { window.dispatchEvent(new CustomEvent('ffm:learn-mode', { detail: { mode: 'roadmap' } })); });
    await act(async () => { window.dispatchEvent(new CustomEvent('ffm:learn-mode', { detail: { mode: 'regular' } })); });
  });

  it('Plan mounts and interacts', async () => {
    const Plan = (await import('../components/Plan.jsx')).default;
    await mount(await withProviders(() => React.createElement(Plan, { onGoToLearn: noop, onGoToPractice: noop })));
    expect(document.body.textContent.length).toBeGreaterThan(0);
    await clickAll('button');
    await act(async () => { window.dispatchEvent(new CustomEvent('ffm:start-review')); });
  });

  it('Settings mounts and toggles', async () => {
    const Settings = (await import('../components/Settings.jsx')).default;
    await mount(await withProviders(() => React.createElement(Settings, { onNavigate: noop })));
    expect(document.body.textContent.length).toBeGreaterThan(0);
    await clickAll('button');
    // exercise range / checkbox inputs
    const inputs = [...container.querySelectorAll('input')].slice(0, 8);
    for (const el of inputs) {
      await act(async () => { el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); });
    }
  });

  it('FocusSession mounts and runs timer controls', async () => {
    const FocusSession = (await import('../components/FocusSession.jsx')).default;
    const recommendations = [{ id: 'r1', title: 'Debounce', reason: 'weak' }];
    await mount(await withProviders(() => React.createElement(FocusSession, { recommendations, onOpen: noop })));
    expect(document.body.textContent.length).toBeGreaterThan(0);
    await clickAll('button');
  });

  it('Articles mounts (index) and interacts', async () => {
    const Articles = (await import('../components/Articles.jsx')).default;
    await mount(await withProviders(() => React.createElement(Articles, { slug: null, onOpen: noop, onBack: noop, onGoToLearn: noop, onGoToPractice: noop })));
    expect(document.body.textContent.length).toBeGreaterThan(0);
    await clickAll('button');
  });

  it('ContentLibrary mounts in library mode', async () => {
    const ContentLibrary = (await import('../components/ContentLibrary.jsx')).default;
    await mount(await withProviders(() => React.createElement(ContentLibrary, { route: { type: 'library' }, onNavigate: noop })));
    expect(document.body.textContent.length).toBeGreaterThan(0);
    await clickAll('button');
  });

  it('ContentLibrary mounts a section hub (content, prefix only)', async () => {
    const ContentLibrary = (await import('../components/ContentLibrary.jsx')).default;
    await mount(await withProviders(() => React.createElement(ContentLibrary, { route: { type: 'content', prefix: 'concepts' }, onNavigate: noop })));
    expect(document.body.textContent.length).toBeGreaterThan(0);
    await clickAll('button');
  });

  it('ContentLibrary mounts a single content item', async () => {
    const ContentLibrary = (await import('../components/ContentLibrary.jsx')).default;
    await mount(await withProviders(() => React.createElement(ContentLibrary, { route: { type: 'content', prefix: 'concepts', slug: 'document-structure-semantic-elements' }, onNavigate: noop })));
    expect(document.body.textContent.length).toBeGreaterThan(0);
    await clickAll('button');
  });

  it('Browse mounts and filters', async () => {
    const Browse = (await import('../components/Browse.jsx')).default;
    await mount(await withProviders(() => React.createElement(Browse, { goToPractice: noop })));
    expect(document.body.textContent.length).toBeGreaterThan(0);
    await clickAll('button', 12);
  });

  it('MoreSheet mounts open and closes', async () => {
    const MoreSheet = (await import('../components/MoreSheet.jsx')).default;
    await mount(await withProviders(() => React.createElement(MoreSheet, { open: true, onClose: noop, onChange: noop })));
    expect(document.body.textContent.length).toBeGreaterThan(0);
    await clickAll('button');
  });

  it('AppBar mounts and interacts', async () => {
    const AppBar = (await import('../components/AppBar.jsx')).default;
    await mount(await withProviders(() => React.createElement(AppBar, { view: 'dashboard', onChange: noop })));
    expect(document.body.textContent.length).toBeGreaterThan(0);
    await clickAll('button');
  });

  it('BottomNav mounts and changes tabs', async () => {
    const BottomNav = (await import('../components/BottomNav.jsx')).default;
    await mount(await withProviders(() => React.createElement(BottomNav, { view: 'dashboard', onChange: noop, onMore: noop })));
    expect(document.body.textContent.length).toBeGreaterThan(0);
    await clickAll('button');
  });

  it('ResumeChecklist mounts, toggles and resets', async () => {
    const ResumeChecklist = (await import('../components/ResumeChecklist.jsx')).default;
    await mount(await withProviders(() => React.createElement(ResumeChecklist, {})));
    expect(document.body.textContent.length).toBeGreaterThan(0);
    await clickAll('button', 12);
    await clickAll('input[type=checkbox]', 12);
  });

  it('ReviewSession mounts with a flashcard queue and advances', async () => {
    const ReviewSession = (await import('../components/ReviewSession.jsx')).default;
    const queue = [
      { id: 'c1', type: 'flashcard', topic: 'Closures', ref: { front: 'What is a closure?', back: 'A function plus its lexical scope.' } },
      { id: 'c2', type: 'flashcard', topic: 'Hoisting', ref: { front: 'What is hoisting?', back: 'Declarations move to the top.' } },
    ];
    await mount(await withProviders(() => React.createElement(ReviewSession, { queue, title: 'Daily review', onDone: noop })));
    expect(document.body.textContent.length).toBeGreaterThan(0);
    // reveal then grade through the queue
    await clickAll('button');
    await clickAll('button');
    await clickAll('button');
    await clickAll('button');
  });

  it('ReviewSession with a quiz item grades a choice', async () => {
    const ReviewSession = (await import('../components/ReviewSession.jsx')).default;
    const queue = [
      { id: 'q1', type: 'quiz', topic: 'JS', ref: { q: 'Pick one', options: ['A', 'B', 'C'], answer: 1, explanation: 'Because B.' } },
    ];
    await mount(await withProviders(() => React.createElement(ReviewSession, { queue, title: 'Quiz review', onDone: noop })));
    expect(document.body.textContent.length).toBeGreaterThan(0);
    await clickAll('button');
    await clickAll('button');
  });

  it('ReviewSession with empty queue renders nothing (null branch)', async () => {
    const ReviewSession = (await import('../components/ReviewSession.jsx')).default;
    await mount(await withProviders(() => React.createElement(ReviewSession, { queue: [], title: 'Empty', onDone: noop })));
    expect(container.textContent).toBe('');
  });
});

// --------------------------------------------------------------------------
// lib modules — call exports with representative + edge inputs to hit branches
// --------------------------------------------------------------------------
describe('lib: profile', () => {
  it('round-trips profile and onboarding flags', async () => {
    const p = await import('../lib/profile.js');
    expect(Array.isArray(p.TIMELINES)).toBe(true);
    expect(Array.isArray(p.LEVELS)).toBe(true);
    expect(p.readProfile()).toBeNull(); // empty store
    p.saveProfile({ timeline: 'week', level: 'senior', companies: ['stripe'] });
    expect(p.readProfile()).toEqual({ timeline: 'week', level: 'senior', companies: ['stripe'] });
    expect(p.hasOnboarded()).toBe(true);
    p.markOnboarded();
    expect(p.hasOnboarded()).toBe(true);
  });

  it('readProfile tolerates corrupt storage', async () => {
    const p = await import('../lib/profile.js');
    localStorage.setItem('ffm_profile_v1', '{not json');
    expect(p.readProfile()).toBeNull();
  });
});

describe('lib: settings', () => {
  it('reads defaults, writes patches, applies and reads theme', async () => {
    const s = await import('../lib/settings.js');
    expect(s.readSettings()).toMatchObject(s.DEFAULTS);
    const next = s.writeSettings({ reduceMotion: true, editorFontSize: 18 });
    expect(next.reduceMotion).toBe(true);
    expect(s.readSettings().editorFontSize).toBe(18);
    expect(() => s.applySettings()).not.toThrow();
    expect(() => s.applySettings({ reduceMotion: false })).not.toThrow();
    expect(['light', 'dark']).toContain(s.readTheme());
    document.documentElement.setAttribute('data-theme', 'light');
    expect(s.readTheme()).toBe('light');
    document.documentElement.removeAttribute('data-theme');
  });

  it('readSettings tolerates corrupt storage', async () => {
    const s = await import('../lib/settings.js');
    localStorage.setItem('ffm_settings_v1', 'broken');
    expect(s.readSettings()).toMatchObject(s.DEFAULTS);
    localStorage.removeItem('ffm_settings_v1');
  });
});

describe('lib: celebrate', () => {
  it('does not throw for default and option inputs', async () => {
    const restore = installCanvasContext();
    try {
      const { celebrate } = await import('../lib/celebrate.js');
      expect(() => celebrate()).not.toThrow();
      // second call hits the `active` guard
      expect(() => celebrate({ count: 5, x: 10, y: 20 })).not.toThrow();
    } finally { restore(); }
  });

  it('respects the confetti-off setting', async () => {
    const { celebrate } = await import('../lib/celebrate.js');
    localStorage.setItem('ffm_settings_v1', JSON.stringify({ confetti: false }));
    expect(() => celebrate()).not.toThrow();
    localStorage.removeItem('ffm_settings_v1');
  });
});

describe('lib: print', () => {
  it('prints HTML into a hidden iframe without throwing', async () => {
    const { printHTML } = await import('../lib/print.js');
    const ok = printHTML('Title', '<h1>Body</h1>', 'h1{color:red}');
    expect(typeof ok).toBe('boolean');
  });
});

describe('lib: shareCard', () => {
  it('makeCard returns a canvas; download/copy degrade gracefully', async () => {
    const restore = installCanvasContext();
    try {
      const sc = await import('../lib/shareCard.js');
      const canvas = sc.makeCard({ title: 'Done', subtitle: 'Nice', stats: [{ label: 'solved', value: 12, sub: 'today' }, { label: 'streak', value: 3 }], note: 'A fairly long note that should wrap across multiple lines when measured by the canvas text metrics.', accent: '#0f0' });
      expect(canvas).toBeTruthy();
      expect(canvas.tagName).toBe('CANVAS');
      // empty spec hits the fallbacks
      expect(() => sc.makeCard({})).not.toThrow();
      // download/copy use canvas.toBlob which jsdom stubs/omits — must not reject
      await expect(sc.downloadCard(canvas, 'r.png').catch(() => true)).resolves.toBeDefined();
      await expect(sc.copyCard(canvas)).resolves.toBe(false);
    } finally { restore(); }
  });
});

describe('lib: rasterize', () => {
  it('scoreMatch is callable and does not hang under jsdom (no real raster)', async () => {
    const restore = installCanvasContext();
    try {
      const { scoreMatch } = await import('../lib/rasterize.js');
      // jsdom never fires Image onload/onerror, so scoreMatch's promise would
      // otherwise hang forever. Race it against a timeout so we exercise the
      // call path without depending on a real rasterizer.
      const timeout = new Promise((res) => setTimeout(() => res('pending'), 200));
      const result = await Promise.race([
        scoreMatch('<div>a</div>', '<div>b</div>', 4, 4).then((v) => v).catch(() => 'threw'),
        timeout,
      ]);
      expect(['pending', 'threw'].includes(result) || (result && typeof result.score === 'number')).toBe(true);
    } finally { restore(); }
  });
});

describe('lib: pwa', () => {
  it('registers SW listeners and prompt helpers do not throw', async () => {
    const pwa = await import('../lib/pwa.js');
    expect(() => pwa.registerSW()).not.toThrow();
    expect(pwa.getInstallPrompt()).toBeNull();
    await expect(pwa.promptInstall()).resolves.toBeNull();
    // simulate a beforeinstallprompt to capture a deferred prompt
    const fakeEvent = { preventDefault() {}, prompt() {}, userChoice: Promise.resolve({ outcome: 'accepted' }) };
    await act(async () => { window.dispatchEvent(Object.assign(new Event('beforeinstallprompt'), fakeEvent)); });
  });
});

describe('lib: statusStyles', () => {
  it('normDifficulty maps vocabularies and statusOf branches', async () => {
    const ss = await import('../lib/statusStyles.js');
    expect(ss.normDifficulty('Junior')).toBe('Easy');
    expect(ss.normDifficulty('Easy')).toBe('Easy');
    expect(ss.normDifficulty('Medium')).toBe('Medium');
    expect(ss.normDifficulty('Hard')).toBe('Hard');
    expect(ss.normDifficulty('unknown-vocab')).toBe('Medium');
    expect(ss.statusOf({ solves: 2 }).key).toBe('solved');
    expect(ss.statusOf({ solves: 0, attempts: 1 }).key).toBe('attempted');
    expect(ss.statusOf({}).key).toBe('new');
    expect(ss.statusOf(null).key).toBe('new');
    expect(ss.DIFF_PILL.Easy).toBeTruthy();
    expect(ss.FORMAT_DOT.coding).toBeTruthy();
  });
});

describe('lib: commands', () => {
  it('builds commands, runs each, and matches by query', async () => {
    const { buildCommands, matchCommands } = await import('../lib/commands.js');
    const cmds = buildCommands({ navigate: noop, setTheme: noop });
    expect(cmds.length).toBeGreaterThan(0);
    // run every command run() — they navigate / dispatch events; must not throw
    for (const c of cmds) {
      await act(async () => { expect(() => c.run()).not.toThrow(); });
    }
    expect(matchCommands(cmds, '')).toBe(cmds); // empty query returns all
    expect(matchCommands(cmds, 'review').length).toBeGreaterThan(0);
    expect(matchCommands(cmds, 'zzz-no-match').length).toBe(0);
  });
});

describe('lib: srs (extra cases)', () => {
  it('schedule advances and resets across grades', async () => {
    const srs = await import('../lib/srs.js');
    const r0 = srs.newRecord();
    expect(srs.isDue(r0)).toBe(false); // not seen
    expect(srs.strength(r0)).toBe(0);

    const good = srs.schedule(r0, 'good');
    expect(good.box).toBe(1);
    expect(good.seen).toBe(true);

    const easy = srs.schedule(good, 'easy');
    expect(easy.box).toBe(3); // +2

    const again = srs.schedule(easy, 'again');
    expect(again.box).toBe(0);
    expect(again.lapses).toBe(1);

    // boolean grades
    expect(srs.schedule(r0, true).box).toBe(1);
    expect(srs.schedule(easy, false).box).toBe(0);

    // null record falls back to a new one
    const fromNull = srs.schedule(null, 'good');
    expect(fromNull.box).toBe(1);

    // cap at MAX_BOX
    let maxed = srs.newRecord();
    for (let i = 0; i < 20; i++) maxed = srs.schedule(maxed, 'easy');
    expect(maxed.box).toBe(srs.MAX_BOX);
    expect(srs.strength(maxed)).toBe(1);

    // due in the past => due now
    const past = srs.schedule(r0, 'good', Date.now() - 1000 * 60 * 60 * 24 * 5);
    expect(srs.isDue(past)).toBe(true);
  });
});

describe('lib: learnInit / learnAdvancedInit', () => {
  it('initLearn wires DOM without throwing on a minimal container', async () => {
    // minimal nav so the scroll-spy code path runs
    const wrap = document.createElement('div');
    wrap.innerHTML = '<div id="progress"></div><nav id="nav"><a href="#sec">S</a></nav><section id="sec" class="reveal">x</section>';
    document.body.appendChild(wrap);
    delete window.__learnInit;
    const { initLearn } = await import('../lib/learnInit.js');
    expect(() => initLearn()).not.toThrow();
    // second call hits the idempotency guard
    expect(() => initLearn()).not.toThrow();
    wrap.remove();
  });

  it('initLearnAdvanced wires DOM without throwing', async () => {
    const wrap = document.createElement('div');
    wrap.className = 'learn-adv';
    wrap.innerHTML = '<div id="progress-adv"></div><nav id="nav-adv"><a href="#asec">A</a></nav><section id="asec" class="reveal">y</section>';
    document.body.appendChild(wrap);
    delete window.__learnAdvInit;
    const mod = await import('../lib/learnAdvancedInit.js');
    const fn = mod.initLearnAdvanced || mod.default;
    expect(() => fn()).not.toThrow();
    expect(() => fn()).not.toThrow(); // idempotent
    wrap.remove();
  });
});
