// Select DOM Elements
const storyArea = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const inventoryList = document.getElementById('inventory-list');
const journalDisplay = document.getElementById('journal-display');
const chronicleLog = document.getElementById('chronicle-log');
const paradoxFill = document.getElementById('paradox-fill');
const suspicionFill = document.getElementById('suspicion-fill');
const paradoxText = document.getElementById('paradox-score');
const suspicionText = document.getElementById('suspicion-level');
const statsExtra = document.getElementById('stats-extra');

// Initialize Global State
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
    noiseLevel: 0,
    prevState: null
};

// Sync legacy globals for compatibility with gameData.js hooks
['inventory', 'journal', 'memory', 'paradoxScore', 'suspicion', 'lastResponse', 'gameState'].forEach(key => {
    Object.defineProperty(window, key, {
        get: () => window.state[key],
        set: (val) => { window.state[key] = val; },
        configurable: true
    });
});

// UI Update Functions
function updateInventory() {
    inventoryList.innerHTML = '';
    window.state.inventory.forEach(item => {
        const li = document.createElement('li');
        li.textContent = `> ${item}`;
        inventoryList.appendChild(li);
    });
}

function updateJournal() {
    journalDisplay.innerHTML = '';
    window.state.journal.forEach(entry => {
        const p = document.createElement('p');
        p.textContent = `• ${entry}`;
        p.style.marginBottom = '8px';
        journalDisplay.appendChild(p);
    });
}

function updateStats() {
    paradoxText.textContent = `Paradox Score: ${window.state.paradoxScore}`;
    paradoxFill.style.width = `${Math.min(100, window.state.paradoxScore)}%`;

    suspicionText.textContent = `Suspicion: ${window.state.suspicion}%`;
    suspicionFill.style.width = `${Math.min(100, window.state.suspicion)}%`;

    const container = document.getElementById('game-container');
    if (window.state.paradoxScore >= 50) container.classList.add('paradox-glitch');
    else container.classList.remove('paradox-glitch');

    // Display Noise level if in Dino era
    if (window.state.gameState.startsWith('dino')) {
        statsExtra.textContent = `Noise Level: ${window.state.noiseLevel}`;
    } else {
        statsExtra.textContent = '';
    }

    checkGameStatus();
}

function addToChronicle(text) {
    if (!text) return;
    window.state.chronicle.unshift(text);
    if (window.state.chronicle.length > 20) window.state.chronicle.pop();
    renderChronicle();
}

function renderChronicle() {
    chronicleLog.innerHTML = '';
    window.state.chronicle.forEach(entry => {
        const div = document.createElement('div');
        div.className = 'chronicle-entry';
        div.textContent = entry;
        chronicleLog.appendChild(div);
    });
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

// Engine Functions
function navigateToState(statePath) {
    const parts = statePath.split('.');
    const period = parts[0];
    const stateKey = parts[1];

    if (!gameData[period] || !gameData[period][stateKey]) {
        console.error("Invalid state path:", statePath);
        return;
    }

    // Inter-era travel redirection logic
    const currentPeriod = window.state.gameState.split('.')[0];
    if (period !== 'core' && currentPeriod !== 'core' && period !== currentPeriod && statePath !== 'core.vortex' && window.state.gameState !== 'core.vortex') {
        window.state.destinationState = statePath;
        navigateToState('core.vortex');
        return;
    }

    // Manual reload on restart
    if ((statePath === 'core.start' || statePath === 'core.reset') && window.state.gameState && window.state.gameState !== 'core.start') {
        location.reload();
        return;
    }

    window.state.prevState = window.state.gameState;
    window.state.gameState = statePath;
    window.state.currentDialogue = null;

    const newState = gameData[period][stateKey];

    // Theme switching
    const container = document.getElementById('game-container');
    container.classList.remove('dino-theme', 'past-theme', 'future-theme');
    if (period === 'dino') container.classList.add('dino-theme');
    else if (period === 'past') container.classList.add('past-theme');
    else if (period === 'future') container.classList.add('future-theme');

    // Hooks
    if (newState.onEnter) newState.onEnter();

    // Future era suspicion
    if (period === 'future' && stateKey !== 'intro' && !stateKey.includes('fail')) {
        window.state.suspicion = Math.min(100, window.state.suspicion + 2);
    }

    // Render
    renderStory();
    updateInventory();
    updateJournal();
    updateStats();
}

function renderStory() {
    storyArea.innerHTML = '';

    if (window.state.lastResponse) {
        const respP = document.createElement('p');
        respP.className = 'dialogue-response';
        respP.textContent = window.state.lastResponse;
        storyArea.appendChild(respP);
        // Do not clear lastResponse here, it's cleared at start of processInput
    }

    const [period, stateKey] = window.state.gameState.split('.');
    const currentState = gameData[period][stateKey];

    const textP = document.createElement('p');
    let options = {};

    if (window.state.currentDialogue) {
        textP.textContent = window.state.currentDialogue.text;
        options = window.state.currentDialogue.options || {};
        if (!window.state.currentDialogue.options && window.state.currentDialogue.nextState) {
            options = { "continue": window.state.currentDialogue.nextState };
        }
    } else {
        textP.textContent = currentState.text;
        options = currentState.options || {};
        // Auto-initialize dialogue if it exists and no options
        if (currentState.dialogue && Object.keys(options).length === 0) {
            window.state.currentDialogue = currentState.dialogue.start || currentState.dialogue;
            renderStory();
            return;
        }
    }

    storyArea.appendChild(textP);

    if (options) {
        const ul = document.createElement('ul');
        for (const [label, target] of Object.entries(options)) {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = "#";
            a.textContent = label;
            a.onclick = (e) => {
                e.preventDefault();
                userInput.value = label;
                processInput();
            };
            li.appendChild(a);
            ul.appendChild(li);
        }
        storyArea.appendChild(ul);
    }
}

const globalCommands = {
    'listen': () => {
        if (window.state.gameState.startsWith('dino.tall_grass')) {
            if (window.state.noiseLevel > 5) {
                window.state.lastResponse = "You hear heavy breathing and clicking sounds nearby. Something is stalking you.";
            } else {
                window.state.lastResponse = "You hear the wind whistling through the grass and a faint metallic clinking to the right.";
            }
        } else {
            window.state.lastResponse = "You hear the natural sounds of the era.";
        }
    },
    'use key': () => {
        if (window.state.gameState === 'core.sphere' || window.state.gameState === 'core.start') {
            if (window.state.inventory.includes('Temporal Core (Dino)') &&
                window.state.inventory.includes('Temporal Core (Past)') &&
                window.state.inventory.includes('Temporal Core (Future)')) {
                navigateToState('core.rift_1');
            } else {
                window.state.lastResponse = "The key pulses, but you lack the power to activate it fully.";
            }
        }
    },
    'sync': () => {
        if (window.state.gameState === 'core.vortex') {
            window.state.syncLevel += 25;
            window.state.lastResponse = `Synchronization: ${window.state.syncLevel}%`;
            if (window.state.syncLevel >= 100) {
                window.state.syncLevel = 0;
                navigateToState(window.state.destinationState || 'core.sphere');
            }
        }
    }
};

function processInput() {
    const input = userInput.value.trim().toLowerCase();
    userInput.value = '';
    if (!input) return;

    window.state.lastResponse = null; // Clear previous response

    // 1. Global Commands
    if (globalCommands[input]) {
        globalCommands[input]();
        updateStats();
        renderStory();
        return;
    }

    const [period, stateKey] = window.state.gameState.split('.');
    const currentState = gameData[period][stateKey];

    // 2. Dialogue Handling
    if (window.state.currentDialogue) {
        const dia = window.state.currentDialogue;
        let choice = null;

        const options = dia.options || dia;
        const key = Object.keys(options).find(k => k.toLowerCase() === input);

        if (key) choice = options[key];
        else if (input === 'continue' && dia.nextState) choice = dia.nextState;

        if (choice) {
            if (typeof choice === 'string') {
                if (choice.includes('.')) navigateToState(choice);
                else window.state.currentDialogue = currentState.dialogue[choice];
            } else {
                window.state.lastResponse = choice.response || choice.text;
                if (choice.onChoose) choice.onChoose();
                if (choice.nextState) {
                    if (choice.nextState.includes('.')) navigateToState(choice.nextState);
                    else window.state.currentDialogue = (currentState.dialogue && currentState.dialogue[choice.nextState]) ? currentState.dialogue[choice.nextState] : choice;
                } else if (choice.options) {
                    window.state.currentDialogue = choice;
                } else {
                    window.state.currentDialogue = null;
                }
            }
            addToChronicle(`> ${input}`);
            if (window.state.lastResponse) addToChronicle(window.state.lastResponse);
            updateStats();
            renderStory();
            return;
        }
    }

    // 3. Puzzle Handling
    if (currentState.puzzle) {
        if (input === currentState.puzzle.answer.toLowerCase()) {
            window.state.lastResponse = currentState.puzzle.successResponse;
            addToChronicle(`> ${input}`);
            addToChronicle(window.state.lastResponse);
            navigateToState(currentState.puzzle.nextState);
            return;
        }
    }

    // 4. Standard Options
    if (currentState.options) {
        const key = Object.keys(currentState.options).find(k => k.toLowerCase() === input);
        if (key) {
            const next = currentState.options[key];
            addToChronicle(`> ${input}`);
            if (typeof next === 'function') navigateToState(next());
            else navigateToState(next);
            return;
        }
    }

    // 5. Invalid Input
    window.state.lastResponse = "Invalid command.";
    renderStory();
}

// Event Listeners
submitButton.addEventListener('click', processInput);
userInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') processInput(); });

// Start the game
navigateToState('core.start');
