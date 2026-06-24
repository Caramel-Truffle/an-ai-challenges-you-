/**
 * The Chronos Sphere - Core Engine
 */

// Global State Object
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
    redemptionPath: false,
    destination: null,
    chronicle: []
};

// Define global proxies for easy access in gameData.js
const proxyKeys = ['inventory', 'journal', 'memory', 'paradoxScore', 'suspicion', 'lastResponse', 'gameState'];
proxyKeys.forEach(key => {
    Object.defineProperty(window, key, {
        get: () => window.state[key],
        set: (val) => { window.state[key] = val; },
        configurable: true
    });
});

// DOM Elements
const storyEl = document.getElementById('story');
const userInputEl = document.getElementById('user-input');
const submitBtn = document.getElementById('submit-button');
const inventoryEl = document.getElementById('inventory-display');
const journalEl = document.getElementById('journal-display');
const paradoxEl = document.getElementById('paradox-score');
const suspicionEl = document.getElementById('suspicion-level');
const chronicleEl = document.getElementById('chronicle-display');
const containerEl = document.getElementById('game-container');

/**
 * Navigation Logic
 */
function navigateToState(statePath) {
    if (!statePath) return;

    const [period, stateKey] = statePath.split('.');
    if (!gameData[period] || !gameData[period][stateKey]) {
        console.error(`Invalid navigation: ${statePath}`);
        return;
    }

    const oldState = window.state.gameState;
    window.state.gameState = statePath;
    window.state.currentDialogue = null;

    const newState = gameData[period][stateKey];

    // Era Redirection Logic (The Vortex)
    const currentEra = oldState ? oldState.split('.')[0] : null;
    if (currentEra && currentEra !== 'core' && period !== 'core' && period !== currentEra &&
        window.state.gameState !== 'core.vortex' &&
        window.state.gameState !== 'core.vortex_sync' &&
        window.state.gameState !== 'core.vortex_final') {

        window.state.destination = statePath;
        window.state.gameState = 'core.vortex';
        updateUI();
        return;
    }

    // Reset UI reload for start
    if (statePath === 'core.start' && oldState && oldState !== 'core.start') {
        location.reload();
        return;
    }

    // Apply Era Theme
    containerEl.classList.remove('dino-theme', 'past-theme', 'future-theme');
    if (period === 'dino') containerEl.classList.add('dino-theme');
    else if (period === 'past') containerEl.classList.add('past-theme');
    else if (period === 'future') containerEl.classList.add('future-theme');

    // Trigger onEnter hook
    if (newState.onEnter) {
        newState.onEnter();
        // Guard against double navigation in onEnter
        if (window.state.gameState !== statePath) return;
    }

    // Log to Chronicle
    logToChronicle(statePath);

    updateUI();
}

/**
 * Input Processing
 */
function processChoice(choiceInput) {
    const input = choiceInput.toLowerCase().trim();
    if (!input) return;

    // Clear last response before processing new action
    window.state.lastResponse = null;

    // 1. Check Global Commands (SYNC, STATUS, etc)
    if (handleGlobalCommands(input)) return;

    const currentState = getCurrentState();
    if (!currentState) return;

    // 2. Handle Dialogue/Puzzle Puzzles (Free text)
    if (handleDialogueOrPuzzle(input, currentState)) {
        updateUI();
        return;
    }

    // 3. Handle Direct Options
    if (handleOptions(input, currentState)) {
        updateUI();
        return;
    }

    showError("Command not recognized.");
}

function handleGlobalCommands(input) {
    if (input === 'sync' && (window.state.gameState === 'core.vortex' || window.state.gameState === 'core.vortex_sync')) {
        window.state.syncLevel = Math.min(100, window.state.syncLevel + 50);
        if (window.state.syncLevel >= 100) {
            window.state.lastResponse = "Temporal synchronization complete. Phase shift initiated.";
            navigateToState(window.state.destination || 'core.sphere');
        } else {
            window.state.lastResponse = `Synchronization at ${window.state.syncLevel}%. Maintain focus.`;
            navigateToState('core.vortex_sync');
        }
        return true;
    }

    if (input === 'reset') {
        navigateToState('core.reset');
        return true;
    }

    return false;
}

function handleDialogueOrPuzzle(input, state) {
    // Check for active dialogue
    if (window.state.currentDialogue) {
        const d = window.state.currentDialogue;
        if (d.options && d.options[input]) {
            executeChoice(d.options[input]);
            return true;
        }
        // Fallback for simple key-value dialogue
        if (d[input]) {
            executeChoice(d[input]);
            return true;
        }
    }

    // Check for state-level puzzle
    if (state.puzzle) {
        if (state.puzzle.correct === input) {
            executeChoice(state.puzzle.success);
        } else {
            executeChoice(state.puzzle.fail);
        }
        return true;
    }

    // Check for state-level dialogue start
    if (state.dialogue && input.includes('talk')) {
        window.state.currentDialogue = state.dialogue.start;
        return true;
    }

    return false;
}

function handleOptions(input, state) {
    if (!state.options) return false;

    // Direct match or partial match for link text
    const optionKey = Object.keys(state.options).find(k => k.toLowerCase() === input || k.toLowerCase().includes(input));
    if (optionKey) {
        executeChoice(state.options[optionKey]);
        return true;
    }
    return false;
}

function executeChoice(choice) {
    if (typeof choice === 'function') {
        const result = choice();
        if (typeof result === 'string') navigateToState(result);
    } else if (typeof choice === 'string') {
        if (choice.includes('.')) {
            navigateToState(choice);
        } else {
            // Dialogue jump
            const currentState = getCurrentState();
            if (currentState.dialogue && currentState.dialogue[choice]) {
                window.state.currentDialogue = currentState.dialogue[choice];
            }
        }
    } else if (typeof choice === 'object') {
        if (choice.response) window.state.lastResponse = choice.response;
        if (choice.onChoose) choice.onChoose();
        if (choice.nextState) {
            if (choice.nextState.includes('.')) navigateToState(choice.nextState);
            else {
                const currentState = getCurrentState();
                if (currentState.dialogue && currentState.dialogue[choice.nextState]) {
                    window.state.currentDialogue = currentState.dialogue[choice.nextState];
                }
            }
        }
    }
}

/**
 * UI Rendering
 */
function updateUI() {
    checkGameStatus();
    renderStory();
    updateInventory();
    updateJournal();
    updateStats();
    updateChronicle();
}

function renderStory() {
    storyEl.innerHTML = '';

    if (window.state.lastResponse) {
        const respP = document.createElement('p');
        respP.className = 'dialogue-response';
        respP.textContent = window.state.lastResponse;
        storyEl.appendChild(respP);
    }

    const state = getCurrentState();
    if (!state) return;

    const descP = document.createElement('p');
    let text = window.state.currentDialogue ? window.state.currentDialogue.text : state.text;
    if (typeof text === 'function') text = text();
    descP.innerHTML = text;
    storyEl.appendChild(descP);

    // Render Options as Links
    const options = window.state.currentDialogue ? window.state.currentDialogue.options : state.options;
    if (options) {
        const list = document.createElement('ul');
        for (const optText in options) {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.textContent = optText;
            a.addEventListener('click', () => {
                userInputEl.value = optText;
                processInput();
            });
            li.appendChild(a);
            list.appendChild(li);
        }
        storyEl.appendChild(list);
    }
}

function updateInventory() {
    inventoryEl.innerHTML = window.state.inventory.map(item => `<div>[ ${item} ]</div>`).join('');
}

function updateJournal() {
    journalEl.innerHTML = window.state.journal.map(entry => `<div>• ${entry}</div>`).join('');
}

function updateStats() {
    paradoxEl.textContent = `Paradox: ${window.state.paradoxScore}`;
    suspicionEl.textContent = `Suspicion: ${window.state.suspicion}%`;

    if (window.state.paradoxScore >= 50) containerEl.classList.add('paradox-glitch');
    else containerEl.classList.remove('paradox-glitch');
}

function updateChronicle() {
    chronicleEl.innerHTML = window.state.chronicle.slice(-10).reverse().map(entry => `
        <div class="chronicle-entry">
            <span class="chronicle-location">${entry.state}</span><br>
            ${entry.time}
        </div>
    `).join('');
}

/**
 * Helpers
 */
function getCurrentState() {
    const [period, stateKey] = window.state.gameState.split('.');
    return gameData[period][stateKey];
}

function logToChronicle(statePath) {
    window.state.chronicle.push({
        state: statePath,
        time: new Date().toLocaleTimeString()
    });
}

function checkGameStatus() {
    if (window.state.paradoxScore >= 100 && window.state.gameState !== 'core.paradox_ending') {
        navigateToState('core.paradox_ending');
    }
    if (window.state.suspicion >= 100 && !window.state.gameState.includes('antagonist_encounter') && !window.state.gameState.includes('ending')) {
        navigateToState('future.antagonist_encounter');
    }
}

function triggerParadoxEvent(msg) {
    window.state.paradoxScore += 10;
    const paradoxMsg = msg || "A ripple of instability waves through the room. Reality flickers.";
    if (window.state.lastResponse) window.state.lastResponse += "\n\n" + paradoxMsg;
    else window.state.lastResponse = paradoxMsg;
    updateUI();
}

function moveAntagonist() {
    // Logic for the antagonist moving or interacting
    const events = [
        "You feel a cold chill. Someone is watching you from the shadows of time.",
        "A holographic projection of Dr. Thorne appears briefly, his face etched with desperation.",
        "A temporal displacement signature detected nearby. The antagonist is closing in."
    ];
    const event = events[Math.floor(Math.random() * events.length)];
    if (window.state.lastResponse) window.state.lastResponse += "\n\n" + event;
    else window.state.lastResponse = event;
    updateUI();
}

function showError(msg) {
    const p = document.createElement('p');
    p.className = 'system-msg';
    p.textContent = msg;
    storyEl.appendChild(p);
}

function processInput() {
    const input = userInputEl.value;
    userInputEl.value = '';
    processChoice(input);
}

// Event Listeners
submitBtn.addEventListener('click', processInput);
userInputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') processInput();
});

// Initialization
navigateToState('core.start');
