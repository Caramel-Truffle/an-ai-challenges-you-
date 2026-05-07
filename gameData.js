const gameData = {
    core: {
        start: {
            text: 'You awaken in a sterile, white room. In the center, the Chronos Sphere pulses with a rhythmic blue light. To begin your journey and calibrate the sphere, you must enter the first four digits of the temporal constant (Pi).',
            puzzle: {
                answer: '3141',
                successResponse: 'Calibration successful. The sphere hums with power.',
                nextState: 'core.calibrated'
            }
        },
        calibrated: {
            text: 'The sphere is ready. A voice echoes: "Navigate the currents of time. Another traveler is lost; do not let them rewrite your history." Where will you go?',
            options: {
                'prehistoric jungle': 'dino.intro',
                'medieval marketplace': 'past.intro',
                'neon future': 'future.intro'
            }
        },
        vortex: {
            text: 'You are suspended in the Temporal Vortex. Reality is a blur of light and sound. You must "SYNC" your consciousness with the destination to stabilize the transition.',
            options: {
                'sync': 'sync'
            }
        },
        sphere: {
            text: 'You stand before the Sphere, its power overwhelming. Dr. Aris Thorne stands between you and the console. "You don\'t understand," he pleads. "I can save her. I can save Elara." From here, you can also "focus" on another time period.',
            options: {
                'prehistoric jungle': 'dino.intro',
                'medieval marketplace': 'past.intro',
                'neon future': 'future.intro',
                'reason with him': () => {
                    const hasLocket = inventory.includes("Elara's Locket");
                    const hasAgent = inventory.includes("Stabilizing Agent");
                    const knowsName = journal.some(j => j.includes('Elara'));
                    return (hasLocket && hasAgent && knowsName) ? 'core.master_of_time_ending' : 'core.antagonist_wins_ending';
                },
                'stop him by force': 'core.end'
            },
            onEnter: () => {
                const hasLocket = inventory.includes("Elara's Locket");
                const hasAgent = inventory.includes("Stabilizing Agent");
                const knowsName = journal.some(j => j.includes('Elara'));

                if (hasLocket && hasAgent && knowsName) {
                    window.state.lastResponse = "Thorne looks at the locket in your hand, his eyes filling with tears.";
                }
            }
        },
        end: {
            text: 'You wrestle control of the sphere from Thorne. The timeline stabilizes, but at a cost. He is lost to the void. You return home, but the silence is heavy.',
            options: {
                'play again': 'core.start'
            }
        },
        master_of_time_ending: {
            text: 'You hand Thorne the locket. Using the Stabilizing Agent, you both work to mend the timeline. Elara is saved in a way that doesn\'t create a paradox. You have become the Master of Time.',
            options: {
                'play again': 'core.start'
            }
        },
        paradox_ending: {
            text: 'Reality shatters. Your actions have created an unresolvable paradox. The universe folds in on itself.',
            options: {
                'restart': 'core.start'
            }
        },
        antagonist_wins_ending: {
            text: 'Thorne pushes you aside. "I\'m sorry," he whispers as he activates the machine. Reality twists into a shape only he recognizes. You are erased.',
            options: {
                'restart': 'core.start'
            }
        }
    },
    dino: {
        intro: {
            text: 'Humidity clings to your skin. The jungle is alive with the sounds of giants. To the north, a "tall grass" field; to the east, a "murky swamp". The sphere awaits your "return".',
            options: {
                'tall grass': 'dino.tall_grass',
                'murky swamp': 'dino.swamp',
                'return': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is ten feet tall. Every step makes "noise". You must move carefully.',
            options: {
                'move forward': 'dino.tall_grass_move',
                'listen': 'dino.tall_grass_listen',
                'leave': 'dino.intro'
            }
        },
        tall_grass_move: {
            text: 'You creep forward.',
            onEnter: () => {
                window.state.noiseLevel++;
                if (window.state.noiseLevel >= 3) {
                    navigateToState('dino.tall_grass_fail');
                }
            },
            options: {
                'move forward': 'dino.tall_grass_move',
                'search area': 'dino.find_locket',
                'leave': 'dino.intro'
            }
        },
        tall_grass_listen: {
            text: 'You stop and listen. A low growl comes from the left. Moving "forward" seems safe for now.',
            options: {
                'move forward': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            }
        },
        find_locket: {
            text: 'Buried in the mud is a silver locket. It contains a picture of a girl and the name "Elara".',
            onEnter: () => {
                if (!inventory.includes("Elara's Locket")) {
                    inventory.push("Elara's Locket");
                    journal.push("Found a locket belonging to Elara.");
                }
            },
            options: {
                'leave': 'dino.intro'
            }
        },
        tall_grass_fail: {
            text: 'A raptor lunges from the grass. You are too noisy.',
            options: {
                'restart': 'core.start'
            }
        },
        swamp: {
            text: 'A massive skeleton lies half-submerged. In its eye socket glows a "Temporal Core (Dino)". Nearby, a weeping tree oozes a thick, amber-colored "prehistoric sap".',
            options: {
                'take core': 'dino.take_core',
                'collect sap': 'dino.take_sap',
                'leave': 'dino.intro'
            }
        },
        take_sap: {
            text: 'You collect the glowing sap. It feels warm.',
            onEnter: () => {
                if (!inventory.includes('Prehistoric Sap')) {
                    inventory.push('Prehistoric Sap');
                }
            },
            options: {
                'leave': 'dino.swamp'
            }
        },
        take_core: {
            text: 'You swing across the vines and grab the core. The swamp groans as you escape.',
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Dino)')) {
                    inventory.push('Temporal Core (Dino)');
                }
            },
            options: {
                'leave': 'dino.intro'
            }
        }
    },
    past: {
        intro: {
            text: 'A medieval marketplace. You hear talk of a "monastery" on the hill and an "alchemist" shop nearby.',
            options: {
                'monastery': 'past.monastery_blocked',
                'alchemist': 'past.alchemist_shop',
                'tavern': 'past.tavern',
                'return': 'core.sphere'
            }
        },
        tavern: {
            text: 'The tavern is rowdy. You can "eavesdrop" on some knights or "talk to innkeeper".',
            options: {
                'eavesdrop': 'past.eavesdrop',
                'talk to innkeeper': 'past.innkeeper',
                'leave': 'past.intro'
            }
        },
        eavesdrop: {
            text: 'You hear a knight mention that the monks use the "temporal constant" (1.61) as a code for their hidden study.',
            onEnter: () => {
                journal.push("Monastery code hint: 1.61 (161).");
            },
            options: {
                'leave': 'past.tavern'
            }
        },
        innkeeper: {
            text: '"Seeking the monastery? It\'s restricted, but if you have a good reason, I might tell you how to get in."',
            options: {
                'mention dr. thorne': 'past.monastery_unlocked',
                'leave': 'past.tavern'
            }
        },
        monastery_unlocked: {
            text: 'The innkeeper nods. "He was a strange one. Go, the path is clear."',
            onEnter: () => {
                memory.push('monastery_unlocked');
            },
            options: {
                'go to monastery': 'past.monastery'
            }
        },
        monastery_blocked: {
            text: 'The path to the monastery is guarded. You need a better reason to pass.',
            options: {
                'return': 'past.intro'
            },
            onEnter: () => {
                if (memory.includes('monastery_unlocked')) {
                    navigateToState('past.monastery');
                }
            }
        },
        monastery: {
            text: 'The monastery is quiet. A "locked chest" sits in the corner, and a "heavy door" stands at the back.',
            options: {
                'locked chest': 'past.chest',
                'heavy door': 'past.hidden_study_lock',
                'leave': 'past.intro'
            }
        },
        chest: {
            text: 'The chest has a riddle: "I have a spine, but no bones. I have pages, but no age."',
            puzzle: {
                answer: 'book',
                successResponse: 'The chest opens, revealing a Temporal Core (Past).',
                nextState: 'past.core_get'
            }
        },
        core_get: {
            text: 'You have the core. You should "look for clues" in the study.',
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Past)')) {
                    inventory.push('Temporal Core (Past)');
                }
            },
            options: {
                'look for clues': 'past.hidden_study_lock',
                'leave': 'past.monastery'
            }
        },
        hidden_study_lock: {
            text: 'The door requires a three-digit code.',
            puzzle: {
                answer: '161',
                successResponse: 'The door slides open.',
                nextState: 'past.hidden_chamber'
            }
        },
        hidden_chamber: {
            text: 'A hidden study. A journal mentions Thorne\'s daughter, "Elara", and his desperate plan.',
            onEnter: () => {
                journal.push("Thorne is trying to save his daughter, Elara.");
            },
            options: {
                'leave': 'past.monastery'
            }
        },
        alchemist_shop: {
            text: 'The alchemist offers to make a "Stabilizing Agent" if you bring him "prehistoric sap" and "temporal dust".',
            onEnter: () => {
                if (inventory.includes('Prehistoric Sap') && inventory.includes('temporal dust')) {
                    inventory = inventory.filter(i => i !== 'Prehistoric Sap' && i !== 'temporal dust');
                    inventory.push('Stabilizing Agent');
                    window.state.lastResponse = "The alchemist crafts the agent for you.";
                }
            },
            options: {
                'leave': 'past.intro'
            }
        }
    },
    future: {
        intro: {
            text: 'Neon lights blind you. Drones patrol the "cyber-market". The "AI Tower" looms in the distance.',
            options: {
                'cyber-market': 'future.market',
                'ai tower': 'future.tower',
                'return': 'core.sphere'
            }
        },
        market: {
            text: 'A vendor sells "temporal dust" for a "prehistoric locket".',
            options: {
                'trade locket': () => {
                    if (inventory.includes("Elara's Locket")) {
                        inventory.push('temporal dust');
                        return 'future.market_trade';
                    }
                    return 'future.market';
                },
                'leave': 'future.intro'
            }
        },
        market_trade: {
            text: 'You trade information about the locket for dust. (Don\'t worry, you kept the locket).',
            options: {
                'leave': 'future.intro'
            }
        },
        tower: {
            text: 'The AI requires security codes to access the core.',
            options: {
                'hack system': 'future.hack_1',
                'leave': 'future.intro'
            }
        },
        hack_1: {
            text: 'First prime number greater than 11?',
            puzzle: {
                answer: '13',
                successResponse: 'Correct. Next node.',
                nextState: 'future.hack_2'
            }
        },
        hack_2: {
            text: 'Next in sequence: 1, 1, 2, 3, 5...',
            puzzle: {
                answer: '8',
                successResponse: 'Correct. Final node.',
                nextState: 'future.hack_3'
            }
        },
        hack_3: {
            text: 'Final access code?',
            puzzle: {
                answer: '793',
                successResponse: 'Access granted. Core retrieved.',
                nextState: 'future.core_get'
            }
        },
        core_get: {
            text: 'You have the Temporal Core (Future).',
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Future)')) {
                    inventory.push('Temporal Core (Future)');
                }
            },
            options: {
                'leave': 'future.intro'
            }
        },
        antagonist_encounter: {
            text: 'Thorne captures you. Your suspicion was too high.',
            options: {
                'restart': 'core.start'
            }
        }
    }
};
