const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const memoryDisplay = document.getElementById('memory');
const journalDisplay = document.getElementById('journal-display');

let gameState = 'core.start';
let inventory = [];
let paradoxScore = 0;
let suspicion = 0;
let reputation = 0;
let noiseLevel = 0;
let memory = [];
let journal = [];
let lastResponse = null;
let currentDialogue = null;
let antagonistLocation = 'future.tech_lab';
let isNavigating = false;
let rumorsCollected = [];

const potentialAntagonistLocations = [
    'dino.intro', 'dino.strange_clearing',
    'past.intro', 'past.monastery', 'past.tavern',
    'future.intro', 'future.cyber_market', 'future.tech_lab'
];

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
    const randomIndex = Math.floor(Math.random() * potentialAntagonistLocations.length);
    antagonistLocation = potentialAntagonistLocations[randomIndex];
}

function triggerParadoxEvent() {
    if (paradoxScore > 20 && Math.random() > 0.7) {
        const paradoxGlitches = [
            "You see a ghostly version of yourself walk past, then vanish.",
            "The colors of the world briefly invert, leaving a metallic tang in the air.",
            "A voice from the future whispers a warning that hasn't happened yet.",
            "Your shadow moves independently for a split second.",
            "A nearby object momentarily transforms into a futuristic gadget before reverting."
        ];
        const glitch = paradoxGlitches[Math.floor(Math.random() * paradoxGlitches.length)];
        lastResponse = `[PARADOX EVENT] ${glitch}`;
    }
}

function navigateToState(statePath) {
    const previousState = gameState;
    const [period, state] = statePath.split('.');
    if (gameData[period] && gameData[period][state]) {
        gameState = statePath;
        currentDialogue = null;

        // Apply theme based on period
        const gameContainer = document.getElementById('game-container');
        gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
        if (period === 'dino') gameContainer.classList.add('dino-theme');
        else if (period === 'past') gameContainer.classList.add('past-theme');
        else if (period === 'future') gameContainer.classList.add('future-theme');

        const newState = gameData[period][state];

        // Stealth logic for Dino era
        if (statePath === 'dino.tall_grass' && !previousState.startsWith('dino.tall_grass')) {
            noiseLevel = 0;
        } else if (statePath === 'dino.tall_grass_move') {
            noiseLevel++;
            if (noiseLevel > 3) {
                navigateToState('dino.tall_grass_fail');
                return;
            }
        } else if (!statePath.startsWith('dino.tall_grass')) {
            noiseLevel = 0;
        }

        // Suspicion logic for Future era
        if (period === 'future' && state !== 'intro' && !state.includes('fail') && state !== 'antagonist_encounter') {
            suspicion = Math.min(100, suspicion + 5);
        }

        if (newState.onEnter) {
            newState.onEnter();
        }

        if (newState.dialogue && !newState.options) {
            currentDialogue = newState.dialogue.start;
        }

        // Non-terminal states trigger world updates
        if (!state.includes('ending') && state !== 'start') {
            moveAntagonist();
            triggerParadoxEvent();
        }

        isNavigating = true; // Signal that we have navigated and need an update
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

    // Update extra stats if they exist in UI
    const statsExtra = document.getElementById('stats-extra');
    if (statsExtra) {
        let extraText = `Reputation: ${reputation}`;
        if (gameState.startsWith('dino.tall_grass')) extraText += ` | Noise: ${noiseLevel}/3`;
        if (suspicion > 50) extraText += ` | WARNING: Antagonist spotted near ${antagonistLocation.split('.')[1]}`;
        statsExtra.textContent = extraText;
    }

    const gameContainer = document.getElementById('game-container');
    if (paradoxScore >= 50) {
        gameContainer.classList.add('paradox-glitch');
    } else {
        gameContainer.classList.remove('paradox-glitch');
    }
    checkGameOver();
}

function checkGameOver() {
    if (paradoxScore >= 100) {
        if (!gameState.includes('ending')) navigateToState('core.paradox_ending');
    } else if (suspicion >= 100) {
        if (!gameState.includes('antagonist_encounter') && !gameState.includes('ending')) {
            navigateToState('future.antagonist_encounter');
        }
    }
}

function updateJournal() {
    journalDisplay.innerHTML = '<strong>Journal:</strong>';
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

function updateMemory() {
    memoryDisplay.innerHTML = '<strong>Inventory:</strong> ' + (inventory.length > 0 ? inventory.join(', ') : 'Empty');
}

const commands = {
    'use temporal dust': () => {
        if (hasItem('temporal dust')) {
            paradoxScore = Math.max(0, paradoxScore - 30);
            removeItem('temporal dust');
            lastResponse = "You sprinkle the temporal dust. The reality-glitches around you seem to stabilize.";
        } else {
            lastResponse = "You don't have any temporal dust.";
        }
    },
    'use stabilizer': () => {
        if (hasItem('temporal stabilizer')) {
            paradoxScore = 0;
            removeItem('temporal stabilizer');
            inventory.push('stabilizer used');
            lastResponse = "The Temporal Stabilizer hums to life, anchoring you in the current timeline and purging your paradox score.";
        } else {
            lastResponse = "You don't have a temporal stabilizer.";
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
        if (gameState.startsWith('dino.tall_grass') || gameState === 'dino.predator_nearby') {
            const currentState = getCurrentState();
            if (gameState === 'dino.predator_nearby') {
                lastResponse = "You hear heavy breathing and clicking sounds directly ahead. DON'T GO FORWARD.";
            } else if (gameState === 'dino.tall_grass') {
                lastResponse = "You hear rustling to the left. It sounds like something big.";
            } else {
                lastResponse = "You hear the wind whistling through the grass and a faint metallic clinking to the right.";
            }
        } else {
            lastResponse = "You hear the natural sounds of the era.";
        }
    },
    'use key': () => {
        if ((gameState === 'core.start' || gameState === 'future.leave' || gameState === 'core.sphere' || gameState.startsWith('future')) && hasItem('temporal key')) {
            const hasAllCores = hasItem('Temporal Core (Dino)') && hasItem('Temporal Core (Past)') && hasItem('Temporal Core (Future)');
            const knowsMotive = journal.some(j => (j.includes('Dr. Aris Thorne') && j.includes('Elara')) || j.includes('save someone'));

            if (hasAllCores && knowsMotive) {
                navigateToState('core.rift_1');
            } else if (hasItem('stabilizer used') && hasItem("Elara's Locket")) {
                navigateToState('core.master_of_time_ending');
            } else {
                navigateToState('core.end');
            }
        } else {
            lastResponse = "You don't have the temporal key or cannot use it here.";
        }
    },
    'stabilize rift': () => {
        if (gameState === 'core.rift_1' && hasItem('temporal dust')) {
            removeItem('temporal dust');
            lastResponse = "The rift flickers as the dust settles, briefly stabilizing the prehistoric visions.";
            navigateToState('core.rift_2');
        } else if (gameState === 'core.rift_2' && hasItem('Prehistoric Sap')) {
            removeItem('Prehistoric Sap');
            lastResponse = "The sap coats the temporal cracks, binding the medieval and prehistoric echoes together.";
            navigateToState('core.rift_3');
        } else if (gameState === 'core.rift_3' && hasItem('Stabilizing Agent')) {
            removeItem('Stabilizing Agent');
            lastResponse = "The agent dissolves into the vortex, bringing the future city into sharp, stable focus.";
            navigateToState('core.final_choice');
        } else {
            lastResponse = "You don't have the required item to stabilize this part of the rift.";
        }
    }
};

const craftingRecipes = {
    'stabilizing agent': ['Pulsating Crystal', 'temporal dust'],
    'temporal stabilizer': ['ancient cpu', 'stabilizing agent', 'Prehistoric Sap']
};

function handleCrafting(input) {
    if (input.startsWith('craft ')) {
        const itemToCraft = input.replace('craft ', '').trim();
        const recipe = craftingRecipes[itemToCraft];
        if (recipe) {
            const hasAllIngredients = recipe.every(ingredient => hasItem(ingredient));
            if (hasAllIngredients) {
                recipe.forEach(ingredient => removeItem(ingredient));
                inventory.push(itemToCraft);
                lastResponse = `Successfully crafted ${itemToCraft}!`;
                return true;
            } else {
                lastResponse = `Missing ingredients for ${itemToCraft}. Need: ${recipe.join(', ')}`;
                return true;
            }
        }
    }
    return false;
}

function handlePuzzleInput(input) {
    const currentState = getCurrentState();
    if (currentState && currentState.puzzle) {
        if (input === currentState.puzzle.solution.toString().toLowerCase()) {
            lastResponse = currentState.puzzle.successResponse;
            if (currentState.puzzle.onSuccess) currentState.puzzle.onSuccess();
            navigateToState(currentState.puzzle.nextState);
            return true;
        } else {
            lastResponse = currentState.puzzle.failResponse || "Incorrect. Try again.";
            if (currentState.puzzle.onFail) currentState.puzzle.onFail();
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

function handleInvalidInput() {
    const p = document.createElement('p');
    p.className = 'error-message';
    p.style.color = '#ff4d4d';
    p.textContent = 'Invalid command. Try again.';
    story.appendChild(p);
}

function addToChronicle(input, response) {
    const chronicle = document.getElementById('chronicle-log');
    if (chronicle) {
        const entry = document.createElement('div');
        entry.className = 'chronicle-entry';
        entry.innerHTML = `<span class="chronicle-input">> ${input}</span><br><span class="chronicle-response">${response}</span>`;
        chronicle.prepend(entry);
    }
}

function processInput() {
    const input = userInput.value.toLowerCase().trim();
    if (!input) return;

    const existingError = story.querySelector('.error-message');
    if (existingError) existingError.remove();

    isNavigating = false;
    let handled = handleCommand(input);
    if (!handled) handled = handleDialoguePuzzle(input);
    if (!handled) handled = handleCrafting(input);
    if (!handled) handled = handlePuzzleInput(input);
    if (!handled) handled = handleOption(input);

    if (!handled) {
        handleInvalidInput();
    } else {
        const responseToLog = lastResponse || "Action completed.";
        addToChronicle(input, responseToLog);
        userInput.value = '';
        updateStats();
        updateMemory();
        updateJournal();
        updateStory();
    }
    isNavigating = false;
}

function updateStory() {
    story.innerHTML = '';

    if (lastResponse) {
        const p = document.createElement('p');
        p.classList.add('dialogue-response');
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
        } else if (currentState.puzzle) {
            p.textContent = currentState.text;
            // Puzzles don't always have explicit options link list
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
updateStory();
updateStats();
