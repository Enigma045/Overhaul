/* ================================================================
   OverHall — Canvas Nodes
   Handles DOM generation for components.
   ================================================================ */
(function () {
  'use strict';
  const OH = (window.OH = window.OH || {});

  OH.buildNode = function(comp, isTopLevel) {
    /* --- Outer wrapper (positioning shell) --- */
    const wrapper = document.createElement('div');
    wrapper.className  = 'canvas-component';
    wrapper.setAttribute('data-id',   comp.id);
    wrapper.setAttribute('data-type', comp.type);

    // Determine if parent uses flow layout (flex/grid) — if so, don't use absolute positioning
    const parentComp = comp.parentId ? OH.getComponent(comp.parentId) : null;
    const parentIsFlowLayout = parentComp && parentComp.layout &&
      (parentComp.layout.display === 'flex' || parentComp.layout.display === 'inline-flex' ||
       parentComp.layout.display === 'grid'  || parentComp.layout.display === 'inline-grid');

    // Root-level "Auto Layout" mode: the canvas itself behaves like a flex/grid
    // container, so top-level components arrange via flow (flex-direction,
    // gap, margins) instead of absolute x/y coordinates.
    const canvasLayout = OH.getCanvasLayout ? OH.getCanvasLayout() : { mode: 'absolute' };
    const rootIsFlow = isTopLevel && canvasLayout.mode === 'flow';

    // Whether this node should render as a flow item (relative, sized by
    // flex/grid rules) rather than an absolutely-positioned shell.
    const inFlowContext = rootIsFlow || (!isTopLevel && parentIsFlowLayout);

    // ---- Canvas-safe positioning ----
    // fixed/absolute/sticky/relative all get mapped to `absolute` inside the canvas
    // so they never escape the artboard. The real CSS value is only used in export.
    const cssPos = comp.cssPosition || 'static';

    if (!inFlowContext) {
      // Always absolute inside canvas — keeps everything within the artboard
      wrapper.style.position = 'absolute';

      // For fixed/absolute/sticky: honour top/right/bottom/left offsets
      // relative to the canvas artboard (treat canvas as the containing block).
      if (cssPos !== 'static' && cssPos !== 'relative') {
        const artW = OH.artboardWidth  || 1440;
        const artH = OH.artboardHeight || 900;
        const w = comp.size.width;
        const h = comp.size.height;

        // Parse a CSS offset value to pixels relative to artboard dimension
        function toCanvasPx(val, dimPx) {
          if (val === undefined || val === '' || val === null) return null;
          var s = String(val).trim();
          if (s === 'auto') return null;
          if (s.endsWith('%'))  return (parseFloat(s) / 100) * dimPx;
          if (s.endsWith('px')) return parseFloat(s);
          if (s.endsWith('vh')) return (parseFloat(s) / 100) * artH;
          if (s.endsWith('vw')) return (parseFloat(s) / 100) * artW;
          return parseFloat(s); // bare number
        }

        var top    = toCanvasPx(comp.cssTop,    artH);
        var right  = toCanvasPx(comp.cssRight,  artW);
        var bottom = toCanvasPx(comp.cssBottom, artH);
        var left   = toCanvasPx(comp.cssLeft,   artW);

        // Resolve: prefer top over bottom, left over right (CSS priority)
        var resolvedTop  = top    !== null ? top  : (bottom !== null ? artH - bottom - h : comp.position.y);
        var resolvedLeft = left   !== null ? left : (right  !== null ? artW - right  - w : comp.position.x);

        wrapper.style.top  = resolvedTop  + 'px';
        wrapper.style.left = resolvedLeft + 'px';
      } else {
        wrapper.style.left = comp.position.x + 'px';
        wrapper.style.top  = comp.position.y + 'px';
      }

    } else {
      // Flow child: let parent flex/grid (or root Auto Layout) handle positioning
      wrapper.style.position = (cssPos === 'absolute' || cssPos === 'fixed') ? 'absolute' : 'relative';
      if (wrapper.style.position === 'absolute') {
        // Escape hatch: item opts out of flow via explicit CSS position.
        // Anchor it using cssTop/cssLeft if set, else fall back to stored x/y.
        wrapper.style.top  = (comp.cssTop  && comp.cssTop  !== '') ? comp.cssTop  : comp.position.y + 'px';
        wrapper.style.left = (comp.cssLeft && comp.cssLeft !== '') ? comp.cssLeft : comp.position.x + 'px';
        if (comp.cssRight  && comp.cssRight  !== '') wrapper.style.right  = comp.cssRight;
        if (comp.cssBottom && comp.cssBottom !== '') wrapper.style.bottom = comp.cssBottom;
      }
      if (comp.flexGrow   !== undefined) wrapper.style.flexGrow   = comp.flexGrow;
      if (comp.flexShrink !== undefined) wrapper.style.flexShrink = comp.flexShrink;
      if (comp.flexBasis)  wrapper.style.flexBasis  = comp.flexBasis;
      if (comp.alignSelf)  wrapper.style.alignSelf  = comp.alignSelf;
      if (comp.order !== undefined && comp.order !== '') wrapper.style.order = comp.order;
    }

    // Z-index
    if (comp.cssZIndex !== undefined && comp.cssZIndex !== '') wrapper.style.zIndex = comp.cssZIndex;

    // Visual badge on the canvas so the designer knows which position type is active
    if (cssPos && cssPos !== 'static') {
      var posBadge = document.createElement('div');
      var badgeColors = { relative: '#22c55e', absolute: '#f97316', fixed: '#ef4444', sticky: '#0ea5e9' };
      posBadge.style.cssText =
        'position:absolute;top:-18px;right:0;font-size:9px;font-weight:700;padding:1px 5px;border-radius:3px;' +
        'pointer-events:none;letter-spacing:0.5px;z-index:1000;' +
        'background:' + (badgeColors[cssPos] || '#7c5cfc') + ';color:#fff;';
      posBadge.textContent = cssPos.toUpperCase();
      wrapper.appendChild(posBadge);
    }
    var wUnit = (comp.sizeUnit && comp.sizeUnit.width)  || 'px';
    var hUnit = (comp.sizeUnit && comp.sizeUnit.height) || 'px';

    wrapper.style.width    = wUnit === 'auto' ? 'auto' : comp.size.width  + wUnit;
    wrapper.style.height   = hUnit === 'auto' ? 'auto' : comp.size.height + hUnit;
    wrapper.style.overflow = 'visible'; // so resize handles & labels show outside bounds

    // Unit badge — shows when width or height uses a fluid unit (%, vw, vh, etc.)
    if (wUnit !== 'px' || hUnit !== 'px') {
      var unitBadge = document.createElement('div');
      var wLabel = wUnit !== 'px' ? comp.size.width + wUnit : comp.size.width + 'px';
      var hLabel = hUnit !== 'px' ? comp.size.height + hUnit : comp.size.height + 'px';
      unitBadge.textContent = wLabel + ' × ' + hLabel;
      unitBadge.style.cssText =
        'position:absolute;bottom:-18px;left:0;font-size:9px;font-weight:700;padding:1px 5px;' +
        'border-radius:3px;pointer-events:none;letter-spacing:0.5px;z-index:1000;' +
        'background:#0ea5e9;color:#fff;white-space:nowrap;';
      wrapper.appendChild(unitBadge);
    }

    // Hidden: show as faded on canvas (still visible for editing, just dimmed)
    if (comp.hidden) {
      wrapper.style.opacity = '0.25';
      wrapper.setAttribute('data-hidden', 'true');
    }
    // Locked: mark so drag/resize handlers can skip it
    if (comp.locked) {
      wrapper.setAttribute('data-locked', 'true');
      wrapper.style.outline = '1px dashed var(--accent, #7c5cfc)';
    }

    // Animation is applied to the inner div (the actual visual element),
    // NOT the outer wrapper, so keyframe properties like background-color
    // visually animate on the component itself.

    /* --- Inner styled div (the actual visual component) --- */
    const inner = document.createElement('div');
    inner.className = 'canvas-component-inner';
    inner.style.width    = '100%';
    inner.style.height   = '100%';
    inner.style.boxSizing = 'border-box';
    inner.style.position = 'relative'; // absolute positioning context for nested children
    inner.style.transition = 'all 0.2s ease';

    // Use breakpoint-merged styles when available
    var effectiveComp = comp;
    if (OH.getEffectiveStyles) {
      var effStyles = OH.getEffectiveStyles(comp.id);
      if (effStyles !== comp.styles) {
        effectiveComp = Object.assign({}, comp, { styles: effStyles });
      }
    }
    
    if (OH.applyVisualStyles) OH.applyVisualStyles(inner, effectiveComp);

    // ---- Margin lives on the OUTER wrapper, not the inner div ----
    // The inner div is always 100% x 100% of the wrapper, so margin set on it
    // has no visible effect. Margin needs to be on the wrapper so it actually
    // pushes flex/grid siblings apart (flow contexts) or shifts the box the
    // way real CSS margin would on an absolutely-positioned element — keeping
    // the canvas preview consistent with the exported output.
    var ms = effectiveComp.styles || {};
    var mt = ms.marginTop    || '0';
    var mr = ms.marginRight  || '0';
    var mb = ms.marginBottom || '0';
    var ml = ms.marginLeft   || '0';
    wrapper.style.margin = (mt === '0' && mr === '0' && mb === '0' && ml === '0')
      ? ''
      : (mt + 'px ' + mr + 'px ' + mb + 'px ' + ml + 'px');

    // ---- mix-blend-mode must live on the OUTER wrapper, not the inner div ----
    // mix-blend-mode blends with SIBLING elements in the same stacking context.
    // The inner div is inside the wrapper, so it can only blend with siblings
    // within the wrapper (nothing). The wrapper IS a direct sibling of other
    // canvas components on the artboard, so blend works correctly there.
    var sBlend = (effectiveComp.styles || {}).mixBlendMode;
    if (sBlend && sBlend !== '' && sBlend !== 'normal') {
      wrapper.style.mixBlendMode = sBlend;
      inner.style.mixBlendMode = ''; // clear from inner to avoid double-apply
    } else {
      wrapper.style.mixBlendMode = '';
    }
    
    if (comp.layout && comp.layout.display) {
      if (OH.applyLayout) OH.applyLayout(inner, comp.layout);
    }
    
    if (OH.applyAnimation) OH.applyAnimation(inner, comp); // animation on the visible inner element

    /* --- Interaction triggers preview listeners --- */
    if (OH.setupInteractionTriggers) {
      OH.setupInteractionTriggers(wrapper, inner, comp);
    }

    /* --- Content --- */
    // Helper: build a standard <input> with the correct type attributes
    function makeInput(type, comp) {
      const inp = document.createElement('input');
      inp.type = type;
      if (comp.placeholder) inp.placeholder = comp.placeholder;
      if (comp.content && type !== 'color') inp.value = comp.content;
      if (type === 'color' && comp.content) inp.value = comp.content;
      if (comp.inputMin  !== undefined) inp.min  = comp.inputMin;
      if (comp.inputMax  !== undefined) inp.max  = comp.inputMax;
      if (comp.inputStep !== undefined) inp.step = comp.inputStep;
      inp.style.cssText =
        'width:100%;height:100%;background:transparent;border:none;' +
        'color:inherit;font:inherit;padding:0;outline:none;pointer-events:none;box-sizing:border-box;';
      if (type === 'range') {
        inp.style.cursor = 'pointer';
        inp.style.accentColor = '#7c5cfc';
      }
      if (type === 'color') {
        inp.style.cssText =
          'width:100%;height:100%;border:none;background:transparent;' +
          'padding:2px;cursor:pointer;pointer-events:none;box-sizing:border-box;';
      }
      return inp;
    }

    if (comp.type === 'input') {
      inner.appendChild(makeInput('text', comp));
    } else if (comp.type === 'input-search') {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'position:relative;width:100%;height:100%;';
      const icon = document.createElement('span');
      icon.textContent = '🔍';
      icon.style.cssText = 'position:absolute;left:10px;top:50%;transform:translateY(-50%);font-size:14px;pointer-events:none;';
      const inp = makeInput('search', comp);
      inp.style.paddingLeft = '32px';
      wrap.appendChild(icon);
      wrap.appendChild(inp);
      inner.appendChild(wrap);
    } else if (comp.type === 'input-email') {
      inner.appendChild(makeInput('email', comp));
    } else if (comp.type === 'input-url') {
      inner.appendChild(makeInput('url', comp));
    } else if (comp.type === 'input-tel') {
      inner.appendChild(makeInput('tel', comp));
    } else if (comp.type === 'input-password') {
      inner.appendChild(makeInput('password', comp));
    } else if (comp.type === 'input-number') {
      inner.appendChild(makeInput('number', comp));
    } else if (comp.type === 'input-range') {
      const rangeWrap = document.createElement('div');
      rangeWrap.style.cssText = 'width:100%;height:100%;display:flex;align-items:center;';
      rangeWrap.appendChild(makeInput('range', comp));
      inner.appendChild(rangeWrap);
    } else if (comp.type === 'input-date') {
      inner.appendChild(makeInput('date', comp));
    } else if (comp.type === 'input-time') {
      inner.appendChild(makeInput('time', comp));
    } else if (comp.type === 'input-datetime-local') {
      inner.appendChild(makeInput('datetime-local', comp));
    } else if (comp.type === 'input-month') {
      inner.appendChild(makeInput('month', comp));
    } else if (comp.type === 'input-week') {
      inner.appendChild(makeInput('week', comp));
    } else if (comp.type === 'input-color') {
      inner.appendChild(makeInput('color', comp));
    } else if (comp.type === 'input-file') {
      const fileWrap = document.createElement('div');
      fileWrap.style.cssText = 'width:100%;height:100%;display:flex;align-items:center;gap:8px;pointer-events:none;';
      const fileIcon = document.createElement('span');
      fileIcon.textContent = '📁';
      const fileLbl = document.createElement('span');
      fileLbl.textContent = 'Choose file…';
      fileLbl.style.cssText = 'font:inherit;color:inherit;font-size:13px;';
      fileWrap.appendChild(fileIcon);
      fileWrap.appendChild(fileLbl);
      inner.appendChild(fileWrap);
    } else if (comp.type === 'datalist-input') {
      const dlId = 'dl-' + comp.id;
      const dlInp = document.createElement('input');
      dlInp.type = 'text';
      dlInp.placeholder = comp.placeholder || 'Type to search...';
      dlInp.setAttribute('list', dlId);
      dlInp.style.cssText =
        'width:100%;height:100%;background:transparent;border:none;' +
        'color:inherit;font:inherit;padding:0;outline:none;pointer-events:none;box-sizing:border-box;';
      const dl = document.createElement('datalist');
      dl.id = dlId;
      (comp.content || '').split(',').forEach(function (opt) {
        const o = document.createElement('option');
        o.value = opt.trim();
        dl.appendChild(o);
      });
      inner.appendChild(dlInp);
      inner.appendChild(dl);
    } else if (comp.type === 'input-hidden') {
      // In the editor, show a visible placeholder so user knows it's there
      const hdWrap = document.createElement('div');
      hdWrap.style.cssText = 'width:100%;height:100%;display:flex;align-items:center;gap:6px;pointer-events:none;opacity:0.6;';
      const hdIcon = document.createElement('span');
      hdIcon.textContent = '👻';
      const hdLbl = document.createElement('span');
      hdLbl.style.cssText = 'font-size:12px;font-family:monospace;color:inherit;';
      hdLbl.textContent = 'hidden: ' + (comp.inputName || 'hidden_field') + ' = "' + (comp.content || '') + '"';
      hdWrap.appendChild(hdIcon);
      hdWrap.appendChild(hdLbl);
      inner.appendChild(hdWrap);
    } else if (comp.type === 'submit-btn') {
      const btn = document.createElement('button');
      btn.type = 'submit';
      btn.textContent = comp.content || 'Submit';
      btn.style.cssText =
        'width:100%;height:100%;background:transparent;border:none;' +
        'color:inherit;font:inherit;cursor:pointer;pointer-events:none;';
      inner.appendChild(btn);
    } else if (comp.type === 'reset-btn') {
      const btn = document.createElement('button');
      btn.type = 'reset';
      btn.textContent = comp.content || 'Reset';
      btn.style.cssText =
        'width:100%;height:100%;background:transparent;border:none;' +
        'color:inherit;font:inherit;cursor:pointer;pointer-events:none;';
      inner.appendChild(btn);
    } else if (comp.type === 'textarea') {
      const tx = document.createElement('textarea');
      tx.placeholder = comp.placeholder || 'Enter text...';
      tx.value       = comp.content     || '';
      tx.style.cssText =
        'width:100%;height:100%;background:transparent;border:none;resize:none;' +
        'color:inherit;font:inherit;padding:8px;outline:none;pointer-events:none;box-sizing:border-box;';
      inner.appendChild(tx);
    } else if (comp.type === 'select') {
      const sel = document.createElement('select');
      sel.style.cssText =
        'width:100%;height:100%;background:transparent;border:none;' +
        'color:inherit;font:inherit;padding:0 8px;outline:none;pointer-events:none;box-sizing:border-box;appearance:none;';
      var selOpts = comp.selectOptions && comp.selectOptions.length > 0
        ? comp.selectOptions
        : (comp.content ? comp.content.split('\\n').filter(Boolean) : ['Option 1', 'Option 2', 'Option 3']);
      selOpts.forEach(function (optText) {
        var o = document.createElement('option');
        o.textContent = optText.trim();
        sel.appendChild(o);
      });
      inner.appendChild(sel);
    } else if (comp.type === 'checkbox') {
      const lbl = document.createElement('label');
      lbl.style.cssText = 'display:flex;align-items:center;gap:8px;width:100%;height:100%;color:inherit;font:inherit;pointer-events:none;box-sizing:border-box;padding:0 8px;';
      const chk = document.createElement('input');
      chk.type = 'checkbox';
      chk.style.pointerEvents = 'none';
      const span = document.createElement('span');
      span.textContent = comp.content || 'Checkbox';
      lbl.appendChild(chk);
      lbl.appendChild(span);
      inner.appendChild(lbl);
    } else if (comp.type === 'radio') {
      const lbl = document.createElement('label');
      lbl.style.cssText = 'display:flex;align-items:center;gap:8px;width:100%;height:100%;color:inherit;font:inherit;pointer-events:none;box-sizing:border-box;padding:0 8px;';
      const rad = document.createElement('input');
      rad.type = 'radio';
      rad.style.pointerEvents = 'none';
      const span = document.createElement('span');
      span.textContent = comp.content || 'Radio Button';
      lbl.appendChild(rad);
      lbl.appendChild(span);
      inner.appendChild(lbl);
    } else if (comp.type === 'progress-bar') {
      const pct = Math.min(100, Math.max(0, parseInt(comp.content) || 65));
      const track = document.createElement('div');
      track.style.cssText = 'width:100%;height:100%;background:rgba(255,255,255,0.1);border-radius:inherit;overflow:hidden;box-sizing:border-box;position:relative;';
      const fill = document.createElement('div');
      fill.style.cssText = 'height:100%;width:' + pct + '%;background:' +
        ((comp.styles && comp.styles.color) || '#7c5cfc') +
        ';border-radius:inherit;transition:width 0.4s ease;display:flex;align-items:center;justify-content:flex-end;padding-right:6px;box-sizing:border-box;';
      const label = document.createElement('span');
      label.style.cssText = 'font-size:10px;font-weight:700;color:#fff;pointer-events:none;';
      label.textContent = pct + '%';
      fill.appendChild(label);
      track.appendChild(fill);
      inner.appendChild(track);
    } else if (comp.type === 'spinner') {
      // Spinner is styled via border — just animate it
      inner.style.animation = 'oh-spinner-spin 0.8s linear infinite';
    } else if (comp.type === 'image') {
      // Real image element
      inner.style.padding = '0';
      inner.style.overflow = 'hidden';
      if (comp.imgSrc) {
        const img = document.createElement('img');
        img.src = comp.imgSrc;
        img.alt = comp.imgAlt || '';
        img.style.cssText = 'width:100%;height:100%;object-fit:' + (comp.imgObjectFit || 'cover') + ';display:block;pointer-events:none;border-radius:inherit;';
        inner.appendChild(img);
      } else {
        // Placeholder when no src set
        inner.style.cssText += ';display:flex;align-items:center;justify-content:center;flex-direction:column;gap:6px;';
        inner.style.background = '#1e1e2e';
        inner.style.border = '2px dashed #3a3a5a';
        const ph = document.createElement('div');
        ph.style.cssText = 'font-size:32px;pointer-events:none;';
        ph.textContent = '🖼️';
        const hint = document.createElement('div');
        hint.style.cssText = 'font-size:10px;color:#666;pointer-events:none;';
        hint.textContent = 'Set image URL in properties';
        inner.appendChild(ph);
        inner.appendChild(hint);
      }
    } else if (comp.type === 'table') {
      const tbl = document.createElement('table');
      tbl.style.cssText = 'width:100%;height:100%;border-collapse:collapse;color:inherit;font:inherit;';
      
      const rows = (comp.content || '').split('\n').filter(Boolean);
      var hasHeader = comp.tableHasHeader !== false;
      var startIndex = 0;
      var ts = comp.tableStyles || { padding: 12, borderType: 'horizontal', borderWidth: 1, borderColor: '#3a3a4a', headerBg: '#2a2a3a' };
      var paddingStr = ts.padding + 'px';
      var borderStr = ts.borderType !== 'none' ? (ts.borderWidth + 'px solid ' + ts.borderColor) : 'none';
      var bType = ts.borderType === 'bottom' ? 'horizontal' : (ts.borderType || 'horizontal');
      var borderCss = '';
      if (bType === 'all') borderCss = 'border:' + borderStr + ';';
      else if (bType === 'horizontal') borderCss = 'border-bottom:' + borderStr + ';';
      else if (bType === 'vertical') borderCss = 'border-right:' + borderStr + ';border-left:' + borderStr + ';';

      if (rows.length > 0) {
        if (hasHeader) {
          // First row is thead
          const thead = document.createElement('thead');
          const htr = document.createElement('tr');
          const headers = rows[0].split(',');
          headers.forEach(function (h) {
            const th = document.createElement('th');
            th.textContent = h.trim();
            th.style.cssText = 'padding:' + paddingStr + ';text-align:left;' + borderCss + 'font-weight:600;background:' + ts.headerBg + ';';
            htr.appendChild(th);
          });
          thead.appendChild(htr);
          tbl.appendChild(thead);
          startIndex = 1;
        }
        
        // Remaining rows in tbody
        if (rows.length > startIndex) {
          const tbody = document.createElement('tbody');
          for (let i = startIndex; i < rows.length; i++) {
            const btr = document.createElement('tr');
            const cells = rows[i].split(',');
            cells.forEach(function (c) {
              const td = document.createElement('td');
              td.textContent = c.trim();
              td.style.cssText = 'padding:' + paddingStr + ';text-align:left;' + borderCss;
              btr.appendChild(td);
            });
            tbody.appendChild(btr);
          }
          tbl.appendChild(tbody);
        }
      }
      inner.appendChild(tbl);
    } else if (comp.content) {
      const txt = document.createElement('span');
      txt.className = 'canvas-component-text';
      txt.style.pointerEvents = 'none';
      txt.textContent = comp.content;
      inner.appendChild(txt);
    }

    /* --- Nested children (rendered inside inner div) --- */
    if (comp.children && comp.children.length > 0) {
      comp.children.forEach(function (childId) {
        const child = OH.getComponent(childId);
        if (child) inner.appendChild(OH.buildNode(child, false));
      });
    }

    wrapper.appendChild(inner);

    /* --- Empty-container drop hint --- */
    if (comp.acceptsChildren && comp.children.length === 0) {
      const hint = document.createElement('div');
      hint.className = 'container-drop-hint';
      hint.textContent = '+ Drop components here';
      inner.appendChild(hint);
    }

    /* --- Type label (shown above on hover/select) --- */
    const label = document.createElement('div');
    label.className = 'component-type-label';
    label.textContent = (comp.icon ? comp.icon + ' ' : '') + (comp.label || comp.type);
    wrapper.appendChild(label);

    /* --- Resize handles — only on top-level components --- */
    if (isTopLevel) {
      ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'].forEach(function (dir) {
        const h = document.createElement('div');
        h.className = 'resize-handle ' + dir;
        h.setAttribute('data-dir', dir);
        wrapper.appendChild(h);
      });
    }

    /* --- Interaction listeners --- */
    if (OH.setupComponentEvents) {
      OH.setupComponentEvents(wrapper, comp);
    }

    return wrapper;
  };

})();
