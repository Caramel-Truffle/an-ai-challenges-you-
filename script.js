const storyText = document.getElementById('story-text');
const optionsContainer = document.getElementById('options-container');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const statsExtra = document.getElementById('stats-extra');
const inventoryList = document.getElementById('inventory-list');
const journalList = document.getElementById('journal-list');
const chronicleLog = document.getElementById('chronicle-log');

// Centralized Game State
const state = {
    gameState: 'core.start',
    inventory: [],
    journal: [],
    memory: [], // Session-specific flags (e.g., 'alchemist_password')
    paradoxScore: 0,
    suspicion: 0,
    lastResponse: null,
    currentDialogue: null,
    pendingDestination: null,
    lastState: null,
    // Era-specific metrics
    syncLevel: 0,
    noiseLevel: 0,
    reputation: 50
};

function updateUI() {
    // 0. Chronicle Log (Only when there is a response)
    if (state.lastResponse) {
        const p = document.createElement('p');
        p.textContent = `> ${state.lastResponse}`;
        chronicleLog.prepend(p); // Add new events at the top
        state.lastResponse = null;
    }

    // 1. Metrics
    paradoxScoreDisplay.textContent = `Paradox: ${state.paradoxScore}`;
    suspicionDisplay.textContent = `Suspicion: ${state.suspicion}%`;

    // 2. Glitch effect
    const container = document.getElementById('game-container');
    if (state.paradoxScore >= 50) container.classList.add('paradox-glitch');
    else container.classList.remove('paradox-glitch');

    // 3. Era-specific stats
    statsExtra.innerHTML = '';
    const period = state.gameState.split('.')[0];
    if (period === 'dino' && state.noiseLevel > 0) {
        statsExtra.textContent = `Noise Level: ${state.noiseLevel}/3`;
    } else if (period === 'past') {
        statsExtra.textContent = `Reputation: ${state.reputation}%`;
    } else if (period === 'core' && state.gameState.includes('vortex')) {
        statsExtra.textContent = `Sync: ${state.syncLevel}%`;
    }

    // 4. Inventory
    inventoryList.innerHTML = '';
    state.inventory.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        inventoryList.appendChild(li);
    });

    // 5. Journal
    journalList.innerHTML = '';
    state.journal.forEach(entry => {
        const li = document.createElement('li');
        li.textContent = entry;
        journalList.appendChild(li);
    });

    checkGameOver();
}

function checkGameOver() {
    if (state.paradoxScore >= 100) {
        navigateToState('core.paradox_ending');
    } else if (state.suspicion >= 100 && !state.gameState.includes('ending')) {
        navigateToState('future.antagonist_encounter');
    }
}

function navigateToState(statePath) {
    const [period, node] = statePath.split('.');
    if (gameData[period] && gameData[period][node]) {
        const lastPeriod = state.gameState ? state.gameState.split('.')[0] : null;

        // Vortex redirection logic for era jumps
        if (lastPeriod && period !== lastPeriod && period !== 'core' && lastPeriod !== 'core') {
            state.pendingDestination = statePath;
            state.gameState = 'core.vortex';
            updateStory();
            updateUI();
            return;
        }

        state.gameState = statePath;
        state.currentDialogue = null;

        // Theme management
        const gameContainer = document.getElementById('game-container');
        gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
        if (period === 'dino') gameContainer.classList.add('dino-theme');
        else if (period === 'past') gameContainer.classList.add('past-theme');
        else if (period === 'future') gameContainer.classList.add('future-theme');

        // Reset/init period variables
        if (period === 'dino' && node === 'tall_grass') {
             if (!state.lastState || !state.lastState.startsWith('dino.tall_grass')) {
                 state.noiseLevel = 0;
             }
        }
        state.lastState = statePath;

        const newState = gameData[period][node];
        if (newState.onEnter) {
            newState.onEnter();
        }

        if (newState.dialogue && !newState.options) {
            state.currentDialogue = newState.dialogue.start;
        }

        updateStory();
        updateUI();
    }
}

function getCurrentState() {
    const [period, node] = state.gameState.split('.');
    return gameData[period][node];
}

function handlePuzzleInput(input) {
    const currentState = getCurrentState();
    if (currentState && currentState.puzzle) {
        const puzzle = currentState.puzzle;
        if (input === puzzle.answer.toLowerCase()) {
            state.lastResponse = puzzle.successResponse;
            if (puzzle.onSuccess) puzzle.onSuccess();
            navigateToState(puzzle.nextState);
            return true;
        } else {
            state.lastResponse = "Incorrect sequence. Try again.";
            updateUI(); // Show the failure in log
            return true;
        }
    }
    return false;
}

function handleOption(input) {
    const currentState = getCurrentState();
    if (currentState && currentState.options) {
        // Find option by key (case-insensitive)
        const optionKey = Object.keys(currentState.options).find(k => k.toLowerCase() === input);
        if (optionKey) {
            const next = currentState.options[optionKey];
            if (typeof next === 'function') {
                next(); // If the option is a function, call it directly
            } else {
                navigateToState(next);
            }
            return true;
        }
    }
    return false;
}

const globalCommands = {
    'listen': () => {
        const period = state.gameState.split('.')[0];
        if (period === 'dino') {
            state.lastResponse = "You hear the distant roar of a massive predator and the rustling of high grass.";
        } else if (period === 'past') {
            state.lastResponse = "You hear the clinking of metal on metal and the low murmur of medieval gossip.";
        } else if (period === 'future') {
            state.lastResponse = "You hear the constant hum of data streams and the high-pitched buzz of security drones.";
        } else {
            state.lastResponse = "You hear only the faint hum of the Chronos Sphere.";
        }
    },
    'inspect pedestal': () => {
        if (state.gameState === 'core.start') {
            state.lastResponse = "The pedestal is covered in fine, dust-like circuitry. You notice a small, recessed keypad.";
            navigateToState('core.initialization');
        } else {
            state.lastResponse = "You see nothing of importance on the pedestal.";
        }
    },
    'activate cores': () => {
        const hasAllCores = state.inventory.includes('Temporal Core (Dino)') &&
                           state.inventory.includes('Temporal Core (Past)') &&
                           state.inventory.includes('Temporal Core (Future)');
        const knowsMotive = state.journal.some(entry => entry.includes('Dr. Aris Thorne') && entry.includes('daughter'));

        if (hasAllCores && knowsMotive) {
            navigateToState('core.rift_1');
        } else if (hasAllCores) {
            state.lastResponse = "You have the cores, but you lack the knowledge of WHY you are using them. Search for clues about Dr. Thorne.";
        } else {
            state.lastResponse = "The cores are missing. You cannot initiate the final sequence.";
        }
    }
};

function processInput() {
    const input = userInput.value.toLowerCase().trim();
    if (!input) return;

    // Capture the input for the chronicle log before clearing it
    const inputForLog = input;

    let handled = handlePuzzleInput(input);
    if (!handled) handled = globalCommands[input] ? (globalCommands[input](), true) : false;
    if (!handled) handled = handleOption(input);

    if (!handled) {
        state.lastResponse = `Command '${inputForLog}' not recognized. Try 'listen', 'inspect pedestal', or an option below.`;
    }

    userInput.value = '';
    updateUI();
}

function updateStory() {
    const currentState = getCurrentState();
    storyText.textContent = currentState.text;

    optionsContainer.innerHTML = '';
    if (currentState.options) {
        const ul = document.createElement('ul');
        for (const [key, value] of Object.entries(currentState.options)) {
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
        optionsContainer.appendChild(ul);
    }
}

submitButton.addEventListener('click', processInput);
userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') processInput();
});

navigateToState('core.start');
