const fs = require('fs');

const content = fs.readFileSync('js/canvas.js', 'utf8');
const lines = content.split(/\r?\n/);

function getLines(start, end) {
  return lines.slice(start - 1, end).join('\n');
}

// File 1: canvas_styles.js
// Lines 777 to 1006 are applyVisualStyles, applyLayout, applyAnimation, injectDynamicStyles
let stylesContent = `/* ================================================================
   OverHall — Canvas Styles
   Handles visual styling, layout application, and dynamic CSS.
   ================================================================ */
(function () {
  'use strict';
  const OH = (window.OH = window.OH || {});

${getLines(778, 1006).replace(/function applyVisualStyles/g, 'OH.applyVisualStyles = function').replace(/function applyLayout/g, 'OH.applyLayout = function').replace(/function applyAnimation/g, 'OH.applyAnimation = function').replace(/function injectDynamicStyles/g, 'OH.injectDynamicStyles = function')}

  OH.refreshAnimationCSS = OH.injectDynamicStyles;
})();
`;
fs.writeFileSync('js/canvas_styles.js', stylesContent);

// File 2: canvas_interactions.js
// Lines 18-95: Lasso selection logic
// Lines 406-502: Animation triggers inside buildNode (we'll extract this to OH.setupInteractionTriggers)
// Lines 754-772: Mouse and context events inside buildNode (we'll extract to OH.setupComponentEvents)
// Let's create OH.setupInteractionTriggers and OH.setupComponentEvents

let interactionsContent = `/* ================================================================
   OverHall — Canvas Interactions
   Handles lasso selection, component interactions, and events.
   ================================================================ */
(function () {
  'use strict';
  const OH = (window.OH = window.OH || {});

  OH.setupLassoSelection = function(canvasEl) {
${getLines(19, 95).split('\n').map(l => '  ' + l).join('\n')}
  };

  OH.setupInteractionTriggers = function(wrapper, inner, comp) {
${getLines(407, 502).split('\n').map(l => '  ' + l).join('\n')}
  };

  OH.setupComponentEvents = function(wrapper, comp) {
${getLines(755, 772).split('\n').map(l => '  ' + l).join('\n')}
  };
})();
`;
fs.writeFileSync('js/canvas_interactions.js', interactionsContent);

// File 3: canvas_nodes.js
// Contains buildNode, but we need to update it to use OH namespace
let buildNodeContent = getLines(280, 775);
// Replace internal calls with OH. calls
buildNodeContent = buildNodeContent.replace(/applyVisualStyles/g, 'OH.applyVisualStyles');
buildNodeContent = buildNodeContent.replace(/applyLayout/g, 'OH.applyLayout');
buildNodeContent = buildNodeContent.replace(/applyAnimation/g, 'OH.applyAnimation');

// Replace interaction setup blocks with function calls
// Animation triggers block: 406-502
const interactionTriggersRegex = /\/\* --- Interaction triggers preview listeners ---\s*\*\/[\s\S]*?(?=\/\* --- Content --- \*\/)/;
buildNodeContent = buildNodeContent.replace(interactionTriggersRegex, '/* --- Interaction triggers preview listeners --- */\n    if (OH.setupInteractionTriggers) OH.setupInteractionTriggers(wrapper, inner, comp);\n\n    ');

// Interaction listeners block: 754-772
const componentEventsRegex = /\/\* --- Interaction listeners ---\s*\*\/[\s\S]*?(?=return wrapper;)/;
buildNodeContent = buildNodeContent.replace(componentEventsRegex, '/* --- Interaction listeners --- */\n    if (OH.setupComponentEvents) OH.setupComponentEvents(wrapper, comp);\n\n    ');

let nodesContent = `/* ================================================================
   OverHall — Canvas Nodes
   Handles DOM generation for components.
   ================================================================ */
(function () {
  'use strict';
  const OH = (window.OH = window.OH || {});

${buildNodeContent.replace(/function buildNode/g, 'OH.buildNode = function').replace(/buildNode\(/g, 'OH.buildNode(')}
})();
`;
fs.writeFileSync('js/canvas_nodes.js', nodesContent);

// File 4: canvas.js (Core Engine)
// Keep initialization and rendering loop
let coreContent = getLines(1, 17);
coreContent += `
    if (OH.setupLassoSelection) OH.setupLassoSelection(canvasEl);

${getLines(97, 134)}
${getLines(136, 217)}
      var newNode = OH.buildNode(comp, true);
${getLines(219, 278)}

${getLines(1008, 1034)}
})();
`;

coreContent = coreContent.replace(/injectDynamicStyles/g, 'OH.injectDynamicStyles');
fs.writeFileSync('js/canvas.js', coreContent);

console.log('Successfully split canvas.js into 4 files.');
