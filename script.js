const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const memoryDisplay = document.getElementById('memory');
const journalDisplay = document.getElementById('journal-display');

// Centralized state
window.state = {
    gameState: 'core.start',
    inventory: [],
    paradoxScore: 0,
    suspicion: 0,
    memory: [],
    journal: [],
    lastResponse: null,
    currentDialogue: null,
    syncLevel: 0,
    noiseLevel: 0,
    chronicle: []
};

// Define global getters/setters for backward compatibility with gameData.js functions
['inventory', 'journal', 'memory', 'paradoxScore', 'suspicion', 'lastResponse'].forEach(prop => {
    Object.defineProperty(window, prop, {
        get: () => window.state[prop],
        set: (val) => { window.state[prop] = val; }
    });
});

function navigateToState(statePath) {
    const oldState = window.state.gameState;
    const [period, stateKey] = statePath.split('.');

    if (gameData[period] && gameData[period][stateKey]) {
        // Redirection logic for era-to-era travel
        const oldPeriod = oldState ? oldState.split('.')[0] : null;
        if (oldPeriod && period !== 'core' && oldPeriod !== 'core' && period !== oldPeriod && statePath !== 'core.vortex' && window.state.gameState !== 'core.vortex') {
            window.state.gameState = 'core.vortex';
            window.state.paradoxScore += 10;
            updateUI();
            return;
        }

        window.state.gameState = statePath;
        window.state.currentDialogue = null;

        // Restart logic
        if (statePath === 'core.start' && oldState && oldState !== 'core.start' && oldState !== null) {
            location.reload();
            return;
        }

        // Noise level management
        if (statePath === 'dino.tall_grass' && oldState !== 'dino.tall_grass_move' && oldState !== 'dino.predator_nearby') {
            window.state.noiseLevel = 0;
        }

        // Apply theme
        const gameContainer = document.getElementById('game-container');
        if (gameContainer) {
            gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
            if (period === 'dino') gameContainer.classList.add('dino-theme');
            else if (period === 'past') gameContainer.classList.add('past-theme');
            else if (period === 'future') gameContainer.classList.add('future-theme');
        }

        const newState = gameData[period][stateKey];

        // Execute onEnter
        if (newState.onEnter) {
            newState.onEnter();
            // Guard against immediate navigation in onEnter
            if (window.state.gameState !== statePath) return;
        }

        // Handle dialogue start
        if (newState.dialogue && !newState.options) {
            window.state.currentDialogue = newState.dialogue.start;
        }

        // Difficulty scaling
        if (period === 'future' && stateKey !== 'intro' && !stateKey.includes('fail') && !stateKey.includes('ending')) {
            window.state.suspicion = Math.min(100, window.state.suspicion + 2);
        }

        // Narrative events
        if (!stateKey.includes('ending') && !stateKey.includes('fail') && statePath !== 'core.start') {
            moveAntagonist();
            triggerParadoxEvent();
        }

        updateUI();
    } else {
        console.error(`State not found: ${statePath}`);
    }
}

function moveAntagonist() {
    if (window.state.suspicion > 40 && Math.random() > 0.7) {
        const msg = "You feel a cold shiver. A hooded figure was spotted watching you from the shadows.";
        window.state.lastResponse = (window.state.lastResponse ? window.state.lastResponse + " " : "") + msg;
        window.state.suspicion += 5;
    }
}

function triggerParadoxEvent() {
    if (window.state.paradoxScore > 50 && Math.random() > 0.8) {
        const msg = "The air ripples. For a moment, you see two versions of yourself before they merge back into one.";
        window.state.lastResponse = (window.state.lastResponse ? window.state.lastResponse + " " : "") + msg;
        window.state.paradoxScore += 2;
    }
}

function updateUI() {
    checkGameStatus();
    renderStory();
    updateStats();
    updateAssets();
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

    if (window.state.lastResponse) {
        const p = document.createElement('p');
        p.className = 'dialogue-response';
        p.textContent = window.state.lastResponse;
        story.appendChild(p);
        addToChronicle(window.state.lastResponse);
        window.state.lastResponse = null;
    }

    const [period, stateKey] = window.state.gameState.split('.');
    const currentState = gameData[period][stateKey];

    const p = document.createElement('p');
    let options;

    if (window.state.currentDialogue) {
        p.textContent = window.state.currentDialogue.text;
        options = window.state.currentDialogue.options;
        if (!options && window.state.currentDialogue.nextState) {
            options = { 'continue': window.state.currentDialogue.nextState };
        }
    } else {
        p.textContent = currentState.text;
        options = currentState.options;
    }
    story.appendChild(p);

    const optionsSource = options || (window.state.currentDialogue ? null : currentState.dialogue);
    if (optionsSource) {
        const optionsList = document.createElement('ul');
        for (const option in optionsSource) {
            const listItem = document.createElement('li');
            const link = document.createElement('a');
            link.href = '#';
            link.textContent = option;
            link.addEventListener('click', (e) => {
                e.preventDefault();
                userInput.value = option;
                processInput();
            });
            listItem.appendChild(link);
            optionsList.appendChild(listItem);
        }
        story.appendChild(optionsList);
    }
}

function updateStats() {
    paradoxScoreDisplay.textContent = `Paradox Score: ${window.state.paradoxScore}`;
    suspicionDisplay.textContent = `Suspicion: ${window.state.suspicion}%`;

    let extraStats = document.getElementById('stats-extra');
    if (!extraStats) {
        extraStats = document.createElement('div');
        extraStats.id = 'stats-extra';
        const statsPanel = document.getElementById('stats-panel');
        if (statsPanel) {
            statsPanel.appendChild(extraStats);
        } else {
            document.getElementById('game-container').insertBefore(extraStats, userInput.parentElement);
        }
    }

    extraStats.innerHTML = '';
    if (window.state.gameState.startsWith('dino')) {
        extraStats.textContent = `Noise: ${window.state.noiseLevel}`;
    } else if (window.state.gameState === 'core.vortex') {
        extraStats.textContent = `Sync: ${window.state.syncLevel}%`;
    }

    const container = document.getElementById('game-container');
    if (container) {
        if (window.state.paradoxScore >= 50) container.classList.add('paradox-glitch');
        else container.classList.remove('paradox-glitch');
    }
}

function updateAssets() {
    const invDisplay = document.getElementById('inventory-list');
    if (invDisplay) {
        invDisplay.innerHTML = '';
        window.state.inventory.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            invDisplay.appendChild(li);
        });
    }

    const jrDisplay = document.getElementById('journal-list');
    if (jrDisplay) {
        jrDisplay.innerHTML = '';
        window.state.journal.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            jrDisplay.appendChild(li);
        });
    }

    updateChronicleUI();
}

function updateChronicleUI() {
    const chroniclePanel = document.getElementById('chronicle-log');
    if (chroniclePanel) {
        chroniclePanel.innerHTML = '<h3>Chronicle Log</h3>';
        const list = document.createElement('ul');
        window.state.chronicle.slice(-10).forEach(entry => {
            const li = document.createElement('li');
            li.textContent = entry;
            list.appendChild(li);
        });
        chroniclePanel.appendChild(list);
    }
}

function addToChronicle(text) {
    if (text && !window.state.chronicle.includes(text)) {
        window.state.chronicle.push(text);
    }
}

const globalCommands = {
    'help': () => { window.state.lastResponse = "Available commands: help, use temporal dust, sync, listen, use key."; },
    'use temporal dust': () => {
        if (window.state.inventory.includes('temporal dust')) {
            window.state.paradoxScore = Math.max(0, window.state.paradoxScore - 30);
            window.state.inventory = window.state.inventory.filter(i => i !== 'temporal dust');
            window.state.lastResponse = "The shimmering dust settles, stabilizing your presence.";
        }
    },
    'sync': () => {
        if (window.state.gameState === 'core.vortex') {
            window.state.syncLevel = Math.min(100, window.state.syncLevel + 20);
            window.state.lastResponse = `Syncing... ${window.state.syncLevel}%`;
            if (window.state.syncLevel >= 100) {
                window.state.lastResponse = "Sync complete. Reality stabilizes.";
                navigateToState('core.sphere');
            }
        }
    },
    'listen': () => {
        if (window.state.gameState.startsWith('dino')) {
            window.state.lastResponse = window.state.noiseLevel > 5 ? "You hear something large moving closer." : "The sounds of the jungle are distant.";
        }
    },
    'use key': () => {
        const hasAllCores = ['Temporal Core (Dino)', 'Temporal Core (Past)', 'Temporal Core (Future)'].every(c => window.state.inventory.includes(c));

        if (window.state.gameState === 'core.sphere' && hasAllCores) {
            navigateToState('core.rift_1');
        } else if (window.state.inventory.includes('Stabilizing Agent') && window.state.inventory.includes("Elara's Locket")) {
            navigateToState('core.master_of_time_ending');
        }
    }
};

function processInput() {
    const input = userInput.value.toLowerCase().trim();
    userInput.value = '';
    if (!input) return;

    let handled = globalCommands[input] ? (globalCommands[input](), true) : false;
    if (!handled) handled = processChoice(input);

    if (!handled) {
        const err = document.createElement('p');
        err.style.color = 'red';
        err.textContent = "Invalid command.";
        story.appendChild(err);
        setTimeout(() => err.remove(), 2000);
    } else {
        updateUI();
    }
}

function processChoice(input) {
    const [period, stateKey] = window.state.gameState.split('.');
    const currentState = gameData[period][stateKey];

    // Handle Dialogue
    if (window.state.currentDialogue) {
        const options = window.state.currentDialogue.options || (window.state.currentDialogue.nextState ? { 'continue': window.state.currentDialogue.nextState } : null);
        if (options) {
            const key = Object.keys(options).find(k => k.toLowerCase() === input);
            if (key) {
                const choice = options[key];
                handleChoiceEffect(choice);
                return true;
            }
        }
    }

    // Handle Puzzle in state
    if (currentState.puzzle) {
        if (input === currentState.puzzle.answer.toLowerCase()) {
            window.state.lastResponse = currentState.puzzle.successResponse;
            if (currentState.puzzle.onSuccess) currentState.puzzle.onSuccess();
            navigateToState(currentState.puzzle.nextState);
            return true;
        }
    }

    // Handle Options in state
    if (currentState.options) {
        const key = Object.keys(currentState.options).find(k => k.toLowerCase() === input);
        if (key) {
            const choice = currentState.options[key];
            handleChoiceEffect(choice);
            return true;
        }
    }

    return false;
}

function handleChoiceEffect(choice) {
    if (typeof choice === 'string') {
        if (choice.includes('.')) navigateToState(choice);
        else if (window.state.currentDialogue && gameData[window.state.gameState.split('.')[0]][window.state.gameState.split('.')[1]].dialogue[choice]) {
            window.state.currentDialogue = gameData[window.state.gameState.split('.')[0]][window.state.gameState.split('.')[1]].dialogue[choice];
        }
    } else if (typeof choice === 'function') {
        const next = choice();
        if (next) navigateToState(next);
    } else if (typeof choice === 'object') {
        if (choice.response) window.state.lastResponse = choice.response;
        if (choice.onChoose) choice.onChoose();
        if (choice.nextState) {
            if (choice.nextState.includes('.')) navigateToState(choice.nextState);
            else {
                const [p, s] = window.state.gameState.split('.');
                window.state.currentDialogue = gameData[p][s].dialogue[choice.nextState];
            }
        }
    }
}

submitButton.addEventListener('click', processInput);
userInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') processInput(); });

navigateToState('core.start');
