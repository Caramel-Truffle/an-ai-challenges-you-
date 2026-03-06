// Mocking necessary objects to load gameData.js
global.inventory = [];
global.rumorsCollected = [];
global.reputation = 0;
global.syncLevel = 0;
global.pendingDestination = '';
global.paradoxScore = 0;
global.journal = [];
global.noiseLevel = 0;
global.lastResponse = null;

global.hasItem = function(item) { return global.inventory.includes(item); };
global.removeItem = function(item) { global.inventory = global.inventory.filter(i => i !== item); };
global.navigateToState = function(state) { console.log(`Navigating to: ${state}`); };

// Load gameData.js
const fs = require('fs');
let content = fs.readFileSync('gameData.js', 'utf8');
// Remove "const " to make it global
content = content.replace(/^const /, '');
eval(content);

// Make sure gameData is accessible
if (typeof gameData === 'undefined') {
    console.error('Failed to load gameData');
    process.exit(1);
}

let brokenLinks = 0;

function checkState(path, source) {
    const [period, state] = path.split('.');
    if (!gameData[period] || !gameData[period][state]) {
        console.error(`Broken Link in ${source}: ${path}`);
        brokenLinks++;
        return false;
    }
    return true;
}

for (const period in gameData) {
    for (const stateName in gameData[period]) {
        const state = gameData[period][stateName];
        const statePath = `${period}.${stateName}`;

        if (state.options) {
            for (const option in state.options) {
                const target = state.options[option];
                if (typeof target === 'string') {
                    if (target.includes('.')) {
                        checkState(target, statePath);
                    } else if (gameData[period][target]) {
                        // Internal link, valid
                    } else {
                        console.error(`Broken Internal Link in ${statePath}: ${target}`);
                        brokenLinks++;
                    }
                } else if (typeof target === 'function') {
                    try {
                        const result = target();
                        if (typeof result === 'string' && result.includes('.')) {
                            checkState(result, statePath);
                        }
                    } catch (e) {
                        // ignore failures due to missing global state
                    }
                }
            }
        }

        if (state.puzzle && state.puzzle.nextState) {
            checkState(state.puzzle.nextState, statePath);
        }

        if (state.dialogue) {
            for (const nodeName in state.dialogue) {
                const node = state.dialogue[nodeName];
                if (node.options) {
                   for (const opt in node.options) {
                       const t = node.options[opt];
                       if (typeof t === 'string' && t.includes('.')) checkState(t, `${statePath}.dialogue.${nodeName}`);
                   }
                }
                if (node.nextState && node.nextState.includes('.')) checkState(node.nextState, `${statePath}.dialogue.${nodeName}`);
            }
        }
    }
}

console.log(`Validation complete. Broken links found: ${brokenLinks}`);
if (brokenLinks > 0) process.exit(1);
