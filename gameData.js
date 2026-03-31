const gameData = {
    core: {
        start: {
            text: 'You stand in a sterile, white room. In the center is a pedestal with a pulsating Chronos Sphere. The voice of an AI echoes: "Protocol initiated. The timeline is fractured. You are the correction." A whisper follows: "He lies... find the daughter."',
            options: {
                'inspect pedestal': 'core.initialization',
                'touch sphere': 'core.sphere'
            }
        },
        initialization: {
            text: 'The pedestal has a keypad. A clue is etched into the stone: "The first four digits of Pi."',
            puzzle: {
                answer: '3141',
                successResponse: 'Calibration successful. The Sphere is now stable for multi-era travel.',
                nextState: 'core.sphere'
            }
        },
        sphere: {
            text: 'The Chronos Sphere hums. You can feel the pull of three distinct eras. Where will you navigate?',
            options: {
                'prehistoric era': () => {
                    window.pendingDestination = 'dino.intro';
                    return 'core.vortex';
                },
                'medieval era': () => {
                    window.pendingDestination = 'past.intro';
                    return 'core.vortex';
                },
                'future era': () => {
                    window.pendingDestination = 'future.intro';
                    return 'core.vortex';
                }
            }
        },
        vortex: {
            text: 'You are suspended in a swirling tunnel of light. Synchronization is required to exit safely.',
            options: {
                'sync': () => {
                    window.syncLevel += 25;
                    if (window.syncLevel >= 100) {
                        window.syncLevel = 0;
                        return window.pendingDestination;
                    }
                    return 'core.vortex';
                }
            }
        },
        rift_1: {
            text: 'The timeline bleeds. You see high-tech drones scanning prehistoric ferns. The stabilizer is vibrating. Use a stabilizing agent?',
            options: {
                'move forward': () => {
                    if (inventory.includes('Stabilizing Agent')) {
                        return 'core.rift_2';
                    }
                    paradoxScore += 35;
                    return 'core.rift_2';
                }
            }
        },
        rift_2: {
            text: 'Medieval knights are fighting robotic sentries. A T-Rex lumbers through a marketplace. The rift is widening!',
            options: {
                'stabilize': () => {
                    if (inventory.includes('Temporal Dust')) {
                        paradoxScore -= 20;
                        return 'core.rift_3';
                    }
                    return 'core.rift_3';
                }
            }
        },
        rift_3: {
            text: 'The Future city is being reclaimed by Prehistoric vines. Dr. Aris Thorne stands before the Sphere. "I will not let you take her from me again!"',
            options: {
                'confront thorne': 'core.final_choice'
            }
        },
        final_choice: {
            text: 'Thorne is desperate. He wants to rewrite the accident that claimed Elara. You have the cores.',
            options: {
                'fix the timeline': 'core.true_ending',
                'help thorne': 'core.sacrifice_ending'
            }
        },
        true_ending: {
            text: 'You stabilize the timeline. Thorne is arrested, but the timeline is safe. You see a vision of a girl named Elara living a happy life in a corrected past.',
            options: { 'play again': 'core.start' }
        },
        sacrifice_ending: {
            text: 'You help Thorne save Elara. The timeline is forever changed, and you are lost in the void, but a father and daughter are reunited.',
            options: { 'play again': 'core.start' }
        },
        paradox_ending: {
            text: 'Reality shatters. Your existence is erased.',
            options: { 'restart': 'core.start' }
        },
        antagonist_wins_ending: {
            text: 'The antagonist has outmaneuvered you. You are trapped in a timeless prison.',
            options: { 'restart': 'core.start' }
        }
    },
    dino: {
        intro: {
            text: 'The air is heavy with humidity and the scent of sulfur. Ancient ferns tower over you. You are in the Cretaceous period.',
            options: {
                'tall grass': 'dino.tall_grass',
                'swamp': 'dino.swamp',
                'volcano path': 'dino.volcano',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is ten feet high. You hear rustling nearby. Moving too fast will make noise.',
            options: {
                'move forward': 'dino.tall_grass_move',
                'listen': () => {
                    return "You hear clicking sounds to the left. A predator is close.";
                },
                'leave': 'dino.intro'
            }
        },
        tall_grass_move: {
            text: 'You step carefully. The rustling continues.',
            onEnter: () => {
                window.noiseLevel++;
                if (window.noiseLevel > 3) navigateToState('dino.tall_grass_fail');
            },
            options: {
                'sneak left': 'dino.tall_grass_move',
                'sneak right': 'dino.tall_grass_find',
                'leave': 'dino.intro'
            }
        },
        tall_grass_find: {
            text: 'You find a small, silver locket in the mud. It contains a picture of a girl. On the back: "Elara".',
            onEnter: () => {
                if (!inventory.includes("Elara's Locket")) inventory.push("Elara's Locket");
                if (!journal.includes("Found Elara's locket in the Dino era.")) journal.push("Found Elara's locket in the Dino era.");
            },
            options: { 'leave': 'dino.intro' }
        },
        tall_grass_fail: {
            text: 'You made too much noise. A pack of raptors finds you.',
            options: { 'start over': 'core.start' }
        },
        swamp: {
            text: 'A murky swamp. A pulsating crystal is stuck in a skeleton in the middle of a pool.',
            options: {
                'swing on vine': 'dino.crystal_get',
                'swim': 'dino.swamp_fail',
                'leave': 'dino.intro'
            }
        },
        crystal_get: {
            text: 'You grab the Pulsating Crystal. It hums with raw energy.',
            onEnter: () => {
                if (!inventory.includes('Pulsating Crystal')) inventory.push('Pulsating Crystal');
            },
            options: { 'leave': 'dino.intro' }
        },
        swamp_fail: {
            text: 'The water is full of prehistoric leeches. You don\'t make it.',
            options: { 'start over': 'core.start' }
        },
        volcano: {
            text: 'Near the volcano, you find an ancient altar with a riddle: "I speak without a mouth and hear without ears. What am I?"',
            puzzle: {
                answer: 'echo',
                successResponse: 'The altar opens, revealing a core!',
                nextState: 'dino.core_get'
            },
            options: { 'leave': 'dino.intro' }
        },
        core_get: {
            text: 'You have acquired the Temporal Core (Dino).',
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Dino)')) inventory.push('Temporal Core (Dino)');
            },
            options: { 'leave': 'dino.intro' }
        }
    },
    past: {
        intro: {
            text: 'A medieval marketplace. Guards patrol the cobblestones. You need to blend in.',
            options: {
                'tavern': 'past.tavern',
                'monastery': 'past.monastery',
                'blacksmith': 'past.blacksmith',
                'return to sphere': 'core.sphere'
            }
        },
        tavern: {
            text: 'The tavern is full of rumors. A bard is singing about a lost daughter.',
            options: {
                'buy a drink': () => {
                    window.reputation += 5;
                    return 'past.tavern_info';
                },
                'compliment singer': () => {
                    window.reputation += 15;
                    return 'past.tavern_singer';
                },
                'leave': 'past.intro'
            }
        },
        tavern_info: {
            text: 'You hear that the monks are hiding a "heretical device" in their library.',
            options: { 'leave': 'past.tavern' }
        },
        tavern_singer: {
            text: 'The singer thanks you. She whispers: "The alchemist loves gold, but he values the word \'Aurum\' even more."',
            onEnter: () => {
                if (!journal.includes('Password for alchemist: Aurum')) journal.push('Password for alchemist: Aurum');
            },
            options: { 'leave': 'past.tavern' }
        },
        monastery: {
            text: 'The monks are suspicious. They only let respected travelers into the library.',
            onEnter: () => {
                if (window.reputation < 10) {
                    lastResponse = "The gate is locked. You aren't known here.";
                    navigateToState('past.intro');
                }
            },
            options: {
                'library': 'past.library',
                'leave': 'past.intro'
            }
        },
        library: {
            text: 'The library contains a locked chest. The riddle: "The more of me there is, the less you see. What am I?"',
            puzzle: {
                answer: 'darkness',
                successResponse: 'The chest clicks open.',
                nextState: 'past.core_get'
            },
            options: {
                'look for clues': 'past.hidden_chamber',
                'leave': 'past.monastery'
            }
        },
        hidden_chamber: {
            text: 'You find a secret study. A journal says: "Dr. Aris Thorne - motive: Elara."',
            onEnter: () => {
                if (!journal.includes('Dr. Aris Thorne motive: daughter Elara')) journal.push('Dr. Aris Thorne motive: daughter Elara');
            },
            options: { 'leave': 'past.library' }
        },
        core_get: {
            text: 'You have acquired the Temporal Core (Past).',
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Past)')) inventory.push('Temporal Core (Past)');
            },
            options: {
                'look for clues': 'past.hidden_chamber',
                'leave': 'past.monastery'
            }
        },
        blacksmith: {
            text: 'The blacksmith has a "strange metal object". He wants a high reputation to trust you.',
            options: {
                'buy item': () => {
                    if (window.reputation >= 10) {
                        inventory.push('Ancient CPU');
                        return 'past.blacksmith_success';
                    }
                    return 'past.blacksmith_fail';
                },
                'leave': 'past.intro'
            }
        },
        blacksmith_success: {
            text: 'You bought the Ancient CPU.',
            options: { 'leave': 'past.intro' }
        },
        blacksmith_fail: {
            text: 'He doesn\'t trust you enough.',
            options: { 'leave': 'past.intro' }
        }
    },
    future: {
        intro: {
            text: 'Neon lights and flying cars. Security drones are everywhere.',
            options: {
                'cyber market': 'future.market',
                'ai tower': 'future.ai_tower',
                'tech lab': 'future.lab',
                'return to sphere': 'core.sphere'
            }
        },
        market: {
            text: 'A merchant sells data spikes and stealth decoys.',
            options: {
                'buy data spike': () => {
                    inventory.push('Data Spike');
                    return 'future.market_success';
                },
                'buy decoy': () => {
                    inventory.push('Stealth Decoy');
                    return 'future.market_success';
                },
                'leave': 'future.intro'
            }
        },
        market_success: {
            text: 'Purchase complete.',
            options: { 'leave': 'future.market' }
        },
        ai_tower: {
            text: 'The AI tower is heavily guarded. A data spike is needed to hack the core.',
            options: {
                'hack core': () => {
                    if (inventory.includes('Data Spike')) return 'future.hacking_1';
                    return 'future.ai_fail';
                },
                'leave': 'future.intro'
            }
        },
        hacking_1: {
            text: 'Hacking... Sequence: 1, 1, 2, 3, 5... ?',
            puzzle: {
                answer: '8',
                successResponse: 'Encryption bypassed.',
                nextState: 'future.hacking_2'
            }
        },
        hacking_2: {
            text: 'Hacking... Next prime after 13?',
            puzzle: {
                answer: '17',
                successResponse: 'Access granted.',
                nextState: 'future.core_get'
            }
        },
        core_get: {
            text: 'You have acquired the Temporal Core (Future).',
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Future)')) inventory.push('Temporal Core (Future)');
            },
            options: { 'leave': 'future.intro' }
        },
        ai_fail: {
            text: 'Security systems triggered. You had to retreat.',
            onEnter: () => { suspicion += 20; },
            options: { 'leave': 'future.intro' }
        },
        lab: {
            text: 'The tech lab has a stabilizer fabricator.',
            options: {
                'craft stabilizer': () => {
                    if (inventory.includes('Ancient CPU') && inventory.includes('Pulsating Crystal')) {
                        inventory.push('Stabilizing Agent');
                        return 'future.lab_success';
                    }
                    return 'future.lab_fail';
                },
                'leave': 'future.intro'
            }
        },
        lab_success: {
            text: 'You crafted a Stabilizing Agent.',
            options: { 'leave': 'future.intro' }
        },
        lab_fail: {
            text: 'Missing components.',
            options: { 'leave': 'future.intro' }
        }
    }
};
