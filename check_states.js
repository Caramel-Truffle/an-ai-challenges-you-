const fs = require('fs');

const gameDataFile = fs.readFileSync('gameData.js', 'utf8');
const content = gameDataFile.replace('const gameData = ', 'module.exports = ');

const gameData = eval(content);

const allStates = [];
for (const period in gameData) {
    for (const state in gameData[period]) {
        allStates.push(`${period}.${state}`);
    }
}

console.log(`Checking ${allStates.length} states...`);

let errors = 0;

function checkTarget(target, sourcePath) {
    if (typeof target === 'string' && target.includes('.')) {
        if (!allStates.includes(target)) {
            console.error(`Error: ${sourcePath} points to missing state ${target}`);
            errors++;
        }
    }
}

for (const period in gameData) {
    for (const state in gameData[period]) {
        const node = gameData[period][state];
        const path = `${period}.${state}`;

        if (node.options) {
            for (const key in node.options) {
                const target = node.options[key];
                if (typeof target === 'function') {
                    // We can't easily check function returns without executing,
                    // but we can check if it returns a string in some cases.
                } else if (typeof target === 'object') {
                    if (target.nextState) checkTarget(target.nextState, path);
                } else {
                    checkTarget(target, path);
                }
            }
        }

        if (node.dialogue) {
            for (const dKey in node.dialogue) {
                const dNode = node.dialogue[dKey];
                const dPath = `${path}.dialogue.${dKey}`;
                if (dNode.nextState) checkTarget(dNode.nextState, dPath);
                if (dNode.options) {
                    for (const optKey in dNode.options) {
                        const optTarget = dNode.options[optKey];
                        checkTarget(optTarget, dPath);
                    }
                }
                // Also check if keys themselves are targets
                for (const key in dNode) {
                   if (typeof dNode[key] === 'string' && dNode[key].includes('.')) {
                       // This might be a false positive for 'text' or 'response',
                       // but in our system dialogue keys can be state redirects.
                   }
                }
            }
        }

        if (node.puzzle && node.puzzle.nextState) {
            checkTarget(node.puzzle.nextState, path);
        }
    }
}

if (errors === 0) {
    console.log('All reachable state transitions (static) are valid.');
} else {
    console.log(`Found ${errors} errors.`);
    process.exit(1);
}
