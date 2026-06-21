window.state = {
    gameState: 'core.start',
    inventory: [],
    journal: [],
    memory: [],
    paradoxScore: 0,
    suspicion: 0,
    lastResponse: null,
    currentDialogue: null,
    syncLevel: 0,
    destination: null,
    redemptionPath: false,
    chronicle: []
};

// Create live-synced getters and setters for global variables used in gameData.js
[
    'inventory', 'journal', 'memory', 'paradoxScore',
    'suspicion', 'lastResponse', 'gameState'
].forEach(key => {
    Object.defineProperty(window, key, {
        get: () => window.state[key],
        set: (val) => { window.state[key] = val; },
        configurable: true
    });
});

const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');

let paradoxScoreDisplay, suspicionDisplay, memoryDisplay, journalDisplay, chronicleDisplay, inventoryDisplay;

function initUIReferences() {
    paradoxScoreDisplay = document.getElementById('paradox-score');
    suspicionDisplay = document.getElementById('suspicion-level');
    memoryDisplay = document.getElementById('memory-display');
    journalDisplay = document.getElementById('journal-display');
    chronicleDisplay = document.getElementById('chronicle-display');
    inventoryDisplay = document.getElementById('inventory-display');
}

function navigateToState(statePath) {
    const [period, state] = statePath.split('.');
    if (gameData[period] && gameData[period][state]) {
        const oldState = window.state.gameState;
        window.state.gameState = statePath;
        window.state.currentDialogue = null;
        window.state.lastResponse = null;

        // Apply theme
        const container = document.getElementById('game-container');
        if (container) {
            container.className = '';
            container.classList.add(`${period}-theme`);
            if (window.state.paradoxScore >= 50) container.classList.add('paradox-glitch');
        }

        const newState = gameData[period][state];

        // Redirection logic for inter-era travel
        const currentPeriod = oldState ? oldState.split('.')[0] : null;
        if (currentPeriod && period !== 'core' && currentPeriod !== period && period !== 'core' && currentPeriod !== 'core') {
             if (window.state.gameState !== 'core.vortex' &&
                 window.state.gameState !== 'core.vortex_sync' &&
                 window.state.gameState !== 'core.vortex_final') {
                 window.state.destination = statePath;
                 return navigateToState('core.vortex');
             }
        }

        if (newState.onEnter) {
            newState.onEnter();
            if (window.state.gameState !== statePath) return;
        }

        if (newState.dialogue && !newState.options) {
            window.state.currentDialogue = newState.dialogue.start;
        }

        // Special reload for restart
        if ((statePath === 'core.start' || newState.options?.['start over']) && oldState && oldState !== 'core.start') {
            location.reload();
            return;
        }

        updateUI();
    } else {
        console.error(`State not found: ${statePath}`);
    }
}

function getCurrentState() {
    const [period, state] = window.state.gameState.split('.');
    return gameData[period] ? gameData[period][state] : null;
}

function updateUI() {
    if (!paradoxScoreDisplay) initUIReferences();
    checkGameStatus();
    renderStory();
    updateAssets();
    updateStats();
    updateChronicle();
}

function checkGameStatus() {
    if (window.state.paradoxScore >= 100 && window.state.gameState !== 'core.paradox_ending') {
        navigateToState('core.paradox_ending');
    } else if (window.state.suspicion >= 100) {
        if (!window.state.gameState.includes('antagonist_encounter') && !window.state.gameState.includes('ending')) {
            navigateToState('future.antagonist_encounter');
        }
    }
}

function renderStory() {
    if (!story) return;
    story.innerHTML = '';

    if (window.state.lastResponse) {
        const p = document.createElement('p');
        p.className = 'dialogue-response';
        p.textContent = window.state.lastResponse;
        story.appendChild(p);
    }

    const currentState = getCurrentState();
    if (!currentState) return;

    const p = document.createElement('p');
    let options;

    if (window.state.currentDialogue) {
        p.textContent = typeof window.state.currentDialogue.text === 'function' ?
            window.state.currentDialogue.text() : window.state.currentDialogue.text;
        options = window.state.currentDialogue.options;
        if (!options && window.state.currentDialogue.nextState) {
            options = { 'continue': window.state.currentDialogue.nextState };
        }
    } else {
        p.textContent = typeof currentState.text === 'function' ?
            currentState.text() : currentState.text;
        options = currentState.options;
    }

    story.appendChild(p);

    const optionsSource = options || (window.state.currentDialogue ? null : currentState.dialogue);
    if (optionsSource) {
        const optionsList = document.createElement('ul');
        for (const option in optionsSource) {
            const listItem = document.createElement('li');
            const link = document.createElement('a');
            link.href = '#';
            link.textContent = option;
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

function updateAssets() {
    if (journalDisplay) {
        journalDisplay.innerHTML = '<h3>Journal</h3><ul>' +
            window.state.journal.map(j => `<li>${j}</li>`).join('') + '</ul>';
    }
    if (memoryDisplay) {
        memoryDisplay.innerHTML = '<h3>Memory</h3><ul>' +
            window.state.memory.map(m => `<li>${m}</li>`).join('') + '</ul>';
    }
    if (inventoryDisplay) {
        inventoryDisplay.innerHTML = '<h3>Inventory</h3><ul>' +
            window.state.inventory.map(i => `<li>${i}</li>`).join('') + '</ul>';
    }
}

function updateStats() {
    if (paradoxScoreDisplay) paradoxScoreDisplay.textContent = `Paradox: ${window.state.paradoxScore}`;
    if (suspicionDisplay) suspicionDisplay.textContent = `Suspicion: ${window.state.suspicion}%`;
}

function updateChronicle() {
    if (chronicleDisplay) {
        chronicleDisplay.innerHTML = '<h3>Chronicle</h3><ul>' +
            window.state.chronicle.slice(-10).map(c => `<li>${c}</li>`).join('') + '</ul>';
    }
}

const GLOBAL_COMMANDS = {
    'sync': () => {
        if (window.state.gameState === 'core.vortex' || window.state.gameState === 'core.vortex_sync') {
            window.state.syncLevel += 50;
            window.state.lastResponse = `Synchronization: ${window.state.syncLevel}%`;
            if (window.state.syncLevel >= 100) {
                navigateToState(window.state.destination || 'core.sphere');
            } else {
                navigateToState('core.vortex_sync');
            }
            return true;
        }
        return false;
    }
};

function handleDialogue(input) {
    const currentState = getCurrentState();
    if (!currentState) return false;

    // Handle explicit puzzle objects
    if (currentState.puzzle) {
        if (input === currentState.puzzle.answer.toLowerCase()) {
            window.state.lastResponse = currentState.puzzle.successResponse;
            navigateToState(currentState.puzzle.nextState);
            return true;
        }
    }

    const activeDialogue = window.state.currentDialogue || currentState.dialogue;
    if (activeDialogue) {
        const dialogueSource = window.state.currentDialogue ? window.state.currentDialogue : activeDialogue;
        let choice = null;

        if (dialogueSource.options) {
            const key = Object.keys(dialogueSource.options).find(k => k.toLowerCase() === input);
            if (key) choice = dialogueSource.options[key];
        } else {
            const key = Object.keys(dialogueSource).find(k => k.toLowerCase() === input);
            if (key) choice = dialogueSource[key];
        }

        if (!choice && input === 'continue' && dialogueSource.nextState) {
            choice = dialogueSource.nextState;
        }

        if (choice) {
            if (typeof choice === 'string') {
                if (choice.includes('.')) navigateToState(choice);
                else window.state.currentDialogue = currentState.dialogue[choice];
                return true;
            }

            if (typeof choice === 'function') {
                const result = choice();
                if (result) navigateToState(result);
                return true;
            }

            window.state.lastResponse = choice.response || choice.text;
            if (choice.onChoose) choice.onChoose();
            if (choice.onEnter) choice.onEnter();

            if (choice.nextState) {
                if (choice.nextState.includes('.')) navigateToState(choice.nextState);
                else window.state.currentDialogue = currentState.dialogue[choice.nextState];
            } else if (choice.options) {
                window.state.currentDialogue = choice;
            } else {
                window.state.currentDialogue = null;
            }
            return true;
        }
    }
    return false;
}

function processInput() {
    const input = userInput.value.toLowerCase().trim();
    if (!input) return;

    window.state.chronicle.push(input);

    let handled = false;
    if (GLOBAL_COMMANDS[input]) handled = GLOBAL_COMMANDS[input]();
    if (!handled) handled = handleDialogue(input);
    if (!handled) {
        const currentState = getCurrentState();
        if (currentState?.options) {
            const key = Object.keys(currentState.options).find(k => k.toLowerCase() === input);
            if (key) {
                const choice = currentState.options[key];
                if (typeof choice === 'function') navigateToState(choice());
                else navigateToState(choice);
                handled = true;
            }
        }
    }

    if (!handled) {
        window.state.lastResponse = "Invalid command.";
    }

    userInput.value = '';
    updateUI();
}

submitButton.addEventListener('click', processInput);
userInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') processInput(); });

navigateToState('core.start');
