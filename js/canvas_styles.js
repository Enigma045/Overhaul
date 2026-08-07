/* ================================================================
   OverHall — Canvas Styles
   Handles visual styling, layout application, and dynamic CSS.
   ================================================================ */
(function () {
  'use strict';
  const OH = (window.OH = window.OH || {});

  /* ---- Apply visual (non-layout) styles to the inner div ---- */
  OH.applyVisualStyles = function (el, comp) {
    const s = comp.styles || {};
    const bg = s.backgroundColor || 'transparent';
    // Support gradients
    if (bg.startsWith('linear-gradient') || bg.startsWith('radial-gradient') || bg.startsWith('conic-gradient')) {
      el.style.background = bg;
      el.style.backgroundColor = '';
    } else {
      el.style.background = '';
      el.style.backgroundColor = bg;
    }
    el.style.color      = s.color      || '#e8e8f0';
    el.style.fontSize   = (s.fontSize   || '14') + (s.fontSizeUnit || 'px');
    el.style.fontFamily = s.fontFamily  || 'Inter';
    el.style.fontWeight = s.fontWeight  || '400';
    el.style.textAlign  = s.textAlign   || 'left';

    el.style.borderTop = (s.borderTopWidth || '0') + 'px ' + (s.borderTopStyle || 'solid') + ' ' + (s.borderTopColor || 'transparent');
    el.style.borderRight = (s.borderRightWidth || '0') + 'px ' + (s.borderRightStyle || 'solid') + ' ' + (s.borderRightColor || 'transparent');
    el.style.borderBottom = (s.borderBottomWidth || '0') + 'px ' + (s.borderBottomStyle || 'solid') + ' ' + (s.borderBottomColor || 'transparent');
    el.style.borderLeft = (s.borderLeftWidth || '0') + 'px ' + (s.borderLeftStyle || 'solid') + ' ' + (s.borderLeftColor || 'transparent');

    el.style.borderTopLeftRadius = (s.borderTopLeftRadius || '0') + 'px';
    el.style.borderTopRightRadius = (s.borderTopRightRadius || '0') + 'px';
    el.style.borderBottomRightRadius = (s.borderBottomRightRadius || '0') + 'px';
    el.style.borderBottomLeftRadius = (s.borderBottomLeftRadius || '0') + 'px';

    const pt = s.paddingTop    || '0';
    const pr = s.paddingRight  || '0';
    const pb = s.paddingBottom || '0';
    const pl = s.paddingLeft   || '0';
    el.style.padding = pt + 'px ' + pr + 'px ' + pb + 'px ' + pl + 'px';

    el.style.boxShadow =
      (s.boxShadowX     || '0') + 'px ' +
      (s.boxShadowY     || '0') + 'px ' +
      (s.boxShadowBlur  || '0') + 'px ' +
      (s.boxShadowSpread|| '0') + 'px ' +
      (s.boxShadowColor || 'transparent');

    el.style.opacity = s.opacity || '1';
    
    let transform = '';
    if (s.transformX !== undefined || s.transformY !== undefined) transform += 'translate(' + (s.transformX||0) + 'px, ' + (s.transformY||0) + 'px) ';
    if (s.transformRotate !== undefined && s.transformRotate !== '0') transform += 'rotate(' + s.transformRotate + 'deg) ';
    if (s.transformScale !== undefined && s.transformScale !== '1') transform += 'scale(' + s.transformScale + ') ';
    el.style.transform = transform.trim();

    // Glassmorphism / Appearance
    var backdropParts = [];
    if (s.backdropBlur && parseFloat(s.backdropBlur) > 0) backdropParts.push('blur(' + parseFloat(s.backdropBlur) + 'px)');
    if (s.backdropBrightness && parseFloat(s.backdropBrightness) > 0 && parseFloat(s.backdropBrightness) !== 100) backdropParts.push('brightness(' + (parseFloat(s.backdropBrightness) / 100) + ')');
    var bdFilter = backdropParts.length ? backdropParts.join(' ') : '';
    el.style.backdropFilter = bdFilter;
    el.style.webkitBackdropFilter = bdFilter; // Safari support
    // NOTE: mix-blend-mode is intentionally NOT applied here.
    // It is applied to the OUTER wrapper in canvas_nodes.js so it blends
    // with sibling canvas components. Setting it on inner div breaks blending.
    el.style.mixBlendMode = '';
    // If backdrop-filter is active, ensure overflow is visible so the blur shows through
    if (bdFilter) {
      el.style.overflow = 'visible';
    }

    // CSS Transitions
    if (comp.transitions && comp.transitions.length > 0) {
      el.style.transition = comp.transitions.map(function(t){
        return (t.property||'all') + ' ' + (t.duration||'0.3') + 's ' + (t.easing||'ease') + ' ' + (t.delay||'0') + 's';
      }).join(', ');
    } else {
      el.style.transition = '';
    }
  };

  /* ---- Apply layout (flex/grid) to inner div of containers ---- */
  OH.applyLayout = function (el, lay) {
    if (!lay) return;
    if (lay.display) {
      el.style.display = lay.display;
    }
    if (lay.display === 'flex' || lay.display === 'inline-flex') {
      el.style.flexDirection  = lay.flexDirection  || 'row';
      el.style.justifyContent = lay.justifyContent || 'flex-start';
      el.style.alignItems     = lay.alignItems     || 'stretch';
      el.style.gap            = (lay.gap || '0') + 'px';
      el.style.flexWrap       = lay.flexWrap || 'wrap';
    }
    if (lay.display === 'grid' || lay.display === 'inline-grid') {
      if (lay.gridTemplateColumns) el.style.gridTemplateColumns = lay.gridTemplateColumns;
      if (lay.gridTemplateRows)    el.style.gridTemplateRows    = lay.gridTemplateRows;
      el.style.gap = (lay.gap || '0') + 'px';
    }
    if (lay.overflow) {
      el.style.overflow = lay.overflow;
    }
  };

  /* ---- Apply CSS animation to wrapper ---- */
  OH.applyAnimation = function (el, comp) {
    if (!comp.animations || comp.animations.length === 0) {
      el.style.animation = '';
      return;
    }
    
    // For preview, we only automatically play animations triggered on 'load'
    const loadAnim = comp.animations.find(a => a.trigger === 'load');
    if (loadAnim) {
      const idx = comp.animations.indexOf(loadAnim);
      const animName = 'preview-' + comp.id + '-anim-' + idx;
      el.style.animation = 'none'; // reset to re-trigger
      
      // Force reflow to restart animation on next frame
      void el.offsetWidth;
      
      const _iter = (loadAnim.loop === 'infinite') ? 'infinite' : (parseInt(loadAnim.loop||0,10)>1?String(loadAnim.loop):'1');
      const _fill = (_iter === 'infinite') ? 'none' : 'forwards';
      const _delay = loadAnim.delay || 0;
      const _dir = loadAnim.direction || 'normal';
      el.style.animation = animName + ' ' + (loadAnim.duration||1) + 's ' + (loadAnim.easing||'ease') + ' ' + _delay + 's ' + _iter + ' ' + _fill + ' ' + _dir;
      // animation-composition (layer without conflicts)
      if (loadAnim.composition && loadAnim.composition !== 'replace') {
        el.style.animationComposition = loadAnim.composition;
      } else {
        el.style.animationComposition = '';
      }
      // Chain-after for load trigger
      if (loadAnim.chainAfter !== undefined) {
        const chainIdx = loadAnim.chainAfter;
        const chainAnim = comp.animations[chainIdx];
        if (chainAnim) {
          const chainName = 'preview-' + comp.id + '-anim-' + chainIdx;
          const chainIter = (chainAnim.loop === 'infinite') ? 'infinite' : (parseInt(chainAnim.loop||0,10)>1?String(chainAnim.loop):'1');
          const chainFill = chainIter === 'infinite' ? 'none' : 'forwards';
          const chainDir = chainAnim.direction || 'normal';
          const onEnd = () => {
            el.removeEventListener('animationend', onEnd);
            el.style.animation = 'none';
            void el.offsetWidth;
            el.style.animation = chainName + ' ' + (chainAnim.duration||1) + 's ' + (chainAnim.easing||'ease') + ' 0s ' + chainIter + ' ' + chainFill + ' ' + chainDir;
          };
          el.addEventListener('animationend', onEnd);
        }
      }
    } else {
      el.style.animation = '';
    }
  };

  /* ---- Inject dynamic styles (keyframes + hover) for canvas preview ---- */
  OH.injectDynamicStyles = function () {
    let styleTag = document.getElementById('oh-dynamic-styles');
    if (!styleTag) {
      styleTag = document.createElement('style');
      styleTag.id = 'oh-dynamic-styles';
      document.head.appendChild(styleTag);
    }
    
    let css = '';
    const comps = OH.getComponents();

    // @property --oh-angle — inject once if any keyframe uses spin-gradient
    const needsOhAngle = comps.some(comp =>
      (comp.animations || []).some(anim =>
        anim.keyframes.some(kf => kf.props && (kf.props.backgroundColor === '__spin-gradient__' || kf.props.ohAngle !== undefined))
      )
    );
    if (needsOhAngle) {
      css += '@property --oh-angle {\n  syntax: "<angle>";\n  initial-value: 0deg;\n  inherits: false;\n}\n';
    }

    comps.forEach(comp => {
      // Hover states
      if (comp.hoverStyles && Object.keys(comp.hoverStyles).length > 0) {
        css += '#canvas .canvas-component[data-id="' + comp.id + '"]:hover > .canvas-component-inner {\n';
        var hLines = OH.generateCSSLines(comp.hoverStyles);
        hLines.forEach(l => {
          var line = l.trim();
          if (line && line.endsWith(';')) {
            line = line.substring(0, line.length - 1) + ' !important;';
          }
          css += '  ' + line + '\n';
        });
        css += '}\n';
      }

      // ::before pseudo-element
      if (comp.beforeStyles && Object.keys(comp.beforeStyles).length > 0) {
        css += '#canvas .canvas-component[data-id="' + comp.id + '"] > .canvas-component-inner::before {\n';
        // Emit layout/position props directly so preview matches export
        var bs = comp.beforeStyles;
        if (bs.display) css += '  display: ' + bs.display + ';\n';
        if (bs.position) css += '  position: ' + bs.position + ';\n';
        if (bs.top    !== undefined && bs.top    !== '') css += '  top: '    + bs.top    + ';\n';
        if (bs.right  !== undefined && bs.right  !== '') css += '  right: '  + bs.right  + ';\n';
        if (bs.bottom !== undefined && bs.bottom !== '') css += '  bottom: ' + bs.bottom + ';\n';
        if (bs.left   !== undefined && bs.left   !== '') css += '  left: '   + bs.left   + ';\n';
        if (bs.cssWidth  !== undefined && bs.cssWidth  !== '') css += '  width: '  + bs.cssWidth  + ';\n';
        if (bs.cssHeight !== undefined && bs.cssHeight !== '') css += '  height: ' + bs.cssHeight + ';\n';
        if (bs.zIndex !== undefined && bs.zIndex !== '') css += '  z-index: ' + bs.zIndex + ';\n';
        if (bs.pointerEvents) css += '  pointer-events: ' + bs.pointerEvents + ';\n';
        OH.generateCSSLines(comp.beforeStyles).forEach(l => { css += '  ' + l.trim() + '\n'; });
        if (!comp.beforeStyles.pseudoContent) css += '  content: "";\n';
        css += '}\n';
      }

      // ::after pseudo-element
      if (comp.afterStyles && Object.keys(comp.afterStyles).length > 0) {
        css += '#canvas .canvas-component[data-id="' + comp.id + '"] > .canvas-component-inner::after {\n';
        // Emit layout/position props directly so preview matches export
        var as_ = comp.afterStyles;
        if (as_.display) css += '  display: ' + as_.display + ';\n';
        if (as_.position) css += '  position: ' + as_.position + ';\n';
        if (as_.top    !== undefined && as_.top    !== '') css += '  top: '    + as_.top    + ';\n';
        if (as_.right  !== undefined && as_.right  !== '') css += '  right: '  + as_.right  + ';\n';
        if (as_.bottom !== undefined && as_.bottom !== '') css += '  bottom: ' + as_.bottom + ';\n';
        if (as_.left   !== undefined && as_.left   !== '') css += '  left: '   + as_.left   + ';\n';
        if (as_.cssWidth  !== undefined && as_.cssWidth  !== '') css += '  width: '  + as_.cssWidth  + ';\n';
        if (as_.cssHeight !== undefined && as_.cssHeight !== '') css += '  height: ' + as_.cssHeight + ';\n';
        if (as_.zIndex !== undefined && as_.zIndex !== '') css += '  z-index: ' + as_.zIndex + ';\n';
        if (as_.pointerEvents) css += '  pointer-events: ' + as_.pointerEvents + ';\n';
        OH.generateCSSLines(comp.afterStyles).forEach(l => { css += '  ' + l.trim() + '\n'; });
        if (!comp.afterStyles.pseudoContent) css += '  content: "";\n';
        css += '}\n';
      }

      // Animations
      if (!comp.animations) return;
      comp.animations.forEach((anim, idx) => {
        const animName = 'preview-' + comp.id + '-anim-' + idx;
        css += '@keyframes ' + animName + ' {\n';
        anim.keyframes.forEach(kf => {
          css += '  ' + kf.percent + '% {\n';
          var kfLines = OH.generateCSSLines(kf.props);
          kfLines.forEach(l => {
            css += '  ' + l + '\n';
          });
          if (kf.easing) css += '    animation-timing-function: ' + kf.easing + ';\n';
          css += '  }\n';
        });
        css += '}\n';
      });
    });
    
    styleTag.textContent = css;
  };

  OH.refreshAnimationCSS = OH.injectDynamicStyles;

})();

