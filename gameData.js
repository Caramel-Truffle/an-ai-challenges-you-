const gameData = {
    core: {
        start: {
            text: 'You find yourself in a sterile, white room. A single pedestal stands in the center, upon which rests a pulsating, crystalline sphere. A voice echoes in your mind: "The Chronos Sphere is your key and your prison. To escape, you must navigate the currents of time. But be warned, another traveler is lost in time. They will try to stop you, twisting the past to their own design. Do not let them."',
            options: {
                'touch sphere': 'core.sphere',
                'inspect pedestal': 'core.initialization'
            }
        },
        initialization: {
            text: 'The pedestal is covered in fine engravings. A small interface plate hums with dormant energy. It seems the Chronos Sphere needs to be calibrated before it can pinpoint specific temporal coordinates.',
            options: {
                'calibrate chronos': () => {
                    calibrated = true;
                    lastResponse = "System calibrated. Temporal gateways are now stable.";
                    return 'core.sphere';
                },
                'back': 'core.start'
            }
        },
        sphere: {
            text: 'The Chronos Sphere pulses with an inner light. It seems to react to your presence. Where will you focus your intent?',
            options: {
                'prehistoric era': 'dino.intro',
                'medieval era': 'past.intro',
                'cyber future': 'future.intro'
            },
            onEnter: () => {
                if (!calibrated) {
                    lastResponse = "The Sphere flickers erratically. It seems uncalibrated.";
                }
            }
        },
        vortex: {
            text: 'You are suspended in the void between moments. The colors of reality bleed together. You must synchronize your temporal signature with your destination.',
            options: {
                'sync': () => {
                    syncLevel += 25;
                    if (syncLevel >= 100) {
                        const dest = pendingDestination;
                        pendingDestination = null;
                        return dest;
                    }
                    lastResponse = "Synchronization in progress...";
                    return 'core.vortex';
                }
            }
        },
        rift_1: {
            text: 'As you activate the cores, the world doesn\'t dissolve. Instead, it bleeds. You are standing in the prehistoric jungle, but the towering ferns are interspersed with flickering holographic neon billboards. A robotic drone from the future hums overhead, scanning a passing Stegosaurus.',
            options: {
                'stabilize rift': () => {
                    if (hasItem('temporal dust')) {
                        removeItem('temporal dust');
                        return 'core.rift_2';
                    }
                    lastResponse = "The rift is too unstable! You need Temporal Dust to mend the tear.";
                    return 'core.rift_1';
                },
                'force through': 'core.paradox_ending'
            }
        },
        rift_2: {
            text: 'The scene shifts. You are in the medieval marketplace, but the cobblestones are overgrown with prehistoric moss. A Tyrannosaurus Rex wanders through the stalls, while a confused knight watches from a distance, clutching a futuristic data spike.',
            options: {
                'use prehistoric sap': () => {
                    if (hasItem('prehistoric sap')) {
                        removeItem('prehistoric sap');
                        return 'core.rift_3';
                    }
                    lastResponse = "The temporal leak is spreading. Prehistoric Sap could seal the breach.";
                    return 'core.rift_2';
                }
            }
        },
        rift_3: {
            text: 'Finally, you reach the future city. The neon towers are being reclaimed by the jungle. The Chronos Sphere sits at the center of this chaos, pulsating with a frantic, uneven rhythm. Dr. Thorne stands before it, his face etched with desperation.',
            options: {
                'reach the sphere': 'core.final_choice'
            }
        },
        final_choice: {
            text: 'Dr. Thorne turns to you. "I can save her! Elara... my daughter. If I just shift the constants by a fraction of a percent... the accident never happens. Please, don\'t let the world be this cold." The Sphere is reaching critical mass.',
            options: {
                'activate stabilizer': () => {
                    if (hasItem('temporal stabilizer')) return 'core.true_ending';
                    return 'core.paradox_ending';
                },
                'appeal to thorne': () => {
                    if (hasItem("Elara's Locket")) return 'core.reconciliation_ending';
                    return 'core.antagonist_wins_ending';
                },
                'sacrifice self': 'core.sacrifice_ending'
            }
        },
        true_ending: {
            text: 'The Temporal Stabilizer hums, its resonance neutralizing the chaotic energies. The timeline settles into its proper shape. Thorne falls to his knees, tears in his eyes as he realizes the cost of his obsession. You return to your own time, a guardian of the threads of fate.',
            options: { 'play again': 'core.start' }
        },
        reconciliation_ending: {
            text: 'You show Thorne the locket. He freezes, his hand trembling as he touches the silver surface. "Elara... where did you...?" The memory of his daughter as she was—not as a ghost to be chased—breaks his resolve. Together, you use the Cores to stabilize the rift. Thorne finds peace, and the timeline is preserved.',
            options: { 'play again': 'core.start' }
        },
        sacrifice_ending: {
            text: 'You pour your own life force into the Cores. The rift closes, but you are scattered across time, a whisper in the wind, a shadow in the corner of history. The world is saved, but you are its forgotten hero.',
            options: { 'play again': 'core.start' }
        },
        paradox_ending: {
            text: 'Reality shatters. The weight of the contradictions is too much. You are lost in the void between what was and what could have been.',
            options: { 'restart': 'core.start' }
        },
        antagonist_wins_ending: {
            text: 'Thorne pushes you aside. He activates his own machine. The world turns white, then grey, then nothing. He saved Elara, but at the cost of every other soul in existence.',
            options: { 'restart': 'core.start' }
        }
    },
    dino: {
        intro: {
            text: 'The air is thick with humidity and the smell of ozone. You stand in a lush, prehistoric jungle. A deep, guttural roar echoes through the trees. You see a murky swamp, a crashed vessel in the distance, and a field of towering grass.',
            options: {
                'swamp': 'dino.swamp',
                'crashed ship': 'dino.crashed_ship',
                'enter tall grass': 'dino.tall_grass',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is ten feet tall, swaying in a wind you can\'t feel. You need to be silent. Movement here is dangerous.',
            options: {
                'move forward': 'dino.tall_grass_move',
                'listen': 'listen',
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (gameState !== 'dino.tall_grass_move' && gameState !== 'dino.predator_nearby') {
                    noiseLevel = 0;
                }
            }
        },
        tall_grass_move: {
            text: 'You push through the stalks. Every step feels like a risk.',
            options: {
                'left': () => { noiseLevel++; return noiseLevel > 3 ? 'dino.tall_grass_fail' : 'dino.predator_nearby'; },
                'right': () => { return 'dino.find_toy'; },
                'forward': () => { noiseLevel++; return noiseLevel > 3 ? 'dino.tall_grass_fail' : 'dino.tall_grass_move'; }
            }
        },
        predator_nearby: {
            text: 'A low growl vibrates through the ground. A Utahraptor is stalking you. One wrong move and it\'s over.',
            options: {
                'freeze': () => { noiseLevel = Math.max(0, noiseLevel - 1); return 'dino.tall_grass'; },
                'run left': 'dino.tall_grass_fail',
                'sneak right': 'dino.find_toy'
            }
        },
        find_toy: {
            text: 'You emerge into a small clearing. Half-buried in the soil is a silver locket. It glows faintly.',
            options: {
                'take locket': () => {
                    if (!hasItem("Elara's Locket")) {
                        inventory.push("Elara's Locket");
                        journal.push("Found a locket with the name 'Elara' in the prehistoric mud.");
                    }
                    return 'dino.intro';
                },
                'leave': 'dino.intro'
            }
        },
        tall_grass_fail: {
            text: 'A blur of claws and teeth. You weren\'t quiet enough.',
            options: { 'start over': 'core.start' }
        },
        swamp: {
            text: 'Bubbles of methane rise from the black water. A weeping tree oozes thick sap, and a skeleton of a giant beast rests nearby.',
            options: {
                'collect sap': () => {
                    if (!hasItem('Prehistoric Sap')) inventory.push('Prehistoric Sap');
                    return 'dino.swamp';
                },
                'investigate skeleton': 'dino.skeleton_puzzle',
                'leave': 'dino.intro'
            }
        },
        skeleton_puzzle: {
            text: 'In the beast\'s eye socket, a Pulsating Crystal hums. But it\'s guarded by a swarm of prehistoric insects.',
            options: {
                'smoke them out': () => {
                    if (hasItem('temporal dust')) {
                        if (!hasItem('Pulsating Crystal')) inventory.push('Pulsating Crystal');
                        return 'dino.crystal_success';
                    }
                    lastResponse = "You need something that reacts with the air to drive them off.";
                    return 'dino.skeleton_puzzle';
                },
                'grab and run': () => { suspicion += 20; return 'dino.crystal_success'; }
            }
        },
        crystal_success: {
            text: 'You have the Pulsating Crystal. It radiates a strange warmth.',
            options: { 'leave': 'dino.intro' },
            onEnter: () => { if (!hasItem('Pulsating Crystal')) inventory.push('Pulsating Crystal'); }
        },
        crashed_ship: {
            text: 'A vessel from a time even further than your own. The terminal is locked behind a riddle: "I have no weight, but you can see me. Put me in a bucket and I\'ll make it lighter. What am I?"',
            options: {
                'a hole': 'dino.ship_success',
                'air': 'dino.ship_fail',
                'light': 'dino.ship_fail'
            }
        },
        ship_success: {
            text: 'The terminal unlocks, revealing the Temporal Core (Dino).',
            options: { 'leave': 'dino.intro' },
            onEnter: () => { if (!hasItem('Temporal Core (Dino)')) inventory.push('Temporal Core (Dino)'); }
        },
        ship_fail: {
            text: 'System lockdown. The terminal sparks angrily.',
            options: { 'leave': 'dino.intro' }
        }
    },
    past: {
        intro: {
            text: 'A bustling medieval marketplace. People eye your strange clothes. You see a blacksmith, an alchemist, and a tavern. The monastery on the hill is currently guarded.',
            options: {
                'blacksmith': 'past.blacksmith',
                'alchemist': 'past.alchemist',
                'tavern': 'past.tavern',
                'visit monastery': () => {
                    if (rumorsCollected.includes('singer') && rumorsCollected.includes('innkeeper')) {
                        return 'past.monastery';
                    }
                    return 'past.monastery_locked';
                },
                'return to sphere': 'core.sphere'
            }
        },
        monastery_locked: {
            text: 'The monks are reclusive. You\'ll need to know more about what they\'re hiding before they let you in.',
            options: { 'back': 'past.intro' }
        },
        tavern: {
            text: 'Music and the smell of ale. A singer performs in the corner, and the innkeeper is busy with a group of knights.',
            options: {
                'talk to singer': 'past.singer',
                'talk to innkeeper': 'past.innkeeper',
                'leave': 'past.intro'
            }
        },
        singer: {
            text: '"Ah, a traveler. My songs are of the past, but you look like you come from the future." She looks at you expectantly.',
            options: {
                'compliment her': () => {
                    reputation += 15;
                    if (!rumorsCollected.includes('singer')) rumorsCollected.push('singer');
                    lastResponse = "She smiles and whispers: 'The monks talk of a golden locket lost in time.'";
                    return 'past.tavern';
                },
                'ask about monks': 'past.singer_monks'
            }
        },
        singer_monks: {
            text: '"They are guardians of knowledge. Some say they have artifacts that pulse with the rhythm of eternity."',
            options: { 'back': 'past.tavern' }
        },
        innkeeper: {
            text: '"Watch yourself, stranger. The knights are on edge today."',
            options: {
                'buy a round': () => {
                    if (!rumorsCollected.includes('innkeeper')) rumorsCollected.push('innkeeper');
                    lastResponse = "The innkeeper leans in: 'A strange man in a hood visits the monastery every moonless night.'";
                    return 'past.tavern';
                },
                'ask about the man in the hood': 'past.innkeeper_hood'
            }
        },
        innkeeper_hood: {
            text: '"I shouldn\'t say more. He pays well for his privacy."',
            options: { 'back': 'past.tavern' }
        },
        alchemist: {
            text: 'Vials of glowing liquid. The alchemist looks at you. "I need rare ingredients from the dawn of time."',
            options: {
                'trade prehistoric sap': () => {
                    if (removeItem('Prehistoric Sap')) {
                        inventory.push('temporal dust');
                        inventory.push('temporal dust');
                        reputation += 10;
                        return 'past.alchemist_success';
                    }
                    return 'past.alchemist_no_sap';
                },
                'ask about synthesis': 'past.alchemist_info',
                'leave': 'past.intro'
            }
        },
        alchemist_success: {
            text: '"Remarkable! This sap is pure. Here, take these pouches of temporal dust. They can mend the very fabric of reality."',
            options: { 'leave': 'past.intro' }
        },
        alchemist_no_sap: {
            text: '"You don\'t have anything that interests me, traveler."',
            options: { 'back': 'past.alchemist' }
        },
        alchemist_info: {
            text: '"I can synthesize powerful agents if I have a catalyst and a pure energy source."',
            options: { 'back': 'past.alchemist' }
        },
        blacksmith: {
            text: 'The heat of the forge. The smith is working on a strange, metallic slab.',
            options: {
                'ask about the slab': () => {
                    if (reputation >= 10) {
                        if (!hasItem('Ancient CPU')) inventory.push('Ancient CPU');
                        return 'past.blacksmith_slab_success';
                    }
                    return 'past.blacksmith_slab_fail';
                },
                'leave': 'past.intro'
            }
        },
        blacksmith_slab_success: {
            text: '"You seem like a trustworthy sort. Found this in a fallen star. It\'s yours."',
            options: { 'leave': 'past.intro' }
        },
        blacksmith_slab_fail: {
            text: '"I don\'t sell to strangers I don\'t trust."',
            options: { 'back': 'past.intro' }
        },
        monastery: {
            text: 'The quiet halls of the monastery. A secret door in the library leads to a hidden chamber.',
            options: {
                'search library': 'past.library_puzzle',
                'examine hidden chamber': 'past.hidden_chamber',
                'leave': 'past.intro'
            }
        },
        library_puzzle: {
            text: 'A riddle is carved into a desk: "The more of them you take, the more you leave behind. What are they?"',
            options: {
                'footsteps': 'past.core_acquired',
                'memories': 'past.library_fail',
                'years': 'past.library_fail'
            }
        },
        library_fail: {
            text: '"Incorrect. The shadows seem to lengthen."',
            options: { 'back': 'past.monastery' }
        },
        core_acquired: {
            text: 'A hidden panel opens! You found the Temporal Core (Past).',
            options: { 'leave': 'past.monastery' },
            onEnter: () => { if (!hasItem('Temporal Core (Past)')) inventory.push('Temporal Core (Past)'); }
        },
        hidden_chamber: {
            text: 'You find a notebook. The last entry mentions a "Temporal Constant" of 1.618 and a daughter named Elara.',
            options: { 'leave': 'past.monastery' },
            onEnter: () => {
                if (!journal.includes('Thorne\'s daughter is Elara. Constant = 1.618')) {
                    journal.push('Thorne\'s daughter is Elara. Constant = 1.618');
                }
            }
        }
    },
    future: {
        intro: {
            text: 'Neon rain falls on chrome streets. Drones hover above. You see a cyber-market and the towering AI headquarters.',
            options: {
                'market': 'future.cyber_market',
                'approach AI tower': 'future.ai_tower',
                'tech lab': 'future.tech_lab',
                'return to sphere': 'core.sphere'
            }
        },
        cyber_market: {
            text: 'Vendors sell everything from bio-hacks to data spikes.',
            options: {
                'buy data spike': () => {
                    if (!hasItem('data spike')) inventory.push('data spike');
                    return 'future.market_success';
                },
                'leave': 'future.intro'
            }
        },
        market_success: {
            text: 'You acquired a data spike. It pulses with sub-zero energy.',
            options: { 'leave': 'future.intro' }
        },
        tech_lab: {
            text: 'Advanced fabrication units sit idle. You can craft items here if you have the recipes.',
            options: {
                'use fabricator': 'future.fabricator',
                'leave': 'future.intro'
            }
        },
        fabricator: {
            text: 'The machine awaits a "craft <item>" command.',
            options: { 'back': 'future.tech_lab' }
        },
        ai_tower: {
            text: 'The AI core is heavily guarded. Only a perfect hack can get you in.',
            options: {
                'use data spike': () => {
                    if (hasItem('data spike')) return 'future.hacking_gate_1';
                    return 'future.ai_fail';
                },
                'leave': 'future.intro'
            }
        },
        hacking_gate_1: {
            text: 'Gate 1: Complete the sequence: 2, 3, 5, 7, 11, 13...',
            options: { '15': 'future.ai_fail', '17': 'future.hacking_gate_2', '19': 'future.ai_fail' }
        },
        hacking_gate_2: {
            text: 'Gate 2: Fibonacci sequence: 1, 1, 2, 3, 5...',
            options: { '7': 'future.ai_fail', '8': 'future.hacking_gate_3', '10': 'future.ai_fail' }
        },
        hacking_gate_3: {
            text: 'Gate 3: Enter the Temporal Constant.',
            options: {
                '1.618': 'future.ai_success',
                '3.141': 'future.ai_fail',
                '2.718': 'future.ai_fail'
            }
        },
        ai_success: {
            text: 'The AI core opens. You have the Temporal Core (Future).',
            options: { 'leave': 'future.intro' },
            onEnter: () => { if (!hasItem('Temporal Core (Future)')) inventory.push('Temporal Core (Future)'); }
        },
        ai_fail: {
            text: 'Security alerted! You were forced to retreat.',
            options: { 'back': 'future.intro' },
            onEnter: () => { suspicion += 30; }
        }
    }
};