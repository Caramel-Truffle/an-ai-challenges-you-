// DOM Elements
const storyArea = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const extraStatsDisplay = document.getElementById('stats-extra');
const inventoryDisplay = document.getElementById('inventory-display');
const journalDisplay = document.getElementById('journal-display');
const chronicleLog = document.getElementById('chronicle-log');
const gameContainer = document.getElementById('game-container');

// Centralized State
window.state = {
    gameState: 'core.start',
    prevState: null,
    inventory: [],
    journal: [],
    memory: [],
    paradoxScore: 0,
    suspicion: 0,
    syncLevel: 0,
    noiseLevel: 0,
    lastResponse: null,
    currentDialogue: null,
    chronicle: []
};

// State Syncing for gameData.js hooks
['inventory', 'journal', 'memory', 'paradoxScore', 'suspicion', 'lastResponse'].forEach(prop => {
    Object.defineProperty(window, prop, {
        get: () => window.state[prop],
        set: (val) => { window.state[prop] = val; }
    });
});

/**
 * Updates the entire UI based on the current state.
 */
function updateUI() {
    checkGameStatus();
    renderStory();
    updateInventory();
    updateJournal();
    updateChronicle();
    updateStats();
}

/**
 * Checks for game-over conditions or automatic transitions.
 */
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
 * Renders the story text and available options.
 */
function renderStory() {
    storyArea.innerHTML = '';

    if (window.state.lastResponse) {
        const responseEl = document.createElement('p');
        responseEl.className = 'dialogue-response';
        responseEl.textContent = window.state.lastResponse;
        storyArea.appendChild(responseEl);
    }

    const stateObj = getCurrentStateObject();
    if (!stateObj) return;

    const storyText = document.createElement('p');
    let options = {};

    if (window.state.currentDialogue) {
        storyText.textContent = window.state.currentDialogue.text;
        options = window.state.currentDialogue.options || (window.state.currentDialogue.nextState ? { 'continue': window.state.currentDialogue.nextState } : {});
    } else {
        storyText.textContent = stateObj.text;
        options = stateObj.options || {};
    }

    storyArea.appendChild(storyText);

    if (options) {
        const optionsList = document.createElement('ul');
        Object.keys(options).forEach(optKey => {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = '#';
            a.textContent = optKey;
            a.addEventListener('click', (e) => {
                e.preventDefault();
                userInput.value = optKey;
                processChoice();
            });
            li.appendChild(a);
            optionsList.appendChild(li);
        });
        storyArea.appendChild(optionsList);
    }
}

function updateInventory() {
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
}

function updateJournal() {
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
        journalDisplay.textContent = 'No entries yet.';
    }
}

function updateChronicle() {
    chronicleLog.innerHTML = '';
    window.state.chronicle.slice().reverse().forEach(entry => {
        const div = document.createElement('div');
        div.textContent = entry;
        chronicleLog.appendChild(div);
    });
}

function updateStats() {
    paradoxDisplay.textContent = `Paradox Score: ${window.state.paradoxScore}`;
    suspicionDisplay.textContent = `Suspicion: ${window.state.suspicion}%`;

    if (window.state.gameState.startsWith('dino.tall_grass')) {
        extraStatsDisplay.textContent = `Noise Level: ${window.state.noiseLevel}/3`;
    } else if (window.state.gameState === 'core.vortex') {
        extraStatsDisplay.textContent = `Sync Level: ${window.state.syncLevel}%`;
    } else {
        extraStatsDisplay.textContent = '';
    }

    if (window.state.paradoxScore >= 50) {
        gameContainer.classList.add('paradox-glitch');
    } else {
        gameContainer.classList.remove('paradox-glitch');
    }
}

/**
 * Navigates to a new game state.
 */
function navigateToState(statePath) {
    const [period, stateKey] = statePath.split('.');
    if (!gameData[period] || !gameData[period][stateKey]) {
        console.error("Invalid state:", statePath);
        return;
    }

    // Era-to-era travel redirection
    const currentPeriod = window.state.gameState.split('.')[0];
    if (period !== 'core' && currentPeriod !== 'core' && period !== currentPeriod && statePath !== 'core.vortex' && window.state.gameState !== 'core.vortex') {
        window.state.prevState = statePath; // Store intended destination
        window.state.gameState = 'core.vortex';
        window.state.paradoxScore += 10;
        addToChronicle("Entering Temporal Vortex...");
        updateUI();
        return;
    }

    // Reset noise if entering tall grass from outside
    if (statePath === 'dino.tall_grass' && window.state.gameState !== 'dino.tall_grass_move' && window.state.gameState !== 'dino.predator_nearby') {
        window.state.noiseLevel = 0;
    }

    // Restart logic
    if (statePath === 'core.start' && window.state.gameState && window.state.gameState !== 'core.start') {
        location.reload();
        return;
    }

    window.state.gameState = statePath;
    window.state.currentDialogue = null;

    // Apply themes
    gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
    if (period === 'dino') gameContainer.classList.add('dino-theme');
    if (period === 'past') gameContainer.classList.add('past-theme');
    if (period === 'future') gameContainer.classList.add('future-theme');

    const newState = gameData[period][stateKey];
    if (newState.onEnter) {
        newState.onEnter();
        // Guard against secondary navigation in onEnter
        if (window.state.gameState !== statePath) return;
    }

    // Dialogue initialization
    if (newState.dialogue && !newState.options) {
        window.state.currentDialogue = newState.dialogue.start || newState.dialogue;
    }

    // Automated events
    if (period === 'future' && !stateKey.includes('fail') && !stateKey.includes('intro')) {
        window.state.suspicion = Math.min(100, window.state.suspicion + 2);
    }

    if (statePath !== 'core.start' && !statePath.includes('ending')) {
        moveAntagonist();
        triggerParadoxEvent();
    }

    updateUI();
}

function getCurrentStateObject() {
    const [period, stateKey] = window.state.gameState.split('.');
    return gameData[period][stateKey];
}

/**
 * Handles user input processing.
 */
function processChoice() {
    const input = userInput.value.trim().toLowerCase();
    userInput.value = '';
    if (!input) return;

    window.state.lastResponse = null;
    const stateObj = getCurrentStateObject();

    // 1. Check Global Commands
    if (handleGlobalCommands(input)) return;

    // 2. Check Puzzle Input (Free Text)
    if (stateObj.puzzle && input === stateObj.puzzle.answer.toLowerCase()) {
        window.state.lastResponse = stateObj.puzzle.successResponse;
        addToChronicle(`Solved puzzle: ${input}`);
        navigateToState(stateObj.puzzle.nextState);
        return;
    }

    // 3. Check Dialogue
    if (handleDialogueInput(input)) return;

    // 4. Check Options
    if (handleOptionInput(input, stateObj)) return;

    // Invalid input
    showError("Invalid command or choice.");
}

function handleGlobalCommands(input) {
    const commands = {
        'listen': () => {
            if (window.state.gameState.startsWith('dino.tall_grass')) {
                window.state.lastResponse = "You hold your breath. To the left, the grass sway against the wind. To the right, a rhythmic thumping.";
            } else {
                window.state.lastResponse = "You hear the ambient sounds of the era.";
            }
            updateUI();
            return true;
        },
        'sync': () => {
            if (window.state.gameState === 'core.vortex') {
                window.state.syncLevel = Math.min(100, window.state.syncLevel + 25);
                window.state.lastResponse = `Synchronization improved: ${window.state.syncLevel}%`;
                if (window.state.syncLevel >= 100) {
                    window.state.lastResponse = "Chronos Sphere stabilized. Ready for transition.";
                }
                updateUI();
                return true;
            }
            return false;
        }
    };

    if (commands[input]) return commands[input]();
    return false;
}

function handleDialogueInput(input) {
    if (!window.state.currentDialogue) return false;

    const diag = window.state.currentDialogue;
    let choice = null;

    if (diag.options) {
        const key = Object.keys(diag.options).find(k => k.toLowerCase() === input);
        if (key) choice = diag.options[key];
    } else {
        const key = Object.keys(diag).find(k => k.toLowerCase() === input);
        if (key) choice = diag[key];
    }

    if (!choice && input === 'continue' && diag.nextState) {
        choice = diag.nextState;
    }

    if (choice) {
        if (typeof choice === 'string') {
            if (choice.includes('.')) navigateToState(choice);
            else window.state.currentDialogue = getCurrentStateObject().dialogue[choice];
        } else {
            window.state.lastResponse = choice.response || choice.text;
            if (choice.onChoose) choice.onChoose();
            if (choice.nextState) {
                if (choice.nextState.includes('.')) navigateToState(choice.nextState);
                else window.state.currentDialogue = getCurrentStateObject().dialogue[choice.nextState];
            } else if (choice.options) {
                window.state.currentDialogue = choice;
            } else {
                window.state.currentDialogue = null;
            }
        }

        if (window.state.lastResponse) addToChronicle(window.state.lastResponse);
        updateUI();
        return true;
    }
    return false;
}

function handleOptionInput(input, stateObj) {
    if (!stateObj.options) return false;

    const optKey = Object.keys(stateObj.options).find(k => k.toLowerCase() === input);
    if (optKey) {
        const target = stateObj.options[optKey];
        addToChronicle(`Action: ${optKey}`);

        if (typeof target === 'function') {
            navigateToState(target());
        } else {
            navigateToState(target);
        }
        return true;
    }
    return false;
}

function moveAntagonist() {
    // Random chance for antagonist to "sense" you if suspicion is high
    if (Math.random() < (window.state.suspicion / 200)) {
        window.state.lastResponse = (window.state.lastResponse || "") + " You feel a chilling presence nearby... Dr. Thorne is closing in.";
        window.state.suspicion = Math.min(100, window.state.suspicion + 5);
    }
}

function triggerParadoxEvent() {
    if (window.state.paradoxScore > 40 && Math.random() < 0.1) {
        window.state.lastResponse = (window.state.lastResponse || "") + " The air ripples around you. A temporal glitch causes a nearby object to vanish.";
        window.state.paradoxScore += 2;
    }
}

function addToChronicle(msg) {
    window.state.chronicle.push(msg);
    if (window.state.chronicle.length > 50) window.state.chronicle.shift();
}

function showError(msg) {
    const p = document.createElement('p');
    p.className = 'error-message';
    p.textContent = msg;
    storyArea.appendChild(p);
}

// Initialization
submitButton.addEventListener('click', processChoice);
userInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') processChoice(); });

navigateToState('core.start');
