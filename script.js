const storyArea = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const inventoryDisplay = document.getElementById('inventory-list');
const journalDisplay = document.getElementById('journal-list');
const chronicleLog = document.getElementById('chronicle-log');
const statsExtra = document.getElementById('stats-extra');

// Centralized State
window.state = {
    gameState: null,
    inventory: [],
    journal: [],
    memory: [],
    paradoxScore: 0,
    suspicion: 0,
    lastResponse: null,
    syncLevel: 0,
    noiseLevel: 0,
    pendingDestination: null
};

// Live-sync state to window properties for gameData.js compatibility
['inventory', 'journal', 'memory', 'paradoxScore', 'suspicion', 'lastResponse'].forEach(key => {
    Object.defineProperty(window, key, {
        get: () => window.state[key],
        set: (val) => { window.state[key] = val; }
    });
});

function navigateToState(statePath) {
    const oldState = window.state.gameState;
    const [period, stateKey] = statePath.split('.');

    if (!gameData[period] || !gameData[period][stateKey]) {
        console.error(`Invalid state: ${statePath}`);
        return;
    }

    // Guard against infinite recursion
    if (window.state.gameState === statePath && oldState !== null) return;

    // Vortex redirection logic
    if (oldState) {
        const [oldPeriod] = oldState.split('.');
        if (period !== 'core' && oldPeriod !== 'core' && period !== oldPeriod && statePath !== 'core.vortex') {
            window.state.pendingDestination = statePath;
            navigateToState('core.vortex');
            return;
        }
    }

    window.state.gameState = statePath;

    // Apply Themes
    const container = document.getElementById('game-container');
    container.classList.remove('dino-theme', 'past-theme', 'future-theme');
    if (period === 'dino') container.classList.add('dino-theme');
    else if (period === 'past') container.classList.add('past-theme');
    else if (period === 'future') container.classList.add('future-theme');

    // Stealth Reset
    if (statePath === 'dino.tall_grass' && (!oldState || !oldState.startsWith('dino.tall_grass'))) {
        window.state.noiseLevel = 0;
    }

    // Hooks
    const stateData = gameData[period][stateKey];
    if (stateData.onEnter) {
        stateData.onEnter();
        // Check if onEnter triggered a sub-navigation
        if (window.state.gameState !== statePath) return;
    }

    // Narrative Events (Random/Progression)
    if (period !== 'core' && !stateKey.includes('ending') && !stateKey.includes('fail')) {
        moveAntagonist();
        triggerParadoxEvent();
    }

    // Restart logic
    if (statePath === 'core.start' && oldState && oldState !== 'core.start') {
        location.reload();
        return;
    }

    updateUI();
}

function processChoice(choiceText) {
    const [period, stateKey] = window.state.gameState.split('.');
    const currentState = gameData[period][stateKey];

    window.state.lastResponse = null; // Clear old responses

    let nextState = null;
    let choiceObj = null;

    // Handle standard options
    if (currentState.options && currentState.options[choiceText]) {
        choiceObj = currentState.options[choiceText];
    }
    // Handle dialogue options
    else if (currentState.dialogue) {
        const dialogue = currentState.dialogue;
        if (dialogue.start && dialogue.start.options && dialogue.start.options[choiceText]) {
            choiceObj = dialogue.start.options[choiceText];
        } else if (dialogue[choiceText]) {
             choiceObj = dialogue[choiceText];
        }
    }

    // Handle Puzzles (if no direct option matched)
    if (!choiceObj && currentState.puzzle) {
        if (choiceText === currentState.puzzle.answer.toLowerCase()) {
            window.state.lastResponse = currentState.puzzle.successResponse;
            nextState = currentState.puzzle.nextState;
        } else {
            window.state.lastResponse = currentState.puzzle.failResponse || "That doesn't seem right.";
        }
    }

    if (choiceObj) {
        if (typeof choiceObj === 'string') {
            nextState = choiceObj;
        } else {
            window.state.lastResponse = choiceObj.response || choiceObj.text;
            if (choiceObj.onChoose) choiceObj.onChoose();
            nextState = choiceObj.nextState;
        }
    }

    if (nextState) {
        if (typeof nextState === 'function') nextState = nextState();

        // Log to chronicle
        if (window.state.lastResponse) {
             addToChronicle(window.state.lastResponse);
        }

        navigateToState(nextState);
    } else if (window.state.lastResponse) {
        updateUI();
    } else {
        const p = document.createElement('p');
        p.style.color = '#ff4d4d';
        p.textContent = "I don't understand that command.";
        storyArea.appendChild(p);
    }
}

function updateUI() {
    checkGameStatus();
    renderStory();
    updateInventory();
    updateJournal();
    updateStats();
}

function checkGameStatus() {
    if (window.state.paradoxScore >= 100) {
        navigateToState('core.paradox_ending');
    } else if (window.state.suspicion >= 100) {
        if (!window.state.gameState.includes('ending') && !window.state.gameState.includes('encounter')) {
            navigateToState('future.antagonist_encounter');
        }
    }
}

function renderStory() {
    storyArea.innerHTML = '';

    if (window.state.lastResponse) {
        const resp = document.createElement('p');
        resp.className = 'dialogue-response';
        resp.textContent = window.state.lastResponse;
        storyArea.appendChild(resp);
    }

    const [period, stateKey] = window.state.gameState.split('.');
    const stateData = gameData[period][stateKey];

    const desc = document.createElement('p');
    desc.textContent = stateData.text;
    storyArea.appendChild(desc);

    const optionsList = document.createElement('ul');
    const options = stateData.options || (stateData.dialogue ? stateData.dialogue.start.options : null);

    if (options) {
        for (const label in options) {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.textContent = label;
            a.onclick = (e) => {
                e.preventDefault();
                userInput.value = label;
                handleInput();
            };
            a.href = "#";
            li.appendChild(a);
            optionsList.appendChild(li);
        }
    }
    storyArea.appendChild(optionsList);
}

function updateInventory() {
    inventoryDisplay.innerHTML = '';
    window.state.inventory.forEach(item => {
        const div = document.createElement('div');
        div.textContent = `> ${item}`;
        inventoryDisplay.appendChild(div);
    });
}

function updateJournal() {
    journalDisplay.innerHTML = '';
    window.state.journal.forEach(entry => {
        const div = document.createElement('div');
        div.textContent = `• ${entry}`;
        journalDisplay.appendChild(div);
    });
}

function updateStats() {
    paradoxDisplay.textContent = window.state.paradoxScore;
    suspicionDisplay.textContent = `${window.state.suspicion}%`;

    statsExtra.innerHTML = '';
    if (window.state.gameState && window.state.gameState.startsWith('dino.tall_grass')) {
        const noise = document.createElement('div');
        noise.className = 'stat-row';
        noise.innerHTML = `<span>Noise:</span> <span style="color:#ff3366">${window.state.noiseLevel}/3</span>`;
        statsExtra.appendChild(noise);
    }

    const container = document.getElementById('game-container');
    if (window.state.paradoxScore >= 50) container.classList.add('paradox-glitch');
    else container.classList.remove('paradox-glitch');
}

function addToChronicle(msg) {
    const entry = document.createElement('div');
    entry.style.marginBottom = '5px';
    entry.style.opacity = '0.7';
    entry.textContent = `[${new Date().toLocaleTimeString()}] ${msg.substring(0, 50)}${msg.length > 50 ? '...' : ''}`;
    chronicleLog.prepend(entry);
}

function moveAntagonist() {
    if (Math.random() < 0.15) {
        window.state.suspicion = Math.min(100, window.state.suspicion + 5);
        window.state.lastResponse = (window.state.lastResponse || "") + " You feel a cold chill. Someone is watching you from the shadows...";
    }
}

function triggerParadoxEvent() {
    if (window.state.paradoxScore > 40 && Math.random() < 0.1) {
        window.state.paradoxScore = Math.min(100, window.state.paradoxScore + 10);
        window.state.lastResponse = (window.state.lastResponse || "") + " The world around you flickers for a moment. Time is becoming unstable.";
    }
}

function handleInput() {
    const val = userInput.value.trim().toLowerCase();
    userInput.value = '';
    if (val) processChoice(val);
}

submitButton.onclick = handleInput;
userInput.onkeydown = (e) => { if (e.key === 'Enter') handleInput(); };

// Initial Load
navigateToState('core.start');
