// Centralized Game State
window.state = {
    gameState: null,
    inventory: [],
    journal: [],
    chronicle: [],
    paradoxScore: 0,
    suspicion: 0,
    syncLevel: 0,
    lastResponse: null,
    redemptionPath: false,
    destination: null,

    // Antagonist Tracking
    antagonistPos: 'future.intro',
    antagonistAlerted: false
};

// UI Elements
const DOM = {
    story: document.getElementById('story'),
    userInput: document.getElementById('user-input'),
    submitButton: document.getElementById('submit-button'),
    paradoxScore: document.getElementById('paradox-score'),
    paradoxBar: document.getElementById('paradox-bar'),
    suspicionLevel: document.getElementById('suspicion-level'),
    suspicionBar: document.getElementById('suspicion-bar'),
    inventory: document.getElementById('inventory-display'),
    journal: document.getElementById('journal-display'),
    chronicle: document.getElementById('chronicle-log'),
    container: document.getElementById('game-container'),
    viewport: document.getElementById('story-viewport')
};

// --- Initialization ---

function init() {
    console.log("Engine Initializing...");
    navigateToState('core.start');
    updateUI();
}

// --- Core Navigation ---

function navigateToState(statePath) {
    console.log(`Navigating to: ${statePath}`);
    const [period, stateKey] = statePath.split('.');

    if (!gameData[period] || !gameData[period][stateKey]) {
        console.error(`Invalid State: ${statePath}`);
        return;
    }

    const oldState = window.state.gameState;
    const [oldPeriod] = oldState ? oldState.split('.') : ['core'];

    // Era-to-Era Travel Redirection (Vortex Logic)
    const isEraTravel = oldPeriod !== period && oldPeriod !== 'core' && period !== 'core';
    const isFromHubToEra = oldPeriod === 'core' && oldState === 'core.sphere' && period !== 'core';

    if ((isEraTravel || isFromHubToEra) && statePath !== 'core.vortex' && statePath !== 'core.vortex_sync' && statePath !== 'core.vortex_final') {
        window.state.destination = statePath;
        window.state.syncLevel = 0;
        navigateToState('core.vortex');
        return;
    }

    window.state.gameState = statePath;
    const stateData = gameData[period][stateKey];

    // Theme Management
    DOM.container.classList.remove('dino-theme', 'past-theme', 'future-theme');
    if (period === 'dino') DOM.container.classList.add('dino-theme');
    else if (period === 'past') DOM.container.classList.add('past-theme');
    else if (period === 'future') DOM.container.classList.add('future-theme');

    // Hooks
    if (stateData.onEnter) {
        stateData.onEnter();
    }

    // Dynamic suspicion in the future
    if (period === 'future' && stateKey !== 'intro') {
        window.state.suspicion = Math.min(100, window.state.suspicion + 3);
        triggerAntagonistLogic();
    }

    renderState();
    updateUI();

    // Auto-scroll to bottom of story
    DOM.viewport.scrollTop = DOM.viewport.scrollHeight;
}

// --- Input Processing ---

function processChoice(input) {
    const [period, stateKey] = window.state.gameState.split('.');
    const stateData = gameData[period][stateKey];

    input = input.toLowerCase().trim();
    if (!input) return;

    // 1. Check GLOBAL Commands (sync, status, etc)
    if (input === 'sync' && (window.state.gameState === 'core.vortex' || window.state.gameState === 'core.vortex_sync')) {
        window.state.syncLevel += 50;
        if (window.state.syncLevel >= 100) {
            logToChronicle("Synchronization complete. Chronal stabilizers locked.");
            navigateToState(window.state.destination);
        } else {
            navigateToState('core.vortex_sync');
        }
        return;
    }

    if (input === 'reset' || input === 'restart') {
        location.reload();
        return;
    }

    // 2. Check State-Specific Options
    if (stateData.options) {
        const optionKey = Object.keys(stateData.options).find(k => k.toLowerCase() === input);
        if (optionKey) {
            const next = stateData.options[optionKey];
            logToChronicle(`Action: ${optionKey}`);

            if (typeof next === 'function') {
                const result = next();
                if (result) navigateToState(result);
            } else {
                navigateToState(next);
            }
            return;
        }
    }

    // 3. Check Puzzle/Input logic
    if (stateData.puzzle) {
        const solution = stateData.puzzle.answer.toLowerCase();
        if (input === solution) {
            logToChronicle("Puzzle solved.");
            window.state.lastResponse = stateData.puzzle.success_text || "Success.";
            navigateToState(stateData.puzzle.nextState);
        } else {
            window.state.lastResponse = stateData.puzzle.fail_text || "That doesn't seem right.";
            if (stateData.puzzle.onFail) stateData.puzzle.onFail();
            renderState();
        }
        return;
    }

    // 4. Fallback: Invalid Command
    showError("Invalid command. Temporal resonance indicates no such path.");
}

// --- UI Rendering ---

function renderState() {
    const [period, stateKey] = window.state.gameState.split('.');
    const stateData = gameData[period][stateKey];

    DOM.story.innerHTML = '';

    // Last Response (Dialogue or Puzzle result)
    if (window.state.lastResponse) {
        const respP = document.createElement('p');
        respP.className = 'dialogue-response';
        respP.textContent = window.state.lastResponse;
        DOM.story.appendChild(respP);
        window.state.lastResponse = null;
    }

    // Main Text
    const storyP = document.createElement('p');
    storyP.textContent = typeof stateData.text === 'function' ? stateData.text() : stateData.text;
    DOM.story.appendChild(storyP);

    // Options List
    if (stateData.options) {
        const list = document.createElement('ul');
        Object.keys(stateData.options).forEach(opt => {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = "#";
            a.textContent = opt;
            a.onclick = (e) => {
                e.preventDefault();
                processChoice(opt);
            };
            li.appendChild(a);
            list.appendChild(li);
        });
        DOM.story.appendChild(list);
    }
}

function updateUI() {
    // Inventory
    DOM.inventory.innerHTML = '<ul>' + window.state.inventory.map(i => `<li>${i}</li>`).join('') + '</ul>';

    // Journal
    DOM.journal.innerHTML = '<ul>' + window.state.journal.map(j => `<li>${j}</li>`).join('') + '</ul>';

    // Stats
    DOM.paradoxScore.textContent = window.state.paradoxScore;
    DOM.paradoxBar.style.width = `${Math.min(100, window.state.paradoxScore)}%`;

    DOM.suspicionLevel.textContent = `${window.state.suspicion}%`;
    DOM.suspicionBar.style.width = `${window.state.suspicion}%`;

    // Paradox Classes
    DOM.container.classList.remove('paradox-low', 'paradox-medium', 'paradox-high');
    if (window.state.paradoxScore >= 75) DOM.container.classList.add('paradox-high');
    else if (window.state.paradoxScore >= 50) DOM.container.classList.add('paradox-medium');
    else if (window.state.paradoxScore >= 25) DOM.container.classList.add('paradox-low');

    checkGameOver();
}

// --- Systems ---

function logToChronicle(msg) {
    const time = new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit' });
    const entry = `[${time}] ${msg}`;
    window.state.chronicle.unshift(entry);

    const logP = document.createElement('div');
    logP.className = 'log-entry';
    logP.textContent = entry;
    DOM.chronicle.prepend(logP);
}

function triggerAntagonistLogic() {
    // Chance to move antagonist or trigger encounter
    const moveChance = 0.15;
    if (Math.random() < moveChance) {
        moveAntagonist();
    }

    if (window.state.gameState === window.state.antagonistPos) {
        logToChronicle("WARNING: Temporal signature overlap detected.");
        window.state.suspicion = Math.min(100, window.state.suspicion + 7);
    }
}

function moveAntagonist() {
    const locations = ['future.intro', 'future.cyber_market', 'future.tech_lab', 'future.ai_tower'];
    window.state.antagonistPos = locations[Math.floor(Math.random() * locations.length)];
}

function checkGameOver() {
    if (window.state.paradoxScore >= 100) {
        navigateToState('core.paradox_ending');
    } else if (window.state.suspicion >= 100) {
        if (!window.state.gameState.includes('antagonist') && !window.state.gameState.includes('ending')) {
            navigateToState('core.antagonist_wins_ending');
        }
    }
}

function showError(msg) {
    const err = document.createElement('p');
    err.className = 'error-message';
    err.style.color = 'var(--paradox-color)';
    err.textContent = msg;
    DOM.story.appendChild(err);
    DOM.viewport.scrollTop = DOM.viewport.scrollHeight;
}

// --- Event Listeners ---

DOM.submitButton.onclick = () => {
    processChoice(DOM.userInput.value);
    DOM.userInput.value = '';
};

DOM.userInput.onkeydown = (e) => {
    if (e.key === 'Enter') {
        processChoice(DOM.userInput.value);
        DOM.userInput.value = '';
    }
};

// Boot
window.onload = init;
