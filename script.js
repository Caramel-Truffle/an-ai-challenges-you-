const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const memoryListDisplay = document.getElementById('memory-list');
const journalDisplay = document.getElementById('journal-display');
const inventoryListDisplay = document.getElementById('inventory-list');
const chronicleLogDisplay = document.getElementById('chronicle-log');
const statsExtraDisplay = document.getElementById('stats-extra');

let gameState = 'core.start';
let inventory = [];
let paradoxScore = 0;
let suspicion = 0;
let memory = [];
let journal = [];
let lastResponse = null;
let currentDialogue = null;
let antagonistLocation = 'past.monastery';
let noiseLevel = 0;
let syncLevel = 0;
let pendingDestination = null;
let isNavigating = false;

const craftingRecipes = {
    'stabilizing agent': ['pulsating crystal', 'temporal dust'],
    'temporal stabilizer': ['ancient cpu', 'stabilizing agent', 'prehistoric sap']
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

function handleCrafting(input) {
    if (!input.startsWith('craft ')) return false;
    const targetItem = input.replace('craft ', '').trim();
    const recipe = craftingRecipes[targetItem];

    if (!recipe) {
        lastResponse = `No recipe known for ${targetItem}.`;
        return true;
    }

    const hasAllIngredients = recipe.every(ingredient => hasItem(ingredient));
    if (hasAllIngredients) {
        recipe.forEach(ingredient => removeItem(ingredient));
        inventory.push(targetItem.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '));
        lastResponse = `SUCCESS: Fabricated ${targetItem.toUpperCase()}.`;
        logToChronicle(input, `Crafted ${targetItem}`);
    } else {
        lastResponse = `INSUFFICIENT MATERIALS. Requires: ${recipe.join(', ')}.`;
    }
    return true;
}

function navigateToState(statePath) {
    const [period, state] = statePath.split('.');
    const [oldPeriod] = gameState.split('.');

    if (gameData[period] && gameData[period][state]) {
        // Era travel logic
        if (oldPeriod !== period && oldPeriod !== 'core' && period !== 'core') {
            pendingDestination = statePath;
            syncLevel = 0;
            navigateToState('core.vortex');
            return;
        }

        if (gameState !== statePath) {
            isNavigating = true;
        }

        // Noise level management
        if (statePath === 'dino.tall_grass' && !gameState.startsWith('dino.tall_grass')) {
            noiseLevel = 0;
        }

        gameState = statePath;
        currentDialogue = null;

        // Apply theme based on period
        const gameContainer = document.getElementById('game-container');
        gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
        if (period === 'dino') gameContainer.classList.add('dino-theme');
        else if (period === 'past') gameContainer.classList.add('past-theme');
        else if (period === 'future') gameContainer.classList.add('future-theme');

        const newState = gameData[period][state];

        // Custom onEnter
        if (newState.onEnter) {
            newState.onEnter();
            if (gameState !== statePath) return; // Guard against recursive navigation
        }

        if (newState.dialogue && !newState.options) {
            currentDialogue = newState.dialogue.start;
        }

        // Future era specific logic: moving adds suspicion
        if (period === 'future' && state !== 'intro' && !state.includes('fail')) {
            suspicion = Math.min(100, suspicion + 5);
        }

        moveAntagonist();
        triggerParadoxEvent();

        updateStats();
        updateInventory();
        updateJournal();
        updateMemory();
        updateStory();
    } else {
        console.error(`State not found: ${statePath}`);
    }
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
    if (paradoxScore > 20 && Math.random() < (paradoxScore / 200)) {
        const events = [
            "The ground beneath you momentarily turns into liquid. You struggle to keep your balance.",
            "You hear your own voice whispering from a shadow that isn't yours.",
            "The sky flashes a color that shouldn't exist.",
            "A small object in your pocket suddenly becomes incredibly heavy, then light as air.",
            "For a split second, you see everyone around you as skeletons.",
            "A nearby tree suddenly flowers, withers, and turns to dust in seconds."
        ];
        const event = events[Math.floor(Math.random() * events.length)];
        lastResponse = (lastResponse ? lastResponse + " " : "") + "[PARADOX EVENT] " + event;
        paradoxScore += 2;
    }
}

function logToChronicle(action, result) {
    const p = document.createElement('p');
    p.textContent = `[${new Date().toLocaleTimeString()}] ${action} -> ${result}`;
    chronicleLogDisplay.prepend(p);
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

    let extra = "";
    if (gameState.startsWith('dino.tall_grass')) extra += `NOISE: ${noiseLevel}/3 `;
    if (gameState === 'core.vortex') extra += `STABILIZING: ${syncLevel}% `;
    if (suspicion > 50) extra += `WARNING: ANTAGONIST AT ${antagonistLocation.toUpperCase()} `;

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
    memoryListDisplay.innerHTML = '';
    memory.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        memoryListDisplay.appendChild(li);
    });
}

function updateInventory() {
    inventoryListDisplay.innerHTML = '';
    inventory.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        inventoryListDisplay.appendChild(li);
    });
}

const commands = {
    'use temporal dust': () => {
        if (hasItem('temporal dust')) {
            paradoxScore = Math.max(0, paradoxScore - 30);
            removeItem('temporal dust');
            return "Paradox stabilized.";
        }
        return "No temporal dust in inventory.";
    },
    'use stabilizer': () => {
        if (hasItem('temporal stabilizer')) {
            paradoxScore = 0;
            removeItem('temporal stabilizer');
            inventory.push('stabilizer used');
            return "Temporal field completely stabilized.";
        }
        return "No stabilizer found.";
    },
    'use decoy': () => {
        if (hasItem('Stealth Decoy')) {
            suspicion = Math.max(0, suspicion - 40);
            removeItem('Stealth Decoy');
            return "Decoy deployed. Drones distracted.";
        }
        return "No decoy available.";
    },
    'listen': () => {
        if (gameState.startsWith('dino.tall_grass') || gameState === 'dino.predator_nearby') {
            if (gameState === 'dino.predator_nearby') {
                return "Heavy breathing and clicking sounds directly ahead. DO NOT PROCEED.";
            } else if (gameState === 'dino.tall_grass') {
                return "Rustling to the left. Something large is moving.";
            } else {
                return "The wind whistles. Faint metallic clinking to the right.";
            }
        } else {
            return "Ambient sounds of the era fill your ears.";
        }
    },
    'use key': () => {
        if ((gameState === 'core.start' || gameState === 'future.leave' || gameState === 'core.sphere') && hasItem('temporal key')) {
            const hasAllCores = hasItem('Temporal Core (Dino)') && hasItem('Temporal Core (Past)') && hasItem('Temporal Core (Future)');
            const knowsMotive = journal.some(j => (j.includes('Dr. Aris Thorne') && j.includes('Elara')) || j.includes('save their daughter'));

            if (hasAllCores && knowsMotive) {
                navigateToState('core.rift_1');
                return "The key resonates with the cores. A rift opens.";
            } else if (hasItem('stabilizer used') && hasItem("Elara's Locket")) {
                navigateToState('core.master_of_time_ending');
                return "Reality bends to your will.";
            } else if (hasItem('temporal dust') && paradoxScore <= 50) {
                navigateToState('core.true_ending');
                return "You find a stable path home.";
            } else {
                navigateToState('core.end');
                return "You escape, leaving time to its own devices.";
            }
        }
        return "The key does nothing here.";
    }
};

function handleCommand(input) {
    if (commands[input]) {
        const result = commands[input]();
        lastResponse = result;
        logToChronicle(input, result);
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
                logToChronicle(input, `Navigated to ${nextState}`);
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
                    logToChronicle(input, `Transition to state ${choice}`);
                } else if (getCurrentState().dialogue[choice]) {
                    currentDialogue = getCurrentState().dialogue[choice];
                    logToChronicle(input, `Next dialogue: ${choice}`);
                }
                return true;
            }

            lastResponse = choice.response || choice.text;
            if (choice.onChoose) choice.onChoose();
            if (choice.onEnter) choice.onEnter();

            if (choice.nextState) {
                if (choice.nextState.includes('.')) {
                    navigateToState(choice.nextState);
                    logToChronicle(input, `Transition to ${choice.nextState}`);
                } else if (getCurrentState().dialogue[choice.nextState]) {
                    currentDialogue = getCurrentState().dialogue[choice.nextState];
                    logToChronicle(input, `Next dialogue: ${choice.nextState}`);
                }
            } else if (choice.options) {
                currentDialogue = choice;
                logToChronicle(input, "Updating dialogue choices");
            } else {
                currentDialogue = null;
                logToChronicle(input, "Dialogue ended");
            }
            return true;
        }
    }
    return false;
}

function handleInvalidInput() {
    const p = document.createElement('p');
    p.className = 'error-message';
    p.style.color = 'var(--danger-color)';
    p.textContent = '>> INPUT ERROR: COMMAND NOT RECOGNIZED';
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
    let handled = handleCommand(input);
    if (!handled) handled = handleDialoguePuzzle(input);
    if (!handled) handled = handleOption(input);
    if (!handled) handled = handleCrafting(input);

    if (!handled) {
        handleInvalidInput();
    } else {
        userInput.value = '';
        if (!isNavigating) {
            updateStats();
            updateMemory();
            updateJournal();
            updateInventory();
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
