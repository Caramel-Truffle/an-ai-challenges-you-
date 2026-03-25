const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const journalDisplay = document.getElementById('journal-display');
const inventoryDisplay = document.getElementById('inventory-display');
const chronicleLog = document.getElementById('chronicle-log');
const statsExtra = document.getElementById('stats-extra');

let gameState = 'core.start';
let inventory = [];
let paradoxScore = 0;
let suspicion = 0;
let reputation = 0;
let syncLevel = 0;
let memory = [];
let journal = [];
let lastResponse = null;
let currentDialogue = null;
let isNavigating = false;

function navigateToState(statePath) {
    const [period, state] = statePath.split('.');
    if (gameData[period] && gameData[period][state]) {
        isNavigating = true;
        gameState = statePath;
        currentDialogue = null;

        // Apply theme based on period
        const body = document.body;
        body.classList.remove('dino-theme', 'past-theme', 'future-theme');
        if (period === 'dino') body.classList.add('dino-theme');
        else if (period === 'past') body.classList.add('past-theme');
        else if (period === 'future') body.classList.add('future-theme');

        const newState = gameData[period][state];

        // Stealth reset
        if (statePath === 'dino.tall_grass' && !window.noiseLevel) {
            window.noiseLevel = 0;
        }

        if (newState.onEnter) {
            newState.onEnter();
        }

        if (newState.dialogue && !newState.options) {
            currentDialogue = newState.dialogue.start;
        }

        // Future era specific logic: moving adds suspicion
        if (period === 'future' && state !== 'intro' && !state.includes('fail')) {
            suspicion = Math.min(100, suspicion + 5);
        }

        // Random events
        if (!state.includes('fail') && !state.includes('ending') && state !== 'start') {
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
    return gameData[period][state] || null;
}

function resetGame() {
    location.reload();
}

function updateStats() {
    paradoxScoreDisplay.textContent = paradoxScore;
    suspicionDisplay.textContent = `${suspicion}%`;

    statsExtra.innerHTML = '';
    if (reputation > 0) {
        const repRow = document.createElement('div');
        repRow.className = 'stat-row';
        repRow.textContent = `Reputation: ${reputation}`;
        statsExtra.appendChild(repRow);
    }
    if (gameState.startsWith('dino.tall_grass')) {
        const noiseRow = document.createElement('div');
        noiseRow.className = 'stat-row';
        noiseRow.textContent = `Noise Level: ${window.noiseLevel || 0}/3`;
        statsExtra.appendChild(noiseRow);
    }
    if (gameState === 'core.vortex') {
        const syncRow = document.createElement('div');
        syncRow.className = 'stat-row';
        syncRow.textContent = `Sync Level: ${syncLevel}%`;
        statsExtra.appendChild(syncRow);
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
        navigateToState('core.paradox_ending');
    } else if (suspicion >= 100) {
        if (!gameState.includes('antagonist_encounter') && !gameState.includes('ending')) {
            navigateToState('future.antagonist_encounter');
        }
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
    } else {
        inventoryDisplay.textContent = 'Empty';
    }
}

function updateJournal() {
    journalDisplay.innerHTML = '';
    if (journal.length > 0) {
        const list = document.createElement('ul');
        journal.forEach(entry => {
            const li = document.createElement('li');
            li.textContent = entry;
            list.appendChild(li);
        });
        journalDisplay.appendChild(list);
    } else {
        journalDisplay.textContent = 'No entries yet.';
    }
}

function updateChronicleLog(message) {
    const entry = document.createElement('div');
    entry.textContent = `> ${message}`;
    chronicleLog.prepend(entry);
    if (chronicleLog.childNodes.length > 20) {
        chronicleLog.removeChild(chronicleLog.lastChild);
    }
}

function triggerParadoxEvent() {
    if (paradoxScore > 20 && Math.random() < 0.1) {
        const events = [
            "A localized temporal distortion flickers before your eyes.",
            "You hear echoes of a conversation you haven't had yet.",
            "The ground beneath you feels momentarily transparent.",
            "A strange, out-of-place artifact briefly materializes nearby."
        ];
        const eventMsg = events[Math.floor(Math.random() * events.length)];
        lastResponse = lastResponse ? `${lastResponse} [EVENT: ${eventMsg}]` : `[EVENT: ${eventMsg}]`;
    }
}

function moveAntagonist() {
    if (Math.random() < 0.15) {
        lastResponse = lastResponse ? `${lastResponse} You feel a cold shiver; the other traveler is close.` : "You feel a cold shiver; the other traveler is close.";
    }
}

const commands = {
    'use temporal dust': () => {
        if (inventory.includes('temporal dust')) {
            paradoxScore = Math.max(0, paradoxScore - 30);
            inventory = inventory.filter(item => item !== 'temporal dust');
            lastResponse = "The temporal dust stabilizes the local timeline. Paradox decreased.";
        }
    },
    'use stabilizer': () => {
        if (inventory.includes('temporal stabilizer')) {
            paradoxScore = 0;
            inventory = inventory.filter(item => item !== 'temporal stabilizer');
            inventory.push('stabilizer used');
            lastResponse = "The stabilizer emits a high-frequency pulse, locking reality into place.";
        }
    },
    'use decoy': () => {
        if (inventory.includes('Stealth Decoy')) {
            suspicion = Math.max(0, suspicion - 40);
            inventory = inventory.filter(item => item !== 'Stealth Decoy');
            lastResponse = "You deploy the decoy. Security signatures scramble, dropping suspicion.";
        }
    },
    'listen': () => {
        const state = getCurrentState();
        if (gameState.startsWith('dino.tall_grass') || gameState === 'dino.predator_nearby') {
            lastResponse = gameState === 'dino.predator_nearby' ?
                "Heavy breathing and clicking sounds are directly ahead. Don't go forward." :
                "Rustling to the left. Something big is moving.";
        } else {
            lastResponse = "You hear the ambient sounds of this era.";
        }
    },
    'activate cores': () => {
        const hasAllCores = inventory.includes('Temporal Core (Dino)') &&
                          inventory.includes('Temporal Core (Past)') &&
                          inventory.includes('Temporal Core (Future)');
        const knowsMotive = journal.some(j => j.includes('Aris Thorne') && j.includes('save'));

        if (hasAllCores && knowsMotive) {
            navigateToState('core.rift_1');
        } else if (hasAllCores) {
            lastResponse = "The cores hum with power, but you lack the understanding of the motive behind the rift to safely activate them.";
        } else {
            lastResponse = "You do not have all three Temporal Cores yet.";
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

function handlePuzzleInput(input) {
    const currentState = getCurrentState();
    if (currentState && currentState.puzzle) {
        if (input === currentState.puzzle.answer.toString().toLowerCase()) {
            lastResponse = currentState.puzzle.successResponse;
            if (currentState.puzzle.onSuccess) currentState.puzzle.onSuccess();
            navigateToState(currentState.puzzle.nextState);
            return true;
        } else {
            lastResponse = "Incorrect input. System rejection.";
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
    }
    return false;
}

function processInput() {
    const input = userInput.value.toLowerCase().trim();
    if (!input) return;

    isNavigating = false;
    let handled = handleCommand(input);
    if (!handled) handled = handlePuzzleInput(input);
    if (!handled) handled = handleDialoguePuzzle(input);
    if (!handled) handled = handleOption(input);

    if (!handled) {
        lastResponse = "Invalid command sequence.";
    } else {
        userInput.value = '';
        updateChronicleLog(input);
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
