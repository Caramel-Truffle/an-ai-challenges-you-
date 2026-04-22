const storyDisplay = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const statsExtra = document.getElementById('stats-extra');
const inventoryDisplay = document.getElementById('inventory-display');
const journalDisplay = document.getElementById('journal-display');
const chronicleLog = document.getElementById('chronicle-log');

// Centralized state
window.state = {
    gameState: 'core.start',
    prevState: null,
    inventory: [],
    journal: [],
    memory: [],
    paradoxScore: 0,
    suspicion: 0,
    noiseLevel: 0,
    syncLevel: 0,
    lastResponse: null,
    currentDialogue: null,
    pendingDestination: null
};

// Global variables proxy for compatibility with gameData.js
['inventory', 'journal', 'memory', 'paradoxScore', 'suspicion'].forEach(key => {
    Object.defineProperty(window, key, {
        get: () => window.state[key],
        set: (val) => { window.state[key] = val; }
    });
});

function navigateToState(statePath) {
    const [period, state] = statePath.split('.');
    if (!gameData[period] || !gameData[period][state]) {
        console.error(`State not found: ${statePath}`);
        return;
    }

    // Handle era-to-era travel redirection
    const currentPeriod = window.state.gameState.split('.')[0];
    if (currentPeriod !== period && currentPeriod !== 'core' && period !== 'core' && statePath !== 'core.vortex') {
        window.state.pendingDestination = statePath;
        navigateToState('core.vortex');
        return;
    }

    window.state.prevState = window.state.gameState;
    window.state.gameState = statePath;
    window.state.currentDialogue = null;
    window.state.syncLevel = 0;

    // Reset era-specific stats
    if (period === 'dino' && state === 'tall_grass' && window.state.prevState !== 'dino.tall_grass_move') {
        window.state.noiseLevel = 0;
    }

    const gameContainer = document.getElementById('game-container');
    gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
    if (period === 'dino') gameContainer.classList.add('dino-theme');
    else if (period === 'past') gameContainer.classList.add('past-theme');
    else if (period === 'future') gameContainer.classList.add('future-theme');

    const newState = gameData[period][state];
    if (newState.onEnter) {
        newState.onEnter();
    }

    if (newState.dialogue && !newState.options) {
        window.state.currentDialogue = newState.dialogue.start;
    }

    // Global modifiers
    if (period === 'future' && !state.includes('fail') && state !== 'intro') {
        window.state.suspicion = Math.min(100, window.state.suspicion + 5);
    }

    moveAntagonist();
    triggerParadoxEvent();
    updateUI();
}

function moveAntagonist() {
    // Narrative-driven antagonist movement simulation
    if (window.state.suspicion > 30 && Math.random() > 0.7) {
        addToChronicle("You feel a familiar chill. Someone is tracking your temporal wake.");
    }
}

function triggerParadoxEvent() {
    if (window.state.paradoxScore > 20 && Math.random() > 0.8) {
        const events = [
            "A nearby object flickers in and out of existence.",
            "You hear a voice from your future echoing in the air.",
            "Colors bleed unnaturally for a brief moment."
        ];
        addToChronicle(events[Math.floor(Math.random() * events.length)]);
        window.state.paradoxScore += 2;
    }
}

function updateUI() {
    const period = window.state.gameState.split('.')[0];

    // Update Stats
    paradoxDisplay.textContent = `Paradox: ${window.state.paradoxScore}`;
    suspicionDisplay.textContent = `Suspicion: ${window.state.suspicion}%`;

    statsExtra.innerHTML = '';
    if (period === 'dino') {
        statsExtra.textContent = `Noise Level: ${window.state.noiseLevel}/3`;
    } else if (window.state.gameState === 'core.vortex') {
        statsExtra.textContent = `Sync: ${window.state.syncLevel}%`;
    }

    const container = document.getElementById('game-container');
    if (window.state.paradoxScore >= 50) container.classList.add('paradox-glitch');
    else container.classList.remove('paradox-glitch');

    // Update Inventory
    updateList(inventoryDisplay, window.state.inventory);
    // Update Journal
    updateList(journalDisplay, window.state.journal);

    renderStory();
    checkGameStatus();
}

function updateList(element, items) {
    element.innerHTML = '';
    if (items.length === 0) {
        element.innerHTML = '<em>None</em>';
        return;
    }
    const ul = document.createElement('ul');
    items.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        ul.appendChild(li);
    });
    element.appendChild(ul);
}

function addToChronicle(message) {
    const entry = document.createElement('div');
    entry.className = 'log-entry';
    entry.innerHTML = `<span class="log-time">[${new Date().toLocaleTimeString([], {hour12:false})}]</span> ${message}`;
    chronicleLog.prepend(entry);
}

const globalCommands = {
    'sync': () => {
        if (window.state.gameState === 'core.vortex') {
            window.state.syncLevel += 25;
            window.state.lastResponse = "Adjusting temporal frequencies... " + window.state.syncLevel + "%";
            if (window.state.syncLevel >= 100) {
                const dest = window.state.pendingDestination;
                window.state.pendingDestination = null;
                navigateToState(dest);
            }
        }
    },
    'listen': () => {
        if (window.state.gameState.startsWith('dino.tall_grass')) {
            if (window.state.gameState === 'dino.predator_nearby') {
                window.state.lastResponse = "The clicking is right in front of you. DO NOT GO FORWARD.";
            } else {
                window.state.lastResponse = "You hear rustling to your right. Something is definitely moving.";
            }
        } else {
            window.state.lastResponse = "You hear the ambient sounds of this era.";
        }
    },
    'inspect pedestal': () => {
        if (window.state.gameState === 'core.start') {
            navigateToState('core.initialization');
        }
    },
    'activate cores': () => {
        const hasAllCores = state.inventory.includes('Temporal Core (Dino)') &&
                            state.inventory.includes('Temporal Core (Past)') &&
                            state.inventory.includes('Temporal Core (Future)');
        const knowsMotive = state.journal.some(j => j.includes('Aris Thorne') && j.includes('daughter'));

        if ((state.gameState === 'core.sphere' || state.gameState === 'core.start') && hasAllCores && knowsMotive) {
            navigateToState('core.rift_1');
        } else {
            state.lastResponse = "The cores remain inert. You lack either the components or the understanding of your adversary.";
        }
    }
};

function processInput() {
    const input = userInput.value.trim().toLowerCase();
    if (!input) return;

    addToChronicle(`<span class="log-action">> ${input}</span>`);

    let handled = false;
    if (globalCommands[input]) {
        globalCommands[input]();
        handled = true;
    } else {
        handled = handleDialogue(input) || handleOptions(input);
    }

    if (!handled) {
        const error = document.createElement('p');
        error.className = 'error-message';
        error.textContent = 'SYSTEM ERROR: Unknown command.';
        storyDisplay.appendChild(error);
    } else {
        userInput.value = '';
        if (window.state.lastResponse) {
            addToChronicle(window.state.lastResponse);
        }
        updateUI();
        window.state.lastResponse = null;
    }
}

function handleDialogue(input) {
    const active = window.state.currentDialogue || (getCurrentState() && getCurrentState().dialogue);
    if (!active) return false;

    const source = window.state.currentDialogue || active;
    let choice = null;

    if (source.options) {
        const key = Object.keys(source.options).find(k => k.toLowerCase() === input);
        if (key) choice = source.options[key];
    } else {
        const key = Object.keys(source).find(k => k.toLowerCase() === input);
        if (key) choice = source[key];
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
        return true;
    }
    return false;
}

function handleOptions(input) {
    const state = getCurrentState();
    if (!state || !state.options) return false;

    const key = Object.keys(state.options).find(k => k.toLowerCase() === input);
    if (key) {
        let next = state.options[key];
        if (typeof next === 'function') next = next();

        if (next === 'start' || next === 'core.start') {
            location.reload();
        } else {
            navigateToState(next);
        }
        return true;
    }
    return false;
}

function renderStory() {
    storyDisplay.innerHTML = '';
    const state = getCurrentState();
    if (!state) return;

    if (window.state.lastResponse) {
        const res = document.createElement('p');
        res.className = 'dialogue-response';
        res.style.color = 'var(--accent-color)';
        res.style.fontWeight = 'bold';
        res.textContent = window.state.lastResponse;
        storyDisplay.appendChild(res);
    }

    const p = document.createElement('p');
    let opts;

    if (window.state.currentDialogue) {
        p.textContent = window.state.currentDialogue.text;
        opts = window.state.currentDialogue.options;
    } else {
        p.textContent = state.text;
        opts = state.options;
    }
    storyDisplay.appendChild(p);

    if (opts) {
        const ul = document.createElement('ul');
        for (const opt in opts) {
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
            ul.appendChild(li);
        }
        storyDisplay.appendChild(ul);
    }
}

function getCurrentState() {
    const [p, s] = window.state.gameState.split('.');
    return gameData[p][s];
}

function checkGameStatus() {
    if (window.state.gameState.includes('ending')) return;

    if (window.state.paradoxScore >= 100) navigateToState('core.paradox_ending');
    else if (window.state.suspicion >= 100) navigateToState('future.antagonist_encounter');
}

submitButton.onclick = processInput;
userInput.onkeydown = (e) => { if (e.key === 'Enter') processInput(); };

// Start
navigateToState('core.start');
addToChronicle("Chronos Interface Online. Searching for temporal anomalies...");
