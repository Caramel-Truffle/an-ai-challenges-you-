const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const statsExtraDisplay = document.getElementById('stats-extra');
const inventoryDisplay = document.getElementById('inventory-display');
const memoryDisplay = document.getElementById('memory');
const journalDisplay = document.getElementById('journal-display');
const chronicleLog = document.getElementById('chronicle-log');

// Game State Variables
let gameState = 'core.start';
let inventory = [];
let paradoxScore = 0;
let suspicion = 0;
let memory = [];
let journal = [];
let lastResponse = null;
let currentDialogue = null;

// New State Variables for Advanced Mechanics
let noiseLevel = 0;
let syncLevel = 0;
let rumorsCollected = [];
let antagonistLocation = 'future.tech_lab';
let isNavigating = false;
let pendingDestination = null;

const antagonistPossibleLocations = [
    'dino.intro', 'dino.strange_clearing',
    'past.intro', 'past.monastery', 'past.tavern',
    'future.intro', 'future.cyber_market', 'future.tech_lab'
];

// Helper Functions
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

function resetGame() {
    location.reload();
}

function navigateToState(statePath) {
    const [period, state] = statePath.split('.');
    if (gameData[period] && gameData[period][state]) {
        // Inter-era travel logic
        const currentPeriod = gameState.split('.')[0];
        if (currentPeriod !== period && currentPeriod !== 'core' && period !== 'core') {
            pendingDestination = statePath;
            gameState = 'core.vortex';
            syncLevel = 0;
            updateStory();
            return;
        }

        gameState = statePath;
        currentDialogue = null;
        isNavigating = true;

        // Apply theme
        const gameContainer = document.getElementById('game-container');
        gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
        if (period === 'dino') gameContainer.classList.add('dino-theme');
        else if (period === 'past') gameContainer.classList.add('past-theme');
        else if (period === 'future') gameContainer.classList.add('future-theme');

        const newState = gameData[period][state];
        if (newState.onEnter) {
            newState.onEnter();
        }

        // Guard against state change in onEnter
        if (gameState !== statePath) return;

        if (newState.dialogue && !newState.options) {
            currentDialogue = newState.dialogue.start;
        }

        // Prehistoric mechanics
        if (statePath === 'dino.tall_grass') {
            if (!pendingDestination || !pendingDestination.startsWith('dino.tall_grass')) {
                noiseLevel = 0;
            }
        }

        // Future era mechanics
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
    }
}

function getCurrentState() {
    const [period, state] = gameState.split('.');
    return gameData[period] ? gameData[period][state] : null;
}

function updateStats() {
    paradoxScoreDisplay.textContent = `Paradox Score: ${paradoxScore}`;
    suspicionDisplay.textContent = `Suspicion: ${suspicion}%`;

    let extra = "";
    if (gameState.startsWith('dino.tall_grass')) extra = `Noise: ${noiseLevel}/3`;
    if (gameState === 'core.vortex') extra = `Sync: ${syncLevel}%`;
    if (suspicion > 50) extra += ` [!] THRNE: ${antagonistLocation.split('.')[0].toUpperCase()}`;

    statsExtraDisplay.textContent = extra;

    const gameContainer = document.getElementById('game-container');
    if (paradoxScore >= 50) gameContainer.classList.add('paradox-glitch');
    else gameContainer.classList.remove('paradox-glitch');

    if (paradoxScore >= 100) navigateToState('core.paradox_ending');
    else if (suspicion >= 100 && !gameState.includes('encounter') && !gameState.includes('ending')) {
        navigateToState('future.antagonist_encounter');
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

const commands = {
    'use temporal dust': () => {
        if (removeItem('temporal dust')) {
            paradoxScore = Math.max(0, paradoxScore - 30);
            lastResponse = "The temporal dust stabilizes the local timeline.";
        }
    },
    'use decoy': () => {
        if (removeItem('Stealth Decoy')) {
            suspicion = Math.max(0, suspicion - 40);
            lastResponse = "The decoy draws attention away from you.";
        }
    },
    'listen': () => {
        if (gameState.startsWith('dino.tall_grass')) {
            lastResponse = "You focus on the rustling... " + (noiseLevel > 1 ? "Something is very close." : "You seem safe for now.");
        } else {
            lastResponse = "You hear nothing out of the ordinary.";
        }
    },
    'activate cores': () => {
        const hasCores = hasItem('Temporal Core (Dino)') && hasItem('Temporal Core (Past)') && hasItem('Temporal Core (Future)');
        if (hasCores && (gameState === 'core.start' || gameState === 'core.sphere')) {
            navigateToState('core.rift_1');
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
    if (!currentState || !currentState.options) return false;

    const optionKey = Object.keys(currentState.options).find(k => k.toLowerCase() === input);
    if (optionKey) {
        const choice = currentState.options[optionKey];
        if (typeof choice === 'function') {
            const next = choice();
            if (typeof next === 'string') navigateToState(next);
        } else {
            navigateToState(choice);
        }
        return true;
    }
    return false;
}

function handleDialoguePuzzle(input) {
    const activeDialogue = currentDialogue || (getCurrentState() && getCurrentState().dialogue);
    if (!activeDialogue) return false;

    const source = currentDialogue || activeDialogue;
    let choice = null;

    if (source.options) {
        const key = Object.keys(source.options).find(k => k.toLowerCase() === input);
        if (key) choice = source.options[key];
    } else {
        const key = Object.keys(source).find(k => k.toLowerCase() === input);
        if (key) choice = source[key];
    }

    if (!choice && input === 'continue' && source.nextState) choice = source.nextState;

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

    isNavigating = false;
    const logEntry = document.createElement('div');
    logEntry.textContent = `> ${input}`;
    chronicleLog.prepend(logEntry);

    let handled = handleOption(input);
    if (!handled) handled = handleCommand(input);
    if (!handled) handled = handleDialoguePuzzle(input);
    if (!handled) handled = handleCrafting(input);
    if (!handled) handled = handlePuzzleInput(input);

    userInput.value = '';
    if (handled) {
        if (lastResponse) {
            const respEntry = document.createElement('div');
            respEntry.textContent = `[RESULT]: ${lastResponse}`;
            chronicleLog.prepend(respEntry);
        }
        if (!isNavigating) updateStory();
    } else {
        const errEntry = document.createElement('div');
        errEntry.style.color = 'var(--error-color)';
        errEntry.textContent = `[ERROR]: Command '${input}' not recognized.`;
        chronicleLog.prepend(errEntry);
    }
    updateStats();
}

function updateStory() {
    story.innerHTML = '';
    if (lastResponse) {
        const p = document.createElement('p');
        p.style.color = 'var(--accent-color)';
        p.textContent = lastResponse;
        story.appendChild(p);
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
            for (const opt in options) {
                const li = document.createElement('li');
                const a = document.createElement('a');
                a.href = '#';
                a.textContent = opt;
                a.onclick = (e) => { e.preventDefault(); userInput.value = opt; processInput(); };
                li.appendChild(a);
                ul.appendChild(li);
            }
            story.appendChild(ul);
        }
    }
}

function triggerParadoxEvent() {
    if (paradoxScore > 20 && Math.random() < (paradoxScore / 200)) {
        const events = [
            "A ripple in time causes your vision to flicker.",
            "You hear a voice from a timeline that no longer exists.",
            "The ground beneath you feels momentarily solid, then ethereal.",
            "For a second, you see a version of yourself walking the other way."
        ];
        const event = events[Math.floor(Math.random() * events.length)];
        lastResponse = (lastResponse ? lastResponse + " " : "") + event;
        paradoxScore += 5;
    }
}

function moveAntagonist() {
    const currentIndex = antagonistPossibleLocations.indexOf(antagonistLocation);
    let nextIndex;
    do {
        nextIndex = Math.floor(Math.random() * antagonistPossibleLocations.length);
    } while (nextIndex === currentIndex);
    antagonistLocation = antagonistPossibleLocations[nextIndex];
}

const craftingRecipes = {
    'stabilizing agent': ['pulsating crystal', 'temporal dust'],
    'temporal stabilizer': ['ancient cpu', 'stabilizing agent', 'prehistoric sap']
};

function handleCrafting(input) {
    if (input.startsWith('craft ')) {
        const itemToCraft = input.replace('craft ', '').toLowerCase();
        const ingredients = craftingRecipes[itemToCraft];

        if (ingredients) {
            const hasAll = ingredients.every(ing => hasItem(ing));
            if (hasAll) {
                ingredients.forEach(ing => removeItem(ing));
                inventory.push(itemToCraft.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '));
                lastResponse = "You successfully crafted: " + itemToCraft.toUpperCase();
                return true;
            } else {
                lastResponse = "Missing ingredients for " + itemToCraft.toUpperCase() + ". You need: " + ingredients.join(', ');
                return true;
            }
        }
    }
    return false;
}

function handlePuzzleInput(input) {
    const currentState = getCurrentState();
    if (currentState && currentState.puzzle) {
        if (input === currentState.puzzle.answer.toString().toLowerCase()) {
            lastResponse = currentState.puzzle.successResponse;
            navigateToState(currentState.puzzle.nextState);
            return true;
        } else {
            lastResponse = "Incorrect input. The system remains locked.";
            return true;
        }
    }
    return false;
}

submitButton.addEventListener('click', processInput);
userInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') processInput(); });

navigateToState('core.start');
