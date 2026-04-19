const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');

// Centralized state object
const state = {
    gameState: 'core.start',
    inventory: [],
    paradoxScore: 0,
    suspicion: 0,
    memory: [],
    journal: [],
    lastResponse: null,
    currentDialogue: null,
    syncLevel: 0,
    noiseLevel: 0,
    pendingDestination: null,
    prevState: null
};

// Global syncing for gameData.js functions
Object.keys(state).forEach(key => {
    Object.defineProperty(window, key, {
        get: () => state[key],
        set: (value) => { state[key] = value; }
    });
});

function navigateToState(statePath) {
    state.prevState = state.gameState;
    const [period, stateKey] = statePath.split('.');

    // Era-to-era travel logic
    const currentPeriod = state.gameState.split('.')[0];
    if (period !== 'core' && currentPeriod !== 'core' && period !== currentPeriod) {
        state.pendingDestination = statePath;
        state.gameState = 'core.vortex';
        state.paradoxScore += 10;
        updateUI();
        return;
    }

    if (gameData[period] && gameData[period][stateKey]) {
        state.gameState = statePath;
        state.currentDialogue = null;

        const newState = gameData[period][stateKey];

        // Prehistoric noise reset
        if (statePath === 'dino.tall_grass' && state.prevState !== 'dino.tall_grass_move' && state.prevState !== 'dino.predator_nearby') {
            state.noiseLevel = 0;
        }

        if (newState.onEnter) {
            newState.onEnter();
        }

        if (newState.dialogue && !newState.options) {
            state.currentDialogue = newState.dialogue.start;
        }

        // Future era specific logic
        if (period === 'future' && stateKey !== 'intro' && !stateKey.includes('fail')) {
            state.suspicion = Math.min(100, state.suspicion + 2);
        }

        updateUI();
    } else {
        console.error(`State not found: ${statePath}`);
    }
}

function getCurrentState() {
    const [period, stateKey] = state.gameState.split('.');
    return gameData[period] ? gameData[period][stateKey] : null;
}

function updateUI() {
    // Theme application
    const [period] = state.gameState.split('.');
    const gameContainer = document.getElementById('game-container');
    gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
    if (period === 'dino') gameContainer.classList.add('dino-theme');
    else if (period === 'past') gameContainer.classList.add('past-theme');
    else if (period === 'future') gameContainer.classList.add('future-theme');

    // Paradox Glitch
    if (state.paradoxScore >= 50) {
        gameContainer.classList.add('paradox-glitch');
    } else {
        gameContainer.classList.remove('paradox-glitch');
    }

    // Update Stats
    document.getElementById('paradox-score').textContent = `Paradox: ${state.paradoxScore}`;
    document.getElementById('suspicion-level').textContent = `Suspicion: ${state.suspicion}%`;

    // Extra Stats
    const statsExtra = document.getElementById('stats-extra');
    statsExtra.innerHTML = '';
    if (period === 'dino' && state.gameState.includes('tall_grass')) {
        statsExtra.textContent = `Noise Level: ${state.noiseLevel}/3`;
    } else if (state.gameState === 'core.vortex') {
        statsExtra.textContent = `Sync Level: ${state.syncLevel}%`;
    }

    // Update Assets
    const inventoryDisplay = document.getElementById('inventory-display');
    inventoryDisplay.innerHTML = '<h3>Inventory</h3>';
    state.inventory.forEach(item => {
        const div = document.createElement('div');
        div.textContent = item;
        inventoryDisplay.appendChild(div);
    });

    const journalDisplay = document.getElementById('journal-display');
    journalDisplay.innerHTML = '<h3>Journal</h3>';
    state.journal.forEach(entry => {
        const div = document.createElement('div');
        div.textContent = entry;
        journalDisplay.appendChild(div);
    });

    // Update Chronicle Log
    if (state.lastResponse) {
        const log = document.getElementById('chronicle-log');
        const entry = document.createElement('div');
        entry.className = 'log-entry';
        entry.textContent = `> ${state.lastResponse}`;
        log.prepend(entry);
        state.lastResponse = null;
    }

    checkGameStatus();
    renderStory();
}

function checkGameStatus() {
    if (state.gameState.includes('ending') || state.gameState.includes('encounter')) return;

    if (state.paradoxScore >= 100) {
        navigateToState('core.paradox_ending');
    } else if (state.suspicion >= 100) {
        navigateToState('future.antagonist_encounter');
    }
}

function renderStory() {
    story.innerHTML = '';
    const currentState = getCurrentState();
    if (!currentState) return;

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

    story.appendChild(p);

    const optionsSource = options || (state.currentDialogue ? null : currentState.dialogue);
    if (optionsSource) {
        const optionsList = document.createElement('ul');
        for (const option in optionsSource) {
            const listItem = document.createElement('li');
            const link = document.createElement('a');
            link.href = '#';
            link.textContent = option;
            link.dataset.option = option;
            link.addEventListener('click', (e) => {
                e.preventDefault();
                userInput.value = option;
                processInput();
            });
            listItem.appendChild(link);
            optionsList.appendChild(listItem);
        }
        story.appendChild(optionsList);
    }
}

const globalCommands = {
    'sync': () => {
        if (state.gameState === 'core.vortex') {
            state.syncLevel += 25;
            if (state.syncLevel >= 100) {
                state.syncLevel = 0;
                navigateToState(state.pendingDestination);
                state.lastResponse = `Arrived at ${state.pendingDestination.split('.')[1]}.`;
            } else {
                state.lastResponse = `Synchronizing... ${state.syncLevel}%`;
            }
        }
    },
    'listen': () => {
        if (state.gameState.includes('dino.tall_grass')) {
            if (state.noiseLevel >= 2) state.lastResponse = "A low growl vibrates through the ground. The predator is extremely close!";
            else state.lastResponse = "You hear the wind whistling through the grass and a faint rustling to your right.";
        } else {
            state.lastResponse = "You hear the ambient sounds of the current era.";
        }
    },
    'activate cores': () => {
        const hasCores = state.inventory.includes('Temporal Core (Dino)') &&
                         state.inventory.includes('Temporal Core (Past)') &&
                         state.inventory.includes('Temporal Core (Future)');
        const knowsMotive = state.journal.some(j => j.toLowerCase().includes('daughter') && (j.toLowerCase().includes('aris thorne') || j.toLowerCase().includes('scientist')));

        // Allow activation if in core.sphere or any rift state (to trigger endings)
        if (hasCores && (state.gameState === 'core.sphere' || state.gameState === 'core.sphere_calibrated')) {
            if (knowsMotive) {
                state.lastResponse = "The cores hum in unison, tearing a hole in the fabric of time!";
                navigateToState('core.rift_1');
            } else {
                state.lastResponse = "You lack the knowledge to stabilize the cores. The energy lashes out!";
                navigateToState('core.antagonist_wins_ending');
            }
        } else if (state.gameState === 'core.rift_3') {
             // Final confrontation activation
             navigateToState('core.true_ending');
        } else {
            state.lastResponse = "You cannot activate the cores here, or you lack the necessary components.";
        }
    }
};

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

function processInput() {
    const input = userInput.value.toLowerCase().trim();
    if (!input) return;

    userInput.value = '';

    if (globalCommands[input]) {
        globalCommands[input]();
        updateUI();
        return;
    }

    if (handlePuzzle(input)) return;

    // Standard dialogue/option handling
    // ... (simplified for brevity, will expand in next steps if needed)
    let handled = handleDialogue(input);
    if (!handled) handled = handleOptions(input);

    if (!handled) {
        state.lastResponse = "I don't understand that command.";
    }

    updateUI();
}

function handleDialogue(input) {
    if (!state.currentDialogue) return false;
    // Logic similar to original but using state.currentDialogue
    const choice = state.currentDialogue.options ? state.currentDialogue.options[input] : state.currentDialogue[input];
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
            } else {
                state.currentDialogue = null;
            }
        }
        return true;
    }
    return false;
}

function handleOptions(input) {
    const currentState = getCurrentState();
    if (!currentState || !currentState.options) return false;

    const optionKey = Object.keys(currentState.options).find(k => k.toLowerCase() === input);
    if (optionKey) {
        const dest = currentState.options[optionKey];
        if (typeof dest === 'function') navigateToState(dest());
        else navigateToState(dest);
        return true;
    }
    return false;
}

submitButton.addEventListener('click', processInput);
userInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
        processInput();
    }
});

window.onload = () => {
    updateUI();
};
