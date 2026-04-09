const storyDisplay = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const inventoryDisplay = document.getElementById('inventory-display');
const journalDisplay = document.getElementById('journal-display');
const statsExtra = document.getElementById('stats-extra');
const chronicleLog = document.getElementById('chronicle-log');

const state = {
    gameState: 'core.start',
    inventory: [],
    journal: [],
    memory: [],
    paradoxScore: 0,
    suspicion: 0,
    noiseLevel: 0,
    reputation: 50,
    syncLevel: 0,
    lastResponse: null,
    currentDialogue: null,
    pendingDestination: null
};

// Global compatibility for gameData.js
Object.defineProperty(window, 'state', { get: () => state });
Object.defineProperty(window, 'inventory', { get: () => state.inventory, set: (v) => state.inventory = v });
Object.defineProperty(window, 'journal', { get: () => state.journal, set: (v) => state.journal = v });
Object.defineProperty(window, 'memory', { get: () => state.memory, set: (v) => state.memory = v });
Object.defineProperty(window, 'paradoxScore', { get: () => state.paradoxScore, set: (v) => state.paradoxScore = v });
Object.defineProperty(window, 'suspicion', { get: () => state.suspicion, set: (v) => state.suspicion = v });
Object.defineProperty(window, 'gameState', { get: () => state.gameState, set: (v) => state.gameState = v });

function navigateToState(statePath) {
    const [period, node] = statePath.split('.');
    if (gameData[period] && gameData[period][node]) {
        const prevState = state.gameState;
        state.gameState = statePath;
        state.currentDialogue = null;

        // Theme management
        const gameContainer = document.getElementById('game-container');
        gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
        if (period === 'dino') gameContainer.classList.add('dino-theme');
        else if (period === 'past') gameContainer.classList.add('past-theme');
        else if (period === 'future') gameContainer.classList.add('future-theme');

        // Contextual resets
        if (statePath === 'dino.tall_grass' && prevState !== 'dino.tall_grass_move' && prevState !== 'dino.predator_nearby') {
            state.noiseLevel = 0;
        }

        const newState = gameData[period][node];
        if (newState.onEnter) {
            newState.onEnter();
        }

        if (newState.dialogue && !newState.options) {
            state.currentDialogue = newState.dialogue.start;
        }

        // Future suspicion gain
        if (period === 'future' && node !== 'intro' && !node.includes('fail') && !node.includes('ending')) {
            state.suspicion = Math.min(100, state.suspicion + 2);
        }

        updateUI();
        updateStory();
    } else {
        console.error(`State not found: ${statePath}`);
    }
}

function getCurrentState() {
    const [period, node] = state.gameState.split('.');
    return gameData[period][node];
}

function updateUI() {
    // Primary Stats
    paradoxScoreDisplay.textContent = `Paradox: ${state.paradoxScore}`;
    suspicionDisplay.textContent = `Suspicion: ${state.suspicion}%`;

    const gameContainer = document.getElementById('game-container');
    if (state.paradoxScore >= 50) {
        gameContainer.classList.add('paradox-glitch');
    } else {
        gameContainer.classList.remove('paradox-glitch');
    }

    // Secondary Stats
    statsExtra.innerHTML = '';
    const [period] = state.gameState.split('.');
    if (period === 'dino' && state.gameState.includes('tall_grass')) {
        statsExtra.textContent = `Noise Level: ${state.noiseLevel}/3`;
    } else if (period === 'past') {
        statsExtra.textContent = `Reputation: ${state.reputation}%`;
    } else if (state.gameState === 'core.vortex') {
        statsExtra.textContent = `Sync Level: ${state.syncLevel}%`;
    }

    // Inventory
    inventoryDisplay.innerHTML = '';
    if (state.inventory.length > 0) {
        const ul = document.createElement('ul');
        state.inventory.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            ul.appendChild(li);
        });
        inventoryDisplay.appendChild(ul);
    }

    // Journal
    journalDisplay.innerHTML = '';
    if (state.journal.length > 0) {
        const ul = document.createElement('ul');
        state.journal.forEach(entry => {
            const li = document.createElement('li');
            li.textContent = entry;
            ul.appendChild(li);
        });
        journalDisplay.appendChild(ul);
    }

    checkGameOver();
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

function addToChronicle(input, response) {
    const entry = document.createElement('div');
    entry.className = 'chronicle-entry';

    if (input) {
        const inputEl = document.createElement('div');
        inputEl.className = 'chronicle-input';
        inputEl.textContent = `> ${input}`;
        entry.appendChild(inputEl);
    }

    if (response) {
        const respEl = document.createElement('div');
        respEl.className = 'chronicle-response';
        respEl.textContent = response;
        entry.appendChild(respEl);
    }

    chronicleLog.prepend(entry);
}

const commands = {
    'listen': () => {
        if (state.gameState.startsWith('dino.tall_grass') || state.gameState === 'dino.predator_nearby') {
            if (state.gameState === 'dino.predator_nearby') {
                state.lastResponse = "You hear heavy breathing and clicking sounds directly ahead. DON'T GO FORWARD.";
            } else {
                state.lastResponse = "You hear rustling to the left. It sounds like something big.";
            }
        } else {
            state.lastResponse = "You hear the natural sounds of the era.";
        }
    },
    'activate cores': () => {
        const hasAllCores = state.inventory.includes('Temporal Core (Dino)') &&
                          state.inventory.includes('Temporal Core (Past)') &&
                          state.inventory.includes('Temporal Core (Future)');
        const knowsMotive = state.journal.some(j => j.includes('Dr. Aris Thorne') && j.includes('Elara'));

        if (state.gameState === 'core.start' || state.gameState === 'core.sphere') {
            if (hasAllCores && knowsMotive) {
                navigateToState('core.rift_1');
            } else {
                state.lastResponse = "The cores remain dormant. You lack the necessary components or knowledge to activate them.";
            }
        }
    }
};

function processInput() {
    const input = userInput.value.toLowerCase().trim();
    if (!input) return;

    // Capture response before clearing
    const responseBefore = state.lastResponse;
    state.lastResponse = null;

    let handled = false;

    // 1. Global Commands
    if (commands[input]) {
        commands[input]();
        handled = true;
    }

    // 2. Dialogue / Puzzles
    if (!handled) {
        handled = handleDialogue(input);
    }

    // 3. State Options
    if (!handled) {
        handled = handleOptions(input);
    }

    if (!handled) {
        const currentState = getCurrentState();
        if (currentState && currentState.puzzle && currentState.puzzle.answer === input) {
            state.lastResponse = currentState.puzzle.successResponse;
            if (currentState.puzzle.nextState) navigateToState(currentState.puzzle.nextState);
            handled = true;
        }
    }

    if (!handled) {
        const error = document.createElement('p');
        error.className = 'error-message';
        error.textContent = 'Invalid command.';
        storyDisplay.appendChild(error);
        setTimeout(() => error.remove(), 2000);
    } else {
        const finalResponse = state.lastResponse || responseBefore;
        addToChronicle(input, finalResponse);
        userInput.value = '';
        updateUI();
        updateStory();
    }
}

function handleDialogue(input) {
    const activeDialogue = state.currentDialogue;
    if (!activeDialogue) return false;

    let choice = null;
    if (activeDialogue.options) {
        const key = Object.keys(activeDialogue.options).find(k => k.toLowerCase() === input);
        if (key) choice = activeDialogue.options[key];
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
        return true;
    }
    return false;
}

function handleOptions(input) {
    const currentState = getCurrentState();
    if (!currentState.options) return false;

    const key = Object.keys(currentState.options).find(k => k.toLowerCase() === input);
    if (key) {
        let next = currentState.options[key];
        if (typeof next === 'function') next = next();

        if (next === 'core.start') location.reload();
        else navigateToState(next);
        return true;
    }
    return false;
}

function updateStory() {
    storyDisplay.innerHTML = '';

    if (state.lastResponse) {
        const p = document.createElement('p');
        p.style.color = 'var(--accent-color)';
        p.textContent = state.lastResponse;
        storyDisplay.appendChild(p);
    }

    const current = getCurrentState();
    if (!current) return;

    const p = document.createElement('p');
    let options = null;

    if (state.currentDialogue) {
        p.textContent = state.currentDialogue.text;
        options = state.currentDialogue.options;
        if (!options && state.currentDialogue.nextState) options = { 'continue': state.currentDialogue.nextState };
    } else {
        p.textContent = current.text;
        options = current.options;
    }

    storyDisplay.appendChild(p);

    if (options) {
        const ul = document.createElement('ul');
        for (const opt in options) {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = '#';
            a.textContent = opt;
            a.setAttribute('data-option', opt.toLowerCase());
            a.addEventListener('click', (e) => {
                e.preventDefault();
                userInput.value = opt;
                processInput();
            });
            li.appendChild(a);
            ul.appendChild(li);
        }
        storyDisplay.appendChild(ul);
    }
}

submitButton.addEventListener('click', processInput);
userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') processInput();
});

navigateToState('core.start');
