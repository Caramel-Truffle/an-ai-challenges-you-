const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const memoryDisplay = document.getElementById('memory');
const journalDisplay = document.getElementById('journal-display');

let gameState = 'core.start';
let inventory = [];
let paradoxScore = 0;
let suspicion = 0;
let memory = [];
let journal = [];
let lastResponse = null;
let currentDialogue = null;

// New state variables
window.noiseLevel = 0;
window.syncLevel = 0;
window.antagonistLocation = 'unknown';
window.isNavigating = false;
window.pendingDestination = null;
window.calibrated = false;
window.reputation = 0;

const craftingRecipes = {
    'temporal stabilizer': ['ancient cpu', 'stabilizing agent', 'Prehistoric Sap'],
    'stabilizing agent': ['Pulsating Crystal', 'temporal dust']
};

function hasItem(itemName) {
    return inventory.some(item => item.toLowerCase() === itemName.toLowerCase());
}

function removeItem(itemName) {
    const index = inventory.findIndex(item => item.toLowerCase() === itemName.toLowerCase());
    if (index !== -1) {
        inventory.splice(index, 1);
    }
}

function moveAntagonist() {
    const locations = [
        'dino.intro', 'dino.strange_clearing',
        'past.intro', 'past.monastery', 'past.tavern',
        'future.intro', 'future.cyber_market', 'future.tech_lab'
    ];
    window.antagonistLocation = locations[Math.floor(Math.random() * locations.length)];
}

function triggerParadoxEvent() {
    if (paradoxScore > 20) {
        const events = [
            "A sudden glitch in time makes the colors around you swap for a split second.",
            "You hear a faint echo of your own voice from a future you haven't lived yet.",
            "A nearby object momentarily flickers out of existence.",
            "The ground beneath you feels like liquid for a brief moment."
        ];
        if (Math.random() > 0.7) {
            const event = events[Math.floor(Math.random() * events.length)];
            lastResponse = (lastResponse ? lastResponse + " " : "") + event;
        }
    }
}

function handleCrafting(input) {
    if (input.startsWith('craft ')) {
        const itemToCraft = input.replace('craft ', '').trim();
        const recipe = craftingRecipes[itemToCraft];
        if (recipe) {
            const hasAllIngredients = recipe.every(ingredient => hasItem(ingredient));
            if (hasAllIngredients) {
                recipe.forEach(ingredient => removeItem(ingredient));
                inventory.push(itemToCraft);
                lastResponse = `Success! You have crafted: ${itemToCraft}.`;
                return true;
            } else {
                lastResponse = `Missing ingredients for ${itemToCraft}. You need: ${recipe.join(', ')}.`;
                return true;
            }
        }
    }
    return false;
}

function handlePuzzleInput(input) {
    const currentState = getCurrentState();
    if (currentState && currentState.puzzle) {
        if (input === currentState.puzzle.answer.toString()) {
            lastResponse = currentState.puzzle.successResponse;
            navigateToState(currentState.puzzle.nextState);
            return true;
        } else {
            lastResponse = "Incorrect. Try again.";
            return true;
        }
    }
    return false;
}

function navigateToState(statePath) {
    const [period, state] = statePath.split('.');
    if (gameData[period] && gameData[period][state]) {
        const oldPeriod = gameState.split('.')[0];
        gameState = statePath;
        currentDialogue = null;
        window.isNavigating = true;

        // Handle era-to-era travel via vortex
        if (oldPeriod !== period && period !== 'core' && oldPeriod !== 'core') {
            window.pendingDestination = statePath;
            gameState = 'core.vortex';
            navigateToState('core.vortex');
            return;
        }

        // Apply theme based on period
        const gameContainer = document.getElementById('game-container');
        gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
        if (period === 'dino') gameContainer.classList.add('dino-theme');
        else if (period === 'past') gameContainer.classList.add('past-theme');
        else if (period === 'future') gameContainer.classList.add('future-theme');

        const newState = gameData[period][state];

        // Reset era-specific stats
        if (!statePath.startsWith('dino.tall_grass')) {
            window.noiseLevel = 0;
        }

        if (newState.onEnter) {
            newState.onEnter();
        }

        // Guard against double navigation in onEnter
        if (gameState !== statePath) return;

        if (newState.dialogue && !newState.options) {
            currentDialogue = newState.dialogue.start;
        }

        // Reactivity
        if (period !== 'core' && !state.includes('fail')) {
            moveAntagonist();
            triggerParadoxEvent();
            if (period === 'future') suspicion = Math.min(100, suspicion + 5);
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
    paradoxScoreDisplay.textContent = `Paradox Score: ${paradoxScore}`;
    suspicionDisplay.textContent = `Suspicion: ${suspicion}%`;

    const extraStats = document.getElementById('stats-extra');
    if (extraStats) {
        let extraText = `Reputation: ${window.reputation}`;
        if (gameState.startsWith('dino.tall_grass')) {
            extraText += ` | Noise: ${window.noiseLevel}/3`;
        } else if (gameState === 'core.vortex') {
            extraText += ` | Sync: ${window.syncLevel}%`;
        }
        if (suspicion > 50) {
            extraText += ` | WARNING: Antagonist at ${window.antagonistLocation}`;
        }
        extraStats.textContent = extraText;
    }

    const gameContainer = document.getElementById('game-container');
    if (paradoxScore >= 50) gameContainer.classList.add('paradox-glitch');
    else gameContainer.classList.remove('paradox-glitch');

    checkGameOver();
}

function checkGameOver() {
    if (paradoxScore >= 100) navigateToState('core.paradox_ending');
    else if (suspicion >= 100 && !gameState.includes('fail') && !gameState.includes('ending')) {
        navigateToState('future.antagonist_encounter');
    }
}

function updateInventory() {
    const invDisplay = document.getElementById('inventory-display');
    if (!invDisplay) return;
    invDisplay.innerHTML = '';
    const list = document.createElement('ul');
    inventory.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        list.appendChild(li);
    });
    invDisplay.appendChild(list);
}

function updateJournal() {
    journalDisplay.innerHTML = '';
    const list = document.createElement('ul');
    journal.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        list.appendChild(li);
    });
    journalDisplay.appendChild(list);
}

function updateChronicleLog(command, response) {
    const log = document.getElementById('chronicle-log');
    if (!log) return;
    const entry = document.createElement('div');
    entry.className = 'log-entry';
    const cmdSpan = document.createElement('span');
    cmdSpan.className = 'log-command';
    cmdSpan.textContent = `> ${command}`;
    const respSpan = document.createElement('span');
    respSpan.className = 'log-response';
    respSpan.textContent = response;
    entry.appendChild(cmdSpan);
    entry.appendChild(respSpan);
    log.prepend(entry);
}

const commands = {
    'use temporal dust': () => {
        if (hasItem('temporal dust')) {
            paradoxScore = Math.max(0, paradoxScore - 30);
            removeItem('temporal dust');
            lastResponse = "You use the temporal dust to mend the fraying edges of reality.";
        }
    },
    'use stabilizer': () => {
        if (hasItem('temporal stabilizer')) {
            paradoxScore = 0;
            removeItem('temporal stabilizer');
            inventory.push('stabilizer used');
            lastResponse = "The stabilizer hums, locking the timeline into a firm, unshakeable state.";
        }
    },
    'use decoy': () => {
        if (hasItem('Stealth Decoy')) {
            suspicion = Math.max(0, suspicion - 40);
            removeItem('Stealth Decoy');
            lastResponse = "You deploy the decoy. The security drones are momentarily distracted.";
        }
    },
    'listen': () => {
        if (gameState.startsWith('dino.tall_grass')) {
            lastResponse = "You close your eyes and listen. The rustling is distant to the north, but closer to the east.";
        } else {
            lastResponse = "You hear the ambient sounds of the environment.";
        }
    },
    'activate cores': () => {
        const hasAllCores = hasItem('Temporal Core (Dino)') && hasItem('Temporal Core (Past)') && hasItem('Temporal Core (Future)');
        const knowsMotive = journal.some(j => j.toLowerCase().includes('thorne') && j.toLowerCase().includes('daughter'));

        if (hasAllCores && knowsMotive) {
            navigateToState('core.rift_1');
        } else {
            lastResponse = "The cores remain dormant. You lack the necessary components or knowledge to activate them.";
        }
    },
    'calibrate chronos': () => {
        if (gameState === 'core.initialization') {
            window.calibrated = true;
            lastResponse = "Chronos Sphere calibrated. Ready for navigation.";
            navigateToState('core.sphere');
        }
    },
    'inspect pedestal': () => {
        if (gameState === 'core.start') {
            navigateToState('core.initialization');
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

function handleOption(input) {
    const currentState = getCurrentState();
    if (!currentState) return false;

    if (currentState.dialogue && !currentDialogue) {
        currentDialogue = currentState.dialogue.start;
        return true;
    }

    const options = currentState.options;
    if (options) {
        // Case-insensitive lookup
        const optionKey = Object.keys(options).find(key => key.toLowerCase() === input);
        if (optionKey) {
            const choice = options[optionKey];
            if (choice === 'start' || choice === 'core.start') {
                resetGame();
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

function handleDialoguePuzzle(input) {
    const activeDialogue = currentDialogue || (getCurrentState() && getCurrentState().dialogue);
    if (activeDialogue) {
        // If we are looking at the start of a dialogue defined in the state
        const dialogueSource = currentDialogue ? currentDialogue : activeDialogue;

        // Handle options in the current dialogue node
        let choice = null;
        if (dialogueSource.options) {
            const optionKey = Object.keys(dialogueSource.options).find(key => key.toLowerCase() === input);
            if (optionKey) choice = dialogueSource.options[optionKey];
        } else {
            const optionKey = Object.keys(dialogueSource).find(key => key.toLowerCase() === input);
            if (optionKey) choice = dialogueSource[optionKey];
        }

        // Auto-continue logic
        if (!choice && input === 'continue' && dialogueSource.nextState) {
            choice = dialogueSource.nextState;
        }

        if (choice) {
            if (typeof choice === 'string') {
                // It's a redirect to another dialogue node or state
                if (choice.includes('.')) {
                    navigateToState(choice);
                } else if (getCurrentState().dialogue[choice]) {
                    currentDialogue = getCurrentState().dialogue[choice];
                }
                return true;
            }

            // It's a complex choice object
            lastResponse = choice.response || choice.text;
            if (choice.onChoose) {
                choice.onChoose();
            }
            if (choice.onEnter) {
                choice.onEnter();
            }

            if (choice.nextState) {
                if (choice.nextState.includes('.')) {
                    navigateToState(choice.nextState);
                } else if (getCurrentState().dialogue[choice.nextState]) {
                    currentDialogue = getCurrentState().dialogue[choice.nextState];
                }
            } else if (choice.options) {
                currentDialogue = choice;
            } else {
                currentDialogue = null; // End of dialogue
            }
            return true;
        }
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

    window.isNavigating = false;
    const existingError = story.querySelector('.error-message');
    if (existingError) existingError.remove();

    // Prioritized handlers
    let handled = handleOption(input);
    if (!handled) handled = handleCommand(input);
    if (!handled) handled = handleDialoguePuzzle(input);
    if (!handled) handled = handleCrafting(input);
    if (!handled) handled = handlePuzzleInput(input);

    if (!handled) {
        handleInvalidInput();
    } else {
        updateChronicleLog(input, lastResponse || "Command processed.");
        userInput.value = '';
        if (!window.isNavigating) {
            updateStats();
            updateInventory();
            updateJournal();
            updateStory();
        }
    }
}

function updateStory() {
    story.innerHTML = '';

    if (lastResponse) {
        const p = document.createElement('p');
        p.classList.add('dialogue-response');
        p.textContent = lastResponse;
        story.appendChild(p);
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
    if (event.key === 'Enter') {
        processInput();
    }
});

navigateToState('core.start');
