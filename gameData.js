const gameData = {
    core: {
        start: {
            text: 'You find yourself in a sterile, white room. A single pedestal stands in the center, upon which rests a pulsating, crystalline sphere. A voice echoes in your mind: "The Chronos Sphere is your key and your prison. To escape, you must navigate the currents of time." To begin, you must calibrate the pedestal. (Hint: The first four digits of Pi).',
            puzzle: {
                answer: '3141',
                successResponse: 'Calibration successful. The pedestal hums with power.',
                nextState: 'core.sphere'
            },
            options: {
                'inspect pedestal': () => {
                    lastResponse = "The pedestal features a numeric keypad and the engraving: 'Ratio of a circle\'s circumference to its diameter'.";
                    return 'core.start';
                }
            }
        },
        sphere: {
            text: 'The Chronos Sphere pulses with a rhythmic light. You can now use it to travel to different eras. Where will you go?',
            options: {
                'prehistoric era': 'dino.intro',
                'medieval era': 'past.intro',
                'future era': 'future.intro',
                'return to start': 'core.start'
            }
        },
        vortex: {
            text: 'You are suspended in a swirling tunnel of chronons. The transition between eras is unstable. You must synchronize your temporal signature to proceed.',
            options: {
                'sync': () => {
                    window.syncLevel += 25;
                    if (window.syncLevel >= 100) {
                        const dest = window.pendingDestination;
                        window.pendingDestination = null;
                        return dest;
                    }
                    lastResponse = `Synchronization at ${window.syncLevel}%...`;
                    return 'core.vortex';
                }
            }
        },
        paradox_ending: {
            text: 'The world around you shatters into a million crystalline fragments. Your meddling with time has created a paradox that has unraveled reality itself. You are lost in the void between moments.',
            options: { 'restart': 'core.start' }
        },
        antagonist_wins_ending: {
            text: 'You are trapped in a timeless void, a prison of the antagonist\'s making. You have failed. Dr. Thorne has reshaped the past to his design, and your existence is slowly fading into nothingness.',
            options: { 'restart': 'core.start' }
        },
        rift_1: {
            text: 'The timeline is fracturing! Prehistoric ferns bleed into neon skyscrapers. You must stabilize the rift using your items.',
            options: {
                'use prehistoric sap': () => {
                    if (hasItem("Prehistoric Sap")) return 'core.rift_2';
                    lastResponse = "You lack the organic stabilizer.";
                    return 'core.rift_1';
                }
            }
        },
        rift_2: {
            text: 'The rift deepens. Medieval cobblestones are floating in a digital void. You need a catalyst.',
            options: {
                'use temporal dust': () => {
                    if (hasItem("Temporal Dust")) return 'core.rift_3';
                    lastResponse = "You lack the medieval catalyst.";
                    return 'core.rift_2';
                }
            }
        },
        rift_3: {
            text: 'Final confrontation. Dr. Thorne stands before the Sphere, his daughter\'s locket in hand. "I just wanted to save her," he whispers. You can end this now.',
            options: {
                'reason with him': () => {
                    if (hasItem("Elara's Locket")) return 'core.true_ending';
                    return 'core.sacrifice_ending';
                },
                'force the closure': 'core.end'
            }
        },
        true_ending: {
            text: 'You show Dr. Thorne the locket. The recognition breaks his resolve. Together, you use the cores to stabilize the timeline, creating a world where Elara lives and time is preserved. You have achieved the True Ending.',
            options: { 'play again': 'core.start' }
        },
        sacrifice_ending: {
            text: 'You help Dr. Thorne save Elara, but the cost is your own presence in the timeline. You fade away as they are reunited. You have achieved the Sacrifice Ending.',
            options: { 'play again': 'core.start' }
        },
        end: {
            text: 'You force the Sphere to close, shattering the antagonist\'s dreams and sealing the rifts. You are back in your own time, but the weight of your choices remains. You have achieved the Standard Ending.',
            options: { 'play again': 'core.start' }
        }
    },
    dino: {
        intro: {
            text: 'The air is thick with humidity and the smell of ozone. You stand in a lush, prehistoric jungle. Towering ferns and strange, colossal flowers surround you. A deep, guttural roar echoes through the trees.',
            options: {
                'enter tall grass': 'dino.tall_grass',
                'investigate swamp': 'dino.swamp',
                'medieval era': 'past.intro',
                'future era': 'future.intro',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'You enter a field of towering, prehistoric grass. It restricts your vision, and you can hear rustling all around you. You need to be silent. (Use LISTEN to detect predators).',
            options: {
                'move forward': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            }
        },
        tall_grass_move: {
            text: 'You move carefully through the grass.',
            onEnter: () => {
                window.noiseLevel++;
                if (window.noiseLevel > 3) {
                    navigateToState('dino.tall_grass_fail');
                } else if (Math.random() > 0.7) {
                    navigateToState('dino.find_locket');
                }
            },
            options: {
                'move forward': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            }
        },
        find_locket: {
            text: 'You find a small, tarnished silver locket half-buried in the soil. Inside is a holographic photo of a young girl. The back is engraved: "Elara".',
            options: {
                'take locket': () => {
                    takeItem("Elara's Locket");
                    journal.push("Found a locket belonging to 'Elara' in the prehistoric era. This shouldn't be here.");
                    return 'dino.intro';
                },
                'leave': 'dino.intro'
            }
        },
        tall_grass_fail: {
            text: 'Your noise has attracted a predator. A Utahraptor leaps from the grass before you can react.',
            options: { 'restart': 'core.start' }
        },
        swamp: {
            text: 'A murky swamp filled with glowing fungi. In the center, a skeletal remains of a massive creature hold a pulsating light in its eye socket. You also see a strange tree oozing sap.',
            options: {
                'take crystal': () => {
                    takeItem("Pulsating Crystal");
                    takeItem("Temporal Core (Dino)");
                    return 'dino.intro';
                },
                'collect sap': () => {
                    takeItem("Prehistoric Sap");
                    return 'dino.intro';
                },
                'leave': 'dino.intro'
            }
        }
    },
    past: {
        intro: {
            text: 'A bustling medieval marketplace. Merchants hawk their wares, and the smell of woodsmoke fills the air.',
            options: {
                'blacksmith': 'past.blacksmith',
                'monastery': () => {
                    const clues = journal.filter(j => j.toLowerCase().includes('thorne') || j.toLowerCase().includes('elara')).length;
                    if (clues >= 1) return 'past.monastery';
                    lastResponse = "The monastery is locked to outsiders. You need a reason to visit.";
                    return 'past.intro';
                },
                'tavern': 'past.tavern',
                'prehistoric era': 'dino.intro',
                'future era': 'future.intro',
                'return to sphere': 'core.sphere'
            }
        },
        blacksmith: {
            text: 'The blacksmith is hammering away at a strange, glowing piece of metal. "I need help with my bellows," he grunts.',
            options: {
                'help him': () => {
                    takeItem("Ancient CPU");
                    takeItem("Temporal Dust");
                    return 'past.intro';
                },
                'leave': 'past.intro'
            }
        },
        tavern: {
            text: 'The tavern is noisy. A singer performs in the corner.',
            options: {
                'talk to singer': () => {
                    lastResponse = "She sings of a 'Dr. Thorne' who lost his daughter Elara to a 'rift in the sky'.";
                    if (!journal.includes("Dr. Aris Thorne lost his daughter Elara.")) {
                        journal.push("Dr. Aris Thorne lost his daughter Elara.");
                    }
                    return 'past.tavern';
                },
                'leave': 'past.intro'
            }
        },
        monastery: {
            text: 'A quiet monastery. The monks keep records of the "Time-Lost".',
            options: {
                'search library': () => {
                    takeItem("Temporal Core (Past)");
                    return 'past.intro';
                },
                'leave': 'past.intro'
            }
        }
    },
    future: {
        intro: {
            text: 'A neon-drenched city of the future. Hovering vehicles zip between skyscrapers.',
            options: {
                'cyber market': 'future.market',
                'ai tower': 'future.ai_tower',
                'prehistoric era': 'dino.intro',
                'medieval era': 'past.intro',
                'return to sphere': 'core.sphere'
            }
        },
        market: {
            text: 'A high-tech market. You see a "Data Spike" for sale.',
            options: {
                'buy data spike': () => {
                    takeItem("Data Spike");
                    return 'future.intro';
                },
                'leave': 'future.intro'
            }
        },
        ai_tower: {
            text: 'The headquarters of the city\'s sentient AI. It demands a logic sequence to enter.',
            options: {
                'enter logic sequence': 'future.ai_puzzle_1',
                'leave': 'future.intro'
            }
        },
        ai_puzzle_1: {
            text: 'Complete the sequence: 4, 9, 16, 25, ...',
            puzzle: {
                answer: '36',
                successResponse: 'Sequence accepted. Moving to level 2.',
                nextState: 'future.ai_puzzle_2'
            }
        },
        ai_puzzle_2: {
            text: 'Complete the sequence: 2, 3, 5, 7, 11, ...',
            puzzle: {
                answer: '13',
                successResponse: 'Moving to level 3.',
                nextState: 'future.ai_puzzle_3'
            }
        },
        ai_puzzle_3: {
            text: 'Complete the logic: If ALL chronons are particles, and SOME particles are stable, are ALL chronons stable? (yes/no)',
            puzzle: {
                answer: 'no',
                successResponse: 'Logic confirmed.',
                nextState: 'future.ai_core'
            }
        },
        ai_core: {
            text: 'The AI core hums with data. The final core is here.',
            onEnter: () => {
                takeItem("Temporal Core (Future)");
            },
            options: {
                'leave': 'future.intro'
            }
        }
    }
};
