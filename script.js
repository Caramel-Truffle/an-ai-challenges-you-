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
let journal = [];
let memory = [];
let lastResponse = null;
let currentDialogue = null;

// New state variables
let syncLevel = 100;
let noiseLevel = 0;
let reputation = 0;
let chronicleLog = [];

let pendingDestination = null;

function navigateToState(statePath) {
    const [newPeriod, newStateName] = statePath.split('.');
    const currentPeriod = gameState.split('.')[0];

    // Era transition logic
    if (currentPeriod !== 'core' && newPeriod !== 'core' && newPeriod !== currentPeriod && gameState !== 'core.vortex') {
        pendingDestination = statePath;
        syncLevel = 0;
        navigateToState('core.vortex');
        return;
    }

    if (gameData[newPeriod] && gameData[newPeriod][newStateName]) {
        gameState = statePath;
        currentDialogue = null;

        // Reset noise when leaving tall grass
        if (!statePath.startsWith('dino.tall_grass')) noiseLevel = 0;

        // Apply theme based on period
        const gameContainer = document.getElementById('game-container');
        gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
        if (newPeriod === 'dino') gameContainer.classList.add('dino-theme');
        else if (newPeriod === 'past') gameContainer.classList.add('past-theme');
        else if (newPeriod === 'future') gameContainer.classList.add('future-theme');

        const newState = gameData[newPeriod][newStateName];
        if (newState.onEnter) {
            newState.onEnter();
        }

        if (newState.dialogue && !newState.options) {
            currentDialogue = newState.dialogue.start;
        }

        // Future era specific logic
        if (newPeriod === 'future' && newStateName !== 'intro' && !newStateName.includes('fail')) {
            suspicion = Math.min(100, suspicion + 5);
        }

        updateStory();
        updateUI();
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

function updateUI() {
    // Basic stats
    paradoxScoreDisplay.textContent = `Paradox Score: ${paradoxScore}`;
    suspicionDisplay.textContent = `Suspicion: ${suspicion}%`;

    const gameContainer = document.getElementById('game-container');
    if (paradoxScore >= 50) gameContainer.classList.add('paradox-glitch');
    else gameContainer.classList.remove('paradox-glitch');

    // Contextual stats
    const statsExtra = document.getElementById('stats-extra');
    statsExtra.innerHTML = '';
    if (gameState.startsWith('past')) {
        const repDiv = document.createElement('div');
        repDiv.className = 'metric-item';
        repDiv.textContent = `Reputation: ${reputation}`;
        statsExtra.appendChild(repDiv);
    } else if (gameState.startsWith('dino.tall_grass')) {
        const noiseDiv = document.createElement('div');
        noiseDiv.className = 'metric-item';
        noiseDiv.textContent = `Noise Level: ${noiseLevel}`;
        statsExtra.appendChild(noiseDiv);
    } else if (gameState === 'core.vortex') {
        const syncDiv = document.createElement('div');
        syncDiv.className = 'metric-item';
        syncDiv.textContent = `Sync: ${syncLevel}%`;
        statsExtra.appendChild(syncDiv);
    }

    // Inventory
    const inventoryDisplay = document.getElementById('inventory-display');
    inventoryDisplay.innerHTML = '';
    if (inventory.length > 0) {
        const ul = document.createElement('ul');
        inventory.forEach(item => {
            const li = document.createElement('li');
            li.textContent = `> ${item}`;
            ul.appendChild(li);
        });
        inventoryDisplay.appendChild(ul);
    }

    // Journal
    journalDisplay.innerHTML = '';
    if (journal.length > 0) {
        const ul = document.createElement('ul');
        journal.forEach(entry => {
            const li = document.createElement('li');
            li.textContent = entry;
            ul.appendChild(li);
        });
        journalDisplay.appendChild(ul);
    }

    // Chronicle Log
    const logDisplay = document.getElementById('chronicle-log');
    logDisplay.innerHTML = '';
    chronicleLog.slice(-5).forEach(log => {
        const p = document.createElement('p');
        p.textContent = log;
        logDisplay.appendChild(p);
    });

    checkGameOver();
}

function checkGameOver() {
    if (paradoxScore >= 100) {
        navigateToState('core.paradox_ending');
    } else if (suspicion >= 100) {
        if (!gameState.includes('antagonist_encounter') && !gameState.includes('ending')) {
            navigateToState('core.antagonist_wins_ending');
        }
    }
}

const commands = {
    'use temporal dust': () => {
        if (inventory.includes('temporal dust')) {
            paradoxScore = Math.max(0, paradoxScore - 30);
            inventory = inventory.filter(item => item !== 'temporal dust');
        }
    },
    'use stabilizer': () => {
        if (inventory.includes('temporal stabilizer')) {
            paradoxScore = 0;
            inventory = inventory.filter(item => item !== 'temporal stabilizer');
            inventory.push('stabilizer used');
        }
    },
    'use decoy': () => {
        if (inventory.includes('Stealth Decoy')) {
            suspicion = Math.max(0, suspicion - 40);
            inventory = inventory.filter(item => item !== 'Stealth Decoy');
            lastResponse = "You deploy the decoy. The security drones are momentarily distracted, and your suspicion level drops.";
        }
    },
    'listen': () => {
        if (gameState.startsWith('dino.tall_grass') || gameState === 'dino.predator_nearby') {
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
        if ((gameState === 'core.start' || gameState === 'future.leave' || gameState === 'core.sphere') && inventory.includes('temporal key')) {
            const hasAllCores = inventory.includes('Temporal Core (Dino)') && inventory.includes('Temporal Core (Past)') && inventory.includes('Temporal Core (Future)');
            const knowsMotive = journal.includes('The antagonist is the lead scientist. They are trying to save their daughter.') ||
                               journal.some(j => j.includes('Dr. Aris Thorne') && j.includes('Elara'));

            if (hasAllCores && knowsMotive) {
                navigateToState('core.rift_1');
            } else if (inventory.includes('stabilizer used') && inventory.includes("Elara's Locket")) {
                navigateToState('core.master_of_time_ending');
            } else if (inventory.includes('temporal dust') && paradoxScore <= 50) {
                navigateToState('core.true_ending');
            } else {
                navigateToState('core.end');
            }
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
            let choice = options[optionKey];
            if (choice === 'start' || choice === 'core.start') {
                resetGame();
            } else {
                if (typeof choice === 'function') {
                    choice = choice();
                }

                if (typeof choice === 'string') {
                    navigateToState(choice);
                }
            }
            return true;
        }
    }
    return false;
}

function handleDialoguePuzzle(input) {
    const activeDialogue = currentDialogue || (getCurrentState() && getCurrentState().dialogue);
    if (activeDialogue) {
        // If we are looking at the start of a dialogue defined in the state
        const dialogueSource = currentDialogue ? currentDialogue : activeDialogue;

        // Handle options in the current dialogue node
        let choice = null;
        if (dialogueSource.options) {
            const optionKey = Object.keys(dialogueSource.options).find(key => key.toLowerCase() === input);
            if (optionKey) choice = dialogueSource.options[optionKey];
        } else {
            const optionKey = Object.keys(dialogueSource).find(key => key.toLowerCase() === input);
            if (optionKey) choice = dialogueSource[optionKey];
        }

        // Auto-continue logic
        if (!choice && input === 'continue' && dialogueSource.nextState) {
            choice = dialogueSource.nextState;
        }

        if (choice) {
            if (typeof choice === 'string') {
                // It's a redirect to another dialogue node or state
                if (choice.includes('.')) {
                    navigateToState(choice);
                } else if (getCurrentState().dialogue[choice]) {
                    currentDialogue = getCurrentState().dialogue[choice];
                }
                return true;
            }

            // It's a complex choice object
            lastResponse = choice.response || choice.text;
            if (choice.onChoose) {
                choice.onChoose();
            }
            if (choice.onEnter) {
                choice.onEnter();
            }

            if (choice.nextState) {
                if (choice.nextState.includes('.')) {
                    navigateToState(choice.nextState);
                } else if (getCurrentState().dialogue[choice.nextState]) {
                    currentDialogue = getCurrentState().dialogue[choice.nextState];
                }
            } else if (choice.options) {
                currentDialogue = choice;
            } else {
                currentDialogue = null; // End of dialogue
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

function processInput() {
    const input = userInput.value.toLowerCase().trim();
    if (!input) return;

    const existingError = story.querySelector('.error-message');
    if (existingError) {
        existingError.remove();
    }

    let handled = handleCommand(input);
    if (!handled) handled = handleDialoguePuzzle(input);
    if (!handled) handled = handleOption(input);

    if (!handled) {
        handleInvalidInput();
    } else {
        // Log to chronicle
        if (lastResponse) {
            chronicleLog.push(`> ${input}: ${lastResponse.substring(0, 30)}...`);
        } else {
            chronicleLog.push(`> ${input}`);
        }

        userInput.value = '';
        updateUI();
        updateStory();
    }
}

function updateStory() {
    story.innerHTML = '';

    if (lastResponse) {
        const p = document.createElement('p');
        p.classList.add('dialogue-response');
        p.style.color = 'var(--dim-text)';
        p.style.fontStyle = 'italic';
        p.style.marginBottom = '15px';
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

navigateToState('core.start');
