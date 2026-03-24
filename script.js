const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const memoryDisplay = document.getElementById('memory');
const journalDisplay = document.getElementById('journal-display');
const inventoryList = document.getElementById('inventory-list');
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

// New Era-specific stats
window.reputation = 0;
window.noiseLevel = 0;
window.syncLevel = 0;
window.pendingDestination = null;

function navigateToState(statePath) {
    const [period, state] = statePath.split('.');
    const currentPeriod = gameState.split('.')[0];
    const targetPeriod = period;

    // Era Travel Interception (via Vortex)
    let targetState = statePath;
    if (currentPeriod !== targetPeriod && targetPeriod !== 'core' && currentPeriod !== 'core' && statePath !== 'core.vortex') {
        window.pendingDestination = statePath;
        window.syncLevel = 0;
        targetState = 'core.vortex';
    }

    const [newPeriod, newStateName] = targetState.split('.');

    if (gameData[newPeriod] && gameData[newPeriod][newStateName]) {
        gameState = targetState;
        currentDialogue = null;

        // Apply theme based on period
        const gameContainer = document.getElementById('game-container');
        if (gameContainer) {
            gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
            if (newPeriod === 'dino') gameContainer.classList.add('dino-theme');
            else if (newPeriod === 'past') gameContainer.classList.add('past-theme');
            else if (newPeriod === 'future') gameContainer.classList.add('future-theme');
        }

        const newState = gameData[newPeriod][newStateName];

        // Reset era stats on entry if needed
        if (targetState === 'dino.tall_grass' && !gameState.startsWith('dino.tall_grass')) window.noiseLevel = 0;

        if (newState.onEnter) {
            newState.onEnter();
        }

        // If navigation happened inside onEnter, stop here
        if (gameState !== targetState) return;

        if (newState.dialogue && !newState.options) {
            currentDialogue = newState.dialogue.start;
        }

        // Future era specific logic: moving adds suspicion
        if (newPeriod === 'future' && newStateName !== 'intro' && !newStateName.includes('fail')) {
            suspicion = Math.min(100, suspicion + 5);
        }

        updateStats();
        updateInventory();
        updateJournal();
        updateMemory();
        updateStory();
    } else {
        console.error(`State not found: ${targetState}`);
    }
}

function getCurrentState() {
    const [period, state] = gameState.split('.');
    return (gameData[period] && gameData[period][state]) ? gameData[period][state] : null;
}

function updateStats() {
    if (paradoxScoreDisplay) paradoxScoreDisplay.textContent = paradoxScore;
    if (suspicionDisplay) suspicionDisplay.textContent = `${suspicion}%`;

    const gameContainer = document.getElementById('game-container');
    if (gameContainer) {
        if (paradoxScore >= 50) gameContainer.classList.add('paradox-glitch');
        else gameContainer.classList.remove('paradox-glitch');
    }

    // Update Extra Stats
    if (statsExtra) {
        statsExtra.innerHTML = '';
        const currentPeriod = gameState.split('.')[0];

        if (currentPeriod === 'past') {
            addExtraStat('Reputation', window.reputation);
        } else if (currentPeriod === 'dino') {
            addExtraStat('Noise Level', window.noiseLevel);
        } else if (gameState === 'core.vortex') {
            addExtraStat('Sync Level', `${window.syncLevel}%`);
        }
    }

    checkGameOver();
}

function addExtraStat(label, value) {
    const div = document.createElement('div');
    div.className = 'extra-stat';
    div.innerHTML = `<strong>${label}:</strong> ${value}`;
    statsExtra.appendChild(div);
}

function checkGameOver() {
    if (paradoxScore >= 100) navigateToState('core.paradox_ending');
    else if (suspicion >= 100 && !gameState.includes('ending')) navigateToState('core.antagonist_wins_ending');
}

function updateInventory() {
    if (!inventoryList) return;
    inventoryList.innerHTML = '';
    inventory.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        inventoryList.appendChild(li);
    });
}

function updateJournal() {
    if (!journalDisplay) return;
    journalDisplay.innerHTML = '';
    if (journal.length > 0) {
        const ul = document.createElement('ul');
        journal.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            ul.appendChild(li);
        });
        journalDisplay.appendChild(ul);
    }
}

function updateMemory() {
    if (!memoryDisplay) return;
    memoryDisplay.innerHTML = '';
    if (memory.length > 0) {
        const ul = document.createElement('ul');
        memory.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            ul.appendChild(li);
        });
        memoryDisplay.appendChild(ul);
    }
}

function updateChronicleLog(input, response) {
    if (!chronicleLog) return;
    const entry = document.createElement('div');
    entry.style.marginBottom = '5px';
    entry.innerHTML = `<span style="color: #888;">> ${input}</span><br>${response || 'Action confirmed.'}`;
    chronicleLog.prepend(entry);

    // Keep only last 10 entries
    while (chronicleLog.children.length > 10) {
        chronicleLog.removeChild(chronicleLog.lastChild);
    }
}

const globalCommands = {
    'use temporal dust': () => {
        if (inventory.includes('temporal dust')) {
            paradoxScore = Math.max(0, paradoxScore - 30);
            inventory = inventory.filter(item => item !== 'temporal dust');
            return "You scatter the dust. The flickering reality stabilizes slightly.";
        }
        return "You have no temporal dust.";
    },
    'inspect pedestal': () => {
        if (gameState === 'core.start') {
            navigateToState('core.initialization');
            return "You lean in to examine the pedestal's base.";
        }
    },
    'sync': () => {
        if (gameState === 'core.vortex') {
            window.syncLevel += 25;
            if (window.syncLevel >= 100) {
                const dest = window.pendingDestination;
                window.pendingDestination = null;
                navigateToState(dest);
                return "Synchronization complete. Exiting vortex.";
            }
            return `Sync pulse emitted. Stability at ${window.syncLevel}%.`;
        }
    },
    'activate cores': () => {
        const hasAllCores = inventory.includes('Temporal Core (Dino)') && inventory.includes('Temporal Core (Past)') && inventory.includes('Temporal Core (Future)');
        if (hasAllCores && (gameState === 'core.sphere' || gameState === 'core.start')) {
            navigateToState('core.rift_1');
            return "You place the three cores into the sphere. The room begins to scream as reality tears open.";
        }
        return "You do not have all three Temporal Cores, or you are not at the Sphere.";
    }
};

function handlePuzzleInput(input) {
    const currentState = getCurrentState();
    if (currentState && currentState.puzzle) {
        const puzzle = currentState.puzzle;
        if (input === puzzle.answer.toLowerCase()) {
            lastResponse = puzzle.successResponse;
            navigateToState(puzzle.nextState);
            return true;
        } else {
            lastResponse = puzzle.failResponse || "Incorrect sequence. Try again.";
            if (puzzle.failState) navigateToState(puzzle.failState);
            return true;
        }
    }
    return false;
}

function triggerParadoxEvent(text) {
    if (paradoxScore > 70) {
        const glitches = ["[ERROR: TEMPORAL LEAK]", "[REALITY FRAGMENTED]", "[VOID ECHOES]"];
        const glitch = glitches[Math.floor(Math.random() * glitches.length)];
        return text.split(' ').map(word => Math.random() > 0.9 ? glitch : word).join(' ');
    }
    return text;
}

function processInput() {
    const input = userInput.value.toLowerCase().trim();
    if (!input) return;

    userInput.value = '';
    let handled = false;
    let response = null;

    // 1. Check Global Commands
    if (globalCommands[input]) {
        response = globalCommands[input]();
        handled = true;
    }

    // 2. Check Dialogue
    if (!handled) handled = handleDialoguePuzzle(input);

    // 3. Check State Options
    if (!handled) handled = handleOption(input);

    // 4. Check Free-text Puzzles
    if (!handled) handled = handlePuzzleInput(input);

    if (handled) {
        updateChronicleLog(input, lastResponse || response);
        updateStats();
        updateInventory();
        updateJournal();
        updateMemory();
        updateStory();
    } else {
        const error = document.createElement('p');
        error.style.color = 'var(--neon-red)';
        error.textContent = 'Invalid command.';
        if (story) story.appendChild(error);
        setTimeout(() => error.remove(), 2000);
    }
}

// Reuse and adapt existing handlers from original script.js
function handleOption(input) {
    const currentState = getCurrentState();
    if (!currentState || !currentState.options) return false;

    const optionKey = Object.keys(currentState.options).find(key => key.toLowerCase() === input);
    if (optionKey) {
        const choice = currentState.options[optionKey];
        if (typeof choice === 'function') navigateToState(choice());
        else navigateToState(choice);
        return true;
    }
    return false;
}

function handleDialoguePuzzle(input) {
    const activeDialogue = currentDialogue || (getCurrentState() && getCurrentState().dialogue);
    if (!activeDialogue) return false;

    const dialogueSource = currentDialogue ? currentDialogue : activeDialogue;
    let choice = null;

    if (dialogueSource.options) {
        const optionKey = Object.keys(dialogueSource.options).find(key => key.toLowerCase() === input);
        if (optionKey) choice = dialogueSource.options[optionKey];
    }

    if (!choice && input === 'continue' && dialogueSource.nextState) {
        choice = dialogueSource.nextState;
    }

    if (choice) {
        if (typeof choice === 'string') {
            if (choice.includes('.')) navigateToState(choice);
            else if (getCurrentState().dialogue[choice]) currentDialogue = getCurrentState().dialogue[choice];
            return true;
        }

        lastResponse = choice.response || choice.text;
        if (choice.onChoose) choice.onChoose();

        if (choice.nextState) {
            if (choice.nextState.includes('.')) navigateToState(choice.nextState);
            else if (getCurrentState().dialogue[choice.nextState]) currentDialogue = getCurrentState().dialogue[choice.nextState];
        } else if (choice.options) {
            currentDialogue = choice;
        } else {
            currentDialogue = null;
        }
        return true;
    }
    return false;
}

function updateStory() {
    if (!story) return;
    story.innerHTML = '';

    if (lastResponse) {
        const p = document.createElement('p');
        p.className = 'dialogue-response';
        p.textContent = lastResponse;
        story.appendChild(p);
        lastResponse = null;
    }

    const currentState = getCurrentState();
    if (currentState) {
        const p = document.createElement('p');
        let text = currentDialogue ? currentDialogue.text : currentState.text;
        p.textContent = triggerParadoxEvent(text);
        story.appendChild(p);

        const options = currentDialogue ? (currentDialogue.options || (currentDialogue.nextState ? {'continue': currentDialogue.nextState} : null)) : currentState.options;

        if (options) {
            const ul = document.createElement('ul');
            for (const option in options) {
                const li = document.createElement('li');
                const a = document.createElement('a');
                a.textContent = option;
                a.onclick = () => { userInput.value = option; processInput(); };
                li.appendChild(a);
                ul.appendChild(li);
            }
            story.appendChild(ul);
        }
    }
}

if (submitButton) submitButton.onclick = processInput;
if (userInput) userInput.onkeydown = (e) => { if (e.key === 'Enter') processInput(); };

// Start the game
navigateToState('core.start');
