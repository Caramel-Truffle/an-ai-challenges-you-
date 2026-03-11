const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const reputationDisplay = document.getElementById('reputation-level');
const memoryDisplay = document.getElementById('memory-container');
const journalDisplay = document.getElementById('journal-display');
const inventoryDisplay = document.getElementById('inventory-display');
const chronicleLog = document.getElementById('chronicle-log');
const statsExtra = document.getElementById('stats-extra');

let gameState = 'core.start';
let inventory = [];
let paradoxScore = 0;
let suspicion = 0;
let reputation = 0;
let memory = [];
let journal = [];
let lastResponse = '';
let currentDialogue = null;

// New state variables
let noiseLevel = 0;
let syncLevel = 0;
let rumorsCollected = [];
let antagonistLocation = 'future.tech_lab';
let isNavigating = false;
let calibrated = false;
let pendingDestination = null;

const craftingRecipes = {
    'stabilizing agent': ['pulsating crystal', 'temporal dust'],
    'temporal stabilizer': ['ancient cpu', 'stabilizing agent', 'prehistoric sap']
};

// --- Helpers ---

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
    if (paradoxScore > 20 && Math.random() < (paradoxScore / 200)) {
        const events = [
            "A ghostly echo of your own voice whispers a warning from the future.",
            "For a brief moment, the colors of the world invert, then snap back.",
            "You see a version of yourself walking into a different building in the distance.",
            "A small object from your inventory momentarily vanishes, then reappears.",
            "The ground beneath you ripples like water for a few seconds."
        ];
        const event = events[Math.floor(Math.random() * events.length)];
        lastResponse += (lastResponse ? "\n" : "") + "[PARADOX EVENT] " + event;
    }
}

function navigateToState(statePath) {
    const [period, state] = statePath.split('.');

    // Vortex logic: moving between eras (excluding to/from core)
    const currentPeriod = gameState.split('.')[0];
    if (currentPeriod !== 'core' && period !== 'core' && currentPeriod !== period) {
        pendingDestination = statePath;
        syncLevel = 0;
        navigateToState('core.vortex');
        return;
    }

    if (gameData[period] && gameData[period][state]) {
        gameState = statePath;
        currentDialogue = null;
        isNavigating = true;

        // Apply theme
        const gameContainer = document.getElementById('game-container');
        gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
        if (period === 'dino') gameContainer.classList.add('dino-theme');
        else if (period === 'past') gameContainer.classList.add('past-theme');
        else if (period === 'future') gameContainer.classList.add('future-theme');

        // Reset noise unless staying in tall grass
        if (statePath !== 'dino.tall_grass_move' && statePath !== 'dino.predator_nearby' && statePath !== 'dino.find_toy') {
             if (statePath === 'dino.tall_grass') {
                 noiseLevel = 0;
             }
        }

        const newState = gameData[period][state];
        if (newState.onEnter) {
            newState.onEnter();
        }

        // Check if onEnter triggered a NEW navigation
        if (gameState !== statePath) return;

        if (newState.dialogue && !newState.options) {
            currentDialogue = newState.dialogue.start;
        }

        // Global effects on navigation
        if (period !== 'core' && !state.includes('ending') && !state.includes('fail')) {
            moveAntagonist();
            triggerParadoxEvent();

            if (period === 'future' && state !== 'intro') {
                suspicion = Math.min(100, suspicion + 5);
            }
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
    return gameData[period] ? gameData[period][state] : null;
}

// --- UI Updates ---

function updateStats() {
    paradoxScoreDisplay.textContent = `Paradox Score: ${paradoxScore}`;
    suspicionDisplay.textContent = `Suspicion: ${suspicion}%`;
    reputationDisplay.textContent = `Reputation: ${reputation}`;

    const gameContainer = document.getElementById('game-container');
    if (paradoxScore >= 50) gameContainer.classList.add('paradox-glitch');
    else gameContainer.classList.remove('paradox-glitch');

    // Extra stats
    statsExtra.textContent = '';
    if (gameState.startsWith('dino.tall_grass')) {
        statsExtra.textContent = `Noise Level: ${noiseLevel}/3`;
    } else if (gameState === 'core.vortex') {
        statsExtra.textContent = `Sync Level: ${syncLevel}%`;
    } else if (suspicion > 50) {
        statsExtra.textContent = `WARNING: Dr. Thorne detected in ${antagonistLocation}`;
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
        const ul = document.createElement('ul');
        inventory.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            ul.appendChild(li);
        });
        inventoryDisplay.appendChild(ul);
    }
}

function updateJournal() {
    journalDisplay.innerHTML = '';
    if (journal.length > 0) {
        const ul = document.createElement('ul');
        journal.forEach(entry => {
            const li = document.createElement('li');
            li.textContent = entry;
            ul.appendChild(li);
        });
        journalDisplay.appendChild(ul);
    }
}

function updateMemory() {
    memoryDisplay.innerHTML = '';
    if (memory.length > 0) {
        const ul = document.createElement('ul');
        memory.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            ul.appendChild(li);
        });
        memoryDisplay.appendChild(ul);
    }
}

function logToChronicle(input, response) {
    const entry = document.createElement('div');
    entry.style.borderBottom = '1px solid rgba(0,255,204,0.1)';
    entry.style.padding = '2px 0';

    const cmd = document.createElement('span');
    cmd.style.color = 'var(--accent-color)';
    cmd.textContent = `> ${input}`;

    const resp = document.createElement('div');
    resp.style.opacity = '0.7';
    resp.textContent = response || '(Action completed)';

    entry.appendChild(cmd);
    entry.appendChild(resp);
    chronicleLog.prepend(entry);
}

// --- Input Handlers ---

function handleCommand(input) {
    const cmds = {
        'use temporal dust': () => {
            if (removeItem('temporal dust')) {
                paradoxScore = Math.max(0, paradoxScore - 30);
                lastResponse = "You sprinkle the temporal dust. The ripples in reality settle slightly.";
                return true;
            }
        },
        'use stabilizer': () => {
            if (hasItem('temporal stabilizer')) {
                paradoxScore = 0;
                lastResponse = "The stabilizer emits a calming pulse, neutralizing all paradoxes.";
                return true;
            }
        },
        'use decoy': () => {
            if (removeItem('Stealth Decoy')) {
                suspicion = Math.max(0, suspicion - 40);
                lastResponse = "The decoy works! Security drones chase a phantom signal.";
                return true;
            }
        },
        'listen': () => {
             if (gameState.startsWith('dino.tall_grass')) {
                 lastResponse = "You hold your breath and listen...";
                 if (gameState === 'dino.predator_nearby') {
                     lastResponse += " Sharp, clicking breaths come from the grass ahead.";
                 } else {
                     lastResponse += " Distant roars and the rustle of the wind.";
                 }
                 return true;
             }
        },
        'activate cores': () => {
            const currentState = getCurrentState();
            if (currentState && currentState.options && currentState.options['activate cores']) return false;

            if (hasItem('Temporal Core (Dino)') && hasItem('Temporal Core (Past)') && hasItem('Temporal Core (Future)')) {
                navigateToState('core.rift_1');
                return true;
            } else {
                lastResponse = "You don't have all three Temporal Cores yet.";
                return true;
            }
        }
    };
    if (cmds[input]) return cmds[input]();
    return false;
}

function handleCrafting(input) {
    if (!input.startsWith('craft ')) return false;
    const itemName = input.replace('craft ', '');
    const recipe = craftingRecipes[itemName];

    if (!recipe) {
        lastResponse = `Unknown recipe: ${itemName}`;
        return true;
    }

    const missing = recipe.filter(ing => !hasItem(ing));
    if (missing.length > 0) {
        lastResponse = `Missing ingredients for ${itemName}: ${missing.join(', ')}`;
        return true;
    }

    recipe.forEach(ing => removeItem(ing));
    inventory.push(itemName.charAt(0).toUpperCase() + itemName.slice(1));
    lastResponse = `Successfully crafted: ${itemName}!`;
    return true;
}

function handleOption(input) {
    const currentState = getCurrentState();
    if (!currentState || !currentState.options) return false;

    const optionKey = Object.keys(currentState.options).find(key => key.toLowerCase() === input);
    if (optionKey) {
        const choice = currentState.options[optionKey];
        if (typeof choice === 'function') {
            const result = choice();
            if (typeof result === 'string') navigateToState(result);
        } else {
            navigateToState(choice);
        }
        return true;
    }
    return false;
}

function handleDialoguePuzzle(input) {
    const activeDialogue = currentDialogue || (getCurrentState() && getCurrentState().dialogue);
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

    if (!choice && input === 'continue' && source.nextState) choice = source.nextState;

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
    return false;
}

function processInput() {
    const input = userInput.value.toLowerCase().trim();
    if (!input) return;

    isNavigating = false;
    const prevResponse = lastResponse;

    let handled = handleOption(input);
    if (!handled) handled = handleCommand(input);
    if (!handled) handled = handleDialoguePuzzle(input);
    if (!handled) handled = handleCrafting(input);

    if (!handled) {
        const err = document.createElement('p');
        err.className = 'error-message';
        err.textContent = 'Invalid command.';
        story.appendChild(err);
        setTimeout(() => err.remove(), 2000);
    } else {
        logToChronicle(input, lastResponse || "(Acknowledged)");
        userInput.value = '';
        if (!isNavigating) {
            updateStats();
            updateInventory();
            updateJournal();
            updateMemory();
            updateStory();
        }
    }
}

function updateStory() {
    story.innerHTML = '';

    if (lastResponse) {
        const p = document.createElement('p');
        p.className = 'dialogue-response';
        p.textContent = lastResponse;
        story.appendChild(p);
        lastResponse = ''; // Clear after rendering
    }

    const state = getCurrentState();
    if (state) {
        const p = document.createElement('p');
        let options;

        if (currentDialogue) {
            p.textContent = currentDialogue.text;
            options = currentDialogue.options;
            if (!options && currentDialogue.nextState) options = { 'continue': currentDialogue.nextState };
        } else {
            p.textContent = state.text;
            options = state.options;
        }

        story.appendChild(p);

        const optionsSource = options || (currentDialogue ? null : state.dialogue);
        if (optionsSource) {
            const ul = document.createElement('ul');
            for (const opt in optionsSource) {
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
                ul.appendChild(li);
            }
            story.appendChild(ul);
        }
    }
}

submitButton.onclick = processInput;
userInput.onkeydown = (e) => { if (e.key === 'Enter') processInput(); };

// Start game
navigateToState('core.start');
updateStory();
updateStats();
