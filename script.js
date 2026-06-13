const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');

// Centralized state
window.state = {
    gameState: 'core.start',
    inventory: [],
    journal: [],
    memory: [],
    paradoxScore: 0,
    suspicion: 0,
    lastResponse: null,
    currentDialogue: null,
    syncLevel: 0,
    redemptionPath: false,
    chronicle: []
};

// Legacy synchronization for gameData.js functions
const syncProps = ['inventory', 'journal', 'memory', 'paradoxScore', 'suspicion', 'lastResponse'];
syncProps.forEach(prop => {
    Object.defineProperty(window, prop, {
        get() { return window.state[prop]; },
        set(val) { window.state[prop] = val; }
    });
});

function navigateToState(statePath) {
    const oldState = window.state.gameState;
    const [period, stateKey] = statePath.split('.');

    if (!gameData[period] || !gameData[period][stateKey]) {
        console.error(`Invalid state: ${statePath}`);
        return;
    }

    // Guard against recursion
    if (window.state.gameState !== statePath) {
        // Redirection logic for vortex
        const oldPeriod = oldState ? oldState.split('.')[0] : null;
        if (oldPeriod && oldPeriod !== 'core' && period !== oldPeriod && period !== 'core') {
            if (window.state.gameState !== 'core.vortex' && window.state.gameState !== 'core.vortex_sync') {
                window.state.vortexDestination = statePath;
                navigateToState('core.vortex');
                return;
            }
        }
    }

    window.state.gameState = statePath;
    window.state.currentDialogue = null;

    // Reset UI for restart
    if (statePath === 'core.start' && oldState && oldState !== 'core.start') {
        location.reload();
        return;
    }

    // Apply theme
    const container = document.getElementById('game-container');
    container.className = '';
    if (period === 'dino') container.classList.add('dino-theme');
    else if (period === 'past') container.classList.add('past-theme');
    else if (period === 'future') container.classList.add('future-theme');
    else if (statePath.includes('vortex')) container.classList.add('vortex-theme');

    const newState = gameData[period][stateKey];
    if (newState.onEnter) newState.onEnter();

    if (newState.dialogue && !newState.options) {
        window.state.currentDialogue = newState.dialogue.start;
    }

    // Passive suspicion in future
    if (period === 'future' && stateKey !== 'intro' && !stateKey.includes('fail')) {
        window.state.suspicion = Math.min(100, window.state.suspicion + 2);
    }

    updateUI();
}

function updateUI() {
    checkGameStatus();
    renderStory();
    updateInventory();
    updateJournal();
    updateMemory();
    updateStats();
    updateChronicle();
}

function checkGameStatus() {
    if (window.state.paradoxScore >= 100) {
        navigateToState('core.paradox_ending');
    } else if (window.state.suspicion >= 100) {
        if (!window.state.gameState.includes('antagonist_encounter') && !window.state.gameState.includes('ending')) {
            navigateToState('future.antagonist_encounter');
        }
    }
}

function renderStory() {
    story.innerHTML = '';
    const stateParts = window.state.gameState.split('.');
    const currentState = gameData[stateParts[0]][stateParts[1]];

    if (window.state.lastResponse) {
        const resp = document.createElement('p');
        resp.className = 'dialogue-response';
        resp.textContent = window.state.lastResponse;
        story.appendChild(resp);
    }

    const p = document.createElement('p');
    let text = '';
    let options = null;

    if (window.state.currentDialogue) {
        text = typeof window.state.currentDialogue.text === 'function' ? window.state.currentDialogue.text() : window.state.currentDialogue.text;
        options = window.state.currentDialogue.options;
        if (!options && window.state.currentDialogue.nextState) {
            options = { 'continue': window.state.currentDialogue.nextState };
        }
    } else {
        text = typeof currentState.text === 'function' ? currentState.text() : currentState.text;
        options = currentState.options;
    }

    p.textContent = text;
    story.appendChild(p);

    const optionsSource = options || (window.state.currentDialogue ? null : currentState.dialogue);
    if (optionsSource) {
        const list = document.createElement('ul');
        for (const opt in optionsSource) {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = '#';
            a.textContent = opt;
            a.onclick = (e) => {
                e.preventDefault();
                userInput.value = opt;
                processChoice();
            };
            li.appendChild(a);
            list.appendChild(li);
        }
        story.appendChild(list);
    }
}

function updateInventory() {
    const disp = document.getElementById('inventory-display');
    disp.innerHTML = '';
    if (window.state.inventory.length === 0) {
        disp.textContent = 'Empty';
    } else {
        const ul = document.createElement('ul');
        window.state.inventory.forEach(i => {
            const li = document.createElement('li');
            li.textContent = i;
            ul.appendChild(li);
        });
        disp.appendChild(ul);
    }
}

function updateJournal() {
    const disp = document.getElementById('journal-display');
    disp.innerHTML = '';
    if (window.state.journal.length === 0) {
        disp.textContent = 'No entries';
    } else {
        const ul = document.createElement('ul');
        window.state.journal.forEach(j => {
            const li = document.createElement('li');
            li.textContent = j;
            ul.appendChild(li);
        });
        disp.appendChild(ul);
    }
}

function updateMemory() {
    const disp = document.getElementById('memory');
    disp.innerHTML = '';
    if (window.state.memory.length === 0) {
        disp.textContent = 'Nothing recalled';
    } else {
        const ul = document.createElement('ul');
        window.state.memory.forEach(m => {
            const li = document.createElement('li');
            li.textContent = m;
            ul.appendChild(li);
        });
        disp.appendChild(ul);
    }
}

function updateStats() {
    document.getElementById('paradox-score').textContent = `Paradox: ${window.state.paradoxScore}`;
    document.getElementById('suspicion-level').textContent = `Suspicion: ${window.state.suspicion}%`;

    const syncEl = document.getElementById('sync-level');
    if (window.state.gameState.includes('vortex')) {
        syncEl.style.display = 'block';
        syncEl.textContent = `Vortex Sync: ${window.state.syncLevel}%`;
    } else {
        syncEl.style.display = 'none';
    }

    const container = document.getElementById('game-container');
    if (window.state.paradoxScore >= 50) container.classList.add('paradox-glitch');
    else container.classList.remove('paradox-glitch');
}

function addToChronicle(msg) {
    window.state.chronicle.push(msg);
    if (window.state.chronicle.length > 20) window.state.chronicle.shift();
}

function updateChronicle() {
    const log = document.getElementById('chronicle-log');
    log.innerHTML = '';
    window.state.chronicle.slice().reverse().forEach(entry => {
        const div = document.createElement('div');
        div.textContent = entry;
        log.appendChild(div);
    });
}

const GLOBAL_COMMANDS = {
    'use temporal dust': () => {
        if (window.state.inventory.includes('temporal dust')) {
            window.state.paradoxScore = Math.max(0, window.state.paradoxScore - 30);
            window.state.inventory = window.state.inventory.filter(i => i !== 'temporal dust');
            window.state.lastResponse = "The temporal dust mends local reality.";
        }
    },
    'use decoy': () => {
        if (window.state.inventory.includes('Stealth Decoy')) {
            window.state.suspicion = Math.max(0, window.state.suspicion - 40);
            window.state.inventory = window.state.inventory.filter(i => i !== 'Stealth Decoy');
            window.state.lastResponse = "The decoy lures security drones away.";
        }
    },
    'sync': () => {
        if (window.state.gameState.includes('vortex')) {
            window.state.syncLevel += 25;
            window.state.lastResponse = "You focus on the temporal frequency, aligning yourself with the vortex.";
            if (window.state.syncLevel >= 100) {
                window.state.syncLevel = 0;
                navigateToState(window.state.vortexDestination);
            } else {
                updateUI();
            }
        }
    },
    'activate cores': () => {
        const cores = ['Temporal Core (Dino)', 'Temporal Core (Past)', 'Temporal Core (Future)'];
        const hasAll = cores.every(c => window.state.inventory.includes(c));
        if (hasAll && (window.state.gameState === 'core.sphere' || window.state.gameState.includes('intro'))) {
            navigateToState('core.rift_1');
        }
    }
};

function processChoice() {
    const input = userInput.value.toLowerCase().trim();
    if (!input) return;
    userInput.value = '';

    // Clear previous response
    window.state.lastResponse = null;

    // 1. Global Commands
    if (GLOBAL_COMMANDS[input]) {
        GLOBAL_COMMANDS[input]();
        if (window.state.lastResponse) addToChronicle(window.state.lastResponse);
        updateUI();
        return;
    }

    // 2. Dialogue / Puzzles
    if (handleDialogue(input)) {
        if (window.state.lastResponse) addToChronicle(window.state.lastResponse);
        updateUI();
        return;
    }

    // 3. State Options
    const currentState = getCurrentState();
    if (currentState && currentState.puzzle && input === currentState.puzzle.answer.toLowerCase()) {
        window.state.lastResponse = currentState.puzzle.successResponse;
        addToChronicle(window.state.lastResponse);
        navigateToState(currentState.puzzle.nextState);
        return;
    }

    if (handleStateOptions(input)) {
        updateUI();
        return;
    }

    // Invalid
    const err = document.createElement('p');
    err.className = 'error-message';
    err.style.color = '#ff4d4d';
    err.textContent = `Unknown command: "${input}"`;
    story.appendChild(err);
}

function handleDialogue(input) {
    const stateParts = window.state.gameState.split('.');
    const currentState = gameData[stateParts[0]][stateParts[1]];
    const activeDialogue = window.state.currentDialogue || currentState.dialogue;

    if (!activeDialogue) return false;

    // Free text puzzle check
    if (activeDialogue.puzzle && input === activeDialogue.puzzle.answer.toLowerCase()) {
        window.state.lastResponse = activeDialogue.puzzle.successResponse;
        navigateToState(activeDialogue.puzzle.nextState);
        return true;
    }

    // Check options
    const source = window.state.currentDialogue || activeDialogue.start || activeDialogue;
    const optionKey = Object.keys(source).find(k => k.toLowerCase() === input);

    if (optionKey) {
        const choice = source[optionKey];
        processChoiceObject(choice);
        return true;
    }

    if (input === 'continue' && source.nextState) {
        processChoiceObject(source.nextState);
        return true;
    }

    return false;
}

function processChoiceObject(choice) {
    if (typeof choice === 'string') {
        if (choice.includes('.')) navigateToState(choice);
        else {
            const stateParts = window.state.gameState.split('.');
            window.state.currentDialogue = gameData[stateParts[0]][stateParts[1]].dialogue[choice];
            updateUI();
        }
        return;
    }

    window.state.lastResponse = choice.response || choice.text;
    if (choice.onChoose) choice.onChoose();
    if (choice.onEnter) choice.onEnter();

    if (choice.nextState) {
        if (choice.nextState.includes('.')) navigateToState(choice.nextState);
        else {
            const stateParts = window.state.gameState.split('.');
            window.state.currentDialogue = gameData[stateParts[0]][stateParts[1]].dialogue[choice.nextState];
        }
    } else if (choice.options) {
        window.state.currentDialogue = choice;
    } else {
        window.state.currentDialogue = null;
    }
}

function handleStateOptions(input) {
    const currentState = getCurrentState();
    if (!currentState || !currentState.options) return false;

    const optionKey = Object.keys(currentState.options).find(k => k.toLowerCase() === input);
    if (optionKey) {
        let next = currentState.options[optionKey];
        if (typeof next === 'function') next = next();

        // Log the choice
        addToChronicle(`> ${optionKey}`);

        navigateToState(next);
        return true;
    }
    return false;
}

function getCurrentState() {
    const stateParts = window.state.gameState.split('.');
    return gameData[stateParts[0]][stateParts[1]];
}

submitButton.onclick = processChoice;
userInput.onkeydown = (e) => { if (e.key === 'Enter') processChoice(); };

navigateToState('core.start');
