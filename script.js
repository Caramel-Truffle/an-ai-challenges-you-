const storyDisplay = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const reputationDisplay = document.getElementById('reputation');
const chronicleLog = document.getElementById('chronicle-log');
const inventoryDisplay = document.getElementById('inventory-display');
const journalDisplay = document.getElementById('journal-display');
const statsExtra = document.getElementById('stats-extra');

let gameState = 'core.start';
let inventory = [];
let paradoxScore = 0;
let suspicion = 0;
let reputation = 0;
let journal = [];
let memory = []; // Used for internal flags/clues
let lastResponse = null;
let currentDialogue = null;
let isNavigating = false;

// New Mechanic Variables
let noiseLevel = 0;
let rumorsCollected = [];
let calibrated = false;
let antagonistLocation = 'Unknown';
let pendingDestination = null;
let lastAction = "";

function navigateToState(statePath) {
    const [period, state] = statePath.split('.');
    if (gameData[period] && gameData[period][state]) {
        isNavigating = true;
        gameState = statePath;
        currentDialogue = null;

        // Apply theme based on period
        const gameContainer = document.getElementById('game-container');
        gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
        if (period === 'dino') gameContainer.classList.add('dino-theme');
        else if (period === 'past') gameContainer.classList.add('past-theme');
        else if (period === 'future') gameContainer.classList.add('future-theme');

        // Reset context-specific stats
        if (statePath === 'dino.tall_grass' && !gameState.startsWith('dino.tall_grass')) {
            noiseLevel = 0;
        }

        const newState = gameData[period][state];
        if (newState.onEnter) {
            newState.onEnter();
        }

        if (newState.dialogue && !newState.options) {
            currentDialogue = newState.dialogue.start;
        }

        // Future era specific logic
        if (period === 'future' && state !== 'intro' && !state.includes('fail') && !state.includes('ending')) {
            suspicion = Math.min(100, suspicion + 2);
        }

        // Dynamic Antagonist Movement (except in terminal states)
        if (!state.includes('ending') && state !== 'start') {
            moveAntagonist();
            triggerParadoxEvent();
        }

        updateUI();
        isNavigating = false;
    } else {
        console.error(`State not found: ${statePath}`);
    }
}

function moveAntagonist() {
    const locations = ['Dino Jungle', 'Medieval Marketplace', 'Future Tech Lab', 'AI Tower', 'Ancient Ruins'];
    antagonistLocation = locations[Math.floor(Math.random() * locations.length)];
}

function triggerParadoxEvent() {
    if (paradoxScore > 20 && Math.random() < (paradoxScore / 200)) {
        const events = [
            "A ghost from another timeline flickers briefly before you.",
            "You hear your own voice whispering from a shadow.",
            "The ground beneath you momentarily turns into glass.",
            "A strange, mechanical bird flies backward across the sky.",
            "Colors desaturate for a moment, leaving the world in grayscale."
        ];
        const event = events[Math.floor(Math.random() * events.length)];
        logToChronicle(`Paradox: ${event}`);
    }
}

function getCurrentState() {
    const [period, state] = gameState.split('.');
    return gameData[period] ? gameData[period][state] : null;
}

function updateUI() {
    // Update Stats
    paradoxScoreDisplay.textContent = paradoxScore;
    suspicionDisplay.textContent = `${suspicion}%`;
    reputationDisplay.textContent = reputation;

    const gameContainer = document.getElementById('game-container');
    if (paradoxScore >= 50) gameContainer.classList.add('paradox-glitch');
    else gameContainer.classList.remove('paradox-glitch');

    // Stats Extra info
    statsExtra.textContent = '';
    if (gameState.startsWith('dino.tall_grass')) {
        statsExtra.textContent = `Noise Level: ${'|'.repeat(noiseLevel)}${'.'.repeat(3 - noiseLevel)}`;
    } else if (suspicion > 50) {
        statsExtra.textContent = `WARNING: Antagonist detected near ${antagonistLocation}`;
    }

    // Update Story
    storyDisplay.innerHTML = '';
    if (lastResponse) {
        const respP = document.createElement('p');
        respP.className = 'dialogue-response';
        respP.textContent = lastResponse;
        storyDisplay.appendChild(respP);
        // lastResponse is cleared after rendering to show once
    }

    const currentState = getCurrentState();
    if (currentState) {
        const storyP = document.createElement('p');
        let options;

        if (currentDialogue) {
            storyP.textContent = currentDialogue.text;
            options = currentDialogue.options;
            if (!options && currentDialogue.nextState) {
                options = { 'continue': currentDialogue.nextState };
            }
        } else {
            storyP.textContent = currentState.text;
            options = currentState.options;
        }

        storyDisplay.appendChild(storyP);

        if (options) {
            const optionsList = document.createElement('ul');
            for (const option in options) {
                const listItem = document.createElement('li');
                const link = document.createElement('a');
                link.href = '#';
                link.textContent = `> ${option}`;
                link.addEventListener('click', (e) => {
                    e.preventDefault();
                    userInput.value = option;
                    processInput();
                });
                listItem.appendChild(link);
                optionsList.appendChild(listItem);
            }
            storyDisplay.appendChild(optionsList);
        }
    }

    // Update Side Panels
    updateListDisplay(inventoryDisplay, inventory);
    updateListDisplay(journalDisplay, journal);

    checkGameOver();
}

function updateListDisplay(element, list) {
    element.innerHTML = '';
    if (list.length === 0) {
        element.innerHTML = '<em>None</em>';
        return;
    }
    const ul = document.createElement('ul');
    list.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        ul.appendChild(li);
    });
    element.appendChild(ul);
}

function logToChronicle(message) {
    const entry = document.createElement('div');
    entry.style.marginBottom = '5px';
    entry.style.borderLeft = '1px solid var(--accent-color)';
    entry.style.paddingLeft = '5px';
    entry.innerHTML = `<small>[${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'})}]</small> ${message}`;
    chronicleLog.prepend(entry);
    if (chronicleLog.childNodes.length > 20) {
        chronicleLog.removeChild(chronicleLog.lastChild);
    }
}

function checkGameOver() {
    if (paradoxScore >= 100 && !gameState.includes('ending')) {
        navigateToState('core.paradox_ending');
    } else if (suspicion >= 100 && !gameState.includes('ending') && !gameState.includes('antagonist_encounter')) {
        navigateToState('future.antagonist_encounter');
    }
}

// Helper Functions
function hasItem(itemName) {
    return inventory.some(item => item.toLowerCase() === itemName.toLowerCase());
}

function removeItem(itemName) {
    const index = inventory.findIndex(item => item.toLowerCase() === itemName.toLowerCase());
    if (index > -1) {
        inventory.splice(index, 1);
        return true;
    }
    return false;
}

const globalCommands = {
    'inspect pedestal': () => {
        if (gameState === 'core.start') navigateToState('core.initialization');
        else lastResponse = "There's no pedestal here to inspect.";
    },
    'calibrate chronos': () => {
        if (gameState === 'core.initialization') {
            calibrated = true;
            lastResponse = "Calibration complete. Temporal stabilizers online.";
            journal.push("Chronos Sphere calibrated.");
            navigateToState('core.sphere');
        } else {
            lastResponse = "Calibration can only be performed at the pedestal.";
        }
    },
    'use temporal dust': () => {
        if (removeItem('temporal dust')) {
            paradoxScore = Math.max(0, paradoxScore - 20);
            lastResponse = "The shimmering dust mends the local timeline. Paradox reduced.";
        } else {
            lastResponse = "You don't have any temporal dust.";
        }
    },
    'use decoy': () => {
        if (removeItem('Stealth Decoy')) {
            suspicion = Math.max(0, suspicion - 30);
            lastResponse = "The decoy draws away attention. Suspicion reduced.";
        } else {
            lastResponse = "You don't have a stealth decoy.";
        }
    },
    'listen': () => {
        if (gameState.startsWith('dino.tall_grass')) {
            lastResponse = "You hear rustling to your " + (Math.random() > 0.5 ? "left" : "right") + ". Be careful.";
        } else {
            lastResponse = "You hear the ambient sounds of the era.";
        }
    },
    'status': () => {
        lastResponse = `Location: ${gameState} | Calibrated: ${calibrated} | Paradox: ${paradoxScore}`;
    },
    'use key': () => {
        if (hasItem('temporal key')) {
            const hasCores = hasItem('Temporal Core (Dino)') && hasItem('Temporal Core (Past)') && hasItem('Temporal Core (Future)');
            if (hasCores) {
                navigateToState('core.rift_1');
            } else {
                lastResponse = "The key pulses but nothing happens. You need all three Temporal Cores.";
            }
        } else {
            lastResponse = "You don't have the temporal key.";
        }
    }
};

function processInput() {
    const input = userInput.value.trim().toLowerCase();
    if (!input) return;

    lastAction = input;
    logToChronicle(`Executed: ${input}`);
    userInput.value = '';

    let handled = false;

    // 1. Global Commands
    if (globalCommands[input]) {
        globalCommands[input]();
        handled = true;
    }

    // 2. Dialogue Puzzles
    if (!handled) handled = handleDialoguePuzzle(input);

    // 3. Crafting
    if (!handled && input.startsWith('craft ')) {
        handled = handleCrafting(input.substring(6));
    }

    // 4. Puzzle Input (for text-based solutions)
    if (!handled) handled = handlePuzzleInput(input);

    // 5. Options
    if (!handled) handled = handleOption(input);

    if (!handled) {
        lastResponse = "Command not recognized or unavailable in this state.";
    }

    updateUI();
    lastResponse = null; // Clear it for next time
}

function handleOption(input) {
    const currentState = getCurrentState();
    if (!currentState || !currentState.options) return false;

    const optionKey = Object.keys(currentState.options).find(k => k.toLowerCase() === input);
    if (optionKey) {
        let nextState = currentState.options[optionKey];
        if (typeof nextState === 'function') nextState = nextState();
        navigateToState(nextState);
        return true;
    }
    return false;
}

function handleDialoguePuzzle(input) {
    const activeDialogue = currentDialogue || (getCurrentState() && getCurrentState().dialogue);
    if (!activeDialogue) return false;

    const dialogueNode = currentDialogue ? currentDialogue : activeDialogue.start;

    // Check options in the dialogue node
    let choice = null;
    const optionsSource = dialogueNode.options || (dialogueNode === activeDialogue.start ? null : dialogueNode);

    if (optionsSource) {
        const key = Object.keys(optionsSource).find(k => k.toLowerCase() === input);
        if (key) choice = optionsSource[key];
    }

    if (!choice && input === 'continue' && dialogueNode.nextState) {
        choice = dialogueNode.nextState;
    }

    if (choice) {
        if (typeof choice === 'string') {
            if (choice.includes('.')) navigateToState(choice);
            else if (getCurrentState().dialogue[choice]) currentDialogue = getCurrentState().dialogue[choice];
        } else {
            // Complex choice object
            lastResponse = choice.response || choice.text;
            if (choice.onChoose) choice.onChoose();
            if (choice.nextState) {
                if (choice.nextState.includes('.')) navigateToState(choice.nextState);
                else currentDialogue = getCurrentState().dialogue[choice.nextState];
            } else if (choice.options) {
                currentDialogue = choice;
            } else {
                currentDialogue = null;
            }
        }
        return true;
    }
    return false;
}

function handlePuzzleInput(input) {
    const state = getCurrentState();
    if (state && state.puzzle) {
        if (input === state.puzzle.solution.toString().toLowerCase()) {
            lastResponse = state.puzzle.successResponse;
            navigateToState(state.puzzle.nextState);
            return true;
        }
    }
    return false;
}

const craftingRecipes = {
    'temporal stabilizer': {
        ingredients: ['ancient cpu', 'stabilizing agent', 'Prehistoric Sap'],
        result: 'Temporal Stabilizer'
    },
    'stabilizing agent': {
        ingredients: ['Pulsating Crystal', 'temporal dust'],
        result: 'Stabilizing Agent'
    }
};

function handleCrafting(itemName) {
    const recipe = craftingRecipes[itemName.toLowerCase()];
    if (!recipe) return false;

    const hasAll = recipe.ingredients.every(ing => hasItem(ing));
    if (hasAll) {
        recipe.ingredients.forEach(ing => removeItem(ing));
        inventory.push(recipe.result);
        lastResponse = `Success! You have crafted: ${recipe.result}`;
        logToChronicle(`Crafted ${recipe.result}`);
        return true;
    } else {
        lastResponse = `Missing ingredients. Required: ${recipe.ingredients.join(', ')}`;
        return true; // Handled the command, even if it failed
    }
}

submitButton.addEventListener('click', processInput);
userInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') processInput(); });

// Initialization
navigateToState('core.start');
