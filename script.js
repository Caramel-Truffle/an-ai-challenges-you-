// Engine Initialization and State Management
window.state = {
    gameState: 'core.start',
    inventory: [],
    journal: [],
    memory: [],
    paradoxScore: 0,
    suspicion: 0,
    lastResponse: null,
    currentDialogue: null,
    chronicle: [],
    syncLevel: 0,
    destination: null,
    redemptionPath: false
};

// Reactive UI Updates using Object.defineProperty
// This ensures that whenever a state property is modified, the UI updates automatically.
const reactiveProps = ['inventory', 'journal', 'memory', 'paradoxScore', 'suspicion', 'lastResponse', 'gameState', 'syncLevel'];

reactiveProps.forEach(prop => {
    let value = window.state[prop];
    Object.defineProperty(window.state, prop, {
        get() { return value; },
        set(newValue) {
            value = newValue;
            syncUI(prop);
        }
    });
});

function syncUI(prop) {
    switch(prop) {
        case 'inventory': updateInventory(); break;
        case 'journal': updateJournal(); break;
        case 'memory': updateMemory(); break;
        case 'paradoxScore':
        case 'suspicion': updateStats(); break;
        case 'gameState':
        case 'lastResponse':
        case 'syncLevel': renderStory(); break;
    }
}

// UI Rendering Functions
function updateInventory() {
    const list = document.getElementById('inventory-list');
    list.innerHTML = '';
    const ul = document.createElement('ul');
    window.state.inventory.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        ul.appendChild(li);
    });
    list.appendChild(ul);
}

function updateJournal() {
    const list = document.getElementById('journal-list');
    list.innerHTML = '';
    const ul = document.createElement('ul');
    window.state.journal.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        ul.appendChild(li);
    });
    list.appendChild(ul);
}

function updateMemory() {
    const list = document.getElementById('memory-list');
    list.innerHTML = '';
    const ul = document.createElement('ul');
    window.state.memory.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        ul.appendChild(li);
    });
    list.appendChild(ul);
}

function updateStats() {
    const paradoxBar = document.getElementById('paradox-bar');
    const paradoxValue = document.getElementById('paradox-value');
    const suspicionBar = document.getElementById('suspicion-bar');
    const suspicionValue = document.getElementById('suspicion-value');

    paradoxBar.style.width = `${window.state.paradoxScore}%`;
    paradoxValue.textContent = window.state.paradoxScore;

    suspicionBar.style.width = `${window.state.suspicion}%`;
    suspicionValue.textContent = `${window.state.suspicion}%`;

    const container = document.getElementById('game-container');
    if (window.state.paradoxScore >= 50) {
        container.classList.add('paradox-glitch');
    } else {
        container.classList.remove('paradox-glitch');
    }
}

function addToChronicle(text) {
    if (!text) return;
    const log = document.getElementById('chronicle-log');
    const entry = document.createElement('div');
    entry.className = 'chronicle-entry';
    entry.textContent = `> ${text}`;
    log.prepend(entry);
    window.state.chronicle.push(text);
}

function renderStory() {
    const storyEl = document.getElementById('story');
    storyEl.innerHTML = '';

    // Show response from last action if any
    if (window.state.lastResponse) {
        const respP = document.createElement('p');
        respP.className = 'dialogue-response';
        respP.textContent = window.state.lastResponse;
        storyEl.appendChild(respP);
    }

    const [period, stateKey] = window.state.gameState.split('.');
    const currentState = gameData[period][stateKey];

    if (!currentState) {
        console.error("Invalid state:", window.state.gameState);
        return;
    }

    const descriptionP = document.createElement('p');
    descriptionP.textContent = typeof currentState.text === 'function' ? currentState.text() : currentState.text;
    storyEl.appendChild(descriptionP);

    // Render Options/Dialogue
    const optionsContainer = document.createElement('ul');
    let options = window.state.currentDialogue ? window.state.currentDialogue.options : currentState.options;

    if (window.state.currentDialogue && !options && window.state.currentDialogue.nextState) {
        options = { "continue": window.state.currentDialogue.nextState };
    }

    if (options) {
        for (const [label, target] of Object.entries(options)) {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = "#";
            a.textContent = label;
            a.addEventListener('click', (e) => {
                e.preventDefault();
                processChoice(label);
            });
            li.appendChild(a);
            optionsContainer.appendChild(li);
        }
    }
    storyEl.appendChild(optionsContainer);

    // Auto-scroll to top of story or bottom of response
    storyEl.scrollTop = 0;
}

// Navigation Logic
function navigateToState(statePath) {
    const [period, stateKey] = statePath.split('.');
    if (!gameData[period] || !gameData[period][stateKey]) {
        console.error("Navigation target not found:", statePath);
        return;
    }

    // Inter-era travel redirection logic (Vortex)
    const currentPeriod = window.state.gameState.split('.')[0];
    if (period !== 'core' && currentPeriod !== period) {
        if (window.state.gameState !== 'core.vortex' && window.state.gameState !== 'core.vortex_sync' && window.state.gameState !== 'core.vortex_final') {
            window.state.destination = statePath;
            window.state.syncLevel = 0;
            navigateToState('core.vortex');
            return;
        }
    }

    if (window.state.gameState === 'core.vortex_sync' && statePath === window.state.destination) {
        window.state.destination = null;
    }

    const oldState = window.state.gameState;
    window.state.gameState = statePath;
    window.state.currentDialogue = null;

    // Update theme
    const container = document.getElementById('game-container');
    container.classList.remove('dino-theme', 'past-theme', 'future-theme', 'core-theme');
    container.classList.add(`${period}-theme`);

    const newState = gameData[period][stateKey];

    // Future era specific logic: moving adds a bit of suspicion
    if (period === 'future' && stateKey !== 'intro' && !stateKey.includes('fail') && !stateKey.includes('ending')) {
        window.state.suspicion = Math.min(100, window.state.suspicion + 2);
    }

    // Hook: onEnter
    if (newState.onEnter) {
        newState.onEnter();
    }

    // Paradox/Antagonist periodic events
    if (period !== 'core' && Math.random() < 0.15) {
        triggerParadoxEvent();
    }
    if (period !== 'core' && Math.random() < 0.1) {
        moveAntagonist();
    }

    // Handle reloads for reset states
    if (statePath === 'core.start' && oldState && oldState !== 'core.start') {
        location.reload();
    }

    // Check game status after navigation
    checkGameStatus();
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

function triggerParadoxEvent() {
    const events = [
        "A sudden tremor shakes the ground. The air ripples with temporal static.",
        "You catch a glimpse of yourself from a few minutes ago. The double vanishes instantly.",
        "The colors of the world around you shift and invert for a brief second.",
        "A distant sound of glass shattering echoes through the air, though nothing has broken."
    ];
    const event = events[Math.floor(Math.random() * events.length)];
    window.state.lastResponse = (window.state.lastResponse ? window.state.lastResponse + "\n\n" : "") + "PARADOX EVENT: " + event;
    window.state.paradoxScore = Math.min(100, window.state.paradoxScore + 5);
}

function moveAntagonist() {
    const messages = [
        "You feel a cold chill. Someone is watching you from the shadows.",
        "You notice a hooded figure disappearing around a corner in the distance.",
        "A faint, blue holographic shimmer suggests a recent temporal jump nearby.",
        "The sound of heavy, deliberate footsteps echoes behind you, then stops."
    ];
    const msg = messages[Math.floor(Math.random() * messages.length)];
    window.state.lastResponse = (window.state.lastResponse ? window.state.lastResponse + "\n\n" : "") + "THREAT DETECTED: " + msg;
    window.state.suspicion = Math.min(100, window.state.suspicion + 5);
}

// Input and Choice Processing
function processChoice(input) {
    const cleanInput = input.toLowerCase().trim();
    if (!cleanInput) return;

    window.state.lastResponse = null; // Clear previous response
    addToChronicle(input);

    // Global Commands
    if (handleGlobalCommands(cleanInput)) return;

    // Current Context (Dialogue or State Options)
    if (handleDialogue(cleanInput)) return;
    if (handleStateOptions(cleanInput)) return;

    // If nothing handled it
    window.state.lastResponse = "That action has no effect here.";
}

function handleGlobalCommands(input) {
    const commands = {
        'sync': () => {
            if (window.state.gameState === 'core.vortex' || window.state.gameState === 'core.vortex_sync') {
                window.state.syncLevel += 50;
                if (window.state.syncLevel >= 100) {
                    window.state.lastResponse = "Temporal synchronization complete. Destination locked.";
                    navigateToState('core.vortex_sync');
                } else {
                    window.state.lastResponse = `Synchronizing... [${window.state.syncLevel}%]`;
                    navigateToState('core.vortex');
                }
                return true;
            }
            return false;
        }
    };

    if (commands[input]) {
        return commands[input]();
    }
    return false;
}

function handleDialogue(input) {
    const [period, stateKey] = window.state.gameState.split('.');
    const currentState = gameData[period][stateKey];

    // Check for free-text puzzles first
    if (currentState.puzzle && currentState.puzzle.answer.toLowerCase() === input) {
        window.state.lastResponse = currentState.puzzle.successResponse;
        navigateToState(currentState.puzzle.nextState);
        return true;
    }

    const dialogueSource = window.state.currentDialogue || (currentState.dialogue ? currentState.dialogue.start : null);
    if (!dialogueSource) return false;

    let options = dialogueSource.options;
    if (!options && dialogueSource.nextState) {
        options = { "continue": dialogueSource.nextState };
    }

    if (options) {
        const match = Object.keys(options).find(k => k.toLowerCase() === input);
        if (match) {
            const choice = options[match];

            if (typeof choice === 'string') {
                if (choice.includes('.')) {
                    navigateToState(choice);
                } else {
                    window.state.currentDialogue = currentState.dialogue[choice];
                }
            } else {
                // Complex choice object
                if (choice.response) window.state.lastResponse = choice.response;
                if (choice.onChoose) choice.onChoose();

                if (choice.nextState) {
                    if (choice.nextState.includes('.')) {
                        navigateToState(choice.nextState);
                    } else {
                        window.state.currentDialogue = currentState.dialogue[choice.nextState];
                    }
                } else if (choice.options) {
                    window.state.currentDialogue = choice;
                } else {
                    window.state.currentDialogue = null;
                }
            }
            return true;
        }
    }
    return false;
}

function handleStateOptions(input) {
    const [period, stateKey] = window.state.gameState.split('.');
    const options = gameData[period][stateKey].options;

    if (options) {
        const match = Object.keys(options).find(k => k.toLowerCase() === input);
        if (match) {
            let target = options[match];
            if (typeof target === 'function') {
                target = target();
            }
            navigateToState(target);
            return true;
        }
    }
    return false;
}

// Event Listeners
document.getElementById('submit-button').addEventListener('click', () => {
    const input = document.getElementById('user-input');
    processChoice(input.value);
    input.value = '';
});

document.getElementById('user-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        processChoice(e.target.value);
        e.target.value = '';
    }
});

// Initialization
window.onload = () => {
    updateInventory();
    updateJournal();
    updateMemory();
    updateStats();
    renderStory();
};
