const gameData = {
    core: {
        start: {
            text: 'You find yourself in a sterile, white room. A single pedestal stands in the center, upon which rests a pulsating, crystalline sphere. A voice echoes in your mind: "The Chronos Sphere is your key and your prison. To escape, you must navigate the currents of time."',
            options: {
                'inspect pedestal': 'core.initialization',
                'touch sphere': 'core.sphere'
            }
        },
        initialization: {
            text: 'The pedestal has a keypad. A holographic display shows: "CALIBRATION REQUIRED. ENTER FIRST 4 DIGITS OF PI."',
            puzzle: {
                answer: '3141',
                successResponse: 'Calibration successful. The sphere glows with a steady, stable light.',
                nextState: 'core.start',
                onSuccess: () => {
                    if (!journal.includes('Sphere calibrated. Pulse is stable.')) {
                        journal.push('Sphere calibrated. Pulse is stable.');
                    }
                }
            }
        },
        sphere: {
            text: 'As you touch the sphere, your vision blurs. You feel a disorienting pull, and the world around you dissolves into a vortex of light and color. Where will you go? (dino/past/future)',
            options: {
                'dino': 'core.vortex_dino',
                'past': 'core.vortex_past',
                'future': 'core.vortex_future'
            }
        },
        vortex_dino: {
            text: 'You are caught in a temporal vortex. The prehistoric era is visible, but the signal is weak.',
            onEnter: () => { window.pendingDestination = 'dino.intro'; syncLevel = 0; },
            options: { 'sync': () => { syncLevel += 25; if (syncLevel >= 100) return window.pendingDestination; return 'core.vortex'; } }
        },
        vortex_past: {
            text: 'You are caught in a temporal vortex. The medieval era is visible, but the signal is weak.',
            onEnter: () => { window.pendingDestination = 'past.intro'; syncLevel = 0; },
            options: { 'sync': () => { syncLevel += 25; if (syncLevel >= 100) return window.pendingDestination; return 'core.vortex'; } }
        },
        vortex_future: {
            text: 'You are caught in a temporal vortex. The future era is visible, but the signal is weak.',
            onEnter: () => { window.pendingDestination = 'future.intro'; syncLevel = 0; },
            options: { 'sync': () => { syncLevel += 25; if (syncLevel >= 100) return window.pendingDestination; return 'core.vortex'; } }
        },
        vortex: {
            text: 'The vortex swirls around you. You must synchronize your frequency.',
            options: {
                'sync': () => {
                    syncLevel += 25;
                    if (syncLevel >= 100) return window.pendingDestination;
                    return 'core.vortex';
                }
            }
        },
        end: {
            text: 'You insert the key into the pedestal. The Chronos Sphere flares with a brilliant light, and the room dissolves around you. You have escaped. Congratulations!',
            options: {
                'play again': 'core.start'
            }
        },
        final_choice: {
            text: 'You stand before the Chronos Sphere, the three Temporal Cores orbiting around it. You now understand the antagonist\'s motivations. They are not a monster, but a desperate parent trying to save their child. You have a choice: use the cores to stabilize the timeline and escape, or use them to help the antagonist save their daughter, risking a paradox of unknown proportions.',
            options: {
                'escape': 'core.true_ending',
                'help the antagonist': 'core.sacrifice_ending'
            }
        },
        master_of_time_ending: {
            text: 'You insert the key into the pedestal. The Temporal Stabilizer in your inventory activates, humming with a powerful energy. Beside it, Elara\'s locket begins to glow with a soft, comforting light. The Chronos Sphere resonates with these tokens of science and love, and the room dissolves into a breathtaking vista of the entire timeline. You see the past, present, and future laid out before you, not as a chaotic mess, but as a beautiful, intricate tapestry. You have not only escaped, but you have become a master of time, a guardian of the timeline. You see Dr. Thorne\'s path and gently nudge it, ensuring both safety and stability. In this corrected timeline, the accident never happens. Elara grows up, and Thorne remains a brilliant, happy man. Time is no longer a prison, but a canvas for your design.',
            options: {
                'play again': 'core.start'
            }
        },
        true_ending: {
            text: 'You insert the key into the pedestal. The Temporal Stabilizer components in your inventory resonate with the Sphere, stabilizing the temporal energies. The room dissolves, not into a chaotic vortex, but into a serene landscape of swirling nebulae. You have escaped and mastered the currents of time. Dr. Thorne\'s daughter, Elara, is seen in the distance, a reminder of the choice you didn\'t have to make. You are the master of your own time now.',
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
        antagonist_wins_ending: {
            text: 'You are trapped in a timeless void, a prison of the antagonist\'s making. You have failed. The antagonist has won. Their plan to reshape the past is now unopposed. You can only watch as the timeline is rewritten, your own existence fading into nothingness.',
            options: {
                'start over': 'core.start'
            }
        },
        sacrifice_ending: {
            text: 'You choose to help the antagonist. You pour the energy of the Temporal Cores into the Chronos Sphere, not to escape, but to rewrite the past and save the antagonist\'s daughter. The world dissolves into a brilliant light. You have sacrificed your own escape for the sake of another. Dr. Thorne and Elara are reunited in a past that never was, their joy a faint echo in your mind. You remain in the void, a silent guardian of the world you gave everything to save.',
            options: {
                'play again': 'core.start'
            }
        },
        rift_1: {
            text: 'As you activate the cores, the world doesn\'t dissolve. Instead, it bleeds. Prehistoric jungle, medieval market, and neon skyscrapers overlap. The rift is unstable and threatening to tear you apart.',
            options: {
                'stabilize with temporal dust': () => {
                    if (inventory.includes('temporal dust')) {
                        inventory = inventory.filter(i => i !== 'temporal dust');
                        return 'core.rift_2';
                    }
                    return 'core.rift_fail';
                },
                'force passage': () => {
                    paradoxScore += 40;
                    return 'core.rift_2';
                }
            }
        },
        rift_2: {
            text: 'A Tyrannosaurus Rex wanders through a medieval marketplace while robotic drones scan the scene. The reality collapse is accelerating. You can feel your own timeline fraying.',
            options: {
                'use prehistoric sap': () => {
                    if (inventory.includes('Prehistoric Sap')) {
                        inventory = inventory.filter(i => i !== 'Prehistoric Sap');
                        return 'core.rift_3';
                    }
                    return 'core.rift_fail';
                },
                'force passage': () => {
                    paradoxScore += 40;
                    return 'core.rift_3';
                }
            }
        },
        rift_3: {
            text: 'Finally, you reach the future city center, reclaimed by vines and volcanoes. The Chronos Sphere sits at the center, pulsating with a frantic rhythm.',
            options: {
                'reach the sphere': 'core.final_choice'
            }
        },
        rift_fail: {
            text: 'The rift collapses under the weight of conflicting timelines. You are consumed by the paradox.',
            options: { 'start over': 'core.start' }
        }
    },
    dino: {
        intro: {
            text: 'Humidity and the smell of ozone. You stand in a lush, prehistoric jungle. A volcano spews smoke in the distance. You see a path, a cliff, a murky swamp, and ancient ruins. There is also a field of tall grass.',
            options: {
                'jungle path': 'dino.jungle_path',
                'cliff face': 'dino.cliff_face',
                'swamp': 'dino.swamp',
                'ancient ruins': 'dino.ancient_ruins',
                'enter tall grass': 'dino.tall_grass',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'You enter a field of towering, prehistoric grass. You can hear rustling all around you. You need to be quiet.',
            onEnter: () => {
                if (gameState !== 'dino.tall_grass_move' && gameState !== 'dino.predator_nearby') {
                    window.noiseLevel = 0;
                }
                if (!journal.includes('Something is stalking me in the tall grass.')) {
                    journal.push('Something is stalking me in the tall grass.');
                }
            },
            options: {
                'move forward': 'dino.tall_grass_move',
                'move left': 'dino.tall_grass_move',
                'move right': 'dino.tall_grass_move',
                'listen': () => { return 'dino.tall_grass'; },
                'leave': 'dino.intro'
            }
        },
        tall_grass_move: {
            text: 'You move carefully through the grass.',
            onEnter: () => {
                window.noiseLevel = (window.noiseLevel || 0) + 1;
                if (window.noiseLevel > 3) {
                    navigateToState('dino.tall_grass_fail');
                }
            },
            options: {
                'move forward': 'dino.tall_grass_move',
                'move left': 'dino.predator_nearby',
                'move right': 'dino.find_toy',
                'leave': 'dino.intro'
            }
        },
        predator_nearby: {
            text: 'A low growl vibrates through the ground. You are very close to a predator.',
            options: {
                'move forward': 'dino.tall_grass_fail',
                'move left': 'dino.tall_grass_move',
                'move right': 'dino.tall_grass_move'
            }
        },
        find_toy: {
            text: 'You find a small, silver locket in a sunlit patch. It contains a holographic photo of a young girl.',
            options: {
                'take locket': () => {
                    if (!inventory.includes("Elara's Locket")) {
                        inventory.push("Elara's Locket");
                        journal.push('Found a silver locket with the name "Elara".');
                    }
                    return 'dino.intro';
                },
                'leave': 'dino.intro'
            }
        },
        tall_grass_fail: {
            text: 'You walk right into the path of a hungry Utahraptor. You don\'t stand a chance.',
            options: { 'start over': 'core.start' }
        },
        ancient_ruins: {
            text: 'Ancient ruins, impossibly old. A stone altar reads: "I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I?"',
            options: {
                'an echo': 'dino.ruins_puzzle_success',
                'a ghost': 'dino.ruins_puzzle_fail',
                'music': 'dino.ruins_puzzle_fail',
                'leave': 'dino.intro'
            }
        },
        ruins_puzzle_success: {
            text: 'The altar glows. You have found the Temporal Core (Dino).',
            onEnter: () => { if (!inventory.includes('Temporal Core (Dino)')) inventory.push('Temporal Core (Dino)'); },
            options: { 'leave': 'dino.intro' }
        },
        ruins_puzzle_fail: {
            text: 'The altar remains silent.',
            options: { 'leave': 'dino.intro' }
        },
        swamp: {
            text: 'Murky water and glowing fungi. You see a massive skeleton in a pool. A pulsating light glows in its eye socket.',
            options: {
                'collect prehistoric sap': () => {
                    if (!inventory.includes('Prehistoric Sap')) inventory.push('Prehistoric Sap');
                    return 'dino.swamp';
                },
                'use vines to reach skeleton': 'dino.crystal_acquired',
                'leave': 'dino.intro'
            }
        },
        crystal_acquired: {
            text: 'You pry the Pulsating Crystal from the skull. It hums with immense energy.',
            onEnter: () => { if (!inventory.includes('Pulsating Crystal')) inventory.push('Pulsating Crystal'); },
            options: { 'leave': 'dino.intro' }
        },
        jungle_path: {
            text: 'You find a damaged scout ship. Inside, a console requires a data chip to reveal information.',
            options: {
                'enter ship': () => {
                    if (inventory.includes('alien data chip')) return 'dino.ship_success';
                    return 'dino.ship_locked';
                },
                'leave': 'dino.intro'
            }
        },
        ship_success: {
            text: 'The console displays: "THORNE PROJECT: CHRONOS. GOAL: SAVE ELARA FROM ACCIDENT 2154. CORES REQUIRED: 3."',
            onEnter: () => { journal.push('Thorne is trying to save Elara from an accident in 2154.'); },
            options: { 'leave': 'dino.intro' }
        },
        ship_locked: {
            text: 'The console is locked. You need an alien data chip.',
            options: { 'leave': 'dino.intro' }
        },
        cliff_face: {
            text: 'A Tyrannosaurus Rex blocks the path to a cave. You need a distraction.',
            options: {
                'use dino-lure': () => {
                    if (inventory.includes('dino-lure')) {
                        inventory = inventory.filter(i => i !== 'dino-lure');
                        return 'dino.cave';
                    }
                    return 'dino.trex_fail';
                },
                'sneak': 'dino.trex_fail',
                'leave': 'dino.intro'
            }
        },
        trex_fail: {
            text: 'The T-Rex spots you. It\'s over.',
            options: { 'start over': 'core.start' }
        },
        cave: {
            text: 'Inside the cave, you find an alien data chip.',
            onEnter: () => { if (!inventory.includes('alien data chip')) inventory.push('alien data chip'); },
            options: { 'leave': 'dino.intro' }
        }
    },
    past: {
        intro: {
            text: 'A bustling medieval marketplace. Merchants, guards, and a raucous tavern. You see a blacksmith, an alchemist, and a path to a monastery.',
            options: {
                'blacksmith': 'past.blacksmith',
                'alchemist': 'past.alchemist_shop',
                'tavern': 'past.tavern',
                'visit monastery': 'past.monastery',
                'return to sphere': 'core.sphere'
            }
        },
        blacksmith: {
            text: 'The blacksmith grunts. "Looking for something special? I found a metal that hums. I\'ll give it to you if you help me fix my reputation with the guards."',
            options: {
                'ask about metal': () => {
                    if (reputation >= 10) return 'past.blacksmith_metal';
                    return 'past.blacksmith_no_rep';
                },
                'leave': 'past.intro'
            }
        },
        blacksmith_no_rep: {
            text: '"I don\'t trust you enough yet. Go help folks in the tavern first."',
            options: { 'leave': 'past.intro' }
        },
        blacksmith_metal: {
            text: 'He hands you a strange, geometric metal object. "Found it in a crater. It\'s yours."',
            onEnter: () => { if (!inventory.includes('Ancient CPU')) inventory.push('Ancient CPU'); },
            options: { 'leave': 'past.intro' }
        },
        alchemist_shop: {
            text: '"Welcome, traveler. I can synthesize a Stabilizing Agent if you bring me Prehistoric Sap and a catalyst like Temporal Dust."',
            options: {
                'synthesize agent': () => {
                    if (inventory.includes('Prehistoric Sap') && inventory.includes('temporal dust')) {
                        inventory = inventory.filter(i => i !== 'Prehistoric Sap' && i !== 'temporal dust');
                        inventory.push('Stabilizing Agent');
                        return 'past.alchemist_success';
                    }
                    return 'past.alchemist_fail';
                },
                'leave': 'past.intro'
            }
        },
        alchemist_success: {
            text: 'He hands you a swirling, iridescent liquid. "Use it wisely."',
            options: { 'leave': 'past.intro' }
        },
        alchemist_fail: {
            text: '"You lack the materials. Sap and Dust, traveler."',
            options: { 'leave': 'past.intro' }
        },
        tavern: {
            text: 'Music and gambling. A singer performs a sad song. Knights are gambling.',
            options: {
                'talk to singer': () => {
                    reputation += 15;
                    return 'past.singer_dialogue';
                },
                'talk to knights': 'past.knights_dialogue',
                'leave': 'past.intro'
            }
        },
        singer_dialogue: {
            text: '"Thank you for listening. The guards have been harsh lately. Your kindness helps."',
            options: { 'leave': 'past.tavern' }
        },
        knights_dialogue: {
            text: 'The knights are talking about a hidden chamber in the monastery.',
            onEnter: () => { journal.push('Knights mention a hidden chamber at the monastery.'); },
            options: { 'leave': 'past.tavern' }
        },
        monastery: {
            text: 'A secluded monastery. The monks collect ancient artifacts.',
            options: {
                'visit library': 'past.library',
                'examine stone door': 'past.stone_door',
                'leave': 'past.intro'
            }
        },
        stone_door: {
            text: 'A solid granite door. No keyhole.',
            options: {
                'use sonic resonator': () => {
                    if (inventory.includes('Sonic Resonator')) return 'past.hidden_chamber';
                    return 'past.stone_door_fail';
                },
                'leave': 'past.monastery'
            }
        },
        stone_door_fail: {
            text: 'The door doesn\'t budge.',
            options: { 'leave': 'past.monastery' }
        },
        hidden_chamber: {
            text: 'Inside, you find a private study. A nameplate reads: "Dr. Aris Thorne". A journal entry mentions his daughter Elara.',
            onEnter: () => {
                journal.push("Dr. Thorne's motive: He is trying to save his daughter, Elara.");
            },
            options: { 'leave': 'past.monastery' }
        },
        library: {
            text: 'A locked chest with a riddle: "I have a spine, but no bones. I have pages, but no age. What am I?"',
            options: {
                'a book': 'past.library_puzzle_success',
                'a map': 'past.library_puzzle_fail',
                'leave': 'past.monastery'
            }
        },
        library_puzzle_success: {
            text: 'The chest opens. You have found the Temporal Core (Past).',
            onEnter: () => { if (!inventory.includes('Temporal Core (Past)')) inventory.push('Temporal Core (Past)'); },
            options: { 'leave': 'past.monastery' }
        },
        library_puzzle_fail: {
            text: 'The chest remains locked.',
            options: { 'leave': 'past.monastery' }
        }
    },
    future: {
        intro: {
            text: 'Chrome and neon. Skyscrapers and drones. A cyber-market and a tech lab.',
            options: {
                'market': 'future.cyber_market',
                'enter lab': 'future.tech_lab',
                'leave': 'future.leave'
            }
        },
        cyber_market: {
            text: 'Bio-enhancements and data crystals. A data broker offers information.',
            options: {
                'talk to data broker': 'future.data_broker',
                'buy temporal dust': () => {
                    inventory.push('temporal dust');
                    return 'future.cyber_market';
                },
                'leave': 'future.intro'
            }
        },
        data_broker: {
            text: 'The broker gives you a data spike. "Disrupt the AI tower with this," he whispers.',
            onEnter: () => { if (!inventory.includes('data spike')) inventory.push('data spike'); },
            options: { 'leave': 'future.cyber_market' }
        },
        tech_lab: {
            text: 'Sterile and advanced. A terminal displays temporal equations.',
            options: {
                'take sonic resonator': () => {
                    if (!inventory.includes('Sonic Resonator')) inventory.push('Sonic Resonator');
                    return 'future.tech_lab';
                },
                'craft stabilizer': () => {
                    if (inventory.includes('Ancient CPU') && inventory.includes('Stabilizing Agent')) {
                        inventory = inventory.filter(i => i !== 'Ancient CPU' && i !== 'Stabilizing Agent');
                        inventory.push('temporal stabilizer');
                        return 'future.craft_success';
                    }
                    return 'future.craft_fail';
                },
                'leave': 'future.intro'
            }
        },
        craft_success: {
            text: 'The stabilizer is complete. It hums with a sense of order.',
            options: { 'leave': 'future.intro' }
        },
        craft_fail: {
            text: 'You lack the CPU or the Agent.',
            options: { 'leave': 'future.intro' }
        },
        leave: {
            text: 'You stand before the AI tower.',
            options: {
                'approach tower': 'future.ai_tower',
                'return to sphere': 'core.sphere'
            }
        },
        ai_tower: {
            text: 'A holographic interface appears. "STATE PURPOSE."',
            options: {
                'use data spike': 'future.hacking_node_1',
                'leave': 'future.leave'
            }
        },
        hacking_node_1: {
            text: 'Hacking Node 1: "PRIME BETWEEN 10 AND 15."',
            puzzle: {
                answer: '13',
                successResponse: 'Encryption layer bypassed.',
                nextState: 'future.hacking_node_2'
            }
        },
        hacking_node_2: {
            text: 'Hacking Node 2: "SEQUENCE: 1, 1, 2, 3, 5, ..."',
            puzzle: {
                answer: '8',
                successResponse: 'Core access granted. Temporal Core (Future) acquired.',
                onSuccess: () => { if (!inventory.includes('Temporal Core (Future)')) inventory.push('Temporal Core (Future)'); },
                nextState: 'future.leave'
            }
        }
    }
};
