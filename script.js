const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const chronicleLog = document.getElementById('chronicle-log');
const inventoryDisplay = document.getElementById('inventory-display');
const journalDisplay = document.getElementById('journal-display');
const statsExtra = document.getElementById('stats-extra');

let gameState = 'core.start';
let inventory = [];
let paradoxScore = 0;
let suspicion = 0;
let journal = [];
let lastResponse = null;
let currentDialogue = null;

// Global game state variables
window.noiseLevel = 0;
window.syncLevel = 0;
window.reputation = 0;
window.pendingDestination = null;

function navigateToState(statePath) {
    const [period, state] = statePath.split('.');
    if (gameData[period] && gameData[period][state]) {
        // Guard: if statePath starts with 'dino.tall_grass', handle noiseLevel reset if not coming from tall grass
        if (statePath.startsWith('dino.tall_grass') && !gameState.startsWith('dino.tall_grass')) {
            window.noiseLevel = 0;
        }

        gameState = statePath;
        currentDialogue = null;

        // Apply theme based on period
        const gameContainer = document.getElementById('game-container');
        gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
        if (period === 'dino') gameContainer.classList.add('dino-theme');
        else if (period === 'past') gameContainer.classList.add('past-theme');
        else if (period === 'future') gameContainer.classList.add('future-theme');

        const newState = gameData[period][state];

        // Use a flag to check if onEnter triggers a new navigation
        const oldState = gameState;
        if (newState.onEnter) {
            newState.onEnter();
        }
        if (gameState !== oldState) return; // onEnter redirected us

        if (newState.dialogue && !newState.options) {
            currentDialogue = newState.dialogue.start;
        }

        // Future era specific logic
        if (period === 'future' && state !== 'intro' && !state.includes('fail')) {
            suspicion = Math.min(100, suspicion + 2);
        }

        updateStats();
        updateInventory();
        updateJournal();
        updateStory();
    } else {
        console.error(`State not found: ${statePath}`);
    }
}

function getCurrentState() {
    const [period, state] = gameState.split('.');
    return gameData[period] ? gameData[period][state] : null;
}

function updateStats() {
    paradoxScoreDisplay.textContent = paradoxScore;
    suspicionDisplay.textContent = `${suspicion}%`;

    const gameContainer = document.getElementById('game-container');
    if (paradoxScore >= 50) gameContainer.classList.add('paradox-glitch');
    else gameContainer.classList.remove('paradox-glitch');

    // Update extra stats based on era
    statsExtra.innerHTML = '';
    if (gameState.startsWith('dino.tall_grass')) {
        statsExtra.textContent = `Noise Level: ${window.noiseLevel}/3`;
    } else if (gameState.startsWith('core.vortex')) {
        statsExtra.textContent = `Sync Level: ${window.syncLevel}%`;
    } else if (gameState.startsWith('past')) {
        statsExtra.textContent = `Reputation: ${window.reputation}`;
    }

    checkGameOver();
}

function checkGameOver() {
    if (paradoxScore >= 100) navigateToState('core.paradox_ending');
    else if (suspicion >= 100 && !gameState.includes('antagonist_wins_ending')) {
        navigateToState('core.antagonist_wins_ending');
    }
}

function updateInventory() {
    inventoryDisplay.innerHTML = '';
    if (inventory.length > 0) {
        const ul = document.createElement('ul');
        inventory.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            ul.appendChild(li);
        });
        inventoryDisplay.appendChild(ul);
    }
}

function updateJournal() {
    journalDisplay.innerHTML = '';
    if (journal.length > 0) {
        const ul = document.createElement('ul');
        journal.forEach(entry => {
            const li = document.createElement('li');
            li.textContent = entry;
            ul.appendChild(li);
        });
        journalDisplay.appendChild(ul);
    }
}

function updateChronicleLog(input, response) {
    if (!input && !response) return;
    const entry = document.createElement('div');
    entry.className = 'chronicle-entry';

    const timestamp = new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const logText = input ? `> ${input.toUpperCase()}` : `--- ${response}`;
    entry.textContent = `[${timestamp}] ${logText}`;

    chronicleLog.prepend(entry);
    if (chronicleLog.children.length > 20) {
        chronicleLog.removeChild(chronicleLog.lastChild);
    }
}

const commands = {
    'listen': () => {
        if (gameState.startsWith('dino.tall_grass')) {
            if (window.noiseLevel >= 2) return "The predator is breathing right behind you. DON'T MOVE.";
            return "You hear rustling to your left and a faint mechanical hum to the right.";
        }
        return "You hear the ambient sounds of the era.";
    },
    'activate cores': () => {
        const hasDino = inventory.includes('Temporal Core (Dino)');
        const hasPast = inventory.includes('Temporal Core (Past)');
        const hasFuture = inventory.includes('Temporal Core (Future)');

        if (hasDino && hasPast && hasFuture) {
            const knowsMotive = journal.some(j => j.toLowerCase().includes('aris thorne') && j.toLowerCase().includes('daughter'));
            if (knowsMotive) {
                navigateToState('core.rift_1');
                return "The three cores resonate. Reality begins to buckle.";
            }
            return "The cores pulse, but you lack the understanding of the heart to anchor the timeline.";
        }
        return "You do not have all three Temporal Cores.";
    }
};

function handleCommand(input) {
    if (commands[input]) {
        lastResponse = commands[input]();
        return true;
    }
    return false;
}

function handleOption(input) {
    const currentState = getCurrentState();
    if (!currentState || !currentState.options) return false;

    const optionKey = Object.keys(currentState.options).find(k => k.toLowerCase() === input);
    if (optionKey) {
        let choice = currentState.options[optionKey];
        if (typeof choice === 'function') choice = choice();

        if (typeof choice === 'string') {
            if (choice === 'start') location.reload();
            else navigateToState(choice);
        }
        return true;
    }
    return false;
}

function handlePuzzleInput(input) {
    const state = getCurrentState();
    if (state && state.puzzle) {
        if (input === state.puzzle.answer.toLowerCase()) {
            lastResponse = state.puzzle.successResponse;
            navigateToState(state.puzzle.nextState);
        } else {
            lastResponse = "Incorrect input.";
        }
        return true;
    }
    return false;
}

function handleDialoguePuzzle(input) {
    if (!currentDialogue) return false;

    const options = currentDialogue.options || {};
    const optionKey = Object.keys(options).find(k => k.toLowerCase() === input);

    if (optionKey) {
        const choice = options[optionKey];
        lastResponse = choice.response || choice.text;

        if (choice.onChoose) choice.onChoose();

        if (choice.nextState) {
            if (choice.nextState.includes('.')) navigateToState(choice.nextState);
            else currentDialogue = getCurrentState().dialogue[choice.nextState];
        } else if (choice.options) {
            currentDialogue = choice;
        } else {
            currentDialogue = null;
        }
        return true;
    }

    if (input === 'continue' && currentDialogue.nextState) {
        if (currentDialogue.nextState.includes('.')) navigateToState(currentDialogue.nextState);
        else currentDialogue = getCurrentState().dialogue[currentDialogue.nextState];
        return true;
    }

    return false;
}

function processInput() {
    const input = userInput.value.toLowerCase().trim();
    if (!input) return;

    lastResponse = null;
    updateChronicleLog(input, null);
    userInput.value = '';

    let handled = handleCommand(input);
    if (!handled) handled = handleOption(input);
    if (!handled) handled = handleDialoguePuzzle(input);
    if (!handled) handled = handlePuzzleInput(input);

    if (handled) {
        if (lastResponse) updateChronicleLog(null, lastResponse);
        updateStats();
        updateInventory();
        updateJournal();
        updateStory();
    } else {
        const error = "Invalid command.";
        updateChronicleLog(null, error);
    }
}

function updateStory() {
    story.innerHTML = '';
    const state = getCurrentState();
    if (!state) return;

    const p = document.createElement('p');
    let options;

    if (currentDialogue) {
        p.textContent = currentDialogue.text;
        options = currentDialogue.options;
        if (!options && currentDialogue.nextState) options = { 'continue': currentDialogue.nextState };
    } else {
        p.textContent = state.text;
        options = state.options;
    }

    story.appendChild(p);

    if (options) {
        const ul = document.createElement('ul');
        for (const opt in options) {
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
        story.appendChild(ul);
    }
}

submitButton.onclick = processInput;
userInput.onkeydown = (e) => { if (e.key === 'Enter') processInput(); };

navigateToState('core.start');
