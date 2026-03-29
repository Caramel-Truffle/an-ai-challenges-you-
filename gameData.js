const gameData = {
    core: {
        start: {
            text: 'The white room is silent, save for the rhythmic pulsing of the Chronos Sphere. You recall your instructions: calibrate the pedestal to begin.',
            options: {
                'inspect pedestal': 'core.initialization'
            }
        },
        initialization: {
            text: 'A keypad flickers on the pedestal. It requires a four-digit sequence to calibrate the temporal harmonic. (Hint: The first four digits of Pi)',
            puzzle: {
                answer: '3141',
                successResponse: 'Calibration successful. The Sphere stabilizes.',
                nextState: 'core.sphere'
            }
        },
        sphere: {
            text: 'The Chronos Sphere is now active, swirling with the mists of different eras. Where will you venture? (Hint: Collect the Temporal Cores from each era to proceed.)',
            options: {
                'prehistoric era': () => { window.pendingDestination = 'dino.intro'; return 'core.vortex'; },
                'medieval era': () => { window.pendingDestination = 'past.intro'; return 'core.vortex'; },
                'future era': () => { window.pendingDestination = 'future.intro'; return 'core.vortex'; }
            }
        },
        vortex: {
            text: 'You are suspended in the temporal stream. The transition is unstable. You must synchronize your frequency with the target era.',
            options: {
                'sync': () => {
                    window.syncLevel += 25;
                    if (window.syncLevel >= 100) {
                        window.syncLevel = 0;
                        return window.pendingDestination;
                    }
                    return 'core.vortex';
                }
            },
            onEnter: () => {
                if (window.syncLevel === undefined) window.syncLevel = 0;
            }
        },
        rift_1: {
            text: 'Reality fractures. You stand in a jungle where holographic neon signs flicker among the ferns. A robotic drone scans a grazing Stegosaurus.',
            options: { 'stabilize': 'core.rift_2' }
        },
        rift_2: {
            text: 'The scene shifts to a medieval market overgrown with prehistoric moss. A knight clutches a futuristic data spike while a T-Rex wanders past.',
            options: { 'stabilize': 'core.rift_3' }
        },
        rift_3: {
            text: 'The future city is reclaimed by vines as thick as skyscrapers. The Chronos Sphere sits at the epicenter, pulsating frantically.',
            options: { 'approach sphere': 'core.final_confrontation' }
        },
        final_confrontation: {
            text: 'Dr. Aris Thorne stands before the Sphere. "I only wanted to save Elara," he whispers. "I can fix the accident. I can bring her back." The timeline is screaming.',
            options: {
                'reason with him': 'core.true_ending',
                'force stabilization': 'core.sacrifice_ending'
            }
        },
        true_ending: {
            text: 'You show Thorne the threads of reality. He realizes the cost of his grief. Together, you stabilize the Sphere. The timeline resets, preserving the world but leaving the memory of Elara as a guiding light. You are the Master of Time.',
            options: { 'play again': 'start' }
        },
        sacrifice_ending: {
            text: 'You force the cores into the Sphere. The paradox is avoided, but at a cost. Dr. Thorne is lost to the void, and you remain as the silent guardian of a world that will never know your name.',
            options: { 'play again': 'start' }
        },
        paradox_ending: {
            text: 'The timeline shatters. Reality dissolves into a million crystalline fragments. You are lost in the void.',
            options: { 'restart': 'start' }
        },
        antagonist_wins_ending: {
            text: 'Suspicion reached its peak. The temporal authorities—or perhaps Thorne himself—intercepted you. Your journey ends here, trapped in a loop of your own failures.',
            options: { 'restart': 'start' }
        }
    },
    dino: {
        intro: {
            text: 'The humidity is stifling. You are in a prehistoric jungle. To the north lies the "tall grass", to the east a "murky swamp", and to the west "ancient ruins".',
            options: {
                'tall grass': 'dino.tall_grass',
                'swamp': 'dino.swamp',
                'ruins': 'dino.ruins',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is twice your height. Every movement feels loud. You must be stealthy.',
            options: {
                'move forward': 'dino.tall_grass_move',
                'listen': 'dino.tall_grass'
            },
            onEnter: () => {
                if (!gameState.startsWith('dino.tall_grass')) window.noiseLevel = 0;
            }
        },
        tall_grass_move: {
            text: 'You creep forward. The rustling continues.',
            options: {
                'move forward': () => {
                    window.noiseLevel++;
                    if (window.noiseLevel > 3) return 'dino.tall_grass_fail';
                    return 'dino.tall_grass_discovery';
                },
                'retreat': 'dino.intro'
            }
        },
        tall_grass_discovery: {
            text: 'You find a small, silver locket on the ground. It looks impossibly modern. Engraved on the back: "Elara".',
            options: {
                'take locket': 'dino.locket_acquired',
                'leave': 'dino.intro'
            }
        },
        locket_acquired: {
            text: 'You pocket the locket. It feels heavy with significance.',
            onEnter: () => {
                if (!inventory.includes("Elara's Locket")) {
                    inventory.push("Elara's Locket");
                    journal.push('Found a locket belonging to "Elara" in the prehistoric era.');
                }
            },
            options: { 'leave': 'dino.intro' }
        },
        tall_grass_fail: {
            text: 'Your noise alerted a predator. A Utahraptor emerges from the grass. It is the last thing you see.',
            options: { 'restart': 'start' }
        },
        swamp: {
            text: 'The swamp is glowing with bioluminescent fungi. A massive skeleton rests in a pool, a crystal glinting in its eye socket.',
            options: {
                'take crystal': 'dino.crystal_acquired',
                'leave': 'dino.intro'
            }
        },
        crystal_acquired: {
            text: 'You pry the Pulsating Crystal from the skull. It hums with raw energy.',
            onEnter: () => {
                if (!inventory.includes('Pulsating Crystal')) inventory.push('Pulsating Crystal');
            },
            options: { 'leave': 'dino.intro' }
        },
        ruins: {
            text: 'Ancient stone pillars rise from the mud. A riddle is carved here: "I speak without a mouth and hear without ears. What am I?"',
            puzzle: {
                answer: 'an echo',
                successResponse: 'The pillars glow, revealing a hidden compartment.',
                nextState: 'dino.core_acquired'
            }
        },
        core_acquired: {
            text: 'You have found the Temporal Core (Dino).',
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Dino)')) inventory.push('Temporal Core (Dino)');
            },
            options: { 'leave': 'dino.intro' }
        }
    },
    past: {
        intro: {
            text: 'A medieval marketplace. Merchants hawk their wares. You see a "blacksmith", a "tavern", and a "monastery" on the hill.',
            options: {
                'blacksmith': 'past.blacksmith',
                'tavern': 'past.tavern',
                'monastery': () => {
                    const clues = journal.filter(j => j.toLowerCase().includes('rumor') || j.toLowerCase().includes('clue')).length;
                    if (clues < 2) return 'past.monastery_locked';
                    return 'past.monastery';
                },
                'return to sphere': 'core.sphere'
            }
        },
        monastery_locked: {
            text: 'The monks are wary of strangers. You need more information about this era before they will let you enter.',
            options: { 'back': 'past.intro' }
        },
        tavern: {
            text: 'The tavern is rowdy. You can "talk to the singer", "eavesdrop", or "leave".',
            options: {
                'talk to singer': 'past.singer',
                'eavesdrop': 'past.eavesdrop',
                'leave': 'past.intro'
            }
        },
        singer: {
            text: 'The singer performs a ballad of a lost child named Elara and a father who sought the stars to save her.',
            onEnter: () => {
                if (!journal.includes('Singer\'s Clue: A father sought the stars to save Elara.')) {
                    journal.push('Singer\'s Clue: A father sought the stars to save Elara.');
                }
                window.reputation += 10;
            },
            options: { 'back': 'past.tavern' }
        },
        eavesdrop: {
            text: 'You hear rumors of a "hidden chamber" in the monastery where a scholar once studied the heavens.',
            onEnter: () => {
                if (!journal.includes('Rumor: There is a hidden chamber in the monastery.')) {
                    journal.push('Rumor: There is a hidden chamber in the monastery.');
                }
            },
            options: { 'back': 'past.tavern' }
        },
        monastery: {
            text: 'The monks welcome you. The library holds many secrets.',
            options: {
                'library': 'past.library',
                'hidden chamber': () => {
                    if (inventory.includes('Sonic Resonator')) return 'past.hidden_chamber';
                    return 'past.chamber_locked';
                }
            }
        },
        library: {
            text: 'You find the Temporal Core (Past) hidden within an hollowed-out manuscript.',
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Past)')) inventory.push('Temporal Core (Past)');
            },
            options: { 'leave': 'past.intro' }
        },
        chamber_locked: {
            text: 'The door to the chamber is sealed with a frequency-locked mechanism. Your medieval tools are useless here.',
            options: { 'back': 'past.monastery' }
        },
        hidden_chamber: {
            text: 'You use the Sonic Resonator. The door slides open. Inside are the notes of Dr. Aris Thorne. "I will save my daughter, Elara, no matter the cost."',
            onEnter: () => {
                if (!journal.includes('Dr. Aris Thorne\'s motive: He is trying to save his daughter Elara.')) {
                    journal.push('Dr. Aris Thorne\'s motive: He is trying to save his daughter Elara.');
                }
            },
            options: { 'leave': 'past.intro' }
        },
        blacksmith: {
            text: 'The blacksmith offers an "Ancient CPU" in exchange for high reputation.',
            options: {
                'trade': () => {
                    if (window.reputation >= 10) return 'past.trade_success';
                    return 'past.trade_fail';
                },
                'back': 'past.intro'
            }
        },
        trade_success: {
            text: 'You acquired the Ancient CPU.',
            onEnter: () => {
                if (!inventory.includes('Ancient CPU')) inventory.push('Ancient CPU');
            },
            options: { 'back': 'past.intro' }
        },
        trade_fail: {
            text: 'The blacksmith doesn\'t trust you enough yet.',
            options: { 'back': 'past.intro' }
        }
    },
    future: {
        intro: {
            text: 'A neon-drenched metropolis. Drones buzz overhead. You see a "cyber-market", a "tech lab", and a "monolithic tower".',
            options: {
                'cyber-market': 'future.market',
                'tech lab': 'future.lab',
                'monolithic tower': 'future.tower',
                'return to sphere': 'core.sphere'
            }
        },
        market: {
            text: 'A vendor sells "data spikes". A shady dealer offers "stealth decoys".',
            options: {
                'buy data spike': 'future.buy_spike',
                'buy decoy': 'future.buy_decoy',
                'leave': 'future.intro'
            }
        },
        buy_spike: {
            text: 'You acquired a Data Spike.',
            onEnter: () => { if (!inventory.includes('Data Spike')) inventory.push('Data Spike'); },
            options: { 'leave': 'future.intro' }
        },
        buy_decoy: {
            text: 'You acquired a Stealth Decoy.',
            onEnter: () => { if (!inventory.includes('Stealth Decoy')) inventory.push('Stealth Decoy'); },
            options: { 'back': 'future.market' }
        },
        lab: {
            text: 'Advanced equipment hums here. You find a "Sonic Resonator" on a workbench.',
            options: {
                'take resonator': 'future.resonator_acquired',
                'leave': 'future.intro'
            }
        },
        resonator_acquired: {
            text: 'You took the Sonic Resonator.',
            onEnter: () => { if (!inventory.includes('Sonic Resonator')) inventory.push('Sonic Resonator'); },
            options: { 'back': 'future.intro' }
        },
        tower: {
            text: 'The AI Tower headquarters. The gate requires a hack.',
            options: {
                'hack gate': () => {
                    if (inventory.includes('Data Spike')) return 'future.tower_interior';
                    return 'future.tower_locked';
                },
                'back': 'future.intro'
            }
        },
        tower_locked: {
            text: 'The security is too strong. You need a Data Spike.',
            options: { 'back': 'future.intro' }
        },
        tower_interior: {
            text: 'The AI core is guarded by a logic puzzle: "4, 9, 16, 25... What are the next two numbers?" (Format: X, Y)',
            puzzle: {
                answer: '36, 49',
                successResponse: 'The core opens.',
                nextState: 'future.core_acquired'
            }
        },
        core_acquired: {
            text: 'You have found the Temporal Core (Future).',
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Future)')) inventory.push('Temporal Core (Future)');
            },
            options: { 'leave': 'future.intro' }
        }
    }
};
