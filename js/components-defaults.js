/* ================================================================
   OverHall — Component Default Templates
   Extracted from state.js to keep state management lean.
   Loaded before state.js. Exposes: window.OH_DEFAULTS
   ================================================================ */
(function () {
  'use strict';
  window.OH_DEFAULTS = {
    button: {
      tag: 'button',
      label: 'Button',
      icon: '🖱️',
      content: 'Click Me',
      acceptsChildren: false,
      size: { width: 140, height: 44 },
      styles: {
        backgroundColor: '#7c5cfc',
        color: '#ffffff',
        fontSize: '14', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '600',
        borderTopWidth: '0', borderRightWidth: '0', borderBottomWidth: '0', borderLeftWidth: '0',
        borderTopStyle: 'solid', borderRightStyle: 'solid', borderBottomStyle: 'solid', borderLeftStyle: 'solid',
        borderTopColor: '#7c5cfc', borderRightColor: '#7c5cfc', borderBottomColor: '#7c5cfc', borderLeftColor: '#7c5cfc',
        borderTopLeftRadius: '8', borderTopRightRadius: '8', borderBottomRightRadius: '8', borderBottomLeftRadius: '8',
        paddingTop: '10', paddingRight: '24', paddingBottom: '10', paddingLeft: '24',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '4', boxShadowBlur: '12', boxShadowSpread: '0',
        boxShadowColor: 'rgba(124,92,252,0.3)',
        opacity: '1', textAlign: 'center'
      }
    },
    div: {
      tag: 'div',
      label: 'Div',
      icon: '⬜',
      content: '',
      acceptsChildren: true,
      size: { width: 200, height: 150 },
      styles: {
        backgroundColor: '#22222e',
        color: '#e8e8f0',
        fontSize: '14', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '400',
        borderTopWidth: '1', borderRightWidth: '1', borderBottomWidth: '1', borderLeftWidth: '1',
        borderTopStyle: 'solid', borderRightStyle: 'solid', borderBottomStyle: 'solid', borderLeftStyle: 'solid',
        borderTopColor: '#2a2a3a', borderRightColor: '#2a2a3a', borderBottomColor: '#2a2a3a', borderLeftColor: '#2a2a3a',
        borderTopLeftRadius: '8', borderTopRightRadius: '8', borderBottomRightRadius: '8', borderBottomLeftRadius: '8',
        paddingTop: '16', paddingRight: '16', paddingBottom: '16', paddingLeft: '16',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '0', boxShadowBlur: '0', boxShadowSpread: '0',
        boxShadowColor: 'transparent',
        opacity: '1', textAlign: 'left'
      }
    },
    navbar: {
      tag: 'nav',
      label: 'Navbar',
      icon: '🧭',
      content: '', // Will hold children usually
      acceptsChildren: true,
      size: { width: 600, height: 56 },
      styles: {
        backgroundColor: '#1a1a24',
        color: '#e8e8f0',
        fontSize: '14', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '500',
        borderTopWidth: '0', borderRightWidth: '0', borderBottomWidth: '0', borderLeftWidth: '0',
        borderTopStyle: 'solid', borderRightStyle: 'solid', borderBottomStyle: 'solid', borderLeftStyle: 'solid',
        borderTopColor: '#2a2a3a', borderRightColor: '#2a2a3a', borderBottomColor: '#2a2a3a', borderLeftColor: '#2a2a3a',
        borderTopLeftRadius: '0', borderTopRightRadius: '0', borderBottomRightRadius: '0', borderBottomLeftRadius: '0',
        paddingTop: '12', paddingRight: '24', paddingBottom: '12', paddingLeft: '24',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '2', boxShadowBlur: '8', boxShadowSpread: '0',
        boxShadowColor: 'rgba(0,0,0,0.3)',
        opacity: '1', textAlign: 'left',
        display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: '24'
      }
    },
    section: {
      tag: 'section',
      label: 'Section',
      icon: '📐',
      content: '',
      acceptsChildren: true,
      size: { width: 500, height: 300 },
      styles: {
        backgroundColor: '#1e1e2a',
        color: '#e8e8f0',
        fontSize: '16', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '400',
        borderTopWidth: '1', borderRightWidth: '1', borderBottomWidth: '1', borderLeftWidth: '1',
        borderTopStyle: 'solid', borderRightStyle: 'solid', borderBottomStyle: 'solid', borderLeftStyle: 'solid',
        borderTopColor: '#2a2a3a', borderRightColor: '#2a2a3a', borderBottomColor: '#2a2a3a', borderLeftColor: '#2a2a3a',
        borderTopLeftRadius: '12', borderTopRightRadius: '12', borderBottomRightRadius: '12', borderBottomLeftRadius: '12',
        paddingTop: '32', paddingRight: '32', paddingBottom: '32', paddingLeft: '32',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '4', boxShadowBlur: '16', boxShadowSpread: '0',
        boxShadowColor: 'rgba(0,0,0,0.2)',
        opacity: '1', textAlign: 'left'
      }
    },
    text: {
      tag: 'p',
      label: 'Text',
      icon: '📝',
      content: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
      acceptsChildren: false,
      size: { width: 300, height: 60 },
      styles: {
        backgroundColor: 'transparent',
        color: '#e8e8f0',
        fontSize: '16', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '400',
        borderTopWidth: '0', borderRightWidth: '0', borderBottomWidth: '0', borderLeftWidth: '0',
        borderTopStyle: 'none', borderRightStyle: 'none', borderBottomStyle: 'none', borderLeftStyle: 'none',
        borderTopColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: 'transparent', borderLeftColor: 'transparent',
        borderTopLeftRadius: '0', borderTopRightRadius: '0', borderBottomRightRadius: '0', borderBottomLeftRadius: '0',
        paddingTop: '8', paddingRight: '8', paddingBottom: '8', paddingLeft: '8',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '0', boxShadowBlur: '0', boxShadowSpread: '0',
        boxShadowColor: 'transparent',
        opacity: '1', textAlign: 'left'
      }
    },
    heading: {
      tag: 'h2',
      label: 'Heading',
      icon: '🔤',
      content: 'Heading Text',
      acceptsChildren: false,
      size: { width: 300, height: 50 },
      styles: {
        backgroundColor: 'transparent',
        color: '#e8e8f0',
        fontSize: '28', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '700',
        borderTopWidth: '0', borderRightWidth: '0', borderBottomWidth: '0', borderLeftWidth: '0',
        borderTopStyle: 'none', borderRightStyle: 'none', borderBottomStyle: 'none', borderLeftStyle: 'none',
        borderTopColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: 'transparent', borderLeftColor: 'transparent',
        borderTopLeftRadius: '0', borderTopRightRadius: '0', borderBottomRightRadius: '0', borderBottomLeftRadius: '0',
        paddingTop: '4', paddingRight: '4', paddingBottom: '4', paddingLeft: '4',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '0', boxShadowBlur: '0', boxShadowSpread: '0',
        boxShadowColor: 'transparent',
        opacity: '1', textAlign: 'left'
      }
    },
    image: {
      tag: 'img',
      label: 'Image',
      icon: '🖼️',
      content: '',
      imgSrc: '',
      imgAlt: 'Image',
      imgObjectFit: 'cover',
      acceptsChildren: false,
      size: { width: 200, height: 150 },
      styles: {
        backgroundColor: '#2a2a3a',
        borderTopLeftRadius: '8', borderTopRightRadius: '8', borderBottomRightRadius: '8', borderBottomLeftRadius: '8',
        paddingTop: '0', paddingRight: '0', paddingBottom: '0', paddingLeft: '0',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '0', boxShadowBlur: '0', boxShadowSpread: '0',
        boxShadowColor: 'transparent',
        opacity: '1',
        transformX: '0', transformY: '0', transformRotate: '0', transformScale: '1'
      }
    },
    table: {
      tag: 'table',
      label: 'Table',
      icon: '📊',
      tableRows: 2,
      tableCols: 3,
      tableHasHeader: true,
      tableStyles: {
        padding: 12,
        borderType: 'horizontal',
        borderWidth: 1,
        borderColor: '#3a3a4a',
        headerBg: '#2a2a3a'
      },
      content: 'Header 1,Header 2,Header 3\nRow 1 Cell 1,Row 1 Cell 2,Row 1 Cell 3\nRow 2 Cell 1,Row 2 Cell 2,Row 2 Cell 3',
      acceptsChildren: false,
      size: { width: 400, height: 150 },
      styles: {
        backgroundColor: '#1e1e2a',
        color: '#e8e8f0',
        fontSize: '14', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '400',
        borderTopWidth: '1', borderRightWidth: '1', borderBottomWidth: '1', borderLeftWidth: '1',
        borderTopStyle: 'solid', borderRightStyle: 'solid', borderBottomStyle: 'solid', borderLeftStyle: 'solid',
        borderTopColor: '#2a2a3a', borderRightColor: '#2a2a3a', borderBottomColor: '#2a2a3a', borderLeftColor: '#2a2a3a',
        borderTopLeftRadius: '8', borderTopRightRadius: '8', borderBottomRightRadius: '8', borderBottomLeftRadius: '8',
        paddingTop: '0', paddingRight: '0', paddingBottom: '0', paddingLeft: '0',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '4', boxShadowBlur: '12', boxShadowSpread: '0',
        boxShadowColor: 'rgba(0,0,0,0.2)',
        opacity: '1', textAlign: 'left'
      }
    },
    input: {
      tag: 'input',
      label: 'Text Field',
      icon: '⌨️',
      content: '',
      placeholder: 'Enter text...',
      acceptsChildren: false,
      size: { width: 240, height: 42 },
      styles: {
        backgroundColor: '#1a1a24',
        color: '#e8e8f0',
        fontSize: '14', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '400',
        borderTopWidth: '1', borderRightWidth: '1', borderBottomWidth: '1', borderLeftWidth: '1',
        borderTopStyle: 'solid', borderRightStyle: 'solid', borderBottomStyle: 'solid', borderLeftStyle: 'solid',
        borderTopColor: '#3a3a4a', borderRightColor: '#3a3a4a', borderBottomColor: '#3a3a4a', borderLeftColor: '#3a3a4a',
        borderTopLeftRadius: '8', borderTopRightRadius: '8', borderBottomRightRadius: '8', borderBottomLeftRadius: '8',
        paddingTop: '10', paddingRight: '14', paddingBottom: '10', paddingLeft: '14',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '0', boxShadowBlur: '0', boxShadowSpread: '0',
        boxShadowColor: 'transparent',
        opacity: '1', textAlign: 'left'
      }
    },
    textarea: {
      tag: 'textarea',
      label: 'Textarea',
      icon: '✍️',
      content: '',
      placeholder: 'Enter long description...',
      acceptsChildren: false,
      size: { width: 260, height: 90 },
      styles: {
        backgroundColor: '#1a1a24',
        color: '#e8e8f0',
        fontSize: '14', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '400',
        borderTopWidth: '1', borderRightWidth: '1', borderBottomWidth: '1', borderLeftWidth: '1',
        borderTopStyle: 'solid', borderRightStyle: 'solid', borderBottomStyle: 'solid', borderLeftStyle: 'solid',
        borderTopColor: '#3a3a4a', borderRightColor: '#3a3a4a', borderBottomColor: '#3a3a4a', borderLeftColor: '#3a3a4a',
        borderTopLeftRadius: '8', borderTopRightRadius: '8', borderBottomRightRadius: '8', borderBottomLeftRadius: '8',
        paddingTop: '10', paddingRight: '14', paddingBottom: '10', paddingLeft: '14',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '0', boxShadowBlur: '0', boxShadowSpread: '0',
        boxShadowColor: 'transparent',
        opacity: '1', textAlign: 'left'
      }
    },
    select: {
      tag: 'select',
      label: 'Dropdown',
      icon: '▼',
      content: 'Option 1',
      acceptsChildren: false,
      size: { width: 200, height: 42 },
      styles: {
        backgroundColor: '#1a1a24',
        color: '#e8e8f0',
        fontSize: '14', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '400',
        borderTopWidth: '1', borderRightWidth: '1', borderBottomWidth: '1', borderLeftWidth: '1',
        borderTopStyle: 'solid', borderRightStyle: 'solid', borderBottomStyle: 'solid', borderLeftStyle: 'solid',
        borderTopColor: '#3a3a4a', borderRightColor: '#3a3a4a', borderBottomColor: '#3a3a4a', borderLeftColor: '#3a3a4a',
        borderTopLeftRadius: '8', borderTopRightRadius: '8', borderBottomRightRadius: '8', borderBottomLeftRadius: '8',
        paddingTop: '10', paddingRight: '14', paddingBottom: '10', paddingLeft: '14',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '0', boxShadowBlur: '0', boxShadowSpread: '0',
        boxShadowColor: 'transparent',
        opacity: '1', textAlign: 'left'
      }
    },
    checkbox: {
      tag: 'label',
      label: 'Checkbox',
      icon: '☑️',
      content: 'Accept terms and conditions',
      acceptsChildren: false,
      size: { width: 240, height: 32 },
      styles: {
        backgroundColor: 'transparent',
        color: '#e8e8f0',
        fontSize: '14', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '400',
        borderTopWidth: '0', borderRightWidth: '0', borderBottomWidth: '0', borderLeftWidth: '0',
        borderTopStyle: 'none', borderRightStyle: 'none', borderBottomStyle: 'none', borderLeftStyle: 'none',
        borderTopColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: 'transparent', borderLeftColor: 'transparent',
        borderTopLeftRadius: '0', borderTopRightRadius: '0', borderBottomRightRadius: '0', borderBottomLeftRadius: '0',
        paddingTop: '0', paddingRight: '0', paddingBottom: '0', paddingLeft: '0',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '0', boxShadowBlur: '0', boxShadowSpread: '0',
        boxShadowColor: 'transparent',
        opacity: '1', textAlign: 'left'
      }
    },
    radio: {
      tag: 'label',
      label: 'Radio Button',
      icon: '🔘',
      content: 'Select this option',
      acceptsChildren: false,
      size: { width: 240, height: 32 },
      styles: {
        backgroundColor: 'transparent',
        color: '#e8e8f0',
        fontSize: '14', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '400',
        borderTopWidth: '0', borderRightWidth: '0', borderBottomWidth: '0', borderLeftWidth: '0',
        borderTopStyle: 'none', borderRightStyle: 'none', borderBottomStyle: 'none', borderLeftStyle: 'none',
        borderTopColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: 'transparent', borderLeftColor: 'transparent',
        borderTopLeftRadius: '0', borderTopRightRadius: '0', borderBottomRightRadius: '0', borderBottomLeftRadius: '0',
        paddingTop: '0', paddingRight: '0', paddingBottom: '0', paddingLeft: '0',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '0', boxShadowBlur: '0', boxShadowSpread: '0',
        boxShadowColor: 'transparent',
        opacity: '1', textAlign: 'left'
      }
    },
    card: {
      tag: 'div',
      label: 'Card',
      icon: '🃏',
      content: '', // Will hold children usually
      acceptsChildren: true,
      size: { width: 280, height: 200 },
      styles: {
        backgroundColor: '#1e1e2a',
        color: '#e8e8f0',
        fontSize: '14', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '400',
        borderTopWidth: '1', borderRightWidth: '1', borderBottomWidth: '1', borderLeftWidth: '1',
        borderTopStyle: 'solid', borderRightStyle: 'solid', borderBottomStyle: 'solid', borderLeftStyle: 'solid',
        borderTopColor: '#2a2a3a', borderRightColor: '#2a2a3a', borderBottomColor: '#2a2a3a', borderLeftColor: '#2a2a3a',
        borderTopLeftRadius: '16', borderTopRightRadius: '16', borderBottomRightRadius: '16', borderBottomLeftRadius: '16',
        paddingTop: '24', paddingRight: '24', paddingBottom: '24', paddingLeft: '24',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '8', boxShadowBlur: '24', boxShadowSpread: '0',
        boxShadowColor: 'rgba(0,0,0,0.3)',
        opacity: '1', textAlign: 'left'
      }
    },
    sidebar: {
      tag: 'aside',
      label: 'Sidebar',
      icon: '🗂️',
      content: '',
      acceptsChildren: true,
      size: { width: 220, height: 400 },
      styles: {
        backgroundColor: '#15151e',
        color: '#e8e8f0',
        fontSize: '14', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '400',
        borderTopWidth: '0', borderRightWidth: '1', borderBottomWidth: '0', borderLeftWidth: '0',
        borderTopStyle: 'solid', borderRightStyle: 'solid', borderBottomStyle: 'solid', borderLeftStyle: 'solid',
        borderTopColor: 'transparent', borderRightColor: '#242434', borderBottomColor: 'transparent', borderLeftColor: 'transparent',
        borderTopLeftRadius: '0', borderTopRightRadius: '0', borderBottomRightRadius: '0', borderBottomLeftRadius: '0',
        paddingTop: '20', paddingRight: '16', paddingBottom: '20', paddingLeft: '16',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '0', boxShadowBlur: '0', boxShadowSpread: '0',
        boxShadowColor: 'transparent',
        opacity: '1', textAlign: 'left',
        display: 'flex', flexDirection: 'column', gap: '16'
      }
    },
    footer: {
      tag: 'footer',
      label: 'Footer',
      icon: '👣',
      content: '© 2026 OverHall. All rights reserved.',
      acceptsChildren: true,
      size: { width: 600, height: 80 },
      styles: {
        backgroundColor: '#0a0a0f',
        color: '#8c8c9e',
        fontSize: '13', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '400',
        borderTopWidth: '1', borderRightWidth: '0', borderBottomWidth: '0', borderLeftWidth: '0',
        borderTopStyle: 'solid', borderRightStyle: 'solid', borderBottomStyle: 'solid', borderLeftStyle: 'solid',
        borderTopColor: '#1f1f2e', borderRightColor: 'transparent', borderBottomColor: 'transparent', borderLeftColor: 'transparent',
        borderTopLeftRadius: '0', borderTopRightRadius: '0', borderBottomRightRadius: '0', borderBottomLeftRadius: '0',
        paddingTop: '20', paddingRight: '24', paddingBottom: '20', paddingLeft: '24',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '0', boxShadowBlur: '0', boxShadowSpread: '0',
        boxShadowColor: 'transparent',
        opacity: '1', textAlign: 'center',
        display: 'flex', alignItems: 'center', justifyContent: 'center'
      }
    },
    hero: {
      tag: 'div',
      label: 'Hero',
      icon: '⚡',
      content: 'Build Beautiful Visual Web Systems',
      acceptsChildren: true,
      size: { width: 550, height: 260 },
      styles: {
        backgroundColor: '#1b1b26',
        color: '#ffffff',
        fontSize: '36', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '800',
        borderTopWidth: '0', borderRightWidth: '0', borderBottomWidth: '0', borderLeftWidth: '0',
        borderTopStyle: 'solid', borderRightStyle: 'solid', borderBottomStyle: 'solid', borderLeftStyle: 'solid',
        borderTopColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: 'transparent', borderLeftColor: 'transparent',
        borderTopLeftRadius: '24', borderTopRightRadius: '24', borderBottomRightRadius: '24', borderBottomLeftRadius: '24',
        paddingTop: '48', paddingRight: '40', paddingBottom: '48', paddingLeft: '40',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '12', boxShadowBlur: '32', boxShadowSpread: '0',
        boxShadowColor: 'rgba(0,0,0,0.4)',
        opacity: '1', textAlign: 'center',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16'
      }
    },
    form: {
      tag: 'form',
      label: 'Form',
      icon: '📋',
      content: '',
      acceptsChildren: true,
      size: { width: 320, height: 240 },
      styles: {
        backgroundColor: '#1a1a24',
        color: '#e8e8f0',
        fontSize: '14', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '400',
        borderTopWidth: '1', borderRightWidth: '1', borderBottomWidth: '1', borderLeftWidth: '1',
        borderTopStyle: 'solid', borderRightStyle: 'solid', borderBottomStyle: 'solid', borderLeftStyle: 'solid',
        borderTopColor: '#2d2d3d', borderRightColor: '#2d2d3d', borderBottomColor: '#2d2d3d', borderLeftColor: '#2d2d3d',
        borderTopLeftRadius: '12', borderTopRightRadius: '12', borderBottomRightRadius: '12', borderBottomLeftRadius: '12',
        paddingTop: '20', paddingRight: '20', paddingBottom: '20', paddingLeft: '20',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '4', boxShadowBlur: '12', boxShadowSpread: '0',
        boxShadowColor: 'rgba(0,0,0,0.25)',
        opacity: '1', textAlign: 'left',
        display: 'flex', flexDirection: 'column', gap: '12'
      }
    },
    badge: {
      tag: 'span',
      label: 'Badge',
      icon: '🏅',
      content: 'New Feature',
      acceptsChildren: false,
      size: { width: 100, height: 26 },
      styles: {
        backgroundColor: '#3b82f6',
        color: '#ffffff',
        fontSize: '11', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '700',
        borderTopWidth: '0', borderRightWidth: '0', borderBottomWidth: '0', borderLeftWidth: '0',
        borderTopStyle: 'solid', borderRightStyle: 'solid', borderBottomStyle: 'solid', borderLeftStyle: 'solid',
        borderTopColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: 'transparent', borderLeftColor: 'transparent',
        borderTopLeftRadius: '100', borderTopRightRadius: '100', borderBottomRightRadius: '100', borderBottomLeftRadius: '100',
        paddingTop: '4', paddingRight: '12', paddingBottom: '4', paddingLeft: '12',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '0', boxShadowBlur: '0', boxShadowSpread: '0',
        boxShadowColor: 'transparent',
        opacity: '1', textAlign: 'center',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center'
      }
    },
    divider: {
      tag: 'div',
      label: 'Divider',
      icon: '➖',
      content: '',
      acceptsChildren: false,
      size: { width: 300, height: 1 },
      styles: {
        backgroundColor: '#2e2e3e',
        color: 'transparent',
        fontSize: '0', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '400',
        borderTopWidth: '0', borderRightWidth: '0', borderBottomWidth: '0', borderLeftWidth: '0',
        borderTopStyle: 'none', borderRightStyle: 'none', borderBottomStyle: 'none', borderLeftStyle: 'none',
        borderTopColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: 'transparent', borderLeftColor: 'transparent',
        borderTopLeftRadius: '0', borderTopRightRadius: '0', borderBottomRightRadius: '0', borderBottomLeftRadius: '0',
        paddingTop: '0', paddingRight: '0', paddingBottom: '0', paddingLeft: '0',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '0', boxShadowBlur: '0', boxShadowSpread: '0',
        boxShadowColor: 'transparent',
        opacity: '1', textAlign: 'left'
      }
    },

    /* ============================================================
       BUTTONS
       ============================================================ */
    'submit-btn': {
      tag: 'button',
      label: 'Submit Button',
      icon: '✅',
      content: 'Submit',
      inputType: 'submit',
      acceptsChildren: false,
      size: { width: 140, height: 44 },
      styles: {
        backgroundColor: '#22c55e',
        color: '#ffffff',
        fontSize: '14', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '600',
        borderTopWidth: '0', borderRightWidth: '0', borderBottomWidth: '0', borderLeftWidth: '0',
        borderTopStyle: 'solid', borderRightStyle: 'solid', borderBottomStyle: 'solid', borderLeftStyle: 'solid',
        borderTopColor: '#22c55e', borderRightColor: '#22c55e', borderBottomColor: '#22c55e', borderLeftColor: '#22c55e',
        borderTopLeftRadius: '8', borderTopRightRadius: '8', borderBottomRightRadius: '8', borderBottomLeftRadius: '8',
        paddingTop: '10', paddingRight: '24', paddingBottom: '10', paddingLeft: '24',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '4', boxShadowBlur: '12', boxShadowSpread: '0',
        boxShadowColor: 'rgba(34,197,94,0.3)',
        opacity: '1', textAlign: 'center'
      }
    },
    'reset-btn': {
      tag: 'button',
      label: 'Reset Button',
      icon: '↩️',
      content: 'Reset',
      inputType: 'reset',
      acceptsChildren: false,
      size: { width: 120, height: 44 },
      styles: {
        backgroundColor: '#3a3a4a',
        color: '#e8e8f0',
        fontSize: '14', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '600',
        borderTopWidth: '1', borderRightWidth: '1', borderBottomWidth: '1', borderLeftWidth: '1',
        borderTopStyle: 'solid', borderRightStyle: 'solid', borderBottomStyle: 'solid', borderLeftStyle: 'solid',
        borderTopColor: '#4a4a5a', borderRightColor: '#4a4a5a', borderBottomColor: '#4a4a5a', borderLeftColor: '#4a4a5a',
        borderTopLeftRadius: '8', borderTopRightRadius: '8', borderBottomRightRadius: '8', borderBottomLeftRadius: '8',
        paddingTop: '10', paddingRight: '20', paddingBottom: '10', paddingLeft: '20',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '2', boxShadowBlur: '6', boxShadowSpread: '0',
        boxShadowColor: 'rgba(0,0,0,0.2)',
        opacity: '1', textAlign: 'center'
      }
    },

    /* ============================================================
       TEXT INPUTS
       ============================================================ */
    'input-search': {
      tag: 'input',
      label: 'Search Field',
      icon: '🔍',
      content: '',
      placeholder: 'Search...',
      inputType: 'search',
      acceptsChildren: false,
      size: { width: 240, height: 42 },
      styles: {
        backgroundColor: '#1a1a24',
        color: '#e8e8f0',
        fontSize: '14', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '400',
        borderTopWidth: '1', borderRightWidth: '1', borderBottomWidth: '1', borderLeftWidth: '1',
        borderTopStyle: 'solid', borderRightStyle: 'solid', borderBottomStyle: 'solid', borderLeftStyle: 'solid',
        borderTopColor: '#3a3a4a', borderRightColor: '#3a3a4a', borderBottomColor: '#3a3a4a', borderLeftColor: '#3a3a4a',
        borderTopLeftRadius: '20', borderTopRightRadius: '20', borderBottomRightRadius: '20', borderBottomLeftRadius: '20',
        paddingTop: '10', paddingRight: '14', paddingBottom: '10', paddingLeft: '36',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '0', boxShadowBlur: '0', boxShadowSpread: '0',
        boxShadowColor: 'transparent',
        opacity: '1', textAlign: 'left'
      }
    },
    'input-email': {
      tag: 'input',
      label: 'Email Field',
      icon: '📧',
      content: '',
      placeholder: 'you@example.com',
      inputType: 'email',
      acceptsChildren: false,
      size: { width: 240, height: 42 },
      styles: {
        backgroundColor: '#1a1a24',
        color: '#e8e8f0',
        fontSize: '14', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '400',
        borderTopWidth: '1', borderRightWidth: '1', borderBottomWidth: '1', borderLeftWidth: '1',
        borderTopStyle: 'solid', borderRightStyle: 'solid', borderBottomStyle: 'solid', borderLeftStyle: 'solid',
        borderTopColor: '#3a3a4a', borderRightColor: '#3a3a4a', borderBottomColor: '#3a3a4a', borderLeftColor: '#3a3a4a',
        borderTopLeftRadius: '8', borderTopRightRadius: '8', borderBottomRightRadius: '8', borderBottomLeftRadius: '8',
        paddingTop: '10', paddingRight: '14', paddingBottom: '10', paddingLeft: '14',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '0', boxShadowBlur: '0', boxShadowSpread: '0',
        boxShadowColor: 'transparent',
        opacity: '1', textAlign: 'left'
      }
    },
    'input-url': {
      tag: 'input',
      label: 'URL Field',
      icon: '🔗',
      content: '',
      placeholder: 'https://example.com',
      inputType: 'url',
      acceptsChildren: false,
      size: { width: 260, height: 42 },
      styles: {
        backgroundColor: '#1a1a24',
        color: '#e8e8f0',
        fontSize: '14', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '400',
        borderTopWidth: '1', borderRightWidth: '1', borderBottomWidth: '1', borderLeftWidth: '1',
        borderTopStyle: 'solid', borderRightStyle: 'solid', borderBottomStyle: 'solid', borderLeftStyle: 'solid',
        borderTopColor: '#3a3a4a', borderRightColor: '#3a3a4a', borderBottomColor: '#3a3a4a', borderLeftColor: '#3a3a4a',
        borderTopLeftRadius: '8', borderTopRightRadius: '8', borderBottomRightRadius: '8', borderBottomLeftRadius: '8',
        paddingTop: '10', paddingRight: '14', paddingBottom: '10', paddingLeft: '14',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '0', boxShadowBlur: '0', boxShadowSpread: '0',
        boxShadowColor: 'transparent',
        opacity: '1', textAlign: 'left'
      }
    },
    'input-tel': {
      tag: 'input',
      label: 'Phone Field',
      icon: '📞',
      content: '',
      placeholder: '+1 (555) 000-0000',
      inputType: 'tel',
      acceptsChildren: false,
      size: { width: 240, height: 42 },
      styles: {
        backgroundColor: '#1a1a24',
        color: '#e8e8f0',
        fontSize: '14', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '400',
        borderTopWidth: '1', borderRightWidth: '1', borderBottomWidth: '1', borderLeftWidth: '1',
        borderTopStyle: 'solid', borderRightStyle: 'solid', borderBottomStyle: 'solid', borderLeftStyle: 'solid',
        borderTopColor: '#3a3a4a', borderRightColor: '#3a3a4a', borderBottomColor: '#3a3a4a', borderLeftColor: '#3a3a4a',
        borderTopLeftRadius: '8', borderTopRightRadius: '8', borderBottomRightRadius: '8', borderBottomLeftRadius: '8',
        paddingTop: '10', paddingRight: '14', paddingBottom: '10', paddingLeft: '14',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '0', boxShadowBlur: '0', boxShadowSpread: '0',
        boxShadowColor: 'transparent',
        opacity: '1', textAlign: 'left'
      }
    },
    'input-password': {
      tag: 'input',
      label: 'Password Field',
      icon: '🔒',
      content: '',
      placeholder: 'Enter password...',
      inputType: 'password',
      acceptsChildren: false,
      size: { width: 240, height: 42 },
      styles: {
        backgroundColor: '#1a1a24',
        color: '#e8e8f0',
        fontSize: '14', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '400',
        borderTopWidth: '1', borderRightWidth: '1', borderBottomWidth: '1', borderLeftWidth: '1',
        borderTopStyle: 'solid', borderRightStyle: 'solid', borderBottomStyle: 'solid', borderLeftStyle: 'solid',
        borderTopColor: '#3a3a4a', borderRightColor: '#3a3a4a', borderBottomColor: '#3a3a4a', borderLeftColor: '#3a3a4a',
        borderTopLeftRadius: '8', borderTopRightRadius: '8', borderBottomRightRadius: '8', borderBottomLeftRadius: '8',
        paddingTop: '10', paddingRight: '14', paddingBottom: '10', paddingLeft: '14',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '0', boxShadowBlur: '0', boxShadowSpread: '0',
        boxShadowColor: 'transparent',
        opacity: '1', textAlign: 'left'
      }
    },

    /* ============================================================
       NUMERIC & RANGE
       ============================================================ */
    'input-number': {
      tag: 'input',
      label: 'Number Field',
      icon: '🔢',
      content: '',
      placeholder: '0',
      inputType: 'number',
      inputMin: '0',
      inputMax: '100',
      inputStep: '1',
      acceptsChildren: false,
      size: { width: 180, height: 42 },
      styles: {
        backgroundColor: '#1a1a24',
        color: '#e8e8f0',
        fontSize: '14', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '400',
        borderTopWidth: '1', borderRightWidth: '1', borderBottomWidth: '1', borderLeftWidth: '1',
        borderTopStyle: 'solid', borderRightStyle: 'solid', borderBottomStyle: 'solid', borderLeftStyle: 'solid',
        borderTopColor: '#3a3a4a', borderRightColor: '#3a3a4a', borderBottomColor: '#3a3a4a', borderLeftColor: '#3a3a4a',
        borderTopLeftRadius: '8', borderTopRightRadius: '8', borderBottomRightRadius: '8', borderBottomLeftRadius: '8',
        paddingTop: '10', paddingRight: '14', paddingBottom: '10', paddingLeft: '14',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '0', boxShadowBlur: '0', boxShadowSpread: '0',
        boxShadowColor: 'transparent',
        opacity: '1', textAlign: 'left'
      }
    },
    'input-range': {
      tag: 'input',
      label: 'Range Slider',
      icon: '🎚️',
      content: '',
      placeholder: '',
      inputType: 'range',
      inputMin: '0',
      inputMax: '100',
      inputStep: '1',
      acceptsChildren: false,
      size: { width: 200, height: 42 },
      styles: {
        backgroundColor: 'transparent',
        color: '#7c5cfc',
        fontSize: '14', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '400',
        borderTopWidth: '0', borderRightWidth: '0', borderBottomWidth: '0', borderLeftWidth: '0',
        borderTopStyle: 'none', borderRightStyle: 'none', borderBottomStyle: 'none', borderLeftStyle: 'none',
        borderTopColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: 'transparent', borderLeftColor: 'transparent',
        borderTopLeftRadius: '0', borderTopRightRadius: '0', borderBottomRightRadius: '0', borderBottomLeftRadius: '0',
        paddingTop: '0', paddingRight: '0', paddingBottom: '0', paddingLeft: '0',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '0', boxShadowBlur: '0', boxShadowSpread: '0',
        boxShadowColor: 'transparent',
        opacity: '1', textAlign: 'left'
      }
    },

    /* ============================================================
       DATE & TIME
       ============================================================ */
    'input-date': {
      tag: 'input',
      label: 'Date Picker',
      icon: '📅',
      content: '',
      placeholder: '',
      inputType: 'date',
      acceptsChildren: false,
      size: { width: 200, height: 42 },
      styles: {
        backgroundColor: '#1a1a24',
        color: '#e8e8f0',
        fontSize: '14', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '400',
        borderTopWidth: '1', borderRightWidth: '1', borderBottomWidth: '1', borderLeftWidth: '1',
        borderTopStyle: 'solid', borderRightStyle: 'solid', borderBottomStyle: 'solid', borderLeftStyle: 'solid',
        borderTopColor: '#3a3a4a', borderRightColor: '#3a3a4a', borderBottomColor: '#3a3a4a', borderLeftColor: '#3a3a4a',
        borderTopLeftRadius: '8', borderTopRightRadius: '8', borderBottomRightRadius: '8', borderBottomLeftRadius: '8',
        paddingTop: '10', paddingRight: '14', paddingBottom: '10', paddingLeft: '14',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '0', boxShadowBlur: '0', boxShadowSpread: '0',
        boxShadowColor: 'transparent',
        opacity: '1', textAlign: 'left'
      }
    },
    'input-time': {
      tag: 'input',
      label: 'Time Picker',
      icon: '⏰',
      content: '',
      placeholder: '',
      inputType: 'time',
      acceptsChildren: false,
      size: { width: 180, height: 42 },
      styles: {
        backgroundColor: '#1a1a24',
        color: '#e8e8f0',
        fontSize: '14', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '400',
        borderTopWidth: '1', borderRightWidth: '1', borderBottomWidth: '1', borderLeftWidth: '1',
        borderTopStyle: 'solid', borderRightStyle: 'solid', borderBottomStyle: 'solid', borderLeftStyle: 'solid',
        borderTopColor: '#3a3a4a', borderRightColor: '#3a3a4a', borderBottomColor: '#3a3a4a', borderLeftColor: '#3a3a4a',
        borderTopLeftRadius: '8', borderTopRightRadius: '8', borderBottomRightRadius: '8', borderBottomLeftRadius: '8',
        paddingTop: '10', paddingRight: '14', paddingBottom: '10', paddingLeft: '14',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '0', boxShadowBlur: '0', boxShadowSpread: '0',
        boxShadowColor: 'transparent',
        opacity: '1', textAlign: 'left'
      }
    },
    'input-datetime-local': {
      tag: 'input',
      label: 'Date & Time',
      icon: '🗓️',
      content: '',
      placeholder: '',
      inputType: 'datetime-local',
      acceptsChildren: false,
      size: { width: 240, height: 42 },
      styles: {
        backgroundColor: '#1a1a24',
        color: '#e8e8f0',
        fontSize: '14', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '400',
        borderTopWidth: '1', borderRightWidth: '1', borderBottomWidth: '1', borderLeftWidth: '1',
        borderTopStyle: 'solid', borderRightStyle: 'solid', borderBottomStyle: 'solid', borderLeftStyle: 'solid',
        borderTopColor: '#3a3a4a', borderRightColor: '#3a3a4a', borderBottomColor: '#3a3a4a', borderLeftColor: '#3a3a4a',
        borderTopLeftRadius: '8', borderTopRightRadius: '8', borderBottomRightRadius: '8', borderBottomLeftRadius: '8',
        paddingTop: '10', paddingRight: '14', paddingBottom: '10', paddingLeft: '14',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '0', boxShadowBlur: '0', boxShadowSpread: '0',
        boxShadowColor: 'transparent',
        opacity: '1', textAlign: 'left'
      }
    },
    'input-month': {
      tag: 'input',
      label: 'Month Picker',
      icon: '📆',
      content: '',
      placeholder: '',
      inputType: 'month',
      acceptsChildren: false,
      size: { width: 200, height: 42 },
      styles: {
        backgroundColor: '#1a1a24',
        color: '#e8e8f0',
        fontSize: '14', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '400',
        borderTopWidth: '1', borderRightWidth: '1', borderBottomWidth: '1', borderLeftWidth: '1',
        borderTopStyle: 'solid', borderRightStyle: 'solid', borderBottomStyle: 'solid', borderLeftStyle: 'solid',
        borderTopColor: '#3a3a4a', borderRightColor: '#3a3a4a', borderBottomColor: '#3a3a4a', borderLeftColor: '#3a3a4a',
        borderTopLeftRadius: '8', borderTopRightRadius: '8', borderBottomRightRadius: '8', borderBottomLeftRadius: '8',
        paddingTop: '10', paddingRight: '14', paddingBottom: '10', paddingLeft: '14',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '0', boxShadowBlur: '0', boxShadowSpread: '0',
        boxShadowColor: 'transparent',
        opacity: '1', textAlign: 'left'
      }
    },
    'input-week': {
      tag: 'input',
      label: 'Week Picker',
      icon: '🗓️',
      content: '',
      placeholder: '',
      inputType: 'week',
      acceptsChildren: false,
      size: { width: 200, height: 42 },
      styles: {
        backgroundColor: '#1a1a24',
        color: '#e8e8f0',
        fontSize: '14', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '400',
        borderTopWidth: '1', borderRightWidth: '1', borderBottomWidth: '1', borderLeftWidth: '1',
        borderTopStyle: 'solid', borderRightStyle: 'solid', borderBottomStyle: 'solid', borderLeftStyle: 'solid',
        borderTopColor: '#3a3a4a', borderRightColor: '#3a3a4a', borderBottomColor: '#3a3a4a', borderLeftColor: '#3a3a4a',
        borderTopLeftRadius: '8', borderTopRightRadius: '8', borderBottomRightRadius: '8', borderBottomLeftRadius: '8',
        paddingTop: '10', paddingRight: '14', paddingBottom: '10', paddingLeft: '14',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '0', boxShadowBlur: '0', boxShadowSpread: '0',
        boxShadowColor: 'transparent',
        opacity: '1', textAlign: 'left'
      }
    },

    /* ============================================================
       PICKERS
       ============================================================ */
    'input-color': {
      tag: 'input',
      label: 'Color Picker',
      icon: '🎨',
      content: '#7c5cfc',
      placeholder: '',
      inputType: 'color',
      acceptsChildren: false,
      size: { width: 60, height: 42 },
      styles: {
        backgroundColor: '#1a1a24',
        color: '#e8e8f0',
        fontSize: '14', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '400',
        borderTopWidth: '1', borderRightWidth: '1', borderBottomWidth: '1', borderLeftWidth: '1',
        borderTopStyle: 'solid', borderRightStyle: 'solid', borderBottomStyle: 'solid', borderLeftStyle: 'solid',
        borderTopColor: '#3a3a4a', borderRightColor: '#3a3a4a', borderBottomColor: '#3a3a4a', borderLeftColor: '#3a3a4a',
        borderTopLeftRadius: '8', borderTopRightRadius: '8', borderBottomRightRadius: '8', borderBottomLeftRadius: '8',
        paddingTop: '4', paddingRight: '4', paddingBottom: '4', paddingLeft: '4',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '0', boxShadowBlur: '0', boxShadowSpread: '0',
        boxShadowColor: 'transparent',
        opacity: '1', textAlign: 'left'
      }
    },
    'input-file': {
      tag: 'input',
      label: 'File Upload',
      icon: '📁',
      content: '',
      placeholder: '',
      inputType: 'file',
      acceptsChildren: false,
      size: { width: 260, height: 42 },
      styles: {
        backgroundColor: '#1a1a24',
        color: '#e8e8f0',
        fontSize: '13', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '400',
        borderTopWidth: '1', borderRightWidth: '1', borderBottomWidth: '1', borderLeftWidth: '1',
        borderTopStyle: 'dashed', borderRightStyle: 'dashed', borderBottomStyle: 'dashed', borderLeftStyle: 'dashed',
        borderTopColor: '#3a3a4a', borderRightColor: '#3a3a4a', borderBottomColor: '#3a3a4a', borderLeftColor: '#3a3a4a',
        borderTopLeftRadius: '8', borderTopRightRadius: '8', borderBottomRightRadius: '8', borderBottomLeftRadius: '8',
        paddingTop: '8', paddingRight: '12', paddingBottom: '8', paddingLeft: '12',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '0', boxShadowBlur: '0', boxShadowSpread: '0',
        boxShadowColor: 'transparent',
        opacity: '1', textAlign: 'left'
      }
    },

    /* ============================================================
       AUTOCOMPLETE
       ============================================================ */
    'datalist-input': {
      tag: 'input',
      label: 'Autocomplete',
      icon: '💡',
      content: 'Option A,Option B,Option C',
      placeholder: 'Type to search...',
      inputType: 'text',
      acceptsChildren: false,
      size: { width: 240, height: 42 },
      styles: {
        backgroundColor: '#1a1a24',
        color: '#e8e8f0',
        fontSize: '14', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '400',
        borderTopWidth: '1', borderRightWidth: '1', borderBottomWidth: '1', borderLeftWidth: '1',
        borderTopStyle: 'solid', borderRightStyle: 'solid', borderBottomStyle: 'solid', borderLeftStyle: 'solid',
        borderTopColor: '#3a3a4a', borderRightColor: '#3a3a4a', borderBottomColor: '#3a3a4a', borderLeftColor: '#3a3a4a',
        borderTopLeftRadius: '8', borderTopRightRadius: '8', borderBottomRightRadius: '8', borderBottomLeftRadius: '8',
        paddingTop: '10', paddingRight: '14', paddingBottom: '10', paddingLeft: '14',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '0', boxShadowBlur: '0', boxShadowSpread: '0',
        boxShadowColor: 'transparent',
        opacity: '1', textAlign: 'left'
      }
    },

    /* ============================================================
       HIDDEN
       ============================================================ */
    'input-hidden': {
      tag: 'input',
      label: 'Hidden Field',
      icon: '👻',
      content: '',
      placeholder: '',
      inputType: 'hidden',
      inputName: 'hidden_field',
      acceptsChildren: false,
      size: { width: 200, height: 36 },
      styles: {
        backgroundColor: '#1a1a24',
        color: '#888',
        fontSize: '12', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '400',
        borderTopWidth: '1', borderRightWidth: '1', borderBottomWidth: '1', borderLeftWidth: '1',
        borderTopStyle: 'dashed', borderRightStyle: 'dashed', borderBottomStyle: 'dashed', borderLeftStyle: 'dashed',
        borderTopColor: '#3a3a4a', borderRightColor: '#3a3a4a', borderBottomColor: '#3a3a4a', borderLeftColor: '#3a3a4a',
        borderTopLeftRadius: '4', borderTopRightRadius: '4', borderBottomRightRadius: '4', borderBottomLeftRadius: '4',
        paddingTop: '6', paddingRight: '10', paddingBottom: '6', paddingLeft: '10',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '0', boxShadowBlur: '0', boxShadowSpread: '0',
        boxShadowColor: 'transparent',
        opacity: '0.5', textAlign: 'left'
      }
    },
    'progress-bar': {
      tag: 'div',
      label: 'Progress Bar',
      icon: '⏳',
      content: '65',
      acceptsChildren: false,
      size: { width: 280, height: 24 },
      styles: {
        backgroundColor: '#1a1a24',
        color: '#ffffff',
        fontSize: '11', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '600',
        borderTopWidth: '0', borderRightWidth: '0', borderBottomWidth: '0', borderLeftWidth: '0',
        borderTopStyle: 'none', borderRightStyle: 'none', borderBottomStyle: 'none', borderLeftStyle: 'none',
        borderTopColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: 'transparent', borderLeftColor: 'transparent',
        borderTopLeftRadius: '12', borderTopRightRadius: '12', borderBottomRightRadius: '12', borderBottomLeftRadius: '12',
        paddingTop: '0', paddingRight: '0', paddingBottom: '0', paddingLeft: '0',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '0', boxShadowBlur: '0', boxShadowSpread: '0',
        boxShadowColor: 'transparent',
        opacity: '1', textAlign: 'left'
      }
    },
    'spinner': {
      tag: 'div',
      label: 'Spinner',
      icon: '🔄',
      content: '',
      acceptsChildren: false,
      size: { width: 40, height: 40 },
      styles: {
        backgroundColor: 'transparent',
        color: '#7c5cfc',
        fontSize: '14', fontSizeUnit: 'px',
        fontFamily: 'Inter', fontWeight: '400',
        borderTopWidth: '3', borderRightWidth: '3', borderBottomWidth: '3', borderLeftWidth: '3',
        borderTopStyle: 'solid', borderRightStyle: 'solid', borderBottomStyle: 'solid', borderLeftStyle: 'solid',
        borderTopColor: '#7c5cfc', borderRightColor: 'transparent', borderBottomColor: 'transparent', borderLeftColor: 'transparent',
        borderTopLeftRadius: '50', borderTopRightRadius: '50', borderBottomRightRadius: '50', borderBottomLeftRadius: '50',
        paddingTop: '0', paddingRight: '0', paddingBottom: '0', paddingLeft: '0',
        marginTop: '0', marginRight: '0', marginBottom: '0', marginLeft: '0',
        boxShadowX: '0', boxShadowY: '0', boxShadowBlur: '0', boxShadowSpread: '0',
        boxShadowColor: 'transparent',
        opacity: '1', textAlign: 'center'
      }
    }
  };
})();
