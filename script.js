const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');

// Centralized state
window.state = {
    gameState: 'core.start',
    inventory: [],
    journal: [],
    memory: [],
    paradoxScore: 0,
    suspicion: 0,
    noiseLevel: 0,
    reputation: 0,
    syncLevel: 0,
    prevState: null,
    pendingDestination: null,
    lastResponse: null,
    currentDialogue: null
};

// Expose state properties to window for gameData compatibility
const stateProxies = ['gameState', 'inventory', 'journal', 'memory', 'paradoxScore', 'suspicion', 'noiseLevel', 'reputation', 'syncLevel'];
stateProxies.forEach(prop => {
    Object.defineProperty(window, prop, {
        get: () => window.state[prop],
        set: (val) => { window.state[prop] = val; },
        configurable: true
    });
});

function navigateToState(statePath) {
    const [period, state] = statePath.split('.');
    if (gameData[period] && gameData[period][state]) {
        window.state.prevState = window.state.gameState;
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

        const newState = gameData[period][state];

        // Stealth logic for Dino era
        if (period === 'dino' && state === 'tall_grass' && !window.state.prevState.startsWith('dino.tall_grass')) {
            window.state.noiseLevel = 0;
        }
        if (statePath === 'dino.tall_grass_move') {
            window.state.noiseLevel++;
            if (window.state.noiseLevel > 3) {
                navigateToState('dino.tall_grass_fail');
                return;
            }
        }

        if (newState.onEnter) {
            newState.onEnter();
        }

        if (newState.dialogue && !newState.options) {
            window.state.currentDialogue = newState.dialogue.start;
        }

        // Suspicion increments in future era
        if (period === 'future' && state !== 'intro' && !state.includes('fail') && !state.includes('ending')) {
            window.state.suspicion = Math.min(100, window.state.suspicion + 2);
        }

        updateUI();
    } else {
        console.error(`State not found: ${statePath}`);
    }
}

function getCurrentState() {
    const [period, state] = window.state.gameState.split('.');
    if (gameData[period] && gameData[period][state]) {
        return gameData[period][state];
    }
    return null;
}

function updateUI() {
    updateParadoxScore();
    updateSuspicion();
    updateInventory();
    updateJournal();
    updateExtraStats();
    updateStory();
}

function updateParadoxScore() {
    if (paradoxScoreDisplay) {
        paradoxScoreDisplay.textContent = `Paradox: ${window.state.paradoxScore}`;
    }
    const gameContainer = document.getElementById('game-container');
    if (gameContainer) {
        if (window.state.paradoxScore >= 50) {
            gameContainer.classList.add('paradox-glitch');
        } else {
            gameContainer.classList.remove('paradox-glitch');
        }
    }
    checkGameStatus();
}

function updateSuspicion() {
    if (suspicionDisplay) {
        suspicionDisplay.textContent = `Suspicion: ${window.state.suspicion}%`;
    }
    checkGameStatus();
}

function checkGameStatus() {
    if (window.state.gameState.includes('ending') || window.state.gameState.includes('encounter')) return;

    if (window.state.paradoxScore >= 100) {
        navigateToState('core.paradox_ending');
    } else if (window.state.suspicion >= 100) {
        navigateToState('future.antagonist_encounter');
    }
}

function updateInventory() {
    const invDisplay = document.getElementById('inventory-display');
    if (!invDisplay) return;
    invDisplay.innerHTML = '<h3>Inventory</h3>';
    if (window.state.inventory.length === 0) {
        invDisplay.innerHTML += '<p>Empty</p>';
    } else {
        const list = document.createElement('ul');
        window.state.inventory.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            list.appendChild(li);
        });
        invDisplay.appendChild(list);
    }
}

function updateJournal() {
    const jourDisplay = document.getElementById('journal-display');
    if (!jourDisplay) return;
    jourDisplay.innerHTML = '<h3>Journal</h3>';
    if (window.state.journal.length === 0) {
        jourDisplay.innerHTML += '<p>No entries</p>';
    } else {
        const list = document.createElement('ul');
        window.state.journal.forEach(entry => {
            const li = document.createElement('li');
            li.textContent = entry;
            list.appendChild(li);
        });
        jourDisplay.appendChild(list);
    }
}

function updateExtraStats() {
    const extraDisplay = document.getElementById('stats-extra');
    if (!extraDisplay) return;

    let html = '';
    const [period] = window.state.gameState.split('.');

    if (period === 'dino') {
        html = `<p>Noise Level: ${window.state.noiseLevel}/3</p>`;
    } else if (period === 'past') {
        html = `<p>Reputation: ${window.state.reputation}</p>`;
    } else if (window.state.gameState === 'core.vortex') {
        html = `<p>Sync Level: ${window.state.syncLevel}%</p>`;
    }
    extraDisplay.innerHTML = html;
}

const commands = {
    'look': () => {
        const state = getCurrentState();
        window.state.lastResponse = state.text;
    },
    'help': () => {
        window.state.lastResponse = "Available global commands: LOOK, LISTEN, SYNC, HELP. Type options exactly as they appear in the list.";
    },
    'listen': () => {
        const [period] = window.state.gameState.split('.');
        if (period === 'dino') {
            window.state.lastResponse = "You hear the distant roar of a prehistoric beast and the rustle of leaves.";
        } else if (period === 'past') {
            window.state.lastResponse = "You hear the chime of cathedral bells and the clatter of horse hooves.";
        } else if (period === 'future') {
            window.state.lastResponse = "You hear the hum of neon lights and the distant whir of flying vehicles.";
        } else {
            window.state.lastResponse = "You hear the steady hum of temporal energy.";
        }
    },
    'sync': () => {
        if (window.state.gameState === 'core.vortex') {
            window.state.syncLevel += 20;
            if (window.state.syncLevel >= 100) {
                window.state.lastResponse = "Temporal synchronization complete. Arriving at destination...";
                navigateToState(window.state.pendingDestination);
            } else {
                window.state.lastResponse = `Synchronizing... ${window.state.syncLevel}%`;
            }
        } else {
            window.state.lastResponse = "No temporal vortex detected. Synchronization unnecessary.";
        }
    }
};

function handleCommand(input) {
    if (commands[input]) {
        commands[input]();
        return true;
    }
    return false;
}

function handleOption(input) {
    const currentState = getCurrentState();
    if (!currentState) return false;

    const options = currentState.options;
    if (options) {
        const optionKey = Object.keys(options).find(key => key.toLowerCase() === input);
        if (optionKey) {
            const choice = options[optionKey];
            let nextState = choice;
            if (typeof nextState === 'function') {
                nextState = nextState();
            }

            // Era-to-era travel triggers vortex
            const [currentPeriod] = window.state.gameState.split('.');
            const [nextPeriod] = nextState.split('.');

            if (currentPeriod !== 'core' && nextPeriod !== 'core' && currentPeriod !== nextPeriod) {
                window.state.pendingDestination = nextState;
                window.state.syncLevel = 0;
                navigateToState('core.vortex');
            } else {
                navigateToState(nextState);
            }
            return true;
        }
    }
    return false;
}

function handleDialogue(input) {
    const currentState = getCurrentState();
    if (!currentState || !window.state.currentDialogue) return false;

    const dialogue = window.state.currentDialogue;
    const options = dialogue.options || dialogue; // Support both structures

    const optionKey = Object.keys(options).find(key => key.toLowerCase() === input);
    if (optionKey) {
        const choice = options[optionKey];

        if (typeof choice === 'string') {
            if (choice.includes('.')) {
                navigateToState(choice);
            } else {
                window.state.currentDialogue = currentState.dialogue[choice];
            }
        } else {
            window.state.lastResponse = choice.response || choice.text;
            if (choice.onChoose) choice.onChoose();

            if (choice.nextState) {
                if (choice.nextState.includes('.')) {
                    navigateToState(choice.nextState);
                } else {
                    window.state.currentDialogue = currentState.dialogue[choice.nextState];
                }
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

function processInput() {
    const input = userInput.value.toLowerCase().trim();
    if (!input) return;

    // Capture response for chronicle BEFORE it potentially gets nulled by updateStory
    let responseBefore = null;

    let handled = handleCommand(input);
    if (!handled) handled = handleDialogue(input);
    if (!handled) handled = handleOption(input);

    if (!handled) {
        window.state.lastResponse = "I don't understand that command.";
    }

    responseBefore = window.state.lastResponse;

    addToChronicle(input, responseBefore);

    userInput.value = '';
    updateUI();
}

function addToChronicle(command, response) {
    const log = document.getElementById('chronicle-log');
    if (!log) return;

    const entry = document.createElement('div');
    entry.className = 'chronicle-entry';

    const cmdSpan = document.createElement('span');
    cmdSpan.className = 'cmd';
    cmdSpan.textContent = `> ${command}`;

    const br = document.createElement('br');

    const respSpan = document.createElement('span');
    respSpan.className = 'resp';
    respSpan.textContent = response || '';

    entry.appendChild(cmdSpan);
    entry.appendChild(br);
    entry.appendChild(respSpan);
    log.prepend(entry);
}

function updateStory() {
    story.innerHTML = '';

    if (window.state.lastResponse) {
        const p = document.createElement('p');
        p.classList.add('dialogue-response');
        p.textContent = window.state.lastResponse;
        story.appendChild(p);
        window.state.lastResponse = null;
    }

    const currentState = getCurrentState();
    if (currentState) {
        const p = document.createElement('p');
        let options;

        if (window.state.currentDialogue) {
            p.textContent = window.state.currentDialogue.text;
            options = window.state.currentDialogue.options;
        } else {
            p.textContent = currentState.text;
            options = currentState.options;
        }

        story.appendChild(p);

        if (options) {
            const optionsList = document.createElement('ul');
            for (const option in options) {
                const listItem = document.createElement('li');
                const link = document.createElement('a');
                link.href = '#';
                link.textContent = option;
                link.setAttribute('data-option', option);
                link.addEventListener('click', (event) => {
                    event.preventDefault();
                    userInput.value = option;
                    processInput();
                });
                listItem.appendChild(link);
                optionsList.appendChild(listItem);
            }
            story.appendChild(optionsList);
        }
    }
}

submitButton.addEventListener('click', processInput);
userInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
        processInput();
    }
});

// Start the game
navigateToState('core.start');
