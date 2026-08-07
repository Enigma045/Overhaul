(function() {
  'use strict';
  const OH = window.OH = window.OH || {};

  let activeAnimIdx = -1;
  let activeKfIdx = -1;
  let renderTimer = null; // module-level so it survives re-renders

  // Fix 9: called when a different component is selected so indices don't bleed across
  OH._resetAnimationIndices = function () {
    activeAnimIdx = -1;
    activeKfIdx = -1;
  };

  OH._initAnimationEditor = function(comp) {
    const container = document.getElementById('animation-editor-container');
    if (!container) return;

    if (!comp) {
      container.innerHTML = '<div style="padding:16px;color:var(--text-muted);text-align:center;">Select a component to edit animations.</div>';
      return;
    }

    if (!comp.animations) {
      comp.animations = [];
    }

    // Default selection
    if (comp.animations.length === 0) {
      activeAnimIdx = -1;
      activeKfIdx = -1;
    } else {
      if (activeAnimIdx < 0 || activeAnimIdx >= comp.animations.length) activeAnimIdx = 0;
      if (activeAnimIdx >= 0) {
        if (activeKfIdx < 0 || activeKfIdx >= comp.animations[activeAnimIdx].keyframes.length) {
          activeKfIdx = 0;
        }
      }
    }

    renderEditor(container, comp);
  };

  function renderEditor(container, comp) {
    let html = '';
    
    // Header & List
    html += '<div class="prop-group">';
    html += '<div class="prop-group-title" style="display:flex;justify-content:space-between;align-items:center;">';
    html += '<span>Animations (' + comp.animations.length + ')</span>';
    html += '<button class="btn btn-sm" id="btn-add-anim" style="padding:2px 8px">+</button>';
    html += '</div>';

    if (comp.animations.length === 0) {
      html += '<div style="font-size:12px;color:var(--text-muted);">No animations added.</div>';
    } else {
      html += '<div style="display:flex;flex-direction:column;gap:4px;margin-bottom:12px;">';
      comp.animations.forEach((anim, i) => {
        const isSel = i === activeAnimIdx;
        html += '<div class="anim-item ' + (isSel ? 'active' : '') + '" data-idx="' + i + '" style="display:flex;justify-content:space-between;padding:4px 8px;background:var(--bg-hover);border:1px solid '+(isSel?'var(--accent)':'transparent')+';border-radius:4px;cursor:pointer;">';
        html += '<span style="font-size:12px">' + (anim.name || ('Anim ' + (i+1))) + ' (' + anim.trigger + ')</span>';
        html += '<button class="btn-remove-anim" data-idx="' + i + '" style="background:none;border:none;color:var(--danger);cursor:pointer;">×</button>';
        html += '</div>';
      });
      html += '</div>';
    }
    html += '</div>';

    // Active Animation Editor
    if (activeAnimIdx >= 0 && activeAnimIdx < comp.animations.length) {
      const anim = comp.animations[activeAnimIdx];
      
      html += '<div class="prop-group" style="border-top:1px solid var(--border-default);padding-top:12px;">';
      html += '<div class="prop-row"><label>Trigger</label><select id="anim-trigger"><option value="load" '+(anim.trigger==='load'?'selected':'')+'>On Load</option><option value="hover" '+(anim.trigger==='hover'?'selected':'')+'>On Hover</option><option value="click" '+(anim.trigger==='click'?'selected':'')+'>On Click</option><option value="focus" '+(anim.trigger==='focus'?'selected':'')+'>On Focus</option><option value="scroll-entry" '+(anim.trigger==='scroll-entry'?'selected':'')+'>On Scroll Entry</option><option value="scroll-progress" '+(anim.trigger==='scroll-progress'?'selected':'')+'>On Scroll Progress</option></select></div>';
      html += '<div class="prop-row"><label>Duration (s)</label><input type="number" id="anim-duration" value="'+(anim.duration)+'" step="0.1" min="0.1"></div>';
      html += '<div class="prop-row"><label>Easing</label><select id="anim-easing"><option value="ease" '+(anim.easing==='ease'?'selected':'')+'>ease</option><option value="linear" '+(anim.easing==='linear'?'selected':'')+'>linear</option><option value="ease-in-out" '+(anim.easing==='ease-in-out'?'selected':'')+'>ease-in-out</option></select></div>';
      html += '<div class="prop-row"><label>Loop</label><select id="anim-loop"><option value="0" '+((!anim.loop||anim.loop===0||anim.loop==="0")?'selected':'')+'>No Loop</option><option value="infinite" '+(anim.loop==="infinite"?'selected':'')+'>Infinite &#x221e;</option><option value="2" '+(anim.loop==="2"?'selected':'')+'>2&times;</option><option value="3" '+(anim.loop==="3"?'selected':'')+'>3&times;</option><option value="5" '+(anim.loop==="5"?'selected':'')+'>5&times;</option></select></div>';
      html += '<div class="prop-row"><label>Delay (s)</label><input type="number" id="anim-delay" value="'+(anim.delay||0)+'" step="0.1" min="0" max="30"></div>';
      html += '<div class="prop-row"><label>Pause btw loops (s)</label><input type="number" id="anim-loop-pause" value="'+(anim.loopPause||0)+'" step="0.1" min="0" max="10"></div>';
      html += '<div class="prop-row"><label>Direction</label><select id="anim-direction"><option value="normal" '+((!anim.direction||anim.direction==="normal")?'selected':'')+'>Normal</option><option value="reverse" '+(anim.direction==="reverse"?'selected':'')+'>Reverse</option><option value="alternate" '+(anim.direction==="alternate"?'selected':'')+'>Alternate ↔</option><option value="alternate-reverse" '+(anim.direction==="alternate-reverse"?'selected':'')+'>Alt-Reverse ↔</option></select></div>';
      // animation-composition — how values layer when multiple animations target the same property
      var animCompo_ = anim.composition || 'replace';
      html += '<div class="prop-row"><label title="Controls how keyframe values layer when multiple animations target the same property at the same time.">Composition ⓘ</label><select id="anim-composition"><option value="replace" '+(animCompo_==='replace'?'selected':'')+'>replace</option><option value="add" '+(animCompo_==='add'?'selected':'')+'>add</option><option value="accumulate" '+(animCompo_==='accumulate'?'selected':'')+'>accumulate</option></select></div>';
      // Scroll-timeline extras — shown when trigger is scroll-progress
      if (anim.trigger === 'scroll-progress') {
        var scrollRangeStart_ = anim.scrollRangeStart !== undefined ? anim.scrollRangeStart : 'cover 0%';
        var scrollRangeEnd_   = anim.scrollRangeEnd   !== undefined ? anim.scrollRangeEnd   : 'cover 100%';
        html += '<div style="padding:8px;background:var(--bg-dark);border-radius:6px;margin-top:4px;">';
        html += '<div style="font-size:10px;font-weight:600;color:var(--text-muted);letter-spacing:0.5px;margin-bottom:6px;">SCROLL TIMELINE</div>';
        html += '<div class="prop-row"><label style="font-size:11px;">Range start</label><input type="text" id="anim-scroll-range-start" value="'+scrollRangeStart_+'" placeholder="cover 0%" style="font-size:11px;"></div>';
        html += '<div class="prop-row"><label style="font-size:11px;">Range end</label><input type="text" id="anim-scroll-range-end" value="'+scrollRangeEnd_+'" placeholder="cover 100%" style="font-size:11px;"></div>';
        html += '<div style="font-size:10px;color:var(--text-muted);margin-top:4px;line-height:1.4;">Uses <code style="font-size:10px;background:var(--bg-hover);padding:1px 3px;border-radius:2px;">animation-timeline: scroll(root)</code><br>Keywords: cover · contain · entry · exit + % or px</div>';
        html += '</div>';
      }
      // Chain-after: pick another animation on same comp to fire after this one finishes
      var chainOpts = '<option value="">— None —</option>';
      comp.animations.forEach(function(a, ci) {
        if (ci !== activeAnimIdx) {
          var chainLabel = (a.name || ('Anim ' + (ci + 1))) + ' (' + (a.trigger || 'load') + ')';
          chainOpts += '<option value="' + ci + '" ' + (anim.chainAfter === ci ? 'selected' : '') + '>' + chainLabel + '</option>';
        }
      });
      html += '<div class="prop-row"><label>Chain after →</label><select id="anim-chain">' + chainOpts + '</select></div>';
      
      // Timeline Bar
      html += '<div style="margin-top:16px;">';
      html += '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><label style="font-size:11px;font-weight:600;color:var(--text-muted)">TIMELINE (Double-click to add)</label></div>';
      html += '<div class="timeline-bar" id="timeline-bar" style="position:relative;height:24px;background:var(--bg-dark);border-radius:12px;margin-bottom:8px;cursor:crosshair;">';
      
      // Markers
      anim.keyframes.forEach((kf, i) => {
        const isSel = i === activeKfIdx;
        html += '<div class="kf-marker '+(isSel?'active':'')+'" data-idx="'+i+'" style="position:absolute;top:2px;left:calc('+kf.percent+'% - 10px);width:20px;height:20px;background:'+(isSel?'var(--accent)':'#eaeaf2')+';border:2px solid var(--bg-dark);border-radius:50%;cursor:grab;z-index:'+(isSel?10:1)+';" title="'+kf.percent+'%"></div>';
      });
      
      html += '</div>'; // end timeline bar
      html += '<div style="display:flex;justify-content:space-between;font-size:10px;color:var(--text-muted);"><span>0%</span><span>100%</span></div>';
      html += '</div>';

      // Active Keyframe Properties
      if (activeKfIdx >= 0 && activeKfIdx < anim.keyframes.length) {
        const kf = anim.keyframes[activeKfIdx];
        const props = kf.props || {};
        
        // Base styles merged with keyframe props so the UI inputs reflect current inherited state if not set.
        // Width/height live on comp.size (not comp.styles), so seed them explicitly before spreading.
        const sizeBase = comp.size ? { width: comp.size.width, height: comp.size.height } : {};
        const mergedProps = { ...sizeBase, ...comp.styles, ...props };
        
        html += '<div style="margin-top:16px;padding:8px;background:var(--bg-dark);border-radius:6px;">';
        html += '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><span style="font-size:11px;font-weight:600;">Keyframe @ ' + Math.round(kf.percent) + '%</span>';
        if (kf.percent !== 0 && kf.percent !== 100) {
          html += '<button class="btn-remove-kf" data-idx="'+activeKfIdx+'" style="background:none;border:none;color:var(--danger);cursor:pointer;font-size:12px;">Remove</button>';
        }
        html += '</div>';
        // Per-keyframe easing (animation-timing-function inside the keyframe block)
        var kfEasing = kf.easing || '';
        html += '<div class="prop-row" style="margin-bottom:8px;"><label style="font-size:11px;">Step easing</label>';
        html += '<select id="kf-easing"><option value="" '+(kfEasing===''?'selected':'')+'>— Inherit —</option><option value="ease" '+(kfEasing==="ease"?'selected':'')+'>ease</option><option value="linear" '+(kfEasing==="linear"?'selected':'')+'>linear</option><option value="ease-in" '+(kfEasing==="ease-in"?'selected':'')+'>ease-in</option><option value="ease-out" '+(kfEasing==="ease-out"?'selected':'')+'>ease-out</option><option value="ease-in-out" '+(kfEasing==="ease-in-out"?'selected':'')+'>ease-in-out</option><option value="step-start" '+(kfEasing==="step-start"?'selected':'')+'>step-start</option><option value="step-end" '+(kfEasing==="step-end"?'selected':'')+'>step-end</option></select>';
        html += '</div>';

        // Render the standalone keyframe style panel
        html += OH.renderKeyframeStylePanel(mergedProps);
        
        html += '</div>';
      }
      
      // Apply Changes + Preview buttons
      html += '<div style="margin-top:16px;padding-top:12px;border-top:1px solid var(--border-default);display:flex;gap:8px;">';
      html += '<button class="btn btn-primary" id="btn-apply-anim" style="flex:1;padding:8px;font-size:12px;letter-spacing:0.5px;">✓ Apply Changes</button>';
      html += '<button class="btn" id="btn-preview-anim" style="padding:8px 12px;font-size:12px;">▶</button>';
      html += '</div>';

      html += '</div>'; // end prop-group
    }

    container.innerHTML = html;
    bindEvents(container, comp);
  }

  function bindEvents(container, comp) {
    const save = (skipRerender) => {
      if (skipRerender) {
        // Live edit: update state + canvas preview silently — no history push,
        // no state:changed event, no re-render of the editor panel, cancel any pending timer
        OH.updateComponentAnimations(comp.id, comp.animations, true /*silent*/);
        clearTimeout(renderTimer);
        renderTimer = null;
      } else {
        // Committed change (add/remove anim, keyframe drag, select): full save + re-render
        OH.updateComponentAnimations(comp.id, comp.animations);
        clearTimeout(renderTimer);
        renderTimer = setTimeout(() => {
          renderTimer = null;
          renderEditor(container, OH.getComponent(comp.id));
        }, 50);
      }
    };

    // Add Animation
    const btnAddAnim = container.querySelector('#btn-add-anim');
    if (btnAddAnim) {
      btnAddAnim.onclick = () => {
        comp.animations.push({
          name: 'Anim ' + (comp.animations.length + 1),
          trigger: 'load',
          duration: 1.0,
          easing: 'ease',
          loop: 'infinite',
          delay: 0,
          loopPause: 0,
          direction: 'alternate',
          keyframes: [
            { percent: 0, props: { transformX: '0', transformY: '0', transformRotate: '0', transformScale: '1', opacity: '1' } },
            { percent: 100, props: { transformX: '100', transformY: '0', transformRotate: '0', transformScale: '1', opacity: '1' } }
          ]
        });
        activeAnimIdx = comp.animations.length - 1;
        activeKfIdx = 0;
        save();
      };
    }

    // Select/Remove Animation
    container.querySelectorAll('.anim-item').forEach(el => {
      el.onclick = (e) => {
        if (e.target.classList.contains('btn-remove-anim')) {
          const idx = parseInt(e.target.getAttribute('data-idx'), 10);
          comp.animations.splice(idx, 1);
          if (activeAnimIdx >= comp.animations.length) activeAnimIdx = Math.max(0, comp.animations.length - 1);
          if (comp.animations.length === 0) activeAnimIdx = -1;
          activeKfIdx = 0;
          save();
        } else {
          activeAnimIdx = parseInt(el.getAttribute('data-idx'), 10);
          activeKfIdx = 0;
          save();
        }
      };
    });

    if (activeAnimIdx < 0 || activeAnimIdx >= comp.animations.length) return;
    const anim = comp.animations[activeAnimIdx];

    // Apply Changes button — reads all animation-level fields at once and saves
    const btnApply = container.querySelector('#btn-apply-anim');
    if (btnApply) {
      btnApply.onclick = () => {
        const trig = container.querySelector('#anim-trigger');
        const dur = container.querySelector('#anim-duration');
        const eas = container.querySelector('#anim-easing');
        const loopSel = container.querySelector('#anim-loop');
        const delayInp = container.querySelector('#anim-delay');
        const loopPauseInp = container.querySelector('#anim-loop-pause');
        const dirSel = container.querySelector('#anim-direction');
        const chainSel = container.querySelector('#anim-chain');
        const compoSel = container.querySelector('#anim-composition');
        const scrollRangeStartInp = container.querySelector('#anim-scroll-range-start');
        const scrollRangeEndInp   = container.querySelector('#anim-scroll-range-end');
        const kfEasingEl = container.querySelector('#kf-easing');

        if (trig)          anim.trigger    = trig.value;
        if (dur)           anim.duration   = parseFloat(dur.value) || 1;
        if (eas)           anim.easing     = eas.value;
        if (loopSel)       anim.loop       = loopSel.value;
        if (delayInp)      anim.delay      = parseFloat(delayInp.value) || 0;
        if (loopPauseInp)  anim.loopPause  = parseFloat(loopPauseInp.value) || 0;
        if (dirSel)        anim.direction  = dirSel.value;
        if (chainSel)      anim.chainAfter = chainSel.value === '' ? undefined : parseInt(chainSel.value, 10);
        if (compoSel)      anim.composition = compoSel.value;
        if (scrollRangeStartInp) anim.scrollRangeStart = scrollRangeStartInp.value.trim();
        if (scrollRangeEndInp)   anim.scrollRangeEnd   = scrollRangeEndInp.value.trim();

        // Keyframe-level fields
        if (activeKfIdx >= 0 && activeKfIdx < anim.keyframes.length) {
          const kf = anim.keyframes[activeKfIdx];
          if (kfEasingEl) kf.easing = kfEasingEl.value || undefined;
          // Collect all data-kf-prop inputs into kf.props
          container.querySelectorAll('[data-kf-prop]').forEach(inp => {
            const key = inp.getAttribute('data-kf-prop');
            if (inp.type === 'color') return; // colour is handled by the paired text input
            kf.props[key] = inp.value;
          });
          // Gradient textareas
          container.querySelectorAll('.kf-gradient-textarea').forEach(ta => {
            const wrapper = ta.closest('.kf-bg-wrapper');
            if (wrapper) {
              const key = wrapper.getAttribute('data-kf-bg-key');
              if (ta.value.trim()) kf.props[key] = ta.value.trim();
            }
          });
        }

        // Visual feedback on the button
        btnApply.textContent = '✓ Saved';
        btnApply.disabled = true;
        setTimeout(() => {
          btnApply.textContent = '✓ Apply Changes';
          btnApply.disabled = false;
        }, 1000);

        save();
      };
    }

    // Preview button — restarts the selected animation on the canvas element
    const btnPreview = container.querySelector('#btn-preview-anim');
    if (btnPreview) {
      btnPreview.onclick = () => {
        const idx = activeAnimIdx;
        const animName = 'preview-' + comp.id + '-anim-' + idx;
        const canvasEl = document.querySelector('.canvas-component[data-id="' + comp.id + '"] .canvas-component-inner');
        if (!canvasEl) return;

        // Flash button
        btnPreview.textContent = '⏳ Playing...';
        btnPreview.disabled = true;

        // Force restart by removing animation, reflowing, then re-applying
        const loopCount = anim.loop || 0;
        const iterCount = (loopCount === 'infinite' || loopCount === 0) ? loopCount || 1 : parseInt(loopCount, 10);
        const iterStr = iterCount === 'infinite' ? 'infinite' : (iterCount > 1 ? iterCount : 1);
        const delayVal = anim.delay || 0;
        canvasEl.style.animation = 'none';
        void canvasEl.offsetWidth; // reflow
        canvasEl.style.animation = animName + ' ' + (anim.duration || 1) + 's ' + (anim.easing || 'ease') + ' ' + delayVal + 's ' + iterStr + (iterStr === 'infinite' ? '' : ' forwards');

        const totalMs = (delayVal + (anim.duration || 1) * (iterStr === 'infinite' ? 3 : iterStr)) * 1000 + 100;
        setTimeout(() => {
          btnPreview.textContent = '▶ Preview Animation';
          btnPreview.disabled = false;
        }, totalMs);
      };
    }

    // Timeline logic
    const bar = container.querySelector('#timeline-bar');
    if (bar) {
      // Add Keyframe on double-click
      bar.ondblclick = (e) => {
        if (e.target.classList.contains('kf-marker')) return; // Ignore clicks directly on markers
        
        const rect = bar.getBoundingClientRect();
        let p = ((e.clientX - rect.left) / rect.width) * 100;
        p = Math.round(Math.max(0, Math.min(100, p)));
        
        // Clone props from currently active keyframe (or empty if none active)
        const baseProps = (activeKfIdx >= 0 && activeKfIdx < anim.keyframes.length) 
          ? JSON.parse(JSON.stringify(anim.keyframes[activeKfIdx].props)) 
          : { transformX: '0', transformY: '0', transformRotate: '0', transformScale: '1', opacity: '1' };
          
        anim.keyframes.push({ percent: p, props: baseProps });
        anim.keyframes.sort((a, b) => a.percent - b.percent);
        activeKfIdx = anim.keyframes.findIndex(k => k.percent === p && JSON.stringify(k.props) === JSON.stringify(baseProps));
        save();
      };

      // Drag markers
      let draggingIdx = -1;
      const markers = container.querySelectorAll('.kf-marker');
      
      markers.forEach(marker => {
        marker.onmousedown = (e) => {
          e.stopPropagation();
          draggingIdx = parseInt(marker.getAttribute('data-idx'), 10);
          activeKfIdx = draggingIdx;
          
          // Visually update active state without destroying the DOM node
          markers.forEach(m => {
            m.classList.remove('active');
            m.style.background = '#eaeaf2';
            m.style.zIndex = '1';
          });
          marker.classList.add('active');
          marker.style.background = 'var(--accent)';
          marker.style.zIndex = '10';
          
          const onMove = (ev) => {
            if (draggingIdx < 0) return;
            const rect = bar.getBoundingClientRect();
            let p = ((ev.clientX - rect.left) / rect.width) * 100;
            p = Math.max(0, Math.min(100, p));
            // Snap to ends
            if (p < 3) p = 0;
            if (p > 97) p = 100;
            
            anim.keyframes[draggingIdx].percent = Math.round(p);
            marker.style.left = `calc(${p}% - 10px)`;
            marker.title = Math.round(p) + '%';
          };
          
          const onUp = () => {
            document.removeEventListener('mousemove', onMove);
            document.removeEventListener('mouseup', onUp);
            // Sort keyframes on release
            const kfToTrack = anim.keyframes[draggingIdx];
            anim.keyframes.sort((a, b) => a.percent - b.percent);
            activeKfIdx = anim.keyframes.indexOf(kfToTrack);
            draggingIdx = -1;
            save();
          };
          
          document.addEventListener('mousemove', onMove);
          document.addEventListener('mouseup', onUp);
        };
      });
    }

    // Keyframe Props — all field reading is now deferred to the Apply Changes button.
    // Only structural actions (remove keyframe, gradient type switch) still save immediately.
    if (activeKfIdx >= 0 && activeKfIdx < anim.keyframes.length) {
      const kf = anim.keyframes[activeKfIdx];

      const btnRemoveKf = container.querySelector('.btn-remove-kf');
      if (btnRemoveKf) {
        btnRemoveKf.onclick = () => {
          anim.keyframes.splice(activeKfIdx, 1);
          activeKfIdx = Math.max(0, activeKfIdx - 1);
          save();
        };
      }

      // Gradient type switcher still needs immediate save so the panel re-renders with the right inputs
      OH.bindKeyframeStylePanel(container, kf.props, function(key, val) {
        if (key === '__rerender__') { save(); } // gradient type switch → re-render only
        // All other changes are now deferred to Apply Changes — do nothing here
      });
    }
  }

})();
