const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const reputationDisplay = document.getElementById('reputation-level');
const statsExtra = document.getElementById('stats-extra');
const journalDisplay = document.getElementById('journal-display');
const chronicleLog = document.getElementById('chronicle-log');

let gameState = 'core.start';
let inventory = [];
let paradoxScore = 0;
let suspicion = 0;
let reputation = 0;
let noiseLevel = 0;
let syncLevel = 0;
let calibrated = false;
let rumorsCollected = [];
let antagonistLocation = 'past.tavern';
let memory = [];
let journal = [];
let lastResponse = null;
let currentDialogue = null;
let isNavigating = false;

function hasItem(itemName) {
    return inventory.some(item => item.toLowerCase() === itemName.toLowerCase());
}

function removeItem(itemName) {
    inventory = inventory.filter(item => item.toLowerCase() !== itemName.toLowerCase());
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
    if (paradoxScore > 20) {
        const events = [
            "A ripple in time causes your vision to flicker.",
            "You hear a whisper from a future that may never happen.",
            "The ground beneath you feels momentarily unstable.",
            "A ghostly image of yourself from another timeline appears and vanishes.",
            "The colors of the world shift violently for a split second."
        ];
        const event = events[Math.floor(Math.random() * events.length)];
        lastResponse = (lastResponse ? lastResponse + " " : "") + event;
    }
}

function navigateToState(statePath) {
    const [period, state] = statePath.split('.');
    if (gameData[period] && gameData[period][state]) {
        gameState = statePath;
        currentDialogue = null;
        isNavigating = true;

        // Apply theme based on period
        const gameContainer = document.getElementById('game-container');
        gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
        if (period === 'dino') gameContainer.classList.add('dino-theme');
        else if (period === 'past') gameContainer.classList.add('past-theme');
        else if (period === 'future') gameContainer.classList.add('future-theme');

        const newState = gameData[period][state];

        // Reset noise when entering Dino tall grass from elsewhere
        if (statePath === 'dino.tall_grass' && !gameState.startsWith('dino.tall_grass')) {
            noiseLevel = 0;
        }

        if (newState.onEnter) {
            newState.onEnter();
        }

        // Re-check if navigation happened in onEnter
        if (gameState !== statePath) return;

        if (newState.dialogue && !newState.options) {
            currentDialogue = newState.dialogue.start;
        }

        // Antagonist movement and Paradox events on transition
        if (!statePath.includes('ending') && !statePath.includes('fail')) {
            moveAntagonist();
            if (Math.random() < (paradoxScore / 100)) {
                triggerParadoxEvent();
            }
        }

        // Future era suspicion
        if (period === 'future' && state !== 'intro' && !state.includes('fail')) {
            suspicion = Math.min(100, suspicion + 5);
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

function resetGame() {
    location.reload();
}

function updateStats() {
    paradoxScoreDisplay.textContent = `Paradox Score: ${paradoxScore}`;
    suspicionDisplay.textContent = `Suspicion: ${suspicion}%`;
    reputationDisplay.textContent = `Reputation: ${reputation}`;

    const gameContainer = document.getElementById('game-container');
    if (paradoxScore >= 50) {
        gameContainer.classList.add('paradox-glitch');
    } else {
        gameContainer.classList.remove('paradox-glitch');
    }

    // Extra stats contextually
    statsExtra.textContent = '';
    if (gameState.startsWith('dino.tall_grass')) {
        statsExtra.textContent = `Noise Level: ${noiseLevel}/3`;
    } else if (gameState === 'core.vortex') {
        statsExtra.textContent = `Sync Level: ${syncLevel}%`;
    } else if (suspicion > 50) {
        statsExtra.textContent = `WARNING: Antagonist detected in ${antagonistLocation.split('.')[0]}`;
    }

    checkGameOver();
}

function checkGameOver() {
    if (paradoxScore >= 100 && !gameState.includes('ending')) {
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
        const journalList = document.createElement('ul');
        journal.forEach(item => {
            const journalItem = document.createElement('li');
            journalItem.textContent = item;
            journalList.appendChild(journalItem);
        });
        journalDisplay.appendChild(journalList);
    }
}

function updateInventory() {
    // Inventory is displayed implicitly via story or could be added to UI
    // For now we keep it internal or we could add an inventory display
}

const craftingRecipes = {
    'temporal stabilizer': {
        ingredients: ['ancient cpu', 'stabilizing agent', 'Prehistoric Sap'],
        result: 'Temporal Stabilizer'
    },
    'stabilizing agent': {
        ingredients: ['Pulsating Crystal', 'temporal dust'],
        result: 'Stabilizing Agent'
    }
};

function handleCrafting(input) {
    if (input.startsWith('craft ')) {
        const targetItem = input.replace('craft ', '').toLowerCase();
        const recipe = craftingRecipes[targetItem];
        if (recipe) {
            const hasAllIngredients = recipe.ingredients.every(ing => hasItem(ing));
            if (hasAllIngredients) {
                recipe.ingredients.forEach(ing => removeItem(ing));
                inventory.push(recipe.result);
                lastResponse = `You successfully crafted: ${recipe.result}`;
                return true;
            } else {
                lastResponse = `You are missing ingredients for ${targetItem}. Needs: ${recipe.ingredients.join(', ')}`;
                return true;
            }
        }
    }
    return false;
}

const commands = {
    'use temporal dust': () => {
        if (hasItem('temporal dust')) {
            paradoxScore = Math.max(0, paradoxScore - 30);
            removeItem('temporal dust');
            lastResponse = "You use the temporal dust to mend minor paradoxes.";
        }
    },
    'use stabilizer': () => {
        if (hasItem('temporal stabilizer')) {
            paradoxScore = 0;
            removeItem('temporal stabilizer');
            inventory.push('stabilizer used');
            lastResponse = "The Temporal Stabilizer hums, anchoring you to this timeline.";
        }
    },
    'use decoy': () => {
        if (hasItem('Stealth Decoy')) {
            suspicion = Math.max(0, suspicion - 40);
            removeItem('Stealth Decoy');
            lastResponse = "You deploy the decoy. The security drones are momentarily distracted.";
        }
    },
    'listen': () => {
        if (gameState.startsWith('dino.tall_grass')) {
            lastResponse = "You hold your breath and listen. The rustling sounds nearby... maybe to the right?";
        } else {
            lastResponse = "You hear the ambient sounds of this era.";
        }
    },
    'use key': () => {
        const currentState = getCurrentState();
        if (currentState && currentState.options && currentState.options['use key']) {
            return false; // Let handleOption take it
        }
        if (hasItem('temporal key')) {
            if (inventory.includes('Temporal Core (Dino)') && inventory.includes('Temporal Core (Past)') && inventory.includes('Temporal Core (Future)')) {
                navigateToState('core.rift_1');
            } else {
                lastResponse = "The key pulses, but you lack the necessary cores to stabilize a rift.";
            }
            return true;
        }
        return false;
    }
};

function handleCommand(input) {
    if (commands[input]) {
        return commands[input]() !== false;
    }
    return false;
}

function handlePuzzleInput(input) {
    const currentState = getCurrentState();
    if (currentState && currentState.puzzle) {
        if (input === currentState.puzzle.answer.toLowerCase()) {
            lastResponse = currentState.puzzle.successResponse;
            if (currentState.puzzle.onSuccess) currentState.puzzle.onSuccess();
            navigateToState(currentState.puzzle.nextState);
            return true;
        } else {
            lastResponse = currentState.puzzle.failResponse;
            if (currentState.puzzle.onFail) currentState.puzzle.onFail();
            return true;
        }
    }
    return false;
}

function handleOption(input) {
    const currentState = getCurrentState();
    if (!currentState) return false;

    if (currentState.dialogue && !currentDialogue) {
        currentDialogue = currentState.dialogue.start;
        return true;
    }

    const options = currentState.options;
    if (options) {
        const optionKey = Object.keys(options).find(key => key.toLowerCase() === input);
        if (optionKey) {
            const choice = options[optionKey];
            if (choice === 'start' || choice === 'core.start') {
                resetGame();
            } else {
                let nextState = choice;
                if (typeof nextState === 'function') {
                    nextState = nextState();
                }
                if (nextState) navigateToState(nextState);
            }
            return true;
        }
    }
    return false;
}

function handleDialoguePuzzle(input) {
    const activeDialogue = currentDialogue || (getCurrentState() && getCurrentState().dialogue);
    if (activeDialogue) {
        const dialogueSource = currentDialogue ? currentDialogue : activeDialogue;
        let choice = null;

        if (dialogueSource.options) {
            const optionKey = Object.keys(dialogueSource.options).find(key => key.toLowerCase() === input);
            if (optionKey) choice = dialogueSource.options[optionKey];
        } else if (typeof dialogueSource === 'object') {
            const optionKey = Object.keys(dialogueSource).find(key => key.toLowerCase() === input);
            if (optionKey) choice = dialogueSource[optionKey];
        }

        if (!choice && input === 'continue' && dialogueSource.nextState) {
            choice = dialogueSource.nextState;
        }

        if (choice) {
            if (typeof choice === 'string') {
                if (choice.includes('.')) {
                    navigateToState(choice);
                } else if (getCurrentState().dialogue[choice]) {
                    currentDialogue = getCurrentState().dialogue[choice];
                }
                return true;
            }

            lastResponse = choice.response || choice.text;
            if (choice.onChoose) choice.onChoose();
            if (choice.onEnter) choice.onEnter();

            if (choice.nextState) {
                if (choice.nextState.includes('.')) {
                    navigateToState(choice.nextState);
                } else if (getCurrentState().dialogue[choice.nextState]) {
                    currentDialogue = getCurrentState().dialogue[choice.nextState];
                }
            } else if (choice.options) {
                currentDialogue = choice;
            } else {
                currentDialogue = null;
            }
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
    if (!handled) handled = handleCrafting(input);
    if (!handled) handled = handlePuzzleInput(input);

    if (!handled) {
        const p = document.createElement('p');
        p.className = 'error-message';
        p.style.color = '#ff4d4d';
        p.textContent = 'Invalid command.';
        story.appendChild(p);
    } else {
        // Log to Chronicle
        const logEntry = document.createElement('div');
        logEntry.innerHTML = `<strong>> ${input}</strong><br>${lastResponse || ''}`;
        chronicleLog.prepend(logEntry);

        userInput.value = '';
        if (!isNavigating) {
            updateStats();
            updateJournal();
            updateStory();
        }
        lastResponse = null;
    }
}

function updateStory() {
    story.innerHTML = '';

    if (lastResponse) {
        const p = document.createElement('p');
        p.classList.add('dialogue-response');
        p.textContent = lastResponse;
        story.appendChild(p);
    }

    const currentState = getCurrentState();
    if (currentState) {
        const p = document.createElement('p');
        let options;

        if (currentDialogue) {
            p.textContent = currentDialogue.text;
            options = currentDialogue.options;
            if (!options && currentDialogue.nextState) {
                options = { 'continue': currentDialogue.nextState };
            }
        } else {
            p.textContent = currentState.text;
            options = currentState.options;
        }

        story.appendChild(p);

        const optionsSource = options || (currentDialogue ? null : currentState.dialogue);
        if (optionsSource) {
            const optionsList = document.createElement('ul');
            for (const option in optionsSource) {
                const listItem = document.createElement('li');
                const link = document.createElement('a');
                link.href = '#';
                link.textContent = option;
                link.addEventListener('click', (event) => {
                    event.preventDefault();
                    userInput.value = option;
                    processInput();
                });
                listItem.appendChild(link);
                optionsList.appendChild(listItem);
            }
            story.appendChild(optionsList);
        }
    }
}

submitButton.addEventListener('click', processInput);
userInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') processInput();
});

navigateToState('core.start');
