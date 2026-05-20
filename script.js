const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const memoryDisplay = document.getElementById('memory');
const journalDisplay = document.getElementById('journal-display');

window.state = {
    gameState: 'core.start',
    inventory: [],
    paradoxScore: 0,
    suspicion: 0,
    memory: [],
    journal: [],
    lastResponse: null,
    currentDialogue: null,
    noiseLevel: 0,
    syncLevel: 0,
    antagonistLocation: 'future.intro',
    chronicle: []
};

['inventory', 'journal', 'memory', 'paradoxScore', 'suspicion', 'lastResponse'].forEach(prop => {
    Object.defineProperty(window, prop, {
        get() { return window.state[prop]; },
        set(val) { window.state[prop] = val; }
    });
});

function navigateToState(statePath) {
    const oldState = window.state.gameState;
    const [period, state] = statePath.split('.');

    if (gameData[period] && gameData[period][state]) {
        // Redirection logic for era-to-era travel
        const [oldPeriod] = (oldState || '').split('.');
        if (oldPeriod && period !== 'core' && oldPeriod !== 'core' && period !== oldPeriod && statePath !== 'core.vortex' && window.state.gameState !== 'core.vortex') {
            window.state.paradoxScore += 10;
            navigateToState('core.vortex');
            return;
        }

        window.state.gameState = statePath;
        window.state.currentDialogue = null;

        // Apply theme based on period
        const gameContainer = document.getElementById('game-container');
        if (gameContainer) {
            gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
            if (period === 'dino') gameContainer.classList.add('dino-theme');
            else if (period === 'past') gameContainer.classList.add('past-theme');
            else if (period === 'future') gameContainer.classList.add('future-theme');
        }

        const newState = gameData[period][state];

        // Stealth mechanic reset
        if (statePath === 'dino.tall_grass' && oldState !== 'dino.tall_grass_move' && oldState !== 'dino.predator_nearby') {
            window.state.noiseLevel = 0;
        }

        if (newState.onEnter) {
            newState.onEnter();
        }

        if (newState.dialogue && !newState.options) {
            window.state.currentDialogue = newState.dialogue.start;
        }

        // Future era specific logic: moving adds a bit of suspicion
        if (period === 'future' && state !== 'intro' && !state.includes('fail')) {
            window.state.suspicion = Math.min(100, window.state.suspicion + 2);
        }

        // Trigger random events if not a terminal state
        if (!newState.options || !Object.values(newState.options).includes('core.start')) {
            moveAntagonist();
            triggerParadoxEvent();
        }

        // Restart handling
        if (statePath === 'core.start' && oldState && oldState !== 'core.start') {
            location.reload();
        }

        updateStory();
    } else {
        console.error(`State not found: ${statePath}`);
    }
}

function getCurrentState() {
    const [period, state] = window.state.gameState.split('.');
    if (gameData[period] && gameData[period][state]) {
        return gameData[period][state];
    }
    return null;
}

function resetGame() {
    location.reload();
}

function updateParadoxScore() {
    if (paradoxScoreDisplay) {
        paradoxScoreDisplay.textContent = `Paradox Score: ${window.state.paradoxScore}`;
    }
    const gameContainer = document.getElementById('game-container');
    if (gameContainer) {
        if (window.state.paradoxScore >= 50) {
            gameContainer.classList.add('paradox-glitch');
        } else {
            gameContainer.classList.remove('paradox-glitch');
        }
    }
    checkGameStatus();
}

function updateSuspicion() {
    if (suspicionDisplay) {
        suspicionDisplay.textContent = `Suspicion: ${window.state.suspicion}%`;
    }
    checkGameStatus();
}

function checkGameStatus() {
    if (window.state.paradoxScore >= 100) {
        navigateToState('core.paradox_ending');
    } else if (window.state.suspicion >= 100) {
        if (!window.state.gameState.includes('antagonist_encounter') && !window.state.gameState.includes('ending')) {
            navigateToState('future.antagonist_encounter');
        }
    }
}

function updateJournal() {
    if (!journalDisplay) return;
    journalDisplay.innerHTML = '';
    const title = document.createElement('h3');
    title.textContent = 'Chronicle Journal';
    journalDisplay.appendChild(title);

    if (window.state.journal.length > 0) {
        const journalList = document.createElement('ul');
        window.state.journal.forEach(item => {
            const journalItem = document.createElement('li');
            journalItem.textContent = item;
            journalList.appendChild(journalItem);
        });
        journalDisplay.appendChild(journalList);
    }
}

function updateMemory() {
    if (!memoryDisplay) return;
    memoryDisplay.innerHTML = '';
    if (window.state.memory.length > 0) {
        const memoryList = document.createElement('ul');
        window.state.memory.forEach(item => {
            const memoryItem = document.createElement('li');
            memoryItem.textContent = item;
            memoryList.appendChild(memoryItem);
        });
        memoryDisplay.appendChild(memoryList);
    }
}

function updateInventory() {
    const invEl = document.getElementById('inventory-list');
    if (!invEl) return;
    invEl.innerHTML = '';
    window.state.inventory.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        invEl.appendChild(li);
    });
}

function updateChronicle() {
    const chronEl = document.getElementById('chronicle-log');
    if (!chronEl) return;
    chronEl.innerHTML = '';
    window.state.chronicle.slice(-10).forEach(entry => {
        const p = document.createElement('p');
        p.textContent = entry;
        chronEl.appendChild(p);
    });
    chronEl.scrollTop = chronEl.scrollHeight;
}

function addToChronicle(message) {
    window.state.chronicle.push(message);
    updateChronicle();
}

function moveAntagonist() {
    // Simple logic to move antagonist between eras
    const eras = ['dino.intro', 'past.intro', 'future.intro'];
    if (Math.random() < 0.2) {
        window.state.antagonistLocation = eras[Math.floor(Math.random() * eras.length)];
        if (window.state.gameState === window.state.antagonistLocation) {
            window.state.lastResponse = (window.state.lastResponse || '') + "\n[SYSTEM] A temporal shadow flickers in the distance. Dr. Thorne is near...";
            window.state.suspicion += 5;
        }
    }
}

function triggerParadoxEvent() {
    if (window.state.paradoxScore > 30 && Math.random() < (window.state.paradoxScore / 200)) {
        const events = [
            "The air around you shimmers with static.",
            "You hear a faint echo of your own voice from a moment ago.",
            "Colors seem to bleed into each other for a split second.",
            "A nearby object momentarily flickers out of existence."
        ];
        const event = events[Math.floor(Math.random() * events.length)];
        window.state.lastResponse = (window.state.lastResponse || '') + `\n[PARADOX] ${event}`;
        window.state.paradoxScore += 2;
    }
}

const commands = {
    'use temporal dust': () => {
        if (window.state.inventory.includes('temporal dust')) {
            window.state.paradoxScore = Math.max(0, window.state.paradoxScore - 30);
            window.state.inventory = window.state.inventory.filter(item => item !== 'temporal dust');
            window.state.lastResponse = "You sprinkle the shimmering dust. The temporal distortions around you settle.";
        }
    },
    'use stabilizer': () => {
        if (window.state.inventory.includes('temporal stabilizer')) {
            window.state.paradoxScore = 0;
            window.state.inventory = window.state.inventory.filter(item => item !== 'temporal stabilizer');
            window.state.inventory.push('stabilizer used');
            window.state.lastResponse = "The Temporal Stabilizer hums, anchoring you firmly in the current moment.";
        }
    },
    'use decoy': () => {
        if (window.state.inventory.includes('Stealth Decoy')) {
            window.state.suspicion = Math.max(0, window.state.suspicion - 40);
            window.state.inventory = window.state.inventory.filter(item => item !== 'Stealth Decoy');
            window.state.lastResponse = "You deploy the decoy. The security drones are momentarily distracted, and your suspicion level drops.";
        }
    },
    'listen': () => {
        if (window.state.gameState.startsWith('dino.tall_grass') || window.state.gameState === 'dino.predator_nearby') {
            if (window.state.gameState === 'dino.predator_nearby') {
                window.state.lastResponse = "You hear heavy breathing and clicking sounds directly ahead. DON'T GO FORWARD.";
            } else if (window.state.gameState === 'dino.tall_grass') {
                window.state.lastResponse = "You hear rustling to the left. It sounds like something big.";
            } else {
                window.state.lastResponse = "You hear the wind whistling through the grass and a faint metallic clinking to the right.";
            }
        } else {
            window.state.lastResponse = "You hear the natural sounds of the era.";
        }
    },
    'sync': () => {
        if (window.state.gameState === 'core.vortex') {
            window.state.syncLevel += 20;
            if (window.state.syncLevel >= 100) {
                window.state.lastResponse = "Temporal synchronization complete. The vortex stabilizes.";
                navigateToState('core.sphere');
            } else {
                window.state.lastResponse = `Synchronizing... ${window.state.syncLevel}%`;
            }
        }
    },
    'use key': () => {
        if ((window.state.gameState === 'core.start' || window.state.gameState === 'future.leave' || window.state.gameState === 'core.sphere') && window.state.inventory.includes('temporal key')) {
            const hasAllCores = window.state.inventory.includes('Temporal Core (Dino)') && window.state.inventory.includes('Temporal Core (Past)') && window.state.inventory.includes('Temporal Core (Future)');
            const knowsMotive = window.state.journal.includes('The antagonist is the lead scientist. They are trying to save their daughter.') ||
                               window.state.journal.some(j => j.includes('Dr. Aris Thorne') && j.includes('Elara'));

            if (hasAllCores && knowsMotive) {
                navigateToState('core.rift_1');
            } else if (window.state.inventory.includes('stabilizer used') && window.state.inventory.includes("Elara's Locket")) {
                navigateToState('core.master_of_time_ending');
            } else if (window.state.inventory.includes('temporal dust') && window.state.paradoxScore <= 50) {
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

function handleDialogue(input) {
    const currentState = getCurrentState();
    if (!currentState) return false;

    // Handle free-text puzzles first
    if (currentState.puzzle) {
        if (input === currentState.puzzle.answer.toLowerCase()) {
            window.state.lastResponse = currentState.puzzle.successResponse;
            navigateToState(currentState.puzzle.nextState);
            return true;
        } else {
            window.state.lastResponse = "That doesn't seem to be the correct answer.";
            return true;
        }
    }

    const activeDialogue = window.state.currentDialogue || (currentState.dialogue && currentState.dialogue.start);
    if (activeDialogue) {
        let choice = null;
        if (activeDialogue.options) {
            const optionKey = Object.keys(activeDialogue.options).find(key => key.toLowerCase() === input);
            if (optionKey) choice = activeDialogue.options[optionKey];
        } else if (typeof activeDialogue === 'object' && !activeDialogue.text) {
             const optionKey = Object.keys(activeDialogue).find(key => key.toLowerCase() === input);
             if (optionKey) choice = activeDialogue[optionKey];
        }

        if (choice) {
            if (typeof choice === 'string') {
                if (choice.includes('.')) navigateToState(choice);
                else window.state.currentDialogue = currentState.dialogue[choice];
                return true;
            }

            window.state.lastResponse = choice.response || choice.text;
            if (choice.onChoose) choice.onChoose();

            if (choice.nextState) {
                if (choice.nextState.includes('.')) navigateToState(choice.nextState);
                else window.state.currentDialogue = currentState.dialogue[choice.nextState];
            } else if (choice.options) {
                window.state.currentDialogue = choice;
            } else {
                window.state.currentDialogue = null;
            }
            return true;
        }
    }
    return false;
}

function handleOption(input) {
    const currentState = getCurrentState();
    if (!currentState || window.state.currentDialogue) return false;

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
    if (existingError) existingError.remove();

    window.state.lastResponse = null; // Clear previous response

    let handled = handleCommand(input);
    if (!handled) handled = handleDialogue(input);
    if (!handled) handled = handleOption(input);

    if (!handled) {
        handleInvalidInput();
    } else {
        userInput.value = '';
        if (window.state.lastResponse) {
             addToChronicle(`> ${input}\n${window.state.lastResponse}`);
        } else {
             addToChronicle(`> ${input}`);
        }
        updateParadoxScore();
        updateSuspicion();
        updateMemory();
        updateJournal();
        updateInventory();
        updateStory();
    }
}

function updateStory() {
    story.innerHTML = '';

    if (window.state.lastResponse) {
        const p = document.createElement('p');
        p.classList.add('dialogue-response');
        p.textContent = window.state.lastResponse;
        story.appendChild(p);
    }

    const currentState = getCurrentState();
    if (currentState) {
        const p = document.createElement('p');
        let options;

        if (window.state.currentDialogue) {
            p.textContent = window.state.currentDialogue.text;
            options = window.state.currentDialogue.options;
            if (!options && window.state.currentDialogue.nextState) {
                options = { 'continue': window.state.currentDialogue.nextState };
            }
        } else {
            p.textContent = currentState.text;
            options = currentState.options;
        }

        story.appendChild(p);

        const optionsSource = options || (window.state.currentDialogue ? null : currentState.dialogue);
        if (optionsSource && typeof optionsSource === 'object') {
            const optionsList = document.createElement('ul');
            for (const option in optionsSource) {
                if (option === 'start' && optionsSource === currentState.dialogue) continue;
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
