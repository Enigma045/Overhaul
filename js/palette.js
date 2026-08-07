/* ================================================================
   OverHall — Component Palette
   Left sidebar with draggable component types + Presets section.
   ================================================================ */
(function () {
  'use strict';
  const OH = (window.OH = window.OH || {});

  const PALETTE_ITEMS = [
    /* ── Layout ── */
    { type: 'div',           icon: '⬜', label: 'Div' },
    { type: 'section',       icon: '📐', label: 'Section' },
    { type: 'navbar',        icon: '🧭', label: 'Navbar' },
    { type: 'sidebar',       icon: '🗂️', label: 'Sidebar' },
    { type: 'footer',        icon: '👣', label: 'Footer' },
    { type: 'hero',          icon: '⚡', label: 'Hero' },
    { type: 'card',          icon: '🃏', label: 'Card' },
    { type: 'form',          icon: '📋', label: 'Form' },
    { type: 'divider',       icon: '➖', label: 'Divider' },
    /* ── Content ── */
    { type: 'text',          icon: '📝', label: 'Text' },
    { type: 'heading',       icon: '🔤', label: 'Heading' },
    { type: 'image',         icon: '🖼️', label: 'Image' },
    { type: 'badge',         icon: '🏅', label: 'Badge' },
    { type: 'table',         icon: '📊', label: 'Table' },
    /* ── Buttons ── */
    { type: 'button',        icon: '🖱️', label: 'Button' },
    { type: 'submit-btn',    icon: '✅', label: 'Submit Button' },
    { type: 'reset-btn',     icon: '↩️', label: 'Reset Button' },
    /* ── Text Inputs ── */
    { type: 'input',         icon: '⌨️', label: 'Text Field' },
    { type: 'input-search',  icon: '🔍', label: 'Search Field' },
    { type: 'input-email',   icon: '📧', label: 'Email Field' },
    { type: 'input-url',     icon: '🔗', label: 'URL Field' },
    { type: 'input-tel',     icon: '📞', label: 'Phone Field' },
    { type: 'input-password',icon: '🔒', label: 'Password Field' },
    { type: 'textarea',      icon: '✍️', label: 'Textarea' },
    /* ── Numeric & Range ── */
    { type: 'input-number',  icon: '🔢', label: 'Number Field' },
    { type: 'input-range',   icon: '🎚️', label: 'Range Slider' },
    /* ── Date & Time ── */
    { type: 'input-date',           icon: '📅', label: 'Date Picker' },
    { type: 'input-time',           icon: '⏰', label: 'Time Picker' },
    { type: 'input-datetime-local', icon: '🗓️', label: 'Date & Time' },
    { type: 'input-month',          icon: '📆', label: 'Month Picker' },
    { type: 'input-week',           icon: '🗓️', label: 'Week Picker' },
    /* ── Pickers ── */
    { type: 'input-color',   icon: '🎨', label: 'Color Picker' },
    { type: 'input-file',    icon: '📁', label: 'File Upload' },
    /* ── Selection ── */
    { type: 'select',        icon: '▼',  label: 'Dropdown' },
    { type: 'datalist-input',icon: '💡', label: 'Autocomplete' },
    { type: 'checkbox',      icon: '☑️', label: 'Checkbox' },
    { type: 'radio',         icon: '🔘', label: 'Radio Button' },
    /* ── UI Chrome ── */
    { type: 'progress-bar',  icon: '⏳', label: 'Progress Bar' },
    { type: 'spinner',       icon: '🔄', label: 'Spinner' },
    /* ── Hidden ── */
    { type: 'input-hidden',  icon: '👻', label: 'Hidden Field' }
  ];

  OH.initPalette = function () {
    const grid = document.getElementById('palette-grid');
    const search = document.getElementById('palette-search');
    if (!grid) return;

    // ---- Render component items ----
    function render(filter) {
      grid.innerHTML = '';
      const q = (filter || '').toLowerCase();
      PALETTE_ITEMS.forEach(function (item) {
        if (q && item.label.toLowerCase().indexOf(q) === -1) return;

        const el = document.createElement('div');
        el.className = 'palette-item';
        el.setAttribute('draggable', 'true');
        el.setAttribute('data-type', item.type);
        el.innerHTML =
          '<div class="item-icon">' + item.icon + '</div>' +
          '<div class="item-label">' + item.label + '</div>';

        el.addEventListener('dragstart', function (e) {
          e.dataTransfer.setData('text/plain', item.type);
          e.dataTransfer.effectAllowed = 'copy';
          const ghost = document.createElement('div');
          ghost.className = 'drag-ghost';
          ghost.textContent = item.label;
          document.body.appendChild(ghost);
          e.dataTransfer.setDragImage(ghost, 40, 18);
          requestAnimationFrame(function () { setTimeout(function () { ghost.remove(); }, 0); });
        });

        el.addEventListener('dblclick', function () {
          const wrapper = document.querySelector('.canvas-wrapper');
          const canvas  = document.getElementById('canvas');
          if (!wrapper || !canvas) return;
          const zoom    = OH.canvasZoom || 1;
          const def     = OH.COMPONENT_TYPES[item.type];
          const cRect   = canvas.getBoundingClientRect();
          // Place at the visible center of the canvas panel.
          // Convert the wrapper's viewport-center into canvas content coordinates.
          const wRect   = wrapper.getBoundingClientRect();
          const vpCX    = wRect.left + wRect.width  / 2;
          const vpCY    = wRect.top  + wRect.height / 2;
          let x = (vpCX - cRect.left) / zoom - (def ? def.size.width  / 2 : 60);
          let y = (vpCY - cRect.top)  / zoom - (def ? def.size.height / 2 : 30);
          // Clamp to artboard
          const abW = OH.artboardWidth  || 1440;
          const abH = OH.artboardHeight || 900;
          x = Math.max(0, Math.min(x, abW - (def ? def.size.width  : 120)));
          y = Math.max(0, Math.min(y, abH - (def ? def.size.height : 60)));
          const comp = OH.addComponent(item.type, x, y);
          if (comp) { OH.selectComponent(comp.id); OH.toast(item.label + ' added', 'success'); }
        });

        grid.appendChild(el);
      });

      // Show presets section when no search filter
      if (!q) renderPresets();
    }

    // ---- Render Presets section ----
    function renderPresets() {
      var presets = OH.getPresets ? OH.getPresets() : [];
      if (!presets.length) return;

      var section = document.createElement('div');
      section.style.cssText = 'width:100%;padding:4px 0 2px;';

      var header = document.createElement('div');
      header.style.cssText = 'font-size:10px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:.06em;padding:6px 8px 4px;';
      header.textContent = '⭐ Presets';
      section.appendChild(header);

      presets.forEach(function(preset, idx) {
        var row = document.createElement('div');
        row.style.cssText = 'display:flex;align-items:center;gap:4px;padding:4px 8px;cursor:pointer;border-radius:4px;';
        row.onmouseover = function() { row.style.background = 'var(--bg-tertiary)'; };
        row.onmouseout  = function() { row.style.background = ''; };

        var nameSpan = document.createElement('span');
        nameSpan.style.cssText = 'flex:1;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';
        nameSpan.textContent = preset.name;

        var dropBtn = document.createElement('button');
        dropBtn.className = 'btn btn-sm';
        dropBtn.style.cssText = 'font-size:10px;padding:2px 6px;';
        dropBtn.textContent = 'Drop';
        dropBtn.title = 'Drop preset onto canvas';
        dropBtn.addEventListener('click', function(e) {
          e.stopPropagation();
          var wrapper = document.querySelector('.canvas-wrapper');
          var x = 60, y = 60;
          if (wrapper) { x = wrapper.scrollLeft + 60; y = wrapper.scrollTop + 60; }
          OH.dropPreset(idx, x, y);
          OH.toast('Preset "' + preset.name + '" dropped!', 'success');
        });

        var delBtn = document.createElement('button');
        delBtn.className = 'btn btn-sm';
        delBtn.style.cssText = 'font-size:10px;padding:2px 4px;color:var(--danger);background:none;border:none;';
        delBtn.textContent = '×';
        delBtn.title = 'Delete preset';
        delBtn.addEventListener('click', function(e) {
          e.stopPropagation();
          if (confirm('Delete preset "' + preset.name + '"?')) {
            OH.deletePreset(idx);
            OH.toast('Preset deleted', 'info');
            OH.emit('presets:changed');
          }
        });

        row.appendChild(nameSpan);
        row.appendChild(dropBtn);
        row.appendChild(delBtn);
        section.appendChild(row);
      });

      grid.appendChild(section);
    }

    render();

    if (search) {
      search.addEventListener('input', function () { render(search.value); });
    }

    // Re-render when presets change
    OH.on('presets:changed', function() { render(search ? search.value : ''); });
  };
})();
