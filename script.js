const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const inventoryDisplay = document.getElementById('inventory-display');
const journalDisplay = document.getElementById('journal-display');
const chronicleLog = document.getElementById('chronicle-log');
const statsExtra = document.getElementById('stats-extra');

let gameState = 'core.start';
let inventory = [];
let paradoxScore = 0;
let suspicion = 0;
let memory = [];
let journal = [];
let lastResponse = null;
let currentDialogue = null;

// Global state variables for eras
window.noiseLevel = 0;
window.syncLevel = 0;
window.reputation = 0;
window.pendingDestination = null;

function navigateToState(statePath) {
    const [period, state] = statePath.split('.');
    if (gameData[period] && gameData[period][state]) {
        const oldState = gameState;
        gameState = statePath;
        currentDialogue = null;

        // Reset noise level if entering tall grass from outside
        if (statePath.startsWith('dino.tall_grass') && !oldState.startsWith('dino.tall_grass')) {
            window.noiseLevel = 0;
        }

        const newState = gameData[period][state];

        // Execute onEnter hook
        if (newState.onEnter) {
            newState.onEnter();
        }

        // If onEnter redirected us, stop here
        if (gameState !== statePath) return;

        // Apply theme
        const gameContainer = document.getElementById('game-container');
        gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
        if (period === 'dino') gameContainer.classList.add('dino-theme');
        else if (period === 'past') gameContainer.classList.add('past-theme');
        else if (period === 'future') gameContainer.classList.add('future-theme');

        // Initial dialogue setup
        if (newState.dialogue && !newState.options) {
            currentDialogue = newState.dialogue.start;
        }

        // Global effects
        if (period === 'future' && state !== 'intro' && !state.includes('fail')) {
            suspicion = Math.min(100, suspicion + 2);
        }

        if (state !== 'start' && !state.includes('ending') && !state.includes('fail')) {
            moveAntagonist();
            triggerParadoxEvent();
        }

        updateStats();
        updateInventory();
        updateJournal();
        updateStory();
    } else {
        console.error(`State not found: ${statePath}`);
    }
}

function moveAntagonist() {
    // Hidden mechanic: if suspicion is high, the antagonist might show up or block paths
    if (suspicion > 60 && Math.random() > 0.8) {
        lastResponse = "You feel a cold shiver. Someone is watching you from the shadows...";
    }
}

function triggerParadoxEvent() {
    if (paradoxScore > 30 && Math.random() > 0.85) {
        const events = [
            "The world flickers for a second. You see a version of yourself walking past.",
            "Your hands momentarily become transparent.",
            "You hear a sound from a different era echoing in the air.",
            "The ground beneath you feels like liquid for a heartbeat."
        ];
        const event = events[Math.floor(Math.random() * events.length)];
        lastResponse = (lastResponse ? lastResponse + " " : "") + event;
        paradoxScore += 2;
    }
}

function getCurrentState() {
    const [period, state] = gameState.split('.');
    return gameData[period][state];
}

function updateStats() {
    paradoxScoreDisplay.textContent = paradoxScore;
    suspicionDisplay.textContent = `${suspicion}%`;

    const gameContainer = document.getElementById('game-container');
    if (paradoxScore >= 50) gameContainer.classList.add('paradox-glitch');
    else gameContainer.classList.remove('paradox-glitch');

    // Contextual stats
    statsExtra.innerHTML = '';
    if (gameState.startsWith('dino.tall_grass')) {
        addExtraStat('Noise Level', window.noiseLevel + '/3');
    } else if (gameState.startsWith('past')) {
        addExtraStat('Reputation', window.reputation);
    } else if (gameState === 'core.vortex') {
        addExtraStat('Sync Level', window.syncLevel + '%');
    }

    checkGameOver();
}

function addExtraStat(label, value) {
    const div = document.createElement('div');
    div.className = 'stat-row';
    div.innerHTML = `<span>${label}:</span> <span>${value}</span>`;
    statsExtra.appendChild(div);
}

function checkGameOver() {
    if (paradoxScore >= 100) navigateToState('core.paradox_ending');
    else if (suspicion >= 100 && !gameState.includes('ending')) navigateToState('core.antagonist_wins_ending');
}

function updateInventory() {
    inventoryDisplay.innerHTML = '';
    inventory.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        inventoryDisplay.appendChild(li);
    });
}

function updateJournal() {
    journalDisplay.innerHTML = '';
    journal.forEach(entry => {
        const li = document.createElement('li');
        li.textContent = entry;
        journalDisplay.appendChild(li);
    });
}

function updateChronicle(input, response) {
    const entry = document.createElement('div');
    entry.className = 'chronicle-entry';
    entry.innerHTML = `<span style="color: #666;">> ${input}</span><br><span>${response || 'Command executed.'}</span>`;
    chronicleLog.prepend(entry);
    if (chronicleLog.childNodes.length > 10) chronicleLog.lastChild.remove();
}

const commands = {
    'listen': () => {
        const state = getCurrentState();
        if (state.onListen) {
            lastResponse = state.onListen();
        } else if (gameState.startsWith('dino.tall_grass')) {
            lastResponse = "You hear rustling. Something is nearby. Move carefully.";
        } else {
            lastResponse = "You hear the ambient sounds of this era.";
        }
    },
    'status': () => {
        lastResponse = `Current State: ${gameState}. Inventory: ${inventory.length} items. Paradox: ${paradoxScore}.`;
    },
    'activate cores': () => {
        if (gameState === 'core.start' || gameState === 'core.sphere') {
            const hasDino = inventory.includes('Temporal Core (Dino)');
            const hasPast = inventory.includes('Temporal Core (Past)');
            const hasFuture = inventory.includes('Temporal Core (Future)');
            const knowsMotive = journal.some(j => j.includes('Aris Thorne') && j.includes('daughter'));

            if (hasDino && hasPast && hasFuture && knowsMotive) {
                navigateToState('core.rift_1');
            } else {
                lastResponse = "The cores remain dormant. You lack the necessary components or understanding of the timeline's fractures.";
            }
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
    const state = getCurrentState();
    if (!state.options) return false;

    const optionKey = Object.keys(state.options).find(k => k.toLowerCase() === input);
    if (optionKey) {
        const choice = state.options[optionKey];
        if (typeof choice === 'function') {
            const result = choice();
            if (typeof result === 'string') navigateToState(result);
        } else {
            navigateToState(choice);
        }
        return true;
    }
    return false;
}

function handleDialoguePuzzle(input) {
    const activeDialogue = currentDialogue || (getCurrentState().dialogue);
    if (!activeDialogue) return false;

    const source = currentDialogue || activeDialogue.start;
    const options = source.options || source;

    const optionKey = Object.keys(options).find(k => k.toLowerCase() === input);
    if (optionKey) {
        const choice = options[optionKey];
        if (typeof choice === 'string') {
            if (choice.includes('.')) navigateToState(choice);
            else currentDialogue = getCurrentState().dialogue[choice];
        } else {
            lastResponse = choice.response || choice.text;
            if (choice.onChoose) choice.onChoose();
            if (choice.nextState) {
                if (choice.nextState.includes('.')) navigateToState(choice.nextState);
                else currentDialogue = getCurrentState().dialogue[choice.nextState];
            } else {
                currentDialogue = null;
            }
        }
        return true;
    }
    return false;
}

function handlePuzzleInput(input) {
    const state = getCurrentState();
    if (state.puzzle && state.puzzle.answer) {
        if (input === state.puzzle.answer.toString().toLowerCase()) {
            lastResponse = state.puzzle.successResponse;
            navigateToState(state.puzzle.nextState);
            return true;
        } else {
            lastResponse = "Incorrect input. Try again.";
            if (state.puzzle.onFail) state.puzzle.onFail();
            return true;
        }
    }
    return false;
}

function processInput() {
    const input = userInput.value.toLowerCase().trim();
    if (!input) return;

    // Clear previous error
    const existingError = story.querySelector('.error-message');
    if (existingError) existingError.remove();

    const responseBefore = lastResponse;
    lastResponse = null;
    let handled = handleOption(input) || handleCommand(input) || handleDialoguePuzzle(input) || handlePuzzleInput(input);

    if (handled) {
        const responseForLog = lastResponse || responseBefore;
        updateChronicle(input, responseForLog);
        userInput.value = '';
        updateStats();
        updateInventory();
        updateJournal();
        updateStory();
    } else {
        const p = document.createElement('p');
        p.className = 'error-message';
        p.textContent = 'COMMAND REJECTED. INVALID INPUT.';
        story.appendChild(p);
    }
}

function updateStory() {
    story.innerHTML = '';

    if (lastResponse) {
        const p = document.createElement('p');
        p.style.color = 'var(--neon-cyan)';
        p.style.marginBottom = '15px';
        p.style.fontStyle = 'italic';
        p.textContent = lastResponse;
        story.appendChild(p);
    }

    const state = getCurrentState();
    const displaySource = currentDialogue || state;

    const p = document.createElement('p');
    p.textContent = displaySource.text;
    story.appendChild(p);

    const options = displaySource.options || (currentDialogue ? null : state.options);
    if (options) {
        const ul = document.createElement('ul');
        Object.keys(options).forEach(opt => {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.textContent = opt;
            a.dataset.option = opt; // For playwright
            a.addEventListener('click', (e) => {
                e.preventDefault();
                userInput.value = opt;
                processInput();
            });
            li.appendChild(a);
            ul.appendChild(li);
        });
        story.appendChild(ul);
    }
}

submitButton.addEventListener('click', processInput);
userInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') processInput(); });

// Initialize
navigateToState('core.start');
