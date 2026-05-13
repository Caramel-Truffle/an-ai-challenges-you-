/**
 * The Chronos Sphere - Core Engine
 * Manages game state, navigation, and UI rendering.
 */

window.state = {
    gameState: 'core.start',
    inventory: [],
    journal: [],
    memory: [], // Used for persistent flags/knowledge
    paradoxScore: 0,
    suspicion: 0,
    lastResponse: null,
    currentDialogue: null,
    prevState: null,
    pendingDestination: null,
    syncLevel: 0,
    noiseLevel: 0,
    chronicle: []
};

// Expose state variables for legacy/external access via gameData hooks
const stateSync = ['inventory', 'journal', 'memory', 'paradoxScore', 'suspicion', 'lastResponse'];
stateSync.forEach(prop => {
    Object.defineProperty(window, prop, {
        get: () => window.state[prop],
        set: (val) => { window.state[prop] = val; },
        configurable: true
    });
});

// UI Elements
const storyEl = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const inventoryDisplay = document.getElementById('inventory-display');
const journalDisplay = document.getElementById('journal-display');
const chronicleLog = document.getElementById('chronicle-log');
const statsExtra = document.getElementById('stats-extra');

/**
 * Navigation and State Management
 */
function navigateToState(statePath) {
    if (!statePath) return;

    const [period, stateKey] = statePath.split('.');
    if (!gameData[period] || !gameData[period][stateKey]) {
        console.error(`Invalid state: ${statePath}`);
        return;
    }

    const oldState = window.state.gameState;
    const oldPeriod = oldState.split('.')[0];

    // Vortex Redirection Logic: If moving between different eras (excluding core), force vortex
    if (period !== 'core' && oldPeriod !== 'core' && period !== oldPeriod && statePath !== 'core.vortex' && window.state.gameState !== 'core.vortex') {
        window.state.pendingDestination = statePath;
        window.state.syncLevel = 0;
        navigateToState('core.vortex');
        return;
    }

    // Update state
    window.state.prevState = oldState;
    window.state.gameState = statePath;
    window.state.currentDialogue = null;

    // Reset Noise if entering tall grass for the first time
    if (statePath === 'dino.tall_grass' && !oldState.startsWith('dino.tall_grass')) {
        window.state.noiseLevel = 0;
    }

    // Apply theme
    const gameContainer = document.getElementById('game-container');
    gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
    if (period === 'dino') gameContainer.classList.add('dino-theme');
    else if (period === 'past') gameContainer.classList.add('past-theme');
    else if (period === 'future') gameContainer.classList.add('future-theme');

    const newState = gameData[period][stateKey];

    // Execution hooks
    if (newState.onEnter) {
        newState.onEnter();
        // Guard against secondary navigation inside onEnter
        if (window.state.gameState !== statePath) return;
    }

    // Future era suspicion gain
    if (period === 'future' && stateKey !== 'intro' && !stateKey.includes('fail') && !stateKey.includes('ending')) {
        window.state.suspicion = Math.min(100, window.state.suspicion + 2);
    }

    // Chronicle tracking
    addToChronicle(`Navigated to: ${stateKey.replace(/_/g, ' ')}`);

    // Random events for non-terminal states
    if (!stateKey.includes('ending') && stateKey !== 'start') {
        moveAntagonist();
        triggerParadoxEvent();
    }

    // Restart logic
    if ((statePath === 'core.start' || statePath === 'core.restart') && oldState && oldState !== 'core.start') {
        location.reload();
        return;
    }

    updateUI();
}

/**
 * Game Mechanics
 */
function moveAntagonist() {
    // Dr. Thorne is moving through time too
    if (Math.random() < 0.15) {
        window.state.suspicion = Math.min(100, window.state.suspicion + 5);
        const msgs = [
            "A familiar hooded figure was spotted in the distance.",
            "You feel a cold shiver; someone is watching from the shadows.",
            "A temporal ripple suggests another traveler just left this area."
        ];
        const msg = msgs[Math.floor(Math.random() * msgs.length)];
        window.state.lastResponse = (window.state.lastResponse ? window.state.lastResponse + " " : "") + msg;
    }
}

function triggerParadoxEvent() {
    if (window.state.paradoxScore > 30 && Math.random() < 0.1) {
        const events = [
            { msg: "The world flickers for a second. Objects around you change color.", paradox: 5 },
            { msg: "You hear a voice you haven't heard in years, calling your name.", paradox: 8 },
            { msg: "Gravity momentarily weakens. Dust floats upwards.", paradox: 10 }
        ];
        const event = events[Math.floor(Math.random() * events.length)];
        window.state.lastResponse = (window.state.lastResponse ? window.state.lastResponse + " " : "") + event.msg;
        window.state.paradoxScore += event.paradox;
    }
}

function checkGameStatus() {
    if (window.state.paradoxScore >= 100) {
        navigateToState('core.paradox_ending');
    } else if (window.state.suspicion >= 100) {
        if (!window.state.gameState.includes('antagonist_encounter') && !window.state.gameState.includes('ending')) {
            navigateToState('future.antagonist_encounter');
        }
    }
}

/**
 * Input Processing
 */
function processChoice(choiceText) {
    const input = choiceText.toLowerCase().trim();
    if (!input) return;

    window.state.lastResponse = null; // Clear previous feedback

    // 1. Check Global Commands
    if (handleGlobalCommands(input)) {
        updateUI();
        return;
    }

    const currentState = gameData[window.state.gameState.split('.')[0]][window.state.gameState.split('.')[1]];

    // 2. Check Dialogue / Puzzle
    if (handleDialogue(input, currentState)) {
        updateUI();
        return;
    }

    // 3. Check State Options
    if (handleOptions(input, currentState)) {
        updateUI();
        return;
    }

    // Invalid input feedback
    const err = document.createElement('p');
    err.className = 'error-message';
    err.textContent = `"${choiceText}" is not a valid action here.`;
    err.style.color = 'var(--error-color, #ff4d4d)';
    storyEl.appendChild(err);
}

function handleGlobalCommands(input) {
    const globals = {
        'help': () => { window.state.lastResponse = "Commands: Use [item], Look, Listen, or choose a listed option."; },
        'look': () => { window.state.lastResponse = "You take a closer look at your surroundings, searching for any detail you might have missed."; },
        'sync': () => {
            if (window.state.gameState === 'core.vortex') {
                window.state.syncLevel = Math.min(100, window.state.syncLevel + 25);
                window.state.lastResponse = `Synchronization: ${window.state.syncLevel}%`;
            } else {
                window.state.lastResponse = "The timeline here is already stable.";
            }
        },
        'activate cores': () => {
             const hasAll = window.state.inventory.includes('Temporal Core (Dino)') &&
                            window.state.inventory.includes('Temporal Core (Past)') &&
                            window.state.inventory.includes('Temporal Core (Future)');
             if (hasAll && window.state.gameState === 'core.sphere') {
                 navigateToState('core.rift_1');
                 return true;
             } else if (hasAll) {
                 window.state.lastResponse = "The cores hum with power, but they must be brought to the Chronos Sphere pedestal.";
             } else {
                 window.state.lastResponse = "You do not have all three Temporal Cores.";
             }
        }
    };

    if (globals[input]) {
        globals[input]();
        return true;
    }

    // Handle "use [item]"
    if (input.startsWith('use ')) {
        const item = input.replace('use ', '');
        const itemIdx = window.state.inventory.findIndex(i => i.toLowerCase() === item);
        if (itemIdx > -1) {
            applyItemEffect(window.state.inventory[itemIdx]);
            return true;
        }
    }

    return false;
}

function applyItemEffect(itemName) {
    const item = itemName.toLowerCase();
    if (item === 'temporal dust') {
        window.state.paradoxScore = Math.max(0, window.state.paradoxScore - 30);
        window.state.inventory = window.state.inventory.filter(i => i !== itemName);
        window.state.lastResponse = "You sprinkle the shimmering dust. The air settles as temporal tears mend.";
    } else if (item === 'stealth decoy') {
        window.state.suspicion = Math.max(0, window.state.suspicion - 40);
        window.state.inventory = window.state.inventory.filter(i => i !== itemName);
        window.state.lastResponse = "You deploy the decoy. Security drones are diverted elsewhere.";
    } else {
        window.state.lastResponse = `You can't use ${itemName} right now.`;
    }
}

function handleDialogue(input, state) {
    // Check if we have an active dialogue node
    let activeNode = window.state.currentDialogue;

    // If no active node but state has a puzzle/dialogue, check the root
    if (!activeNode && state.puzzle) {
        if (input === state.puzzle.answer.toLowerCase()) {
            window.state.lastResponse = state.puzzle.successResponse;
            navigateToState(state.puzzle.nextState);
            return true;
        }
    }

    if (!activeNode && state.dialogue) {
        activeNode = state.dialogue.start || state.dialogue;
    }

    if (activeNode) {
        const options = activeNode.options || activeNode;
        const choiceKey = Object.keys(options).find(k => k.toLowerCase() === input);

        if (choiceKey) {
            const choice = options[choiceKey];

            // Logic for complex choice objects
            if (typeof choice === 'object') {
                window.state.lastResponse = choice.response || choice.text;
                if (choice.onChoose) choice.onChoose();

                if (choice.nextState) {
                    if (choice.nextState.includes('.')) {
                        navigateToState(choice.nextState);
                    } else {
                        window.state.currentDialogue = state.dialogue[choice.nextState];
                    }
                } else if (choice.options) {
                    window.state.currentDialogue = choice;
                } else {
                    window.state.currentDialogue = null;
                }
            } else if (typeof choice === 'string') {
                if (choice.includes('.')) {
                    navigateToState(choice);
                } else {
                    window.state.currentDialogue = state.dialogue[choice];
                }
            }

            if (window.state.lastResponse) {
                addToChronicle(`Response: ${window.state.lastResponse.substring(0, 30)}...`);
            }
            return true;
        }
    }
    return false;
}

function handleOptions(input, state) {
    if (!state.options) return false;

    const choiceKey = Object.keys(state.options).find(k => k.toLowerCase() === input);
    if (choiceKey) {
        let destination = state.options[choiceKey];
        if (typeof destination === 'function') {
            destination = destination();
        }

        if (destination === 'start' || destination === 'core.start') {
            location.reload();
        } else {
            navigateToState(destination);
        }
        return true;
    }
    return false;
}

/**
 * UI Rendering
 */
function updateUI() {
    checkGameStatus();
    renderStory();
    updateStats();
    updateInventory();
    updateJournal();
}

function renderStory() {
    storyEl.innerHTML = '';

    // Narrative Feedback
    if (window.state.lastResponse) {
        const resp = document.createElement('p');
        resp.className = 'dialogue-response';
        resp.textContent = window.state.lastResponse;
        storyEl.appendChild(resp);
    }

    const [period, stateKey] = window.state.gameState.split('.');
    const currentState = gameData[period][stateKey];

    // Main Content
    const content = document.createElement('div');
    content.className = 'story-content';

    let text = currentState.text;
    let options = currentState.options;

    // Override if in dialogue
    if (window.state.currentDialogue) {
        text = window.state.currentDialogue.text || text;
        options = window.state.currentDialogue.options || (window.state.currentDialogue.nextState ? {'Continue': window.state.currentDialogue.nextState} : null);
    }

    const p = document.createElement('p');
    p.textContent = text;
    content.appendChild(p);

    // Render Options as Links
    if (options) {
        const list = document.createElement('ul');
        list.className = 'options-list';
        Object.keys(options).forEach(opt => {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = '#';
            a.textContent = opt;
            a.addEventListener('click', (e) => {
                e.preventDefault();
                processChoice(opt);
            });
            li.appendChild(a);
            list.appendChild(li);
        });
        content.appendChild(list);
    }

    storyEl.appendChild(content);

    // Auto-scroll
    storyEl.scrollTop = storyEl.scrollHeight;
}

function updateStats() {
    paradoxDisplay.textContent = `Paradox: ${window.state.paradoxScore}`;
    suspicionDisplay.textContent = `Suspicion: ${window.state.suspicion}%`;

    const container = document.getElementById('game-container');
    if (window.state.paradoxScore >= 50) container.classList.add('paradox-glitch');
    else container.classList.remove('paradox-glitch');

    // Contextual stats
    statsExtra.innerHTML = '';
    if (window.state.gameState === 'core.vortex') {
        statsExtra.textContent = `Sync Level: ${window.state.syncLevel}%`;
    } else if (window.state.gameState.startsWith('dino.tall_grass')) {
        statsExtra.textContent = `Noise Level: ${window.state.noiseLevel}/3`;
    }
}

function updateInventory() {
    inventoryDisplay.innerHTML = '';
    if (window.state.inventory.length === 0) {
        inventoryDisplay.textContent = 'Empty';
    } else {
        const ul = document.createElement('ul');
        window.state.inventory.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            ul.appendChild(li);
        });
        inventoryDisplay.appendChild(ul);
    }
}

function updateJournal() {
    journalDisplay.innerHTML = '';
    if (window.state.journal.length === 0) {
        journalDisplay.textContent = 'No entries yet.';
    } else {
        const ul = document.createElement('ul');
        window.state.journal.forEach(entry => {
            const li = document.createElement('li');
            li.textContent = entry;
            ul.appendChild(li);
        });
        journalDisplay.appendChild(ul);
    }
}

function addToChronicle(entry) {
    window.state.chronicle.unshift(entry);
    if (window.state.chronicle.length > 20) window.state.chronicle.pop();

    chronicleLog.innerHTML = '';
    window.state.chronicle.forEach(e => {
        const div = document.createElement('div');
        div.className = 'chronicle-entry';
        div.textContent = `> ${e}`;
        chronicleLog.appendChild(div);
    });
}

/**
 * Event Listeners
 */
submitButton.addEventListener('click', () => {
    processChoice(userInput.value);
    userInput.value = '';
});

userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        processChoice(userInput.value);
        userInput.value = '';
    }
});

// Start Game
navigateToState('core.start');
