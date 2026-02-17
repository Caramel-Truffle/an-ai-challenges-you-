const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const inventoryDisplay = document.getElementById('inventory-display');
const journalDisplay = document.getElementById('journal-display');
const chronicleLog = document.getElementById('chronicle-log');
const statsExtra = document.getElementById('stats-extra');

const craftingRecipes = {
    'stabilizing agent': ['pulsating crystal', 'temporal dust'],
    'temporal stabilizer': ['ancient cpu', 'stabilizing agent', 'prehistoric sap']
};

let gameState = 'core.start';
let inventory = [];
let paradoxScore = 0;
let suspicion = 0;
let noiseLevel = 0;
let rumorsCollected = [];
let memory = [];
let journal = [];
let lastResponse = null;
let currentDialogue = null;
let lastAction = null;

// Helpers
function hasItem(item) {
    return inventory.some(i => i.toLowerCase() === item.toLowerCase());
}

function removeItem(item) {
    const index = inventory.findIndex(i => i.toLowerCase() === item.toLowerCase());
    if (index !== -1) {
        inventory.splice(index, 1);
        return true;
    }
    return false;
}

function logAction(text) {
    if (!text) return;
    const div = document.createElement('div');
    div.textContent = `> ${text}`;
    chronicleLog.prepend(div);
}

function navigateToState(statePath) {
    const [period, state] = statePath.split('.');
    if (gameData[period] && gameData[period][state]) {
        isNavigating = true;
        gameState = statePath;
        currentDialogue = null;

        // Apply theme based on period
        const gameContainer = document.getElementById('game-container');
        gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
        if (period === 'dino') gameContainer.classList.add('dino-theme');
        else if (period === 'past') gameContainer.classList.add('past-theme');
        else if (period === 'future') gameContainer.classList.add('future-theme');

        const newState = gameData[period][state];
        if (newState.onEnter) {
            newState.onEnter();
        }

        if (newState.dialogue && !newState.options) {
            currentDialogue = newState.dialogue.start;
        }

        // Future era specific logic: moving adds a bit of suspicion
        if (period === 'future' && state !== 'intro' && !state.includes('fail')) {
            suspicion = Math.min(100, suspicion + 2);
        }

        updateStory();
        updateStats();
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
    paradoxScoreDisplay.textContent = `Paradox: ${paradoxScore}`;
    suspicionDisplay.textContent = `Suspicion: ${suspicion}%`;

    if (gameState.startsWith('dino')) {
        statsExtra.textContent = `Noise Level: ${noiseLevel}/4`;
    } else if (suspicion > 50) {
        statsExtra.textContent = "ALERTE: Security systems active.";
    } else {
        statsExtra.textContent = "";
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

function checkGameOver() {
    if (paradoxScore >= 100) {
        if (gameState !== 'core.paradox_ending') navigateToState('core.paradox_ending');
    } else if (suspicion >= 100) {
        if (!gameState.includes('antagonist_encounter') && !gameState.includes('ending')) {
            navigateToState('future.antagonist_encounter');
        }
    } else if (noiseLevel > 3) {
        if (gameState !== 'dino.tall_grass_fail') navigateToState('dino.tall_grass_fail');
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

const commands = {
    'use temporal dust': () => {
        if (hasItem('temporal dust')) {
            paradoxScore = Math.max(0, paradoxScore - 30);
            removeItem('temporal dust');
            lastResponse = "You sprinkle the temporal dust. The air ripples, and some paradoxes are mended.";
        }
    },
    'use stabilizer': () => {
        if (hasItem('temporal stabilizer')) {
            paradoxScore = 0;
            removeItem('temporal stabilizer');
            inventory.push('Stabilizer Activated');
            lastResponse = "The Temporal Stabilizer hums with power, anchoring your presence in this timeline. Paradoxes vanish.";
        }
    },
    'use decoy': () => {
        if (hasItem('Stealth Decoy')) {
            suspicion = Math.max(0, suspicion - 40);
            removeItem('Stealth Decoy');
            lastResponse = "You deploy the decoy. Security drones follow its signal, lowering your suspicion.";
        }
    },
    'listen': () => {
        if (gameState.startsWith('dino.tall_grass') || gameState === 'dino.predator_nearby') {
            if (noiseLevel >= 2) {
                lastResponse = "The rustling is close. Very close. Every snap of a twig sounds like a gunshot in the silence.";
            } else if (gameState === 'dino.predator_nearby') {
                lastResponse = "A low, guttural growl comes from the left. Don't go that way.";
            } else {
                lastResponse = "You hear the distant call of a pterodactyl and the faint rustle of grass to your right.";
            }
        } else {
            lastResponse = "You hear the ambient sounds of your current surroundings.";
        }
    },
    'use key': () => {
        if (hasItem('temporal key')) {
            const hasAllCores = hasItem('Temporal Core (Dino)') && hasItem('Temporal Core (Past)') && hasItem('Temporal Core (Future)');
            const knowsMotive = journal.some(j => j.toLowerCase().includes('save') && j.toLowerCase().includes('daughter'));

            if (hasAllCores && knowsMotive) {
                navigateToState('core.rift_1');
            } else if (hasItem('Stabilizer Activated') && hasItem("Elara's Locket")) {
                navigateToState('core.master_of_time_ending');
            } else {
                navigateToState('core.end');
            }
        } else {
            lastResponse = "You don't have the temporal key.";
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
                navigateToState(nextState);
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
        } else {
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

function handleCrafting(input) {
    if (!input.startsWith('craft ')) return false;
    const itemName = input.replace('craft ', '').trim();
    const recipe = craftingRecipes[itemName];

    if (recipe) {
        const hasAll = recipe.every(req => hasItem(req));
        if (hasAll) {
            recipe.forEach(req => removeItem(req));
            inventory.push(itemName.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '));
            lastResponse = `SUCCESS: You have crafted a ${itemName}.`;
            return true;
        } else {
            lastResponse = `MISSING COMPONENTS: To craft ${itemName}, you need: ${recipe.join(', ')}.`;
            return true;
        }
    }
    return false;
}

function handlePuzzleInput(input) {
    const currentState = getCurrentState();
    if (currentState && currentState.puzzle) {
        if (input === currentState.puzzle.solution.toLowerCase()) {
            lastResponse = "CORRECT. Access granted.";
            navigateToState(currentState.puzzle.success);
        } else {
            lastResponse = "INCORRECT. Security countermeasures active.";
            navigateToState(currentState.puzzle.fail);
        }
        return true;
    }
    return false;
}

function handleInvalidInput() {
    const p = document.createElement('p');
    p.style.color = '#ff4d4d';
    p.textContent = 'Unknown command.';
    story.appendChild(p);
}

let isNavigating = false;

function processInput() {
    const input = userInput.value.toLowerCase().trim();
    if (!input) return;

    lastAction = input;
    logAction(input);

    isNavigating = false;
    let handled = handleCommand(input);
    if (!handled) handled = handleDialoguePuzzle(input);
    if (!handled) handled = handleCrafting(input);
    if (!handled) handled = handlePuzzleInput(input);
    if (!handled) handled = handleOption(input);

    if (!handled) {
        handleInvalidInput();
    } else {
        userInput.value = '';
        if (!isNavigating) {
            updateStats();
            updateStory();
        }
    }
}

function updateStory() {
    story.innerHTML = '';

    if (lastResponse) {
        const p = document.createElement('p');
        p.style.fontStyle = 'italic';
        p.style.color = '#00ffff';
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
    if (event.key === 'Enter') {
        processInput();
    }
});

// Initial Load
navigateToState('core.start');
