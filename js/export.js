/* ================================================================
   OverHall — Code Export
   Generates clean HTML + CSS from canvas components.
   Now supports recursively nested HTML generation.
   ================================================================ */
(function () {
  'use strict';
  const OH = (window.OH = window.OH || {});

  OH.initExport = function () {
    document.addEventListener('click', function (e) {
      if (e.target.classList.contains('modal-overlay') || e.target.classList.contains('modal-close')) {
        closeModal();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeModal();
    });

    // Download as ZIP (HTML + CSS)
    var dlZipBtn = document.getElementById('btn-download-zip');
    if (dlZipBtn) dlZipBtn.addEventListener('click', function() { OH.downloadAsZip(); });

    // Copy selected as HTML snippet
    var snippetBtn = document.getElementById('btn-copy-snippet');
    if (snippetBtn) snippetBtn.addEventListener('click', function() { OH.copySelectedAsSnippet(); });
  };

  function closeModal() {
    var overlay = document.getElementById('export-modal');
    if (overlay) overlay.classList.remove('open');
  }

  OH.openExportModal = function () {
    var overlay = document.getElementById('export-modal');
    if (!overlay) return;

    var allComps = OH.getComponents();
    var topLevel = OH.getTopLevelComponents();
    
    var html = generateHTML(topLevel);
    var css = generateCSS(allComps);

    document.getElementById('export-html').textContent = html;
    document.getElementById('export-css').textContent = css;

    overlay.classList.add('open');
  };

  // Public: generate full self-contained HTML for preview/download
  OH.generateExportHTML = function (isPreview) {
    var allComps = OH.getComponents();
    var topLevel = OH.getTopLevelComponents();
    var html = generateHTML(topLevel);
    var css = generateCSS(allComps, isPreview);
    // Inline CSS into HTML for preview iframe
    return html.replace('<link rel="stylesheet" href="styles.css">', '<style>\n' + css + '\n</style>');
  };

  OH.generateCSSLines = function (s) {
    var lines = [];
    if (!s) return lines;

    // Layout / positioning — emitted first so pseudo-element blocks work
    if (s.display) lines.push('  display: ' + s.display + ';');
    if (s.position) lines.push('  position: ' + s.position + ';');
    if (s.top   !== undefined && s.top   !== '') lines.push('  top: '    + s.top    + ';');
    if (s.right !== undefined && s.right !== '') lines.push('  right: '  + s.right  + ';');
    if (s.bottom !== undefined && s.bottom !== '') lines.push('  bottom: ' + s.bottom + ';');
    if (s.left  !== undefined && s.left  !== '') lines.push('  left: '   + s.left   + ';');
    if (s.cssWidth  !== undefined && s.cssWidth  !== '') lines.push('  width: '  + s.cssWidth  + ';');
    if (s.cssHeight !== undefined && s.cssHeight !== '') lines.push('  height: ' + s.cssHeight + ';');
    if (s.zIndex    !== undefined && s.zIndex    !== '') lines.push('  z-index: ' + s.zIndex + ';');
    if (s.pointerEvents) lines.push('  pointer-events: ' + s.pointerEvents + ';');

    if (s.backgroundColor && s.backgroundColor !== 'transparent') {
      var bg = s.backgroundColor;
      if (bg.startsWith('linear-gradient') || bg.startsWith('radial-gradient') || bg.startsWith('conic-gradient')) {
        lines.push('  background: ' + bg + ';');
      } else {
        lines.push('  background-color: ' + bg + ';');
      }
    }
    if (s.pseudoContent !== undefined && s.pseudoContent !== '') {
      // Harden escaping: handle backslashes first, then double-quotes, then newlines
      var escapedContent = s.pseudoContent
        .replace(/\\/g, '\\\\')
        .replace(/"/g, '\\"')
        .replace(/\n/g, '\\A ');
      lines.push('  content: "' + escapedContent + '";');
    }
    if (s.color) lines.push('  color: ' + s.color + ';');
    if (s.fontSize) lines.push('  font-size: ' + s.fontSize + (s.fontSizeUnit || 'px') + ';');
    if (s.fontFamily) lines.push('  font-family: "' + s.fontFamily + '", sans-serif;');
    if (s.fontWeight) lines.push('  font-weight: ' + s.fontWeight + ';');

    if (s.borderTopWidth || s.borderRightWidth || s.borderBottomWidth || s.borderLeftWidth) {
      lines.push('  border-top: ' + (s.borderTopWidth||0) + 'px ' + (s.borderTopStyle||'solid') + ' ' + (s.borderTopColor||'transparent') + ';');
      lines.push('  border-right: ' + (s.borderRightWidth||0) + 'px ' + (s.borderRightStyle||'solid') + ' ' + (s.borderRightColor||'transparent') + ';');
      lines.push('  border-bottom: ' + (s.borderBottomWidth||0) + 'px ' + (s.borderBottomStyle||'solid') + ' ' + (s.borderBottomColor||'transparent') + ';');
      lines.push('  border-left: ' + (s.borderLeftWidth||0) + 'px ' + (s.borderLeftStyle||'solid') + ' ' + (s.borderLeftColor||'transparent') + ';');
    }
    if (s.borderTopLeftRadius || s.borderTopRightRadius || s.borderBottomRightRadius || s.borderBottomLeftRadius) {
      lines.push('  border-radius: ' + (s.borderTopLeftRadius||0) + 'px ' + (s.borderTopRightRadius||0) + 'px ' + (s.borderBottomRightRadius||0) + 'px ' + (s.borderBottomLeftRadius||0) + 'px;');
    }

    var pad = (s.paddingTop||'0') + 'px ' + (s.paddingRight||'0') + 'px ' + (s.paddingBottom||'0') + 'px ' + (s.paddingLeft||'0') + 'px';
    if (pad !== '0px 0px 0px 0px') lines.push('  padding: ' + pad + ';');

    var marg = (s.marginTop||'0') + 'px ' + (s.marginRight||'0') + 'px ' + (s.marginBottom||'0') + 'px ' + (s.marginLeft||'0') + 'px';
    if (marg !== '0px 0px 0px 0px') lines.push('  margin: ' + marg + ';');

    var shadow = (s.boxShadowX||'0') + 'px ' + (s.boxShadowY||'0') + 'px ' + (s.boxShadowBlur||'0') + 'px ' + (s.boxShadowSpread||'0') + 'px ' + (s.boxShadowColor||'transparent');
    if (shadow !== '0px 0px 0px 0px transparent') lines.push('  box-shadow: ' + shadow + ';');

    if (s.opacity && s.opacity !== '1') lines.push('  opacity: ' + s.opacity + ';');
    if (s.textAlign && s.textAlign !== 'left') lines.push('  text-align: ' + s.textAlign + ';');

    // Glassmorphism / Appearance
    var backdropParts = [];
    if (s.backdropBlur && parseFloat(s.backdropBlur) !== 0) backdropParts.push('blur(' + s.backdropBlur + 'px)');
    if (s.backdropBrightness && parseFloat(s.backdropBrightness) !== 100 && parseFloat(s.backdropBrightness) > 0) backdropParts.push('brightness(' + (parseFloat(s.backdropBrightness) / 100) + ')');
    if (backdropParts.length) lines.push('  backdrop-filter: ' + backdropParts.join(' ') + ';');
    if (s.mixBlendMode && s.mixBlendMode !== 'normal' && s.mixBlendMode !== '') lines.push('  mix-blend-mode: ' + s.mixBlendMode + ';');


    if (s.width) lines.push('  width: ' + s.width + 'px;');
    if (s.height) lines.push('  height: ' + s.height + 'px;');

    var transform = '';
    if (s.transformX !== undefined || s.transformY !== undefined) transform += 'translate(' + (s.transformX||0) + 'px, ' + (s.transformY||0) + 'px) ';
    if (s.transformRotate !== undefined && s.transformRotate !== '0') transform += 'rotate(' + s.transformRotate + 'deg) ';
    if (s.transformScale !== undefined && s.transformScale !== '1') transform += 'scale(' + s.transformScale + ') ';
    if (transform.trim()) lines.push('  transform: ' + transform.trim() + ';');

    // offset-path / motion path
    if (s.offsetPath && s.offsetPath.trim()) {
      lines.push('  offset-path: ' + s.offsetPath.trim() + ';');
      lines.push('  offset-distance: ' + (s.offsetDistance !== undefined ? s.offsetDistance : '0') + '%;');
      if (s.offsetRotate) lines.push('  offset-rotate: ' + s.offsetRotate + ';');
    }

    // @property spin-gradient — emits --oh-angle custom property value; @property registration and background are injected separately
    if (s.backgroundColor === '__spin-gradient__' || s.ohAngle !== undefined) {
      var angle = s.ohAngle !== undefined ? s.ohAngle : '0';
      lines.push('  --oh-angle: ' + angle + 'deg;');
      var stops = s.ohSpinStops || '#7c5cfc, #00d4ff, #7c5cfc';
      lines.push('  background: conic-gradient(from var(--oh-angle), ' + stops + ');');
    }

    return lines;
  };

  function generateHTML(topLevelComps) {
    var indentStep = '  ';
    var lines = [];
    lines.push('<!DOCTYPE html>');
    lines.push('<html lang="en">');
    lines.push('<head>');
    lines.push(indentStep + '<meta charset="UTF-8">');
    lines.push(indentStep + '<meta name="viewport" content="width=device-width, initial-scale=1.0">');
    lines.push(indentStep + '<title>My Design</title>');
    lines.push(indentStep + '<link rel="preconnect" href="https://fonts.googleapis.com">');
    lines.push(indentStep + '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@100..900&display=swap" rel="stylesheet">');
    lines.push(indentStep + '<link rel="stylesheet" href="styles.css">');
    lines.push('</head>');
    lines.push('<body>');
    lines.push(indentStep + '<div class="container">');

    function buildRecursiveHTML(comps, depth) {
      var indent = indentStep.repeat(depth);
      
      comps.forEach(function (comp) {
        // Use comp.id as suffix — it is already unique and collision-free.
        // Format: customClass or oh-{type}_{id}
        var cls = comp.customClass ? comp.customClass.trim() : ('oh-' + comp.type.replace(/-/g, '_') + '_' + comp.id);
        var tag = comp.tag || 'div';

        /* ---- Self-closing <input> variants ---- */
        var inputTypes = {
          'input':               'text',
          'input-search':        'search',
          'input-email':         'email',
          'input-url':           'url',
          'input-tel':           'tel',
          'input-password':      'password',
          'input-number':        'number',
          'input-range':         'range',
          'input-date':          'date',
          'input-time':          'time',
          'input-datetime-local':'datetime-local',
          'input-month':         'month',
          'input-week':          'week',
          'input-color':         'color',
          'input-file':          'file',
          'input-hidden':        'hidden'
        };

        if (inputTypes.hasOwnProperty(comp.type)) {
          var itype = inputTypes[comp.type];
          var attrs = ' class="' + cls + '" type="' + itype + '"';
          if (comp.placeholder) attrs += ' placeholder="' + escAttr(comp.placeholder) + '"';
          if (comp.content && itype !== 'file' && itype !== 'hidden') attrs += ' value="' + escAttr(comp.content) + '"';
          if (itype === 'hidden') {
            if (comp.inputName) attrs += ' name="' + escAttr(comp.inputName) + '"';
            if (comp.content) attrs += ' value="' + escAttr(comp.content) + '"';
          }
          if (itype === 'color' && comp.content) attrs += ' value="' + escAttr(comp.content) + '"';
          if (comp.inputMin  !== undefined && comp.inputMin  !== '' && itype !== 'hidden') attrs += ' min="'  + escAttr(comp.inputMin)  + '"';
          if (comp.inputMax  !== undefined && comp.inputMax  !== '' && itype !== 'hidden') attrs += ' max="'  + escAttr(comp.inputMax)  + '"';
          if (comp.inputStep !== undefined && comp.inputStep !== '' && itype !== 'hidden') attrs += ' step="' + escAttr(comp.inputStep) + '"';
          if (comp.inputName && itype !== 'hidden') attrs += ' name="' + escAttr(comp.inputName) + '"';
          if (comp.formRequired) attrs += ' required';
          if (comp.formDisabled) attrs += ' disabled';
          if (comp.formReadonly) attrs += ' readonly';
          if (comp.formMinlength) attrs += ' minlength="' + escAttr(comp.formMinlength) + '"';
          if (comp.formMaxlength) attrs += ' maxlength="' + escAttr(comp.formMaxlength) + '"';
          if (comp.formPattern)   attrs += ' pattern="'   + escAttr(comp.formPattern)   + '"';
          lines.push(indent + '<input' + attrs + '>');

        } else if (comp.type === 'datalist-input') {
          /* Autocomplete = <input list="..."> + <datalist> */
          var dlId = 'dl-' + cls;
          var dlAttrs = ' class="' + cls + '" type="text" list="' + dlId + '"';
          if (comp.placeholder) dlAttrs += ' placeholder="' + escAttr(comp.placeholder) + '"';
          lines.push(indent + '<input' + dlAttrs + '>');
          lines.push(indent + '<datalist id="' + dlId + '">');
          (comp.content || '').split(',').forEach(function (opt) {
            lines.push(indent + indentStep + '<option value="' + escAttr(opt.trim()) + '">');
          });
          lines.push(indent + '</datalist>');

        } else if (comp.type === 'select') {
          lines.push(indent + '<select class="' + cls + '">');
          var selOpts = comp.selectOptions && comp.selectOptions.length > 0
            ? comp.selectOptions
            : (comp.content ? comp.content.split('\n').filter(Boolean) : ['Option 1', 'Option 2']);
          selOpts.forEach(function (opt) {
            lines.push(indent + indentStep + '<option>' + escHtml(opt.trim()) + '</option>');
          });
          lines.push(indent + '</select>');

        } else if (comp.type === 'textarea') {
          var placeholder = comp.placeholder ? ' placeholder="' + escAttr(comp.placeholder) + '"' : '';
          var taAttrs = ' class="' + cls + '"' + placeholder;
          if (comp.inputName)   taAttrs += ' name="' + escAttr(comp.inputName) + '"';
          if (comp.formRequired) taAttrs += ' required';
          if (comp.formDisabled) taAttrs += ' disabled';
          if (comp.formReadonly) taAttrs += ' readonly';
          if (comp.formMinlength) taAttrs += ' minlength="' + escAttr(comp.formMinlength) + '"';
          if (comp.formMaxlength) taAttrs += ' maxlength="' + escAttr(comp.formMaxlength) + '"';
          if (comp.formPattern)   taAttrs += ' pattern="' + escAttr(comp.formPattern) + '"';
          lines.push(indent + '<textarea' + taAttrs + '>' + escHtml(comp.content || '') + '</textarea>');

        } else if (comp.type === 'checkbox') {
          lines.push(indent + '<label class="' + cls + '" style="display:flex; align-items:center; gap:8px;">');
          lines.push(indent + indentStep + '<input type="checkbox">');
          lines.push(indent + indentStep + '<span>' + escHtml(comp.content || 'Checkbox') + '</span>');
          lines.push(indent + '</label>');

        } else if (comp.type === 'radio') {
          lines.push(indent + '<label class="' + cls + '" style="display:flex; align-items:center; gap:8px;">');
          lines.push(indent + indentStep + '<input type="radio">');
          lines.push(indent + indentStep + '<span>' + escHtml(comp.content || 'Radio') + '</span>');
          lines.push(indent + '</label>');

        } else if (comp.type === 'submit-btn') {
          lines.push(indent + '<button class="' + cls + '" type="submit">' + escHtml(comp.content || 'Submit') + '</button>');

        } else if (comp.type === 'reset-btn') {
          lines.push(indent + '<button class="' + cls + '" type="reset">' + escHtml(comp.content || 'Reset') + '</button>');

        } else if (comp.type === 'progress-bar') {
          var pct = Math.min(100, Math.max(0, parseInt(comp.content) || 65));
          lines.push(indent + '<div class="' + cls + '">');
          lines.push(indent + indentStep + '<div class="' + cls + '-fill" style="width:' + pct + '%"><span>' + pct + '%</span></div>');
          lines.push(indent + '</div>');

        } else if (comp.type === 'spinner') {
          lines.push(indent + '<div class="' + cls + '"></div>');

        } else if (comp.type === 'image') {
          var imgAttrs = ' class="' + cls + '"';
          imgAttrs += ' src="' + escAttr(comp.imgSrc || '') + '"';
          imgAttrs += ' alt="' + escAttr(comp.imgAlt || '') + '"';
          lines.push(indent + '<img' + imgAttrs + '>');

        } else if (comp.type === 'table') {
          lines.push(indent + '<table class="' + cls + '">');
          var rows = (comp.content || '').split('\n').filter(Boolean);
          var hasHeader = comp.tableHasHeader !== false;
          var startIndex = 0;
          if (rows.length > 0) {
            if (hasHeader) {
              lines.push(indent + indentStep + '<thead>');
              lines.push(indent + indentStep + indentStep + '<tr>');
              var headers = rows[0].split(',');
              headers.forEach(function(h) {
                lines.push(indent + indentStep + indentStep + indentStep + '<th>' + escHtml(h.trim()) + '</th>');
              });
              lines.push(indent + indentStep + indentStep + '</tr>');
              lines.push(indent + indentStep + '</thead>');
              startIndex = 1;
            }
            if (rows.length > startIndex) {
              lines.push(indent + indentStep + '<tbody>');
              for (var ri = startIndex; ri < rows.length; ri++) {
                lines.push(indent + indentStep + indentStep + '<tr>');
                var cells = rows[ri].split(',');
                cells.forEach(function(c) {
                  lines.push(indent + indentStep + indentStep + indentStep + '<td>' + escHtml(c.trim()) + '</td>');
                });
                lines.push(indent + indentStep + indentStep + '</tr>');
              }
              lines.push(indent + indentStep + '</tbody>');
            }
          }
          lines.push(indent + '</table>');

        } else {
          /* Generic container / content element */
          lines.push(indent + '<' + tag + ' class="' + cls + '">');
          if (comp.content) {
            lines.push(indent + indentStep + escHtml(comp.content));
          }
          if (comp.children && comp.children.length > 0) {
            var childrenComps = comp.children.map(cid => OH.getComponent(cid)).filter(Boolean);
            buildRecursiveHTML(childrenComps, depth + 1);
          }
          lines.push(indent + '</' + tag + '>');
        }
      });
    }

    buildRecursiveHTML(topLevelComps, 2);

    lines.push(indentStep + '</div>');
    
    // Generate Animation Logic Script
    var scriptLines = generateAnimationScript(OH.getComponents());
    if (scriptLines.length > 0) {
      lines.push('');
      lines.push(indentStep + '<script>');
      scriptLines.forEach(line => lines.push(indentStep + '  ' + line));
      lines.push(indentStep + '</script>');
    }

    lines.push('</body>');
    lines.push('</html>');
    return lines.join('\n');
  }

  function generateAnimationScript(comps) {
    var lines = [];
    var hasScrollEntry = false;

    comps.forEach(function (comp) {
      (comp.animations || []).forEach(function (anim) {
        if (anim.trigger === 'scroll-entry') hasScrollEntry = true;
      });
    });

    if (hasScrollEntry) {
      lines.push('var scrollEntryObserver = new IntersectionObserver(function(entries) {');
      lines.push('  entries.forEach(function(entry) {');
      lines.push('    if (entry.isIntersecting) {');
      lines.push('      var el = entry.target;');
      lines.push('      var anim = el.getAttribute("data-anim-entry");');
      lines.push('      el.style.animation = "none";');
      lines.push('      setTimeout(function() { el.style.animation = anim; }, 10);');
      lines.push('      scrollEntryObserver.unobserve(el);');
      lines.push('    }');
      lines.push('  });');
      lines.push('}, { threshold: 0.1 });');
      lines.push('');
    }

    comps.forEach(function (comp, i) {
      var rawCls = comp.customClass ? comp.customClass.trim() : ('oh-' + comp.type.replace(/-/g, '_') + '_' + comp.id);
      var qCls = rawCls.replace(/\s+/g, '.');
      var animBaseName = 'oh-anim-' + comp.id;
      var anims = comp.animations || [];
      anims.forEach(function (anim, animIdx) {
        var animName = animBaseName + '-' + animIdx;
        var duration = anim.duration || 1;
        var easing = anim.easing || 'ease';
        var loopCount = anim.loop || 0;
        var iterStr = (loopCount === 'infinite') ? 'infinite' : (parseInt(loopCount, 10) > 1 ? loopCount : '1');
        var delayVal = anim.delay || 0;
        var loopPause = anim.loopPause || 0;
        var fillMode = (iterStr === 'infinite') ? 'none' : 'forwards';
        var dirVal = anim.direction || 'normal';
        var compositionVal = anim.composition || 'replace';
        var fullAnimString = animName + ' ' + duration + 's ' + easing + ' ' + delayVal + 's ' + iterStr + ' ' + fillMode + ' ' + dirVal;
        // scroll-progress with native scroll-timeline (@property approach)
        var hasScrollTimeline = anim.trigger === 'scroll-progress' && (anim.scrollRangeStart || anim.scrollRangeEnd);
        var scrollRangeStart = anim.scrollRangeStart || 'cover 0%';
        var scrollRangeEnd   = anim.scrollRangeEnd   || 'cover 100%';

        if (anim.trigger === 'click' || anim.trigger === 'hover') {
          var evt = anim.trigger === 'hover' ? 'mouseenter' : 'click';
          lines.push('document.querySelectorAll(".' + qCls + '").forEach(function(el) {');
          lines.push('  el.addEventListener("' + evt + '", function() {');
          lines.push('    el.style.animation = "none";');
          lines.push('    setTimeout(function() {');
          lines.push('      el.style.animation = "' + fullAnimString + '";');
          lines.push('    }, 10);');
          if (anim.chainAfter !== undefined) {
            var chIdx = anim.chainAfter;
            var chAnim = anims[chIdx];
            if (chAnim) {
              var chName = animBaseName + '-' + chIdx;
              var chIter = (chAnim.loop === 'infinite') ? 'infinite' : (parseInt(chAnim.loop||0,10)>1?String(chAnim.loop):'1');
              var chFill = chIter==='infinite'?'none':'forwards';
              var chDir = chAnim.direction || 'normal';
              var chStr = chName+' '+(chAnim.duration||1)+'s '+(chAnim.easing||'ease')+' 0s '+chIter+' '+chFill+' '+chDir;
              lines.push('    el.addEventListener("animationend", function _chain() {');
              lines.push('      el.removeEventListener("animationend", _chain);');
              lines.push('      el.style.animation="none"; void el.offsetWidth;');
              lines.push('      el.style.animation="' + chStr + '";');
              lines.push('    });');
            }
          }
          lines.push('  });');
          if (anim.trigger === 'hover') {
            lines.push('  el.addEventListener("mouseleave", function() {');
            lines.push('    el.style.animation = "";');
            lines.push('  });');
          }
          lines.push('});');
        } else if (anim.trigger === 'focus') {
          lines.push('document.querySelectorAll(".' + qCls + '").forEach(function(el) {');
          lines.push('  el.setAttribute("tabindex", "0");');
          lines.push('  el.addEventListener("focus", function() {');
          lines.push('    el.style.animation = "none";');
          lines.push('    setTimeout(function() {');
          lines.push('      el.style.animation = "' + fullAnimString + '";');
          lines.push('    }, 10);');
          lines.push('  });');
          lines.push('  el.addEventListener("blur", function() {');
          lines.push('    el.style.animation = "";');
          lines.push('  });');
          lines.push('});');
        } else if (anim.trigger === 'scroll-entry') {
          lines.push('document.querySelectorAll(".' + qCls + '").forEach(function(el) {');
          lines.push('  el.setAttribute("data-anim-entry", "' + fullAnimString + '");');
          lines.push('  scrollEntryObserver.observe(el);');
          lines.push('});');
        } else if (anim.trigger === 'scroll-progress') {
          lines.push('document.querySelectorAll(".' + qCls + '").forEach(function(el) {');
          if (hasScrollTimeline) {
            lines.push('  if (CSS.supports("animation-timeline", "scroll()")) {');
            lines.push('    el.style.animation = "' + animName + ' linear both";');
            lines.push('    el.style.animationTimeline = "scroll(root)";');
            lines.push('    el.style.animationRange = "' + scrollRangeStart + ' ' + scrollRangeEnd + '";');
            if (compositionVal !== 'replace') lines.push('    el.style.animationComposition = "' + compositionVal + '";');
            lines.push('    return;');
            lines.push('  }');
          }
          lines.push('  var handleScroll = function() {');
          lines.push('    var elRect = el.getBoundingClientRect();');
          lines.push('    var startScroll = window.innerHeight;');
          lines.push('    var endScroll = -elRect.height;');
          lines.push('    var currentPos = elRect.top;');
          lines.push('    var progress = (startScroll - currentPos) / (startScroll - endScroll);');
          lines.push('    progress = Math.max(0, Math.min(1, progress));');
          lines.push('    el.style.animation = "' + animName + ' ' + duration + 's ' + easing + ' paused";');
          lines.push('    el.style.animationDelay = "-" + (progress * ' + duration + ') + "s";');
          lines.push('  };');
          lines.push('  window.addEventListener("scroll", handleScroll);');
          lines.push('  window.addEventListener("resize", handleScroll);');
          lines.push('  setTimeout(handleScroll, 100);');
          lines.push('});');
        }
      });
    });
    return lines;
  }

  function generateCSS(comps, isPreview) {
    var lines = [];
    var usedAnims = new Set();

    lines.push('/* Generated by OverHall */');
    lines.push('');
    lines.push('* { box-sizing: border-box; margin: 0; padding: 0; }');
    lines.push('');
    lines.push('body {');
    lines.push('  font-family: "Inter", sans-serif;');
    if (isPreview) {
      lines.push('  margin: 0;');
      lines.push('  background: #0d0d14;'); // Dark background for preview bounds
      lines.push('  display: flex;');
      lines.push('  align-items: flex-start;');
      lines.push('  justify-content: center;');
    } else {
      lines.push('  background: ' + (OH.artboardBg || '#ffffff') + ';');
    }
    lines.push('  color: #eaeaf2;');
    lines.push('}');
    lines.push('');
    var canvasLayout = OH.getCanvasLayout ? OH.getCanvasLayout() : { mode: 'absolute' };
    var rootIsFlow = canvasLayout.mode === 'flow';

    lines.push('.container {');
    lines.push('  position: relative;');
    lines.push('  width: ' + (OH.artboardWidth || 1440) + 'px;');
    if (rootIsFlow) {
      lines.push('  height: auto;');
      lines.push('  min-height: ' + (OH.artboardHeight || 900) + 'px;');
      lines.push('  display: ' + ((canvasLayout.display === 'grid' || canvasLayout.display === 'inline-grid') ? canvasLayout.display : 'flex') + ';');
      if (canvasLayout.display === 'grid' || canvasLayout.display === 'inline-grid') {
        lines.push('  grid-template-columns: ' + (canvasLayout.gridTemplateColumns || 'repeat(2, 1fr)') + ';');
        if (canvasLayout.gridTemplateRows) lines.push('  grid-template-rows: ' + canvasLayout.gridTemplateRows + ';');
      } else {
        lines.push('  flex-direction: ' + (canvasLayout.flexDirection || 'column') + ';');
        lines.push('  flex-wrap: ' + (canvasLayout.flexWrap || 'nowrap') + ';');
        lines.push('  justify-content: ' + (canvasLayout.justifyContent || 'flex-start') + ';');
        lines.push('  align-items: ' + (canvasLayout.alignItems || 'stretch') + ';');
      }
      lines.push('  gap: ' + (canvasLayout.gap || '0') + 'px;');
      lines.push('  padding: ' + (canvasLayout.padding || '0') + 'px;');
      lines.push('  box-sizing: border-box;');
    } else {
      lines.push('  height: ' + (OH.artboardHeight || 900) + 'px;');
    }
    if (isPreview) {
      lines.push('  background: ' + (OH.artboardBg || '#ffffff') + ';');
      lines.push('  box-shadow: 0 4px 32px rgba(0,0,0,0.35);');
    }
    lines.push('  margin: 0 auto;');
    lines.push('  overflow: hidden;');
    lines.push('}');
    lines.push('');

    comps.forEach(function (comp, i) {
      var rawCls = comp.customClass ? comp.customClass.trim() : ('oh-' + comp.type.replace(/-/g, '_') + '_' + comp.id);
      var cls = '.' + rawCls.replace(/\s+/g, '.');
      var animBaseName = 'oh-anim-' + comp.id;
      var s = comp.styles || {};
      var a = comp.animation || {};
      var l = comp.layout || {};

      lines.push(cls + ' {');
      
      // Determine if parent uses flow layout
      const parentComp = comp.parentId ? comps.find(c => c.id === comp.parentId) : null;
      const parentIsFlow = parentComp && parentComp.layout &&
        (parentComp.layout.display === 'flex' || parentComp.layout.display === 'inline-flex' ||
         parentComp.layout.display === 'grid'  || parentComp.layout.display === 'inline-grid');

      // Top-level gets absolute positioning (legacy) or flow-item placement
      // (Auto Layout). Nested in flow layout gets relative (no left/top).
      if (comp.parentId === null && rootIsFlow) {
        // Auto Layout: root behaves like a flex/grid container, so this
        // top-level component is a flow item — arranged via the container's
        // flex-direction/gap/wrap rather than fixed coordinates.
        lines.push('  position: ' + (comp.cssPosition && comp.cssPosition !== 'static' ? comp.cssPosition : 'relative') + ';');
        if (comp.flexGrow   !== undefined && comp.flexGrow   !== '') lines.push('  flex-grow: '   + comp.flexGrow   + ';');
        if (comp.flexShrink !== undefined && comp.flexShrink !== '') lines.push('  flex-shrink: ' + comp.flexShrink + ';');
        if (comp.flexBasis  && comp.flexBasis  !== '')               lines.push('  flex-basis: '  + comp.flexBasis  + ';');
        if (comp.alignSelf  && comp.alignSelf  !== '')               lines.push('  align-self: '  + comp.alignSelf  + ';');
        if (comp.order !== undefined && comp.order !== '')           lines.push('  order: '       + comp.order      + ';');
      } else if (comp.parentId === null) {
        // Always use absolute positioning so left/top coordinates place the component
        // exactly at its canvas position. An absolutely-positioned element already
        // establishes a containing block for its absolutely-positioned children,
        // so there is no need to switch to position:relative for containers.
        // Honour explicit cssPosition override
        if (comp.cssPosition && comp.cssPosition !== 'static') {
          lines.push('  position: ' + comp.cssPosition + ';');
        } else {
          lines.push('  position: absolute;');
        }
        lines.push('  left: ' + comp.position.x + 'px;');
        lines.push('  top: ' + comp.position.y + 'px;');
      } else if (parentIsFlow) {
        lines.push('  position: ' + (comp.cssPosition && comp.cssPosition !== 'static' ? comp.cssPosition : 'relative') + ';');
        // Flex child properties
        if (comp.flexGrow   !== undefined && comp.flexGrow   !== '') lines.push('  flex-grow: '   + comp.flexGrow   + ';');
        if (comp.flexShrink !== undefined && comp.flexShrink !== '') lines.push('  flex-shrink: ' + comp.flexShrink + ';');
        if (comp.flexBasis  && comp.flexBasis  !== '')               lines.push('  flex-basis: '  + comp.flexBasis  + ';');
        if (comp.alignSelf  && comp.alignSelf  !== '')               lines.push('  align-self: '  + comp.alignSelf  + ';');
        if (comp.order !== undefined && comp.order !== '')           lines.push('  order: '       + comp.order      + ';');
      } else {
        // Nested in a block/non-flow parent: position is parent-relative (stored correctly).
        // Always use absolute so left/top coordinates work correctly relative to the
        // absolutely-positioned parent. An absolute parent is already a containing block.
        if (comp.cssPosition && comp.cssPosition !== 'static') {
          lines.push('  position: ' + comp.cssPosition + ';');
        } else {
          lines.push('  position: absolute;');
        }
        lines.push('  left: ' + comp.position.x + 'px;');
        lines.push('  top: '  + comp.position.y + 'px;');
      }

      // CSS position offsets (only meaningful when not static)
      if (comp.cssPosition && comp.cssPosition !== 'static') {
        if (comp.cssTop    !== undefined && comp.cssTop    !== '') lines.push('  top: '    + comp.cssTop    + ';');
        if (comp.cssRight  !== undefined && comp.cssRight  !== '') lines.push('  right: '  + comp.cssRight  + ';');
        if (comp.cssBottom !== undefined && comp.cssBottom !== '') lines.push('  bottom: ' + comp.cssBottom + ';');
        if (comp.cssLeft   !== undefined && comp.cssLeft   !== '') lines.push('  left: '   + comp.cssLeft   + ';');
      }

      // Z-index
      if (comp.cssZIndex !== undefined && comp.cssZIndex !== '') lines.push('  z-index: ' + comp.cssZIndex + ';');
      
      var wUnit = (comp.sizeUnit && comp.sizeUnit.width)  || 'px';
      var hUnit = (comp.sizeUnit && comp.sizeUnit.height) || 'px';
      lines.push('  width: '  + comp.size.width  + wUnit + ';');
      lines.push('  height: ' + comp.size.height + hUnit + ';');
      // Use component-defined transitions, or default
      if (comp.transitions && comp.transitions.length > 0) {
        lines.push('  transition: ' + comp.transitions.map(function(t){
          return (t.property||'all') + ' ' + (t.duration||'0.3') + 's ' + (t.easing||'ease') + ' ' + (t.delay||'0') + 's';
        }).join(', ') + ';');
      } else {
        lines.push('  transition: all 0.2s ease;');
      }

      var styleLines = OH.generateCSSLines(s);
      styleLines.forEach(l => lines.push(l));

      // Layout (always emit for containers so children flow correctly)
      if (l.display && l.display !== 'block') {
        lines.push('  display: ' + l.display + ';');
        if (l.display === 'flex' || l.display === 'inline-flex') {
          lines.push('  flex-direction: '  + (l.flexDirection  || 'row')        + ';');
          lines.push('  justify-content: ' + (l.justifyContent || 'flex-start') + ';');
          lines.push('  align-items: '     + (l.alignItems     || 'stretch')    + ';');
          if (l.gap && l.gap !== '0') lines.push('  gap: ' + l.gap + 'px;');
          if (l.flexWrap && l.flexWrap !== 'nowrap') lines.push('  flex-wrap: ' + l.flexWrap + ';');
        }
        if (l.display === 'grid' || l.display === 'inline-grid') {
          if (l.gridTemplateColumns) lines.push('  grid-template-columns: ' + l.gridTemplateColumns + ';');
          if (l.gridTemplateRows)    lines.push('  grid-template-rows: '    + l.gridTemplateRows    + ';');
          if (l.gap && l.gap !== '0') lines.push('  gap: ' + l.gap + 'px;');
        }
      }
      if (l.overflow && l.overflow !== 'visible') lines.push('  overflow: ' + l.overflow + ';');

      // Image-specific CSS
      if (comp.type === 'image') {
        lines.push('  display: block;');
        lines.push('  object-fit: ' + (comp.imgObjectFit || 'cover') + ';');
        lines.push('  overflow: hidden;');
      }

      // Table-specific CSS
      if (comp.type === 'table') {
        lines.push('  border-collapse: collapse;');
      }

      // Animations
      var anims = comp.animations || [];
      var loadAnim = anims.find(a => a.trigger === 'load');
      if (loadAnim) {
        var loadAnimName = animBaseName + '-' + anims.indexOf(loadAnim);
        var loadIter = (loadAnim.loop === 'infinite') ? 'infinite' : (parseInt(loadAnim.loop||0,10)>1?loadAnim.loop:'1');
        var loadFill = (loadIter==='infinite')?'none':'forwards';
        var loadDelay = loadAnim.delay || 0;
        var loadDir = loadAnim.direction || 'normal';
        lines.push('  animation: ' + loadAnimName + ' ' + loadAnim.duration + 's ' + loadAnim.easing + ' ' + loadDelay + 's ' + loadIter + ' ' + loadFill + ' ' + loadDir + ';');
        // Chain-after in exported CSS via animationend JS
        if (loadAnim.chainAfter !== undefined) {
          var lcIdx = loadAnim.chainAfter;
          var lcAnim = anims[lcIdx];
          if (lcAnim) {
            var lcName = animBaseName + '-' + lcIdx;
            var lcIter = (lcAnim.loop==='infinite')?'infinite':(parseInt(lcAnim.loop||0,10)>1?String(lcAnim.loop):'1');
            var lcFill = lcIter==='infinite'?'none':'forwards';
            var lcDir = lcAnim.direction||'normal';
            var lcStr = lcName+' '+(lcAnim.duration||1)+'s '+(lcAnim.easing||'ease')+' 0s '+lcIter+' '+lcFill+' '+lcDir;
            lines.push('/* chain-after anim ' + lcIdx + ' */');
          }
        }
      }

      lines.push('}');
      lines.push('');

      if (comp.type === 'table') {
        var ts = comp.tableStyles || { padding: 12, borderType: 'horizontal', borderWidth: 1, borderColor: '#3a3a4a', headerBg: '#2a2a3a' };
        var borderStr = ts.borderType !== 'none' ? (ts.borderWidth + 'px solid ' + ts.borderColor) : 'none';
        var bType = ts.borderType === 'bottom' ? 'horizontal' : (ts.borderType || 'horizontal');
        var borderCss = '';
        if (bType === 'all') borderCss = 'border: ' + borderStr + ';';
        else if (bType === 'horizontal') borderCss = 'border-bottom: ' + borderStr + ';';
        else if (bType === 'vertical') borderCss = 'border-right: ' + borderStr + '; border-left: ' + borderStr + ';';
        
        lines.push(cls + ' th, ' + cls + ' td {');
        lines.push('  padding: ' + ts.padding + 'px;');
        lines.push('  text-align: left;');
        if (borderCss) lines.push('  ' + borderCss);
        lines.push('}');
        lines.push('');
        lines.push(cls + ' th {');
        lines.push('  font-weight: 600;');
        lines.push('  background: ' + ts.headerBg + ';');
        lines.push('}');
        lines.push('');
      }

      // Hover styles
      if (comp.hoverStyles && Object.keys(comp.hoverStyles).length > 0) {
        lines.push(cls + ':hover {');
        var hoverLines = OH.generateCSSLines(comp.hoverStyles);
        hoverLines.forEach(l => lines.push(l));
        lines.push('}');
        lines.push('');
      }

      // ::before pseudo-element
      if (comp.beforeStyles && Object.keys(comp.beforeStyles).length > 0) {
        lines.push(cls + '::before {');
        if (!comp.beforeStyles.pseudoContent) lines.push('  content: "";');
        OH.generateCSSLines(comp.beforeStyles).forEach(l => lines.push(l));
        lines.push('}');
        lines.push('');
      }

      // ::after pseudo-element
      if (comp.afterStyles && Object.keys(comp.afterStyles).length > 0) {
        lines.push(cls + '::after {');
        if (!comp.afterStyles.pseudoContent) lines.push('  content: "";');
        OH.generateCSSLines(comp.afterStyles).forEach(l => lines.push(l));
        lines.push('}');
        lines.push('');
      }
    });

    // Responsive breakpoint overrides (tablet=768, mobile=375)
    var BP_MAP = { tablet: 768, mobile: 375 };
    Object.keys(BP_MAP).forEach(function(bp) {
      var mq = '@media (max-width: ' + BP_MAP[bp] + 'px)';
      var bpLines = [];
      comps.forEach(function (comp, i) {
        if (!comp.bpStyles || !comp.bpStyles[bp] || !Object.keys(comp.bpStyles[bp]).length) return;
        var rawCls = comp.customClass ? comp.customClass.trim() : ('oh-' + comp.type.replace(/-/g, '_') + '_' + comp.id);
        var cls = rawCls.replace(/\s+/g, '.');
        var bpOverrideLines = OH.generateCSSLines(comp.bpStyles[bp]);
        bpLines.push('.' + cls + ' {');
        bpOverrideLines.forEach(function(l) { bpLines.push(l); });
        bpLines.push('}');
      });
      if (bpLines.length) {
        lines.push(mq + ' {');
        bpLines.forEach(function(l) { lines.push('  ' + l); });
        lines.push('}');
        lines.push('');
      }
    });

    // Custom Keyframes
    lines.push('/* Custom Animations */');
    // @property --oh-angle registration (emitted once if any animation uses spin-gradient)
    var needsOhAngle = comps.some(function(comp) {
      return (comp.animations || []).some(function(anim) {
        return anim.keyframes.some(function(kf) {
          return kf.props && (kf.props.backgroundColor === '__spin-gradient__' || kf.props.ohAngle !== undefined);
        });
      });
    });
    if (needsOhAngle) {
      lines.push('@property --oh-angle {');
      lines.push('  syntax: "<angle>";');
      lines.push('  initial-value: 0deg;');
      lines.push('  inherits: false;');
      lines.push('}');
      lines.push('');
    }
    comps.forEach(function (comp, i) {
      var animBaseName = 'oh-anim-' + comp.id;
      var anims = comp.animations || [];
      anims.forEach(function (anim, animIdx) {
        var animName = animBaseName + '-' + animIdx;
        lines.push('@keyframes ' + animName + ' {');
        anim.keyframes.forEach(function (kf) {
          lines.push('  ' + kf.percent + '% {');
          var kfLines = OH.generateCSSLines(kf.props);
          // generateCSSLines has 2 spaces indent, so we add 2 more to match keyframe block indent
          kfLines.forEach(l => lines.push('  ' + l));
          if (kf.easing) lines.push('    animation-timing-function: ' + kf.easing + ';');
          lines.push('  }');
        });
        lines.push('}');
        lines.push('');
      });
    });

    return lines.join('\n');
  }

  function getKeyframeDefinitions() {
    return {
      fadeIn: '@keyframes fadeIn {\n  from { opacity: 0; }\n  to { opacity: 1; }\n}',
      fadeOut: '@keyframes fadeOut {\n  from { opacity: 1; }\n  to { opacity: 0; }\n}',
      slideInLeft: '@keyframes slideInLeft {\n  from { transform: translateX(-60px); opacity: 0; }\n  to { transform: translateX(0); opacity: 1; }\n}',
      slideInRight: '@keyframes slideInRight {\n  from { transform: translateX(60px); opacity: 0; }\n  to { transform: translateX(0); opacity: 1; }\n}',
      slideInUp: '@keyframes slideInUp {\n  from { transform: translateY(60px); opacity: 0; }\n  to { transform: translateY(0); opacity: 1; }\n}',
      slideInDown: '@keyframes slideInDown {\n  from { transform: translateY(-60px); opacity: 0; }\n  to { transform: translateY(0); opacity: 1; }\n}',
      bounce: '@keyframes bounce {\n  0%,20%,53%,100% { transform: translateY(0); }\n  40% { transform: translateY(-20px); }\n  70% { transform: translateY(-10px); }\n  90% { transform: translateY(-4px); }\n}',
      pulse: '@keyframes pulse {\n  0% { transform: scale(1); }\n  50% { transform: scale(1.06); }\n  100% { transform: scale(1); }\n}',
      shake: '@keyframes shake {\n  0%,100% { transform: translateX(0); }\n  10%,30%,50%,70%,90% { transform: translateX(-6px); }\n  20%,40%,60%,80% { transform: translateX(6px); }\n}',
      rotate: '@keyframes rotate {\n  from { transform: rotate(0deg); }\n  to { transform: rotate(360deg); }\n}',
      zoomIn: '@keyframes zoomIn {\n  from { transform: scale(0.4); opacity: 0; }\n  to { transform: scale(1); opacity: 1; }\n}',
      zoomOut: '@keyframes zoomOut {\n  from { transform: scale(1); opacity: 1; }\n  to { transform: scale(0.4); opacity: 0; }\n}',
      flip: '@keyframes flip {\n  from { transform: perspective(400px) rotateY(0); }\n  to { transform: perspective(400px) rotateY(360deg); }\n}',
      swing: '@keyframes swing {\n  20% { transform: rotate(12deg); }\n  40% { transform: rotate(-8deg); }\n  60% { transform: rotate(4deg); }\n  80% { transform: rotate(-4deg); }\n  100% { transform: rotate(0deg); }\n}',
      rubberBand: '@keyframes rubberBand {\n  0% { transform: scaleX(1) scaleY(1); }\n  30% { transform: scaleX(1.25) scaleY(0.75); }\n  40% { transform: scaleX(0.75) scaleY(1.25); }\n  50% { transform: scaleX(1.15) scaleY(0.85); }\n  65% { transform: scaleX(0.95) scaleY(1.05); }\n  75% { transform: scaleX(1.05) scaleY(0.95); }\n  100% { transform: scaleX(1) scaleY(1); }\n}',
      tada: '@keyframes tada {\n  0% { transform: scale(1) rotate(0); }\n  10%,20% { transform: scale(0.9) rotate(-3deg); }\n  30%,50%,70%,90% { transform: scale(1.1) rotate(3deg); }\n  40%,60%,80% { transform: scale(1.1) rotate(-3deg); }\n  100% { transform: scale(1) rotate(0); }\n}'
    };
  }

  /* Copy to clipboard */
  OH.copyToClipboard = function (elementId) {
    var el = document.getElementById(elementId);
    if (!el) return;
    var text = el.textContent;
    navigator.clipboard.writeText(text).then(function () {
      OH.toast('Copied to clipboard!', 'success');
    }).catch(function () {
      var ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      OH.toast('Copied to clipboard!', 'success');
    });
  };

  /* ---- Download as ZIP (HTML + CSS as separate files) ---- */
  OH.downloadAsZip = function () {
    var allComps = OH.getComponents();
    var topLevel = OH.getTopLevelComponents();
    var html = OH._generateHTMLForZip ? OH._generateHTMLForZip(topLevel) : document.getElementById('export-html').textContent;
    var css = OH.generateCSSForExport ? OH.generateCSSForExport(allComps) : document.getElementById('export-css').textContent;

    // Build a minimal zip manually (no external library needed — use data URIs)
    // We'll create a single HTML file that auto-extracts or just download both files
    // Simple approach: create a folder simulation via two separate downloads
    var htmlBlob = new Blob([html], { type: 'text/html' });
    var cssBlob = new Blob([css], { type: 'text/css' });

    function dlBlob(blob, filename) {
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = filename;
      document.body.appendChild(a); a.click();
      document.body.removeChild(a);
      setTimeout(function() { URL.revokeObjectURL(url); }, 1000);
    }
    dlBlob(htmlBlob, 'index.html');
    setTimeout(function() { dlBlob(cssBlob, 'styles.css'); }, 300);
    OH.toast('Downloaded index.html & styles.css', 'success');
  };

  /* ---- Copy Selected Component as HTML Snippet ---- */
  OH.copySelectedAsSnippet = function () {
    var sel = OH.getSelectedId();
    if (!sel) { OH.toast('Select a component first', 'info'); return; }
    var comp = OH.getComponent(sel);
    if (!comp) return;
    // Generate snippet for just the selected component
    var cls = comp.customClass ? comp.customClass.trim() : ('oh-' + comp.type.replace(/-/g, '_') + '_' + comp.id);
    var lines = [];
    // Use a simplified single-component render
    var inputTypes = {
      'input':'text','input-search':'search','input-email':'email','input-url':'url',
      'input-tel':'tel','input-password':'password','input-number':'number',
      'input-range':'range','input-date':'date','input-time':'time',
      'input-datetime-local':'datetime-local','input-month':'month','input-week':'week',
      'input-color':'color','input-file':'file','input-hidden':'hidden'
    };
    if (inputTypes.hasOwnProperty(comp.type)) {
      var itype = inputTypes[comp.type];
      var attrs = 'class="' + cls + '" type="' + itype + '"';
      if (comp.placeholder) attrs += ' placeholder="' + escAttr(comp.placeholder) + '"';
      if (comp.formRequired) attrs += ' required';
      if (comp.formDisabled) attrs += ' disabled';
      lines.push('<input ' + attrs + '>');
    } else {
      var tag = comp.tag || 'div';
      var openTag = '<' + tag + ' class="' + cls + '">';
      if (comp.type === 'textarea') {
        var ph = comp.placeholder ? ' placeholder="' + escAttr(comp.placeholder) + '"' : '';
        lines.push('<textarea class="' + cls + '"' + ph + '>' + escHtml(comp.content || '') + '</textarea>');
      } else {
        lines.push(openTag + (comp.content || '') + '</' + tag + '>');
      }
    }
    var snippet = lines.join('\n');
    navigator.clipboard.writeText(snippet).then(function() {
      OH.toast('HTML snippet copied!', 'success');
    }).catch(function() {
      OH.toast('Copy failed — try again', 'error');
    });
  };

  function escHtml(s) {
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }
  function escAttr(s) {
    return String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }
})();
