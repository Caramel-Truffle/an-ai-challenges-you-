const gameData = {
    core: {
        start: {
            text: 'You find yourself in a sterile, white room. A single pedestal stands in the center, upon which rests a pulsating, crystalline sphere. A voice echoes in your mind: "The Chronos Sphere is your key and your prison. To escape, you must navigate the currents of time. But be warned, another traveler is lost in time. They will try to stop you, twisting the past to their own design. Do not let them." A faint, feminine whisper echoes in your mind as the voice fades: "He lies..." (Try "inspect pedestal" for calibration)',
            options: {
                'touch sphere': 'core.sphere'
            }
        },
        initialization: {
            text: 'CALIBRATION PROTOCOL: Enter the first four digits of the Temporal Constant (Pi) to stabilize the primary core.',
            puzzle: {
                answer: '3141',
                successResponse: 'Calibration successful. Temporal displacement stabilized.',
                nextState: 'core.start'
            }
        },
        sphere: {
            text: 'As you touch the sphere, your vision blurs. You feel a disorienting pull, and the world around you dissolves into a vortex of light and color. Where will you go? (Era jumps require synchronization)',
            options: {
                'dino': 'dino.intro',
                'past': 'past.intro',
                'future': 'future.intro'
            }
        },
        vortex: {
            text: 'You are caught in the Temporal Vortex. The timeline is unstable. You must synchronize your frequency with the destination period.',
            options: {
                'sync': () => {
                    state.syncLevel += 25;
                    if (state.syncLevel >= 100) {
                        state.syncLevel = 0;
                        navigateToState(state.pendingDestination);
                    } else {
                        state.lastResponse = `Synchronization progress: ${state.syncLevel}%`;
                        updateUI();
                    }
                }
            }
        },
        rift_1: {
            text: 'The Rift: Prehistoric jungle and Future neon city merge. You see a Tyrannosaurus Rex illuminated by a holographic billboard. The stabilizer is vibrating.',
            options: {
                'move forward': 'core.rift_2'
            }
        },
        rift_2: {
            text: 'The Rift: A medieval monastery is being reclaimed by cybernetic vines. The air smells of ozone and incense. Dr. Thorne stands by the sphere.',
            options: {
                'approach sphere': 'core.final_choice'
            }
        },
        final_choice: {
            text: 'Dr. Thorne turns to you. "I only wanted to save Elara. The accident... it was my fault. I can fix it if I just reach back far enough." He looks desperate. You have all three cores.',
            options: {
                'escape': 'core.true_ending',
                'help thorne': 'core.sacrifice_ending'
            }
        },
        true_ending: {
            text: 'You use the cores to seal the rift. The timeline settles into a natural, stable flow. Dr. Thorne is returned to his own time, accepting the loss of Elara but finding peace. You are the guardian of time.',
            options: { 'play again': 'core.start' }
        },
        sacrifice_ending: {
            text: 'You give the cores to Thorne. He saves Elara, but the paradox consumes you. You fade into the void, a silent hero of a timeline that never was.',
            options: { 'play again': 'core.start' }
        },
        paradox_ending: {
            text: 'The timeline shatters. Paradox levels exceeded. You cease to exist.',
            options: { 'restart': 'core.start' }
        }
    },
    dino: {
        intro: {
            text: 'Humidity and ozone. Ferns taller than houses. A low growl vibrates through the ground. The Chronos Sphere piece is nearby.',
            options: {
                'enter tall grass': 'dino.tall_grass',
                'swamp': 'dino.swamp',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is thick. Visibility is low. You must move silently. (Use "listen" to detect predators)',
            options: {
                'move forward': () => {
                    state.noiseLevel++;
                    if (state.noiseLevel >= 3) {
                        navigateToState('dino.tall_grass_fail');
                    } else {
                        navigateToState('dino.tall_grass_move');
                    }
                },
                'leave': 'dino.intro'
            }
        },
        tall_grass_move: {
            text: 'You move deeper into the grass. The rustling is getting closer.',
            options: {
                'move left': 'dino.find_toy',
                'move right': 'dino.tall_grass_fail',
                'leave': 'dino.intro'
            }
        },
        find_toy: {
            text: 'You find a small, silver locket. It reads "Elara". A high-tech item in the prehistoric age.',
            onEnter: () => {
                if (!state.inventory.includes("Elara's Locket")) {
                    state.inventory.push("Elara's Locket");
                    state.journal.push("Found 'Elara's Locket' in the Dino era. It belongs to Dr. Thorne's daughter.");
                }
                if (!state.inventory.includes('Temporal Core (Dino)')) {
                    state.inventory.push('Temporal Core (Dino)');
                }
            },
            options: { 'leave': 'dino.intro' }
        },
        tall_grass_fail: {
            text: 'A raptor pounces! You didn\'t hear it coming.',
            options: { 'restart': 'core.start' }
        },
        swamp: {
            text: 'Murky water. Glowing fungi. A Pulsating Crystal is stuck in a massive skeleton.',
            options: {
                'grab crystal': () => {
                    state.inventory.push('Pulsating Crystal');
                    state.lastResponse = "You grab the crystal, but the disturbance adds to the paradox.";
                    state.paradoxScore += 35;
                    navigateToState('dino.intro');
                },
                'leave': 'dino.intro'
            }
        }
    },
    past: {
        intro: {
            text: 'Cobblestones and woodsmoke. A medieval marketplace. You need clues about the lead scientist.',
            options: {
                'tavern': 'past.tavern',
                'monastery': 'past.monastery',
                'return to sphere': 'core.sphere'
            }
        },
        monastery: {
            text: 'The monks guard many secrets. A hidden chamber is rumored to belong to a "Thorne".',
            options: {
                'look for clues': 'past.hidden_chamber',
                'leave': 'past.intro'
            }
        },
        hidden_chamber: {
            text: 'You find a private study. Journal entry: "I, Dr. Aris Thorne, have failed Elara. My daughter deserved better." You find a core here.',
            onEnter: () => {
                if (!state.journal.includes('Dr. Aris Thorne lost his daughter, Elara.')) {
                    state.journal.push('Dr. Aris Thorne lost his daughter, Elara.');
                    state.inventory.push('Temporal Core (Past)');
                    state.paradoxScore += 25;
                }
            },
            options: { 'leave': 'past.intro' }
        },
        tavern: {
            text: 'The tavern is full of travelers. You hear rumors of a man obsessed with "fixing time".',
            options: { 'leave': 'past.intro' }
        }
    },
    future: {
        intro: {
            text: 'Neon and chrome. Flying vehicles. The AI Tower controls the final core.',
            options: {
                'ai tower': 'future.ai_tower',
                'cyber market': 'future.cyber_market',
                'return to sphere': 'core.sphere'
            }
        },
        cyber_market: {
            text: 'Black market tech. You find a data spike.',
            onEnter: () => {
                if (!state.inventory.includes('data spike')) {
                    state.inventory.push('data spike');
                    state.suspicion += 15;
                }
            },
            options: { 'leave': 'future.intro' }
        },
        ai_tower: {
            text: 'The AI interface glows. "Input decryption key to access the core storage."',
            onEnter: () => {
                state.suspicion += 20;
            },
            puzzle: {
                answer: '36', // Clue: 4, 9, 16, 25...
                successResponse: 'AI security bypassed. Core released.',
                onSuccess: () => {
                    state.inventory.push('Temporal Core (Future)');
                    state.paradoxScore += 45;
                },
                nextState: 'future.intro'
            }
        },
        antagonist_encounter: {
            text: 'Security drones surround you. Suspicion level reached critical. Dr. Thorne has detected your presence.',
            options: { 'restart': 'core.start' }
        }
    }
};
