const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const syncLevelDisplay = document.getElementById('sync-level');
const inventoryDisplay = document.getElementById('inventory-display');
const journalDisplay = document.getElementById('journal-display');
const chronicleLog = document.getElementById('chronicle-log');

window.state = {
    gameState: 'core.start',
    inventory: [],
    paradoxScore: 0,
    suspicion: 0,
    syncLevel: 0,
    journal: [],
    lastResponse: null,
    currentDialogue: null,
    destination: null
};

function navigateToState(statePath) {
    console.log(`Navigating to: ${statePath}`);
    const [period, stateKey] = statePath.split('.');

    if (!gameData[period] || !gameData[period][stateKey]) {
        console.error(`State not found: ${statePath}`);
        return;
    }

    // Check for endgame transition
    if (statePath === 'core.sphere') {
        const inv = window.state.inventory;
        const hasAllCores = inv.includes('Temporal Core (Dino)') &&
                           inv.includes('Temporal Core (Past)') &&
                           inv.includes('Temporal Core (Future)');
        if (hasAllCores) {
            navigateToState('rifts.rift_1');
            return;
        }
    }

    const oldState = window.state.gameState;
    const [oldPeriod] = oldState ? oldState.split('.') : ['core'];

    // Inter-era travel redirection logic
    const isInterEra = (period !== oldPeriod && period !== 'core' && oldPeriod !== 'core') ||
                       (oldState === 'core.sphere' && period !== 'core');

    const isVortexState = statePath.startsWith('core.vortex');

    if (isInterEra && !isVortexState && window.state.syncLevel < 100) {
        window.state.destination = statePath;
        window.state.gameState = 'core.vortex';
        updateUI();
        return;
    }

    window.state.gameState = statePath;
    window.state.currentDialogue = null;

    // Apply theme based on period
    const gameContainer = document.getElementById('game-container');
    gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
    if (period === 'dino') gameContainer.classList.add('dino-theme');
    else if (period === 'past') gameContainer.classList.add('past-theme');
    else if (period === 'future') gameContainer.classList.add('future-theme');

    const newState = gameData[period][stateKey];

    if (newState.onEnter) {
        newState.onEnter();
    }

    if (newState.dialogue && !newState.options) {
        window.state.currentDialogue = newState.dialogue.start;
    }

    // Era specific effects
    if (period === 'future' && stateKey !== 'intro') {
        window.state.suspicion = Math.min(100, window.state.suspicion + 3);
    }

    updateUI();
}

function updateUI() {
    updateParadoxDisplay();
    updateSuspicionDisplay();
    updateSyncDisplay();
    updateInventory();
    updateJournal();
    renderStory();
}

function updateParadoxDisplay() {
    paradoxScoreDisplay.textContent = `Paradox: ${window.state.paradoxScore}`;
    const container = document.getElementById('game-container');
    container.classList.remove('paradox-low', 'paradox-medium', 'paradox-high');

    if (window.state.paradoxScore >= 80) container.classList.add('paradox-high');
    else if (window.state.paradoxScore >= 50) container.classList.add('paradox-medium');
    else if (window.state.paradoxScore >= 20) container.classList.add('paradox-low');

    if (window.state.paradoxScore >= 100) {
        navigateToState('core.paradox_ending');
    }
}

function updateSuspicionDisplay() {
    suspicionDisplay.textContent = `Suspicion: ${window.state.suspicion}%`;
    checkSuspicionGameOver();
}

function checkSuspicionGameOver() {
    const s = window.state.gameState;
    const isSafe = s.startsWith('core.') || s.includes('ending') || s.includes('antagonist') || s.startsWith('rifts.');
    if (window.state.suspicion >= 100 && !isSafe) {
        navigateToState('future.antagonist_encounter');
    }
}

function updateSyncDisplay() {
    syncLevelDisplay.textContent = `Sync: ${window.state.syncLevel}%`;
}

function updateInventory() {
    inventoryDisplay.innerHTML = '<h3>Inventory</h3>';
    if (window.state.inventory.length === 0) {
        inventoryDisplay.innerHTML += '<p>Empty</p>';
        return;
    }
    const ul = document.createElement('ul');
    window.state.inventory.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        ul.appendChild(li);
    });
    inventoryDisplay.appendChild(ul);
}

function updateJournal() {
    journalDisplay.innerHTML = '<h3>Journal</h3>';
    if (window.state.journal.length === 0) {
        journalDisplay.innerHTML += '<p>No entries</p>';
        return;
    }
    const ul = document.createElement('ul');
    window.state.journal.forEach(entry => {
        const li = document.createElement('li');
        li.textContent = entry;
        ul.appendChild(li);
    });
    journalDisplay.appendChild(ul);
}

const commands = {
    'sync': () => {
        if (window.state.gameState === 'core.vortex' || window.state.gameState === 'core.vortex_sync') {
            window.state.syncLevel = Math.min(100, window.state.syncLevel + 50);
            window.state.lastResponse = "You focus your mind, aligning your personal timeline with the vortex frequencies.";
            navigateToState('core.vortex_sync');
        } else {
            window.state.lastResponse = "The timeline is stable here. No synchronization required.";
        }
    },
    'use temporal dust': () => {
        if (window.state.inventory.includes('temporal dust')) {
            window.state.paradoxScore = Math.max(0, window.state.paradoxScore - 30);
            window.state.inventory = window.state.inventory.filter(i => i !== 'temporal dust');
            window.state.lastResponse = "You sprinkle the shimmering dust. Reality seems to knit itself back together.";
        }
    },
    'use stabilizing agent': () => {
        if (window.state.inventory.includes('Stabilizing Agent')) {
            window.state.syncLevel = 100;
            window.state.lastResponse = "The agent coats your temporal signature, making era transitions effortless.";
            updateUI();
        }
    }
};

function processChoice(input) {
    console.log(`Processing choice: ${input}`);
    const logEntry = document.createElement('div');
    logEntry.textContent = `> ${input}`;
    chronicleLog.prepend(logEntry);

    const inputLower = input.toLowerCase().trim();

    if (commands[inputLower]) {
        commands[inputLower]();
        updateUI();
        return;
    }

    const stateParts = window.state.gameState.split('.');
    const currentState = gameData[stateParts[0]][stateParts[1]];

    // Handle Dialogue
    if (window.state.currentDialogue) {
        handleDialogue(inputLower);
        updateUI();
        return;
    }

    // Handle Options
    if (currentState.options) {
        const optionKey = Object.keys(currentState.options).find(k => k.toLowerCase() === inputLower);
        if (optionKey) {
            const next = currentState.options[optionKey];
            if (typeof next === 'function') {
                navigateToState(next());
            } else {
                navigateToState(next);
            }
            return;
        }
    }

    // Handle Puzzles
    if (currentState.puzzle) {
        if (inputLower === currentState.puzzle.answer.toLowerCase()) {
            window.state.lastResponse = currentState.puzzle.successResponse || "Correct.";
            navigateToState(currentState.puzzle.successState);
        } else {
            window.state.lastResponse = currentState.puzzle.failResponse || "Incorrect.";
            if (currentState.puzzle.failState) navigateToState(currentState.puzzle.failState);
            else updateUI();
        }
        return;
    }

    window.state.lastResponse = "Invalid command.";
    updateUI();
}

function handleDialogue(input) {
    const stateParts = window.state.gameState.split('.');
    const dialog = window.state.currentDialogue;
    const choiceKey = Object.keys(dialog.options || {}).find(k => k.toLowerCase() === input);

    if (choiceKey) {
        const choice = dialog.options[choiceKey];
        if (typeof choice === 'string') {
            if (choice.includes('.')) navigateToState(choice);
            else window.state.currentDialogue = gameData[stateParts[0]][stateParts[1]].dialogue[choice];
        } else {
            window.state.lastResponse = choice.response;
            if (choice.onChoose) choice.onChoose();
            if (choice.nextState) {
                if (choice.nextState.includes('.')) navigateToState(choice.nextState);
                else window.state.currentDialogue = gameData[stateParts[0]][stateParts[1]].dialogue[choice.nextState];
            } else {
                window.state.currentDialogue = null;
            }
        }
    }
}

function renderStory() {
    story.innerHTML = '';

    if (window.state.lastResponse) {
        const resp = document.createElement('p');
        resp.className = 'engine-response';
        resp.style.fontStyle = 'italic';
        resp.style.color = 'var(--accent-color)';
        resp.textContent = window.state.lastResponse;
        story.appendChild(resp);
        window.state.lastResponse = null;
    }

    const stateParts = window.state.gameState.split('.');
    const currentState = gameData[stateParts[0]][stateParts[1]];
    const p = document.createElement('p');

    let text = window.state.currentDialogue ? window.state.currentDialogue.text : currentState.text;
    if (typeof text === 'function') text = text();
    p.textContent = text;
    story.appendChild(p);

    const options = window.state.currentDialogue ? window.state.currentDialogue.options : currentState.options;
    if (options) {
        const ul = document.createElement('ul');
        for (const opt in options) {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = '#';
            a.textContent = opt;
            a.onclick = (e) => {
                e.preventDefault();
                processChoice(opt);
            };
            li.appendChild(a);
            ul.appendChild(li);
        }
        story.appendChild(ul);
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

// Start the game
navigateToState('core.start');
