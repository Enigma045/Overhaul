/* ================================================================
   OverHall — Keyframe Style Panel
   Self-contained style property editor for animation keyframes.
   All inputs use data-kf-prop so animation-editor.js can bind them
   without touching the main properties panel logic.
   ================================================================ */
(function () {
  'use strict';
  const OH = (window.OH = window.OH || {});

  const FONTS = ['Inter','Arial','Helvetica','Georgia','Times New Roman','Courier New','Verdana','Tahoma','Trebuchet MS','Roboto','Open Sans','Outfit','Poppins','Montserrat','Lato'];
  const BORDER_STYLES = ['none','solid','dashed','dotted','double','groove','ridge','inset','outset'];
  const FONT_WEIGHTS = ['100','200','300','400','500','600','700','800','900'];
  const TEXT_ALIGNS = ['left','center','right','justify'];

  /* ---- Small HTML helpers (all use data-kf-prop) ---- */

  function group(title, content) {
    return '<div class="prop-group"><div class="prop-group-title">' + title + '</div>' + content + '</div>';
  }

  function row(label, inputHtml) {
    return '<div class="prop-row"><label>' + label + '</label>' + inputHtml + '</div>';
  }

  function numInput(key, value, step) {
    return '<input type="number" data-kf-prop="' + key + '" value="' + (value !== undefined && value !== null ? value : '0') + '" step="' + (step || '1') + '">';
  }

  function colorInput(key, value) {
    var hex = toHex(value);
    return '<div class="color-input-wrapper">' +
      '<input type="color" data-kf-prop="' + key + '" value="' + hex + '">' +
      '<input type="text" data-kf-prop="' + key + '" value="' + esc(value || '') + '" style="font-size:11px">' +
      '</div>';
  }

  function selectInput(key, options, value) {
    return '<select data-kf-prop="' + key + '">' +
      options.map(function(o) {
        return '<option value="' + o + '"' + (o === value ? ' selected' : '') + '>' + o + '</option>';
      }).join('') +
      '</select>';
  }

  function rangeInput(key, value, min, max, step) {
    return '<input type="range" data-kf-prop="' + key + '" value="' + (value || '1') + '" min="' + min + '" max="' + max + '" step="' + step + '">' +
      '<span class="text-muted" data-range-val="' + key + '" style="font-size:11px;min-width:28px;text-align:right">' + (value || '1') + '</span>';
  }

  function fourSideRows(prefix, props, suffix) {
    suffix = suffix || '';
    var sides = ['Top','Right','Bottom','Left'];
    var html = '<div class="prop-row-4">';
    sides.forEach(function(side) {
      var k = prefix + side + suffix;
      html += '<div class="mini-input-group"><input type="number" data-kf-prop="' + k + '" value="' + (props[k] || '0') + '" step="1"><label>' + side.charAt(0) + '</label></div>';
    });
    html += '</div>';
    return html;
  }

  function fourCornerRows(prefix, props, suffix) {
    suffix = suffix || '';
    var corners = ['TopLeft','TopRight','BottomRight','BottomLeft'];
    var labels = ['TL','TR','BR','BL'];
    var html = '<div class="prop-row-4">';
    corners.forEach(function(corner, i) {
      var k = prefix + corner + suffix;
      html += '<div class="mini-input-group"><input type="number" data-kf-prop="' + k + '" value="' + (props[k] || '0') + '" step="1"><label>' + labels[i] + '</label></div>';
    });
    html += '</div>';
    return html;
  }

  function toHex(color) {
    if (!color || color === 'transparent') return '#000000';
    if (typeof color === 'string' && color.startsWith('#') && (color.length === 7 || color.length === 4)) return color;
    if (typeof color === 'string' && color.startsWith('rgb')) {
      var m = color.match(/[\d.]+/g);
      if (m && m.length >= 3) {
        return '#' + [m[0],m[1],m[2]].map(function(x){ return parseInt(x).toString(16).padStart(2,'0'); }).join('');
      }
    }
    return '#000000';
  }

  function esc(s) {
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  var KF_GRADIENT_PRESETS = [
    { name: 'Purple Blue',  value: 'linear-gradient(135deg, #7c5cfc 0%, #00d4ff 100%)' },
    { name: 'Sunset',       value: 'linear-gradient(135deg, #f97316 0%, #ec4899 100%)' },
    { name: 'Ocean',        value: 'linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%)' },
    { name: 'Forest',       value: 'linear-gradient(135deg, #22c55e 0%, #0ea5e9 100%)' },
    { name: 'Fire',         value: 'linear-gradient(135deg, #ef4444 0%, #f97316 100%)' },
    { name: 'Night',        value: 'linear-gradient(135deg, #0d0d14 0%, #2a2a4a 100%)' },
    { name: 'Gold',         value: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)' },
    { name: 'Radial Purple',value: 'radial-gradient(ellipse at center, #7c5cfc 0%, #0d0d14 100%)' },
    { name: 'Radial Glow',  value: 'radial-gradient(ellipse at 50% 0%, #00d4ff33 0%, transparent 70%)' },
    // @property spin-gradient — uses --oh-angle custom property animated via @property
    { name: '✦ Spin Gradient', value: '__spin-gradient__' },
  ];

  function backgroundGradientInput(key, value) {
    value = value || '';
    var isSpinGrad = value === '__spin-gradient__';
    var isGradient = !isSpinGrad && (value.startsWith('linear-gradient') || value.startsWith('radial-gradient') || value.startsWith('conic-gradient'));
    var type = 'solid';
    if (isSpinGrad) type = 'spin';
    else if (value.startsWith('linear-gradient')) type = 'linear';
    else if (value.startsWith('radial-gradient')) type = 'radial';
    else if (value.startsWith('conic-gradient')) type = 'conic';

    var html = '<div class="kf-bg-wrapper" data-kf-bg-key="' + key + '">';
    // Type selector
    html += '<div style="display:flex;gap:4px;margin-bottom:4px;">' +
      '<select class="kf-bg-type-select" style="flex:1;font-size:11px;">' +
        '<option value="solid"'   + (type==='solid'   ?' selected':'') + '>Solid</option>' +
        '<option value="linear"'  + (type==='linear'  ?' selected':'') + '>Linear ↗</option>' +
        '<option value="radial"'  + (type==='radial'  ?' selected':'') + '>Radial ◎</option>' +
        '<option value="conic"'   + (type==='conic'   ?' selected':'') + '>Conic ⟳</option>' +
        '<option value="spin"'    + (type==='spin'    ?' selected':'') + '>✦ Spin @property</option>' +
      '</select></div>';

    if (isSpinGrad) {
      // Spin-gradient UI — explain the @property mechanism
      html += '<div style="padding:6px;background:linear-gradient(135deg,#7c5cfc22,#00d4ff22);border:1px solid var(--accent);border-radius:4px;font-size:10px;color:var(--text-muted);line-height:1.5;">' +
        '<strong style="color:var(--accent);">@property animated gradient</strong><br>' +
        'Injects <code style="font-size:10px;background:var(--bg-hover);padding:1px 3px;border-radius:2px;">@property --oh-angle</code> and animates ' +
        '<code style="font-size:10px;background:var(--bg-hover);padding:1px 3px;border-radius:2px;">conic-gradient(from var(--oh-angle), ...)</code>.<br>' +
        'Set <strong>0deg → 360deg</strong> across keyframes via the angle input below.' +
        '</div>';
      html += '<div class="prop-row" style="margin-top:6px;"><label style="font-size:11px;">--oh-angle</label><input type="number" data-kf-prop="ohAngle" value="0" step="1" min="0" max="720" style="font-size:11px;"> <span style="font-size:10px;color:var(--text-muted);">deg</span></div>';
      // Colour stops textarea
      html += '<div class="prop-row"><label style="font-size:11px;">Color stops</label><input type="text" data-kf-prop="ohSpinStops" value="' + esc(value && typeof value === 'string' && value.includes(',') ? value : '#7c5cfc, #00d4ff, #7c5cfc') + '" style="font-size:11px;" placeholder="#7c5cfc, #00d4ff, #7c5cfc"></div>';
    } else if (!isGradient) {
      // Solid color
      html += '<div class="color-input-wrapper">' +
        '<input type="color" data-kf-prop="' + key + '" value="' + toHex(value) + '">' +
        '<input type="text"  data-kf-prop="' + key + '" value="' + esc(value) + '" style="font-size:11px">' +
        '</div>';
    } else {
      // Gradient editor
      html += '<textarea class="kf-gradient-textarea gradient-css-textarea" rows="2" ' +
        'placeholder="e.g. linear-gradient(135deg, #7c5cfc 0%, #00d4ff 100%)" ' +
        'style="width:100%;box-sizing:border-box;font-size:11px;resize:vertical;margin-bottom:4px;">' +
        esc(value) + '</textarea>';
      html += '<div class="gradient-presets" style="margin-bottom:4px;">';
      KF_GRADIENT_PRESETS.forEach(function(p) {
        if (p.value === '__spin-gradient__') {
          html += '<div class="gradient-preset-swatch" title="' + esc(p.name) + '" ' +
            'data-kf-gradient="' + esc(p.value) + '" ' +
            'style="background:conic-gradient(#7c5cfc,#00d4ff,#7c5cfc);width:20px;height:20px;border-radius:4px;cursor:pointer;display:inline-block;margin:1px;border:1px solid var(--accent);"></div>';
        } else {
          html += '<div class="gradient-preset-swatch" title="' + esc(p.name) + '" ' +
            'data-kf-gradient="' + esc(p.value) + '" ' +
            'style="background:' + p.value + ';width:20px;height:20px;border-radius:4px;cursor:pointer;display:inline-block;margin:1px;"></div>';
        }
      });
      html += '</div>';
      html += '<button class="btn btn-sm kf-apply-gradient" style="width:100%;font-size:11px;">Apply</button>';
    }
    html += '</div>';
    return html;
  }

  /* ---- Main render function ---- */

  OH.renderKeyframeStylePanel = function(props) {
    props = props || {};
    var html = '';

    // Transform
    html += group('Transform',
      row('Translate X', numInput('transformX', props.transformX) + '<span class="text-muted" style="font-size:10px;min-width:16px">px</span>') +
      row('Translate Y', numInput('transformY', props.transformY) + '<span class="text-muted" style="font-size:10px;min-width:16px">px</span>') +
      row('Rotate', numInput('transformRotate', props.transformRotate) + '<span class="text-muted" style="font-size:10px;min-width:16px">°</span>') +
      row('Scale', numInput('transformScale', props.transformScale !== undefined ? props.transformScale : '1', '0.01'))
    );

    // Colors
    html += group('Colors',
      row('Background', backgroundGradientInput('backgroundColor', props.backgroundColor)) +
      row('Text Color', colorInput('color', props.color))
    );

    // Typography
    html += group('Typography',
      row('Font', selectInput('fontFamily', FONTS, props.fontFamily)) +
      row('Weight', selectInput('fontWeight', FONT_WEIGHTS, props.fontWeight)) +
      row('Align', selectInput('textAlign', TEXT_ALIGNS, props.textAlign)) +
      row('Size', numInput('fontSize', props.fontSize) + '<span class="text-muted" style="font-size:10px;min-width:16px">px</span>')
    );

    // Border Width
    html += group('Border Width', fourSideRows('border', props, 'Width'));

    // Border Radius
    html += group('Border Radius', fourCornerRows('border', props, 'Radius'));

    // Border Style per side
    html += group('Border (Top)',
      row('Style', selectInput('borderTopStyle', BORDER_STYLES, props.borderTopStyle)) +
      row('Color', colorInput('borderTopColor', props.borderTopColor))
    );
    html += group('Border (Right)',
      row('Style', selectInput('borderRightStyle', BORDER_STYLES, props.borderRightStyle)) +
      row('Color', colorInput('borderRightColor', props.borderRightColor))
    );
    html += group('Border (Bottom)',
      row('Style', selectInput('borderBottomStyle', BORDER_STYLES, props.borderBottomStyle)) +
      row('Color', colorInput('borderBottomColor', props.borderBottomColor))
    );
    html += group('Border (Left)',
      row('Style', selectInput('borderLeftStyle', BORDER_STYLES, props.borderLeftStyle)) +
      row('Color', colorInput('borderLeftColor', props.borderLeftColor))
    );

    // Spacing
    html += group('Spacing',
      '<div class="prop-row"><label>Padding</label></div>' +
      fourSideRows('padding', props) +
      '<div class="prop-row" style="margin-top:6px"><label>Margin</label></div>' +
      fourSideRows('margin', props)
    );

    // Shadow
    html += group('Shadow',
      row('X', numInput('boxShadowX', props.boxShadowX) + '<span class="text-muted" style="font-size:10px;min-width:16px">px</span>') +
      row('Y', numInput('boxShadowY', props.boxShadowY) + '<span class="text-muted" style="font-size:10px;min-width:16px">px</span>') +
      row('Blur', numInput('boxShadowBlur', props.boxShadowBlur) + '<span class="text-muted" style="font-size:10px;min-width:16px">px</span>') +
      row('Spread', numInput('boxShadowSpread', props.boxShadowSpread) + '<span class="text-muted" style="font-size:10px;min-width:16px">px</span>') +
      row('Color', colorInput('boxShadowColor', props.boxShadowColor))
    );

    // Opacity
    html += group('Appearance',
      row('Opacity', rangeInput('opacity', props.opacity, 0, 1, 0.01))
    );

    // Motion Path (offset-path) — Fix 10: build input via DOM to avoid placeholder quote escaping bugs
    var offsetPathVal = props.offsetPath || '';
    var _opInput = document.createElement('input');
    _opInput.type = 'text';
    _opInput.setAttribute('data-kf-prop', 'offsetPath');
    _opInput.value = offsetPathVal;
    _opInput.placeholder = 'path("M0,0 C100,0 200,100 300,0")';
    _opInput.style.cssText = 'font-size:11px;width:100%;box-sizing:border-box;';
    var _opHTML = _opInput.outerHTML;
    html += group('Motion Path',
      row('offset-path',
        '<div style="display:flex;flex-direction:column;gap:4px;width:100%">' +
        _opHTML +
        '<div style="font-size:10px;color:var(--text-muted);line-height:1.4;">SVG path, circle(), ellipse(), or ray(). Leave blank to disable.</div>' +
        '</div>'
      ) +
      row('offset-distance', numInput('offsetDistance', props.offsetDistance !== undefined ? props.offsetDistance : '0', '1') + '<span class="text-muted" style="font-size:10px;min-width:16px">%</span>') +
      row('offset-rotate',
        '<select data-kf-prop="offsetRotate">' +
          '<option value="auto"' + ((!props.offsetRotate||props.offsetRotate==='auto')?' selected':'') + '>auto</option>' +
          '<option value="reverse"' + (props.offsetRotate==='reverse'?' selected':'') + '>reverse</option>' +
          '<option value="0deg"' + (props.offsetRotate==='0deg'?' selected':'') + '>0deg (fixed)</option>' +
          '<option value="90deg"' + (props.offsetRotate==='90deg'?' selected':'') + '>90deg</option>' +
          '<option value="180deg"' + (props.offsetRotate==='180deg'?' selected':'') + '>180deg</option>' +
        '</select>'
      )
    );

    // Size
    html += group('Size',
      row('Width', numInput('width', props.width) + '<span class="text-muted" style="font-size:10px;min-width:16px">px</span>') +
      row('Height', numInput('height', props.height) + '<span class="text-muted" style="font-size:10px;min-width:16px">px</span>')
    );

    return html;
  };

  /* ---- Bind all data-kf-prop inputs inside a container to a props object ---- */
  OH.bindKeyframeStylePanel = function(container, props, onChange) {
    container.querySelectorAll('[data-kf-prop]').forEach(function(inp) {
      inp.addEventListener('input', function() {
        var key = inp.getAttribute('data-kf-prop');
        var val = inp.value;
        props[key] = val;
        if (inp.type === 'color') {
          var textInp = container.querySelector('input[type="text"][data-kf-prop="' + key + '"]');
          if (textInp) textInp.value = val;
        }
        if (inp.type === 'text') {
          var colorInp = container.querySelector('input[type="color"][data-kf-prop="' + key + '"]');
          if (colorInp && val.length === 7 && val.startsWith('#')) colorInp.value = val;
        }
        if (inp.type === 'range') {
          var span = container.querySelector('[data-range-val="' + key + '"]');
          if (span) span.textContent = val;
        }
        if (onChange) onChange(key, val);
      });
    });

    // Gradient background: type switcher + textarea + presets
    container.querySelectorAll('.kf-bg-wrapper').forEach(function(wrapper) {
      var key = wrapper.getAttribute('data-kf-bg-key');

      var typeSelect = wrapper.querySelector('.kf-bg-type-select');
      if (typeSelect) {
        typeSelect.addEventListener('change', function() {
          var t = typeSelect.value;
          var current = props[key] || '';
          if (t === 'solid') {
            props[key] = '#ffffff';
          } else if (t === 'spin') {
            props[key] = '__spin-gradient__';
          } else {
            var defaults = {
              linear: 'linear-gradient(135deg, #7c5cfc 0%, #00d4ff 100%)',
              radial:  'radial-gradient(ellipse at center, #7c5cfc 0%, #0d0d14 100%)',
              conic:   'conic-gradient(from 0deg, #7c5cfc, #00d4ff, #7c5cfc)'
            };
            if (!current.startsWith(t + '-gradient')) {
              props[key] = defaults[t];
            }
          }
          if (onChange) onChange(key, props[key]);
          if (onChange) onChange('__rerender__', null);
        });
      }

      var textarea = wrapper.querySelector('.kf-gradient-textarea');
      if (textarea) {
        textarea.addEventListener('input', function() {
          var val = textarea.value.trim();
          if (val) { props[key] = val; if (onChange) onChange(key, val); }
        });
      }

      var applyBtn = wrapper.querySelector('.kf-apply-gradient');
      if (applyBtn) {
        applyBtn.addEventListener('click', function() {
          var ta = wrapper.querySelector('.kf-gradient-textarea');
          if (ta && ta.value.trim()) {
            props[key] = ta.value.trim();
            if (onChange) onChange(key, props[key]);
          }
        });
      }

      wrapper.querySelectorAll('[data-kf-gradient]').forEach(function(swatch) {
        swatch.addEventListener('click', function() {
          var val = swatch.getAttribute('data-kf-gradient');
          props[key] = val;
          var ta = wrapper.querySelector('.kf-gradient-textarea');
          if (ta) ta.value = val;
          if (onChange) onChange(key, val);
        });
      });
    });
  };

})();
