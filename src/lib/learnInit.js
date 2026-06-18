export function initLearn(){
  if (typeof document === "undefined") return;
  if (window.__learnInit) return; window.__learnInit = true;
(function(){
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(id){ return document.getElementById(id); }

  /* ---------- reading progress ---------- */
  var progress = $('progress');
  function onScroll(){
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    var top = h.scrollTop || document.body.scrollTop;
    var p = max > 0 ? top / max : 0;
    if(progress) progress.style.width = (p*100).toFixed(2) + '%';
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- specbars + bigo draw ---------- */
  var specDone = false, bigoDrawn = false;
  function fillSpecBars(){
    if(specDone) return; specDone = true;
    document.querySelectorAll('#specBars .fill').forEach(function(f){
      var w = f.getAttribute('data-w'); if(w) f.style.width = w + '%';
    });
  }
  function drawBigO(){
    if(bigoDrawn) return; bigoDrawn = true;
    document.querySelectorAll('#bigoChart .bigo-curve').forEach(function(p, i){
      try{
        var len = p.getTotalLength();
        p.style.strokeDasharray = len;
        if(reduce){ p.style.strokeDashoffset = 0; return; }
        p.style.strokeDashoffset = len;
        p.style.transition = 'stroke-dashoffset 1.3s cubic-bezier(.4,.6,.2,1) ' + (i*0.12).toFixed(2) + 's';
        requestAnimationFrame(function(){ requestAnimationFrame(function(){ p.style.strokeDashoffset = 0; }); });
      }catch(e){}
    });
  }

  /* ---------- reveal on scroll ---------- */
  function contains(target, id){
    if(target.id === id) return true;
    return target.querySelector ? !!target.querySelector('#' + id) : false;
  }
  if('IntersectionObserver' in window && !reduce){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(!en.isIntersecting) return;
        en.target.classList.add('in');
        if(contains(en.target, 'specBars')) fillSpecBars();
        if(contains(en.target, 'bigoChart')) drawBigO();
        io.unobserve(en.target);
      });
    }, {threshold:0.12, rootMargin:'0px 0px -7% 0px'});
    document.querySelectorAll('.reveal').forEach(function(el){ io.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function(el){ el.classList.add('in'); });
    fillSpecBars(); drawBigO();
  }

  /* ---------- active nav ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('#nav a'));
  var navSecs = navLinks.map(function(a){ return $(a.getAttribute('href').slice(1)); });
  function setActiveNav(){
    var best = 0, bestTop = -1e9;
    for(var i=0;i<navSecs.length;i++){
      if(!navSecs[i]) continue;
      var t = navSecs[i].getBoundingClientRect().top - 150;
      if(t <= 0 && t > bestTop){ bestTop = t; best = i; }
    }
    navLinks.forEach(function(a,i){ a.classList.toggle('active', i===best); });
  }
  window.addEventListener('scroll', setActiveNav, {passive:true});
  setActiveNav();

  /* ---------- interactive position demo ---------- */
  var posStage = $('posStage'), posTarget = $('posTarget'), posGhost = $('posGhost'),
      posCss = $('posCss'), posNote = $('posNote'), posSeg = $('posSeg'),
      posTop = $('posTop'), posLeft = $('posLeft'), posTopV = $('posTopV'), posLeftV = $('posLeftV');
  if (posStage && posTarget) {
    var posState = { pos: 'static', top: 20, left: 20 };
    var POS_NOTES = {
      static: 'In normal flow. top/left/right/bottom are ignored — the box sits exactly where the document places it.',
      relative: 'Offset from its normal spot, but the original space stays reserved (the dashed ghost). It also becomes the anchor for any absolute children.',
      absolute: 'Removed from the flow — the siblings close the gap — and positioned against the nearest positioned ancestor, here the stage.',
      fixed: 'Removed from flow and pinned. In a real page it pins to the browser viewport and ignores page scroll; the stage stands in for the viewport here (a transformed ancestor, which is the classic gotcha that re-anchors fixed).',
      sticky: 'Behaves like relative until it reaches the top threshold, then sticks. Scroll the stage to watch it grab and let go.'
    };
    function posRender() {
      var p = posState.pos;
      posTarget.style.position = '';
      posTarget.style.top = posTarget.style.left = posTarget.style.right = '';
      posStage.classList.toggle('is-scroll', p === 'sticky');
      posGhost.style.display = (p === 'relative') ? '' : 'none';
      var usesOffset = p !== 'static';
      if (posTop) posTop.disabled = !usesOffset;
      if (posLeft) posLeft.disabled = (!usesOffset || p === 'sticky');
      if (usesOffset) {
        posTarget.style.position = p;
        posTarget.style.top = posState.top + 'px';
        if (p !== 'sticky') posTarget.style.left = posState.left + 'px';
      }
      var css = '.box {\n  position: ' + p + ';';
      if (usesOffset && p !== 'sticky') css += '\n  top: ' + posState.top + 'px;\n  left: ' + posState.left + 'px;';
      if (p === 'sticky') css += '\n  top: ' + posState.top + 'px;';
      css += '\n}';
      if (posCss) posCss.textContent = css;
      if (posNote) posNote.textContent = POS_NOTES[p];
    }
    if (posSeg) posSeg.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button[data-pos]'); if (!b) return;
      posState.pos = b.getAttribute('data-pos');
      Array.prototype.forEach.call(posSeg.querySelectorAll('button'), function (x) { x.classList.toggle('on', x === b); });
      if (posState.pos === 'sticky') posStage.scrollTop = 0;
      posRender();
    });
    if (posTop) posTop.addEventListener('input', function () { posState.top = +posTop.value; if (posTopV) posTopV.textContent = posTop.value + 'px'; posRender(); });
    if (posLeft) posLeft.addEventListener('input', function () { posState.left = +posLeft.value; if (posLeftV) posLeftV.textContent = posLeft.value + 'px'; posRender(); });
    posRender();
  }

  /* ---------- shared seg-control helper ---------- */
  function wireSeg(seg, attr, onPick) {
    if (!seg) return;
    seg.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button[' + attr + ']'); if (!b) return;
      Array.prototype.forEach.call(seg.querySelectorAll('button'), function (x) { x.classList.toggle('on', x === b); });
      onPick(b.getAttribute(attr));
    });
  }

  /* ---------- interactive box-sizing demo ---------- */
  var bsBox = $('bsBox');
  if (bsBox) {
    var bsCss = $('bsCss'), bsNote = $('bsNote'), bsW = $('bsW'), bsP = $('bsP'), bsB = $('bsB'),
        bsWV = $('bsWV'), bsPV = $('bsPV'), bsBV = $('bsBV');
    var bsState = { sizing: 'content-box', w: 200, p: 20, b: 6 };
    function bsRender() {
      bsBox.style.boxSizing = bsState.sizing;
      bsBox.style.width = bsState.w + 'px';
      bsBox.style.padding = bsState.p + 'px';
      bsBox.style.borderWidth = bsState.b + 'px';
      var rendered = bsBox.offsetWidth;
      if (bsCss) bsCss.textContent = '.box {\n  box-sizing: ' + bsState.sizing + ';\n  width: ' + bsState.w + 'px;\n  padding: ' + bsState.p + 'px;\n  border: ' + bsState.b + 'px solid;\n}';
      if (bsNote) {
        var sum = bsState.w + ' + 2×' + bsState.p + ' + 2×' + bsState.b;
        bsNote.textContent = bsState.sizing === 'content-box'
          ? 'content-box: width sizes the content only, so padding and border are added on top. Rendered width = ' + sum + ' = ' + rendered + 'px.'
          : 'border-box: width includes padding and border, so the box stays ' + bsState.w + 'px and the content area shrinks to fit. Rendered width = ' + rendered + 'px.';
      }
    }
    wireSeg($('bsSeg'), 'data-bs', function (v) { bsState.sizing = v; bsRender(); });
    if (bsW) bsW.addEventListener('input', function () { bsState.w = +bsW.value; if (bsWV) bsWV.textContent = bsW.value; bsRender(); });
    if (bsP) bsP.addEventListener('input', function () { bsState.p = +bsP.value; if (bsPV) bsPV.textContent = bsP.value; bsRender(); });
    if (bsB) bsB.addEventListener('input', function () { bsState.b = +bsB.value; if (bsBV) bsBV.textContent = bsB.value; bsRender(); });
    bsRender();
  }

  /* ---------- interactive flexbox demo ---------- */
  var fxStage = $('fxStage');
  if (fxStage) {
    var fxCss = $('fxCss'), fxGap = $('fxGap'), fxGapV = $('fxGapV');
    var fx = { dir: 'row', justify: 'flex-start', align: 'stretch', wrap: 'nowrap', gap: 10 };
    function fxRender() {
      fxStage.style.display = 'flex';
      fxStage.style.flexDirection = fx.dir;
      fxStage.style.justifyContent = fx.justify;
      fxStage.style.alignItems = fx.align;
      fxStage.style.flexWrap = fx.wrap;
      fxStage.style.gap = fx.gap + 'px';
      if (fxCss) fxCss.textContent = '.container {\n  display: flex;\n  flex-direction: ' + fx.dir + ';\n  justify-content: ' + fx.justify + ';\n  align-items: ' + fx.align + ';\n  flex-wrap: ' + fx.wrap + ';\n  gap: ' + fx.gap + 'px;\n}';
    }
    wireSeg($('fxDir'), 'data-v', function (v) { fx.dir = v; fxRender(); });
    wireSeg($('fxJustify'), 'data-v', function (v) { fx.justify = v; fxRender(); });
    wireSeg($('fxAlign'), 'data-v', function (v) { fx.align = v; fxRender(); });
    wireSeg($('fxWrap'), 'data-v', function (v) { fx.wrap = v; fxRender(); });
    if (fxGap) fxGap.addEventListener('input', function () { fx.gap = +fxGap.value; if (fxGapV) fxGapV.textContent = fxGap.value; fxRender(); });
    fxRender();
  }

  /* ---------- interactive grid demo ---------- */
  var grStage = $('grStage');
  if (grStage) {
    var grCss = $('grCss'), grGap = $('grGap'), grGapV = $('grGapV');
    var gr = { cols: 'repeat(3, 1fr)', gap: 12 };
    function grRender() {
      grStage.style.display = 'grid';
      grStage.style.gridTemplateColumns = gr.cols;
      grStage.style.gap = gr.gap + 'px';
      if (grCss) grCss.textContent = '.container {\n  display: grid;\n  grid-template-columns: ' + gr.cols + ';\n  gap: ' + gr.gap + 'px;\n}';
    }
    wireSeg($('grCols'), 'data-v', function (v) { gr.cols = v; grRender(); });
    if (grGap) grGap.addEventListener('input', function () { gr.gap = +grGap.value; if (grGapV) grGapV.textContent = grGap.value; grRender(); });
    grRender();
  }

  /* ---------- specificity calculator ---------- */
  var specCalc = $('specCalc');
  if (specCalc) {
    var spec = { a: { imp: false, inline: false, id: 1, cls: 0, el: 1 }, b: { imp: false, inline: false, id: 0, cls: 3, el: 2 } };
    function tupleOf(s) { return [s.inline ? 1 : 0, s.id, s.cls, s.el]; }
    function specRender() {
      ['a', 'b'].forEach(function (col) {
        var s = spec[col];
        var idEl = $('spec' + col.toUpperCase() + '-id'); if (idEl) idEl.textContent = s.id;
        var clsEl = $('spec' + col.toUpperCase() + '-cls'); if (clsEl) clsEl.textContent = s.cls;
        var elEl = $('spec' + col.toUpperCase() + '-el'); if (elEl) elEl.textContent = s.el;
        var tEl = $('specTuple' + col.toUpperCase());
        if (tEl) tEl.textContent = (s.imp ? '!important · ' : '') + tupleOf(s).join(',');
      });
      var ta = tupleOf(spec.a), tb = tupleOf(spec.b);
      var verdict = $('specVerdict'); if (!verdict) return;
      // !important (author) outranks the whole tuple
      if (spec.a.imp !== spec.b.imp) {
        verdict.innerHTML = '<b>Selector ' + (spec.a.imp ? 'A' : 'B') + ' wins</b> — its <span class="inline">!important</span> jumps the entire cascade, regardless of the tuple. (Two competing <span class="inline">!important</span>s fall back to specificity, then source order.)';
        return;
      }
      var cmp = 0;
      for (var i = 0; i < 4; i++) { if (ta[i] !== tb[i]) { cmp = ta[i] > tb[i] ? 1 : -1; break; } }
      var names = ['inline', 'id', 'class', 'element'];
      var firstDiff = -1; for (var j = 0; j < 4; j++) { if (ta[j] !== tb[j]) { firstDiff = j; break; } }
      if (cmp === 0) verdict.innerHTML = 'Identical specificity — <b>source order decides</b>: whichever rule comes last in the stylesheet wins.';
      else verdict.innerHTML = '<b>Selector ' + (cmp > 0 ? 'A' : 'B') + ' wins</b> — higher ' + names[firstDiff] + ' count breaks the tie at that position (compared left-to-right, so one ' + names[firstDiff] + ' beats any number of lower-tier selectors).';
    }
    specCalc.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button[data-k]'); if (!b) return;
      var col = b.getAttribute('data-col'), k = b.getAttribute('data-k'), d = +b.getAttribute('data-d');
      spec[col][k] = Math.max(0, Math.min(9, spec[col][k] + d));
      specRender();
    });
    specCalc.addEventListener('change', function (e) {
      var inp = e.target.closest && e.target.closest('input[type=checkbox][data-k]'); if (!inp) return;
      spec[inp.getAttribute('data-col')][inp.getAttribute('data-k')] = inp.checked;
      specRender();
    });
    specRender();
  }

  /* ---------- event propagation (capture · target · bubble) ---------- */
  var propDemo = $('propDemo');
  if (propDemo) {
    var propLog = $('propLog');
    var propRun = $('propRun');
    var propStopChk = $('propStop');
    var propTargetBtn = $('propTarget');
    var boxes = {};
    propDemo.querySelectorAll('.prop-box').forEach(function (b) { boxes[b.getAttribute('data-node')] = b; });
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var running = false;

    function clearBoxes() {
      Object.keys(boxes).forEach(function (k) { boxes[k].classList.remove('is-active', 'phase-capture', 'phase-bubble'); });
    }
    function lightBox(node, phase) {
      clearBoxes();
      var b = boxes[node]; if (!b) return;
      b.classList.add('is-active');
      if (phase === 'capture') b.classList.add('phase-capture');
      else if (phase === 'bubble') b.classList.add('phase-bubble');
    }
    function logRow(seq, phase, node, extra) {
      var row = document.createElement('div');
      row.className = 'row ' + phase;
      if (extra === 'stop') row.className = 'row stop';
      row.innerHTML = extra === 'stop'
        ? '<span class="ph">✕ stop</span><span class="node">e.stopPropagation() — bubble phase cancelled</span>'
        : '<span class="n">' + seq + '</span><span class="ph">' + phase + '</span><span class="node">' + node + '</span>';
      propLog.appendChild(row);
    }

    function run() {
      if (running) return;
      running = true;
      propLog.innerHTML = '';
      propRun.disabled = true;
      var stop = propStopChk.checked;
      // capture: document -> section -> (target) ; target ; bubble: section -> document
      var steps = [
        { node: 'document', phase: 'capture', label: 'document' },
        { node: 'section', phase: 'capture', label: 'section.list' },
        { node: 'button', phase: 'target', label: 'button.item' },
      ];
      if (stop) {
        steps.push({ stop: true });
      } else {
        steps.push({ node: 'section', phase: 'bubble', label: 'section.list' });
        steps.push({ node: 'document', phase: 'bubble', label: 'document' });
      }
      var seq = 0;
      var i = 0;
      function tick() {
        if (i >= steps.length) {
          clearBoxes();
          running = false;
          propRun.disabled = false;
          return;
        }
        var s = steps[i];
        if (s.stop) {
          logRow(0, 'stop', '', 'stop');
        } else {
          seq += 1;
          lightBox(s.node, s.phase);
          logRow(seq, s.phase, s.label);
        }
        i += 1;
        if (reduce) { tick(); } else { setTimeout(tick, 620); }
      }
      tick();
    }

    propRun.addEventListener('click', run);
    if (propTargetBtn) propTargetBtn.addEventListener('click', run);
  }

  /* ---------- promise state machine (global for inline onclick) ---------- */
  window.psmSet = function(state){
    ['pending','ful','rej'].forEach(function(k){
      var el = $('ps-' + k);
      if(el) el.classList.toggle('on', k === state);
    });
  };

  /* ---------- critical rendering path ---------- */
  var crpSteps = document.querySelectorAll('#crpPipe .pstep');
  var crpStatus = $('crpStatus');
  var crpMsgs = [
    '<b>DOM</b> — the browser parses HTML into the Document Object Model tree.',
    '<b>CSSOM</b> — stylesheets are parsed into the CSS Object Model. CSS is render-blocking.',
    '<b>Render tree</b> — DOM + CSSOM merge; only visible nodes, each with its computed style.',
    '<b>Layout (reflow)</b> — compute the exact size and position of every box.',
    '<b>Paint</b> — fill in pixels: text, colors, borders, shadows — onto layers.',
    '<b>Composite</b> — the GPU assembles the layers to the screen. One frame is done.'
  ];
  var crpDone = 'That is one frame. Changing geometry restarts at <b>Layout</b>; changing only <b>transform</b>/<b>opacity</b> jumps straight to <b>Composite</b> — which is why those are the cheap things to animate.';
  var crpTimer = null;
  function crpReset(){
    if(crpTimer){ clearTimeout(crpTimer); crpTimer = null; }
    crpSteps.forEach(function(s){ s.classList.remove('on'); });
    if(crpStatus) crpStatus.innerHTML = 'Press <b>Trace the path</b> to watch a single frame get built, stage by stage.';
  }
  function crpPlay(){
    crpReset();
    var i = 0;
    (function tick(){
      if(i >= crpSteps.length){ if(crpStatus) crpStatus.innerHTML = crpDone; return; }
      crpSteps[i].classList.add('on');
      if(crpStatus) crpStatus.innerHTML = crpMsgs[i];
      i++;
      crpTimer = setTimeout(tick, reduce ? 280 : 780);
    })();
  }
  if($('crpPlay')) $('crpPlay').addEventListener('click', crpPlay);
  if($('crpReset')) $('crpReset').addEventListener('click', crpReset);
  crpReset();

  /* ---------- box model hover ---------- */
  function bmHi(name, on){
    document.querySelectorAll('.bm-layer[data-l]').forEach(function(l){
      if(l.getAttribute('data-l') === name) l.classList.toggle('hot', on);
    });
  }
  document.querySelectorAll('[data-hl]').forEach(function(leg){
    var name = leg.getAttribute('data-hl');
    leg.addEventListener('mouseenter', function(){ bmHi(name, true); });
    leg.addEventListener('mouseleave', function(){ bmHi(name, false); });
    leg.setAttribute('tabindex', '0');
    leg.addEventListener('focus', function(){ bmHi(name, true); });
    leg.addEventListener('blur', function(){ bmHi(name, false); });
  });
  document.querySelectorAll('.bm-layer[data-l]').forEach(function(l){
    var name = l.getAttribute('data-l');
    l.addEventListener('mouseenter', function(){ bmHi(name, true); });
    l.addEventListener('mouseleave', function(){ bmHi(name, false); });
  });

  /* ---------- debounce / throttle live demo ---------- */
  function debounce(fn, ms){ var t; return function(){ clearTimeout(t); t = setTimeout(fn, ms); }; }
  function throttle(fn, ms){ var last = 0; return function(){ var now = Date.now(); if(now - last >= ms){ last = now; fn(); } }; }
  var raw = 0, deb = 0, thr = 0;
  var dtRaw = $('dtRaw'), dtDeb = $('dtDeb'), dtThr = $('dtThr'), dtPad = $('dtPad');
  var bumpDeb = debounce(function(){ deb++; if(dtDeb) dtDeb.textContent = deb; }, 400);
  var bumpThr = throttle(function(){ thr++; if(dtThr) dtThr.textContent = thr; }, 400);
  function dtMove(){ raw++; if(dtRaw) dtRaw.textContent = raw; bumpDeb(); bumpThr(); }
  if(dtPad){
    dtPad.addEventListener('pointermove', dtMove);
    dtPad.addEventListener('touchmove', function(){ dtMove(); }, {passive:true});
  }
  if($('dtReset')) $('dtReset').addEventListener('click', function(){
    raw = deb = thr = 0;
    if(dtRaw) dtRaw.textContent = '0';
    if(dtDeb) dtDeb.textContent = '0';
    if(dtThr) dtThr.textContent = '0';
  });

  /* ---------- event loop simulator ---------- */
  var elStack=$('el-stack'), elWeb=$('el-web'), elMicro=$('el-micro'), elMacro=$('el-macro'),
      elStackC=$('el-stack-c'), elWebC=$('el-web-c'), elMicroC=$('el-micro-c'), elMacroC=$('el-macro-c'),
      elConsole=$('el-console'), elStatus=$('el-status');

  var ELS = [
    {stack:[], web:[], micro:[], macro:[], log:[], status:'Press <b>Step</b> to advance, or <b>Run all</b>. The entire script is itself the first task.'},
    {stack:['main()'], web:[], micro:[], macro:[], log:[], status:'The script begins — <b>main()</b> is pushed onto the call stack.'},
    {stack:['main()','console.log("1")'], web:[], micro:[], macro:[], log:['1 · script start'], status:'Line 1 runs synchronously and prints <b>"1 · script start"</b>.'},
    {stack:['main()','setTimeout(cb,0)'], web:['timer 0ms → cb'], micro:[], macro:[], log:['1 · script start'], status:'Line 2: <b>setTimeout</b> hands its callback to the host timer (a Web API), then returns immediately.'},
    {stack:['main()'], web:['timer 0ms → cb'], micro:[], macro:[], log:['1 · script start'], status:'setTimeout has returned. The timer counts down off the main thread — code keeps running.'},
    {stack:['main()','Promise.then(cb)'], web:[], micro:['promise → cb'], macro:['timeout cb'], log:['1 · script start'], status:'The timer elapses → its callback enters the <b>macrotask</b> queue. Line 3: the resolved promise queues its <b>.then</b> as a <b>microtask</b>.'},
    {stack:['main()','console.log("2")'], web:[], micro:['promise → cb'], macro:['timeout cb'], log:['1 · script start','2 · script end'], status:'Line 4 runs synchronously and prints <b>"2 · script end"</b>.'},
    {stack:[], web:[], micro:['promise → cb'], macro:['timeout cb'], log:['1 · script start','2 · script end'], status:'<b>main() returns — the call stack is empty.</b> Now the event loop takes over.'},
    {stack:['console.log("3")'], web:[], micro:[], macro:['timeout cb'], log:['1 · script start','2 · script end','3 · promise'], status:'Stack empty, so drain <b>all microtasks first</b>: the promise callback runs and prints <b>"3 · promise"</b>.'},
    {stack:[], web:[], micro:[], macro:['timeout cb'], log:['1 · script start','2 · script end','3 · promise'], status:'Microtask queue empty. A render could happen here. Now take exactly <b>one macrotask</b>.'},
    {stack:['console.log("4")'], web:[], micro:[], macro:[], log:['1 · script start','2 · script end','3 · promise','4 · timeout'], status:'The macrotask runs: the setTimeout callback prints <b>"4 · timeout"</b>.'},
    {stack:[], web:[], micro:[], macro:[], log:['1 · script start','2 · script end','3 · promise','4 · timeout'], status:'<b>Done.</b> Final order: 1, 2 (synchronous) → 3 (microtask) → 4 (macrotask). Microtasks always beat the timer.'}
  ];

  function elFrames(arr, type){
    return arr.map(function(x, i){
      var cls = 'frame' + (type==='micro' ? ' t-micro' : type==='macro' ? ' t-macro' : '');
      if(type === 'stack' && i === arr.length - 1) cls += ' active';
      return '<div class="' + cls + '">' + x + '</div>';
    }).join('');
  }
  function elRender(s){
    if(!elStack) return;
    elStack.innerHTML = elFrames(s.stack, 'stack');
    elWeb.innerHTML = elFrames(s.web, 'web');
    elMicro.innerHTML = elFrames(s.micro, 'micro');
    elMacro.innerHTML = elFrames(s.macro, 'macro');
    elStackC.textContent = s.stack.length ? (s.stack.length + ' frame' + (s.stack.length>1?'s':'')) : 'empty';
    elWebC.textContent = s.web.length ? (s.web.length + ' active') : 'idle';
    elMicroC.textContent = s.micro.length;
    elMacroC.textContent = s.macro.length;
    while(elConsole.children.length > s.log.length) elConsole.removeChild(elConsole.lastChild);
    for(var i = elConsole.children.length; i < s.log.length; i++){
      var d = document.createElement('div'); d.className = 'ln'; d.textContent = s.log[i]; elConsole.appendChild(d);
    }
    elStatus.innerHTML = s.status;
  }
  var elPtr = 0, elTimer = null;
  function elGo(i){ elPtr = Math.max(0, Math.min(ELS.length - 1, i)); elRender(ELS[elPtr]); }
  if($('el-step')) $('el-step').addEventListener('click', function(){
    if(elTimer){ clearInterval(elTimer); elTimer = null; }
    elGo(elPtr < ELS.length - 1 ? elPtr + 1 : 0);
  });
  if($('el-reset')) $('el-reset').addEventListener('click', function(){
    if(elTimer){ clearInterval(elTimer); elTimer = null; }
    elGo(0);
  });
  if($('el-run')) $('el-run').addEventListener('click', function(){
    if(elTimer){ clearInterval(elTimer); elTimer = null; return; }
    if(elPtr >= ELS.length - 1) elGo(0);
    elTimer = setInterval(function(){
      if(elPtr >= ELS.length - 1){ clearInterval(elTimer); elTimer = null; return; }
      elGo(elPtr + 1);
    }, reduce ? 380 : 1150);
  });
  elGo(0);

  /* ---------- async queue (concurrency) simulator ---------- */
  var aqPending=$('aq-pending'), aqRunning=$('aq-running'), aqDone=$('aq-done'),
      aqPendingC=$('aq-pending-c'), aqRunningC=$('aq-running-c'), aqDoneC=$('aq-done-c'),
      aqStatus=$('aq-status');

  // Each frame: pending[], running[], done[], status. concurrency = 2.
  var AQS = [
    {pending:['T1','T2','T3','T4','T5','T6'], running:[], done:[], status:'Six tasks are queued. Two slots are free, so the pump can start two of them.'},
    {pending:['T3','T4','T5','T6'], running:['T1','T2'], done:[], status:'<b>pump()</b> fills both slots: <b>T1</b> and <b>T2</b> start. running = 2 = concurrency, so it stops starting more.'},
    {pending:['T4','T5','T6'], running:['T2','T3'], done:['T1'], status:'<b>T1</b> finishes → its <b>finally</b> decrements running and calls pump(). A slot is free, so <b>T3</b> starts.'},
    {pending:['T5','T6'], running:['T3','T4'], done:['T1','T2'], status:'<b>T2</b> finishes → pump() pulls <b>T4</b>. Still never more than two running at once.'},
    {pending:['T6'], running:['T4','T5'], done:['T1','T2','T3'], status:'<b>T3</b> finishes → <b>T5</b> starts. Tasks finish in their own time, not necessarily in order.'},
    {pending:[], running:['T5','T6'], done:['T1','T2','T3','T4'], status:'<b>T4</b> finishes → the last backlog task <b>T6</b> starts. Backlog is now empty.'},
    {pending:[], running:['T6'], done:['T1','T2','T3','T4','T5'], status:'<b>T5</b> finishes. Nothing left to pull, so the freed slot simply idles.'},
    {pending:[], running:[], done:['T1','T2','T3','T4','T5','T6'], status:'<b>Done.</b> Six tasks drained through two slots — bounded concurrency, maximum throughput without overload.'}
  ];

  function aqFrames(arr, type){
    return arr.map(function(x){
      var cls = 'frame' + (type==='running' ? ' active t-micro' : type==='done' ? ' t-macro' : '');
      return '<div class="' + cls + '">' + x + '</div>';
    }).join('');
  }
  function aqRender(s){
    if(!aqPending) return;
    aqPending.innerHTML = aqFrames(s.pending, 'pending');
    aqRunning.innerHTML = aqFrames(s.running, 'running');
    aqDone.innerHTML = aqFrames(s.done, 'done');
    aqPendingC.textContent = s.pending.length;
    aqRunningC.textContent = s.running.length + ' / 2';
    aqDoneC.textContent = s.done.length;
    aqStatus.innerHTML = s.status;
  }
  var aqPtr = 0, aqTimer = null;
  function aqGo(i){ aqPtr = Math.max(0, Math.min(AQS.length - 1, i)); aqRender(AQS[aqPtr]); }
  if($('aq-step')) $('aq-step').addEventListener('click', function(){
    if(aqTimer){ clearInterval(aqTimer); aqTimer = null; }
    aqGo(aqPtr < AQS.length - 1 ? aqPtr + 1 : 0);
  });
  if($('aq-reset')) $('aq-reset').addEventListener('click', function(){
    if(aqTimer){ clearInterval(aqTimer); aqTimer = null; }
    aqGo(0);
  });
  if($('aq-run')) $('aq-run').addEventListener('click', function(){
    if(aqTimer){ clearInterval(aqTimer); aqTimer = null; return; }
    if(aqPtr >= AQS.length - 1) aqGo(0);
    aqTimer = setInterval(function(){
      if(aqPtr >= AQS.length - 1){ clearInterval(aqTimer); aqTimer = null; return; }
      aqGo(aqPtr + 1);
    }, reduce ? 380 : 1150);
  });
  if(aqPending) aqGo(0);

})();
}
