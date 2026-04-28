// script.js

// Centralized state management
window.state = {
    gameState: 'core.start',
    inventory: [],
    journal: [],
    memory: [],
    paradoxScore: 0,
    suspicion: 0,
    syncLevel: 0,
    noiseLevel: 0,
    prevState: null,
    pendingDestination: null,
    lastResponse: null,
    currentDialogue: null
};

// Map global variables to state for gameData.js compatibility
['inventory', 'journal', 'memory', 'paradoxScore', 'suspicion', 'gameState'].forEach(prop => {
    Object.defineProperty(window, prop, {
        get() { return window.state[prop]; },
        set(val) { window.state[prop] = val; },
        configurable: true
    });
});

// UI Elements
const storyContent = document.getElementById('story-content');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const inventoryDisplay = document.getElementById('inventory-display');
const journalDisplay = document.getElementById('journal-display');
const chronicleLog = document.getElementById('chronicle-log');
const statsExtra = document.getElementById('stats-extra');

/**
 * Adds an entry to the Chronicle Log
 */
function addToChronicle(text) {
    if (!text) return;
    const entry = document.createElement('div');
    entry.className = 'log-entry';
    entry.textContent = text;
    chronicleLog.prepend(entry);
}

/**
 * Updates all UI components based on current state
 */
function updateUI() {
    // Basic stats
    paradoxScoreDisplay.textContent = window.state.paradoxScore;
    suspicionDisplay.textContent = `${window.state.suspicion}%`;

    // Paradox effects
    const gameContainer = document.getElementById('game-container');
    if (window.state.paradoxScore >= 50) {
        gameContainer.classList.add('paradox-glitch');
    } else {
        gameContainer.classList.remove('paradox-glitch');
    }

    // Inventory
    updateListDisplay(inventoryDisplay, window.state.inventory);

    // Journal
    updateListDisplay(journalDisplay, window.state.journal);

    // Extra Stats
    statsExtra.innerHTML = '';
    if (window.state.gameState.startsWith('dino.')) {
        addExtraStat('NOISE_LEVEL', window.state.noiseLevel);
    } else if (window.state.gameState === 'core.vortex') {
        addExtraStat('SYNC_STABILITY', `${window.state.syncLevel}%`);
    }

    checkGameStatus();
    renderStory();
}

function updateListDisplay(container, items) {
    container.innerHTML = '';
    if (items.length > 0) {
        const ul = document.createElement('ul');
        items.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            ul.appendChild(li);
        });
        container.appendChild(ul);
    }
}

function addExtraStat(label, value) {
    const row = document.createElement('div');
    row.className = 'stat-row';
    row.textContent = `${label}: ${value}`;
    statsExtra.appendChild(row);
}

function checkGameStatus() {
    if (window.state.gameState.includes('ending') || window.state.gameState.includes('encounter')) return;

    if (window.state.paradoxScore >= 100) {
        navigateToState('core.paradox_ending');
    } else if (window.state.suspicion >= 100) {
        navigateToState('future.antagonist_encounter');
    }
}

function getCurrentState() {
    const [period, state] = window.state.gameState.split('.');
    return gameData[period] ? gameData[period][state] : null;
}

/**
 * Navigation logic with theme switching and hook execution
 */
function navigateToState(statePath) {
    // Cache previous state
    window.state.prevState = window.state.gameState;

    // Redirection logic for era travel
    const currentPeriod = window.state.gameState.split('.')[0];
    const targetPeriod = statePath.split('.')[0];

    if (currentPeriod !== 'core' && targetPeriod !== 'core' && currentPeriod !== targetPeriod) {
        window.state.pendingDestination = statePath;
        statePath = 'core.vortex';
        window.state.syncLevel = 0;
        window.state.paradoxScore += 10;
    }

    window.state.gameState = statePath;
    window.state.currentDialogue = null;

    const [period, state] = statePath.split('.');
    const container = document.getElementById('game-container');
    container.classList.remove('dino-theme', 'past-theme', 'future-theme');
    if (period === 'dino') container.classList.add('dino-theme');
    else if (period === 'past') container.classList.add('past-theme');
    else if (period === 'future') container.classList.add('future-theme');

    const newState = getCurrentState();

    // Stealth reset
    if (statePath === 'dino.tall_grass' && window.state.prevState !== 'dino.tall_grass_move' && window.state.prevState !== 'dino.predator_nearby') {
        window.state.noiseLevel = 0;
    }

    if (newState && newState.onEnter) {
        newState.onEnter();
    }

    if (newState && newState.dialogue && !newState.options) {
        window.state.currentDialogue = newState.dialogue.start;
    }

    // Future movement suspicion
    if (period === 'future' && state !== 'intro' && !state.includes('fail')) {
        window.state.suspicion = Math.min(100, window.state.suspicion + 2);
    }

    updateUI();
}

function renderStory() {
    storyContent.innerHTML = '';

    if (window.state.lastResponse) {
        const p = document.createElement('p');
        p.className = 'dialogue-response';
        p.textContent = window.state.lastResponse;
        storyContent.appendChild(p);
    }

    const currentState = getCurrentState();
    if (currentState) {
        const p = document.createElement('p');
        let options;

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

        storyContent.appendChild(p);

        const optionsSource = options || (window.state.currentDialogue ? null : currentState.dialogue);
        if (optionsSource) {
            const ul = document.createElement('ul');
            for (const option in optionsSource) {
                const li = document.createElement('li');
                const a = document.createElement('a');
                a.href = '#';
                a.textContent = option;
                a.setAttribute('data-option', option.toLowerCase().replace(/\s+/g, '-'));
                a.addEventListener('click', (e) => {
                    e.preventDefault();
                    userInput.value = option;
                    processInput();
                });
                li.appendChild(a);
                ul.appendChild(li);
            }
            storyContent.appendChild(ul);
        }
    }

    // Auto-scroll story
    storyContent.scrollTop = storyContent.scrollHeight;
}

// Global Commands
const commands = {
    'sync': () => {
        if (window.state.gameState === 'core.vortex') {
            window.state.syncLevel = Math.min(100, window.state.syncLevel + 25);
            if (window.state.syncLevel >= 100) {
                window.state.lastResponse = "Temporal synchronization complete. Arriving at destination...";
                setTimeout(() => navigateToState(window.state.pendingDestination), 1000);
            } else {
                window.state.lastResponse = `Syncing... ${window.state.syncLevel}%`;
            }
            return true;
        }
        return false;
    },
    'listen': () => {
        if (window.state.gameState.startsWith('dino.tall_grass')) {
            window.state.lastResponse = "You hear rustling. Something is nearby.";
            return true;
        }
        return false;
    },
    'activate cores': () => {
        const hasAllCores = window.state.inventory.includes('Temporal Core (Dino)') &&
                          window.state.inventory.includes('Temporal Core (Past)') &&
                          window.state.inventory.includes('Temporal Core (Future)');
        if (hasAllCores && window.state.gameState === 'core.sphere') {
            navigateToState('core.final_choice');
            return true;
        }
        return false;
    }
};

function processInput() {
    const input = userInput.value.trim().toLowerCase();
    if (!input) return;

    // Capture previous response for logging if navigation clears it
    const responseBefore = window.state.lastResponse;
    window.state.lastResponse = null;

    let handled = false;

    // 1. Commands
    if (commands[input]) {
        handled = commands[input]();
    }

    // 2. Dialogue / Puzzles
    if (!handled) {
        handled = handleDialogueOrPuzzle(input);
    }

    // 3. Options
    if (!handled) {
        handled = handleOption(input);
    }

    if (handled) {
        if (window.state.lastResponse) {
            addToChronicle(window.state.lastResponse);
        } else if (responseBefore) {
            addToChronicle(responseBefore);
        }
        userInput.value = '';
        updateUI();
    } else {
        const err = document.createElement('p');
        err.style.color = 'var(--danger-color)';
        err.textContent = 'Invalid command.';
        storyContent.appendChild(err);
    }
}

function handleOption(input) {
    const currentState = getCurrentState();
    if (!currentState || !currentState.options) return false;

    const optionKey = Object.keys(currentState.options).find(k => k.toLowerCase() === input);
    if (optionKey) {
        let choice = currentState.options[optionKey];
        if (typeof choice === 'function') {
            choice = choice();
        }

        if (choice === 'core.start' || choice === 'start over' || choice === 'play again') {
            location.reload();
        } else {
            navigateToState(choice);
        }
        return true;
    }
    return false;
}

function handleDialogueOrPuzzle(input) {
    const currentState = getCurrentState();
    if (!currentState) return false;

    // Free-text Puzzle check
    if (currentState.puzzle) {
        if (input === currentState.puzzle.answer.toLowerCase()) {
            window.state.lastResponse = currentState.puzzle.successResponse;
            navigateToState(currentState.puzzle.nextState);
            return true;
        }
    }

    // Dialogue check
    const dialogueSource = window.state.currentDialogue || (currentState.dialogue ? currentState.dialogue.start : null);
    if (dialogueSource) {
        let choice = null;
        if (dialogueSource.options) {
            const key = Object.keys(dialogueSource.options).find(k => k.toLowerCase() === input);
            if (key) choice = dialogueSource.options[key];
        } else {
            const key = Object.keys(dialogueSource).find(k => k.toLowerCase() === input);
            if (key) choice = dialogueSource[key];
        }

        if (choice) {
            if (typeof choice === 'string') {
                if (choice.includes('.')) navigateToState(choice);
                else window.state.currentDialogue = currentState.dialogue[choice];
            } else {
                window.state.lastResponse = choice.response || choice.text;
                if (choice.onChoose) choice.onChoose();
                if (choice.onEnter) choice.onEnter();
                if (choice.nextState) {
                    if (choice.nextState.includes('.')) navigateToState(choice.nextState);
                    else window.state.currentDialogue = currentState.dialogue[choice.nextState];
                } else {
                    window.state.currentDialogue = null;
                }
            }
            return true;
        }
    }
    return false;
}

// Initializing
submitButton.addEventListener('click', processInput);
userInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') processInput(); });

navigateToState('core.start');
