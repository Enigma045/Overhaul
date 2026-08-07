/* ================================================================
   OverHall — State Management
   Central state store with event emitter, history, and persistence.
   Now supports nested components via parentId and children arrays.
   ================================================================ */
(function () {
  'use strict';

  const OH = (window.OH = window.OH || {});

  /* ---- Event Emitter ---- */
  const _listeners = {};

  OH.on = function (event, cb) {
    if (!_listeners[event]) _listeners[event] = [];
    _listeners[event].push(cb);
  };

  OH.off = function (event, cb) {
    if (!_listeners[event]) return;
    _listeners[event] = _listeners[event].filter(fn => fn !== cb);
  };

  OH.emit = function (event, data) {
    if (!_listeners[event]) return;
    _listeners[event].forEach(fn => fn(data));
  };

  /* ---- ID Generator ---- */
  let _idCounter = 0;
  function uid() {
    return 'c' + (++_idCounter) + '_' + Date.now().toString(36);
  }

  /* ---- Default component templates ---- */

  /* ---- Component defaults (loaded from components-defaults.js) ---- */
  const DEFAULTS = window.OH_DEFAULTS;
  OH.COMPONENT_TYPES = DEFAULTS;

  /* ---- State ---- */
  let components = [];
  let selectedId = null;
  let selectedIds = [];  // multi-select
  let history = [];
  let historyIdx = -1;
  const MAX_HISTORY = 100;        // cap at 100 entries
  const MAX_HISTORY_BYTES = 5e6;  // ~5 MB total history size guard
  let _clipboard = null;       // Fix 2: copy/paste clipboard
  let _historyDebounceTimer = null; // Fix 6: debounce rapid history pushes
  
  OH.snapToGrid = true;
  OH.gridSize = 10;
  OH.dragMode = true;
  OH.canvasZoom = 1.0;

  /* ---- Presets ---- */
  const PRESETS_KEY = 'overhall_presets_v1';
  let _presets = [];
  try {
    const raw = localStorage.getItem(PRESETS_KEY);
    if (raw) _presets = JSON.parse(raw);
  } catch(e) { _presets = []; }

  OH.getPresets = function() { return _presets; };

  OH.savePreset = function(name) {
    var sel = selectedIds.length > 0 ? selectedIds : (selectedId ? [selectedId] : []);
    if (!sel.length) return false;
    var comps = sel.map(id => deepClone(OH.getComponent(id))).filter(Boolean);
    if (!comps.length) return false;
    _presets.push({ name: name, components: comps, created: Date.now() });
    try { localStorage.setItem(PRESETS_KEY, JSON.stringify(_presets)); } catch(e) {}
    return true;
  };

  OH.deletePreset = function(idx) {
    _presets.splice(idx, 1);
    try { localStorage.setItem(PRESETS_KEY, JSON.stringify(_presets)); } catch(e) {}
  };

  OH.dropPreset = function(idx, x, y) {
    var preset = _presets[idx];
    if (!preset) return;
    pushHistory();
    // Find bounding box offset
    var minX = Infinity, minY = Infinity;
    preset.components.forEach(function(c) {
      if (c.position.x < minX) minX = c.position.x;
      if (c.position.y < minY) minY = c.position.y;
    });
    var offsetX = (x || 40) - minX;
    var offsetY = (y || 40) - minY;
    preset.components.forEach(function(c) {
      var clone = deepClone(c);
      clone.id = uid();
      clone.position = { x: c.position.x + offsetX, y: c.position.y + offsetY };
      clone.parentId = null;
      clone.children = [];
      components.push(clone);
    });
    OH.emit('state:changed');
    OH.save();
  };

  /* ---- History length ---- */
  OH.getHistoryInfo = function() {
    return { current: historyIdx + 1, total: history.length };
  };

  /* ---- Helpers ---- */
  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function pushHistory() {
    history = history.slice(0, historyIdx + 1);
    history.push(deepClone(components));
    // Enforce entry cap — shift() removes oldest entry; historyIdx stays valid
    // because the new entry is always at the end and we just set idx to length-1.
    // However if we trim from the front while idx is already at the end, we must
    // not decrement — the new snapshot is at position length-1 after trim.
    while (history.length > MAX_HISTORY) {
      history.shift();
    }
    // Enforce byte-size cap — drop oldest entries until under limit
    while (history.length > 1) {
      var approxBytes = 0;
      for (var _hi = 0; _hi < history.length; _hi++) {
        approxBytes += JSON.stringify(history[_hi]).length;
      }
      if (approxBytes <= MAX_HISTORY_BYTES) break;
      history.shift();
    }
    historyIdx = history.length - 1;
  }

  // Debounced version: batches rapid changes (e.g. slider drags) into one history entry
  function pushHistoryDebounced() {
    if (_historyDebounceTimer) clearTimeout(_historyDebounceTimer);
    _historyDebounceTimer = setTimeout(function() {
      _historyDebounceTimer = null;
      pushHistory();
    }, 300);
  }

  /* ---- Public API ---- */

  OH.getComponents = function () {
    return components;
  };

  OH.getComponent = function (id) {
    return components.find(c => c.id === id) || null;
  };

  OH.getSelectedId = function () {
    return selectedId;
  };

  OH.getSelected = function () {
    return selectedId ? OH.getComponent(selectedId) : null;
  };

  /** Recursively find a component by id */
  OH.findComponent = function(id) {
    return components.find(c => c.id === id) || null; // since our list is still flat in array!
    // Wait, the state structure: is `components` a flat array where each has `parentId`, or is it a true nested tree array?
    // A flat array with `parentId` and `children: []` is MUCH easier to manage.
    // We will keep `components` as a flat array.
  };

  /** Gets only top-level components (where parentId === null) */
  OH.getTopLevelComponents = function() {
    return components.filter(c => c.parentId === null);
  };

  /** Gets children of a component */
  OH.getChildren = function(parentId) {
    return components.filter(c => c.parentId === parentId);
  };

  /**
   * Create a new component.
   */
  OH.addComponent = function (type, x, y, parentId = null) {
    const def = DEFAULTS[type];
    if (!def) return null;

    const comp = {
      id: uid(),
      type: type,
      tag: def.tag,
      label: def.label,
      icon: def.icon,
      content: def.content,
      placeholder: def.placeholder || '',
      acceptsChildren: def.acceptsChildren,
      parentId: parentId,
      children: [], // list of child ids for ordering
      // Position is absolute on canvas, or undefined if nested
      position: { x: Math.round(x), y: Math.round(y) },
      size: { ...def.size },
      styles: {
        ...deepClone(def.styles),
        transformX: '0',
        transformY: '0',
        transformRotate: '0',
        transformScale: '1'
      },
      hoverStyles: {},
      beforeStyles: {},
      afterStyles: {},
      animation: {
        type: 'none', duration: '1', delay: '0', iterationCount: '1', timingFunction: 'ease'
      },
      animations: [],
      layout: {
        display: def.styles.display || 'block',
        flexDirection: def.styles.flexDirection || 'row',
        justifyContent: def.styles.justifyContent || 'flex-start',
        alignItems: def.styles.alignItems || 'stretch',
        gap: def.styles.gap || '0',
        overflow: 'visible',
        flexWrap: 'wrap',
        gridTemplateColumns: '',
        gridTemplateRows: ''
      },
      // Flex/grid child properties (used when parent is a flex/grid container)
      flexGrow: 0,
      flexShrink: 1,
      flexBasis: 'auto',
      alignSelf: 'auto',
      order: '',
      // Size units for width/height — 'px' | '%' | 'vw' | 'vh' | 'em' | 'rem' | 'auto'
      sizeUnit: { width: 'px', height: 'px' }
    };

    pushHistory();
    components.push(comp);

    if (parentId) {
      const parent = OH.getComponent(parentId);
      if (parent) parent.children.push(comp.id);
    }

    OH.emit('component:added', comp);
    OH.emit('state:changed');
    OH.save();
    return comp;
  };

  OH.updateComponent = function (id, updates, debounce) {
    const comp = OH.getComponent(id);
    if (!comp) return;

    if (debounce) pushHistoryDebounced(); else pushHistory();

    for (const key of Object.keys(updates)) {
      if (typeof updates[key] === 'object' && updates[key] !== null && !Array.isArray(updates[key])) {
        comp[key] = { ...comp[key], ...updates[key] };
      } else {
        comp[key] = updates[key];
      }
    }

    OH.emit('component:updated', comp);
    OH.emit('state:changed');
    OH.save();
  };

  /* ---- Responsive Breakpoints ---- */
  // Active breakpoint: 'desktop' | 'tablet' | 'mobile'
  var _activeBp = 'desktop';
  OH.getActiveBp = function() { return _activeBp; };
  OH.setActiveBp = function(bp) {
    _activeBp = bp;
    OH.emit('breakpoint:changed', bp);
    // Note: canvas listens to breakpoint:changed directly; properties panel also does.
    // We do NOT emit state:changed here to avoid a redundant double-render.
  };

  // Get the merged styles for a component at the current breakpoint
  OH.getEffectiveStyles = function(id) {
    var comp = OH.getComponent(id);
    if (!comp) return {};
    var base = Object.assign({}, comp.styles || {});
    if (_activeBp !== 'desktop' && comp.bpStyles && comp.bpStyles[_activeBp]) {
      Object.assign(base, comp.bpStyles[_activeBp]);
    }
    return base;
  };

  OH.updateComponentStyle = function (id, styleUpdates, debounce) {
    const comp = OH.getComponent(id);
    if (!comp) return;
    if (debounce) pushHistoryDebounced(); else pushHistory();
    if (_activeBp === 'desktop') {
      Object.assign(comp.styles, styleUpdates);
    } else {
      // Store overrides in bpStyles[bp]
      if (!comp.bpStyles) comp.bpStyles = {};
      if (!comp.bpStyles[_activeBp]) comp.bpStyles[_activeBp] = {};
      Object.assign(comp.bpStyles[_activeBp], styleUpdates);
    }
    OH.emit('component:updated', comp);
    OH.emit('state:changed');
    OH.save();
  };

  OH.clearBpOverrides = function(id, bp) {
    var comp = OH.getComponent(id);
    if (!comp || !comp.bpStyles) return;
    delete comp.bpStyles[bp || _activeBp];
    OH.emit('component:updated', comp);
    OH.emit('state:changed');
    OH.save();
    OH.toast('Cleared ' + (bp || _activeBp) + ' overrides', 'info');
  };

  OH.updateComponentHoverStyle = function (id, styleUpdates) {
    const comp = OH.getComponent(id);
    if (!comp) return;
    pushHistory();
    if (!comp.hoverStyles) comp.hoverStyles = {};
    Object.assign(comp.hoverStyles, styleUpdates);
    OH.emit('component:updated', comp);
    OH.emit('state:changed');
    OH.save();
  };

  // pseudo: '::before' or '::after'
  OH.updateComponentPseudoStyle = function (id, pseudo, styleUpdates) {
    const comp = OH.getComponent(id);
    if (!comp) return;
    pushHistory();
    var key = pseudo === '::before' ? 'beforeStyles' : 'afterStyles';
    if (!comp[key]) comp[key] = {};
    Object.assign(comp[key], styleUpdates);
    OH.emit('component:updated', comp);
    OH.emit('state:changed');
    OH.save();
  };

  // Clear all styles for a pseudo-element (::before or ::after)
  OH.clearPseudoStyles = function (id, pseudo) {
    const comp = OH.getComponent(id);
    if (!comp) return;
    pushHistory();
    var key = pseudo === '::before' ? 'beforeStyles' : 'afterStyles';
    comp[key] = {};
    OH.emit('component:updated', comp);
    OH.emit('state:changed');
    OH.save();
    OH.toast('Cleared ' + pseudo + ' styles', 'info');
  };

  OH.updateComponentAnimation = function (id, animUpdates) {
    const comp = OH.getComponent(id);
    if (!comp) return;
    pushHistory();
    Object.assign(comp.animation, animUpdates);
    OH.emit('component:updated', comp);
    OH.emit('state:changed');
    OH.save();
  };

  OH.updateComponentAnimations = function (id, animations, silent) {
    const comp = OH.getComponent(id);
    if (!comp) return;
    if (!silent) pushHistory();
    comp.animations = JSON.parse(JSON.stringify(animations));
    if (!silent) {
      OH.emit('component:updated', comp);
      OH.emit('state:changed');
    }
    // Update canvas: silent=live-edit only needs CSS refresh, not full DOM rebuild
    if (silent) {
      if (OH.refreshAnimationCSS) OH.refreshAnimationCSS();
    } else {
      if (OH.renderCanvas) OH.renderCanvas();
    }
    OH.save();
  };

  OH.updateComponentLayout = function (id, layoutUpdates) {
    const comp = OH.getComponent(id);
    if (!comp) return;
    pushHistory();
    Object.assign(comp.layout, layoutUpdates);
    OH.emit('component:updated', comp);
    OH.emit('state:changed');
    OH.save();
  };

  OH.moveComponent = function (id, x, y) {
    const comp = OH.getComponent(id);
    if (!comp) return;
    comp.position.x = Math.round(x);
    comp.position.y = Math.round(y);
    OH.emit('component:moved', comp);
  };

  OH.resizeComponent = function (id, w, h, x, y) {
    const comp = OH.getComponent(id);
    if (!comp) return;
    comp.size.width = Math.max(20, Math.round(w));
    comp.size.height = Math.max(20, Math.round(h));
    if (x !== undefined) comp.position.x = Math.round(x);
    if (y !== undefined) comp.position.y = Math.round(y);
    OH.emit('component:resized', comp);
  };

  OH.commitTransform = function () {
    pushHistory();
    OH.emit('state:changed');
    OH.save();
  };

  /** 
   * Deletes a component and all its nested children recursively.
   */
  OH.deleteComponent = function (id) {
    pushHistory();
    
    function removeRecursive(cid) {
      const comp = OH.getComponent(cid);
      if (!comp) return;
      // remove children
      [...comp.children].forEach(childId => removeRecursive(childId));
      
      // remove from parent's children array
      if (comp.parentId) {
        const parent = OH.getComponent(comp.parentId);
        if (parent) {
          parent.children = parent.children.filter(childId => childId !== cid);
        }
      }

      // remove from components array
      components = components.filter(c => c.id !== cid);
    }

    removeRecursive(id);

    if (selectedId === id || !OH.getComponent(selectedId)) {
      selectedId = null;
      OH.emit('selection:changed', null);
    }
    
    OH.emit('component:removed', id);
    OH.emit('state:changed');
    OH.save();
  };

  /**
   * Duplicates a component and its children
   */
  OH.duplicateComponent = function (id, newParentId = null) {
    const comp = OH.getComponent(id);
    if (!comp) return null;
    
    pushHistory();

    function cloneRecursive(origComp, pId) {
      const clone = deepClone(origComp);
      clone.id = uid();
      clone.parentId = pId;
      clone.children = [];
      
      if (pId === null) {
        // Offset if top-level
        clone.position.x += 20;
        clone.position.y += 20;
      }
      
      components.push(clone);

      // clone children
      origComp.children.forEach(childId => {
        const childComp = OH.getComponent(childId);
        if (childComp) {
          const clonedChild = cloneRecursive(childComp, clone.id);
          clone.children.push(clonedChild.id);
        }
      });
      return clone;
    }

    const actualParentId = newParentId !== null ? newParentId : comp.parentId;
    const clonedTop = cloneRecursive(comp, actualParentId);

    if (actualParentId) {
      const parent = OH.getComponent(actualParentId);
      if (parent) parent.children.push(clonedTop.id);
    }

    OH.emit('component:added', clonedTop);
    OH.emit('state:changed');
    OH.save();
    return clonedTop;
  };

  /**
   * Re-parents a component (move it inside another container)
   */
  /**
   * Reorders a top-level (root) component within the canvas's flow order.
   * `beforeId` is the id of the root component it should be placed before,
   * or null to move it to the end. No-op for non-root components.
   */
  OH.reorderRootComponent = function (id, beforeId) {
    const comp = OH.getComponent(id);
    if (!comp || comp.parentId !== null) return;
    if (id === beforeId) return;

    const idx = components.indexOf(comp);
    if (idx === -1) return;

    pushHistory();
    components.splice(idx, 1);

    if (beforeId) {
      const beforeComp = OH.getComponent(beforeId);
      const beforeIdx = beforeComp ? components.indexOf(beforeComp) : -1;
      if (beforeIdx !== -1) {
        components.splice(beforeIdx, 0, comp);
      } else {
        components.push(comp);
      }
    } else {
      components.push(comp);
    }

    OH.emit('state:changed');
    OH.save();
  };

  OH.reparentComponent = function(childId, newParentId, beforeSiblingId = null) {
    const child = OH.getComponent(childId);
    if (!child) return;
    
    // Prevent nesting inside itself or its own descendants
    if (newParentId === childId) return;
    if (newParentId !== null) {
      let p = OH.getComponent(newParentId);
      while(p) {
        if (p.id === childId) return; // Cycle detected
        p = OH.getComponent(p.parentId);
      }
    }

    const newParent = newParentId ? OH.getComponent(newParentId) : null;
    if (newParent && !newParent.acceptsChildren) return;

    pushHistory();

    // Remove from old parent
    if (child.parentId) {
      const oldP = OH.getComponent(child.parentId);
      if (oldP) {
        oldP.children = oldP.children.filter(id => id !== childId);
      }
    }

    // Add to new parent
    child.parentId = newParentId;
    if (newParent) {
      if (beforeSiblingId) {
        const idx = newParent.children.indexOf(beforeSiblingId);
        if (idx !== -1) {
          newParent.children.splice(idx, 0, childId);
        } else {
          newParent.children.push(childId);
        }
      } else {
        newParent.children.push(childId);
      }
    }

    OH.emit('state:changed');
    OH.save();
  };

  OH.selectComponent = function (id) {
    if (selectedId === id && selectedIds.length === 0) return;
    selectedId = id;
    selectedIds = [];
    OH.emit('selection:changed', OH.getSelected());
    OH.emit('multiselection:changed', [id]);
  };

  OH.deselectAll = function () {
    if (selectedId === null && selectedIds.length === 0) return;
    selectedId = null;
    selectedIds = [];
    OH.emit('selection:changed', null);
    OH.emit('multiselection:changed', []);
  };

  /* ---- Multi-select ---- */
  OH.getSelectedIds = function() { return selectedIds.length > 0 ? selectedIds : (selectedId ? [selectedId] : []); };

  OH.toggleSelectComponent = function(id) {
    var idx = selectedIds.indexOf(id);
    if (idx === -1) {
      // Start multi-select: ensure current primary is in list
      if (selectedId && selectedIds.indexOf(selectedId) === -1) selectedIds = [selectedId];
      selectedId = id;
      selectedIds.push(id);
    } else {
      selectedIds.splice(idx, 1);
      selectedId = selectedIds.length > 0 ? selectedIds[selectedIds.length - 1] : null;
    }
    OH.emit('selection:changed', selectedId ? OH.getComponent(selectedId) : null);
    OH.emit('multiselection:changed', selectedIds.slice());
  };

  OH.deleteSelected = function() {
    var ids = OH.getSelectedIds();
    if (!ids.length) return;
    pushHistory();
    ids.forEach(function(id) {
      var idx = components.findIndex(c => c.id === id);
      if (idx !== -1) components.splice(idx, 1);
    });
    selectedId = null;
    selectedIds = [];
    OH.emit('selection:changed', null);
    OH.emit('multiselection:changed', []);
    OH.emit('state:changed');
    OH.save();
  };

  OH.wrapInDiv = function(id) {
    var comp = OH.getComponent(id);
    if (!comp || comp.parentId) return;
    pushHistory();
    var wrapper = OH.createComponent('div', {
      position: { x: comp.position.x - 16, y: comp.position.y - 16 },
      size: { width: comp.size.width + 32, height: comp.size.height + 32 }
    });
    wrapper = deepClone(wrapper);
    // Move comp inside wrapper
    comp = OH.getComponent(id);
    comp.parentId = wrapper.id;
    comp.position = { x: 16, y: 16 };
    if (!Array.isArray(wrapper.children)) wrapper.children = [];
    wrapper.children.push(id);
    OH.emit('state:changed');
    OH.save();
  };

  /* Group multiple selected components into a Frame */
  OH.groupSelected = function() {
    var ids = OH.getSelectedIds();
    // Only group top-level components (not already nested)
    ids = ids.filter(function(id) {
      var c = OH.getComponent(id);
      return c && !c.parentId;
    });
    if (ids.length < 2) {
      OH.toast('Select 2+ components to group', 'info');
      return;
    }
    pushHistory();
    // Compute bounding box of all selected components
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    ids.forEach(function(id) {
      var c = OH.getComponent(id);
      if (!c) return;
      minX = Math.min(minX, c.position.x);
      minY = Math.min(minY, c.position.y);
      maxX = Math.max(maxX, c.position.x + c.size.width);
      maxY = Math.max(maxY, c.position.y + c.size.height);
    });
    var PAD = 0;
    var frameX = minX - PAD, frameY = minY - PAD;
    var frameW = (maxX - minX) + PAD * 2;
    var frameH = (maxY - minY) + PAD * 2;
    // Create a frame (div) at the bounding box
    var frame = OH.createComponent('div', {
      position: { x: frameX, y: frameY },
      size: { width: frameW, height: frameH }
    });
    frame.label = 'Frame';
    frame.icon = '🗂️';
    frame.styles.backgroundColor = 'transparent';
    frame.styles.borderTopColor = frame.styles.borderRightColor = frame.styles.borderBottomColor = frame.styles.borderLeftColor = 'rgba(124,92,252,0.4)';
    frame.styles.borderTopWidth = frame.styles.borderRightWidth = frame.styles.borderBottomWidth = frame.styles.borderLeftWidth = '1';
    frame.styles.borderTopStyle = frame.styles.borderRightStyle = frame.styles.borderBottomStyle = frame.styles.borderLeftStyle = 'dashed';
    frame.styles.paddingTop = frame.styles.paddingRight = frame.styles.paddingBottom = frame.styles.paddingLeft = '0';
    frame.styles.borderTopLeftRadius = frame.styles.borderTopRightRadius = frame.styles.borderBottomRightRadius = frame.styles.borderBottomLeftRadius = '4';
    frame.acceptsChildren = true;
    frame.children = [];
    // Re-parent each component into the frame, adjusting local position
    ids.forEach(function(id) {
      var c = OH.getComponent(id);
      if (!c) return;
      c.position = { x: c.position.x - frameX, y: c.position.y - frameY };
      c.parentId = frame.id;
      frame.children.push(id);
    });
    // Select the new frame
    selectedId = frame.id;
    selectedIds = [];
    OH.emit('selection:changed', frame);
    OH.emit('multiselection:changed', [frame.id]);
    OH.emit('state:changed');
    OH.save();
    OH.toast('Grouped ' + ids.length + ' components into Frame', 'success');
  };

  /* Ungroup: dissolve a frame, promoting children back to canvas */
  OH.ungroupFrame = function(id) {
    var frame = OH.getComponent(id);
    if (!frame || !frame.acceptsChildren) return;
    pushHistory();
    var children = (frame.children || []).slice();
    children.forEach(function(cid) {
      var c = OH.getComponent(cid);
      if (!c) return;
      // Convert local position back to canvas position
      c.position = { x: c.position.x + frame.position.x, y: c.position.y + frame.position.y };
      c.parentId = null;
    });
    // Remove the frame component
    components = components.filter(function(c) { return c.id !== id; });
    selectedId = children[0] || null;
    selectedIds = children;
    OH.emit('selection:changed', selectedId ? OH.getComponent(selectedId) : null);
    OH.emit('multiselection:changed', children);
    OH.emit('state:changed');
    OH.save();
    OH.toast('Ungrouped frame', 'info');
  };

  /* Reorder within siblings */
  OH.bringToFront = function (id) {
    const comp = OH.getComponent(id);
    if (!comp) return;
    pushHistory();
    
    if (comp.parentId) {
      const parent = OH.getComponent(comp.parentId);
      parent.children = parent.children.filter(cid => cid !== id);
      parent.children.push(id);
    } else {
      components = components.filter(c => c.id !== id);
      components.push(comp);
    }
    
    OH.emit('state:changed');
    OH.save();
  };

  OH.sendToBack = function (id) {
    const comp = OH.getComponent(id);
    if (!comp) return;
    pushHistory();
    
    if (comp.parentId) {
      const parent = OH.getComponent(comp.parentId);
      parent.children = parent.children.filter(cid => cid !== id);
      parent.children.unshift(id);
    } else {
      components = components.filter(c => c.id !== id);
      components.unshift(comp);
    }
    
    OH.emit('state:changed');
    OH.save();
  };

  OH.toggleHidden = function (id) {
    var comp = OH.getComponent(id);
    if (!comp) return;
    comp.hidden = !comp.hidden;
    OH.emit('state:changed');
    OH.save();
  };

  OH.toggleLocked = function (id) {
    var comp = OH.getComponent(id);
    if (!comp) return;
    comp.locked = !comp.locked;
    OH.emit('state:changed');
    OH.save();
  };

  OH.renameComponent = function (id, newLabel) {
    var comp = OH.getComponent(id);
    if (!comp) return;
    comp.label = newLabel || comp.label;
    OH.emit('state:changed');
    OH.save();
  };

  /* Clipboard (Fix 2: Ctrl+C / Ctrl+V) ---- */
  OH.copySelected = function () {
    var ids = OH.getSelectedIds();
    if (ids.length === 0) return;
    _clipboard = ids.map(id => deepClone(OH.getComponent(id))).filter(Boolean);
    OH.toast('Copied ' + _clipboard.length + ' component(s)', 'info');
  };

  OH.pasteFromClipboard = function () {
    if (!_clipboard || _clipboard.length === 0) return;
    pushHistory();
    var newIds = [];
    _clipboard.forEach(function(origComp) {
      function pasteRecursive(src, parentId) {
        var clone = deepClone(src);
        clone.id = uid();
        clone.parentId = parentId;
        clone.children = [];
        if (parentId === null) {
          clone.position.x += 20;
          clone.position.y += 20;
        }
        components.push(clone);
        src.children && src.children.forEach(function(childId) {
          var childComp = OH.getComponent(childId) || (_clipboard.find(c => c.id === childId));
          if (childComp) {
            var clonedChild = pasteRecursive(childComp, clone.id);
            clone.children.push(clonedChild.id);
          }
        });
        return clone;
      }
      // Only paste top-level clips (not children that are already nested)
      if (!origComp.parentId || !_clipboard.find(c => c.id === origComp.parentId)) {
        var pasted = pasteRecursive(origComp, null);
        newIds.push(pasted.id);
      }
    });
    // Update _clipboard positions so repeated pastes cascade
    _clipboard.forEach(c => { if (!c.parentId) { c.position.x += 20; c.position.y += 20; } });
    if (newIds.length === 1) {
      OH.selectComponent(newIds[0]);
    } else if (newIds.length > 1) {
      selectedId = newIds[newIds.length - 1];
      selectedIds = newIds;
      OH.emit('multiselection:changed', newIds.slice());
    }
    OH.emit('state:changed');
    OH.save();
    OH.toast('Pasted ' + newIds.length + ' component(s)', 'success');
  };

  /* ---- Move Forward/Backward in stack (Fix 5) ---- */
  OH.bringForward = function (id) {
    const comp = OH.getComponent(id);
    if (!comp) return;
    pushHistory();
    const arr = comp.parentId ? OH.getComponent(comp.parentId).children : components.filter(c => !c.parentId).map(c => c.id);
    const topLevel = !comp.parentId;
    const list = topLevel ? components : OH.getComponent(comp.parentId).children;
    const idx = list.indexOf(topLevel ? comp : id);
    if (idx < list.length - 1) {
      const tmp = list[idx]; list[idx] = list[idx + 1]; list[idx + 1] = tmp;
    }
    OH.emit('state:changed'); OH.save();
  };

  OH.sendBackward = function (id) {
    const comp = OH.getComponent(id);
    if (!comp) return;
    pushHistory();
    const topLevel = !comp.parentId;
    const list = topLevel ? components : OH.getComponent(comp.parentId).children;
    const idx = topLevel ? components.indexOf(comp) : list.indexOf(id);
    if (idx > 0) {
      const tmp = list[idx]; list[idx] = list[idx - 1]; list[idx - 1] = tmp;
    }
    OH.emit('state:changed'); OH.save();
  };

  /* Undo / Redo ---- */
  OH.undo = function () {
    if (historyIdx <= 0) return false;
    historyIdx--;
    components = deepClone(history[historyIdx]);
    selectedId = null;
    OH.emit('selection:changed', null);
    OH.emit('state:changed');
    OH.save();
    return true;
  };

  OH.redo = function () {
    if (historyIdx >= history.length - 1) return false;
    historyIdx++;
    components = deepClone(history[historyIdx]);
    selectedId = null;
    OH.emit('selection:changed', null);
    OH.emit('state:changed');
    OH.save();
    return true;
  };

  OH.canUndo = function () { return historyIdx > 0; };
  OH.canRedo = function () { return historyIdx < history.length - 1; };

  /* ---- Clear All ---- */
  OH.clearAll = function () {
    pushHistory();
    components = [];
    selectedId = null;
    OH.emit('selection:changed', null);
    OH.emit('state:changed');
    OH.save();
  };

  /* ---- Persistence ---- */
  const STORAGE_KEY = 'overhall_state_v2'; // Bumped version for tree structure

  OH.save = function () {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ components, artboardBg: OH.artboardBg || '#ffffff' }));
    } catch (e) { /* quota exceeded */ }
  };

  OH.loadState = function (compsArray) {
    if (!Array.isArray(compsArray)) return;
    components = compsArray;
    migrateState();
    pushHistory();
    OH.emit('state:changed');
  };

  function migrateState() {
    /* ---- Migration: ensure every component has required fields ---- */
    let maxId = 0;
    components.forEach(function (c) {
      if (c.parentId === undefined) c.parentId = null;
      if (!Array.isArray(c.children)) c.children = [];
      if (typeof c.acceptsChildren !== 'boolean') {
        c.acceptsChildren = ['div','navbar','section','card'].indexOf(c.type) !== -1;
      }
      if (!c.animation) {
        c.animation = { type: 'none', duration: '1', delay: '0', iterationCount: '1', timingFunction: 'ease' };
      }
      if (!Array.isArray(c.animations)) {
        c.animations = [];
      }
      if (!c.layout) {
        c.layout = { display: 'block', flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'stretch', gap: '0', overflow: 'visible' };
      }
      if (!c.position) c.position = { x: 40, y: 40 };
      if (!c.size)     c.size = { width: 200, height: 100 };
      if (!c.styles) c.styles = {};
      if (!c.hoverStyles) c.hoverStyles = {};
      if (!c.beforeStyles) c.beforeStyles = {};
      if (!c.afterStyles) c.afterStyles = {};
      // Form validation attrs migration
      if (c.formRequired === undefined) c.formRequired = false;
      if (c.formDisabled === undefined) c.formDisabled = false;
      if (c.formReadonly === undefined) c.formReadonly = false;
      if (c.formMinlength === undefined) c.formMinlength = '';
      if (c.formMaxlength === undefined) c.formMaxlength = '';
      if (c.formPattern === undefined) c.formPattern = '';
      if (c.labelFor === undefined) c.labelFor = '';
      if (c.styles.transformX === undefined) c.styles.transformX = '0';
      if (c.styles.transformY === undefined) c.styles.transformY = '0';
      if (c.styles.transformRotate === undefined) c.styles.transformRotate = '0';
      if (c.styles.transformScale === undefined) c.styles.transformScale = '1';
      // Fix 4: layer visibility and lock
      if (c.hidden === undefined) c.hidden = false;
      if (c.locked === undefined) c.locked = false;
      // Image component migration: ensure imgSrc/imgAlt/imgObjectFit exist
      if (c.type === 'image') {
        if (c.imgSrc === undefined) c.imgSrc = '';
        if (c.imgAlt === undefined) c.imgAlt = 'Image';
        if (c.imgObjectFit === undefined) c.imgObjectFit = 'cover';
        if (c.tag !== 'img') c.tag = 'img';
      }
      
      if (c.styles.borderWidth !== undefined) {
        c.styles.borderTopWidth = c.styles.borderRightWidth = c.styles.borderBottomWidth = c.styles.borderLeftWidth = c.styles.borderWidth;
        c.styles.borderTopStyle = c.styles.borderRightStyle = c.styles.borderBottomStyle = c.styles.borderLeftStyle = c.styles.borderStyle || 'solid';
        c.styles.borderTopColor = c.styles.borderRightColor = c.styles.borderBottomColor = c.styles.borderLeftColor = c.styles.borderColor || 'transparent';
        delete c.styles.borderWidth;
        delete c.styles.borderStyle;
        delete c.styles.borderColor;
      }
      if (c.styles.borderRadius !== undefined) {
        c.styles.borderTopLeftRadius = c.styles.borderTopRightRadius = c.styles.borderBottomRightRadius = c.styles.borderBottomLeftRadius = c.styles.borderRadius;
        delete c.styles.borderRadius;
      }
      
      if (c.animations) {
        c.animations.forEach(a => {
          if (a.keyframes) {
            a.keyframes.forEach(kf => {
              if (kf.props.x !== undefined) { kf.props.transformX = kf.props.x; delete kf.props.x; }
              if (kf.props.y !== undefined) { kf.props.transformY = kf.props.y; delete kf.props.y; }
              if (kf.props.rotate !== undefined) { kf.props.transformRotate = kf.props.rotate; delete kf.props.rotate; }
              if (kf.props.scale !== undefined) { kf.props.transformScale = kf.props.scale; delete kf.props.scale; }
            });
          }
        });
      }
      const n = parseInt((c.id || '').replace(/\D/g, ''));
      if (!isNaN(n) && n > maxId) maxId = n;
    });
    // In state.js we don't have access to _idCounter directly if it's local, 
    // but the generator handles its own ID. We assume component IDs are mostly stable.
  }

  OH.load = function () {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (data && Array.isArray(data.components)) {
        components = data.components;
        migrateState();
        pushHistory();
        // Restore artboard bg
        if (data.artboardBg) {
          OH.artboardBg = data.artboardBg;
          document.documentElement.style.setProperty('--artboard-bg', data.artboardBg);
          var bgInput = document.getElementById('artboard-bg-color');
          if (bgInput) bgInput.value = data.artboardBg;
        }
        OH.emit('state:changed');
      }
    } catch (e) { /* corrupt data — start fresh */ }
  };

  /* ---- Toast helper ---- */
  OH.toast = function (message, type) {
    type = type || 'info';
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast ' + type;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateX(40px)';
      el.style.transition = '0.3s ease';
      setTimeout(() => el.remove(), 300);
    }, 2500);
  };
})();
