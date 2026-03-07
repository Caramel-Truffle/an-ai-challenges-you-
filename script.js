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
let reputation = 0;
let noiseLevel = 0;
let syncLevel = 0;
let calibrated = false;
let memory = [];
let journal = [];
let rumorsCollected = [];
let lastResponse = null;
let currentDialogue = null;
let antagonistLocation = 'future.tech_lab';
let isNavigating = false;
let pendingDestination = null;

const craftingRecipes = {
    'stabilizing agent': ['pulsating crystal', 'temporal dust'],
    'temporal stabilizer': ['ancient cpu', 'stabilizing agent', 'prehistoric sap']
};

function navigateToState(statePath) {
    const [period, state] = statePath.split('.');
    if (gameData[period] && gameData[period][state]) {
        gameState = statePath;
        currentDialogue = null;
        isNavigating = true;

        // Apply theme based on period
        const gameContainer = document.getElementById('game-container');
        gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
        if (period === 'dino') gameContainer.classList.add('dino-theme');
        else if (period === 'past') gameContainer.classList.add('past-theme');
        else if (period === 'future') gameContainer.classList.add('future-theme');

        const newState = gameData[period][state];

        // Reset noise level when entering dino tall grass, unless coming from tall grass
        if (statePath === 'dino.tall_grass' && !gameState.startsWith('dino.tall_grass')) {
            noiseLevel = 0;
        }

        if (newState.onEnter) {
            newState.onEnter();
            // Guard against hook-initiated navigation
            if (gameState !== statePath) return;
        }

        if (newState.dialogue && !newState.options) {
            currentDialogue = newState.dialogue.start;
        }

        // Future era specific logic: moving adds suspicion
        if (period === 'future' && state !== 'intro' && !state.includes('fail')) {
            suspicion = Math.min(100, suspicion + 5);
        }

        // Trigger antagonist movement and paradox events on transition
        if (!state.includes('ending') && !state.includes('fail')) {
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

    const statsExtra = document.getElementById('stats-extra');
    if (statsExtra) {
        statsExtra.innerHTML = '';
        if (gameState.startsWith('dino.tall_grass')) {
            statsExtra.textContent = `Noise Level: ${noiseLevel}/3`;
        } else if (gameState === 'core.vortex') {
            statsExtra.textContent = `Sync Level: ${syncLevel}%`;
        } else if (suspicion > 50) {
            statsExtra.textContent = `WARNING: Antagonist detected at ${antagonistLocation}`;
            statsExtra.style.color = '#ff0000';
        }
    }

    const gameContainer = document.getElementById('game-container');
    if (gameContainer) {
        if (paradoxScore >= 50) {
            gameContainer.classList.add('paradox-glitch');
        } else {
            gameContainer.classList.remove('paradox-glitch');
        }
    }
    checkGameOver();
}

function checkGameOver() {
    if (paradoxScore >= 100 && !gameState.includes('ending')) {
        navigateToState('core.paradox_ending');
    } else if (suspicion >= 100) {
        if (!gameState.includes('antagonist_encounter') && !gameState.includes('ending')) {
            navigateToState('future.antagonist_encounter');
        }
    } else if (noiseLevel > 3 && gameState.startsWith('dino.tall_grass')) {
        navigateToState('dino.tall_grass_fail');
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
    const memoryPanel = document.getElementById('memory');
    if (memoryPanel) {
        memoryPanel.innerHTML = '<h3>Inventory</h3>';
        if (inventory.length > 0) {
            const invList = document.createElement('ul');
            inventory.forEach(item => {
                const li = document.createElement('li');
                li.textContent = item;
                invList.appendChild(li);
            });
            memoryPanel.appendChild(invList);
        } else {
            const p = document.createElement('p');
            p.textContent = 'Empty';
            memoryPanel.appendChild(p);
        }
    }
}

function hasItem(itemName) {
    return inventory.some(item => item.toLowerCase() === itemName.toLowerCase());
}

function removeItem(itemName) {
    inventory = inventory.filter(item => item.toLowerCase() !== itemName.toLowerCase());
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
    if (paradoxScore > 20 && Math.random() < (paradoxScore / 150)) {
        const events = [
            "The ground beneath you briefly turns into liquid glass.",
            "You hear your own voice whispering from a corner that is empty.",
            "The colors of the world invert for a split second.",
            "A pocket watch in your pocket (that you don't own) begins to tick backwards.",
            "The shadows around you seem to move independently of the light."
        ];
        const eventMsg = events[Math.floor(Math.random() * events.length)];
        lastResponse = (lastResponse ? lastResponse + " " : "") + "PARADOX EVENT: " + eventMsg;
    }
}

function handleCrafting(input) {
    if (!input.startsWith('craft ')) return false;
    const itemToCraft = input.replace('craft ', '').trim();
    const recipe = craftingRecipes[itemToCraft];

    if (recipe) {
        const hasIngredients = recipe.every(ingredient => hasItem(ingredient));
        if (hasIngredients) {
            recipe.forEach(ingredient => removeItem(ingredient));
            inventory.push(itemToCraft.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '));
            lastResponse = `Successfully crafted ${itemToCraft}!`;
            return true;
        } else {
            lastResponse = `Missing ingredients for ${itemToCraft}. You need: ${recipe.join(', ')}.`;
            return true;
        }
    }
    return false;
}

function handlePuzzleInput(input) {
    const state = getCurrentState();
    if (state && state.puzzle) {
        if (input === state.puzzle.answer.toString().toLowerCase()) {
            lastResponse = state.puzzle.successResponse;
            navigateToState(state.puzzle.nextState);
            return true;
        } else {
            lastResponse = state.puzzle.failResponse || "Incorrect answer.";
            if (state.puzzle.failState) navigateToState(state.puzzle.failState);
            return true;
        }
    }
    return false;
}

const commands = {
    'use temporal dust': () => {
        if (hasItem('temporal dust')) {
            paradoxScore = Math.max(0, paradoxScore - 30);
            removeItem('temporal dust');
            lastResponse = "You sprinkle the temporal dust. The air stabilizes around you.";
        }
    },
    'use stabilizer': () => {
        if (hasItem('temporal stabilizer')) {
            paradoxScore = 0;
            removeItem('temporal stabilizer');
            inventory.push('Stabilizer Used');
            lastResponse = "The stabilizer hums, anchoring your existence in the current timeline.";
        }
    },
    'use decoy': () => {
        if (hasItem('stealth decoy')) {
            suspicion = Math.max(0, suspicion - 40);
            removeItem('stealth decoy');
            lastResponse = "You deploy the decoy. The security drones are momentarily distracted.";
        }
    },
    'listen': () => {
        if (gameState.startsWith('dino.tall_grass')) {
            lastResponse = noiseLevel > 2 ? "The rustling is deafening. Something is right on top of you!" : "You hear distant clicks and the wind in the prehistoric ferns.";
        } else {
            lastResponse = "You hear the ambient sounds of the environment.";
        }
    },
    'inspect pedestal': () => {
        if (gameState === 'core.start') {
            navigateToState('core.initialization');
        }
    },
    'calibrate chronos': () => {
        if (gameState === 'core.initialization') {
            calibrated = true;
            lastResponse = "Chronos Sphere calibrated. Ready for transport.";
            navigateToState('core.sphere');
        }
    },
    'use key': () => {
        // This will be shadowed by state-specific options if they exist
        if (hasItem('temporal key')) {
             if (inventory.includes('Temporal Core (Dino)') && inventory.includes('Temporal Core (Past)') && inventory.includes('Temporal Core (Future)')) {
                navigateToState('core.rift_1');
            } else {
                navigateToState('core.end');
            }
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
                if (nextState) navigateToState(nextState);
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
                if (choice.includes('.')) navigateToState(choice);
                else if (getCurrentState().dialogue[choice]) currentDialogue = getCurrentState().dialogue[choice];
                return true;
            }

            lastResponse = choice.response || choice.text;
            if (choice.onChoose) choice.onChoose();
            if (choice.onEnter) choice.onEnter();

            if (choice.nextState) {
                if (choice.nextState.includes('.')) navigateToState(choice.nextState);
                else if (getCurrentState().dialogue[choice.nextState]) currentDialogue = getCurrentState().dialogue[choice.nextState];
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
    if (existingError) existingError.remove();

    isNavigating = false;
    let handled = handleOption(input);
    if (!handled) handled = handleCommand(input);
    if (!handled) handled = handleDialoguePuzzle(input);
    if (!handled) handled = handleCrafting(input);
    if (!handled) handled = handlePuzzleInput(input);

    if (!handled) {
        handleInvalidInput();
    } else {
        if (lastResponse) {
            const chronicle = document.getElementById('chronicle-log');
            if (chronicle) {
                const logEntry = document.createElement('div');
                logEntry.textContent = `> ${input}\n${lastResponse}`;
                chronicle.appendChild(logEntry);
                chronicle.scrollTop = chronicle.scrollHeight;
            }
        }
        userInput.value = '';
        if (isNavigating) {
            // updateStory is already called in navigateToState
        } else {
            updateStats();
            updateInventory();
            updateJournal();
            updateStory();
        }
    }
    lastResponse = null;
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
    if (event.key === 'Enter') processInput();
});

// Initialize first view
navigateToState('core.start');
updateStats();
updateInventory();
updateJournal();
updateStory();
