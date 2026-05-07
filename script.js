// State Management
window.state = {
    gameState: 'core.start',
    inventory: [],
    journal: [],
    memory: [],
    paradoxScore: 0,
    suspicion: 0,
    lastResponse: null,
    currentDialogue: null,
    prevState: null,
    syncLevel: 0,
    pendingDestination: null,
    noiseLevel: 0
};

// Global references for gameData.js logic compatibility
Object.defineProperty(window, 'inventory', {
    get: () => window.state.inventory,
    set: (val) => { window.state.inventory = val; }
});
Object.defineProperty(window, 'journal', {
    get: () => window.state.journal,
    set: (val) => { window.state.journal = val; }
});
Object.defineProperty(window, 'memory', {
    get: () => window.state.memory,
    set: (val) => { window.state.memory = val; }
});
Object.defineProperty(window, 'paradoxScore', {
    get: () => window.state.paradoxScore,
    set: (val) => { window.state.paradoxScore = val; }
});
Object.defineProperty(window, 'suspicion', {
    get: () => window.state.suspicion,
    set: (val) => { window.state.suspicion = val; }
});
Object.defineProperty(window, 'lastResponse', {
    get: () => window.state.lastResponse,
    set: (val) => { window.state.lastResponse = val; }
});

// UI Elements
const storyEl = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const statsExtra = document.getElementById('stats-extra');
const inventoryDisplay = document.getElementById('inventory-display');
const journalDisplay = document.getElementById('journal-display');
const chronicleLog = document.getElementById('chronicle-log');

function updateUI() {
    renderStory();
    updateInventory();
    updateJournal();
    updateChronicle();
    checkGameStatus();

    // Paradox/Suspicion
    paradoxDisplay.textContent = `Paradox: ${window.state.paradoxScore}`;
    suspicionDisplay.textContent = `Suspicion: ${window.state.suspicion}%`;

    const gameContainer = document.getElementById('game-container');
    if (window.state.paradoxScore >= 50) gameContainer.classList.add('paradox-glitch');
    else gameContainer.classList.remove('paradox-glitch');

    // Extra Stats
    statsExtra.innerHTML = '';
    if (window.state.gameState.startsWith('dino')) {
        statsExtra.textContent = `Noise: ${window.state.noiseLevel}/3`;
    } else if (window.state.gameState === 'core.vortex') {
        statsExtra.textContent = `Sync: ${window.state.syncLevel}%`;
    }
}

function renderStory() {
    storyEl.innerHTML = '';

    if (window.state.lastResponse) {
        const p = document.createElement('p');
        p.classList.add('dialogue-response');
        p.textContent = window.state.lastResponse;
        storyEl.appendChild(p);
    }

    const [period, state] = window.state.gameState.split('.');
    const currentState = gameData[period][state];

    const p = document.createElement('p');
    let options = {};

    if (window.state.currentDialogue) {
        p.textContent = window.state.currentDialogue.text;
        options = window.state.currentDialogue.options || {};
        if (!window.state.currentDialogue.options && window.state.currentDialogue.nextState) {
            options = { 'continue': window.state.currentDialogue.nextState };
        }
    } else {
        p.textContent = currentState.text;
        options = currentState.options || {};
    }
    storyEl.appendChild(p);

    if (options) {
        const ul = document.createElement('ul');
        for (const [key, value] of Object.entries(options)) {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = '#';
            a.textContent = key;
            a.setAttribute('data-option', key);
            a.addEventListener('click', (e) => {
                e.preventDefault();
                userInput.value = key;
                processInput();
            });
            li.appendChild(a);
            ul.appendChild(li);
        }
        storyEl.appendChild(ul);
    }
}

function updateInventory() {
    inventoryDisplay.innerHTML = '';
    if (window.state.inventory.length === 0) {
        inventoryDisplay.textContent = 'No assets acquired.';
    } else {
        const ul = document.createElement('ul');
        window.state.inventory.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            ul.appendChild(li);
        });
        inventoryDisplay.appendChild(ul);
    }
}

function updateJournal() {
    journalDisplay.innerHTML = '';
    if (window.state.journal.length === 0) {
        journalDisplay.textContent = 'Journal is empty.';
    } else {
        const ul = document.createElement('ul');
        window.state.journal.forEach(entry => {
            const li = document.createElement('li');
            li.textContent = entry;
            ul.appendChild(li);
        });
        journalDisplay.appendChild(ul);
    }
}

function updateChronicle() {
    // Keep only last 10 entries for performance
}

function addToChronicle(text) {
    const entry = document.createElement('div');
    entry.className = 'chronicle-entry';
    entry.textContent = `> ${text}`;
    chronicleLog.prepend(entry);
    if (chronicleLog.childNodes.length > 15) {
        chronicleLog.removeChild(chronicleLog.lastChild);
    }
}

function checkGameStatus() {
    if (window.state.gameState.includes('ending') || window.state.gameState.includes('encounter')) return;

    if (window.state.paradoxScore >= 100) {
        navigateToState('core.paradox_ending');
    } else if (window.state.suspicion >= 100) {
        navigateToState('future.antagonist_encounter');
    }
}

function navigateToState(statePath) {
    const [period, state] = statePath.split('.');
    if (!gameData[period] || !gameData[period][state]) {
        console.error("Invalid state:", statePath);
        return;
    }

    // Era-to-era travel redirection
    const currentPeriod = window.state.gameState.split('.')[0];
    if (period !== 'core' && currentPeriod !== 'core' && currentPeriod !== period && statePath !== 'core.vortex') {
        console.log(`Redirecting to vortex. Current: ${currentPeriod}, Target: ${period}`);
        window.state.pendingDestination = statePath;
        window.state.syncLevel = 0;
        navigateToState('core.vortex');
        return;
    }

    const oldState = window.state.gameState;
    window.state.prevState = oldState;
    window.state.gameState = statePath;
    window.state.currentDialogue = null;

    const gameContainer = document.getElementById('game-container');
    gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
    if (period === 'dino') gameContainer.classList.add('dino-theme');
    if (period === 'past') gameContainer.classList.add('past-theme');
    if (period === 'future') gameContainer.classList.add('future-theme');

    const newState = gameData[period][state];

    // Dino era stealth reset
    if (statePath === 'dino.tall_grass' && oldState !== 'dino.tall_grass_move' && oldState !== 'dino.predator_nearby') {
        window.state.noiseLevel = 0;
    }

    if (newState.onEnter) newState.onEnter();

    // Future era suspicion
    if (period === 'future' && state !== 'intro' && !state.includes('fail')) {
        window.state.suspicion = Math.min(100, window.state.suspicion + 2);
    }

    // Temporal Events
    if (!statePath.includes('ending') && statePath !== 'core.start' && statePath !== 'core.vortex') {
        moveAntagonist();
        triggerParadoxEvent();
    }

    // Only reload if we are explicitly restarting from an ending or other state
    if (statePath === 'core.start' && oldState !== 'core.start' && oldState !== null) {
        location.reload();
    }

    updateUI();
}

function moveAntagonist() {
    const r = Math.random();
    if (r < 0.15) {
        const messages = [
            "You see a hooded figure watching you from the shadows.",
            "A familiar silhouette vanishes around a corner.",
            "You feel a cold shiver; someone is tracking your temporal signature.",
            "A distant ripple in the air suggests another traveler just left this area."
        ];
        const msg = messages[Math.floor(Math.random() * messages.length)];
        window.state.lastResponse = (window.state.lastResponse ? window.state.lastResponse + " " : "") + msg;
        window.state.suspicion = Math.min(100, window.state.suspicion + 5);
    }
}

function triggerParadoxEvent() {
    const r = Math.random();
    if (r < 0.1) {
        const events = [
            "A nearby object flickers in and out of existence.",
            "You hear your own voice whispering from nowhere.",
            "The colors of the world shift violently for a split second.",
            "A localized time loop causes a bird to fly backwards repeatedly."
        ];
        const event = events[Math.floor(Math.random() * events.length)];
        window.state.lastResponse = (window.state.lastResponse ? window.state.lastResponse + " " : "") + event;
        window.state.paradoxScore += 10;
    }
}

function processInput() {
    const input = userInput.value.trim().toLowerCase();
    userInput.value = '';
    if (!input) return;

    window.state.lastResponse = null;
    addToChronicle(input);

    // Global Commands
    if (input === 'sync' && window.state.gameState === 'core.vortex') {
        window.state.syncLevel += 25;
        if (window.state.syncLevel >= 100) {
            navigateToState(window.state.pendingDestination);
        } else {
            window.state.lastResponse = "Synchronizing temporal coordinates...";
            updateUI();
        }
        return;
    }

    if (input === 'activate cores') {
        const hasDino = window.state.inventory.includes('Temporal Core (Dino)');
        const hasPast = window.state.inventory.includes('Temporal Core (Past)');
        const hasFuture = window.state.inventory.includes('Temporal Core (Future)');

        const [period, state] = window.state.gameState.split('.');
        const currentState = gameData[period][state];

        // Yield to state-specific options if they exist
        if (currentState.options && currentState.options['activate cores']) {
            // Let it fall through to option handler
        } else if (hasDino && hasPast && hasFuture) {
            navigateToState('core.sphere');
            return;
        }
    }

    const [period, state] = window.state.gameState.split('.');
    const currentState = gameData[period][state];

    // Handle Puzzle/Dialogue/Options
    let handled = false;

    // 1. Puzzle check
    if (currentState.puzzle) {
        if (input === currentState.puzzle.answer.toLowerCase()) {
            window.state.lastResponse = currentState.puzzle.successResponse;
            navigateToState(currentState.puzzle.nextState);
            handled = true;
        }
    }

    // 2. Dialogue check
    if (!handled && window.state.currentDialogue) {
        const dialogue = window.state.currentDialogue;
        const optionKey = Object.keys(dialogue.options || {}).find(k => k.toLowerCase() === input);
        if (optionKey) {
            const choice = dialogue.options[optionKey];
            handleChoice(choice);
            handled = true;
        } else if (input === 'continue' && dialogue.nextState) {
            handleChoice(dialogue.nextState);
            handled = true;
        }
    }

    // 3. State Options check
    if (!handled && currentState.options) {
        const optionKey = Object.keys(currentState.options).find(k => k.toLowerCase() === input);
        if (optionKey) {
            const choice = currentState.options[optionKey];
            handleChoice(choice);
            handled = true;
        }
    }

    if (!handled) {
        window.state.lastResponse = "Command not recognized.";
        updateUI();
    }
}

function handleChoice(choice) {
    if (typeof choice === 'string') {
        if (choice.includes('.')) {
            navigateToState(choice);
        } else {
            const [period, state] = window.state.gameState.split('.');
            window.state.currentDialogue = gameData[period][state].dialogue[choice];
            updateUI();
        }
    } else {
        if (choice.response) window.state.lastResponse = choice.response;
        if (choice.onChoose) choice.onChoose();
        if (choice.nextState) {
            if (choice.nextState.includes('.')) navigateToState(choice.nextState);
            else {
                const [period, state] = window.state.gameState.split('.');
                window.state.currentDialogue = gameData[period][state].dialogue[choice.nextState];
                updateUI();
            }
        } else {
            window.state.currentDialogue = null;
            updateUI();
        }
    }
}

submitButton.addEventListener('click', processInput);
userInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') processInput(); });

// Start Game
navigateToState('core.start');
