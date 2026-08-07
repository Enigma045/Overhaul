/* ================================================================
   OverHall — Live Preview Panel
   Split view with iframe showing exported HTML rendered live.
   ================================================================ */
(function () {
  'use strict';
  const OH = (window.OH = window.OH || {});

  let _previewOpen = false;
  let _previewPane = null;
  let _previewFrame = null;
  let _refreshTimer = null;

  OH.initPreview = function () {
    // Add button to header
    var headerActions = document.querySelector('.header-actions');
    if (headerActions) {
      var btn = document.createElement('button');
      btn.className = 'btn btn-secondary btn-sm';
      btn.id = 'btn-toggle-preview';
      btn.title = 'Toggle Live Preview (Ctrl+P)';
      btn.innerHTML = '▶ Preview';
      btn.addEventListener('click', function () { OH.togglePreview(); });
      headerActions.insertBefore(btn, headerActions.firstChild);
    }

    // Build preview panel
    var pane = document.createElement('div');
    pane.id = 'preview-pane';
    pane.className = 'preview-pane';
    pane.style.display = 'none';
    pane.innerHTML =
      '<div class="preview-header">' +
        '<span class="preview-title">Live Preview</span>' +
        '<div class="preview-bp-btns">' +
          '<button class="preview-bp active" data-pw="100%">🖥️</button>' +
          '<button class="preview-bp" data-pw="768px">📱</button>' +
          '<button class="preview-bp" data-pw="375px">📲</button>' +
        '</div>' +
        '<div style="flex:1"></div>' +
        '<button class="btn btn-sm" id="btn-preview-refresh" title="Refresh">↻</button>' +
        '<button class="btn btn-sm btn-secondary" id="btn-preview-close">✕</button>' +
      '</div>' +
      '<div class="preview-body">' +
        '<div class="preview-spinner" id="preview-spinner">' +
          '<div class="spinner-ring"></div>' +
          '<span>Rendering…</span>' +
        '</div>' +
        '<iframe id="preview-iframe" class="preview-iframe" sandbox="allow-scripts allow-same-origin"></iframe>' +
      '</div>';

    var appEl = document.querySelector('.app');
    if (appEl) appEl.appendChild(pane);
    _previewPane = pane;
    _previewFrame = pane.querySelector('#preview-iframe');

    // Wire up controls
    document.addEventListener('click', function (e) {
      if (e.target.id === 'btn-preview-close') OH.togglePreview(false);
      if (e.target.id === 'btn-preview-refresh') refreshPreview();
      if (e.target.classList.contains('preview-bp')) {
        pane.querySelectorAll('.preview-bp').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        if (_previewFrame) _previewFrame.style.width = e.target.getAttribute('data-pw');
      }
    });

    // Auto-refresh on state change (debounced)
    OH.on('state:changed',       scheduleRefresh);
    OH.on('component:updated',   scheduleRefresh);
    OH.on('component:added',     scheduleRefresh);
    OH.on('component:removed',   scheduleRefresh);
    OH.on('component:moved',     scheduleRefresh);
    OH.on('component:resized',   scheduleRefresh);

    // Keyboard shortcut
    document.addEventListener('keydown', function (e) {
      var tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      if (e.ctrlKey && e.key === 'p') { e.preventDefault(); OH.togglePreview(); }
    });
  };

  OH.togglePreview = function (forceState) {
    _previewOpen = (forceState !== undefined) ? forceState : !_previewOpen;
    if (!_previewPane) return;
    _previewPane.style.display = _previewOpen ? 'flex' : 'none';

    var appEl = document.querySelector('.app');
    if (appEl) appEl.classList.toggle('preview-open', _previewOpen);

    var btn = document.getElementById('btn-toggle-preview');
    if (btn) btn.classList.toggle('active', _previewOpen);

    if (_previewOpen) refreshPreview();
  };

  function scheduleRefresh() {
    if (!_previewOpen) return;
    clearTimeout(_refreshTimer);
    _refreshTimer = setTimeout(refreshPreview, 800);
  }

  function refreshPreview() {
    if (!_previewFrame || !_previewOpen) return;
    var spinner = document.getElementById('preview-spinner');
    if (spinner) spinner.style.display = 'flex';

    // Use export engine to generate full HTML
    var html = OH.generateExportHTML ? OH.generateExportHTML(true) : '';
    if (!html) {
      // Fallback: simple render
      html = '<!DOCTYPE html><html><head><meta charset="UTF-8"><style>body{margin:0;background:#0d0d14;color:#eaeaf2;font-family:Inter,sans-serif;}</style></head><body>' +
             document.getElementById('canvas').innerHTML + '</body></html>';
    }

    _previewFrame.onload = function () {
      if (spinner) spinner.style.display = 'none';
    };
    var blob = new Blob([html], { type: 'text/html' });
    var url = URL.createObjectURL(blob);
    _previewFrame.src = url;
    setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
  }

  // Expose so export.js can call it
  OH.refreshPreview = refreshPreview;
})();
