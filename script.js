// Select DOM elements
const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const memoryDisplay = document.getElementById('memory');
const journalDisplay = document.getElementById('journal-display');
const inventoryDisplay = document.getElementById('inventory-display');
const chronicleLog = document.getElementById('chronicle-log');
const statsExtra = document.getElementById('stats-extra');

// Global State
window.state = {
    gameState: 'core.start',
    inventory: [],
    paradoxScore: 0,
    suspicion: 0,
    memory: [],
    journal: [],
    lastResponse: null,
    currentDialogue: null,
    noiseLevel: 0,
    syncLevel: 0,
    pendingDestination: null
};

// Define legacy global accessors for gameData.js compatibility
Object.defineProperty(window, 'inventory', {
    get() { return window.state.inventory; },
    set(val) { window.state.inventory = val; }
});
Object.defineProperty(window, 'journal', {
    get() { return window.state.journal; },
    set(val) { window.state.journal = val; }
});
Object.defineProperty(window, 'memory', {
    get() { return window.state.memory; },
    set(val) { window.state.memory = val; }
});
Object.defineProperty(window, 'paradoxScore', {
    get() { return window.state.paradoxScore; },
    set(val) { window.state.paradoxScore = val; }
});
Object.defineProperty(window, 'suspicion', {
    get() { return window.state.suspicion; },
    set(val) { window.state.suspicion = val; }
});
Object.defineProperty(window, 'gameState', {
    get() { return window.state.gameState; },
    set(val) { window.state.gameState = val; }
});
Object.defineProperty(window, 'lastResponse', {
    get() { return window.state.lastResponse; },
    set(val) { window.state.lastResponse = val; }
});

function navigateToState(statePath) {
    const oldState = window.state.gameState;
    const [period, state] = statePath.split('.');

    if (gameData[period] && gameData[period][state]) {
        // Redirection logic for inter-era travel
        const currentPeriod = oldState.split('.')[0];
        if (period !== 'core' && currentPeriod !== 'core' && period !== currentPeriod && statePath !== 'core.vortex' && window.state.gameState !== 'core.vortex') {
            window.state.pendingDestination = statePath;
            navigateToState('core.vortex');
            return;
        }

        window.state.gameState = statePath;
        window.state.currentDialogue = null;
        window.state.lastResponse = null;

        // Reset noise when entering tall grass from outside
        if (statePath === 'dino.tall_grass' && oldState !== 'dino.tall_grass_move' && oldState !== 'dino.predator_nearby') {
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
            if (window.state.gameState !== statePath) return; // Exit if onEnter redirected
        }

        if (newState.dialogue && !newState.options) {
            window.state.currentDialogue = newState.dialogue.start;
        }

        // Trigger world events
        if (!statePath.includes('ending') && !statePath.includes('fail') && statePath !== 'core.start') {
            moveAntagonist();
            triggerParadoxEvent();
            if (period === 'future' && state !== 'intro') {
                window.state.suspicion = Math.min(100, window.state.suspicion + 2);
            }
            if (statePath === 'core.vortex') {
                window.state.paradoxScore += 10;
            }
        }

        // Handle reloads for restart states
        if (oldState && oldState !== 'core.start' && (statePath === 'core.start')) {
            location.reload();
            return;
        }

        updateUI();
    } else {
        console.error(`State not found: ${statePath}`);
    }
}

function moveAntagonist() {
    // Hidden mechanic: suspicion grows if you stay in one era too long or make noise
    if (Math.random() > 0.8) {
        window.state.suspicion = Math.min(100, window.state.suspicion + 5);
        const msgs = [
            "You feel a cold shiver. Someone is watching you from the shadows.",
            "A temporal rift briefly flickers nearby. The antagonist is closing in.",
            "The air feels heavy with the scent of ozone. Another traveler is near."
        ];
        const msg = msgs[Math.floor(Math.random() * msgs.length)];
        window.state.lastResponse = (window.state.lastResponse ? window.state.lastResponse + " " : "") + msg;
    }
}

function triggerParadoxEvent() {
    if (window.state.paradoxScore > 30 && Math.random() < (window.state.paradoxScore / 200)) {
        const events = [
            "Your hands momentarily become translucent.",
            "The colors of the world around you shift violently for a split second.",
            "You hear an echo of a conversation you haven't had yet.",
            "A nearby object flickers in and out of existence."
        ];
        const event = events[Math.floor(Math.random() * events.length)];
        window.state.lastResponse = (window.state.lastResponse ? window.state.lastResponse + " " : "") + " [PARADOX EVENT] " + event;
        window.state.paradoxScore += 2;
    }
}

function updateUI() {
    checkGameStatus();
    renderStory();
    updateInventory();
    updateJournal();
    updateMemory();
    updateStats();
}

function checkGameStatus() {
    if (window.state.gameState.includes('ending') || window.state.gameState.includes('encounter')) return;

    if (window.state.paradoxScore >= 100) {
        navigateToState('core.paradox_ending');
    } else if (window.state.suspicion >= 100) {
        navigateToState('future.antagonist_encounter');
    }
}

function updateStats() {
    paradoxScoreDisplay.textContent = window.state.paradoxScore;
    suspicionDisplay.textContent = `${window.state.suspicion}%`;

    const gameContainer = document.getElementById('game-container');
    if (window.state.paradoxScore >= 50) {
        gameContainer.classList.add('paradox-glitch');
    } else {
        gameContainer.classList.remove('paradox-glitch');
    }

    // Extra stats
    statsExtra.innerHTML = '';
    const [period, state] = window.state.gameState.split('.');
    if (period === 'dino' && state.includes('tall_grass')) {
        statsExtra.textContent = `Noise Level: ${window.state.noiseLevel}/3`;
    } else if (state === 'vortex') {
        statsExtra.textContent = `Temporal Sync: ${window.state.syncLevel}%`;
    }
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
    if (window.state.journal.length === 0) {
        journalDisplay.textContent = 'No entries';
        return;
    }
    const ul = document.createElement('ul');
    window.state.journal.forEach(entry => {
        const li = document.createElement('li');
        li.textContent = entry;
        ul.appendChild(li);
    });
    journalDisplay.appendChild(ul);
}

function updateMemory() {
    memoryDisplay.innerHTML = '';
    if (window.state.memory.length === 0) {
        memoryDisplay.textContent = 'None';
        return;
    }
    const ul = document.createElement('ul');
    window.state.memory.forEach(m => {
        const li = document.createElement('li');
        li.textContent = m;
        ul.appendChild(li);
    });
    memoryDisplay.appendChild(ul);
}

function addToChronicle(text) {
    const entry = document.createElement('div');
    entry.className = 'chronicle-entry';
    entry.textContent = `> ${text}`;
    chronicleLog.prepend(entry);
}

const commands = {
    'use temporal dust': () => {
        if (window.state.inventory.includes('temporal dust')) {
            window.state.paradoxScore = Math.max(0, window.state.paradoxScore - 30);
            window.state.inventory = window.state.inventory.filter(item => item !== 'temporal dust');
            window.state.lastResponse = "You sprinkle the shimmering dust. The air stabilizes.";
        }
    },
    'sync': () => {
        if (window.state.gameState === 'core.vortex') {
            window.state.syncLevel += 25;
            window.state.lastResponse = "You focus on the destination, aligning your temporal signature.";
            if (window.state.syncLevel >= 100) {
                const dest = window.state.pendingDestination || 'core.sphere';
                window.state.pendingDestination = null;
                navigateToState(dest);
            } else {
                updateUI();
            }
        }
    },
    'activate cores': () => {
        const hasDino = window.state.inventory.includes('Temporal Core (Dino)');
        const hasPast = window.state.inventory.includes('Temporal Core (Past)');
        const hasFuture = window.state.inventory.includes('Temporal Core (Future)');

        if (hasDino && hasPast && hasFuture && window.state.gameState === 'core.sphere') {
            navigateToState('core.rift_1');
        } else {
            window.state.lastResponse = "The cores remain inert. You need all three to trigger the rift.";
            updateUI();
        }
    }
};

function processInput() {
    const input = userInput.value.toLowerCase().trim();
    if (!input) return;

    window.state.lastResponse = null;
    const currentState = gameData[window.state.gameState.split('.')[0]][window.state.gameState.split('.')[1]];

    let handled = false;

    // 1. Check global commands
    if (commands[input]) {
        commands[input]();
        handled = true;
    }

    // 2. Check dialogue / puzzles
    if (!handled) {
        handled = handleDialogue(input);
    }

    // 3. Check state options
    if (!handled && currentState.options) {
        const optionKey = Object.keys(currentState.options).find(k => k.toLowerCase() === input);
        if (optionKey) {
            let choice = currentState.options[optionKey];
            console.log(`Processing choice: ${optionKey} -> ${choice}`);
            if (typeof choice === 'function') {
                choice = choice();
                console.log(`Choice function returned: ${choice}`);
            }

            if (choice === 'core.start') {
                location.reload();
            } else {
                navigateToState(choice);
            }
            handled = true;
        }
    }

    if (handled) {
        addToChronicle(input);
        userInput.value = '';
    } else {
        const error = document.createElement('p');
        error.style.color = 'var(--danger-color)';
        error.textContent = "Invalid command.";
        story.appendChild(error);
        setTimeout(() => error.remove(), 2000);
    }
}

function handleDialogue(input) {
    const active = window.state.currentDialogue || (gameData[window.state.gameState.split('.')[0]][window.state.gameState.split('.')[1]].puzzle);
    if (!active) return false;

    // If it's a specific puzzle object
    if (active.answer && active.answer.toLowerCase() === input) {
        window.state.lastResponse = active.successResponse;
        navigateToState(active.nextState);
        return true;
    }

    // Standard dialogue options
    const options = active.options || active;
    const choiceKey = Object.keys(options).find(k => k.toLowerCase() === input);

    if (choiceKey) {
        let choice = options[choiceKey];
        if (typeof choice === 'string') {
            if (choice.includes('.')) {
                navigateToState(choice);
            } else {
                window.state.currentDialogue = gameData[window.state.gameState.split('.')[0]][window.state.gameState.split('.')[1]].dialogue[choice];
                updateUI();
            }
        } else {
            // Complex choice object
            window.state.lastResponse = choice.response || choice.text;
            if (choice.onChoose) choice.onChoose();
            if (choice.nextState) {
                if (choice.nextState.includes('.')) navigateToState(choice.nextState);
                else {
                    window.state.currentDialogue = gameData[window.state.gameState.split('.')[0]][window.state.gameState.split('.')[1]].dialogue[choice.nextState];
                    updateUI();
                }
            } else if (choice.options) {
                window.state.currentDialogue = choice;
                updateUI();
            } else {
                window.state.currentDialogue = null;
                updateUI();
            }
        }
        return true;
    }

    // Special 'continue' for dialogue nodes without options
    if (input === 'continue' && active.nextState) {
        if (active.nextState.includes('.')) navigateToState(active.nextState);
        else {
            window.state.currentDialogue = gameData[window.state.gameState.split('.')[0]][window.state.gameState.split('.')[1]].dialogue[active.nextState];
            updateUI();
        }
        return true;
    }

    return false;
}

function renderStory() {
    story.innerHTML = '';

    if (window.state.lastResponse) {
        const resp = document.createElement('p');
        resp.className = 'dialogue-response';
        resp.textContent = window.state.lastResponse;
        story.appendChild(resp);
    }

    const [period, stateName] = window.state.gameState.split('.');
    const state = gameData[period][stateName];

    const textNode = document.createElement('p');
    if (window.state.currentDialogue) {
        textNode.textContent = window.state.currentDialogue.text;
    } else {
        textNode.textContent = state.text;
    }
    story.appendChild(textNode);

    // Render Options
    const optionsSource = window.state.currentDialogue ? (window.state.currentDialogue.options || (window.state.currentDialogue.nextState ? {'continue': 'continue'} : null)) : state.options;

    if (optionsSource) {
        const ul = document.createElement('ul');
        for (const key in optionsSource) {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = "#";
            a.textContent = key;
            a.onclick = (e) => {
                e.preventDefault();
                userInput.value = key;
                processInput();
            };
            li.appendChild(a);
            ul.appendChild(li);
        }
        story.appendChild(ul);
    }
}

submitButton.onclick = processInput;
userInput.onkeydown = (e) => { if (e.key === 'Enter') processInput(); };

// Start the game
navigateToState('core.start');
