// Core Game Engine for The Chronos Sphere
(function() {
    console.log("Engine initializing...");

    // State management with live-syncing to UI
    const DEFAULT_STATE = {
        gameState: 'core.start',
        inventory: [],
        journal: [],
        memory: [],
        paradoxScore: 0,
        suspicion: 0,
        lastResponse: null,
        currentDialogue: null,
        chronicle: [],
        syncLevel: 0,
        destination: null,
        redemptionPath: false
    };

    window.state = JSON.parse(JSON.stringify(DEFAULT_STATE));

    // Define reactive properties on window for legacy support and ease of use
    ['inventory', 'journal', 'memory', 'paradoxScore', 'suspicion', 'lastResponse'].forEach(prop => {
        Object.defineProperty(window, prop, {
            get: () => window.state[prop],
            set: (val) => {
                window.state[prop] = val;
                if (prop === 'inventory') updateInventory();
                if (prop === 'journal') updateJournal();
                if (prop === 'paradoxScore') updateParadoxScore();
                if (prop === 'suspicion') updateSuspicion();
            },
            configurable: true
        });
    });

    const storyEl = document.getElementById('story');
    const userInput = document.getElementById('user-input');
    const submitButton = document.getElementById('submit-button');
    const paradoxScoreDisplay = document.getElementById('paradox-score');
    const suspicionDisplay = document.getElementById('suspicion-level');
    const inventoryList = document.getElementById('inventory-list');
    const journalDisplay = document.getElementById('journal-display');
    const chronicleLog = document.getElementById('chronicle-log');

    function navigateToState(statePath) {
        console.log(`Navigating to: ${statePath}`);
        if (!statePath) return;

        const oldState = window.state.gameState;
        const [period, stateKey] = statePath.split('.');

        if (!gameData[period] || !gameData[period][stateKey]) {
            console.error(`State not found: ${statePath}`);
            return;
        }

        // Inter-era travel redirection to Vortex
        const currentPeriod = oldState ? oldState.split('.')[0] : null;
        if (currentPeriod && period !== currentPeriod && period !== 'core' &&
            window.state.gameState !== 'core.vortex' && window.state.gameState !== 'core.vortex_sync') {
            console.log("Redirecting to Vortex for era travel.");
            window.state.destination = statePath;
            window.state.syncLevel = 0;
            navigateToState('core.vortex');
            return;
        }

        window.state.gameState = statePath;
        window.state.currentDialogue = null;

        const newState = gameData[period][stateKey];

        // Apply theme
        const container = document.getElementById('game-container');
        container.classList.remove('dino-theme', 'past-theme', 'future-theme');
        if (period === 'dino') container.classList.add('dino-theme');
        else if (period === 'past') container.classList.add('past-theme');
        else if (period === 'future') container.classList.add('future-theme');

        // Handle Restart/Reload
        if (statePath === 'core.start' && oldState && oldState !== 'core.start') {
            console.log("Game restart triggered.");
            location.reload();
            return;
        }

        if (newState.onEnter) {
            console.log("Running onEnter hook.");
            newState.onEnter();
        }

        // Future era penalty
        if (period === 'future' && stateKey !== 'intro' && !stateKey.includes('fail')) {
            window.suspicion = Math.min(100, window.suspicion + 2);
        }

        updateUI();
    }

    function updateUI() {
        checkGameStatus();
        renderStory();
        updateInventory();
        updateJournal();
        updateParadoxScore();
        updateSuspicion();
        updateChronicle();
    }

    function checkGameStatus() {
        if (window.paradoxScore >= 100) {
            if (window.state.gameState !== 'core.paradox_ending') navigateToState('core.paradox_ending');
        } else if (window.suspicion >= 100) {
            if (!window.state.gameState.includes('antagonist_encounter') && !window.state.gameState.includes('ending')) {
                navigateToState('future.antagonist_encounter');
            }
        }
    }

    function renderStory() {
        storyEl.innerHTML = '';

        if (window.state.lastResponse) {
            const respP = document.createElement('p');
            respP.className = 'dialogue-response';
            respP.textContent = window.state.lastResponse;
            storyEl.appendChild(respP);
        }

        const [period, stateKey] = window.state.gameState.split('.');
        const currentState = gameData[period][stateKey];
        const storyP = document.createElement('p');

        let text = currentState.text;
        if (typeof text === 'function') text = text();
        storyP.textContent = text;
        storyEl.appendChild(storyP);

        // Options
        const optionsList = document.createElement('ul');
        const options = Object.assign({}, currentState.options || {});

        // Add dynamic 'sync' option if in vortex
        if (window.state.gameState === 'core.vortex' || window.state.gameState === 'core.vortex_sync') {
            options['sync'] = 'core.vortex_sync';
        }

        for (const [label, target] of Object.entries(options)) {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = '#';
            a.textContent = label;
            a.addEventListener('click', (e) => {
                e.preventDefault();
                userInput.value = label;
                processInput();
            });
            li.appendChild(a);
            optionsList.appendChild(li);
        }
        storyEl.appendChild(optionsList);
    }

    function updateInventory() {
        inventoryList.innerHTML = '';
        window.state.inventory.forEach(item => {
            const div = document.createElement('div');
            div.className = 'inventory-item';
            div.textContent = item;
            inventoryList.appendChild(div);
        });
    }

    function updateJournal() {
        journalDisplay.innerHTML = '';
        window.state.journal.forEach(entry => {
            const div = document.createElement('div');
            div.className = 'journal-entry';
            div.textContent = entry;
            journalDisplay.appendChild(div);
        });
    }

    function updateParadoxScore() {
        paradoxScoreDisplay.textContent = `Paradox Score: ${window.state.paradoxScore}`;
        const container = document.getElementById('game-container');
        if (window.state.paradoxScore >= 50) container.classList.add('paradox-glitch');
        else container.classList.remove('paradox-glitch');
    }

    function updateSuspicion() {
        suspicionDisplay.textContent = `Suspicion: ${window.state.suspicion}%`;
    }

    function updateChronicle() {
        chronicleLog.innerHTML = '';
        window.state.chronicle.slice(-10).forEach(msg => {
            const div = document.createElement('div');
            div.className = 'chronicle-entry';
            div.textContent = msg;
            chronicleLog.appendChild(div);
        });
    }

    const GLOBAL_COMMANDS = {
        'sync': () => {
            if (window.state.gameState === 'core.vortex' || window.state.gameState === 'core.vortex_sync') {
                window.state.syncLevel += 50;
                if (window.state.syncLevel >= 100) {
                    window.state.lastResponse = "Temporal synchronization complete. Destination reached.";
                    const dest = window.state.destination;
                    window.state.destination = null;
                    navigateToState(dest);
                } else {
                    window.state.lastResponse = `Synchronizing... ${window.state.syncLevel}%`;
                    navigateToState('core.vortex_sync');
                }
                return true;
            }
            return false;
        },
        'use key': () => {
            console.log("Global command 'use key' triggered.");
            const hasAllCores = window.state.inventory.includes('Temporal Core (Dino)') &&
                                window.state.inventory.includes('Temporal Core (Past)') &&
                                window.state.inventory.includes('Temporal Core (Future)');

            if (hasAllCores) {
                if (window.state.redemptionPath) {
                    navigateToState('core.master_of_time_ending');
                } else {
                    navigateToState('core.true_ending');
                }
                return true;
            }
            window.state.lastResponse = "The key pulses, but requires more power to stabilize the rift.";
            return true;
        }
    };

    function processInput() {
        const input = userInput.value.trim().toLowerCase();
        console.log(`Processing input: ${input}`);
        if (!input) return;
        userInput.value = '';
        window.state.lastResponse = null;

        // 1. Global Commands
        if (GLOBAL_COMMANDS[input]) {
            if (GLOBAL_COMMANDS[input]()) {
                finalizeTurn(input);
                return;
            }
        }

        // 2. Dialogue / Puzzle handling
        const [period, stateKey] = window.state.gameState.split('.');
        const currentState = gameData[period][stateKey];

        if (currentState.puzzle) {
            if (input === currentState.puzzle.answer.toLowerCase()) {
                window.state.lastResponse = currentState.puzzle.successResponse;
                navigateToState(currentState.puzzle.nextState);
                finalizeTurn(input);
                return;
            }
        }

        // 3. Navigation options
        if (currentState.options) {
            const match = Object.keys(currentState.options).find(k => k.toLowerCase() === input);
            if (match) {
                const result = currentState.options[match];
                if (typeof result === 'function') {
                    navigateToState(result());
                } else {
                    navigateToState(result);
                }
                finalizeTurn(input);
                return;
            }
        }

        window.state.lastResponse = "Command not recognized.";
        finalizeTurn(input);
    }

    function finalizeTurn(input) {
        if (window.state.lastResponse) {
            window.state.chronicle.push(`> ${input}`);
            window.state.chronicle.push(window.state.lastResponse);
        } else {
            window.state.chronicle.push(`> ${input}`);
        }

        // Random events
        if (window.state.gameState.startsWith('future')) moveAntagonist();
        if (window.state.paradoxScore > 30 && Math.random() > 0.7) triggerParadoxEvent();

        updateUI();
    }

    function moveAntagonist() {
        if (Math.random() > 0.8) {
            window.suspicion += 5;
            const msgs = [
                "A surveillance drone lingers over you.",
                "You feel a chill. Dr. Thorne is watching.",
                "Security protocols are tightening."
            ];
            const msg = msgs[Math.floor(Math.random() * msgs.length)];
            window.state.lastResponse = (window.state.lastResponse ? window.state.lastResponse + " " : "") + msg;
        }
    }

    function triggerParadoxEvent() {
        window.paradoxScore += 2;
        const msgs = [
            "The air ripples with temporal distortion.",
            "You see a ghost of yourself walking past.",
            "Colors bleed as time becomes unstable."
        ];
        const msg = msgs[Math.floor(Math.random() * msgs.length)];
        window.state.lastResponse = (window.state.lastResponse ? window.state.lastResponse + " " : "") + msg;
    }

    window.navigateToState = navigateToState;
    window.processChoice = (input) => {
        userInput.value = input;
        processInput();
    };

    submitButton.addEventListener('click', processInput);
    userInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            processInput();
        }
    });

    // Bootstrap
    navigateToState('core.start');

})();
