const gameData = {
    core: {
        start: {
            text: 'You find yourself in a sterile, white room. A single pedestal stands in the center, upon which rests a pulsating, crystalline sphere. A voice echoes in your mind: "The Chronos Sphere is your key and your prison. To escape, you must navigate the currents of time. But first, you must calibrate the synchronization. Enter the first four digits of the Temporal Constant (Pi) to initialize."',
            puzzle: {
                answer: '3141',
                successResponse: 'Calibration successful. The sphere hums with power.',
                nextState: 'core.sphere'
            }
        },
        sphere: {
            text: 'The Chronos Sphere pulsates with a rhythmic, blue light. You feel its pull. Where will you go? (Dino / Past / Future). You also feel a strange focus on all three eras.',
            options: {
                'Dino': 'dino.intro',
                'Past': 'past.intro',
                'Future': 'future.intro'
            }
        },
        vortex: {
            text: 'You are suspended in a swirling tunnel of chronons. The transition between eras is unstable! You must synchronize your temporal signature to emerge safely. (Enter "SYNC" to stabilize)',
            options: {
                'SYNC': 'sync'
            }
        },
        rift_1: {
            text: 'The timeline bleeds. You are standing in the prehistoric jungle, but flickering holographic billboards from the future cast neon light on the ferns. A drone from the future scans a passing Stegosaurus.',
            options: { 'Move Forward': 'core.rift_2' }
        },
        rift_2: {
            text: 'The scene shifts. You are in the medieval market, but a Tyrannosaurus Rex wanders through the stalls, knocking over a blacksmith\'s anvil while a confused knight clutches a futuristic data spike.',
            options: { 'Move Forward': 'core.rift_3' }
        },
        rift_3: {
            text: 'The future city is being reclaimed by the jungle. Vines wrap around skyscrapers, and the artificial sky is filled with volcanic smoke. Dr. Thorne stands by the sphere, his hand hovering over the controls.',
            options: { 'Confront Thorne': 'core.confrontation' }
        },
        confrontation: {
            text: 'Dr. Aris Thorne looks at you, his eyes filled with exhaustion and grief. "I have worked my whole life for this moment. I will save Elara, even if the world must burn in paradox. Why do you persist in stopping me?"',
            onEnter: () => {
                const knowsMotive = journal.some(j => j.toLowerCase().includes('daughter')) || memory.includes('antagonist motive');
                const hasLocket = inventory.includes("Elara's Locket");

                if (knowsMotive && hasLocket) {
                    gameData.core.confrontation.options = {
                        'Reason with him': 'core.redemption_ending',
                        'Fight him': 'core.antagonist_wins_ending'
                    };
                } else {
                    gameData.core.confrontation.options = {
                        'Try to stop him': 'core.antagonist_wins_ending'
                    };
                }
            },
            options: {} // Populated dynamically in onEnter
        },
        redemption_ending: {
            text: 'You show him the silver locket. Thorne\'s hands tremble. "Elara... you found it." You speak of his daughter, of the stability the world needs, and of a way to save her without shattering time. Thorne breaks down, realizing the cost of his obsession. Together, you use the cores to stabilize the timeline. In the corrected reality, the accident never happens. Elara lives, and Thorne remains a brilliant, happy father. You have become a Master of Time.',
            options: { 'Play Again': 'core.start' }
        },
        paradox_ending: {
            text: 'The world shatters into crystalline fragments. Your meddling has created a paradox that unraveled reality. You are lost in the void.',
            options: { 'Start Over': 'core.start' }
        },
        antagonist_wins_ending: {
            text: 'Thorne pushes you aside. "You don\'t understand!" He activates the rift. The timeline collapses into a single, chaotic point. You are trapped in a timeless void while Thorne rewrites reality in his image.',
            options: { 'Start Over': 'core.start' }
        }
    },
    dino: {
        intro: {
            text: 'The air is thick and humid. Towering ferns and colossal flowers surround you. In the distance, a volcano spews smoke. You see a path into the jungle, a murky swamp, and a field of tall grass.',
            options: {
                'Swamp': 'dino.swamp',
                'Tall Grass': 'dino.tall_grass',
                'Return to Sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'You enter a field of towering prehistoric grass. Something is stalking you. You need to move quietly. (Forward / Left / Right)',
            options: {
                'Forward': () => {
                    window.state.noiseLevel++;
                    return window.state.noiseLevel > 3 ? 'dino.tall_grass_fail' : 'dino.tall_grass_move';
                },
                'Left': () => {
                    window.state.noiseLevel++;
                    return window.state.noiseLevel > 3 ? 'dino.tall_grass_fail' : 'dino.tall_grass_move';
                },
                'Right': () => {
                    window.state.noiseLevel++;
                    return window.state.noiseLevel > 3 ? 'dino.tall_grass_fail' : 'dino.find_locket';
                }
            }
        },
        tall_grass_move: {
            text: 'You creep through the grass. The rustling is closer.',
            options: {
                'Forward': () => {
                    window.state.noiseLevel++;
                    return window.state.noiseLevel > 3 ? 'dino.tall_grass_fail' : 'dino.tall_grass_move';
                },
                'Left': () => {
                    window.state.noiseLevel++;
                    return window.state.noiseLevel > 3 ? 'dino.tall_grass_fail' : 'dino.find_locket';
                },
                'Right': () => {
                    window.state.noiseLevel++;
                    return window.state.noiseLevel > 3 ? 'dino.tall_grass_fail' : 'dino.tall_grass_move';
                }
            }
        },
        tall_grass_fail: {
            text: 'A Utahraptor leaps from the grass! You made too much noise.',
            options: { 'Start Over': 'core.start' }
        },
        find_locket: {
            text: 'You emerge into a small clearing. Half-buried in the soil is a silver locket. It seems out of place here. It has a name: "Elara".',
            options: { 'Take Locket': 'dino.locket_acquired', 'Leave': 'dino.intro' }
        },
        locket_acquired: {
            text: 'You take the locket. It feels heavy with history.',
            onEnter: () => {
                if (!inventory.includes("Elara's Locket")) inventory.push("Elara's Locket");
                if (!journal.includes('Found a locket with the name "Elara".')) journal.push('Found a locket with the name "Elara".');
            },
            options: { 'Back to Jungle': 'dino.intro' }
        },
        swamp: {
            text: 'A murky swamp with glowing fungi. A massive skeleton rests in the mud. You also see a tree oozing thick sap.',
            options: {
                'Examine Skeleton': 'dino.skeleton',
                'Collect Sap': 'dino.collect_sap',
                'Leave': 'dino.intro'
            }
        },
        skeleton: {
            text: 'In the eye socket of the skeleton, a temporal core pulses.',
            options: { 'Take Core': 'dino.core_acquired', 'Leave': 'dino.swamp' }
        },
        core_acquired: {
            text: 'You have obtained the Temporal Core (Dino).',
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Dino)')) inventory.push('Temporal Core (Dino)');
            },
            options: { 'Back to Swamp': 'dino.swamp' }
        },
        collect_sap: {
            text: 'You collect the thick Prehistoric Sap.',
            onEnter: () => {
                if (!inventory.includes('Prehistoric Sap')) inventory.push('Prehistoric Sap');
            },
            options: { 'Back to Swamp': 'dino.swamp' }
        }
    },
    past: {
        intro: {
            text: 'A bustling medieval marketplace. You see a tavern, an alchemist shop, and a path leading to a monastery.',
            options: {
                'Tavern': 'past.tavern',
                'Alchemist': 'past.alchemist_shop',
                'Monastery': () => memory.includes('monastery_unlocked') ? 'past.monastery' : 'past.monastery_blocked',
                'Return to Sphere': 'core.sphere'
            }
        },
        monastery_blocked: {
            text: 'The path to the monastery is guarded. "No strangers allowed today," the guard says. Perhaps someone in the tavern knows how to get in.',
            options: { 'Back': 'past.intro' }
        },
        tavern: {
            text: 'The tavern is noisy. You can talk to the innkeeper or eavesdrop on some knights.',
            options: {
                'Talk to Innkeeper': 'past.innkeeper',
                'Eavesdrop': 'past.eavesdrop',
                'Leave': 'past.intro'
            }
        },
        innkeeper: {
            text: '"Seeking the monastery? Just tell the guard you\'re a pilgrim of the Constant," the innkeeper whispers.',
            onEnter: () => {
                if (!memory.includes('monastery_unlocked')) memory.push('monastery_unlocked');
            },
            options: { 'Back': 'past.tavern' }
        },
        eavesdrop: {
            text: 'You hear knights talking about the alchemist. "He only shows the good stuff if you mention the Golden Word: AURUM."',
            onEnter: () => {
                if (!memory.includes('alchemist_password')) memory.push('alchemist_password');
            },
            options: { 'Back': 'past.tavern' }
        },
        alchemist_shop: {
            text: 'The alchemist eyes you. "Looking for something special?"',
            options: {
                'Ask about Sphere': 'past.alchemist_info',
                'Say "AURUM"': () => memory.includes('alchemist_password') ? 'past.alchemist_secret' : 'past.alchemist_fail',
                'Leave': 'past.intro'
            }
        },
        alchemist_secret: {
            text: '"Ah, a connoisseur! Here is a Stabilizing Agent I prepared using ancient techniques."',
            onEnter: () => {
                if (!inventory.includes('Stabilizing Agent')) inventory.push('Stabilizing Agent');
            },
            options: { 'Leave': 'past.intro' }
        },
        alchemist_fail: {
            text: '"I don\'t know what you\'re talking about."',
            options: { 'Back': 'past.alchemist_shop' }
        },
        monastery: {
            text: 'The monastery is quiet. A heavy stone door in the back is sealed with a numerical lock. A monk mentions the "Temporal Constant".',
            options: {
                'Examine Door': 'past.monastery_door',
                'Leave': 'past.intro'
            }
        },
        monastery_door: {
            text: 'The lock requires 3 digits. The "Temporal Constant" (Golden Ratio) starts with 1.618...',
            puzzle: {
                answer: '161',
                successResponse: 'The door slides open.',
                nextState: 'past.hidden_chamber'
            }
        },
        hidden_chamber: {
            text: 'Inside Thorne\'s hidden study, you find the Temporal Core (Past) and a journal entry about his daughter, Elara.',
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Past)')) inventory.push('Temporal Core (Past)');
                if (!journal.includes('Thorne lost his daughter, Elara, in a temporal accident.')) journal.push('Thorne lost his daughter, Elara, in a temporal accident.');
            },
            options: { 'Leave': 'past.intro' }
        }
    },
    future: {
        intro: {
            text: 'A city of chrome and neon. You see a cyber-market and a massive monolithic AI Tower.',
            options: {
                'Market': 'future.market',
                'AI Tower': 'future.ai_tower',
                'Return to Sphere': 'core.sphere'
            }
        },
        market: {
            text: 'A shady dealer offers a "Data Spike" for hacking.',
            options: {
                'Take Data Spike': 'future.spike_acquired',
                'Leave': 'future.intro'
            }
        },
        spike_acquired: {
            text: 'You have the Data Spike.',
            onEnter: () => {
                if (!inventory.includes('Data Spike')) inventory.push('Data Spike');
            },
            options: { 'Back': 'future.intro' }
        },
        ai_tower: {
            text: 'The tower is heavily guarded by AI subroutines.',
            options: {
                'Use Data Spike': () => inventory.includes('Data Spike') ? 'future.hack_1' : 'future.ai_fail',
                'Leave': 'future.intro'
            }
        },
        hack_1: {
            text: 'Hacking Level 1: "Smallest prime greater than 11."',
            puzzle: {
                answer: '13',
                successResponse: 'Layer 1 bypassed.',
                nextState: 'future.hack_2'
            }
        },
        hack_2: {
            text: 'Hacking Level 2: "Next in sequence: 1, 1, 2, 3, 5..."',
            puzzle: {
                answer: '8',
                successResponse: 'Layer 2 bypassed.',
                nextState: 'future.hack_3'
            }
        },
        hack_3: {
            text: 'Hacking Level 3: "The square of 6."',
            puzzle: {
                answer: '36',
                successResponse: 'Layer 3 bypassed.',
                nextState: 'future.hack_final'
            }
        },
        hack_final: {
            text: 'The final firewall! Enter the override code found in Thorne\'s research notes (793).',
            puzzle: {
                answer: '793',
                successResponse: 'Access Granted.',
                nextState: 'future.ai_core'
            }
        },
        ai_core: {
            text: 'In the AI core, you find the Temporal Core (Future) and a recording: "Elara, if you ever find this, know that I tried to bring you back."',
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Future)')) inventory.push('Temporal Core (Future)');
                if (!journal.includes('Thorne\'s motive: saving his daughter Elara.')) journal.push('Thorne\'s motive: saving his daughter Elara.');
            },
            options: { 'Leave Tower': 'future.intro' }
        },
        ai_fail: {
            text: 'You don\'t have the tools to bypass the security.',
            options: { 'Back': 'future.intro' }
        }
    }
};
