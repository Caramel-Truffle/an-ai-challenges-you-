// Initial Game State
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

// Global commands that are always available
const GLOBAL_COMMANDS = {
    'inventory': () => {
        window.state.lastResponse = window.state.inventory.length > 0 ?
            `You are carrying: ${window.state.inventory.join(', ')}.` :
            "Your pockets are empty.";
    },
    'journal': () => {
        window.state.lastResponse = window.state.journal.length > 0 ?
            `Journal Entries:\n${window.state.journal.map(j => `- ${j}`).join('\n')}` :
            "Your journal is empty.";
    },
    'sync': () => {
        if (window.state.gameState === 'core.vortex' || window.state.gameState === 'core.vortex_sync') {
            window.state.syncLevel = Math.min(100, window.state.syncLevel + 50);
            window.state.lastResponse = `Synchronization at ${window.state.syncLevel}%.`;
            if (window.state.syncLevel >= 100) {
                navigateToState(window.state.destination || 'core.sphere');
            }
        } else {
            window.state.lastResponse = "There is nothing to synchronize here.";
        }
    }
};

// Legacy support for gameData.js functions that might use these variables globally
Object.defineProperties(window, {
    inventory: {
        get: () => window.state.inventory,
        set: (val) => { window.state.inventory = val; updateInventory(); }
    },
    journal: {
        get: () => window.state.journal,
        set: (val) => { window.state.journal = val; updateJournal(); }
    },
    memory: {
        get: () => window.state.memory,
        set: (val) => { window.state.memory = val; updateMemory(); }
    },
    paradoxScore: {
        get: () => window.state.paradoxScore,
        set: (val) => { window.state.paradoxScore = val; updateStats(); }
    },
    suspicion: {
        get: () => window.state.suspicion,
        set: (val) => { window.state.suspicion = val; updateStats(); }
    },
    lastResponse: {
        get: () => window.state.lastResponse,
        set: (val) => { window.state.lastResponse = val; }
    }
});

const storyArea = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');

function updateInventory() {
    const invEl = document.getElementById('inventory-list');
    if (!invEl) return;
    invEl.innerHTML = '';
    window.state.inventory.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        invEl.appendChild(li);
    });
}

function updateJournal() {
    const journalEl = document.getElementById('journal-list');
    if (!journalEl) return;
    journalEl.innerHTML = '';
    window.state.journal.forEach(entry => {
        const li = document.createElement('li');
        li.textContent = entry;
        journalEl.appendChild(li);
    });
}

function updateStats() {
    const paradoxEl = document.getElementById('paradox-val');
    const suspicionEl = document.getElementById('suspicion-val');
    if (paradoxEl) paradoxEl.textContent = `${window.state.paradoxScore}`;
    if (suspicionEl) suspicionEl.textContent = `${window.state.suspicion}%`;

    const container = document.getElementById('game-container');
    if (window.state.paradoxScore >= 50) {
        container.classList.add('paradox-glitch');
    } else {
        container.classList.remove('paradox-glitch');
    }

    checkGameStatus();
}

function updateChronicle() {
    const chronEl = document.getElementById('chronicle-log');
    if (!chronEl) return;
    chronEl.innerHTML = '';
    window.state.chronicle.slice(-10).forEach(log => {
        const p = document.createElement('p');
        p.textContent = log;
        chronEl.appendChild(p);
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

function navigateToState(statePath) {
    const [period, stateKey] = statePath.split('.');
    if (!gameData[period] || !gameData[period][stateKey]) {
        console.error("Invalid state:", statePath);
        return;
    }

    // Inter-era travel redirection to Vortex
    const oldPeriod = window.state.gameState.split('.')[0];
    if (oldPeriod && period !== oldPeriod && period !== 'core' && window.state.gameState !== 'core.vortex' && window.state.gameState !== 'core.vortex_sync') {
        window.state.destination = statePath;
        window.state.syncLevel = 0;
        navigateToState('core.vortex');
        return;
    }

    window.state.gameState = statePath;
    window.state.currentDialogue = null;

    // Theme management
    const container = document.getElementById('game-container');
    container.classList.remove('dino-theme', 'past-theme', 'future-theme', 'core-theme');
    container.classList.add(`${period}-theme`);

    const stateObj = gameData[period][stateKey];

    if (stateObj.onEnter) {
        stateObj.onEnter();
    }

    // Future suspicion logic
    if (period === 'future' && stateKey !== 'intro' && !stateKey.includes('fail') && !stateKey.includes('encounter')) {
        window.state.suspicion = Math.min(100, window.state.suspicion + 10);
    }

    // Paradox logic: jumping eras adds paradox
    if (oldPeriod && oldPeriod !== 'core' && period !== oldPeriod && period !== 'core') {
        window.state.paradoxScore += 10;
    }

    renderStory();
}

function renderStory() {
    storyArea.innerHTML = '';

    if (window.state.lastResponse) {
        const respP = document.createElement('p');
        respP.className = 'response-text';
        respP.textContent = window.state.lastResponse;
        storyArea.appendChild(respP);
        // Chronicle the response
        window.state.chronicle.push(`> ${window.state.lastResponse}`);
        window.state.lastResponse = null;
    }

    const [period, stateKey] = window.state.gameState.split('.');
    const stateObj = gameData[period][stateKey];

    const storyP = document.createElement('p');
    storyP.className = 'story-text';

    let storyText = stateObj.text;
    if (typeof storyText === 'function') {
        storyText = storyText();
    }

    if (window.state.currentDialogue) {
        storyP.textContent = window.state.currentDialogue.text;
    } else {
        storyP.textContent = storyText;
    }
    storyArea.appendChild(storyP);

    // Options rendering
    const optionsContainer = document.createElement('div');
    optionsContainer.className = 'options-container';

    let options = null;
    if (window.state.currentDialogue) {
        options = window.state.currentDialogue.options || (window.state.currentDialogue.nextState ? { 'continue': window.state.currentDialogue.nextState } : null);
    } else {
        options = stateObj.options;
    }

    if (options) {
        Object.keys(options).forEach(optKey => {
            const btn = document.createElement('a');
            btn.href = '#';
            btn.className = 'option-link';
            btn.textContent = optKey;
            btn.onclick = (e) => {
                e.preventDefault();
                processChoice(optKey);
            };
            optionsContainer.appendChild(btn);
        });
    } else if (stateObj.dialogue) {
        const btn = document.createElement('a');
        btn.href = '#';
        btn.className = 'option-link';
        btn.textContent = "Continue";
        btn.onclick = (e) => {
            e.preventDefault();
            window.state.currentDialogue = stateObj.dialogue.start;
            renderStory();
        };
        optionsContainer.appendChild(btn);
    }

    storyArea.appendChild(optionsContainer);

    updateInventory();
    updateJournal();
    updateStats();
    updateChronicle();
}

function processChoice(input) {
    input = input.toLowerCase().trim();
    if (!input) return;

    // 1. Global Commands
    if (GLOBAL_COMMANDS[input]) {
        GLOBAL_COMMANDS[input]();
        renderStory();
        return;
    }

    // 2. Dialogue Processing
    if (window.state.currentDialogue) {
        const options = window.state.currentDialogue.options || (window.state.currentDialogue.nextState ? { 'continue': window.state.currentDialogue.nextState } : null);
        const match = Object.keys(options || {}).find(k => k.toLowerCase() === input);

        if (match) {
            const choice = options[match];
            handleChoiceEffect(choice);
            return;
        }
    }

    // 3. State Options Processing
    const [period, stateKey] = window.state.gameState.split('.');
    const stateObj = gameData[period][stateKey];

    if (stateObj.options) {
        const match = Object.keys(stateObj.options).find(k => k.toLowerCase() === input);
        if (match) {
            const choice = stateObj.options[match];
            handleChoiceEffect(choice);
            return;
        }
    }

    // 4. Input-based puzzles (e.g. codes)
    if (stateObj.puzzle && stateObj.puzzle.answer === input) {
        window.state.lastResponse = stateObj.puzzle.successResponse;
        navigateToState(stateObj.puzzle.nextState);
        return;
    }

    // Invalid input
    window.state.lastResponse = "That action seems impossible right now.";
    renderStory();
}

function handleChoiceEffect(choice) {
    if (typeof choice === 'string') {
        if (choice.includes('.')) {
            navigateToState(choice);
        } else {
            // Dialogue jump
            const [period, stateKey] = window.state.gameState.split('.');
            window.state.currentDialogue = gameData[period][stateKey].dialogue[choice];
            renderStory();
        }
    } else if (typeof choice === 'function') {
        const result = choice();
        if (result && typeof result === 'string') navigateToState(result);
        else renderStory();
    } else if (typeof choice === 'object') {
        if (choice.response) window.state.lastResponse = choice.response;
        if (choice.onChoose) choice.onChoose();
        if (choice.nextState) {
            if (choice.nextState.includes('.')) navigateToState(choice.nextState);
            else {
                const [period, stateKey] = window.state.gameState.split('.');
                window.state.currentDialogue = gameData[period][stateKey].dialogue[choice.nextState];
                renderStory();
            }
        } else {
            renderStory();
        }
    }
}

submitButton.onclick = () => {
    processChoice(userInput.value);
    userInput.value = '';
};

userInput.onkeydown = (e) => {
    if (e.key === 'Enter') {
        processChoice(userInput.value);
        userInput.value = '';
    }
};

// Bootstrap
window.onload = () => {
    navigateToState('core.start');
};
