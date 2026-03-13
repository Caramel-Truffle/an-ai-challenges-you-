const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const statsExtraDisplay = document.getElementById('stats-extra');
const memoryDisplay = document.getElementById('memory');
const journalDisplay = document.getElementById('journal-display');
const inventoryDisplay = document.getElementById('inventory-display');
const chronicleLog = document.getElementById('chronicle-log');

let gameState = 'core.start';
let inventory = [];
let paradoxScore = 0;
let suspicion = 0;
let reputation = 0;
let noiseLevel = 0;
let syncLevel = 0;
let pendingDestination = null;
let rumorsCollected = [];
let chronicle = [];
let memory = [];
let journal = [];
let lastResponse = null;
let currentDialogue = null;
let isNavigating = false;

function navigateToState(statePath) {
    const [period, state] = statePath.split('.');

    // Vortex logic: moving between eras (dino/past/future) triggers vortex
    const currentPeriod = gameState.split('.')[0];
    if (currentPeriod !== 'core' && period !== 'core' && currentPeriod !== period && statePath !== 'core.vortex') {
        pendingDestination = statePath;
        syncLevel = 0;
        navigateToState('core.vortex');
        return;
    }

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

        // Dino stealth logic
        if (statePath === 'dino.tall_grass') {
            noiseLevel = 0;
        }

        if (newState.onEnter) {
            newState.onEnter();
        }

        // Guard against recursive navigation in onEnter
        if (gameState !== statePath) return;

        if (newState.dialogue && !newState.options) {
            currentDialogue = newState.dialogue.start;
        }

        // Future era specific logic
        if (period === 'future' && state !== 'intro' && !state.includes('fail')) {
            suspicion = Math.min(100, suspicion + 5);
        }

        if (!state.includes('ending') && !state.includes('fail')) {
            triggerParadoxEvent();
        }

        updateStats();
        updateInventory();
        updateStory();
    } else {
        console.error(`State not found: ${statePath}`);
    }
}

function triggerParadoxEvent() {
    if (paradoxScore > 20 && Math.random() < 0.3) {
        const events = [
            "A ghost of yourself from a different timeline flickers into existence for a second.",
            "The colors of the world suddenly shift into negative for a heartbeat.",
            "You hear a voice whispering your name from a place that doesn't exist.",
            "The ground beneath you feels like liquid for a moment.",
            "A strange, mechanical humming fills the air, then abruptly stops."
        ];
        const event = events[Math.floor(Math.random() * events.length)];
        lastResponse = (lastResponse ? lastResponse + " " : "") + "[PARADOX EVENT] " + event;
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

    let extra = '';
    if (gameState.startsWith('dino.tall_grass')) {
        extra = `Noise Level: ${noiseLevel}/3`;
    } else if (gameState === 'core.vortex') {
        extra = `Sync Level: ${syncLevel}%`;
    } else if (gameState.startsWith('past')) {
        extra = `Reputation: ${reputation}`;
    }
    statsExtraDisplay.textContent = extra;

    const gameContainer = document.getElementById('game-container');
    if (paradoxScore >= 50) {
        gameContainer.classList.add('paradox-glitch');
    } else {
        gameContainer.classList.remove('paradox-glitch');
    }
    checkGameOver();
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

function updateInventory() {
    inventoryDisplay.innerHTML = '';
    if (inventory.length > 0) {
        const invList = document.createElement('ul');
        inventory.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            invList.appendChild(li);
        });
        inventoryDisplay.appendChild(invList);
    }
}

function updateJournal() {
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

function updateMemory() {
    memoryDisplay.innerHTML = '';
    if (memory.length > 0) {
        const memoryList = document.createElement('ul');
        memory.forEach(item => {
            const memoryItem = document.createElement('li');
            memoryItem.textContent = item;
            memoryList.appendChild(memoryItem);
        });
        memoryDisplay.appendChild(memoryList);
    }
}

function updateChronicle() {
    chronicleLog.innerHTML = '';
    const lastThree = chronicle.slice(-3).reverse();
    lastThree.forEach(entry => {
        const p = document.createElement('p');
        p.textContent = `> ${entry}`;
        chronicleLog.appendChild(p);
    });
}

const commands = {
    'use temporal dust': () => {
        if (hasItem('temporal dust')) {
            paradoxScore = Math.max(0, paradoxScore - 30);
            removeItem('temporal dust');
            lastResponse = "You sprinkle the temporal dust. The fabric of reality seems to knit itself back together.";
        } else {
            lastResponse = "You don't have any temporal dust.";
        }
    },
    'use stabilizer': () => {
        if (hasItem('temporal stabilizer')) {
            paradoxScore = 0;
            removeItem('temporal stabilizer');
            inventory.push('stabilizer used');
            lastResponse = "The stabilizer hums, anchoring you firmly in the current moment. The paradoxes vanish.";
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
            if (noiseLevel >= 2) {
                lastResponse = "You hear heavy breathing and clicking sounds directly ahead. DON'T GO FORWARD.";
            } else {
                lastResponse = "You hear the wind whistling through the grass and distant roars.";
            }
        } else {
            lastResponse = "You hear the natural sounds of the era.";
        }
    }
};

function hasItem(itemName) {
    return inventory.some(i => i.toLowerCase() === itemName.toLowerCase());
}

function removeItem(itemName) {
    const index = inventory.findIndex(i => i.toLowerCase() === itemName.toLowerCase());
    if (index !== -1) {
        inventory.splice(index, 1);
    }
}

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
    if (!activeDialogue) return false;

    const dialogueSource = currentDialogue ? currentDialogue : activeDialogue;
    let choice = null;

    if (dialogueSource.options) {
        const optionKey = Object.keys(dialogueSource.options).find(key => key.toLowerCase() === input);
        if (optionKey) choice = dialogueSource.options[optionKey];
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
    return false;
}

const craftingRecipes = {
    'temporal stabilizer': ['ancient cpu', 'stabilizing agent', 'Prehistoric Sap']
};

function handleCrafting(input) {
    if (input.startsWith('craft ')) {
        const target = input.replace('craft ', '').trim();
        const recipe = craftingRecipes[target];
        if (recipe) {
            const hasAll = recipe.every(ing => hasItem(ing));
            if (hasAll) {
                recipe.forEach(ing => removeItem(ing));
                inventory.push(target);
                lastResponse = `Successfully crafted: ${target}!`;
                return true;
            } else {
                lastResponse = `Missing components for ${target}. Need: ${recipe.join(', ')}.`;
                return true;
            }
        }
    }
    return false;
}

function handlePuzzleInput(input) {
    const currentState = getCurrentState();
    if (currentState && currentState.puzzle) {
        if (currentState.puzzle.answer.toLowerCase() === input) {
            lastResponse = currentState.puzzle.successResponse;
            if (currentState.puzzle.onSuccess) currentState.puzzle.onSuccess();
            navigateToState(currentState.puzzle.nextState);
            return true;
        } else {
            lastResponse = "That doesn't seem right.";
            return true;
        }
    }
    return false;
}

function processInput() {
    const input = userInput.value.toLowerCase().trim();
    if (!input) return;

    isNavigating = false;
    const previousResponse = lastResponse;

    let handled = handleCommand(input);
    if (!handled) handled = handleDialoguePuzzle(input);
    if (!handled) handled = handleOption(input);
    if (!handled) handled = handleCrafting(input);
    if (!handled) handled = handlePuzzleInput(input);

    if (!handled) {
        const p = document.createElement('p');
        p.className = 'error-message';
        p.style.color = '#ff4d4d';
        p.textContent = 'Invalid command. Try again.';
        story.appendChild(p);
    } else {
        chronicle.push(input + (lastResponse ? " -> " + lastResponse : ""));
        userInput.value = '';
        updateStats();
        updateMemory();
        updateJournal();
        updateInventory();
        updateChronicle();
        if (!isNavigating) updateStory();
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
