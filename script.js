// State management
window.state = {
    gameState: 'core.start',
    inventory: [],
    journal: [],
    memory: [],
    paradoxScore: 0,
    suspicion: 0,
    noise: 0,
    syncLevel: 0,
    lastResponse: null,
    currentDialogue: null,
    redemptionPath: false
};

// Global convenience getters/setters for gameData logic
Object.defineProperty(window, 'inventory', { get: () => window.state.inventory, set: (v) => window.state.inventory = v });
Object.defineProperty(window, 'journal', { get: () => window.state.journal, set: (v) => window.state.journal = v });
Object.defineProperty(window, 'memory', { get: () => window.state.memory, set: (v) => window.state.memory = v });
Object.defineProperty(window, 'paradoxScore', { get: () => window.state.paradoxScore, set: (v) => window.state.paradoxScore = v });
Object.defineProperty(window, 'suspicion', { get: () => window.state.suspicion, set: (v) => window.state.suspicion = v });
Object.defineProperty(window, 'lastResponse', { get: () => window.state.lastResponse, set: (v) => window.state.lastResponse = v });

const storyEl = document.getElementById('story');
const userInputEl = document.getElementById('user-input');
const submitBtn = document.getElementById('submit-button');

function navigateToState(statePath) {
    const [period, stateKey] = statePath.split('.');
    const oldState = window.state.gameState;
    const [oldPeriod] = oldState ? oldState.split('.') : [null];

    if (!gameData[period] || !gameData[period][stateKey]) {
        console.error(`State not found: ${statePath}`);
        return;
    }

    // Vortex redirection logic for era travel
    if (oldPeriod && oldPeriod !== 'core' && period !== oldPeriod && period !== 'core' && window.state.gameState !== 'core.vortex') {
        window.state.targetState = statePath;
        navigateToState('core.vortex');
        return;
    }

    window.state.gameState = statePath;
    window.state.currentDialogue = null;

    const gameContainer = document.getElementById('game-container');
    gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
    if (period === 'dino') gameContainer.classList.add('dino-theme');
    else if (period === 'past') gameContainer.classList.add('past-theme');
    else if (period === 'future') gameContainer.classList.add('future-theme');

    const stateObj = gameData[period][stateKey];

    if (stateObj.onEnter) {
        stateObj.onEnter();
    }

    // Safety guard: if onEnter triggered another navigation
    if (window.state.gameState !== statePath) return;

    if (stateObj.dialogue && !stateObj.options) {
        window.state.currentDialogue = stateObj.dialogue.start;
    }

    // Mechanics
    if (period === 'future' && stateKey !== 'intro' && !stateKey.includes('fail') && !stateKey.includes('ending')) {
        window.state.suspicion = Math.min(100, window.state.suspicion + 2);
    }

    updateUI();

    // Handle reloads for start/reset
    if ((stateKey === 'start' || stateKey === 'reset') && oldState && oldState !== 'core.start') {
        location.reload();
    }
}

function updateUI() {
    checkGameStatus();
    renderStory();
    updateInventory();
    updateJournal();
    updateStats();
    updateChronicle();
}

function checkGameStatus() {
    if (window.state.paradoxScore >= 100) {
        if (window.state.gameState !== 'core.paradox_ending') {
            navigateToState('core.paradox_ending');
        }
    } else if (window.state.suspicion >= 100) {
        if (!window.state.gameState.includes('antagonist_encounter') && !window.state.gameState.includes('ending')) {
            navigateToState('future.antagonist_encounter');
        }
    }
}

function renderStory() {
    storyEl.innerHTML = '';

    if (window.state.lastResponse) {
        const p = document.createElement('p');
        p.className = 'dialogue-response';
        p.textContent = window.state.lastResponse;
        storyEl.appendChild(p);
    }

    const [period, stateKey] = window.state.gameState.split('.');
    const stateObj = gameData[period][stateKey];

    const p = document.createElement('p');
    let options;

    if (window.state.currentDialogue) {
        p.textContent = typeof window.state.currentDialogue.text === 'function' ? window.state.currentDialogue.text() : window.state.currentDialogue.text;
        options = window.state.currentDialogue.options;
        if (!options && window.state.currentDialogue.nextState) {
            options = { 'continue': window.state.currentDialogue.nextState };
        }
    } else {
        p.textContent = typeof stateObj.text === 'function' ? stateObj.text() : stateObj.text;
        options = stateObj.options;
    }

    storyEl.appendChild(p);

    if (options) {
        const list = document.createElement('ul');
        list.className = 'options-list';
        for (const label in options) {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = '#';
            a.textContent = label;
            a.addEventListener('click', (e) => {
                e.preventDefault();
                userInputEl.value = label;
                processInput();
            });
            li.appendChild(a);
            list.appendChild(li);
        }
        storyEl.appendChild(list);
    }
}

function updateInventory() {
    const list = document.getElementById('inventory-list');
    list.innerHTML = '';
    window.state.inventory.forEach(item => {
        const div = document.createElement('div');
        div.className = 'list-item';
        div.textContent = item;
        list.appendChild(div);
    });
}

function updateJournal() {
    const list = document.getElementById('journal-display');
    list.innerHTML = '';
    window.state.journal.forEach(entry => {
        const div = document.createElement('div');
        div.className = 'list-item';
        div.textContent = entry;
        list.appendChild(div);
    });
}

function updateStats() {
    document.getElementById('paradox-score').textContent = `Paradox: ${window.state.paradoxScore}`;
    document.getElementById('suspicion-level').textContent = `Suspicion: ${window.state.suspicion}%`;

    const extra = document.getElementById('stats-extra');
    const [period] = window.state.gameState.split('.');
    if (period === 'dino') {
        extra.textContent = `Noise: ${window.state.noise}`;
    } else if (window.state.gameState === 'core.vortex') {
        extra.textContent = `Sync: ${window.state.syncLevel}%`;
    } else {
        extra.textContent = '';
    }

    const container = document.getElementById('game-container');
    if (window.state.paradoxScore >= 50) container.classList.add('paradox-glitch');
    else container.classList.remove('paradox-glitch');
}

function updateChronicle() {
    // Chronicle is updated via addToChronicle
}

function addToChronicle(text) {
    const log = document.getElementById('chronicle-log');
    const div = document.createElement('div');
    div.className = 'list-item log-entry';
    div.textContent = `> ${text}`;
    log.prepend(div);
}

function processInput() {
    const input = userInputEl.value.toLowerCase().trim();
    if (!input) return;

    userInputEl.value = '';
    window.state.lastResponse = null;

    let handled = handleCommands(input);
    if (!handled) handled = handleDialogue(input);
    if (!handled) handled = handleChoices(input);

    if (!handled) {
        const p = document.createElement('p');
        p.className = 'error-message';
        p.textContent = 'Unrecognized command.';
        storyEl.appendChild(p);
    } else {
        addToChronicle(input);
        updateUI();
    }
}

const globalCommands = {
    'use temporal dust': () => {
        if (window.state.inventory.includes('temporal dust')) {
            window.state.paradoxScore = Math.max(0, window.state.paradoxScore - 30);
            window.state.inventory = window.state.inventory.filter(i => i !== 'temporal dust');
            window.state.lastResponse = "You sprinkle the dust. The timeline seems to knit itself back together.";
            return true;
        }
    },
    'sync': () => {
        if (window.state.gameState.startsWith('core.vortex')) {
            window.state.syncLevel = Math.min(100, window.state.syncLevel + 20);
            if (window.state.syncLevel >= 100) {
                navigateToState(window.state.targetState || 'core.sphere');
            } else {
                window.state.lastResponse = `Vortex synchronization at ${window.state.syncLevel}%.`;
            }
            return true;
        }
    }
};

function handleCommands(input) {
    if (globalCommands[input]) {
        return globalCommands[input]();
    }
    return false;
}

function handleDialogue(input) {
    const [period, stateKey] = window.state.gameState.split('.');
    const stateObj = gameData[period][stateKey];

    // Check for free-text puzzle on state
    if (stateObj.puzzle && input === stateObj.puzzle.answer.toLowerCase()) {
        window.state.lastResponse = stateObj.puzzle.successResponse;
        navigateToState(stateObj.puzzle.nextState);
        return true;
    }

    if (window.state.currentDialogue) {
        const node = window.state.currentDialogue;
        let choice = null;

        if (node.options) {
            const key = Object.keys(node.options).find(k => k.toLowerCase() === input);
            if (key) choice = node.options[key];
        }

        if (!choice && input === 'continue' && node.nextState) {
            choice = node.nextState;
        }

        if (choice) {
            let actualChoice = choice;
            if (typeof choice === 'string' && !choice.includes('.') && stateObj.dialogue[choice]) {
                actualChoice = stateObj.dialogue[choice];
            }

            if (typeof actualChoice === 'string') {
                if (actualChoice.includes('.')) navigateToState(actualChoice);
                else window.state.currentDialogue = stateObj.dialogue[actualChoice];
            } else {
                window.state.lastResponse = actualChoice.response || actualChoice.text;
                if (actualChoice.onChoose) actualChoice.onChoose();
                let next = actualChoice.nextState;
                if (typeof next === 'function') next = next();
                if (next) {
                    if (next.includes('.')) navigateToState(next);
                    else window.state.currentDialogue = stateObj.dialogue[next];
                } else if (actualChoice.options) {
                    window.state.currentDialogue = actualChoice;
                } else {
                    window.state.currentDialogue = null;
                }
            }
            return true;
        }
    }
    return false;
}

function handleChoices(input) {
    const [period, stateKey] = window.state.gameState.split('.');
    const stateObj = gameData[period][stateKey];

    if (stateObj.options) {
        const key = Object.keys(stateObj.options).find(k => k.toLowerCase() === input);
        if (key) {
            let next = stateObj.options[key];
            if (typeof next === 'function') next = next();
            navigateToState(next);
            return true;
        }
    }
    return false;
}

submitBtn.addEventListener('click', processInput);
userInputEl.addEventListener('keydown', (e) => { if (e.key === 'Enter') processInput(); });

// Start the game
navigateToState('core.start');
