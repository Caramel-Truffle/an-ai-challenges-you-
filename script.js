// Centralized Game State
window.state = {
    gameState: 'core.start',
    inventory: [],
    journal: [],
    memory: [],
    paradoxScore: 0,
    suspicion: 0,
    noiseLevel: 0,
    syncLevel: 0,
    prevState: null,
    pendingDestination: null,
    lastResponse: null,
    currentDialogue: null
};

// Global synchronization for gameData.js functions
['inventory', 'journal', 'memory', 'paradoxScore', 'suspicion'].forEach(key => {
    Object.defineProperty(window, key, {
        get: () => window.state[key],
        set: (val) => { window.state[key] = val; },
        configurable: true
    });
});

// UI Elements
const storyText = document.getElementById('story-text');
const optionsDisplay = document.getElementById('options-display');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const inventoryDisplay = document.getElementById('inventory-display');
const journalDisplay = document.getElementById('journal-display');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const paradoxBar = document.getElementById('paradox-bar');
const suspicionDisplay = document.getElementById('suspicion-level');
const suspicionBar = document.getElementById('suspicion-bar');
const statsExtra = document.getElementById('stats-extra');
const chronicleLog = document.getElementById('chronicle-log');

function navigateToState(statePath) {
    const [period, stateKey] = statePath.split('.');

    // Era-to-era travel redirection (vortex)
    const currentPeriod = window.state.gameState.split('.')[0];
    if (period !== 'core' && currentPeriod !== 'core' && period !== currentPeriod) {
        window.state.pendingDestination = statePath;
        statePath = 'core.vortex';
    }

    if (gameData[period] && gameData[period][stateKey]) {
        window.state.prevState = window.state.gameState;
        window.state.gameState = statePath;
        window.state.currentDialogue = null;

        // Context-specific logic
        if (period === 'dino') {
            if (stateKey === 'tall_grass' && window.state.prevState !== 'dino.tall_grass_move' && window.state.prevState !== 'dino.predator_nearby') {
                window.state.noiseLevel = 0;
            }
        }

        const newState = gameData[period][stateKey];
        if (newState.onEnter) newState.onEnter();

        if (newState.dialogue && !newState.options) {
            window.state.currentDialogue = newState.dialogue.start;
        }

        // Global effects
        if (!statePath.includes('ending') && !statePath.includes('fail')) {
            moveAntagonist();
            triggerParadoxEvent();
        }

        updateUI();
    } else {
        console.error(`State not found: ${statePath}`);
    }
}

function getCurrentState() {
    const [period, stateKey] = window.state.gameState.split('.');
    return gameData[period][stateKey];
}

function updateUI() {
    const [period, stateKey] = window.state.gameState.split('.');
    const currentState = getCurrentState();

    // Theme
    const container = document.getElementById('game-container');
    container.classList.remove('dino-theme', 'past-theme', 'future-theme');
    if (period !== 'core') container.classList.add(`${period}-theme`);

    // Paradox Glitch
    if (window.state.paradoxScore >= 50) container.classList.add('paradox-glitch');
    else container.classList.remove('paradox-glitch');

    // Story and Response
    let responseBefore = window.state.lastResponse;
    window.state.lastResponse = null;

    storyText.innerHTML = '';
    if (responseBefore) {
        const respP = document.createElement('p');
        respP.className = 'response-text';
        respP.style.color = 'var(--accent-color)';
        respP.style.marginBottom = '10px';
        respP.style.fontStyle = 'italic';
        respP.textContent = responseBefore;
        storyText.appendChild(respP);
        addToChronicle(responseBefore);
    }

    const mainP = document.createElement('p');
    if (window.state.currentDialogue) {
        mainP.textContent = window.state.currentDialogue.text;
    } else {
        mainP.textContent = currentState.text;
    }
    storyText.appendChild(mainP);

    // Options
    optionsDisplay.innerHTML = '';
    let options = window.state.currentDialogue ? (window.state.currentDialogue.options || (window.state.currentDialogue.nextState ? { 'continue': window.state.currentDialogue.nextState } : null)) : currentState.options;

    if (options) {
        const ul = document.createElement('ul');
        for (const [key, value] of Object.entries(options)) {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = '#';
            a.textContent = key;
            a.setAttribute('data-option', key);
            a.addEventListener('click', (e) => {
                e.preventDefault();
                processInput(key);
            });
            li.appendChild(a);
            ul.appendChild(li);
        }
        optionsDisplay.appendChild(ul);
    }

    // Stats
    paradoxScoreDisplay.textContent = window.state.paradoxScore;
    paradoxBar.style.width = `${Math.min(100, window.state.paradoxScore)}%`;
    suspicionDisplay.textContent = `${window.state.suspicion}%`;
    suspicionBar.style.width = `${window.state.suspicion}%`;

    statsExtra.innerHTML = '';
    if (period === 'dino' && window.state.noiseLevel > 0) {
        statsExtra.innerHTML = `<div class="stat-item"><label>NOISE</label><div class="progress-bar"><div class="progress-fill" style="width: ${(window.state.noiseLevel/4)*100}%; background: var(--dino-color)"></div></div></div>`;
    }
    if (window.state.gameState === 'core.vortex') {
        statsExtra.innerHTML = `<div class="stat-item"><label>SYNC</label><div class="progress-bar"><div class="progress-fill" style="width: ${(window.state.syncLevel/3)*100}%; background: var(--accent-color)"></div></div></div>`;
    }

    // Inventory & Journal
    inventoryDisplay.innerHTML = window.state.inventory.map(item => `<div>• ${item}</div>`).join('');
    journalDisplay.innerHTML = window.state.journal.map(j => `<div>- ${j}</div>`).join('');

    checkGameOver();
}

function addToChronicle(text) {
    const entry = document.createElement('div');
    entry.className = 'log-entry';
    entry.textContent = text;
    chronicleLog.prepend(entry);
    if (chronicleLog.children.length > 10) chronicleLog.lastChild.remove();
}

function processInput(inputOverride) {
    const input = (inputOverride || userInput.value).toLowerCase().trim();
    if (!input) return;
    userInput.value = '';

    if (handleGlobalCommands(input)) return;
    if (handleDialogue(input)) return;
    if (handlePuzzle(input)) return;
    if (handleOptions(input)) return;

    // Invalid input
    window.state.lastResponse = "Command not recognized.";
    updateUI();
}

function handleGlobalCommands(input) {
    if (input === 'listen') {
        if (window.state.gameState.startsWith('dino')) {
            if (window.state.gameState === 'dino.predator_nearby') window.state.lastResponse = "You hear heavy breathing and clicking sounds directly ahead. DON'T GO FORWARD.";
            else if (window.state.gameState === 'dino.tall_grass') window.state.lastResponse = "You hear rustling to the left. It sounds like something big.";
            else window.state.lastResponse = "You hear the ancient calls of the prehistoric world.";
        } else {
            window.state.lastResponse = "You hear the ambient sounds of this era.";
        }
        updateUI();
        return true;
    }

    if (input === 'sync' && window.state.gameState === 'core.vortex') {
        window.state.syncLevel++;
        if (window.state.syncLevel >= 3) {
            window.state.syncLevel = 0;
            window.state.lastResponse = "Synchronization complete. Arriving at destination...";
            navigateToState(window.state.pendingDestination);
        } else {
            window.state.lastResponse = "Synchronizing... Keep going.";
            updateUI();
        }
        return true;
    }

    if (input === 'activate cores' || input === 'use key') {
        const hasAllCores = window.state.inventory.includes('Temporal Core (Dino)') && window.state.inventory.includes('Temporal Core (Past)') && window.state.inventory.includes('Temporal Core (Future)');
        const knowsMotive = window.state.journal.some(j => j.includes('Aris Thorne') && j.includes('daughter'));

        const currentState = getCurrentState();
        if (currentState.options && (currentState.options[input] || currentState.options['activate cores'])) return false; // Let local option handle it if it exists

        if (hasAllCores && knowsMotive) {
            window.state.lastResponse = "The Cores resonate with the Sphere. Reality begins to buckle.";
            navigateToState('core.rift_1');
        } else {
            window.state.lastResponse = "The Sphere remains inert. You need all three Temporal Cores and a full understanding of the mission's true nature.";
            updateUI();
        }
        return true;
    }

    return false;
}

function handleDialogue(input) {
    if (!window.state.currentDialogue) {
        const currentState = getCurrentState();
        if (currentState.dialogue) {
            window.state.currentDialogue = currentState.dialogue.start || currentState.dialogue;
        } else {
            return false;
        }
    }

    const dialogueNode = window.state.currentDialogue;
    let choice = null;

    if (dialogueNode.options) {
        const key = Object.keys(dialogueNode.options).find(k => k.toLowerCase() === input);
        if (key) choice = dialogueNode.options[key];
    } else {
        const key = Object.keys(dialogueNode).find(k => k.toLowerCase() === input);
        if (key) choice = dialogueNode[key];
    }

    if (!choice && input === 'continue' && dialogueNode.nextState) {
        choice = dialogueNode.nextState;
    }

    if (choice) {
        if (typeof choice === 'string') {
            if (choice.includes('.')) navigateToState(choice);
            else window.state.currentDialogue = getCurrentState().dialogue[choice];
        } else {
            window.state.lastResponse = choice.response || choice.text;
            if (choice.onChoose) choice.onChoose();
            if (choice.onEnter) choice.onEnter();

            if (choice.nextState) {
                if (choice.nextState.includes('.')) navigateToState(choice.nextState);
                else window.state.currentDialogue = getCurrentState().dialogue[choice.nextState];
            } else if (choice.options) {
                window.state.currentDialogue = choice;
            } else {
                window.state.currentDialogue = null;
            }
        }
        updateUI();
        return true;
    }
    return false;
}

function handlePuzzle(input) {
    const currentState = getCurrentState();
    if (currentState.puzzle) {
        if (input === currentState.puzzle.answer.toLowerCase()) {
            window.state.lastResponse = currentState.puzzle.successResponse;
            navigateToState(currentState.puzzle.nextState);
            return true;
        }
    }
    return false;
}

function handleOptions(input) {
    const currentState = getCurrentState();
    if (!currentState.options) return false;

    const key = Object.keys(currentState.options).find(k => k.toLowerCase() === input);
    if (key) {
        const choice = currentState.options[key];
        if (typeof choice === 'function') {
            navigateToState(choice());
        } else {
            navigateToState(choice);
        }
        return true;
    }
    return false;
}

function moveAntagonist() {
    // Basic antagonist movement logic: increments suspicion in future era
    if (window.state.gameState.startsWith('future')) {
        window.state.suspicion = Math.min(100, window.state.suspicion + 2);
    }
}

function triggerParadoxEvent() {
    // Occasional paradox increase for travel
    const currentPeriod = window.state.gameState.split('.')[0];
    const prevPeriod = window.state.prevState ? window.state.prevState.split('.')[0] : null;
    if (prevPeriod && currentPeriod !== prevPeriod && currentPeriod !== 'core') {
        window.state.paradoxScore += 5;
    }
}

function checkGameOver() {
    if (window.state.paradoxScore >= 100) {
        if (window.state.gameState !== 'core.paradox_ending') navigateToState('core.paradox_ending');
    } else if (window.state.suspicion >= 100) {
        if (!window.state.gameState.includes('antagonist_encounter') && !window.state.gameState.includes('ending')) {
            navigateToState('future.antagonist_encounter');
        }
    }
}

submitButton.addEventListener('click', () => processInput());
userInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') processInput(); });

navigateToState('core.start');
