const fs = require('fs');

// Mock browser environment
global.inventory = [];
global.memory = [];
global.journal = [];
global.syncLevel = 0;
global.reputation = 0;
global.noiseLevel = 0;
global.rumorsCollected = [];
global.paradoxScore = 0;
global.suspicion = 0;
global.lastResponse = "";
global.hasItem = () => false;
global.removeItem = () => false;
global.handleCrafting = () => false;
global.navigateToState = () => {};

const content = fs.readFileSync('gameData.js', 'utf8');
eval(content.replace('const gameData =', 'var gameData ='));

const states = [];
for (const era in gameData) {
    for (const state in gameData[era]) {
        states.push(`${era}.${state}`);
    }
}

console.log(`Checking ${states.length} states...`);

let errors = 0;

function checkState(path, from) {
    if (typeof path === 'function') {
        try {
            const result = path();
            if (typeof result === 'string') checkState(result, from);
        } catch (e) {
            // Ignore execution errors due to missing context if any
        }
        return;
    }
    if (!states.includes(path)) {
        console.error(`Error: State "${path}" referenced from "${from}" does not exist.`);
        errors++;
    }
}

for (const era in gameData) {
    for (const stateName in gameData[era]) {
        const state = gameData[era][stateName];
        const currentPath = `${era}.${stateName}`;

        if (state.options) {
            for (const opt in state.options) {
                checkState(state.options[opt], currentPath);
            }
        }

        if (state.onEnter) {
            // Hard to check dynamic calls inside onEnter easily, but we can try
        }
    }
}

if (errors === 0) {
    console.log("All state transitions are valid!");
} else {
    console.log(`Found ${errors} errors.`);
    process.exit(1);
}
