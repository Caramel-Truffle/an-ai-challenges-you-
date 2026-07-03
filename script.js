// The Chronos Sphere - Core Engine
const storyContainer = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const inventoryDisplay = document.getElementById('inventory-display');
const journalDisplay = document.getElementById('journal-display');
const chronicleLog = document.getElementById('chronicle-log');

window.state = {
    gameState: 'core.start',
    inventory: [],
    journal: [],
    paradoxScore: 0,
    suspicion: 0,
    syncLevel: 0,
    lastResponse: null,
    currentDialogue: null,
    chronicle: [],
    destination: null
};

// Global commands that can be used anywhere
const GLOBAL_COMMANDS = {
    'sync': () => {
        if (window.state.gameState === 'core.vortex' || window.state.gameState === 'core.vortex_sync') {
            window.state.syncLevel = Math.min(100, window.state.syncLevel + 50);
            window.state.lastResponse = `Temporal synchronization at ${window.state.syncLevel}%...`;
            navigateToState('core.vortex_sync');
            return true;
        }
        return false;
    },
    'reset': () => {
        if (confirm('Are you sure you want to reset the timeline?')) {
            location.reload();
        }
        return true;
    }
};

function navigateToState(statePath) {
    console.log(`Navigating to: ${statePath}`);
    const [period, stateKey] = statePath.split('.');

    // Safety check
    if (!gameData[period] || !gameData[period][stateKey]) {
        console.error(`Invalid state: ${statePath}`);
        return;
    }

    // Era-to-era travel redirection logic
    const oldState = window.state.gameState;
    // Handle initial state where gameState might be null
    const [oldPeriod] = oldState ? oldState.split('.') : ['core'];

    if (period !== 'core' && oldPeriod !== period &&
        statePath !== window.state.destination &&
        statePath !== 'core.vortex' && statePath !== 'core.vortex_sync' &&
        window.state.gameState !== 'core.vortex' && window.state.gameState !== 'core.vortex_sync') {

        // Only redirect if NOT already in that period
        console.log(`Redirect check: ${oldPeriod} -> ${period}`);
        window.state.destination = statePath;
        window.state.syncLevel = 0;
        navigateToState('core.vortex');
        return;
    }

    // Prevent redundant navigation during vortex sync
    if ((statePath === 'core.vortex' || statePath === 'core.vortex_sync') &&
        (window.state.gameState === 'core.vortex' || window.state.gameState === 'core.vortex_sync')) {
        // Just update the UI, don't restart hooks unless needed
    } else {
        window.state.gameState = statePath;
        window.state.currentDialogue = null;
    }

    const currentState = gameData[period][stateKey];

    // Apply theme
    const container = document.getElementById('game-container');
    container.classList.remove('dino-theme', 'past-theme', 'future-theme');
    if (period === 'dino') container.classList.add('dino-theme');
    else if (period === 'past') container.classList.add('past-theme');
    else if (period === 'future') container.classList.add('future-theme');

    // Run onEnter hook
    if (currentState.onEnter) {
        currentState.onEnter();
    }

    // Auto-trigger dialogue if present
    if (currentState.dialogue && !currentState.options) {
        window.state.currentDialogue = 'start';
    }

    // Trigger paradox events or suspicion
    if (period === 'future' && stateKey !== 'intro') {
        window.state.suspicion = Math.min(100, window.state.suspicion + 3);
    }

    updateUI();
}

function processChoice(input) {
    const cleanInput = input.toLowerCase().trim();
    if (!cleanInput) return;

    // 1. Check Global Commands
    if (GLOBAL_COMMANDS[cleanInput]) {
        if (GLOBAL_COMMANDS[cleanInput]()) {
            userInput.value = '';
            updateUI();
            return;
        }
    }

    const [period, stateKey] = window.state.gameState.split('.');
    const currentState = gameData[period][stateKey];

    let handled = false;

    // 2. Check Dialogue/Puzzle
    if (window.state.currentDialogue || (currentState.puzzle)) {
        handled = handleDialogueOrPuzzle(cleanInput, currentState);
    }

    // 3. Check Location Options
    if (!handled && currentState.options) {
        const optionKey = Object.keys(currentState.options).find(k => k.toLowerCase() === cleanInput);
        if (optionKey) {
            const next = currentState.options[optionKey];
            addToChronicle(`> ${optionKey}`);

            if (typeof next === 'function') {
                const result = next();
                if (result) navigateToState(result);
            } else {
                navigateToState(next);
            }
            handled = true;
        }
    }

    if (handled) {
        userInput.value = '';
        window.state.lastResponse = null; // Clear response for next turn if not set by choice
    } else {
        showError("The timeline does not respond to that command.");
    }

    updateUI();
}

function handleDialogueOrPuzzle(input, state) {
    // Puzzle handling (text input)
    if (state.puzzle) {
        const result = state.puzzle(input);
        if (result) {
            addToChronicle(`> ${input}`);
            navigateToState(result);
            return true;
        }
    }

    // Dialogue handling
    if (window.state.currentDialogue && state.dialogue) {
        const node = state.dialogue[window.state.currentDialogue];
        const options = node.options || {};
        const optionKey = Object.keys(options).find(k => k.toLowerCase() === input);

        if (optionKey) {
            const choice = options[optionKey];
            addToChronicle(`> ${optionKey}`);

            if (choice.onChoose) choice.onChoose();

            if (choice.response) {
                window.state.lastResponse = choice.response;
            }

            if (choice.nextState) {
                if (choice.nextState.includes('.')) {
                    navigateToState(choice.nextState);
                } else {
                    window.state.currentDialogue = choice.nextState;
                }
            } else {
                window.state.currentDialogue = null;
            }
            return true;
        }
    }
    return false;
}

function updateUI() {
    updateStory();
    updateAssets();
    updateStats();
    checkGameStatus();
}

function updateStory() {
    storyContainer.innerHTML = '';

    if (window.state.lastResponse) {
        const respP = document.createElement('p');
        respP.className = 'dialogue-response';
        respP.textContent = window.state.lastResponse;
        storyContainer.appendChild(respP);
    }

    const [period, stateKey] = window.state.gameState.split('.');
    const state = gameData[period][stateKey];

    const storyP = document.createElement('p');
    let text = "";
    let options = {};

    if (window.state.currentDialogue && state.dialogue) {
        const node = state.dialogue[window.state.currentDialogue];
        text = typeof node.text === 'function' ? node.text() : node.text;
        options = node.options || {};
    } else {
        text = typeof state.text === 'function' ? state.text() : state.text;
        options = state.options || {};
    }

    storyP.innerHTML = text;
    storyContainer.appendChild(storyP);

    if (options) {
        const list = document.createElement('ul');
        Object.keys(options).forEach(opt => {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = "#";
            a.textContent = opt;
            a.onclick = (e) => {
                e.preventDefault();
                processChoice(opt);
            };
            li.appendChild(a);
            list.appendChild(li);
        });
        storyContainer.appendChild(list);
    }

    storyContainer.scrollTop = storyContainer.scrollHeight;
}

function updateAssets() {
    inventoryDisplay.innerHTML = '<ul>' + window.state.inventory.map(i => `<li>${i}</li>`).join('') + '</ul>';
    journalDisplay.innerHTML = '<ul>' + window.state.journal.map(j => `<li>${j}</li>`).join('') + '</ul>';
}

function updateStats() {
    paradoxDisplay.textContent = `Paradox Score: ${window.state.paradoxScore}`;
    suspicionDisplay.textContent = `Suspicion: ${window.state.suspicion}%`;

    const container = document.getElementById('game-container');
    container.classList.remove('paradox-low', 'paradox-medium', 'paradox-high');

    if (window.state.paradoxScore >= 75) container.classList.add('paradox-high');
    else if (window.state.paradoxScore >= 40) container.classList.add('paradox-medium');
    else if (window.state.paradoxScore >= 15) container.classList.add('paradox-low');
}

function addToChronicle(msg) {
    const p = document.createElement('p');
    p.textContent = msg;
    chronicleLog.prepend(p); // Newest at top
}

function showError(msg) {
    const p = document.createElement('p');
    p.className = 'error-message';
    p.style.color = 'var(--danger-color)';
    p.textContent = msg;
    storyContainer.appendChild(p);
}

function checkGameStatus() {
    if (window.state.paradoxScore >= 100) {
        navigateToState('core.paradox_ending');
    } else if (window.state.suspicion >= 100) {
        if (!window.state.gameState.includes('ending') && !window.state.gameState.includes('antagonist')) {
            navigateToState('future.antagonist_encounter');
        }
    }
}

// Event Listeners
submitButton.onclick = () => processChoice(userInput.value);
userInput.onkeydown = (e) => { if (e.key === 'Enter') processChoice(userInput.value); };

// Start
navigateToState('core.start');
