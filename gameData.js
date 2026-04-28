const gameData = {
    core: {
        start: {
            text: 'You awaken in a chamber of white light. In the center stands a pedestal with a crystalline sphere pulsating with chronological energy. A terminal at the base displays a message: "TEMPORAL CALIBRATION REQUIRED. ENTER INITIALIZATION CODE TO PROCEED."',
            puzzle: {
                answer: '3141',
                successResponse: 'Calibration successful. The Chronos Sphere hums to life, opening the portal.',
                nextState: 'core.initialization'
            },
            onEnter: () => {
                addToChronicle("Chronos System v1.0.4 Online. Waiting for user input...");
            }
        },
        initialization: {
            text: 'The Chronos Sphere is now fully active. A faint, feminine whisper echoes in your mind: "He lies... find the truth in the past." The sphere glows with three distinct colors: Green, Gold, and Cyan.',
            options: {
                'inspect pedestal': 'core.pedestal_inspect',
                'touch sphere': 'core.sphere'
            }
        },
        pedestal_inspect: {
            text: 'The pedestal is inscribed with complex equations. One value is highlighted: "TEMPORAL_CONSTANT = 1.618". You notice a small slot for a silver locket.',
            options: {
                'back': 'core.initialization'
            }
        },
        sphere: {
            text: 'The vortex beckons. Where will you navigate? (dino/past/future)',
            options: {
                'dino': 'dino.intro',
                'past': 'past.intro',
                'future': 'future.intro'
            }
        },
        vortex: {
            text: 'You are caught in the temporal stream. The strain of travel is immense. You must synchronize your frequency with the destination to stabilize the transition.',
            options: {
                'sync': () => {
                    // Global sync command handles logic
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
        master_of_time_ending: {
            text: 'You insert the key into the pedestal. The Temporal Stabilizer in your inventory activates, humming with a powerful energy. Beside it, Elara\'s locket begins to glow with a soft, comforting light. The Chronos Sphere resonates with these tokens of science and love, and the room dissolves into a breathtaking vista of the entire timeline. You see the past, present, and future laid out before you, not as a chaotic mess, but as a beautiful, intricate tapestry. You have not only escaped, but you have become a master of time, a guardian of the timeline. You are free to go anywhere, anywhen. The universe unfolds before you like a map, every moment a destination. You see Dr. Thorne\'s path and gently nudge it, ensuring both safety and stability. In this corrected timeline, the accident never happens. Elara grows up, and Thorne remains a brilliant, happy man. Time is no longer a prison, but a canvas for your design.',
            options: {
                'play again': 'core.start'
            }
        },
        true_ending: {
            text: 'You insert the key into the pedestal. The Temporal Stabilizer components in your inventory resonate with the Sphere, stabilizing the temporal energies. The room dissolves, not into a chaotic vortex, but into a serene landscape of swirling nebulae. You have escaped and mastered the currents of time. You are free to choose your own destiny. You step out into a world that is finally stable, the Chronos Sphere humming its final song. Dr. Thorne\'s daughter, Elara, is seen in the distance, a reminder of the choice you didn\'t have to make. You are the master of your own time now.',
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
        final_choice: {
            text: 'You stand before the Chronos Sphere, the three Temporal Cores orbiting around it. Dr. Thorne is here, his hands trembling as he reaches for the controls. "Please," he whispers. "I only want my daughter back. The world doesn\'t matter without her." You now understand his desperation. You have a choice: use the cores to stabilize the timeline and escape, help him save Elara despite the risks, or try to find a middle path if you have the means.',
            options: {
                'escape': 'core.true_ending',
                'help Thorne': 'core.sacrifice_ending',
                'reason with Thorne': () => {
                    const knowsMotive = journal.some(j => j.includes('Elara') && j.includes('Thorne'));
                    if (inventory.includes("Elara's Locket") && knowsMotive) {
                        return 'core.redemption_path';
                    }
                    return 'core.reason_fail';
                }
            }
        },
        reason_fail: {
            text: '"I don\'t have time for talk!" Thorne screams. "Either help me or get out of my way!"',
            options: {
                'escape': 'core.true_ending',
                'help Thorne': 'core.sacrifice_ending'
            }
        },
        redemption_path: {
            text: 'You hold out the silver locket. Thorne freezes, his eyes fixed on the holographic photo of Elara. "Where... where did you find this?" he gasps. You explain that you found it in the prehistoric era—a echo of a life he hasn\'t saved yet. You tell him that together, you can stabilize the timeline without destroying reality, using the Stabilizing Agent and the Cores to anchor her existence to a safe point.',
            options: {
                'activate stabilizer': 'core.master_of_time_ending'
            },
            onEnter: () => {
                if (!inventory.includes('Stabilizing Agent')) {
                    // Fallback if they didn't get the agent
                    window.state.gameState = 'core.reason_fail';
                }
            }
        },
        sacrifice_ending: {
            text: 'You choose to help the antagonist. You pour the energy of the Temporal Cores into the Chronos Sphere, not to escape, but to rewrite the past and save the antagonist\'s daughter. The world dissolves into a brilliant light. You do not know if you have succeeded, or if you have just created a new, even more terrible timeline. But you do know that you have made a choice. You have sacrificed your own escape for the sake of another. You have become a true master of time. The timeline ripples and settles into a new, unfamiliar shape. Dr. Thorne and Elara are reunited in a past that never was, their joy a faint echo in your mind. You remain in the void, a silent guardian of the world you gave everything to save.',
            options: {
                'play again': 'core.start'
            }
        },
        rift_1: {
            text: 'As you activate the key, the world doesn\'t dissolve. Instead, it bleeds. You are standing in the prehistoric jungle, but the towering ferns are interspersed with flickering holographic neon billboards advertising bio-implants. A robotic drone from the future hums overhead, scanning a passing Stegosaurus.',
            options: {
                'move forward': 'core.rift_2'
            }
        },
        rift_2: {
            text: 'The scene shifts. You are in the medieval marketplace, but the cobblestones are cracked and overgrown with massive prehistoric moss. A Tyrannosaurus Rex wanders through the stalls, casually knocking over a blacksmith\'s anvil while a confused knight watches from a distance, clutching a futuristic data spike.',
            options: {
                'move forward': 'core.rift_3'
            }
        },
        rift_3: {
            text: 'Finally, you reach the future city. The neon towers are still there, but they are being reclaimed by the jungle. Vines thick as tree trunks wrap around the skyscrapers, and the artificial sky is filled with the smoke of a distant volcano. The Chronos Sphere sits at the center of this chaos, pulsating with a frantic, uneven rhythm.',
            options: {
                'reach the sphere': 'core.final_choice'
            }
        }
    },
    dino: {
        intro: {
            text: 'Humidity clings to your skin like a shroud. You stand in a world of colossal ferns and gargantuan predators. To the north, a sulfurous swamp bubbles. To the east, a field of towering grass rustles with unseen life. In the distance, a metallic glint hints at something out of time.',
            options: {
                'swamp': 'dino.swamp',
                'enter tall grass': 'dino.tall_grass',
                'investigate glint': 'dino.crashed_ship',
                'jump to past': 'past.intro',
                'jump to future': 'future.intro',
                'return to sphere': 'core.sphere'
            },
            onEnter: () => {
                addToChronicle("Arrived in the Cretaceous Era. Biological signals detected.");
            }
        },
        tall_grass: {
            text: 'The grass here is twelve feet tall, brittle and sharp. Every step is a gamble. You must move silently. You can hear heavy breathing nearby. Use "LISTEN" to track the predator.',
            options: {
                'move forward': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (window.state.prevState !== 'dino.tall_grass_move' && window.state.prevState !== 'dino.predator_nearby') {
                    window.state.noiseLevel = 0;
                }
                if (!journal.includes('The tall grass is home to a predator. Noise attracts it.')) {
                    journal.push('The tall grass is home to a predator. Noise attracts it.');
                }
            }
        },
        tall_grass_move: {
            text: 'You push through the stalks. The rustling behind you intensifies. One more loud step and you\'re prey.',
            options: {
                'move forward': 'dino.find_locket',
                'left': 'dino.tall_grass_move',
                'right': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            },
            onEnter: () => {
                window.state.noiseLevel += 1;
                if (window.state.noiseLevel > 3) {
                    navigateToState('dino.tall_grass_fail');
                }
            }
        },
        find_locket: {
            text: 'You emerge into a small clearing. Half-buried in the mud is a silver locket. It looks centuries old, yet the metal is untarnished. Inside is a photo of a young girl with the name "Elara" engraved on the back.',
            options: {
                'take locket': 'dino.locket_acquired',
                'leave': 'dino.intro'
            }
        },
        locket_acquired: {
            text: 'The locket feels heavy with more than just metal. You tuck it away safely.',
            options: {
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!inventory.includes("Elara's Locket")) inventory.push("Elara's Locket");
                if (!journal.includes('Found a locket belonging to "Elara" in the prehistoric era.')) {
                    journal.push('Found a locket belonging to "Elara" in the prehistoric era.');
                }
            }
        },
        tall_grass_fail: {
            text: 'A Utahraptor bursts from the grass, its talons flashing in the sun. You never even had a chance to scream.',
            options: {
                'start over': 'core.start'
            }
        },
        swamp: {
            text: 'The swamp is a graveyard of giants. In the center of a murky pool, a massive skeleton rests. A pulsating light glows from its eye socket. Thick vines hang from the canopy above.',
            options: {
                'swing across': 'dino.skeleton_reach',
                'swim': 'dino.swim_fail',
                'leave': 'dino.intro'
            }
        },
        skeleton_reach: {
            text: 'You swing across and pry the glowing crystal from the bone. You have acquired the Temporal Core (Dino).',
            options: {
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Dino)')) inventory.push('Temporal Core (Dino)');
            }
        },
        swim_fail: {
            text: 'The water ripples as a prehistoric croc-like beast pulls you under. Darkness follows.',
            options: {
                'start over': 'core.start'
            }
        },
        crashed_ship: {
            text: 'A scout ship from the future lies broken in the mud. Its systems are offline, but a terminal is still active. It requires a code derived from the square of 6.',
            puzzle: {
                answer: '36',
                successResponse: 'System bypass successful. You extract a data chip.',
                nextState: 'dino.chip_acquired'
            }
        },
        chip_acquired: {
            text: 'You have the Alien Data Chip.',
            options: { 'leave': 'dino.intro' },
            onEnter: () => {
                if (!inventory.includes('Ancient CPU')) inventory.push('Ancient CPU');
            }
        }
    },
    past: {
        intro: {
            text: 'The air smells of woodsmoke and livestock. You are in a medieval marketplace. To the north, a grand monastery looms on a hill. To the west, an alchemist\'s shop invites curiosity. In the center, a tavern overflows with noise.',
            options: {
                'monastery': 'past.monastery_blocked',
                'alchemist': 'past.alchemist_shop',
                'tavern': 'past.tavern',
                'jump to dino': 'dino.intro',
                'jump to future': 'future.intro',
                'return to sphere': 'core.sphere'
            }
        },
        monastery_blocked: {
            text: 'The monastery gates are shut. A monk tells you they are only open to those who have "heard the truth of the town". Perhaps the tavern has information.',
            options: { 'back': 'past.intro' }
        },
        monastery_get: {
            text: 'The gates are open. The courtyard is peaceful. A heavy stone door at the back pulses with a familiar frequency. A small library sits to the left.',
            options: {
                'library': 'past.library',
                'look for clues': 'past.hidden_chamber',
                'leave': 'past.intro'
            }
        },
        library: {
            text: 'The library is filled with dusty scrolls. One manuscript catches your eye. It discusses the "Divine Ratio" and how it governs the flow of time. A chest in the corner has a lock requiring a three-digit code.',
            puzzle: {
                answer: '161',
                successResponse: 'The chest clicks open, revealing a glowing gem.',
                nextState: 'past.core_acquired'
            },
            onEnter: () => {
                if (!journal.includes('The monastery lock code is derived from the Temporal Constant (1.618).')) {
                    journal.push('The monastery lock code is derived from the Temporal Constant (1.618).');
                }
            }
        },
        core_acquired: {
            text: 'You have acquired the Temporal Core (Past).',
            options: { 'leave': 'past.monastery_get' },
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Past)')) inventory.push('Temporal Core (Past)');
            }
        },
        hidden_chamber: {
            text: 'Hidden behind a tapestry, you find a small study. A journal on the desk belongs to Dr. Aris Thorne. It speaks of his daughter, Elara, and his plan to use the Sphere to save her from a tragic accident. "The Temporal Constant 1.618 is the anchor," he wrote.',
            options: { 'leave': 'past.monastery_get' },
            onEnter: () => {
                if (!journal.includes('Dr. Aris Thorne is trying to save his daughter, Elara.')) {
                    journal.push('Dr. Aris Thorne is trying to save his daughter, Elara.');
                }
            }
        },
        alchemist_shop: {
            text: 'The alchemist is a man of secrets. "Looking for gold? Or something more... fluid?" he asks. He mentions a secret password hidden among the rumors of the town.',
            puzzle: {
                answer: 'aurum',
                successResponse: 'He smiles and hands you a vial of shimmering liquid.',
                nextState: 'past.catalyst_acquired'
            }
        },
        catalyst_acquired: {
            text: 'You have acquired the Stabilizing Agent.',
            options: { 'leave': 'past.intro' },
            onEnter: () => {
                if (!inventory.includes('Stabilizing Agent')) inventory.push('Stabilizing Agent');
            }
        },
        tavern: {
            text: 'The tavern is a hub of gossip. You hear two knights talking about the monastery lock: "It\'s the first three digits of the Constant," one says. You also eavesdrop on the innkeeper: "The alchemist loves his latin... says \'Aurum\' is the key to his heart."',
            options: {
                'unlock monastery': () => {
                    return 'past.monastery_get';
                },
                'leave': 'past.intro'
            },
            onEnter: () => {
                if (!journal.includes('The alchemist\'s password is "aurum".')) {
                    journal.push('The alchemist\'s password is "aurum".');
                }
            }
        }
    },
    future: {
        intro: {
            text: 'A metropolis of neon and chrome. Towering skyscrapers pierce the artificial clouds. A massive AI Tower dominates the skyline. A cyber-market hums with illegal trade.',
            options: {
                'ai tower': 'future.ai_tower',
                'market': 'future.cyber_market',
                'jump to dino': 'dino.intro',
                'jump to past': 'past.intro',
                'leave': 'core.sphere'
            }
        },
        cyber_market: {
            text: 'Vendors hawk holographic implants. A shady dealer offers a "Temporal Spike" in exchange for a piece of prehistoric history.',
            options: {
                'trade locket': 'future.trade_fail',
                'trade data chip': 'future.trade_success',
                'leave': 'future.intro'
            }
        },
        trade_success: {
            text: 'The dealer takes the prehistoric chip and hands you a glowing data spike. "Good luck hacking the tower," he smirks.',
            options: { 'leave': 'future.intro' },
            onEnter: () => {
                if (inventory.includes('Ancient CPU')) {
                    inventory = inventory.filter(i => i !== 'Ancient CPU');
                    inventory.push('Data Spike');
                }
            }
        },
        trade_fail: {
            text: '"I don\'t want your jewelry, kid. Bring me tech."',
            options: { 'back': 'future.cyber_market' }
        },
        ai_tower: {
            text: 'The tower is guarded by a series of logic gates. You need a Data Spike to enter the core.',
            options: {
                'use spike': () => {
                    if (inventory.includes('Data Spike')) return 'future.hacking_1';
                    return 'future.ai_tower_blocked';
                },
                'leave': 'future.intro'
            }
        },
        ai_tower_blocked: {
            text: 'The security fields are too strong. You need a way to disrupt them.',
            options: { 'back': 'future.intro' }
        },
        hacking_1: {
            text: 'Hacking Node 1: "The next prime after 11."',
            puzzle: {
                answer: '13',
                successResponse: 'Node bypassed.',
                nextState: 'future.hacking_2'
            }
        },
        hacking_2: {
            text: 'Hacking Node 2: "The square of the previous answer\'s first digit added to 10."',
            puzzle: {
                answer: '11',
                successResponse: 'Node bypassed. Core accessible.',
                nextState: 'future.core_acquired'
            }
        },
        core_acquired: {
            text: 'You have acquired the Temporal Core (Future). The AI\'s systems reveal a final log: "Dr. Thorne is at the Sphere. He is trying to merge the timelines to bring Elara back. It will destroy everything."',
            options: { 'leave': 'future.intro' },
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Future)')) inventory.push('Temporal Core (Future)');
            }
        }
    }
};