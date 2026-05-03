const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const inventoryList = document.getElementById('inventory-list');
const journalList = document.getElementById('journal-list');
const chronicleLog = document.getElementById('chronicle-log');
const statsExtra = document.getElementById('stats-extra');

// Global state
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

// Proxies for gameData.js compatibility
Object.defineProperty(window, 'inventory', { get: () => window.state.inventory, set: (v) => window.state.inventory = v });
Object.defineProperty(window, 'journal', { get: () => window.state.journal, set: (v) => window.state.journal = v });
Object.defineProperty(window, 'memory', { get: () => window.state.memory, set: (v) => window.state.memory = v });
Object.defineProperty(window, 'paradoxScore', { get: () => window.state.paradoxScore, set: (v) => window.state.paradoxScore = v });
Object.defineProperty(window, 'suspicion', { get: () => window.state.suspicion, set: (v) => window.state.suspicion = v });
Object.defineProperty(window, 'gameState', { get: () => window.state.gameState, set: (v) => window.state.gameState = v });

function navigateToState(statePath) {
    const [period, state] = statePath.split('.');
    if (gameData[period] && gameData[period][state]) {
        window.state.prevState = window.state.gameState;
        window.state.gameState = statePath;
        window.state.currentDialogue = null;

        // Reset era-specific stats if moving to a new era
        const prevPeriod = window.state.prevState.split('.')[0];
        if (prevPeriod !== period) {
            window.state.noiseLevel = 0;
            if (period !== 'core' && prevPeriod !== 'core') {
                // Moving between eras via vortex
                window.state.paradoxScore += 10;
            }
        }

        // Apply theme
        const gameContainer = document.getElementById('game-container');
        gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
        if (period === 'dino') gameContainer.classList.add('dino-theme');
        else if (period === 'past') gameContainer.classList.add('past-theme');
        else if (period === 'future') gameContainer.classList.add('future-theme');

        const newState = gameData[period][state];
        if (newState.onEnter) {
            newState.onEnter();
        }

        // Noise level reset logic
        if (statePath === 'dino.tall_grass' && window.state.prevState !== 'dino.tall_grass_move' && window.state.prevState !== 'dino.predator_nearby') {
            window.state.noiseLevel = 0;
        }

        if (period === 'future' && state !== 'intro' && !state.includes('fail') && !state.includes('ending')) {
            window.state.suspicion = Math.min(100, window.state.suspicion + 2);
        }

        updateUI();
        addToChronicle(`Arrived at ${statePath}`);
    } else {
        console.error(`State not found: ${statePath}`);
    }
}

function getCurrentState() {
    const [period, state] = window.state.gameState.split('.');
    return gameData[period][state];
}

function updateUI() {
    checkGameStatus();
    renderStory();
    updateInventory();
    updateJournal();
    updateStats();
    updateChronicle();
}

function checkGameStatus() {
    if (window.state.gameState.includes('ending') || window.state.gameState.includes('encounter')) return;

    if (window.state.paradoxScore >= 100) {
        navigateToState('core.paradox_ending');
    } else if (window.state.suspicion >= 100) {
        navigateToState('future.antagonist_encounter');
    }
}

function renderStory() {
    story.innerHTML = '';

    if (window.state.lastResponse) {
        const resp = document.createElement('p');
        resp.className = 'dialogue-response';
        resp.textContent = window.state.lastResponse;
        story.appendChild(resp);
        // Chronicle the response too
        addToChronicle(`Response: ${window.state.lastResponse}`);
        window.state.lastResponse = null;
    }

    const currentState = getCurrentState();
    const p = document.createElement('p');
    let options = null;

    if (window.state.currentDialogue) {
        p.textContent = window.state.currentDialogue.text;
        options = window.state.currentDialogue.options;
        if (!options && window.state.currentDialogue.nextState) {
            options = { 'continue': window.state.currentDialogue.nextState };
        }
    } else {
        p.textContent = currentState.text;
        options = currentState.options;
    }

    story.appendChild(p);

    if (options) {
        const list = document.createElement('ul');
        for (const key in options) {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.textContent = key;
            a.dataset.option = key;
            a.addEventListener('click', (e) => {
                e.preventDefault();
                userInput.value = key;
                processInput();
            });
            li.appendChild(a);
            list.appendChild(li);
        }
        story.appendChild(list);
    }
}

function updateInventory() {
    inventoryList.innerHTML = '';
    window.state.inventory.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        inventoryList.appendChild(li);
    });
}

function updateJournal() {
    journalList.innerHTML = '';
    window.state.journal.forEach(entry => {
        const li = document.createElement('li');
        li.textContent = entry;
        journalList.appendChild(li);
    });
}

function updateStats() {
    paradoxScoreDisplay.textContent = `Paradox Score: ${window.state.paradoxScore}`;
    suspicionDisplay.textContent = `Suspicion: ${window.state.suspicion}%`;

    const gameContainer = document.getElementById('game-container');
    if (window.state.paradoxScore >= 50) {
        gameContainer.classList.add('paradox-glitch');
    } else {
        gameContainer.classList.remove('paradox-glitch');
    }

    statsExtra.innerHTML = '';
    if (window.state.gameState.startsWith('dino')) {
        statsExtra.textContent = `Noise Level: ${window.state.noiseLevel}/3`;
    } else if (window.state.gameState === 'core.vortex') {
        statsExtra.textContent = `Sync Level: ${window.state.syncLevel}%`;
    }
}

function addToChronicle(msg) {
    const log = window.state.chronicle || [];
    log.push(msg);
    window.state.chronicle = log;
}

function updateChronicle() {
    chronicleLog.innerHTML = '';
    const log = window.state.chronicle || [];
    // Show last 20 entries
    log.slice(-20).forEach(entry => {
        const div = document.createElement('div');
        div.className = 'log-entry';
        div.textContent = entry;
        chronicleLog.appendChild(div);
    });
    chronicleLog.scrollTop = chronicleLog.scrollHeight;
}

const globalCommands = {
    'listen': () => {
        const state = window.state.gameState;
        if (state.startsWith('dino.tall_grass')) {
            window.state.lastResponse = "You hold your breath. Rustling comes from the " + (Math.random() > 0.5 ? "left" : "right") + ".";
        } else {
            window.state.lastResponse = "The ambient sounds of the era fill your ears.";
        }
    },
    'activate cores': () => {
        if (window.state.gameState === 'core.sphere') {
            const hasCores = ['Temporal Core (Dino)', 'Temporal Core (Past)', 'Temporal Core (Future)'].every(c => window.state.inventory.includes(c));
            if (hasCores) {
                navigateToState('core.rift_1');
            } else {
                window.state.lastResponse = "The pedestal remains dark. You are missing pieces of the puzzle.";
            }
        }
    },
    'sync': () => {
        if (window.state.gameState === 'core.vortex') {
            window.state.syncLevel = Math.min(100, window.state.syncLevel + 25);
            window.state.lastResponse = `Synchronization improved to ${window.state.syncLevel}%.`;
            if (window.state.syncLevel >= 100) {
                navigateToState(window.state.pendingDestination || 'core.sphere');
            }
        }
    }
};

function processInput() {
    const input = userInput.value.toLowerCase().trim();
    if (!input) return;

    addToChronicle(`> ${input}`);
    userInput.value = '';

    // 1. Global Commands
    if (globalCommands[input]) {
        globalCommands[input]();
        updateUI();
        return;
    }

    // 2. State-specific Puzzles (Free text)
    const currentState = getCurrentState();
    if (currentState.puzzle) {
        if (input === currentState.puzzle.answer.toLowerCase()) {
            window.state.lastResponse = currentState.puzzle.successResponse;
            navigateToState(currentState.puzzle.nextState);
            return;
        }
    }

    // 3. Dialogue
    if (handleDialogue(input)) {
        updateUI();
        return;
    }

    // 4. Options
    if (handleOptions(input)) {
        updateUI();
        return;
    }

    // Invalid input
    window.state.lastResponse = "Invalid command.";
    updateUI();
}

function handleDialogue(input) {
    const source = window.state.currentDialogue || (getCurrentState().dialogue ? getCurrentState().dialogue.start : null);
    if (!source) return false;

    // Direct mapping or options
    let choice = null;
    if (source.options) {
        const key = Object.keys(source.options).find(k => k.toLowerCase() === input);
        if (key) choice = source.options[key];
    } else {
        const key = Object.keys(source).find(k => k.toLowerCase() === input);
        if (key) choice = source[key];
    }

    if (!choice && input === 'continue' && source.nextState) {
        choice = source.nextState;
    }

    if (choice) {
        if (typeof choice === 'string') {
            if (choice.includes('.')) navigateToState(choice);
            else window.state.currentDialogue = getCurrentState().dialogue[choice];
            return true;
        }

        window.state.lastResponse = choice.response || choice.text;
        if (choice.onChoose) choice.onChoose();
        if (choice.nextState) {
            if (choice.nextState.includes('.')) navigateToState(choice.nextState);
            else window.state.currentDialogue = getCurrentState().dialogue[choice.nextState];
        } else if (choice.options) {
            window.state.currentDialogue = choice;
        } else {
            window.state.currentDialogue = null;
        }
        return true;
    }
    return false;
}

function handleOptions(input) {
    const options = getCurrentState().options;
    if (!options) return false;

    const key = Object.keys(options).find(k => k.toLowerCase() === input);
    if (key) {
        const choice = options[key];
        if (choice === 'start' || choice === 'core.start') {
            location.reload();
        } else {
            let next = typeof choice === 'function' ? choice() : choice;

            // Era travel redirection via vortex
            const period = next.split('.')[0];
            const currentPeriod = window.state.gameState.split('.')[0];
            if (period !== currentPeriod && period !== 'core' && currentPeriod !== 'core') {
                window.state.pendingDestination = next;
                window.state.syncLevel = 0;
                navigateToState('core.vortex');
            } else {
                navigateToState(next);
            }
        }
        return true;
    }
    return false;
}

submitButton.addEventListener('click', processInput);
userInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') processInput(); });

navigateToState('core.start');
