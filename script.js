// Game Engine for The Chronos Sphere

// Select DOM elements
const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const statsExtraDisplay = document.getElementById('stats-extra');
const inventoryDisplay = document.getElementById('inventory-display');
const journalDisplay = document.getElementById('journal-display');
const chronicleLog = document.getElementById('chronicle-log');

// Centralized Game State
const state = {
    gameState: 'core.start',
    inventory: [],
    journal: [],
    memory: [], // Used for flags and non-journal knowledge
    paradoxScore: 0,
    suspicion: 0,
    noiseLevel: 0,
    syncLevel: 0,
    pendingDestination: null,
    lastResponse: null,
    currentDialogue: null
};

// Global Exposure for gameData.js functions with live-syncing
['inventory', 'journal', 'memory', 'paradoxScore', 'suspicion', 'noiseLevel', 'syncLevel'].forEach(key => {
    Object.defineProperty(window, key, {
        get: () => state[key],
        set: (val) => { state[key] = val; updateUI(); },
        configurable: true
    });
});

/**
 * Navigates to a specific game state.
 * @param {string} statePath - The path to the new state (e.g., 'dino.intro').
 */
function navigateToState(statePath) {
    const [period, stateKey] = statePath.split('.');
    if (!gameData[period] || !gameData[period][stateKey]) {
        console.error(`State not found: ${statePath}`);
        return;
    }

    const prevState = state.gameState;
    state.gameState = statePath;
    state.currentDialogue = null;

    // Redirection Logic: Era-to-Era travel via Vortex
    const prevPeriod = prevState.split('.')[0];
    if (period !== prevPeriod && period !== 'core' && prevPeriod !== 'core') {
        state.pendingDestination = statePath;
        state.gameState = 'core.vortex';
        state.syncLevel = 0;
        state.paradoxScore += 10;
        navigateToState('core.vortex');
        return;
    }

    // Apply Era Theme
    const gameContainer = document.getElementById('game-container');
    gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
    if (period === 'dino') gameContainer.classList.add('dino-theme');
    else if (period === 'past') gameContainer.classList.add('past-theme');
    else if (period === 'future') gameContainer.classList.add('future-theme');

    const newState = gameData[period][stateKey];

    // Reset noise if entering tall grass from elsewhere
    if (statePath === 'dino.tall_grass' && prevState !== 'dino.tall_grass') {
        state.noiseLevel = 0;
    }

    // Trigger onEnter hook
    if (newState.onEnter) {
        newState.onEnter();
    }

    // Default dialogue setup
    if (newState.dialogue && !newState.options) {
        state.currentDialogue = newState.dialogue.start;
    }

    // Antagonist Movement Logic (Conceptual)
    if (!statePath.includes('ending') && statePath !== 'core.start') {
        moveAntagonist();
        triggerParadoxEvent();
    }

    updateStory();
    updateUI();
}

function moveAntagonist() {
    // Logic for antagonist tracking suspicion based on jumps
    if (state.gameState.startsWith('future') && !state.gameState.includes('intro')) {
        state.suspicion = Math.min(100, state.suspicion + 2);
    }
}

function triggerParadoxEvent() {
    if (state.paradoxScore >= 100) {
        navigateToState('core.paradox_ending');
    }
}

function getCurrentState() {
    const [period, stateKey] = state.gameState.split('.');
    return gameData[period][stateKey];
}

/**
 * Updates all UI elements based on current state.
 */
function updateUI() {
    paradoxScoreDisplay.textContent = `PARADOX: ${state.paradoxScore}%`;
    suspicionDisplay.textContent = `SUSPICION: ${state.suspicion}%`;

    // Context-specific stats
    if (state.gameState.startsWith('dino')) {
        statsExtraDisplay.textContent = `NOISE: ${state.noiseLevel}/3`;
    } else if (state.gameState === 'core.vortex') {
        statsExtraDisplay.textContent = `SYNC: ${state.syncLevel}%`;
    } else {
        statsExtraDisplay.textContent = '';
    }

    const gameContainer = document.getElementById('game-container');
    if (state.paradoxScore >= 50) {
        gameContainer.classList.add('paradox-glitch');
    } else {
        gameContainer.classList.remove('paradox-glitch');
    }

    updateInventory();
    updateJournal();
    checkGameOver();
}

function updateInventory() {
    inventoryDisplay.innerHTML = '';
    if (state.inventory.length === 0) {
        inventoryDisplay.textContent = 'NONE';
        return;
    }
    const ul = document.createElement('ul');
    state.inventory.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        ul.appendChild(li);
    });
    inventoryDisplay.appendChild(ul);
}

function updateJournal() {
    journalDisplay.innerHTML = '';
    if (state.journal.length === 0) {
        journalDisplay.textContent = 'EMPTY';
        return;
    }
    const ul = document.createElement('ul');
    state.journal.forEach(entry => {
        const li = document.createElement('li');
        li.textContent = entry;
        ul.appendChild(li);
    });
    journalDisplay.appendChild(ul);
}

function checkGameOver() {
    if (state.suspicion >= 100 && !state.gameState.includes('antagonist') && !state.gameState.includes('ending')) {
        navigateToState('future.antagonist_encounter');
    }
}

/**
 * Global commands processing
 */
const commands = {
    'listen': () => {
        if (state.gameState.startsWith('dino')) {
            if (state.gameState === 'dino.predator_nearby') {
                state.lastResponse = "Vibrations in the ground suggest a large predator is directly ahead.";
            } else if (state.gameState === 'dino.tall_grass') {
                state.lastResponse = "You hear rustling to the left. Something is moving through the ferns.";
            } else {
                state.lastResponse = "The jungle is filled with primeval calls and the distant hum of the sphere.";
            }
        } else {
            state.lastResponse = "You hear the ambient sounds of the current era.";
        }
    },
    'activate cores': () => {
        const cores = ['Temporal Core (Dino)', 'Temporal Core (Past)', 'Temporal Core (Future)'];
        const hasAllCores = cores.every(c => state.inventory.includes(c));
        const knowsMotive = state.journal.some(j => j.toLowerCase().includes('daughter') || j.toLowerCase().includes('elara'));

        if (state.gameState === 'core.start' || state.gameState === 'core.sphere') {
            if (hasAllCores && knowsMotive) {
                navigateToState('core.rift_1');
            } else if (hasAllCores) {
                state.lastResponse = "The cores hum with power, but they require a focus. You lack the understanding of the Antagonist's motive to navigate the rift.";
            } else {
                state.lastResponse = "You do not have the three Temporal Cores required for activation.";
            }
        } else {
            state.lastResponse = "This is not the place to activate the cores.";
        }
    },
    'inspect pedestal': () => {
        if (state.gameState === 'core.start') {
            navigateToState('core.initialization');
        } else {
            state.lastResponse = "There is nothing to inspect here.";
        }
    }
};

/**
 * Processes player input.
 */
function processInput() {
    const input = userInput.value.toLowerCase().trim();
    if (!input) return;

    let responseBefore = state.lastResponse;
    state.lastResponse = null;

    let handled = false;

    // 1. Check Global Commands
    if (commands[input]) {
        commands[input]();
        handled = true;
    }

    // 2. Check Puzzle Input (Free text if the state supports it)
    const currentState = getCurrentState();
    if (!handled && currentState.puzzle && currentState.puzzle.answer) {
        if (input === currentState.puzzle.answer.toString().toLowerCase()) {
            state.lastResponse = currentState.puzzle.successResponse;
            if (currentState.puzzle.nextState) {
                navigateToState(currentState.puzzle.nextState);
            }
            handled = true;
        }
    }

    // 3. Check Options (links)
    if (!handled && currentState.options) {
        const optionKey = Object.keys(currentState.options).find(k => k.toLowerCase() === input);
        if (optionKey) {
            const choice = currentState.options[optionKey];
            if (typeof choice === 'function') {
                const next = choice();
                if (next) navigateToState(next);
            } else {
                navigateToState(choice);
            }
            handled = true;
        }
    }

    // Log the action to Chronicle
    if (handled) {
        updateChronicle(input, state.lastResponse || responseBefore);
        userInput.value = '';
        updateUI();
    } else {
        userInput.classList.add('error-shake');
        setTimeout(() => userInput.classList.remove('error-shake'), 400);
    }
}

function updateChronicle(cmd, response) {
    const p = document.createElement('p');
    const span = document.createElement('span');
    span.style.color = 'var(--terminal-green)';
    span.textContent = `> ${cmd.toUpperCase()}`;
    p.appendChild(span);
    chronicleLog.prepend(p);

    if (response) {
        const respP = document.createElement('p');
        respP.textContent = response;
        chronicleLog.prepend(respP);
    }

    // Keep only last 20 entries
    while (chronicleLog.children.length > 40) {
        chronicleLog.removeChild(chronicleLog.lastChild);
    }
}

function updateStory() {
    story.innerHTML = '';
    const currentState = getCurrentState();

    if (state.lastResponse) {
        const resp = document.createElement('p');
        resp.style.color = 'var(--terminal-green)';
        resp.textContent = state.lastResponse;
        story.appendChild(resp);
    }

    const desc = document.createElement('p');
    desc.textContent = currentState.text;
    story.appendChild(desc);

    if (currentState.options) {
        const ul = document.createElement('ul');
        for (const [key, value] of Object.entries(currentState.options)) {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.textContent = key;
            a.setAttribute('data-option', key); // For testing
            a.addEventListener('click', (e) => {
                e.preventDefault();
                userInput.value = key;
                processInput();
            });
            li.appendChild(a);
            ul.appendChild(li);
        }
        story.appendChild(ul);
    }
}

// Event Listeners
submitButton.addEventListener('click', processInput);
userInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') processInput(); });

// Initialization
navigateToState('core.start');
