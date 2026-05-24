// Centralized game state
window.state = {
    gameState: 'core.start',
    inventory: [],
    paradoxScore: 0,
    suspicion: 0,
    memory: [],
    journal: [],
    lastResponse: null,
    currentDialogue: null,
    syncLevel: 0,
    chronicle: []
};

// Sync global variables with window.state for compatibility with gameData.js functions
const syncedProperties = ['inventory', 'journal', 'memory', 'paradoxScore', 'suspicion', 'lastResponse', 'gameState'];
syncedProperties.forEach(prop => {
    Object.defineProperty(window, prop, {
        get: () => window.state[prop],
        set: (val) => { window.state[prop] = val; },
        configurable: true
    });
});

const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const memoryDisplay = document.getElementById('memory');
const journalDisplay = document.getElementById('journal-display');

function navigateToState(statePath) {
    const oldState = window.state.gameState;
    const [period, stateKey] = statePath.split('.');

    if (gameData[period] && gameData[period][stateKey]) {
        // Redirection logic for era-to-era travel
        const oldPeriod = oldState ? oldState.split('.')[0] : null;
        if (oldPeriod && period !== 'core' && oldPeriod !== 'core' && period !== oldPeriod && statePath !== 'core.vortex' && window.state.gameState !== 'core.vortex') {
            window.state.gameState = 'core.vortex';
            window.state.targetState = statePath;
            window.state.paradoxScore += 10;
            navigateToState('core.vortex');
            return;
        }

        window.state.gameState = statePath;
        window.state.currentDialogue = null;

        // Apply theme based on period
        const gameContainer = document.getElementById('game-container');
        if (gameContainer) {
            gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
            if (period === 'dino') gameContainer.classList.add('dino-theme');
            else if (period === 'past') gameContainer.classList.add('past-theme');
            else if (period === 'future') gameContainer.classList.add('future-theme');
        }

        const newState = gameData[period][stateKey];

        // Handle restart states
        if ((statePath === 'core.start' || statePath.includes('ending')) && oldState && oldState !== 'core.start') {
            location.reload();
            return;
        }

        if (newState.onEnter) {
            newState.onEnter();
            // Guard against onEnter triggering another navigation
            if (window.state.gameState !== statePath) return;
        }

        if (newState.dialogue && !newState.options) {
            window.state.currentDialogue = newState.dialogue.start;
        }

        // Future era specific logic: moving adds a bit of suspicion
        if (period === 'future' && stateKey !== 'intro' && !stateKey.includes('fail')) {
            window.state.suspicion = Math.min(100, window.state.suspicion + 2);
        }

        addToChronicle(`Entered ${statePath}`);
        updateUI();
    } else {
        console.error(`State not found: ${statePath}`);
    }
}

function getCurrentState() {
    const [period, stateKey] = window.state.gameState.split('.');
    if (gameData[period] && gameData[period][stateKey]) {
        return gameData[period][stateKey];
    }
    return null;
}

function resetGame() {
    location.reload();
}

function updateUI() {
    checkGameStatus();
    renderStory();
    updateStats();
    updateAssets();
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

function updateStats() {
    if (paradoxScoreDisplay) paradoxScoreDisplay.textContent = `Paradox Score: ${window.state.paradoxScore}`;
    if (suspicionDisplay) suspicionDisplay.textContent = `Suspicion: ${window.state.suspicion}%`;

    const gameContainer = document.getElementById('game-container');
    if (gameContainer) {
        if (window.state.paradoxScore >= 50) {
            gameContainer.classList.add('paradox-glitch');
        } else {
            gameContainer.classList.remove('paradox-glitch');
        }
    }

    const syncDisplay = document.getElementById('sync-level');
    if (syncDisplay) syncDisplay.textContent = `Temporal Sync: ${window.state.syncLevel}%`;
}

function updateAssets() {
    if (journalDisplay) {
        journalDisplay.innerHTML = '';
        const journalList = document.createElement('ul');
        window.state.journal.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            journalList.appendChild(li);
        });
        journalDisplay.appendChild(journalList);
    }

    if (memoryDisplay) {
        memoryDisplay.innerHTML = '';
        const memoryList = document.createElement('ul');
        window.state.memory.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            memoryList.appendChild(li);
        });
        memoryDisplay.appendChild(memoryList);
    }

    const inventoryEl = document.getElementById('inventory-display');
    if (inventoryEl) {
        inventoryEl.innerHTML = '';
        window.state.inventory.forEach(item => {
            const div = document.createElement('div');
            div.className = 'inventory-item';
            div.textContent = item;
            inventoryEl.appendChild(div);
        });
    }

    updateChronicleUI();
}

function addToChronicle(message) {
    window.state.chronicle.push({
        time: new Date().toLocaleTimeString(),
        message: message
    });
}

function updateChronicleUI() {
    const chronicleEl = document.getElementById('chronicle-log');
    if (chronicleEl) {
        chronicleEl.innerHTML = '';
        window.state.chronicle.slice(-10).forEach(entry => {
            const div = document.createElement('div');
            div.className = 'chronicle-entry';
            div.textContent = `[${entry.time}] ${entry.message}`;
            chronicleEl.appendChild(div);
        });
    }
}

const commands = {
    'use temporal dust': () => {
        if (window.state.inventory.includes('temporal dust')) {
            window.state.paradoxScore = Math.max(0, window.state.paradoxScore - 30);
            window.state.inventory = window.state.inventory.filter(item => item !== 'temporal dust');
            window.state.lastResponse = "You scatter the temporal dust. The ripples in time begin to smooth out.";
        }
    },
    'use stabilizer': () => {
        if (window.state.inventory.includes('temporal stabilizer')) {
            window.state.paradoxScore = 0;
            window.state.inventory = window.state.inventory.filter(item => item !== 'temporal stabilizer');
            window.state.inventory.push('stabilizer used');
            window.state.lastResponse = "The Temporal Stabilizer hums, anchoring you firmly in the present moment.";
        }
    },
    'use decoy': () => {
        if (window.state.inventory.includes('Stealth Decoy')) {
            window.state.suspicion = Math.max(0, window.state.suspicion - 40);
            window.state.inventory = window.state.inventory.filter(item => item !== 'Stealth Decoy');
            window.state.lastResponse = "You deploy the decoy. The security drones are momentarily distracted.";
        }
    },
    'sync': () => {
        if (window.state.gameState === 'core.vortex') {
            window.state.syncLevel = Math.min(100, window.state.syncLevel + 25);
            window.state.lastResponse = `Synchronizing temporal harmonics... ${window.state.syncLevel}%`;
            if (window.state.syncLevel >= 100) {
                navigateToState(window.state.targetState);
            }
        }
    },
    'listen': () => {
        const state = window.state.gameState;
        if (state.startsWith('dino.tall_grass') || state === 'dino.predator_nearby') {
            if (state === 'dino.predator_nearby') {
                window.state.lastResponse = "You hear heavy breathing and clicking sounds directly ahead. DON'T GO FORWARD.";
            } else {
                window.state.lastResponse = "You hear the rustling of the prehistoric wild.";
            }
        } else {
            window.state.lastResponse = "You hear the ambient sounds of your current surroundings.";
        }
    },
    'use key': () => {
        if ((window.state.gameState === 'core.start' || window.state.gameState === 'future.leave' || window.state.gameState === 'core.sphere' || window.state.gameState === 'future.intro') && window.state.inventory.includes('temporal key')) {
            const hasAllCores = window.state.inventory.includes('Temporal Core (Dino)') && window.state.inventory.includes('Temporal Core (Past)') && window.state.inventory.includes('Temporal Core (Future)');
            const knowsMotive = window.state.journal.some(j => j.includes('daughter') || j.includes('Elara'));
            const hasAgent = window.state.inventory.includes('Stabilizing Agent');

            if (hasAllCores && knowsMotive && hasAgent) {
                navigateToState('core.rift_1');
            } else {
                navigateToState('core.end');
            }
        }
    }
};

function handleDialogue(input) {
    const currentState = getCurrentState();
    if (!currentState) return false;

    // Handle free-text puzzles first
    if (currentState.puzzle) {
        if (input === currentState.puzzle.answer.toLowerCase()) {
            window.state.lastResponse = currentState.puzzle.successResponse;
            if (currentState.puzzle.nextState) navigateToState(currentState.puzzle.nextState);
            return true;
        }
    }

    if (!window.state.currentDialogue && !currentState.dialogue) return false;

    const activeNode = window.state.currentDialogue || (currentState.dialogue ? currentState.dialogue.start : null);
    if (!activeNode) return false;

    let choice = null;
    const options = activeNode.options || activeNode;
    const optionKey = Object.keys(options).find(key => key.toLowerCase() === input);

    if (optionKey) {
        choice = options[optionKey];
    } else if (input === 'continue' && activeNode.nextState) {
        choice = activeNode.nextState;
    }

    if (choice) {
        if (typeof choice === 'string') {
            if (choice.includes('.')) navigateToState(choice);
            else window.state.currentDialogue = currentState.dialogue[choice];
            return true;
        }

        window.state.lastResponse = choice.response || choice.text;
        if (choice.onChoose) choice.onChoose();

        const next = choice.nextState;
        if (next) {
            if (next.includes('.')) navigateToState(next);
            else window.state.currentDialogue = currentState.dialogue[next];
        } else if (choice.options) {
            window.state.currentDialogue = choice;
        } else {
            window.state.currentDialogue = null;
        }
        return true;
    }
    return false;
}

function processChoice(input) {
    window.state.lastResponse = null;

    let handled = false;
    if (commands[input]) {
        commands[input]();
        handled = true;
    }

    if (!handled) handled = handleDialogue(input);

    if (!handled) {
        const currentState = getCurrentState();
        if (currentState && currentState.options) {
            const optionKey = Object.keys(currentState.options).find(key => key.toLowerCase() === input);
            if (optionKey) {
                const result = currentState.options[optionKey];
                if (typeof result === 'function') navigateToState(result());
                else navigateToState(result);
                handled = true;
            }
        }
    }

    if (handled) {
        userInput.value = '';
        updateUI();
    } else {
        const p = document.createElement('p');
        p.className = 'error-message';
        p.textContent = 'Invalid command.';
        story.appendChild(p);
    }
}

function renderStory() {
    story.innerHTML = '';

    if (window.state.lastResponse) {
        const resp = document.createElement('p');
        resp.className = 'dialogue-response';
        resp.textContent = window.state.lastResponse;
        story.appendChild(resp);
        addToChronicle(window.state.lastResponse);
    }

    const currentState = getCurrentState();
    if (!currentState) return;

    const p = document.createElement('p');
    let options = null;

    if (window.state.currentDialogue) {
        p.textContent = window.state.currentDialogue.text;
        options = window.state.currentDialogue.options;
        if (!options && window.state.currentDialogue.nextState) {
            options = { 'continue': window.state.currentDialogue.nextState };
        }
    } else {
        p.textContent = currentState.text;
        options = currentState.options;
    }

    story.appendChild(p);

    if (options) {
        const list = document.createElement('ul');
        for (const opt in options) {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = '#';
            a.textContent = opt;
            a.onclick = (e) => {
                e.preventDefault();
                processChoice(opt.toLowerCase());
            };
            li.appendChild(a);
            list.appendChild(li);
        }
        story.appendChild(list);
    }
}

submitButton.onclick = () => processChoice(userInput.value.toLowerCase().trim());
userInput.onkeydown = (e) => { if (e.key === 'Enter') processChoice(userInput.value.toLowerCase().trim()); };

// Initialize
if (typeof gameData !== 'undefined') {
    navigateToState('core.start');
}
