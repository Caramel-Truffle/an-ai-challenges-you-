// DOM Elements
const storyArea = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const inventoryList = document.getElementById('inventory-list');
const journalDisplay = document.getElementById('journal-display');
const paradoxDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const statsExtra = document.getElementById('stats-extra');
const chronicleLog = document.getElementById('chronicle-log');
const gameContainer = document.getElementById('game-container');

// Global State
window.state = {
    gameState: 'core.start',
    inventory: [],
    journal: [],
    memory: [],
    paradoxScore: 0,
    suspicion: 0,
    noise: 0,
    syncLevel: 0,
    lastResponse: '',
    currentDialogue: null,
    redemptionPath: false
};

// Sync global variables for gameData access
Object.defineProperty(window, 'inventory', { get: () => window.state.inventory, set: (v) => window.state.inventory = v });
Object.defineProperty(window, 'journal', { get: () => window.state.journal, set: (v) => window.state.journal = v });
Object.defineProperty(window, 'memory', { get: () => window.state.memory, set: (v) => window.state.memory = v });
Object.defineProperty(window, 'paradoxScore', { get: () => window.state.paradoxScore, set: (v) => window.state.paradoxScore = v });
Object.defineProperty(window, 'suspicion', { get: () => window.state.suspicion, set: (v) => window.state.suspicion = v });
Object.defineProperty(window, 'lastResponse', { get: () => window.state.lastResponse, set: (v) => window.state.lastResponse = v });

function navigateToState(statePath) {
    const [period, stateKey] = statePath.split('.');
    const periodData = gameData[period];

    if (!periodData || !periodData[stateKey]) {
        console.error(`Invalid navigation: ${statePath}`);
        return;
    }

    const oldState = window.state.gameState;
    const oldPeriod = oldState ? oldState.split('.')[0] : null;

    // Reset dialogue when navigating
    window.state.currentDialogue = null;

    // Vortex redirection logic: If travelling between eras, go through the vortex
    if (oldPeriod && oldPeriod !== 'core' && period !== 'core' && period !== oldPeriod && window.state.gameState !== 'core.vortex' && window.state.gameState !== 'core.vortex_sync') {
        window.state.targetState = statePath;
        navigateToState('core.vortex');
        return;
    }

    window.state.gameState = statePath;
    const state = periodData[stateKey];

    // Apply themes
    gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme', 'vortex-theme');
    if (period === 'dino') gameContainer.classList.add('dino-theme');
    else if (period === 'past') gameContainer.classList.add('past-theme');
    else if (period === 'future') gameContainer.classList.add('future-theme');
    else if (stateKey.includes('vortex')) gameContainer.classList.add('vortex-theme');

    // Run onEnter hook
    if (state.onEnter) {
        state.onEnter();
        // Guard against secondary navigation in onEnter
        if (window.state.gameState !== statePath) return;
    }

    updateUI();

    // Handle initial dialogue if defined
    if (state.dialogue && !state.options) {
        window.state.currentDialogue = 'start';
        updateUI();
    }

    // Paradox Glitch effect
    if (window.state.paradoxScore >= 50) {
        gameContainer.classList.add('paradox-glitch');
    } else {
        gameContainer.classList.remove('paradox-glitch');
    }

    // Auto-reload for restart
    if ((statePath === 'core.start' || stateKey.includes('ending')) && oldState && oldState !== 'core.start') {
        // Only reload if we actually just arrived from another state (manual restart)
        // This is a bit tricky with the initial load, so we check oldState
    }
}

function updateUI() {
    checkGameStatus();
    renderStory();
    updateInventory();
    updateJournal();
    updateStats();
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
    storyArea.innerHTML = '';

    // Last Response (Narrative Feedback)
    if (window.state.lastResponse) {
        const resp = document.createElement('p');
        resp.className = 'dialogue-response';
        resp.textContent = window.state.lastResponse;
        storyArea.appendChild(resp);
    }

    const [period, stateKey] = window.state.gameState.split('.');
    const state = gameData[period][stateKey];

    // Main Story Text
    const storyText = document.createElement('p');
    let content = typeof state.text === 'function' ? state.text() : state.text;

    // Handle Dialogue state
    let options = state.options;
    if (window.state.currentDialogue) {
        const dialogueNode = state.dialogue[window.state.currentDialogue];
        content = typeof dialogueNode.text === 'function' ? dialogueNode.text() : dialogueNode.text;
        options = dialogueNode.options;
        if (!options && dialogueNode.nextState) {
            options = { 'continue': dialogueNode.nextState };
        }
    }

    storyText.textContent = content;
    storyArea.appendChild(storyText);

    // Options/Choices
    if (options) {
        const list = document.createElement('ul');
        for (const [label, target] of Object.entries(options)) {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = '#';
            a.textContent = label;
            a.addEventListener('click', (e) => {
                e.preventDefault();
                processChoice(label);
            });
            li.appendChild(a);
            list.appendChild(li);
        }
        storyArea.appendChild(list);
    }
}

function processChoice(choice) {
    const input = choice.toLowerCase().trim();
    const [period, stateKey] = window.state.gameState.split('.');
    const state = gameData[period][stateKey];

    // Record to Chronicle
    addToChronicle(choice);

    // Clear last response before processing
    window.state.lastResponse = '';

    // 1. Global Commands
    if (handleGlobalCommands(input)) return;

    // 2. Dialogue Processing
    if (window.state.currentDialogue) {
        if (handleDialogue(input, state)) return;
    }

    // 3. State-Specific Puzzle (Free text input)
    if (state.puzzle && input === state.puzzle.answer.toLowerCase()) {
        window.state.lastResponse = state.puzzle.successResponse;
        navigateToState(state.puzzle.nextState);
        return;
    }

    // 4. Standard Options
    let options = state.options;
    if (options) {
        const match = Object.keys(options).find(k => k.toLowerCase() === input);
        if (match) {
            let target = options[match];
            if (typeof target === 'function') target = target();

            if (target === 'core.start' || target === 'start') {
                location.reload();
            } else {
                navigateToState(target);
            }
            return;
        }
    }

    // Invalid input
    window.state.lastResponse = "I don't understand that command.";
    updateUI();
}

function handleGlobalCommands(input) {
    if (input === 'sync' && (window.state.gameState === 'core.vortex' || window.state.gameState === 'core.vortex_sync')) {
        window.state.syncLevel = Math.min(100, window.state.syncLevel + 25);
        if (window.state.syncLevel >= 100) {
            window.state.lastResponse = "Vortex stabilized. Tunneling to destination...";
            navigateToState(window.state.targetState || 'core.sphere');
        } else {
            window.state.lastResponse = `Syncing temporal frequencies... ${window.state.syncLevel}%`;
            navigateToState('core.vortex_sync');
        }
        return true;
    }

    if (input === 'use key' && window.state.inventory.includes('Temporal Key')) {
         if (window.state.gameState === 'core.sphere' || window.state.gameState === 'core.start') {
             const hasCores = ['Temporal Core (Dino)', 'Temporal Core (Past)', 'Temporal Core (Future)'].every(c => window.state.inventory.includes(c));
             if (hasCores) {
                 navigateToState('core.final_confrontation');
             } else {
                 window.state.lastResponse = "The key pulses, but the Sphere remains dormant. I need all three Temporal Cores.";
                 updateUI();
             }
             return true;
         }
    }

    return false;
}

function handleDialogue(input, state) {
    const node = state.dialogue[window.state.currentDialogue];
    const options = node.options;

    if (!options) {
        if (input === 'continue' && node.nextState) {
            window.state.currentDialogue = node.nextState;
            updateUI();
            return true;
        }
        return false;
    }

    const match = Object.keys(options).find(k => k.toLowerCase() === input);
    if (match) {
        const choice = options[match];

        if (choice.onChoose) choice.onChoose();
        if (choice.response) window.state.lastResponse = choice.response;

        if (choice.nextState) {
            if (choice.nextState.includes('.')) {
                navigateToState(choice.nextState);
            } else {
                window.state.currentDialogue = choice.nextState;
                updateUI();
            }
        } else {
            window.state.currentDialogue = null;
            updateUI();
        }
        return true;
    }
    return false;
}

function updateInventory() {
    inventoryList.innerHTML = '';
    if (window.state.inventory.length === 0) {
        inventoryList.textContent = 'Empty';
        return;
    }
    const ul = document.createElement('ul');
    window.state.inventory.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        ul.appendChild(li);
    });
    inventoryList.appendChild(ul);
}

function updateJournal() {
    journalDisplay.innerHTML = '';
    if (window.state.journal.length === 0) {
        journalDisplay.textContent = 'No entries yet.';
        return;
    }
    const ul = document.createElement('ul');
    window.state.journal.forEach(entry => {
        const li = document.createElement('li');
        li.textContent = entry;
        ul.appendChild(li);
    });
    journalDisplay.appendChild(ul);
}

function updateStats() {
    paradoxDisplay.textContent = `Paradox: ${window.state.paradoxScore}`;
    suspicionDisplay.textContent = `Suspicion: ${window.state.suspicion}%`;

    statsExtra.innerHTML = '';
    if (window.state.gameState.startsWith('dino.')) {
        const noiseDiv = document.createElement('div');
        noiseDiv.textContent = `Noise: ${window.state.noise}`;
        noiseDiv.style.color = window.state.noise > 5 ? 'var(--error)' : 'var(--success)';
        statsExtra.appendChild(noiseDiv);
    } else if (window.state.gameState.includes('vortex')) {
        const syncDiv = document.createElement('div');
        syncDiv.textContent = `Sync: ${window.state.syncLevel}%`;
        syncDiv.style.color = 'var(--accent-color)';
        statsExtra.appendChild(syncDiv);
    }
}

function addToChronicle(action) {
    const entry = document.createElement('div');
    entry.className = 'chronicle-entry';
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    entry.textContent = `[${time}] ${action}`;
    chronicleLog.prepend(entry);
}

// Input Handlers
submitButton.addEventListener('click', () => {
    const val = userInput.value;
    if (val) {
        processChoice(val);
        userInput.value = '';
    }
});

userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const val = userInput.value;
        if (val) {
            processChoice(val);
            userInput.value = '';
        }
    }
});

// Start the game
navigateToState('core.start');
