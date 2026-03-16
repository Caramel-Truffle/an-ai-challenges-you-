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
let noiseLevel = 0;
let syncLevel = 0;
let pendingDestination = null;
let antagonistLocation = 'past.monastery';
let rumorsCollected = [];
let isNavigating = false;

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

function navigateToState(statePath) {
    const [period, state] = statePath.split('.');
    if (gameData[period] && gameData[period][state]) {
        const prevState = gameState;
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
        if (newState.onEnter) {
            newState.onEnter();
        }

        // State-change guard
        if (gameState !== statePath) return;

        if (newState.dialogue && !newState.options) {
            currentDialogue = newState.dialogue.start;
        }

        // Dino era noise reset
        if (statePath === 'dino.tall_grass' && !prevState.startsWith('dino.tall_grass')) {
            noiseLevel = 0;
        }

        // Future era specific logic: moving adds a bit of suspicion
        if (period === 'future' && state !== 'intro' && !state.includes('fail')) {
            suspicion = Math.min(100, suspicion + 5);
        }

        if (!state.includes('fail') && state !== 'intro' && state !== 'start') {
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
            "The ground beneath you ripples like water for a split second.",
            "You hear a voice from your own future whispering a warning.",
            "The colors of the world suddenly invert, then snap back.",
            "A small object from another era appears and then vanishes."
        ];
        const event = events[Math.floor(Math.random() * events.length)];
        lastResponse = (lastResponse ? lastResponse + " " : "") + `[PARADOX EVENT] ${event}`;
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

function updateParadoxScore() {
    paradoxScoreDisplay.textContent = `Paradox Score: ${paradoxScore}`;
    const gameContainer = document.getElementById('game-container');
    if (paradoxScore >= 50) {
        gameContainer.classList.add('paradox-glitch');
    } else {
        gameContainer.classList.remove('paradox-glitch');
    }
    checkGameOver();
}

function updateSuspicion() {
    suspicionDisplay.textContent = `Suspicion: ${suspicion}%`;
    checkGameOver();
}

function updateStats() {
    updateParadoxScore();
    updateSuspicion();

    const statsExtra = document.getElementById('stats-extra');
    if (!statsExtra) return;

    let extraText = '';
    if (gameState.startsWith('dino.tall_grass')) {
        extraText = `Noise Level: ${noiseLevel}/3`;
    } else if (gameState.startsWith('core.vortex')) {
        extraText = `Sync Level: ${syncLevel}%`;
    }

    if (suspicion > 50) {
        extraText += (extraText ? ' | ' : '') + `Warning: Antagonist detected in ${antagonistLocation}`;
    }

    statsExtra.textContent = extraText;
}

function updateInventory() {
    const inventoryDisplay = document.getElementById('inventory-display');
    if (!inventoryDisplay) return;
    inventoryDisplay.innerHTML = '';
    if (inventory.length > 0) {
        const list = document.createElement('ul');
        inventory.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            list.appendChild(li);
        });
        inventoryDisplay.appendChild(list);
    }
}

function checkGameOver() {
    if (paradoxScore >= 100) {
        navigateToState('core.paradox_ending');
    } else if (suspicion >= 100) {
        // Find if we are already in an encounter or ending to avoid loop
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

const commands = {
    'use temporal dust': () => {
        if (inventory.includes('temporal dust')) {
            paradoxScore = Math.max(0, paradoxScore - 30);
            inventory = inventory.filter(item => item !== 'temporal dust');
        }
    },
    'use stabilizer': () => {
        if (inventory.includes('temporal stabilizer')) {
            paradoxScore = 0;
            inventory = inventory.filter(item => item !== 'temporal stabilizer');
            inventory.push('stabilizer used');
        }
    },
    'use decoy': () => {
        if (inventory.includes('Stealth Decoy')) {
            suspicion = Math.max(0, suspicion - 40);
            inventory = inventory.filter(item => item !== 'Stealth Decoy');
            lastResponse = "You deploy the decoy. The security drones are momentarily distracted, and your suspicion level drops.";
        }
    },
    'listen': () => {
        if (gameState.startsWith('dino.tall_grass') || gameState === 'dino.predator_nearby') {
            if (gameState === 'dino.predator_nearby') {
                lastResponse = "You hear heavy breathing and clicking sounds directly ahead. DON'T GO FORWARD.";
            } else if (gameState === 'dino.tall_grass') {
                lastResponse = "You hear rustling to the left. It sounds like something big.";
            } else {
                lastResponse = "You hear the wind whistling through the grass and a faint metallic clinking to the right.";
            }
        } else {
            lastResponse = "You hear the natural sounds of the era.";
        }
    },
    'use key': () => {
        if ((gameState === 'core.start' || gameState === 'future.leave' || gameState === 'core.sphere') && inventory.includes('temporal key')) {
            const hasAllCores = inventory.includes('Temporal Core (Dino)') && inventory.includes('Temporal Core (Past)') && inventory.includes('Temporal Core (Future)');
            const knowsMotive = journal.includes('The antagonist is the lead scientist. They are trying to save their daughter.') ||
                               journal.some(j => j.includes('Dr. Aris Thorne') && j.includes('Elara'));

            if (hasAllCores && knowsMotive) {
                navigateToState('core.rift_1');
            } else if (inventory.includes('stabilizer used') && inventory.includes("Elara's Locket")) {
                navigateToState('core.master_of_time_ending');
            } else if (inventory.includes('temporal dust') && paradoxScore <= 50) {
                navigateToState('core.true_ending');
            } else {
                navigateToState('core.end');
            }
        }
    }
};

const craftingRecipes = {
    'temporal stabilizer': ['ancient cpu', 'stabilizing agent', 'Prehistoric Sap'],
    'stabilizing agent': ['Pulsating Crystal', 'temporal dust']
};

function handleCrafting(input) {
    if (input.startsWith('craft ')) {
        const itemToCraft = input.replace('craft ', '').trim();
        const recipe = craftingRecipes[itemToCraft];

        if (recipe) {
            const hasIngredients = recipe.every(ing => hasItem(ing));
            if (hasIngredients) {
                recipe.forEach(ing => removeItem(ing));
                inventory.push(itemToCraft);
                lastResponse = `You successfully crafted: ${itemToCraft}.`;
                return true;
            } else {
                lastResponse = `You are missing ingredients for ${itemToCraft}. You need: ${recipe.join(', ')}.`;
                return true;
            }
        } else {
            lastResponse = `No recipe found for ${itemToCraft}.`;
            return true;
        }
    }
    return false;
}

function handlePuzzleInput(input) {
    const currentState = getCurrentState();
    if (currentState && currentState.puzzle) {
        const puzzle = currentState.puzzle;
        const answer = puzzle.answer.toString().toLowerCase();
        if (input === answer) {
            lastResponse = puzzle.successResponse;
            if (puzzle.onSuccess) puzzle.onSuccess();
            navigateToState(puzzle.nextState);
            return true;
        } else {
            lastResponse = puzzle.failResponse || "That doesn't seem to be the correct answer.";
            if (puzzle.onFail) puzzle.onFail();
            return true;
        }
    }
    return false;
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
        // Case-insensitive lookup
        const optionKey = Object.keys(options).find(key => key.toLowerCase() === input);
        if (optionKey) {
            let choice = options[optionKey];
            if (choice === 'start' || choice === 'core.start') {
                resetGame();
                return true;
            }

            if (typeof choice === 'function') {
                choice = choice();
            }

            if (typeof choice === 'string') {
                navigateToState(choice);
                return true;
            } else if (choice && typeof choice === 'object') {
                if (choice.onChoose) choice.onChoose();
                if (choice.response) lastResponse = choice.response;
                if (choice.nextState) {
                    let next = choice.nextState;
                    if (typeof next === 'function') next = next();
                    navigateToState(next);
                }
                return true;
            }
        }
    }
    return false;
}

function handleDialoguePuzzle(input) {
    const activeDialogue = currentDialogue || (getCurrentState() && getCurrentState().dialogue);
    if (!activeDialogue) return false;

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
        if (typeof choice === 'function') {
            choice = choice();
        }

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
        if (choice.onChoose) choice.onChoose();
        if (choice.onEnter) choice.onEnter();

        if (choice.nextState) {
            let next = choice.nextState;
            if (typeof next === 'function') next = next();

            if (typeof next === 'string') {
                if (next.includes('.')) {
                    navigateToState(next);
                } else if (getCurrentState().dialogue[next]) {
                    currentDialogue = getCurrentState().dialogue[next];
                }
            }
        } else if (choice.options) {
            currentDialogue = choice;
        } else {
            currentDialogue = null; // End of dialogue
        }
        return true;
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
        // Log to chronicle
        const log = document.getElementById('chronicle-log');
        if (log) {
            const entry = document.createElement('div');
            entry.className = 'log-entry';
            const cmd = document.createElement('span');
            cmd.className = 'log-command';
            cmd.textContent = `> ${input}`;
            entry.appendChild(cmd);

            if (lastResponse) {
                const resp = document.createElement('div');
                resp.className = 'log-response';
                resp.textContent = lastResponse;
                entry.appendChild(resp);
            }
            log.prepend(entry);
        }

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
