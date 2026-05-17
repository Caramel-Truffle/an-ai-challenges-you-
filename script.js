// The Chronos Sphere - Game Engine
const storyContainer = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const statsExtra = document.getElementById('stats-extra');
const inventoryDisplay = document.getElementById('inventory-list');
const journalDisplay = document.getElementById('journal-display');
const memoryDisplay = document.getElementById('memory');
const chronicleLog = document.getElementById('chronicle-log');

// --- Centralized State Management ---
window.state = {
    gameState: 'core.start',
    inventory: [],
    journal: [],
    memory: [],
    paradoxScore: 0,
    suspicion: 0,
    lastResponse: null,
    currentDialogue: null,
    noiseLevel: 0,
    syncLevel: 0,
    pendingDestination: null,
    prevState: null
};

// Sync global variables for gameData.js compatibility
const syncedVars = ['inventory', 'journal', 'memory', 'paradoxScore', 'suspicion', 'lastResponse'];
syncedVars.forEach(varName => {
    Object.defineProperty(window, varName, {
        get: () => window.state[varName],
        set: (val) => { window.state[varName] = val; },
        configurable: true
    });
});

// --- Engine Functions ---

function navigateToState(statePath) {
    const oldState = window.state.gameState;
    const [period, stateKey] = statePath.split('.');

    if (!gameData[period] || !gameData[period][stateKey]) {
        console.error(`Invalid state: ${statePath}`);
        return;
    }

    // Inter-era travel redirection via vortex
    const currentPeriod = oldState.split('.')[0];
    if (period !== 'core' && currentPeriod !== 'core' && period !== currentPeriod && statePath !== 'core.vortex') {
        window.state.pendingDestination = statePath;
        window.state.syncLevel = 0;
        navigateToState('core.vortex');
        return;
    }

    // Reset noise level when entering tall grass from outside
    if (statePath === 'dino.tall_grass' && oldState !== 'dino.tall_grass_move' && oldState !== 'dino.predator_nearby') {
        window.state.noiseLevel = 0;
    }

    window.state.prevState = oldState;
    window.state.gameState = statePath;
    window.state.currentDialogue = null;

    // Clear response unless it's a special event
    if (!window.state.lastResponse) window.state.lastResponse = "";

    const stateData = gameData[period][stateKey];

    // Era-specific logic
    if (period === 'future' && stateKey !== 'intro' && !stateKey.includes('fail')) {
        window.state.suspicion = Math.min(100, window.state.suspicion + 2);
    }

    // Handle theme
    const container = document.getElementById('game-container');
    container.className = '';
    if (period === 'dino') container.classList.add('dino-theme');
    else if (period === 'past') container.classList.add('past-theme');
    else if (period === 'future') container.classList.add('future-theme');

    // Execute onEnter
    if (stateData.onEnter) {
        stateData.onEnter();
    }

    // Automatic events for non-terminal states
    if (period !== 'core' && !stateKey.includes('ending') && !stateKey.includes('fail')) {
        moveAntagonist();
        triggerParadoxEvent();
    }

    // Initialization check for certain states (e.g. reload on restart)
    if ((statePath === 'core.start' || stateKey.includes('ending')) && oldState && oldState !== 'core.start') {
        // Option to reload or just reset state. Let's reset state for fluidity.
        // Actually the instructions mentioned reload for core.start
        if (statePath === 'core.start') {
            location.reload();
            return;
        }
    }

    updateUI();
}

function moveAntagonist() {
    if (Math.random() < 0.15) {
        window.state.lastResponse += " You feel a chill... as if someone is watching you from the shadows of another time. ";
        window.state.suspicion = Math.min(100, window.state.suspicion + 5);
    }
}

function triggerParadoxEvent() {
    if (window.state.paradoxScore > 40 && Math.random() < 0.1) {
        const paradoxMsgs = [
            "The world flickers for a second. You see a version of yourself that never was.",
            "Colors bleed and sounds echo from minutes ago. The timeline is straining.",
            "You momentarily forget why you are here, a side effect of temporal drift."
        ];
        window.state.lastResponse += " " + paradoxMsgs[Math.floor(Math.random() * paradoxMsgs.length)] + " ";
        window.state.paradoxScore += 2;
    }
}

function updateUI() {
    checkGameStatus();
    renderStory();
    updateInventory();
    updateJournal();
    updateStats();
    updateMemory();
}

function checkGameStatus() {
    if (window.state.paradoxScore >= 100) {
        navigateToState('core.paradox_ending');
    } else if (window.state.suspicion >= 100) {
        if (!window.state.gameState.includes('antagonist_encounter') && !window.state.gameState.includes('ending')) {
            navigateToState('future.antagonist_encounter');
        }
    }
}

function renderStory() {
    storyContainer.innerHTML = '';

    if (window.state.lastResponse) {
        const resp = document.createElement('p');
        resp.className = 'dialogue-response';
        resp.textContent = window.state.lastResponse;
        storyContainer.appendChild(resp);
        addToChronicle(window.state.lastResponse);
        window.state.lastResponse = ""; // Clear after rendering
    }

    const [period, key] = window.state.gameState.split('.');
    const stateData = gameData[period][key];

    const storyText = document.createElement('p');
    if (window.state.currentDialogue) {
        storyText.textContent = window.state.currentDialogue.text;
    } else {
        storyText.textContent = stateData.text;
    }
    storyContainer.appendChild(storyText);

    // Render Options
    let options = null;
    if (window.state.currentDialogue) {
        options = window.state.currentDialogue.options;
        if (!options && window.state.currentDialogue.nextState) {
            options = { 'Continue': window.state.currentDialogue.nextState };
        }
    } else {
        options = stateData.options;
    }

    if (options) {
        const list = document.createElement('ul');
        for (const [label, target] of Object.entries(options)) {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = '#';
            a.textContent = label;
            a.onclick = (e) => {
                e.preventDefault();
                processChoice(label, target);
            };
            li.appendChild(a);
            list.appendChild(li);
        }
        storyContainer.appendChild(list);
    }
}

function processChoice(label, target) {
    addToChronicle("> " + label);

    if (typeof target === 'function') {
        const next = target();
        if (next) navigateToState(next);
        return;
    }

    if (typeof target === 'string') {
        if (target.includes('.')) {
            navigateToState(target);
        } else if (window.state.currentDialogue) {
            // Internal dialogue jump
            const [p, k] = window.state.gameState.split('.');
            const dialogue = gameData[p][k].dialogue;
            if (dialogue && dialogue[target]) {
                window.state.currentDialogue = dialogue[target];
                updateUI();
            }
        }
        return;
    }

    // Complex choice object
    if (target.onChoose) target.onChoose();
    if (target.response) window.state.lastResponse = target.response;

    if (target.nextState) {
        if (target.nextState.includes('.')) {
            navigateToState(target.nextState);
        } else {
            const [p, k] = window.state.gameState.split('.');
            window.state.currentDialogue = gameData[p][k].dialogue[target.nextState];
            updateUI();
        }
    } else {
        window.state.currentDialogue = null;
        updateUI();
    }
}

function processInput() {
    const input = userInput.value.trim();
    if (!input) return;
    userInput.value = '';

    const inputLower = input.toLowerCase();
    const [period, key] = window.state.gameState.split('.');
    const stateData = gameData[period][key];

    // Handle custom puzzle input for the state
    if (stateData.puzzle && stateData.puzzle.answer.toLowerCase() === inputLower) {
        window.state.lastResponse = stateData.puzzle.successResponse;
        navigateToState(stateData.puzzle.nextState);
        return;
    }

    // Handle global commands
    if (inputLower === 'sync' && window.state.gameState === 'core.vortex') {
        window.state.syncLevel = Math.min(100, window.state.syncLevel + 20);
        window.state.lastResponse = `Synchronization: ${window.state.syncLevel}%`;
        if (window.state.syncLevel >= 100) {
            navigateToState(window.state.pendingDestination || 'core.sphere');
            window.state.pendingDestination = null;
        } else {
            updateUI();
        }
        return;
    }

    // Match options by text
    let found = false;
    let options = null;
    if (window.state.currentDialogue) {
        options = window.state.currentDialogue.options;
    } else {
        options = stateData.options;
    }

    if (options) {
        for (const [label, target] of Object.entries(options)) {
            if (label.toLowerCase() === inputLower) {
                processChoice(label, target);
                found = true;
                break;
            }
        }
    }

    if (!found) {
        window.state.lastResponse = "Command not recognized.";
        updateUI();
    }
}

function updateInventory() {
    inventoryDisplay.innerHTML = '';
    window.state.inventory.forEach(item => {
        const div = document.createElement('div');
        div.textContent = `[ ${item} ]`;
        inventoryDisplay.appendChild(div);
    });
}

function updateJournal() {
    journalDisplay.innerHTML = '';
    window.state.journal.forEach(entry => {
        const p = document.createElement('p');
        p.textContent = `• ${entry}`;
        journalDisplay.appendChild(p);
    });
}

function updateMemory() {
    memoryDisplay.innerHTML = '';
    window.state.memory.forEach(m => {
        const span = document.createElement('span');
        span.textContent = m + " ";
        memoryDisplay.appendChild(span);
    });
}

function updateStats() {
    paradoxDisplay.textContent = `Paradox Score: ${window.state.paradoxScore}`;
    suspicionDisplay.textContent = `Suspicion: ${window.state.suspicion}%`;

    if (window.state.gameState.startsWith('dino.tall_grass') || window.state.gameState.startsWith('dino.predator')) {
        statsExtra.textContent = `Noise Level: ${window.state.noiseLevel} / 3`;
    } else {
        statsExtra.textContent = '';
    }

    const container = document.getElementById('game-container');
    if (window.state.paradoxScore >= 50) container.classList.add('paradox-glitch');
    else container.classList.remove('paradox-glitch');
}

function addToChronicle(text) {
    const p = document.createElement('p');
    p.textContent = text;
    chronicleLog.prepend(p);
}

submitButton.onclick = processInput;
userInput.onkeydown = (e) => { if (e.key === 'Enter') processInput(); };

// Start the game
window.onload = () => navigateToState('core.start');
