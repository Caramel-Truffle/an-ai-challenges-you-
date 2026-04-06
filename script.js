// --- UI Elements ---
const storyContent = document.getElementById('story-content');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxValue = document.getElementById('paradox-score');
const paradoxFill = document.getElementById('paradox-fill');
const suspicionValue = document.getElementById('suspicion-level');
const suspicionFill = document.getElementById('suspicion-fill');
const statsExtra = document.getElementById('stats-extra');
const inventoryList = document.getElementById('inventory-list');
const journalList = document.getElementById('journal-list');
const chronicleLog = document.getElementById('chronicle-log');
const locationDisplay = document.getElementById('location-display');

// --- Global State ---
let state = {
    gameState: 'core.initialization',
    inventory: [],
    journal: [],
    memory: [], // Specifically for non-journal knowledge flags
    paradoxScore: 0,
    suspicion: 0,
    noiseLevel: 0, // Dino era specific
    syncLevel: 0,  // Vortex specific
    pendingDestination: null,
    lastResponse: null
};

// --- Core Engine Functions ---

function navigateToState(statePath) {
    const [period, node] = statePath.split('.');

    // Safety check
    if (!gameData[period] || !gameData[period][node]) {
        console.error(`Invalid state transition: ${statePath}`);
        return;
    }

    // Era-to-Era travel redirection (requires vortex stabilization)
    const currentPeriod = state.gameState.split('.')[0];
    const isCoreState = (period) => period === 'core';

    if (!isCoreState(period) && !isCoreState(currentPeriod) && currentPeriod !== period && state.gameState !== 'core.vortex') {
        state.pendingDestination = statePath;
        state.syncLevel = 0;
        state.paradoxScore += 10; // Jumping through time creates strain
        navigateToState('core.vortex');
        return;
    }

    state.gameState = statePath;
    const nodeData = gameData[period][node];

    // Reset context-specific stats on transition
    if (statePath === 'dino.tall_grass' && state.gameState !== 'dino.tall_grass_move' && state.gameState !== 'dino.predator_nearby') {
        state.noiseLevel = 0;
    }

    // Theme Management
    const container = document.getElementById('game-container');
    container.classList.remove('dino-theme', 'past-theme', 'future-theme');
    if (period === 'dino') container.classList.add('dino-theme');
    else if (period === 'past') container.classList.add('past-theme');
    else if (period === 'future') container.classList.add('future-theme');

    // Hooks
    if (nodeData.onEnter) nodeData.onEnter();

    updateUI();

    // Auto-scroll story
    storyContent.scrollTop = 0;
}

function getCurrentState() {
    const [period, node] = state.gameState.split('.');
    return gameData[period][node];
}

function processInput() {
    const input = userInput.value.trim().toLowerCase();
    if (!input) return;

    const responseBefore = state.lastResponse;
    state.lastResponse = null; // Clear old response

    let handled = false;

    // 1. Global Commands
    handled = handleGlobalCommands(input);

    // 2. Puzzle Input (Free text)
    if (!handled) handled = handlePuzzleInput(input);

    // 3. Dialogue/Choice Options
    if (!handled) handled = handleOptionInput(input);

    if (handled) {
        // Log to chronicle if successful
        if (state.lastResponse) {
            updateChronicle(input, state.lastResponse);
        } else if (responseBefore) {
             // If navigating, we might want to log the transition message if any
        }

        userInput.value = '';
        checkWinLossConditions();
        updateUI();
    } else {
        flashError();
    }
}

function handleGlobalCommands(input) {
    if (input === 'listen') {
        const [period, node] = state.gameState.split('.');
        if (period === 'dino' && node.includes('tall_grass')) {
            state.lastResponse = "You hold your breath. To the north, the grass remains still. To the west, a rhythmic thumping suggests a heavy herbivore. To the east, a series of sharp, clicking sounds make your skin crawl.";
            return true;
        }
        state.lastResponse = "You hear the ambient sounds of this temporal period.";
        return true;
    }

    if (input === 'activate cores' || input === 'use key') {
        const hasDino = state.inventory.includes('Temporal Core (Dino)');
        const hasPast = state.inventory.includes('Temporal Core (Past)');
        const hasFuture = state.inventory.includes('Temporal Core (Future)');
        const knowsMotive = state.journal.some(j => j.includes('Aris Thorne') && j.includes('daughter'));

        if (hasDino && hasPast && hasFuture && knowsMotive) {
            navigateToState('core.rift_1');
            return true;
        }
    }

    return false;
}

function handlePuzzleInput(input) {
    const node = getCurrentState();
    if (node.puzzle && node.puzzle.answer) {
        const answers = Array.isArray(node.puzzle.answer) ? node.puzzle.answer : [node.puzzle.answer];
        if (answers.includes(input)) {
            state.lastResponse = node.puzzle.successResponse;
            navigateToState(node.puzzle.nextState);
            return true;
        }
    }
    return false;
}

function handleOptionInput(input) {
    const node = getCurrentState();
    if (!node.options) return false;

    // Direct match or "data-option" match
    const optionKeys = Object.keys(node.options);
    const matchedKey = optionKeys.find(k => k.toLowerCase() === input);

    if (matchedKey) {
        const result = node.options[matchedKey];
        if (typeof result === 'function') {
            const next = result();
            if (next) navigateToState(next);
        } else {
            navigateToState(result);
        }
        return true;
    }
    return false;
}

// --- UI Sync Functions ---

function updateUI() {
    const node = getCurrentState();
    const [period, _] = state.gameState.split('.');

    // Location Display
    locationDisplay.textContent = `${period.toUpperCase()}: ${state.gameState.split('.')[1].replace(/_/g, ' ')}`;

    // Story Text
    storyContent.innerHTML = '';
    if (state.lastResponse) {
        const respP = document.createElement('p');
        respP.className = 'response-text';
        respP.style.color = 'var(--accent-color)';
        respP.textContent = state.lastResponse;
        storyContent.appendChild(respP);
    }

    const mainP = document.createElement('p');
    mainP.textContent = node.text;
    storyContent.appendChild(mainP);

    // Options Rendering
    if (node.options) {
        const optList = document.createElement('ul');
        for (const opt in node.options) {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.textContent = `> ${opt.toUpperCase()}`;
            a.dataset.option = opt;
            a.onclick = () => {
                userInput.value = opt;
                processInput();
            };
            li.appendChild(a);
            optList.appendChild(li);
        }
        storyContent.appendChild(optList);
    }

    // Stats
    paradoxValue.textContent = state.paradoxScore;
    paradoxFill.style.width = `${Math.min(100, state.paradoxScore)}%`;
    suspicionValue.textContent = `${state.suspicion}%`;
    suspicionFill.style.width = `${state.suspicion}%`;

    // Context Stats
    statsExtra.innerHTML = '';
    if (period === 'dino' && state.gameState.includes('tall_grass')) {
        addExtraStat('NOISE LEVEL', state.noiseLevel, (state.noiseLevel / 4) * 100, 'var(--warning-color)');
    } else if (state.gameState === 'core.vortex') {
        addExtraStat('SYNC LEVEL', `${state.syncLevel}%`, state.syncLevel, 'var(--future-color)');
    }

    // Assets
    updateList(inventoryList, state.inventory);
    updateList(journalList, state.journal);

    // Paradox Effects
    const container = document.getElementById('game-container');
    if (state.paradoxScore > 50) container.classList.add('paradox-glitch');
    else container.classList.remove('paradox-glitch');
}

function addExtraStat(label, val, percent, color) {
    const group = document.createElement('div');
    group.className = 'stat-group';
    group.innerHTML = `
        <div class="stat-label">${label}</div>
        <div class="stat-value">${val}</div>
        <div class="stat-bar"><div class="bar-fill" style="width: ${percent}%; background-color: ${color}"></div></div>
    `;
    statsExtra.appendChild(group);
}

function updateList(el, items) {
    el.innerHTML = '';
    items.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        el.appendChild(li);
    });
}

function updateChronicle(cmd, resp) {
    const entry = document.createElement('div');
    entry.className = 'log-entry';

    const cmdSpan = document.createElement('span');
    cmdSpan.style.color = 'var(--accent-color)';
    cmdSpan.textContent = `[${cmd}]`;

    entry.appendChild(cmdSpan);
    entry.appendChild(document.createTextNode(` ${resp.substring(0, 50)}...`));
    chronicleLog.prepend(entry);
}

function flashError() {
    userInput.style.color = 'var(--danger-color)';
    setTimeout(() => { userInput.style.color = '#fff'; }, 500);
}

function checkWinLossConditions() {
    if (state.paradoxScore >= 100) navigateToState('core.paradox_ending');
    if (state.suspicion >= 100) navigateToState('future.antagonist_encounter');
}

// Dino Noise Logic (External to node loop)
function moveAntagonist() {
    // Placeholder for future expansion
}

// --- Initialization ---
submitButton.onclick = processInput;
userInput.onkeydown = (e) => { if (e.key === 'Enter') processInput(); };

// Set initial state
navigateToState('core.initialization');
