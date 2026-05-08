// Game state management
window.state = {
    gameState: 'core.start',
    inventory: [],
    journal: [],
    memory: [],
    paradoxScore: 0,
    suspicion: 0,
    syncLevel: 0,
    noiseLevel: 0,
    lastResponse: '',
    currentDialogue: null,
    pendingDestination: null
};

// Sync global variables for legacy gameData.js functions
const stateProxy = ['inventory', 'journal', 'memory', 'paradoxScore', 'suspicion', 'gameState', 'lastResponse'];
stateProxy.forEach(key => {
    Object.defineProperty(window, key, {
        get: () => window.state[key],
        set: (val) => { window.state[key] = val; },
        configurable: true
    });
});

function navigateToState(statePath) {
    const oldState = window.state.gameState;
    const [period, state] = statePath.split('.');

    if (!gameData[period] || !gameData[period][state]) {
        console.error(`State not found: ${statePath}`);
        return;
    }

    const [oldPeriod] = oldState.split('.');

    // Vortex logic: era-to-era travel redirection
    if (period !== 'core' && oldPeriod !== 'core' && period !== oldPeriod && statePath !== 'core.vortex') {
        window.state.pendingDestination = statePath;
        navigateToState('core.vortex');
        return;
    }

    // Paradox increment on jump
    if (period !== oldPeriod && oldPeriod !== 'core' && period !== 'core') {
        window.state.paradoxScore += 10;
    }

    // State update
    window.state.gameState = statePath;
    window.state.currentDialogue = null;

    // Reset noise level when entering tall grass from outside
    if (statePath === 'dino.tall_grass' && oldState !== 'dino.tall_grass' && !oldState.startsWith('dino.tall_grass_move')) {
        window.state.noiseLevel = 0;
    }

    const newState = gameData[period][state];

    // Theme application
    const gameContainer = document.getElementById('game-container');
    gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
    if (period === 'dino') gameContainer.classList.add('dino-theme');
    else if (period === 'past') gameContainer.classList.add('past-theme');
    else if (period === 'future') gameContainer.classList.add('future-theme');

    if (newState.onEnter) newState.onEnter();

    // Handle initial dialogue
    if (newState.dialogue && !newState.options) {
        window.state.currentDialogue = newState.dialogue.start;
    }

    // Trigger random events on transition to non-terminal states
    if (!statePath.includes('ending') && !statePath.includes('fail') && statePath !== 'core.start') {
        moveAntagonist();
        triggerParadoxEvent();
    }

    // Refresh UI
    updateUI();
}

function moveAntagonist() {
    // Narrative-only for now, can be expanded to impact suspicion
    const events = [
        "You feel a cold shiver. Dr. Thorne is nearby.",
        "A temporal shadow flickers in the corner of your eye.",
        "The air hums with a frequency that isn't yours."
    ];
    if (Math.random() > 0.7) {
        window.state.lastResponse += (window.state.lastResponse ? " " : "") + events[Math.floor(Math.random() * events.length)];
    }
}

function triggerParadoxEvent() {
    if (window.state.paradoxScore > 30 && Math.random() > 0.8) {
        const paradoxEvents = [
            "A nearby object flickers out of existence for a second.",
            "You hear your own voice whisper from a future that hasn't happened yet.",
            "The colors of the world bleed together momentarily."
        ];
        window.state.lastResponse += (window.state.lastResponse ? " " : "") + paradoxEvents[Math.floor(Math.random() * paradoxEvents.length)];
        window.state.paradoxScore += 2;
    }
}

function getCurrentState() {
    const [period, state] = window.state.gameState.split('.');
    return gameData[period][state];
}

function updateUI() {
    const state = window.state;
    const currentState = getCurrentState();

    // Check game status (suspicion/paradox) before rendering to handle game over
    checkGameStatus();

    // Update Metrics
    document.getElementById('paradox-score').textContent = `Paradox Score: ${state.paradoxScore}`;
    document.getElementById('suspicion-level').textContent = `Suspicion: ${state.suspicion}%`;

    const extraStats = document.getElementById('stats-extra');
    extraStats.innerHTML = '';
    const [period] = state.gameState.split('.');
    if (period === 'dino' && state.gameState.includes('tall_grass')) {
        extraStats.textContent = `Noise Level: ${state.noiseLevel}/3`;
    } else if (state.gameState === 'core.vortex') {
        extraStats.textContent = `Sync Level: ${state.syncLevel}%`;
    }

    // Paradox Glitch effect
    const gameContainer = document.getElementById('game-container');
    if (state.paradoxScore >= 50) gameContainer.classList.add('paradox-glitch');
    else gameContainer.classList.remove('paradox-glitch');

    // Render Story
    renderStory();

    // Update Inventory
    updateInventoryUI();

    // Update Journal
    updateJournalUI();
}

function checkGameStatus() {
    const state = window.state;
    if (state.gameState.includes('ending') || state.gameState.includes('encounter')) return;

    if (state.paradoxScore >= 100) {
        navigateToState('core.paradox_ending');
    } else if (state.suspicion >= 100) {
        navigateToState('future.antagonist_encounter');
    }

    if (state.gameState.startsWith('dino.tall_grass_move') && state.noiseLevel > 3) {
        navigateToState('dino.tall_grass_fail');
    }
}

function renderStory() {
    const storyContainer = document.getElementById('story-content');
    const feedbackContainer = document.getElementById('narrative-feedback');
    const state = window.state;
    const currentState = getCurrentState();

    storyContainer.innerHTML = '';
    feedbackContainer.innerHTML = '';

    if (state.lastResponse) {
        const p = document.createElement('p');
        p.className = 'dialogue-response';
        p.textContent = state.lastResponse;
        feedbackContainer.appendChild(p);
    }

    const p = document.createElement('p');
    let options;

    if (state.currentDialogue) {
        p.textContent = state.currentDialogue.text;
        options = state.currentDialogue.options;
        if (!options && state.currentDialogue.nextState) {
            options = { 'continue': state.currentDialogue.nextState };
        }
    } else {
        p.textContent = currentState.text;
        options = currentState.options;
    }

    storyContainer.appendChild(p);

    if (options) {
        const ul = document.createElement('ul');
        Object.keys(options).forEach(opt => {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = '#';
            a.textContent = opt;
            a.setAttribute('data-option', opt);
            a.addEventListener('click', (e) => {
                e.preventDefault();
                processChoice(opt);
            });
            li.appendChild(a);
            ul.appendChild(li);
        });
        storyContainer.appendChild(ul);
    }
}

function processChoice(choice) {
    const input = choice.toLowerCase().trim();
    if (!input) return;

    // Clear feedback on new action
    window.state.lastResponse = '';

    let handled = handleGlobalCommands(input);
    if (!handled) handled = handleDialogue(input);
    if (!handled) handled = handleStateOptions(input);

    if (!handled) {
        showError("Invalid command.");
    } else {
        addToChronicle(choice);
        updateUI();
    }
}

function handleGlobalCommands(input) {
    const state = window.state;

    // Dino stealth logic
    if (state.gameState.startsWith('dino.tall_grass')) {
        if (['forward', 'left', 'right'].includes(input)) {
            state.noiseLevel++;
        }
    }

    if (input === 'sync' && state.gameState === 'core.vortex') {
        state.syncLevel += 25;
        if (state.syncLevel >= 100) {
            const dest = state.pendingDestination;
            state.pendingDestination = null;
            state.syncLevel = 0;
            navigateToState(dest);
        } else {
            state.lastResponse = "Synchronizing... " + state.syncLevel + "%";
        }
        return true;
    }

    if (input === 'activate cores' && !getCurrentState().options?.['activate cores']) {
        const hasCores = ['Temporal Core (Dino)', 'Temporal Core (Past)', 'Temporal Core (Future)'].every(c => state.inventory.includes(c));
        if (hasCores && state.gameState === 'core.sphere') {
            navigateToState('core.rift_1');
            return true;
        }
    }

    return false;
}

function handleDialogue(input) {
    const state = window.state;
    const activeDialogue = state.currentDialogue;
    if (!activeDialogue) return false;

    let choice = null;
    if (activeDialogue.options) {
        const key = Object.keys(activeDialogue.options).find(k => k.toLowerCase() === input);
        if (key) choice = activeDialogue.options[key];
    } else {
        const key = Object.keys(activeDialogue).find(k => k.toLowerCase() === input);
        if (key) choice = activeDialogue[key];
    }

    if (!choice && input === 'continue' && activeDialogue.nextState) {
        choice = activeDialogue.nextState;
    }

    if (choice) {
        if (typeof choice === 'string') {
            if (choice.includes('.')) navigateToState(choice);
            else state.currentDialogue = getCurrentState().dialogue[choice];
            return true;
        }

        state.lastResponse = choice.response || choice.text || '';
        if (choice.onChoose) choice.onChoose();
        if (choice.onEnter) choice.onEnter();

        if (choice.nextState) {
            if (choice.nextState.includes('.')) navigateToState(choice.nextState);
            else state.currentDialogue = getCurrentState().dialogue[choice.nextState];
        } else if (choice.options) {
            state.currentDialogue = choice;
        } else {
            state.currentDialogue = null;
        }
        return true;
    }
    return false;
}

function handleStateOptions(input) {
    const state = window.state;
    const currentState = getCurrentState();

    // Calibration puzzle at start
    if (state.gameState === 'core.start' && input === '3141') {
        state.lastResponse = "Sphere calibrated. Energy levels stabilizing.";
        if (!state.memory.includes('calibrated')) state.memory.push('calibrated');
        return true;
    }

    if (currentState.options) {
        const key = Object.keys(currentState.options).find(k => k.toLowerCase() === input);
        if (key) {
            let next = currentState.options[key];
            if (typeof next === 'function') next = next();

            if (next === 'core.start' && state.gameState !== 'core.start' && state.gameState !== null) {
                location.reload();
            } else {
                navigateToState(next);
            }
            return true;
        }
    }

    // Free text puzzle support
    if (currentState.puzzle && input === currentState.puzzle.answer.toLowerCase()) {
        state.lastResponse = currentState.puzzle.successResponse;
        navigateToState(currentState.puzzle.nextState);
        return true;
    }

    return false;
}

function updateInventoryUI() {
    const list = document.getElementById('inventory-list');
    list.innerHTML = '';
    window.state.inventory.forEach(item => {
        const div = document.createElement('div');
        div.textContent = `> ${item}`;
        list.appendChild(div);
    });
}

function updateJournalUI() {
    const display = document.getElementById('journal-display');
    display.innerHTML = '';
    window.state.journal.forEach(entry => {
        const div = document.createElement('div');
        div.textContent = `- ${entry}`;
        display.appendChild(div);
    });
}

function addToChronicle(text) {
    const log = document.getElementById('chronicle-log');
    const div = document.createElement('div');
    div.textContent = `[${new Date().toLocaleTimeString()}] ${text}`;
    log.prepend(div);
}

function showError(msg) {
    const feedback = document.getElementById('narrative-feedback');
    const p = document.createElement('p');
    p.className = 'error-message';
    p.textContent = msg;
    feedback.appendChild(p);
}

// Input listeners
document.getElementById('submit-button').addEventListener('click', () => {
    const val = document.getElementById('user-input').value;
    document.getElementById('user-input').value = '';
    processChoice(val);
});

document.getElementById('user-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        const val = e.target.value;
        e.target.value = '';
        processChoice(val);
    }
});

// Start the game
window.addEventListener('load', () => {
    navigateToState('core.start');
});
