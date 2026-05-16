// Centralized game state with live-synced getters/setters for legacy support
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
    pendingDestination: null,
    currentDialogue: null
};

// Sync global variables to window.state for gameData.js functions
['inventory', 'journal', 'memory', 'paradoxScore', 'suspicion', 'lastResponse'].forEach(key => {
    Object.defineProperty(window, key, {
        get: () => window.state[key],
        set: (val) => { window.state[key] = val; },
        configurable: true
    });
});

const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');

function navigateToState(statePath) {
    const oldState = window.state.gameState;
    const [period, stateKey] = statePath.split('.');

    if (!gameData[period] || !gameData[period][stateKey]) {
        console.error(`Invalid state: ${statePath}`);
        return;
    }

    // Era-to-era travel redirection via vortex
    const oldPeriod = oldState.split('.')[0];
    if (period !== 'core' && oldPeriod !== 'core' && period !== oldPeriod && statePath !== 'core.vortex') {
        window.state.pendingDestination = statePath;
        window.state.paradoxScore += 10;
        navigateToState('core.vortex');
        return;
    }

    // Guard against infinite recursion
    if (window.state.gameState === statePath && oldState !== null) {
        // Redundant navigation, still refresh UI though
        updateUI();
        return;
    }

    // Reset noise level when entering tall grass from elsewhere
    if (statePath === 'dino.tall_grass' && !oldState.startsWith('dino.tall_grass')) {
        window.state.noiseLevel = 0;
    }

    window.state.gameState = statePath;
    window.state.currentDialogue = null;

    // Clear last response if we are moving to a new state normally
    // (unless it was just set by an onEnter/onChoose hook)
    // Actually, memory says clear at the beginning of processChoice.

    const newState = gameData[period][stateKey];

    // Apply era-specific themes
    const gameContainer = document.getElementById('game-container');
    gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
    if (period === 'dino') gameContainer.classList.add('dino-theme');
    else if (period === 'past') gameContainer.classList.add('past-theme');
    else if (period === 'future') gameContainer.classList.add('future-theme');

    // Handle restart logic
    if ((statePath === 'core.start' || stateKey === 'start' || stateKey.includes('ending')) && oldState !== 'core.start' && oldState !== null) {
        if (statePath === 'core.start') {
            location.reload();
            return;
        }
    }

    // Execute onEnter hook
    if (newState.onEnter) {
        newState.onEnter();
    }

    // Trigger random narrative events on major transitions
    if (period !== 'core' && !stateKey.includes('fail') && !stateKey.includes('ending')) {
        moveAntagonist();
        triggerParadoxEvent();
    }

    // Dialogue initialization
    if (newState.dialogue && !newState.options) {
        window.state.currentDialogue = newState.dialogue.start || newState.dialogue;
    }

    updateUI();
}

function moveAntagonist() {
    if (Math.random() < 0.15) {
        const messages = [
            "You feel a cold chill. Someone is watching you from the shadows.",
            "A faint, distorted whisper echoes: 'You cannot change what is meant to be.'",
            "A holographic ripple shimmers nearby. The other traveler is close."
        ];
        const msg = messages[Math.floor(Math.random() * messages.length)];
        window.state.lastResponse = (window.state.lastResponse ? window.state.lastResponse + " " : "") + msg;
        window.state.suspicion = Math.min(100, window.state.suspicion + 5);
    }
}

function triggerParadoxEvent() {
    if (window.state.paradoxScore > 40 && Math.random() < 0.2) {
        const events = [
            "The world glitches for a second. Objects around you swap colors.",
            "You hear your own voice echoing from a few seconds in the future.",
            "Static fills your vision briefly as the timeline strain increases."
        ];
        const msg = events[Math.floor(Math.random() * events.length)];
        window.state.lastResponse = (window.state.lastResponse ? window.state.lastResponse + " " : "") + msg;
        window.state.paradoxScore += 2;
    }
}

function updateUI() {
    checkGameStatus();
    renderStory();
    updateStats();
    updateAssets();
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

function renderStory() {
    story.innerHTML = '';
    const [period, stateKey] = window.state.gameState.split('.');
    const state = gameData[period][stateKey];

    if (window.state.lastResponse) {
        const respP = document.createElement('p');
        respP.className = 'dialogue-response';
        respP.textContent = window.state.lastResponse;
        story.appendChild(respP);
        addToChronicle(window.state.lastResponse);
    }

    const storyP = document.createElement('p');
    let options = null;

    if (window.state.currentDialogue) {
        storyP.textContent = window.state.currentDialogue.text || "Directing dialogue...";
        options = window.state.currentDialogue.options;
        if (!options && window.state.currentDialogue.nextState) {
            options = { 'Continue': window.state.currentDialogue.nextState };
        }
    } else {
        storyP.textContent = state.text;
        options = state.options;
    }
    story.appendChild(storyP);

    if (options) {
        const list = document.createElement('ul');
        for (const [label, target] of Object.entries(options)) {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.textContent = label;
            a.addEventListener('click', (e) => {
                e.preventDefault();
                processChoice(label);
            });
            li.appendChild(a);
            list.appendChild(li);
        }
        story.appendChild(list);
    }
}

function processChoice(input) {
    window.state.lastResponse = null;
    const inputClean = input.toLowerCase().trim();
    const [period, stateKey] = window.state.gameState.split('.');
    const state = gameData[period][stateKey];

    // 1. Check Global Commands
    if (handleGlobalCommands(inputClean)) return;

    // 2. Check Puzzles (Direct Answer)
    if (state.puzzle && inputClean === state.puzzle.answer.toLowerCase()) {
        window.state.lastResponse = state.puzzle.successResponse;
        navigateToState(state.puzzle.nextState);
        return;
    }

    // 3. Check Dialogue
    if (window.state.currentDialogue) {
        if (handleDialogue(inputClean)) return;
    }

    // 4. Check State Options
    if (state.options) {
        const match = Object.keys(state.options).find(k => k.toLowerCase() === inputClean);
        if (match) {
            let target = state.options[match];
            if (typeof target === 'function') target = target();
            navigateToState(target);
            return;
        }
    }

    // Fallback for failed input
    const err = document.createElement('p');
    err.style.color = 'var(--danger-color)';
    err.textContent = "Invalid command or answer.";
    story.appendChild(err);
}

function handleGlobalCommands(input) {
    if (input === 'sync' && window.state.gameState === 'core.vortex') {
        window.state.syncLevel = Math.min(100, window.state.syncLevel + 25);
        if (window.state.syncLevel >= 100) {
            navigateToState(window.state.pendingDestination || 'core.sphere');
        } else {
            window.state.lastResponse = `Synchronization: ${window.state.syncLevel}%`;
            updateUI();
        }
        return true;
    }

    const commands = {
        'use temporal dust': () => {
            if (window.state.inventory.includes('temporal dust')) {
                window.state.paradoxScore = Math.max(0, window.state.paradoxScore - 30);
                window.state.inventory = window.state.inventory.filter(i => i !== 'temporal dust');
                window.state.lastResponse = "The dust mends some temporal fractures.";
                updateUI();
                return true;
            }
        },
        'use decoy': () => {
            if (window.state.inventory.includes('Stealth Decoy')) {
                window.state.suspicion = Math.max(0, window.state.suspicion - 40);
                window.state.inventory = window.state.inventory.filter(i => i !== 'Stealth Decoy');
                window.state.lastResponse = "The decoy distracts security systems.";
                updateUI();
                return true;
            }
        }
    };

    if (commands[input]) return commands[input]();
    return false;
}

function handleDialogue(input) {
    const diag = window.state.currentDialogue;
    const options = diag.options || diag;
    const match = Object.keys(options).find(k => k.toLowerCase() === input);

    if (match) {
        const choice = options[match];
        if (typeof choice === 'string') {
            if (choice.includes('.')) navigateToState(choice);
            else window.state.currentDialogue = gameData[window.state.gameState.split('.')[0]][window.state.gameState.split('.')[1]].dialogue[choice];
        } else {
            window.state.lastResponse = choice.response || choice.text;
            if (choice.onChoose) choice.onChoose();
            if (choice.nextState) {
                if (choice.nextState.includes('.')) navigateToState(choice.nextState);
                else window.state.currentDialogue = gameData[window.state.gameState.split('.')[0]][window.state.gameState.split('.')[1]].dialogue[choice.nextState];
            } else if (choice.options) {
                window.state.currentDialogue = choice;
            } else {
                window.state.currentDialogue = null;
            }
        }
        updateUI();
        return true;
    }

    if (input === 'continue' && diag.nextState) {
        if (diag.nextState.includes('.')) navigateToState(diag.nextState);
        else window.state.currentDialogue = gameData[window.state.gameState.split('.')[0]][window.state.gameState.split('.')[1]].dialogue[diag.nextState];
        updateUI();
        return true;
    }

    return false;
}

function updateStats() {
    document.getElementById('paradox-score').textContent = `Paradox: ${window.state.paradoxScore}`;
    document.getElementById('suspicion-level').textContent = `Suspicion: ${window.state.suspicion}%`;

    const extra = document.getElementById('stats-extra');
    extra.textContent = '';
    if (window.state.gameState.startsWith('dino.tall_grass')) {
        extra.textContent = `Noise Level: ${window.state.noiseLevel}/3`;
    } else if (window.state.gameState === 'core.vortex') {
        extra.textContent = `Sync: ${window.state.syncLevel}%`;
    }

    const container = document.getElementById('game-container');
    if (window.state.paradoxScore > 50) container.classList.add('paradox-glitch');
    else container.classList.remove('paradox-glitch');
}

function updateAssets() {
    const invList = document.getElementById('inventory-list');
    invList.innerHTML = '';
    window.state.inventory.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        invList.appendChild(li);
    });

    const jourList = document.getElementById('journal-list');
    jourList.innerHTML = '';
    window.state.journal.forEach(entry => {
        const li = document.createElement('li');
        li.textContent = entry;
        jourList.appendChild(li);
    });
}

function addToChronicle(text) {
    const log = document.getElementById('chronicle-log');
    const entry = document.createElement('div');
    entry.style.marginBottom = '5px';
    entry.style.borderLeft = '2px solid var(--accent-color)';
    entry.style.paddingLeft = '5px';
    entry.textContent = text.length > 50 ? text.substring(0, 47) + '...' : text;
    log.prepend(entry);
}

submitButton.addEventListener('click', () => {
    processChoice(userInput.value);
    userInput.value = '';
});

userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        processChoice(userInput.value);
        userInput.value = '';
    }
});

// Initial jump
navigateToState('core.start');
