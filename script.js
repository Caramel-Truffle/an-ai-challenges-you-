/**
 * The Chronos Sphere - Core Engine
 */

// Centralized state management
window.state = {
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
    prevState: null,
    pendingDestination: null
};

// Legacy compatibility layer - syncs window.state with global-style variables used in gameData functions
const syncKeys = ['inventory', 'journal', 'memory', 'paradoxScore', 'suspicion', 'lastResponse'];
syncKeys.forEach(key => {
    Object.defineProperty(window, key, {
        get: () => window.state[key],
        set: (val) => { window.state[key] = val; },
        configurable: true
    });
});

// UI Elements
const storyElement = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const statsExtra = document.getElementById('stats-extra');
const inventoryDisplay = document.getElementById('inventory-display');
const journalDisplay = document.getElementById('journal-display');
const chronicleLog = document.getElementById('chronicle-log');

/**
 * Navigation Logic
 */
function navigateToState(statePath) {
    const [period, stateKey] = statePath.split('.');
    if (!gameData[period] || !gameData[period][stateKey]) {
        console.error(`State not found: ${statePath}`);
        return;
    }

    const nextState = gameData[period][stateKey];
    const prevPeriod = window.state.gameState.split('.')[0];

    // Era-to-era travel redirection
    if (period !== prevPeriod && period !== 'core' && prevPeriod !== 'core' && statePath !== 'core.vortex') {
        window.state.pendingDestination = statePath;
        window.state.paradoxScore += 10;
        navigateToState('core.vortex');
        return;
    }

    // Prehistoric stealth reset
    if (statePath === 'dino.tall_grass' && window.state.gameState !== 'dino.tall_grass_move' && window.state.gameState !== 'dino.predator_nearby') {
        window.state.noiseLevel = 0;
    }

    window.state.prevState = window.state.gameState;
    window.state.gameState = statePath;
    window.state.currentDialogue = null;

    // Apply Era Theme
    const container = document.getElementById('game-container');
    container.classList.remove('dino-theme', 'past-theme', 'future-theme');
    if (period === 'dino') container.classList.add('dino-theme');
    else if (period === 'past') container.classList.add('past-theme');
    else if (period === 'future') container.classList.add('future-theme');

    if (nextState.onEnter) nextState.onEnter();

    // Dialogue initialization
    if (nextState.dialogue && !nextState.options) {
        window.state.currentDialogue = nextState.dialogue.start || nextState.dialogue;
    }

    // Future Era suspicion gain on move
    if (period === 'future' && stateKey !== 'intro' && !stateKey.includes('fail')) {
        window.state.suspicion = Math.min(100, window.state.suspicion + 5);
    }

    updateUI();
}

/**
 * Global Commands
 */
const globalCommands = {
    'listen': () => {
        const [period, state] = window.state.gameState.split('.');
        if (period === 'dino') {
            if (state.includes('tall_grass')) {
                window.state.lastResponse = "You hold your breath. The rustling to your right is uneven, like a predator's gait. To the left, the grass sways with the wind.";
            } else {
                window.state.lastResponse = "You hear the distant roar of a volcanic vent and the screech of pterosaurs circling above.";
            }
        } else if (period === 'past') {
            window.state.lastResponse = "The clinking of mugs and the murmur of medieval gossip fill your ears. You catch a fragment of conversation about 'the secret door in the monastery'.";
        } else {
            window.state.lastResponse = "The low hum of data servers and the whine of passing drones create a constant electronic white noise.";
        }
    },
    'sync': () => {
        if (window.state.gameState === 'core.vortex') {
            window.state.syncLevel = Math.min(100, window.state.syncLevel + 25);
            window.state.lastResponse = `Synchronization increased. Temporal cohesion at ${window.state.syncLevel}%.`;
            if (window.state.syncLevel >= 100) {
                window.state.lastResponse += " Stabilization complete. Redirecting to destination...";
                setTimeout(() => navigateToState(window.state.pendingDestination || 'core.sphere'), 100);
            }
        } else {
            window.state.lastResponse = "The timeline is already stable here.";
        }
    },
    'activate cores': () => {
        const cores = ['Temporal Core (Dino)', 'Temporal Core (Past)', 'Temporal Core (Future)'];
        const hasAll = cores.every(c => window.state.inventory.includes(c));

        if (window.state.gameState === 'core.sphere' && hasAll) {
            navigateToState('core.rift_1');
        } else if (hasAll) {
            window.state.lastResponse = "The cores vibrate in your pack. You must be at the Chronos Sphere to activate them.";
        } else {
            window.state.lastResponse = "You do not have all three Temporal Cores required for activation.";
        }
    }
};

/**
 * Input Processing
 */
function processInput() {
    const input = userInput.value.toLowerCase().trim();
    if (!input) return;

    window.state.lastResponse = null;

    let handled = false;

    // 1. Global Commands
    if (globalCommands[input]) {
        globalCommands[input]();
        handled = true;
    }

    // 2. State-specific options
    if (!handled) {
        const parts = window.state.gameState.split('.');
        const currentState = gameData[parts[0]][parts[1]];
        if (currentState.options && currentState.options[input]) {
            let target = currentState.options[input];
            if (typeof target === 'function') target = target();

            if (target === 'start' || target === 'core.start') {
                location.reload();
            } else {
                navigateToState(target);
            }
            handled = true;
        }
    }

    // 3. Dialogue & Puzzles
    if (!handled) {
        handled = handleDialogue(input);
    }

    if (!handled) {
        const p = document.createElement('p');
        p.style.color = '#ff4d4d';
        p.textContent = `Unknown command: "${input}"`;
        storyElement.appendChild(p);
    } else {
        addToChronicle(input, window.state.lastResponse);
        userInput.value = '';
        updateUI();
    }
}

function handleDialogue(input) {
    const stateParts = window.state.gameState.split('.');
    const stateData = gameData[stateParts[0]][stateParts[1]];

    // Check for free-text puzzles first
    if (stateData.puzzle && stateData.puzzle.answer === input) {
        window.state.lastResponse = stateData.puzzle.successResponse;
        navigateToState(stateData.puzzle.nextState);
        return true;
    }

    const activeNode = window.state.currentDialogue || (stateData.dialogue ? (stateData.dialogue.start || stateData.dialogue) : null);
    if (!activeNode) return false;

    // Handle branching dialogue
    const options = activeNode.options || activeNode;
    const choice = options[input];

    if (choice) {
        if (typeof choice === 'string') {
            if (choice.includes('.')) navigateToState(choice);
            else window.state.currentDialogue = stateData.dialogue[choice];
            return true;
        }

        window.state.lastResponse = choice.response || choice.text;
        if (choice.onChoose) choice.onChoose();
        if (choice.onEnter) choice.onEnter();

        if (choice.nextState) {
            if (choice.nextState.includes('.')) navigateToState(choice.nextState);
            else window.state.currentDialogue = stateData.dialogue[choice.nextState];
        } else if (choice.options) {
            window.state.currentDialogue = choice;
        } else {
            window.state.currentDialogue = null;
        }
        return true;
    }
    return false;
}

/**
 * UI Updates
 */
function updateUI() {
    paradoxDisplay.textContent = `Paradox Score: ${window.state.paradoxScore}`;
    suspicionDisplay.textContent = `Suspicion: ${window.state.suspicion}%`;

    const gameContainer = document.getElementById('game-container');
    if (window.state.paradoxScore >= 50) gameContainer.classList.add('paradox-glitch');
    else gameContainer.classList.remove('paradox-glitch');

    // Update era-specific stats
    const period = window.state.gameState.split('.')[0];
    if (period === 'dino') statsExtra.textContent = `Noise Level: ${window.state.noiseLevel}/3`;
    else if (window.state.gameState === 'core.vortex') statsExtra.textContent = `Sync Level: ${window.state.syncLevel}%`;
    else statsExtra.textContent = '';

    updateList(inventoryDisplay, window.state.inventory);
    updateList(journalDisplay, window.state.journal);

    // IMPORTANT: check status BEFORE rendering story to avoid detached elements
    if (checkGameStatus()) return;

    renderStory();
}

function updateList(element, items) {
    element.innerHTML = '';
    const ul = document.createElement('ul');
    items.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        ul.appendChild(li);
    });
    element.appendChild(ul);
}

function renderStory() {
    storyElement.innerHTML = '';

    if (window.state.lastResponse) {
        const resp = document.createElement('p');
        resp.className = 'dialogue-response';
        resp.textContent = window.state.lastResponse;
        storyElement.appendChild(resp);
    }

    const [period, stateKey] = window.state.gameState.split('.');
    const stateData = gameData[period][stateKey];

    const p = document.createElement('p');
    let options = null;

    if (window.state.currentDialogue) {
        p.textContent = window.state.currentDialogue.text || stateData.text;
        options = window.state.currentDialogue.options;
    } else {
        p.textContent = stateData.text;
        options = stateData.options;
    }
    storyElement.appendChild(p);

    if (options) {
        const list = document.createElement('ul');
        Object.keys(options).forEach(opt => {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = '#';
            a.textContent = opt;
            a.dataset.option = opt;
            a.onclick = (e) => {
                e.preventDefault();
                userInput.value = opt;
                processInput();
            };
            li.appendChild(a);
            list.appendChild(li);
        });
        storyElement.appendChild(list);
    }

    // Scroll to bottom
    const container = document.getElementById('story-container');
    container.scrollTop = container.scrollHeight;
}

function addToChronicle(input, response) {
    const entry = document.createElement('div');
    entry.className = 'chronicle-entry';
    entry.innerHTML = `<strong>> ${input}</strong><br>${response || '...'}`;
    chronicleLog.prepend(entry);
}

/**
 * Returns true if a navigation occurred
 */
function checkGameStatus() {
    if (window.state.gameState.includes('ending') || window.state.gameState.includes('encounter')) return false;

    if (window.state.paradoxScore >= 100) {
        navigateToState('core.paradox_ending');
        return true;
    }
    if (window.state.suspicion >= 100) {
        navigateToState('future.antagonist_encounter');
        return true;
    }
    if (window.state.noiseLevel >= 3) {
        navigateToState('dino.tall_grass_fail');
        return true;
    }
    return false;
}

// Event Listeners
submitButton.onclick = processInput;
userInput.onkeydown = (e) => { if (e.key === 'Enter') processInput(); };

// Start Game
navigateToState('core.start');
