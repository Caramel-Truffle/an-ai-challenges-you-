const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const memoryList = document.getElementById('memory-list');
const journalList = document.getElementById('journal-list');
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
let isNavigating = false;

// Global game state variables for era mechanics
window.noiseLevel = 0;
window.syncLevel = 0;
window.pendingDestination = null;

function navigateToState(statePath) {
    const [period, state] = statePath.split('.');
    if (gameData[period] && gameData[period][state]) {
        isNavigating = true;

        // Vortex logic: Era travel requires synchronization
        const currentPeriod = gameState.split('.')[0];
        if (currentPeriod !== period && period !== 'core' && currentPeriod !== 'core') {
            window.pendingDestination = statePath;
            window.syncLevel = 0;
            navigateToState('core.vortex');
            return;
        }

        gameState = statePath;
        currentDialogue = null;

        // Apply theme
        const gameContainer = document.getElementById('game-container');
        gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
        if (period === 'dino') gameContainer.classList.add('dino-theme');
        else if (period === 'past') gameContainer.classList.add('past-theme');
        else if (period === 'future') gameContainer.classList.add('future-theme');

        const newState = gameData[period][state];

        // Dino mechanics: Reset noise if entering tall grass for first time
        if (state === 'tall_grass' && !gameState.startsWith('dino.tall_grass')) {
            window.noiseLevel = 0;
        }

        if (newState.onEnter) {
            newState.onEnter();
        }

        // State-change guard: If onEnter redirected us, don't proceed with this state
        if (gameState !== statePath) return;

        if (newState.dialogue && !newState.options) {
            currentDialogue = newState.dialogue.start;
        }

        // Future mechanics: Increment suspicion
        if (period === 'future' && state !== 'intro' && !state.includes('fail')) {
            suspicion = Math.min(100, suspicion + 5);
        }

        // Random Paradox Events
        if (paradoxScore > 30 && Math.random() < (paradoxScore / 200) && !state.includes('ending')) {
            triggerParadoxEvent();
        }

        moveAntagonist();
        updateStats();
        updateInventory();
        updateJournal();
        updateMemory();
        updateStory();
    } else {
        console.error(`State not found: ${statePath}`);
    }
}

function getCurrentState() {
    const [period, state] = gameState.split('.');
    return gameData[period][state];
}

function moveAntagonist() {
    const locations = [
        'dino.intro', 'dino.strange_clearing',
        'past.intro', 'past.monastery', 'past.tavern',
        'future.intro', 'future.cyber_market', 'future.tech_lab'
    ];
    window.antagonistLocation = locations[Math.floor(Math.random() * locations.length)];
}

function triggerParadoxEvent() {
    const events = [
        "The colors around you bleed for a moment.",
        "You hear your own voice whispering from a corner.",
        "The ground feels soft, like treading on liquid.",
        "For a split second, everyone around you freezes.",
        "A shadow that isn't yours follows you."
    ];
    const event = events[Math.floor(Math.random() * events.length)];
    lastResponse = (lastResponse ? lastResponse + " " : "") + event;
}

function updateStats() {
    paradoxScoreDisplay.textContent = `Paradox: ${paradoxScore}`;
    suspicionDisplay.textContent = `Suspicion: ${suspicion}%`;

    statsExtra.innerHTML = '';
    if (gameState.startsWith('dino.tall_grass')) {
        statsExtra.textContent = `Noise Level: ${window.noiseLevel}/3`;
    } else if (gameState === 'core.vortex') {
        statsExtra.textContent = `Sync Level: ${window.syncLevel}%`;
    }

    const gameContainer = document.getElementById('game-container');
    if (paradoxScore >= 50) gameContainer.classList.add('paradox-glitch');
    else gameContainer.classList.remove('paradox-glitch');

    if (paradoxScore >= 100) navigateToState('core.paradox_ending');
    else if (suspicion >= 100) navigateToState('future.antagonist_encounter');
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

function updateMemory() {
    memoryList.innerHTML = '';
    memory.forEach(frag => {
        const li = document.createElement('li');
        li.textContent = frag;
        memoryList.appendChild(li);
    });
}

function addToChronicle(command, response) {
    const p = document.createElement('p');
    p.innerHTML = `<strong>> ${command}</strong>: ${response || 'Command executed.'}`;
    chronicleLog.prepend(p);
}

const commands = {
    'use temporal dust': () => {
        if (hasItem('temporal dust')) {
            paradoxScore = Math.max(0, paradoxScore - 30);
            removeItem('temporal dust');
            return "You scatter the shimmering dust. The air stabilizes, and the temporal ripples subside.";
        }
        return "You don't have any temporal dust.";
    },
    'use stabilizer': () => {
        if (hasItem('temporal stabilizer')) {
            paradoxScore = 0;
            removeItem('temporal stabilizer');
            inventory.push('stabilizer used');
            return "The stabilizer hums, anchoring your existence. The paradox score drops to zero.";
        }
        return "You don't have a temporal stabilizer.";
    },
    'inspect pedestal': () => {
        if (gameState === 'core.start') {
            navigateToState('core.initialization');
            return "You lean in to examine the pedestal's base.";
        }
    },
    'calibrate chronos': () => {
        if (gameState === 'core.initialization') {
            window.calibrated = true;
            navigateToState('core.sphere');
            return "Neural calibration complete. The sphere is now responsive.";
        }
    },
    'activate cores': () => {
        const hasAllCores = hasItem('Temporal Core (Dino)') &&
                          hasItem('Temporal Core (Past)') &&
                          hasItem('Temporal Core (Future)');
        const knowsMotive = journal.some(j => j.toLowerCase().includes('thorne') && j.toLowerCase().includes('daughter'));

        if (hasAllCores && knowsMotive) {
            navigateToState('core.rift_1');
            return "The three cores synchronize with the Sphere. Reality begins to bleed.";
        }
        return "The Sphere pulses weakly. You are missing components or understanding.";
    }
};

const craftingRecipes = {
    'stabilizing agent': {
        ingredients: ['Pulsating Crystal', 'temporal dust'],
        result: 'Stabilizing Agent'
    },
    'temporal stabilizer': {
        ingredients: ['ancient cpu', 'Stabilizing Agent', 'Prehistoric Sap'],
        result: 'temporal stabilizer'
    }
};

function handleCrafting(input) {
    if (!input.startsWith('craft ')) return false;
    const target = input.replace('craft ', '');
    const recipe = craftingRecipes[target];

    if (recipe) {
        const hasAll = recipe.ingredients.every(ing => hasItem(ing));
        if (hasAll) {
            recipe.ingredients.forEach(ing => removeItem(ing));
            inventory.push(recipe.result);
            lastResponse = `Success! You have crafted: ${recipe.result}`;
            return true;
        } else {
            lastResponse = `Missing ingredients for ${target}. Needs: ${recipe.ingredients.join(', ')}`;
            return true;
        }
    }
    return false;
}

function hasItem(name) {
    return inventory.some(i => i.toLowerCase() === name.toLowerCase());
}

function removeItem(name) {
    const index = inventory.findIndex(i => i.toLowerCase() === name.toLowerCase());
    if (index > -1) inventory.splice(index, 1);
}

function processInput() {
    const input = userInput.value.toLowerCase().trim();
    if (!input) return;

    const existingError = story.querySelector('.error-message');
    if (existingError) existingError.remove();

    isNavigating = false;
    let handled = false;

    // Dialogue puzzles
    if (currentDialogue) {
        handled = handleDialoguePuzzle(input);
    }

    // Free text puzzles
    const state = getCurrentState();
    if (!handled && state && state.puzzle) {
        if (input === state.puzzle.answer.toString().toLowerCase()) {
            lastResponse = state.puzzle.successResponse;
            if (state.puzzle.nextState) navigateToState(state.puzzle.nextState);
            handled = true;
        }
    }

    if (!handled) handled = handleOption(input);
    if (!handled) handled = handleCommand(input);
    if (!handled) handled = handleCrafting(input);

    if (!handled) {
        const p = document.createElement('p');
        p.className = 'error-message';
        p.textContent = 'Unrecognized command.';
        story.appendChild(p);
    } else {
        // Capture response for log before updateStory potentially clears it
        const responseForLog = lastResponse || (isNavigating ? "Navigating..." : "Action confirmed.");
        addToChronicle(input, responseForLog);

        userInput.value = '';
        if (!isNavigating) {
            updateStats();
            updateInventory();
            updateJournal();
            updateMemory();
            updateStory();
        }
    }
}

function handleCommand(input) {
    if (commands[input]) {
        const resp = commands[input]();
        if (resp) lastResponse = resp;
        return true;
    }
    return false;
}

function handleOption(input) {
    const currentState = getCurrentState();
    if (currentState.options) {
        const key = Object.keys(currentState.options).find(k => k.toLowerCase() === input);
        if (key) {
            let next = currentState.options[key];
            if (typeof next === 'function') next = next();
            if (next === 'start') location.reload();
            else navigateToState(next);
            return true;
        }
    }
    return false;
}

function handleDialoguePuzzle(input) {
    const options = currentDialogue.options || (currentDialogue.nextState ? { 'continue': currentDialogue.nextState } : null);
    if (!options) return false;

    const key = Object.keys(options).find(k => k.toLowerCase() === input);
    if (key) {
        const choice = options[key];
        if (typeof choice === 'string') {
            if (choice.includes('.')) navigateToState(choice);
            else currentDialogue = getCurrentState().dialogue[choice];
        } else {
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
        }
        return true;
    }
    return false;
}

function updateStory() {
    story.innerHTML = '';
    if (lastResponse) {
        const p = document.createElement('p');
        p.style.color = 'var(--accent-color)';
        p.style.fontStyle = 'italic';
        p.textContent = lastResponse;
        story.appendChild(p);
        lastResponse = null;
    }

    const state = getCurrentState();
    const p = document.createElement('p');
    let options;

    if (currentDialogue) {
        p.textContent = currentDialogue.text;
        options = currentDialogue.options || (currentDialogue.nextState ? { 'continue': currentDialogue.nextState } : null);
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
