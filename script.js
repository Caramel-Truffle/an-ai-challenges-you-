const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const reputationDisplay = document.getElementById('reputation-level');
const statsExtraDisplay = document.getElementById('stats-extra');
const journalDisplay = document.getElementById('journal-display');
const inventoryDisplay = document.getElementById('inventory-display');
const chronicleLog = document.getElementById('chronicle-log');

let gameState = 'core.start';
let inventory = [];
let paradoxScore = 0;
let suspicion = 0;
let reputation = 0;
let journal = [];
let lastResponse = null;
let currentDialogue = null;
let noiseLevel = 0;
let calibrated = false;
let antagonistLocation = 'future.tech_lab';
let isNavigating = false;
let pendingDestination = null;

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
    reputationDisplay.textContent = `Reputation: ${reputation}`;

    const [period, state] = gameState.split('.');
    statsExtraDisplay.textContent = '';
    if (gameState.startsWith('dino.tall_grass')) {
        statsExtraDisplay.textContent = `Noise Level: ${noiseLevel}/3`;
    } else if (gameState === 'core.vortex') {
        statsExtraDisplay.textContent = `Temporal Sync: Required`;
    } else if (suspicion > 50) {
        statsExtraDisplay.textContent = `Warning: Antagonist detected in ${antagonistLocation}`;
    }

    const gameContainer = document.getElementById('game-container');
    if (paradoxScore >= 50) {
        gameContainer.classList.add('paradox-glitch');
    } else {
        gameContainer.classList.remove('paradox-glitch');
    }

    updateInventory();
    updateJournal();
    checkGameOver();
}

function updateInventory() {
    inventoryDisplay.innerHTML = '';
    const strong = document.createElement('strong');
    strong.textContent = 'Inventory: ';
    inventoryDisplay.appendChild(strong);
    inventoryDisplay.appendChild(document.createTextNode(inventory.length > 0 ? inventory.join(', ') : 'Empty'));
}

function updateJournal() {
    journalDisplay.innerHTML = '';
    const strong = document.createElement('strong');
    strong.textContent = 'Journal: ';
    journalDisplay.appendChild(strong);
    journalDisplay.appendChild(document.createTextNode(journal.length > 0 ? journal.join(' | ') : 'No notes.'));
}

function logToChronicle(message) {
    if (!message) return;
    const entry = document.createElement('div');
    entry.className = 'chronicle-entry';
    entry.textContent = `> ${message}`;
    chronicleLog.prepend(entry);
    if (chronicleLog.childNodes.length > 10) {
        chronicleLog.removeChild(chronicleLog.lastChild);
    }
}

function checkGameOver() {
    if (paradoxScore >= 100 && !gameState.includes('ending')) {
        navigateToState('core.paradox_ending');
    } else if (suspicion >= 100 && !gameState.includes('ending') && !gameState.includes('antagonist_encounter')) {
        navigateToState('future.antagonist_encounter');
    }
}

function moveAntagonist() {
    const locations = [
        'dino.intro', 'dino.strange_clearing',
        'past.intro', 'past.monastery', 'past.tavern',
        'future.intro', 'future.cyber_market', 'future.tech_lab'
    ];
    antagonistLocation = locations[Math.floor(Math.random() * locations.length)];
}

function triggerParadoxEvent() {
    if (paradoxScore > 20 && Math.random() < (paradoxScore / 200)) {
        const events = [
            "The ground beneath you ripples like water for a moment.",
            "You hear your own voice whispering from a shadow behind you.",
            "The colors of the world suddenly invert, then snap back.",
            "A small object from your inventory briefly disappears and reappears.",
            "Time seems to slow down, every breath taking an eternity."
        ];
        lastResponse = `[PARADOX EVENT] ${events[Math.floor(Math.random() * events.length)]}`;
        logToChronicle(lastResponse);
    }
}

function navigateToState(statePath) {
    const [period, state] = statePath.split('.');
    if (gameData[period] && gameData[period][state]) {
        isNavigating = true;
        const prevState = gameState;
        gameState = statePath;
        currentDialogue = null;

        const gameContainer = document.getElementById('game-container');
        gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
        if (period === 'dino') gameContainer.classList.add('dino-theme');
        else if (period === 'past') gameContainer.classList.add('past-theme');
        else if (period === 'future') gameContainer.classList.add('future-theme');

        const newState = gameData[period][state];

        // Stealth reset logic
        if (statePath === 'dino.tall_grass' && !prevState.startsWith('dino.tall_grass')) {
            noiseLevel = 0;
        }

        if (newState.onEnter) {
            newState.onEnter();
        }

        if (period === 'future' && state !== 'intro' && !state.includes('fail')) {
            suspicion = Math.min(100, suspicion + 5);
        }

        if (!state.includes('ending') && !state.includes('fail')) {
            moveAntagonist();
            triggerParadoxEvent();
        }

        updateStats();
        updateStory();
    } else {
        console.error(`State not found: ${statePath}`);
    }
}

const craftingRecipes = {
    'stabilizing agent': ['Pulsating Crystal', 'temporal dust'],
    'temporal stabilizer': ['ancient cpu', 'stabilizing agent', 'Prehistoric Sap']
};

function handleCrafting(input) {
    if (!input.startsWith('craft ')) return false;
    const itemToCraft = input.replace('craft ', '').trim();

    if (craftingRecipes[itemToCraft]) {
        const ingredients = craftingRecipes[itemToCraft];
        const hasAll = ingredients.every(ing => hasItem(ing));

        if (hasAll) {
            ingredients.forEach(ing => removeItem(ing));
            inventory.push(itemToCraft);
            lastResponse = `Success! You have crafted: ${itemToCraft}.`;
            return true;
        } else {
            lastResponse = `Missing ingredients for ${itemToCraft}. Required: ${ingredients.join(', ')}.`;
            return true;
        }
    }
    return false;
}

function handlePuzzleInput(input) {
    const [period, stateId] = gameState.split('.');
    const state = gameData[period][stateId];
    if (state.puzzle && state.puzzle.solution) {
        if (input === state.puzzle.solution.toString().toLowerCase()) {
            lastResponse = state.puzzle.successResponse || "Correct!";
            navigateToState(state.puzzle.nextState);
            return true;
        } else {
            lastResponse = state.puzzle.failResponse || "Incorrect. Try again.";
            if (state.puzzle.onFail) state.puzzle.onFail();
            updateStats();
            updateStory();
            return true;
        }
    }
    return false;
}

const commands = {
    'use temporal dust': () => {
        if (hasItem('temporal dust')) {
            paradoxScore = Math.max(0, paradoxScore - 30);
            removeItem('temporal dust');
            lastResponse = "You sprinkle the temporal dust. The air settles, and ripples in reality fade.";
        } else {
            lastResponse = "You don't have any temporal dust.";
        }
    },
    'use decoy': () => {
        if (hasItem('Stealth Decoy')) {
            suspicion = Math.max(0, suspicion - 40);
            removeItem('Stealth Decoy');
            lastResponse = "You deploy the decoy. The security drones are momentarily distracted, and your suspicion level drops.";
        } else {
            lastResponse = "You don't have a stealth decoy.";
        }
    },
    'listen': () => {
        if (gameState.startsWith('dino.tall_grass')) {
            const hints = [
                "You hear rustling to the left. It sounds like something big.",
                "You hear heavy breathing and clicking sounds directly ahead. DON'T GO FORWARD.",
                "You hear the wind whistling through the grass and a faint metallic clinking to the right."
            ];
            lastResponse = hints[Math.floor(Math.random() * hints.length)];
        } else {
            lastResponse = "You hear the natural sounds of the era.";
        }
    },
    'calibrate chronos': () => {
        if (gameState === 'core.initialization') {
            calibrated = true;
            lastResponse = "Calibration complete. The Chronos Sphere is now ready for temporal transition.";
            navigateToState('core.sphere');
        } else {
            lastResponse = "You cannot calibrate the sphere here.";
        }
    },
    'sync': () => {
        if (gameState === 'core.vortex' && pendingDestination) {
            lastResponse = "Temporal synchronization successful. Jumping to destination...";
            navigateToState(pendingDestination);
            pendingDestination = null;
        } else {
            lastResponse = "Nothing to sync with.";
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

function getCurrentState() {
    const [period, state] = gameState.split('.');
    return gameData[period][state];
}

function handleOption(input) {
    const currentState = getCurrentState();
    if (!currentState || !currentState.options) return false;

    const optionKey = Object.keys(currentState.options).find(key => key.toLowerCase() === input);
    if (optionKey) {
        let nextState = currentState.options[optionKey];
        if (typeof nextState === 'function') {
            nextState = nextState();
        }
        navigateToState(nextState);
        return true;
    }
    return false;
}

function handleDialoguePuzzle(input) {
    const state = getCurrentState();
    const activeDialogue = currentDialogue || (state && state.dialogue);
    if (!activeDialogue) return false;

    const source = currentDialogue || activeDialogue.start;
    if (!source) return false;

    const options = source.options || source;
    const optionKey = Object.keys(options).find(key => key.toLowerCase() === input);

    if (optionKey) {
        const choice = options[optionKey];
        if (typeof choice === 'string') {
            if (choice.includes('.')) {
                navigateToState(choice);
            } else {
                currentDialogue = state.dialogue[choice];
            }
            return true;
        }

        lastResponse = choice.response || choice.text;
        if (choice.onChoose) choice.onChoose();
        if (choice.nextState) {
            if (choice.nextState.includes('.')) {
                navigateToState(choice.nextState);
            } else {
                currentDialogue = state.dialogue[choice.nextState];
            }
        } else {
            currentDialogue = null;
        }
        return true;
    }

    if (input === 'continue' && source.nextState) {
        if (source.nextState.includes('.')) {
            navigateToState(source.nextState);
        } else {
            currentDialogue = state.dialogue[source.nextState];
        }
        return true;
    }

    return false;
}

function processInput() {
    const input = userInput.value.toLowerCase().trim();
    if (!input) return;

    isNavigating = false;
    let handled = handleCommand(input);
    if (!handled) handled = handleDialoguePuzzle(input);
    if (!handled) handled = handleCrafting(input);
    if (!handled) handled = handlePuzzleInput(input);
    if (!handled) handled = handleOption(input);

    if (handled) {
        logToChronicle(input);
        userInput.value = '';
        if (!isNavigating) {
            updateStats();
            updateStory();
        }
    } else {
        const p = document.createElement('p');
        p.style.color = '#ff4d4d';
        p.textContent = 'Invalid command.';
        story.appendChild(p);
    }
}

function updateStory() {
    story.innerHTML = '';
    if (lastResponse) {
        const p = document.createElement('p');
        p.className = 'response-text';
        p.textContent = lastResponse;
        story.appendChild(p);
        logToChronicle(lastResponse);
        lastResponse = null;
    }

    const state = getCurrentState();
    const content = currentDialogue || state;
    if (content) {
        const p = document.createElement('p');
        p.textContent = content.text;
        story.appendChild(p);

        const options = content.options || (currentDialogue ? null : state.dialogue);
        if (options && typeof options === 'object') {
            const list = document.createElement('ul');
            Object.keys(options).forEach(opt => {
                if (opt === 'start') return;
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
                list.appendChild(li);
            });
            story.appendChild(list);
        } else if (content.nextState) {
            const list = document.createElement('ul');
            const li = document.createElement('li');
            li.innerHTML = '<a href="#" onclick="event.preventDefault(); userInput.value=\'continue\'; processInput();">continue</a>';
            list.appendChild(li);
            story.appendChild(list);
        }
    }
}

submitButton.onclick = processInput;
userInput.onkeydown = (e) => { if (e.key === 'Enter') processInput(); };

updateStats();
updateStory();
navigateToState('core.start');
