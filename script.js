// --- Core State Management ---
const state = {
    gameState: 'core.start',
    prevState: null,
    inventory: [],
    journal: [],
    memory: [],
    paradoxScore: 0,
    suspicion: 0,
    noiseLevel: 0, // For Prehistoric stealth
    syncLevel: 0,  // For Vortex stabilization
    reputation: 50, // For Medieval social standing
    lastResponse: null,
    currentDialogue: null,
    pendingDestination: null // For era-to-era jumps
};

// Sync state with global scope for gameData.js compatibility
['inventory', 'journal', 'memory', 'paradoxScore', 'suspicion', 'gameState'].forEach(key => {
    Object.defineProperty(window, key, {
        get: () => state[key],
        set: (val) => { state[key] = val; },
        configurable: true
    });
});

// --- UI Elements ---
const el = {
    story: document.getElementById('story-content'),
    userInput: document.getElementById('user-input'),
    submitButton: document.getElementById('submit-button'),
    paradoxBar: document.getElementById('paradox-bar'),
    paradoxScore: document.getElementById('paradox-score'),
    suspicionBar: document.getElementById('suspicion-bar'),
    suspicionLevel: document.getElementById('suspicion-level'),
    inventory: document.getElementById('inventory-display'),
    journal: document.getElementById('journal-display'),
    chronicle: document.getElementById('chronicle-log'),
    statsExtra: document.getElementById('stats-extra'),
    container: document.getElementById('game-container')
};

// --- Engine Logic ---

function navigateToState(statePath) {
    const [period, stateKey] = statePath.split('.');
    if (!gameData[period] || !gameData[period][stateKey]) {
        console.error(`Invalid state: ${statePath}`);
        return;
    }

    state.prevState = state.gameState;
    state.gameState = statePath;
    state.currentDialogue = null;

    // Reset temporary metrics when leaving specific contexts
    if (period !== 'dino' || !stateKey.startsWith('tall_grass')) {
        if (!state.gameState.startsWith('dino.tall_grass')) state.noiseLevel = 0;
    }

    // Apply period theme
    el.container.classList.remove('dino-theme', 'past-theme', 'future-theme');
    if (period === 'dino') el.container.classList.add('dino-theme');
    else if (period === 'past') el.container.classList.add('past-theme');
    else if (period === 'future') el.container.classList.add('future-theme');

    const newState = gameData[period][stateKey];

    // Execute state logic
    if (newState.onEnter) newState.onEnter();

    // Suspicion logic for Future era
    if (period === 'future' && stateKey !== 'intro' && !stateKey.includes('fail')) {
        state.suspicion = Math.min(100, state.suspicion + 2);
    }

    // Paradox effects
    if (state.paradoxScore >= 50) el.container.classList.add('paradox-glitch');
    else el.container.classList.remove('paradox-glitch');

    updateUI();
}

function getCurrentState() {
    const [period, stateKey] = state.gameState.split('.');
    return gameData[period][stateKey];
}

function updateUI() {
    updateStory();
    updateInventory();
    updateJournal();
    updateStats();
    checkGameOver();
}

function updateStory() {
    el.story.innerHTML = '';
    const currentState = getCurrentState();

    if (state.lastResponse) {
        const resp = document.createElement('p');
        resp.className = 'dialogue-response';
        resp.textContent = state.lastResponse;
        el.story.appendChild(resp);

        // Add to chronicle
        const log = document.createElement('div');
        log.textContent = state.lastResponse;
        el.chronicle.prepend(log);

        state.lastResponse = null;
    }

    const p = document.createElement('p');
    let options = null;

    if (state.currentDialogue) {
        p.textContent = state.currentDialogue.text || state.currentDialogue.response;
        options = state.currentDialogue.options;
        if (!options && state.currentDialogue.nextState) {
            options = { 'continue': state.currentDialogue.nextState };
        }
    } else {
        p.textContent = currentState.text;
        options = currentState.options;
    }

    el.story.appendChild(p);

    if (options) {
        const ul = document.createElement('ul');
        for (const [key, value] of Object.entries(options)) {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = '#';
            a.textContent = key;
            a.dataset.option = key;
            a.addEventListener('click', (e) => {
                e.preventDefault();
                handleInput(key);
            });
            li.appendChild(a);
            ul.appendChild(li);
        }
        el.story.appendChild(ul);
    }
}

function updateInventory() {
    el.inventory.innerHTML = '';
    if (state.inventory.length === 0) {
        el.inventory.textContent = 'Empty';
        return;
    }
    const ul = document.createElement('ul');
    state.inventory.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        ul.appendChild(li);
    });
    el.inventory.appendChild(ul);
}

function updateJournal() {
    el.journal.innerHTML = '';
    if (state.journal.length === 0) {
        el.journal.textContent = 'No entries yet.';
        return;
    }
    const ul = document.createElement('ul');
    state.journal.forEach(entry => {
        const li = document.createElement('li');
        li.textContent = entry;
        ul.appendChild(li);
    });
    el.journal.appendChild(ul);
}

function updateStats() {
    el.paradoxScore.textContent = state.paradoxScore;
    el.paradoxBar.style.width = `${Math.min(100, state.paradoxScore)}%`;

    el.suspicionLevel.textContent = `${state.suspicion}%`;
    el.suspicionBar.style.width = `${state.suspicion}%`;

    // Extra stats
    let extra = '';
    if (state.gameState.startsWith('dino')) extra = `NOISE LEVEL: ${state.noiseLevel}/4`;
    if (state.gameState.startsWith('past')) extra = `REPUTATION: ${state.reputation}%`;
    if (state.gameState.startsWith('core.vortex')) extra = `SYNC LEVEL: ${state.syncLevel}/5`;
    el.statsExtra.textContent = extra;
}

function checkGameOver() {
    if (state.paradoxScore >= 100) {
        navigateToState('core.paradox_ending');
    } else if (state.suspicion >= 100) {
        if (!state.gameState.includes('antagonist_encounter') && !state.gameState.includes('ending')) {
            navigateToState('future.antagonist_encounter');
        }
    }
}

// --- Interaction Handling ---

const globalCommands = {
    'listen': () => {
        if (state.gameState.startsWith('dino.tall_grass')) {
            if (state.gameState === 'dino.predator_nearby') {
                state.lastResponse = "Low breathing... directly ahead. Avoid 'forward'.";
            } else {
                state.lastResponse = "The wind rustles to the right. Something metallic clinks.";
            }
        } else {
            state.lastResponse = "You focus your senses, but hear nothing unusual.";
        }
    },
    'sync': () => {
        if (state.gameState === 'core.vortex') {
            state.syncLevel++;
            if (state.syncLevel >= 5) {
                state.lastResponse = "Temporal synchronization complete. Arriving at destination...";
                navigateToState(state.pendingDestination);
            } else {
                state.lastResponse = `Adjusting temporal phase... (${state.syncLevel}/5)`;
            }
        }
    },
    'activate cores': () => {
        const hasAllCores = state.inventory.includes('Temporal Core (Dino)') &&
                          state.inventory.includes('Temporal Core (Past)') &&
                          state.inventory.includes('Temporal Core (Future)');
        const knowsMotive = state.journal.some(j => j.includes('Aris Thorne') && j.includes('daughter'));

        if (hasAllCores && knowsMotive && (state.gameState === 'core.sphere' || state.gameState === 'core.start')) {
            navigateToState('core.rift_1');
        } else {
            state.lastResponse = "The system remains inert. Requirements not met.";
        }
    }
};

function handleInput(input) {
    input = input.toLowerCase().trim();
    if (!input) return;

    // 1. Check Global Commands
    if (globalCommands[input]) {
        globalCommands[input]();
        updateUI();
        el.userInput.value = '';
        return;
    }

    // 2. Check Dialogue
    if (state.currentDialogue) {
        const dialogue = state.currentDialogue;
        let choice = null;

        if (dialogue.options && dialogue.options[input]) {
            choice = dialogue.options[input];
        } else if (input === 'continue' && dialogue.nextState) {
            choice = dialogue.nextState;
        }

        if (choice) {
            if (typeof choice === 'string') {
                if (choice.includes('.')) navigateToState(choice);
                else state.currentDialogue = getCurrentState().dialogue[choice];
            } else {
                state.lastResponse = choice.response || choice.text;
                if (choice.onChoose) choice.onChoose();
                if (choice.nextState) {
                    if (choice.nextState.includes('.')) navigateToState(choice.nextState);
                    else state.currentDialogue = getCurrentState().dialogue[choice.nextState];
                } else if (choice.options) {
                    state.currentDialogue = choice;
                } else {
                    state.currentDialogue = null;
                }
            }
            updateUI();
            el.userInput.value = '';
            return;
        }
    }

    // 3. Check State Options
    const currentState = getCurrentState();
    if (currentState.options) {
        const optionKey = Object.keys(currentState.options).find(k => k.toLowerCase() === input);
        if (optionKey) {
            let nextState = currentState.options[optionKey];
            if (typeof nextState === 'function') nextState = nextState();

            // Era travel redirection
            const currentPeriod = state.gameState.split('.')[0];
            const nextPeriod = nextState.split('.')[0];
            if (currentPeriod !== nextPeriod && currentPeriod !== 'core' && nextPeriod !== 'core') {
                state.pendingDestination = nextState;
                state.syncLevel = 0;
                state.paradoxScore += 10;
                navigateToState('core.vortex');
            } else {
                navigateToState(nextState);
            }

            el.userInput.value = '';
            return;
        }
    }

    // 4. Invalid Input
    const err = document.createElement('p');
    err.className = 'error-message';
    err.textContent = 'Command not recognized or unavailable in this context.';
    el.story.appendChild(err);
}

el.submitButton.addEventListener('click', () => handleInput(el.userInput.value));
el.userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleInput(el.userInput.value);
});

// Start Game
navigateToState('core.start');
