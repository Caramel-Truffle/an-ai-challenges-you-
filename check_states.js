const fs = require('fs');

const content = fs.readFileSync('gameData.js', 'utf8');

// Mock browser globals
global.syncLevel = 0;
global.pendingDestination = null;
global.hasItem = () => true;
global.removeItem = () => {};
global.navigateToState = () => {};
global.noiseLevel = 0;
global.memory = [];

// Extract the object by removing 'const gameData = ' and ';'
const jsonContent = content.replace('const gameData = ', '').replace(/;$/, '');

let gameData;
try {
    gameData = eval('(' + jsonContent + ')');
} catch (e) {
    console.error('Failed to parse gameData.js:', e);
    process.exit(1);
}

const allStates = [];
for (const period in gameData) {
    for (const state in gameData[period]) {
        allStates.push(`${period}.${state}`);
    }
}

let errors = 0;

function checkTarget(target, source) {
    if (typeof target === 'function') {
        const result = target();
        if (typeof result === 'string') {
            if (!allStates.includes(result)) {
                console.error(`Error in ${source}: Target state ${result} not found.`);
                errors++;
            }
        }
        return;
    }

    if (typeof target === 'string') {
        if (target === 'start' || target === 'core.start') return;
        if (!allStates.includes(target)) {
            console.error(`Error in ${source}: Target state ${target} not found.`);
            errors++;
        }
    }
}

for (const period in gameData) {
    for (const state in gameData[period]) {
        const stateNode = gameData[period][state];
        const statePath = `${period}.${state}`;

        if (stateNode.options) {
            for (const option in stateNode.options) {
                checkTarget(stateNode.options[option], `${statePath} (options.${option})`);
            }
        }

        if (stateNode.dialogue) {
            for (const node in stateNode.dialogue) {
                const dialogueNode = stateNode.dialogue[node];
                if (dialogueNode.nextState) {
                    checkTarget(dialogueNode.nextState, `${statePath} (dialogue.${node}.nextState)`);
                }
                if (dialogueNode.options) {
                    for (const opt in dialogueNode.options) {
                        const choice = dialogueNode.options[opt];
                        if (typeof choice === 'string') {
                            // Check if it is a local dialogue node
                            if (!stateNode.dialogue[choice] && !allStates.includes(choice)) {
                                console.error(`Error in ${statePath}: Target ${choice} not found in dialogue or states.`);
                                errors++;
                            }
                        } else if (choice.nextState) {
                            if (!stateNode.dialogue[choice.nextState] && !allStates.includes(choice.nextState)) {
                                console.error(`Error in ${statePath}: Target ${choice.nextState} not found in dialogue or states.`);
                                errors++;
                            }
                        }
                    }
                }
            }
        }
    }
}

if (errors === 0) {
    console.log('All state transitions validated successfully.');
} else {
    console.error(`Found ${errors} transition errors.`);
    process.exit(1);
}
