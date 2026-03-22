const gameData = {
    core: {
        start: {
            text: 'You awaken in a chamber of pure, sterile white. In the center, a marble pedestal supports a crystalline sphere that pulses with a rhythmic, azure light. "The Chronos Sphere," a synthesized voice resonates in your mind. "It is your anchor. It is your vessel. To restore the timeline, you must first calibrate the connection."',
            options: {
                'inspect pedestal': 'core.initialization'
            }
        },
        initialization: {
            text: 'The pedestal is covered in shifting geometric patterns. A small interface plate waits for your touch. A prompt flashes: "Neural Calibration Required. Execute command: calibrate chronos."',
            options: {
                'calibrate chronos': 'core.sphere'
            }
        },
        sphere: {
            text: 'The Sphere glows brightly. You feel its energy syncing with your thoughts. The fabric of time is open to you. Where will you jump? (dino/past/future)',
            options: {
                'dino': 'dino.intro',
                'past': 'past.intro',
                'future': 'future.intro'
            }
        },
        vortex: {
            text: 'You are suspended in a chaotic stream of colors and sounds. The transition between eras is unstable. You must synchronize your temporal frequency to arrive at your destination. (sync)',
            options: {
                'sync': () => {
                    window.syncLevel += 50;
                    if (window.syncLevel >= 100) {
                        const dest = window.pendingDestination;
                        window.pendingDestination = null;
                        return dest;
                    }
                    return 'core.vortex';
                }
            }
        },
        rift_1: {
            text: 'The timeline is fracturing. You stand in a prehistoric jungle, but holographic advertisements for "Cyber-Steak" flicker among the giant ferns. A metallic drone hovers over a nesting Triceratops.',
            options: {
                'stabilize rift': () => {
                    if (hasItem('temporal dust')) {
                        removeItem('temporal dust');
                        return 'core.rift_2';
                    }
                    return 'core.rift_fail';
                },
                'move forward': 'core.rift_2'
            }
        },
        rift_2: {
            text: 'The scene shifts. A medieval marketplace is overrun by massive prehistoric moss. A knight in full plate armor is trying to use a futuristic data spike to sharpen his sword. The Chronos Sphere is visible in the distance, flickering in and out of existence.',
            options: {
                'reach the sphere': 'core.final_choice'
            }
        },
        final_choice: {
            text: 'You stand before the Sphere. Dr. Thorne—the hooded traveler—is there. He is desperate. "I just wanted to save Elara," he whispers. "The accident... it was my fault. I can fix it if I just have one more core." You have all three cores. You can use them to stabilize the timeline, or give them to him.',
            options: {
                'stabilize timeline': 'core.true_ending',
                'help thorne': 'core.sacrifice_ending'
            }
        },
        true_ending: {
            text: 'You integrate the cores into the Sphere. The timeline ripples, settles, and solidifies. The anomalies vanish. You are back in the white room, but the Sphere is quiet. You have succeeded. You are a Master of Time.',
            options: { 'play again': 'start' }
        },
        sacrifice_ending: {
            text: 'You give the cores to Thorne. He smiles, a look of pure relief on his face. He vanishes in a burst of golden light. Reality shatters around you, but for a moment, you see a vision of a young girl laughing in a garden. You are lost in the void, but you are at peace.',
            options: { 'play again': 'start' }
        },
        paradox_ending: {
            text: 'The weight of your actions has collapsed the timeline. Reality folds in on itself, crushing everything into a single, infinitesimal point of nothingness.',
            options: { 'start over': 'start' }
        },
        rift_fail: {
            text: 'The rift is too unstable. You are torn apart by the temporal winds.',
            options: { 'start over': 'start' }
        },
        antagonist_wins_ending: {
            text: 'You have been outmaneuvered. The hooded figure secures the Sphere and exiles you to a timeless void. You watch as they rewrite the past, your own existence slowly flickering into nothingness.',
            options: { 'start over': 'start' }
        }
    },
    dino: {
        intro: {
            text: 'Humid air, thick with the smell of ozone and wet earth. Colossal dragonflies buzz through the canopy of giant ferns. A distant roar shakes the ground. You see a path into the jungle, a murky swamp, and a field of tall grass.',
            options: {
                'jungle path': 'dino.jungle_path',
                'swamp': 'dino.swamp',
                'enter tall grass': 'dino.tall_grass',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is twice your height. Every step is a gamble. You must move silently. (forward/left/right/listen)',
            options: {
                'forward': 'dino.tall_grass_move',
                'left': 'dino.tall_grass_move',
                'right': 'dino.tall_grass_move',
                'listen': () => {
                    lastResponse = "You hear rustling to your right. Something heavy is breathing.";
                    return 'dino.tall_grass';
                },
                'leave': 'dino.intro'
            }
        },
        tall_grass_move: {
            text: 'You push through the stalks.',
            onEnter: () => {
                window.noiseLevel++;
                if (window.noiseLevel > 3) {
                    navigateToState('dino.tall_grass_fail');
                }
            },
            options: {
                'forward': 'dino.tall_grass_move',
                'left': 'dino.find_toy',
                'right': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            }
        },
        find_toy: {
            text: 'In a small clearing, you find a tarnished silver locket. It contains a holographic photo of a girl. Engraved on the back: "Elara".',
            options: {
                'take locket': () => {
                    if (!hasItem("Elara's Locket")) {
                        inventory.push("Elara's Locket");
                        journal.push("Found a locket belonging to 'Elara' in the Prehistoric era.");
                    }
                    return 'dino.intro';
                },
                'leave': 'dino.intro'
            }
        },
        tall_grass_fail: {
            text: 'A Utahraptor bursts from the grass. You were too loud.',
            options: { 'start over': 'start' }
        },
        swamp: {
            text: 'The swamp is a graveyard of giants. A weeping tree nearby oozes a thick, glowing sap. In a deep pool, a half-submerged skeleton of a massive creature rests. In one of its eye sockets, you spot a faint, pulsating light.',
            options: {
                'collect sap': () => {
                    if (!hasItem('Prehistoric Sap')) {
                        inventory.push('Prehistoric Sap');
                        return 'dino.sap_success';
                    }
                    return 'dino.swamp';
                },
                'take crystal': () => {
                    if (!hasItem('Pulsating Crystal')) {
                        inventory.push('Pulsating Crystal');
                        return 'dino.crystal_success';
                    }
                    return 'dino.swamp';
                },
                'leave': 'dino.intro'
            }
        },
        sap_success: {
            text: 'The sap is warm and viscous. A perfect stabilizing medium.',
            options: { 'leave': 'dino.intro' }
        },
        crystal_success: {
            text: 'You pry the Pulsating Crystal from the eye socket. It hums with a powerful energy.',
            options: { 'leave': 'dino.intro' }
        },
        jungle_path: {
            text: 'The path leads to ancient ruins, impossibly old even for this era. A stone altar hums with power.',
            options: {
                'examine altar': 'dino.altar_puzzle'
            }
        },
        altar_puzzle: {
            text: 'The altar asks: "I am the start of eternity, the end of time and space, the beginning of every end, and the end of every place. What am I?"',
            options: {
                'the letter e': 'dino.core_success',
                'death': 'dino.intro',
                'time': 'dino.intro'
            }
        },
        core_success: {
            text: 'The altar slides open, revealing a pulsating gem. You have acquired the Temporal Core (Dino).',
            onEnter: () => {
                if (!hasItem('Temporal Core (Dino)')) inventory.push('Temporal Core (Dino)');
            },
            options: { 'leave': 'dino.intro' }
        }
    },
    past: {
        intro: {
            text: 'A bustling medieval market. The air is thick with the scent of roasted meat and animal waste. You see a blacksmith, an alchemist, and a crowded tavern.',
            options: {
                'blacksmith': 'past.blacksmith',
                'alchemist': 'past.alchemist',
                'tavern': 'past.tavern',
                'monastery': 'past.monastery',
                'return to sphere': 'core.sphere'
            }
        },
        blacksmith: {
            text: 'The blacksmith is working on a strange, metallic piece of "star-metal". "Found it in a crater," he says.',
            options: {
                'trade for metal': () => {
                    if (hasItem('Ancient CPU')) return 'past.already_have_cpu';
                    inventory.push('ancient cpu');
                    return 'past.cpu_success';
                },
                'leave': 'past.intro'
            }
        },
        cpu_success: {
            text: 'You acquired the Ancient CPU. It is clearly futuristic tech.',
            options: { 'leave': 'past.intro' }
        },
        already_have_cpu: {
            text: 'He has nothing else of interest.',
            options: { 'leave': 'past.intro' }
        },
        alchemist: {
            text: 'The alchemist is obsessed with "Temporal Dust". "I can make it for you," he says, "if you bring me an Ancient CPU."',
            options: {
                'trade cpu': () => {
                    if (hasItem('ancient cpu')) {
                        removeItem('ancient cpu');
                        inventory.push('temporal dust');
                        inventory.push('temporal dust');
                        return 'past.dust_success';
                    }
                    return 'past.dust_fail';
                },
                'leave': 'past.intro'
            }
        },
        dust_success: {
            text: 'He gives you two pouches of temporal dust.',
            options: { 'leave': 'past.intro' }
        },
        dust_fail: {
            text: '"No CPU, no dust," he grumbles.',
            options: { 'leave': 'past.intro' }
        },
        monastery: {
            text: 'The monastery is a peaceful place on a hill. A library contains ancient scrolls.',
            options: {
                'visit library': 'past.library',
                'leave': 'past.intro'
            }
        },
        library: {
            text: 'The monk leads you to a vast library. In the center is a locked chest with a riddle: "I have a spine, but no bones. I have pages, but no age. What am I?"',
            options: {
                'a book': 'past.core_success',
                'a map': 'past.monastery',
                'leave': 'past.intro'
            }
        },
        core_success: {
            text: 'The chest clicks open. You have found the Temporal Core (Past).',
            onEnter: () => {
                if (!hasItem('Temporal Core (Past)')) inventory.push('Temporal Core (Past)');
            },
            options: { 'leave': 'past.intro' }
        },
        tavern: {
            text: 'The tavern is full of rumors. A hooded figure sits in the corner.',
            options: {
                'talk to hooded figure': 'past.thorne_dialogue',
                'listen to rumors': () => {
                    journal.push("Rumor: The lead scientist seeked solace in a hidden chamber within the monastery.");
                    return 'past.tavern';
                },
                'leave': 'past.intro'
            }
        },
        thorne_dialogue: {
            text: 'The figure looks up. It is Dr. Thorne. "You shouldn\'t be here," he says. "You\'re making the paradox worse."',
            options: {
                'show locket': () => {
                    if (hasItem("Elara's Locket")) {
                        journal.push("Dr. Thorne's motive: He is trying to save his daughter, Elara.");
                        return 'past.thorne_soften';
                    }
                    return 'past.thorne_hard';
                },
                'leave': 'past.tavern'
            }
        },
        thorne_soften: {
            text: '"Where did you... give it to me! No, keep it safe. If you have the locket, perhaps you can reach her."',
            options: { 'leave': 'past.tavern' }
        },
        thorne_hard: {
            text: '"Go away, traveler. I have work to do."',
            options: { 'leave': 'past.tavern' }
        }
    },
    future: {
        intro: {
            text: 'Neon-drenched skyscrapers and flying vehicles. The air hums with data. You see a cyber-market and a massive AI Tower.',
            options: {
                'market': 'future.cyber_market',
                'ai tower': 'future.ai_tower',
                'return to sphere': 'core.sphere'
            }
        },
        cyber_market: {
            text: 'Venders hawk holographic upgrades. A data broker offers "Data Spikes" for the right price.',
            options: {
                'buy data spike': () => {
                    if (!hasItem('data spike')) {
                        inventory.push('data spike');
                        return 'future.spike_success';
                    }
                    return 'future.cyber_market';
                },
                'leave': 'future.intro'
            }
        },
        spike_success: {
            text: 'You acquired a Data Spike. Useful for hacking.',
            options: { 'leave': 'future.intro' }
        },
        ai_tower: {
            text: 'The AI Tower is the heart of the city. Its security is impenetrable without a Data Spike.',
            options: {
                'use data spike': () => {
                    if (hasItem('data spike')) {
                        removeItem('data spike');
                        return 'future.hacking_1';
                    }
                    return 'future.ai_fail';
                },
                'leave': 'future.intro'
            }
        },
        ai_fail: {
            text: 'The security drones chase you away.',
            options: { 'leave': 'future.intro' }
        },
        hacking_1: {
            text: 'Hacking Stage 1: Enter the largest prime number under 20.',
            puzzle: {
                answer: '19',
                successResponse: 'Encryption layer 1 bypassed.',
                nextState: 'future.hacking_2'
            }
        },
        hacking_2: {
            text: 'Hacking Stage 2: Enter the square of the fourth prime number (2, 3, 5, ...).',
            puzzle: {
                answer: '49',
                successResponse: 'Encryption layer 2 bypassed.',
                nextState: 'future.core_room'
            }
        },
        core_room: {
            text: 'You reached the core. The Temporal Core (Future) is suspended in a containment field.',
            options: {
                'take core': () => {
                    if (!hasItem('Temporal Core (Future)')) inventory.push('Temporal Core (Future)');
                    return 'future.intro';
                }
            }
        },
        antagonist_encounter: {
            text: 'A high-pitched siren wails. "Anomaly detected," a synthesized voice booms. A containment field erupts around you. You have been caught by the city\'s security system.',
            options: {
                'try to escape': 'core.antagonist_wins_ending'
            }
        }
    }
};
