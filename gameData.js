const gameData = {
    core: {
        start: {
            text: 'You find yourself in a sterile, white room. A single pedestal stands in the center, upon which rests a pulsating, crystalline sphere. A voice echoes in your mind: "The Chronos Sphere is your key and your prison. To escape, you must navigate the currents of time. But be warned, another traveler is lost in time. They will try to stop you, twisting the past to their own design. Do not let them." A faint, feminine whisper echoes in your mind as the voice fades: "He lies..."',
            options: {
                'inspect pedestal': 'core.initialization',
                'touch sphere': 'core.sphere'
            }
        },
        initialization: {
            text: 'The pedestal contains complex calibration controls. A screen reads: SYSTEM STATUS: UNSTABLE. CALIBRATION REQUIRED.',
            options: {
                'calibrate chronos': () => {
                    memory.push('calibrated');
                    return 'core.sphere';
                },
                'back': 'core.start'
            }
        },
        sphere: {
            text: 'The Chronos Sphere hums with power. You can sense three distinct temporal anchors: a primitive jungle (Dino), a medieval city (Past), and a neon metropolis (Future).',
            options: {
                'dino': 'dino.intro',
                'past': 'past.intro',
                'future': 'future.intro'
            },
            onEnter: () => {
                if (!memory.includes('calibrated')) {
                    lastResponse = "The sphere shocks you! It needs calibration first.";
                    navigateToState('core.start');
                }
            }
        },
        end: {
            text: 'You insert the key into the pedestal. The Chronos Sphere flares with a brilliant light, and the room dissolves around you. You have escaped. Congratulations!',
            options: {
                'play again': 'core.start'
            }
        },
        master_of_time_ending: {
            text: 'You insert the key into the pedestal. The Temporal Stabilizer in your inventory activates, humming with a powerful energy. Beside it, Elara\'s locket begins to glow with a soft, comforting light. The Chronos Sphere resonates with these tokens of science and love. You see Dr. Thorne\'s path and gently nudge it, ensuring safety and stability. In this corrected timeline, the accident never happens. Elara grows up, and Thorne remains a brilliant, happy man. Time is no longer a prison, but a canvas for your design.',
            options: {
                'play again': 'core.start'
            }
        },
        true_ending: {
            text: 'You insert the key into the pedestal. The Temporal Stabilizer components in your inventory resonate with the Sphere, stabilizing the temporal energies. You step out into a world that is finally stable, the Chronos Sphere humming its final song. You are the master of your own time now.',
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
            text: 'You stand before the Chronos Sphere, the three Temporal Cores orbiting around it. You now understand the antagonist\'s motivations. He is Dr. Aris Thorne, a desperate parent trying to save his daughter, Elara. You have a choice: use the cores to stabilize the timeline and escape, or appeal to Thorne using the locket you found.',
            options: {
                'escape': 'core.true_ending',
                'appeal to thorne': () => {
                    if (hasItem("Elara's Locket")) return 'core.reconciliation_ending';
                    return 'core.final_choice_fail';
                }
            }
        },
        reconciliation_ending: {
            text: 'You show the locket to Dr. Thorne. He freezes, tears welling in his eyes. "Elara..." he whispers. You explain that his actions are destroying the very world she would live in. Together, you use the stabilizer and the cores to fix the timeline without erasing her. You both return to a stable future, where he is reunited with his daughter.',
            options: {
                'play again': 'core.start'
            }
        },
        final_choice_fail: {
            text: "You try to appeal to him, but you have nothing to prove your connection to his past. He pushes you aside and initiates his own sequence, causing a catastrophic paradox.",
            options: {
                'start over': 'core.start'
            }
        },
        rift_1: {
            text: 'The rift is opening! Prehistoric jungle and future neon bleed together. You need to use Temporal Dust to stabilize the base layer. (Command: stabilize rift)',
            options: { 'back': 'core.sphere' }
        },
        rift_2: {
            text: 'The medieval marketplace is now overgrown with giant moss. Use Prehistoric Sap to bind the era-cracks. (Command: stabilize rift)',
            options: { 'back': 'core.sphere' }
        },
        rift_3: {
            text: 'The future city is collapsing into a volcano. Use the Stabilizing Agent to finalize the sync. (Command: stabilize rift)',
            options: { 'back': 'core.sphere' }
        }
    },
    dino: {
        intro: {
            text: 'The air is thick with humidity. You stand in a lush, prehistoric jungle. Roars echo in the distance. To your left is a field of tall grass, ahead is a strange clearing, and behind you is a murky swamp.',
            options: {
                'enter tall grass': 'dino.tall_grass',
                'strange clearing': 'dino.strange_clearing',
                'swamp': 'dino.swamp',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is twice your height. You can hear something moving. You should probably "listen" before every move. (Options: forward/left/right)',
            options: {
                'forward': 'dino.tall_grass_move',
                'left': 'dino.tall_grass_move',
                'right': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            }
        },
        tall_grass_move: {
            text: 'You push through the grass. Your heart pounds. Noise level is rising.',
            options: {
                'forward': 'dino.tall_grass_move',
                'left': 'dino.tall_grass_move',
                'right': 'dino.find_toy',
                'leave': 'dino.intro'
            }
        },
        find_toy: {
            text: 'In a small clearing within the grass, you find a silver locket. It contains a holographic photo of a girl and the name "Elara".',
            options: {
                'take locket': 'dino.locket_acquired',
                'leave': 'dino.intro'
            }
        },
        locket_acquired: {
            text: 'You take the locket. It feels significant.',
            options: { 'leave': 'dino.intro' },
            onEnter: () => {
                if (!hasItem("Elara's Locket")) inventory.push("Elara's Locket");
                if (!journal.includes('Found Elara\'s locket.')) journal.push('Found Elara\'s locket.');
            }
        },
        tall_grass_fail: {
            text: 'You made too much noise! A Utahraptor lunges from the grass. Everything goes dark.',
            options: { 'start over': 'core.start' }
        },
        strange_clearing: {
            text: 'A clearing with a stone altar. A riddle is carved here: "I speak without a mouth and hear without ears. What am I?"',
            options: {
                'an echo': 'dino.ruins_puzzle_success',
                'a ghost': 'dino.intro',
                'leave': 'dino.intro'
            }
        },
        ruins_puzzle_success: {
            text: 'The altar opens, revealing the Temporal Core (Dino).',
            options: { 'leave': 'dino.intro' },
            onEnter: () => {
                if (!hasItem('Temporal Core (Dino)')) inventory.push('Temporal Core (Dino)');
            }
        },
        swamp: {
            text: 'A bubbling swamp. A weeping tree oozes thick amber sap.',
            options: {
                'collect prehistoric sap': 'dino.collect_sap',
                'investigate pool': 'dino.swamp_pool',
                'leave': 'dino.intro'
            }
        },
        collect_sap: {
            text: 'You collect the Prehistoric Sap. It is incredibly sticky and warm.',
            options: { 'leave': 'dino.swamp' },
            onEnter: () => {
                if (!hasItem('Prehistoric Sap')) inventory.push('Prehistoric Sap');
            }
        },
        swamp_pool: {
            text: 'A skeleton in the pool holds a Pulsating Crystal.',
            options: {
                'take crystal': 'dino.crystal_acquired',
                'leave': 'dino.swamp'
            }
        },
        crystal_acquired: {
            text: 'You have the Pulsating Crystal.',
            options: { 'leave': 'dino.swamp' },
            onEnter: () => {
                if (!hasItem('Pulsating Crystal')) inventory.push('Pulsating Crystal');
            }
        }
    },
    past: {
        intro: {
            text: 'A medieval marketplace. You see an Alchemist, a Blacksmith, a Tavern, and a path to a Monastery.',
            options: {
                'alchemist': 'past.alchemist_shop',
                'blacksmith': 'past.blacksmith',
                'tavern': 'past.tavern',
                'monastery': () => {
                    if (rumorsCollected.includes('singer') && rumorsCollected.includes('innkeeper')) {
                        return 'past.monastery';
                    }
                    lastResponse = "The path to the monastery is guarded. I need more information about this place first.";
                    return 'past.intro';
                },
                'return to sphere': 'core.sphere'
            }
        },
        alchemist_shop: {
            text: 'The alchemist offers Temporal Dust for an Ancient CPU, or can synthesize items.',
            options: {
                'trade for dust': () => {
                    if (removeItem('ancient cpu')) {
                        inventory.push('temporal dust');
                        return 'past.alchemist_trade_success';
                    }
                    return 'past.alchemist_trade_fail';
                },
                'ask about "Aurum"': () => {
                    if (memory.includes('alchemist_password')) return 'past.alchemist_secret';
                    return 'past.alchemist_confused';
                },
                'leave': 'past.intro'
            }
        },
        alchemist_trade_success: {
            text: 'He hands you two pouches of Temporal Dust.',
            options: { 'leave': 'past.intro' },
            onEnter: () => {
                inventory.push('temporal dust'); // Already pushed one in the trade option, so this makes it two
            }
        },
        alchemist_trade_fail: {
            text: '"I need that strange metal from the blacksmith first!"',
            options: { 'leave': 'past.intro' }
        },
        alchemist_secret: {
            text: '"Ah, the password! Here, take this secret ingredient." He gives you Temporal Dust anyway.',
            options: { 'leave': 'past.intro' },
            onEnter: () => { if (!hasItem('temporal dust')) inventory.push('temporal dust'); }
        },
        alchemist_confused: { text: '"Aurum? That is just gold, traveler."', options: { 'back': 'past.alchemist_shop' } },
        tavern: {
            text: 'A rowdy tavern. You see a singer and an innkeeper.',
            options: {
                'talk to singer': 'past.singer_dialogue',
                'talk to innkeeper': 'past.innkeeper_dialogue',
                'eavesdrop': 'past.eavesdrop',
                'leave': 'past.intro'
            }
        },
        singer_dialogue: {
            dialogue: {
                start: {
                    text: '"Would you like to hear a song of the Chronos Sphere?"',
                    options: {
                        'compliment her': {
                            response: 'She smiles and tells you about the monastery guard\'s weakness.',
                            onChoose: () => {
                                reputation += 10;
                                if (!rumorsCollected.includes('singer')) rumorsCollected.push('singer');
                            },
                            nextState: 'past.tavern'
                        },
                        'ignore her': 'past.tavern'
                    }
                }
            }
        },
        innkeeper_dialogue: {
            dialogue: {
                start: {
                    text: '"What\'ll it be? Rumors are free, ale is not."',
                    options: {
                        'ask about the hooded figure': {
                            response: 'He whispers about a man named Thorne who visited the monastery.',
                            onChoose: () => {
                                if (!rumorsCollected.includes('innkeeper')) rumorsCollected.push('innkeeper');
                                if (!journal.includes('The antagonist is Dr. Aris Thorne, who is trying to save Elara.')) {
                                    journal.push('The antagonist is Dr. Aris Thorne, who is trying to save Elara.');
                                }
                            },
                            nextState: 'past.tavern'
                        },
                        'leave': 'past.tavern'
                    }
                }
            }
        },
        eavesdrop: {
            text: 'You hear someone mention "Aurum" is the key to the alchemist\'s heart.',
            options: { 'back': 'past.tavern' },
            onEnter: () => { if (!memory.includes('alchemist_password')) memory.push('alchemist_password'); }
        },
        monastery: {
            text: 'A quiet monastery. A library and a hidden chamber are here.',
            options: {
                'visit library': 'past.library',
                'hidden chamber': () => {
                    if (hasItem('Sonic Resonator')) return 'past.hidden_chamber';
                    lastResponse = "The door is sealed by a frequency lock.";
                    return 'past.monastery';
                },
                'leave': 'past.intro'
            }
        },
        library: {
            text: 'A riddle on a chest: "I have a spine but no bones. What am I?"',
            options: {
                'a book': 'past.library_success',
                'a skeleton': 'past.monastery',
                'leave': 'past.monastery'
            }
        },
        library_success: {
            text: 'You find the Temporal Core (Past).',
            options: { 'leave': 'past.monastery' },
            onEnter: () => { if (!hasItem('Temporal Core (Past)')) inventory.push('Temporal Core (Past)'); }
        },
        hidden_chamber: {
            text: 'Dr. Thorne\'s study. You find a note: "The Temporal Constant is 1.618. Remember this."',
            options: { 'leave': 'past.monastery' },
            onEnter: () => {
                if (!journal.includes('Temporal Constant: 1.618')) journal.push('Temporal Constant: 1.618');
            }
        },
        blacksmith: {
            text: 'The blacksmith is working on a strange piece of metal. "Found this in a crater," he grunts.',
            options: {
                'buy metal': () => {
                    inventory.push('ancient cpu');
                    return 'past.blacksmith_success';
                },
                'leave': 'past.intro'
            }
        },
        blacksmith_success: {
            text: 'You acquired another Ancient CPU.',
            options: { 'leave': 'past.intro' }
        }
    },
    future: {
        intro: {
            text: 'A neon city. A tech lab, a cyber market, and the AI Tower are visible.',
            options: {
                'tech lab': 'future.tech_lab',
                'cyber market': 'future.cyber_market',
                'ai tower': 'future.ai_tower',
                'return to sphere': 'core.sphere'
            }
        },
        tech_lab: {
            text: 'Advanced equipment. You can craft here.',
            options: {
                'take sonic resonator': 'future.take_resonator',
                'take ancient cpu': 'future.take_cpu',
                'leave': 'future.intro'
            }
        },
        take_resonator: {
            text: 'You take the Sonic Resonator.',
            options: { 'leave': 'future.tech_lab' },
            onEnter: () => { if (!hasItem('Sonic Resonator')) inventory.push('Sonic Resonator'); }
        },
        take_cpu: {
            text: 'You find an Ancient CPU discarded on a bench.',
            options: { 'leave': 'future.tech_lab' },
            onEnter: () => { if (!hasItem('ancient cpu')) inventory.push('ancient cpu'); }
        },
        cyber_market: {
            text: 'A shady dealer sells Stealth Decoys for Reputation.',
            options: {
                'buy decoy': () => {
                    if (reputation >= 10) {
                        reputation -= 10;
                        inventory.push('Stealth Decoy');
                        return 'future.market_success';
                    }
                    return 'future.market_fail';
                },
                'leave': 'future.intro'
            }
        },
        market_success: { text: 'You got a Stealth Decoy.', options: { 'leave': 'future.intro' } },
        market_fail: { text: '"You aren\'t famous enough for a discount!"', options: { 'leave': 'future.intro' } },
        ai_tower: {
            text: 'The AI core is guarded by three gates.',
            options: {
                'start hack': 'future.hacking_gate_1',
                'leave': 'future.intro'
            }
        },
        hacking_gate_1: {
            text: 'Gate 1: Next prime in sequence 2, 3, 5, 7, 11, 13...',
            puzzle: {
                solution: '17',
                successResponse: 'Gate 1 Bypassed.',
                failResponse: 'Incorrect. System alerted.',
                nextState: 'future.hacking_gate_2',
                onFail: () => { suspicion += 20; }
            }
        },
        hacking_gate_2: {
            text: 'Gate 2: Next Fibonacci number in sequence 1, 1, 2, 3, 5...',
            puzzle: {
                solution: '8',
                successResponse: 'Gate 2 Bypassed.',
                failResponse: 'Incorrect. Security drones approaching.',
                nextState: 'future.hacking_gate_3',
                onFail: () => { suspicion += 20; }
            }
        },
        hacking_gate_3: {
            text: 'Gate 3: Enter the Temporal Constant.',
            puzzle: {
                solution: '1.618',
                successResponse: 'AI Core Unlocked!',
                failResponse: 'Critical Failure. Lockdown initiated.',
                nextState: 'future.ai_core_unlocked',
                onFail: () => { suspicion += 30; }
            }
        },
        ai_core_unlocked: {
            text: 'You find the Temporal Core (Future) and the Temporal Key.',
            options: { 'leave': 'future.intro' },
            onEnter: () => {
                if (!hasItem('Temporal Core (Future)')) inventory.push('Temporal Core (Future)');
                if (!hasItem('temporal key')) inventory.push('temporal key');
            }
        },
        antagonist_encounter: {
            text: 'Dr. Thorne catches you! "I can\'t let you stop me, I have to save her!" He traps you in a time loop.',
            options: { 'start over': 'core.start' }
        }
    }
};