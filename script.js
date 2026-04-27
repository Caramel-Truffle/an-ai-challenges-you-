const storyDisplay = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const inventoryDisplay = document.getElementById('inventory-display');
const journalDisplay = document.getElementById('journal-display');
const statsExtra = document.getElementById('stats-extra');
const chronicleLog = document.getElementById('chronicle-log');

// --- Centralized State ---
window.state = {
    gameState: 'core.start',
    inventory: [],
    journal: [],
    memory: [],
    paradoxScore: 0,
    suspicion: 0,

    // Context-specific stats
    reputation: 0,
    noiseLevel: 0,
    syncLevel: 0,

    // Engine internals
    lastResponse: null,
    currentDialogue: null,
    prevState: null,
    pendingDestination: null,
    chronicle: []
};

// --- Backward Compatibility Proxies ---
// This allows gameData.js functions to read/write global variables like `inventory`
const syncProps = ['inventory', 'journal', 'memory', 'paradoxScore', 'suspicion', 'gameState'];
syncProps.forEach(prop => {
    Object.defineProperty(window, prop, {
        get: () => window.state[prop],
        set: (val) => { window.state[prop] = val; }
    });
});

// --- Core Engine Functions ---

function navigateToState(statePath) {
    const [period, stateKey] = statePath.split('.');
    if (!gameData[period] || !gameData[period][stateKey]) {
        console.error(`State not found: ${statePath}`);
        return;
    }

    const nextState = gameData[period][stateKey];
    window.state.prevState = window.state.gameState;
    window.state.gameState = statePath;
    window.state.currentDialogue = null;

    // Reset certain period-specific stats when entering new eras
    if (period === 'dino' && window.state.prevState.split('.')[0] !== 'dino') {
        window.state.noiseLevel = 0;
    }
    if (period === 'past' && window.state.prevState.split('.')[0] !== 'past') {
        window.state.reputation = 50;
    }

    // Paradox/Suspicion logic
    if (period === 'future' && stateKey !== 'intro' && !stateKey.includes('fail')) {
        window.state.suspicion = Math.min(100, window.state.suspicion + 2);
    }

    // Era-to-era travel redirection
    const prevPeriod = window.state.prevState.split('.')[0];
    if (prevPeriod !== period && prevPeriod !== 'core' && period !== 'core') {
        window.state.pendingDestination = statePath;
        window.state.syncLevel = 0;
        window.state.paradoxScore += 10;
        window.state.gameState = 'core.vortex';
        updateUI();
        return;
    }

    // Apply Theme
    const container = document.getElementById('game-container');
    container.className = ''; // Reset
    if (period === 'dino') container.classList.add('dino-theme');
    else if (period === 'past') container.classList.add('past-theme');
    else if (period === 'future') container.classList.add('future-theme');

    // Run onEnter hook
    if (gameData[period][stateKey].onEnter) {
        gameData[period][stateKey].onEnter();
    }

    // Auto-start dialogue if no options
    if (gameData[period][stateKey].dialogue && !gameData[period][stateKey].options) {
        window.state.currentDialogue = gameData[period][stateKey].dialogue.start;
    }

    moveAntagonist();
    triggerParadoxEvent();
    updateUI();
}

function updateUI() {
    const s = window.state;
    const [period, stateKey] = s.gameState.split('.');
    const currentState = gameData[period][stateKey];

    // Story Narrative
    storyDisplay.innerHTML = '';
    if (s.lastResponse) {
        const resp = document.createElement('p');
        resp.className = 'dialogue-response';
        resp.textContent = s.lastResponse;
        storyDisplay.appendChild(resp);
    }

    const mainText = document.createElement('p');
    if (s.currentDialogue) {
        mainText.textContent = s.currentDialogue.text;
    } else {
        mainText.textContent = currentState.text;
    }
    storyDisplay.appendChild(mainText);

    // Interactive Options
    const options = (s.currentDialogue ? (s.currentDialogue.options || (s.currentDialogue.nextState ? {'continue': s.currentDialogue.nextState} : null)) : currentState.options);
    if (options) {
        const list = document.createElement('ul');
        Object.keys(options).forEach(opt => {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = '#';
            a.textContent = opt;
            a.dataset.option = opt;
            a.onclick = (e) => {
                e.preventDefault();
                userInput.value = opt;
                processInput();
            };
            li.appendChild(a);
            list.appendChild(li);
        });
        storyDisplay.appendChild(list);
    }

    // Primary Metrics
    paradoxDisplay.textContent = `Paradox: ${s.paradoxScore}`;
    suspicionDisplay.textContent = `Suspicion: ${s.suspicion}%`;

    const container = document.getElementById('game-container');
    if (s.paradoxScore >= 50) container.classList.add('paradox-glitch');
    else container.classList.remove('paradox-glitch');

    // Context Stats
    statsExtra.innerHTML = '';
    if (period === 'dino') {
        statsExtra.innerHTML = `<div class="metric">Noise: ${s.noiseLevel}</div>`;
    } else if (period === 'past') {
        statsExtra.innerHTML = `<div class="metric">Reputation: ${s.reputation}%</div>`;
    } else if (s.gameState === 'core.vortex') {
        statsExtra.innerHTML = `<div class="metric">Sync: ${s.syncLevel}%</div>`;
    }

    // Lists
    updateListDisplay(inventoryDisplay, s.inventory);
    updateListDisplay(journalDisplay, s.journal);

    // Check Game Status
    checkGameStatus();
}

function updateListDisplay(el, items) {
    el.innerHTML = '';
    if (items.length === 0) {
        el.innerHTML = '<i>None</i>';
        return;
    }
    const ul = document.createElement('ul');
    items.forEach(i => {
        const li = document.createElement('li');
        li.textContent = i;
        ul.appendChild(li);
    });
    el.appendChild(ul);
}

// --- Input Processing ---

const globalCommands = {
    'listen': () => {
        if (window.state.gameState.startsWith('dino.')) {
            if (window.state.gameState === 'dino.predator_nearby') {
                window.state.lastResponse = "You hear heavy breathing and clicking sounds directly ahead. DON'T GO FORWARD.";
            } else if (window.state.gameState === 'dino.tall_grass') {
                window.state.lastResponse = "You hear rustling to the left. It sounds like something big.";
            } else {
                window.state.lastResponse = "You hear the distant calls of prehistoric beasts and the rustle of giant ferns.";
            }
        } else {
            window.state.lastResponse = "You focus your senses, but nothing unusual stands out.";
        }
    },
    'sync': () => {
        if (window.state.gameState === 'core.vortex') {
            window.state.syncLevel = Math.min(100, window.state.syncLevel + 25);
            window.state.lastResponse = `Synchronization increased to ${window.state.syncLevel}%.`;
            if (window.state.syncLevel >= 100) {
                const dest = window.state.pendingDestination;
                window.state.pendingDestination = null;
                navigateToState(dest);
            }
        }
    },
    'activate cores': () => {
        if (window.state.gameState === 'core.sphere') {
            const hasCores = ['Temporal Core (Dino)', 'Temporal Core (Past)', 'Temporal Core (Future)'].every(c => window.state.inventory.includes(c));
            if (hasCores) {
                navigateToState('core.final_choice');
            } else {
                window.state.lastResponse = "You attempt to activate the cores, but you do not have all three.";
            }
        }
    },
    'inspect pedestal': () => {
        if (window.state.gameState === 'core.start') {
            navigateToState('core.initialization');
        }
    }
};

function processInput() {
    const input = userInput.value.trim().toLowerCase();
    if (!input) return;

    // Capture state before reset
    const responseBefore = window.state.lastResponse;
    window.state.lastResponse = null;

    let handled = false;

    // 1. Global Commands
    if (globalCommands[input]) {
        globalCommands[input]();
        handled = true;
    }

    // 2. Dialogue/Puzzle Logic
    const currentState = getCurrentState();
    if (!handled && (window.state.currentDialogue || currentState.dialogue || currentState.puzzle)) {
        handled = handleDialogue(input);
    }

    // 3. State Options
    if (!handled) {
        handled = handleStateOption(input);
    }

    if (handled) {
        addToChronicle(input, window.state.lastResponse || responseBefore);
        userInput.value = '';
        updateUI();
    } else {
        const error = document.createElement('p');
        error.style.color = 'var(--danger-color)';
        error.textContent = 'Command not recognized.';
        storyDisplay.appendChild(error);
        setTimeout(() => error.remove(), 2000);
    }
}

function handleDialogue(input) {
    const s = window.state;
    const currentState = getCurrentState();
    let dialogueSource = s.currentDialogue || currentState.dialogue;

    if (dialogueSource) {
        // Support dialogue states where options are direct children
        let choice = null;
        const optionsSource = dialogueSource.options || dialogueSource;
        const matchKey = Object.keys(optionsSource).find(k => k.toLowerCase() === input);

        if (matchKey) choice = optionsSource[matchKey];
        if (!choice && input === 'continue' && dialogueSource.nextState) choice = dialogueSource.nextState;

        if (choice) {
            if (typeof choice === 'string') {
                if (choice.includes('.')) navigateToState(choice);
                else s.currentDialogue = currentState.dialogue[choice];
                return true;
            }

            s.lastResponse = choice.response || choice.text;
            if (choice.onChoose) choice.onChoose();

            if (choice.nextState) {
                if (choice.nextState.includes('.')) navigateToState(choice.nextState);
                else s.currentDialogue = currentState.dialogue[choice.nextState];
            } else if (choice.options) {
                s.currentDialogue = choice;
            } else {
                s.currentDialogue = null;
            }
            return true;
        }
    }

    // Free-text puzzle check
    if (currentState.puzzle && input === currentState.puzzle.answer.toLowerCase()) {
        s.lastResponse = currentState.puzzle.successResponse;
        navigateToState(currentState.puzzle.nextState);
        return true;
    }

    return false;
}

function handleStateOption(input) {
    const currentState = getCurrentState();
    const matchKey = Object.keys(currentState.options || {}).find(k => k.toLowerCase() === input);

    if (matchKey) {
        let next = currentState.options[matchKey];
        if (typeof next === 'function') next = next();

        if (next === 'start' || next === 'core.start') location.reload();
        else navigateToState(next);
        return true;
    }
    return false;
}

// --- Helper Systems ---

function getCurrentState() {
    const [period, key] = window.state.gameState.split('.');
    return gameData[period][key];
}

function addToChronicle(cmd, resp) {
    const entry = { cmd, resp, time: new Date().toLocaleTimeString() };
    window.state.chronicle.push(entry);

    const div = document.createElement('div');
    div.className = 'log-entry';
    div.innerHTML = `<strong>> ${cmd}</strong><br>${resp || ''}`;
    chronicleLog.prepend(div);
}

function checkGameStatus() {
    const s = window.state;
    if (s.gameState.includes('ending') || s.gameState.includes('encounter')) return;

    if (s.paradoxScore >= 100) navigateToState('core.paradox_ending');
    if (s.suspicion >= 100) navigateToState('future.antagonist_encounter');
}

function moveAntagonist() {
    // Randomized chance of suspicion increase or interaction
    if (window.state.gameState.startsWith('future.') && Math.random() > 0.8) {
        window.state.suspicion += 5;
    }
}

function triggerParadoxEvent() {
    if (window.state.paradoxScore > 75 && Math.random() > 0.9) {
        window.state.lastResponse = "Reality flickers. You see a version of yourself walking through the wall...";
    }
}

// --- Init ---
submitButton.onclick = processInput;
userInput.onkeydown = (e) => { if (e.key === 'Enter') processInput(); };
navigateToState('core.start');
