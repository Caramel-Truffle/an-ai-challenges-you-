const storyText = document.getElementById('story-text');
const lastResponseDisplay = document.getElementById('last-response');
const optionsContainer = document.getElementById('options-container');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const paradoxBar = document.getElementById('paradox-bar');
const suspicionBar = document.getElementById('suspicion-bar');
const inventoryList = document.getElementById('inventory-list');
const journalList = document.getElementById('journal-list');
const chronicleLog = document.getElementById('chronicle-log');
const statsExtra = document.getElementById('stats-extra');

let gameState = '';
let inventory = [];
let paradoxScore = 0;
let suspicion = 0;
let journal = [];
let lastResponse = null;
let currentDialogue = null;
let isNavigating = false;

// Global state variables for specific mechanics
window.pendingDestination = null;
window.syncLevel = 0;
window.noiseLevel = 0;

function navigateToState(statePath) {
    const [oldPeriod] = gameState.split('.');
    const [newPeriod, state] = statePath.split('.');

    // Era-to-era travel redirection (except core)
    if (oldPeriod !== 'core' && newPeriod !== 'core' && oldPeriod !== newPeriod && statePath !== 'core.vortex' && oldPeriod !== "") {
        window.pendingDestination = statePath;
        window.syncLevel = 0;
        navigateToState('core.vortex');
        return;
    }

    if (gameData[newPeriod] && gameData[newPeriod][state]) {
        gameState = statePath;
        currentDialogue = null;
        isNavigating = true;

        // Apply theme
        const gameContainer = document.getElementById('game-container');
        gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
        if (newPeriod === 'dino') gameContainer.classList.add('dino-theme');
        else if (newPeriod === 'past') gameContainer.classList.add('past-theme');
        else if (newPeriod === 'future') gameContainer.classList.add('future-theme');

        const newState = gameData[newPeriod][state];

        // Reset noise when entering tall grass fresh
        if (statePath === 'dino.tall_grass' && !gameState.startsWith('dino.tall_grass')) {
            window.noiseLevel = 0;
        }

        if (newState.onEnter) {
            newState.onEnter();
        }

        // Guard against double-navigation in onEnter
        if (gameState !== statePath) return;

        // Auto-increment suspicion in future
        if (newPeriod === 'future' && state !== 'intro' && !state.includes('fail')) {
            suspicion = Math.min(100, suspicion + 2);
        }

        moveAntagonist();
        triggerParadoxEvent();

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
    return gameData[period][state];
}

function updateStats() {
    paradoxScoreDisplay.textContent = paradoxScore;
    suspicionDisplay.textContent = `${suspicion}%`;
    paradoxBar.style.width = `${paradoxScore}%`;
    suspicionBar.style.width = `${suspicion}%`;

    const gameContainer = document.getElementById('game-container');
    if (paradoxScore >= 50) gameContainer.classList.add('paradox-glitch');
    else gameContainer.classList.remove('paradox-glitch');

    // Update era-specific stats
    statsExtra.innerHTML = '';
    if (gameState.startsWith('dino')) {
        statsExtra.innerHTML = `<div>NOISE_LEVEL: ${window.noiseLevel}/3</div>`;
    } else if (gameState === 'core.vortex') {
        statsExtra.innerHTML = `<div>SYNC_LEVEL: ${window.syncLevel}%</div>`;
    } else if (gameState.startsWith('past')) {
        // Assume reputation exists if we add it later
        if (window.reputation !== undefined) {
            statsExtra.innerHTML = `<div>REPUTATION: ${window.reputation}</div>`;
        }
    }

    if (paradoxScore >= 100) navigateToState('core.paradox_ending');
    else if (suspicion >= 100 && !gameState.includes('ending')) navigateToState('core.antagonist_wins_ending');
}

function updateInventory() {
    inventoryList.innerHTML = '';
    inventory.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        inventoryList.appendChild(li);
    });
}

function updateJournal() {
    journalList.innerHTML = '';
    journal.forEach(entry => {
        const li = document.createElement('li');
        li.textContent = entry;
        journalList.appendChild(li);
    });
}

function addChronicle(text) {
    const entry = document.createElement('div');
    entry.textContent = `> ${text}`;
    chronicleLog.prepend(entry);
}

const commands = {
    'listen': () => {
        const state = getCurrentState();
        if (gameState.startsWith('dino.tall_grass')) {
            lastResponse = "You hold your breath and listen. The wind rustles the grass, but you can hear a distinct rhythmic thumping to the " + (Math.random() > 0.5 ? "left" : "right") + ".";
        } else {
            lastResponse = "You hear the ambient sounds of the era, but nothing out of the ordinary.";
        }
    },
    'activate cores': () => {
        const hasDino = inventory.includes('Temporal Core (Dino)');
        const hasPast = inventory.includes('Temporal Core (Past)');
        const hasFuture = inventory.includes('Temporal Core (Future)');

        if (hasDino && hasPast && hasFuture) {
            // Check for the "Thorne's daughter" motive clue in journal
            const knowsMotive = journal.some(entry => entry.toLowerCase().includes('thorne') && entry.toLowerCase().includes('daughter'));
            if (knowsMotive) {
                navigateToState('core.rift_1');
            } else {
                lastResponse = "The Cores pulse in unison, but the Sphere remains inert. You lack the critical context to bridge the rift.";
            }
        } else {
            lastResponse = "You do not possess all three Temporal Cores.";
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
    if (!currentState.options) return false;

    const optionKey = Object.keys(currentState.options).find(key => key.toLowerCase() === input);
    if (optionKey) {
        const choice = currentState.options[optionKey];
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
    const state = getCurrentState();
    if (!state.dialogue) return false;

    const dialogue = currentDialogue || state.dialogue.start || state.dialogue;
    const optionKey = Object.keys(dialogue.options || dialogue).find(key => key.toLowerCase() === input);

    if (optionKey) {
        const choice = (dialogue.options || dialogue)[optionKey];
        if (typeof choice === 'string') {
            if (choice.includes('.')) navigateToState(choice);
            else currentDialogue = state.dialogue[choice];
        } else {
            lastResponse = choice.response || choice.text;
            if (choice.onChoose) choice.onChoose();
            if (choice.nextState) {
                if (choice.nextState.includes('.')) navigateToState(choice.nextState);
                else currentDialogue = state.dialogue[choice.nextState];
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
    if (state.puzzle) {
        if (input === state.puzzle.answer.toLowerCase()) {
            lastResponse = state.puzzle.successResponse;
            navigateToState(state.puzzle.nextState);
            return true;
        } else {
            lastResponse = "Incorrect input. System rejected.";
            return true;
        }
    }
    return false;
}

function processInput() {
    const input = userInput.value.toLowerCase().trim();
    if (!input) return;

    isNavigating = false;
    let handled = handleOption(input);
    if (!handled) handled = handleCommand(input);
    if (!handled) handled = handleDialoguePuzzle(input);
    if (!handled) handled = handleCrafting();
    if (!handled) handled = handlePuzzleInput(input);

    if (handled) {
        addChronicle(input);
        userInput.value = '';
        if (!isNavigating) {
            updateStory();
            updateStats();
        }
    } else {
        lastResponse = "Command not recognized.";
        updateStory();
    }
}

function updateStory() {
    lastResponseDisplay.textContent = lastResponse || "";
    lastResponse = null;

    const state = getCurrentState();
    const activeText = currentDialogue ? (currentDialogue.text || currentDialogue) : state.text;
    storyText.textContent = activeText;

    optionsContainer.innerHTML = '';
    const optionsSource = currentDialogue ? (currentDialogue.options || (typeof currentDialogue === 'object' ? currentDialogue : null)) : state.options;

    if (optionsSource && typeof optionsSource === 'object') {
        const ul = document.createElement('ul');
        for (const opt in optionsSource) {
            if (opt === 'text' || opt === 'response' || opt === 'nextState' || opt === 'onChoose') continue;
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = "#";
            a.textContent = `[ ${opt.toUpperCase()} ]`;
            a.dataset.option = opt;
            a.onclick = (e) => {
                e.preventDefault();
                userInput.value = opt;
                processInput();
            };
            li.appendChild(a);
            ul.appendChild(li);
        }
        optionsContainer.appendChild(ul);
    }
}

function handleCrafting() {
    // Hidden auto-crafting or interactions can be added here
}

function moveAntagonist() {
    // Hidden mechanic: higher paradox increases suspicion randomly
    if (paradoxScore > 20 && Math.random() < 0.2) {
        suspicion = Math.min(100, suspicion + 5);
    }
}

function triggerParadoxEvent() {
    if (paradoxScore > 40 && Math.random() < 0.15) {
        const events = [
            "A localized time loop causes you to repeat your last few seconds.",
            "Colors bleed from the environment for a moment.",
            "You hear your own voice whispering from a future that hasn't happened yet."
        ];
        const event = events[Math.floor(Math.random() * events.length)];
        lastResponse = (lastResponse ? lastResponse + " " : "") + "[PARADOX] " + event;
    }
}

submitButton.onclick = processInput;
userInput.onkeydown = (e) => { if (e.key === 'Enter') processInput(); };

// Helper for gameData logic
window.hasItem = (item) => inventory.includes(item);
window.takeItem = (item) => { if (!inventory.includes(item)) inventory.push(item); };

navigateToState('core.start');
