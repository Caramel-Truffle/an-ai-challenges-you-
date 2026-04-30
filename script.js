// Centralized Game State
window.state = {
    gameState: 'core.start',
    inventory: [],
    journal: [],
    memory: [],
    paradoxScore: 0,
    suspicion: 0,
    syncLevel: 0,
    noiseLevel: 0,
    lastResponse: null,
    currentDialogue: null,
    pendingDestination: null,
    prevState: 'core.start'
};

// Global shorthand accessors
['inventory', 'journal', 'memory', 'paradoxScore', 'suspicion', 'lastResponse'].forEach(prop => {
    Object.defineProperty(window, prop, {
        get: () => window.state[prop],
        set: (val) => { window.state[prop] = val; }
    });
});

const storyContent = document.getElementById('story-content');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const statsExtra = document.getElementById('stats-extra');
const inventoryDisplay = document.getElementById('inventory-display');
const journalDisplay = document.getElementById('journal-display');
const chronicleLog = document.getElementById('chronicle-log');

function navigateToState(statePath) {
    console.log("Navigating to:", statePath);
    const [period, stateKey] = statePath.split('.');
    if (!gameData[period] || !gameData[period][stateKey]) {
        console.error(`Invalid state: ${statePath}`);
        return;
    }

    const newState = gameData[period][stateKey];
    window.state.prevState = window.state.gameState;
    window.state.gameState = statePath;
    window.state.currentDialogue = null;

    // Reset certain era-specific stats if moving to a new era
    const oldPeriod = window.state.prevState.split('.')[0];
    if (oldPeriod !== period) {
        if (period !== 'core' && oldPeriod !== 'core') {
            // Era-to-era jump via vortex redirection
            window.state.pendingDestination = statePath;
            window.state.paradoxScore += 10;
            navigateToState('core.vortex');
            return;
        }
    }

    // Stealth Reset
    if (statePath === 'dino.tall_grass' && window.state.prevState !== 'dino.tall_grass_move') {
        window.state.noiseLevel = 0;
    }

    // Theme Application
    const container = document.getElementById('game-container');
    container.classList.remove('dino-theme', 'past-theme', 'future-theme');
    if (period === 'dino') container.classList.add('dino-theme');
    else if (period === 'past') container.classList.add('past-theme');
    else if (period === 'future') container.classList.add('future-theme');

    if (newState.onEnter) newState.onEnter();

    // Default dialogue initialization
    if (newState.dialogue && !newState.options) {
        window.state.currentDialogue = newState.dialogue.start || newState.dialogue;
    }

    // Auto-mechanics
    if (period === 'future' && stateKey !== 'intro' && !stateKey.includes('fail')) {
        window.state.suspicion = Math.min(100, window.state.suspicion + 2);
    }

    moveAntagonist();
    triggerParadoxEvent();
    updateUI();
}

function moveAntagonist() {
    if (Math.random() > 0.8) {
        window.state.suspicion = Math.min(100, window.state.suspicion + 1);
    }
}

function triggerParadoxEvent() {
    if (window.state.paradoxScore > 75 && Math.random() > 0.7) {
        addToChronicle("TIME RIPPLE: The air shimmers with unstable energy.");
    }
}

function updateUI() {
    // Story Render
    storyContent.innerHTML = '';

    if (window.state.lastResponse) {
        const resp = document.createElement('div');
        resp.className = 'dialogue-response';
        resp.textContent = window.state.lastResponse;
        storyContent.appendChild(resp);
        addToChronicle(window.state.lastResponse);
        window.state.lastResponse = null;
    }

    const [p, s] = window.state.gameState.split('.');
    const stateObj = gameData[p][s];
    const textNode = document.createElement('p');

    let currentText = stateObj.text;
    let options = stateObj.options;

    if (window.state.currentDialogue) {
        currentText = window.state.currentDialogue.text || window.state.currentDialogue.response || currentText;
        options = window.state.currentDialogue.options;
        if (!options && window.state.currentDialogue.nextState) {
            options = { 'continue': window.state.currentDialogue.nextState };
        }
    }

    textNode.textContent = currentText;
    storyContent.appendChild(textNode);

    // Options Render
    if (options) {
        const list = document.createElement('ul');
        for (const opt in options) {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = "#";
            a.textContent = opt;
            a.setAttribute('data-option', opt.toLowerCase());
            a.onclick = (e) => {
                e.preventDefault();
                userInput.value = opt;
                processInput();
            };
            li.appendChild(a);
            list.appendChild(li);
        }
        storyContent.appendChild(list);
    }

    // Stats
    paradoxDisplay.textContent = `Paradox: ${window.state.paradoxScore}`;
    suspicionDisplay.textContent = `Suspicion: ${window.state.suspicion}%`;

    const container = document.getElementById('game-container');
    if (window.state.paradoxScore >= 50) container.classList.add('paradox-glitch');
    else container.classList.remove('paradox-glitch');

    statsExtra.textContent = '';
    if (window.state.gameState.startsWith('dino.tall_grass')) {
        statsExtra.textContent = `Noise: ${window.state.noiseLevel}/3`;
    } else if (window.state.gameState === 'core.vortex') {
        statsExtra.textContent = `Sync: ${window.state.syncLevel}%`;
    }

    // Assets
    updateAssetList(inventoryDisplay, window.state.inventory);
    updateAssetList(journalDisplay, window.state.journal);

    checkGameOver();
}

function updateAssetList(element, items) {
    element.innerHTML = '';
    if (items.length === 0) {
        element.textContent = 'None';
        return;
    }
    const ul = document.createElement('ul');
    items.forEach(i => {
        const li = document.createElement('li');
        li.textContent = i;
        ul.appendChild(li);
    });
    element.appendChild(ul);
}

function addToChronicle(msg) {
    const entry = document.createElement('div');
    entry.textContent = `> ${msg}`;
    chronicleLog.prepend(entry);
    if (chronicleLog.children.length > 15) chronicleLog.lastChild.remove();
}

function checkGameOver() {
    if (window.state.paradoxScore >= 100) {
        if (window.state.gameState !== 'core.paradox_ending') navigateToState('core.paradox_ending');
    } else if (window.state.suspicion >= 100) {
        if (window.state.gameState !== 'core.antagonist_wins_ending') navigateToState('core.antagonist_wins_ending');
    }
}

const globalCommands = {
    'listen': () => {
        if (window.state.gameState.startsWith('dino.tall_grass')) {
            if (window.state.gameState === 'dino.predator_nearby') window.state.lastResponse = "Rustling directly ahead. It's too late to turn back.";
            else window.state.lastResponse = "You hear heavy breathing to the left. Avoid it.";
        } else {
            window.state.lastResponse = "You hear only the echoes of time.";
        }
    },
    'sync': () => {
        if (window.state.gameState === 'core.vortex') {
            window.state.syncLevel = Math.min(100, window.state.syncLevel + 25);
            if (window.state.syncLevel >= 100) {
                window.state.lastResponse = "Temporal synchronization complete.";
                const dest = window.state.pendingDestination;
                window.state.syncLevel = 0;
                navigateToState(dest);
            } else {
                window.state.lastResponse = "Stabilizing temporal frequencies...";
            }
        }
    },
    'activate cores': () => {
        if (window.state.gameState === 'core.sphere') {
            const hasCores = ['Temporal Core (Dino)', 'Temporal Core (Past)', 'Temporal Core (Future)'].every(c => window.state.inventory.includes(c));
            if (hasCores) {
                navigateToState('core.rift_1');
            } else {
                window.state.lastResponse = "The Sphere remains dormant. You need all three Temporal Cores.";
            }
        }
    }
};

function processInput() {
    const input = userInput.value.trim().toLowerCase();
    userInput.value = '';
    if (!input) return;

    console.log("Processing input:", input, "in state:", window.state.gameState);

    // 1. Global Commands
    if (globalCommands[input]) {
        globalCommands[input]();
        updateUI();
        return;
    }

    const stateObj = gameData[window.state.gameState.split('.')[0]][window.state.gameState.split('.')[1]];

    // 2. Free-text Puzzles
    if (stateObj.puzzle) {
        if (input === stateObj.puzzle.answer.toLowerCase()) {
            window.state.lastResponse = stateObj.puzzle.successResponse;
            navigateToState(stateObj.puzzle.nextState);
            return;
        }
    }

    // 3. Dialogue
    if (window.state.currentDialogue || stateObj.dialogue) {
        const diag = window.state.currentDialogue || stateObj.dialogue;

        let choice = null;
        if (diag.options) {
            const key = Object.keys(diag.options).find(k => k.toLowerCase() === input);
            if (key) choice = diag.options[key];
        } else if (typeof diag === 'object') {
            const key = Object.keys(diag).find(k => k.toLowerCase() === input);
            if (key) choice = diag[key];
        }

        if (!choice && input === 'continue' && diag.nextState) choice = diag.nextState;

        if (choice) {
            if (typeof choice === 'string') {
                if (choice.includes('.')) navigateToState(choice);
                else window.state.currentDialogue = (stateObj.dialogue && stateObj.dialogue[choice]) ? stateObj.dialogue[choice] : null;
            } else {
                window.state.lastResponse = choice.response || choice.text;
                if (choice.onChoose) choice.onChoose();
                if (choice.nextState) {
                    if (choice.nextState.includes('.')) navigateToState(choice.nextState);
                    else window.state.currentDialogue = stateObj.dialogue[choice.nextState];
                } else if (choice.options) {
                    window.state.currentDialogue = choice;
                } else {
                    window.state.currentDialogue = null;
                }
            }
            updateUI();
            return;
        }
    }

    // 4. Standard Options
    if (stateObj.options) {
        const key = Object.keys(stateObj.options).find(k => k.toLowerCase() === input);
        if (key) {
            const choice = stateObj.options[key];
            if (choice === 'core.start' || choice === 'play again' || choice === 'start over') {
                location.reload();
            } else {
                const next = typeof choice === 'function' ? choice() : choice;
                navigateToState(next);
            }
            return;
        }
    }

    window.state.lastResponse = "Command not recognized.";
    updateUI();
}

submitButton.onclick = processInput;
userInput.onkeydown = (e) => { if (e.key === 'Enter') processInput(); };

// Initialization
navigateToState('core.start');
