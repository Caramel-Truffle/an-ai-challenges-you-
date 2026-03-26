// UI Elements
const storyDisplay = document.getElementById('story');
const userInput = document.getElementById('user-input');
const submitButton = document.getElementById('submit-button');
const chronicleLog = document.getElementById('chronicle-log');
const paradoxScoreDisplay = document.getElementById('paradox-score');
const suspicionDisplay = document.getElementById('suspicion-level');
const inventoryDisplay = document.getElementById('inventory-display');
const journalDisplay = document.getElementById('journal-display');
const statsExtra = document.getElementById('stats-extra');

// Global State
let gameState = 'core.start';
let inventory = [];
let paradoxScore = 0;
let suspicion = 0;
let reputation = 0;
let noiseLevel = 0;
let syncLevel = 0;
let journal = [];
let lastResponse = null;
let currentDialogue = null;
let isNavigating = false;

// Core Engine Functions
function navigateToState(statePath) {
    const [period, state] = statePath.split('.');
    if (!gameData[period] || !gameData[period][state]) {
        console.error(`State not found: ${statePath}`);
        return;
    }

    // Guard against multiple simultaneous navigations
    isNavigating = true;
    gameState = statePath;
    currentDialogue = null;

    // Apply Era Theme
    const gameContainer = document.getElementById('game-container');
    gameContainer.classList.remove('dino-theme', 'past-theme', 'future-theme');
    if (period === 'dino') gameContainer.classList.add('dino-theme');
    else if (period === 'past') gameContainer.classList.add('past-theme');
    else if (period === 'future') gameContainer.classList.add('future-theme');

    const newState = gameData[period][state];

    // Era-specific Mechanic Reset/Update
    if (period === 'dino' && !state.startsWith('tall_grass')) {
        noiseLevel = 0;
    }

    // Paradox/Suspicion scaling
    if (period === 'future' && state !== 'intro' && !state.includes('fail')) {
        suspicion = Math.min(100, suspicion + 5);
    }

    // Execute onEnter hook
    if (newState.onEnter) {
        newState.onEnter();
        // Check if onEnter triggered another navigation
        if (gameState !== statePath) return;
    }

    // Random Paradox Events
    if (!state.includes('ending') && !state.includes('fail')) {
        triggerParadoxEvent();
    }

    updateStats();
    updateInventory();
    updateJournal();
    updateStory();
    isNavigating = false;
}

function triggerParadoxEvent() {
    if (paradoxScore > 20 && Math.random() < (paradoxScore / 200)) {
        const events = [
            "You see a ghostly afterimage of yourself walking nearby.",
            "The colors of the world shift violently for a split second.",
            "A sound from another era echoes in the distance.",
            "Your hands momentarily become transparent."
        ];
        const eventMsg = events[Math.floor(Math.random() * events.length)];
        lastResponse = lastResponse ? `${lastResponse} [PARADOX: ${eventMsg}]` : `[PARADOX: ${eventMsg}]`;
    }
}

function updateStats() {
    paradoxScoreDisplay.textContent = paradoxScore;
    suspicionDisplay.textContent = `${suspicion}%`;

    // Paradox effects
    const container = document.getElementById('game-container');
    if (paradoxScore >= 50) container.classList.add('paradox-glitch');
    else container.classList.remove('paradox-glitch');

    // Contextual stats
    statsExtra.innerHTML = '';
    const [period] = gameState.split('.');

    if (period === 'dino' && noiseLevel > 0) {
        addExtraStat('NOISE LEVEL', `${noiseLevel}/3`, 'var(--terminal-green)');
    } else if (period === 'past') {
        addExtraStat('REPUTATION', reputation, 'var(--terminal-gold)');
    } else if (gameState.includes('vortex')) {
        addExtraStat('SYNC LEVEL', `${syncLevel}%`, 'var(--terminal-magenta)');
    }

    checkGameConditions();
}

function addExtraStat(label, value, color) {
    const div = document.createElement('div');
    div.className = 'stat-item';
    div.innerHTML = `<span class="stat-label">${label}</span><div class="stat-value" style="color: ${color}">${value}</div>`;
    statsExtra.appendChild(div);
}

function checkGameConditions() {
    if (paradoxScore >= 100) navigateToState('core.paradox_ending');
    else if (suspicion >= 100) navigateToState('core.antagonist_wins_ending');
}

function updateInventory() {
    inventoryDisplay.innerHTML = '';
    if (inventory.length === 0) {
        inventoryDisplay.innerHTML = '<span style="color: #444; font-size: 0.8rem;">[ EMPTY ]</span>';
        return;
    }
    const ul = document.createElement('ul');
    inventory.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        ul.appendChild(li);
    });
    inventoryDisplay.appendChild(ul);
}

function updateJournal() {
    journalDisplay.innerHTML = '';
    if (journal.length === 0) {
        journalDisplay.innerHTML = '<span style="color: #444; font-size: 0.8rem;">[ NO DATA ]</span>';
        return;
    }
    const ul = document.createElement('ul');
    journal.forEach(entry => {
        const li = document.createElement('li');
        li.textContent = entry;
        ul.appendChild(li);
    });
    journalDisplay.appendChild(ul);
}

function updateStory() {
    storyDisplay.innerHTML = '';

    const currentState = getCurrentState();
    if (!currentState) return;

    // Build Story Text
    const p = document.createElement('p');
    p.textContent = currentDialogue ? currentDialogue.text : currentState.text;
    storyDisplay.appendChild(p);

    // Build Options
    let options = null;
    if (currentDialogue) {
        options = currentDialogue.options;
        if (!options && currentDialogue.nextState) options = { 'CONTINUE': currentDialogue.nextState };
    } else {
        options = currentState.options;
    }

    if (options) {
        const ul = document.createElement('ul');
        for (const [label, target] of Object.entries(options)) {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = '#';
            a.textContent = `[ ${label.toUpperCase()} ]`;
            a.addEventListener('click', (e) => {
                e.preventDefault();
                processInput(label);
            });
            li.appendChild(a);
            ul.appendChild(li);
        }
        storyDisplay.appendChild(ul);
    }
}

// Input Handling
function processInput(forcedInput = null) {
    const input = (forcedInput || userInput.value).toLowerCase().trim();
    if (!input) return;

    const originalInput = input;
    let handled = false;

    // 1. Handle Options
    handled = handleOption(input);

    // 2. Handle Global Commands if not handled
    if (!handled) handled = handleGlobalCommands(input);

    // 3. Handle Puzzle/Dialogue logic if not handled
    if (!handled) handled = handleComplexInput(input);

    if (handled) {
        // Log to Chronicle
        addToChronicle(originalInput, lastResponse || "Action confirmed.");

        userInput.value = '';
        lastResponse = null;

        // If the action didn't cause navigation, update UI manually
        if (!isNavigating) {
            updateStats();
            updateInventory();
            updateJournal();
            updateStory();
        }
    } else {
        showError("INVALID COMMAND OR CHOICE.");
    }
}

function handleOption(input) {
    const state = getCurrentState();
    const options = currentDialogue ? (currentDialogue.options || (currentDialogue.nextState ? {'continue': currentDialogue.nextState} : null)) : state.options;

    if (options) {
        const key = Object.keys(options).find(k => k.toLowerCase() === input);
        if (key) {
            let next = options[key];
            if (typeof next === 'function') next = next();

            if (next) {
                if (next.includes('.')) navigateToState(next);
                else if (currentDialogue && state.dialogue && state.dialogue[next]) currentDialogue = state.dialogue[next];
                else if (state.dialogue && state.dialogue[next]) currentDialogue = state.dialogue[next];
            }
            return true;
        }
    }
    return false;
}

function handleGlobalCommands(input) {
    const globalCommands = {
        'listen': () => {
            if (gameState.startsWith('dino.tall_grass')) {
                lastResponse = "The rustling seems to favor your left side. Moving right might be safer.";
                return true;
            }
            lastResponse = "You hear the ambient sounds of the timeline.";
            return true;
        },
        'status': () => {
            lastResponse = `Current Location: ${gameState.split('.')[0].toUpperCase()}. Paradox Level: ${paradoxScore}.`;
            return true;
        },
        'use temporal dust': () => {
            if (hasItem('temporal dust')) {
                paradoxScore = Math.max(0, paradoxScore - 25);
                removeItem('temporal dust');
                lastResponse = "The shimmering dust seals small cracks in the timeline. Paradox reduced.";
                return true;
            }
        },
        'activate cores': () => {
            if (gameState === 'core.start' || gameState === 'core.sphere') {
                const cores = inventory.filter(i => i.startsWith('Temporal Core'));
                if (cores.length === 3 && journal.some(j => j.includes('Aris Thorne') && j.includes('daughter'))) {
                    navigateToState('core.rift_1');
                    return true;
                }
                lastResponse = "The Chronos Sphere pulses weakly. You lack the necessary components or knowledge to initiate stabilization.";
                return true;
            }
        }
    };

    if (globalCommands[input]) return globalCommands[input]();
    return false;
}

function handleComplexInput(input) {
    const state = getCurrentState();

    // Puzzle Input (if state has a .puzzle object)
    if (state.puzzle) {
        if (input === state.puzzle.answer.toLowerCase()) {
            lastResponse = state.puzzle.successResponse;
            if (state.puzzle.onSuccess) state.puzzle.onSuccess();
            navigateToState(state.puzzle.nextState);
            return true;
        }
    }

    // Crafting Logic
    if (input === 'craft' && state.crafting) {
        const requirements = state.crafting.require;
        const hasAll = requirements.every(req => hasItem(req));
        if (hasAll) {
            requirements.forEach(req => removeItem(req));
            inventory.push(state.crafting.result);
            lastResponse = state.crafting.successText;
            return true;
        } else {
            lastResponse = "You are missing components: " + requirements.filter(r => !hasItem(r)).join(", ");
            return true;
        }
    }

    return false;
}

// Helpers
function getCurrentState() {
    const [p, s] = gameState.split('.');
    return gameData[p] ? gameData[p][s] : null;
}

function hasItem(item) { return inventory.includes(item); }
function removeItem(item) { inventory = inventory.filter(i => i !== item); }

function addToChronicle(input, response) {
    const entry = document.createElement('div');
    entry.className = 'chronicle-entry';
    entry.innerHTML = `<span class="chronicle-input">> ${input.toUpperCase()}</span><br><span class="chronicle-response">${response}</span>`;
    chronicleLog.prepend(entry);
}

function showError(msg) {
    const p = document.createElement('p');
    p.className = 'error-message';
    p.textContent = msg;
    storyDisplay.appendChild(p);
}

// Init
submitButton.addEventListener('click', () => processInput());
userInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') processInput(); });

navigateToState('core.start');
