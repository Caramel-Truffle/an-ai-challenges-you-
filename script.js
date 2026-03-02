const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const reputationDisplay = document.getElementById('reputation-level');
const statsExtraDisplay = document.getElementById('stats-extra');
const journalList = document.getElementById('journal-list');
const inventoryList = document.getElementById('inventory-list');
const chronicleLog = document.getElementById('chronicle-log');

let gameState = 'core.start';
let inventory = [];
let paradoxScore = 0;
let suspicion = 0;
let reputation = 0;
let noiseLevel = 0;
let syncLevel = 0;
let memory = [];
let journal = [];
let rumorsCollected = [];
let lastResponse = null;
let currentDialogue = null;
let antagonistLocation = 'future.tech_lab';
let isNavigating = false;
let pendingDestination = null;

const craftingRecipes = {
    'temporal stabilizer': ['ancient cpu', 'stabilizing agent', 'Prehistoric Sap'],
    'stabilizing agent': ['Pulsating Crystal', 'temporal dust']
};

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
            "Your hands momentarily become translucent.",
            "A ghostly echo of your own voice whispers a command you haven't given yet.",
            "The colors of the world shift violently for a split second.",
            "You see a version of yourself walking into a building that shouldn't exist yet."
        ];
        logChronicle("Paradox: " + events[Math.floor(Math.random() * events.length)]);
    }
}

function logChronicle(message) {
    const entry = document.createElement('div');
    entry.textContent = `> ${message}`;
    chronicleLog.prepend(entry);
}

function navigateToState(statePath) {
    const [period, state] = statePath.split('.');
    if (gameData[period] && gameData[period][state]) {
        gameState = statePath;
        currentDialogue = null;
        isNavigating = true;

        const gameContainer = document.getElementById('game-container');
        gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
        if (period === 'dino') gameContainer.classList.add('dino-theme');
        else if (period === 'past') gameContainer.classList.add('past-theme');
        else if (period === 'future') gameContainer.classList.add('future-theme');

        const newState = gameData[period][state];

        if (period === 'dino' && state === 'tall_grass') {
            const prevState = memory[memory.length - 1];
            if (!prevState || !prevState.startsWith('dino.tall_grass')) {
                noiseLevel = 0;
            }
        }

        if (newState.onEnter) {
            newState.onEnter();
        }

        if (newState.dialogue && !newState.options) {
            currentDialogue = newState.dialogue.start;
        }

        if (period === 'future' && state !== 'intro' && !state.includes('fail')) {
            suspicion = Math.min(100, suspicion + 5);
        }

        if (!statePath.includes('ending') && !statePath.includes('fail')) {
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

function getCurrentState() {
    const [period, state] = gameState.split('.');
    return gameData[period] ? gameData[period][state] : null;
}

function updateStats() {
    paradoxScoreDisplay.textContent = `Paradox: ${paradoxScore}`;
    suspicionDisplay.textContent = `Suspicion: ${suspicion}%`;
    reputationDisplay.textContent = `Reputation: ${reputation}`;

    const gameContainer = document.getElementById('game-container');
    if (paradoxScore >= 50) gameContainer.classList.add('paradox-glitch');
    else gameContainer.classList.remove('paradox-glitch');

    statsExtraDisplay.textContent = '';
    if (gameState.startsWith('dino.tall_grass')) {
        statsExtraDisplay.textContent = `Noise Level: ${noiseLevel}/3`;
    } else if (gameState === 'core.vortex') {
        statsExtraDisplay.textContent = `Sync: ${syncLevel}%`;
    } else if (suspicion > 50) {
        statsExtraDisplay.textContent = `WARNING: Antagonist signature detected in ${antagonistLocation.split('.')[0]}`;
    }

    checkGameOver();
}

function checkGameOver() {
    if (paradoxScore >= 100 && !gameState.includes('ending')) {
        navigateToState('core.paradox_ending');
    } else if (suspicion >= 100 && !gameState.includes('ending')) {
        if (!gameState.includes('antagonist_encounter')) {
            navigateToState('future.antagonist_encounter');
        }
    }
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
    journal.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        journalList.appendChild(li);
    });
}

function handleCrafting(input) {
    if (input.startsWith('craft ')) {
        const itemToCraft = input.replace('craft ', '').trim();
        const recipe = craftingRecipes[itemToCraft];
        if (recipe) {
            const hasAll = recipe.every(ing => hasItem(ing));
            if (hasAll) {
                recipe.forEach(ing => removeItem(ing));
                inventory.push(itemToCraft);
                lastResponse = `You successfully crafted: ${itemToCraft}.`;
                return true;
            } else {
                lastResponse = `Missing ingredients for ${itemToCraft}. Need: ${recipe.join(', ')}.`;
                return true;
            }
        }
    }
    return false;
}

const commands = {
    'use temporal dust': () => {
        if (removeItem('temporal dust')) {
            paradoxScore = Math.max(0, paradoxScore - 30);
            lastResponse = "The dust settles, stabilizing your presence.";
        }
    },
    'use stabilizer': () => {
        if (removeItem('temporal stabilizer')) {
            paradoxScore = 0;
            inventory.push('stabilizer used');
            lastResponse = "The timeline feels solid and unshakeable.";
        }
    },
    'use decoy': () => {
        if (removeItem('Stealth Decoy')) {
            suspicion = Math.max(0, suspicion - 40);
            lastResponse = "The drones chase a phantom signal.";
        }
    },
    'listen': () => {
        const state = getCurrentState();
        if (state && state.listen) {
            lastResponse = typeof state.listen === 'function' ? state.listen() : state.listen;
        } else {
            lastResponse = "You hear the ambient sounds of the environment.";
        }
    },
    'sync': () => {
        if (gameState === 'core.vortex') {
            syncLevel += 25;
            if (syncLevel >= 100) {
                navigateToState(pendingDestination);
            } else {
                lastResponse = `Syncing... ${syncLevel}%`;
            }
        }
    },
    'use key': () => {
        // If the current state has a specific 'use key' option, let it handle it
        const state = getCurrentState();
        if (state && state.options && state.options['use key']) {
            return false;
        }

        if (hasItem('temporal key')) {
            const hasAllCores = hasItem('Temporal Core (Dino)') && hasItem('Temporal Core (Past)') && hasItem('Temporal Core (Future)');
            const knowsMotive = journal.some(j => j.includes('Elara'));

            if (hasAllCores && knowsMotive) {
                navigateToState('core.rift_1');
            } else if (hasItem('stabilizer used') && hasItem("Elara's Locket")) {
                navigateToState('core.master_of_time_ending');
            } else if (hasItem('temporal dust') && paradoxScore <= 50) {
                navigateToState('core.true_ending');
            } else {
                navigateToState('core.end');
            }
            return true;
        }
        return false;
    }
};

function handleCommand(input) {
    if (commands[input]) {
        const result = commands[input]();
        if (result === false) return false;
        return true;
    }
    return handleCrafting(input);
}

function handleOption(input) {
    const currentState = getCurrentState();
    if (!currentState || !currentState.options) return false;

    const optionKey = Object.keys(currentState.options).find(key => key.toLowerCase() === input);
    if (optionKey) {
        const choice = currentState.options[optionKey];
        if (choice === 'core.start') {
            location.reload();
        } else {
            let nextState = typeof choice === 'function' ? choice() : choice;
            navigateToState(nextState);
        }
        return true;
    }
    return false;
}

function handleDialoguePuzzle(input) {
    const activeDialogue = currentDialogue || (getCurrentState() && getCurrentState().dialogue);
    if (!activeDialogue) return false;

    const dialogueSource = currentDialogue || activeDialogue;
    let choice = null;

    if (dialogueSource.options) {
        const key = Object.keys(dialogueSource.options).find(k => k.toLowerCase() === input);
        if (key) choice = dialogueSource.options[key];
    } else {
        const key = Object.keys(dialogueSource).find(k => k.toLowerCase() === input);
        if (key) choice = dialogueSource[key];
    }

    if (!choice && input === 'continue' && dialogueSource.nextState) {
        choice = dialogueSource.nextState;
    }

    if (choice) {
        if (typeof choice === 'string') {
            if (choice.includes('.')) navigateToState(choice);
            else currentDialogue = getCurrentState().dialogue[choice];
            return true;
        }

        lastResponse = choice.response || choice.text;
        if (choice.onChoose) choice.onChoose();
        if (choice.onEnter) choice.onEnter();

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
    return false;
}

function handlePuzzleInput(input) {
    const state = getCurrentState();
    if (state && state.puzzle) {
        if (input === state.puzzle.answer.toLowerCase()) {
            lastResponse = state.puzzle.successResponse;
            navigateToState(state.puzzle.nextState);
            return true;
        } else {
            lastResponse = state.puzzle.failResponse;
            if (state.puzzle.onFail) state.puzzle.onFail();
            return true;
        }
    }
    return false;
}

function processInput() {
    const input = userInput.value.toLowerCase().trim();
    if (!input) return;

    logChronicle(input);
    isNavigating = false;

    // Check options first to allow state-specific 'use key' or other collisions
    let handled = handleOption(input);
    if (!handled) handled = handleCommand(input);
    if (!handled) handled = handleDialoguePuzzle(input);
    if (!handled) handled = handlePuzzleInput(input);

    if (!handled) {
        const p = document.createElement('p');
        p.style.color = 'var(--paradox-color)';
        p.textContent = 'Unrecognized command.';
        story.appendChild(p);
    } else {
        userInput.value = '';
        if (!isNavigating) {
            updateStats();
            updateJournal();
            updateInventory();
            updateStory();
        }
    }
}

function updateStory() {
    story.innerHTML = '';
    if (lastResponse) {
        const p = document.createElement('p');
        p.className = 'dialogue-response';
        p.textContent = lastResponse;
        story.appendChild(p);
        lastResponse = null;
    }

    const currentState = getCurrentState();
    if (!currentState) return;

    const p = document.createElement('p');
    let options;

    if (currentDialogue) {
        p.textContent = currentDialogue.text;
        options = currentDialogue.options || (currentDialogue.nextState ? { 'continue': currentDialogue.nextState } : null);
    } else {
        p.textContent = currentState.text;
    }

    story.appendChild(p);

    // Always show current state options if not in dialogue
    if (!currentDialogue) {
        options = currentState.options;
    }

    if (options) {
        const ul = document.createElement('ul');
        for (const option in options) {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = '#';
            a.textContent = option;
            a.onclick = (e) => { e.preventDefault(); userInput.value = option; processInput(); };
            li.appendChild(a);
            ul.appendChild(li);
        }
        story.appendChild(ul);
    }
    story.scrollTop = 0;
}

submitButton.onclick = processInput;
userInput.onkeydown = (e) => { if (e.key === 'Enter') processInput(); };

navigateToState('core.start');
