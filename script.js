const storyDisplay = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const inventoryDisplay = document.getElementById('inventory-display');
const journalDisplay = document.getElementById('journal-display');
const chronicleDisplay = document.getElementById('chronicle-display');
const paradoxBar = document.getElementById('paradox-bar');
const suspicionBar = document.getElementById('suspicion-bar');
const paradoxText = document.getElementById('paradox-score');
const suspicionText = document.getElementById('suspicion-level');
const statsExtra = document.getElementById('stats-extra');

// Centralized state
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
    redemptionPath: false,
    targetState: null
};

// Proxies for gameData compatibility
Object.defineProperty(window, 'inventory', { get: () => window.state.inventory, set: (v) => window.state.inventory = v });
Object.defineProperty(window, 'journal', { get: () => window.state.journal, set: (v) => window.state.journal = v });
Object.defineProperty(window, 'memory', { get: () => window.state.memory, set: (v) => window.state.memory = v });
Object.defineProperty(window, 'paradoxScore', { get: () => window.state.paradoxScore, set: (v) => window.state.paradoxScore = v });
Object.defineProperty(window, 'suspicion', { get: () => window.state.suspicion, set: (v) => window.state.suspicion = v });
Object.defineProperty(window, 'lastResponse', { get: () => window.state.lastResponse, set: (v) => window.state.lastResponse = v });
Object.defineProperty(window, 'gameState', { get: () => window.state.gameState, set: (v) => window.state.gameState = v });

function navigateToState(statePath) {
    const [period, stateKey] = statePath.split('.');

    if (!gameData[period] || !gameData[period][stateKey]) {
        console.error(`Invalid navigation: ${statePath}`);
        return;
    }

    const oldState = window.state.gameState;
    const oldPeriod = oldState ? oldState.split('.')[0] : null;

    // Handle era-to-era travel redirection through the vortex
    // Redirect if moving away from an era (dino/past/future) to any other period
    if (oldPeriod && oldPeriod !== 'core' && period !== oldPeriod) {
        if (statePath !== 'core.vortex' && window.state.gameState !== 'core.vortex' && window.state.gameState !== 'core.vortex_sync') {
            window.state.targetState = statePath;
            navigateToState('core.vortex');
            return;
        }
    }

    window.state.gameState = statePath;
    window.state.currentDialogue = null;

    // Reset periodic stats if needed
    if (period !== 'dino') window.state.noise = 0;

    // Apply Themes
    const container = document.getElementById('game-container');
    container.classList.remove('dino-theme', 'past-theme', 'future-theme');
    if (period === 'dino') container.classList.add('dino-theme');
    else if (period === 'past') container.classList.add('past-theme');
    else if (period === 'future') container.classList.add('future-theme');

    const newState = gameData[period][stateKey];

    // Trigger hooks
    if (newState.onEnter) newState.onEnter();

    // Handle Dialogue Auto-start
    if (newState.dialogue && !newState.options) {
        window.state.currentDialogue = newState.dialogue.start;
    }

    // Future era specific logic
    if (period === 'future' && !stateKey.includes('intro') && !stateKey.includes('fail')) {
        window.state.suspicion = Math.min(100, window.state.suspicion + 3);
    }

    updateUI();

    // Refresh if it's a reset
    if (statePath === 'core.start' && oldState && oldState !== 'core.start') {
        location.reload();
    }
}

function getCurrentState() {
    const [period, key] = window.state.gameState.split('.');
    return gameData[period][key];
}

function processChoice(input) {
    if (typeof input !== 'string') return;
    input = input.toLowerCase().trim();
    if (!input) return;

    window.state.lastResponse = null;
    const currentState = getCurrentState();
    let handled = false;

    // 1. Global Commands
    if (input === 'sync' && (window.state.gameState === 'core.vortex' || window.state.gameState === 'core.vortex_sync')) {
        window.state.syncLevel = Math.min(100, window.state.syncLevel + 25);
        const msg = `Vortex stabilization: ${window.state.syncLevel}%`;
        if (window.state.syncLevel >= 100) {
            const target = window.state.targetState || 'core.sphere';
            window.state.syncLevel = 0;
            window.state.targetState = null;
            window.state.lastResponse = msg + " - Stabilization complete. Jumping...";
            navigateToState(target);
        } else {
            window.state.lastResponse = msg;
            navigateToState('core.vortex_sync');
        }
        handled = true;
    } else if (input === 'activate cores' && window.state.gameState === 'core.sphere') {
        const hasDino = window.state.inventory.includes('Temporal Core (Dino)');
        const hasPast = window.state.inventory.includes('Temporal Core (Past)');
        const hasFuture = window.state.inventory.includes('Temporal Core (Future)');
        if (hasDino && hasPast && hasFuture) {
            navigateToState('core.rift_1');
        } else {
            window.state.lastResponse = "The Sphere remains dormant. You need all three Temporal Cores.";
        }
        handled = true;
    }

    // 2. Dialogue Processing
    if (!handled && (window.state.currentDialogue || currentState.dialogue)) {
        const activeNode = window.state.currentDialogue || currentState.dialogue.start;
        const options = activeNode.options || activeNode;

        const optionKey = Object.keys(options).find(k => k.toLowerCase() === input);
        if (optionKey) {
            const result = options[optionKey];
            handleChoiceResult(result);
            handled = true;
        }
    }

    // 3. State Options Processing
    if (!handled && currentState.options) {
        const optionKey = Object.keys(currentState.options).find(k => k.toLowerCase() === input);
        if (optionKey) {
            const result = currentState.options[optionKey];
            handleChoiceResult(result);
            handled = true;
        }
    }

    // 4. Puzzle Input Processing
    if (!handled && currentState.puzzle) {
        if (input === currentState.puzzle.answer.toLowerCase()) {
            window.state.lastResponse = currentState.puzzle.successResponse;
            handleChoiceResult(currentState.puzzle.nextState);
        } else {
            window.state.lastResponse = "That doesn't seem right...";
        }
        handled = true;
    }

    if (handled) {
        addToChronicle(input);
        userInput.value = '';
        updateUI();
    } else {
        userInput.classList.add('paradox-glitch');
        setTimeout(() => userInput.classList.remove('paradox-glitch'), 500);
    }
}

function handleChoiceResult(result) {
    if (typeof result === 'string') {
        if (result.includes('.')) {
            navigateToState(result);
        } else {
            const currentState = getCurrentState();
            if (currentState.dialogue && currentState.dialogue[result]) {
                window.state.currentDialogue = currentState.dialogue[result];
            }
        }
    } else if (typeof result === 'function') {
        handleChoiceResult(result());
    } else if (typeof result === 'object') {
        if (result.response) window.state.lastResponse = result.response;
        if (result.onChoose) result.onChoose();
        if (result.nextState) handleChoiceResult(result.nextState);
    }
}

function updateUI() {
    checkGameStatus();
    renderStory();
    updateAssets();
    updateStats();
}

function checkGameStatus() {
    if (window.state.paradoxScore >= 100) navigateToState('core.paradox_ending');
    if (window.state.suspicion >= 100) {
        if (!window.state.gameState.includes('antagonist_encounter') && !window.state.gameState.includes('ending')) {
            navigateToState('future.antagonist_encounter');
        }
    }

    const container = document.getElementById('game-container');
    if (window.state.paradoxScore >= 60) container.classList.add('paradox-glitch');
    else container.classList.remove('paradox-glitch');
}

function renderStory() {
    storyDisplay.innerHTML = '';

    if (window.state.lastResponse) {
        const resp = document.createElement('p');
        resp.className = 'dialogue-response';
        resp.textContent = window.state.lastResponse;
        storyDisplay.appendChild(resp);
    }

    const currentState = getCurrentState();
    const activeNode = window.state.currentDialogue || currentState;

    if (activeNode) {
        const p = document.createElement('p');
        p.textContent = activeNode.text || activeNode.response;
        storyDisplay.appendChild(p);

        const options = activeNode.options || (window.state.currentDialogue ? null : currentState.dialogue);
        if (options) {
            const list = document.createElement('div');
            Object.keys(options).forEach(opt => {
                const a = document.createElement('a');
                a.href = '#';
                a.textContent = opt;
                a.onclick = (e) => { e.preventDefault(); processChoice(opt); };
                list.appendChild(a);
            });
            storyDisplay.appendChild(list);
        }
    }

    const scroll = document.getElementById('story-scroll');
    scroll.scrollTop = scroll.scrollHeight;
}

function updateAssets() {
    inventoryDisplay.textContent = window.state.inventory.length ? window.state.inventory.join(', ') : 'Empty';

    journalDisplay.innerHTML = '';
    window.state.journal.forEach(j => {
        const div = document.createElement('div');
        div.className = 'chronicle-entry';
        div.textContent = j;
        journalDisplay.appendChild(div);
    });
}

function updateStats() {
    paradoxBar.style.width = `${window.state.paradoxScore}%`;
    paradoxText.textContent = window.state.paradoxScore;

    suspicionBar.style.width = `${window.state.suspicion}%`;
    suspicionText.textContent = `${window.state.suspicion}%`;

    statsExtra.innerHTML = '';
    if (window.state.gameState.startsWith('dino')) {
        statsExtra.innerHTML = `<div class="stat-row">Noise Level: ${window.state.noise}%</div>`;
    }
}

function addToChronicle(input) {
    const entry = document.createElement('div');
    entry.className = 'chronicle-entry';
    entry.textContent = `> ${input}`;
    chronicleDisplay.prepend(entry);
}

submitButton.addEventListener('click', () => processChoice(userInput.value));
userInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') processChoice(userInput.value); });

// Start
navigateToState('core.start');
