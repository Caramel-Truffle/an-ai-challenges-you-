const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const statsExtra = document.getElementById('stats-extra');
const memoryDisplay = document.getElementById('memory');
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

// New state variables
let noiseLevel = 0;
let reputation = 0;
let syncLevel = 0;
let antagonistLocation = 'unknown';
let calibrated = false;
let pendingDestination = null;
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

function updateStats() {
    paradoxScoreDisplay.textContent = `Paradox Score: ${paradoxScore}`;
    suspicionDisplay.textContent = `Suspicion: ${suspicion}%`;

    let extraText = "";
    if (gameState.startsWith('dino')) {
        extraText = `Noise Level: ${noiseLevel}/3`;
    } else if (gameState.startsWith('core.vortex')) {
        extraText = `Sync Level: ${syncLevel}%`;
    } else if (suspicion > 50) {
        extraText = `ANTAGONIST NEARBY: ${antagonistLocation}`;
    }
    statsExtra.textContent = extraText;

    const gameContainer = document.getElementById('game-container');
    if (paradoxScore >= 50) {
        gameContainer.classList.add('paradox-glitch');
    } else {
        gameContainer.classList.remove('paradox-glitch');
    }
    checkGameOver();
}

function updateInventory() {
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

function updateJournal() {
    journalDisplay.innerHTML = '';
    if (journal.length > 0) {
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
    if (memory.length > 0) {
        const list = document.createElement('ul');
        memory.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            list.appendChild(li);
        });
        memoryDisplay.appendChild(list);
    }
}

function updateChronicle(action, response) {
    const entry = document.createElement('div');
    entry.style.marginBottom = '5px';
    const actionSpan = document.createElement('span');
    actionSpan.style.color = '#00ffcc';
    actionSpan.textContent = `> ${action}`;
    entry.appendChild(actionSpan);

    if (response) {
        const respSpan = document.createElement('div');
        respSpan.style.paddingLeft = '10px';
        respSpan.textContent = response;
        entry.appendChild(respSpan);
    }

    chronicleLog.prepend(entry);
}

const craftingRecipes = {
    'stabilizing agent': ['Pulsating Crystal', 'temporal dust'],
    'temporal stabilizer': ['ancient cpu', 'stabilizing agent', 'Prehistoric Sap']
};

function handleCrafting(input) {
    if (!input.startsWith('craft ')) return false;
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
            lastResponse = `Missing ingredients for ${itemToCraft}. Need: ${recipe.join(', ')}.`;
            return true;
        }
    }
    return false;
}

function handlePuzzleInput(input) {
    const currentState = getCurrentState();
    if (currentState && currentState.puzzle) {
        if (input === currentState.puzzle.answer.toString().toLowerCase()) {
            lastResponse = currentState.puzzle.successResponse;
            if (currentState.puzzle.nextState) {
                navigateToState(currentState.puzzle.nextState);
            }
            return true;
        } else {
            lastResponse = "Incorrect. The system remains locked.";
            return true;
        }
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
    if (paradoxScore > 20) {
        const chance = paradoxScore / 200;
        if (Math.random() < chance) {
            const events = [
                "The air shimmers with chronal instability.",
                "You hear a faint echo of your own voice from a moment ago.",
                "The colors of the world bleed together for a heartbeat.",
                "A shadow moves independently of its source."
            ];
            const event = events[Math.floor(Math.random() * events.length)];
            lastResponse = (lastResponse ? lastResponse + " " : "") + `PARADOX EVENT: ${event}`;
            paradoxScore += 5;
        }
    }
}

function navigateToState(statePath) {
    const [period, state] = statePath.split('.');
    if (gameData[period] && gameData[period][state]) {
        // Handle inter-period travel via vortex
        const currentPeriod = gameState.split('.')[0];
        if (currentPeriod !== period && currentPeriod !== 'core' && period !== 'core') {
            pendingDestination = statePath;
            gameState = 'core.vortex';
            syncLevel = 0;
            updateStory();
            return;
        }

        gameState = statePath;
        currentDialogue = null;
        isNavigating = true;

        // Apply theme
        const gameContainer = document.getElementById('game-container');
        gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
        if (period === 'dino') gameContainer.classList.add('dino-theme');
        else if (period === 'past') gameContainer.classList.add('past-theme');
        else if (period === 'future') gameContainer.classList.add('future-theme');

        const newState = gameData[period][state];
        if (newState.onEnter) {
            newState.onEnter();
        }

        // Check if onEnter triggered another navigation
        if (gameState !== statePath) return;

        if (newState.dialogue && !newState.options) {
            currentDialogue = newState.dialogue.start;
        }

        // Prehistoric stealth logic
        if (statePath === 'dino.tall_grass' && !gameState.startsWith('dino.tall_grass')) {
            noiseLevel = 0;
        }

        // Future era suspicion
        if (period === 'future' && state !== 'intro' && !state.includes('fail')) {
            suspicion = Math.min(100, suspicion + 5);
        }

        if (!state.includes('fail') && state !== 'start' && !state.includes('ending')) {
            moveAntagonist();
            triggerParadoxEvent();
        }

        updateStats();
        updateInventory();
        updateJournal();
        updateMemory();
        updateStory();
    } else {
        console.error(`State not found: ${statePath}`);
    }
}

function getCurrentState() {
    const [period, state] = gameState.split('.');
    return gameData[period][state];
}

const commands = {
    'use temporal dust': () => {
        if (hasItem('temporal dust')) {
            paradoxScore = Math.max(0, paradoxScore - 30);
            removeItem('temporal dust');
            lastResponse = "You sprinkle the shimmering dust. Reality seems to stabilize around you.";
        }
    },
    'use stabilizer': () => {
        if (hasItem('temporal stabilizer')) {
            paradoxScore = 0;
            removeItem('temporal stabilizer');
            inventory.push('stabilizer used');
            lastResponse = "The stabilizer hums, anchoring you firmly in the present moment.";
        }
    },
    'use decoy': () => {
        if (hasItem('Stealth Decoy')) {
            suspicion = Math.max(0, suspicion - 40);
            removeItem('Stealth Decoy');
            lastResponse = "You deploy the decoy. Security drones are momentarily distracted.";
        }
    },
    'listen': () => {
        if (gameState.startsWith('dino.tall_grass')) {
            lastResponse = "You hold your breath. Rustling comes from the left, but the right seems quiet.";
        } else {
            lastResponse = "You hear the ambient sounds of the era.";
        }
    },
    'activate cores': () => {
        const currentState = getCurrentState();
        if (currentState.options && currentState.options['activate cores']) return; // Let state-specific option handle it if it exists

        if (hasItem('Temporal Core (Dino)') && hasItem('Temporal Core (Past)') && hasItem('Temporal Core (Future)')) {
            navigateToState('core.rift_1');
        } else {
            lastResponse = "You don't have all three cores yet.";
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
    if (currentState.options) {
        const optionKey = Object.keys(currentState.options).find(k => k.toLowerCase() === input);
        if (optionKey) {
            const choice = currentState.options[optionKey];
            if (typeof choice === 'function') {
                const next = choice();
                if (typeof next === 'string') navigateToState(next);
            } else {
                navigateToState(choice);
            }
            return true;
        }
    }
    return false;
}

function handleDialoguePuzzle(input) {
    const activeDialogue = currentDialogue || (getCurrentState().dialogue);
    if (!activeDialogue) return false;

    const source = currentDialogue || activeDialogue;
    let choice = null;

    if (source.options) {
        const key = Object.keys(source.options).find(k => k.toLowerCase() === input);
        if (key) choice = source.options[key];
    } else {
        const key = Object.keys(source).find(k => k.toLowerCase() === input);
        if (key) choice = source[key];
    }

    if (!choice && input === 'continue' && source.nextState) {
        choice = source.nextState;
    }

    if (choice) {
        if (typeof choice === 'string') {
            if (choice.includes('.')) navigateToState(choice);
            else currentDialogue = getCurrentState().dialogue[choice];
            return true;
        }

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
        return true;
    }
    return false;
}

function processInput() {
    const input = userInput.value.toLowerCase().trim();
    if (!input) return;

    isNavigating = false;
    let handled = handleOption(input);
    if (!handled) handled = handleCommand(input);
    if (!handled) handled = handleDialoguePuzzle(input);
    if (!handled) handled = handleCrafting(input);
    if (!handled) handled = handlePuzzleInput(input);

    if (handled) {
        updateChronicle(input, lastResponse);
        userInput.value = '';
        if (!isNavigating) {
            updateStats();
            updateInventory();
            updateJournal();
            updateMemory();
            updateStory();
        }
    } else {
        const p = document.createElement('p');
        p.style.color = '#ff4d4d';
        p.textContent = 'Invalid command.';
        story.appendChild(p);
    }
}

function updateStory() {
    story.innerHTML = '';
    if (lastResponse) {
        const p = document.createElement('p');
        p.style.color = '#00ffcc';
        p.textContent = lastResponse;
        story.appendChild(p);
        lastResponse = null;
    }

    const currentState = getCurrentState();
    const p = document.createElement('p');
    let options;

    if (currentDialogue) {
        p.textContent = currentDialogue.text;
        options = currentDialogue.options || (currentDialogue.nextState ? {'continue': currentDialogue.nextState} : null);
    } else {
        p.textContent = currentState.text;
        options = currentState.options;
    }
    story.appendChild(p);

    if (options) {
        const list = document.createElement('ul');
        for (const opt in options) {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = '#';
            a.textContent = opt;
            a.onclick = (e) => {
                e.preventDefault();
                userInput.value = opt;
                processInput();
            };
            li.appendChild(a);
            list.appendChild(li);
        }
        story.appendChild(list);
    }
}

function checkGameOver() {
    if (paradoxScore >= 100) navigateToState('core.paradox_ending');
    else if (suspicion >= 100) navigateToState('future.antagonist_encounter');
}

submitButton.onclick = processInput;
userInput.onkeydown = (e) => { if (e.key === 'Enter') processInput(); };

function resetGame() { location.reload(); }

navigateToState('core.start');
