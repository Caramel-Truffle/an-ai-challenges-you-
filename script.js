const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const memoryDisplay = document.getElementById('memory-display');
const journalDisplay = document.getElementById('journal-display');
const inventoryDisplay = document.getElementById('inventory-display');
const chronicleLog = document.getElementById('chronicle-log');

let gameState = 'core.start';
let inventory = [];
let paradoxScore = 0;
let suspicion = 0;
let memory = [];
let journal = [];
let lastResponse = null;
let currentDialogue = null;
let antagonistLocation = 'past.tavern';
let isNavigating = false;

const craftingRecipes = {
    'temporal stabilizer': ['ancient cpu', 'stabilizing agent', 'Prehistoric Sap']
};

// Helper Functions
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

function handleCrafting(input) {
    if (input.startsWith('craft ')) {
        const itemToCraft = input.replace('craft ', '').trim();
        const recipe = craftingRecipes[itemToCraft];

        if (recipe) {
            const hasAll = recipe.every(ing => hasItem(ing));
            if (hasAll) {
                recipe.forEach(ing => removeItem(ing));
                inventory.push(itemToCraft);
                lastResponse = `You successfully crafted: ${itemToCraft}.`;
                return true;
            } else {
                lastResponse = `You need: ${recipe.join(', ')} to craft this.`;
                return true;
            }
        }
    }
    return false;
}

function handlePuzzleInput(input) {
    const currentState = getCurrentState();
    if (currentState?.puzzle) {
        const puzzle = currentState.puzzle;
        const answer = typeof puzzle.answer === 'function' ? puzzle.answer() : puzzle.answer;

        if (input === answer.toString().toLowerCase()) {
            lastResponse = puzzle.successResponse;
            if (puzzle.onSuccess) puzzle.onSuccess();
            navigateToState(puzzle.nextState);
            return true;
        } else {
            lastResponse = puzzle.failResponse || "Incorrect answer.";
            if (puzzle.onFail) puzzle.onFail();
            return true;
        }
    }
    return false;
}

function updateStats() {
    paradoxScoreDisplay.textContent = `Paradox: ${paradoxScore}`;
    suspicionDisplay.textContent = `Suspicion: ${suspicion}%`;

    const statsExtra = document.getElementById('stats-extra');
    statsExtra.innerHTML = '';
    if (suspicion >= 50) {
        statsExtra.textContent = `WARNING: ANOMALY TRACKED IN ${antagonistLocation.split('.')[0].toUpperCase()}`;
    }

    const gameContainer = document.getElementById('game-container');
    if (paradoxScore >= 50) {
        gameContainer.classList.add('paradox-glitch');
    } else {
        gameContainer.classList.remove('paradox-glitch');
    }

    updateInventory();
    updateJournal();
    updateMemory();
    checkGameOver();
}

function updateInventory() {
    inventoryDisplay.innerHTML = '';
    inventory.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        inventoryDisplay.appendChild(li);
    });
}

function updateJournal() {
    journalDisplay.innerHTML = '';
    journal.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        journalDisplay.appendChild(li);
    });
}

function updateMemory() {
    memoryDisplay.innerHTML = '';
    memory.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        memoryDisplay.appendChild(li);
    });
}

function checkGameOver() {
    if (paradoxScore >= 100) {
        navigateToState('core.paradox_ending');
    } else if (suspicion >= 100) {
        if (!gameState.includes('antagonist_encounter') && !gameState.includes('ending')) {
            navigateToState('future.antagonist_encounter');
        }
    }
}

function triggerParadoxEvent() {
    if (paradoxScore > 20 && Math.random() < (paradoxScore / 200)) {
        const events = [
            "\n[PARADOX] You see a ghostly double of yourself performing your last action.",
            "\n[PARADOX] The colors of the world shift violently for a split second.",
            "\n[PARADOX] You hear a voice whispering words you haven't spoken yet.",
            "\n[PARADOX] A small object in your hand momentarily turns into a handful of sand."
        ];
        const event = events[Math.floor(Math.random() * events.length)];
        lastResponse = (lastResponse || "") + event;
    }
}

function moveAntagonist() {
    const locations = ['dino.intro', 'past.tavern', 'past.monastery', 'future.cyber_market', 'future.tech_lab'];
    antagonistLocation = locations[Math.floor(Math.random() * locations.length)];
}

window.pendingDestination = null;

function navigateToState(statePath) {
    const [period, state] = statePath.split('.');
    if (gameData[period] && gameData[period][state]) {
        const oldPeriod = gameState.split('.')[0];

        // Inter-era travel stabilization
        if (period !== 'core' && oldPeriod !== 'core' && period !== oldPeriod && statePath !== 'core.vortex') {
            lastResponse = `The jump to the ${period} era is unstable. Stabilization required.`;
            window.pendingDestination = statePath;
            navigateToState('core.vortex');
            return;
        }

        if (statePath === 'core.vortex' && !window.pendingDestination) {
            // Should not happen, but safety
            window.pendingDestination = 'core.start';
        }

        gameState = statePath === 'core.vortex' ? 'core.vortex' : statePath;
        currentDialogue = null;
        isNavigating = true;

        const gameContainer = document.getElementById('game-container');
        gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
        if (period === 'dino') gameContainer.classList.add('dino-theme');
        else if (period === 'past') gameContainer.classList.add('past-theme');
        else if (period === 'future') gameContainer.classList.add('future-theme');

        const newState = gameData[period][state];
        if (newState.onEnter) {
            newState.onEnter();
        }

        // Guard against recursive navigation in onEnter
        if (gameState !== statePath) return;

        if (newState.dialogue && !newState.options) {
            currentDialogue = newState.dialogue.start;
        }

        if (period === 'future' && state !== 'intro' && !state.includes('fail')) {
            suspicion = Math.min(100, suspicion + 5);
        }

        if (!state.includes('fail') && !state.includes('end')) {
            moveAntagonist();
            triggerParadoxEvent();
        }

        updateStats();
        updateStory();
    } else {
        console.error(`State not found: ${statePath}`);
    }
}

function getCurrentState() {
    const [period, state] = gameState.split('.');
    return gameData[period]?.[state] || null;
}

function resetGame() {
    location.reload();
}

const commands = {
    'activate cores': () => {
        const hasAllCores = hasItem('Temporal Core (Dino)') && hasItem('Temporal Core (Past)') && hasItem('Temporal Core (Future)');
        const knowsMotive = journal.some(j => j.toLowerCase().includes('thorne') && j.toLowerCase().includes('daughter'));

        if (hasAllCores && knowsMotive) {
            navigateToState('core.rift_1');
        } else {
            lastResponse = "The cores remain dormant. You need all three, and a deep understanding of the traveler's heart to activate them.";
        }
    },
    'use temporal dust': () => {
        if (removeItem('temporal dust')) {
            paradoxScore = Math.max(0, paradoxScore - 30);
            lastResponse = "You sprinkle the shimmering dust. The air settles, and reality feels slightly more stable.";
        }
    },
    'use stabilizer': () => {
        if (hasItem('temporal stabilizer')) {
            paradoxScore = 0;
            removeItem('temporal stabilizer');
            inventory.push('Stabilizer Used');
            lastResponse = "You activate the Temporal Stabilizer. The timeline ripples around you and locks into place.";
        }
    },
    'use decoy': () => {
        if (removeItem('Stealth Decoy')) {
            suspicion = Math.max(0, suspicion - 40);
            lastResponse = "You deploy the decoy. The security drones are momentarily distracted, and your suspicion level drops.";
        }
    },
    'listen': () => {
        if (gameState.startsWith('dino.tall_grass')) {
            lastResponse = "You hear rustling to the left. It sounds like something big.";
        } else {
            lastResponse = "You hear the natural sounds of the era.";
        }
    },
    'use key': () => {
        if ((gameState === 'core.start' || gameState === 'future.leave' || gameState === 'core.sphere') && hasItem('temporal key')) {
            const hasAllCores = hasItem('Temporal Core (Dino)') && hasItem('Temporal Core (Past)') && hasItem('Temporal Core (Future)');
            const knowsMotive = journal.some(j => j.toLowerCase().includes('thorne') && j.toLowerCase().includes('daughter'));

            if (hasAllCores && knowsMotive) {
                navigateToState('core.rift_1');
            } else if (hasItem('Stabilizer Used') && hasItem("Elara's Locket")) {
                navigateToState('core.master_of_time_ending');
            } else if (hasItem('temporal dust') && paradoxScore <= 50) {
                navigateToState('core.true_ending');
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

    let handled = handleCommand(input);
    if (!handled) handled = handleDialoguePuzzle(input);
    if (!handled) handled = handleOption(input);
    if (!handled) handled = handleCrafting(input);
    if (!handled) handled = handlePuzzleInput(input);

    if (!handled) {
        handleInvalidInput();
    } else {
        const logEntry = document.createElement('div');
        logEntry.textContent = `> ${input}`;
        chronicleLog.prepend(logEntry);

        userInput.value = '';
        updateStats();
        if (!isNavigating) updateStory();
        isNavigating = false;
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
    if (event.key === 'Enter') processInput();
});

navigateToState('core.start');
