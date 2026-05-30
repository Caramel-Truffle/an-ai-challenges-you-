// DOM Elements
const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const memoryDisplay = document.getElementById('memory');
const journalDisplay = document.getElementById('journal-display');
const inventoryDisplay = document.getElementById('inventory-list');
const chronicleDisplay = document.getElementById('chronicle-list');
const statsExtra = document.getElementById('stats-extra');

// Global State
window.state = {
    gameState: 'core.start',
    inventory: [],
    journal: [],
    memory: [],
    paradoxScore: 0,
    suspicion: 0,
    syncLevel: 0,
    noiseLevel: 0,
    redemptionPath: false,
    lastResponse: null,
    currentDialogue: null,
    chronicle: [],
    prevState: null
};

// Sync global variables for gameData.js compatibility
Object.defineProperty(window, 'inventory', { get: () => window.state.inventory, set: (v) => window.state.inventory = v });
Object.defineProperty(window, 'journal', { get: () => window.state.journal, set: (v) => window.state.journal = v });
Object.defineProperty(window, 'memory', { get: () => window.state.memory, set: (v) => window.state.memory = v });
Object.defineProperty(window, 'paradoxScore', { get: () => window.state.paradoxScore, set: (v) => window.state.paradoxScore = v });
Object.defineProperty(window, 'suspicion', { get: () => window.state.suspicion, set: (v) => window.state.suspicion = v });
Object.defineProperty(window, 'gameState', { get: () => window.state.gameState, set: (v) => window.state.gameState = v });
Object.defineProperty(window, 'lastResponse', { get: () => window.state.lastResponse, set: (v) => window.state.lastResponse = v });

function navigateToState(statePath) {
    const [period, stateKey] = statePath.split('.');
    if (!gameData[period] || !gameData[period][stateKey]) {
        console.error(`State not found: ${statePath}`);
        return;
    }

    const oldState = window.state.gameState;
    const newState = gameData[period][stateKey];

    // Era-to-era travel redirection through vortex
    const oldPeriod = oldState ? oldState.split('.')[0] : null;
    if (oldPeriod && period !== 'core' && oldPeriod !== 'core' && period !== oldPeriod && statePath !== 'core.vortex' && window.state.gameState !== 'core.vortex') {
        window.state.targetState = statePath;
        navigateToState('core.vortex');
        return;
    }

    // Handle game reset
    if (statePath === 'core.start' && oldState && oldState !== 'core.start') {
        location.reload();
        return;
    }

    window.state.prevState = oldState;
    window.state.gameState = statePath;
    window.state.currentDialogue = null;

    // Apply theme
    const gameContainer = document.getElementById('game-container');
    gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
    if (period === 'dino') gameContainer.classList.add('dino-theme');
    else if (period === 'past') gameContainer.classList.add('past-theme');
    else if (period === 'future') gameContainer.classList.add('future-theme');

    // Suspicion in future
    if (period === 'future' && stateKey !== 'intro' && !stateKey.includes('fail')) {
        window.state.suspicion = Math.min(100, window.state.suspicion + 2);
    }

    if (newState.onEnter) {
        newState.onEnter();
    }

    // Auto-dialogue
    if (newState.dialogue && !newState.options && !newState.puzzle) {
        window.state.currentDialogue = newState.dialogue.start;
    }

    updateUI();
}

function updateUI() {
    checkGameStatus();
    renderStory();
    updateInventory();
    updateJournal();
    updateMemory();
    updateChronicle();

    paradoxScoreDisplay.textContent = `Paradox Score: ${window.state.paradoxScore}`;
    suspicionDisplay.textContent = `Suspicion: ${window.state.suspicion}%`;

    const gameContainer = document.getElementById('game-container');
    if (window.state.paradoxScore >= 50) gameContainer.classList.add('paradox-glitch');
    else gameContainer.classList.remove('paradox-glitch');

    // Extra stats (e.g. Noise in Dino)
    statsExtra.innerHTML = '';
    if (window.state.gameState.startsWith('dino.tall_grass')) {
        const noise = document.createElement('div');
        noise.textContent = `Noise: ${window.state.noiseLevel}/5`;
        statsExtra.appendChild(noise);
    } else if (window.state.gameState === 'core.vortex') {
        const sync = document.createElement('div');
        sync.textContent = `Sync: ${window.state.syncLevel}%`;
        statsExtra.appendChild(sync);
    }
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

function updateInventory() {
    inventoryDisplay.innerHTML = '';
    window.state.inventory.forEach(item => {
        const div = document.createElement('div');
        div.textContent = `> ${item}`;
        inventoryDisplay.appendChild(div);
    });
}

function updateJournal() {
    journalDisplay.innerHTML = '';
    window.state.journal.forEach(item => {
        const div = document.createElement('div');
        div.textContent = `- ${item}`;
        journalDisplay.appendChild(div);
    });
}

function updateMemory() {
    memoryDisplay.innerHTML = '';
    window.state.memory.forEach(item => {
        const div = document.createElement('div');
        div.textContent = `* ${item}`;
        memoryDisplay.appendChild(div);
    });
}

function updateChronicle() {
    chronicleDisplay.innerHTML = '';
    window.state.chronicle.slice(-10).forEach(entry => {
        const div = document.createElement('div');
        div.textContent = entry;
        chronicleDisplay.appendChild(div);
    });
    chronicleDisplay.scrollTop = chronicleDisplay.scrollHeight;
}

function addToChronicle(text) {
    if (text) window.state.chronicle.push(text);
}

function renderStory() {
    story.innerHTML = '';
    const state = getCurrentState();
    if (!state) return;

    if (window.state.lastResponse) {
        const p = document.createElement('p');
        p.className = 'dialogue-response';
        p.textContent = window.state.lastResponse;
        story.appendChild(p);
        // Do not clear lastResponse here, it's cleared at start of processChoice
    }

    const p = document.createElement('p');
    let options;

    if (window.state.currentDialogue) {
        p.textContent = window.state.currentDialogue.text || window.state.currentDialogue.response;
        options = window.state.currentDialogue.options;
        if (!options && window.state.currentDialogue.nextState) {
            options = { 'continue': window.state.currentDialogue.nextState };
        }
    } else {
        p.textContent = state.text;
        options = state.options;
    }

    story.appendChild(p);

    if (options) {
        const ul = document.createElement('ul');
        for (const opt in options) {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = '#';
            a.textContent = opt;
            a.onclick = (e) => {
                e.preventDefault();
                userInput.value = opt;
                processChoice();
            };
            li.appendChild(a);
            ul.appendChild(li);
        }
        story.appendChild(ul);
    }
}

function getCurrentState() {
    const [period, key] = window.state.gameState.split('.');
    return gameData[period][key];
}

const globalCommands = {
    'sync': () => {
        if (window.state.gameState === 'core.vortex') {
            window.state.syncLevel += 25;
            window.state.lastResponse = "Chronos Sphere synchronization in progress...";
            if (window.state.syncLevel >= 100) {
                const target = window.state.targetState || 'core.sphere';
                window.state.syncLevel = 0;
                navigateToState(target);
            }
        }
    },
    'use temporal dust': () => {
        if (window.state.inventory.includes('temporal dust')) {
            window.state.paradoxScore = Math.max(0, window.state.paradoxScore - 30);
            window.state.inventory = window.state.inventory.filter(i => i !== 'temporal dust');
            window.state.lastResponse = "The temporal dust mends the fraying timeline.";
        }
    }
};

function processChoice() {
    const input = userInput.value.trim().toLowerCase();
    userInput.value = '';
    if (!input) return;

    window.state.lastResponse = null;

    // Check global commands
    if (globalCommands[input]) {
        globalCommands[input]();
        updateUI();
        return;
    }

    const state = getCurrentState();

    // Check Puzzles
    if (state.puzzle && input === state.puzzle.answer.toLowerCase()) {
        window.state.lastResponse = state.puzzle.successResponse;
        addToChronicle(`Solved: ${state.puzzle.answer}`);
        navigateToState(state.puzzle.nextState);
        return;
    }

    // Check Dialogue
    if (handleDialogue(input)) {
        if (window.state.lastResponse) addToChronicle(window.state.lastResponse);
        updateUI();
        return;
    }

    // Check Options
    if (state.options) {
        const key = Object.keys(state.options).find(k => k.toLowerCase() === input);
        if (key) {
            let next = state.options[key];
            if (typeof next === 'function') next = next();
            addToChronicle(`Chosen: ${key}`);
            navigateToState(next);
            if (window.state.lastResponse) addToChronicle(window.state.lastResponse);
            return;
        }
    }

    // Fallback
    const err = document.createElement('p');
    err.className = 'error-message';
    err.textContent = "Unrecognized temporal command.";
    story.appendChild(err);
}

function handleDialogue(input) {
    const state = getCurrentState();
    if (!state.dialogue && !window.state.currentDialogue) return false;

    let node = window.state.currentDialogue || state.dialogue.start;
    if (!node) return false;

    // Direct mapping if node is shorthand
    if (state.dialogue && state.dialogue[input]) {
        node = state.dialogue[input];
    } else {
        const options = node.options || node;
        const key = Object.keys(options).find(k => k.toLowerCase() === input);
        if (!key) {
            // Check for 'continue'
            if (input === 'continue' && node.nextState) {
                const next = node.nextState;
                if (next.includes('.')) navigateToState(next);
                else window.state.currentDialogue = state.dialogue[next];
                return true;
            }
            return false;
        }
        node = options[key];
    }

    if (typeof node === 'string') {
        if (node.includes('.')) navigateToState(node);
        else window.state.currentDialogue = state.dialogue[node];
    } else {
        window.state.lastResponse = node.response || node.text;
        if (node.onChoose) node.onChoose();
        if (node.onEnter) node.onEnter();

        if (node.nextState) {
            if (node.nextState.includes('.')) navigateToState(node.nextState);
            else window.state.currentDialogue = state.dialogue[node.nextState];
        } else if (node.options) {
            window.state.currentDialogue = node;
        } else {
            window.state.currentDialogue = null;
        }
    }
    return true;
}

submitButton.onclick = processChoice;
userInput.onkeydown = (e) => { if (e.key === 'Enter') processChoice(); };

// Start
navigateToState('core.start');
