const gameData = {
    core: {
        start: {
            text: 'The room is silent, save for the rhythmic pulse of the Chronos Sphere. On its surface, a holographic interface flickers: "SYSTEM LOCK - CALIBRATION REQUIRED". You remember the lead scientist mentioning a "universal constant" to initialize the core. (Hint: The first four digits of Pi)',
            puzzle: {
                answer: '3141',
                successResponse: 'The Sphere glows a steady blue. Calibration complete. Accessing era-navigation nodes...',
                nextState: 'core.sphere'
            },
            options: {
                'look around': 'core.room'
            }
        },
        room: {
            text: 'The sterile white room seems to hum in unison with the Sphere. You find a discarded data-pad on the floor, its screen cracked but readable: "Remember, Thorne... 3.141 is just the beginning. The vortex will claim those who do not stabilize their path."',
            options: {
                'approach sphere': 'core.start'
            }
        },
        sphere: {
            text: 'The Chronos Sphere is fully active. You see three swirling temporal focal points. Where will you direct your focus?',
            options: {
                'the dawn of life (dino)': 'dino.intro',
                'the age of faith (past)': 'past.intro',
                'the neon zenith (future)': 'future.intro'
            }
        },
        vortex: {
            text: 'You are caught in the Temporal Vortex! The transition between eras is tearing at your physical form. You must "SYNC" your signature with the destination timeline before you are lost forever.',
            onEnter: () => {
                window.state.paradoxScore += 10;
            },
            options: {
                'sync': () => {
                    window.state.syncLevel += 25;
                    if (window.state.syncLevel >= 100) {
                        const dest = window.state.pendingDestination || 'core.sphere';
                        window.state.pendingDestination = null;
                        window.state.lastResponse = "Synchronization complete! Materializing...";
                        return dest;
                    }
                    window.state.lastResponse = `Vortex stabilization: ${window.state.syncLevel}%`;
                    return 'core.vortex';
                },
                'abandon journey': 'core.sphere'
            }
        },
        rift_1: {
            text: 'The Rift is active! Prehistoric ferns bleed into neon skyscrapers. A knight in plate armor is fighting a cyber-raptor in the distance. The pedestal is the only stable point.',
            options: {
                'confront the master': 'core.final_confrontation'
            }
        },
        final_confrontation: {
            text: 'Dr. Aris Thorne stands before the Sphere, his face weathered by countless lifetimes. "You don\'t understand," he whispers. "I\'ve seen a thousand futures, and in every one, she is gone. I will break time itself to bring her back."',
            onEnter: () => {
                const knowsMotive = journal.includes('The lead scientist, Dr. Aris Thorne, once sought solace in this monastery before the accident that took his daughter, Elara.') ||
                                   journal.some(j => j.includes('Aris Thorne') && j.includes('daughter'));
                if (knowsMotive) {
                    window.state.lastResponse = "You look at him not as a monster, but as a grieving father. You know his daughter's name: Elara.";
                }
            },
            options: {
                'reason with him': () => {
                    const hasLocket = inventory.includes("Elara's Locket");
                    const knowsMotive = journal.some(j => j.includes('daughter') || j.includes('Elara'));
                    if (hasLocket && knowsMotive) return 'core.master_of_time_ending';
                    return 'core.reasoning_fail';
                },
                'stop him by force': 'core.antagonist_wins_ending',
                'let him proceed': 'core.sacrifice_ending'
            }
        },
        reasoning_fail: {
            text: '"Words mean nothing!" Thorne screams. "You have no idea what I\'ve lost!" He activates his temporal shunt, casting you into the void.',
            options: { 'restart': 'core.start' }
        },
        master_of_time_ending: {
            text: 'You hand Thorne the silver locket. He collapses, weeping as he sees Elara\'s holographic photo. Together, you use the Stabilizing Agent and the Cores to anchor the timeline. In this new reality, the accident never happens. You have become the Guardian of the Sphere.',
            options: { 'play again': 'core.start' }
        },
        sacrifice_ending: {
            text: 'You step aside. Thorne pours the energy of the three Cores into the Sphere. Reality shatters and reforms. He finds his daughter, but you are erased from existence, a ghost in the machine.',
            options: { 'play again': 'core.start' }
        },
        antagonist_wins_ending: {
            text: 'You lunged for him, but Thorne was faster. He anticipated your every move. You are now a trophy in his private museum of frozen moments.',
            options: { 'play again': 'core.start' }
        },
        paradox_ending: {
            text: 'The Paradox Score has reached critical mass. The timeline collapses under the weight of your choices. Everything you were, are, and will be is undone.',
            options: { 'start over': 'core.start' }
        }
    },

    dino: {
        intro: {
            text: 'The prehistoric jungle is a wall of green and sound. Giant dragonflies buzz past your head. To the east, a field of "tall grass" ripples. To the west, a "murky swamp" beckons. Further north, "ancient ruins" rise above the canopy.',
            options: {
                'tall grass': 'dino.tall_grass',
                'murky swamp': 'dino.swamp',
                'ancient ruins': 'dino.ancient_ruins',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is ten feet high. You can hear heavy breathing nearby. Stealth is vital. Moving too fast will make "noise".',
            onEnter: () => {
                 if (!journal.includes('I found a silver locket in the tall grass.')) {
                     // We don't add it yet, but we log the danger
                     if (!journal.includes('Something is stalking me in the prehistoric grass.')) {
                         journal.push('Something is stalking me in the prehistoric grass.');
                     }
                 }
            },
            options: {
                'move forward': 'dino.tall_grass_move',
                'listen': () => {
                    window.state.lastResponse = "You hear rustling to your right and a low growl ahead.";
                    return 'dino.tall_grass';
                },
                'retreat': 'dino.intro'
            }
        },
        tall_grass_move: {
            text: 'You creep through the grass...',
            onEnter: () => {
                window.state.noiseLevel++;
                if (window.state.noiseLevel > 3) {
                    navigateToState('dino.tall_grass_fail');
                }
            },
            options: {
                'go left': 'dino.tall_grass_move',
                'go right': 'dino.find_locket',
                'go forward': 'dino.tall_grass_move'
            }
        },
        find_locket: {
            text: 'In a small clearing, you find a silver locket half-buried. It looks modern. Inside is a photo of a girl and the name "Elara".',
            onEnter: () => {
                if (!inventory.includes("Elara's Locket")) inventory.push("Elara's Locket");
                if (!journal.includes('Found Elara\'s locket in the prehistoric era.')) journal.push('Found Elara\'s locket in the prehistoric era.');
            },
            options: { 'leave the grass': 'dino.intro' }
        },
        tall_grass_fail: {
            text: 'You snapped a dry branch. A Utahraptor bursts from the grass. Your journey ends here.',
            options: { 'restart': 'core.start' }
        },
        swamp: {
            text: 'The swamp is filled with the scent of sulfur. A massive skeleton provides a "natural bridge" to a glowing object. A "weeping tree" nearby is dripping with prehistoric sap.',
            options: {
                'cross bridge': 'dino.swamp_bridge',
                'collect sap': () => {
                    if (!inventory.includes('Prehistoric Sap')) inventory.push('Prehistoric Sap');
                    window.state.lastResponse = "You collect the thick, glowing amber.";
                    return 'dino.swamp';
                },
                'leave': 'dino.intro'
            }
        },
        swamp_bridge: {
            text: 'You balance on the ribs of the ancient titan. In the skull\'s eye socket lies a Core.',
            options: {
                'take core': () => {
                    if (!inventory.includes('Temporal Core (Dino)')) inventory.push('Temporal Core (Dino)');
                    return 'dino.intro';
                }
            }
        },
        ancient_ruins: {
            text: 'The ruins are etched with star maps. A central altar asks: "I speak without a mouth and hear without ears. What am I?"',
            puzzle: {
                answer: 'an echo',
                successResponse: 'The altar slides back, revealing a hidden cache of Temporal Dust.',
                nextState: 'dino.ruins_success'
            },
            options: { 'leave': 'dino.intro' }
        },
        ruins_success: {
            text: 'You have claimed the Temporal Dust.',
            onEnter: () => {
                if (!inventory.includes('temporal dust')) inventory.push('temporal dust');
            },
            options: { 'return': 'dino.intro' }
        }
    },

    past: {
        intro: {
            text: 'The medieval marketplace is vibrant. You see an "alchemist shop" with a golden sign, a "busy tavern", and a "winding path" leading to a hilltop monastery.',
            options: {
                'alchemist shop': 'past.alchemist_shop',
                'busy tavern': 'past.tavern',
                'winding path': 'past.monastery_blocked',
                'return to sphere': 'core.sphere'
            }
        },
        monastery_blocked: {
            text: 'The monastery gates are locked. A guard says: "Only those who know the secret of the order may pass. Seek rumors in the tavern."',
            options: { 'return': 'past.intro' }
        },
        monastery: {
            text: 'The monastery is silent. In the inner sanctum, a heavy chest is locked with a numerical code. A wall carving shows a golden spiral and the number 1.618...',
            puzzle: {
                answer: '161',
                successResponse: 'The chest clicks open, revealing the Temporal Core (Past)!',
                nextState: 'past.monastery_success'
            },
            options: { 'leave': 'past.intro' }
        },
        monastery_success: {
            text: 'You have the second Core.',
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Past)')) inventory.push('Temporal Core (Past)');
            },
            options: { 'return': 'past.intro' }
        },
        tavern: {
            text: 'The tavern is full of life. You can "eavesdrop" on some knights or "talk to the innkeeper".',
            options: {
                'eavesdrop': () => {
                    window.state.lastResponse = 'You hear a knight mention: "The alchemist only speaks of his secrets to those who say \'AURUM\'."';
                    if (!memory.includes('alchemist_password')) memory.push('alchemist_password');
                    return 'past.tavern';
                },
                'talk to innkeeper': () => {
                    window.state.lastResponse = '"Looking for the monastery? They say the monks are obsessed with the Golden Ratio. The first three digits are their key."';
                    return 'past.tavern';
                },
                'approach the hill': () => {
                     // If they talked to the innkeeper, unlock the monastery
                     return 'past.monastery';
                },
                'leave': 'past.intro'
            }
        },
        alchemist_shop: {
            text: 'The alchemist eyes you. "What is the password of the Wise?"',
            options: {
                'AURUM': () => {
                    if (inventory.includes('Prehistoric Sap')) {
                        if (!inventory.includes('Stabilizing Agent')) inventory.push('Stabilizing Agent');
                        window.state.lastResponse = '"Ah, the prehistoric sap! I can refine this into a Stabilizing Agent for you."';
                        return 'past.intro';
                    }
                    window.state.lastResponse = '"Correct, but I need a base material... something ancient and pure. Like prehistoric sap."';
                    return 'past.intro';
                },
                'I don\'t know': 'past.intro'
            }
        }
    },

    future: {
        intro: {
            text: 'Neon rain slicks the chrome streets. Above you, the "AI Tower" looms. Below, the "Cyber Market" pulses with black-market tech.',
            options: {
                'AI Tower': 'future.ai_tower',
                'Cyber Market': 'future.cyber_market',
                'return to sphere': 'core.sphere'
            }
        },
        cyber_market: {
            text: 'A data broker offers a "Data Spike" for 20% of your sanity (Paradox).',
            options: {
                'buy spike': () => {
                    window.state.paradoxScore += 20;
                    if (!inventory.includes('data spike')) inventory.push('data spike');
                    return 'future.intro';
                },
                'leave': 'future.intro'
            }
        },
        ai_tower: {
            text: 'The AI requires four security codes to release the final Core. (Clues: Smallest prime > 11, Fibonacci 5th, 6 squared, and the Final Key 793)',
            options: {
                'hack system': () => {
                    if (inventory.includes('data spike')) return 'future.hack_1';
                    window.state.lastResponse = "You need a Data Spike to interface with the AI.";
                    return 'future.ai_tower';
                },
                'leave': 'future.intro'
            }
        },
        hack_1: {
            text: 'Node 1: Smallest prime greater than 11?',
            options: { '13': 'future.hack_2', '15': 'future.hack_fail' }
        },
        hack_2: {
            text: 'Node 2: The 6th number in the Fibonacci sequence? (1, 1, 2, 3, 5, ...)',
            options: { '8': 'future.hack_3', '7': 'future.hack_fail' }
        },
        hack_3: {
            text: 'Node 3: Six squared?',
            options: { '36': 'future.hack_final', '12': 'future.hack_fail' }
        },
        hack_final: {
            text: 'The final lock requires the Master Code.',
            options: { '793': 'future.hack_success', '123': 'future.hack_fail' }
        },
        hack_fail: {
            text: 'Hacking failed! Security drones are inbound.',
            onEnter: () => { window.state.suspicion += 30; },
            options: { 'retreat': 'future.intro' }
        },
        hack_success: {
            text: 'Access Granted. You have retrieved the Temporal Core (Future). A log entry remains: "I\'m doing this for Elara. My daughter deserves a life. - Thorne"',
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Future)')) inventory.push('Temporal Core (Future)');
                if (!journal.includes('Dr. Thorne is trying to save his daughter.')) journal.push('Dr. Thorne is trying to save his daughter.');
            },
            options: { 'leave': 'future.intro' }
        },
        antagonist_encounter: {
            text: 'You were caught! Dr. Thorne himself stands before you in the future city. "Your interference ends here."',
            options: { 'surrender': 'core.antagonist_wins_ending' }
        }
    }
};
