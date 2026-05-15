const gameData = {
    core: {
        start: {
            text: 'You awaken in a chamber of pure white light. Before you stands the Chronos Sphere, a device of impossible geometry. To begin your journey and calibrate the sphere, you must enter the first four digits of Pi.',
            puzzle: {
                answer: '3141',
                successResponse: 'The Sphere hums in resonance. Calibration complete.',
                nextState: 'core.hub'
            }
        },
        hub: {
            text: 'The Chronos Sphere pulses with a steady blue light. You can now project your consciousness into three distinct eras. Which path will you take?',
            options: {
                'prehistoric jungle': 'dino.intro',
                'medieval kingdom': 'past.intro',
                'neon future': 'future.intro'
            }
        },
        vortex: {
            text: 'You are caught in the Temporal Vortex! The transition between eras is straining the fabric of reality. You must stabilize the connection.',
            options: {
                'sync': {
                    text: 'Synchronize temporal frequencies.',
                    onChoose: () => {
                        window.state.syncLevel += 25;
                        window.state.paradoxScore += 10;
                    },
                    nextState: () => {
                        if (window.state.syncLevel >= 100) {
                            window.state.syncLevel = 0;
                            return window.state.pendingDestination;
                        }
                        return 'core.vortex';
                    }
                }
            }
        },
        paradox_ending: {
            text: 'The Paradox Score has reached critical levels. The timeline shatters like glass, and you are erased from existence.',
            options: { 'restart': 'core.start' }
        },
        master_of_time_ending: {
            text: 'With the Stabilizing Agent and the memory of Elara, you confront Dr. Thorne. He breaks down, realizing his path would only cause more pain. Together, you use the Chronos Sphere to heal the timeline. You have become a Master of Time.',
            options: { 'restart': 'core.start' }
        },
        antagonist_wins_ending: {
             text: 'Dr. Thorne captures you. "You were a nuisance, but now you are a witness to the new world."',
             options: { 'restart': 'core.start' }
        }
    },
    dino: {
        intro: {
            text: 'The air is thick with the scent of ferns and damp earth. Massive dragonflies buzz overhead.',
            options: {
                'tall grass': 'dino.tall_grass',
                'murky swamp': 'dino.swamp',
                'medieval kingdom': 'past.intro',
                'neon future': 'future.intro',
                'back to hub': 'core.hub'
            }
        },
        tall_grass: {
            text: 'The grass here is twelve feet tall. Something is moving nearby. You need to be quiet.',
            options: {
                'move forward': 'dino.tall_grass_move',
                'left': 'dino.tall_grass_move',
                'right': 'dino.tall_grass_move'
            }
        },
        tall_grass_move: {
            text: 'You creep through the grass.',
            onEnter: () => {
                window.state.noiseLevel += 1;
                if (window.state.noiseLevel >= 3) {
                    navigateToState('dino.tall_grass_fail');
                }
            },
            options: {
                'forward': 'dino.tall_grass_move',
                'search': {
                    text: 'Search the ground carefully.',
                    nextState: 'dino.find_locket'
                }
            }
        },
        tall_grass_fail: {
            text: 'A Utahraptor bursts from the grass! You have been hunted.',
            options: { 'restart': 'core.start' }
        },
        find_locket: {
            text: 'You find a silver locket half-buried in the mud. Inside is a photo of a young girl. The name "Elara" is engraved on the back.',
            onEnter: () => {
                if (!window.state.inventory.includes("Elara's Locket")) {
                    window.state.inventory.push("Elara's Locket");
                    window.state.journal.push("Discovered Elara's Locket in the prehistoric era.");
                }
            },
            options: { 'back to jungle': 'dino.intro' }
        },
        swamp: {
            text: 'A thick, glowing sap oozes from a strange tree.',
            options: {
                'collect sap': {
                    text: 'Gather the prehistoric sap.',
                    onChoose: () => {
                        if (!window.state.inventory.includes('Prehistoric Sap')) {
                            window.state.inventory.push('Prehistoric Sap');
                        }
                    },
                    nextState: 'dino.intro'
                }
            }
        }
    },
    past: {
        intro: {
            text: 'The marketplace is a riot of colors and sounds. Knights in plate armor patrol the cobblestones.',
            options: {
                'alchemist': 'past.alchemist_shop',
                'tavern': 'past.tavern',
                'prehistoric jungle': 'dino.intro',
                'neon future': 'future.intro',
                'back to hub': 'core.hub'
            }
        },
        tavern: {
            text: 'The tavern is rowdy. You eavesdrop on a group of merchants.',
            options: {
                'eavesdrop': {
                    text: 'Listen for rumors.',
                    onChoose: () => {
                        if (!window.state.memory.includes('alchemist_password')) {
                            window.state.journal.push('The Alchemist loves his gold. The password is "AURUM".');
                            window.state.memory.push('alchemist_password');
                        }
                    },
                    nextState: 'past.intro'
                }
            }
        },
        alchemist_shop: {
            text: 'The shop is filled with bubbling beakers. The alchemist eyes you.',
            options: {
                'say aurum': {
                    text: 'Whisper the secret word.',
                    nextState: () => window.state.memory.includes('alchemist_password') ? 'past.alchemist_secret' : 'past.alchemist_fail'
                },
                'leave': 'past.intro'
            }
        },
        alchemist_secret: {
            text: 'The alchemist nods. "A seeker of truth. I can synthesize a Stabilizing Agent, but I need prehistoric sap."',
            options: {
                'give sap': {
                    text: 'Hand over the sap.',
                    nextState: () => {
                        if (window.state.inventory.includes('Prehistoric Sap')) {
                            window.state.inventory = window.state.inventory.filter(i => i !== 'Prehistoric Sap');
                            window.state.inventory.push('Stabilizing Agent');
                            return 'past.synthesis_success';
                        }
                        return 'past.synthesis_fail';
                    }
                }
            }
        },
        synthesis_success: {
            text: 'The alchemist hands you a shimmering vial. "The Stabilizing Agent is yours."',
            options: { 'leave': 'past.intro' }
        },
        synthesis_fail: {
            text: '"You lack the materials, traveler."',
            options: { 'leave': 'past.intro' }
        },
        alchemist_fail: {
            text: '"I don\'t talk to strangers," the alchemist grunts.',
            options: { 'leave': 'past.intro' }
        }
    },
    future: {
        intro: {
            text: 'Drones swarm the neon skyscrapers. You are in a high-security district.',
            onEnter: () => { window.state.suspicion += 10; },
            options: {
                'ai tower': 'future.ai_tower',
                'prehistoric jungle': 'dino.intro',
                'medieval kingdom': 'past.intro',
                'back to hub': 'core.hub'
            }
        },
        ai_tower: {
            text: 'The AI Tower looms. To enter, you must solve the terminal security sequence.',
            options: {
                'hack': 'future.hacking_1'
            }
        },
        hacking_1: {
            text: 'Security Node 1: Smallest prime number greater than 11.',
            puzzle: {
                answer: '13',
                successResponse: 'Access Granted to Node 2.',
                nextState: 'future.hacking_2'
            }
        },
        hacking_2: {
            text: 'Security Node 2: Sequence: 1, 1, 2, 3, 5, ...',
            puzzle: {
                answer: '8',
                successResponse: 'Access Granted to Node 3.',
                nextState: 'future.hacking_3'
            }
        },
        hacking_3: {
            text: 'Security Node 3: Square of 6.',
            puzzle: {
                answer: '36',
                successResponse: 'Core Access Granted.',
                nextState: 'future.ai_core'
            }
        },
        ai_core: {
            text: 'You have breached the AI Core. A log entry from Dr. Thorne reveals his motive: his daughter Elara was lost in the first Chronos accident.',
            onEnter: () => {
                if (!window.state.journal.some(j => j.includes('Elara'))) {
                    window.state.journal.push('Dr. Thorne is trying to save his daughter, Elara.');
                }
            },
            options: {
                'confront thorne': 'future.final_confrontation'
            }
        },
        final_confrontation: {
            text: 'Dr. Thorne stands before the Chronos Sphere. "I will not let you stop me! I can bring her back!"',
            options: {
                'reason with him': {
                    text: 'Show him the locket and use the agent.',
                    nextState: () => {
                        const hasLocket = window.state.inventory.includes("Elara's Locket");
                        const hasAgent = window.state.inventory.includes("Stabilizing Agent");
                        const knowsStory = window.state.journal.some(j => j.includes('Elara'));

                        if (hasLocket && hasAgent && knowsStory) {
                            return 'core.master_of_time_ending';
                        }
                        return 'core.antagonist_wins_ending';
                    }
                }
            }
        }
    }
};
