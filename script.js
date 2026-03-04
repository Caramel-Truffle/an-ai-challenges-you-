const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const memoryDisplay = document.getElementById('memory');
const journalDisplay = document.getElementById('journal-display');

// Added new UI elements for the improved version
let chronicleLog = [];
let reputation = 0;
let noiseLevel = 0;
let rumorsCollected = [];
let antagonistLocation = 'unknown';
let isNavigating = false;
let calibrated = false;
let syncLevel = 0;

let gameState = 'core.start';
let inventory = [];
let paradoxScore = 0;
let suspicion = 0;
let memory = [];
let journal = [];
let lastResponse = "";
let currentDialogue = null;

const antagonistPossibleLocations = [
    'dino.intro', 'dino.strange_clearing', 'past.intro',
    'past.monastery', 'past.tavern', 'future.intro',
    'future.cyber_market', 'future.tech_lab'
];

function hasItem(itemName) {
    return inventory.some(item => item.toLowerCase() === itemName.toLowerCase());
}

function removeItem(itemName) {
    const initialLength = inventory.length;
    inventory = inventory.filter(item => item.toLowerCase() !== itemName.toLowerCase());
    return inventory.length < initialLength;
}

function moveAntagonist() {
    const randomIndex = Math.floor(Math.random() * antagonistPossibleLocations.length);
    antagonistLocation = antagonistPossibleLocations[randomIndex];
}

function triggerParadoxEvent() {
    if (paradoxScore > 20) {
        const chance = Math.random();
        if (chance > 0.7) {
            const events = [
                "The air around you ripples like water for a brief moment.",
                "You hear a distant echo of your own voice from a conversation you haven't had yet.",
                "Colors seem to bleed at the edges of your vision.",
                "A nearby object briefly flickers out of existence and returns.",
                "Time seems to slow down, then snap back to normal with a painful jerk."
            ];
            const event = events[Math.floor(Math.random() * events.length)];
            lastResponse += (lastResponse ? " " : "") + "[PARADOX EVENT] " + event;
        }
    }
}

function navigateToState(statePath) {
    const [period, state] = statePath.split('.');
    if (gameData[period] && gameData[period][state]) {
        const oldState = gameState;
        gameState = statePath;
        currentDialogue = null;
        isNavigating = true;

        // Apply theme based on period
        const gameContainer = document.getElementById('game-container');
        if (gameContainer) {
            gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
            if (period === 'dino') gameContainer.classList.add('dino-theme');
            else if (period === 'past') gameContainer.classList.add('past-theme');
            else if (period === 'future') gameContainer.classList.add('future-theme');
        }

        const newState = gameData[period][state];

        // Noise Level logic
        if (statePath === 'dino.tall_grass') {
            if (!oldState.startsWith('dino.tall_grass')) {
                noiseLevel = 0;
            }
        }

        if (newState.onEnter) {
            newState.onEnter();
            // Check if onEnter triggered a new navigation
            if (gameState !== statePath) return;
        }

        if (newState.dialogue && !newState.options) {
            currentDialogue = newState.dialogue.start;
        }

        // Future era suspicion increment
        if (period === 'future' && state !== 'intro' && !state.includes('fail')) {
            suspicion = Math.min(100, suspicion + 5);
        }

        // Antagonist movement and Paradox events on non-terminal states
        if (!state.includes('ending') && state !== 'start' && state !== 'end') {
            moveAntagonist();
            triggerParadoxEvent();
        }

        updateStats();
        updateInventory();
        updateJournal();
        updateStory();
    } else {
        console.error(`State not found: ${statePath}`);
    }
}

function getCurrentState() {
    const [period, state] = gameState.split('.');
    if (gameData[period] && gameData[period][state]) {
        return gameData[period][state];
    }
    return null;
}

function resetGame() {
    location.reload();
}

function updateStats() {
    if (paradoxScoreDisplay) paradoxScoreDisplay.textContent = `Paradox Score: ${paradoxScore}`;
    if (suspicionDisplay) suspicionDisplay.textContent = `Suspicion: ${suspicion}%`;

    const gameContainer = document.getElementById('game-container');
    if (gameContainer) {
        if (paradoxScore >= 50) {
            gameContainer.classList.add('paradox-glitch');
        } else {
            gameContainer.classList.remove('paradox-glitch');
        }
    }

    const statsExtra = document.getElementById('stats-extra');
    if (statsExtra) {
        let extraText = "";
        if (gameState.startsWith('dino.tall_grass')) {
            extraText = `Noise Level: ${noiseLevel}/3`;
        } else if (gameState === 'core.vortex') {
            extraText = `Sync Level: ${syncLevel}%`;
        }

        if (suspicion > 50) {
            extraText += (extraText ? " | " : "") + `Antagonist Alert: Spotted in ${antagonistLocation}`;
        }
        statsExtra.textContent = extraText;
    }

    const reputationDisplay = document.getElementById('reputation-display');
    if (reputationDisplay) {
        reputationDisplay.textContent = `Reputation: ${reputation}`;
    }

    checkGameOver();
}

function checkGameOver() {
    if (gameState.includes('ending')) return;

    if (paradoxScore >= 100) {
        navigateToState('core.paradox_ending');
    } else if (suspicion >= 100) {
        if (!gameState.includes('antagonist_encounter')) {
            navigateToState('future.antagonist_encounter');
        }
    }
}

function updateJournal() {
    if (!journalDisplay) return;
    journalDisplay.innerHTML = '';
    if (journal.length > 0) {
        const journalList = document.createElement('ul');
        journal.forEach(item => {
            const journalItem = document.createElement('li');
            journalItem.textContent = item;
            journalList.appendChild(journalItem);
        });
        journalDisplay.appendChild(journalList);
    }
}

function updateInventory() {
    const inventoryDisplay = document.getElementById('inventory-display');
    if (!inventoryDisplay) return;
    inventoryDisplay.innerHTML = '';
    if (inventory.length > 0) {
        const inventoryList = document.createElement('ul');
        inventory.forEach(item => {
            const inventoryItem = document.createElement('li');
            inventoryItem.textContent = item;
            inventoryList.appendChild(inventoryItem);
        });
        inventoryDisplay.appendChild(inventoryList);
    }
}

const commands = {
    'use temporal dust': () => {
        if (hasItem('temporal dust')) {
            paradoxScore = Math.max(0, paradoxScore - 30);
            removeItem('temporal dust');
            lastResponse = "You sprinkle the temporal dust. The glitches around you settle, and reality feels more stable.";
        } else {
            lastResponse = "You don't have any temporal dust.";
        }
    },
    'use stabilizer': () => {
        if (hasItem('temporal stabilizer')) {
            paradoxScore = 0;
            removeItem('temporal stabilizer');
            inventory.push('Stabilizer Used');
            lastResponse = "You activate the Temporal Stabilizer. A wave of cool energy washes over you, neutralizing all paradoxes.";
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
        if (gameState.startsWith('dino.tall_grass')) {
            if (gameState === 'dino.predator_nearby') {
                lastResponse = "You hear heavy breathing and clicking sounds directly ahead. DON'T GO FORWARD.";
            } else {
                lastResponse = "You hear rustling to the left. It sounds like something big. To the right, the wind whistles through the grass.";
            }
        } else {
            lastResponse = "You hear the ambient sounds of your current location.";
        }
    },
    'use key': () => {
        const currentState = getCurrentState();
        // Allow state-specific 'use key' to override global if defined in options
        if (currentState && currentState.options && currentState.options['use key']) {
            return false; // Handled by handleOption
        }

        if ((gameState === 'core.start' || gameState === 'core.sphere') && hasItem('temporal key')) {
            const hasAllCores = hasItem('Temporal Core (Dino)') && hasItem('Temporal Core (Past)') && hasItem('Temporal Core (Future)');
            const knowsMotive = journal.some(j => (j.includes('Dr. Aris Thorne') || j.includes('scientist')) && j.includes('daughter'));

            if (hasAllCores && knowsMotive) {
                navigateToState('core.rift_1');
            } else if (hasItem('Stabilizer Used') && hasItem("Elara's Locket")) {
                navigateToState('core.master_of_time_ending');
            } else if (hasItem('temporal dust') && paradoxScore <= 50) {
                navigateToState('core.true_ending');
            } else {
                navigateToState('core.end');
            }
            return true;
        }
        return false;
    },
    'inspect pedestal': () => {
        if (gameState === 'core.start') {
            navigateToState('core.initialization');
            return true;
        }
        return false;
    },
    'calibrate chronos': () => {
        if (gameState === 'core.initialization') {
            calibrated = true;
            lastResponse = "The Chronos Sphere hums in harmony as you finish the calibration.";
            navigateToState('core.sphere');
            return true;
        }
        return false;
    }
};

const craftingRecipes = {
    'stabilizing agent': {
        ingredients: ['Pulsating Crystal', 'temporal dust'],
        result: 'Stabilizing Agent'
    },
    'temporal stabilizer': {
        ingredients: ['ancient cpu', 'Stabilizing Agent', 'Prehistoric Sap'],
        result: 'temporal stabilizer'
    }
};

function handleCrafting(input) {
    if (input.startsWith('craft ')) {
        const itemToCraft = input.replace('craft ', '').trim();
        const recipe = craftingRecipes[itemToCraft];
        if (recipe) {
            const hasAllIngredients = recipe.ingredients.every(ing => hasItem(ing));
            if (hasAllIngredients) {
                recipe.ingredients.forEach(ing => removeItem(ing));
                inventory.push(recipe.result);
                lastResponse = `You successfully crafted ${recipe.result}!`;
                return true;
            } else {
                lastResponse = `Missing ingredients for ${itemToCraft}. Need: ${recipe.ingredients.join(', ')}`;
                return true;
            }
        }
    }
    return false;
}

function handleCommand(input) {
    if (commands[input]) {
        const result = commands[input]();
        if (result === false) return false;
        return true;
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
                resetGame();
            } else if (typeof choice === 'function') {
                const result = choice();
                if (typeof result === 'string') {
                    navigateToState(result);
                }
            } else {
                navigateToState(choice);
            }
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
            if (choice.onChoose) {
                choice.onChoose();
            }
            if (choice.onEnter) {
                choice.onEnter();
            }

            if (choice.nextState) {
                if (typeof choice.nextState === 'function') {
                    const result = choice.nextState();
                    if (result && result.includes('.')) {
                        navigateToState(result);
                    } else if (result && getCurrentState().dialogue[result]) {
                        currentDialogue = getCurrentState().dialogue[result];
                    }
                } else if (choice.nextState.includes('.')) {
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

function handlePuzzleInput(input) {
    const currentState = getCurrentState();
    if (currentState && currentState.puzzle && currentState.puzzle.handleInput) {
        return currentState.puzzle.handleInput(input);
    }
    return false;
}

function handleInvalidInput() {
    const p = document.createElement('p');
    p.className = 'error-message';
    p.style.color = '#ff4d4d';
    p.textContent = 'Invalid command. Try again.';
    story.appendChild(p);
}

function processInput() {
    const input = userInput.value.toLowerCase().trim();
    if (!input) return;

    const existingError = story.querySelector('.error-message');
    if (existingError) {
        existingError.remove();
    }

    isNavigating = false;
    let handled = handleOption(input);
    if (!handled) handled = handleCommand(input);
    if (!handled) handled = handleDialoguePuzzle(input);
    if (!handled) handled = handleCrafting(input);
    if (!handled) handled = handlePuzzleInput(input);

    if (!handled) {
        handleInvalidInput();
    } else {
        chronicleLog.push(`> ${input}`);
        if (lastResponse) {
            chronicleLog.push(lastResponse);
        }

        userInput.value = '';
        updateStats();
        updateInventory();
        updateJournal();
        updateChronicle();

        // If an action triggered navigation, updateStory is already called
        if (!isNavigating) {
            updateStory();
        }

        // Clear lastResponse after logging and updating story
        lastResponse = "";
    }
}

function updateChronicle() {
    const logContainer = document.getElementById('chronicle-log');
    if (!logContainer) return;
    logContainer.innerHTML = '';
    chronicleLog.slice(-10).forEach(msg => {
        const p = document.createElement('p');
        p.textContent = msg;
        logContainer.appendChild(p);
    });
    logContainer.scrollTop = logContainer.scrollHeight;
}

function updateStory() {
    story.innerHTML = '';

    if (lastResponse) {
        const p = document.createElement('p');
        p.classList.add('dialogue-response');
        p.textContent = lastResponse;
        story.appendChild(p);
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
    if (event.key === 'Enter') {
        processInput();
    }
});

// Initialization
function init() {
    navigateToState('core.start');
    updateStats();
    updateInventory();
    updateJournal();
}

window.onload = init;
