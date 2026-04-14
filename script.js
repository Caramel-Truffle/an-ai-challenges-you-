// Core Game State
const state = {
    gameState: 'core.start',
    inventory: [],
    journal: [],
    memory: [],
    paradoxScore: 0,
    suspicion: 0,
    reputation: 0, // Medieval era specific
    noiseLevel: 0, // Dino era specific
    syncLevel: 0,  // Vortex specific
    prevState: null,
    pendingDestination: null,
    lastResponse: null,
    currentDialogue: null
};

// Sync state with global window for gameData.js functions compatibility
Object.defineProperty(window, 'state', { get: () => state });
Object.defineProperty(window, 'inventory', { get: () => state.inventory, set: (val) => state.inventory = val });
Object.defineProperty(window, 'journal', { get: () => state.journal, set: (val) => state.journal = val });
Object.defineProperty(window, 'memory', { get: () => state.memory, set: (val) => state.memory = val });
Object.defineProperty(window, 'paradoxScore', { get: () => state.paradoxScore, set: (val) => state.paradoxScore = val });
Object.defineProperty(window, 'suspicion', { get: () => state.suspicion, set: (val) => state.suspicion = val });

// DOM Elements
const storyText = document.getElementById('story-text');
const optionsContainer = document.getElementById('options-container');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const statsExtra = document.getElementById('stats-extra');
const inventoryDisplay = document.getElementById('inventory-display');
const journalDisplay = document.getElementById('journal-display');
const chronicleLog = document.getElementById('chronicle-log');

function navigateToState(statePath) {
    const [period, stateKey] = statePath.split('.');
    if (!gameData[period] || !gameData[period][stateKey]) {
        console.error(`State not found: ${statePath}`);
        return;
    }

    // Logic for era transitions
    const currentPeriod = state.gameState.split('.')[0];
    if (period !== currentPeriod && currentPeriod !== 'core' && period !== 'core') {
        state.pendingDestination = statePath;
        statePath = 'core.vortex';
        state.syncLevel = 0;
        state.paradoxScore += 10;
        const [vPeriod, vState] = statePath.split('.');
        state.prevState = state.gameState;
        state.gameState = statePath;
    } else {
        state.prevState = state.gameState;
        state.gameState = statePath;
    }

    state.currentDialogue = null;

    // Reset era-specific stats if moving to new era
    if (statePath === 'dino.tall_grass' && state.prevState !== 'dino.tall_grass_move' && state.prevState !== 'dino.predator_nearby') {
        state.noiseLevel = 0;
    }

    const newState = getCurrentState();

    // Apply Era Theme
    const gameContainer = document.getElementById('game-container');
    gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
    if (period === 'dino') gameContainer.classList.add('dino-theme');
    else if (period === 'past') gameContainer.classList.add('past-theme');
    else if (period === 'future') gameContainer.classList.add('future-theme');

    if (newState.onEnter) {
        newState.onEnter();
    }

    updateUI();
}

function getCurrentState() {
    const [period, stateKey] = state.gameState.split('.');
    return gameData[period][stateKey];
}

function updateUI() {
    const currentState = getCurrentState();

    // Update basic stats
    paradoxDisplay.textContent = state.paradoxScore;
    suspicionDisplay.textContent = `${state.suspicion}%`;

    // Paradox glitch effect
    const gameContainer = document.getElementById('game-container');
    if (state.paradoxScore >= 50) {
        gameContainer.classList.add('paradox-glitch');
    } else {
        gameContainer.classList.remove('paradox-glitch');
    }

    // Update era-specific stats
    statsExtra.innerHTML = '';
    const period = state.gameState.split('.')[0];
    if (period === 'dino' && state.gameState.includes('tall_grass')) {
        statsExtra.innerHTML = `<div class="stat-row"><span>Noise:</span><span>${state.noiseLevel}/3</span></div>`;
    } else if (period === 'past') {
        statsExtra.innerHTML = `<div class="stat-row"><span>Reputation:</span><span>${state.reputation}</span></div>`;
    } else if (state.gameState === 'core.vortex') {
        statsExtra.innerHTML = `<div class="stat-row"><span>Sync:</span><span>${state.syncLevel}%</span></div>`;
    }

    // Update Inventory
    inventoryDisplay.innerHTML = '<ul>' + state.inventory.map(item => `<li>${item}</li>`).join('') + '</ul>';

    // Update Journal
    journalDisplay.innerHTML = '<ul>' + state.journal.map(item => `<li>${item}</li>`).join('') + '</ul>';

    // Update Story and Options
    storyText.innerHTML = '';
    if (state.lastResponse) {
        const respP = document.createElement('p');
        respP.style.color = 'var(--neon-cyan)';
        respP.style.fontStyle = 'italic';
        respP.textContent = `> ${state.lastResponse}`;
        storyText.appendChild(respP);
    }

    const mainP = document.createElement('p');
    let options = {};

    if (state.currentDialogue) {
        mainP.textContent = state.currentDialogue.text;
        options = state.currentDialogue.options || {};
        if (!state.currentDialogue.options && state.currentDialogue.nextState) {
            options = { 'continue': state.currentDialogue.nextState };
        }
    } else {
        mainP.textContent = currentState.text;
        options = currentState.options || {};
    }
    storyText.appendChild(mainP);

    optionsContainer.innerHTML = '';
    const ul = document.createElement('ul');
    for (const [label, target] of Object.entries(options)) {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = '#';
        a.textContent = label;
        a.setAttribute('data-option', label);
        a.addEventListener('click', (e) => {
            e.preventDefault();
            handleAction(label);
        });
        li.appendChild(a);
        ul.appendChild(li);
    }
    optionsContainer.appendChild(ul);

    // Check game over
    if (state.paradoxScore >= 100) navigateToState('core.paradox_ending');
    else if (state.suspicion >= 100) navigateToState('core.antagonist_wins_ending');
}

function addToChronicle(text) {
    const entry = document.createElement('div');
    entry.className = 'log-entry';
    entry.textContent = text;
    chronicleLog.prepend(entry);
}

function handleAction(input) {
    const inputLower = input.toLowerCase().trim();
    if (!inputLower) return;

    const responseBefore = state.lastResponse;
    state.lastResponse = null;

    // 1. Global Commands
    if (inputLower === 'listen') {
        if (state.gameState.includes('dino.tall_grass')) {
            state.lastResponse = "You hear rustling. It's close.";
        } else {
            state.lastResponse = "You hear only the ambient sounds of this era.";
        }
    } else if (inputLower === 'activate cores') {
        const hasCores = state.inventory.includes('Temporal Core (Dino)') &&
                         state.inventory.includes('Temporal Core (Past)') &&
                         state.inventory.includes('Temporal Core (Future)');
        const knowsMotive = state.journal.some(j => j.toLowerCase().includes('daughter') || j.toLowerCase().includes('elara'));
        if (hasCores && knowsMotive) {
            navigateToState('core.rift_1');
            return;
        } else {
            state.lastResponse = "The cores remain dormant. You lack either the components or the understanding of why you are doing this.";
        }
    }

    // 2. State Options
    if (!state.lastResponse) {
        const currentState = getCurrentState();
        let options = state.currentDialogue ? (state.currentDialogue.options || {}) : (currentState.options || {});

        // Handle 'continue' shortcut
        if (!state.currentDialogue?.options && state.currentDialogue?.nextState && inputLower === 'continue') {
            options = { 'continue': state.currentDialogue.nextState };
        }

        const optionKey = Object.keys(options).find(k => k.toLowerCase() === inputLower);
        if (optionKey) {
            const action = options[optionKey];
            if (typeof action === 'function') {
                const result = action();
                if (typeof result === 'string') navigateToState(result);
            } else if (typeof action === 'string') {
                if (action.includes('.')) {
                    navigateToState(action);
                } else if (currentState.dialogue && currentState.dialogue[action]) {
                    state.currentDialogue = currentState.dialogue[action];
                }
            }
        } else if (currentState.puzzle && inputLower === currentState.puzzle.answer.toLowerCase()) {
            // 3. Puzzle Input
            state.lastResponse = currentState.puzzle.successResponse;
            navigateToState(currentState.puzzle.nextState);
        } else {
            // Check for dialogue if not in explicit options
            if (!state.currentDialogue && currentState.dialogue && currentState.dialogue[inputLower]) {
                state.currentDialogue = currentState.dialogue[inputLower];
            } else {
                state.lastResponse = "Command not recognized.";
            }
        }
    }

    if (state.lastResponse && state.lastResponse !== "Command not recognized.") {
        addToChronicle(state.lastResponse);
    } else if (inputLower) {
        addToChronicle(inputLower);
    }

    updateUI();
    userInput.value = '';
}

submitButton.addEventListener('click', () => handleAction(userInput.value));
userInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') handleAction(userInput.value); });

// Initialize
navigateToState('core.start');
