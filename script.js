// --- Core Engine & State Management ---

window.state = {
    gameState: 'core.start',
    inventory: [],
    journal: [],
    memory: [],
    paradoxScore: 0,
    suspicion: 0,
    lastResponse: null,
    syncLevel: 100, // For the vortex mechanic
    currentDialogue: null,
    destination: null, // For travel redirection
    chronicle: []
};

// Sync global variables to window.state for compatibility with gameData functions
const stateProxies = ['inventory', 'journal', 'memory', 'paradoxScore', 'suspicion', 'lastResponse'];
stateProxies.forEach(key => {
    Object.defineProperty(window, key, {
        get: () => window.state[key],
        set: (val) => { window.state[key] = val; },
        configurable: true
    });
});

function navigateToState(statePath) {
    const [period, stateKey] = statePath.split('.');
    const newState = gameData[period] ? gameData[period][stateKey] : null;

    if (!newState) {
        console.error(`Invalid state: ${statePath}`);
        return;
    }

    // Vortex Redirection Logic
    const currentPeriod = window.state.gameState.split('.')[0];
    if (period !== 'core' && currentPeriod !== 'core' && period !== currentPeriod) {
        if (window.state.gameState !== 'core.vortex' &&
            window.state.gameState !== 'core.vortex_sync' &&
            window.state.gameState !== 'core.vortex_final') {
            window.state.destination = statePath;
            window.state.syncLevel = 0;
            navigateToState('core.vortex');
            return;
        }
    }

    if (statePath === 'core.hub') {
        window.state.destination = null;
    }

    // Guard against infinite recursion if onEnter triggers another navigation
    if (window.state.gameState === statePath && window.state._navigating) return;
    window.state._navigating = true;

    // Reset turn-based state
    window.state.gameState = statePath;
    window.state.currentDialogue = null;

    // Apply era theme
    const container = document.getElementById('game-container');
    container.classList.remove('dino-theme', 'past-theme', 'future-theme');
    const targetPeriod = window.state.destination ? window.state.destination.split('.')[0] : period;
    const themePeriod = (period === 'core' && window.state.destination) ? targetPeriod : period;
    console.log(`Period: ${period}, Destination: ${window.state.destination}, Theme: ${themePeriod}`);

    if (themePeriod === 'dino') container.classList.add('dino-theme');
    else if (themePeriod === 'past') container.classList.add('past-theme');
    else if (themePeriod === 'future') container.classList.add('future-theme');

    // Run onEnter hook
    if (newState.onEnter) {
        newState.onEnter();
    }

    window.state._navigating = false;
    updateUI();
}

function processChoice(input) {
    const currentState = getCurrentState();
    if (!currentState) return;

    window.state.lastResponse = null; // Clear previous response
    const normalizedInput = input.toLowerCase().trim();

    // 1. Check Global Commands
    if (handleGlobalCommands(normalizedInput)) {
        updateUI();
        return;
    }

    // 2. Check Active Dialogue or Puzzle
    if (handleDialogueOrPuzzle(normalizedInput, currentState)) {
        updateUI();
        return;
    }

    // 3. Check State Options
    if (handleOptions(normalizedInput, currentState)) {
        updateUI();
        return;
    }

    // Invalid input
    showErrorMessage("Invalid command.");
}

function getCurrentState() {
    const [period, stateKey] = window.state.gameState.split('.');
    return gameData[period][stateKey];
}

function handleGlobalCommands(input) {
    if (input === 'sync') {
        if (window.state.gameState === 'core.vortex' || window.state.gameState === 'core.vortex_sync') {
            window.state.syncLevel = Math.min(100, window.state.syncLevel + 50);
            window.state.lastResponse = `Synchronization increased to ${window.state.syncLevel}%.`;
            if (window.state.syncLevel >= 100) {
                navigateToState('core.vortex_final');
            } else {
                navigateToState('core.vortex_sync');
            }
            return true;
        }
    }

    if (input === 'use key') {
        const hasAllCores = inventory.includes('Temporal Core (Dino)') &&
                          inventory.includes('Temporal Core (Past)') &&
                          inventory.includes('Temporal Core (Future)');

        if (hasAllCores) {
            navigateToState('core.rift_1');
            return true;
        }
    }

    return false;
}

function handleDialogueOrPuzzle(input, state) {
    // Handle free-text puzzles
    if (state.puzzle) {
        if (input === state.puzzle.answer.toLowerCase()) {
            window.state.lastResponse = state.puzzle.successResponse;
            if (state.puzzle.onSuccess) state.puzzle.onSuccess();
            navigateToState(state.puzzle.nextState);
            return true;
        }
    }

    const activeDialogue = window.state.currentDialogue || state.dialogue;
    if (!activeDialogue) return false;

    // Handle dialogue options
    const options = activeDialogue.options || activeDialogue;
    const choiceKey = Object.keys(options).find(k => k.toLowerCase() === input);

    if (choiceKey) {
        const choice = options[choiceKey];
        processResult(choice);
        return true;
    }

    return false;
}

function handleOptions(input, state) {
    if (!state.options) return false;

    const choiceKey = Object.keys(state.options).find(k => k.toLowerCase() === input);
    if (choiceKey) {
        const result = state.options[choiceKey];
        processResult(result);
        return true;
    }
    return false;
}

function processResult(result) {
    if (typeof result === 'string') {
        if (result.includes('.')) {
            navigateToState(result);
        } else {
            // Internal dialogue transition
            const currentState = getCurrentState();
            window.state.currentDialogue = currentState.dialogue[result];
            updateUI();
        }
    } else if (typeof result === 'function') {
        const next = result();
        if (next) navigateToState(next);
    } else {
        // Complex choice object
        if (result.response) window.state.lastResponse = result.response;
        if (result.onChoose) result.onChoose();

        if (result.nextState) {
            if (result.nextState.includes('.')) navigateToState(result.nextState);
            else {
                const currentState = getCurrentState();
                window.state.currentDialogue = currentState.dialogue[result.nextState];
                updateUI();
            }
        } else {
            updateUI();
        }
    }
}

// --- UI Updates ---

function updateUI() {
    renderStory();
    updateInventory();
    updateJournal();
    updateStatus();
    updateChronicle();
}

function renderStory() {
    const storyEl = document.getElementById('story');
    storyEl.innerHTML = '';

    if (window.state.lastResponse) {
        const respP = document.createElement('p');
        respP.className = 'dialogue-response';
        respP.textContent = window.state.lastResponse;
        storyEl.appendChild(respP);
    }

    const state = getCurrentState();
    const activeDialogue = window.state.currentDialogue;

    const storyP = document.createElement('p');
    let text = activeDialogue ? activeDialogue.text : state.text;
    if (typeof text === 'function') text = text();
    storyP.textContent = text;
    storyEl.appendChild(storyP);

    // Render Options
    const options = activeDialogue ? (activeDialogue.options || activeDialogue) : state.options;
    if (options && typeof options === 'object' && !options.nextState) { // Guard against nextState in choice objects
        const list = document.createElement('ul');
        Object.keys(options).forEach(opt => {
            // Don't show 'text' or 'response' as options if it's a choice object
            if (opt === 'text' || opt === 'response' || opt === 'onChoose' || opt === 'nextState') return;

            const li = document.createElement('li');
            const a = document.createElement('a');
            a.textContent = opt;
            a.href = '#';
            a.onclick = (e) => {
                e.preventDefault();
                processChoice(opt);
            };
            li.appendChild(a);
            list.appendChild(li);
        });
        storyEl.appendChild(list);
    }
}

function updateInventory() {
    const invEl = document.getElementById('inventory-display');
    if (window.state.inventory.length === 0) {
        invEl.textContent = 'Empty';
    } else {
        invEl.innerHTML = '<ul>' + window.state.inventory.map(i => `<li>${i}</li>`).join('') + '</ul>';
    }
}

function updateJournal() {
    const jurEl = document.getElementById('journal-display');
    if (window.state.journal.length === 0) {
        jurEl.textContent = 'No entries';
    } else {
        jurEl.innerHTML = '<ul>' + window.state.journal.map(i => `<li>${i}</li>`).join('') + '</ul>';
    }
}

function updateStatus() {
    document.getElementById('paradox-score').textContent = window.state.paradoxScore;
    document.getElementById('suspicion-level').textContent = `${window.state.suspicion}%`;
}

function updateChronicle() {
    const logEl = document.getElementById('chronicle-log');
    if (window.state.gameState !== window.state.chronicle[window.state.chronicle.length - 1]) {
        window.state.chronicle.push(window.state.gameState);
        const logItem = document.createElement('div');
        logItem.className = 'log-entry';
        logItem.textContent = `> ${window.state.gameState}`;
        logEl.appendChild(logItem);
        logEl.scrollTop = logEl.scrollHeight;
    }
}

function showErrorMessage(msg) {
    const storyEl = document.getElementById('story');
    const errP = document.createElement('p');
    errP.style.color = 'var(--danger-color)';
    errP.textContent = msg;
    storyEl.appendChild(errP);
}

// Event Listeners
document.getElementById('submit-button').onclick = () => {
    const input = document.getElementById('user-input');
    processChoice(input.value);
    input.value = '';
};

document.getElementById('user-input').onkeydown = (e) => {
    if (e.key === 'Enter') {
        const input = document.getElementById('user-input');
        processChoice(input.value);
        input.value = '';
    }
};

// Initialize
window.onload = () => {
    navigateToState('core.start');
};
