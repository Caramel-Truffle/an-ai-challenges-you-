const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const syncDisplay = document.getElementById('sync-level');
const memoryDisplay = document.getElementById('memory');
const journalDisplay = document.getElementById('journal-display');
const inventoryList = document.getElementById('inventory-list');
const chronicleLog = document.getElementById('chronicle-log');

// Global state wrapped in an object for easy synchronization with gameData functions
window.state = {
    gameState: 'core.start',
    inventory: [],
    paradoxScore: 0,
    suspicion: 0,
    syncLevel: 0,
    memory: [],
    journal: [],
    lastResponse: null,
    currentDialogue: null,
    redemptionPath: false // Special flag for the true ending
};

// Expose state variables globally for gameData hooks that might use them directly
// We use getters/setters to keep window.state as the source of truth
Object.defineProperty(window, 'inventory', { get: () => window.state.inventory, set: (v) => window.state.inventory = v });
Object.defineProperty(window, 'journal', { get: () => window.state.journal, set: (v) => window.state.journal = v });
Object.defineProperty(window, 'memory', { get: () => window.state.memory, set: (v) => window.state.memory = v });
Object.defineProperty(window, 'paradoxScore', { get: () => window.state.paradoxScore, set: (v) => window.state.paradoxScore = v });
Object.defineProperty(window, 'suspicion', { get: () => window.state.suspicion, set: (v) => window.state.suspicion = v });
Object.defineProperty(window, 'gameState', { get: () => window.state.gameState, set: (v) => window.state.gameState = v });
Object.defineProperty(window, 'lastResponse', { get: () => window.state.lastResponse, set: (v) => window.state.lastResponse = v });

function navigateToState(statePath) {
    const [period, stateKey] = statePath.split('.');
    if (!gameData[period] || !gameData[period][stateKey]) {
        console.error(`State not found: ${statePath}`);
        return;
    }

    const oldState = window.state.gameState;
    const [oldPeriod] = oldState.split('.');

    // Vortex Mechanic: Redirect to vortex if traveling between different eras (not within core or starting)
    const isEra = (p) => ['dino', 'past', 'future'].includes(p);
    console.log(`Navigating from ${oldPeriod} to ${period}. State: ${statePath}`);
    if (period !== 'core' && oldPeriod !== 'core' && period !== oldPeriod && statePath !== 'core.vortex' && window.state.gameState !== 'core.vortex' && window.state.gameState !== 'core.vortex_sync') {
        window.state.targetState = statePath;
        window.state.syncLevel = 0;
        navigateToState('core.vortex');
        return;
    }

    window.state.gameState = statePath;
    window.state.currentDialogue = null;

    // Apply theme
    const gameContainer = document.getElementById('game-container');
    gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
    if (period === 'dino') gameContainer.classList.add('dino-theme');
    else if (period === 'past') gameContainer.classList.add('past-theme');
    else if (period === 'future') gameContainer.classList.add('future-theme');

    const newState = gameData[period][stateKey];

    // Execute onEnter hook
    if (newState.onEnter) {
        newState.onEnter();
        // Check if onEnter triggered a navigation
        if (window.state.gameState !== statePath) return;
    }

    // Handle dialogue auto-start
    if (newState.dialogue && !newState.options) {
        window.state.currentDialogue = newState.dialogue.start || newState.dialogue;
    }

    // Future era suspicion logic
    if (period === 'future' && stateKey !== 'intro' && !stateKey.includes('fail')) {
        window.state.suspicion = Math.min(100, window.state.suspicion + 2);
    }

    // Handle Reset/Reload
    if (statePath === 'core.start' && oldState && oldState !== 'core.start') {
        location.reload();
        return;
    }

    updateUI();
}

function updateUI() {
    checkGameStatus();
    renderStory();
    updateInventory();
    updateJournal();
    updateMemory();
    updateStats();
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

function renderStory() {
    story.innerHTML = '';
    const currentState = getCurrentState();
    if (!currentState) return;

    // Narrative feedback from previous action
    if (window.state.lastResponse) {
        const p = document.createElement('p');
        p.className = 'dialogue-response';
        p.textContent = window.state.lastResponse;
        story.appendChild(p);
        addToChronicle(window.state.lastResponse);
        // lastResponse is cleared at start of processChoice
    }

    const p = document.createElement('p');
    let options = null;

    if (window.state.currentDialogue) {
        p.textContent = window.state.currentDialogue.text || window.state.currentDialogue.response || "";
        options = window.state.currentDialogue.options || window.state.currentDialogue;
        if (!window.state.currentDialogue.options && window.state.currentDialogue.nextState && typeof options !== 'object') {
             options = { 'continue': window.state.currentDialogue.nextState };
        }
        // If it's a flat dialogue object with choices
        if (typeof options === 'object' && !options.text && !options.response) {
            // Options are the keys themselves
        } else {
             options = window.state.currentDialogue.options;
        }
    } else {
        p.textContent = currentState.text;
        options = currentState.options;
    }

    story.appendChild(p);

    if (options) {
        const ul = document.createElement('ul');
        for (const [optionText, target] of Object.entries(options)) {
            if (optionText === 'text' || optionText === 'onEnter' || optionText === 'onChoose' || optionText === 'nextState' || optionText === 'response') continue;

            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = '#';
            a.textContent = optionText;
            a.addEventListener('click', (e) => {
                e.preventDefault();
                processChoice(optionText);
            });
            li.appendChild(a);
            ul.appendChild(li);
        }
        story.appendChild(ul);
    }
}

function processChoice(choiceText) {
    const input = choiceText.toLowerCase().trim();
    window.state.lastResponse = null; // Clear old feedback

    // 1. Check Global Commands
    if (handleCommand(input)) return;

    // 2. Check Dialogue
    if (handleDialogue(input)) return;

    // 3. Check State Options
    if (handleOptions(input)) return;

    // 4. Invalid Input
    showError("Invalid command.");
}

function handleCommand(input) {
    const commands = {
        'use temporal dust': () => {
            if (window.state.inventory.includes('temporal dust')) {
                window.state.paradoxScore = Math.max(0, window.state.paradoxScore - 30);
                window.state.inventory = window.state.inventory.filter(i => i !== 'temporal dust');
                window.state.lastResponse = "You sprinkle the temporal dust. The ripples in time settle slightly.";
                return true;
            }
        },
        'use decoy': () => {
            if (window.state.inventory.includes('Stealth Decoy')) {
                window.state.suspicion = Math.max(0, window.state.suspicion - 40);
                window.state.inventory = window.state.inventory.filter(i => i !== 'Stealth Decoy');
                window.state.lastResponse = "The decoy activates, drawing security attention away from you.";
                return true;
            }
        },
        'sync': () => {
            if (window.state.gameState === 'core.vortex' || window.state.gameState === 'core.vortex_sync') {
                window.state.syncLevel += 25;
                if (window.state.syncLevel >= 100) {
                    navigateToState(window.state.targetState);
                } else {
                    navigateToState('core.vortex_sync');
                }
                return true;
            }
        },
        'activate cores': () => {
             const hasCores = ['Temporal Core (Dino)', 'Temporal Core (Past)', 'Temporal Core (Future)'].every(c => window.state.inventory.includes(c));
             if (hasCores && (window.state.gameState === 'core.sphere' || window.state.gameState === 'future.leave')) {
                 navigateToState('core.rift_1');
                 return true;
             }
        }
    };

    if (commands[input]) {
        const result = commands[input]();
        if (result) {
            addToChronicle(`> ${input}`, true);
            updateUI();
            return true;
        }
    }
    return false;
}

function handleDialogue(input) {
    const currentState = getCurrentState();
    if (!currentState || (!currentState.dialogue && !window.state.currentDialogue)) return false;

    let dialogueNode = window.state.currentDialogue || currentState.dialogue;
    let choice = null;

    // Find the choice in the current dialogue node
    if (dialogueNode.options) {
        const key = Object.keys(dialogueNode.options).find(k => k.toLowerCase() === input);
        if (key) choice = dialogueNode.options[key];
    } else {
        const key = Object.keys(dialogueNode).find(k => k.toLowerCase() === input);
        if (key && typeof dialogueNode[key] !== 'string' && key !== 'text' && key !== 'response') choice = dialogueNode[key];
        else if (key && typeof dialogueNode[key] === 'string') choice = dialogueNode[key];
    }

    if (choice) {
        addToChronicle(`> ${input}`, true);

        if (typeof choice === 'string') {
            if (choice.includes('.')) navigateToState(choice);
            else window.state.currentDialogue = currentState.dialogue[choice];
        } else {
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
        }
        updateUI();
        return true;
    }

    return false;
}

function handleOptions(input) {
    const currentState = getCurrentState();
    if (!currentState || !currentState.options) return false;

    const key = Object.keys(currentState.options).find(k => k.toLowerCase() === input);
    if (key) {
        addToChronicle(`> ${input}`, true);
        let target = currentState.options[key];
        if (typeof target === 'function') target = target();
        navigateToState(target);
        return true;
    }
    return false;
}

function getCurrentState() {
    const [period, state] = window.state.gameState.split('.');
    return gameData[period][state];
}

function updateInventory() {
    inventoryList.innerHTML = '';
    window.state.inventory.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        inventoryList.appendChild(li);
    });
}

function updateJournal() {
    journalDisplay.innerHTML = '';
    window.state.journal.forEach(entry => {
        const p = document.createElement('p');
        p.textContent = `• ${entry}`;
        journalDisplay.appendChild(p);
    });
}

function updateMemory() {
    memoryDisplay.innerHTML = '';
    window.state.memory.forEach(m => {
        const span = document.createElement('span');
        span.textContent = `[${m}] `;
        memoryDisplay.appendChild(span);
    });
}

function updateStats() {
    paradoxScoreDisplay.textContent = `Paradox: ${window.state.paradoxScore}`;
    suspicionDisplay.textContent = `Suspicion: ${window.state.suspicion}%`;

    if (window.state.gameState === 'core.vortex') {
        syncDisplay.style.display = 'block';
        syncDisplay.textContent = `Sync: ${window.state.syncLevel}%`;
    } else {
        syncDisplay.style.display = 'none';
    }

    const container = document.getElementById('game-container');
    if (window.state.paradoxScore >= 50) container.classList.add('paradox-glitch');
    else container.classList.remove('paradox-glitch');
}

function addToChronicle(text, isAction = false) {
    const entry = document.createElement('div');
    entry.className = 'chronicle-entry';
    if (isAction) {
        const span = document.createElement('span');
        span.className = 'chronicle-action';
        span.textContent = text;
        entry.appendChild(span);
    } else {
        entry.textContent = text;
    }
    chronicleLog.prepend(entry);
}

function showError(msg) {
    const p = document.createElement('p');
    p.className = 'error-message';
    p.textContent = msg;
    story.appendChild(p);
}

submitButton.addEventListener('click', () => {
    processChoice(userInput.value);
    userInput.value = '';
});

userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        processChoice(userInput.value);
        userInput.value = '';
    }
});

// Start the game
navigateToState('core.start');
