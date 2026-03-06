const gameData = {
    core: {
        start: {
            text: 'You find yourself in a sterile, white room. A single pedestal stands in the center, upon which rests a pulsating, crystalline sphere. A voice echoes in your mind: "The Chronos Sphere is your key and your prison. To escape, you must navigate the currents of time. But be warned, another traveler is lost in time. They will try to stop you, twisting the past to their own design. Do not let them."',
            options: {
                'inspect pedestal': 'core.initialization',
                'touch sphere': 'core.sphere'
            }
        },
        initialization: {
            text: 'The pedestal has a small screen and a keypad. It seems to be the control interface for the Sphere. A prompt on the screen reads: "CALIBRATION REQUIRED."',
            options: {
                'calibrate chronos': () => {
                    inventory.push('calibrated');
                    lastResponse = "Calibration complete. The Sphere stabilizes.";
                    navigateToState('core.sphere');
                },
                'back': 'core.start'
            }
        },
        sphere: {
            text: 'The Sphere pulses with a steady rhythm. Where will you go? (dino/past/future)',
            options: {
                'dino': 'dino.intro',
                'past': 'past.intro',
                'future': 'future.intro'
            },
            onEnter: () => {
                if (!hasItem('calibrated')) {
                    lastResponse = "The Sphere is too unstable to use. You need to calibrate it first.";
                    navigateToState('core.start');
                }
            }
        },
        vortex: {
            text: 'You are suspended in a swirling tunnel of light. You need to synchronize your temporal frequency to reach your destination.',
            options: {
                'sync': () => {
                    syncLevel += 25;
                    lastResponse = `Synchronization increased to ${syncLevel}%.`;
                    if (syncLevel >= 100) {
                        syncLevel = 0;
                        navigateToState(pendingDestination);
                    }
                }
            }
        },
        end: {
            text: 'You insert the key into the pedestal. The Chronos Sphere flares with a brilliant light, and the room dissolves around you. You have escaped. But the timeline remains scarred by Thorne\'s actions.',
            options: {
                'play again': 'core.start'
            }
        },
        master_of_time_ending: {
            text: 'You insert the key into the pedestal. The Temporal Stabilizer in your inventory activates, humming with a powerful energy. Beside it, Elara\'s locket begins to glow with a soft, comforting light. The Chronos Sphere resonates with these tokens of science and love. You see Dr. Thorne\'s path and gently nudge it, ensuring both safety and stability. In this corrected timeline, the accident never happens. Elara grows up, and Thorne remains a brilliant, happy man. You have become a guardian of the timeline.',
            options: {
                'play again': 'core.start'
            }
        },
        true_ending: {
            text: 'You insert the key into the pedestal. The Temporal Stabilizer components in your inventory resonate with the Sphere, stabilizing the temporal energies. You step out into a world that is finally stable. Dr. Thorne\'s daughter, Elara, is seen in the distance, a reminder of the choice you didn\'t have to make. You are the master of your own time now.',
            options: {
                'play again': 'core.start'
            }
        },
        paradox_ending: {
            text: 'The world around you shatters into a million crystalline fragments. Your meddling with time has created a paradox that has unraveled reality itself. You are lost in the void between moments.',
            options: {
                'start over': 'core.start'
            }
        },
        final_choice: {
            text: 'You stand before the Chronos Sphere. The three Temporal Cores orbit around it. You now understand Dr. Thorne\'s motivations. He is trying to save his daughter, Elara. You have a choice.',
            options: {
                'escape': 'core.true_ending',
                'appeal to thorne': () => {
                    if (hasItem("Elara's Locket")) {
                        return 'core.reconciliation_ending';
                    } else {
                        lastResponse = "Thorne doesn't listen. He is too far gone.";
                        return 'core.sacrifice_ending';
                    }
                }
            }
        },
        reconciliation_ending: {
            text: 'You show Thorne the locket. He stops, tears in his eyes. He realizes the damage he is doing. Together, you use the cores to stabilize the timeline. Thorne accepts the loss of Elara in the original timeline but finds peace knowing he hasn\'t destroyed the universe. You are both free.',
            options: {
                'play again': 'core.start'
            }
        },
        sacrifice_ending: {
            text: 'You choose to help Thorne. You pour the energy of the Temporal Cores into the Chronos Sphere to rewrite the past. The world dissolves. You remain in the void, a silent guardian of the world you gave everything to save.',
            options: {
                'play again': 'core.start'
            }
        },
        rift_1: {
            text: 'The timeline bleeds. Prehistoric ferns grow amidst holographic neon billboards. A robotic drone scans a passing Stegosaurus.',
            options: { 'move forward': 'core.rift_2' }
        },
        rift_2: {
            text: 'The scene shifts. A Tyrannosaurus Rex wanders through a medieval marketplace, knocking over a blacksmith\'s anvil.',
            options: { 'move forward': 'core.rift_3' }
        },
        rift_3: {
            text: 'Future city towers are reclaimed by jungle. The Chronos Sphere sits at the center, pulsating with a frantic rhythm.',
            options: { 'reach the sphere': 'core.final_choice' }
        }
    },
    dino: {
        intro: {
            text: 'The air is thick with humidity and the smell of ozone. You stand in a lush, prehistoric jungle. A deep, guttural roar echoes through the trees.',
            options: {
                'swamp': 'dino.swamp',
                'strange clearing': 'dino.strange_clearing',
                'ancient ruins': 'dino.ancient_ruins',
                'enter tall grass': 'dino.tall_grass',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'You enter a field of towering grass. You can hear rustling all around you. You need to be quiet.',
            options: {
                'move forward': 'dino.tall_grass_move',
                'move left': 'dino.tall_grass_move',
                'move right': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!journal.includes('Lost in the tall grass. Something is stalking me.')) {
                    journal.push('Lost in the tall grass. Something is stalking me.');
                }
            }
        },
        tall_grass_move: {
            text: 'You creep through the grass.',
            options: {
                'move forward': 'dino.tall_grass_check',
                'move left': 'dino.tall_grass_check',
                'move right': 'dino.tall_grass_check'
            },
            onEnter: () => {
                noiseLevel++;
                if (noiseLevel > 3) {
                    navigateToState('dino.tall_grass_fail');
                }
            }
        },
        tall_grass_check: {
            text: 'You pause to listen.',
            options: {
                'move forward': 'dino.tall_grass_move',
                'move left': 'dino.tall_grass_move',
                'move right': 'dino.find_toy'
            }
        },
        find_toy: {
            text: 'You find a small, silver locket in the grass. It shows a holographic photo of a young girl.',
            options: {
                'take locket': () => {
                    if (!hasItem("Elara's Locket")) {
                        inventory.push("Elara's Locket");
                        journal.push('Found a silver locket with the name "Elara" in the prehistoric era.');
                    }
                    navigateToState('dino.intro');
                },
                'leave': 'dino.intro'
            }
        },
        tall_grass_fail: {
            text: 'A Utahraptor leaps from the grass. You are too noisy.',
            options: { 'start over': 'core.start' }
        },
        ancient_ruins: {
            text: 'Stone ruins of an unknown civilization. An altar reads: "I speak without a mouth and hear without ears. What am I?"',
            options: {
                'an echo': 'dino.ruins_puzzle_success',
                'a ghost': 'dino.ruins_puzzle_fail',
                'leave': 'dino.intro'
            }
        },
        ruins_puzzle_success: {
            text: 'The altar glows, revealing the Temporal Core (Dino).',
            options: { 'leave': 'dino.intro' },
            onEnter: () => {
                if (!hasItem('Temporal Core (Dino)')) inventory.push('Temporal Core (Dino)');
            }
        },
        ruins_puzzle_fail: {
            text: 'The altar remains silent.',
            options: { 'leave': 'dino.intro' }
        },
        strange_clearing: {
            text: 'A hooded figure watches you from the edge of a clearing. Dr. Thorne is here.',
            options: {
                'talk to thorne': 'dino.antagonist_encounter',
                'leave': 'dino.intro'
            }
        },
        antagonist_encounter: {
            text: '"You shouldn\'t be here," Thorne whispers. He activates his wrist device.',
            options: { 'return to sphere': 'core.sphere' },
            onEnter: () => { paradoxScore += 10; }
        },
        swamp: {
            text: 'A murky swamp. A glowing tree oozes thick sap.',
            options: {
                'collect prehistoric sap': () => {
                    if (!hasItem('Prehistoric Sap')) inventory.push('Prehistoric Sap');
                    navigateToState('dino.swamp');
                },
                'leave': 'dino.intro'
            }
        }
    },
    past: {
        intro: {
            text: 'A medieval marketplace. You see a blacksmith, an alchemist, and a tavern.',
            options: {
                'blacksmith': 'past.blacksmith',
                'alchemist': 'past.alchemist_shop',
                'tavern': 'past.tavern',
                'visit monastery': 'past.monastery_check',
                'return to sphere': 'core.sphere'
            }
        },
        monastery_check: {
            text: 'The monastery gate is closed.',
            onEnter: () => {
                const required = ['singer', 'innkeeper'];
                const hasAll = required.every(r => rumorsCollected.includes(r));
                if (hasAll) navigateToState('past.monastery');
                else navigateToState('past.monastery_locked');
            }
        },
        monastery_locked: {
            text: 'The monks are wary of strangers. You need to gather more information in the tavern first.',
            options: { 'back': 'past.intro' }
        },
        monastery: {
            text: 'The monks welcome you. A secret chamber is hidden here.',
            options: {
                'visit library': 'past.library',
                'search for hidden chamber': 'past.hidden_chamber',
                'leave': 'past.intro'
            }
        },
        hidden_chamber: {
            text: 'You find Dr. Thorne\'s private study. A journal mentions his daughter, Elara. Scrawled in the margin of a physics textbook is a circled value: "Temporal Constant: 1.618".',
            options: { 'leave': 'past.monastery' },
            onEnter: () => {
                if (!journal.includes('Dr. Aris Thorne is trying to save his daughter.')) {
                    journal.push('Dr. Aris Thorne is trying to save his daughter.');
                }
            }
        },
        library: {
            text: 'A vast collection of scrolls. A chest riddle: "I have a spine, but no bones. What am I?"',
            options: {
                'a book': 'past.library_puzzle_success',
                'leave': 'past.monastery'
            }
        },
        library_puzzle_success: {
            text: 'The chest opens, revealing the Temporal Core (Past).',
            options: { 'leave': 'past.monastery' },
            onEnter: () => {
                if (!hasItem('Temporal Core (Past)')) inventory.push('Temporal Core (Past)');
            }
        },
        tavern: {
            text: 'A noisy tavern. A singer and an innkeeper are here.',
            options: {
                'talk to singer': 'past.singer',
                'talk to innkeeper': 'past.innkeeper',
                'leave': 'past.intro'
            }
        },
        singer: {
            text: 'The singer tells a tale of a man obsessed with time.',
            options: {
                'compliment her': () => {
                    reputation += 15;
                    if (!rumorsCollected.includes('singer')) rumorsCollected.push('singer');
                    lastResponse = "She smiles and tells you more about Thorne's history.";
                    navigateToState('past.tavern');
                },
                'back': 'past.tavern'
            }
        },
        innkeeper: {
            text: 'The innkeeper whispers about a hooded man searching for an "Ancient CPU".',
            options: {
                'buy information': () => {
                    if (!rumorsCollected.includes('innkeeper')) rumorsCollected.push('innkeeper');
                    lastResponse = "He mentions the blacksmith found something strange.";
                    navigateToState('past.tavern');
                },
                'back': 'past.tavern'
            }
        },
        blacksmith: {
            text: 'The blacksmith is hammering a strange, metallic object.',
            options: {
                'ask about CPU': () => {
                    if (reputation >= 10) {
                        if (!hasItem('Ancient CPU')) inventory.push('Ancient CPU');
                        lastResponse = "He gives you the object, trusting your reputation.";
                    } else {
                        lastResponse = "He doesn't trust you enough to part with it.";
                    }
                    navigateToState('past.intro');
                },
                'back': 'past.intro'
            }
        },
        alchemist_shop: {
            text: 'Potions and dust fill the shelves.',
            options: {
                'trade for temporal dust': () => {
                    if (hasItem('Ancient CPU')) {
                        removeItem('Ancient CPU');
                        inventory.push('temporal dust');
                        inventory.push('temporal dust');
                        lastResponse = "He gives you two pouches of dust for the CPU.";
                    } else {
                        lastResponse = "He wants that Ancient CPU the blacksmith has.";
                    }
                    navigateToState('past.intro');
                },
                'back': 'past.intro'
            }
        }
    },
    future: {
        intro: {
            text: 'A neon-drenched city. Drones hover overhead.',
            options: {
                'market': 'future.cyber_market',
                'tech lab': 'future.tech_lab',
                'ai tower': 'future.ai_tower',
                'leave': 'future.leave'
            }
        },
        cyber_market: {
            text: 'Holographic ads blink. A dealer sells temporal components.',
            options: {
                'buy temporal dust': () => {
                    if (hasItem('Ancient CPU')) {
                        removeItem('Ancient CPU');
                        inventory.push('temporal dust');
                        lastResponse = "You trade the CPU for dust.";
                    } else {
                        lastResponse = "You need an Ancient CPU.";
                    }
                    navigateToState('future.cyber_market');
                },
                'back': 'future.intro'
            }
        },
        tech_lab: {
            text: 'Advanced equipment hums.',
            options: {
                'craft': () => {
                    lastResponse = "Use the 'craft <item>' command. Recipes are in your notes.";
                    navigateToState('future.tech_lab');
                },
                'back': 'future.intro'
            }
        },
        ai_tower: {
            text: 'The AI core is heavily guarded.',
            options: {
                'hack gateway': 'future.hacking_gate_1',
                'back': 'future.intro'
            }
        },
        hacking_gate_1: {
            text: 'Gate 1: Sequence 2, 3, 5, 7, 11, 13, ...',
            puzzle: {
                solution: '17',
                successResponse: 'Gate 1 bypassed.',
                nextState: 'future.hacking_gate_2'
            }
        },
        hacking_gate_2: {
            text: 'Gate 2: Next Fibonacci number after 5...',
            puzzle: {
                solution: '8',
                successResponse: 'Gate 2 bypassed.',
                nextState: 'future.hacking_gate_3'
            }
        },
        hacking_gate_3: {
            text: 'Gate 3: The Temporal Constant (found in Thorne\'s notes).',
            puzzle: {
                solution: '1.618',
                successResponse: 'Access granted.',
                nextState: 'future.ai_core'
            }
        },
        ai_core: {
            text: 'You have breached the AI core. The Temporal Core (Future) is yours.',
            options: { 'leave': 'future.intro' },
            onEnter: () => {
                if (!hasItem('Temporal Core (Future)')) inventory.push('Temporal Core (Future)');
            }
        },
        antagonist_encounter: {
            text: 'Suspicion reached 100%. Security bots surround you as Dr. Thorne appears. "You were careless," he says.',
            options: { 'start over': 'core.start' }
        },
        leave: {
            text: 'Returning to the Chronos Sphere.',
            onEnter: () => { navigateToState('core.sphere'); }
        }
    }
};
