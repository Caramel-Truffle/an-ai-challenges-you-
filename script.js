/**
 * CHRONOS_SPHERE_OS v2.0 - Core Engine
 * Manages state, UI synchronization, and temporal logic.
 */

const state = {
    gameState: 'core.start',
    inventory: [],
    paradoxScore: 0,
    suspicion: 0,
    memory: [], // Used for flags and non-item knowledge
    journal: [], // Used for narrative clues
    noiseLevel: 0,
    reputation: 0,
    syncLevel: 0,
    lastResponse: null,
    currentDialogue: null,
    prevState: null,
    pendingDestination: null
};

// Legacy support for gameData.js function hooks
Object.defineProperty(window, 'inventory', { get: () => state.inventory, set: (v) => state.inventory = v });
Object.defineProperty(window, 'journal', { get: () => state.journal, set: (v) => state.journal = v });
Object.defineProperty(window, 'memory', { get: () => state.memory, set: (v) => state.memory = v });
Object.defineProperty(window, 'paradoxScore', { get: () => state.paradoxScore, set: (v) => state.paradoxScore = v });
Object.defineProperty(window, 'suspicion', { get: () => state.suspicion, set: (v) => state.suspicion = v });
Object.defineProperty(window, 'gameState', { get: () => state.gameState, set: (v) => state.gameState = v });

const DOM = {
    story: document.getElementById('story-content'),
    userInput: document.getElementById('user-input'),
    submitBtn: document.getElementById('submit-button'),
    paradoxScore: document.getElementById('paradox-score'),
    paradoxBar: document.getElementById('paradox-bar'),
    suspicionLevel: document.getElementById('suspicion-level'),
    suspicionBar: document.getElementById('suspicion-bar'),
    inventory: document.getElementById('inventory-display'),
    journal: document.getElementById('journal-display'),
    chronicle: document.getElementById('chronicle-log'),
    extraStats: document.getElementById('stats-extra'),
    container: document.getElementById('game-container')
};

/**
 * Main Navigation Function
 */
function navigateToState(statePath) {
    const [period, stateKey] = statePath.split('.');

    if (!gameData[period] || !gameData[period][stateKey]) {
        console.error(`CRITICAL ERROR: Temporal Destination ${statePath} Unreachable.`);
        return;
    }

    state.prevState = state.gameState;
    state.gameState = statePath;
    state.currentDialogue = null;

    // Apply Era Theme
    DOM.container.classList.remove('dino-theme', 'past-theme', 'future-theme');
    if (period === 'dino') DOM.container.classList.add('dino-theme');
    else if (period === 'past') DOM.container.classList.add('past-theme');
    else if (period === 'future') DOM.container.classList.add('future-theme');

    const newState = gameData[period][stateKey];

    // Era-to-Era redirection logic (Temporal Vortex)
    const prevPeriod = state.prevState.split('.')[0];
    if (prevPeriod !== period && prevPeriod !== 'core' && period !== 'core' && statePath !== 'core.vortex') {
        state.pendingDestination = statePath;
        navigateToState('core.vortex');
        return;
    }

    // Handle Prehistoric Noise Reset
    if (statePath === 'dino.tall_grass' && state.prevState !== 'dino.tall_grass_move' && state.prevState !== 'dino.predator_nearby') {
        state.noiseLevel = 0;
    }

    if (newState.onEnter) {
        newState.onEnter();
    }

    // Auto-trigger dialogue if present and no options
    if (newState.dialogue && !newState.options) {
        state.currentDialogue = newState.dialogue.start;
    }

    // Dynamic World Events
    if (!statePath.includes('ending') && !statePath.includes('fail')) {
        moveAntagonist();
        triggerParadoxEvent();
    }

    updateUI();
}

function moveAntagonist() {
    // High suspicion makes the antagonist more active
    if (state.suspicion > 50 && Math.random() > 0.7) {
        addToChronicle("WARNING: Temporal shadow detected nearby.");
    }
}

function triggerParadoxEvent() {
    if (state.paradoxScore > 30 && Math.random() > 0.8) {
        const glitchMsgs = [
            "Reality flickers for a brief second.",
            "You hear a voice from a timeline that no longer exists.",
            "The colors of the world bleed together momentarily.",
            "A phantom object appears and disappears."
        ];
        addToChronicle("PARADOX: " + glitchMsgs[Math.floor(Math.random() * glitchMsgs.length)]);
    }
}

/**
 * UI Sync Logic
 */
function updateUI() {
    // Update Stats
    DOM.paradoxScore.textContent = state.paradoxScore;
    DOM.paradoxBar.style.width = `${Math.min(100, state.paradoxScore)}%`;
    DOM.suspicionLevel.textContent = `${state.suspicion}%`;
    DOM.suspicionBar.style.width = `${Math.min(100, state.suspicion)}%`;

    // Visual Glitch Effect
    if (state.paradoxScore >= 50) DOM.container.classList.add('paradox-glitch');
    else DOM.container.classList.remove('paradox-glitch');

    // Contextual Stats
    updateExtraStats();

    // Inventory & Journal
    renderList(DOM.inventory, state.inventory);
    renderList(DOM.journal, state.journal);

    // Main Story Area
    renderStory();

    checkGameStatus();
}

function updateExtraStats() {
    DOM.extraStats.innerHTML = '';
    const currentPeriod = state.gameState.split('.')[0];

    if (currentPeriod === 'dino' && state.gameState.includes('tall_grass')) {
        addExtraStat('NOISE LEVEL', state.noiseLevel, 3, 'orange');
    } else if (currentPeriod === 'future') {
        addExtraStat('SECURITY HEAT', state.suspicion, 100, 'red');
    } else if (state.gameState === 'core.vortex') {
        addExtraStat('SYNC LEVEL', state.syncLevel, 5, 'cyan');
    }
}

function addExtraStat(label, value, max, colorClass) {
    const div = document.createElement('div');
    div.className = 'stat-row';
    const percent = Math.min(100, (value / max) * 100);
    div.innerHTML = `
        <span>${label}:</span>
        <div class="stat-bar"><div class="bar-fill ${colorClass}" style="width: ${percent}%"></div></div>
        <span>${value}</span>
    `;
    DOM.extraStats.appendChild(div);
}

function renderList(container, items) {
    container.innerHTML = '';
    if (items.length === 0) {
        container.innerHTML = '<p class="system-msg">No data available.</p>';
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

function renderStory() {
    DOM.story.innerHTML = '';

    if (state.lastResponse) {
        const p = document.createElement('p');
        p.className = 'dialogue-response';
        p.textContent = state.lastResponse;
        DOM.story.appendChild(p);
        // We keep lastResponse until the next action usually,
        // but here we clear it after rendering once to avoid duplication on re-renders
        // Actually, we'll clear it in processInput
    }

    const currentState = getCurrentState();
    if (!currentState) return;

    const p = document.createElement('p');
    let options = null;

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

    DOM.story.appendChild(p);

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
                DOM.userInput.value = key;
                processInput();
            });
            li.appendChild(a);
            ul.appendChild(li);
        }
        DOM.story.appendChild(ul);
    }

    // Scroll to bottom
    DOM.story.scrollTop = DOM.story.scrollHeight;
}

function addToChronicle(msg) {
    const entry = document.createElement('div');
    entry.className = 'chronicle-entry';
    const time = new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    entry.textContent = `[${time}] ${msg}`;
    DOM.chronicle.prepend(entry);
}

/**
 * Input Processing
 */
const GLOBAL_COMMANDS = {
    'sync': () => {
        if (state.gameState === 'core.vortex') {
            state.syncLevel++;
            state.lastResponse = "Synchronizing temporal harmonics...";
            if (state.syncLevel >= 5) {
                const dest = state.pendingDestination || 'core.sphere';
                state.syncLevel = 0;
                state.pendingDestination = null;
                navigateToState(dest);
            }
        } else {
            state.lastResponse = "Synchronization is only required during era transitions.";
        }
    },
    'listen': () => {
        if (state.gameState.startsWith('dino.tall_grass')) {
            if (state.gameState === 'dino.predator_nearby') {
                state.lastResponse = "The clicking is almost rhythmic. It's right in front of you.";
            } else {
                state.lastResponse = "You hear heavy footfalls to the left and the rustle of small reptiles to the right.";
            }
        } else {
            state.lastResponse = "You focus your senses. The ambient noise of the era surrounds you.";
        }
    },
    'inspect pedestal': () => {
        if (state.gameState === 'core.start') {
            navigateToState('core.initialization');
        }
    },
    'activate cores': () => {
        const hasCores = state.inventory.includes('Temporal Core (Dino)') &&
                         state.inventory.includes('Temporal Core (Past)') &&
                         state.inventory.includes('Temporal Core (Future)');
        const knowsMotive = state.journal.some(j => j.toLowerCase().includes('daughter') && j.toLowerCase().includes('thorne'));

        if (hasCores && knowsMotive && (state.gameState === 'core.sphere' || state.gameState === 'future.leave')) {
            navigateToState('core.rift_1');
        } else if (hasCores && (state.gameState === 'core.sphere' || state.gameState === 'future.leave')) {
            state.lastResponse = "The cores hum, but they lack the emotional resonance needed to bridge the rift. You need more than just power; you need understanding.";
        } else {
            state.lastResponse = "You do not have all the required temporal cores.";
        }
    }
};

function processInput() {
    const input = DOM.userInput.value.toLowerCase().trim();
    if (!input) return;

    // Reset last response before processing
    const responseBefore = state.lastResponse;
    state.lastResponse = null;

    let handled = false;

    // 1. Global Commands
    if (GLOBAL_COMMANDS[input]) {
        GLOBAL_COMMANDS[input]();
        handled = true;
    }

    // 2. Puzzle Logic
    if (!handled) {
        handled = handlePuzzle(input);
    }

    // 3. Dialogue Logic
    if (!handled && state.currentDialogue) {
        handled = handleDialogue(input);
    }

    // 4. Option Logic
    if (!handled) {
        handled = handleOption(input);
    }

    if (handled) {
        addToChronicle(`INPUT: ${input}`);
        if (state.lastResponse) addToChronicle(`OUTPUT: ${state.lastResponse}`);
        DOM.userInput.value = '';
        updateUI();
    } else {
        state.lastResponse = responseBefore; // Restore if nothing happened
        flashError();
    }
}

function handlePuzzle(input) {
    const currentState = getCurrentState();
    if (currentState && currentState.puzzle) {
        if (input === currentState.puzzle.answer.toLowerCase()) {
            state.lastResponse = currentState.puzzle.successResponse;
            navigateToState(currentState.puzzle.nextState);
            return true;
        }
    }
    return false;
}

function handleDialogue(input) {
    const dialogue = state.currentDialogue;
    let choice = null;

    if (dialogue.options) {
        const key = Object.keys(dialogue.options).find(k => k.toLowerCase() === input);
        if (key) choice = dialogue.options[key];
    } else {
        const key = Object.keys(dialogue).find(k => k.toLowerCase() === input);
        if (key) choice = dialogue[key];
    }

    if (!choice && input === 'continue' && dialogue.nextState) {
        choice = dialogue.nextState;
    }

    if (choice) {
        if (typeof choice === 'string') {
            if (choice.includes('.')) navigateToState(choice);
            else state.currentDialogue = getCurrentState().dialogue[choice];
            return true;
        }

        state.lastResponse = choice.response || choice.text;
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

function handleOption(input) {
    const currentState = getCurrentState();
    if (!currentState || !currentState.options) return false;

    const key = Object.keys(currentState.options).find(k => k.toLowerCase() === input);
    if (key) {
        let next = currentState.options[key];
        if (typeof next === 'function') next = next();

        if (next === 'start' || next === 'core.start') {
            location.reload();
        } else {
            navigateToState(next);
        }
        return true;
    }
    return false;
}

function getCurrentState() {
    const [period, key] = state.gameState.split('.');
    return gameData[period] ? gameData[period][key] : null;
}

function checkGameStatus() {
    if (state.paradoxScore >= 100) navigateToState('core.paradox_ending');
    else if (state.suspicion >= 100 && !state.gameState.includes('ending') && !state.gameState.includes('encounter')) {
        navigateToState('future.antagonist_encounter');
    }
}

function flashError() {
    DOM.userInput.style.color = 'var(--neon-red)';
    setTimeout(() => DOM.userInput.style.color = 'var(--text-color)', 500);
}

// Event Listeners
DOM.submitBtn.addEventListener('click', processInput);
DOM.userInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') processInput(); });

// Bootstrap
window.onload = () => {
    addToChronicle("Chronos OS initialized. Searching for pilot...");
    navigateToState('core.start');
};
