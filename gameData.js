const gameData = {
    core: {
        start: {
            text: 'You awaken in a chamber of shimmering glass. In the center, a pedestal holds the Chronos Sphere, its crystalline surface pulsing with an erratic light. A holographic log flickers to life: "Project Chronos. Lead Scientist: Dr. Aris Thorne. Status: Terminal Paradox Imminent." You must stabilize the timeline before it unravels completely.',
            options: {
                'inspect pedestal': 'core.initialization',
                'look around': 'core.room'
            }
        },
        initialization: {
            text: 'The pedestal requires a calibration sequence. The screen displays: "THE CONSTANT OF CREATION (FIRST 4 DIGITS OF PI)".',
            puzzle: {
                answer: '3141',
                successResponse: 'CALIBRATION COMPLETE. TEMPORAL VORTEX STABILIZED.',
                nextState: 'core.sphere'
            }
        },
        room: {
            text: 'The walls are etched with complex temporal diagrams. One note stands out: "The cores must be unified in their eras of origin to prevent total collapse." Dr. Thorne\'s signature is everywhere.',
            options: { 'inspect pedestal': 'core.initialization' }
        },
        sphere: {
            text: 'The Chronos Sphere hums, awaiting your destination. Which era will you target? (DINO / PAST / FUTURE). If you possess all three Temporal Cores and understand the motive of Aris Thorne, you may "ACTIVATE CORES" to begin the final stabilization.',
            options: {
                'dino': 'dino.intro',
                'past': 'past.intro',
                'future': 'future.intro'
            }
        },
        vortex: {
            text: 'You are suspended in the space between moments. The timeline is fragmented. You must "SYNC" your frequency to arrive safely.',
            options: {
                'sync': () => {
                    syncLevel += 25;
                    if (syncLevel >= 100) {
                        syncLevel = 0;
                        return window.pendingDestination || 'core.start';
                    }
                    return 'core.vortex';
                }
            }
        },
        // Endings
        paradox_ending: {
            text: 'The timeline shatters. You become a ghost in a non-existent universe. REALITY DELETED.',
            options: { 'reboot': 'core.start' }
        },
        antagonist_wins_ending: {
            text: 'Dr. Thorne\'s vision prevails. He saves Elara, but the cost is your existence. You fade into a forgotten memory.',
            options: { 'reboot': 'core.start' }
        },
        master_ending: {
            text: 'With the cores united and Thorne\'s motive understood, you bridge the gap. Elara is saved, and the timeline remains intact. You have mastered time itself.',
            options: { 'play again': 'core.start' }
        },
        // Rift Sequence
        rift_1: {
            text: 'The sky turns violet. Prehistoric ferns sprout from the lab floor while holographic neon signs flicker among them. The timeline is bleeding.',
            options: { 'stabilize': 'core.rift_2' }
        },
        rift_2: {
            text: 'Medieval knights battle robotic drones in a prehistoric swamp. The chaos is absolute. You need to push through to the core.',
            options: { 'move forward': 'core.rift_3' }
        },
        rift_3: {
            text: 'You stand at the center of the rift. Dr. Thorne is there, clutching a locket, weeping. "I just wanted her back," he whispers.',
            options: {
                'give locket': () => {
                    if (hasItem("Elara's Locket")) return 'core.master_ending';
                    return 'core.antagonist_wins_ending';
                },
                'force reset': 'core.paradox_ending'
            }
        }
    },

    dino: {
        intro: {
            text: 'The air is thick with the scent of wet earth and primitive life. Towering ferns block the sun. To your left, a field of tall grass rustles ominously. To your right, a murky swamp bubbles.',
            options: {
                'tall grass': 'dino.tall_grass',
                'swamp': 'dino.swamp',
                'return to sphere': () => {
                    window.pendingDestination = 'core.sphere';
                    return 'core.vortex';
                }
            }
        },
        tall_grass: {
            text: 'The grass is ten feet high. Every step makes a sound. You must move silently. You can "LISTEN" to gauge your surroundings.',
            onEnter: () => {
                if (!gameState.startsWith('dino.tall_grass')) noiseLevel = 0;
            },
            options: {
                'move forward': 'dino.tall_grass_move'
            }
        },
        tall_grass_move: {
            text: 'You creep forward. The rustling continues. You can "LISTEN" to gauge your surroundings.',
            onEnter: () => {
                noiseLevel++;
                if (noiseLevel > 3) navigateToState('dino.tall_grass_fail');
            },
            options: {
                'move left': 'dino.tall_grass_move',
                'move right': 'dino.tall_grass_success'
            }
        },
        tall_grass_success: {
            text: 'You emerge into a clearing. Half-buried in the dirt is a silver locket. It looks impossibly modern.',
            options: {
                'take locket': () => {
                    inventory.push("Elara's Locket");
                    journal.push("Found a locket with the name 'Elara' in the prehistoric era.");
                    return 'dino.intro';
                },
                'leave': 'dino.intro'
            }
        },
        tall_grass_fail: {
            text: 'A pack of raptors bursts from the grass. Your journey ends here.',
            options: { 'try again': 'core.start' }
        },
        swamp: {
            text: 'The swamp is illuminated by glowing fungi. In the center, a massive skeleton holds a Pulsating Crystal in its ribs.',
            options: {
                'take crystal': () => {
                    inventory.push('Pulsating Crystal');
                    return 'dino.swamp_core';
                },
                'collect sap': () => {
                    inventory.push('Prehistoric Sap');
                    return 'dino.swamp';
                },
                'leave': 'dino.intro'
            }
        },
        swamp_core: {
            text: 'As you take the crystal, the earth trembles. A hidden vault opens, revealing the Temporal Core (Dino).',
            onEnter: () => {
                inventory.push('Temporal Core (Dino)');
            },
            options: { 'leave': 'dino.intro' }
        }
    },

    past: {
        intro: {
            text: 'A medieval marketplace. The smell of woodsmoke and roasting meat is everywhere. A Blacksmith hammers at a glowing forge. An Alchemist watches you from a dark stall. In the distance, a Monastery sits atop a steep hill, its bells tolling.',
            options: {
                'talk to blacksmith': 'past.blacksmith',
                'talk to alchemist': 'past.alchemist',
                'monastery': () => {
                    if (journal.some(j => j.toLowerCase().includes('rumor') || j.toLowerCase().includes('password') || j.toLowerCase().includes('clue'))) {
                        return 'past.monastery';
                    }
                    return 'past.monastery_locked';
                },
                'return to sphere': () => {
                    window.pendingDestination = 'core.sphere';
                    return 'core.vortex';
                }
            }
        },
        monastery_locked: {
            text: 'The heavy oak doors of the monastery are barred. A small slit opens: "The brothers only admit those who bring word of the Great Constant." You lack the necessary knowledge.',
            options: { 'leave': 'past.intro' }
        },
        monastery: {
            text: 'The air inside is cool and smells of incense. An old monk looks up from a manuscript. "You seek the heart of the library? Tell me the golden ratio of our order."',
            puzzle: {
                answer: '1.618',
                successResponse: 'The monk nods and pulls a lever. "The past is a mirror of the future."',
                onSuccess: () => {
                    inventory.push('Temporal Core (Past)');
                    journal.push("Recovered the Past Core from the Monastery.");
                },
                nextState: 'past.intro'
            }
        },
        blacksmith: {
            text: '"Looking for something rare?" the smith grunts. "I found this chunk of sky-metal, but it\'ll cost you. Have you any reputation in this town?"',
            options: {
                'trade': () => {
                    if (reputation >= 10) {
                        inventory.push('Ancient CPU');
                        return 'past.blacksmith_success';
                    }
                    return 'past.blacksmith_fail';
                },
                'compliment work': () => {
                    reputation += 15;
                    return 'past.blacksmith';
                },
                'leave': 'past.intro'
            }
        },
        blacksmith_success: {
            text: 'The smith hands you the "sky-metal". It\'s a perfectly preserved Ancient CPU.',
            options: { 'leave': 'past.intro' }
        },
        blacksmith_fail: {
            text: '"I don\'t know you, stranger. Come back when you\'ve made a name for yourself."',
            options: { 'leave': 'past.intro' }
        },
        alchemist: {
            text: 'The alchemist whispers: "I see the dust of time on your boots. Bring me the sky-metal, and I shall give you the essence of the past."',
            options: {
                'give cpu': () => {
                    if (hasItem('Ancient CPU')) {
                        removeItem('Ancient CPU');
                        inventory.push('Temporal Dust');
                        inventory.push('Temporal Dust'); // Two pouches
                        return 'past.alchemist_success';
                    }
                    return 'past.alchemist_fail';
                },
                'leave': 'past.intro'
            }
        },
        alchemist_success: {
            text: 'The alchemist trades you two pouches of Temporal Dust. "Use them to mend what is broken. By the way, the monks speak of a constant—1.618—as the key to their wisdom."',
            onEnter: () => {
                journal.push("Alchemist's Clue: The number 1.618 is the golden ratio of the order.");
            },
            options: { 'leave': 'past.intro' }
        },
        alchemist_fail: {
            text: '"You have nothing I desire, traveler. But I hear rumors of a CPU from the stars..."',
            onEnter: () => {
                journal.push("Rumor: The Alchemist wants a CPU from the stars.");
            },
            options: { 'leave': 'past.intro' }
        }
    },

    future: {
        intro: {
            text: 'Neon rain slicks the chrome streets. Drones patrol the skies. You stand before a massive AI Tower.',
            options: {
                'cyber market': 'future.market',
                'approach tower': 'future.ai_tower',
                'return to sphere': () => {
                    window.pendingDestination = 'core.sphere';
                    return 'core.vortex';
                }
            }
        },
        market: {
            text: 'A shady dealer offers a "Data Spike". "Essential for hacking the tower," he grins.',
            options: {
                'buy spike': () => {
                    inventory.push('Data Spike');
                    return 'future.market_success';
                },
                'leave': 'future.intro'
            }
        },
        market_success: {
            text: 'You now possess a Data Spike.',
            options: { 'leave': 'future.intro' }
        },
        ai_tower: {
            text: 'The tower gate is locked by a logic puzzle. "COMPLETE THE SEQUENCE: 4, 9, 16, 25..." (Note: The next value in the square sequence).',
            puzzle: {
                answer: '36',
                successResponse: 'ACCESS GRANTED. SECOND LEVEL INITIATED.',
                onSuccess: () => {
                    journal.push("Hacked the first level of the AI Tower.");
                },
                nextState: 'future.ai_level_2'
            }
        },
        ai_level_2: {
            text: '"CONTINUE THE SEQUENCE: 36, 49..."',
            puzzle: {
                answer: '64',
                successResponse: 'CORE ACCESS GRANTED.',
                onSuccess: () => {
                    inventory.push('Temporal Core (Future)');
                    journal.push("Obtained the Future Core. Dr. Aris Thorne's motive: He is trying to save his daughter, Elara.");
                },
                nextState: 'future.intro'
            }
        }
    }
};