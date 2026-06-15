/**
 * THE CHRONOS SPHERE - CORE ENGINE
 */

// Global State Management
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
    destination: null,
    redemptionPath: false,
    chronicle: []
};

// Selectors
const DOM = {
    story: document.getElementById('story'),
    userInput: document.getElementById('user-input'),
    submitButton: document.getElementById('submit-button'),
    inventory: document.getElementById('inventory-display'),
    journal: document.getElementById('journal-display'),
    chronicle: document.getElementById('chronicle-display'),
    paradox: document.getElementById('paradox-score'),
    suspicion: document.getElementById('suspicion-level'),
    container: document.getElementById('game-container')
};

// Automatic UI synchronization & Global compatibility
const stateKeys = ['inventory', 'journal', 'memory', 'paradoxScore', 'suspicion', 'lastResponse', 'chronicle'];
stateKeys.forEach(key => {
    let value = window.state[key];

    // On window.state
    Object.defineProperty(window.state, key, {
        get() { return value; },
        set(newValue) {
            value = newValue;
            updateUI(key);
        }
    });

    // On window (for gameData.js functions)
    Object.defineProperty(window, key, {
        get() { return window.state[key]; },
        set(newValue) { window.state[key] = newValue; }
    });
});

function updateUI(key) {
    switch(key) {
        case 'inventory': updateInventory(); break;
        case 'journal': updateJournal(); break;
        case 'paradoxScore': updateStats(); break;
        case 'suspicion': updateStats(); break;
        case 'chronicle': updateChronicle(); break;
    }
}

// Navigation Engine
function navigateToState(statePath) {
    const [period, stateKey] = statePath.split('.');
    if (!gameData[period] || !gameData[period][stateKey]) {
        console.error(`Invalid state: ${statePath}`);
        return;
    }

    const oldState = window.state.gameState;
    const oldPeriod = oldState ? oldState.split('.')[0] : null;

    // Vortex Redirection Logic (Inter-era travel)
    if (oldPeriod && oldPeriod !== 'core' && period !== oldPeriod && period !== 'core') {
        if (window.state.gameState !== 'core.vortex' && window.state.gameState !== 'core.vortex_sync') {
            window.state.destination = statePath;
            window.state.syncLevel = 0;
            navigateToState('core.vortex');
            return;
        }
    }

    window.state.gameState = statePath;
    window.state.currentDialogue = null;

    const newState = gameData[period][stateKey];

    // Theme Application
    DOM.container.classList.remove('dino-theme', 'past-theme', 'future-theme');
    if (period === 'dino') DOM.container.classList.add('dino-theme');
    else if (period === 'past') DOM.container.classList.add('past-theme');
    else if (period === 'future') DOM.container.classList.add('future-theme');

    // Lifecycle Hooks
    if (newState.onEnter) newState.onEnter();
    updateInventory();
    updateJournal();

    // Dialogue Initialization
    if (newState.dialogue && !newState.options) {
        window.state.currentDialogue = newState.dialogue.start;
    }

    // Future Suspicion Passive
    if (period === 'future' && stateKey !== 'intro' && !stateKey.includes('fail')) {
        window.state.suspicion = Math.min(100, window.state.suspicion + 2);
    }

    renderStory();
    checkGameStatus();

    // Scroll to top of story
    document.getElementById('story-area').scrollTop = 0;
}

function checkGameStatus() {
    if (window.state.paradoxScore >= 100) {
        navigateToState('core.paradox_ending');
    } else if (window.state.suspicion >= 100) {
        if (!window.state.gameState.includes('antagonist_encounter') && !window.state.gameState.includes('ending')) {
            navigateToState('future.antagonist_encounter');
        }
    }

    if (window.state.paradoxScore >= 50) {
        DOM.container.classList.add('paradox-glitch');
    } else {
        DOM.container.classList.remove('paradox-glitch');
    }
}

// Rendering Logic
function renderStory() {
    DOM.story.innerHTML = '';

    if (window.state.lastResponse) {
        const respP = document.createElement('p');
        respP.className = 'dialogue-response';
        respP.textContent = window.state.lastResponse;
        DOM.story.appendChild(respP);
        // Do not clear lastResponse here, it's used for the log
    }

    const [period, stateKey] = window.state.gameState.split('.');
    const currentState = gameData[period][stateKey];

    const storyP = document.createElement('p');
    let text = window.state.currentDialogue ? window.state.currentDialogue.text : currentState.text;
    if (typeof text === 'function') text = text();
    storyP.textContent = text;
    DOM.story.appendChild(storyP);

    const options = window.state.currentDialogue ?
        (window.state.currentDialogue.options || (window.state.currentDialogue.nextState ? {'continue': window.state.currentDialogue.nextState} : null)) :
        currentState.options;

    if (options) {
        const list = document.createElement('ul');
        Object.keys(options).forEach(opt => {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = '#';
            a.textContent = opt;
            a.onclick = (e) => {
                e.preventDefault();
                processChoice(opt);
            };
            li.appendChild(a);
            list.appendChild(li);
        });
        DOM.story.appendChild(list);
    }
}

// Input Processing
function processChoice(input) {
    const rawInput = input.toLowerCase().trim();
    if (!rawInput) return;

    // Reset last response for new turn
    const responseBefore = window.state.lastResponse;
    window.state.lastResponse = null;

    let handled = false;

    // 1. Global Commands
    handled = handleGlobalCommands(rawInput);

    // 2. Dialogue/Puzzles
    if (!handled) handled = handleDialogueOrPuzzle(rawInput);

    // 3. Navigation Options
    if (!handled) handled = handleNavigationOptions(rawInput);

    if (handled) {
        addToChronicle(input, window.state.lastResponse || "");
        DOM.userInput.value = '';
        renderStory();
        // Force refresh of assets as pushes might not trigger setter
        updateInventory();
        updateJournal();
    } else {
        window.state.lastResponse = responseBefore; // Restore if failed
        const error = document.createElement('p');
        error.style.color = 'var(--danger-color)';
        error.textContent = "Unknown command or invalid choice.";
        DOM.story.appendChild(error);
    }
}

function handleGlobalCommands(input) {
    const [period, stateKey] = window.state.gameState.split('.');

    const GLOBAL_COMMANDS = {
        'use temporal dust': () => {
            if (window.state.inventory.includes('temporal dust')) {
                window.state.paradoxScore = Math.max(0, window.state.paradoxScore - 30);
                window.state.inventory = window.state.inventory.filter(i => i !== 'temporal dust');
                window.state.lastResponse = "You sprinkle the shimmering dust. The ripples in time settle slightly.";
                return true;
            }
        },
        'use decoy': () => {
            if (window.state.inventory.includes('Stealth Decoy')) {
                window.state.suspicion = Math.max(0, window.state.suspicion - 40);
                window.state.inventory = window.state.inventory.filter(i => i !== 'Stealth Decoy');
                window.state.lastResponse = "The decoy activates, drawing away security sensors.";
                return true;
            }
        },
        'sync': () => {
            if (window.state.gameState === 'core.vortex' || window.state.gameState === 'core.vortex_sync') {
                window.state.syncLevel += 50;
                if (window.state.syncLevel >= 100) {
                    window.state.lastResponse = "Synchronization complete. Temporal tunnel stabilized.";
                    navigateToState(window.state.destination || 'core.sphere');
                } else {
                    window.state.lastResponse = `Syncing... ${window.state.syncLevel}%`;
                    navigateToState('core.vortex_sync');
                }
                return true;
            }
        },
        'use key': () => {
            const hasCores = window.state.inventory.includes('Temporal Core (Dino)') &&
                            window.state.inventory.includes('Temporal Core (Past)') &&
                            window.state.inventory.includes('Temporal Core (Future)');

            if (hasCores) {
                const hasLocket = window.state.inventory.includes("Elara's Locket");
                const hasAgent = window.state.inventory.includes('Stabilizing Agent');
                const knowsName = window.state.journal.some(j => j.includes('Elara'));

                if (hasLocket && hasAgent && knowsName) {
                    window.state.redemptionPath = true;
                }
                navigateToState('core.rift_1');
                return true;
            } else {
                window.state.lastResponse = "You need all three Temporal Cores (Dino, Past, Future) to breach the Rift.";
                return true;
            }
        }
    };

    if (GLOBAL_COMMANDS[input]) return GLOBAL_COMMANDS[input]();
    return false;
}

function handleDialogueOrPuzzle(input) {
    const [period, stateKey] = window.state.gameState.split('.');
    const state = gameData[period][stateKey];

    // Handle state-based puzzles (free text input)
    if (state.puzzle) {
        if (input === state.puzzle.answer.toLowerCase()) {
            window.state.lastResponse = state.puzzle.successResponse;
            if (state.puzzle.onSuccess) state.puzzle.onSuccess();
            navigateToState(state.puzzle.nextState);
            return true;
        }
    }

    // Handle standard dialogue objects
    if (window.state.currentDialogue) {
        const choice = window.state.currentDialogue[input] ||
                      (window.state.currentDialogue.options && window.state.currentDialogue.options[input]);

        if (choice) {
            processDialogueChoice(choice);
            return true;
        }

        if (input === 'continue' && window.state.currentDialogue.nextState) {
            processDialogueChoice(window.state.currentDialogue.nextState);
            return true;
        }
    }

    return false;
}

function processDialogueChoice(choice) {
    if (typeof choice === 'string') {
        if (choice.includes('.')) navigateToState(choice);
        else window.state.currentDialogue = getCurrentState().dialogue[choice];
        return;
    }

    window.state.lastResponse = choice.response || choice.text;
    if (choice.onChoose) choice.onChoose();
    if (choice.nextState) {
        if (choice.nextState.includes('.')) navigateToState(choice.nextState);
        else window.state.currentDialogue = getCurrentState().dialogue[choice.nextState];
    } else {
        window.state.currentDialogue = null;
    }
}

function handleNavigationOptions(input) {
    const [period, stateKey] = window.state.gameState.split('.');
    const state = gameData[period][stateKey];

    if (state.options) {
        const target = state.options[input];
        if (target) {
            if (typeof target === 'function') navigateToState(target());
            else navigateToState(target);
            return true;
        }
    }
    return false;
}

// UI Helpers
function updateInventory() {
    DOM.inventory.innerHTML = '';
    const ul = document.createElement('ul');
    window.state.inventory.forEach(item => {
        const li = document.createElement('li');
        li.textContent = `> ${item}`;
        ul.appendChild(li);
    });
    DOM.inventory.appendChild(ul);
}

function updateJournal() {
    DOM.journal.innerHTML = '';
    const ul = document.createElement('ul');
    window.state.journal.forEach(entry => {
        const li = document.createElement('li');
        li.textContent = entry;
        ul.appendChild(li);
    });
    DOM.journal.appendChild(ul);
}

function updateStats() {
    DOM.paradox.textContent = `Paradox: ${window.state.paradoxScore}%`;
    DOM.suspicion.textContent = `Suspicion: ${window.state.suspicion}%`;
}

function updateChronicle() {
    DOM.chronicle.innerHTML = '';
    window.state.chronicle.slice(-10).forEach(entry => {
        const div = document.createElement('div');
        div.className = 'chronicle-entry';

        const strong = document.createElement('strong');
        strong.textContent = entry.input;
        div.appendChild(strong);

        div.appendChild(document.createElement('br'));

        const respText = document.createTextNode(entry.response);
        div.appendChild(respText);

        DOM.chronicle.prepend(div);
    });
}

function addToChronicle(input, response) {
    window.state.chronicle.push({ input, response });
    updateChronicle();
}

function getCurrentState() {
    const [period, stateKey] = window.state.gameState.split('.');
    return gameData[period][stateKey];
}

// Initialize
DOM.submitButton.onclick = () => processChoice(DOM.userInput.value);
DOM.userInput.onkeydown = (e) => { if (e.key === 'Enter') processChoice(DOM.userInput.value); };

navigateToState('core.start');
