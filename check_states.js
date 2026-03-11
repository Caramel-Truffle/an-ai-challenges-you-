const fs = require('fs');

function checkStates() {
    const gameDataContent = fs.readFileSync('gameData.js', 'utf8');

    // Simple extraction of the gameData object
    const start = gameDataContent.indexOf('{');
    const end = gameDataContent.lastIndexOf('}');
    const gameDataRaw = gameDataContent.substring(start, end + 1);

    // Mock the environment for eval
    let calibrated = false;
    let syncLevel = 0;
    let pendingDestination = null;
    let reputation = 0;
    let rumorsCollected = [];
    function hasItem() { return false; }
    function removeItem() { return false; }
    let lastResponse = "";
    let inventory = [];
    let journal = [];
    let gameState = "";
    let suspicion = 0;
    let noiseLevel = 0;

    let gameData;
    try {
        gameData = eval(`(${gameDataRaw})`);
    } catch (e) {
        console.error("Failed to parse gameData.js:", e.message);
        process.exit(1);
    }

    const allStates = [];
    for (const era in gameData) {
        for (const state in gameData[era]) {
            allStates.push(`${era}.${state}`);
        }
    }

    console.log(`Found ${allStates.length} states.`);

    const errors = [];
    for (const era in gameData) {
        for (const state in gameData[era]) {
            const node = gameData[era][state];
            if (node.options) {
                for (const opt in node.options) {
                    const target = node.options[opt];
                    if (typeof target === 'string' && target.includes('.')) {
                        if (!allStates.includes(target)) {
                            errors.push(`State ${era}.${state} links to non-existent state: ${target}`);
                        }
                    }
                    // If target is a function, we can't easily check it without execution
                }
            }
        }
    }

    if (errors.length > 0) {
        console.error("Errors found:");
        errors.forEach(err => console.error(` - ${err}`));
        process.exit(1);
    } else {
        console.log("All state transitions are valid.");
    }
}

checkStates();
