const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const reputationDisplay = document.getElementById('reputation-score');
const memoryDisplay = document.getElementById('memory');
const journalDisplay = document.getElementById('journal-display');
const inventoryDisplay = document.getElementById('inventory-list');
const statsExtraDisplay = document.getElementById('stats-extra');
const chronicleLog = document.getElementById('chronicle-log');

let gameState = 'core.start';
let inventory = [];
let paradoxScore = 0;
let suspicion = 0;
let reputation = 0;
let memory = [];
let journal = [];
let lastResponse = null;
let currentDialogue = null;

// New state variables
let noiseLevel = 0;
let rumorsCollected = [];
let antagonistLocation = 'future.tech_lab';
let isNavigating = false;
let calibrated = false;
let pendingDestination = null;

const craftingRecipes = {
    'stabilizing agent': ['Pulsating Crystal', 'temporal dust'],
    'temporal stabilizer': ['ancient cpu', 'stabilizing agent', 'Prehistoric Sap']
};

function hasItem(itemName) {
    return inventory.some(item => item.toLowerCase() === itemName.toLowerCase());
}

function removeItem(itemName) {
    const index = inventory.findIndex(item => item.toLowerCase() === itemName.toLowerCase());
    if (index !== -1) {
        inventory.splice(index, 1);
        return true;
    }
    return false;
}

function moveAntagonist() {
    const locations = [
        'dino.intro', 'dino.strange_clearing',
        'past.intro', 'past.monastery', 'past.tavern',
        'future.intro', 'future.cyber_market', 'future.tech_lab'
    ];
    antagonistLocation = locations[Math.floor(Math.random() * locations.length)];
}

function triggerParadoxEvent() {
    if (paradoxScore < 20) return;

    const chance = (paradoxScore - 20) / 100;
    if (Math.random() < chance) {
        const events = [
            "A ghost of yourself from a different timeline flickers into view for a second.",
            "The ground beneath you briefly turns into liquid before solidifying again.",
            "You hear your own voice whispering warnings from the future.",
            "Colors desaturate completely for a moment, leaving the world in grayscale.",
            "Time seems to loop, and you repeat your last movement twice."
        ];
        const event = events[Math.floor(Math.random() * events.length)];
        logToChronicle(`[PARADOX] ${event}`);
        // Add visual glitch
        const container = document.getElementById('game-container');
        container.classList.add('paradox-glitch');
        setTimeout(() => {
            if (paradoxScore < 50) container.classList.remove('paradox-glitch');
        }, 1000);
    }
}

function logToChronicle(message) {
    if (!message) return;
    const entry = document.createElement('div');
    entry.textContent = `> ${message}`;
    chronicleLog.prepend(entry);
    if (chronicleLog.childNodes.length > 50) {
        chronicleLog.removeChild(chronicleLog.lastChild);
    }
}

function navigateToState(statePath) {
    isNavigating = true;
    const [period, state] = statePath.split('.');

    if (gameData[period] && gameData[period][state]) {
        // Handle noise level reset
        if (statePath === 'dino.tall_grass' && !gameState.startsWith('dino.tall_grass')) {
            noiseLevel = 0;
        }

        gameState = statePath;
        currentDialogue = null;

        // Apply theme
        const gameContainer = document.getElementById('game-container');
        gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
        if (period === 'dino') gameContainer.classList.add('dino-theme');
        else if (period === 'past') gameContainer.classList.add('past-theme');
        else if (period === 'future') gameContainer.classList.add('future-theme');

        const newState = gameData[period][state];

        // Execute onEnter
        if (newState.onEnter) {
            newState.onEnter();
        }

        if (newState.dialogue && !newState.options) {
            currentDialogue = newState.dialogue.start;
        }

        // Suspicion growth in future
        if (period === 'future' && state !== 'intro' && !state.includes('fail')) {
            let increment = 5;
            if (hasItem('Bio-ID Chip')) increment -= 2;
            suspicion = Math.min(100, suspicion + increment);
        }

        // Antagonist movement and Paradox events
        if (!state.includes('ending') && state !== 'start') {
            moveAntagonist();
            triggerParadoxEvent();
        }

        updateStory();
        updateStats();
    } else {
        console.error(`State not found: ${statePath}`);
    }
}

function updateStats() {
    paradoxScoreDisplay.textContent = `Paradox: ${paradoxScore}`;
    suspicionDisplay.textContent = `Suspicion: ${suspicion}%`;
    reputationDisplay.textContent = `Reputation: ${reputation}`;

    const gameContainer = document.getElementById('game-container');
    if (paradoxScore >= 50) {
        gameContainer.classList.add('paradox-glitch');
    } else {
        gameContainer.classList.remove('paradox-glitch');
    }

    // Extra stats
    statsExtraDisplay.textContent = '';
    if (gameState.startsWith('dino.tall_grass') || gameState === 'dino.predator_nearby') {
        statsExtraDisplay.textContent = `Noise Level: ${noiseLevel}/3`;
    } else if (suspicion > 50) {
        statsExtraDisplay.textContent = `WARNING: Antagonist detected near ${antagonistLocation}`;
    }

    updateInventory();
    updateJournal();
    updateMemory();
    checkGameOver();
}

function updateInventory() {
    inventoryDisplay.innerHTML = '';
    if (inventory.length === 0) {
        inventoryDisplay.textContent = 'None';
    } else {
        const list = document.createElement('ul');
        inventory.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            list.appendChild(li);
        });
        inventoryDisplay.appendChild(list);
    }
}

function updateJournal() {
    journalDisplay.innerHTML = '';
    if (journal.length === 0) {
        journalDisplay.textContent = 'Empty';
    } else {
        const list = document.createElement('ul');
        journal.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            list.appendChild(li);
        });
        journalDisplay.appendChild(list);
    }
}

function updateMemory() {
    memoryDisplay.innerHTML = '';
    if (memory.length === 0) {
        memoryDisplay.textContent = 'None';
    } else {
        const list = document.createElement('ul');
        memory.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            list.appendChild(li);
        });
        memoryDisplay.appendChild(list);
    }
}

function checkGameOver() {
    if (paradoxScore >= 100) {
        if (!gameState.includes('ending')) navigateToState('core.paradox_ending');
    } else if (suspicion >= 100) {
        if (!gameState.includes('antagonist_encounter') && !gameState.includes('ending')) {
            navigateToState('future.antagonist_encounter');
        }
    }
}

const commands = {
    'use temporal dust': () => {
        if (hasItem('temporal dust')) {
            paradoxScore = Math.max(0, paradoxScore - 30);
            removeItem('temporal dust');
            lastResponse = "You sprinkle the temporal dust. The air shimmers as minor paradoxes are mended.";
        } else {
            lastResponse = "You don't have any temporal dust.";
        }
    },
    'use stabilizer': () => {
        if (hasItem('temporal stabilizer')) {
            paradoxScore = 0;
            removeItem('temporal stabilizer');
            inventory.push('stabilizer used');
            lastResponse = "The Temporal Stabilizer hums with immense power, anchoring your presence in time and clearing all paradoxes.";
        } else {
            lastResponse = "You don't have a temporal stabilizer.";
        }
    },
    'use decoy': () => {
        if (hasItem('Stealth Decoy')) {
            suspicion = Math.max(0, suspicion - 40);
            removeItem('Stealth Decoy');
            lastResponse = "You deploy the decoy. The security drones are momentarily distracted, and your suspicion level drops.";
        } else {
            lastResponse = "You don't have a stealth decoy.";
        }
    },
    'listen': () => {
        const state = getCurrentState();
        if (gameState.startsWith('dino.tall_grass') || gameState === 'dino.predator_nearby') {
            if (gameState === 'dino.predator_nearby') {
                lastResponse = "You hear heavy breathing and clicking sounds directly ahead. DON'T GO FORWARD.";
            } else if (gameState === 'dino.tall_grass') {
                lastResponse = "You hear rustling to the left. It sounds like something big.";
            } else {
                lastResponse = "You hear the wind whistling through the grass and a faint metallic clinking to the right.";
            }
        } else if (period === 'past') {
            lastResponse = "You hear the bustling sounds of the marketplace and fragments of conversation.";
        } else {
            lastResponse = "You hear the hum of machinery and the distant sirens of the city.";
        }
    },
    'use key': () => {
        if (inventory.includes('temporal key')) {
            const hasAllCores = hasItem('Temporal Core (Dino)') && hasItem('Temporal Core (Past)') && hasItem('Temporal Core (Future)');
            const knowsMotive = journal.includes('The antagonist is the lead scientist. They are trying to save their daughter.') ||
                               journal.some(j => j.includes('Dr. Aris Thorne') && j.includes('Elara'));

            if (hasAllCores && knowsMotive) {
                navigateToState('core.rift_1');
            } else {
                lastResponse = "The key pulses but nothing happens. You feel like you are missing something important or some components are not ready.";
            }
        } else {
            lastResponse = "You don't have the temporal key.";
        }
    },
    'calibrate chronos': () => {
        if (gameState === 'core.initialization') {
            calibrated = true;
            lastResponse = "The Chronos Sphere hums in harmony as you complete the calibration. The path is now clear.";
            navigateToState('core.sphere');
        } else {
            lastResponse = "There is nothing to calibrate here.";
        }
    },
    'sync': () => {
        if (gameState === 'core.vortex' && pendingDestination) {
            navigateToState(pendingDestination);
            pendingDestination = null;
        } else {
            lastResponse = "Temporal synchronization is not required at this moment.";
        }
    },
    'inspect pedestal': () => {
        if (gameState === 'core.start') {
            navigateToState('core.initialization');
        } else {
            lastResponse = "There is no pedestal here to inspect.";
        }
    }
};

function handleCommand(input) {
    if (commands[input]) {
        commands[input]();
        return true;
    }
    return false;
}

function handleCrafting(input) {
    if (!input.startsWith('craft ')) return false;
    const itemName = input.substring(6).trim();
    const recipe = craftingRecipes[itemName];

    if (recipe) {
        const hasIngredients = recipe.every(ing => hasItem(ing));
        if (hasIngredients) {
            recipe.forEach(ing => removeItem(ing));
            inventory.push(itemName);
            lastResponse = `Success! You have crafted: ${itemName}.`;
            return true;
        } else {
            lastResponse = `Missing ingredients for ${itemName}. Requires: ${recipe.join(', ')}.`;
            return true;
        }
    }
    return false;
}

function handlePuzzleInput(input) {
    const currentState = getCurrentState();
    if (currentState && currentState.puzzle) {
        if (input === currentState.puzzle.solution.toString()) {
            lastResponse = currentState.puzzle.successResponse;
            navigateToState(currentState.puzzle.nextState);
            return true;
        } else {
            lastResponse = currentState.puzzle.failResponse;
            if (currentState.puzzle.onFail) currentState.puzzle.onFail();
            updateStats();
            return true;
        }
    }
    return false;
}

function handleDialoguePuzzle(input) {
    const activeDialogue = currentDialogue || (getCurrentState() && getCurrentState().dialogue);
    if (activeDialogue) {
        const dialogueSource = currentDialogue ? currentDialogue : activeDialogue;

        let choice = null;
        if (dialogueSource.options) {
            const optionKey = Object.keys(dialogueSource.options).find(key => key.toLowerCase() === input);
            if (optionKey) choice = dialogueSource.options[optionKey];
        } else {
            const optionKey = Object.keys(dialogueSource).find(key => key.toLowerCase() === input);
            if (optionKey) choice = dialogueSource[optionKey];
        }

        if (!choice && input === 'continue' && dialogueSource.nextState) {
            choice = dialogueSource.nextState;
        }

        if (choice) {
            if (typeof choice === 'string') {
                if (choice.includes('.')) {
                    navigateToState(choice);
                } else if (getCurrentState().dialogue[choice]) {
                    currentDialogue = getCurrentState().dialogue[choice];
                }
                return true;
            }

            lastResponse = choice.response || choice.text;
            if (choice.onChoose) choice.onChoose();
            if (choice.onEnter) choice.onEnter();

            if (choice.nextState) {
                if (choice.nextState.includes('.')) {
                    navigateToState(choice.nextState);
                } else if (getCurrentState().dialogue[choice.nextState]) {
                    currentDialogue = getCurrentState().dialogue[choice.nextState];
                }
            } else if (choice.options) {
                currentDialogue = choice;
            } else {
                currentDialogue = null;
            }
            return true;
        }
    }
    return false;
}

function handleOption(input) {
    const currentState = getCurrentState();
    if (!currentState) return false;

    if (currentState.dialogue && !currentDialogue) {
        currentDialogue = currentState.dialogue.start;
        return true;
    }

    const options = currentState.options;
    if (options) {
        const optionKey = Object.keys(options).find(key => key.toLowerCase() === input);
        if (optionKey) {
            const choice = options[optionKey];
            if (choice === 'start' || choice === 'core.start') {
                location.reload();
            } else {
                let nextState = choice;
                if (typeof nextState === 'function') {
                    nextState = nextState();
                }
                navigateToState(nextState);
            }
            return true;
        }
    }
    return false;
}

function processInput() {
    const input = userInput.value.toLowerCase().trim();
    if (!input) return;

    const existingError = story.querySelector('.error-message');
    if (existingError) existingError.remove();

    logToChronicle(input);

    let handled = handleCommand(input);
    if (!handled) handled = handleCrafting(input);
    if (!handled) handled = handleDialoguePuzzle(input);
    if (!handled) handled = handlePuzzleInput(input);
    if (!handled) handled = handleOption(input);

    if (!handled) {
        const p = document.createElement('p');
        p.className = 'error-message';
        p.textContent = 'Invalid command or choice.';
        story.appendChild(p);
    } else {
        userInput.value = '';
        if (!isNavigating) {
            updateStats();
            updateStory();
        }
        isNavigating = false;
    }
}

function getCurrentState() {
    const [period, state] = gameState.split('.');
    return gameData[period] ? gameData[period][state] : null;
}

function updateStory() {
    story.innerHTML = '';

    if (lastResponse) {
        const p = document.createElement('p');
        p.classList.add('dialogue-response');
        p.textContent = lastResponse;
        story.appendChild(p);
        logToChronicle(lastResponse);
        lastResponse = null;
    }

    const currentState = getCurrentState();
    if (currentState) {
        const p = document.createElement('p');
        let options;

        if (currentDialogue) {
            p.textContent = currentDialogue.text;
            options = currentDialogue.options;
            if (!options && currentDialogue.nextState) {
                options = { 'continue': currentDialogue.nextState };
            }
        } else {
            p.textContent = currentState.text;
            options = currentState.options;
        }

        story.appendChild(p);

        const optionsSource = options || (currentDialogue ? null : currentState.dialogue);
        if (optionsSource) {
            const optionsList = document.createElement('ul');
            for (const option in optionsSource) {
                const listItem = document.createElement('li');
                const link = document.createElement('a');
                link.href = '#';
                link.textContent = option;
                link.addEventListener('click', (event) => {
                    event.preventDefault();
                    userInput.value = option;
                    processInput();
                });
                listItem.appendChild(link);
                optionsList.appendChild(listItem);
            }
            story.appendChild(optionsList);
        }
    }
}

submitButton.addEventListener('click', processInput);
userInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') processInput();
});

// Initialization
navigateToState('core.start');
