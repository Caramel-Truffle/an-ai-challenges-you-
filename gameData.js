const gameData = {
    core: {
        start: {
            text: 'You awaken in a chamber of obsidian and light. In the center sits a stone pedestal inscribed with ancient glyphs. Resting atop it is the Chronos Sphere, a device of impossible complexity, pulsating with a rhythmic amber glow.',
            options: {
                'inspect pedestal': 'core.initialization',
                'touch sphere': 'core.sphere'
            }
        },
        initialization: {
            text: 'The pedestal glyphs shift and realign. A holographic interface flickers to life, demanding a calibration code. A clue is etched into the base: "The first four digits of the circle\'s constant."',
            puzzle: {
                answer: '3141',
                successResponse: 'Calibration successful. The Sphere\'s energy stabilizes.',
                nextState: 'core.start'
            },
            options: { 'back': 'core.start' }
        },
        sphere: {
            text: 'The Sphere resonates with your touch. "Where will you go, traveler?" (dino / past / future)',
            options: {
                'dino': 'dino.intro',
                'past': 'past.intro',
                'future': 'future.intro',
                'activate cores': 'core.rift_1'
            }
        },
        vortex: {
            text: 'You are suspended in a swirling tunnel of temporal energy. The colors of a thousand eras bleed together. You must synchronize your frequency to arrive safely.',
            options: {
                'sync': () => {
                    state.syncLevel += 25;
                    if (state.syncLevel >= 100) {
                        return state.pendingDestination;
                    }
                    return 'core.vortex';
                }
            }
        },
        rift_1: {
            text: 'The air cracks. You stand in a prehistoric jungle, but flickering holographic billboards for bio-implants hover among the ferns. Reality is fracturing.',
            options: { 'move forward': 'core.rift_2' }
        },
        rift_2: {
            text: 'A medieval marketplace appears, but a T-Rex is casually knocking over a blacksmith\'s anvil. A knight clutches a futuristic data spike in terror.',
            options: { 'move forward': 'core.rift_3' }
        },
        rift_3: {
            text: 'The future city center is overgrown with vines thick as skyscrapers. The Chronos Sphere sits at the heart of this collision of eras, its light turning blood-red.',
            options: { 'approach the center': 'core.final_confrontation' }
        },
        final_confrontation: {
            text: 'Dr. Aris Thorne stands before the Sphere. "You don\'t understand!" he screams. "I\'m not destroying time, I\'m saving Elara! If I have to sacrifice this reality to bring her back, I will!"',
            options: {
                'stop him': 'core.true_ending',
                'reason with him': () => {
                    const hasLocket = state.inventory.includes("Elara's Locket");
                    return hasLocket ? 'core.redemption_ending' : 'core.antagonist_wins_ending';
                }
            }
        },
        true_ending: {
            text: 'You stabilize the Sphere, forcing the eras back into their proper alignment. Dr. Thorne is pulled into the closing rift, reaching for a ghost that isn\'t there. You return home, but the timeline remains scarred.',
            options: { 'restart': 'core.start' }
        },
        redemption_ending: {
            text: 'You show him the locket. The name "Elara" glows. Thorne collapses, weeping. Together, you use the cores to bridge a small, stable path to the moment before the accident. He saves her, and the paradoxes resolve into a new, stable history. You have mastered time.',
            options: { 'restart': 'core.start' }
        },
        antagonist_wins_ending: {
            text: 'Your words fall on deaf ears. Thorne activates the Sphere, and the timeline shatters. You are erased from a history that no longer exists.',
            options: { 'restart': 'core.start' }
        },
        paradox_ending: {
            text: 'The strain on the timeline is too much. Reality unravels like a frayed thread. You are lost in the void between moments.',
            options: { 'restart': 'core.start' }
        }
    },
    dino: {
        intro: {
            text: 'The air is thick with ozone and humidity. Towering ferns and colossal flowers surround you. A deep, guttural roar echoes through the jungle.',
            options: {
                'enter tall grass': 'dino.tall_grass',
                'investigate swamp': 'dino.swamp',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is ten feet tall. You hear rustling all around. Moving loudly will attract predators.',
            options: {
                'move forward': 'dino.tall_grass_move',
                'listen': 'dino.tall_grass'
            }
        },
        tall_grass_move: {
            text: 'You push through the stalks.',
            onEnter: () => {
                state.noiseLevel += 1;
                if (state.noiseLevel >= 3) {
                    navigateToState('dino.tall_grass_fail');
                }
            },
            options: {
                'move forward': 'dino.tall_grass_move',
                'sneak right': 'dino.find_locket',
                'leave': 'dino.intro'
            }
        },
        tall_grass_fail: {
            text: 'A Utahraptor leaps from the shadows. You were too loud.',
            options: { 'restart': 'core.start' }
        },
        find_locket: {
            text: 'You find a tarnished silver locket. Inside is a holographic photo of a girl and the name "Elara".',
            onEnter: () => {
                if (!state.inventory.includes("Elara's Locket")) {
                    state.inventory.push("Elara's Locket");
                    state.journal.push("Found a locket belonging to 'Elara' in the Cretaceous period.");
                }
            },
            options: { 'leave': 'dino.intro' }
        },
        swamp: {
            text: 'A murky pool hides a skeleton with a glowing eye socket. A nearby tree oozes amber sap.',
            options: {
                'collect sap': 'dino.collect_sap',
                'reach for eye': 'dino.get_core',
                'leave': 'dino.intro'
            }
        },
        collect_sap: {
            text: 'You collect the Prehistoric Sap. It hums with stabilizing energy.',
            onEnter: () => {
                if (!state.inventory.includes("Prehistoric Sap")) state.inventory.push("Prehistoric Sap");
            },
            options: { 'back': 'dino.swamp' }
        },
        get_core: {
            text: 'You pry the Temporal Core (Dino) from the skull. The swamp water begins to boil with paradox energy.',
            onEnter: () => {
                if (!state.inventory.includes("Temporal Core (Dino)")) {
                    state.inventory.push("Temporal Core (Dino)");
                    state.paradoxScore += 20;
                }
            },
            options: { 'leave': 'dino.intro' }
        }
    },
    past: {
        intro: {
            text: 'A bustling medieval marketplace. Woodsmoke and hay fill the air. A massive monastery looms on the hill.',
            options: {
                'monastery': 'past.monastery_gate',
                'tavern': 'past.tavern',
                'return to sphere': 'core.sphere'
            }
        },
        monastery_gate: {
            text: 'The monks only admit those of sound reputation or those who bring news.',
            options: {
                'talk to guard': () => {
                    if (state.reputation >= 2) return 'past.monastery_inside';
                    return 'past.monastery_denied';
                },
                'leave': 'past.intro'
            }
        },
        monastery_denied: {
            text: '"Begone, stranger. We have no time for those without honor."',
            options: { 'back': 'past.intro' }
        },
        tavern: {
            text: 'The air is thick with ale and secrets. You can "buy a round" to gain reputation or "eavesdrop" for clues.',
            options: {
                'buy a round': () => {
                    state.reputation += 1;
                    state.lastResponse = "The patrons cheer! Your reputation increases.";
                    return 'past.tavern';
                },
                'eavesdrop': 'past.clues',
                'leave': 'past.intro'
            }
        },
        clues: {
            text: 'You hear talk of a "Dr. Thorne" who hid a secret in the monastery library.',
            onEnter: () => {
                if (!state.journal.includes("Dr. Aris Thorne has a secret study in the monastery.")) {
                    state.journal.push("Dr. Aris Thorne has a secret study in the monastery.");
                    state.reputation += 1;
                }
            },
            options: { 'back': 'past.tavern' }
        },
        monastery_inside: {
            text: 'The library is filled with ancient scrolls. A hidden door is locked with a code.',
            options: {
                'inspect lock': 'past.library_puzzle',
                'leave': 'past.intro'
            }
        },
        library_puzzle: {
            text: 'The lock requires a three-digit sequence. A note nearby reads: "The Golden Ratio (first three digits)."',
            puzzle: {
                answer: '161',
                successResponse: 'The wall slides back, revealing a private study.',
                nextState: 'past.hidden_chamber'
            },
            options: { 'back': 'past.monastery_inside' }
        },
        hidden_chamber: {
            text: 'A nameplate on the desk reads "Dr. Aris Thorne". A journal entry mentions his daughter Elara.',
            onEnter: () => {
                if (!state.inventory.includes("Temporal Core (Past)")) {
                    state.inventory.push("Temporal Core (Past)");
                    state.journal.push("Thorne's daughter Elara was lost in a temporal experiment.");
                }
            },
            options: { 'leave': 'past.intro' }
        }
    },
    future: {
        intro: {
            text: 'Neon spires pierce the smog. Flying vehicles weave through holographic traffic. The AI Tower dominates the skyline.',
            options: {
                'ai tower': 'future.ai_tower',
                'cyber market': 'future.market',
                'return to sphere': 'core.sphere'
            }
        },
        market: {
            text: 'You find a "Data Spike" for sale. It looks like it could bypass high-level encryption.',
            options: {
                'take data spike': () => {
                    if (!state.inventory.includes("Data Spike")) state.inventory.push("Data Spike");
                    state.suspicion += 15;
                    return 'future.market';
                },
                'leave': 'future.intro'
            }
        },
        ai_tower: {
            text: 'The security node demands a logical verification.',
            options: {
                'use data spike': () => {
                    if (state.inventory.includes("Data Spike")) return 'future.ai_puzzle';
                    return 'future.ai_denied';
                },
                'leave': 'future.intro'
            }
        },
        ai_puzzle: {
            text: 'Complete the sequence: 4, 9, 16, 25, ...',
            puzzle: {
                answer: '36',
                successResponse: 'Access granted. The Future Core is exposed.',
                nextState: 'future.core_room'
            }
        },
        core_room: {
            text: 'The Temporal Core (Future) sits in a beam of hard-light.',
            onEnter: () => {
                if (!state.inventory.includes("Temporal Core (Future)")) {
                    state.inventory.push("Temporal Core (Future)");
                    state.suspicion += 20;
                }
            },
            options: { 'leave': 'future.intro' }
        },
        ai_denied: {
            text: 'Intrusion detected. Security drones are converging.',
            onEnter: () => { state.suspicion += 30; },
            options: { 'flee': 'future.intro' }
        }
    }
};
