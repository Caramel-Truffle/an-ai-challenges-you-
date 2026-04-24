// Elements
const storyText = document.getElementById('story-text');
const optionsContainer = document.getElementById('options-container');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const feedbackLine = document.getElementById('feedback-line');
const paradoxDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const statsExtra = document.getElementById('stats-extra');
const inventoryDisplay = document.getElementById('inventory-display');
const journalDisplay = document.getElementById('journal-display');
const chronicleLog = document.getElementById('chronicle-log');
const gameContainer = document.getElementById('game-container');

// State Management
window.state = {
    gameState: 'core.start',
    inventory: [],
    journal: [],
    memory: [],
    paradoxScore: 0,
    suspicion: 0,
    syncLevel: 0,
    noiseLevel: 0,
    reputation: 0,
    lastResponse: null,
    currentDialogue: null,
    prevState: null,
    pendingDestination: null
};

// Map state properties to window for gameData.js compatibility
['inventory', 'journal', 'memory', 'paradoxScore', 'suspicion'].forEach(key => {
    Object.defineProperty(window, key, {
        get: () => window.state[key],
        set: (val) => { window.state[key] = val; updateUI(); }
    });
});

// Alias for gameState
Object.defineProperty(window, 'gameState', {
    get: () => window.state.gameState,
    set: (val) => { window.state.gameState = val; }
});

function navigateToState(statePath) {
    const [period, stateKey] = statePath.split('.');
    if (!gameData[period] || !gameData[period][stateKey]) {
        console.error(`State not found: ${statePath}`);
        return;
    }

    // Era travel logic
    const currentPeriod = window.state.gameState.split('.')[0];
    if (period !== currentPeriod && currentPeriod !== 'core' && period !== 'core') {
        window.state.pendingDestination = statePath;
        navigateToState('core.vortex');
        window.state.paradoxScore += 10;
        return;
    }

    window.state.prevState = window.state.gameState;
    window.state.gameState = statePath;
    window.state.currentDialogue = null;

    // Noise reset logic for Dino
    if (statePath === 'dino.tall_grass' && window.state.prevState !== 'dino.tall_grass_move' && window.state.prevState !== 'dino.predator_nearby') {
        window.state.noiseLevel = 0;
    }

    const state = gameData[period][stateKey];

    // Themes
    gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
    if (period === 'dino') gameContainer.classList.add('dino-theme');
    else if (period === 'past') gameContainer.classList.add('past-theme');
    else if (period === 'future') gameContainer.classList.add('future-theme');

    if (state.onEnter) state.onEnter();

    if (state.dialogue && !state.options) {
        window.state.currentDialogue = state.dialogue.start;
    }

    // Suspicion in future
    if (period === 'future' && stateKey !== 'intro' && !stateKey.includes('fail')) {
        window.state.suspicion = Math.min(100, window.state.suspicion + 2);
    }

    updateUI();
}

function updateUI() {
    const [period, stateKey] = window.state.gameState.split('.');
    const state = gameData[period][stateKey];
    const activeDialogue = window.state.currentDialogue;

    // Paradox Glitch
    if (window.state.paradoxScore >= 50) {
        gameContainer.classList.add('paradox-glitch');
    } else {
        gameContainer.classList.remove('paradox-glitch');
    }

    // Text & Story
    storyText.textContent = activeDialogue ? activeDialogue.text : state.text;

    // Feedback
    if (window.state.lastResponse) {
        feedbackLine.textContent = window.state.lastResponse;
        feedbackLine.classList.add('dialogue-response');
        addToChronicle(window.state.lastResponse);
        window.state.lastResponse = null;
    } else {
        feedbackLine.textContent = '';
    }

    // Puzzle Logic
    if (state.puzzle) {
        storyText.innerHTML += `<div id="puzzle-input" style="margin-top: 15px;">
            <input type="text" id="puzzle-answer" placeholder="Enter answer..." style="background: transparent; border: 1px solid var(--accent-color); color: var(--text-color); padding: 5px;">
            <button id="puzzle-submit" style="background: var(--accent-color); color: var(--bg-color); border: none; padding: 5px 10px; cursor: pointer;">SUBMIT</button>
        </div>`;
        document.getElementById('puzzle-submit').onclick = () => {
            const ans = document.getElementById('puzzle-answer').value.trim();
            if (ans === state.puzzle.answer) {
                window.state.lastResponse = state.puzzle.successResponse;
                navigateToState(state.puzzle.nextState);
            } else {
                window.state.lastResponse = "Incorrect answer.";
                updateUI();
            }
        };
    }

    // Options
    optionsContainer.innerHTML = '';
    let options = activeDialogue ? activeDialogue.options : state.options;
    if (!options && activeDialogue && activeDialogue.nextState) {
        options = { 'CONTINUE': activeDialogue.nextState };
    }

    if (options) {
        const ul = document.createElement('ul');
        for (const [key, value] of Object.entries(options)) {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = '#';
            a.textContent = key.toUpperCase();
            a.dataset.option = key.toLowerCase();
            a.onclick = (e) => {
                e.preventDefault();
                processInput(key);
            };
            li.appendChild(a);
            ul.appendChild(li);
        }
        optionsContainer.appendChild(ul);
    }

    // Stats
    paradoxDisplay.textContent = window.state.paradoxScore;
    suspicionDisplay.textContent = `${window.state.suspicion}%`;

    statsExtra.innerHTML = '';
    if (period === 'dino') {
        renderStat('NOISE', window.state.noiseLevel);
    } else if (period === 'past') {
        renderStat('REPUTATION', window.state.reputation);
    } else if (period === 'future') {
        renderStat('SYNC', window.state.syncLevel);
    }

    // Assets
    renderList(inventoryDisplay, window.state.inventory);
    renderList(journalDisplay, window.state.journal);

    checkGameStatus();
}

function renderStat(label, value) {
    const div = document.createElement('div');
    div.className = 'stat-box';
    div.innerHTML = `<span class="label">${label}:</span> <span>${value}</span>`;
    statsExtra.appendChild(div);
}

function renderList(container, items) {
    container.innerHTML = '';
    if (items.length === 0) {
        container.innerHTML = '<em>None</em>';
        return;
    }
    const ul = document.createElement('ul');
    items.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        ul.appendChild(li);
    });
    container.appendChild(ul);
}

function addToChronicle(text) {
    const entry = document.createElement('div');
    entry.className = 'chronicle-entry';
    entry.textContent = text;
    chronicleLog.prepend(entry);
}

function processInput(inputOverride) {
    const input = (inputOverride || userInput.value).toLowerCase().trim();
    if (!input) return;
    userInput.value = '';

    const [period, stateKey] = window.state.gameState.split('.');
    const state = gameData[period][stateKey];

    // Global Commands
    if (input === 'listen') {
        handleListen();
        updateUI();
        return;
    }

    if (input === 'activate cores' && window.state.gameState === 'core.sphere') {
        handleActivateCores();
        return;
    }

    // Dialogue Logic
    if (window.state.currentDialogue) {
        const d = window.state.currentDialogue;
        let choice = d.options ? Object.keys(d.options).find(k => k.toLowerCase() === input) : null;

        if (choice) {
            const next = d.options[choice];
            executeChoice(next);
            return;
        } else if (input === 'continue' && d.nextState) {
            executeChoice(d.nextState);
            return;
        }
    }

    // State Options
    if (state.options) {
        const choiceKey = Object.keys(state.options).find(k => k.toLowerCase() === input);
        if (choiceKey) {
            executeChoice(state.options[choiceKey]);
            return;
        }
    }

    // Global Command: SYNC (in vortex)
    if (input === 'sync' && window.state.gameState === 'core.vortex') {
        window.state.syncLevel += 25;
        if (window.state.syncLevel >= 100) {
            window.state.lastResponse = "Synchronization complete. Temporal path stabilized.";
            const dest = window.state.pendingDestination;
            window.state.pendingDestination = null;
            window.state.syncLevel = 0;
            navigateToState(dest);
        } else {
            window.state.lastResponse = `Syncing... ${window.state.syncLevel}%`;
        }
        updateUI();
        return;
    }

    window.state.lastResponse = "Command not recognized.";
    updateUI();
}

function executeChoice(choice) {
    let target = typeof choice === 'function' ? choice() : choice;

    if (typeof target === 'object') {
        if (target.text) window.state.lastResponse = target.text;
        if (target.onChoose) target.onChoose();

        if (target.nextState) {
            if (target.nextState.includes('.')) {
                navigateToState(target.nextState);
            } else {
                window.state.currentDialogue = gameData[window.state.gameState.split('.')[0]][target.nextState] ||
                                              getCurrentState().dialogue[target.nextState];
                updateUI();
            }
        } else if (target.options) {
            window.state.currentDialogue = target;
            updateUI();
        }
    } else if (typeof target === 'string') {
        if (target.includes('.')) {
            navigateToState(target);
        } else {
            // Local dialogue jump
            const [p, s] = window.state.gameState.split('.');
            window.state.currentDialogue = gameData[p][s].dialogue[target];
            updateUI();
        }
    }
}

function handleListen() {
    const gs = window.state.gameState;
    if (gs.startsWith('dino.tall_grass')) {
        if (gs === 'dino.predator_nearby') {
            window.state.lastResponse = "Heavy breathing... clicking sounds... directly ahead.";
        } else {
            window.state.lastResponse = "Rustling to the left. Something big moves through the ferns.";
        }
    } else {
        window.state.lastResponse = "You hear the ambient sounds of the era.";
    }
}

function handleActivateCores() {
    const hasDino = window.state.inventory.includes('Temporal Core (Dino)');
    const hasPast = window.state.inventory.includes('Temporal Core (Past)');
    const hasFuture = window.state.inventory.includes('Temporal Core (Future)');

    if (hasDino && hasPast && hasFuture) {
        navigateToState('core.confrontation');
    } else {
        window.state.lastResponse = "You need all three Temporal Cores to activate the Sphere.";
        updateUI();
    }
}

function checkGameStatus() {
    if (window.state.gameState.includes('ending') || window.state.gameState.includes('encounter')) return;

    if (window.state.paradoxScore >= 100) {
        navigateToState('core.paradox_ending');
    } else if (window.state.suspicion >= 100) {
        navigateToState('future.antagonist_encounter');
    }
}

function getCurrentState() {
    const [p, s] = window.state.gameState.split('.');
    return gameData[p][s];
}

submitButton.onclick = () => processInput();
userInput.onkeydown = (e) => { if (e.key === 'Enter') processInput(); };

// Start
navigateToState('core.start');
