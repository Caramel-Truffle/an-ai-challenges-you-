const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');

// Centralized State
window.state = {
    gameState: 'core.start',
    inventory: [],
    journal: [],
    memory: [],
    paradoxScore: 0,
    suspicion: 0,
    syncLevel: 0,
    noiseLevel: 0,
    lastResponse: null,
    currentDialogue: null,
    prevState: null,
    pendingDestination: null,
    chronicle: []
};

// Create live-synced globals for gameData compatibility
['inventory', 'journal', 'memory', 'paradoxScore', 'suspicion', 'lastResponse'].forEach(key => {
    Object.defineProperty(window, key, {
        get: () => window.state[key],
        set: (val) => { window.state[key] = val; }
    });
});

// UI Elements
const ui = {
    paradox: document.getElementById('paradox-score'),
    suspicion: document.getElementById('suspicion-level'),
    extra: document.getElementById('stats-extra'),
    inventory: document.getElementById('inventory-display'),
    journal: document.getElementById('journal-display'),
    chronicle: document.getElementById('chronicle-log'),
    container: document.getElementById('game-container')
};

function updateUI() {
    // Basic stats
    ui.paradox.textContent = `Paradox Score: ${window.state.paradoxScore}`;
    ui.suspicion.textContent = `Suspicion: ${window.state.suspicion}%`;

    // Context-specific stats
    const period = window.state.gameState.split('.')[0];
    if (period === 'dino') {
        ui.extra.textContent = `Noise Level: ${window.state.noiseLevel}/3`;
    } else if (window.state.gameState === 'core.vortex') {
        ui.extra.textContent = `Sync Level: ${window.state.syncLevel}%`;
    } else {
        ui.extra.textContent = '';
    }

    // Paradox effects
    if (window.state.paradoxScore >= 50) {
        ui.container.classList.add('paradox-glitch');
    } else {
        ui.container.classList.remove('paradox-glitch');
    }

    // Lists
    renderList(ui.inventory, window.state.inventory);
    renderList(ui.journal, window.state.journal);

    checkGameStatus();
}

function renderList(container, items) {
    container.innerHTML = '';
    if (items.length === 0) {
        container.innerHTML = '<em>None</em>';
        return;
    }
    const ul = document.createElement('ul');
    items.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        ul.appendChild(li);
    });
    container.appendChild(ul);
}

function addToChronicle(text) {
    if (!text) return;
    window.state.chronicle.unshift(text);
    if (window.state.chronicle.length > 20) window.state.chronicle.pop();

    ui.chronicle.innerHTML = '';
    window.state.chronicle.forEach(entry => {
        const div = document.createElement('div');
        div.textContent = entry;
        ui.chronicle.appendChild(div);
    });
}

function checkGameStatus() {
    if (window.state.gameState.includes('ending') || window.state.gameState.includes('encounter')) return;

    if (window.state.paradoxScore >= 100) {
        navigateToState('core.paradox_ending');
    } else if (window.state.suspicion >= 100) {
        navigateToState('future.antagonist_encounter');
    }
}

function moveAntagonist() {
    if (window.state.gameState.includes('ending') || window.state.gameState.includes('encounter')) return;

    // Antagonist moves closer based on suspicion
    if (Math.random() * 100 < window.state.suspicion) {
        const msg = "A chill runs down your spine. You feel like you're being watched...";
        window.state.lastResponse = window.state.lastResponse ? window.state.lastResponse + " " + msg : msg;
    }
}

function triggerParadoxEvent() {
    if (window.state.paradoxScore > 40 && Math.random() > 0.7) {
        const events = [
            "The air around you flickers. You see a version of yourself walking by, then vanishing.",
            "Your hands momentarily become translucent.",
            "A nearby object spontaneously combusts then reverts to normal.",
            "You hear voices from another era whispering your name."
        ];
        const msg = events[Math.floor(Math.random() * events.length)];
        window.state.lastResponse = window.state.lastResponse ? window.state.lastResponse + " " + msg : msg;
        window.state.paradoxScore += 5;
    }
}

function navigateToState(statePath) {
    const [period, state] = statePath.split('.');
    if (!gameData[period] || !gameData[period][state]) {
        console.error(`State not found: ${statePath}`);
        return;
    }

    // Reset game logic
    if ((statePath === 'core.start' || state === 'restart' || state === 'start_over') && window.state.prevState !== null) {
        location.reload();
        return;
    }

    window.state.prevState = window.state.gameState;
    window.state.gameState = statePath;
    window.state.currentDialogue = null;

    // Apply theme
    ui.container.classList.remove('dino-theme', 'past-theme', 'future-theme');
    if (period === 'dino') ui.container.classList.add('dino-theme');
    else if (period === 'past') ui.container.classList.add('past-theme');
    else if (period === 'future') ui.container.classList.add('future-theme');

    const newState = gameData[period][state];

    // Era specific reset logic
    if (period === 'dino' && state === 'tall_grass' && window.state.prevState !== 'dino.tall_grass_move') {
        window.state.noiseLevel = 0;
    }

    if (newState.onEnter) newState.onEnter();

    // Narrative redirection for era-to-era travel
    const prevPeriod = window.state.prevState ? window.state.prevState.split('.')[0] : null;
    if (prevPeriod && prevPeriod !== period && period !== 'core' && prevPeriod !== 'core') {
        window.state.pendingDestination = statePath;
        window.state.gameState = 'core.vortex';
        window.state.syncLevel = 0;
        window.state.paradoxScore += 10; // Temporal strain
    }

    // Future era movement penalty
    if (period === 'future' && state !== 'intro' && !state.includes('fail')) {
        window.state.suspicion = Math.min(100, window.state.suspicion + 5);
    }

    // Pre-render checks
    if (!window.state.gameState.includes('ending')) {
        moveAntagonist();
        triggerParadoxEvent();
    }

    renderStory();
    updateUI();
}

function renderStory() {
    story.innerHTML = '';
    const state = gameData[window.state.gameState.split('.')[0]][window.state.gameState.split('.')[1]];

    if (window.state.lastResponse) {
        const p = document.createElement('p');
        p.className = 'dialogue-response';
        p.textContent = window.state.lastResponse;
        story.appendChild(p);
        addToChronicle(window.state.lastResponse);
        window.state.lastResponse = null;
    }

    const p = document.createElement('p');
    let options = {};

    if (window.state.currentDialogue) {
        p.textContent = window.state.currentDialogue.text;
        options = window.state.currentDialogue.options || {};
        if (!window.state.currentDialogue.options && window.state.currentDialogue.nextState) {
            options = { 'continue': window.state.currentDialogue.nextState };
        }
    } else {
        p.textContent = state.text;
        options = state.options || {};
    }

    story.appendChild(p);

    if (options) {
        const ul = document.createElement('ul');
        for (const [key, value] of Object.entries(options)) {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = '#';
            a.textContent = key;
            a.dataset.option = key;
            a.onclick = (e) => {
                e.preventDefault();
                userInput.value = key;
                processInput();
            };
            li.appendChild(a);
            ul.appendChild(li);
        }
        story.appendChild(ul);
    }
}

function processInput() {
    const input = userInput.value.toLowerCase().trim();
    userInput.value = '';
    if (!input) return;

    let handled = false;

    // 1. Global Commands / Special Puzzles
    const [period, stateKey] = window.state.gameState.split('.');
    const currentState = gameData[period][stateKey];

    if (input === 'sync' && window.state.gameState === 'core.vortex') {
        window.state.syncLevel += 25;
        if (window.state.syncLevel >= 100) {
            navigateToState(window.state.pendingDestination);
        } else {
            window.state.lastResponse = "Synchronizing... Stabilization at " + window.state.syncLevel + "%.";
            renderStory();
        }
        handled = true;
    } else if (input === 'activate cores' && window.state.gameState === 'core.sphere') {
        const hasDino = window.state.inventory.includes('Temporal Core (Dino)');
        const hasPast = window.state.inventory.includes('Temporal Core (Past)');
        const hasFuture = window.state.inventory.includes('Temporal Core (Future)');

        // Don't shadow state-specific 'activate cores' if they exist (though we handle it here globally for convenience)
        if (hasDino && hasPast && hasFuture) {
            navigateToState('core.rift_1');
            handled = true;
        } else {
            window.state.lastResponse = "You lack the necessary cores to stabilize the rift.";
            handled = true;
        }
    } else if (currentState.puzzle && currentState.puzzle.answer === input) {
        window.state.lastResponse = currentState.puzzle.successResponse;
        navigateToState(currentState.puzzle.nextState);
        handled = true;
    }

    // 2. State Options
    if (!handled) {
        const [period, stateKey] = window.state.gameState.split('.');
        const currentState = gameData[period][stateKey];

        let options = window.state.currentDialogue ? (window.state.currentDialogue.options || {}) : (currentState.options || {});
        if (window.state.currentDialogue && !window.state.currentDialogue.options && window.state.currentDialogue.nextState) {
            options = { 'continue': window.state.currentDialogue.nextState };
        }

        const match = Object.keys(options).find(k => k.toLowerCase() === input);
        if (match) {
            let next = options[match];

            // Handle complex choice objects in dialogue
            if (typeof next === 'object' && next !== null && !Array.isArray(next)) {
                if (next.onChoose) next.onChoose();
                window.state.lastResponse = next.response || next.text;

                if (next.nextState) {
                    if (next.nextState.includes('.')) {
                        navigateToState(next.nextState);
                    } else {
                        window.state.currentDialogue = currentState.dialogue[next.nextState];
                    }
                } else if (next.options) {
                    window.state.currentDialogue = next;
                } else {
                    window.state.currentDialogue = null;
                }
            } else if (typeof next === 'function') {
                navigateToState(next());
            } else if (typeof next === 'string') {
                if (next.includes('.')) {
                    navigateToState(next);
                } else if (currentState.dialogue && currentState.dialogue[next]) {
                    window.state.currentDialogue = currentState.dialogue[next];
                } else {
                    // Fallback for simple string options
                    navigateToState(next);
                }
            }
            handled = true;
        }
    }

    if (!handled) {
        const err = document.createElement('p');
        err.className = 'error-message';
        err.textContent = "Unrecognized command or option.";
        story.appendChild(err);
    } else {
        updateUI();
        renderStory();
    }
}

submitButton.onclick = processInput;
userInput.onkeydown = (e) => { if (e.key === 'Enter') processInput(); };

// Start the game
navigateToState('core.start');
