// DOM Elements
const storyArea = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const inventoryDisplay = document.getElementById('inventory-display');
const journalDisplay = document.getElementById('journal-display');
const chronicleLog = document.getElementById('chronicle-log');
const paradoxScoreText = document.getElementById('paradox-score');
const paradoxBar = document.getElementById('paradox-bar');
const suspicionText = document.getElementById('suspicion-level');
const suspicionBar = document.getElementById('suspicion-bar');
const gameContainer = document.getElementById('game-container');

// Centralized State
window.state = {
    gameState: 'core.start',
    inventory: [],
    journal: [],
    memory: [],
    paradoxScore: 0,
    suspicion: 0,
    lastResponse: null,
    currentDialogue: null,
    syncLevel: 0, // For the vortex stabilization
    redemptionPath: false, // Track if redemption conditions are met
    destination: null
};

// Live-Sync State to UI
Object.defineProperty(window, 'inventory', { get: () => window.state.inventory, set: (v) => { window.state.inventory = v; updateInventory(); } });
Object.defineProperty(window, 'journal', { get: () => window.state.journal, set: (v) => { window.state.journal = v; updateJournal(); } });
Object.defineProperty(window, 'memory', { get: () => window.state.memory, set: (v) => { window.state.memory = v; } });
Object.defineProperty(window, 'paradoxScore', { get: () => window.state.paradoxScore, set: (v) => { window.state.paradoxScore = Math.min(100, Math.max(0, v)); updateParadoxScore(); } });
Object.defineProperty(window, 'suspicion', { get: () => window.state.suspicion, set: (v) => { window.state.suspicion = Math.min(100, Math.max(0, v)); updateSuspicion(); } });
Object.defineProperty(window, 'lastResponse', { get: () => window.state.lastResponse, set: (v) => { window.state.lastResponse = v; } });

// UI Update Functions
function updateInventory() {
    inventoryDisplay.innerHTML = '';
    if (window.state.inventory.length === 0) {
        inventoryDisplay.innerHTML = '<span style="opacity:0.5">Empty</span>';
        return;
    }
    const ul = document.createElement('ul');
    window.state.inventory.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        ul.appendChild(li);
    });
    inventoryDisplay.appendChild(ul);
}

function updateJournal() {
    journalDisplay.innerHTML = '';
    if (window.state.journal.length === 0) {
        journalDisplay.innerHTML = '<span style="opacity:0.5">No entries</span>';
        return;
    }
    const ul = document.createElement('ul');
    window.state.journal.forEach(entry => {
        const li = document.createElement('li');
        li.textContent = entry;
        ul.appendChild(li);
    });
    journalDisplay.appendChild(ul);
}

function updateParadoxScore() {
    paradoxScoreText.textContent = window.state.paradoxScore;
    paradoxBar.style.width = `${window.state.paradoxScore}%`;
    if (window.state.paradoxScore >= 50) gameContainer.classList.add('paradox-glitch');
    else gameContainer.classList.remove('paradox-glitch');
    checkGameStatus();
}

function updateSuspicion() {
    suspicionText.textContent = `${window.state.suspicion}%`;
    suspicionBar.style.width = `${window.state.suspicion}%`;
    checkGameStatus();
}

function addToChronicle(text) {
    const div = document.createElement('div');
    div.textContent = `> ${text}`;
    chronicleLog.prepend(div);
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

function moveAntagonist() {
    // Random chance for antagonist to interfere and increase suspicion or paradox
    if (Math.random() < 0.15 && !window.state.gameState.includes('core')) {
        const events = [
            { msg: "You feel a cold shiver. Someone is watching you from the shadows.", suspicion: 5 },
            { msg: "A ripple of temporal energy washes over you. The antagonist is near.", paradox: 5 },
            { msg: "You notice a holographic drone scanning the area. It seems to be looking for you.", suspicion: 10 }
        ];
        const event = events[Math.floor(Math.random() * events.length)];
        window.state.lastResponse = (window.state.lastResponse ? window.state.lastResponse + " " : "") + event.msg;
        if (event.suspicion) window.suspicion += event.suspicion;
        if (event.paradox) window.paradoxScore += event.paradox;
    }
}

function triggerParadoxEvent() {
    if (window.state.paradoxScore > 30 && Math.random() < 0.1) {
        const events = [
            "A nearby object flickers out of existence and reappears moments later.",
            "You hear your own voice whispering behind you, but no one is there.",
            "Colors seem to bleed and smear at the edges of your vision."
        ];
        const msg = events[Math.floor(Math.random() * events.length)];
        window.state.lastResponse = (window.state.lastResponse ? window.state.lastResponse + " " : "") + msg;
    }
}

// Navigation Logic
function navigateToState(statePath) {
    const [period, stateKey] = statePath.split('.');
    if (!gameData[period] || !gameData[period][stateKey]) {
        console.error(`Invalid state: ${statePath}`);
        return;
    }

    const oldState = window.state.gameState;
    const oldPeriod = oldState ? oldState.split('.')[0] : null;

    // Reset dialogue when moving
    window.state.currentDialogue = null;
    window.state.gameState = statePath;

    // Redirection to Vortex during travel
    if (oldPeriod && oldPeriod !== 'core' && period !== oldPeriod && period !== 'core'
        && statePath !== 'core.vortex' && statePath !== 'core.vortex_sync') {
        console.log(`Redirecting to vortex: from ${oldPeriod} to ${period}`);
        window.state.destination = statePath;
        navigateToState('core.vortex');
        return;
    }

    // Apply Themes
    gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
    if (period === 'dino') gameContainer.classList.add('dino-theme');
    else if (period === 'past') gameContainer.classList.add('past-theme');
    else if (period === 'future') gameContainer.classList.add('future-theme');

    const newState = gameData[period][stateKey];

    // Lifecycle hooks
    if (newState.onEnter) {
        newState.onEnter();
        // Guard against secondary navigation in onEnter
        if (window.state.gameState !== statePath) return;
    }

    // Auto-start dialogue if defined
    if (newState.dialogue && !newState.options) {
        window.state.currentDialogue = newState.dialogue.start || newState.dialogue;
    }

    // Future era suspicion
    if (period === 'future' && stateKey !== 'intro' && !stateKey.includes('fail')) {
        window.suspicion += 2;
    }

    // Reload on restart
    if ((statePath === 'core.start' || stateKey === 'reset') && oldState && oldState !== 'core.start') {
        location.reload();
        return;
    }

    renderStory();
}

function getCurrentState() {
    const [period, stateKey] = window.state.gameState.split('.');
    return gameData[period][stateKey];
}

// Input Handling
const GLOBAL_COMMANDS = {
    'help': () => { window.state.lastResponse = "Available commands: help, inventory, journal, status, sync (in vortex), use [item]."; },
    'inventory': () => { window.state.lastResponse = `Inventory: ${window.state.inventory.join(', ') || 'Empty'}`; },
    'journal': () => { window.state.lastResponse = `Journal has ${window.state.journal.length} entries. See sidebar.`; },
    'status': () => { window.state.lastResponse = `Paradox: ${window.state.paradoxScore}, Suspicion: ${window.state.suspicion}%.`; },
    'sync': () => {
        if (window.state.gameState === 'core.vortex' || window.state.gameState === 'core.vortex_sync') {
            window.state.syncLevel += 25;
            if (window.state.syncLevel >= 100) {
                window.state.lastResponse = "Vortex stabilized! Proceeding to destination.";
                window.state.syncLevel = 0;
                // Destination is usually handled by the 'sync' option in gameData or logic here
            } else {
                window.state.lastResponse = `Synchronizing... ${window.state.syncLevel}% complete.`;
            }
        } else {
            window.state.lastResponse = "Nothing to synchronize here.";
        }
    }
};

function processChoice(input) {
    const currentState = getCurrentState();
    window.state.lastResponse = null; // Clear old response

    // Random events
    moveAntagonist();
    triggerParadoxEvent();

    // 1. Global Commands
    if (GLOBAL_COMMANDS[input]) {
        GLOBAL_COMMANDS[input]();
        renderStory();
        return;
    }

    // 2. Dialogue / Puzzles
    if (handleDialogue(input)) {
        if (window.state.lastResponse) addToChronicle(window.state.lastResponse);
        renderStory();
        return;
    }

    // 3. State Options
    const options = (window.state.currentDialogue && window.state.currentDialogue.options) || currentState.options;
    if (options) {
        const matchedKey = Object.keys(options).find(k => k.toLowerCase() === input);
        if (matchedKey) {
            let next = options[matchedKey];
            if (typeof next === 'function') next = next();
            if (next) navigateToState(next);
            return;
        }
    }

    // Invalid input
    const err = document.createElement('p');
    err.className = 'error-message';
    err.textContent = `Unknown command: "${input}"`;
    storyArea.appendChild(err);
}

function handleDialogue(input) {
    let active = window.state.currentDialogue;
    const currentState = getCurrentState();

    // If no active dialogue node but state has dialogue, start it
    if (!active && currentState.dialogue) {
        active = currentState.dialogue.start || currentState.dialogue;
    }

    if (!active) {
        // Free-text puzzle check
        if (currentState.puzzle && currentState.puzzle.answer.toLowerCase() === input) {
            window.state.lastResponse = currentState.puzzle.successResponse;
            navigateToState(currentState.puzzle.nextState);
            return true;
        }
        return false;
    }

    // Match dialogue options
    const options = active.options || active;
    const matchedKey = Object.keys(options).find(k => k.toLowerCase() === input);

    if (matchedKey) {
        const choice = options[matchedKey];
        if (typeof choice === 'string') {
            if (choice.includes('.')) navigateToState(choice);
            else window.state.currentDialogue = currentState.dialogue[choice];
        } else {
            // Choice object
            if (choice.response) window.state.lastResponse = choice.response;
            if (choice.onChoose) choice.onChoose();
            if (choice.nextState) {
                if (choice.nextState.includes('.')) navigateToState(choice.nextState);
                else window.state.currentDialogue = currentState.dialogue[choice.nextState];
            } else if (choice.options) {
                window.state.currentDialogue = choice;
            } else {
                window.state.currentDialogue = null;
            }
        }
        return true;
    }

    // Auto-continue
    if (input === 'continue' && active.nextState) {
        if (active.nextState.includes('.')) navigateToState(active.nextState);
        else window.state.currentDialogue = currentState.dialogue[active.nextState];
        return true;
    }

    return false;
}

// Rendering
function renderStory() {
    storyArea.innerHTML = '';
    const currentState = getCurrentState();

    if (window.state.lastResponse) {
        const resp = document.createElement('p');
        resp.className = 'dialogue-response';
        resp.textContent = window.state.lastResponse;
        storyArea.appendChild(resp);
    }

    const activeNode = window.state.currentDialogue || currentState;
    const p = document.createElement('p');
    p.textContent = typeof activeNode.text === 'function' ? activeNode.text() : activeNode.text;
    storyArea.appendChild(p);

    const options = activeNode.options || (activeNode.nextState ? { 'continue': activeNode.nextState } : null);
    if (options) {
        const ul = document.createElement('ul');
        Object.keys(options).forEach(opt => {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.textContent = opt;
            a.addEventListener('click', () => {
                userInput.value = opt;
                processInput();
            });
            li.appendChild(a);
            ul.appendChild(li);
        });
        storyArea.appendChild(ul);
    }

    storyArea.parentElement.scrollTop = 0;
}

function processInput() {
    const input = userInput.value.trim().toLowerCase();
    if (!input) return;

    userInput.value = '';
    processChoice(input);
}

// Event Listeners
submitButton.addEventListener('click', processInput);
userInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') processInput(); });

// Initialization
updateInventory();
updateJournal();
updateParadoxScore();
updateSuspicion();
navigateToState('core.start');

// Ensure UI stays in sync after engine actions
const originalProcessChoice = processChoice;
processChoice = function(input) {
    originalProcessChoice(input);
    updateInventory();
    updateJournal();
};

const originalNavigate = navigateToState;
navigateToState = function(path) {
    originalNavigate(path);
    updateInventory();
    updateJournal();
};
