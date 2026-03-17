const gameData = {
    core: {
        start: {
            text: 'You find yourself in a sterile, white room. A single pedestal stands in the center, upon which rests a pulsating, crystalline sphere. A voice echoes in your mind: "The Chronos Sphere is your key and your prison. To escape, you must navigate the currents of time. But be warned, another traveler is lost in time. They will try to stop you, twisting the past to their own design. Do not let them."',
            options: {
                'inspect pedestal': 'core.initialization',
                'look around': 'core.room'
            }
        },
        initialization: {
            text: 'The pedestal has a small interface. It requires calibration before the sphere can be safely used. You see a sequence of flickering lights.',
            options: {
                'calibrate chronos': () => {
                    calibrated = true;
                    lastResponse = "System calibrated. The Chronos Sphere hums with a steady frequency.";
                    return 'core.sphere';
                },
                'back': 'core.start'
            }
        },
        room: {
            text: 'The room is bare, with no discernible doors or windows. The walls hum with a faint energy. The only object of interest is the Chronos Sphere on its pedestal.',
            options: {
                'inspect pedestal': 'core.initialization'
            }
        },
        sphere: {
            text: 'The Chronos Sphere pulses with a soft, inviting light. Where will you go?',
            options: {
                'dino': 'dino.intro',
                'past': 'past.intro',
                'future': 'future.intro',
                'activate cores': 'core.rift_1'
            }
        },
        vortex: {
            text: 'You are caught in the temporal vortex. The world around you is a blur of colors and sounds. You must synchronize your frequency with your destination.',
            options: {
                'sync': () => {
                    syncLevel += 50;
                    if (syncLevel >= 100) {
                        const dest = pendingDestination;
                        pendingDestination = null;
                        return dest;
                    }
                    lastResponse = "Synchronizing... Sync level at 50%.";
                    return 'core.vortex';
                }
            }
        },
        end: {
            text: 'You insert the key into the pedestal. The Chronos Sphere flares with a brilliant light, and the room dissolves around you. You have escaped. Congratulations!',
            options: { 'play again': 'core.start' }
        },
        master_of_time_ending: {
            text: 'You insert the key into the pedestal. The Temporal Stabilizer in your inventory activates, humming with a powerful energy. Beside it, Elara\'s locket begins to glow with a soft, comforting light. You have not only escaped, but you have become a master of time, a guardian of the timeline. Thorne and Elara are safe in a corrected reality.',
            options: { 'play again': 'core.start' }
        },
        true_ending: {
            text: 'You insert the key into the pedestal. The Temporal Stabilizer components in your inventory resonate with the Sphere, stabilizing the temporal energies. You step out into a world that is finally stable. Dr. Thorne\'s daughter, Elara, is seen in the distance, a reminder of the choice you didn\'t have to make.',
            options: { 'play again': 'core.start' }
        },
        paradox_ending: {
            text: 'The world around you shatters into a million crystalline fragments. Your meddling with time has created a paradox that has unraveled reality itself. You are lost in the void between moments.',
            options: { 'start over': 'core.start' }
        },
        antagonist_wins_ending: {
            text: 'You are trapped in a timeless void, a prison of the antagonist\'s making. You have failed. The antagonist has won. Their plan to reshape the past is now unopposed.',
            options: { 'start over': 'core.start' }
        },
        final_choice: {
            text: 'You stand before the Chronos Sphere, the three Temporal Cores orbiting around it. You now understand the antagonist\'s motivations. They are not a monster, but a desperate parent trying to save their child. You have a choice: use the cores to stabilize the timeline and escape, or use them to help the antagonist save their daughter.',
            options: {
                'escape': 'core.true_ending',
                'help the antagonist': 'core.sacrifice_ending'
            }
        },
        sacrifice_ending: {
            text: 'You choose to help the antagonist. You pour the energy of the Temporal Cores into the Chronos Sphere to rewrite the past and save Elara. You remain in the void, a silent guardian of the world you gave everything to save.',
            options: { 'play again': 'core.start' }
        },
        rift_1: {
            text: 'As you activate the key, the world doesn\'t dissolve. Instead, it bleeds. Prehistoric jungle is interspersed with flickering holographic billboards. A robotic drone from the future hums overhead.',
            options: {
                'stabilize rift': () => {
                    if (hasItem('temporal dust')) {
                        removeItem('temporal dust');
                        lastResponse = "The shimmering dust settles the chaotic energies.";
                        return 'core.rift_2';
                    }
                    lastResponse = "The rift is too unstable. You need something to anchor it.";
                    return 'core.rift_1';
                },
                'move forward': 'core.rift_2'
            }
        },
        rift_2: {
            text: 'The scene shifts. A medieval marketplace, but the cobblestones are overgrown with prehistoric moss. A Tyrannosaurus Rex wanders through the stalls.',
            options: {
                'stabilize rift': () => {
                    if (hasItem('Prehistoric Sap')) {
                        removeItem('Prehistoric Sap');
                        lastResponse = "The ancient sap acts as a temporal adhesive.";
                        return 'core.rift_3';
                    }
                    lastResponse = "The discordance is growing. You need a binding agent.";
                    return 'core.rift_2';
                },
                'move forward': 'core.rift_3'
            }
        },
        rift_3: {
            text: 'Finally, you reach the future city. Neon towers are being reclaimed by the jungle. The Chronos Sphere sits at the center, pulsating frantically.',
            options: { 'reach the sphere': 'core.final_choice' }
        }
    },
    dino: {
        intro: {
            text: 'The air is thick with humidity and the smell of ozone. You stand in a lush, prehistoric jungle. Towering ferns and strange, colossal flowers surround you. In the distance, a volcano spews a plume of smoke into the sky. You see a path, a cliff, a swamp, a clearing, and a blocked cave.',
            options: {
                'jungle path': 'dino.jungle_path',
                'cliff face': 'dino.cliff_face',
                'swamp': 'dino.swamp',
                'strange clearing': 'dino.strange_clearing',
                'blocked cave': 'dino.blocked_cave',
                'enter tall grass': 'dino.tall_grass',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'You enter a field of towering, prehistoric grass. It\'s thick and restricts your vision. You can hear rustling all around you. You need to be careful.',
            options: {
                'forward': 'dino.tall_grass_move',
                'left': 'dino.tall_grass_move',
                'right': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!journal.includes('Lost in the tall grass. Something is stalking me.')) {
                    journal.push('Lost in the tall grass. Something is stalking me.');
                }
            }
        },
        tall_grass_move: {
            text: 'You move through the grass. The rustling continues.',
            options: {
                'forward': 'dino.tall_grass_move',
                'left': 'dino.predator_nearby',
                'right': 'dino.find_toy',
                'leave': 'dino.intro'
            },
            onEnter: () => {
                noiseLevel++;
                if (noiseLevel > 3) {
                    navigateToState('dino.tall_grass_fail');
                }
            }
        },
        predator_nearby: {
            text: 'A low growl vibrates through the ground. You are very close to a predator.',
            options: {
                'forward': 'dino.tall_grass_fail',
                'left': 'dino.tall_grass_move',
                'right': 'dino.tall_grass_move'
            }
        },
        find_toy: {
            text: 'You emerge into a small, sunlit patch. There, half-buried in the soil, is a small, tarnished silver locket.',
            options: {
                'take locket': () => {
                    if (!hasItem("Elara's Locket")) {
                        inventory.push("Elara's Locket");
                        journal.push('Found a silver locket with the name "Elara" in the prehistoric era.');
                        return 'dino.locket_acquired';
                    }
                    return 'dino.intro';
                },
                'leave': 'dino.intro'
            }
        },
        locket_acquired: {
            text: 'You take the locket. On the back, a name is engraved: "Elara".',
            options: { 'leave': 'dino.intro' }
        },
        tall_grass_fail: {
            text: 'You walk right into the path of a hungry Utahraptor. You don\'t stand a chance.',
            options: { 'start over': 'core.start' }
        },
        jungle_path: {
            text: 'You follow the path to ancient ruins. A stone altar stands in the center, covered in a language you instinctively understand. It reads: "I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I?"',
            options: {
                'an echo': 'dino.ruins_puzzle_success',
                'a ghost': 'dino.intro',
                'leave': 'dino.intro'
            }
        },
        ruins_puzzle_success: {
            text: 'The altar glows. A hidden compartment opens, revealing a pulsating gem. You have found the Temporal Core (Dino).',
            options: { 'leave': 'dino.intro' },
            onEnter: () => {
                if (!hasItem('Temporal Core (Dino)')) inventory.push('Temporal Core (Dino)');
            }
        },
        strange_clearing: {
            text: 'A star map is carved into the ground. A hooded figure watches you.',
            options: {
                'remember symbol': () => {
                    if (!memory.includes('symbol')) memory.push('symbol');
                    return 'dino.intro';
                },
                'leave': 'dino.intro'
            }
        },
        swamp: {
            text: 'The air is thick with decay. A weeping tree oozes thick, amber sap.',
            options: {
                'collect prehistoric sap': () => {
                    if (!hasItem('Prehistoric Sap')) inventory.push('Prehistoric Sap');
                    return 'dino.intro';
                },
                'take crystal': () => {
                    if (!hasItem('Pulsating Crystal')) inventory.push('Pulsating Crystal');
                    return 'dino.intro';
                },
                'leave': 'dino.intro'
            }
        },
        blocked_cave: {
            text: 'A cave is blocked by a massive rockfall.',
            options: {
                'use explosive': () => {
                    if (hasItem('explosive')) {
                        removeItem('explosive');
                        if (!hasItem('ancient cpu')) inventory.push('ancient cpu');
                        return 'dino.cave_cleared';
                    }
                    lastResponse = "You need something powerful to clear this.";
                    return 'dino.blocked_cave';
                },
                'leave': 'dino.intro'
            }
        },
        cave_cleared: {
            text: 'The cave is open. You find an ancient piece of technology.',
            options: { 'leave': 'dino.intro' }
        },
        cliff_face: {
            text: 'A T-Rex blocks your path.',
            options: {
                'sneak past': 'dino.tall_grass_fail',
                'leave': 'dino.intro'
            }
        }
    },
    past: {
        intro: {
            text: 'Bustling medieval marketplace. You see a blacksmith, an alchemist, and a tavern. A path leads to a monastery.',
            options: {
                'blacksmith': 'past.blacksmith',
                'alchemist': 'past.alchemist_shop',
                'tavern': 'past.tavern',
                'visit monastery': () => {
                    if (rumorsCollected.length >= 2) return 'past.monastery';
                    return 'past.monastery_locked';
                },
                'return to sphere': 'core.sphere'
            }
        },
        monastery_locked: {
            text: 'The guards at the monastery gate are strict. You need to know more about what\'s going on in town before they will let you pass.',
            options: { 'back': 'past.intro' }
        },
        monastery: {
            text: 'The monks are known for their wisdom. A library and a hidden chamber are here.',
            options: {
                'visit library': 'past.library',
                'examine stone door': 'past.stone_door',
                'leave': 'past.intro'
            }
        },
        stone_door: {
            text: 'A solid granite door with no keyhole.',
            options: {
                'use sonic resonator': () => {
                    if (hasItem('Sonic Resonator')) return 'past.hidden_chamber';
                    return 'past.stone_door';
                },
                'leave': 'past.monastery'
            }
        },
        hidden_chamber: {
            text: 'Dr. Aris Thorne\'s private study. A textbook mentions a "Temporal Constant" of 1.618.',
            options: { 'leave': 'past.monastery' },
            onEnter: () => {
                if (!journal.includes('Thorne sought solace here after losing his daughter.')) {
                    journal.push('Thorne sought solace here after losing his daughter.');
                }
            }
        },
        library: {
            text: 'Ancient scrolls and books. A locked chest has a riddle: "I have a spine, but no bones. What am I?"',
            options: {
                'a book': 'past.library_puzzle_success',
                'leave': 'past.monastery'
            }
        },
        library_puzzle_success: {
            text: 'You found the Temporal Core (Past).',
            options: { 'leave': 'past.monastery' },
            onEnter: () => {
                if (!hasItem('Temporal Core (Past)')) inventory.push('Temporal Core (Past)');
            }
        },
        alchemist_shop: {
            text: 'The alchemist greets you.',
            options: {
                'trade ancient cpu': () => {
                    if (hasItem('ancient cpu')) {
                        removeItem('ancient cpu');
                        inventory.push('temporal dust');
                        inventory.push('temporal dust');
                        return 'past.alchemist_success';
                    }
                    return 'past.alchemist_shop';
                },
                'leave': 'past.intro'
            }
        },
        alchemist_success: {
            text: 'The alchemist gives you two pouches of temporal dust.',
            options: { 'leave': 'past.intro' }
        },
        blacksmith: {
            text: 'The blacksmith is working.',
            options: {
                'buy ancient cpu': () => {
                    if (reputation >= 10) {
                        if (!hasItem('ancient cpu')) inventory.push('ancient cpu');
                        return 'past.blacksmith_success';
                    }
                    lastResponse = "He doesn't trust you enough yet.";
                    return 'past.blacksmith';
                },
                'leave': 'past.intro'
            }
        },
        blacksmith_success: {
            text: 'You acquired the Ancient CPU.',
            options: { 'leave': 'past.intro' }
        },
        tavern: {
            text: 'Noisy tavern. A singer, some knights, and an innkeeper are here.',
            options: {
                'talk to singer': 'past.singer',
                'talk to innkeeper': 'past.innkeeper',
                'leave': 'past.intro'
            }
        },
        singer: {
            text: 'She sings of a lost scientist.',
            options: {
                'compliment her': () => {
                    reputation += 15;
                    if (!rumorsCollected.includes('singer')) rumorsCollected.push('singer');
                    lastResponse = "She smiles and tells you about the doctor on the hill.";
                    return 'past.tavern';
                },
                'leave': 'past.tavern'
            }
        },
        innkeeper: {
            text: 'The innkeeper is cleaning a mug.',
            options: {
                'ask about rumors': () => {
                    if (!rumorsCollected.includes('innkeeper')) rumorsCollected.push('innkeeper');
                    lastResponse = "He mentions a strange man visiting the monastery.";
                    return 'past.tavern';
                },
                'leave': 'past.tavern'
            }
        }
    },
    future: {
        intro: {
            text: 'Cyber-market and a Tech Lab. The AI tower looms in the distance.',
            options: {
                'market': 'future.cyber_market',
                'enter lab': 'future.tech_lab',
                'approach tower': 'future.ai_tower',
                'return to sphere': 'core.sphere'
            }
        },
        tech_lab: {
            text: 'High-tech lab.',
            options: {
                'take sonic resonator': () => {
                    if (!hasItem('Sonic Resonator')) inventory.push('Sonic Resonator');
                    return 'future.tech_lab';
                },
                'get explosive': () => {
                    if (!hasItem('explosive')) inventory.push('explosive');
                    return 'future.tech_lab';
                },
                'leave': 'future.intro'
            }
        },
        cyber_market: {
            text: 'Busy market.',
            options: {
                'buy temporal dust': () => {
                    if (hasItem('ancient cpu')) {
                        removeItem('ancient cpu');
                        inventory.push('temporal dust');
                        return 'future.market_success';
                    }
                    return 'future.intro';
                },
                'take data spike': () => {
                    if (!hasItem('data spike')) inventory.push('data spike');
                    return 'future.market_success';
                },
                'leave': 'future.intro'
            }
        },
        market_success: {
            text: 'Trade complete.',
            options: { 'leave': 'future.intro' }
        },
        ai_tower: {
            text: 'The AI core is protected by three security gates.',
            options: {
                'use data spike': () => {
                    if (hasItem('data spike')) return 'future.gate_1';
                    lastResponse = "You need a data spike to hack this.";
                    return 'future.ai_tower';
                },
                'leave': 'future.intro'
            }
        },
        gate_1: {
            text: 'Gate 1: "2, 3, 5, 7, 11, 13... What is next?"',
            puzzle: {
                answer: '17',
                successResponse: 'Access Granted to Gate 2.',
                nextState: 'future.gate_2'
            }
        },
        gate_2: {
            text: 'Gate 2: "1, 1, 2, 3, 5... What is next?"',
            puzzle: {
                answer: '8',
                successResponse: 'Access Granted to Gate 3.',
                nextState: 'future.gate_3'
            }
        },
        gate_3: {
            text: 'Gate 3: "Enter the Temporal Constant."',
            puzzle: {
                answer: '1.618',
                successResponse: 'Firewall collapsed. AI Core accessible.',
                nextState: 'future.ai_core'
            }
        },
        ai_core: {
            text: 'You found the Temporal Core (Future).',
            options: { 'leave': 'future.intro' },
            onEnter: () => {
                if (!hasItem('Temporal Core (Future)')) inventory.push('Temporal Core (Future)');
            }
        },
        antagonist_encounter: {
            text: 'The antagonist confronts you. "You don\'t understand! I can save her!"',
            options: { 'try to escape': 'core.antagonist_wins_ending' }
        }
    }
};
