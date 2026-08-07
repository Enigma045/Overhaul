/* ================================================================
   OverHall — Toolbar & Context Menu
   Includes: undo/redo, delete, duplicate, zoom, breakpoints,
   presets, keyboard shortcuts, context menu (with wrap-in-div),
   multi-select support, and history indicator.
   ================================================================ */
(function () {
  'use strict';
  const OH = (window.OH = window.OH || {});

  OH.initToolbar = function () {

    /* ---- Toolbar Buttons ---- */
    bind('btn-undo', function () {
      if (OH.undo()) OH.toast('Undo', 'info');
    });
    bind('btn-redo', function () {
      if (OH.redo()) OH.toast('Redo', 'info');
    });
    bind('btn-delete', function () {
      var ids = OH.getSelectedIds ? OH.getSelectedIds() : (OH.getSelectedId() ? [OH.getSelectedId()] : []);
      if (!ids.length) { OH.toast('Select a component first', 'info'); return; }
      if (ids.length > 1 && OH.deleteSelected) {
        OH.deleteSelected();
        OH.toast('Deleted ' + ids.length + ' components', 'success');
      } else {
        OH.deleteComponent(ids[0]);
        OH.toast('Deleted', 'success');
      }
    });
    bind('btn-duplicate', function () {
      var sel = OH.getSelectedId();
      if (!sel) { OH.toast('Select a component first', 'info'); return; }
      var clone = OH.duplicateComponent(sel);
      if (clone) {
        OH.selectComponent(clone.id);
        OH.toast('Duplicated', 'success');
      }
    });
    bind('btn-group', function () {
      var ids = OH.getSelectedIds ? OH.getSelectedIds() : [];
      if (ids.length < 2) { OH.toast('Select 2+ components to group', 'info'); return; }
      if (OH.groupSelected) OH.groupSelected();
    });
    bind('btn-toggle-rulers', function () {
      var cw = document.querySelector('.canvas-wrapper');
      if (cw) {
        var on = cw.classList.toggle('show-rulers');
        OH.toast(on ? 'Rulers on' : 'Rulers off', 'info');
      }
    });
    bind('btn-export', function () {
      OH.openExportModal();
    });
    bind('btn-clear', function () {
      if (OH.getComponents().length === 0) return;
      if (confirm('Clear all components from the canvas?')) {
        OH.clearAll();
        OH.toast('Canvas cleared', 'info');
      }
    });
    bind('btn-save', function () {
      OH.save();
      OH.toast('Saved to browser', 'success');
    });

    /* ---- Grid & Drag Toggles ---- */
    const toggleGrid = document.getElementById('toggle-grid');
    if (toggleGrid) {
      toggleGrid.checked = OH.snapToGrid;
      const cw = document.querySelector('.canvas-wrapper');
      if (cw) cw.classList.toggle('canvas-grid', OH.snapToGrid);
      toggleGrid.addEventListener('change', function(e) {
        OH.snapToGrid = e.target.checked;
        if (cw) cw.classList.toggle('canvas-grid', OH.snapToGrid);
      });
    }

    const toggleDrag = document.getElementById('toggle-drag');
    if (toggleDrag) {
      toggleDrag.checked = OH.dragMode;
      toggleDrag.addEventListener('change', function(e) {
        OH.dragMode = e.target.checked;
      });
    }

    /* ---- JSON Import/Export ---- */
    bind('btn-export-json', function() {
      // Save current page components before export so they're up-to-date
      var curPage = OH.getPages ? OH.getPages().find(p => p.id === OH.getActivePageId()) : null;
      if (curPage) curPage.components = JSON.parse(JSON.stringify(OH.getComponents()));
      var exportData = OH.getPages
        ? { pages: OH.getPages(), activePageId: OH.getActivePageId() }
        : OH.getComponents();
      const data = JSON.stringify(exportData, null, 2);
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'overhall-project.json';
      document.body.appendChild(a); a.click();
      document.body.removeChild(a); URL.revokeObjectURL(url);
      OH.toast('Exported JSON (' + (OH.getPages ? OH.getPages().length : 1) + ' page(s))', 'success');
    });

    bind('btn-import-json', function() {
      document.getElementById('import-json-input').click();
    });

    const importInput = document.getElementById('import-json-input');
    if (importInput) {
      importInput.addEventListener('change', function(e) {
        const file = e.target.files[0]; if (!file) return;
        const reader = new FileReader();
        reader.onload = function(evt) {
          try {
            const data = JSON.parse(evt.target.result);
            // New multi-page format
            if (data && data.pages && Array.isArray(data.pages)) {
              if (OH.importPages) {
                OH.importPages(data);
              } else {
                // Fallback: load first page
                OH.loadState(data.pages[0].components || []);
              }
              OH.toast('Project Imported (' + data.pages.length + ' page(s))', 'success');
            } else if (Array.isArray(data)) {
              // Legacy single-page format
              OH.loadState(data);
              OH.toast('Project Imported', 'success');
            } else { OH.toast('Invalid project file', 'error'); }
          } catch (err) { OH.toast('Failed to parse JSON', 'error'); }
        };
        reader.readAsText(file);
        importInput.value = '';
      });
    }

    // Export modal copy buttons
    bind('btn-copy-html', function () { OH.copyToClipboard('export-html'); });
    bind('btn-copy-css', function () { OH.copyToClipboard('export-css'); });

    /* ---- Zoom Slider ---- */
    var zoomSlider = document.getElementById('zoom-slider');
    var zoomValue = document.getElementById('zoom-value');
    var canvasWrapper = document.querySelector('.canvas-wrapper');

    var _focusMode = false; // must be declared before applyZoom references it

    function applyZoom(pct) {
      // In focus mode, clamp so the artboard never overflows the wrapper
      var wrapper = document.querySelector('.canvas-wrapper');
      if (_focusMode && wrapper) {
        var abW = OH.artboardWidth  || 1440;
        var abH = OH.artboardHeight || 900;
        var maxPct = Math.floor(Math.min(wrapper.clientWidth / abW, wrapper.clientHeight / abH) * 100);
        pct = Math.min(pct, maxPct);
      }
      pct = Math.max(10, pct); // never go below 10%
      OH.canvasZoom = pct / 100;
      var canvas = document.getElementById('canvas');
      if (canvas) {
        var abW = OH.artboardWidth  || 1440;
        var abH = OH.artboardHeight || 900;
        canvas.style.transform = 'scale(' + OH.canvasZoom + ')';
        canvas.style.transformOrigin = 'top left';
        canvas.style.marginRight = ((abW * OH.canvasZoom) - abW) + 'px';
        canvas.style.marginBottom = ((abH * OH.canvasZoom) - abH) + 'px';
      }
      if (zoomValue) zoomValue.textContent = pct + '%';
      if (zoomSlider && parseInt(zoomSlider.value) !== pct) zoomSlider.value = pct;
    }

    if (zoomSlider) {
      zoomSlider.addEventListener('input', function() {
        applyZoom(parseInt(zoomSlider.value));
      });
    }

    /* ---- Artboard size inputs (Fix 8) ---- */
    var artboardWInput = document.getElementById('artboard-width');
    var artboardHInput = document.getElementById('artboard-height');
    function applyArtboard() {
      var w = parseInt(artboardWInput && artboardWInput.value) || 1440;
      var h = parseInt(artboardHInput && artboardHInput.value) || 900;
      if (OH.artboardWidth !== undefined) {
        OH.artboardWidth  = w;
        OH.artboardHeight = h;
        if (OH.renderCanvas) OH.renderCanvas();
        else OH.emit('state:changed');
      }
    }
    if (artboardWInput) artboardWInput.addEventListener('change', applyArtboard);
    if (artboardHInput) artboardHInput.addEventListener('change', applyArtboard);

    /* ---- Fill Width / Fill Height buttons ---- */
    var btnFillW = document.getElementById('btn-fill-width');
    var btnFillH = document.getElementById('btn-fill-height');

    // Measure the actual canvas panel — the working area the user sees.
    // This is the only correct source: panels are resizable so hardcoding
    // window.innerWidth minus assumed sidebar widths will always be wrong.
    function getCanvasPanelW() {
      var panel = document.querySelector('.canvas-panel');
      return panel ? panel.clientWidth : window.innerWidth;
    }
    function getCanvasPanelH() {
      var panel = document.querySelector('.canvas-panel');
      return panel ? panel.clientHeight : window.innerHeight;
    }

    if (btnFillW) {
      btnFillW.addEventListener('click', function () {
        var sw = window.screen.width || window.innerWidth;
        if (artboardWInput) artboardWInput.value = sw;
        if (OH.artboardWidth !== undefined) {
          OH.artboardWidth = sw;
          if (OH.renderCanvas) OH.renderCanvas();
        }
        zoomToFit();
        OH.toast('Artboard width → ' + sw + 'px', 'info');
      });
    }

    if (btnFillH) {
      btnFillH.addEventListener('click', function () {
        var sh = window.screen.height || window.innerHeight;
        if (artboardHInput) artboardHInput.value = sh;
        if (OH.artboardHeight !== undefined) {
          OH.artboardHeight = sh;
          if (OH.renderCanvas) OH.renderCanvas();
        }
        zoomToFit();
        OH.toast('Artboard height → ' + sh + 'px', 'info');
      });
    }

    /* ---- Zoom to Fit (Shift+1) ---- */
    function zoomToFit() {
      var wrapper = document.querySelector('.canvas-wrapper');
      var canvas  = document.getElementById('canvas');
      if (!wrapper || !canvas) return;
      // In focus mode the wrapper IS the artboard viewport — no padding to subtract
      var focusMode = wrapper.classList.contains('focus-mode');
      var pad = focusMode ? 0 : 60;
      var wW = wrapper.clientWidth  - pad * 2;
      var wH = wrapper.clientHeight - pad * 2;
      var abW = OH.artboardWidth  || 1440;
      var abH = OH.artboardHeight || 900;
      // In focus mode allow zooming above 100% (fills the panel)
      var scale = focusMode
        ? Math.min(wW / abW, wH / abH)
        : Math.min(wW / abW, wH / abH, 1);
      var pct = Math.round(scale * 100);
      if (zoomSlider) { zoomSlider.value = pct; }
      applyZoom(pct);
      if (!focusMode) {
        setTimeout(function() {
          var scrollX = (wrapper.scrollWidth  - wrapper.clientWidth)  / 2;
          var scrollY = (wrapper.scrollHeight - wrapper.clientHeight) / 2;
          wrapper.scrollLeft = Math.max(0, scrollX);
          wrapper.scrollTop  = Math.max(0, scrollY);
        }, 50);
      }
      OH.toast('Fit to view (' + pct + '%)', 'info');
    }



    function applyFocusMode(on) {
      _focusMode = on;
      var wrapper = document.querySelector('.canvas-wrapper');
      var canvas  = document.getElementById('canvas');
      var btn     = document.getElementById('btn-focus-mode');
      var rulerWrap = document.querySelector('.oh-ruler-wrap');
      if (!wrapper || !canvas) return;

      if (on) {
        wrapper.classList.add('focus-mode');
        if (btn) { btn.classList.add('active'); btn.title = 'Exit Focus Mode (Shift+F)'; }
        if (rulerWrap) rulerWrap.style.display = 'none';
        // Refit so artboard fills the panel exactly at current size
        zoomToFit();
        OH.toast('Focus Mode on — artboard fills canvas panel', 'info');
      } else {
        wrapper.classList.remove('focus-mode');
        if (btn) { btn.classList.remove('active'); btn.title = 'Focus Mode — fit artboard to panel (Shift+F)'; }
        if (rulerWrap && typeof OH.toggleRulers === 'function') {
           rulerWrap.style.display = ''; 
        }
        // Restore a sensible zoom
        zoomToFit();
        OH.toast('Focus Mode off', 'info');
      }
    }

    bind('btn-focus-mode', function() { applyFocusMode(!_focusMode); });

    document.addEventListener('keydown', function(e) {
      if (e.shiftKey && e.key === 'F') {
        var tag = (e.target.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea') return;
        e.preventDefault();
        applyFocusMode(!_focusMode);
      }
    });

    // In focus mode, re-fit whenever the window is resized
    window.addEventListener('resize', function() {
      if (_focusMode) zoomToFit();
    });

    // NOTE: focus-mode clamping is handled inside applyZoom directly (see above).
    // No reassignment needed — zoomToFit and the slider both call applyZoom() by name
    // and will pick up the focus-mode cap automatically.
    bind('btn-zoom-fit', zoomToFit);

    document.addEventListener('keydown', function(e) {
      if (e.shiftKey && e.key === '1') {
        var tag = (e.target.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea') return;
        e.preventDefault();
        zoomToFit();
      }
    });

    /* ---- Artboard Background ---- */
    var bgColorInput = document.getElementById('artboard-bg-color');
    var bgAdvancedInput = document.getElementById('artboard-bg-advanced');

    function updateArtboardBg(val, isColorInput) {
      OH.artboardBg = val;
      document.documentElement.style.setProperty('--artboard-bg', val);
      var canvas = document.getElementById('canvas');
      if (canvas) {
        canvas.style.background = val;
        // If the value is a valid color, sync the color picker.
        // Simple heuristic: if it starts with #, rgb, or hsl, try to set it.
        // We only do this if the change didn't come from the color input itself.
        if (!isColorInput && bgColorInput && (val.startsWith('#') || val.length < 25)) {
           try { bgColorInput.value = val; } catch(e) {}
        }
      }
      if (OH.refreshPreview) OH.refreshPreview();
    }

    if (bgColorInput) {
      if (OH.artboardBg) {
        if (OH.artboardBg.startsWith('#')) bgColorInput.value = OH.artboardBg;
      }
      bgColorInput.addEventListener('input', function() {
        if (bgAdvancedInput) bgAdvancedInput.value = bgColorInput.value;
        updateArtboardBg(bgColorInput.value, true);
      });
    }

    if (bgAdvancedInput) {
      if (OH.artboardBg) {
        bgAdvancedInput.value = OH.artboardBg;
      }
      bgAdvancedInput.addEventListener('input', function() {
        updateArtboardBg(bgAdvancedInput.value, false);
      });
    }

    /* ---- Coordinate display ---- */
    var coordsEl  = document.getElementById('canvas-coords');
    var canvasElCoords = document.getElementById('canvas');
    if (canvasElCoords && coordsEl) {
      canvasElCoords.addEventListener('mousemove', function(e) {
        var rect = canvasElCoords.getBoundingClientRect();
        var zoom = OH.canvasZoom || 1;
        var x = Math.round((e.clientX - rect.left) / zoom);
        var y = Math.round((e.clientY - rect.top)  / zoom);
        coordsEl.textContent = 'X: ' + x + '  Y: ' + y;
        coordsEl.style.opacity = '1';
      });
      canvasElCoords.addEventListener('mouseleave', function() {
        coordsEl.style.opacity = '0';
      });
    }

    /* ---- Alignment toolbar show/hide + actions ---- */
    var alignToolbar = document.getElementById('align-toolbar');

    function updateAlignToolbar() {
      if (!alignToolbar) return;
      var ids = OH.getSelectedIds ? OH.getSelectedIds() : [];
      alignToolbar.style.display = ids.length >= 2 ? 'flex' : 'none';
    }

    OH.on('selection:changed',      updateAlignToolbar);
    OH.on('multiselection:changed', updateAlignToolbar);
    OH.on('state:changed',          updateAlignToolbar);

    function alignComponents(mode) {
      var ids = OH.getSelectedIds ? OH.getSelectedIds() : [];
      if (ids.length < 2) return;
      var comps = ids.map(function(id) { return OH.getComponent(id); }).filter(Boolean);

      var minX   = Math.min.apply(null, comps.map(function(c){ return c.position.x; }));
      var minY   = Math.min.apply(null, comps.map(function(c){ return c.position.y; }));
      var maxR   = Math.max.apply(null, comps.map(function(c){ return c.position.x + c.size.width;  }));
      var maxB   = Math.max.apply(null, comps.map(function(c){ return c.position.y + c.size.height; }));
      var centerX = (minX + maxR) / 2;
      var centerY = (minY + maxB) / 2;

      comps.forEach(function(c) {
        var nx = c.position.x, ny = c.position.y;
        if      (mode === 'left')   nx = minX;
        else if (mode === 'right')  nx = maxR - c.size.width;
        else if (mode === 'cx')     nx = centerX - c.size.width  / 2;
        else if (mode === 'top')    ny = minY;
        else if (mode === 'bottom') ny = maxB - c.size.height;
        else if (mode === 'cy')     ny = centerY - c.size.height / 2;
        OH.moveComponent(c.id, nx, ny);
      });
      if (OH.commitTransform) OH.commitTransform();
      OH.toast('Aligned ' + mode, 'info');
    }

    bind('btn-align-left',   function(){ alignComponents('left');   });
    bind('btn-align-right',  function(){ alignComponents('right');  });
    bind('btn-align-cx',     function(){ alignComponents('cx');     });
    bind('btn-align-top',    function(){ alignComponents('top');    });
    bind('btn-align-bottom', function(){ alignComponents('bottom'); });
    bind('btn-align-cy',     function(){ alignComponents('cy');     });

    /* ---- Breakpoint Toggles ---- */
    var bpBtns = document.querySelectorAll('.toolbar-bp-btn');
    var canvasEl = document.getElementById('canvas');
    var BREAKPOINTS = { desktop: null, tablet: 768, mobile: 375 };

    function setBreakpoint(bp) {
      bpBtns.forEach(function(b) { b.classList.remove('active'); });
      var btn = document.getElementById('btn-bp-' + bp);
      if (btn) btn.classList.add('active');
      if (canvasEl) {
        var w = BREAKPOINTS[bp];
        if (w) {
          canvasEl.style.maxWidth = w + 'px';
          canvasEl.style.minWidth = w + 'px';
          canvasEl.style.margin = '0 auto';
          OH.toast(bp.charAt(0).toUpperCase() + bp.slice(1) + ' view (' + w + 'px)', 'info');
        } else {
          canvasEl.style.maxWidth = '';
          canvasEl.style.minWidth = '';
          canvasEl.style.margin = '';
          OH.toast('Desktop view', 'info');
        }
      }
      // Notify state — triggers re-render with bp-specific styles
      if (OH.setActiveBp) OH.setActiveBp(bp);
    }

    bind('btn-bp-desktop', function() { setBreakpoint('desktop'); });
    bind('btn-bp-tablet',  function() { setBreakpoint('tablet'); });
    bind('btn-bp-mobile',  function() { setBreakpoint('mobile'); });

    /* ---- Preset Modal ---- */
    bind('btn-save-preset', function() {
      var ids = OH.getSelectedIds ? OH.getSelectedIds() : [];
      if (!ids.length) { OH.toast('Select component(s) to save as preset', 'info'); return; }
      var modal = document.getElementById('preset-modal');
      if (modal) modal.classList.add('open');
      var input = document.getElementById('preset-name-input');
      if (input) { input.value = ''; setTimeout(function(){input.focus();}, 100); }
    });

    bind('preset-modal-close', function() {
      var modal = document.getElementById('preset-modal');
      if (modal) modal.classList.remove('open');
    });
    bind('preset-modal-cancel', function() {
      var modal = document.getElementById('preset-modal');
      if (modal) modal.classList.remove('open');
    });

    bind('btn-preset-save-confirm', function() {
      var input = document.getElementById('preset-name-input');
      var name = (input && input.value.trim()) || 'Unnamed Preset';
      if (OH.savePreset(name)) {
        OH.toast('Preset "' + name + '" saved!', 'success');
        OH.emit('presets:changed');
      } else {
        OH.toast('Select components first', 'info');
      }
      var modal = document.getElementById('preset-modal');
      if (modal) modal.classList.remove('open');
    });

    /* ---- Keyboard Shortcuts ---- */
    document.addEventListener('keydown', function (e) {
      var tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (e.key === 'Delete' || e.key === 'Backspace') {
        var ids = OH.getSelectedIds ? OH.getSelectedIds() : (OH.getSelectedId() ? [OH.getSelectedId()] : []);
        if (ids.length > 0) {
          e.preventDefault();
          if (ids.length > 1 && OH.deleteSelected) {
            OH.deleteSelected();
            OH.toast('Deleted ' + ids.length + ' components', 'success');
          } else {
            OH.deleteComponent(ids[0]);
            OH.toast('Deleted', 'success');
          }
        }
      }

      if (e.ctrlKey && e.key === 'z' && !e.shiftKey) { e.preventDefault(); OH.undo(); }
      if ((e.ctrlKey && e.shiftKey && e.key === 'Z') || (e.ctrlKey && e.key === 'y')) { e.preventDefault(); OH.redo(); }
      if (e.ctrlKey && e.key === 'c' && !e.shiftKey) {
        e.preventDefault();
        if (OH.copySelected) OH.copySelected();
      }
      if (e.ctrlKey && e.key === 'v' && !e.shiftKey) {
        e.preventDefault();
        if (OH.pasteFromClipboard) OH.pasteFromClipboard();
      }
      if (e.ctrlKey && e.key === 'd') {
        e.preventDefault();
        var sel2 = OH.getSelectedId();
        if (sel2) { var clone = OH.duplicateComponent(sel2); if (clone) OH.selectComponent(clone.id); }
      }
      if (e.ctrlKey && e.key === 'e') { e.preventDefault(); OH.openExportModal(); }
      if (e.ctrlKey && e.key === 'g') {
        e.preventDefault();
        if (e.shiftKey) {
          // Ctrl+Shift+G = Ungroup
          var uId = OH.getSelectedId();
          if (uId && OH.ungroupFrame) OH.ungroupFrame(uId);
        } else {
          // Ctrl+G = Group selected
          if (OH.groupSelected) OH.groupSelected();
        }
      }
      if (e.key === 'Escape') { OH.deselectAll(); }

      // Arrow nudge
      var sel3 = OH.getSelectedId();
      if (sel3 && ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].indexOf(e.key) !== -1) {
        e.preventDefault();
        var comp = OH.getComponent(sel3);
        if (!comp) return;
        var step = e.shiftKey ? 10 : 1;
        var dx = 0, dy = 0;
        if (e.key === 'ArrowUp') dy = -step;
        if (e.key === 'ArrowDown') dy = step;
        if (e.key === 'ArrowLeft') dx = -step;
        if (e.key === 'ArrowRight') dx = step;
        OH.moveComponent(sel3, comp.position.x + dx, comp.position.y + dy);
        OH.commitTransform();
      }

      // Zoom keyboard: Ctrl+= / Ctrl+-
      if (e.ctrlKey && (e.key === '=' || e.key === '+')) {
        e.preventDefault();
        if (zoomSlider) { zoomSlider.value = Math.min(200, parseInt(zoomSlider.value) + 10); applyZoom(parseInt(zoomSlider.value)); }
      }
      if (e.ctrlKey && e.key === '-') {
        e.preventDefault();
        if (zoomSlider) { zoomSlider.value = Math.max(25, parseInt(zoomSlider.value) - 10); applyZoom(parseInt(zoomSlider.value)); }
      }
    });

    /* ---- Context Menu ---- */
    var ctxMenu = document.getElementById('context-menu');
    var ctxTargetId = null;

    OH.on('context:open', function (data) {
      if (!ctxMenu) return;
      ctxTargetId = data.id;
      ctxMenu.style.left = data.x + 'px';
      ctxMenu.style.top = data.y + 'px';
      ctxMenu.classList.add('open');
    });

    document.addEventListener('click', function () {
      if (ctxMenu) ctxMenu.classList.remove('open');
    });

    bindCtx('ctx-copy', function () {
      if (ctxTargetId) { OH.selectComponent(ctxTargetId); if (OH.copySelected) OH.copySelected(); }
    });
    bindCtx('ctx-paste', function () { if (OH.pasteFromClipboard) OH.pasteFromClipboard(); });
    bindCtx('ctx-duplicate', function () {
      if (!ctxTargetId) return;
      var clone = OH.duplicateComponent(ctxTargetId);
      if (clone) OH.selectComponent(clone.id);
    });
    bindCtx('ctx-wrap-div', function () {
      if (ctxTargetId && OH.wrapInDiv) OH.wrapInDiv(ctxTargetId);
    });
    bindCtx('ctx-group',   function () { if (OH.groupSelected) OH.groupSelected(); });
    bindCtx('ctx-ungroup', function () { if (ctxTargetId && OH.ungroupFrame) OH.ungroupFrame(ctxTargetId); });
    bindCtx('ctx-front',    function () { if (ctxTargetId) OH.bringToFront(ctxTargetId); });
    bindCtx('ctx-forward',  function () { if (ctxTargetId && OH.bringForward) OH.bringForward(ctxTargetId); });
    bindCtx('ctx-backward', function () { if (ctxTargetId && OH.sendBackward) OH.sendBackward(ctxTargetId); });
    bindCtx('ctx-back',     function () { if (ctxTargetId) OH.sendToBack(ctxTargetId); });
    bindCtx('ctx-delete', function () { if (ctxTargetId) OH.deleteComponent(ctxTargetId); });

    /* ---- History indicator & undo/redo state ---- */
    OH.on('state:changed', updateToolbarState);
    updateToolbarState();
  };

  function updateToolbarState() {
    var undoBtn = document.getElementById('btn-undo');
    var redoBtn = document.getElementById('btn-redo');
    var badge = document.getElementById('toolbar-history-badge');
    if (undoBtn) undoBtn.disabled = !OH.canUndo();
    if (redoBtn) redoBtn.disabled = !OH.canRedo();
    if (badge && OH.getHistoryInfo) {
      var info = OH.getHistoryInfo();
      badge.textContent = info.current + '/' + info.total;
    }
  }

  function bind(id, fn) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('click', fn);
  }

  function bindCtx(id, fn) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('click', function (e) {
      e.stopPropagation(); fn();
      var ctxMenu = document.getElementById('context-menu');
      if (ctxMenu) ctxMenu.classList.remove('open');
    });
  }
})();
