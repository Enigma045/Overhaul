/* ================================================================
   OverHall — Live CSS Code Editor Pane
   Split pane with CodeMirror-style editor. Edit CSS → canvas updates,
   canvas changes → CSS updates.
   ================================================================ */
(function () {
  'use strict';
  const OH = (window.OH = window.OH || {});

  let _editorOpen = false;
  let _editorEl = null;
  let _cmEditor = null;
  let _suppressUpdate = false;
  let _currentCompId = null;

  OH.initCodeEditor = function () {
    // Insert toggle button in header actions
    var headerActions = document.querySelector('.header-actions');
    if (headerActions) {
      var btn = document.createElement('button');
      btn.className = 'btn btn-secondary btn-sm';
      btn.id = 'btn-toggle-code-editor';
      btn.title = 'Toggle Live CSS Editor (Ctrl+Shift+E)';
      btn.innerHTML = '&lt;/&gt; CSS';
      btn.addEventListener('click', OH.toggleCodeEditor);
      headerActions.insertBefore(btn, headerActions.firstChild);
    }

    // Build editor panel (hidden by default)
    var pane = document.createElement('div');
    pane.id = 'code-editor-pane';
    pane.className = 'code-editor-pane';
    pane.style.display = 'none';
    pane.innerHTML =
      '<div class="code-editor-header">' +
        '<span class="code-editor-title">Live CSS Editor</span>' +
        '<span class="code-editor-hint" id="code-editor-comp-label">— Select a component</span>' +
        '<div style="flex:1"></div>' +
        '<button class="btn btn-sm" id="btn-code-editor-apply">Apply</button>' +
        '<button class="btn btn-sm btn-secondary" id="btn-code-editor-close">✕</button>' +
      '</div>' +
      '<div class="code-editor-body">' +
        '<textarea id="code-editor-textarea" class="code-editor-textarea" spellcheck="false" ' +
          'placeholder="/* Select a component to edit its CSS */"></textarea>' +
      '</div>' +
      '<div class="code-editor-footer">' +
        '<span id="code-editor-status" class="code-editor-status">Ready</span>' +
        '<span class="code-editor-hint">Ctrl+S to apply • Changes sync live</span>' +
      '</div>';

    document.querySelector('.app') && document.querySelector('.app').appendChild(pane);
    _editorEl = pane;

    // Wire up close/apply
    document.addEventListener('click', function (e) {
      if (e.target.id === 'btn-code-editor-close') OH.toggleCodeEditor(false);
      if (e.target.id === 'btn-code-editor-apply') applyCSS();
    });

    // Listen for selection changes
    OH.on('selection:changed', function (comp) {
      _currentCompId = comp ? comp.id : null;
      if (_editorOpen) populateEditor(comp);
    });

    // Listen for canvas state changes → update editor (if not caused by editor itself)
    OH.on('component:updated', function () {
      if (_suppressUpdate) return;
      if (_editorOpen && _currentCompId) {
        var comp = OH.getComponent(_currentCompId);
        if (comp) populateEditor(comp);
      }
    });

    // Live apply on textarea input (debounced)
    var textarea = document.getElementById('code-editor-textarea');
    var debounceTimer = null;
    if (textarea) {
      textarea.addEventListener('input', function () {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(applyCSS, 600);
      });
      textarea.addEventListener('keydown', function (e) {
        // Ctrl+S to apply
        if (e.ctrlKey && e.key === 's') { e.preventDefault(); applyCSS(); }
        // Tab indent
        if (e.key === 'Tab') {
          e.preventDefault();
          var start = textarea.selectionStart, end = textarea.selectionEnd;
          textarea.value = textarea.value.substring(0, start) + '  ' + textarea.value.substring(end);
          textarea.selectionStart = textarea.selectionEnd = start + 2;
        }
      });
    }

    // Keyboard shortcut
    document.addEventListener('keydown', function (e) {
      if (e.ctrlKey && e.shiftKey && e.key === 'E') { e.preventDefault(); OH.toggleCodeEditor(); }
    });
  };

  OH.toggleCodeEditor = function (forceState) {
    _editorOpen = (forceState !== undefined) ? forceState : !_editorOpen;
    if (!_editorEl) return;
    _editorEl.style.display = _editorOpen ? 'flex' : 'none';

    // Resize canvas area
    var body = document.querySelector('.app-body');
    if (body) body.classList.toggle('code-editor-open', _editorOpen);

    var btn = document.getElementById('btn-toggle-code-editor');
    if (btn) btn.classList.toggle('active', _editorOpen);

    if (_editorOpen) {
      var comp = OH.getSelected ? OH.getSelected() : null;
      _currentCompId = comp ? comp.id : null;
      populateEditor(comp);
      var ta = document.getElementById('code-editor-textarea');
      if (ta) setTimeout(function () { ta.focus(); }, 50);
    }
  };

  function populateEditor(comp) {
    var ta = document.getElementById('code-editor-textarea');
    var label = document.getElementById('code-editor-comp-label');
    if (!ta) return;
    if (!comp) {
      ta.value = '/* Select a component to edit its CSS */';
      if (label) label.textContent = '— Select a component';
      return;
    }
    if (label) label.textContent = '— ' + (comp.icon || '') + ' ' + (comp.label || comp.type);
    var lines = OH.generateCSSLines ? OH.generateCSSLines(comp.styles || {}) : [];
    // Also add transitions if present
    if (comp.transitions && comp.transitions.length > 0) {
      var tStr = comp.transitions.map(function (t) {
        return t.property + ' ' + (t.duration || '0.3') + 's ' + (t.easing || 'ease') + ' ' + (t.delay || '0') + 's';
      }).join(', ');
      lines.push('  transition: ' + tStr + ';');
    }
    var css = '/* ' + (comp.label || comp.type) + ' */\n.' + comp.type + ' {\n' +
      lines.map(function(l){ return l.trimStart ? '  ' + l.trimStart() : l; }).join('\n') +
      '\n}';
    _suppressUpdate = true;
    ta.value = css;
    _suppressUpdate = false;
    setStatus('Synced');
  }

  function applyCSS() {
    if (!_currentCompId) return;
    var ta = document.getElementById('code-editor-textarea');
    if (!ta) return;
    var raw = ta.value;
    // Parse CSS properties from the text
    var parsed = parseCSSBlock(raw);
    if (!parsed) { setStatus('⚠ Parse error'); return; }
    _suppressUpdate = true;
    OH.updateComponentStyle(_currentCompId, parsed);
    _suppressUpdate = false;
    setStatus('✓ Applied');
    setTimeout(function () { setStatus('Ready'); }, 1500);
  }

  function parseCSSBlock(css) {
    // Extract content between { }
    var match = css.match(/\{([^}]*)\}/s);
    var block = match ? match[1] : css;
    var result = {};
    var propMap = {
      'background-color': 'backgroundColor',
      'background': 'backgroundColor',
      'color': 'color',
      'font-size': 'fontSize',
      'font-family': 'fontFamily',
      'font-weight': 'fontWeight',
      'text-align': 'textAlign',
      'opacity': 'opacity',
      'border-top-left-radius': 'borderTopLeftRadius',
      'border-top-right-radius': 'borderTopRightRadius',
      'border-bottom-right-radius': 'borderBottomRightRadius',
      'border-bottom-left-radius': 'borderBottomLeftRadius',
      'padding-top': 'paddingTop',
      'padding-right': 'paddingRight',
      'padding-bottom': 'paddingBottom',
      'padding-left': 'paddingLeft',
    };
    block.split(';').forEach(function (decl) {
      var parts = decl.split(':');
      if (parts.length < 2) return;
      var prop = parts[0].trim();
      var val = parts.slice(1).join(':').trim().replace(/!important/gi, '').trim();
      if (!prop || !val) return;
      var camel = propMap[prop];
      if (camel) result[camel] = val;
    });
    return Object.keys(result).length > 0 ? result : null;
  }

  function setStatus(msg) {
    var el = document.getElementById('code-editor-status');
    if (el) el.textContent = msg;
  }
})();
