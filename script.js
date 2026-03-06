const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const reputationDisplay = document.getElementById('reputation-level');
const statsExtraDisplay = document.getElementById('stats-extra');
const inventoryDisplay = document.getElementById('inventory');
const journalDisplay = document.getElementById('journal-display');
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
    'stabilizing agent': ['Pulsating Crystal', 'temporal dust'],
    'temporal stabilizer': ['ancient cpu', 'stabilizing agent', 'Prehistoric Sap']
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

function triggerParadoxEvent() {
    if (paradoxScore > 20 && Math.random() < (paradoxScore / 150)) {
        const events = [
            "A ghost of yourself from a failed timeline flickers briefly before you.",
            "The colors of the world invert for a split second.",
            "You hear your own voice whispering a warning from the future.",
            "A small object in your pocket momentarily turns into a prehistoric fern.",
            "The ground beneath you feels like liquid for a heartbeat."
        ];
        const event = events[Math.floor(Math.random() * events.length)];
        lastResponse = (lastResponse ? lastResponse + " " : "") + "[PARADOX EVENT: " + event + "]";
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
            lastResponse = `You lack the components to craft ${itemToCraft}. Missing: ${ingredients.filter(ing => !hasItem(ing)).join(', ')}.`;
            return true;
        }
    }
    return false;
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
        if (newState.onEnter) {
            newState.onEnter();
        }

        if (gameState !== statePath) return;

        if (newState.dialogue && !newState.options) {
            currentDialogue = newState.dialogue.start;
        }

        if (period === 'future' && state !== 'intro' && !state.includes('fail')) {
            suspicion = Math.min(100, suspicion + 5);
        }

        if (statePath === 'dino.tall_grass') {
            noiseLevel = 0;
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
    if (gameData[period] && gameData[period][state]) {
        return gameData[period][state];
    }
    return null;
}

function updateStats() {
    paradoxScoreDisplay.textContent = `Paradox Score: ${paradoxScore}`;
    suspicionDisplay.textContent = `Suspicion: ${suspicion}%`;
    reputationDisplay.textContent = `Reputation: ${reputation}`;

    const gameContainer = document.getElementById('game-container');
    if (paradoxScore >= 50) gameContainer.classList.add('paradox-glitch');
    else gameContainer.classList.remove('paradox-glitch');

    statsExtraDisplay.textContent = '';
    if (gameState.startsWith('dino.tall_grass')) {
        statsExtraDisplay.textContent = `Noise Level: ${noiseLevel}/3`;
    } else if (gameState === 'core.vortex') {
        statsExtraDisplay.textContent = `Sync Level: ${syncLevel}%`;
    } else if (suspicion > 50) {
        statsExtraDisplay.textContent = `WARNING: Antagonist detected in ${antagonistLocation}`;
    }

    checkGameOver();
}

function checkGameOver() {
    if (paradoxScore >= 100 && !gameState.includes('ending')) {
        navigateToState('core.paradox_ending');
    } else if (suspicion >= 100 && !gameState.includes('ending')) {
        navigateToState('future.antagonist_encounter');
    }
}

function updateInventory() {
    inventoryDisplay.innerHTML = '';
    if (inventory.length > 0) {
        const list = document.createElement('ul');
        inventory.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            list.appendChild(li);
        });
        inventoryDisplay.appendChild(list);
    }
}

function updateJournal() {
    journalDisplay.innerHTML = '';
    if (journal.length > 0) {
        const list = document.createElement('ul');
        journal.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            list.appendChild(li);
        });
        journalDisplay.appendChild(list);
    }
}

const commands = {
    'use temporal dust': () => {
        if (hasItem('temporal dust')) {
            paradoxScore = Math.max(0, paradoxScore - 30);
            removeItem('temporal dust');
            lastResponse = "You use the temporal dust to mend the local timeline.";
        }
    },
    'use stabilizer': () => {
        if (hasItem('temporal stabilizer')) {
            paradoxScore = 0;
            removeItem('temporal stabilizer');
            inventory.push('stabilizer used');
            lastResponse = "The stabilizer hums, grounding your existence in the present.";
        }
    },
    'use decoy': () => {
        if (hasItem('Stealth Decoy')) {
            suspicion = Math.max(0, suspicion - 40);
            removeItem('Stealth Decoy');
            lastResponse = "The decoy works! Security forces are diverted.";
        }
    },
    'listen': () => {
        if (gameState.startsWith('dino.tall_grass')) {
            lastResponse = "You close your eyes and listen. The rustling tells you where the predator is...";
        } else {
            lastResponse = "You hear the ambient sounds of the era.";
        }
    },
    'use key': () => {
        const state = getCurrentState();
        if (state && state.options && state.options['use key']) {
            return;
        }
        if (hasItem('temporal key')) {
            const hasAllCores = hasItem('Temporal Core (Dino)') && hasItem('Temporal Core (Past)') && hasItem('Temporal Core (Future)');
            const knowsMotive = journal.some(j => j.toLowerCase().includes('daughter') || j.toLowerCase().includes('elara'));

            if (hasAllCores && knowsMotive) navigateToState('core.rift_1');
            else navigateToState('core.end');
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

    const optionKey = Object.keys(currentState.options).find(key => key.toLowerCase() === input);
    if (optionKey) {
        const choice = currentState.options[optionKey];
        if (typeof choice === 'function') {
            const result = choice();
            if (typeof result === 'string') {
                navigateToState(result);
            }
        } else if (choice === 'start' || choice === 'core.start') {
            location.reload();
        } else {
            navigateToState(choice);
        }
        return true;
    }
    return false;
}

function handleDialoguePuzzle(input) {
    if (!currentDialogue) return false;

    const options = currentDialogue.options || {};
    const optionKey = Object.keys(options).find(key => key.toLowerCase() === input);

    if (optionKey) {
        const choice = options[optionKey];
        if (typeof choice === 'string') {
            if (choice.includes('.')) navigateToState(choice);
            else currentDialogue = getCurrentState().dialogue[choice];
        } else {
            lastResponse = choice.text || choice.response;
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
    if (state && state.puzzle && state.puzzle.solution === input) {
        lastResponse = state.puzzle.successResponse;
        navigateToState(state.puzzle.nextState);
        return true;
    }
    return false;
}

function processInput() {
    const input = userInput.value.toLowerCase().trim();
    if (!input) return;

    const existingError = story.querySelector('.error-message');
    if (existingError) existingError.remove();

    isNavigating = false;
    let handled = handleOption(input) || handleCommand(input) || handleDialoguePuzzle(input) || handleCrafting(input) || handlePuzzleInput(input);

    if (!handled) {
        const p = document.createElement('p');
        p.className = 'error-message';
        p.textContent = 'Invalid command.';
        story.appendChild(p);
    } else {
        const entry = document.createElement('li');
        const responseText = lastResponse || 'Action taken.';
        entry.textContent = `> ${input}: ${responseText}`;
        chronicleLog.appendChild(entry);
        chronicleLog.scrollTop = chronicleLog.scrollHeight;

        userInput.value = '';
        if (!isNavigating) {
            updateStats();
            updateInventory();
            updateJournal();
            updateStory();
        }
        // lastResponse is cleared inside updateStory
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
    if (currentState) {
        const p = document.createElement('p');
        let options;

        if (currentDialogue) {
            p.textContent = currentDialogue.text;
            options = currentDialogue.options;
        } else {
            p.textContent = currentState.text;
            options = currentState.options;
        }

        story.appendChild(p);

        if (options) {
            const list = document.createElement('ul');
            for (const option in options) {
                const li = document.createElement('li');
                const a = document.createElement('a');
                a.textContent = option;
                a.onclick = () => { userInput.value = option; processInput(); };
                li.appendChild(a);
                list.appendChild(li);
            }
            story.appendChild(list);
        }
    }
}

submitButton.onclick = processInput;
userInput.onkeydown = (e) => { if (e.key === 'Enter') processInput(); };

navigateToState('core.start');
