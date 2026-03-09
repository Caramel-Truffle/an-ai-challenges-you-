const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const statsExtraDisplay = document.getElementById('stats-extra');
const memoryDisplay = document.getElementById('memory');
const journalDisplay = document.getElementById('journal-display');
const chronicleLog = document.getElementById('chronicle-log');

let gameState = 'core.start';
let inventory = [];
let paradoxScore = 0;
let suspicion = 0;
let memory = [];
let journal = [];
let lastResponse = null;
let currentDialogue = null;

// Global state variables
let reputation = 0;
let noiseLevel = 0;
let syncLevel = 0;
let antagonistLocation = 'dino.intro';
let rumorsCollected = [];
let calibrated = false;
let pendingDestination = null;
let isNavigating = false;

function hasItem(itemName) {
    return inventory.some(item => item.toLowerCase() === itemName.toLowerCase());
}

function removeItem(itemName) {
    const index = inventory.findIndex(item => item.toLowerCase() === itemName.toLowerCase());
    if (index !== -1) {
        inventory.splice(index, 1);
        return true;
    }
    return false;
}

function updateStats() {
    paradoxScoreDisplay.textContent = `Paradox Score: ${paradoxScore}`;
    suspicionDisplay.textContent = `Suspicion: ${suspicion}%`;

    const [period, state] = gameState.split('.');
    if (period === 'dino' && state.includes('tall_grass')) {
        statsExtraDisplay.textContent = `Noise Level: ${noiseLevel}/3`;
    } else if (period === 'core' && state === 'vortex') {
        statsExtraDisplay.textContent = `Sync Level: ${syncLevel}%`;
    } else if (suspicion > 50) {
        statsExtraDisplay.textContent = `! Dr. Thorne nearby: ${antagonistLocation.split('.')[0]} !`;
    } else {
        statsExtraDisplay.textContent = '';
    }

    const gameContainer = document.getElementById('game-container');
    if (paradoxScore >= 50) {
        gameContainer.classList.add('paradox-glitch');
    } else {
        gameContainer.classList.remove('paradox-glitch');
    }
    checkGameOver();
}

function navigateToState(statePath) {
    const [period, state] = statePath.split('.');
    if (gameData[period] && gameData[period][state]) {
        // Handle era-to-era travel via vortex
        const currentPeriod = gameState.split('.')[0];
        if (currentPeriod !== 'core' && period !== 'core' && currentPeriod !== period) {
            pendingDestination = statePath;
            syncLevel = 0;
            gameState = 'core.vortex';
            updateStory();
            updateStats();
            return;
        }

        gameState = statePath;
        currentDialogue = null;

        // Theme management
        const gameContainer = document.getElementById('game-container');
        gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
        if (period === 'dino') gameContainer.classList.add('dino-theme');
        else if (period === 'past') gameContainer.classList.add('past-theme');
        else if (period === 'future') gameContainer.classList.add('future-theme');

        const newState = gameData[period][state];

        // Contextual resets
        if (period === 'dino' && state === 'tall_grass') noiseLevel = 0;

        if (newState.onEnter) newState.onEnter();

        // Check if onEnter triggered navigation
        if (gameState !== statePath) return;

        if (newState.dialogue && !newState.options) {
            currentDialogue = newState.dialogue.start;
        }

        // Mechanical updates
        if (period === 'future' && state !== 'intro' && !state.includes('fail')) {
            suspicion = Math.min(100, suspicion + 5);
        }

        if (!state.includes('fail') && !state.includes('ending')) {
            moveAntagonist();
            triggerParadoxEvent();
        }

        updateStats();
        updateInventory();
        updateJournal();
        updateMemory();
        updateStory();
    } else {
        console.error(`Critical Error: State ${statePath} not found.`);
    }
}

function getCurrentState() {
    const [period, state] = gameState.split('.');
    return gameData[period][state];
}

function resetGame() {
    location.reload();
}

function checkGameOver() {
    if (paradoxScore >= 100) {
        navigateToState('core.paradox_ending');
    } else if (suspicion >= 100) {
        if (!gameState.includes('antagonist_encounter') && !gameState.includes('ending')) {
            navigateToState('future.antagonist_encounter');
        }
    }
}

function updateJournal() {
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

function updateInventory() {
    // Inventory is tracked in the background, but could be added to UI if needed
}

function moveAntagonist() {
    const locations = [
        'dino.intro', 'dino.jungle_path',
        'past.intro', 'past.monastery', 'past.tavern',
        'future.intro', 'future.cyber_market', 'future.tech_lab'
    ];
    antagonistLocation = locations[Math.floor(Math.random() * locations.length)];
}

function triggerParadoxEvent() {
    if (paradoxScore > 25 && Math.random() < (paradoxScore / 300)) {
        const events = [
            "Your reflection in the sphere looks back a second late.",
            "The air smells of burnt ozone and wet prehistoric fern.",
            "You hear the faint sound of your own voice screaming from the future.",
            "Your hands briefly become translucent.",
            "A robotic drone from the future glimmers in the medieval sky before vanishing."
        ];
        const event = events[Math.floor(Math.random() * events.length)];
        lastResponse = (lastResponse ? lastResponse + " " : "") + "[PARADOX: " + event + "]";
    }
}

const commands = {
    'use temporal dust': () => {
        if (hasItem('temporal dust')) {
            paradoxScore = Math.max(0, paradoxScore - 20);
            removeItem('temporal dust');
            lastResponse = "The shimmering dust settles the temporal ripples.";
        }
    },
    'use stabilizer': () => {
        if (hasItem('temporal stabilizer')) {
            paradoxScore = 0;
            removeItem('temporal stabilizer');
            inventory.push('Stabilizer Active');
            lastResponse = "The device hums, anchoring your existence in this timeline.";
        }
    },
    'use decoy': () => {
        if (hasItem('Stealth Decoy')) {
            suspicion = Math.max(0, suspicion - 30);
            removeItem('Stealth Decoy');
            lastResponse = "A holographic projection of you runs in the opposite direction.";
        }
    },
    'listen': () => {
        if (gameState.startsWith('dino.tall_grass')) {
            lastResponse = "You hear heavy, rhythmic breathing. Something very large is nearby.";
        } else {
            lastResponse = "You hear the ambient sounds of the current era.";
        }
    },
    'calibrate chronos': () => {
        if (gameState === 'core.initialization') {
            calibrated = true;
            lastResponse = "System alignment complete. Navigation modules enabled.";
            navigateToState('core.sphere');
        }
    },
    'activate cores': () => {
        if ((gameState === 'core.start' || gameState === 'core.sphere')) {
            const hasAllCores = hasItem('Temporal Core (Dino)') && hasItem('Temporal Core (Past)') && hasItem('Temporal Core (Future)');
            if (hasAllCores) {
                navigateToState('core.rift_1');
            } else {
                lastResponse = "You do not have all three Temporal Cores yet.";
            }
        }
    }
};

function handleCrafting(input) {
    if (input === 'craft stabilizer') {
        if (hasItem('ancient cpu') && hasItem('stabilizing agent') && hasItem('Prehistoric Sap')) {
            removeItem('ancient cpu');
            removeItem('stabilizing agent');
            removeItem('Prehistoric Sap');
            inventory.push('temporal stabilizer');
            lastResponse = "You have successfully assembled the Temporal Stabilizer!";
            return true;
        } else {
            lastResponse = "Missing components. You need: Ancient CPU, Stabilizing Agent, and Prehistoric Sap.";
            return true;
        }
    }
    return false;
}

function handleCommand(input) {
    if (commands[input]) {
        commands[input]();
        return true;
    }
    return false;
}

function handleOption(input) {
    const currentState = getCurrentState();
    if (!currentState || !currentState.options) return false;

    const optionKey = Object.keys(currentState.options).find(key => key.toLowerCase() === input);
    if (optionKey) {
        const choice = currentState.options[optionKey];
        if (choice === 'core.start') {
            resetGame();
        } else {
            let nextState = choice;
            if (typeof nextState === 'function') nextState = nextState();
            if (nextState) navigateToState(nextState);
        }
        return true;
    }
    return false;
}

function handleDialoguePuzzle(input) {
    if (!currentDialogue) return false;

    let choice = null;
    const options = currentDialogue.options || currentDialogue;
    const optionKey = Object.keys(options).find(key => key.toLowerCase() === input);

    if (optionKey) choice = options[optionKey];
    else if (input === 'continue' && currentDialogue.nextState) choice = currentDialogue.nextState;

    if (choice) {
        if (typeof choice === 'string') {
            if (choice.includes('.')) navigateToState(choice);
            else if (getCurrentState().dialogue[choice]) currentDialogue = getCurrentState().dialogue[choice];
            return true;
        }

        lastResponse = choice.response || choice.text;
        if (choice.onChoose) choice.onChoose();
        if (choice.onEnter) choice.onEnter();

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

function processInput() {
    const input = userInput.value.toLowerCase().trim();
    if (!input) return;

    const logEntry = document.createElement('div');
    logEntry.textContent = `> ${input}`;
    chronicleLog.prepend(logEntry);

    let handled = handleOption(input);
    if (!handled) handled = handleCommand(input);
    if (!handled) handled = handleDialoguePuzzle(input);
    if (!handled) handled = handleCrafting(input);

    if (!handled) {
        lastResponse = "Unknown command. Use the provided options or global commands like 'listen'.";
        updateStory();
    } else {
        userInput.value = '';
        updateStats();
        updateMemory();
        updateJournal();
        updateStory();
    }
}

function updateStory() {
    story.innerHTML = '';

    if (lastResponse) {
        const p = document.createElement('p');
        p.className = 'dialogue-response';
        p.textContent = lastResponse;
        story.appendChild(p);

        const feedbackEntry = document.createElement('div');
        feedbackEntry.textContent = lastResponse;
        feedbackEntry.style.fontSize = '0.85em';
        feedbackEntry.style.color = '#00ffcc';
        chronicleLog.prepend(feedbackEntry);

        lastResponse = null;
    }

    const currentState = getCurrentState();
    if (currentState) {
        const p = document.createElement('p');
        let options;

        if (currentDialogue) {
            p.textContent = currentDialogue.text;
            options = currentDialogue.options;
            if (!options && currentDialogue.nextState) options = { 'continue': currentDialogue.nextState };
        } else {
            p.textContent = currentState.text;
            options = currentState.options;
        }

        story.appendChild(p);

        if (options) {
            const ul = document.createElement('ul');
            for (const option in options) {
                const li = document.createElement('li');
                const a = document.createElement('a');
                a.href = '#';
                a.textContent = option;
                a.onclick = (e) => {
                    e.preventDefault();
                    userInput.value = option;
                    processInput();
                };
                li.appendChild(a);
                ul.appendChild(li);
            }
            story.appendChild(ul);
        }
    }
}

submitButton.addEventListener('click', processInput);
userInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') processInput(); });

navigateToState('core.start');
