// Core Engine for The Chronos Sphere
window.state = {
    gameState: 'core.start',
    inventory: [],
    paradoxScore: 0,
    suspicion: 0,
    syncLevel: 0,
    lastResponse: null,
    currentDialogue: null,
    chronicle: [],
    destination: null,
    redemptionPath: false
};

const storyElement = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const inventoryDisplay = document.getElementById('inventory-display');
const journalDisplay = document.getElementById('journal-display');
const chronicleLog = document.getElementById('chronicle-log');

function navigateToState(statePath) {
    const [period, stateKey] = statePath.split('.');

    // Prevent redundant navigation
    if (window.state.gameState === statePath && !window.state.lastResponse) return;

    if (gameData[period] && gameData[period][stateKey]) {
        const oldState = window.state.gameState;
        const [oldPeriod] = oldState ? oldState.split('.') : ['core'];

        // Vortex Redirection Logic
        if (period !== 'core' && oldPeriod !== 'core' && period !== oldPeriod &&
            window.state.gameState !== 'core.vortex' &&
            window.state.gameState !== 'core.vortex_sync') {
            window.state.destination = statePath;
            console.log(`Redirecting to vortex from ${oldState} to ${statePath}`);
            navigateToState('core.vortex');
            return;
        } else if (oldPeriod === 'core' && period !== 'core' && oldState !== 'core.vortex' && oldState !== 'core.vortex_sync') {
             // Redirection from sphere to any era
             window.state.destination = statePath;
             navigateToState('core.vortex');
             return;
        }

        window.state.gameState = statePath;
        window.state.currentDialogue = null;

        const stateObj = gameData[period][stateKey];

        // Apply Themes
        const container = document.getElementById('game-container');
        container.classList.remove('dino-theme', 'past-theme', 'future-theme');
        if (period === 'dino') container.classList.add('dino-theme');
        else if (period === 'past') container.classList.add('past-theme');
        else if (period === 'future') container.classList.add('future-theme');

        // Apply Paradox Visuals
        container.classList.remove('paradox-low', 'paradox-medium', 'paradox-high');
        if (window.state.paradoxScore >= 70) container.classList.add('paradox-high');
        else if (window.state.paradoxScore >= 40) container.classList.add('paradox-medium');
        else if (window.state.paradoxScore >= 15) container.classList.add('paradox-low');

        // Run onEnter Hook
        if (stateObj.onEnter) {
            stateObj.onEnter();
        }

        // Suspicion Gain in Future
        if (period === 'future' && stateKey !== 'intro' && !stateKey.includes('fail')) {
            window.state.suspicion = Math.min(100, window.state.suspicion + 3);
        }

        // Handle Restart
        if (statePath === 'core.start' && oldState !== 'core.start' && oldState !== null) {
            location.reload();
        }

        updateUI();
    } else {
        console.error(`Invalid navigation target: ${statePath}`);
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
    storyElement.innerHTML = '';

    if (window.state.lastResponse) {
        const resp = document.createElement('div');
        resp.className = 'dialogue-response';
        resp.textContent = window.state.lastResponse;
        storyElement.appendChild(resp);
        logAction(window.state.lastResponse);
    }

    const [period, stateKey] = window.state.gameState.split('.');
    const stateObj = gameData[period][stateKey];

    const desc = document.createElement('p');
    desc.textContent = (typeof stateObj.text === 'function') ? stateObj.text() : stateObj.text;
    storyElement.appendChild(desc);

    const optionsList = document.createElement('ul');
    const options = stateObj.options || {};

    for (const [label, target] of Object.entries(options)) {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = '#';
        a.textContent = label;
        a.addEventListener('click', (e) => {
            e.preventDefault();
            userInput.value = label;
            processChoice();
        });
        li.appendChild(a);
        optionsList.appendChild(li);
    }
    storyElement.appendChild(optionsList);

    // Auto-scroll story
    const storyArea = document.getElementById('story-area');
    storyArea.scrollTop = storyArea.scrollHeight;
}

function updateInventory() {
    inventoryDisplay.innerHTML = '';
    if (window.state.inventory.length === 0) {
        inventoryDisplay.textContent = 'Empty';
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
    journalDisplay.innerHTML = '';
    // Journal items are tracked as specific inventory items or flags for simplicity
    const journalEntries = window.state.inventory.filter(i => i.startsWith('Note:') || i.startsWith('Clue:'));
    if (journalEntries.length === 0) {
        journalDisplay.textContent = 'No entries.';
        return;
    }
    const ul = document.createElement('ul');
    journalEntries.forEach(entry => {
        const li = document.createElement('li');
        li.textContent = entry.replace(/^(Note|Clue): /, '');
        ul.appendChild(li);
    });
    journalDisplay.appendChild(ul);
}

function updateStats() {
    paradoxDisplay.textContent = `Paradox Score: ${window.state.paradoxScore}`;
    suspicionDisplay.textContent = `Suspicion: ${window.state.suspicion}%`;
    checkGameOver();
}

function updateChronicle() {
    chronicleLog.innerHTML = '';
    window.state.chronicle.slice(-10).reverse().forEach(entry => {
        const div = document.createElement('div');
        div.className = 'log-entry';
        div.textContent = entry;
        chronicleLog.appendChild(div);
    });
}

function logAction(msg) {
    if (window.state.chronicle[window.state.chronicle.length - 1] !== msg) {
        window.state.chronicle.push(msg);
        updateChronicle();
    }
}

function checkGameOver() {
    const isCoreOrEnd = window.state.gameState.startsWith('core.') || window.state.gameState.includes('ending');
    if (window.state.paradoxScore >= 100 && !isCoreOrEnd) {
        navigateToState('core.paradox_ending');
    } else if (window.state.suspicion >= 100 && !isCoreOrEnd) {
        navigateToState('future.antagonist_encounter');
    }
}

const GLOBAL_COMMANDS = {
    'sync': () => {
        if (window.state.gameState === 'core.vortex' || window.state.gameState === 'core.vortex_sync') {
            window.state.syncLevel += 50;
            window.state.lastResponse = `Synchronization increased to ${window.state.syncLevel}%.`;
            if (window.state.syncLevel >= 100) {
                const dest = window.state.destination;
                window.state.destination = null;
                window.state.syncLevel = 0;
                navigateToState(dest);
            } else {
                navigateToState('core.vortex_sync');
            }
        } else {
            window.state.lastResponse = "Synchronization is only possible within the Temporal Vortex.";
        }
    },
    'use stabilizer': () => {
        if (window.state.inventory.includes('Temporal Stabilizer')) {
            window.state.paradoxScore = Math.max(0, window.state.paradoxScore - 50);
            window.state.inventory = window.state.inventory.filter(i => i !== 'Temporal Stabilizer');
            window.state.lastResponse = "You activate the stabilizer. The temporal ripples around you smooth out.";
        }
    },
    'look': () => {
        window.state.lastResponse = "You take a closer look at your surroundings.";
    }
};

function processChoice() {
    const input = userInput.value.toLowerCase().trim();
    userInput.value = '';
    window.state.lastResponse = null;

    if (!input) return;

    // 1. Global Commands
    if (GLOBAL_COMMANDS[input]) {
        GLOBAL_COMMANDS[input]();
        updateUI();
        return;
    }

    const [period, stateKey] = window.state.gameState.split('.');
    const stateObj = gameData[period][stateKey];

    // 2. Puzzle Inputs (Free Text)
    if (stateObj.puzzle) {
        if (input === stateObj.puzzle.answer.toLowerCase()) {
            window.state.lastResponse = stateObj.puzzle.successResponse;
            if (stateObj.puzzle.onSuccess) stateObj.puzzle.onSuccess();
            navigateToState(stateObj.puzzle.nextState);
        } else {
            window.state.lastResponse = "That doesn't seem to be correct.";
            updateUI();
        }
        return;
    }

    // 3. Dialogue
    if (window.state.currentDialogue) {
        const d = window.state.currentDialogue;
        const choices = d.options || d;
        const choiceKey = Object.keys(choices).find(k => k.toLowerCase() === input);

        if (choiceKey) {
            const choice = choices[choiceKey];
            if (typeof choice === 'string') {
                if (choice.includes('.')) navigateToState(choice);
                else window.state.currentDialogue = stateObj.dialogue[choice];
            } else {
                window.state.lastResponse = choice.response || choice.text;
                if (choice.onChoose) choice.onChoose();
                if (choice.nextState) {
                    if (choice.nextState.includes('.')) navigateToState(choice.nextState);
                    else window.state.currentDialogue = stateObj.dialogue[choice.nextState];
                } else {
                    window.state.currentDialogue = null;
                }
            }
            updateUI();
            return;
        }
    }

    // 4. Standard Options
    const options = stateObj.options || {};
    const target = options[input] || Object.entries(options).find(([k]) => k.toLowerCase() === input)?.[1];

    if (target) {
        if (typeof target === 'function') {
            navigateToState(target());
        } else {
            navigateToState(target);
        }
    } else {
        window.state.lastResponse = `Invalid command: "${input}"`;
        updateUI();
    }
}

submitButton.addEventListener('click', processChoice);
userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') processChoice();
});

// Initialization
navigateToState('core.start');
