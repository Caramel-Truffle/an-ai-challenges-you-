// Core Game Elements
const storyArea = document.getElementById('main-story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');

// Metrics
const paradoxBar = document.getElementById('paradox-bar');
const paradoxScoreText = document.getElementById('paradox-score');
const suspicionBar = document.getElementById('suspicion-bar');
const suspicionLevelText = document.getElementById('suspicion-level');
const statsExtra = document.getElementById('stats-extra');

// Display Panels
const inventoryDisplay = document.getElementById('inventory-display');
const journalDisplay = document.getElementById('journal-display');
const chronicleLog = document.getElementById('chronicle-log');

// Global State
const state = {
    gameState: 'core.start',
    prevState: null,
    inventory: [],
    journal: [],
    memory: [], // session flags
    paradoxScore: 0,
    suspicion: 0,

    // Context-specific metrics
    noiseLevel: 0,
    syncLevel: 0,
    reputation: 0,

    lastResponse: null,
    currentDialogue: null,
    pendingDestination: null // Used for vortex travel
};

// Compatibility Layer for gameData.js functions
// Some gameData.js functions might reference global variables directly.
Object.defineProperty(window, 'inventory', {
    get: () => state.inventory,
    set: (val) => { state.inventory = val; updateUI(); }
});
Object.defineProperty(window, 'journal', {
    get: () => state.journal,
    set: (val) => { state.journal = val; updateUI(); }
});
Object.defineProperty(window, 'memory', {
    get: () => state.memory,
    set: (val) => { state.memory = val; updateUI(); }
});
Object.defineProperty(window, 'paradoxScore', {
    get: () => state.paradoxScore,
    set: (val) => { state.paradoxScore = val; updateUI(); }
});
Object.defineProperty(window, 'suspicion', {
    get: () => state.suspicion,
    set: (val) => { state.suspicion = val; updateUI(); }
});
// Global helper for gameData navigation
window.navigateToState = navigateToState;

/**
 * Main Navigation Function
 */
function navigateToState(statePath) {
    let [period, key] = statePath.split('.');

    // Era-to-Era redirection (vortex stabilization)
    const currentPeriod = state.gameState.split('.')[0];
    if (currentPeriod !== 'core' && period !== 'core' && currentPeriod !== period) {
        state.pendingDestination = statePath;
        state.syncLevel = 0;
        statePath = 'core.vortex';
        [period, key] = statePath.split('.');
        state.paradoxScore += 10;
    }

    if (!gameData[period] || !gameData[period][key]) {
        console.error(`Invalid state transition: ${statePath}`);
        return;
    }

    state.prevState = state.gameState;
    state.gameState = statePath;
    state.currentDialogue = null;

    const gameContainer = document.getElementById('game-container');
    gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
    if (period === 'dino') gameContainer.classList.add('dino-theme');
    if (period === 'past') gameContainer.classList.add('past-theme');
    if (period === 'future') gameContainer.classList.add('future-theme');

    const newState = gameData[period][key];

    // Era-specific stat resets
    if (statePath === 'dino.tall_grass' && state.prevState !== 'dino.tall_grass_move' && state.prevState !== 'dino.predator_nearby') {
        state.noiseLevel = 0;
    }

    // Auto-increase suspicion in the future
    if (period === 'future' && !statePath.includes('fail') && statePath !== 'future.intro') {
        state.suspicion = Math.min(100, state.suspicion + 2);
    }

    if (newState.onEnter) {
        newState.onEnter();
    }

    if (newState.dialogue && !newState.options) {
        state.currentDialogue = newState.dialogue.start || newState;
    }

    updateUI();
    triggerParadoxEvent();
    moveAntagonist();
}

function getCurrentState() {
    const [period, key] = state.gameState.split('.');
    return gameData[period][key];
}

/**
 * UI Refresh Logic
 */
function updateUI() {
    // Story & Interaction
    renderStory();

    // Inventory
    inventoryDisplay.innerHTML = '';
    const invList = document.createElement('ul');
    state.inventory.forEach(item => {
        const li = document.createElement('li');
        li.textContent = `> ${item}`;
        invList.appendChild(li);
    });
    inventoryDisplay.appendChild(invList);

    // Journal
    journalDisplay.innerHTML = '';
    const journalList = document.createElement('ul');
    state.journal.forEach(entry => {
        const li = document.createElement('li');
        li.textContent = `• ${entry}`;
        journalList.appendChild(li);
    });
    journalDisplay.appendChild(journalList);

    // Metrics
    paradoxScoreText.textContent = state.paradoxScore;
    paradoxBar.style.width = `${Math.min(100, state.paradoxScore)}%`;
    suspicionLevelText.textContent = `${state.suspicion}%`;
    suspicionBar.style.width = `${Math.min(100, state.suspicion)}%`;

    // Extra Stats
    statsExtra.innerHTML = '';
    const currentPeriod = state.gameState.split('.')[0];
    if (currentPeriod === 'dino' && state.gameState.includes('tall_grass')) {
        renderStat('NOISE LEVEL', state.noiseLevel, 4, 'noise-bar');
    } else if (state.gameState === 'core.vortex') {
        renderStat('SYNC STABILITY', state.syncLevel, 100, 'sync-bar');
    }

    // Paradox Glitch
    const gameContainer = document.getElementById('game-container');
    if (state.paradoxScore >= 50) gameContainer.classList.add('paradox-glitch');
    else gameContainer.classList.remove('paradox-glitch');

    // Death Checks
    checkGameStatus();
}

function renderStat(label, value, max, id) {
    const row = document.createElement('div');
    row.className = 'stat-row';
    const percent = (value / max) * 100;
    row.innerHTML = `
        <span>${label}:</span>
        <div class="stat-bar-bg"><div id="${id}" class="stat-bar" style="width: ${percent}%; background-color: var(--accent-color)"></div></div>
        <div style="text-align: right; font-size: 0.8rem;">${value} / ${max}</div>
    `;
    statsExtra.appendChild(row);
}

function renderStory() {
    storyArea.innerHTML = '';

    if (state.lastResponse) {
        const resp = document.createElement('p');
        resp.className = 'dialogue-response';
        resp.textContent = state.lastResponse;
        storyArea.appendChild(resp);
        // Chronicle Log update
        const logEntry = document.createElement('div');
        logEntry.className = 'log-entry';
        logEntry.textContent = state.lastResponse;
        chronicleLog.prepend(logEntry);
        state.lastResponse = null;
    }

    const currentState = getCurrentState();
    const storyText = state.currentDialogue ? (state.currentDialogue.text || currentState.text) : currentState.text;
    const p = document.createElement('p');
    p.textContent = storyText;
    storyArea.appendChild(p);

    // Render Options
    let options = state.currentDialogue ? (state.currentDialogue.options || state.currentDialogue.dialogue) : currentState.options;

    // Auto-continue for dialogue nodes with nextState but no options
    if (!options && state.currentDialogue && state.currentDialogue.nextState) {
        options = { 'continue': state.currentDialogue.nextState };
    }

    if (options) {
        const ul = document.createElement('ul');
        for (const [key, target] of Object.entries(options)) {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = '#';
            a.textContent = `[ ${key.toUpperCase()} ]`;
            a.dataset.option = key;
            a.addEventListener('click', (e) => {
                e.preventDefault();
                handleAction(key);
            });
            li.appendChild(a);
            ul.appendChild(li);
        }
        storyArea.appendChild(ul);
    }
}

/**
 * Logic Systems
 */
function handleAction(input) {
    input = input.toLowerCase().trim();
    if (!input) return;

    const currentState = getCurrentState();

    // 1. Check State Options (Yielding to local logic)
    if (currentState.options) {
        const match = Object.keys(currentState.options).find(k => k.toLowerCase() === input);
        if (match) {
            let target = currentState.options[match];
            if (typeof target === 'function') target = target();

            if (target === 'start' || target === 'core.start') {
                location.reload();
            } else {
                navigateToState(target);
            }
            return;
        }
    }

    // 2. Check Dialogue
    if (handleDialogue(input)) return;

    // 3. Check Puzzles (Free text)
    if (handlePuzzleInput(input)) return;

    // 4. Check Global Commands
    if (handleGlobalCommands(input)) return;

    // Invalid input feedback
    userInput.classList.add('error-shake');
    setTimeout(() => userInput.classList.remove('error-shake'), 400);
}

function handleGlobalCommands(input) {
    if (input === 'listen') {
        if (state.gameState.startsWith('dino.tall_grass')) {
            state.lastResponse = state.gameState === 'dino.predator_nearby' ?
                "Heavy breathing and clicking sounds directly ahead. Dangerous." :
                "Rustling ferns to the left. Something large is moving there.";
        } else {
            state.lastResponse = "You focus on your surroundings. The timeline hums with a faint, background frequency.";
        }
        updateUI();
        return true;
    }

    if (input === 'sync' && state.gameState === 'core.vortex') {
        state.syncLevel += 25;
        state.lastResponse = "You recalibrate the Chronos Sphere. Synchronization increasing.";
        if (state.syncLevel >= 100) {
            state.lastResponse = "Temporal synchronization complete. Arriving at destination...";
            navigateToState(state.pendingDestination);
        } else {
            updateUI();
        }
        return true;
    }

    if (input === 'activate cores' && (state.gameState === 'core.start' || state.gameState === 'core.sphere')) {
        const hasAllCores = state.inventory.includes('Temporal Core (Dino)') &&
                          state.inventory.includes('Temporal Core (Past)') &&
                          state.inventory.includes('Temporal Core (Future)');
        const knowsMotive = state.journal.some(j => j.toLowerCase().includes('aris thorne') && j.toLowerCase().includes('daughter'));

        if (hasAllCores && knowsMotive) {
            navigateToState('core.rift_1');
            return true;
        } else if (hasAllCores) {
            state.lastResponse = "The cores hum with power, but without knowing the full truth behind Thorne's actions, you cannot properly focus their energy.";
            updateUI();
            return true;
        }
    }

    return false;
}

function handlePuzzleInput(input) {
    const currentState = getCurrentState();
    if (currentState.puzzle) {
        if (input === currentState.puzzle.answer.toLowerCase()) {
            state.lastResponse = currentState.puzzle.successResponse;
            navigateToState(currentState.puzzle.nextState);
            return true;
        }
    }
    return false;
}

function handleDialogue(input) {
    if (!state.currentDialogue) return false;

    let options = state.currentDialogue.options;
    if (!options && state.currentDialogue.dialogue) options = state.currentDialogue.dialogue;
    if (!options && state.currentDialogue.nextState && input === 'continue') {
        const next = state.currentDialogue.nextState;
        if (next.includes('.')) navigateToState(next);
        else state.currentDialogue = getCurrentState().dialogue[next];
        updateUI();
        return true;
    }

    if (options) {
        const match = Object.keys(options).find(k => k.toLowerCase() === input);
        if (match) {
            const choice = options[match];
            if (typeof choice === 'string') {
                if (choice.includes('.')) navigateToState(choice);
                else state.currentDialogue = getCurrentState().dialogue[choice];
            } else {
                state.lastResponse = choice.text || choice.response;
                if (choice.onChoose) choice.onChoose();
                if (choice.onEnter) choice.onEnter();

                if (choice.nextState) {
                    if (choice.nextState.includes('.')) navigateToState(choice.nextState);
                    else state.currentDialogue = getCurrentState().dialogue[choice.nextState];
                } else if (choice.dialogue || choice.options) {
                    state.currentDialogue = choice;
                } else {
                    state.currentDialogue = null;
                }
            }
            updateUI();
            return true;
        }
    }
    return false;
}

function checkGameStatus() {
    if (state.gameState.includes('ending') || state.gameState.includes('encounter')) return;
    if (state.paradoxScore >= 100) navigateToState('core.paradox_ending');
    else if (state.suspicion >= 100) navigateToState('future.antagonist_encounter');
}

function triggerParadoxEvent() {
    // Random paradox spikes based on score
    if (state.paradoxScore > 20 && Math.random() < (state.paradoxScore / 200)) {
        state.paradoxScore += 5;
        // Visual feedback?
    }
}

function moveAntagonist() {
    // Dr. Thorne moves closer as suspicion rises
}

// Event Listeners
submitButton.addEventListener('click', () => {
    handleAction(userInput.value);
    userInput.value = '';
});

userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        handleAction(userInput.value);
        userInput.value = '';
    }
});

// Start the game
navigateToState('core.start');
