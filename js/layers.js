/* ================================================================
   OverHall — Layers Panel
   Recursive tree view of all components with:
     • Collapse / expand for containers
     • Click to select
     • Depth-based indentation
     • Visual container badge
     • "Detach from parent" button for nested components
   ================================================================ */
(function () {
  'use strict';
  const OH = (window.OH = window.OH || {});

  let layersBody = null;

  OH.initLayers = function () {
    layersBody = document.getElementById('layers-body');
    if (!layersBody) return;
    OH.on('state:changed',    renderLayers);
    OH.on('selection:changed', updateSelection);
  };

  /* ---- Full render ---- */
  function renderLayers() {
    if (!layersBody) return;
    layersBody.innerHTML = '';

    const tree = document.createElement('div');
    tree.className = 'layer-tree';

    const top = OH.getTopLevelComponents();
    if (top.length === 0) {
      tree.innerHTML =
        '<div class="layer-empty">No components yet.<br>Drag one from the palette.</div>';
    } else {
      // Render top-level in reverse so "top of stack" is first in the list
      top.slice().reverse().forEach(function (comp) {
        tree.appendChild(makeNode(comp, 0));
      });
    }

    layersBody.appendChild(tree);
    updateSelection();
  }

  /* ---- Build one layer-item and its children ---- */
  function makeNode(comp, depth) {
    const wrapper = document.createElement('div');
    wrapper.className = 'layer-item-wrapper';

    const item = document.createElement('div');
    item.className = 'layer-item';
    item.setAttribute('data-layer-id', comp.id);

    /* --- Indent spacer based on depth --- */
    if (depth > 0) {
      const spacer = document.createElement('div');
      spacer.className = 'layer-indent-spacer';
      spacer.style.width = (depth * 14) + 'px';
      item.appendChild(spacer);
    }

    /* --- Collapse toggle --- */
    const toggle = document.createElement('div');
    toggle.className = 'layer-toggle';
    if (comp.acceptsChildren && comp.children && comp.children.length > 0) {
      toggle.textContent = '▶';
      toggle.title = 'Collapse / Expand';
    } else {
      toggle.classList.add('empty');
    }
    item.appendChild(toggle);

    /* --- Icon --- */
    const icon = document.createElement('div');
    icon.className   = 'layer-icon';
    icon.textContent = comp.icon || '⬛';
    item.appendChild(icon);

    /* --- Label (double-click to rename) --- */
    const labelEl = document.createElement('div');
    labelEl.className   = 'layer-label';
    labelEl.textContent = comp.label || comp.type;
    if (comp.hidden) labelEl.style.opacity = '0.4';
    labelEl.title = 'Double-click to rename';
    labelEl.addEventListener('dblclick', function (e) {
      e.stopPropagation();
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.value = comp.label || comp.type;
      inp.className = 'layer-rename-input';
      inp.style.cssText = 'font-size:12px;width:80px;padding:0 2px;background:var(--surface-2);color:var(--text-primary);border:1px solid var(--accent);border-radius:3px;';
      labelEl.replaceWith(inp);
      inp.focus(); inp.select();
      function commitRename() {
        var newName = inp.value.trim() || comp.label || comp.type;
        OH.renameComponent(comp.id, newName);
      }
      inp.addEventListener('blur', commitRename);
      inp.addEventListener('keydown', function(ev) {
        if (ev.key === 'Enter') inp.blur();
        if (ev.key === 'Escape') { inp.value = comp.label || comp.type; inp.blur(); }
      });
    });
    item.appendChild(labelEl);

    /* --- Container badge --- */
    if (comp.acceptsChildren) {
      const badge = document.createElement('div');
      badge.className   = 'layer-badge';
      badge.textContent = comp.children ? comp.children.length : 0;
      badge.title       = 'Children count';
      item.appendChild(badge);
    }

    /* --- Pseudo-element indicator badge --- */
    var hasBefore = comp.beforeStyles && Object.keys(comp.beforeStyles).length > 0;
    var hasAfter  = comp.afterStyles  && Object.keys(comp.afterStyles).length  > 0;
    if (hasBefore || hasAfter) {
      var pseudoBadge = document.createElement('div');
      pseudoBadge.className = 'layer-pseudo-badge';
      pseudoBadge.textContent = hasBefore && hasAfter ? '::B·A' : (hasBefore ? '::B' : '::A');
      pseudoBadge.title = 'Has ' +
        (hasBefore && hasAfter ? '::before and ::after' : (hasBefore ? '::before' : '::after')) +
        ' styles';
      pseudoBadge.style.cssText =
        'font-size:9px;font-weight:700;padding:1px 5px;border-radius:3px;' +
        'background:rgba(124,92,252,0.25);color:var(--accent,#7c5cfc);' +
        'letter-spacing:0.3px;white-space:nowrap;margin-right:2px;font-family:monospace;';
      item.appendChild(pseudoBadge);
    }

    /* --- Visibility toggle --- */
    const visBtn = document.createElement('button');
    visBtn.className = 'layer-vis-btn';
    visBtn.title = comp.hidden ? 'Show component' : 'Hide component';
    visBtn.textContent = comp.hidden ? '🙈' : '👁';
    visBtn.style.cssText = 'background:none;border:none;cursor:pointer;font-size:11px;padding:0 2px;opacity:' + (comp.hidden ? '0.5' : '0.8') + ';';
    visBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      OH.toggleHidden(comp.id);
    });
    item.appendChild(visBtn);

    /* --- Lock toggle --- */
    const lockBtn = document.createElement('button');
    lockBtn.className = 'layer-lock-btn';
    lockBtn.title = comp.locked ? 'Unlock component' : 'Lock component';
    lockBtn.textContent = comp.locked ? '🔒' : '🔓';
    lockBtn.style.cssText = 'background:none;border:none;cursor:pointer;font-size:11px;padding:0 2px;opacity:0.8;';
    lockBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      OH.toggleLocked(comp.id);
    });
    item.appendChild(lockBtn);

    /* --- Detach button (only for nested components) --- */
    if (comp.parentId) {
      const detach = document.createElement('button');
      detach.className   = 'layer-detach-btn';
      detach.title       = 'Detach from parent (move to canvas)';
      detach.textContent = '↑';
      detach.addEventListener('click', function (e) {
        e.stopPropagation();
        // Place it somewhere on canvas root at a default position
        OH.reparentComponent(comp.id, null);
        OH.moveComponent(comp.id, 80, 80);
        OH.commitTransform();
        OH.toast(comp.label + ' detached to canvas', 'info');
      });
      item.appendChild(detach);
    }

    /* --- Delete button --- */
    const delBtn = document.createElement('button');
    delBtn.className   = 'layer-delete-btn';
    delBtn.title       = 'Delete component';
    delBtn.textContent = '✕';
    delBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      OH.deleteComponent(comp.id);
      OH.toast('Deleted', 'info');
    });
    item.appendChild(delBtn);

    wrapper.appendChild(item);

    /* --- Click row → select --- */
    item.addEventListener('click', function (e) {
      e.stopPropagation();
      OH.selectComponent(comp.id);
      // Scroll canvas component into view
      const el = document.querySelector('[data-id="' + comp.id + '"]');
      if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });

    /* --- Children container --- */
    let childrenContainer = null;
    let expanded = true;

    if (comp.acceptsChildren && comp.children && comp.children.length > 0) {
      childrenContainer = document.createElement('div');
      childrenContainer.className = 'layer-children open';

      comp.children.slice().reverse().forEach(function (childId) {
        const child = OH.getComponent(childId);
        if (child) childrenContainer.appendChild(makeNode(child, depth + 1));
      });

      wrapper.appendChild(childrenContainer);

      /* Toggle open/close */
      toggle.classList.add('open');
      toggle.addEventListener('click', function (e) {
        e.stopPropagation();
        expanded = !expanded;
        childrenContainer.classList.toggle('open', expanded);
        toggle.classList.toggle('open', expanded);
      });
    }

    return wrapper;
  }

  /* ---- Highlight selected item ---- */
  function updateSelection() {
    if (!layersBody) return;
    const selId = OH.getSelectedId();

    layersBody.querySelectorAll('.layer-item').forEach(function (el) {
      const isSelected = el.getAttribute('data-layer-id') === selId;
      el.classList.toggle('selected', isSelected);

      if (isSelected) {
        // Expand all ancestor layer-children so the selected item is visible
        let parent = el.closest('.layer-children');
        while (parent) {
          parent.classList.add('open');
          // Find the toggle for this container
          const siblingItem = parent.previousElementSibling;
          if (siblingItem) {
            const tog = siblingItem.querySelector('.layer-toggle');
            if (tog) tog.classList.add('open');
          }
          const grandParentWrapper = parent.parentElement;
          parent = grandParentWrapper
            ? grandParentWrapper.closest('.layer-children')
            : null;
        }
        // Scroll into view in the layers panel
        el.scrollIntoView({ block: 'nearest' });
      }
    });
  }
})();
