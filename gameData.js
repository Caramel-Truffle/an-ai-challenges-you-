const gameData = {
    core: {
        start: {
            text: 'You find yourself in a sterile, white room. A single pedestal stands in the center, upon which rests a pulsating, crystalline sphere. A voice echoes in your mind: "The Chronos Sphere is your key and your prison. To escape, you must navigate the currents of time. But be warned, another traveler is lost in time. They will try to stop you, twisting the past to their own design. Do not let them." A faint, feminine whisper echoes in your mind as the voice fades: "He lies..."',
            options: {
                'inspect pedestal': 'core.initialization',
                'look around': 'core.room'
            }
        },
        initialization: {
            text: 'The pedestal is covered in ancient, yet advanced circuitry. A holographic interface flickers to life, requesting a calibration sequence. "CHRONOS SYSTEM: OFFLINE. CALIBRATION REQUIRED."',
            options: {
                'calibrate chronos': 'core.sphere',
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
            text: 'The Chronos Sphere is now pulsating with a steady, rhythmic light. It is ready. Where will you go? (dino/past/future)',
            options: {
                'dino': 'dino.intro',
                'past': 'past.intro',
                'future': 'future.intro'
            }
        },
        vortex: {
            text: 'You are suspended in a swirling tunnel of light and sound. The boundaries between eras are blurring. You must focus your mind to stabilize the transition.',
            options: {
                'sync': () => {
                    syncLevel += 25;
                    if (syncLevel >= 100) {
                        const dest = pendingDestination;
                        pendingDestination = null;
                        return dest;
                    }
                    return 'core.vortex';
                }
            }
        },
        master_of_time_ending: {
            text: 'You activate the Temporal Cores. The Chronos Sphere resonates with tokens of science and love, and the room dissolves into a breathtaking vista of the entire timeline. You see the past, present, and future laid out before you, not as a chaotic mess, but as a beautiful, intricate tapestry. You have not only escaped, but you have become a master of time, a guardian of the timeline. You see Dr. Thorne\'s path and gently nudge it, ensuring both safety and stability. In this corrected timeline, the accident never happens. Elara grows up, and Thorne remains a brilliant, happy man. Time is no longer a prison, but a canvas for your design.',
            options: { 'play again': 'core.start' }
        },
        reconciliation_ending: {
            text: 'Standing before the rift, you hold out Elara\'s locket. Dr. Thorne freezes, the device in his hand trembling. "Where did you find that?" he whispers, his voice breaking. You tell him about finding it in the tall grass, a piece of his daughter that survived across eons. Together, you use the Cores not to rewrite history, but to stabilize it. Thorne finds peace, and you become the custodians of the Chronos Sphere, ensuring no one else is lost in time.',
            options: { 'play again': 'core.start' }
        },
        true_ending: {
            text: 'You insert the key into the pedestal. The Temporal Cores stabilize the energies. You have escaped and mastered the currents of time. You step out into a world that is finally stable, the Chronos Sphere humming its final song. Dr. Thorne\'s daughter, Elara, is seen in the distance, a reminder of the choice you didn\'t have to make. You are the master of your own time now.',
            options: { 'play again': 'core.start' }
        },
        paradox_ending: {
            text: 'The world around you shatters into a million fragments. Your meddling has created a paradox that has unraveled reality itself. You are lost in the void between moments.',
            options: { 'start over': 'core.start' }
        },
        antagonist_wins_ending: {
            text: 'You are trapped in a timeless void, a prison of Dr. Thorne\'s making. You have failed. The antagonist has won. Their plan to reshape the past is now unopposed. Your existence fades into nothingness.',
            options: { 'start over': 'core.start' }
        },
        final_choice: {
            text: 'You stand before the Chronos Sphere, the three Temporal Cores orbiting around it. You now understand the antagonist\'s motivations. They are not a monster, but a desperate parent trying to save their child. You have a choice: use the cores to stabilize the timeline and escape, or use them to help the antagonist save their daughter.',
            options: {
                'escape': 'core.true_ending',
                'help Thorne': 'core.sacrifice_ending',
                'appeal to Thorne': () => {
                    if (hasItem("Elara's Locket")) return 'core.reconciliation_ending';
                    return 'core.final_choice';
                }
            }
        },
        sacrifice_ending: {
            text: 'You choose to help Dr. Thorne. You pour the energy of the Temporal Cores into the Chronos Sphere to rewrite the past and save Elara. The timeline ripples and settles into a new shape. Dr. Thorne and Elara are reunited in a past that never was. You remain in the void, a silent guardian of the world you gave everything to save.',
            options: { 'play again': 'core.start' }
        },
        rift_1: {
            text: 'As you activate the cores, the world bleeds. You are standing in the prehistoric jungle, but flickering neon billboards are everywhere. The rift is unstable.',
            options: {
                'stabilize rift': () => {
                    if (hasItem('temporal dust')) {
                        removeItem('temporal dust');
                        return 'core.rift_2';
                    }
                    return 'core.rift_1_fail';
                },
                'retreat': 'core.start'
            }
        },
        rift_1_fail: {
            text: 'The rift is too unstable. You need Temporal Dust to mend the immediate ripples.',
            options: { 'back': 'core.start' }
        },
        rift_2: {
            text: 'The scene shifts. A T-Rex wanders through a medieval marketplace. The chaos is mounting.',
            options: {
                'stabilize rift': () => {
                    if (hasItem('Prehistoric Sap')) {
                        removeItem('Prehistoric Sap');
                        return 'core.rift_3';
                    }
                    return 'core.rift_2_fail';
                }
            }
        },
        rift_2_fail: {
            text: 'The prehistoric elements are overwhelming. You need something organic from that time, like Prehistoric Sap, to anchor it.',
            options: { 'back': 'core.start' }
        },
        rift_3: {
            text: 'Finally, you reach the future city, but it is being reclaimed by the jungle. The Chronos Sphere sits at the center, pulsating frantically.',
            options: { 'reach the sphere': 'core.final_choice' }
        }
    },
    dino: {
        intro: {
            text: 'The air is thick with humidity. You stand in a lush, prehistoric jungle. You see a path, a cliff, a swamp, and a field of tall grass.',
            options: {
                'jungle path': 'dino.jungle_path',
                'cliff face': 'dino.cliff_face',
                'swamp': 'dino.swamp',
                'enter tall grass': 'dino.tall_grass',
                'investigate glint': 'dino.crashed_ship',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'Towering grass surrounds you. Rustling sounds come from all sides. Be extremely quiet. (move forward/left/right, or listen)',
            options: {
                'forward': 'dino.tall_grass_move',
                'left': 'dino.tall_grass_move',
                'right': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!journal.includes('Lost in the tall grass.')) journal.push('Lost in the tall grass.');
            }
        },
        tall_grass_move: {
            text: 'You move carefully.',
            options: {
                'forward': () => {
                    noiseLevel++;
                    if (noiseLevel >= 3) return 'dino.tall_grass_fail';
                    return 'dino.tall_grass_move';
                },
                'left': () => {
                    noiseLevel = Math.max(0, noiseLevel - 1);
                    return 'dino.predator_nearby';
                },
                'right': () => {
                    noiseLevel++;
                    if (noiseLevel >= 3) return 'dino.tall_grass_fail';
                    return 'dino.find_toy';
                },
                'leave': 'dino.intro'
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
            text: 'You find a sunlit patch and a silver locket. On the back: "Elara".',
            options: {
                'take locket': 'dino.locket_acquired',
                'leave': 'dino.intro'
            }
        },
        locket_acquired: {
            text: 'Locket taken.',
            options: { 'leave': 'dino.intro' },
            onEnter: () => {
                if (!hasItem("Elara's Locket")) inventory.push("Elara's Locket");
                if (!journal.includes('Found Elara\'s locket.')) journal.push('Found Elara\'s locket.');
            }
        },
        tall_grass_fail: {
            text: 'A Utahraptor bursts from the grass. You didn\'t survive.',
            options: { 'start over': 'core.start' }
        },
        jungle_path: {
            text: 'A clearing where dinosaurs seem to communicate. There is a strange plant.',
            options: {
                'approach stegosaurus': 'dino.dino_puzzle_stegosaurus',
                'leave': 'dino.intro'
            }
        },
        dino_puzzle_stegosaurus: {
            text: 'The Stegosaurus is calm.',
            options: { 'approach triceratops': 'dino.dino_puzzle_triceratops', 'leave': 'dino.intro' }
        },
        dino_puzzle_triceratops: {
            text: 'The Triceratops lowers its head.',
            options: { 'approach raptor': 'dino.dino_puzzle_raptor', 'leave': 'dino.intro' }
        },
        dino_puzzle_raptor: {
            text: 'The Velociraptor clicks. Trust gained.',
            options: { 'take plant': 'dino.dino_puzzle_success', 'leave': 'dino.intro' }
        },
        dino_puzzle_success: {
            text: 'Dino-Lure acquired.',
            options: { 'leave': 'dino.intro' },
            onEnter: () => { if (!hasItem('dino-lure')) inventory.push('dino-lure'); }
        },
        cliff_face: {
            text: 'A T-Rex blocks a cave.',
            options: {
                'use dino-lure': 'dino.trex_distracted',
                'sneak past': 'dino.trex_fail',
                'leave': 'dino.intro'
            }
        },
        trex_distracted: {
            text: 'T-Rex drawn away.',
            options: { 'enter cave': 'dino.cave', 'leave': 'dino.intro' },
            onEnter: () => { removeItem('dino-lure'); }
        },
        trex_fail: {
            text: 'The T-Rex spotted you.',
            options: { 'start over': 'core.start' }
        },
        cave: {
            text: 'Inside the cave, you find the Temporal Core (Dino).',
            options: { 'leave': 'dino.intro' },
            onEnter: () => {
                if (!hasItem('Temporal Core (Dino)')) inventory.push('Temporal Core (Dino)');
                paradoxScore += 20;
            }
        },
        swamp: {
            text: 'Murky swamp. A skeleton has a glowing crystal. A tree oozes sap.',
            options: {
                'use vines': 'dino.swing_to_skeleton',
                'collect prehistoric sap': 'dino.collect_sap',
                'leave': 'dino.intro'
            }
        },
        collect_sap: {
            text: 'Sap collected.',
            options: { 'leave': 'dino.swamp' },
            onEnter: () => { if (!hasItem('Prehistoric Sap')) inventory.push('Prehistoric Sap'); }
        },
        swing_to_skeleton: {
            text: 'You swing to the skull.',
            options: { 'take crystal': 'dino.crystal_acquired', 'leave': 'dino.intro' }
        },
        crystal_acquired: {
            text: 'Pulsating Crystal acquired.',
            options: { 'leave': 'dino.intro' },
            onEnter: () => { if (!hasItem('Pulsating Crystal')) inventory.push('Pulsating Crystal'); }
        },
        crashed_ship: {
            text: 'Damaged alien ship.',
            options: { 'enter ship': 'dino.ship_console', 'leave': 'dino.intro' }
        },
        ship_console: {
            text: 'Console symbols: Zorp, Gleep, Floop.',
            options: { 'press zorp gleep floop': 'dino.ship_puzzle_success', 'leave': 'dino.intro' }
        },
        ship_puzzle_success: {
            text: 'Ancient CPU acquired.',
            options: { 'leave': 'dino.intro' },
            onEnter: () => { if (!hasItem('Ancient CPU')) inventory.push('Ancient CPU'); }
        }
    },
    past: {
        intro: {
            text: 'Medieval marketplace. Blacksmith, alchemist, tavern, and monastery path.',
            options: {
                'blacksmith': 'past.blacksmith',
                'alchemist': 'past.alchemist_shop',
                'tavern': 'past.tavern',
                'visit monastery': () => {
                    if (rumorsCollected.includes('singer') && rumorsCollected.includes('innkeeper')) return 'past.monastery';
                    return 'past.monastery_locked';
                },
                'return to sphere': 'core.sphere'
            }
        },
        monastery_locked: {
            text: 'Path guarded. "Gather more town info first."',
            options: { 'back': 'past.intro' }
        },
        monastery: {
            text: 'Monastery courtyard. Library and sealed stone door.',
            options: {
                'visit library': 'past.library',
                'examine stone door': 'past.stone_door',
                'leave': 'past.intro'
            }
        },
        stone_door: {
            text: 'Solid granite door.',
            options: {
                'use sonic resonator': () => {
                    if (hasItem('Sonic Resonator')) return 'past.hidden_chamber';
                    return 'past.stone_door_fail';
                },
                'leave': 'past.monastery'
            }
        },
        stone_door_fail: {
            text: 'No budge.',
            options: { 'leave': 'past.monastery' }
        },
        hidden_chamber: {
            text: 'Inside: "Dr. Aris Thorne" study. Text: "1.618" circled.',
            options: { 'leave': 'past.monastery' },
            onEnter: () => {
                if (!journal.includes("Thorne's study info: 1.618.")) journal.push("Thorne's study info: 1.618.");
                if (!memory.includes('temporal_constant')) memory.push('temporal_constant');
            }
        },
        library: {
            text: 'Locked chest. Riddle: "Spine but no bones, pages but no age. What am I?"',
            options: {
                'a book': 'past.library_puzzle_success',
                'read journal': 'past.antagonist_journal_1',
                'leave': 'past.monastery'
            }
        },
        library_puzzle_success: {
            text: 'Temporal Core (Past) acquired.',
            options: { 'leave': 'past.monastery' },
            onEnter: () => { if (!hasItem('Temporal Core (Past)')) inventory.push('Temporal Core (Past)'); }
        },
        antagonist_journal_1: {
            text: '"I\'m fixing the timeline for Elara."',
            options: { 'leave': 'past.library' },
            onEnter: () => { journal.push('Antagonist saving daughter Elara.'); }
        },
        alchemist_shop: {
            text: ' Wizened alchemist greets you.',
            options: {
                'ask for challenge': 'past.alchemist_riddle',
                'ask about synthesis': 'past.alchemist_synthesis',
                'trade ancient cpu': 'past.alchemist_trade',
                'leave': 'past.intro'
            }
        },
        alchemist_trade: {
            text: 'Trade successful: Temporal Dust acquired.',
            options: { 'leave': 'past.alchemist_shop' },
            onEnter: () => {
                if (hasItem('Ancient CPU')) {
                    removeItem('Ancient CPU');
                    inventory.push('temporal dust', 'temporal dust');
                    reputation += 10;
                }
            }
        },
        alchemist_synthesis: {
            text: 'Need Pulsating Crystal and Temporal Dust for Stabilizing Agent.',
            options: {
                'synthesize': () => {
                    if (hasItem('Pulsating Crystal') && hasItem('temporal dust')) {
                        removeItem('Pulsating Crystal');
                        removeItem('temporal dust');
                        inventory.push('Stabilizing Agent');
                        return 'past.alchemist_shop';
                    }
                    return 'past.alchemist_synthesis_fail';
                },
                'leave': 'past.alchemist_shop'
            }
        },
        alchemist_synthesis_fail: { text: 'Missing components.', options: { 'back': 'past.alchemist_shop' } },
        alchemist_riddle: {
            text: 'Riddle: "Cities but no houses, mountains but no trees. What am I?"',
            options: { 'a map': 'past.alchemist_riddle_success', 'leave': 'past.intro' }
        },
        alchemist_riddle_success: {
            text: 'Temporal Dust acquired.',
            options: { 'leave': 'past.intro' },
            onEnter: () => { if (!hasItem('temporal dust')) inventory.push('temporal dust'); }
        },
        blacksmith: {
            text: 'Blacksmith grunts.',
            options: {
                'ask about metal': () => {
                    if (reputation >= 10) return 'past.blacksmith_trade';
                    return 'past.blacksmith_busy';
                },
                'leave': 'past.intro'
            }
        },
        blacksmith_busy: { text: '"Too busy. Get a reputation first."', options: { 'leave': 'past.intro' } },
        blacksmith_trade: {
            text: 'Ancient CPU acquired.',
            options: { 'leave': 'past.intro' },
            onEnter: () => {
                if (!hasItem('Ancient CPU')) {
                    inventory.push('Ancient CPU');
                    paradoxScore += 10;
                }
            }
        },
        tavern: {
            text: 'Singer and innkeeper here.',
            options: { 'talk to singer': 'past.singer_dialogue', 'talk to innkeeper': 'past.innkeeper_dialogue', 'leave': 'past.intro' }
        },
        singer_dialogue: {
            text: '"Hear a song?"',
            options: {
                'compliment her': () => {
                    reputation += 15;
                    if (!rumorsCollected.includes('singer')) rumorsCollected.push('singer');
                    return 'past.singer_song';
                },
                'just listen': 'past.singer_song'
            }
        },
        singer_song: { text: 'Song of a "Chronos Lord".', options: { 'leave': 'past.tavern' } },
        innkeeper_dialogue: {
            text: '"What can I get you?"',
            options: {
                'ask about rumors': () => {
                    if (!rumorsCollected.includes('innkeeper')) rumorsCollected.push('innkeeper');
                    return 'past.innkeeper_rumors';
                },
                'leave': 'past.tavern'
            }
        },
        innkeeper_rumors: { text: '"Hooded figure visits the blacksmith."', options: { 'leave': 'past.tavern' } }
    },
    future: {
        intro: {
            text: 'Cyberpunk city. Market, lab, and AI tower.',
            options: { 'market': 'future.cyber_market', 'tech lab': 'future.tech_lab', 'ai tower': 'future.ai_tower', 'leave': 'future.leave' }
        },
        tech_lab: {
            text: 'Equipment for crafting.',
            options: {
                'craft stabilizer': 'future.craft_check',
                'take sonic resonator': 'future.take_resonator',
                'leave': 'future.intro'
            }
        },
        craft_check: {
            text: 'Checking components...',
            onEnter: () => {
                if (hasItem('ancient cpu') && hasItem('stabilizing agent') && hasItem('Prehistoric Sap')) {
                    removeItem('ancient cpu');
                    removeItem('stabilizing agent');
                    removeItem('Prehistoric Sap');
                    inventory.push('temporal stabilizer');
                    lastResponse = "Stabilizer crafted!";
                    navigateToState('future.tech_lab');
                } else {
                    navigateToState('future.craft_fail');
                }
            }
        },
        craft_fail: { text: 'Need CPU, Stabilizing Agent, and Sap.', options: { 'back': 'future.tech_lab' } },
        take_resonator: {
            text: 'Sonic Resonator taken.',
            options: { 'leave': 'future.tech_lab' },
            onEnter: () => { if (!hasItem('Sonic Resonator')) inventory.push('Sonic Resonator'); }
        },
        cyber_market: {
            text: 'Temporal Dust, Stealth Decoys, and Data Spikes available.',
            options: {
                'buy temporal dust': 'future.buy_dust',
                'buy decoy': () => { inventory.push('Stealth Decoy'); return 'future.cyber_market'; },
                'buy data spike': () => { inventory.push('data spike'); return 'future.cyber_market'; },
                'leave': 'future.intro'
            }
        },
        buy_dust: {
            text: 'Trading CPU...',
            onEnter: () => {
                if (hasItem('Ancient CPU')) {
                    removeItem('Ancient CPU');
                    inventory.push('temporal dust');
                    lastResponse = "Dust acquired.";
                    navigateToState('future.cyber_market');
                } else {
                    navigateToState('future.market_fail');
                }
            }
        },
        market_fail: { text: 'No CPU to trade.', options: { 'back': 'future.cyber_market' } },
        ai_tower: {
            text: 'AI tower looms.',
            options: {
                'use data spike': () => {
                    if (hasItem('data spike')) return 'future.hacking_gate_1';
                    return 'future.ai_fail';
                },
                'leave': 'future.intro'
            }
        },
        ai_fail: { text: 'Need a data spike.', options: { 'back': 'future.intro' } },
        hacking_gate_1: {
            text: 'GATE 1: Sequence "2, 3, 5, 7, 11, 13, ..."',
            options: { '15': 'future.antagonist_encounter', '17': 'future.hacking_gate_2', '19': 'future.antagonist_encounter' }
        },
        hacking_gate_2: {
            text: 'GATE 2: Fibonacci "1, 1, 2, 3, 5, ..."',
            options: { '7': 'future.antagonist_encounter', '8': 'future.hacking_gate_3', '9': 'future.antagonist_encounter' }
        },
        hacking_gate_3: {
            text: 'GATE 3: Enter the Constant.',
            options: { '1.618': 'future.hacking_success', '3.141': 'future.antagonist_encounter', '2.718': 'future.antagonist_encounter' }
        },
        hacking_success: {
            text: 'Temporal Core (Future) acquired.',
            options: { 'leave': 'future.intro' },
            onEnter: () => { if (!hasItem('Temporal Core (Future)')) inventory.push('Temporal Core (Future)'); }
        },
        antagonist_encounter: {
            text: 'Dr. Thorne appears. "Stop."',
            options: {
                'use decoy': () => {
                    if (hasItem('Stealth Decoy')) {
                        removeItem('Stealth Decoy');
                        suspicion = 0;
                        return 'future.intro';
                    }
                    return 'future.antagonist_fail';
                },
                'surrender': 'core.antagonist_wins_ending'
            }
        },
        antagonist_fail: { text: 'Overpowered.', options: { 'start over': 'core.start' } },
        leave: { text: 'Back to pedestal.', options: { 'return to sphere': 'core.sphere' } }
    }
};
