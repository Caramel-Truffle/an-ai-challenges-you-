const gameData = {
    core: {
        start: {
            text: 'You awaken in a white, featureless room. A pedestal in the center holds the Chronos Sphere, humming with a low, amber frequency. To initialize the temporal sequence, you must enter the Four-Digit Calibration Code found in the manual (Hint: The first four digits of Pi).',
            puzzle: {
                answer: '3141',
                successResponse: 'The Sphere flares with light. The temporal gates are open.',
                nextState: 'core.sphere'
            }
        },
        sphere: {
            text: 'The Chronos Sphere rotates slowly, projecting three distinct eras onto the walls. You feel the pull of each. Where will you go?',
            options: {
                'prehistoric jungle': 'dino.intro',
                'medieval marketplace': 'past.intro',
                'future metropolis': 'future.intro'
            }
        },
        vortex: {
            text: 'You are caught in the temporal slipstream! The transition between eras is unstable. You must "sync" your signature before you are lost in the void.',
            options: {
                'sync': 'core.vortex'
            },
            onEnter: () => {
                window.state.syncLevel = 0;
                window.state.lastResponse = "The vortex screams around you. Paradox Score increased.";
            }
        },
        rift_1: {
            text: 'As you activate the cores, reality bleeds. The jungle ferns are interspersed with neon signs. A knight in armor wanders past a holographic billboard. The timeline is fracturing.',
            options: { 'move forward': 'core.rift_2' }
        },
        rift_2: {
            text: 'The fracture deepens. You see echoes of yourself in different eras. A younger you playing in a garden, an older you watching a star die. You must reach the center.',
            options: { 'move forward': 'core.rift_3' }
        },
        rift_3: {
            text: 'You reach the eye of the temporal storm. Dr. Aris Thorne stands before the Chronos Sphere, his hands trembling on the controls. "It works," he whispers. "I can go back to the accident. I can save Elara."',
            options: { 'confront thorne': 'core.final_confrontation' }
        },
        final_confrontation: {
            text: 'Thorne turns to you, his eyes wild with grief. "Why do you try to stop me? Do you know what it\'s like to lose everything in a heartbeat? To watch the world keep spinning while your heart has stopped? I will rewrite this broken world!"',
            dialogue: {
                start: {
                    text: '"I have the power to fix it all. Why should I listen to a ghost of a timeline that shouldn\'t exist?"',
                    options: {
                        'reason with him': 'reason',
                        'stop him by force': 'force'
                    }
                },
                reason: {
                    text: 'You try to explain that his actions will erase billions of lives to save one. He hesitates, his resolve wavering.',
                    onEnter: () => {
                        const hasLocket = window.state.inventory.includes("Elara's Locket");
                        const knowsMotive = window.state.journal.some(j => j.toLowerCase().includes('daughter'));
                        if (hasLocket && knowsMotive) {
                            window.state.currentDialogue = gameData.core.final_confrontation.dialogue.redemption;
                        } else {
                            window.state.currentDialogue = gameData.core.final_confrontation.dialogue.fail;
                        }
                    }
                },
                redemption: {
                    text: 'You show him the silver locket. "Elara... her locket? Where did you..." He takes it, his hands shaking. "She... she always said I worked too much. That I should look at the world, not the math. If I do this... I become the monster she feared I was." He shuts down the machine.',
                    options: { 'use the key': 'core.master_of_time_ending' }
                },
                force: {
                    text: 'You lunge for the sphere, but the energy discharge is immense. You are scattered across the timeline, a trillion whispers in a trillion years.',
                    options: { 'start over': 'core.start' }
                },
                fail: {
                    text: '"You have no proof of your words! You are just another obstacle!" He pulls the lever. The universe screams as it is rewritten into a shape that cannot hold. Total paradox failure.',
                    options: { 'start over': 'core.start' }
                }
            }
        },
        master_of_time_ending: {
            text: 'The timeline settles. Thorne is arrested, but he looks at peace, clutching the locket. You step out of the Chronos Sphere facility into a world that is stable, vibrant, and real. You are the Master of Time.',
            options: { 'play again': 'core.start' }
        },
        paradox_ending: {
            text: 'Your actions have caused too many ripples. The fabric of time tears like wet paper. You fall into the white void, where there is no before and no after.',
            options: { 'start over': 'core.start' }
        }
    },
    dino: {
        intro: {
            text: 'The air is thick with the scent of pine and decay. Distant roars echo through the massive ferns. To your left is a field of dangerously tall grass. To your right, a steaming swamp. A strange glint catches your eye from a cave in the distance.',
            options: {
                'enter tall grass': 'dino.tall_grass',
                'investigate swamp': 'dino.swamp',
                'check cave': 'dino.cave_blocked',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is thick and sharp. You can hear clicking sounds—raptors. You must move slowly and "listen" to survive.',
            options: {
                'move forward': 'dino.tall_grass_move',
                'listen': 'dino.tall_grass',
                'leave': 'dino.intro'
            }
        },
        tall_grass_move: {
            text: 'You push through the grass. Each step feels like a gamble.',
            onEnter: () => {
                window.state.noiseLevel += 2;
                if (window.state.noiseLevel > 6) {
                    navigateToState('dino.predator_nearby');
                }
            },
            options: {
                'go left': 'dino.tall_grass_move',
                'go right': 'dino.find_locket',
                'go forward': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            }
        },
        find_locket: {
            text: 'In a small clearing, you find a silver locket. It contains a picture of a girl and the name "Elara" engraved on the back. It feels warm to the touch.',
            onEnter: () => {
                if (!window.state.inventory.includes("Elara's Locket")) {
                    window.state.inventory.push("Elara's Locket");
                    window.state.journal.push("Found a locket belonging to 'Elara' in the Prehistoric era.");
                }
            },
            options: { 'leave': 'dino.intro' }
        },
        predator_nearby: {
            text: 'A Utahraptor lunges from the shadows! Your journey ends here.',
            options: { 'start over': 'core.start' }
        },
        swamp: {
            text: 'The swamp is filled with glowing algae. A massive skeleton of a long-necked dinosaur rests in the mud. In its eye socket, a Temporal Core pulses. Nearby, a strange tree weeps glowing sap.',
            options: {
                'pry core': 'dino.core_acquired',
                'collect sap': 'dino.sap_acquired',
                'leave': 'dino.intro'
            }
        },
        core_acquired: {
            text: 'You struggle with the skeleton, but eventually, the Temporal Core (Dino) pops free. It hums with raw power.',
            onEnter: () => {
                if (!window.state.inventory.includes('Temporal Core (Dino)')) {
                    window.state.inventory.push('Temporal Core (Dino)');
                }
            },
            options: { 'leave': 'dino.intro' }
        },
        sap_acquired: {
            text: 'You collect a vial of the thick, glowing sap. Its chemical properties are unlike anything from your time.',
            onEnter: () => {
                if (!window.state.inventory.includes('Prehistoric Sap')) {
                    window.state.inventory.push('Prehistoric Sap');
                }
            },
            options: { 'leave': 'dino.intro' }
        },
        cave_blocked: {
            text: 'The cave entrance is blocked by a massive boulder. You need something powerful to clear it.',
            options: {
                'use explosive': () => {
                    if (window.state.inventory.includes('Explosive Charge')) {
                        return 'dino.cave_open';
                    }
                    return 'dino.cave_fail';
                },
                'leave': 'dino.intro'
            }
        },
        cave_fail: {
            text: 'You have nothing to move the rock.',
            options: { 'leave': 'dino.intro' }
        },
        cave_open: {
            text: 'The explosion clears the path. Inside, you find a stash of futuristic supplies left by another traveler.',
            onEnter: () => {
                window.state.inventory = window.state.inventory.filter(i => i !== 'Explosive Charge');
                window.state.inventory.push('Temporal Dust');
            },
            options: { 'leave': 'dino.intro' }
        }
    },
    past: {
        intro: {
            text: 'Cobblestones and the smell of woodsmoke. The medieval town is alive with the sounds of trade. You see a blacksmith at his forge, an alchemist\'s shop with a bubbling sign, and a stone monastery on the hill.',
            options: {
                'visit blacksmith': 'past.blacksmith',
                'visit alchemist': 'past.alchemist',
                'visit monastery': 'past.monastery_blocked',
                'return to sphere': 'core.sphere'
            }
        },
        blacksmith: {
            text: 'The blacksmith is a giant of a man. "I found this metal in a star-fall," he says, showing you a circuit board. "I\'ll give it to you if you can bring me something from the age of giants."',
            options: {
                'give temporal core': () => {
                    if (window.state.inventory.includes('Temporal Core (Dino)')) {
                        return 'past.blacksmith_trade';
                    }
                    return 'past.blacksmith_refuse';
                },
                'leave': 'past.intro'
            }
        },
        blacksmith_trade: {
            text: 'He takes the core with awe and hands you the "star-metal". It\'s an Ancient CPU.',
            onEnter: () => {
                window.state.inventory = window.state.inventory.filter(i => i !== 'Temporal Core (Dino)');
                window.state.inventory.push('Ancient CPU');
            },
            options: { 'leave': 'past.intro' }
        },
        blacksmith_refuse: {
            text: '"Go away, beggar. I have work to do."',
            options: { 'leave': 'past.intro' }
        },
        alchemist: {
            text: 'The shop is filled with strange jars. "I can synthesize a stabilizer for you," the alchemist says, "but I need a sample of Ancient Sap and the access code to my secret catalyst shelf. The code is the first three digits of the Divine Proportion (Golden Ratio)." ',
            options: {
                'give sap': () => {
                    if (window.state.inventory.includes('Prehistoric Sap')) {
                        return 'past.alchemist_code';
                    }
                    return 'past.alchemist_no_sap';
                },
                'leave': 'past.intro'
            }
        },
        alchemist_no_sap: {
            text: '"I need that sap, traveler! It\'s the only way to bind the energies."',
            options: { 'leave': 'past.intro' }
        },
        alchemist_code: {
            text: 'He leads you to a locked cabinet. "The code, if you please?"',
            puzzle: {
                answer: '161',
                successResponse: 'The lock clicks. He mixes the sap with a golden liquid.',
                onSuccess: () => {
                    window.state.inventory = window.state.inventory.filter(i => i !== 'Prehistoric Sap');
                    window.state.inventory.push('Stabilizing Agent');
                    window.state.journal.push("Created the Stabilizing Agent with the Alchemist.");
                },
                nextState: 'past.intro'
            }
        },
        monastery_blocked: {
            text: 'The monastery doors are sealed. A monk whispers through a grate: "Only those who have seen the future may enter."',
            onEnter: () => {
                if (window.state.inventory.includes('Temporal Core (Future)')) {
                    navigateToState('past.monastery');
                }
            },
            options: { 'leave': 'past.intro' }
        },
        monastery: {
            text: 'Inside the quiet halls, an old monk hands you a scroll. "We have kept this for the one who walks through time." It\'s a schematic for a Temporal Key.',
            onEnter: () => {
                window.state.journal.push("The Monks gave me a schematic. I need three cores to activate the key.");
            },
            options: { 'leave': 'past.intro' }
        }
    },
    future: {
        intro: {
            text: 'A city of glass and light. Drones swarm the artificial sky. To the north, the monolithic AI Tower. To the south, the neon-drenched Cyber-Market.',
            options: {
                'go to ai tower': 'future.ai_tower',
                'go to market': 'future.market',
                'return to sphere': 'core.sphere'
            }
        },
        market: {
            text: 'The market is a maze of holographic stalls. A data broker beckons you. "I have a component you need, but I want something ancient in return. That CPU you\'re carrying looks interesting."',
            options: {
                'trade cpu': () => {
                    if (window.state.inventory.includes('Ancient CPU')) {
                        return 'future.market_trade';
                    }
                    return 'future.market_fail';
                },
                'buy explosives': 'future.buy_explosives',
                'leave': 'future.intro'
            }
        },
        market_trade: {
            text: '"A fair trade," the broker says, handing you a pulsating orb. It\'s the Temporal Core (Past)!',
            onEnter: () => {
                window.state.inventory = window.state.inventory.filter(i => i !== 'Ancient CPU');
                window.state.inventory.push('Temporal Core (Past)');
            },
            options: { 'leave': 'future.intro' }
        },
        market_fail: {
            text: '"Come back when you have something worth my time."',
            options: { 'leave': 'future.intro' }
        },
        buy_explosives: {
            text: 'You buy a compact explosive charge. Useful for clearing obstacles.',
            onEnter: () => {
                window.state.inventory.push('Explosive Charge');
            },
            options: { 'leave': 'future.intro' }
        },
        ai_tower: {
            text: 'The AI Tower is protected by a series of logic gates. You must bypass them to access the core.',
            options: {
                'begin hack': 'future.hack_1',
                'leave': 'future.intro'
            }
        },
        hack_1: {
            text: 'Gate 1: "I am the smallest prime number greater than 11. What am I?"',
            puzzle: {
                answer: '13',
                successResponse: 'Gate 1 bypassed.',
                nextState: 'future.hack_2'
            }
        },
        hack_2: {
            text: 'Gate 2: "The sequence continues: 1, 1, 2, 3, 5... ?"',
            puzzle: {
                answer: '8',
                successResponse: 'Gate 2 bypassed.',
                nextState: 'future.hack_3'
            }
        },
        hack_3: {
            text: 'Gate 3: "Square of 6?"',
            puzzle: {
                answer: '36',
                successResponse: 'Gate 3 bypassed. Accessing Core Database.',
                nextState: 'future.ai_core'
            }
        },
        ai_core: {
            text: 'You stand before the central AI. It speaks: "You seek the core? It is the source of my consciousness, but also the key to your escape. Take it, and know that Dr. Thorne lost his daughter Elara to this very power."',
            onEnter: () => {
                if (!window.state.inventory.includes('Temporal Core (Future)')) {
                    window.state.inventory.push('Temporal Core (Future)');
                    window.state.journal.push("The AI revealed Thorne's daughter, Elara, was lost in a temporal accident.");
                }
            },
            options: { 'leave': 'future.intro' }
        },
        antagonist_encounter: {
            text: 'Dr. Thorne\'s security drones have found you! You are dragged into the monolith.',
            options: { 'start over': 'core.start' }
        }
    }
};
