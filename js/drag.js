/* ================================================================
   OverHall — Drag, Move & Resize System
   Handles:
     • Palette → Canvas drops (with container targeting)
     • Component move (top-level absolute, nested re-parenting)
     • Component resize (top-level only)
     • Ghost element feedback when dragging nested components
   ================================================================ */
(function () {
  'use strict';
  const OH = (window.OH = window.OH || {});

  let mode          = null;   // 'move' | 'resize' | null
  let activeId      = null;
  let resizeDir     = null;
  let startMouse    = { x: 0, y: 0 };
  let startPos      = { x: 0, y: 0 };
  let startSize     = { width: 0, height: 0 };
  let ghostEl       = null;
  let currentTargetId = null;
  let currentSiblingTargetId = null;
  let currentSiblingSide = null;
  let dropIndicatorEl = null;

  // Auto Layout (flow mode) root-level reorder tracking
  let rootReorderSiblingId = null;
  let rootReorderSide = null;

  function getCanvasLayout() {
    return OH.getCanvasLayout ? OH.getCanvasLayout() : { mode: 'absolute' };
  }

  OH.initDrag = function () {
    const wrapper  = document.querySelector('.canvas-wrapper');
    const canvasEl = document.getElementById('canvas');
    if (!wrapper || !canvasEl) return;

    /* ========================================================
       1. PALETTE → CANVAS DROPS
       All three drag events live on canvasEl (the artboard), NOT the
       wrapper. The wrapper is the grey non-working area — highlighting
       it confused users into thinking they were dropping onto the canvas.
       We keep a minimal dragover on the wrapper only to allow the browser
       to accept drops that start over the grey area and land on the canvas.
    ======================================================== */

    /* ========================================================
       1. PALETTE → CANVAS DROPS
       Strategy:
       - Both wrapper AND canvasEl get dragover + dragleave + drop listeners.
       - dragover/dragleave on wrapper manage the grey-area highlight.
       - drop on wrapper: convert coords relative to canvasEl and place there.
       - drop on canvasEl (and its children): direct placement.
       - A shared _handleDrop() function does all the placement logic.
    ======================================================== */

    // ---- Shared coordinate + placement logic ----
    function _getCanvasCoords(e) {
      var rect = canvasEl.getBoundingClientRect();
      var zoom = OH.canvasZoom || 1;
      // getBoundingClientRect already accounts for scroll and scale.
      // Dividing by zoom converts from visual (scaled) space to content (1x) space.
      var x = (e.clientX - rect.left) / zoom;
      var y = (e.clientY - rect.top)  / zoom;
      return { x: x, y: y };
    }

    function _handleDrop(e) {
      e.preventDefault();
      e.stopPropagation();

      wrapper.classList.remove('drag-over');
      canvasEl.classList.remove('drag-over');

      var targetId       = currentTargetId;
      var siblingTargetId = currentSiblingTargetId;
      var siblingSide    = currentSiblingSide;

      highlightTarget(null);
      hideDropIndicator();
      currentSiblingTargetId = null;
      currentSiblingSide = null;

      var type = e.dataTransfer.getData('text/plain');
      if (!type || !OH.COMPONENT_TYPES[type]) return;

      var def    = OH.COMPONENT_TYPES[type];
      var coords = _getCanvasCoords(e);

      // Centre the component under the cursor
      var dropX = coords.x - def.size.width  / 2;
      var dropY = coords.y - def.size.height / 2;

      // If the cursor landed in the grey wrapper padding (outside the artboard),
      // clamp to artboard bounds so the component still appears on canvas.
      var abW = OH.artboardWidth  || 1440;
      var abH = OH.artboardHeight || 900;
      dropX = Math.max(0, Math.min(dropX, abW - def.size.width));
      dropY = Math.max(0, Math.min(dropY, abH - def.size.height));

      // If dropping into a container, convert to parent-relative coordinates
      var parentId = targetId && targetId !== 'canvas-root' ? targetId : null;
      if (parentId) {
        var parentComp = OH.getComponent(parentId);
        if (parentComp) {
          var ancestorX = 0, ancestorY = 0;
          var anc = parentComp;
          while (anc) {
            ancestorX += anc.position.x;
            ancestorY += anc.position.y;
            anc = anc.parentId ? OH.getComponent(anc.parentId) : null;
          }
          dropX = coords.x - def.size.width / 2 - ancestorX;
          dropY = coords.y - def.size.height / 2 - ancestorY;
        }
      }

      if (OH.snapToGrid) {
        var grid = OH.gridSize || 10;
        dropX = Math.round(dropX / grid) * grid;
        dropY = Math.round(dropY / grid) * grid;
      }

      var comp = OH.addComponent(type, dropX, dropY, parentId);

      if (comp) {
        if (targetId && siblingTargetId) {
          var parent = OH.getComponent(targetId);
          if (parent) {
            parent.children = parent.children.filter(function(id) { return id !== comp.id; });
            var beforeSiblingId = null;
            if (siblingSide === 'before') {
              beforeSiblingId = siblingTargetId;
            } else {
              var idx = parent.children.indexOf(siblingTargetId);
              if (idx !== -1 && idx < parent.children.length - 1) {
                beforeSiblingId = parent.children[idx + 1];
              }
            }
            if (beforeSiblingId) {
              var insertIdx = parent.children.indexOf(beforeSiblingId);
              if (insertIdx !== -1) {
                parent.children.splice(insertIdx, 0, comp.id);
              } else {
                parent.children.push(comp.id);
              }
            } else {
              parent.children.push(comp.id);
            }
            OH.emit('state:changed');
            OH.save();
          }
        }
        OH.selectComponent(comp.id);
        OH.toast(def.label + ' added' + (parentId ? ' inside container' : ''), 'success');
      }
    }

    // ---- dragover: track hover target and show highlights ----
    function _handleDragover(e) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';

      var elUnder = e.target;
      if (elUnder) {
        var targetCompEl = elUnder.closest('.canvas-component');
        if (targetCompEl) {
          var tId   = targetCompEl.getAttribute('data-id');
          var tComp = OH.getComponent(tId);

          if (tComp) {
            var dropInside = false;
            if (tComp.acceptsChildren) {
              if (tComp.parentId !== null) {
                var rect2 = targetCompEl.getBoundingClientRect();
                var pId = tComp.parentId;
                var parentComp2 = OH.getComponent(pId);
                var isRow2 = parentComp2 &&
                  (parentComp2.layout.display === 'flex' || parentComp2.layout.display === 'inline-flex') &&
                  (parentComp2.layout.flexDirection === 'row' || parentComp2.layout.flexDirection === 'row-reverse');

                var threshold = 16;
                if (isRow2) {
                  if (e.clientX - rect2.left > threshold && rect2.right - e.clientX > threshold) dropInside = true;
                } else {
                  if (e.clientY - rect2.top > threshold && rect2.bottom - e.clientY > threshold) dropInside = true;
                }
              } else {
                dropInside = true;
              }
            }

            if (dropInside) {
              highlightTarget(tId);
              hideDropIndicator();
              currentSiblingTargetId = null;
              currentSiblingSide = null;
              wrapper.classList.remove('drag-over');
              canvasEl.classList.remove('drag-over');
              return;
            } else if (tComp.parentId !== null) {
              var pId2 = tComp.parentId;
              var parentComp3 = OH.getComponent(pId2);
              if (parentComp3 && parentComp3.acceptsChildren) {
                var dropPos = getDropPosition(e, targetCompEl, parentComp3);
                highlightTarget(pId2);
                showDropIndicator(targetCompEl, dropPos.side, dropPos.isRow);
                currentSiblingTargetId = tId;
                currentSiblingSide = dropPos.side;
                wrapper.classList.remove('drag-over');
                canvasEl.classList.remove('drag-over');
                return;
              }
            }
          }
        }
      }

      // No component under cursor — check if we're over the artboard or the grey area
      var cRect = canvasEl.getBoundingClientRect();
      var overCanvas = e.clientX >= cRect.left && e.clientX <= cRect.right &&
                       e.clientY >= cRect.top  && e.clientY <= cRect.bottom;

      highlightTarget(null);
      hideDropIndicator();
      currentSiblingTargetId = null;
      currentSiblingSide = null;

      if (overCanvas) {
        canvasEl.classList.add('drag-over');
        wrapper.classList.remove('drag-over');
      } else {
        // Grey wrapper area — show subtle highlight on wrapper only
        wrapper.classList.add('drag-over');
        canvasEl.classList.remove('drag-over');
      }
    }

    function _handleDragleave(e) {
      // Only clear when cursor leaves the entire wrapper (including canvas)
      if (!wrapper.contains(e.relatedTarget)) {
        wrapper.classList.remove('drag-over');
        canvasEl.classList.remove('drag-over');
        highlightTarget(null);
        hideDropIndicator();
        currentSiblingTargetId = null;
        currentSiblingSide = null;
      }
    }

    // Attach to BOTH wrapper and canvasEl so no drop zone is missed
    wrapper.addEventListener('dragover',   _handleDragover);
    wrapper.addEventListener('dragleave',  _handleDragleave);
    wrapper.addEventListener('drop',       _handleDrop);
    canvasEl.addEventListener('dragover',  _handleDragover);
    canvasEl.addEventListener('dragleave', _handleDragleave);
    canvasEl.addEventListener('drop',      _handleDrop);

    /* ========================================================
       2. COMPONENT MOVE & RESIZE
    ======================================================== */
    canvasEl.addEventListener('mousedown', function (e) {
      /* ---- Resize handle ---- */
      if (e.target.classList.contains('resize-handle')) {
        const compEl = e.target.closest('.canvas-component');
        if (!compEl) return;
        const id   = compEl.getAttribute('data-id');
        const comp = OH.getComponent(id);
        if (!comp || comp.parentId !== null) return; // only top-level resize

        e.preventDefault();
        e.stopPropagation();
        mode      = 'resize';
        activeId  = id;
        resizeDir = e.target.getAttribute('data-dir');
        startMouse = { x: e.clientX, y: e.clientY };
        startPos   = { x: comp.position.x, y: comp.position.y };
        startSize  = { width: comp.size.width, height: comp.size.height };
        document.body.style.userSelect = 'none';
        return;
      }

      /* ---- Component move ---- */
      const compEl = e.target.closest('.canvas-component');
      if (!compEl) return;
      const id   = compEl.getAttribute('data-id');
      const comp = OH.getComponent(id);
      if (!comp) return;

      if (!OH.dragMode) return;

      e.preventDefault();
      e.stopPropagation();

      mode       = 'move';
      activeId   = id;
      startMouse = { x: e.clientX, y: e.clientY };
      startPos   = { x: comp.position.x, y: comp.position.y };
      document.body.style.userSelect = 'none';

      // Make the element semi-transparent and pass-through during drag
      compEl.style.opacity        = '0.45';
      compEl.style.pointerEvents  = 'none';

      // Show ghost label
      showGhost(comp, e.clientX, e.clientY);
    });

    /* ---- Mouse move ---- */
    document.addEventListener('mousemove', function (e) {
      if (!mode || !activeId) return;

      const zoom = OH.canvasZoom || 1;
      const dx = (e.clientX - startMouse.x) / zoom;
      const dy = (e.clientY - startMouse.y) / zoom;

      if (mode === 'move') {
        const comp = OH.getComponent(activeId);
        if (!comp) return;

        moveGhost(e.clientX, e.clientY);

        const cl = getCanvasLayout();
        const rootFlow = !comp.parentId && cl.mode === 'flow';

        if (!rootFlow) {
        // Both top-level and nested components move via position.x/y
        // Top-level: relative to canvas. Nested: relative to parent's inner div.
        let newX = startPos.x + dx;
        let newY = startPos.y + dy;
        
        if (OH.snapToGrid) {
          const grid = OH.gridSize || 10;
          newX = Math.round(newX / grid) * grid;
          newY = Math.round(newY / grid) * grid;
        }

        // Snap to ruler guides
        if (OH.snapToGuides && !comp.parentId) {
          const snapped = OH.snapToGuides(newX, newY, comp.size.width, comp.size.height);
          newX = snapped.x;
          newY = snapped.y;
        }

        // Smart alignment guides (only for top-level components)
        if (!comp.parentId) {
          const SNAP_THRESHOLD = 6;
          const others = OH.getTopLevelComponents().filter(c => c.id !== activeId);
          let snappedX = false, snappedY = false;
          clearAlignGuides();
          
          const myRight = newX + comp.size.width;
          const myBottom = newY + comp.size.height;
          const myCX = newX + comp.size.width / 2;
          const myCY = newY + comp.size.height / 2;

          others.forEach(function(o) {
            const oRight = o.position.x + o.size.width;
            const oBottom = o.position.y + o.size.height;
            const oCX = o.position.x + o.size.width / 2;
            const oCY = o.position.y + o.size.height / 2;

            // X snaps
            if (!snappedX) {
              if (Math.abs(newX - o.position.x) < SNAP_THRESHOLD) { newX = o.position.x; showGuide('v', o.position.x); snappedX = true; }
              else if (Math.abs(myRight - oRight) < SNAP_THRESHOLD) { newX = oRight - comp.size.width; showGuide('v', oRight); snappedX = true; }
              else if (Math.abs(newX - oRight) < SNAP_THRESHOLD) { newX = oRight; showGuide('v', oRight); snappedX = true; }
              else if (Math.abs(myRight - o.position.x) < SNAP_THRESHOLD) { newX = o.position.x - comp.size.width; showGuide('v', o.position.x); snappedX = true; }
              else if (Math.abs(myCX - oCX) < SNAP_THRESHOLD) { newX = oCX - comp.size.width / 2; showGuide('v', oCX); snappedX = true; }
            }
            // Y snaps
            if (!snappedY) {
              if (Math.abs(newY - o.position.y) < SNAP_THRESHOLD) { newY = o.position.y; showGuide('h', o.position.y); snappedY = true; }
              else if (Math.abs(myBottom - oBottom) < SNAP_THRESHOLD) { newY = oBottom - comp.size.height; showGuide('h', oBottom); snappedY = true; }
              else if (Math.abs(newY - oBottom) < SNAP_THRESHOLD) { newY = oBottom; showGuide('h', oBottom); snappedY = true; }
              else if (Math.abs(myBottom - o.position.y) < SNAP_THRESHOLD) { newY = o.position.y - comp.size.height; showGuide('h', o.position.y); snappedY = true; }
              else if (Math.abs(myCY - oCY) < SNAP_THRESHOLD) { newY = oCY - comp.size.height / 2; showGuide('h', oCY); snappedY = true; }
            }
          });
        }

        // Clamp to artboard bounds (top-level only)
        if (!comp.parentId) {
          const abW = OH.artboardWidth  || 1440;
          const abH = OH.artboardHeight || 900;
          newX = Math.max(0, Math.min(newX, abW - comp.size.width));
          newY = Math.max(0, Math.min(newY, abH - comp.size.height));
        }
        OH.moveComponent(activeId, newX, newY);
        }

        // Find drop target under mouse
        // (dragged el has pointer-events:none so elementFromPoint sees through it)
        const elUnder = document.elementFromPoint(e.clientX, e.clientY);
        if (elUnder) {
          // Walk up to find a valid container component under the cursor
          const targetCompEl = elUnder.closest('.canvas-component');
          if (targetCompEl) {
            const tId   = targetCompEl.getAttribute('data-id');
            const tComp = OH.getComponent(tId);

            if (tComp && tId !== activeId && !isAncestor(activeId, tId) && tComp.acceptsChildren) {
              // Only re-parent if it's a DIFFERENT container than current parent
              if (tId !== comp.parentId) {
                highlightTarget(tId);
                hideDropIndicator();
                currentSiblingTargetId = null;
                currentSiblingSide = null;
                return;
              }
            }
          }

          // If nested component and cursor is genuinely outside parent bounds → allow canvas ejection
          if (comp.parentId !== null) {
            const parentEl = document.querySelector('[data-id="' + comp.parentId + '"]');
            if (parentEl) {
              const pr = parentEl.getBoundingClientRect();
              const outsideParent = e.clientX < pr.left || e.clientX > pr.right ||
                                    e.clientY < pr.top  || e.clientY > pr.bottom;
              if (outsideParent) {
                highlightTarget('canvas-root');
                hideDropIndicator();
                currentSiblingTargetId = null;
                currentSiblingSide = null;
                return;
              }
            }
          }
        }

        // No re-parent target — component stays in current parent,
        // unless we're in root Auto Layout mode, where it can be reordered
        // among its siblings.
        highlightTarget(null);
        if (rootFlow) {
          var foundSibling = false;
          if (elUnder) {
            var siblingEl = elUnder.closest('.canvas-component');
            if (siblingEl) {
              var sId = siblingEl.getAttribute('data-id');
              var sComp = OH.getComponent(sId);
              if (sComp && sComp.parentId === null && sId !== activeId) {
                var dropPos = getDropPosition(e, siblingEl, { layout: cl });
                showDropIndicator(siblingEl, dropPos.side, dropPos.isRow);
                rootReorderSiblingId = sId;
                rootReorderSide = dropPos.side;
                foundSibling = true;
              }
            }
          }
          if (!foundSibling) {
            hideDropIndicator();
            rootReorderSiblingId = null;
            rootReorderSide = null;
          }
        } else {
          hideDropIndicator();
          rootReorderSiblingId = null;
          rootReorderSide = null;
        }
        currentSiblingTargetId = null;
        currentSiblingSide = null;

      } else if (mode === 'resize') {
        handleResize(dx, dy);
      }
    });

    /* ---- Mouse up ---- */
    document.addEventListener('mouseup', function (e) {
      if (!mode || !activeId) return;

      // Restore element appearance
      const activeEl = document.querySelector('[data-id="' + activeId + '"]');
      if (activeEl) {
        activeEl.style.opacity       = '';
        activeEl.style.pointerEvents = '';
      }
      removeGhost();
      clearAlignGuides();

      let didReorder = false;

      if (mode === 'move') {
        const comp = OH.getComponent(activeId);
        if (currentTargetId === 'canvas-root') {
          // Detach from parent → convert parent-relative position to canvas-absolute
          if (comp && comp.parentId) {
            // Accumulate all ancestor offsets to get canvas-absolute position
            let canvasAbsX = comp.position.x;
            let canvasAbsY = comp.position.y;
            let anc = OH.getComponent(comp.parentId);
            while (anc) {
              canvasAbsX += anc.position.x;
              canvasAbsY += anc.position.y;
              anc = anc.parentId ? OH.getComponent(anc.parentId) : null;
            }
            OH.reparentComponent(activeId, null);
            OH.moveComponent(activeId, canvasAbsX, canvasAbsY);
          }
        } else if (currentTargetId) {
          // Move into a new container — store position relative to new parent
          if (comp && currentTargetId !== comp.parentId) {
            // Compute the component's current canvas-absolute position.
            // During dragging, position.x/y was updated live and is canvas-absolute
            // for top-level components, or parent-relative for nested ones.
            // First, convert current stored position to canvas-absolute:
            let canvasAbsX = comp.position.x;
            let canvasAbsY = comp.position.y;
            if (comp.parentId) {
              let anc = OH.getComponent(comp.parentId);
              while (anc) {
                canvasAbsX += anc.position.x;
                canvasAbsY += anc.position.y;
                anc = anc.parentId ? OH.getComponent(anc.parentId) : null;
              }
            }
            // Now subtract the new parent's canvas-absolute origin
            let newParentAbsX = 0, newParentAbsY = 0;
            let newParentAnc = OH.getComponent(currentTargetId);
            while (newParentAnc) {
              newParentAbsX += newParentAnc.position.x;
              newParentAbsY += newParentAnc.position.y;
              newParentAnc = newParentAnc.parentId ? OH.getComponent(newParentAnc.parentId) : null;
            }
            const newX = canvasAbsX - newParentAbsX;
            const newY = canvasAbsY - newParentAbsY;
            OH.reparentComponent(activeId, currentTargetId);
            OH.moveComponent(activeId, newX, newY);
          }
          // If same parent, position is already updated live — just commit
        } else {
          // No re-parent target. If we're in root Auto Layout mode and the
          // user hovered over a sibling, reorder among root components.
          const cl = getCanvasLayout();
          if (comp && !comp.parentId && cl.mode === 'flow' && rootReorderSiblingId) {
            let beforeId = null;
            if (rootReorderSide === 'before') {
              beforeId = rootReorderSiblingId;
            } else {
              const top = OH.getTopLevelComponents();
              const idx = top.findIndex(function (c) { return c.id === rootReorderSiblingId; });
              for (let i = idx + 1; i < top.length; i++) {
                if (top[i].id !== activeId) { beforeId = top[i].id; break; }
              }
            }
            if (beforeId !== activeId) {
              OH.reorderRootComponent(activeId, beforeId);
              didReorder = true;
            }
          }
        }
        // If no target: component stays in current parent at new dragged position
      }

      rootReorderSiblingId = null;
      rootReorderSide = null;

      if (!didReorder) OH.commitTransform();
      highlightTarget(null);
      hideDropIndicator();
      currentSiblingTargetId = null;
      currentSiblingSide = null;
      mode      = null;
      activeId  = null;
      resizeDir = null;
      document.body.style.userSelect = '';
    });
  };

  function getDropPosition(e, targetEl, parentComp) {
    const rect = targetEl.getBoundingClientRect();
    const isRow = parentComp && 
                  (parentComp.layout.display === 'flex' || parentComp.layout.display === 'inline-flex') && 
                  (parentComp.layout.flexDirection === 'row' || parentComp.layout.flexDirection === 'row-reverse');
    
    if (isRow) {
      const midX = rect.left + rect.width / 2;
      return {
        side: e.clientX < midX ? 'before' : 'after',
        isRow: true
      };
    } else {
      const midY = rect.top + rect.height / 2;
      return {
        side: e.clientY < midY ? 'before' : 'after',
        isRow: false
      };
    }
  }

  function showDropIndicator(targetEl, side, isRow) {
    const canvasEl = document.getElementById('canvas');
    if (!canvasEl) return;

    if (!dropIndicatorEl) {
      dropIndicatorEl = document.createElement('div');
      dropIndicatorEl.className = 'sibling-drop-indicator';
      dropIndicatorEl.style.position = 'absolute';
      dropIndicatorEl.style.backgroundColor = 'var(--success)';
      dropIndicatorEl.style.zIndex = '999';
      dropIndicatorEl.style.pointerEvents = 'none';
      dropIndicatorEl.style.transition = 'all 0.05s ease';
      canvasEl.appendChild(dropIndicatorEl);
    }

    const cRect = targetEl.getBoundingClientRect();
    const canvasRect = canvasEl.getBoundingClientRect();

    if (isRow) {
      dropIndicatorEl.style.width = '4px';
      dropIndicatorEl.style.height = cRect.height + 'px';
      const offsetLeft = side === 'before' ? cRect.left : cRect.right;
      dropIndicatorEl.style.left = (offsetLeft - canvasRect.left) + 'px';
      dropIndicatorEl.style.top = (cRect.top - canvasRect.top) + 'px';
    } else {
      dropIndicatorEl.style.width = cRect.width + 'px';
      dropIndicatorEl.style.height = '4px';
      dropIndicatorEl.style.left = (cRect.left - canvasRect.left) + 'px';
      const offsetTop = side === 'before' ? cRect.top : cRect.bottom;
      dropIndicatorEl.style.top = (offsetTop - canvasRect.top) + 'px';
    }
    dropIndicatorEl.style.display = 'block';
  }

  function hideDropIndicator() {
    if (dropIndicatorEl) {
      dropIndicatorEl.style.display = 'none';
    }
  }

  /* ========================================================
     HELPERS
  ======================================================== */

  /** Check if `ancestorId` is an ancestor of `descId` */
  function isAncestor(ancestorId, descId) {
    let p = OH.getComponent(descId);
    while (p && p.parentId) {
      if (p.parentId === ancestorId) return true;
      p = OH.getComponent(p.parentId);
    }
    return false;
  }

  /** Highlight a drop target container */
  function highlightTarget(id) {
    if (currentTargetId === id) return;

    const canvasEl = document.getElementById('canvas');

    // Remove old highlight
    if (currentTargetId && currentTargetId !== 'canvas-root') {
      const oldEl = document.querySelector('[data-id="' + currentTargetId + '"]');
      if (oldEl) {
        oldEl.classList.remove('drop-target-active');
        const oldInner = oldEl.querySelector(':scope > .canvas-component-inner');
        if (oldInner) oldInner.style.outline = '';
      }
    }
    // Always clear any canvas-root highlight on the artboard
    if (canvasEl) canvasEl.style.outline = '';

    currentTargetId = id;

    // Add new highlight
    if (id === 'canvas-root') {
      // Highlight the artboard itself, not the grey wrapper
      if (canvasEl) canvasEl.style.outline = '2px dashed var(--accent)';
    } else if (id) {
      const target = document.querySelector('[data-id="' + id + '"]');
      if (target) {
        const inner = target.querySelector(':scope > .canvas-component-inner');
        if (inner) inner.style.outline = '2px dashed var(--success)';
        target.classList.add('drop-target-active');
      }
    }
  }

  /** Resize logic */
  function handleResize(dx, dy) {
    let newW = startSize.width;
    let newH = startSize.height;
    let newX = startPos.x;
    let newY = startPos.y;

    if (resizeDir.indexOf('e') !== -1) newW = startSize.width  + dx;
    if (resizeDir.indexOf('w') !== -1) { newW = startSize.width  - dx; newX = startPos.x + dx; }
    if (resizeDir.indexOf('s') !== -1) newH = startSize.height + dy;
    if (resizeDir.indexOf('n') !== -1) { newH = startSize.height - dy; newY = startPos.y + dy; }

    if (OH.snapToGrid) {
      const grid = OH.gridSize || 10;
      newW = Math.round(newW / grid) * grid;
      newH = Math.round(newH / grid) * grid;
      // Also snap the position if we resized from top/left
      if (resizeDir.indexOf('w') !== -1) newX = Math.round(newX / grid) * grid;
      if (resizeDir.indexOf('n') !== -1) newY = Math.round(newY / grid) * grid;
    }

    if (newW < 30) { if (resizeDir.indexOf('w') !== -1) newX = startPos.x + startSize.width - 30; newW = 30; }
    if (newH < 20) { if (resizeDir.indexOf('n') !== -1) newY = startPos.y + startSize.height - 20; newH = 20; }

    // Clamp resize to artboard bounds (top-level components only, absolute mode)
    const resComp = OH.getComponent(activeId);
    const cl = getCanvasLayout();
    if (resComp && !resComp.parentId && cl.mode !== 'flow') {
      const abW = OH.artboardWidth  || 1440;
      const abH = OH.artboardHeight || 900;
      // Clamp position to >= 0
      if (newX < 0) { newW += newX; newX = 0; }
      if (newY < 0) { newH += newY; newY = 0; }
      // Clamp right/bottom edge
      if (newX + newW > abW) newW = abW - newX;
      if (newY + newH > abH) newH = abH - newY;
      // Enforce minimums again after clamping
      if (newW < 30) newW = 30;
      if (newH < 20) newH = 20;
    }

    OH.resizeComponent(activeId, newW, newH, newX, newY);
  }

  /* ---- Ghost element (floating label that follows cursor during drag) ---- */
  function showGhost(comp, x, y) {
    ghostEl = document.createElement('div');
    ghostEl.className   = 'drag-ghost';
    ghostEl.textContent = (comp.icon || '') + ' ' + (comp.label || comp.type);
    positionGhost(x, y);
    document.body.appendChild(ghostEl);
  }

  function moveGhost(x, y) {
    if (ghostEl) positionGhost(x, y);
  }

  function positionGhost(x, y) {
    ghostEl.style.left = (x + 14) + 'px';
    ghostEl.style.top  = (y + 14) + 'px';
  }

  function removeGhost() {
    if (ghostEl) { ghostEl.remove(); ghostEl = null; }
  }

  /* ---- Smart Alignment Guides ---- */
  var _guides = [];

  function showGuide(dir, pos) {
    var canvasEl = document.getElementById('canvas');
    if (!canvasEl) return;
    var guide = document.createElement('div');
    guide.className = 'align-guide align-guide-' + dir;
    if (dir === 'v') {
      guide.style.cssText = 'position:absolute;top:0;bottom:0;width:1px;background:rgba(124,92,252,0.8);pointer-events:none;z-index:9999;left:' + pos + 'px;';
    } else {
      guide.style.cssText = 'position:absolute;left:0;right:0;height:1px;background:rgba(124,92,252,0.8);pointer-events:none;z-index:9999;top:' + pos + 'px;';
    }
    canvasEl.appendChild(guide);
    _guides.push(guide);
  }

  function clearAlignGuides() {
    _guides.forEach(function(g) { if (g.parentNode) g.parentNode.removeChild(g); });
    _guides = [];
  }
})();
