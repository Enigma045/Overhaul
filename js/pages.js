/* ================================================================
   OverHall — Multi-Page / Artboard Support
   Multiple canvas tabs with shared presets.
   ================================================================ */
(function () {
  'use strict';
  const OH = (window.OH = window.OH || {});

  // Pages store: [{ id, name, components, scrollX, scrollY, canvasLayout }]
  let _pages = [{ id: 'page_1', name: 'Page 1', components: [], scrollX: 0, scrollY: 0, canvasLayout: defaultCanvasLayout() }];
  let _activePageId = 'page_1';

  /* ---- Canvas (root) layout config ----
     mode: 'absolute' (legacy free-positioning, top-level comps use x/y)
         | 'flow'     (root acts like a flex/grid container; children
                        arrange via flex-direction, gap, margins, etc.)
  */
  function defaultCanvasLayout() {
    return {
      mode: 'absolute',
      display: 'flex',
      flexDirection: 'column',
      flexWrap: 'wrap',
      justifyContent: 'flex-start',
      alignItems: 'stretch',
      gap: '16',
      padding: '0',
      gridTemplateColumns: '',
      gridTemplateRows: ''
    };
  }

  /** Always returns a valid canvasLayout object for the active page (creates default if missing) */
  OH.getCanvasLayout = function () {
    var page = OH.getActivePage();
    if (!page) return defaultCanvasLayout();
    if (!page.canvasLayout) page.canvasLayout = defaultCanvasLayout();
    return page.canvasLayout;
  };

  /** Switch between 'absolute' and 'flow' for the active page's root canvas */
  OH.setCanvasLayoutMode = function (mode) {
    var layout = OH.getCanvasLayout();
    if (layout.mode === mode) return;
    layout.mode = mode;
    OH.emit('canvaslayout:changed', layout);
    OH.emit('state:changed');
    OH.save();
  };

  /** Patch one or more canvas layout properties (flexDirection, gap, etc.) */
  OH.updateCanvasLayout = function (updates) {
    var layout = OH.getCanvasLayout();
    Object.assign(layout, updates);
    OH.emit('canvaslayout:changed', layout);
    OH.emit('state:changed');
    OH.save();
  };

  /* ---- Page CRUD ---- */
  OH.getPages = function () { return _pages.slice(); };
  OH.getActivePage = function () { return _pages.find(p => p.id === _activePageId) || _pages[0]; };
  OH.getActivePageId = function () { return _activePageId; };

  OH.addPage = function (name) {
    var id = 'page_' + Date.now();
    _pages.push({ id: id, name: name || ('Page ' + (_pages.length + 1)), components: [], scrollX: 0, scrollY: 0, canvasLayout: defaultCanvasLayout() });
    OH.emit('pages:changed', null);
    return id;
  };

  OH.deletePage = function (id) {
    if (_pages.length <= 1) { OH.toast('Cannot delete the last page', 'info'); return; }
    var idx = _pages.findIndex(p => p.id === id);
    if (idx === -1) return;
    _pages.splice(idx, 1);
    if (_activePageId === id) {
      _activePageId = _pages[Math.max(0, idx - 1)].id;
      OH._loadPageComponents(_activePageId);
    }
    OH.emit('pages:changed', null);
  };

  OH.renamePage = function (id, name) {
    var page = _pages.find(p => p.id === id);
    if (page) { page.name = name; OH.emit('pages:changed', null); }
  };

  OH.switchPage = function (id) {
    if (id === _activePageId) return;
    // Save current page components
    var cur = _pages.find(p => p.id === _activePageId);
    if (cur) {
      cur.components = JSON.parse(JSON.stringify(OH.getComponents()));
      var cw = document.querySelector('.canvas-wrapper');
      if (cw) { cur.scrollX = cw.scrollLeft; cur.scrollY = cw.scrollTop; }
    }
    _activePageId = id;
    OH._loadPageComponents(id);
    OH.emit('pages:changed', null);
  };

  OH._loadPageComponents = function (id) {
    var page = _pages.find(p => p.id === id);
    if (!page) return;
    OH.loadState(page.components || []);
    OH.deselectAll();
    OH.renderCanvas && OH.renderCanvas();
    var cw = document.querySelector('.canvas-wrapper');
    if (cw) { cw.scrollLeft = page.scrollX || 0; cw.scrollTop = page.scrollY || 0; }
  };

  /* ---- Persist pages in save/load ---- */
  var _origSave = OH.save;
  OH.save = function () {
    // Save current page
    var cur = _pages.find(p => p.id === _activePageId);
    if (cur) cur.components = JSON.parse(JSON.stringify(OH.getComponents()));
    var state = { pages: _pages, activePageId: _activePageId };
    localStorage.setItem('overhall_pages', JSON.stringify(state));
    if (_origSave) _origSave.call(OH); // also save current canvas to legacy key
  };

  var _origLoad = OH.load;
  OH.load = function () {
    try {
      var raw = localStorage.getItem('overhall_pages');
      if (raw) {
        var state = JSON.parse(raw);
        if (state.pages && state.pages.length) {
          _pages = state.pages;
          _pages.forEach(function(p) { if (!p.canvasLayout) p.canvasLayout = defaultCanvasLayout(); });
          _activePageId = state.activePageId || _pages[0].id;
          OH._loadPageComponents(_activePageId);
          OH.emit('pages:changed', null);
          return;
        }
      }
    } catch(e) {}
    // Fallback to legacy single-page load
    if (_origLoad) _origLoad.call(OH);
    var cur = _pages.find(p => p.id === _activePageId);
    if (cur) cur.components = JSON.parse(JSON.stringify(OH.getComponents()));
  };

  /* ---- Import full project (Fix 7) ---- */
  OH.importPages = function (data) {
    if (!data || !Array.isArray(data.pages) || data.pages.length === 0) return;
    _pages = JSON.parse(JSON.stringify(data.pages));
    // Ensure required fields on each page
    _pages.forEach(function(p) {
      if (!p.id) p.id = 'page_' + Date.now() + Math.random();
      if (!p.name) p.name = 'Page';
      if (!Array.isArray(p.components)) p.components = [];
      if (p.scrollX === undefined) p.scrollX = 0;
      if (p.scrollY === undefined) p.scrollY = 0;
      if (!p.canvasLayout) p.canvasLayout = defaultCanvasLayout();
    });
    _activePageId = data.activePageId && _pages.find(p => p.id === data.activePageId)
      ? data.activePageId
      : _pages[0].id;
    OH._loadPageComponents(_activePageId);
    OH.emit('pages:changed', null);
  };

  /* ---- UI: Page Tabs ---- */
  OH.initPages = function () {
    renderPageBar();
    OH.on('pages:changed', renderPageBar);
  };

  function renderPageBar() {
    var bar = document.getElementById('page-tabs-bar');
    if (!bar) return;
    bar.innerHTML = '';

    _pages.forEach(function (page) {
      var tab = document.createElement('div');
      tab.className = 'page-tab' + (page.id === _activePageId ? ' active' : '');
      tab.setAttribute('data-page-id', page.id);

      var nameSpan = document.createElement('span');
      nameSpan.className = 'page-tab-name';
      nameSpan.textContent = page.name;
      nameSpan.setAttribute('title', 'Double-click to rename');
      nameSpan.addEventListener('dblclick', function (e) {
        e.stopPropagation();
        startRename(page.id, nameSpan);
      });

      var closeBtn = document.createElement('button');
      closeBtn.className = 'page-tab-close';
      closeBtn.textContent = '×';
      closeBtn.title = 'Delete page';
      closeBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (confirm('Delete page "' + page.name + '"?')) OH.deletePage(page.id);
      });

      tab.appendChild(nameSpan);
      if (_pages.length > 1) tab.appendChild(closeBtn);
      tab.addEventListener('click', function () { OH.switchPage(page.id); });
      bar.appendChild(tab);
    });

    // Add page button
    var addBtn = document.createElement('button');
    addBtn.className = 'page-tab-add';
    addBtn.textContent = '+ Page';
    addBtn.title = 'Add new page';
    addBtn.addEventListener('click', function () {
      var id = OH.addPage();
      OH.switchPage(id);
    });
    bar.appendChild(addBtn);
  }

  function startRename(pageId, spanEl) {
    var page = _pages.find(p => p.id === pageId);
    if (!page) return;
    var inp = document.createElement('input');
    inp.type = 'text';
    inp.value = page.name;
    inp.className = 'page-tab-rename-input';
    spanEl.replaceWith(inp);
    inp.focus(); inp.select();
    function done() {
      var newName = inp.value.trim() || page.name;
      OH.renamePage(pageId, newName);
    }
    inp.addEventListener('blur', done);
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') inp.blur();
      if (e.key === 'Escape') { inp.value = page.name; inp.blur(); }
    });
  }
})();
