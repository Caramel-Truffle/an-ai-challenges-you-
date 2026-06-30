const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const inventoryDisplay = document.getElementById('inventory-display');
const journalDisplay = document.getElementById('journal-display');
const chronicleLog = document.getElementById('chronicle-log');

let gameState = 'core.start';
let inventory = [];
let journal = [];
let paradoxScore = 0;
let suspicion = 0;
let syncLevel = 0;
let lastResponse = null;
let currentDialogue = null;
let destination = null;
let antagonistLocation = 'future'; // Initial location

function navigateToState(statePath) {
    const [period, stateKey] = statePath.split('.');
    const oldState = gameState;
    const [oldPeriod] = oldState.split('.');

    // Vortex Redirection: Triggered when traveling between eras or leaving the core hub
    const isVortexState = gameState === 'core.vortex' || gameState === 'core.vortex_sync';
    const leavingCoreHub = oldState === 'core.sphere' && period !== 'core';
    const travelingBetweenEras = period !== 'core' && oldPeriod !== 'core' && period !== oldPeriod;

    if (!isVortexState && (leavingCoreHub || travelingBetweenEras)) {
        destination = statePath;
        syncLevel = 0;
        navigateToState('core.vortex');
        return;
    }

    if (gameData[period] && gameData[period][stateKey]) {
        gameState = statePath;
        currentDialogue = null;

        // Apply theme and paradox effects
        const gameContainer = document.getElementById('game-container');
        gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
        if (period === 'dino') gameContainer.classList.add('dino-theme');
        else if (period === 'past') gameContainer.classList.add('past-theme');
        else if (period === 'future') gameContainer.classList.add('future-theme');

        gameContainer.classList.remove('paradox-low', 'paradox-medium', 'paradox-high');
        if (paradoxScore >= 75) gameContainer.classList.add('paradox-high');
        else if (paradoxScore >= 50) gameContainer.classList.add('paradox-medium');
        else if (paradoxScore >= 25) gameContainer.classList.add('paradox-low');

        const newState = gameData[period][stateKey];

        // Execute onEnter hook
        if (newState.onEnter) {
            newState.onEnter();
        }

        // Suspicion increases in the future
        if (period === 'future' && stateKey !== 'intro' && !stateKey.includes('fail')) {
            suspicion = Math.min(100, suspicion + 3);
        }

        // Random Paradox Event chance (10%)
        if (period !== 'core' && Math.random() < 0.1) {
            triggerParadoxEvent();
        }

        // Move Antagonist
        if (period !== 'core') {
            moveAntagonist();
        }

        updateUI();
    } else {
        console.error(`State not found: ${statePath}`);
    }
}

function getCurrentState() {
    const [period, state] = gameState.split('.');
    return gameData[period][state];
}

function updateUI() {
    updateStory();
    updateStats();
    updateAssets();
    checkGameOver();
}

function updateStory() {
    story.innerHTML = '';

    if (lastResponse) {
        const p = document.createElement('p');
        p.className = 'dialogue-response';
        p.textContent = lastResponse;
        story.appendChild(p);
        // Do NOT clear lastResponse here yet, it's used in Chronicle
    }

    const currentState = getCurrentState();
    const p = document.createElement('p');

    let description = '';
    let options = null;

    if (currentDialogue) {
        description = currentDialogue.text;
        options = currentDialogue.options;
        if (!options && currentDialogue.nextState) {
            options = { 'continue': currentDialogue.nextState };
        }
    } else {
        description = typeof currentState.text === 'function' ? currentState.text() : currentState.text;
        options = currentState.options;
    }

    p.textContent = description;
    story.appendChild(p);

    if (options) {
        const ul = document.createElement('ul');
        for (const [label, target] of Object.entries(options)) {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.textContent = label;
            a.addEventListener('click', () => {
                userInput.value = label;
                processInput();
            });
            li.appendChild(a);
            ul.appendChild(li);
        }
        story.appendChild(ul);
    }
}

function updateStats() {
    paradoxScoreDisplay.textContent = `Paradox Score: ${paradoxScore}`;
    suspicionDisplay.textContent = `Suspicion: ${suspicion}%`;
}

function updateAssets() {
    inventoryDisplay.innerHTML = inventory.length ? `<ul>${inventory.map(i => `<li>${i}</li>`).join('')}</ul>` : 'Empty';
    journalDisplay.innerHTML = journal.length ? `<ul>${journal.map(j => `<li>${j}</li>`).join('')}</ul>` : 'No entries';
}

function checkGameOver() {
    const [period] = gameState.split('.');
    const isEndgame = period === 'core' || gameState.includes('ending') || gameState.includes('antagonist');
    if (paradoxScore >= 100) {
        navigateToState('core.paradox_ending');
    } else if (suspicion >= 100 && !isEndgame) {
        navigateToState('future.antagonist_encounter');
    }
}

function triggerParadoxEvent() {
    const events = [
        { msg: "The colors of the world momentarily invert.", paradox: 5 },
        { msg: "You hear your own voice whispering from behind you.", paradox: 8 },
        { msg: "A static discharge ripples through the air.", paradox: 4 },
        { msg: "Shadows dance independently of their sources.", paradox: 6 }
    ];
    const event = events[Math.floor(Math.random() * events.length)];
    lastResponse = (lastResponse ? lastResponse + " " : "") + "PARADOX: " + event.msg;
    paradoxScore = Math.min(100, paradoxScore + event.paradox);
}

function moveAntagonist() {
    const eras = ['dino', 'past', 'future'];
    if (Math.random() < 0.1) {
        antagonistLocation = eras[Math.floor(Math.random() * eras.length)];
    }

    const [currentPeriod] = gameState.split('.');
    if (currentPeriod === antagonistLocation && currentPeriod !== 'core') {
        lastResponse = (lastResponse ? lastResponse + " " : "") + "You feel a cold chill. Someone is watching you from the shadows.";
        suspicion = Math.min(100, suspicion + 5);
    }
}

const GLOBAL_COMMANDS = {
    'sync': () => {
        if (gameState === 'core.vortex' || gameState === 'core.vortex_sync') {
            syncLevel += 50;
            if (syncLevel >= 100) {
                lastResponse = "Temporal signature synchronized. Re-entering timeline...";
                navigateToState(destination);
            } else {
                lastResponse = "Synchronization in progress... (50%)";
                navigateToState('core.vortex_sync');
            }
        }
    },
    'use temporal dust': () => {
        if (inventory.includes('Temporal Dust')) {
            paradoxScore = Math.max(0, paradoxScore - 25);
            inventory = inventory.filter(i => i !== 'Temporal Dust');
            lastResponse = "The shimmering dust mends the fractured timeline.";
        }
    },
    'use stabilizer': () => {
        if (inventory.includes('Stabilizing Agent')) {
            paradoxScore = Math.max(0, paradoxScore - 50);
            inventory = inventory.filter(i => i !== 'Stabilizing Agent');
            lastResponse = "The agent stabilizes your local temporal field.";
        }
    },
    'use key': () => {
        if (inventory.includes('Temporal Key')) {
            const hasCores = inventory.filter(i => i.includes('Temporal Core')).length >= 3;
            if (hasCores) {
                navigateToState('core.rift_1');
            } else {
                lastResponse = "The key pulses but nothing happens. It needs more power.";
            }
        }
    }
};

function processInput() {
    const input = userInput.value.toLowerCase().trim();
    if (!input) return;

    userInput.value = '';
    lastResponse = null; // Clear previous response for new turn

    const logEntry = document.createElement('div');
    logEntry.textContent = `> ${input}`;
    chronicleLog.prepend(logEntry);

    // 1. Global Commands
    if (GLOBAL_COMMANDS[input]) {
        GLOBAL_COMMANDS[input]();
        updateUI();
        return;
    }

    // 2. Dialogue / Puzzles
    const currentState = getCurrentState();
    if (currentDialogue || currentState.dialogue || currentState.puzzle) {
        if (handleDialoguePuzzle(input)) {
            updateUI();
            return;
        }
    }

    // 3. State Options
    const options = (currentDialogue ? currentDialogue.options : null) || getCurrentState().options;
    if (options) {
        const matchingKey = Object.keys(options).find(k => k.toLowerCase() === input);
        if (matchingKey) {
            const result = options[matchingKey];
            if (typeof result === 'function') {
                navigateToState(result());
            } else {
                navigateToState(result);
            }
            updateUI();
            return;
        }
    }

    lastResponse = "Invalid command.";
    updateUI();
}

function handleDialoguePuzzle(input) {
    const state = getCurrentState();

    // Handle Dialogue
    if (state.dialogue) {
        const dialogueRoot = state.dialogue;
        const activeNode = currentDialogue || dialogueRoot.start;

        if (activeNode.options) {
            const match = Object.keys(activeNode.options).find(k => k.toLowerCase() === input);
            if (match) {
                const next = activeNode.options[match];
                processDialogueChoice(next, dialogueRoot);
                return true;
            }
        }
    }

    // Handle Puzzle (checked even if no dialogue is active)
    if (state.puzzle) {
        if (input === state.puzzle.answer.toLowerCase()) {
            navigateToState(state.puzzle.success);
            return true;
        }
    }

    return false;
}

function processDialogueChoice(choice, root) {
    if (typeof choice === 'string') {
        if (choice.includes('.')) navigateToState(choice);
        else currentDialogue = root[choice];
    } else {
        lastResponse = choice.text;
        if (choice.onChoose) choice.onChoose();
        if (choice.nextState) {
            if (choice.nextState.includes('.')) navigateToState(choice.nextState);
            else currentDialogue = root[choice.nextState];
        } else {
            currentDialogue = null;
        }
    }
}

submitButton.addEventListener('click', processInput);
userInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') processInput(); });

// Start the game
navigateToState('core.start');
