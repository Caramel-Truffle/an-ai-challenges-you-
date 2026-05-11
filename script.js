// Initial state and global variable synchronization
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
    noiseLevel: 0,
    pendingDestination: null,
    chronicle: []
};

// Map global variables to window.state for compatibility with gameData.js
['inventory', 'journal', 'memory', 'paradoxScore', 'suspicion', 'lastResponse'].forEach(key => {
    Object.defineProperty(window, key, {
        get: () => window.state[key],
        set: (val) => { window.state[key] = val; },
        configurable: true
    });
});

const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const inventoryDisplay = document.getElementById('inventory-list');
const journalDisplay = document.getElementById('journal-display');
const statsExtra = document.getElementById('stats-extra');
const chronicleLog = document.getElementById('chronicle-log');
const gameContainer = document.getElementById('game-container');

function updateUI() {
    // 1. Check Game Status (Suspicion/Paradox)
    checkGameStatus();

    // 2. Clear lastResponse if it's a new turn (handled in processChoice)

    // 3. Update Stats
    paradoxScoreDisplay.textContent = `Paradox: ${window.state.paradoxScore}`;
    suspicionDisplay.textContent = `Suspicion: ${window.state.suspicion}%`;

    // Extra stats based on era
    statsExtra.innerHTML = '';
    if (window.state.gameState.startsWith('dino.tall_grass')) {
        const noiseDiv = document.createElement('div');
        noiseDiv.className = 'stat-item';
        noiseDiv.style.color = 'var(--dino-accent)';
        noiseDiv.textContent = `Noise: ${window.state.noiseLevel}/3`;
        statsExtra.appendChild(noiseDiv);
    } else if (window.state.gameState === 'core.vortex') {
        const syncDiv = document.createElement('div');
        syncDiv.className = 'stat-item';
        syncDiv.style.color = 'var(--accent-color)';
        syncDiv.textContent = `Sync: ${window.state.syncLevel}%`;
        statsExtra.appendChild(syncDiv);
    }

    // 4. Update Inventory
    inventoryDisplay.innerHTML = '';
    if (window.state.inventory.length === 0) {
        inventoryDisplay.textContent = 'None';
    } else {
        const ul = document.createElement('ul');
        window.state.inventory.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            ul.appendChild(li);
        });
        inventoryDisplay.appendChild(ul);
    }

    // 5. Update Journal
    journalDisplay.innerHTML = '';
    if (window.state.journal.length === 0) {
        journalDisplay.textContent = 'No entries.';
    } else {
        const ul = document.createElement('ul');
        window.state.journal.forEach(entry => {
            const li = document.createElement('li');
            li.textContent = entry;
            ul.appendChild(li);
        });
        journalDisplay.appendChild(ul);
    }

    // 6. Render Story
    renderStory();
}

function checkGameStatus() {
    if (window.state.paradoxScore >= 100 && window.state.gameState !== 'core.paradox_ending') {
        navigateToState('core.paradox_ending');
    } else if (window.state.suspicion >= 100 && !window.state.gameState.includes('fail') && !window.state.gameState.includes('ending')) {
        if (window.state.gameState.startsWith('future')) {
            navigateToState('future.antagonist_encounter');
        } else {
            navigateToState('core.antagonist_wins_ending');
        }
    }

    if (window.state.paradoxScore >= 50) {
        gameContainer.classList.add('paradox-glitch');
    } else {
        gameContainer.classList.remove('paradox-glitch');
    }
}

function renderStory() {
    story.innerHTML = '';

    // Last Response (Narrative Feedback)
    if (window.state.lastResponse) {
        const p = document.createElement('p');
        p.className = 'dialogue-response';
        p.textContent = window.state.lastResponse;
        story.appendChild(p);
    }

    const [period, stateKey] = window.state.gameState.split('.');
    const state = gameData[period][stateKey];

    if (state) {
        const storyPara = document.createElement('p');
        let options;

        if (window.state.currentDialogue) {
            storyPara.textContent = window.state.currentDialogue.text;
            options = window.state.currentDialogue.options;
            if (!options && window.state.currentDialogue.nextState) {
                options = { 'Continue': window.state.currentDialogue.nextState };
            }
        } else {
            storyPara.textContent = state.text;
            options = state.options;
        }

        story.appendChild(storyPara);

        // Render Options
        if (options) {
            const optionsList = document.createElement('ul');
            for (const [label, target] of Object.entries(options)) {
                const li = document.createElement('li');
                const a = document.createElement('a');
                a.href = '#';
                a.textContent = label;
                a.addEventListener('click', (e) => {
                    e.preventDefault();
                    processChoice(label);
                });
                li.appendChild(a);
                optionsList.appendChild(li);
            }
            story.appendChild(optionsList);
        }
    }
}

function navigateToState(statePath) {
    const oldState = window.state.gameState;
    const [period, stateKey] = statePath.split('.');

    // Redirection Logic (Vortex)
    if (period !== 'core' && !oldState.startsWith('core') && !oldState.startsWith(period) && statePath !== 'core.vortex' && window.state.gameState !== 'core.vortex') {
        window.state.pendingDestination = statePath;
        window.state.syncLevel = 0;
        window.state.paradoxScore += 10;
        navigateToState('core.vortex');
        return;
    }

    if (gameData[period] && gameData[period][stateKey]) {
        const newState = gameData[period][stateKey];

        // Reset Noise Level when entering tall grass
        if (statePath === 'dino.tall_grass' && oldState !== 'dino.tall_grass' && !oldState.startsWith('dino.tall_grass_move')) {
            window.state.noiseLevel = 0;
        }

        window.state.gameState = statePath;
        window.state.currentDialogue = null;

        // Apply theme
        gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
        if (period === 'dino') gameContainer.classList.add('dino-theme');
        else if (period === 'past') gameContainer.classList.add('past-theme');
        else if (period === 'future') gameContainer.classList.add('future-theme');

        // Restart logic
        if (statePath === 'core.start' && oldState && oldState !== 'core.start') {
            location.reload();
            return;
        }

        // Hooks
        if (newState.onEnter) newState.onEnter();

        // Move Antagonist and Paradox Events (except in terminal states)
        if (!statePath.includes('ending') && statePath !== 'core.start') {
            moveAntagonist();
            triggerParadoxEvent();
        }

        // Auto-dialogue
        if (newState.dialogue && !newState.options) {
            window.state.currentDialogue = newState.dialogue.start || newState.dialogue;
        }

        // Future suspicion
        if (period === 'future' && stateKey !== 'intro' && !stateKey.includes('fail')) {
            window.state.suspicion = Math.min(100, window.state.suspicion + 2);
        }

        addToChronicle(`Entered: ${statePath}`);
        updateUI();
    }
}

function moveAntagonist() {
    // Placeholder for narrative flavor
    const chance = Math.random();
    if (chance > 0.85) {
        const messages = [
            "You feel a cold shiver. Someone is watching you from the shadows of time.",
            "A ripple in the air suggests Dr. Thorne was here only moments ago.",
            "You hear a faint, metallic clicking that doesn't belong to this era."
        ];
        const msg = messages[Math.floor(Math.random() * messages.length)];
        window.state.lastResponse = (window.state.lastResponse ? window.state.lastResponse + " " : "") + msg;
    }
}

function triggerParadoxEvent() {
    if (window.state.paradoxScore > 30 && Math.random() > 0.9) {
        const events = [
            "Colors bleed from the surroundings for a split second.",
            "You see a ghostly version of yourself walk past and vanish.",
            "The ground beneath you briefly turns into liquid static."
        ];
        const msg = events[Math.floor(Math.random() * events.length)];
        window.state.lastResponse = (window.state.lastResponse ? window.state.lastResponse + " " : "") + msg;
        window.state.paradoxScore += 2;
    }
}

function addToChronicle(text) {
    window.state.chronicle.push(text);
    if (window.state.chronicle.length > 20) window.state.chronicle.shift();

    const entry = document.createElement('div');
    entry.className = 'chronicle-entry';
    entry.textContent = text;
    chronicleLog.prepend(entry);
}

function handleDialogue(input) {
    const dialogue = window.state.currentDialogue;
    if (!dialogue) return false;

    const options = dialogue.options || dialogue;
    const choiceKey = Object.keys(options).find(k => k.toLowerCase() === input.toLowerCase());

    if (choiceKey) {
        const choice = options[choiceKey];
        if (typeof choice === 'string') {
            if (choice.includes('.')) {
                navigateToState(choice);
            } else {
                const [period, stateKey] = window.state.gameState.split('.');
                window.state.currentDialogue = gameData[period][stateKey].dialogue[choice];
            }
        } else {
            // Choice Object
            if (choice.response) window.state.lastResponse = choice.response;
            if (choice.onChoose) choice.onChoose();

            if (choice.nextState) {
                if (choice.nextState.includes('.')) {
                    navigateToState(choice.nextState);
                } else {
                    const [period, stateKey] = window.state.gameState.split('.');
                    window.state.currentDialogue = gameData[period][stateKey].dialogue[choice.nextState];
                }
            } else if (choice.options) {
                window.state.currentDialogue = choice;
            } else {
                window.state.currentDialogue = null;
            }
        }
        return true;
    }

    if (input.toLowerCase() === 'continue' && dialogue.nextState) {
        if (dialogue.nextState.includes('.')) navigateToState(dialogue.nextState);
        else {
            const [period, stateKey] = window.state.gameState.split('.');
            window.state.currentDialogue = gameData[period][stateKey].dialogue[dialogue.nextState];
        }
        return true;
    }

    return false;
}

const globalCommands = {
    'activate cores': () => {
        const hasAll = ['Temporal Core (Dino)', 'Temporal Core (Past)', 'Temporal Core (Future)'].every(c => window.state.inventory.includes(c));
        if (hasAll && window.state.gameState === 'core.sphere') {
            navigateToState('core.rift_1');
            return true;
        }
        return false;
    },
    'sync': () => {
        if (window.state.gameState === 'core.vortex') {
            window.state.syncLevel += 25;
            if (window.state.syncLevel >= 100) {
                window.state.lastResponse = "Vortex stabilized. Emerging at destination...";
                navigateToState(window.state.pendingDestination);
            } else {
                window.state.lastResponse = `Synchronization increased to ${window.state.syncLevel}%.`;
            }
            return true;
        }
        return false;
    }
};

function processChoice(input) {
    window.state.lastResponse = null; // Clear narrative feedback at start of turn
    const [period, stateKey] = window.state.gameState.split('.');
    const state = gameData[period][stateKey];

    // 1. Puzzle handling
    if (state.puzzle) {
        if (input.toLowerCase() === state.puzzle.answer.toLowerCase()) {
            window.state.lastResponse = state.puzzle.successResponse;
            navigateToState(state.puzzle.nextState);
            return;
        }
    }

    // 2. Global commands
    if (globalCommands[input.toLowerCase()]) {
        if (globalCommands[input.toLowerCase()]()) {
            updateUI();
            return;
        }
    }

    // 3. Dialogue
    if (handleDialogue(input)) {
        updateUI();
        return;
    }

    // 4. Standard Options
    const options = state.options;
    if (options) {
        const choiceKey = Object.keys(options).find(k => k.toLowerCase() === input.toLowerCase());
        if (choiceKey) {
            const target = options[choiceKey];
            if (typeof target === 'function') {
                navigateToState(target());
            } else {
                navigateToState(target);
            }
            return;
        }
    }

    // 5. Invalid
    const error = document.createElement('p');
    error.className = 'error-message';
    error.textContent = "Unknown command or option.";
    story.appendChild(error);
}

submitButton.addEventListener('click', () => {
    const input = userInput.value.trim();
    if (input) {
        processChoice(input);
        userInput.value = '';
    }
});

userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        const input = userInput.value.trim();
        if (input) {
            processChoice(input);
            userInput.value = '';
        }
    }
});

// Initialize
updateUI();
