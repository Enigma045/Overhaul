/* ================================================================
   OverHall — Canvas Renderer (Core)
   Renders components from state onto the visual canvas.
   ================================================================ */
(function () {
  'use strict';
  const OH = (window.OH = window.OH || {});

  let canvasEl = null;

  OH.initCanvas = function () {
    canvasEl = document.getElementById('canvas');
    if (!canvasEl) return;

    if (OH.setupLassoSelection) {
      OH.setupLassoSelection(canvasEl);
    }

    OH.on('state:changed',       renderAll);
    OH.on('component:added',     renderAll);
    OH.on('component:removed',   renderAll);
    OH.on('component:updated',   renderAll);
    OH.on('breakpoint:changed',  renderAll);

    OH.on('component:moved', function (comp) {
      const el = canvasEl.querySelector('[data-id="' + comp.id + '"]');
      if (el) {
        const pComp = comp.parentId ? OH.getComponent(comp.parentId) : null;
        let pIsFlow;
        if (pComp) {
          pIsFlow = pComp.layout &&
            (pComp.layout.display === 'flex' || pComp.layout.display === 'inline-flex' ||
             pComp.layout.display === 'grid'  || pComp.layout.display === 'inline-grid');
        } else {
          const cl = OH.getCanvasLayout ? OH.getCanvasLayout() : { mode: 'absolute' };
          pIsFlow = cl.mode === 'flow';
        }
        if (!pIsFlow) {
          el.style.left = comp.position.x + 'px';
          el.style.top  = comp.position.y + 'px';
        }
      }
    });

    OH.on('component:resized', function (comp) {
      const el = canvasEl.querySelector('[data-id="' + comp.id + '"]');
      if (el) {
        const cl = (!comp.parentId && OH.getCanvasLayout) ? OH.getCanvasLayout() : null;
        const rootIsFlow = cl && cl.mode === 'flow';
        if (!rootIsFlow) {
          el.style.left = comp.position.x + 'px';
          el.style.top  = comp.position.y + 'px';
        }
        var wUnit = (comp.sizeUnit && comp.sizeUnit.width)  || 'px';
        var hUnit = (comp.sizeUnit && comp.sizeUnit.height) || 'px';
        el.style.width  = wUnit === 'auto' ? 'auto' : comp.size.width  + wUnit;
        el.style.height = hUnit === 'auto' ? 'auto' : comp.size.height + hUnit;
        // Inner size is always 100% (set in canvas_nodes.js), no need to sync here
      }
    });

    OH.on('selection:changed', updateSelectionVisuals);
  };

  /* ---- Full Render ---- */
  // Fingerprint cache: id -> JSON string. If unchanged we skip rebuilding the node.
  var _renderCache = {};

  function fingerprintComp(comp) {
    return JSON.stringify({
      type: comp.type, tag: comp.tag, label: comp.label, icon: comp.icon,
      content: comp.content, placeholder: comp.placeholder,
      parentId: comp.parentId, children: comp.children,
      position: comp.position, size: comp.size,
      styles: comp.styles, hoverStyles: comp.hoverStyles,
      beforeStyles: comp.beforeStyles, afterStyles: comp.afterStyles,
      layout: comp.layout, animations: comp.animations,
      animation: comp.animation, transitions: comp.transitions,
      hidden: comp.hidden, locked: comp.locked,
      flexGrow: comp.flexGrow, flexShrink: comp.flexShrink,
      flexBasis: comp.flexBasis, alignSelf: comp.alignSelf, order: comp.order,
      cssPosition: comp.cssPosition, cssTop: comp.cssTop, cssRight: comp.cssRight,
      cssBottom: comp.cssBottom, cssLeft: comp.cssLeft, cssZIndex: comp.cssZIndex,
      imgSrc: comp.imgSrc, imgAlt: comp.imgAlt, imgObjectFit: comp.imgObjectFit,
      selectOptions: comp.selectOptions, inputType: comp.inputType,
      inputMin: comp.inputMin, inputMax: comp.inputMax, inputStep: comp.inputStep,
      inputName: comp.inputName, formRequired: comp.formRequired,
      formDisabled: comp.formDisabled, formReadonly: comp.formReadonly
    });
  }

  function renderAll() {
    if (!canvasEl) return;
    
    if (OH.injectDynamicStyles) {
      OH.injectDynamicStyles();
    }

    var topLevel = OH.getTopLevelComponents();
    var allComps  = OH.getComponents();
    var newIds    = topLevel.map(function(c) { return c.id; });

    // Map existing top-level DOM nodes by data-id
    var existing = {};
    canvasEl.querySelectorAll(':scope > .canvas-component').forEach(function(el) {
      existing[el.getAttribute('data-id')] = el;
    });

    // Remove DOM nodes no longer in state
    Object.keys(existing).forEach(function(id) {
      if (newIds.indexOf(id) === -1) {
        canvasEl.removeChild(existing[id]);
        delete _renderCache[id];
      }
    });

    // Refresh artboard label
    var oldLabel = canvasEl.querySelector('#oh-artboard-label');
    if (oldLabel) canvasEl.removeChild(oldLabel);
    renderArtboard();

    // Bust parent cache when any child changed so nested rebuilds are caught
    allComps.forEach(function(comp) {
      if (comp.parentId !== null) {
        _renderCache[comp.parentId] = null;
      }
    });

    // Reconcile each top-level component
    newIds.forEach(function(id, idx) {
      var comp = OH.getComponent(id);
      var fp   = fingerprintComp(comp);

      if (existing[id] && _renderCache[id] === fp) {
        // Unchanged — ensure correct DOM order (artboard label occupies child[0])
        var el = existing[id];
        var expectedPos = idx + 1;
        var kids = canvasEl.children;
        var curIdx = -1;
        for (var i = 0; i < kids.length; i++) {
          if (kids[i] === el) { curIdx = i; break; }
        }
        if (curIdx !== expectedPos) {
          canvasEl.insertBefore(el, kids[expectedPos + 1] || null);
        }
        return;
      }

      // Rebuild node
      var newNode = OH.buildNode ? OH.buildNode(comp, true) : document.createElement('div');
      _renderCache[id] = fp;

      if (existing[id]) {
        canvasEl.replaceChild(newNode, existing[id]);
      } else {
        var refNode = canvasEl.children[idx + 1] || null;
        canvasEl.insertBefore(newNode, refNode);
      }
    });

    updateSelectionVisuals();
    updateStatus();
    updateBpBadge();
  }

  /* ---- Artboard (Fix 8) ---- */
  OH.artboardWidth  = 1440;
  OH.artboardHeight = 900;
  OH.artboardEnabled = true;

  function renderArtboard() {
    // Size the canvas element itself to match the artboard exactly
    canvasEl.style.width  = OH.artboardWidth  + 'px';
    canvasEl.style.minWidth  = '';
    canvasEl.style.background = OH.artboardBg || 'var(--artboard-bg, #ffffff)';
    canvasEl.style.boxShadow = '0 4px 32px rgba(0,0,0,0.35)';
    canvasEl.style.borderRadius = '2px';

    var cl = OH.getCanvasLayout ? OH.getCanvasLayout() : { mode: 'absolute' };
    canvasEl.classList.toggle('canvas-flow', cl.mode === 'flow');

    if (cl.mode === 'flow') {
      // Auto Layout: canvas root acts as a flex/grid container. Height grows
      // with content; width stays pinned to the artboard so children wrap.
      canvasEl.style.height   = 'auto';
      canvasEl.style.minHeight = OH.artboardHeight + 'px';
      canvasEl.style.display  = cl.display === 'grid' || cl.display === 'inline-grid' ? cl.display : 'flex';
      canvasEl.style.flexDirection  = cl.flexDirection  || 'column';
      canvasEl.style.flexWrap       = cl.flexWrap       || 'nowrap';
      canvasEl.style.justifyContent = cl.justifyContent || 'flex-start';
      canvasEl.style.alignItems     = cl.alignItems     || 'stretch';
      canvasEl.style.gap            = (cl.gap || '0') + 'px';
      canvasEl.style.padding        = (cl.padding || '0') + 'px';
      if (cl.display === 'grid' || cl.display === 'inline-grid') {
        canvasEl.style.gridTemplateColumns = cl.gridTemplateColumns || 'repeat(2, 1fr)';
        canvasEl.style.gridTemplateRows    = cl.gridTemplateRows    || '';
      } else {
        canvasEl.style.gridTemplateColumns = '';
        canvasEl.style.gridTemplateRows    = '';
      }
    } else {
      // Absolute (legacy free-positioning) mode
      canvasEl.style.height   = OH.artboardHeight + 'px';
      canvasEl.style.minHeight = '';
      canvasEl.style.display  = 'block';
      canvasEl.style.flexDirection  = '';
      canvasEl.style.flexWrap       = '';
      canvasEl.style.justifyContent = '';
      canvasEl.style.alignItems     = '';
      canvasEl.style.gap            = '';
      canvasEl.style.padding        = '';
      canvasEl.style.gridTemplateColumns = '';
      canvasEl.style.gridTemplateRows    = '';
    }

    if (!OH.artboardEnabled) return;
    // Label above the artboard
    var lbl = document.createElement('div');
    lbl.id = 'oh-artboard-label';
    lbl.style.cssText =
      'position:absolute;top:-22px;left:0;font-size:10px;font-weight:600;' +
      'color:var(--accent,#7c5cfc);letter-spacing:0.5px;white-space:nowrap;pointer-events:none;';
    lbl.textContent = OH.artboardWidth + ' × ' + OH.artboardHeight;
    canvasEl.appendChild(lbl);
  }

  function updateBpBadge() {
    var bp = OH.getActiveBp ? OH.getActiveBp() : 'desktop';
    var badge = document.getElementById('oh-bp-badge');
    if (!badge) {
      badge = document.createElement('div');
      badge.id = 'oh-bp-badge';
      badge.style.cssText = 'position:absolute;top:8px;left:50%;transform:translateX(-50%);' +
        'background:var(--accent,#7c5cfc);color:#fff;font-size:10px;font-weight:700;padding:2px 10px;border-radius:20px;' +
        'letter-spacing:1px;pointer-events:none;z-index:100;opacity:0;transition:opacity 0.2s;';
      var wrapper = document.querySelector('.canvas-wrapper');
      if (wrapper) wrapper.appendChild(badge);
    }
    if (bp !== 'desktop') {
      badge.textContent = bp.toUpperCase();
      badge.style.opacity = '1';
    } else {
      badge.style.opacity = '0';
    }
  }

  /* ---- Update selection highlight ---- */
  function updateSelectionVisuals() {
    if (!canvasEl) return;
    const selId = OH.getSelectedId();
    const selIds = OH.getSelectedIds ? OH.getSelectedIds() : (selId ? [selId] : []);
    canvasEl.querySelectorAll('.canvas-component').forEach(function (el) {
      const id = el.getAttribute('data-id');
      el.classList.toggle('selected', id === selId);
      el.classList.toggle('multi-selected', selIds.indexOf(id) !== -1 && id !== selId);
    });
  }

  // Also update visuals on multi-selection changes
  OH.on('multiselection:changed', updateSelectionVisuals);

  /* ---- Status bar ---- */
  function updateStatus() {
    const statusEl = document.getElementById('toolbar-status');
    if (!statusEl) return;
    const total    = OH.getComponents().length;
    const topLevel = OH.getTopLevelComponents().length;
    statusEl.textContent =
      total + ' component' + (total !== 1 ? 's' : '') +
      ' (' + topLevel + ' top-level)';
  }

  OH.renderCanvas = renderAll;
})();
