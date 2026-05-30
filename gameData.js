const gameData = {
    core: {
        start: {
            text: 'The Chronos Sphere pulsates with a rhythmic violet light. To initialize the temporal interface, you must calibrate the core resonance. "The ratio of a circle\'s circumference to its diameter is the key," a voice echoes. Enter the first four digits of the constant.',
            puzzle: {
                answer: '3141',
                successResponse: 'Resonance stabilized. Temporal interface online.',
                nextState: 'core.sphere'
            }
        },
        sphere: {
            text: 'The Sphere is now responsive. You can feel the pull of different eras. Where will you focus your attention?',
            options: {
                'prehistoric era': 'dino.intro',
                'medieval era': 'past.intro',
                'future era': 'future.intro'
            }
        },
        vortex: {
            text: 'You are suspended in a swirling maelstrom of temporal energy. The transition between eras is unstable. You must "sync" with the destination frequency before the paradox consumes you.',
            options: {
                'sync': () => {
                    window.state.syncLevel += 25;
                    if (window.state.syncLevel >= 100) {
                        const target = window.state.targetState || 'core.sphere';
                        window.state.syncLevel = 0;
                        return target;
                    }
                    return 'core.vortex';
                }
            }
        },
        end: {
            text: 'You have stabilized the timeline and returned to the hub. The Chronos Sphere goes dark, its purpose fulfilled. You are safe.',
            options: { 'play again': 'core.start' }
        },
        master_of_time_ending: {
            text: 'The Stabilizing Agent and the Locket resonate perfectly with the Sphere. You reach out to Dr. Thorne, not as an enemy, but as a witness to his pain. "Elara," you whisper. The name breaks his resolve. The timeline ripples and settles. In this new reality, the accident never happened. Elara is alive, and Thorne is a man of peace. You have become the Master of Time.',
            options: { 'play again': 'core.start' }
        },
        paradox_ending: {
            text: 'The weight of your choices collapses the timeline. Reality shatters into a billion shards of glass. You are lost in the silence between seconds.',
            options: { 'restart': 'core.start' }
        }
    },
    dino: {
        intro: {
            text: 'A wall of heat and the scent of damp earth hit you. Massive ferns tower overhead, and the distant roar of a predator vibrates in your chest. To your left is a murky swamp; to your right, a field of impossibly tall grass.',
            options: {
                'swamp': 'dino.swamp',
                'tall grass': 'dino.tall_grass',
                'jump to past': 'past.intro',
                'jump to future': 'future.intro',
                'return to sphere': 'core.sphere'
            }
        },
        swamp: {
            text: 'The air is thick with buzzing insects. In the center of a black pool, a massive skeleton rests. A glowing crystal is embedded in its skull. Nearby, a weeping tree oozes thick, amber sap.',
            options: {
                'collect sap': 'dino.collect_sap',
                'get crystal': 'dino.get_crystal',
                'leave': 'dino.intro'
            }
        },
        collect_sap: {
            text: 'You collect the glowing "Prehistoric Sap". It feels warm and energetic.',
            onEnter: () => {
                if (!inventory.includes('Prehistoric Sap')) inventory.push('Prehistoric Sap');
            },
            options: { 'back': 'dino.swamp' }
        },
        get_crystal: {
            text: 'You carefully pry the Pulsating Crystal from the bone. It hums with raw power.',
            onEnter: () => {
                if (!inventory.includes('Pulsating Crystal')) {
                    inventory.push('Pulsating Crystal');
                    paradoxScore += 10;
                }
            },
            options: { 'back': 'dino.swamp' }
        },
        tall_grass: {
            text: 'The grass is ten feet high. Every step makes a rustling sound. You feel eyes on you. You must move slowly. "left", "right", or "forward"?',
            onEnter: () => {
                if (window.state.prevState !== 'dino.tall_grass_move' && window.state.prevState !== 'dino.tall_grass') {
                    window.state.noiseLevel = 0;
                }
            },
            options: {
                'left': 'dino.tall_grass_move',
                'right': 'dino.tall_grass_move',
                'forward': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            }
        },
        tall_grass_move: {
            text: 'You push through the stalks. The rustling continues.',
            onEnter: () => {
                window.state.noiseLevel += 1;
                if (window.state.noiseLevel >= 5) {
                    navigateToState('dino.predator_death');
                }
            },
            options: {
                'left': 'dino.tall_grass_move',
                'right': 'dino.tall_grass_move',
                'forward': 'dino.tall_grass_move',
                'enter clearing': 'dino.find_locket',
                'leave': 'dino.intro'
            }
        },
        find_locket: {
            text: 'In a small clearing, you find a silver locket. It is modern, completely out of place. You open it and see a photo of a girl and the name "Elara".',
            onEnter: () => {
                if (!inventory.includes("Elara's Locket")) {
                    inventory.push("Elara's Locket");
                    journal.push("Found a locket belonging to Elara.");
                    paradoxScore += 5;
                }
            },
            options: { 'leave': 'dino.intro' }
        },
        predator_death: {
            text: 'A Utahraptor bursts from the grass, triggered by your noise. You are gone before you can even scream.',
            options: { 'restart': 'core.start' }
        }
    },
    past: {
        intro: {
            text: 'The marketplace is alive with the sound of merchants and the smell of woodsmoke. A massive stone monastery looms on the hill, and an alchemist\'s shop beckons from a side street.',
            options: {
                'monastery': 'past.monastery_locked',
                'alchemist': 'past.alchemist_shop',
                'tavern': 'past.tavern',
                'jump to dino': 'dino.intro',
                'jump to future': 'future.intro',
                'return to sphere': 'core.sphere'
            }
        },
        tavern: {
            text: 'The tavern is noisy. You eavesdrop on two monks near the fire. "...the Abbot is obsessed with the Divine Proportion," one whispers. "The lock to the holy relic is set to its first three digits."',
            options: { 'leave': 'past.intro' },
            onEnter: () => {
                if (!journal.includes("Monastery code hint: Divine Proportion (1.618).")) {
                    journal.push("Monastery code hint: Divine Proportion (1.618).");
                }
            }
        },
        monastery_locked: {
            text: 'The heavy oak doors of the monastery are sealed with a mechanical lock. It requires a 3-digit code.',
            puzzle: {
                answer: '161',
                successResponse: 'The doors creak open.',
                nextState: 'past.monastery_inner'
            }
        },
        monastery_inner: {
            text: 'Inside the quiet halls, you find an old journal. "My daughter Elara... I couldn\'t save her from the fire. This Sphere is my only hope." It is signed: Dr. Aris Thorne.',
            onEnter: () => {
                if (!journal.includes("The antagonist is Dr. Thorne, trying to save his daughter Elara.")) {
                    journal.push("The antagonist is Dr. Thorne, trying to save his daughter Elara.");
                }
            },
            options: {
                'take temporal core': 'past.get_core',
                'leave': 'past.intro'
            }
        },
        get_core: {
            text: 'You take the Temporal Core (Past) from the altar.',
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Past)')) {
                    inventory.push('Temporal Core (Past)');
                    paradoxScore += 20;
                }
            },
            options: { 'leave': 'past.intro' }
        },
        alchemist_shop: {
            text: 'The alchemist eyes your strange clothes. "I can brew a Stabilizing Agent, but I need the essence of a primeval forest and a focus of raw energy."',
            options: {
                'give ingredients': () => {
                    if (inventory.includes('Prehistoric Sap') && inventory.includes('Pulsating Crystal')) {
                        inventory = inventory.filter(i => i !== 'Prehistoric Sap' && i !== 'Pulsating Crystal');
                        inventory.push('Stabilizing Agent');
                        return 'past.alchemist_success';
                    }
                    return 'past.alchemist_fail';
                },
                'leave': 'past.intro'
            }
        },
        alchemist_success: {
            text: 'The alchemist hands you a shimmering vial. "This will steady even the most fractured timeline."',
            options: { 'leave': 'past.intro' }
        },
        alchemist_fail: {
            text: '"You lack the materials, traveler. Bring me the Sap and the Crystal."',
            options: { 'leave': 'past.intro' }
        }
    },
    future: {
        intro: {
            text: 'Neon signs flicker in the perpetual rain of the Mega-City. High above, the AI Tower monitors every move. A tech lab nearby might have the final components you need.',
            options: {
                'tech lab': 'future.tech_lab',
                'ai tower': 'future.ai_tower',
                'jump to dino': 'dino.intro',
                'jump to past': 'past.intro',
                'return to sphere': 'core.sphere'
            }
        },
        tech_lab: {
            text: 'The lab is full of salvaged tech. You find a "Data Spike" on a workbench. Nearby, an encrypted terminal shows a series of logs.',
            onEnter: () => {
                if (!inventory.includes('Data Spike')) inventory.push('Data Spike');
            },
            options: {
                'read logs': 'future.logs',
                'leave': 'future.intro'
            }
        },
        logs: {
            text: 'The log reads: "Security Override Clue: The largest prime digit, the square of the first prime, and the first triangle number with digit sum 3."',
            onEnter: () => {
                if (!journal.includes("Security override hint found in tech lab.")) {
                    journal.push("Security override hint found in tech lab.");
                }
            },
            options: { 'back': 'future.tech_lab' }
        },
        ai_tower: {
            text: 'The security gate requires authentication. "Only those who understand the logic of the universe may enter."',
            options: {
                'use data spike': () => {
                    if (inventory.includes('Data Spike')) {
                        suspicion += 10;
                        return 'future.hack_1';
                    }
                    return 'future.ai_tower_locked';
                },
                'leave': 'future.intro'
            }
        },
        ai_tower_locked: {
            text: 'The gate remains shut. You need a way to bypass the encryption.',
            options: { 'leave': 'future.intro' }
        },
        hack_1: {
            text: 'Level 1: Enter the largest prime number under 15.',
            puzzle: {
                answer: '13',
                successResponse: 'Node bypassed.',
                nextState: 'future.hack_2'
            },
            onEnter: () => { suspicion += 5; }
        },
        hack_2: {
            text: 'Level 2: Next in sequence: 1, 1, 2, 3, 5...',
            puzzle: {
                answer: '8',
                successResponse: 'Node bypassed.',
                nextState: 'future.hack_3'
            },
            onEnter: () => { suspicion += 5; }
        },
        hack_3: {
            text: 'Level 3: Square of 6.',
            puzzle: {
                answer: '36',
                successResponse: 'Node bypassed.',
                nextState: 'future.hack_final'
            },
            onEnter: () => { suspicion += 5; }
        },
        hack_final: {
            text: 'Final Lockdown: Enter the security override code found in the data logs.',
            puzzle: {
                answer: '793',
                successResponse: 'Core Access Granted.',
                nextState: 'future.ai_core'
            },
            onEnter: () => { suspicion += 10; }
        },
        ai_core: {
            text: 'You have reached the heart of the city. The Temporal Core (Future) is yours. But Dr. Thorne is waiting for you.',
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Future)')) {
                    inventory.push('Temporal Core (Future)');
                    paradoxScore += 30;
                }
            },
            options: { 'confront Thorne': 'future.confrontation' }
        },
        confrontation: {
            text: 'Thorne stands before the Sphere, his face etched with exhaustion. "Give me the cores," he demands. "I can save her. I can undo the fire. Who are you to stop a father?"',
            options: {
                'reason with him': () => {
                    if (inventory.includes("Elara's Locket") && inventory.includes('Stabilizing Agent') && journal.some(j => j.includes('Elara'))) {
                        return 'core.master_of_time_ending';
                    }
                    return 'future.antagonist_wins';
                },
                'fight him': 'future.antagonist_wins'
            }
        },
        antagonist_wins: {
            text: 'Thorne is too desperate, too powerful. He takes the cores and shatters the Sphere. The timeline collapses under the weight of his grief.',
            options: { 'restart': 'core.start' }
        }
    }
};
