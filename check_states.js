const fs = require('fs');

// Mock browser environment for the script
const mockGameData = fs.readFileSync('gameData.js', 'utf8').replace('const gameData = ', 'module.exports = ');
const gameData = eval(mockGameData);

let errors = [];

function validateState(statePath) {
    const [era, stateName] = statePath.split('.');
    if (!gameData[era] || !gameData[era][stateName]) {
        errors.push(`Referenced state not found: ${statePath}`);
        return false;
    }
    return true;
}

for (const era in gameData) {
    for (const stateName in gameData[era]) {
        const state = gameData[era][stateName];

        // Validate options
        if (state.options) {
            for (const option in state.options) {
                const destination = state.options[option];
                if (typeof destination === 'string' && destination.includes('.')) {
                    validateState(destination);
                }
            }
        }

        // Validate dialogue transitions
        if (state.dialogue) {
            for (const node in state.dialogue) {
                const dNode = state.dialogue[node];
                if (dNode.nextState && dNode.nextState.includes('.')) {
                    validateState(dNode.nextState);
                }
                if (dNode.options) {
                    for (const opt in dNode.options) {
                        const target = dNode.options[opt];
                        if (typeof target === 'string' && target.includes('.')) {
                            validateState(target);
                        } else if (target.nextState && target.nextState.includes('.')) {
                            validateState(target.nextState);
                        }
                    }
                }
            }
        }

        // Validate puzzle transitions
        if (state.puzzle) {
            if (state.puzzle.nextState) validateState(state.puzzle.nextState);
            if (state.puzzle.failState) validateState(state.puzzle.failState);
        }
    }
}

if (errors.length > 0) {
    console.error("Validation Errors found:");
    errors.forEach(e => console.error(`- ${e}`));
    process.exit(1);
} else {
    console.log("No validation errors found in gameData.js!");
}
