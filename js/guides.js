/* ================================================================
   OverHall — Ruler Guides  (fixed rewrite)
   
   Architecture fix: rulers live in canvas-wrapper (fixed overlay),
   guides live INSIDE the canvas element so they scroll/zoom with it.
   ================================================================ */
(function () {
  'use strict';
  const OH = (window.OH = window.OH || {});

  const RULER_SIZE    = 20;
  const GUIDE_COLOR   = 'rgba(124,92,252,0.85)';
  const SNAP_THRESHOLD = 6;

  let guides          = [];   // [{ type:'h'|'v', pos:number }]
  let rulerTop        = null;
  let rulerLeft       = null;
  let guidesContainer = null; // lives INSIDE #canvas, scrolls with it
  let canvasWrapper   = null;
  let canvasEl        = null;
  let showRulers      = true;

  /* ---- Public API ---- */
  OH.getGuides    = function () { return guides; };
  OH.clearGuides  = function () { guides = []; renderGuides(); saveGuides(); };
  OH.toggleRulers = function () {
    showRulers = !showRulers;
    if (rulerTop)        rulerTop.style.display        = showRulers ? '' : 'none';
    if (rulerLeft)       rulerLeft.style.display       = showRulers ? '' : 'none';
    if (guidesContainer) guidesContainer.style.display = showRulers ? '' : 'none';
    OH.toast(showRulers ? 'Rulers shown' : 'Rulers hidden', 'info');
  };

  OH.snapToGuides = function (x, y, compW, compH) {
    var nx = x, ny = y;
    guides.forEach(function (g) {
      if (g.type === 'v') {
        if      (Math.abs(nx         - g.pos) < SNAP_THRESHOLD) nx = g.pos;
        else if (Math.abs(nx + compW - g.pos) < SNAP_THRESHOLD) nx = g.pos - compW;
        else if (Math.abs(nx + compW/2 - g.pos) < SNAP_THRESHOLD) nx = g.pos - compW/2;
      } else {
        if      (Math.abs(ny         - g.pos) < SNAP_THRESHOLD) ny = g.pos;
        else if (Math.abs(ny + compH - g.pos) < SNAP_THRESHOLD) ny = g.pos - compH;
        else if (Math.abs(ny + compH/2 - g.pos) < SNAP_THRESHOLD) ny = g.pos - compH/2;
      }
    });
    return { x: nx, y: ny };
  };

  /* ---- Init ---- */
  OH.initGuides = function () {
    canvasWrapper = document.querySelector('.canvas-wrapper');
    canvasEl      = document.getElementById('canvas');
    if (!canvasWrapper || !canvasEl) return;

    loadGuides();
    buildRulers();
    renderGuides();

    var btn = document.getElementById('btn-toggle-rulers');
    if (btn) btn.addEventListener('click', OH.toggleRulers);
    var clearBtn = document.getElementById('btn-clear-guides');
    if (clearBtn) clearBtn.addEventListener('click', OH.clearGuides);

    document.addEventListener('keydown', function (e) {
      var tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === 'r' && !e.ctrlKey && !e.metaKey) OH.toggleRulers();
    });
  };

  /* ---- CSS ---- */
  function injectCSS() {
    var style = document.createElement('style');
    style.textContent = `
      /* Ruler wrap sits on .canvas-panel (position:relative, no padding).
         Rulers are pinned to the TOP-LEFT corner of the panel — the true
         working-area edge, not the inner canvas-wrapper with its 60px padding. */
      .oh-ruler-wrap {
        position: absolute;
        top: 0; left: 0; right: 0; bottom: 0;
        pointer-events: none;
        z-index: 60;
      }
      .oh-ruler-top-el {
        position: absolute;
        top: 0; left: ${RULER_SIZE}px; right: 0;
        height: ${RULER_SIZE}px;
        background: var(--bg-panel, #13131c);
        border-bottom: 1px solid var(--border-default, #2a2a3a);
        pointer-events: all;
        cursor: s-resize;
        overflow: hidden;
      }
      .oh-ruler-left-el {
        position: absolute;
        top: 0; left: 0;
        width: ${RULER_SIZE}px; bottom: 0;
        background: var(--bg-panel, #13131c);
        border-right: 1px solid var(--border-default, #2a2a3a);
        pointer-events: all;
        cursor: e-resize;
        overflow: hidden;
      }
      .oh-ruler-corner {
        position: absolute; top: 0; left: 0;
        width: ${RULER_SIZE}px; height: ${RULER_SIZE}px;
        background: var(--bg-panel, #13131c);
        border-right: 1px solid var(--border-default, #2a2a3a);
        border-bottom: 1px solid var(--border-default, #2a2a3a);
        z-index: 61;
        pointer-events: all;
        cursor: pointer;
      }
      .oh-ruler-label {
        position: absolute;
        font-size: 9px;
        color: var(--text-muted, #666);
        font-family: monospace;
        pointer-events: none;
        white-space: nowrap;
      }
      /* Guides live inside #canvas — they scroll/zoom with it */
      .oh-guides-container {
        position: absolute;
        top: 0; left: 0;
        width: 100%; height: 100%;
        pointer-events: none;
        z-index: 200;
        overflow: visible;
      }
      .oh-guide {
        position: absolute;
        z-index: 200;
        pointer-events: all;
        cursor: grab;
      }
      .oh-guide.h {
        left: 0; right: 0; height: 1px;
        background: ${GUIDE_COLOR};
        border-top: 1px dashed ${GUIDE_COLOR};
        width: 100%;
      }
      .oh-guide.v {
        top: 0; bottom: 0; width: 1px;
        background: ${GUIDE_COLOR};
        border-left: 1px dashed ${GUIDE_COLOR};
        height: 100%;
      }
      .oh-guide:hover { filter: brightness(1.5); cursor: grab; }
      .oh-guide:active { cursor: grabbing; }
    `;
    document.head.appendChild(style);
  }

  /* ---- Build ruler DOM ---- */
  function buildRulers() {
    injectCSS();

    // Outer non-pointer wrap so rulers float above content
    var rulerWrap = document.createElement('div');
    rulerWrap.className = 'oh-ruler-wrap';

    rulerTop  = document.createElement('div');
    rulerTop.className = 'oh-ruler-top-el';

    rulerLeft = document.createElement('div');
    rulerLeft.className = 'oh-ruler-left-el';

    var corner = document.createElement('div');
    corner.className = 'oh-ruler-corner';
    corner.title = 'Click to clear all guides';
    corner.addEventListener('click', function () {
      OH.clearGuides();
      OH.toast('Guides cleared', 'info');
    });

    rulerWrap.appendChild(rulerTop);
    rulerWrap.appendChild(rulerLeft);
    rulerWrap.appendChild(corner);
    // Rulers must be children of .canvas-panel (no padding), NOT .canvas-wrapper
    // (which has padding:60px that would push rulers inward).
    var canvasPanel = document.querySelector('.canvas-panel');
    (canvasPanel || canvasWrapper).appendChild(rulerWrap);

    // Guides container goes INSIDE the canvas element
    guidesContainer = document.createElement('div');
    guidesContainer.className = 'oh-guides-container';
    canvasEl.appendChild(guidesContainer);

    drawRulerTicks();

    // Redraw ticks on scroll
    canvasWrapper.addEventListener('scroll', drawRulerTicks);

    // Drag from top ruler → horizontal guide
    rulerTop.addEventListener('mousedown', function (e) {
      e.preventDefault();
      createGuideFromRuler('h', e);
    });

    // Drag from left ruler → vertical guide
    rulerLeft.addEventListener('mousedown', function (e) {
      e.preventDefault();
      createGuideFromRuler('v', e);
    });
  }

  function drawRulerTicks() {
    if (!rulerTop || !rulerLeft || !canvasWrapper) return;
    var zoom    = OH.canvasZoom || 1;
    var canvasRect = canvasEl.getBoundingClientRect();
    var wrapRect = rulerTop.parentElement.getBoundingClientRect(); // oh-ruler-wrap
    
    var originX = canvasRect.left - wrapRect.left;
    var originY = canvasRect.top - wrapRect.top;

    // Horizontal ruler (shows X coordinates of the artboard)
    rulerTop.innerHTML = '';
    var rW    = rulerTop.offsetWidth;
    var step  = pickStep(zoom);
    // Origin of artboard in wrapper coords
    // First tick value at left edge
    // First tick value at left edge
    var firstTick = Math.floor(-originX / (step * zoom)) * step;
    for (var xVal = firstTick; xVal * zoom + originX < rW + step * zoom; xVal += step) {
      var px = Math.round(xVal * zoom + originX);
      if (px < 0 || px > rW) continue;
      var tick = document.createElement('div');
      tick.className = 'oh-ruler-label';
      tick.textContent = xVal;
      tick.style.left = px + 'px';
      tick.style.top  = '4px';
      rulerTop.appendChild(tick);
      // Draw tick line
      var line = document.createElement('div');
      line.style.cssText = 'position:absolute;bottom:0;width:1px;height:4px;background:var(--border-default,#2a2a3a);left:' + px + 'px;';
      rulerTop.appendChild(line);
    }

    // Vertical ruler (shows Y coordinates)
    rulerLeft.innerHTML = '';
    var rH = rulerLeft.offsetHeight;
    var firstTickY = Math.floor(-originY / (step * zoom)) * step;
    for (var yVal = firstTickY; yVal * zoom + originY < rH + step * zoom; yVal += step) {
      var py = Math.round(yVal * zoom + originY);
      if (py < 0 || py > rH) continue;
      var tickV = document.createElement('div');
      tickV.className = 'oh-ruler-label';
      tickV.textContent = yVal;
      tickV.style.top  = py + 'px';
      tickV.style.left = '1px';
      tickV.style.transformOrigin = '0 0';
      rulerLeft.appendChild(tickV);
      var lineV = document.createElement('div');
      lineV.style.cssText = 'position:absolute;right:0;height:1px;width:4px;background:var(--border-default,#2a2a3a);top:' + py + 'px;';
      rulerLeft.appendChild(lineV);
    }
  }

  function pickStep(zoom) {
    // Pick a readable tick spacing based on zoom level
    var steps = [1,2,5,10,20,25,50,100,200,250,500];
    for (var i = 0; i < steps.length; i++) {
      if (steps[i] * zoom >= 40) return steps[i];
    }
    return 500;
  }

  /* ---- Create guide by dragging from ruler ---- */
  function createGuideFromRuler(type, startEvent) {
    var ghost = document.createElement('div');
    ghost.style.cssText = 'position:fixed;z-index:9999;pointer-events:none;background:' + GUIDE_COLOR + ';opacity:0.8;';
    if (type === 'h') {
      ghost.style.cssText += 'left:0;right:0;height:2px;top:' + startEvent.clientY + 'px;';
    } else {
      ghost.style.cssText += 'top:0;bottom:0;width:2px;left:' + startEvent.clientX + 'px;';
    }
    document.body.appendChild(ghost);

    var onMove = function (e) {
      if (type === 'h') ghost.style.top  = e.clientY + 'px';
      else              ghost.style.left = e.clientX + 'px';
    };

    var onUp = function (e) {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup',   onUp);
      document.body.removeChild(ghost);

      // Convert screen coords → artboard-space coords
      var pos = screenToArtboard(type, e.clientX, e.clientY);
      var abW  = OH.artboardWidth  || 1440;
      var abH  = OH.artboardHeight || 900;

      if (pos >= 0 && (type === 'v' ? pos <= abW : pos <= abH)) {
        guides.push({ type: type, pos: Math.round(pos) });
        renderGuides();
        saveGuides();
      }
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup',   onUp);
  }

  /* Convert a screen clientX/Y to artboard coordinate space */
  function screenToArtboard(type, clientX, clientY) {
    var rect    = canvasEl.getBoundingClientRect();
    var zoom    = OH.canvasZoom || 1;
    if (type === 'h') {
      return (clientY - rect.top) / zoom;
    } else {
      return (clientX - rect.left) / zoom;
    }
  }

  /* ---- Render guide lines inside #canvas ---- */
  function renderGuides() {
    if (!guidesContainer) return;
    guidesContainer.innerHTML = '';
    guides.forEach(function (g, idx) {
      var el = document.createElement('div');
      el.className = 'oh-guide ' + g.type;
      if (g.type === 'h') el.style.top  = g.pos + 'px';
      else                el.style.left = g.pos + 'px';

      // Double-click removes guide
      el.addEventListener('dblclick', function (e) {
        e.stopPropagation();
        guides.splice(idx, 1);
        renderGuides();
        saveGuides();
      });

      // Drag to reposition
      el.addEventListener('mousedown', function (e) {
        e.preventDefault();
        e.stopPropagation();
        el.style.cursor = 'grabbing';
        var onMove = function (ev) {
          var pos = screenToArtboard(g.type, ev.clientX, ev.clientY);
          pos = Math.max(0, pos);
          g.pos = Math.round(pos);
          if (g.type === 'h') el.style.top  = g.pos + 'px';
          else                el.style.left = g.pos + 'px';
        };
        var onUp = function () {
          el.style.cursor = 'grab';
          document.removeEventListener('mousemove', onMove);
          document.removeEventListener('mouseup',   onUp);
          saveGuides();
        };
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup',   onUp);
      });

      guidesContainer.appendChild(el);
    });
  }

  /* ---- Persist ---- */
  function saveGuides() {
    try { localStorage.setItem('overhall_guides', JSON.stringify(guides)); } catch (e) {}
  }
  function loadGuides() {
    try {
      var saved = localStorage.getItem('overhall_guides');
      if (saved) guides = JSON.parse(saved);
    } catch (e) { guides = []; }
  }

})();
