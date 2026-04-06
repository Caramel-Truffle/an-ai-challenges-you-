const gameData = {
    core: {
        initialization: {
            text: 'System Boot... OK. Neural Link... OK. Temporal Uplink... STANDBY. Welcome, Operative. The Chronos Sphere requires a manual calibration sequence before deployment. Please enter the primary calibration constant (the first four digits of Pi) to unlock the pedestal.',
            puzzle: {
                answer: '3141',
                successResponse: 'Calibration successful. Temporal anchor established.',
                nextState: 'core.start'
            },
            options: {
                'inspect pedestal': () => {
                    state.lastResponse = "The pedestal features a numeric keypad and a small inscription: 'The circle holds the key to the start.'";
                    return null;
                }
            }
        },
        start: {
            text: 'The white room hums with power as the Chronos Sphere begins to pulse. A voice echoes in your mind: "The Sphere is your key and your prison. To escape, you must navigate the currents of time. But be warned, Dr. Aris Thorne is lost in the timestream, desperately trying to rewrite history. His grief may unravel us all." A faint whisper follows: "He only wanted to save her..."',
            options: {
                'touch sphere': 'core.sphere',
                'look around': () => {
                    state.lastResponse = "The walls are etched with flickering diagrams of three distinct eras: a prehistoric jungle, a medieval cathedral, and a neon-lit metropolis.";
                    return null;
                }
            }
        },
        sphere: {
            text: 'The Sphere feels hot. As you focus, three temporal destinations manifest in your mind. Where will you jump?',
            options: {
                'prehistoric era': 'dino.intro',
                'medieval era': 'past.intro',
                'future era': 'future.intro'
            }
        },
        vortex: {
            text: 'You are suspended in the Temporal Vortex. Reality is fluid here, and your body is struggling to synchronize with the new timeline. You must manually stabilize your signature.',
            options: {
                'sync': () => {
                    state.syncLevel += 25;
                    if (state.syncLevel >= 100) {
                        state.lastResponse = "Synchronization complete. Arriving at destination...";
                        return state.pendingDestination;
                    }
                    state.lastResponse = "Stabilizing... Sync at " + state.syncLevel + "%.";
                    return null;
                }
            }
        },
        rift_1: {
            text: 'The Chronos Sphere flares white. You are standing in the prehistoric jungle, but it is bleeding. Holographic neon billboards advertise bio-implants among the ferns. A robotic drone scans a passing Stegosaurus.',
            options: {
                'move forward': 'core.rift_2'
            }
        },
        rift_2: {
            text: 'The scene shifts. A medieval marketplace, but the cobblestones are overgrown with massive moss. A T-Rex wanders through the stalls as a confused knight clutches a futuristic data spike.',
            options: {
                'move forward': 'core.rift_3'
            }
        },
        rift_3: {
            text: 'The future city. The towers are reclaimed by jungle. Vines wrap around skyscrapers. The Chronos Sphere sits at the center, pulsating frantically.',
            options: {
                'reach the sphere': 'core.final_choice'
            }
        },
        final_choice: {
            text: 'Dr. Thorne stands by the Sphere. "I can save Elara," he cries. "The cores can rewrite the accident. Please, don\'t stop me." You have the three cores. Do you save the timeline or help a father save his child?',
            options: {
                'stabilize timeline': 'core.true_ending',
                'help thorne': 'core.sacrifice_ending'
            }
        },
        true_ending: {
            text: 'You use the cores to anchor the timeline. The rifts close. Thorne vanishes into the white room, his expression one of tragic acceptance. You have escaped, a guardian of time.',
            options: { 'play again': 'core.initialization' }
        },
        sacrifice_ending: {
            text: 'You pour the cores\' energy into Thorne\'s device. Light consumes everything. In the new timeline, Elara lives. You remain in the void, a silent observer of the world you gave everything to save.',
            options: { 'play again': 'core.initialization' }
        },
        paradox_ending: {
            text: 'Reality shatters. Your meddling has created a paradox that has unraveled the universe. You are lost in the void between moments.',
            options: { 'start over': 'core.initialization' }
        },
        antagonist_wins_ending: {
            text: 'Thorne has outmaneuvered you. He uses his device to rewrite history in his image. You are erased from the timeline.',
            options: { 'start over': 'core.initialization' }
        }
    },
    dino: {
        intro: {
            text: 'The air is thick with humidity. You are in a prehistoric jungle. To the north lies a field of tall grass; to the south, a murky swamp; to the east, ancient ruins.',
            options: {
                'tall grass': 'dino.tall_grass',
                'swamp': 'dino.swamp',
                'ruins': 'dino.ancient_ruins',
                'medieval era': 'past.intro',
                'future era': 'future.intro',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is ten feet tall. You can hear rustling. Movement here must be slow and quiet. Use "LISTEN" to track predators.',
            options: {
                'move forward': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            }
        },
        tall_grass_move: {
            text: 'You creep forward.',
            onEnter: () => {
                state.noiseLevel += 1;
                if (state.noiseLevel > 3) navigateToState('dino.tall_grass_fail');
            },
            options: {
                'move forward': 'dino.tall_grass_move',
                'search ground': () => {
                    if (!state.inventory.includes("Elara's Locket")) {
                        state.inventory.push("Elara's Locket");
                        state.journal.push("Found a silver locket with the name 'Elara'.");
                        state.lastResponse = "You find a silver locket in the dirt. It feels modern.";
                    } else {
                        state.lastResponse = "There is nothing else here.";
                    }
                    return null;
                },
                'leave': 'dino.intro'
            }
        },
        tall_grass_fail: {
            text: 'You made too much noise. A pair of Utahraptors burst from the grass. You don\'t stand a chance.',
            options: { 'start over': 'core.initialization' }
        },
        swamp: {
            text: 'Glowing fungi illuminate the water. A massive skeleton lies in a pool, a crystal in its eye socket. Vines hang overhead.',
            options: {
                'swing on vines': () => {
                    if (!state.inventory.includes('Pulsating Crystal')) {
                        state.inventory.push('Pulsating Crystal');
                        state.lastResponse = "You swing across and snatch the Pulsating Crystal.";
                    } else {
                        state.lastResponse = "The skeleton is empty.";
                    }
                    return null;
                },
                'collect sap': () => {
                    if (!state.inventory.includes('Prehistoric Sap')) {
                        state.inventory.push('Prehistoric Sap');
                        state.lastResponse = "You collect the amber sap.";
                    }
                    return null;
                },
                'leave': 'dino.intro'
            }
        },
        ancient_ruins: {
            text: 'The stone altar reads: "I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I?"',
            puzzle: {
                answer: 'echo',
                successResponse: 'The altar slides back, revealing a gem.',
                nextState: 'dino.ruins_success'
            },
            options: { 'leave': 'dino.intro' }
        },
        ruins_success: {
            text: 'You have the Temporal Core (Dino).',
            onEnter: () => { if (!state.inventory.includes('Temporal Core (Dino)')) state.inventory.push('Temporal Core (Dino)'); },
            options: { 'leave': 'dino.intro' }
        }
    },
    past: {
        intro: {
            text: 'A medieval marketplace. You hear rumors of a mysterious Alchemist and a gated Monastery on the hill.',
            options: {
                'alchemist': 'past.alchemist',
                'monastery': () => {
                    const hasClues = state.journal.filter(j => j.toLowerCase().includes('clue') || j.toLowerCase().includes('rumor') || j.toLowerCase().includes('alchemist')).length;
                    if (hasClues >= 2) return 'past.monastery';
                    state.lastResponse = "The guards won't let a 'suspicious wanderer' near the monastery without a proper reason or reference.";
                    return null;
                },
                'tavern': 'past.tavern',
                'prehistoric era': 'dino.intro',
                'future era': 'future.intro',
                'return to sphere': 'core.sphere'
            }
        },
        tavern: {
            text: 'The innkeeper is cleaning mugs. A group of knights is whispering in the corner.',
            options: {
                'eavesdrop': () => {
                    state.journal.push("Rumor: The Alchemist answers to the password 'Aurum'.");
                    state.lastResponse = "You hear the knights mention a secret password: 'Aurum'.";
                    return null;
                },
                'leave': 'past.intro'
            }
        },
        alchemist: {
            text: 'The Alchemist eyes you. "Information has a price, traveler."',
            options: {
                'say "Aurum"': () => {
                    state.journal.push("Clue: Dr. Aris Thorne lived in the Monastery hidden chamber.");
                    state.lastResponse = '"A friend of the Order! I have heard of a scientist named Thorne who resides in the hidden chamber of the monastery."';
                    return null;
                },
                'leave': 'past.intro'
            }
        },
        monastery: {
            text: 'The library contains a vast collection of scrolls. A heavy stone door sits at the back.',
            options: {
                'visit library': 'past.library',
                'inspect door': () => {
                    state.lastResponse = "The door is molecularly dense. It requires a sonic frequency to open.";
                    return null;
                },
                'leave': 'past.intro'
            }
        },
        library: {
            text: 'A locked chest reads: "I have a spine but no bones. I have pages but no age. What am I?"',
            puzzle: {
                answer: 'book',
                successResponse: 'The chest clicks open.',
                nextState: 'past.library_success'
            },
            options: { 'leave': 'past.monastery' }
        },
        library_success: {
            text: 'You have the Temporal Core (Past).',
            onEnter: () => { if (!state.inventory.includes('Temporal Core (Past)')) state.inventory.push('Temporal Core (Past)'); },
            options: { 'leave': 'past.monastery' }
        }
    },
    future: {
        intro: {
            text: 'A neon-drenched city. Drones patrol the skies. The AI Tower looms in the distance.',
            options: {
                'market': 'future.market',
                'ai tower': 'future.ai_tower',
                'prehistoric era': 'dino.intro',
                'medieval era': 'past.intro',
                'return to sphere': 'core.sphere'
            }
        },
        market: {
            text: 'A shady dealer offers "Data Spikes" and "Stealth Decoys".',
            options: {
                'take data spike': () => {
                    if (!state.inventory.includes('Data Spike')) {
                        state.inventory.push('Data Spike');
                        state.lastResponse = "You acquire a Data Spike.";
                    }
                    return null;
                },
                'leave': 'future.intro'
            }
        },
        ai_tower: {
            text: 'The security terminal blocks the way. "IDENTIFY OR BE DELETED."',
            onEnter: () => { state.suspicion += 10; },
            options: {
                'use data spike': () => {
                    if (state.inventory.includes('Data Spike')) return 'future.hacking_1';
                    state.lastResponse = "You need a Data Spike to bypass this.";
                    return null;
                },
                'leave': 'future.intro'
            }
        },
        hacking_1: {
            text: 'Encryption Node 1: "4, 9, 16, 25... what is next?"',
            puzzle: {
                answer: '36',
                successResponse: 'Node bypassed.',
                nextState: 'future.hacking_2'
            }
        },
        hacking_2: {
            text: 'Encryption Node 2: "...and the one after that?"',
            puzzle: {
                answer: '49',
                successResponse: 'Core access granted.',
                nextState: 'future.hacking_success'
            }
        },
        hacking_success: {
            text: 'You have the Temporal Core (Future). A data log reveals: "Dr. Aris Thorne\'s motive was to save his daughter Elara from the laboratory accident."',
            onEnter: () => {
                if (!state.inventory.includes('Temporal Core (Future)')) state.inventory.push('Temporal Core (Future)');
                state.journal.push("Dr. Aris Thorne's motive: save his daughter Elara.");
            },
            options: { 'leave': 'future.intro' }
        }
    }
};
