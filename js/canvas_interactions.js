/* ================================================================
   OverHall — Canvas Interactions
   Handles lasso selection, component interactions, and events.
   ================================================================ */
(function () {
  'use strict';
  const OH = (window.OH = window.OH || {});

  OH.setupLassoSelection = function (canvasEl) {
    let lassoEl = null;
    let lassoStart = null;

    canvasEl.addEventListener('mousedown', function (e) {
      if (e.target !== canvasEl) return; // only on empty canvas
      OH.deselectAll();

      // Start lasso
      const rect = canvasEl.getBoundingClientRect();
      const zoom = OH.canvasZoom || 1;
      lassoStart = {
        x: (e.clientX - rect.left) / zoom,
        y: (e.clientY - rect.top)  / zoom
      };

      lassoEl = document.createElement('div');
      lassoEl.id = 'lasso-rect';
      lassoEl.style.cssText =
        'position:absolute;border:1.5px dashed var(--accent,#7c5cfc);' +
        'background:rgba(124,92,252,0.08);pointer-events:none;z-index:9999;' +
        'left:' + lassoStart.x + 'px;top:' + lassoStart.y + 'px;width:0;height:0;';
      canvasEl.appendChild(lassoEl);
      e.preventDefault();
    });

    document.addEventListener('mousemove', function (e) {
      if (!lassoEl || !lassoStart) return;
      const rect = canvasEl.getBoundingClientRect();
      const zoom = OH.canvasZoom || 1;
      const curX = (e.clientX - rect.left) / zoom;
      const curY = (e.clientY - rect.top)  / zoom;
      const x = Math.min(lassoStart.x, curX);
      const y = Math.min(lassoStart.y, curY);
      const w = Math.abs(curX - lassoStart.x);
      const h = Math.abs(curY - lassoStart.y);
      lassoEl.style.left   = x + 'px';
      lassoEl.style.top    = y + 'px';
      lassoEl.style.width  = w + 'px';
      lassoEl.style.height = h + 'px';
    });

    document.addEventListener('mouseup', function (e) {
      if (!lassoEl || !lassoStart) return;
      const rect = canvasEl.getBoundingClientRect();
      const zoom = OH.canvasZoom || 1;
      const curX = (e.clientX - rect.left) / zoom;
      const curY = (e.clientY - rect.top)  / zoom;
      const selX = Math.min(lassoStart.x, curX);
      const selY = Math.min(lassoStart.y, curY);
      const selW = Math.abs(curX - lassoStart.x);
      const selH = Math.abs(curY - lassoStart.y);

      // Only activate if dragged more than 4px (not just a click)
      if (selW > 4 || selH > 4) {
        const hit = [];
        OH.getTopLevelComponents().forEach(function (comp) {
          if (comp.locked) return;
          const cx = comp.position.x, cy = comp.position.y;
          const cw = comp.size.width,  ch = comp.size.height;
          // Overlap check
          if (cx < selX + selW && cx + cw > selX &&
              cy < selY + selH && cy + ch > selY) {
            hit.push(comp.id);
          }
        });
        if (hit.length === 1) {
          OH.selectComponent(hit[0]);
        } else if (hit.length > 1 && OH.toggleSelectComponent) {
          // Use the multi-select mechanism
          hit.forEach(function(id) { OH.toggleSelectComponent(id); });
        }
      }

      lassoEl.remove();
      lassoEl = null;
      lassoStart = null;
    });
  };

  OH.setupInteractionTriggers = function (wrapper, inner, comp) {
    if (comp.animations && comp.animations.length > 0) {
      comp.animations.forEach((anim, idx) => {
        const animName = 'preview-' + comp.id + '-anim-' + idx;
        const duration = anim.duration || 1;
        const easing = anim.easing || 'ease';
        const loopCount = anim.loop || 0;
        const iterStr = (loopCount === 'infinite') ? 'infinite' : (parseInt(loopCount, 10) > 1 ? String(loopCount) : '1');
        const delayVal = anim.delay || 0;
        const fillMode = (iterStr === 'infinite') ? 'none' : 'forwards';
        const dirVal = anim.direction || 'normal';
        const buildAnimStr = () => animName + ' ' + duration + 's ' + easing + ' ' + delayVal + 's ' + iterStr + ' ' + fillMode + ' ' + dirVal;
        // Chain-after: when this animation ends, fire the next one
        const setupChain = (el, targetAnim) => {
          if (targetAnim === undefined || targetAnim === null) return;
          const chainAnim = comp.animations[targetAnim];
          if (!chainAnim) return;
          const chainName = 'preview-' + comp.id + '-anim-' + targetAnim;
          const chainDur = chainAnim.duration || 1;
          const chainEase = chainAnim.easing || 'ease';
          const chainIter = (chainAnim.loop === 'infinite') ? 'infinite' : (parseInt(chainAnim.loop||0,10)>1?String(chainAnim.loop):'1');
          const chainFill = chainIter === 'infinite' ? 'none' : 'forwards';
          const chainDir = chainAnim.direction || 'normal';
          const handler = () => {
            el.removeEventListener('animationend', handler);
            el.style.animation = 'none';
            void el.offsetWidth;
            el.style.animation = chainName + ' ' + chainDur + 's ' + chainEase + ' 0s ' + chainIter + ' ' + chainFill + ' ' + chainDir;
          };
          el.addEventListener('animationend', handler);
        };
        
        if (anim.trigger === 'click') {
          wrapper.addEventListener('click', function(e) {
            e.stopPropagation();
            inner.style.animation = 'none';
            void inner.offsetWidth;
            inner.style.animation = buildAnimStr();
            setupChain(inner, anim.chainAfter);
          });
        } else if (anim.trigger === 'hover') {
          wrapper.addEventListener('mouseenter', function() {
            inner.style.animation = 'none';
            void inner.offsetWidth;
            inner.style.animation = buildAnimStr();
            setupChain(inner, anim.chainAfter);
          });
          wrapper.addEventListener('mouseleave', function() {
            inner.style.animation = '';
          });
        } else if (anim.trigger === 'focus') {
          wrapper.setAttribute('tabindex', '0');
          wrapper.addEventListener('focus', function() {
            inner.style.animation = 'none';
            void inner.offsetWidth;
            inner.style.animation = buildAnimStr();
          });
          wrapper.addEventListener('blur', function() {
            inner.style.animation = '';
          });
        } else if (anim.trigger === 'scroll-entry') {
          const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
              if (entry.isIntersecting) {
                inner.style.animation = 'none';
                void inner.offsetWidth;
                inner.style.animation = buildAnimStr();
                observer.unobserve(wrapper);
              }
            });
          }, {
            root: document.querySelector('.canvas-wrapper'),
            threshold: 0.1
          });
          // Small timeout so DOM elements are mounted and sized correctly
          setTimeout(() => observer.observe(wrapper), 50);
        } else if (anim.trigger === 'scroll-progress') {
          const wrapperScroll = document.querySelector('.canvas-wrapper');
          if (wrapperScroll) {
            const handleScroll = () => {
              const canvasRect = wrapperScroll.getBoundingClientRect();
              const elRect = wrapper.getBoundingClientRect();
              const startScroll = canvasRect.bottom;
              const endScroll = canvasRect.top - elRect.height;
              const currentPos = elRect.top;
              let progress = (startScroll - currentPos) / (startScroll - endScroll);
              progress = Math.max(0, Math.min(1, progress));
              
              inner.style.animation = animName + ' ' + duration + 's ' + easing + ' paused';
              inner.style.animationDelay = '-' + (progress * duration) + 's';
            };
            wrapperScroll.addEventListener('scroll', handleScroll);
            setTimeout(handleScroll, 100);
          }
        }
      });
    }
  };

  OH.setupComponentEvents = function (wrapper, comp) {
    wrapper.addEventListener('mousedown', function (e) {
      if (e.target.classList.contains('resize-handle')) return;
      if (e.target.closest('.canvas-component') !== wrapper) return;
      // Fix 4: locked components cannot be selected or moved
      if (comp.locked) { e.stopPropagation(); return; }
      if (e.shiftKey && OH.toggleSelectComponent) {
        OH.toggleSelectComponent(comp.id);
      } else {
        OH.selectComponent(comp.id);
      }
    });

    wrapper.addEventListener('contextmenu', function (e) {
      e.preventDefault();
      e.stopPropagation();
      OH.selectComponent(comp.id);
      OH.emit('context:open', { x: e.clientX, y: e.clientY, id: comp.id });
    });
  };

})();
