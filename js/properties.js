/* ================================================================
   OverHall — Properties Panel
   Right sidebar with tabbed property editors.
   ================================================================ */
(function () {
  'use strict';
  const OH = (window.OH = window.OH || {});

  let panelBody = null;
  let currentComp = null;
  let activeStyleStateTab = 'normal';

  const FONTS = ['Inter','Arial','Helvetica','Georgia','Times New Roman','Courier New','Verdana','Tahoma','Trebuchet MS','Roboto','Open Sans','Outfit','Poppins','Montserrat','Lato'];
  const BORDER_STYLES = ['none','solid','dashed','dotted','double','groove','ridge','inset','outset'];
  const DISPLAY_OPTIONS = ['block','flex','inline-block','inline-flex','grid','inline','none'];
  const FLEX_DIR = ['row','row-reverse','column','column-reverse'];
  const JUSTIFY = ['flex-start','center','flex-end','space-between','space-around','space-evenly'];
  const ALIGN = ['stretch','flex-start','center','flex-end','baseline'];
  const OVERFLOW_OPTIONS = ['visible','hidden','scroll','auto'];
  const ANIM_TYPES = ['none','fadeIn','fadeOut','slideInLeft','slideInRight','slideInUp','slideInDown','bounce','pulse','shake','rotate','zoomIn','zoomOut','flip','swing','rubberBand','tada'];
  const TIMING_FNS = ['ease','linear','ease-in','ease-out','ease-in-out'];
  const FONT_WEIGHTS = ['100','200','300','400','500','600','700','800','900'];
  const TEXT_ALIGNS = ['left','center','right','justify'];

  OH.initProperties = function () {
    panelBody = document.getElementById('properties-body');
    if (!panelBody) return;

    OH.on('selection:changed', function (comp) {
      currentComp = comp;
      activeStyleStateTab = 'normal';
      // Fix 9: reset animation panel indices so a newly selected component
      // always starts showing animation 0, not a stale index from the previous selection
      if (OH._resetAnimationIndices) OH._resetAnimationIndices();
      render();
    });

    OH.on('breakpoint:changed', function () {
      render();
    });

    // Delegate: clear bp overrides button
    panelBody.addEventListener('click', function(e) {
      if (e.target.id === 'btn-clear-bp-overrides' && currentComp) {
        OH.clearBpOverrides(currentComp.id);
        render();
      }
    });

    // Tab switching
    document.addEventListener('click', function (e) {
      if (e.target.classList.contains('prop-tab')) {
        const tabs = e.target.parentElement.querySelectorAll('.prop-tab');
        const contents = e.target.closest('.properties-panel').querySelectorAll('.prop-tab-content');
        const target = e.target.getAttribute('data-tab');
        tabs.forEach(function (t) { t.classList.toggle('active', t.getAttribute('data-tab') === target); });
        contents.forEach(function (c) { c.classList.toggle('active', c.getAttribute('data-tab') === target); });
      }
      if (e.target.classList.contains('state-tab')) {
        activeStyleStateTab = e.target.getAttribute('data-state');
        render();
      }
    });
  };

  OH.getStylePanelHTML = function (s, c, isKeyframe) {
    var attr = isKeyframe ? 'data-kf-prop' : 'data-style';
    var html = '';
    
    if (isKeyframe) {
      html += group('Transform',
        numRow('Translate X', 'transformX', s.transformX, 'px', attr) +
        numRow('Translate Y', 'transformY', s.transformY, 'px', attr) +
        numRow('Rotate', 'transformRotate', s.transformRotate, '°', attr) +
        numRow('Scale', 'transformScale', s.transformScale, '', attr)
      );
    }
    
    // Content property — only shown for ::before / ::after tabs
    if (activeStyleStateTab === 'before' || activeStyleStateTab === 'after') {
      var ps = activeStyleStateTab === 'before' ? (c.beforeStyles || {}) : (c.afterStyles || {});
      html += group('Pseudo Content',
        textRow('Content', 'pseudoContent', ps.pseudoContent !== undefined ? ps.pseudoContent : '', attr)
      );
      html += group('Pseudo Layout & Position',
        selectRow('Display', 'pseudoDisplay', ['', 'block', 'inline-block', 'flex', 'inline-flex', 'grid', 'none'], ps.display || '', attr) +
        selectRow('Position', 'pseudoPosition', ['', 'static', 'relative', 'absolute'], ps.position || '', attr) +
        '<div class="prop-row"><label style="font-size:10px;color:var(--text-muted)">Offsets (T/R/B/L)</label></div>' +
        '<div class="prop-row-4">' +
          '<div class="mini-input-group"><input type="text" ' + attr + '="pseudoTop"    value="' + escHtml(ps.top    || '') + '" placeholder="auto"><label>T</label></div>' +
          '<div class="mini-input-group"><input type="text" ' + attr + '="pseudoRight"  value="' + escHtml(ps.right  || '') + '" placeholder="auto"><label>R</label></div>' +
          '<div class="mini-input-group"><input type="text" ' + attr + '="pseudoBottom" value="' + escHtml(ps.bottom || '') + '" placeholder="auto"><label>B</label></div>' +
          '<div class="mini-input-group"><input type="text" ' + attr + '="pseudoLeft"   value="' + escHtml(ps.left   || '') + '" placeholder="auto"><label>L</label></div>' +
        '</div>' +
        '<div class="prop-row"><label>Width</label><input type="text" ' + attr + '="pseudoCssWidth"  value="' + escHtml(ps.cssWidth  || '') + '" placeholder="e.g. 100% / 20px"></div>' +
        '<div class="prop-row"><label>Height</label><input type="text" ' + attr + '="pseudoCssHeight" value="' + escHtml(ps.cssHeight || '') + '" placeholder="e.g. 2px / 100%"></div>' +
        numRow('Z-Index', 'pseudoZIndex', ps.zIndex !== undefined ? ps.zIndex : '', '', attr) +
        selectRow('Pointer Events', 'pseudoPointerEvents', ['', 'auto', 'none', 'all'], ps.pointerEvents || '', attr)
      );
    }

    html +=
        group('Colors',
          backgroundRow(s, attr) +
          colorRow('Text Color', 'color', s.color, attr)
        ) +
        group('Typography',
          selectRow('Font', 'fontFamily', FONTS, s.fontFamily, attr) +
          numberWithUnit('Size', 'fontSize', s.fontSize, s.fontSizeUnit, attr) +
          selectRow('Weight', 'fontWeight', FONT_WEIGHTS, s.fontWeight, attr) +
          selectRow('Align', 'textAlign', TEXT_ALIGNS, s.textAlign, attr)
        ) +
        group('Border Width', fourSide('border', s, 'Width', attr)) +
        group('Border Radius', fourCorner('border', s, 'Radius', attr)) +
        group('Border Style & Color (Top)', selectRow('Style', 'borderTopStyle', BORDER_STYLES, s.borderTopStyle, attr) + colorRow('Color', 'borderTopColor', s.borderTopColor, attr)) +
        group('Border Style & Color (Right)', selectRow('Style', 'borderRightStyle', BORDER_STYLES, s.borderRightStyle, attr) + colorRow('Color', 'borderRightColor', s.borderRightColor, attr)) +
        group('Border Style & Color (Bottom)', selectRow('Style', 'borderBottomStyle', BORDER_STYLES, s.borderBottomStyle, attr) + colorRow('Color', 'borderBottomColor', s.borderBottomColor, attr)) +
        group('Border Style & Color (Left)', selectRow('Style', 'borderLeftStyle', BORDER_STYLES, s.borderLeftStyle, attr) + colorRow('Color', 'borderLeftColor', s.borderLeftColor, attr)) +
        group('Spacing',
          '<div class="prop-row"><label>Padding</label></div>' +
          fourSide('padding', s, '', attr) +
          '<div class="prop-row" style="margin-top:6px"><label>Margin</label></div>' +
          fourSide('margin', s, '', attr)
        ) +
        group('Shadow',
          numRow('X', 'boxShadowX', s.boxShadowX, 'px', attr) +
          numRow('Y', 'boxShadowY', s.boxShadowY, 'px', attr) +
          numRow('Blur', 'boxShadowBlur', s.boxShadowBlur, 'px', attr) +
          numRow('Spread', 'boxShadowSpread', s.boxShadowSpread, 'px', attr) +
          colorRow('Color', 'boxShadowColor', s.boxShadowColor, attr)
        ) +
        group('Appearance',
          rangeRow('Opacity', 'opacity', s.opacity, 0, 1, 0.01, attr) +
          numRow('Backdrop Blur ℹ', 'backdropBlur', s.backdropBlur, 'px', attr) +
          numRow('Backdrop Bright ℹ', 'backdropBrightness', (s.backdropBrightness !== undefined ? s.backdropBrightness : 100), '%', attr) +
          selectRow('Mix Blend', 'mixBlendMode', ['', 'normal', 'multiply', 'screen', 'overlay', 'darken', 'lighten', 'color-dodge', 'color-burn', 'hard-light', 'soft-light', 'difference', 'exclusion', 'hue', 'saturation', 'color', 'luminosity'], s.mixBlendMode, attr) +
          '<div style="display:flex;gap:4px;margin-top:8px;">' +
            '<button id="btn-apply-appearance" class="btn btn-secondary" style="flex:1; padding:6px; font-size:11px;">Apply</button>' +
            '<button id="btn-preset-glass" class="btn btn-secondary" style="flex:1; padding:6px; font-size:11px;" title="Set background to transparent to show blur">Make Glassy 🪄</button>' +
          '</div>'
        ) +
        (!isKeyframe ? group('CSS Transitions', transitionsEditor(c)) : '');
        
    if (!isKeyframe && activeStyleStateTab === 'normal') {
      var su = c.sizeUnit || { width: 'px', height: 'px' };
      html += group('Size',
        sizeRow('Width',  '_width',  c.size.width,  su.width)  +
        sizeRow('Height', '_height', c.size.height, su.height)
      );
      if (c.type === 'table') {
        var ts = c.tableStyles || { padding: 12, borderType: 'horizontal', borderWidth: 1, borderColor: '#3a3a4a', headerBg: '#2a2a3a' };
        var bType = ts.borderType === 'bottom' ? 'horizontal' : (ts.borderType || 'horizontal');
        html += group('Table Inner Cells',
          numRow('Padding', '_tableCellPadding', ts.padding, 'px', 'data-prop') +
          selectRow('Border Style', '_tableBorderType', ['horizontal', 'vertical', 'all', 'none'], bType, 'data-prop') +
          numRow('Border Width', '_tableBorderWidth', ts.borderWidth, 'px', 'data-prop') +
          colorRow('Border Color', '_tableBorderColor', ts.borderColor, 'data-prop') +
          colorRow('Header BG', '_tableHeaderBg', ts.headerBg, 'data-prop')
        );
      }
    } else if (!isKeyframe && activeStyleStateTab === 'hover') {
      html += group('Size (Hover Override)',
        '<div class="prop-row"><label>Width</label><input type="text" ' + attr + '="cssWidth" value="' + escHtml(s.cssWidth || '') + '" placeholder="e.g. 100% or 200px" style="flex:1"></div>' +
        '<div class="prop-row"><label>Height</label><input type="text" ' + attr + '="cssHeight" value="' + escHtml(s.cssHeight || '') + '" placeholder="e.g. 50vh or 100px" style="flex:1"></div>'
      );
    }
    
    return html;
  };

  function buildBpBanner(c) {
    var bp = OH.getActiveBp ? OH.getActiveBp() : 'desktop';
    if (bp === 'desktop') return '';
    var hasBpOverrides = c.bpStyles && c.bpStyles[bp] && Object.keys(c.bpStyles[bp]).length > 0;
    return '<div style="display:flex;align-items:center;justify-content:space-between;' +
      'background:rgba(124,92,252,0.15);border:1px solid var(--accent);border-radius:6px;' +
      'padding:6px 10px;margin-bottom:10px;font-size:11px;">' +
      '<span>✏️ Editing <b>' + bp.toUpperCase() + '</b> overrides</span>' +
      (hasBpOverrides
        ? '<button id="btn-clear-bp-overrides" style="background:var(--danger,#e25757);color:#fff;' +
          'border:none;border-radius:4px;padding:2px 8px;cursor:pointer;font-size:10px;">Clear</button>'
        : '<span style="opacity:.5">No overrides yet</span>') +
      '</div>';
  }

  function render() {
    if (!panelBody) return;

    if (!currentComp) {
      panelBody.innerHTML =
        '<div class="properties-empty">' +
        '<div class="empty-icon">🎯</div>' +
        '<div>Select a component<br>on the canvas to edit<br>its properties</div>' +
        '</div>';
      return;
    }

    const c = currentComp;
    const s = (OH.getEffectiveStyles ? OH.getEffectiveStyles(c.id) : c.styles) || {};
    const a = c.animation || {};
    const l = c.layout || {};
    const h = c.hoverStyles || {};

    panelBody.innerHTML =
      '<div class="prop-tabs">' +
        '<button class="prop-tab active" data-tab="style">Style</button>' +
        '<button class="prop-tab" data-tab="animation">Anim</button>' +
        '<button class="prop-tab" data-tab="layout">Layout</button>' +
        '<button class="prop-tab" data-tab="content">Content</button>' +
      '</div>' +

      /* ---- STYLE TAB ---- */
      '<div class="prop-tab-content active" data-tab="style">' +
      buildBpBanner(c) +
      '<div class="state-tabs" style="display:flex; margin-bottom: 12px; border-bottom: 1px solid var(--border-default);">' +
      '<button class="state-tab ' + (activeStyleStateTab==='normal'?'active':'') + '" data-state="normal" style="flex:1; background:none; border:none; color: ' + (activeStyleStateTab==='normal'?'var(--text-primary)':'var(--text-muted)') + '; cursor:pointer; font-weight:600; padding-bottom:6px; border-bottom: 2px solid ' + (activeStyleStateTab==='normal'?'var(--accent)':'transparent') + '; font-size:11px;">Normal</button>' +
      '<button class="state-tab ' + (activeStyleStateTab==='hover'?'active':'') + '" data-state="hover" style="flex:1; background:none; border:none; color: ' + (activeStyleStateTab==='hover'?'var(--text-primary)':'var(--text-muted)') + '; cursor:pointer; font-weight:600; padding-bottom:6px; border-bottom: 2px solid ' + (activeStyleStateTab==='hover'?'var(--accent)':'transparent') + '; font-size:11px;">Hover</button>' +
      '<button class="state-tab ' + (activeStyleStateTab==='before'?'active':'') + '" data-state="before" style="flex:1; background:none; border:none; color: ' + (activeStyleStateTab==='before'?'var(--text-primary)':'var(--text-muted)') + '; cursor:pointer; font-weight:600; padding-bottom:6px; border-bottom: 2px solid ' + (activeStyleStateTab==='before'?'var(--accent)':'transparent') + '; font-size:11px;">Before</button>' +
      '<button class="state-tab ' + (activeStyleStateTab==='after'?'active':'') + '" data-state="after" style="flex:1; background:none; border:none; color: ' + (activeStyleStateTab==='after'?'var(--text-primary)':'var(--text-muted)') + '; cursor:pointer; font-weight:600; padding-bottom:6px; border-bottom: 2px solid ' + (activeStyleStateTab==='after'?'var(--accent)':'transparent') + '; font-size:11px;">After</button>' +
      '</div>' +
      (activeStyleStateTab === 'before' || activeStyleStateTab === 'after' ?
        '<div style="background:rgba(124,92,252,0.08);border:1px solid rgba(124,92,252,0.25);border-radius:6px;padding:6px 10px;margin-bottom:8px;font-size:11px;color:var(--text-muted);display:flex;align-items:center;justify-content:space-between;">' +
          '<span>Editing <code>::' + activeStyleStateTab + '</code>.</span>' +
          '<button id="btn-reset-pseudo" data-pseudo="::' + activeStyleStateTab + '" style="font-size:10px;padding:2px 8px;background:var(--danger,#e25757);color:#fff;border:none;border-radius:4px;cursor:pointer;white-space:nowrap;">Reset</button>' +
        '</div>' : '') +
      OH.getStylePanelHTML(
        activeStyleStateTab === 'normal' ? s :
        activeStyleStateTab === 'hover'  ? h :
        activeStyleStateTab === 'before' ? (c.beforeStyles || {}) :
        (c.afterStyles || {}),
        c, false
      ) +
      '</div>' +

      /* ---- ANIMATION TAB ---- */
      '<div class="prop-tab-content" data-tab="animation" id="animation-editor-container">' +
      '</div>' +

      /* ---- LAYOUT TAB ---- */
      '<div class="prop-tab-content" data-tab="layout">' +
        group('Position',
          selectRow('Position', '_cssPosition', ['static','relative','absolute','fixed','sticky'], c.cssPosition || 'static') +
          (c.cssPosition && c.cssPosition !== 'static' ? (
            '<div class=\"prop-row-4\">' +
              '<div class=\"mini-input-group\"><input type=\"text\" data-prop=\"_cssTop\"    value=\"' + escHtml(c.cssTop    || '') + '\" placeholder=\"auto\"><label>T</label></div>' +
              '<div class=\"mini-input-group\"><input type=\"text\" data-prop=\"_cssRight\"  value=\"' + escHtml(c.cssRight  || '') + '\" placeholder=\"auto\"><label>R</label></div>' +
              '<div class=\"mini-input-group\"><input type=\"text\" data-prop=\"_cssBottom\" value=\"' + escHtml(c.cssBottom || '') + '\" placeholder=\"auto\"><label>B</label></div>' +
              '<div class=\"mini-input-group\"><input type=\"text\" data-prop=\"_cssLeft\"   value=\"' + escHtml(c.cssLeft   || '') + '\" placeholder=\"auto\"><label>L</label></div>' +
            '</div>'
          ) : '') +
          numRow('Z-Index', '_cssZIndex', c.cssZIndex !== undefined ? c.cssZIndex : '', '', 'data-prop')
        ) +
        group('Container Layout',
          selectRow('Display', '_layoutDisplay', DISPLAY_OPTIONS, l.display) +
          (l.display === 'flex' || l.display === 'inline-flex' ? (
            selectRow('Direction', '_layoutFlexDir', FLEX_DIR, l.flexDirection) +
            selectRow('Justify', '_layoutJustify', JUSTIFY, l.justifyContent) +
            selectRow('Align', '_layoutAlign', ALIGN, l.alignItems) +
            selectRow('Wrap', '_layoutFlexWrap', ['nowrap','wrap','wrap-reverse'], l.flexWrap) +
            numRow('Gap', '_layoutGap', l.gap, 'px')
          ) : '') +
          (l.display === 'grid' || l.display === 'inline-grid' ? (
            '<div class="prop-row"><label>Template Cols</label><input type="text" data-prop="_layoutGridCols" value="' + escHtml(l.gridTemplateColumns||'') + '" placeholder="e.g. 1fr 1fr 1fr"></div>' +
            '<div class="prop-row"><label>Template Rows</label><input type="text" data-prop="_layoutGridRows" value="' + escHtml(l.gridTemplateRows||'') + '" placeholder="e.g. auto auto"></div>' +
            numRow('Gap', '_layoutGap', l.gap, 'px')
          ) : '') +
          selectRow('Overflow', '_layoutOverflow', OVERFLOW_OPTIONS, l.overflow)
        ) +
        (c.parentId ? (() => {
          const parentComp2 = OH.getComponent(c.parentId);
          const pLayout = parentComp2 && parentComp2.layout;
          const pIsFlow = pLayout && (pLayout.display === 'flex' || pLayout.display === 'inline-flex' || pLayout.display === 'grid' || pLayout.display === 'inline-grid');
          if (!pIsFlow) return '';
          const ALIGN_SELF = ['auto','flex-start','center','flex-end','stretch','baseline'];
          return group('Child Positioning',
            '<div style="background:rgba(124,92,252,0.1);border:1px solid rgba(124,92,252,0.3);border-radius:6px;padding:8px 10px;margin-bottom:8px;font-size:11px;color:var(--text-muted);">' +
            '↑ Inside a ' + (pLayout.display) + ' container</div>' +
            selectRow('Align Self', '_childAlignSelf', ALIGN_SELF, c.alignSelf || 'auto') +
            numRow('Flex Grow', '_childFlexGrow', c.flexGrow !== undefined ? c.flexGrow : 0, '', 'data-prop') +
            numRow('Flex Shrink', '_childFlexShrink', c.flexShrink !== undefined ? c.flexShrink : 1, '', 'data-prop') +
            '<div class="prop-row"><label>Flex Basis</label><input type="text" data-prop="_childFlexBasis" value="' + escHtml(c.flexBasis||'auto') + '" placeholder="auto / 100px / 50%"></div>' +
            numRow('Order', '_childOrder', c.order !== undefined && c.order !== '' ? c.order : '', '', 'data-prop')
          );
        })() : '') +
      '</div>' +

      /* ---- CONTENT TAB ---- */
      '<div class="prop-tab-content" data-tab="content">' +
        (c.type === 'image' ?
          group('Image',
            '<div class="prop-row"><label>URL / src</label></div>' +
            '<input type="text" id="prop-img-src" value="' + escHtml(c.imgSrc || '') + '" class="w-full" placeholder="https://... or data:image/..." style="margin-bottom:6px">' +
            '<div class="prop-row" style="margin-top:4px"><label>Alt text</label>' +
            '<input type="text" id="prop-img-alt" value="' + escHtml(c.imgAlt || '') + '" placeholder="Describe the image"></div>' +
            '<div class="prop-row" style="margin-top:4px"><label>Object fit</label>' +
            '<select id="prop-img-fit">' +
              '<option value="cover"'   + ((!c.imgObjectFit||c.imgObjectFit==='cover')   ?' selected':'') + '>cover</option>' +
              '<option value="contain"' + (c.imgObjectFit==='contain' ?' selected':'') + '>contain</option>' +
              '<option value="fill"'    + (c.imgObjectFit==='fill'    ?' selected':'') + '>fill</option>' +
              '<option value="none"'    + (c.imgObjectFit==='none'    ?' selected':'') + '>none</option>' +
              '<option value="scale-down"' + (c.imgObjectFit==='scale-down'?' selected':'') + '>scale-down</option>' +
            '</select></div>' +
            '<div class="prop-row" style="margin-top:6px">' +
            '<label style="color:var(--text-muted);font-size:10px">Or upload:</label>' +
            '<input type="file" id="prop-img-upload" accept="image/*" style="font-size:10px;color:var(--text-secondary);max-width:160px;cursor:pointer;">' +
            '</div>'
          ) : '') +
        (c.type !== 'image' && c.type !== 'table' ?
          group('Text',
            '<div class="prop-row"><label>Content</label></div>' +
            '<textarea id="prop-content" class="w-full" rows="4">' + escHtml(c.content || '') + '</textarea>'
          ) : '') +
        (c.type === 'table' ?
          group('Table Structure',
            '<div class="prop-row"><label>Rows</label><input type="number" id="prop-table-rows" value="' + (c.tableRows || 2) + '" min="1" max="100"></div>' +
            '<div class="prop-row"><label>Cols</label><input type="number" id="prop-table-cols" value="' + (c.tableCols || 3) + '" min="1" max="100"></div>' +
            checkRow('Has Header', 'prop-table-header', c.tableHasHeader !== false) +
            '<div class="prop-row" style="margin-top:4px"><button class="btn btn-sm" id="btn-table-apply" style="width:100%">Apply Structure</button></div>'
          ) +
          group('Table Content (CSV)',
            '<div class="prop-row"><label style="font-size:10px;color:var(--text-muted);margin-bottom:4px">Edit cells using comma-separated values.</label></div>' +
            '<textarea id="prop-content" class="w-full" rows="6" style="white-space:pre;font-family:monospace;font-size:11px">' + escHtml(c.content || '') + '</textarea>'
          ) : '') +
        (c.type === 'select' || c.type === 'datalist-input' ?
          group('Options / Entries',
            selectOptionsEditor(c)
          ) : '') +
        (isInputType(c.type) || c.type === 'textarea' ?
          group('Input Attributes',
            '<div class="prop-row"><label>Placeholder</label></div>' +
            '<input type="text" id="prop-placeholder" value="' + escHtml(c.placeholder || '') + '" class="w-full" style="margin-bottom:6px">' +
            (hasMinMax(c.type) ?
              '<div class="prop-row"><label>Min</label><input type="text" id="prop-input-min" value="' + escHtml(c.inputMin || '') + '" style="width:60px"></div>' +
              '<div class="prop-row"><label>Max</label><input type="text" id="prop-input-max" value="' + escHtml(c.inputMax || '') + '" style="width:60px"></div>' +
              '<div class="prop-row"><label>Step</label><input type="text" id="prop-input-step" value="' + escHtml(c.inputStep || '') + '" style="width:60px"></div>'
            : '') +
            '<div class="prop-row"><label>Name</label><input type="text" id="prop-input-name" value="' + escHtml(c.inputName || '') + '"></div>'
          ) : '') +
        group('Validation',
          checkRow('Required', 'prop-form-required', c.formRequired) +
          checkRow('Disabled', 'prop-form-disabled', c.formDisabled) +
          checkRow('Read-only', 'prop-form-readonly', c.formReadonly) +
          '<div class="prop-row"><label>Min Length</label><input type="number" id="prop-form-minlength" value="' + escHtml(c.formMinlength || '') + '" style="width:60px" min="0"></div>' +
          '<div class="prop-row"><label>Max Length</label><input type="number" id="prop-form-maxlength" value="' + escHtml(c.formMaxlength || '') + '" style="width:60px" min="0"></div>' +
          '<div class="prop-row"><label>Pattern</label><input type="text" id="prop-form-pattern" value="' + escHtml(c.formPattern || '') + '" placeholder="e.g. [A-Za-z]+"></div>'
        ) +
        (c.tag === 'label' ?
          group('Label Association',
            '<div class="prop-row"><label>For (ID)</label><input type="text" id="prop-label-for" value="' + escHtml(c.labelFor || '') + '" placeholder="input-id"></div>'
          ) : '') +
        group('Identity',
          '<div class="prop-row"><label>Label</label>' +
          '<input type="text" id="prop-label" value="' + escHtml(c.label || '') + '">' +
          '</div>' +
          '<div class="prop-row" style="margin-top:4px"><label>Class Name</label>' +
          '<input type="text" id="prop-custom-class" value="' + escHtml(c.customClass || '') + '" placeholder="oh-' + c.type.replace(/-/g, '_') + '_' + c.id + '">' +
          '</div>' +
          (c.parentId ?
            '<div class="prop-row" style="margin-top:4px">' +
            '<label style="color:var(--text-muted)">Parent</label>' +
            '<span style="font-size:11px;color:var(--cyan);">' +
              (OH.getComponent(c.parentId) ? (OH.getComponent(c.parentId).icon + ' ' + OH.getComponent(c.parentId).label) : 'Unknown') +
            '</span></div>' : ''
          ) +
          (!c.parentId ?
            '<div class="prop-row" style="margin-top:2px">' +
            '<label style="color:var(--text-muted)">Position</label>' +
            '<span style="font-size:11px;color:var(--text-secondary)">x:' + Math.round(c.position.x) + ' y:' + Math.round(c.position.y) + '</span>' +
            '</div>' : ''
          )
        ) +
      '</div>';


    bindInputs();
    if (typeof OH._initAnimationEditor === 'function') {
      OH._initAnimationEditor(currentComp);
    }
  }

  /* ---- Type Helpers ---- */
  function isInputType(type) {
    return ['input','input-search','input-email','input-url','input-tel','input-password',
            'input-number','input-range','input-date','input-time','input-datetime-local',
            'input-month','input-week','input-color','input-file','input-hidden','datalist-input'].indexOf(type) !== -1;
  }

  function hasMinMax(type) {
    return ['input-number','input-range','input-date','input-time','input-datetime-local',
            'input-month','input-week'].indexOf(type) !== -1;
  }

  function checkRow(label, id, checked) {
    return '<div class="prop-row"><label>' + label + '</label>' +
      '<input type="checkbox" id="' + id + '"' + (checked ? ' checked' : '') + ' style="width:auto;margin-left:auto"></div>';
  }

  /* ---- HTML Helpers ---- */
  function group(title, content) {
    return '<div class="prop-group"><div class="prop-group-title">' + title + '</div>' + content + '</div>';
  }

  function colorRow(label, key, value, attr) {
    attr = attr || 'data-style';
    return '<div class="prop-row"><label>' + label + '</label><div class="color-input-wrapper">' +
      '<input type="color" ' + attr + '="' + key + '" value="' + toHex(value) + '">' +
      '<input type="text" ' + attr + '="' + key + '" value="' + escHtml(value || '') + '" style="font-size:11px">' +
      '</div></div>';
  }

  function numRow(label, key, value, unit, attr) {
    attr = attr || 'data-style';
    const isStyle = !key.startsWith('_') || attr !== 'data-style';
    var usedAttr = key.startsWith('_') && attr === 'data-style' ? 'data-prop' : attr;
    return '<div class="prop-row"><label>' + label + '</label>' +
      '<input type="number" ' + usedAttr + '="' + key + '" value="' + (value !== undefined && value !== null && value !== '' ? value : '0') + '" step="1" data-listen="input">' +
      '<span class="text-muted" style="font-size:10px;min-width:16px">' + (unit || '') + '</span></div>';
  }

  var SIZE_UNITS = ['px', '%', 'vw', 'vh', 'em', 'rem', 'auto'];

  function sizeRow(label, key, value, unitValue) {
    var isAuto = unitValue === 'auto';
    var unitKey = key === '_width' ? '_widthUnit' : '_heightUnit';
    return '<div class="prop-row">' +
      '<label>' + label + '</label>' +
      '<input type="number" data-prop="' + key + '" value="' + (value || '0') + '" step="1"' +
        (isAuto ? ' disabled style="opacity:0.4;width:54px"' : ' style="width:54px"') + '>' +
      '<select data-prop="' + unitKey + '" style="width:54px;margin-left:4px">' +
        SIZE_UNITS.map(function(u) {
          return '<option value="' + u + '"' + (u === (unitValue || 'px') ? ' selected' : '') + '>' + u + '</option>';
        }).join('') +
      '</select>' +
    '</div>';
  }

  function numberWithUnit(label, key, value, unitValue, attr) {
    attr = attr || 'data-style';
    return '<div class="prop-row"><label>' + label + '</label>' +
      '<input type="number" ' + attr + '="' + key + '" value="' + (value || '14') + '" step="1" style="width:60px">' +
      '<select ' + attr + '="' + key + 'Unit" style="width:55px">' +
        optionList(['px','rem','em','%','vw','vh'], unitValue || 'px') +
      '</select></div>';
  }

  function textRow(label, key, value, attr) {
    attr = attr || 'data-style';
    return '<div class=\"prop-row\"><label>' + label + '</label>' +
      '<input type=\"text\" ' + attr + '=\"' + key + '\" value=\"' + (value || '') + '\" style=\"flex:1\"></div>';
  }

  function selectRow(label, key, options, value, attr) {
    attr = attr || 'data-style';
    var usedAttr = key.startsWith('_') && attr === 'data-style' ? 'data-prop' : attr;
    return '<div class="prop-row"><label>' + label + '</label>' +
      '<select ' + usedAttr + '="' + key + '">' +
        optionList(options, value) +
      '</select></div>';
  }

  function rangeRow(label, key, value, min, max, step, attr) {
    attr = attr || 'data-style';
    return '<div class="prop-row"><label>' + label + '</label>' +
      '<input type="range" ' + attr + '="' + key + '" value="' + (value || '1') + '" min="' + min + '" max="' + max + '" step="' + step + '">' +
      '<span class="text-muted" data-range-val="' + key + '" style="font-size:11px;min-width:28px;text-align:right">' + (value || '1') + '</span></div>';
  }

  function fourSide(prefix, s, suffix, attr) {
    attr = attr || 'data-style';
    suffix = suffix || '';
    var sides = ['Top','Right','Bottom','Left'];
    var html = '<div class="prop-row-4">';
    sides.forEach(function (side) {
      var k = prefix + side + suffix;
      html += '<div class="mini-input-group">' +
        '<input type="number" ' + attr + '="' + k + '" value="' + (s[k] || '0') + '" step="1">' +
        '<label>' + side.charAt(0) + '</label></div>';
    });
    html += '</div>';
    return html;
  }

  function fourCorner(prefix, s, suffix, attr) {
    attr = attr || 'data-style';
    suffix = suffix || '';
    var corners = ['TopLeft','TopRight','BottomRight','BottomLeft'];
    var labels = ['TL','TR','BR','BL'];
    var html = '<div class="prop-row-4">';
    corners.forEach(function (corner, i) {
      var k = prefix + corner + suffix;
      html += '<div class="mini-input-group">' +
        '<input type="number" ' + attr + '="' + k + '" value="' + (s[k] || '0') + '" step="1">' +
        '<label>' + labels[i] + '</label></div>';
    });
    html += '</div>';
    return html;
  }

  /* ---- Background / Gradient Row ---- */
  function backgroundRow(s, attr) {
    attr = attr || 'data-style';
    var bg = s.backgroundColor || '';
    var isGradient = bg.startsWith('linear-gradient') || bg.startsWith('radial-gradient') || bg.startsWith('conic-gradient');
    var type = 'solid';
    if (bg.startsWith('linear-gradient')) type = 'linear';
    else if (bg.startsWith('radial-gradient')) type = 'radial';
    else if (bg.startsWith('conic-gradient')) type = 'conic';

    var html = '<div class="prop-row gradient-type-row">' +
      '<label>BG Type</label>' +
      '<select id="bg-gradient-type">' +
        '<option value="solid"' + (type==='solid'?' selected':'') + '>Solid</option>' +
        '<option value="linear"' + (type==='linear'?' selected':'') + '>Linear ↗</option>' +
        '<option value="radial"' + (type==='radial'?' selected':'') + '>Radial ◎</option>' +
        '<option value="conic"' + (type==='conic'?' selected':'') + '>Conic ⟳</option>' +
      '</select>' +
    '</div>';

    if (type === 'solid') {
      html += '<div class="prop-row"><label>Color</label><div class="color-input-wrapper">' +
        '<input type="color" ' + attr + '="backgroundColor" value="' + toHex(bg) + '">' +
        '<input type="text" ' + attr + '="backgroundColor" value="' + escHtml(bg) + '" style="font-size:11px">' +
        '</div></div>';
    } else {
      // Gradient editor
      html += '<div class="gradient-editor" id="gradient-editor-panel">' +
        '<div class="prop-row">' +
          '<label>Gradient CSS</label>' +
        '</div>' +
        '<textarea id="gradient-css-input" class="gradient-css-textarea" rows="3" ' +
          'placeholder="e.g. linear-gradient(135deg, #7c5cfc 0%, #00d4ff 100%)">' +
          escHtml(bg) +
        '</textarea>' +
        '<div class="gradient-presets">' +
          gradientPresets().map(function(p) {
            return '<div class="gradient-preset-swatch" title="' + escHtml(p.name) + '" ' +
              'data-gradient="' + escHtml(p.value) + '" ' +
              'style="background:' + p.value + '"></div>';
          }).join('') +
        '</div>' +
        '<div class="prop-row" style="margin-top:6px">' +
          '<button class="btn btn-sm" id="btn-apply-gradient" style="width:100%">Apply Gradient</button>' +
        '</div>' +
      '</div>';
    }
    return html;
  }

  function gradientPresets() {
    return [
      { name: 'Purple Blue', value: 'linear-gradient(135deg, #7c5cfc 0%, #00d4ff 100%)' },
      { name: 'Sunset', value: 'linear-gradient(135deg, #f97316 0%, #ec4899 100%)' },
      { name: 'Ocean', value: 'linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%)' },
      { name: 'Forest', value: 'linear-gradient(135deg, #22c55e 0%, #0ea5e9 100%)' },
      { name: 'Fire', value: 'linear-gradient(135deg, #ef4444 0%, #f97316 100%)' },
      { name: 'Night', value: 'linear-gradient(135deg, #0d0d14 0%, #2a2a4a 100%)' },
      { name: 'Gold', value: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)' },
      { name: 'Radial Purple', value: 'radial-gradient(ellipse at center, #7c5cfc 0%, #0d0d14 100%)' },
      { name: 'Radial Glow', value: 'radial-gradient(ellipse at 50% 0%, #00d4ff33 0%, transparent 70%)' },
    ];
  }

  /* ---- CSS Transitions Editor ---- */
  function transitionsEditor(c) {
    var transitions = (c && c.transitions) || [];
    var TRANSITION_PROPS = ['all', 'background-color', 'color', 'transform', 'opacity',
      'border', 'box-shadow', 'width', 'height', 'padding', 'margin', 'font-size', 'border-radius'];
    var EASING_FNS = ['ease', 'linear', 'ease-in', 'ease-out', 'ease-in-out', 'cubic-bezier(0.4,0,0.2,1)'];

    var html = '<div class="transitions-editor" id="transitions-editor">';
    if (transitions.length === 0) {
      html += '<div class="prop-row" style="font-size:11px;color:var(--text-muted)">No transitions. Add one below.</div>';
    }
    transitions.forEach(function (t, i) {
      html += '<div class="transition-row" data-t-idx="' + i + '">' +
        '<select class="t-prop" data-t-idx="' + i + '" data-t-field="property">' +
          optionList(TRANSITION_PROPS, t.property || 'all') +
        '</select>' +
        '<input type="number" class="t-dur" data-t-idx="' + i + '" data-t-field="duration" ' +
          'value="' + (t.duration || '0.3') + '" step="0.1" min="0" style="width:50px" title="Duration (s)">' +
        '<span style="font-size:10px;color:var(--text-muted)">s</span>' +
        '<select class="t-ease" data-t-idx="' + i + '" data-t-field="easing" style="width:80px">' +
          optionList(EASING_FNS, t.easing || 'ease') +
        '</select>' +
        '<input type="number" class="t-delay" data-t-idx="' + i + '" data-t-field="delay" ' +
          'value="' + (t.delay || '0') + '" step="0.1" min="0" style="width:40px" title="Delay (s)">' +
        '<button class="btn btn-icon btn-danger btn-sm t-remove" data-t-idx="' + i + '" ' +
          'style="padding:2px 5px;font-size:11px" title="Remove">✕</button>' +
      '</div>';
    });
    html += '<button class="btn btn-sm" id="btn-add-transition" style="width:100%;margin-top:6px">+ Add Transition</button>';
    html += '</div>';
    return html;
  }

  /* ---- Select / Datalist Options Editor ---- */
  function selectOptionsEditor(c) {
    var options = c.selectOptions || (c.content ? c.content.split('\n').filter(Boolean) : ['Option 1', 'Option 2', 'Option 3']);
    var html = '<div class="options-editor" id="options-editor">';
    options.forEach(function (opt, i) {
      html += '<div class="option-row" data-opt-idx="' + i + '">' +
        '<input type="text" class="opt-value" data-opt-idx="' + i + '" value="' + escHtml(opt) + '" style="flex:1">' +
        '<button class="btn btn-icon btn-sm opt-move-up" data-opt-idx="' + i + '" title="Move up" style="padding:2px 5px;font-size:11px">↑</button>' +
        '<button class="btn btn-icon btn-sm opt-move-down" data-opt-idx="' + i + '" title="Move down" style="padding:2px 5px;font-size:11px">↓</button>' +
        '<button class="btn btn-icon btn-danger btn-sm opt-remove" data-opt-idx="' + i + '" style="padding:2px 5px;font-size:11px">✕</button>' +
      '</div>';
    });
    html += '<button class="btn btn-sm" id="btn-add-option" style="width:100%;margin-top:6px">+ Add Option</button>';
    html += '</div>';
    return html;
  }

  function optionList(options, selected) {
    return options.map(function (o) {
      return '<option value="' + o + '"' + (o === selected ? ' selected' : '') + '>' + o + '</option>';
    }).join('');
  }

  function escHtml(s) {
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  function toHex(color) {
    if (!color || color === 'transparent') return '#000000';
    if (color.startsWith('#') && (color.length === 7 || color.length === 4)) return color;
    if (color.startsWith('rgb')) {
      var m = color.match(/[\d.]+/g);
      if (m && m.length >= 3) {
        var hex = '#' + [m[0],m[1],m[2]].map(function(x){ return parseInt(x).toString(16).padStart(2,'0'); }).join('');
        return hex;
      }
    }
    return '#000000';
  }

  /* ---- Input Validation ---- */
  // Numeric-only style keys — garbage values are rejected before hitting state
  var NUMERIC_STYLE_KEYS = new Set([
    'fontSize','borderTopWidth','borderRightWidth','borderBottomWidth','borderLeftWidth',
    'borderTopLeftRadius','borderTopRightRadius','borderBottomRightRadius','borderBottomLeftRadius',
    'paddingTop','paddingRight','paddingBottom','paddingLeft',
    'marginTop','marginRight','marginBottom','marginLeft',
    'boxShadowX','boxShadowY','boxShadowBlur','boxShadowSpread',
    'opacity','transformX','transformY','transformRotate','transformScale',
    'backdropBlur','backdropBrightness'
  ]);

  function isValidStyleValue(key, val) {
    if (!NUMERIC_STYLE_KEYS.has(key)) return true;
    if (val === '' || val === null || val === undefined) return true;
    var n = parseFloat(val);
    if (isNaN(n) || !isFinite(n)) return false;
    if (key === 'opacity' && (n < 0 || n > 1)) return false;
    if (key === 'transformScale' && n <= 0) return false;
    return true;
  }

  /* ---- Input Binding ---- */
  function bindInputs() {
    if (!currentComp || !panelBody) return;
    var id = currentComp.id;

    panelBody.querySelectorAll('[data-style]').forEach(function (inp) {
      var key = inp.getAttribute('data-style');
      // Pseudo-layout keys are handled by a dedicated second pass below
      if (/^pseudo(Display|Position|Top|Right|Bottom|Left|CssWidth|CssHeight|ZIndex|PointerEvents)$/.test(key)) return;
      // Number inputs with data-listen="input" fire live; others use change
      var evName = (inp.type === 'range' || inp.type === 'color' || inp.getAttribute('data-listen') === 'input') ? 'input' : 'change';

      inp.addEventListener(evName, function () {
        var val = inp.value;

        // Validate before writing to state — reject garbage numeric values
        if (!isValidStyleValue(key, val)) {
          inp.style.outline = '2px solid #ef4444';
          return;
        }
        inp.style.outline = '';

        var update = {};
        update[key] = val;
        
        if (activeStyleStateTab === 'hover') {
          OH.updateComponentHoverStyle(id, update);
        } else if (activeStyleStateTab === 'before') {
          OH.updateComponentPseudoStyle(id, '::before', update);
        } else if (activeStyleStateTab === 'after') {
          OH.updateComponentPseudoStyle(id, '::after', update);
        } else {
          OH.updateComponentStyle(id, update);
        }

        if (inp.type === 'color') {
          var sibling = inp.parentElement.querySelector('input[type="text"][data-style="' + key + '"]');
          if (sibling) sibling.value = val;
        } else if (inp.type === 'text' && inp.parentElement.querySelector('input[type="color"][data-style="' + key + '"]')) {
          var colorInp = inp.parentElement.querySelector('input[type="color"][data-style="' + key + '"]');
          if (colorInp) colorInp.value = toHex(val);
        }

        // Update range display
        if (inp.type === 'range') {
          var span = panelBody.querySelector('[data-range-val="' + key + '"]');
          if (span) span.textContent = val;
        }
      });
    });

    /* ---- Pseudo-specific layout/position fields (data-style with pseudo* keys) ---- */
    // Map from the field's data-style key to the real CSS property stored in beforeStyles/afterStyles
    var PSEUDO_KEY_MAP = {
      pseudoDisplay:       'display',
      pseudoPosition:      'position',
      pseudoTop:           'top',
      pseudoRight:         'right',
      pseudoBottom:        'bottom',
      pseudoLeft:          'left',
      pseudoCssWidth:      'cssWidth',
      pseudoCssHeight:     'cssHeight',
      pseudoZIndex:        'zIndex',
      pseudoPointerEvents: 'pointerEvents'
    };

    panelBody.querySelectorAll('[data-style]').forEach(function (inp) {
      var key = inp.getAttribute('data-style');
      if (!PSEUDO_KEY_MAP.hasOwnProperty(key)) return; // already handled above
      var cssKey = PSEUDO_KEY_MAP[key];
      var pseudo = activeStyleStateTab === 'before' ? '::before' : '::after';
      inp.addEventListener('change', function () {
        var update = {};
        update[cssKey] = inp.value;
        OH.updateComponentPseudoStyle(id, pseudo, update);
      });
    });

    /* ---- Appearance Apply Button ---- */
    var btnApplyAppearance = document.getElementById('btn-apply-appearance');
    if (btnApplyAppearance) {
      btnApplyAppearance.addEventListener('click', function() {
        OH.toast('Appearance applied!', 'success');
        if (OH.renderCanvas) OH.renderCanvas();
      });
    }

    var btnPresetGlass = document.getElementById('btn-preset-glass');
    if (btnPresetGlass) {
      btnPresetGlass.addEventListener('click', function() {
        var isDark = document.body.classList.contains('light-mode') ? false : true;
        var rgbaBg = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, 0.3)';
        var rgbaBorder = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.4)';
        OH.updateComponentStyle(id, {
          backgroundColor: rgbaBg,
          backdropBlur: '16',
          borderTopColor: rgbaBorder,
          borderRightColor: rgbaBorder,
          borderBottomColor: rgbaBorder,
          borderLeftColor: rgbaBorder
        });
        OH.toast('Glassmorphism applied!', 'success');
        if (OH.renderCanvas) OH.renderCanvas();
      });
    }

    /* ---- Reset pseudo-element button ---- */
    var resetPseudoBtn = document.getElementById('btn-reset-pseudo');
    if (resetPseudoBtn) {
      resetPseudoBtn.addEventListener('click', function () {
        var pseudo = resetPseudoBtn.getAttribute('data-pseudo'); // '::before' or '::after'
        if (OH.clearPseudoStyles) {
          OH.clearPseudoStyles(id, pseudo);
          render(); // re-render panel to clear all fields
        }
      });
    }

    /* ---- Table Structure Apply ---- */
    var applyTableBtn = document.getElementById('btn-table-apply');
    if (applyTableBtn && currentComp && currentComp.type === 'table') {
      applyTableBtn.addEventListener('click', function() {
        var rows = parseInt(document.getElementById('prop-table-rows').value, 10) || 2;
        var cols = parseInt(document.getElementById('prop-table-cols').value, 10) || 3;
        var hasHeader = document.getElementById('prop-table-header').checked;
        
        // Parse existing content to preserve data
        var existingRows = (currentComp.content || '').split('\n').map(function(r) { return r.split(','); });
        var newContentArr = [];
        var totalRows = hasHeader ? rows + 1 : rows;
        
        for (var r = 0; r < totalRows; r++) {
          var rowArr = [];
          for (var c = 0; c < cols; c++) {
            if (existingRows[r] && existingRows[r][c] !== undefined) {
              rowArr.push(existingRows[r][c]);
            } else {
              if (hasHeader && r === 0) rowArr.push('Header ' + (c + 1));
              else rowArr.push('Row ' + (hasHeader ? r : r + 1) + ' Cell ' + (c + 1));
            }
          }
          newContentArr.push(rowArr.join(','));
        }
        
        OH.updateComponent(currentComp.id, {
          tableRows: rows,
          tableCols: cols,
          tableHasHeader: hasHeader,
          content: newContentArr.join('\n')
        });
        
        var contentTextarea = document.getElementById('prop-content');
        if (contentTextarea) {
          contentTextarea.value = newContentArr.join('\n');
        }
        // Force the canvas to re-render the node
        OH.renderCanvas(); 
      });
    }

    // Special prop inputs (data-prop)
    panelBody.querySelectorAll('[data-prop]').forEach(function (inp) {
      var key = inp.getAttribute('data-prop');
      inp.addEventListener('change', function () {
        var val = inp.value;

        // Size — must be a positive integer (or 0 when unit is auto); clamp to [1, 9999]
        if (key === '_width') {
          var wUnit = (currentComp.sizeUnit && currentComp.sizeUnit.width) || 'px';
          if (wUnit === 'auto') return; // auto: no numeric value needed
          var w = parseInt(val, 10);
          if (isNaN(w) || w <= 0) { inp.style.outline = '2px solid #ef4444'; return; }
          inp.style.outline = '';
          w = Math.min(w, 9999);
          OH.updateComponent(id, { size: { width: w, height: currentComp.size.height } });
        } else if (key === '_height') {
          var hUnit = (currentComp.sizeUnit && currentComp.sizeUnit.height) || 'px';
          if (hUnit === 'auto') return;
          var h = parseInt(val, 10);
          if (isNaN(h) || h <= 0) { inp.style.outline = '2px solid #ef4444'; return; }
          inp.style.outline = '';
          h = Math.min(h, 9999);
          OH.updateComponent(id, { size: { width: currentComp.size.width, height: h } });
        } else if (key === '_widthUnit') {
          var su = Object.assign({}, currentComp.sizeUnit || { width: 'px', height: 'px' });
          su.width = val;
          OH.updateComponent(id, { sizeUnit: su });
          render(); // refresh so number input enables/disables based on 'auto'
        } else if (key === '_heightUnit') {
          var su = Object.assign({}, currentComp.sizeUnit || { width: 'px', height: 'px' });
          su.height = val;
          OH.updateComponent(id, { sizeUnit: su });
          render();
        }
        // Animation
        else if (key === '_animType') {
          OH.updateComponentAnimation(id, { type: val });
        } else if (key === '_animDuration') {
          OH.updateComponentAnimation(id, { duration: val });
        } else if (key === '_animDelay') {
          OH.updateComponentAnimation(id, { delay: val });
        } else if (key === '_animIterations') {
          OH.updateComponentAnimation(id, { iterationCount: val });
        } else if (key === '_animTiming') {
          OH.updateComponentAnimation(id, { timingFunction: val });
        }
        // Layout
        else if (key === '_layoutDisplay') {
          OH.updateComponentLayout(id, { display: val });
          render(); // re-render panel to show/hide flex vs grid options
        } else if (key === '_layoutFlexDir') {
          OH.updateComponentLayout(id, { flexDirection: val });
        } else if (key === '_layoutJustify') {
          OH.updateComponentLayout(id, { justifyContent: val });
        } else if (key === '_layoutAlign') {
          OH.updateComponentLayout(id, { alignItems: val });
        } else if (key === '_layoutGap') {
          OH.updateComponentLayout(id, { gap: val });
        } else if (key === '_layoutOverflow') {
          OH.updateComponentLayout(id, { overflow: val });
        } else if (key === '_layoutFlexWrap') {
          OH.updateComponentLayout(id, { flexWrap: val });
        } else if (key === '_layoutGridCols') {
          OH.updateComponentLayout(id, { gridTemplateColumns: val });
        } else if (key === '_layoutGridRows') {
          OH.updateComponentLayout(id, { gridTemplateRows: val });
        }
        // Child positioning (flex/grid child props)
        else if (key === '_childAlignSelf') {
          OH.updateComponent(id, { alignSelf: val });
        } else if (key === '_childFlexGrow') {
          OH.updateComponent(id, { flexGrow: parseFloat(val) || 0 });
        } else if (key === '_childFlexShrink') {
          OH.updateComponent(id, { flexShrink: parseFloat(val) !== undefined ? parseFloat(val) : 1 });
        } else if (key === '_childFlexBasis') {
          OH.updateComponent(id, { flexBasis: val || 'auto' });
        } else if (key === '_childOrder') {
          OH.updateComponent(id, { order: val !== '' ? parseInt(val) : '' });
        }
        // CSS Position
        else if (key === '_cssPosition') {
          OH.updateComponent(id, { cssPosition: val });
          render(); // re-render to show/hide offset inputs
        } else if (key === '_cssTop') {
          OH.updateComponent(id, { cssTop: val });
        } else if (key === '_cssRight') {
          OH.updateComponent(id, { cssRight: val });
        } else if (key === '_cssBottom') {
          OH.updateComponent(id, { cssBottom: val });
        } else if (key === '_cssLeft') {
          OH.updateComponent(id, { cssLeft: val });
        } else if (key === '_cssZIndex') {
          OH.updateComponent(id, { cssZIndex: val !== '' ? val : '' });
        }
        // Table Inner Styles
        else if (key === '_tableCellPadding') {
          var ts = Object.assign({}, currentComp.tableStyles || { padding: 12, borderType: 'horizontal', borderWidth: 1, borderColor: '#3a3a4a', headerBg: '#2a2a3a' });
          ts.padding = parseInt(val, 10);
          if (isNaN(ts.padding) || ts.padding < 0) { inp.style.outline = '2px solid #ef4444'; return; }
          inp.style.outline = '';
          OH.updateComponent(id, { tableStyles: ts });
        }
        else if (key === '_tableBorderType') {
          var ts = Object.assign({}, currentComp.tableStyles || { padding: 12, borderType: 'horizontal', borderWidth: 1, borderColor: '#3a3a4a', headerBg: '#2a2a3a' });
          ts.borderType = val;
          OH.updateComponent(id, { tableStyles: ts });
        }
        else if (key === '_tableBorderWidth') {
          var ts = Object.assign({}, currentComp.tableStyles || { padding: 12, borderType: 'horizontal', borderWidth: 1, borderColor: '#3a3a4a', headerBg: '#2a2a3a' });
          ts.borderWidth = parseInt(val, 10);
          if (isNaN(ts.borderWidth) || ts.borderWidth < 0) { inp.style.outline = '2px solid #ef4444'; return; }
          inp.style.outline = '';
          OH.updateComponent(id, { tableStyles: ts });
        }
        else if (key === '_tableBorderColor') {
          if (inp.type === 'color') {
            var sibling = inp.parentElement.querySelector('input[type="text"][data-prop="' + key + '"]');
            if (sibling) sibling.value = val;
          } else if (inp.type === 'text') {
            var colorInp = inp.parentElement.querySelector('input[type="color"][data-prop="' + key + '"]');
            if (colorInp) colorInp.value = toHex(val);
          }
          var ts = Object.assign({}, currentComp.tableStyles || { padding: 12, borderType: 'horizontal', borderWidth: 1, borderColor: '#3a3a4a', headerBg: '#2a2a3a' });
          ts.borderColor = val;
          OH.updateComponent(id, { tableStyles: ts });
        }
        else if (key === '_tableHeaderBg') {
          if (inp.type === 'color') {
            var sibling = inp.parentElement.querySelector('input[type="text"][data-prop="' + key + '"]');
            if (sibling) sibling.value = val;
          } else if (inp.type === 'text') {
            var colorInp = inp.parentElement.querySelector('input[type="color"][data-prop="' + key + '"]');
            if (colorInp) colorInp.value = toHex(val);
          }
          var ts = Object.assign({}, currentComp.tableStyles || { padding: 12, borderType: 'horizontal', borderWidth: 1, borderColor: '#3a3a4a', headerBg: '#2a2a3a' });
          ts.headerBg = val;
          OH.updateComponent(id, { tableStyles: ts });
        }
      });
    });

    // Content textarea
    var contentEl = document.getElementById('prop-content');
    if (contentEl) {
      contentEl.addEventListener('input', function () {
        OH.updateComponent(id, { content: contentEl.value });
      });
    }

    // Image fields
    var imgSrcEl = document.getElementById('prop-img-src');
    if (imgSrcEl) {
      imgSrcEl.addEventListener('change', function () {
        OH.updateComponent(id, { imgSrc: imgSrcEl.value.trim() });
      });
      imgSrcEl.addEventListener('paste', function () {
        setTimeout(function() { OH.updateComponent(id, { imgSrc: imgSrcEl.value.trim() }); }, 0);
      });
    }
    var imgAltEl = document.getElementById('prop-img-alt');
    if (imgAltEl) {
      imgAltEl.addEventListener('change', function () {
        OH.updateComponent(id, { imgAlt: imgAltEl.value });
      });
    }
    var imgFitEl = document.getElementById('prop-img-fit');
    if (imgFitEl) {
      imgFitEl.addEventListener('change', function () {
        OH.updateComponent(id, { imgObjectFit: imgFitEl.value });
      });
    }
    var imgUploadEl = document.getElementById('prop-img-upload');
    if (imgUploadEl) {
      imgUploadEl.addEventListener('change', function () {
        var file = imgUploadEl.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function (e) {
          OH.updateComponent(id, { imgSrc: e.target.result });
          if (imgSrcEl) imgSrcEl.value = e.target.result.substring(0, 40) + '…';
          OH.toast('Image loaded', 'success');
        };
        reader.readAsDataURL(file);
      });
    }

    // Placeholder
    var phEl = document.getElementById('prop-placeholder');
    if (phEl) {
      phEl.addEventListener('input', function () {
        OH.updateComponent(id, { placeholder: phEl.value });
      });
    }

    // Input attrs
    function bindTextProp(elId, prop) {
      var el = document.getElementById(elId);
      if (el) el.addEventListener('change', function() { OH.updateComponent(id, (function(o,k,v){o[k]=v;return o;})({},prop,el.value)); });
    }
    bindTextProp('prop-input-min', 'inputMin');
    bindTextProp('prop-input-max', 'inputMax');
    bindTextProp('prop-input-step', 'inputStep');
    bindTextProp('prop-input-name', 'inputName');
    bindTextProp('prop-label-for', 'labelFor');
    bindTextProp('prop-form-minlength', 'formMinlength');
    bindTextProp('prop-form-maxlength', 'formMaxlength');
    bindTextProp('prop-form-pattern', 'formPattern');

    // Validation checkboxes
    function bindCheckProp(elId, prop) {
      var el = document.getElementById(elId);
      if (el) el.addEventListener('change', function() {
        var u = {}; u[prop] = el.checked; OH.updateComponent(id, u);
      });
    }
    bindCheckProp('prop-form-required', 'formRequired');
    bindCheckProp('prop-form-disabled', 'formDisabled');
    bindCheckProp('prop-form-readonly', 'formReadonly');

    /* ---- Gradient Type Switcher ---- */
    var bgTypeSelect = document.getElementById('bg-gradient-type');
    if (bgTypeSelect) {
      bgTypeSelect.addEventListener('change', function () {
        var t = bgTypeSelect.value;
        var comp = OH.getComponent(id);
        var curBg = (comp && comp.styles && comp.styles.backgroundColor) || '';
        var newBg = curBg;
        if (t === 'solid') {
          // Strip gradient, keep first color or fallback
          var m = curBg.match(/#[0-9a-fA-F]{3,8}|rgba?\([^)]+\)/);
          newBg = m ? m[0] : '#1a1a24';
        } else if (t === 'linear') {
          newBg = 'linear-gradient(135deg, #7c5cfc 0%, #00d4ff 100%)';
        } else if (t === 'radial') {
          newBg = 'radial-gradient(ellipse at center, #7c5cfc 0%, #0d0d14 100%)';
        } else if (t === 'conic') {
          newBg = 'conic-gradient(from 0deg, #7c5cfc, #00d4ff, #7c5cfc)';
        }
        if (activeStyleStateTab === 'hover') {
          OH.updateComponentHoverStyle(id, { backgroundColor: newBg });
        } else if (activeStyleStateTab === 'before') {
          OH.updateComponentPseudoStyle(id, '::before', { backgroundColor: newBg });
        } else if (activeStyleStateTab === 'after') {
          OH.updateComponentPseudoStyle(id, '::after', { backgroundColor: newBg });
        } else {
          OH.updateComponentStyle(id, { backgroundColor: newBg });
        }
        render(); // re-render panel to show right editor
      });
    }

    /* ---- Gradient Presets ---- */
    panelBody.querySelectorAll('.gradient-preset-swatch').forEach(function (swatch) {
      swatch.addEventListener('click', function () {
        var val = swatch.getAttribute('data-gradient');
        var ta = document.getElementById('gradient-css-input');
        if (ta) ta.value = val;
        applyGradientValue(val);
      });
    });

    /* ---- Apply Gradient Button ---- */
    var applyGradBtn = document.getElementById('btn-apply-gradient');
    if (applyGradBtn) {
      applyGradBtn.addEventListener('click', function () {
        var ta = document.getElementById('gradient-css-input');
        if (ta) applyGradientValue(ta.value.trim());
      });
    }

    /* ---- Gradient textarea live preview ---- */
    var gradTa = document.getElementById('gradient-css-input');
    if (gradTa) {
      var gTimer;
      gradTa.addEventListener('input', function () {
        clearTimeout(gTimer);
        gTimer = setTimeout(function () { applyGradientValue(gradTa.value.trim()); }, 400);
      });
    }

    function applyGradientValue(val) {
      if (!val) return;
      if (activeStyleStateTab === 'hover') {
        OH.updateComponentHoverStyle(id, { backgroundColor: val });
      } else if (activeStyleStateTab === 'before') {
        OH.updateComponentPseudoStyle(id, '::before', { backgroundColor: val });
      } else if (activeStyleStateTab === 'after') {
        OH.updateComponentPseudoStyle(id, '::after', { backgroundColor: val });
      } else {
        OH.updateComponentStyle(id, { backgroundColor: val });
      }
    }

    /* ---- CSS Transitions ---- */
    var transEditor = document.getElementById('transitions-editor');
    if (transEditor) {
      function getTransitions() {
        var comp = OH.getComponent(id);
        return (comp && comp.transitions) ? comp.transitions.slice() : [];
      }
      function saveTransitions(arr) {
        OH.updateComponent(id, { transitions: arr });
        // Apply to canvas element immediately
        var el = document.querySelector('.canvas-component[data-id="' + id + '"] .canvas-component-inner');
        if (el) {
          el.style.transition = arr.length > 0
            ? arr.map(function(t){ return t.property+' '+(t.duration||0.3)+'s '+(t.easing||'ease')+' '+(t.delay||0)+'s'; }).join(', ')
            : '';
        }
      }

      transEditor.querySelectorAll('[data-t-field]').forEach(function (inp) {
        var idx = parseInt(inp.getAttribute('data-t-idx'));
        var field = inp.getAttribute('data-t-field');
        var ev = (inp.tagName === 'SELECT') ? 'change' : 'change';
        inp.addEventListener(ev, function () {
          var arr = getTransitions();
          if (!arr[idx]) return;
          arr[idx][field] = inp.value;
          saveTransitions(arr);
        });
      });

      transEditor.querySelectorAll('.t-remove').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var idx = parseInt(btn.getAttribute('data-t-idx'));
          var arr = getTransitions();
          arr.splice(idx, 1);
          saveTransitions(arr);
          render();
        });
      });

      var addTransBtn = document.getElementById('btn-add-transition');
      if (addTransBtn) {
        addTransBtn.addEventListener('click', function () {
          var arr = getTransitions();
          arr.push({ property: 'all', duration: '0.3', easing: 'ease', delay: '0' });
          saveTransitions(arr);
          render();
        });
      }
    }

    /* ---- Select / Datalist Options Editor ---- */
    var optEditor = document.getElementById('options-editor');
    if (optEditor) {
      function getOptions() {
        var comp = OH.getComponent(id);
        if (comp && comp.selectOptions) return comp.selectOptions.slice();
        return (comp && comp.content ? comp.content.split('\n').filter(Boolean) : ['Option 1']);
      }
      function saveOptions(arr) {
        OH.updateComponent(id, { selectOptions: arr, content: arr.join('\n') });
      }

      optEditor.querySelectorAll('.opt-value').forEach(function (inp) {
        inp.addEventListener('change', function () {
          var idx = parseInt(inp.getAttribute('data-opt-idx'));
          var arr = getOptions();
          arr[idx] = inp.value;
          saveOptions(arr);
        });
      });

      optEditor.querySelectorAll('.opt-remove').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var idx = parseInt(btn.getAttribute('data-opt-idx'));
          var arr = getOptions();
          arr.splice(idx, 1);
          saveOptions(arr);
          render();
        });
      });

      optEditor.querySelectorAll('.opt-move-up').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var idx = parseInt(btn.getAttribute('data-opt-idx'));
          if (idx === 0) return;
          var arr = getOptions();
          var tmp = arr[idx]; arr[idx] = arr[idx-1]; arr[idx-1] = tmp;
          saveOptions(arr);
          render();
        });
      });

      optEditor.querySelectorAll('.opt-move-down').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var idx = parseInt(btn.getAttribute('data-opt-idx'));
          var arr = getOptions();
          if (idx >= arr.length - 1) return;
          var tmp = arr[idx]; arr[idx] = arr[idx+1]; arr[idx+1] = tmp;
          saveOptions(arr);
          render();
        });
      });

      var addOptBtn = document.getElementById('btn-add-option');
      if (addOptBtn) {
        addOptBtn.addEventListener('click', function () {
          var arr = getOptions();
          arr.push('New Option');
          saveOptions(arr);
          render();
        });
      }
    }

    // Label
    var labelEl = document.getElementById('prop-label');
    if (labelEl) {
      labelEl.addEventListener('change', function () {
        OH.updateComponent(id, { label: labelEl.value });
      });
    }

    // Custom Class
    var customClassEl = document.getElementById('prop-custom-class');
    if (customClassEl) {
      customClassEl.addEventListener('change', function () {
        OH.updateComponent(id, { customClass: customClassEl.value.trim() });
      });
    }

    // Preview animation button
    var previewBtn = document.getElementById('btn-preview-anim');
    if (previewBtn) {
      previewBtn.addEventListener('click', function () {
        var comp = OH.getComponent(id);
        if (!comp || !comp.animation || comp.animation.type === 'none') {
          OH.toast('Select an animation type first', 'info');
          return;
        }
        // Animation is applied to the outer .canvas-component wrapper
        var el = document.querySelector('[data-id="' + id + '"]');
        if (!el) return;
        // Reset then replay
        el.style.animation = 'none';
        void el.offsetHeight; // force reflow
        el.style.animation =
          'oh-' + comp.animation.type + ' ' +
          (comp.animation.duration      || '1')    + 's ' +
          (comp.animation.timingFunction || 'ease') + ' ' +
          (comp.animation.delay          || '0')    + 's 1 both';
        OH.toast('▶ ' + comp.animation.type, 'info');
      });
    }
  }
})();
