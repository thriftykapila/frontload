// Generic interactivity for the Advanced guide: progress bar, reveal-on-scroll,
// and scroll-spy nav. Scoped to the .learn-adv root and #nav-adv / #progress-adv
// so it never touches the regular guide. Idempotent.
export function initLearnAdvanced() {
  if (typeof document === 'undefined') return;
  if (window.__learnAdvInit) return;
  window.__learnAdvInit = true;
  (function () {
    'use strict';
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var prog = document.getElementById('progress-adv');
    function onScroll() {
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      var top = h.scrollTop || document.body.scrollTop;
      var p = max > 0 ? top / max : 0;
      if (prog) prog.style.width = (p * 100).toFixed(2) + '%';
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();

    var reveals = document.querySelectorAll('.learn-adv .reveal');
    if ('IntersectionObserver' in window && !reduce) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -7% 0px' });
      reveals.forEach(function (el) { io.observe(el); });
    } else {
      reveals.forEach(function (el) { el.classList.add('in'); });
    }

    var navLinks = Array.prototype.slice.call(document.querySelectorAll('#nav-adv a'));
    var navSecs = navLinks.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    function setActiveNav() {
      var best = 0, bestTop = -1e9;
      for (var i = 0; i < navSecs.length; i++) {
        if (!navSecs[i]) continue;
        var t = navSecs[i].getBoundingClientRect().top - 150;
        if (t <= 0 && t > bestTop) { bestTop = t; best = i; }
      }
      navLinks.forEach(function (a, i) { a.classList.toggle('active', i === best); });
    }
    window.addEventListener('scroll', setActiveNav, { passive: true });
    setActiveNav();

    function $(id) { return document.getElementById(id); }

    /* ---------- Fiber render/commit stepper ---------- */
    (function () {
      var pipe = $('fiberPipe');
      if (!pipe) return;
      var steps = pipe.querySelectorAll('.pstep');
      var status = $('fiberStatus');
      var msgs = [
        'A <b>state update</b> is scheduled on a priority lane — nothing has rendered yet.',
        '<b>Render phase</b>: React builds the new fiber tree and diffs it. This is pure and may run more than once.',
        'Because render is <b>interruptible</b>, a higher-priority update (typing) can pause this work and resume it later.',
        '<b>Commit phase</b>: the diff is applied to the DOM synchronously. Refs and <b>useLayoutEffect</b> fire now, before paint.',
        'The browser <b>paints</b> the committed DOM — the user finally sees the change.',
        '<b>Passive effects</b> (useEffect) flush asynchronously after paint, so they never block it.',
      ];
      var ptr = -1;
      function render() {
        steps.forEach(function (s, i) { s.classList.toggle('on', i <= ptr); });
        status.innerHTML = ptr < 0 ? 'Press <b>Step</b> to advance one stage at a time.' : msgs[ptr];
      }
      $('fiberStep').addEventListener('click', function () { ptr = ptr >= steps.length - 1 ? -1 : ptr + 1; render(); });
      $('fiberReset').addEventListener('click', function () { ptr = -1; render(); });
      render();
    })();

    /* ---------- Microtasks vs macrotasks ---------- */
    (function () {
      var micro = $('mqMicro');
      if (!micro) return;
      var macro = $('mqMacro'), log = $('mqLog'), status = $('mqStatus');
      var S = [
        { micro: [], macro: [], log: [], s: 'Synchronous script runs first. <code>console.log(1)</code> prints immediately.' },
        { micro: [], macro: ['setTimeout cb'], log: ['1'], s: '<code>setTimeout(fn,0)</code> hands its callback to the timer — it lands in the <b>macrotask</b> queue.' },
        { micro: ['promise .then'], macro: ['setTimeout cb'], log: ['1'], s: '<code>Promise.resolve().then(fn)</code> queues a <b>microtask</b>.' },
        { micro: ['promise .then'], macro: ['setTimeout cb'], log: ['1', '2'], s: '<code>console.log(2)</code> runs. The stack is now empty — the event loop takes over.' },
        { micro: [], macro: ['setTimeout cb'], log: ['1', '2', '3'], s: 'Drain <b>all</b> microtasks first: the promise callback prints <code>3</code>.' },
        { micro: [], macro: [], log: ['1', '2', '3', '4'], s: 'Only now does one <b>macrotask</b> run: the timeout prints <code>4</code>. Order: 1, 2, 3, 4.' },
      ];
      var i = -1;
      function chip(t, cls) { return '<div class="frame ' + cls + '">' + t + '</div>'; }
      function render() {
        var st = i < 0 ? { micro: [], macro: [], log: [], s: 'Press <b>Step</b> to trace one run.' } : S[i];
        micro.innerHTML = st.micro.map(function (t) { return chip(t, 't-micro'); }).join('');
        macro.innerHTML = st.macro.map(function (t) { return chip(t, 't-macro'); }).join('');
        log.textContent = st.log.join('  ·  ');
        status.innerHTML = st.s;
      }
      $('mqStep').addEventListener('click', function () { i = i >= S.length - 1 ? -1 : i + 1; render(); });
      $('mqReset').addEventListener('click', function () { i = -1; render(); });
      render();
    })();

    /* ---------- OT vs CRDT convergence ---------- */
    (function () {
      var a = $('otA');
      if (!a) return;
      var b = $('otB'), status = $('otStatus');
      var S = [
        { a: 'HI', b: 'HI', s: 'Both replicas start in sync: <b>"HI"</b>.' },
        { a: 'HI!', b: 'HI?', s: 'Concurrent edits: A appends <b>!</b>, B appends <b>?</b>. Neither has seen the other yet.' },
        { a: 'HI!?', b: 'HI?!', s: 'Naive exchange <b>diverges</b> — A gets "HI!?", B gets "HI?!". The same ops applied in different orders disagree.' },
        { a: 'HI!?', b: 'HI!?', s: '<b>OT</b>: B\u2019s op is <em>transformed</em> against A\u2019s (shift its index) before applying, so both converge to <b>"HI!?"</b>.' },
        { a: 'HI!?', b: 'HI!?', s: '<b>CRDT</b>: each character has a stable, globally-ordered id, so merging is order-independent — both reach <b>"HI!?"</b> with no central transform.' },
      ];
      var i = -1;
      function render() {
        var st = i < 0 ? { a: 'Replica A', b: 'Replica B', s: 'Press <b>Step</b> to watch a concurrent edit play out.' } : S[i];
        a.textContent = st.a; b.textContent = st.b;
        a.classList.toggle('active', i >= 0 && st.a === st.b);
        b.classList.toggle('active', i >= 0 && st.a === st.b);
        status.innerHTML = st.s;
      }
      $('otStep').addEventListener('click', function () { i = i >= S.length - 1 ? -1 : i + 1; render(); });
      $('otReset').addEventListener('click', function () { i = -1; render(); });
      render();
    })();
  })();
}
