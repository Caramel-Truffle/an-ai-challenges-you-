// DOM Elements
const storyDisplay = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const inventoryDisplay = document.getElementById('inventory-display');
const journalDisplay = document.getElementById('journal-display');
const chronicleLog = document.getElementById('chronicle-log');
const gameContainer = document.getElementById('game-container');

// Global State
window.state = {
    gameState: 'core.start',
    inventory: [],
    journal: [],
    paradoxScore: 0,
    suspicion: 0,
    syncLevel: 0,
    destination: null,
    redemptionPath: false,
    lastResponse: null
};

// Engine Functions
function navigateToState(statePath) {
    const [period, stateKey] = statePath.split('.');

    if (!gameData[period] || !gameData[period][stateKey]) {
        console.error(`Invalid state: ${statePath}`);
        return;
    }

    // Inter-era travel redirection logic
    const [oldPeriod] = window.state.gameState ? window.state.gameState.split('.') : ['core'];
    const isInterEra = (period !== 'core' && oldPeriod !== period);
    const isFromHubToEra = (oldPeriod === 'core' && period !== 'core' && window.state.gameState === 'core.sphere');

    if ((isInterEra || isFromHubToEra) &&
        window.state.gameState !== 'core.vortex' &&
        window.state.gameState !== 'core.vortex_sync' &&
        window.state.gameState !== 'core.vortex_final') {

        window.state.destination = statePath;
        window.state.syncLevel = 0;
        navigateToState('core.vortex');
        return;
    }

    window.state.gameState = statePath;
    const stateData = gameData[period][stateKey];

    // Theme application
    gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
    if (period === 'dino') gameContainer.classList.add('dino-theme');
    else if (period === 'past') gameContainer.classList.add('past-theme');
    else if (period === 'future') gameContainer.classList.add('future-theme');

    // Run onEnter hook
    if (stateData.onEnter) {
        stateData.onEnter();
        // Guard against double navigation if onEnter navigates
        if (window.state.gameState !== statePath) return;
    }

    // Dynamic Game Mechanics
    if (period !== 'core') {
        // Suspicion gain in Future
        if (period === 'future' && stateKey !== 'intro') {
            window.state.suspicion = Math.min(100, window.state.suspicion + 3);
        }

        // Antagonist movement and random events
        triggerParadoxEvent();
        moveAntagonist();
    }

    // Paradox effect update
    updateParadoxVisuals();
    checkGameOver();

    // Update UI
    updateUI();

    // Endgame transition check
    checkEndgameTransition();
}

function updateParadoxVisuals() {
    gameContainer.classList.remove('paradox-low', 'paradox-medium', 'paradox-high');
    if (window.state.paradoxScore >= 75) gameContainer.classList.add('paradox-high');
    else if (window.state.paradoxScore >= 50) gameContainer.classList.add('paradox-medium');
    else if (window.state.paradoxScore >= 25) gameContainer.classList.add('paradox-low');
}

function triggerParadoxEvent() {
    // Small chance of spontaneous paradox gain
    if (Math.random() < 0.1) {
        window.state.paradoxScore = Math.min(100, window.state.paradoxScore + 2);
        window.state.lastResponse = (window.state.lastResponse ? window.state.lastResponse + " " : "") +
            "The air shimmers with temporal distortion. You feel the weight of causality shift.";
    }
}

function moveAntagonist() {
    // 15% chance of antagonist "sighting" or encounter
    if (Math.random() < 0.15) {
        window.state.suspicion = Math.min(100, window.state.suspicion + 7);
        window.state.lastResponse = (window.state.lastResponse ? window.state.lastResponse + " " : "") +
            "A hooded figure is visible in the distance, watching you. They vanish as soon as you look towards them.";
    }
}

function updateUI() {
    // Paradox and Suspicion
    paradoxDisplay.textContent = `Paradox Score: ${window.state.paradoxScore}`;
    suspicionDisplay.textContent = `Suspicion: ${window.state.suspicion}%`;

    // Inventory
    inventoryDisplay.innerHTML = '';
    if (window.state.inventory.length > 0) {
        const ul = document.createElement('ul');
        window.state.inventory.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            ul.appendChild(li);
        });
        inventoryDisplay.appendChild(ul);
    } else {
        inventoryDisplay.textContent = 'Empty';
    }

    // Journal
    journalDisplay.innerHTML = '';
    if (window.state.journal.length > 0) {
        const ul = document.createElement('ul');
        window.state.journal.forEach(entry => {
            const li = document.createElement('li');
            li.textContent = entry;
            ul.appendChild(li);
        });
        journalDisplay.appendChild(ul);
    } else {
        journalDisplay.textContent = 'No entries';
    }

    // Story
    renderStory();

    // Chronicle Log
    if (window.state.lastResponse) {
        const entry = document.createElement('div');
        entry.className = 'chronicle-entry';
        entry.textContent = window.state.lastResponse;
        chronicleLog.prepend(entry);
        // Limit log size
        if (chronicleLog.children.length > 20) {
            chronicleLog.lastElementChild.remove();
        }
    }
}

function checkEndgameTransition() {
    const hasAllCores = window.state.inventory.includes('Temporal Core (Dino)') &&
                        window.state.inventory.includes('Temporal Core (Past)') &&
                        window.state.inventory.includes('Temporal Core (Future)');

    if (hasAllCores && window.state.gameState === 'core.sphere') {
        navigateToState('rifts.rift_1');
    }
}

function renderStory() {
    storyDisplay.innerHTML = '';
    const [period, stateKey] = window.state.gameState.split('.');
    const stateData = gameData[period][stateKey];

    // Response from last action
    if (window.state.lastResponse) {
        const respP = document.createElement('p');
        respP.className = 'dialogue-response';
        respP.textContent = window.state.lastResponse;
        storyDisplay.appendChild(respP);
    }

    // Main text
    const textP = document.createElement('p');
    textP.textContent = typeof stateData.text === 'function' ? stateData.text() : stateData.text;
    storyDisplay.appendChild(textP);

    // Options
    if (stateData.options) {
        const ul = document.createElement('ul');
        for (const [optionText, target] of Object.entries(stateData.options)) {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = '#';
            a.textContent = optionText;
            a.addEventListener('click', (e) => {
                e.preventDefault();
                processChoice(optionText);
            });
            li.appendChild(a);
            ul.appendChild(li);
        }
        storyDisplay.appendChild(ul);
    }

    // Scroll to top of story
    storyDisplay.scrollTop = 0;
}

const GLOBAL_COMMANDS = {
    'sync': () => {
        if (window.state.gameState === 'core.vortex' || window.state.gameState === 'core.vortex_sync') {
            window.state.syncLevel += 50;
            if (window.state.syncLevel >= 100) {
                window.state.lastResponse = "Synchronization complete. The vortex stabilizes.";
                navigateToState('core.vortex_final');
            } else {
                window.state.lastResponse = "Attempting to match temporal frequencies...";
                navigateToState('core.vortex_sync');
            }
            return true;
        }
        return false;
    }
};

function processChoice(input) {
    window.state.lastResponse = null;
    const cleanInput = input.toLowerCase().trim();

    // Check global commands
    if (GLOBAL_COMMANDS[cleanInput]) {
        if (GLOBAL_COMMANDS[cleanInput]()) {
            updateUI();
            return;
        }
    }

    const [period, stateKey] = window.state.gameState.split('.');
    const stateData = gameData[period][stateKey];

    // Check for options first (to allow 'leave' or other navigation)
    if (stateData.options) {
        const matchedOption = Object.keys(stateData.options).find(opt => opt.toLowerCase() === cleanInput);
        if (matchedOption) {
            let target = stateData.options[matchedOption];
            if (typeof target === 'function') {
                target = target();
            }
            navigateToState(target);
            return;
        }
    }

    // Check for puzzle only if no option was matched
    if (stateData.puzzle) {
        if (cleanInput === stateData.puzzle.answer.toLowerCase()) {
            window.state.lastResponse = "Correct.";
            navigateToState(stateData.puzzle.nextState);
            return;
        } else {
            window.state.lastResponse = "Incorrect input.";
            updateUI();
            return;
        }
    }

    window.state.lastResponse = `Unknown command: "${input}"`;
    updateUI();
}

function checkGameOver() {
    if (window.state.paradoxScore >= 100) {
        navigateToState('core.paradox_ending');
    } else if (window.state.suspicion >= 100) {
        const [period] = window.state.gameState.split('.');
        if (period !== 'core' && !window.state.gameState.includes('ending')) {
            navigateToState('core.antagonist_wins_ending');
        }
    }
}

// Input Handling
submitButton.addEventListener('click', () => {
    const input = userInput.value;
    if (input) {
        processChoice(input);
        userInput.value = '';
    }
});

userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        const input = userInput.value;
        if (input) {
            processChoice(input);
            userInput.value = '';
        }
    }
});

// Initialization
navigateToState('core.start');
