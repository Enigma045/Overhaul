/* ================================================================
   OverHall — Canvas Layout Mode Toggle
   UI for switching the canvas root between:
     - "Absolute"   : legacy free x/y positioning (drag anywhere)
     - "Auto Layout": flex/grid container — top-level components
                      arrange via flex-direction, gap, margins, wrap.
   ================================================================ */
(function () {
  'use strict';
  const OH = (window.OH = window.OH || {});

  OH.initCanvasLayoutToggle = function () {
    var btn      = document.getElementById('btn-layout-mode');
    var panel    = document.getElementById('canvas-layout-panel');
    var icon     = document.getElementById('layout-mode-icon');
    var label    = document.getElementById('layout-mode-label');
    var seg      = document.getElementById('layout-mode-seg');
    var fields   = document.getElementById('layout-flow-fields');

    var fldDirection = document.getElementById('layout-flex-direction');
    var fldWrap      = document.getElementById('layout-flex-wrap');
    var fldJustify   = document.getElementById('layout-justify');
    var fldAlign     = document.getElementById('layout-align');
    var fldGap       = document.getElementById('layout-gap');
    var fldPadding   = document.getElementById('layout-padding');

    if (!btn || !panel) return;

    function refresh() {
      var cl = OH.getCanvasLayout();

      // Header button
      var isFlow = cl.mode === 'flow';
      icon.textContent  = isFlow ? '▤' : '⌖';
      label.textContent = isFlow ? 'Auto Layout' : 'Absolute';
      btn.classList.toggle('active', isFlow);

      // Segmented control
      seg.querySelectorAll('.seg-btn').forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-mode') === cl.mode);
      });

      // Flow fields visibility + values
      fields.style.display = isFlow ? '' : 'none';
      fldDirection.value = cl.flexDirection  || 'row';
      fldWrap.value      = cl.flexWrap       || 'nowrap';
      fldJustify.value   = cl.justifyContent || 'flex-start';
      fldAlign.value     = cl.alignItems     || 'stretch';
      fldGap.value       = cl.gap     !== undefined ? cl.gap     : '16';
      fldPadding.value   = cl.padding !== undefined ? cl.padding : '0';
    }

    // Toggle panel open/closed
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      panel.hidden = !panel.hidden;
      if (!panel.hidden) refresh();
    });

    document.addEventListener('click', function (e) {
      if (!panel.hidden && !panel.contains(e.target) && e.target !== btn && !btn.contains(e.target)) {
        panel.hidden = true;
      }
    });

    // Mode segmented control
    seg.addEventListener('click', function (e) {
      var b = e.target.closest('.seg-btn');
      if (!b) return;
      var mode = b.getAttribute('data-mode');
      OH.setCanvasLayoutMode(mode);
      refresh();
      OH.toast(mode === 'flow'
        ? 'Auto Layout on — drag items to reorder'
        : 'Absolute positioning restored', 'info');
    });

    // Flow field changes
    function bindField(el, key, parse) {
      el.addEventListener('change', function () {
        var v = parse ? parse(el.value) : el.value;
        var updates = {};
        updates[key] = v;
        OH.updateCanvasLayout(updates);
      });
    }
    bindField(fldDirection, 'flexDirection');
    bindField(fldWrap,      'flexWrap');
    bindField(fldJustify,   'justifyContent');
    bindField(fldAlign,     'alignItems');
    bindField(fldGap,       'gap',     function (v) { return String(Math.max(0, parseInt(v, 10) || 0)); });
    bindField(fldPadding,   'padding', function (v) { return String(Math.max(0, parseInt(v, 10) || 0)); });

    // Keep the button label in sync when pages switch or state changes externally
    OH.on('pages:changed', refresh);
    OH.on('canvaslayout:changed', refresh);

    refresh();
  };
})();
