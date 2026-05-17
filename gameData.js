const gameData = {
    core: {
        start: {
            text: 'The Chronos Sphere sits before you, pulsating with an ethereal light. To fully initialize its systems and begin your journey, you must calibrate the temporal harmonic frequency. Enter the four-digit calibration code found in the project logs (the first four digits of Pi).',
            puzzle: {
                answer: '3141',
                successResponse: 'Harmonic frequency stabilized. Temporal stream initialized.',
                nextState: 'core.sphere'
            },
            options: {
                'Help': 'core.start_help'
            }
        },
        start_help: {
            text: 'The calibration code is essential. It relates to the fundamental constant of circular geometry.',
            options: { 'Back': 'core.start' }
        },
        sphere: {
            text: 'The Chronos Sphere is now fully operational. You can feel the currents of time flowing through it. Where do you wish to focus your temporal energy?',
            options: {
                'Prehistoric Era': 'dino.intro',
                'Medieval Era': 'past.intro',
                'Future Era': 'future.intro'
            }
        },
        vortex: {
            text: 'You are suspended in the Temporal Vortex, a chaotic space between eras. To reach your destination safely, you must synchronize your resonance with the target timeline. Type "SYNC" repeatedly to stabilize.',
            options: {
                'Attempt synchronization': () => {
                    window.state.syncLevel = Math.min(100, window.state.syncLevel + 20);
                    window.state.lastResponse = `Synchronization: ${window.state.syncLevel}%`;
                    if (window.state.syncLevel >= 100) {
                        const dest = window.state.pendingDestination || 'core.sphere';
                        window.state.pendingDestination = null;
                        return dest;
                    }
                    return 'core.vortex';
                }
            }
        },
        paradox_ending: {
            text: 'The paradox score has reached critical mass. Reality shatters like glass around you. You are lost in the void between moments, an echo in a non-existent timeline.',
            options: { 'Restart': 'core.start' }
        },
        master_of_time_ending: {
            text: 'With Elara\'s locket in hand and the Stabilizing Agent neutralizing the temporal strain, you confront Dr. Thorne. Seeing the locket, his resolve crumbles. You convince him that there is a better way to save his daughter without destroying reality. Together, you use the Chronos Sphere to create a stable temporal loop where Elara is saved and the timeline remains intact. You have become a Master of Time.',
            options: { 'Restart': 'core.start' }
        },
        confrontation: {
            text: 'You stand before Dr. Aris Thorne in the heart of the temporal rift. He holds the Master Key, his eyes wild with desperation. "I can save her!" he screams. "I just need one more jump!"',
            options: {
                'Reason with him': () => {
                    const hasLocket = inventory.includes("Elara's Locket");
                    const knowsMotive = journal.some(j => j.includes('daughter') || j.includes('Elara'));
                    if (hasLocket && knowsMotive) return 'core.master_of_time_ending';
                    return 'core.confrontation_fail';
                },
                'Use Cored Power': () => {
                    const hasAllCores = inventory.includes('Temporal Core (Dino)') &&
                                       inventory.includes('Temporal Core (Past)') &&
                                       inventory.includes('Temporal Core (Future)');
                    if (hasAllCores) return 'core.true_ending';
                    return 'core.confrontation_fail';
                }
            }
        },
        confrontation_fail: {
            text: 'Thorne ignores your pleas. The rift expands, consuming everything.',
            options: { 'Restart': 'core.start' }
        },
        true_ending: {
            text: 'Using the combined power of the three Temporal Cores, you stabilize the rift and force Thorne back to his original time. You escape the collapse just in time, returning to the white room as the Sphere goes dark. You are free.',
            options: { 'Restart': 'core.start' }
        }
    },
    dino: {
        intro: {
            text: 'Humidity clings to your skin. Towering ferns and the distant roar of a predator define this era. You see a path into the jungle, a murky swamp, and a field of tall grass.',
            options: {
                'Jungle Path': 'dino.jungle_path',
                'Swamp': 'dino.swamp',
                'Enter Tall Grass': 'dino.tall_grass',
                'Return to Sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is twice your height. Every step is a gamble. You must move quietly.',
            options: {
                'Forward': 'dino.tall_grass_move',
                'Listen': () => {
                    window.state.lastResponse = "You hear rustling to your right.";
                    return 'dino.tall_grass';
                },
                'Back': 'dino.intro'
            }
        },
        tall_grass_move: {
            text: 'You push through the stalks.',
            onEnter: () => {
                window.state.noiseLevel++;
                if (window.state.noiseLevel > 3) {
                    navigateToState('dino.tall_grass_fail');
                }
            },
            options: {
                'Left': 'dino.find_locket',
                'Right': 'dino.tall_grass_move',
                'Forward': 'dino.predator_nearby'
            }
        },
        predator_nearby: {
            text: 'A Utahraptor is stalking nearby! One more loud move and you\'re finished.',
            options: {
                'Freeze': 'dino.tall_grass',
                'Run': 'dino.tall_grass_fail'
            }
        },
        tall_grass_fail: {
            text: 'The predator finds you. Your journey ends here in the prehistoric mud.',
            options: { 'Restart': 'core.start' }
        },
        find_locket: {
            text: 'In a small clearing, you find a silver locket. It contains a holographic photo of a young girl. The name "Elara" is etched on the back.',
            onEnter: () => {
                if (!inventory.includes("Elara's Locket")) inventory.push("Elara's Locket");
                if (!journal.includes("Found Elara's locket in the prehistoric era.")) journal.push("Found Elara's locket in the prehistoric era.");
            },
            options: { 'Back to Path': 'dino.intro' }
        },
        swamp: {
            text: 'The swamp is treacherous. You see a glowing object lodged in a giant skeleton across a pool of murky water. A weeping tree nearby oozes thick sap.',
            options: {
                'Collect Sap': 'dino.collect_sap',
                'Swing across': 'dino.swing_success',
                'Back': 'dino.intro'
            }
        },
        collect_sap: {
            text: 'You collect the Prehistoric Sap.',
            onEnter: () => { if (!inventory.includes('Prehistoric Sap')) inventory.push('Prehistoric Sap'); },
            options: { 'Back': 'dino.swamp' }
        },
        swing_success: {
            text: 'You swing across and grab the glowing object.',
            onEnter: () => { if (!inventory.includes('Temporal Core (Dino)')) inventory.push('Temporal Core (Dino)'); },
            options: { 'Back': 'dino.intro' }
        },
        jungle_path: {
            text: 'The path leads to a blocked cave. You need something to clear the debris.',
            options: {
                'Use Explosive': () => {
                    if (inventory.includes('Explosive')) {
                        inventory = inventory.filter(i => i !== 'Explosive');
                        return 'dino.cave_cleared';
                    }
                    return 'dino.jungle_path_blocked';
                },
                'Back': 'dino.intro'
            }
        },
        jungle_path_blocked: {
            text: 'The cave is blocked by a heavy rockfall.',
            options: { 'Back': 'dino.intro' }
        },
        cave_cleared: {
            text: 'The cave is open. Inside you find an Ancient CPU.',
            onEnter: () => { if (!inventory.includes('Ancient CPU')) inventory.push('Ancient CPU'); },
            options: { 'Back': 'dino.intro' }
        }
    },
    past: {
        intro: {
            text: 'You stand in a medieval marketplace. The air smells of woodsmoke. You see an Alchemist\'s shop, a Blacksmith, a Tavern, and a path to a hilltop Monastery.',
            options: {
                'Alchemist Shop': 'past.alchemist_shop',
                'Blacksmith': 'past.blacksmith',
                'Tavern': 'past.tavern',
                'Monastery': 'past.monastery_blocked',
                'Return to Sphere': 'core.sphere'
            }
        },
        monastery_blocked: {
            text: 'The path to the monastery is guarded. "No strangers allowed," the guard says. Perhaps the innkeeper knows another way.',
            options: { 'Back': 'past.intro', 'Tavern': 'past.tavern' }
        },
        tavern: {
            text: 'The tavern is rowdy. The innkeeper is busy cleaning mugs.',
            options: {
                'Ask about Monastery': {
                    response: '"The monks are secretive. They have a hidden tunnel behind the blacksmith\'s forge."',
                    onChoose: () => { if (!memory.includes('monastery_secret')) memory.push('monastery_secret'); }
                },
                'Ask about rumors': {
                    response: '"They say the alchemist is looking for prehistoric ingredients for a stabilizer."',
                    onChoose: () => { if (!journal.includes('Alchemist needs prehistoric sap.')) journal.push('Alchemist needs prehistoric sap.'); }
                },
                'Back': 'past.intro'
            }
        },
        blacksmith: {
            text: 'The blacksmith is hammering away. Behind him, you see a suspicious-looking cellar door.',
            options: {
                'Enter Cellar': () => {
                    if (memory.includes('monastery_secret')) return 'past.monastery_inner';
                    return 'past.blacksmith_busy';
                },
                'Back': 'past.intro'
            }
        },
        blacksmith_busy: {
            text: 'The blacksmith blocks your way. "Stay away from the cellar!"',
            options: { 'Back': 'past.intro' }
        },
        monastery_inner: {
            text: 'You emerge inside the monastery. A heavy stone door bars the way to the inner sanctum. A digital-looking lock (odd for this era) requires a 3-digit code. A nearby inscription mentions the Golden Ratio (1.618).',
            puzzle: {
                answer: '161',
                successResponse: 'The lock clicks open.',
                nextState: 'past.sanctum'
            },
            options: { 'Back': 'past.intro' }
        },
        sanctum: {
            text: 'In the sanctum, you find Dr. Thorne\'s hidden journal. It mentions his daughter, Elara, and his plan to rewrite the accident.',
            onEnter: () => {
                if (!journal.includes("Thorne's daughter is Elara.")) journal.push("Thorne's daughter is Elara.");
                if (!inventory.includes('Temporal Core (Past)')) inventory.push('Temporal Core (Past)');
            },
            options: { 'Back': 'past.intro' }
        },
        alchemist_shop: {
            text: 'The alchemist eyes your inventory. "If you have the sap and the CPU, I can make the Stabilizing Agent."',
            options: {
                'Give ingredients': () => {
                    if (inventory.includes('Prehistoric Sap') && inventory.includes('Ancient CPU')) {
                        inventory = inventory.filter(i => i !== 'Prehistoric Sap' && i !== 'Ancient CPU');
                        inventory.push('Stabilizing Agent');
                        return 'past.alchemist_success';
                    }
                    return 'past.alchemist_fail';
                },
                'Back': 'past.intro'
            }
        },
        alchemist_success: {
            text: 'The alchemist hands you a shimmering vial. "The Stabilizing Agent is yours."',
            options: { 'Back': 'past.intro' }
        },
        alchemist_fail: {
            text: 'You lack the necessary components.',
            options: { 'Back': 'past.intro' }
        }
    },
    future: {
        intro: {
            text: 'Neon lights and flying vehicles dominate the skyline. You are near the Cyber-Market and the AI Tower.',
            options: {
                'Cyber-Market': 'future.market',
                'AI Tower': 'future.ai_tower',
                'Return to Sphere': 'core.sphere'
            }
        },
        market: {
            text: 'A shady dealer offers a data spike and an explosive.',
            options: {
                'Take Data Spike': () => { if (!inventory.includes('Data Spike')) inventory.push('Data Spike'); return 'future.market'; },
                'Take Explosive': () => { if (!inventory.includes('Explosive')) inventory.push('Explosive'); return 'future.market'; },
                'Back': 'future.intro'
            }
        },
        ai_tower: {
            text: 'The AI Tower is heavily guarded. A terminal requires hacking to proceed.',
            options: {
                'Use Data Spike': () => {
                    if (inventory.includes('Data Spike')) return 'future.hacking_1';
                    return 'future.ai_tower_blocked';
                },
                'Back': 'future.intro'
            }
        },
        ai_tower_blocked: {
            text: 'Access denied. You need a Data Spike.',
            options: { 'Back': 'future.intro' }
        },
        hacking_1: {
            text: 'Hacking Level 1: "Smallest prime greater than 11?"',
            puzzle: {
                answer: '13',
                successResponse: 'Firewall breached.',
                nextState: 'future.hacking_2'
            }
        },
        hacking_2: {
            text: 'Hacking Level 2: "Sequence: 1, 1, 2, 3, 5, ...?"',
            puzzle: {
                answer: '8',
                successResponse: 'System access granted.',
                nextState: 'future.hacking_3'
            }
        },
        hacking_3: {
            text: 'Hacking Level 3: "Square of 6?"',
            puzzle: {
                answer: '36',
                successResponse: 'Mainframe exposed.',
                nextState: 'future.hacking_final'
            }
        },
        hacking_final: {
            text: 'Final Security Code: "Sum of the digits is 19, third digit is 3, first is largest prime under 10."',
            puzzle: {
                answer: '793',
                successResponse: 'AI Tower Decrypted.',
                nextState: 'future.ai_core'
            }
        },
        ai_core: {
            text: 'Inside the core, you find the final Temporal Core and a log confirming Dr. Thorne\'s identity as the lead scientist.',
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Future)')) inventory.push('Temporal Core (Future)');
                if (!journal.includes('Dr. Thorne is the lead scientist.')) journal.push('Dr. Thorne is the lead scientist.');
            },
            options: {
                'Activate Cores': 'core.confrontation',
                'Back': 'future.intro'
            }
        },
        antagonist_encounter: {
            text: 'Dr. Thorne appears! "You have too much suspicion," he growls. He uses his master key to exile you to the end of time.',
            options: { 'Restart': 'core.start' }
        }
    }
};
