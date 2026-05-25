// Core Engine Logic
const story = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const inventoryDisplay = document.getElementById('inventory-list');
const journalDisplay = document.getElementById('journal-display');
const chronicleLog = document.getElementById('chronicle-log');
const statsExtra = document.getElementById('stats-extra');

// Centralized State Management
window.state = {
    gameState: 'core.start',
    inventory: [],
    journal: [],
    memory: [],
    paradoxScore: 0,
    suspicion: 0,
    syncLevel: 0,
    lastResponse: null,
    currentDialogue: null,
    noiseLevel: 0,
    prevState: null
};

// Sync legacy variables for backward compatibility with gameData functions
const stateProps = ['inventory', 'journal', 'memory', 'paradoxScore', 'suspicion', 'lastResponse'];
stateProps.forEach(prop => {
    Object.defineProperty(window, prop, {
        get: () => window.state[prop],
        set: (val) => { window.state[prop] = val; }
    });
});

// Navigation Engine
function navigateToState(statePath) {
    const [period, stateKey] = statePath.split('.');
    if (!gameData[period] || !gameData[period][stateKey]) {
        console.error(`Invalid state: ${statePath}`);
        return;
    }

    const oldState = window.state.gameState;
    const [oldPeriod] = oldState.split('.');

    // Vortex redirection for inter-era travel
    if (period !== 'core' && oldPeriod !== 'core' && period !== oldPeriod && statePath !== 'core.vortex' && window.state.gameState !== 'core.vortex') {
        window.state.gameState = 'core.vortex';
        window.state.paradoxScore += 10;
        addToChronicle(`Temporal strain detected. Redirecting through Vortex.`);
        updateUI();
        return;
    }

    // Refresh page on manual restart
    if (statePath === 'core.start' && oldState && oldState !== 'core.start') {
        location.reload();
        return;
    }

    window.state.gameState = statePath;
    window.state.currentDialogue = null;
    window.state.prevState = oldState;

    // Reset noise if leaving tall grass
    if (oldState.includes('tall_grass') && !statePath.includes('tall_grass')) {
        window.state.noiseLevel = 0;
    }

    // Apply Theme
    const container = document.getElementById('game-container');
    container.classList.remove('dino-theme', 'past-theme', 'future-theme');
    if (period === 'dino') container.classList.add('dino-theme');
    else if (period === 'past') container.classList.add('past-theme');
    else if (period === 'future') container.classList.add('future-theme');

    const newState = gameData[period][stateKey];

    // Execute Hook
    if (newState.onEnter) {
        newState.onEnter();
        // Guard against secondary navigation in onEnter
        if (window.state.gameState !== statePath) return;
    }

    // Auto-dialogue trigger
    if (newState.dialogue && !newState.options) {
        window.state.currentDialogue = newState.dialogue.start;
    }

    addToChronicle(`Entered ${period.toUpperCase()}: ${stateKey.replace(/_/g, ' ')}`);
    updateUI();
}

function getCurrentState() {
    const [period, state] = window.state.gameState.split('.');
    return gameData[period][state];
}

// UI Rendering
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
        if (!window.state.gameState.includes('antagonist') && !window.state.gameState.includes('ending')) {
            navigateToState('future.antagonist_encounter');
        }
    }
}

function renderStory() {
    story.innerHTML = '';
    const currentState = getCurrentState();

    if (window.state.lastResponse) {
        const resp = document.createElement('p');
        resp.className = 'dialogue-response';
        resp.textContent = window.state.lastResponse;
        story.appendChild(resp);
        // lastResponse is cleared at start of processChoice
    }

    const desc = document.createElement('p');
    let options = {};

    if (window.state.currentDialogue) {
        desc.textContent = window.state.currentDialogue.text;
        options = window.state.currentDialogue.options ||
                 (window.state.currentDialogue.nextState ? { 'continue': window.state.currentDialogue.nextState } : {});
    } else {
        desc.textContent = currentState.text;
        options = currentState.options || {};
    }
    story.appendChild(desc);

    if (options) {
        const list = document.createElement('ul');
        Object.keys(options).forEach(opt => {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = '#';
            a.textContent = opt;
            a.onclick = (e) => {
                e.preventDefault();
                userInput.value = opt;
                processChoice();
            };
            li.appendChild(a);
            list.appendChild(li);
        });
        story.appendChild(list);
    }
}

function updateInventory() {
    inventoryDisplay.innerHTML = '';
    if (window.state.inventory.length === 0) {
        inventoryDisplay.textContent = 'Empty';
        return;
    }
    const ul = document.createElement('ul');
    window.state.inventory.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        ul.appendChild(li);
    });
    inventoryDisplay.appendChild(ul);
}

function updateJournal() {
    journalDisplay.innerHTML = '';
    if (window.state.journal.length === 0) {
        journalDisplay.textContent = 'No entries.';
        return;
    }
    const ul = document.createElement('ul');
    window.state.journal.forEach(entry => {
        const li = document.createElement('li');
        li.textContent = entry;
        ul.appendChild(li);
    });
    journalDisplay.appendChild(ul);
}

function updateStats() {
    paradoxScoreDisplay.textContent = window.state.paradoxScore;
    suspicionDisplay.textContent = `${window.state.suspicion}%`;

    const container = document.getElementById('game-container');
    if (window.state.paradoxScore >= 50) container.classList.add('paradox-glitch');
    else container.classList.remove('paradox-glitch');

    statsExtra.innerHTML = '';
    if (window.state.gameState.includes('dino')) {
        const noise = document.createElement('div');
        noise.className = 'stat';
        noise.innerHTML = `Noise: <span style="color:var(--accent-color)">${window.state.noiseLevel}</span>`;
        statsExtra.appendChild(noise);
    }
    if (window.state.syncLevel > 0) {
        const sync = document.createElement('div');
        sync.className = 'stat';
        sync.innerHTML = `Sync: <span style="color:var(--success-color)">${window.state.syncLevel}%</span>`;
        statsExtra.appendChild(sync);
    }
}

function addToChronicle(msg) {
    const entry = document.createElement('div');
    entry.className = 'chronicle-entry';
    entry.style.fontSize = '0.8em';
    entry.style.marginBottom = '5px';
    entry.style.borderLeft = '1px solid var(--accent-color)';
    entry.style.paddingLeft = '5px';
    entry.textContent = `> ${msg}`;
    chronicleLog.prepend(entry);
}

function triggerParadoxEvent() {
    const events = [
        "The ground beneath you briefly turns into liquid.",
        "You hear your own voice whispering from a future that hasn't happened.",
        "Colors bleed from the world, leaving everything in grayscale for a moment.",
        "A shadow of a dinosaur flickers across the modern-looking walls."
    ];
    const msg = events[Math.floor(Math.random() * events.length)];
    window.state.lastResponse = (window.state.lastResponse ? window.state.lastResponse + "\n\n" : "") + "PARADOX EVENT: " + msg;
}

function moveAntagonist() {
    window.state.suspicion = Math.min(100, window.state.suspicion + 5);
    window.state.lastResponse = (window.state.lastResponse ? window.state.lastResponse + "\n\n" : "") + "You feel a cold chill. Dr. Thorne is closing in...";
}

// Input Processing
function processChoice() {
    const input = userInput.value.trim().toLowerCase();
    userInput.value = '';
    if (!input) return;

    window.state.lastResponse = null;
    const currentState = getCurrentState();

    // Global Commands
    if (input === 'sync' && window.state.gameState === 'core.vortex') {
        window.state.syncLevel = Math.min(100, window.state.syncLevel + 25);
        window.state.lastResponse = "Synchronizing temporal frequencies...";
        if (window.state.syncLevel >= 100) {
            window.state.lastResponse = "Synchronization complete. The Vortex stabilizes.";
        }
        updateUI();
        return;
    }

    // 1. Check Dialogue
    if (window.state.currentDialogue) {
        if (handleDialogue(input)) return;
    }

    // 2. Check Puzzle (Direct Input)
    if (currentState.puzzle && input === currentState.puzzle.answer.toLowerCase()) {
        window.state.lastResponse = currentState.puzzle.successResponse;
        navigateToState(currentState.puzzle.nextState);
        return;
    }

    // 3. Check Options
    if (currentState.options) {
        const match = Object.keys(currentState.options).find(k => k.toLowerCase() === input);
        if (match) {
            let next = currentState.options[match];
            if (typeof next === 'function') next = next();
            if (next) navigateToState(next);
            return;
        }
    }

    // 4. Check Global Commands (Legacy)
    if (handleGlobalCommand(input)) return;

    // Random Events based on Paradox and Suspicion
    if (window.state.paradoxScore > 40 && Math.random() < 0.2) triggerParadoxEvent();
    if (window.state.suspicion > 40 && Math.random() < 0.2) moveAntagonist();

    // Failure
    const err = document.createElement('p');
    err.className = 'error-message';
    err.style.color = 'var(--danger-color)';
    err.textContent = `"${input}" is not a valid sequence.`;
    story.appendChild(err);
}

function handleDialogue(input) {
    const dialogue = window.state.currentDialogue;
    const match = Object.keys(dialogue.options || dialogue).find(k => k.toLowerCase() === input);

    let choice = null;
    if (match) {
        choice = (dialogue.options || dialogue)[match];
    } else if (input === 'continue' && dialogue.nextState) {
        choice = dialogue.nextState;
    }

    if (choice) {
        if (typeof choice === 'string') {
            if (choice.includes('.')) navigateToState(choice);
            else window.state.currentDialogue = getCurrentState().dialogue[choice];
        } else {
            window.state.lastResponse = choice.response || choice.text;
            if (choice.onChoose) choice.onChoose();
            if (choice.nextState) {
                if (choice.nextState.includes('.')) navigateToState(choice.nextState);
                else window.state.currentDialogue = getCurrentState().dialogue[choice.nextState];
            } else {
                window.state.currentDialogue = null;
            }
        }
        updateUI();
        return true;
    }
    return false;
}

function handleGlobalCommand(input) {
    // Ported from legacy script.js
    if (input === 'use temporal dust' && window.state.inventory.includes('temporal dust')) {
        window.state.paradoxScore = Math.max(0, window.state.paradoxScore - 30);
        window.state.inventory = window.state.inventory.filter(i => i !== 'temporal dust');
        window.state.lastResponse = "You sprinkle the shimmering dust. The air around you settles.";
        updateUI();
        return true;
    }
    if (input === 'use decoy' && window.state.inventory.includes('Stealth Decoy')) {
        window.state.suspicion = Math.max(0, window.state.suspicion - 40);
        window.state.inventory = window.state.inventory.filter(i => i !== 'Stealth Decoy');
        window.state.lastResponse = "The decoy emits a false signature. Drones move away.";
        updateUI();
        return true;
    }
    return false;
}

// Event Listeners
submitButton.onclick = processChoice;
userInput.onkeydown = (e) => { if (e.key === 'Enter') processChoice(); };

// Initialize
navigateToState('core.start');
