const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const inventoryDisplay = document.getElementById('inventory-display');
const journalDisplay = document.getElementById('journal-display');
const chronicleLog = document.getElementById('chronicle-log');

// Game State
window.state = {
    gameState: 'core.start',
    inventory: [], // Combined inventory and memory
    journal: [],
    paradoxScore: 0,
    suspicion: 0,
    lastResponse: null,
    currentDialogue: null,
    syncLevel: 0,
    destination: null,
    redemptionPath: false
};

function navigateToState(statePath) {
    console.log(`Navigating to: ${statePath}`);
    const [period, stateKey] = statePath.split('.');
    if (!gameData[period] || !gameData[period][stateKey]) {
        console.error(`State not found: ${statePath}`);
        return;
    }

    // Inter-era travel redirection logic
    const [oldPeriod] = window.state.gameState ? window.state.gameState.split('.') : ['core'];

    // REDIRECTION LOGIC
    if (period !== 'core' && oldPeriod !== 'core' && period !== oldPeriod &&
        statePath !== 'core.vortex' && statePath !== 'core.vortex_sync') {
        console.log("Inter-era travel detected. Redirecting to Vortex.");
        window.state.destination = statePath;
        navigateToState('core.vortex');
        return;
    }
    if (oldPeriod === 'core' && period !== 'core' &&
        window.state.gameState !== 'core.vortex' && window.state.gameState !== 'core.vortex_sync' &&
        statePath !== 'core.vortex' && statePath !== 'core.vortex_sync' && stateKey !== 'start' && stateKey !== 'room' && stateKey !== 'sphere') {
        console.log("Hub-to-Era travel detected. Redirecting to Vortex.");
        window.state.destination = statePath;
        navigateToState('core.vortex');
        return;
    }

    window.state.gameState = statePath;
    window.state.currentDialogue = null;
    const newState = gameData[period][stateKey];

    // Theme and visual feedback
    const gameContainer = document.getElementById('game-container');
    if (gameContainer) {
        gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
        if (period === 'dino') gameContainer.classList.add('dino-theme');
        else if (period === 'past') gameContainer.classList.add('past-theme');
        else if (period === 'future') gameContainer.classList.add('future-theme');

        // Paradox effects
        gameContainer.classList.remove('paradox-low', 'paradox-medium', 'paradox-high');
        if (window.state.paradoxScore >= 75) gameContainer.classList.add('paradox-high');
        else if (window.state.paradoxScore >= 50) gameContainer.classList.add('paradox-medium');
        else if (window.state.paradoxScore >= 25) gameContainer.classList.add('paradox-low');
    }

    if (newState.onEnter) {
        newState.onEnter();
    }

    if (newState.dialogue && !newState.options) {
        window.state.currentDialogue = newState.dialogue.start;
    }

    // Future era suspicion
    if (period === 'future' && stateKey !== 'intro' && !stateKey.includes('fail')) {
        window.state.suspicion = Math.min(100, window.state.suspicion + 3);
    }

    checkEndgameTransition();
    updateUI();
}

function checkEndgameTransition() {
    const hasAllCores = window.state.inventory.includes('Temporal Core (Dino)') &&
                        window.state.inventory.includes('Temporal Core (Past)') &&
                        window.state.inventory.includes('Temporal Core (Future)');

    if (hasAllCores && window.state.gameState === 'core.sphere') {
        navigateToState('rifts.rift_1');
    }
}

function updateUI() {
    updateStory();
    updateInventory();
    updateJournal();
    updateStats();
    updateChronicle();
}

function updateStory() {
    story.innerHTML = '';
    const currentState = getCurrentState();
    if (!currentState) return;

    const p = document.createElement('p');
    let options;

    if (window.state.currentDialogue) {
        p.textContent = typeof window.state.currentDialogue.text === 'function' ?
            window.state.currentDialogue.text() : window.state.currentDialogue.text;
        options = window.state.currentDialogue.options;
        if (!options && window.state.currentDialogue.nextState) {
            options = { 'continue': window.state.currentDialogue.nextState };
        }
    } else {
        p.textContent = typeof currentState.text === 'function' ?
            currentState.text() : currentState.text;
        options = currentState.options;
    }

    story.appendChild(p);

    const optionsSource = options || (window.state.currentDialogue ? null : currentState.dialogue);
    if (optionsSource) {
        const optionsList = document.createElement('ul');
        for (const option in optionsSource) {
            const listItem = document.createElement('li');
            const link = document.createElement('a');
            link.href = '#';
            link.textContent = option;
            link.addEventListener('click', (e) => {
                e.preventDefault();
                processChoice(option);
            });
            listItem.appendChild(link);
            optionsList.appendChild(listItem);
        }
        story.appendChild(optionsList);
    }

    story.scrollTop = story.scrollHeight;
}

function updateInventory() {
    inventoryDisplay.innerHTML = '';
    const list = document.createElement('ul');
    window.state.inventory.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        list.appendChild(li);
    });
    inventoryDisplay.appendChild(list);
}

function updateJournal() {
    journalDisplay.innerHTML = '';
    const list = document.createElement('ul');
    window.state.journal.forEach(entry => {
        const li = document.createElement('li');
        li.textContent = entry;
        list.appendChild(li);
    });
    journalDisplay.appendChild(list);
}

function updateStats() {
    paradoxScoreDisplay.textContent = `Paradox Score: ${window.state.paradoxScore}`;
    suspicionDisplay.textContent = `Suspicion: ${window.state.suspicion}%`;
    checkGameOver();
}

function updateChronicle() {
    // Keep only last 20 entries
    while (chronicleLog.children.length > 20) {
        chronicleLog.removeChild(chronicleLog.firstChild);
    }
    chronicleLog.scrollTop = chronicleLog.scrollHeight;
}

function checkGameOver() {
    if (window.state.paradoxScore >= 100) {
        navigateToState('core.paradox_ending');
    } else if (window.state.suspicion >= 100) {
        const [period] = window.state.gameState.split('.');
        if (period !== 'core' && !window.state.gameState.includes('ending') && !window.state.gameState.includes('antagonist')) {
            navigateToState('future.antagonist_encounter');
        }
    }
}

function getCurrentState() {
    const [period, stateKey] = window.state.gameState.split('.');
    return gameData[period][stateKey];
}

function processChoice(choiceText) {
    const choice = choiceText.toLowerCase().trim();
    if (!choice) return;

    // Log to chronicle
    const entry = document.createElement('div');
    entry.className = 'log-entry';
    const choiceEl = document.createElement('div');
    choiceEl.className = 'log-choice';
    choiceEl.textContent = `> ${choiceText}`;
    entry.appendChild(choiceEl);

    window.state.lastResponse = null;

    let handled = false;

    // Global commands
    if (choice === 'sync' && (window.state.gameState === 'core.vortex' || window.state.gameState === 'core.vortex_sync')) {
        window.state.syncLevel += 50;
        navigateToState('core.vortex_sync');
        handled = true;
    } else if (choice === 'use temporal dust' && window.state.inventory.includes('temporal dust')) {
        window.state.paradoxScore = Math.max(0, window.state.paradoxScore - 30);
        window.state.inventory = window.state.inventory.filter(i => i !== 'temporal dust');
        window.state.lastResponse = "The temporal dust mends the timeline's fraying edges.";
        handled = true;
    } else if (choice === 'use key' && window.state.inventory.includes('Temporal Key')) {
        if (window.state.gameState === 'core.sphere') {
             const hasAllCores = window.state.inventory.includes('Temporal Core (Dino)') &&
                                window.state.inventory.includes('Temporal Core (Past)') &&
                                window.state.inventory.includes('Temporal Core (Future)');
             if (hasAllCores) navigateToState('rifts.rift_1');
             else navigateToState('core.end');
             handled = true;
        }
    }

    if (!handled) {
        const currentState = getCurrentState();

        // Handle Dialogue
        if (window.state.currentDialogue || (currentState.dialogue && !currentState.options)) {
            const dialogueSource = window.state.currentDialogue || currentState.dialogue.start;
            const options = dialogueSource.options || dialogueSource;
            const optionKey = Object.keys(options).find(k => k.toLowerCase() === choice);

            if (optionKey) {
                const result = options[optionKey];
                if (typeof result === 'string') {
                    if (result.includes('.')) navigateToState(result);
                    else window.state.currentDialogue = currentState.dialogue[result];
                } else {
                    window.state.lastResponse = result.response || result.text;
                    if (result.onChoose) result.onChoose();
                    if (result.nextState) {
                        if (result.nextState.includes('.')) navigateToState(result.nextState);
                        else window.state.currentDialogue = currentState.dialogue[result.nextState];
                    } else if (result.options) {
                        window.state.currentDialogue = result;
                    } else {
                        window.state.currentDialogue = null;
                    }
                }
                handled = true;
            } else if (choice === 'continue' && dialogueSource.nextState) {
                const next = dialogueSource.nextState;
                if (next.includes('.')) navigateToState(next);
                else window.state.currentDialogue = currentState.dialogue[next];
                handled = true;
            }
        }

        // Handle State Options
        if (!handled && currentState.options) {
            const optionKey = Object.keys(currentState.options).find(k => k.toLowerCase() === choice);
            if (optionKey) {
                const next = currentState.options[optionKey];
                if (typeof next === 'function') navigateToState(next());
                else navigateToState(next);
                handled = true;
            }
        }

        // Handle Puzzles
        if (!handled && currentState.puzzle) {
            if (choice === currentState.puzzle.answer.toLowerCase()) {
                window.state.lastResponse = currentState.puzzle.successResponse;
                if (currentState.puzzle.onSuccess) currentState.puzzle.onSuccess();
                navigateToState(currentState.puzzle.successState);
            } else {
                window.state.lastResponse = currentState.puzzle.failResponse;
                if (currentState.puzzle.onFail) currentState.puzzle.onFail();
                if (currentState.puzzle.failState) navigateToState(currentState.puzzle.failState);
            }
            handled = true;
        }
    }

    if (handled) {
        if (window.state.lastResponse) {
            const respEl = document.createElement('div');
            respEl.className = 'log-response';
            respEl.textContent = window.state.lastResponse;
            entry.appendChild(respEl);
        }
        chronicleLog.appendChild(entry);
        userInput.value = '';
        updateUI();
    } else {
        const error = document.createElement('div');
        error.className = 'error-message';
        error.textContent = 'Temporal disruption: Command not recognized.';
        story.appendChild(error);
        setTimeout(() => error.remove(), 2000);
    }
}

submitButton.addEventListener('click', () => processChoice(userInput.value));
userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') processChoice(userInput.value);
});

// Initial load
navigateToState('core.start');
