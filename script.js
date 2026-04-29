const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const inventoryDisplay = document.getElementById('inventory-display');
const journalDisplay = document.getElementById('journal-display');
const chronicleLog = document.getElementById('chronicle-log');
const statsExtra = document.getElementById('stats-extra');

// Global state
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
    prevState: null
};

// State synchronization for gameData.js compatibility
const syncProperties = ['inventory', 'journal', 'memory', 'paradoxScore', 'suspicion', 'lastResponse'];
syncProperties.forEach(prop => {
    Object.defineProperty(window, prop, {
        get: () => window.state[prop],
        set: (val) => {
            window.state[prop] = val;
            updateUI();
        },
        configurable: true
    });
});

function updateUI() {
    paradoxScoreDisplay.textContent = `Paradox Score: ${window.state.paradoxScore}`;
    suspicionDisplay.textContent = `Suspicion: ${window.state.suspicion}%`;

    const container = document.getElementById('game-container');
    if (window.state.paradoxScore >= 50) {
        container.classList.add('paradox-glitch');
    } else {
        container.classList.remove('paradox-glitch');
    }

    // Update Inventory
    inventoryDisplay.innerHTML = '';
    if (window.state.inventory.length > 0) {
        const ul = document.createElement('ul');
        window.state.inventory.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            ul.appendChild(li);
        });
        inventoryDisplay.appendChild(ul);
    }

    // Update Journal
    journalDisplay.innerHTML = '';
    if (window.state.journal.length > 0) {
        const ul = document.createElement('ul');
        window.state.journal.forEach(entry => {
            const li = document.createElement('li');
            li.textContent = entry;
            ul.appendChild(li);
        });
        journalDisplay.appendChild(ul);
    }

    // Extra stats
    statsExtra.innerHTML = '';
    if (window.state.gameState.startsWith('dino.tall_grass')) {
        statsExtra.textContent = `Noise: ${window.state.noiseLevel}/3`;
    } else if (window.state.gameState === 'core.vortex') {
        statsExtra.textContent = `Sync: ${window.state.syncLevel}%`;
    }

    checkGameOver();
}

function addToChronicle(text) {
    if (!text) return;
    const entry = document.createElement('div');
    entry.className = 'chronicle-entry';
    entry.style.borderBottom = '1px solid #333';
    entry.style.padding = '5px 0';
    entry.textContent = text;
    chronicleLog.prepend(entry);
    if (chronicleLog.children.length > 15) {
        chronicleLog.removeChild(chronicleLog.lastChild);
    }
}

function checkGameOver() {
    if (window.state.paradoxScore >= 100) {
        if (window.state.gameState !== 'core.paradox_ending') navigateToState('core.paradox_ending');
    } else if (window.state.suspicion >= 100) {
        if (!window.state.gameState.includes('ending') && !window.state.gameState.includes('encounter')) {
            navigateToState('future.antagonist_encounter');
        }
    }
}

function navigateToState(statePath) {
    const [period, state] = statePath.split('.');
    if (!gameData[period] || !gameData[period][state]) {
        console.error("State not found:", statePath);
        return;
    }

    // Era travel redirection
    const currentPeriod = window.state.gameState.split('.')[0];
    if (period !== currentPeriod && currentPeriod !== 'core' && period !== 'core') {
        window.state.pendingDestination = statePath;
        window.state.syncLevel = 0;
        window.state.paradoxScore += 10;
        navigateToState('core.vortex');
        return;
    }

    window.state.prevState = window.state.gameState;
    window.state.gameState = statePath;
    window.state.currentDialogue = null;

    const newState = gameData[period][state];

    // Theme
    const container = document.getElementById('game-container');
    container.classList.remove('dino-theme', 'past-theme', 'future-theme');
    if (period === 'dino') container.classList.add('dino-theme');
    else if (period === 'past') container.classList.add('past-theme');
    else if (period === 'future') container.classList.add('future-theme');

    // Prehistoric noise reset
    if (statePath === 'dino.tall_grass' && window.state.prevState !== 'dino.tall_grass_move' && window.state.prevState !== 'dino.predator_nearby') {
        window.state.noiseLevel = 0;
    }

    if (newState.onEnter) newState.onEnter();

    // Narrative logic
    if (statePath !== 'core.start' && !statePath.includes('ending')) {
        moveAntagonist();
        triggerParadoxEvent();
    }

    updateStory();
    updateUI();
}

function moveAntagonist() {
    if (Math.random() < 0.15) window.state.suspicion = Math.min(100, window.state.suspicion + 5);
}

function triggerParadoxEvent() {
    if (window.state.paradoxScore > 50 && Math.random() < 0.1) {
        window.state.paradoxScore += 2;
        window.state.lastResponse = "The timeline ripples violently...";
    }
}

function handleCommand(input) {
    if (input === 'sync' && window.state.gameState === 'core.vortex') {
        window.state.syncLevel += 25;
        if (window.state.syncLevel >= 100) {
            const dest = window.state.pendingDestination;
            window.state.pendingDestination = null;
            navigateToState(dest);
        } else {
            window.state.lastResponse = `Synchronization: ${window.state.syncLevel}%`;
            updateStory();
        }
        return true;
    }
    if (input === 'listen') {
        if (window.state.gameState.startsWith('dino.tall_grass')) {
            window.state.lastResponse = "You hear rustling to the " + (Math.random() > 0.5 ? "left." : "right.");
            updateStory();
            return true;
        }
    }
    if (input === 'activate cores' && window.state.gameState === 'core.sphere') {
        const hasDino = window.state.inventory.includes('Temporal Core (Dino)');
        const hasPast = window.state.inventory.includes('Temporal Core (Past)');
        const hasFuture = window.state.inventory.includes('Temporal Core (Future)');
        if (hasDino && hasPast && hasFuture) {
            navigateToState('core.rift_1');
        } else {
            window.state.lastResponse = "You lack the necessary cores.";
            updateStory();
        }
        return true;
    }
    return false;
}

function handleDialogue(input) {
    const [period, stateName] = window.state.gameState.split('.');
    const currentState = gameData[period][stateName];

    // Support dialogue defined directly on state or in .start
    let dialogueObj = window.state.currentDialogue;
    if (!dialogueObj && currentState.dialogue) {
        dialogueObj = currentState.dialogue.start || currentState.dialogue;
    }

    if (dialogueObj) {
        const options = dialogueObj.options || dialogueObj;
        const key = Object.keys(options).find(k => k.toLowerCase() === input);
        if (key) {
            const choice = options[key];
            if (typeof choice === 'string') {
                if (choice.includes('.')) navigateToState(choice);
                else if (currentState.dialogue[choice]) window.state.currentDialogue = currentState.dialogue[choice];
            } else {
                if (choice.onChoose) choice.onChoose();
                window.state.lastResponse = choice.response || choice.text;
                if (choice.nextState) {
                    if (choice.nextState.includes('.')) navigateToState(choice.nextState);
                    else if (currentState.dialogue[choice.nextState]) window.state.currentDialogue = currentState.dialogue[choice.nextState];
                } else if (choice.options) {
                    window.state.currentDialogue = choice;
                } else {
                    window.state.currentDialogue = null;
                }
                if (window.state.currentDialogue && window.state.currentDialogue.onEnter) window.state.currentDialogue.onEnter();
            }
            updateStory();
            return true;
        }
    }
    return false;
}

function handleOption(input) {
    if (window.state.currentDialogue) return false;
    const [period, stateName] = window.state.gameState.split('.');
    const currentState = gameData[period][stateName];
    if (currentState.options) {
        const key = Object.keys(currentState.options).find(k => k.toLowerCase() === input);
        if (key) {
            const choice = currentState.options[key];
            if (typeof choice === 'string') {
                if (choice === 'core.start' || choice === 'play again') location.reload();
                else navigateToState(choice);
            } else if (typeof choice === 'function') {
                const res = choice();
                if (res) navigateToState(res);
            }
            return true;
        }
    }
    return false;
}

function handlePuzzle(input) {
    const [period, stateName] = window.state.gameState.split('.');
    const currentState = gameData[period][stateName];
    if (currentState.puzzle) {
        if (input === currentState.puzzle.answer.toLowerCase()) {
            window.state.lastResponse = currentState.puzzle.successResponse;
            navigateToState(currentState.puzzle.nextState);
        } else {
            window.state.lastResponse = "Incorrect. Try again.";
            updateStory();
        }
        return true;
    }
    return false;
}

function processInput() {
    const input = userInput.value.toLowerCase().trim();
    if (!input) return;
    userInput.value = '';

    const responseBefore = window.state.lastResponse;
    window.state.lastResponse = null;

    let handled = handleCommand(input);
    if (!handled) handled = handleDialogue(input);
    if (!handled) handled = handleOption(input);
    if (!handled) handled = handlePuzzle(input);

    if (handled) {
        if (responseBefore) addToChronicle(responseBefore);
        updateUI();
    } else {
        const err = document.createElement('p');
        err.className = 'error-message';
        err.textContent = "Unknown command.";
        story.appendChild(err);
    }
}

function updateStory() {
    story.innerHTML = '';
    const [period, stateName] = window.state.gameState.split('.');
    const currentState = gameData[period][stateName];

    if (window.state.lastResponse) {
        const resp = document.createElement('p');
        resp.className = 'dialogue-response';
        resp.textContent = window.state.lastResponse;
        story.appendChild(resp);
    }

    const storyP = document.createElement('p');
    let options;
    if (window.state.currentDialogue) {
        storyP.textContent = window.state.currentDialogue.text;
        options = window.state.currentDialogue.options;
    } else {
        storyP.textContent = currentState.text;
        options = currentState.options;
    }
    story.appendChild(storyP);

    if (options) {
        const ul = document.createElement('ul');
        for (const opt in options) {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = '#';
            a.textContent = opt;
            a.dataset.option = opt;
            a.addEventListener('click', (e) => {
                e.preventDefault();
                userInput.value = opt;
                processInput();
            });
            li.appendChild(a);
            ul.appendChild(li);
        }
        story.appendChild(ul);
    }
}

submitButton.addEventListener('click', processInput);
userInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') processInput(); });

navigateToState('core.start');
