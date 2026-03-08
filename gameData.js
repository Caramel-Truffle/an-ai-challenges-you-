const gameData = {
    core: {
        start: {
            text: 'You find yourself in a sterile, white room. A single pedestal stands in the center, upon which rests a pulsating, crystalline sphere. A voice echoes: "The Chronos Sphere is your key and your prison. To escape, you must navigate the currents of time. But beware, another traveler seeks to rewrite history to their own whim."',
            options: {
                'inspect pedestal': 'core.initialization',
                'touch sphere': 'core.sphere',
                'use key': () => {
                    const hasAllCores = hasItem('Temporal Core (Dino)') && hasItem('Temporal Core (Past)') && hasItem('Temporal Core (Future)');
                    if (hasAllCores) return 'core.rift_1';
                    lastResponse = "The Sphere remains inert. You need more power (Collect Cores from all eras).";
                    return 'core.start';
                }
            }
        },
        initialization: {
            text: 'The pedestal contains a complex interface for the Sphere. It seems to require calibration before it can be used for precise jumps.',
            options: {
                'calibrate chronos': () => {
                    memory.push('calibrated');
                    lastResponse = "Chronos Sphere calibrated. Temporal anchors established.";
                    return 'core.sphere';
                },
                'back': 'core.start'
            }
        },
        sphere: {
            text: 'The Sphere pulses with light. Where will you go? (Dino / Past / Future)',
            options: {
                'dino': 'dino.intro',
                'past': 'past.intro',
                'future': 'future.intro'
            },
            onEnter: () => {
                if (!memory.includes('calibrated')) {
                    lastResponse = "The Sphere is unstable! You need to calibrate it at the pedestal first.";
                    navigateToState('core.start');
                }
            }
        },
        vortex: {
            text: 'You are caught in the temporal vortex. You must synchronize your signature with your destination.',
            options: {
                'sync': () => {
                    syncLevel += 25;
                    if (syncLevel >= 100) {
                        lastResponse = "Synchronization complete. Dropping into real-time.";
                        return memory.pop(); // Use last stored destination
                    }
                    lastResponse = `Synchronizing... ${syncLevel}%`;
                    return 'core.vortex';
                }
            }
        },
        rift_1: {
            text: 'The timeline is bleeding. Prehistoric ferns grow through neon-lit skyscrapers. A drone scans a Triceratops.',
            options: {
                'stabilize rift': () => {
                    if (hasItem('temporal dust')) {
                        removeItem('temporal dust');
                        return 'core.rift_2';
                    }
                    lastResponse = "You need Temporal Dust to close this rift.";
                    return 'core.rift_1';
                },
                'move forward': 'core.rift_2'
            }
        },
        rift_2: {
            text: 'Medieval knights are fighting robotic sentinels in a swamp. The air is thick with paradox.',
            options: {
                'use prehistoric sap': () => {
                    if (hasItem('Prehistoric Sap')) {
                        removeItem('Prehistoric Sap');
                        return 'core.rift_3';
                    }
                    lastResponse = "The rift is too wide. Maybe something ancient and sticky could seal it?";
                    return 'core.rift_2';
                }
            }
        },
        rift_3: {
            text: 'You reach the eye of the storm. Dr. Thorne stands before the Chronos Sphere, weeping.',
            options: {
                'reach the sphere': 'core.final_choice'
            }
        },
        final_choice: {
            text: 'Dr. Thorne turns to you. "You don\'t understand! I can save her! My daughter Elara... she doesn\'t have to die!"',
            options: {
                'confront Thorne': 'core.antagonist_wins_ending',
                'appeal to Thorne': () => {
                    if (hasItem("Elara's Locket")) {
                        return 'core.reconciliation_ending';
                    }
                    lastResponse = "You have nothing to reach his heart with.";
                    return 'core.final_choice';
                },
                'use key': 'core.true_ending'
            }
        },
        reconciliation_ending: {
            text: 'You show Thorne the locket. He collapses, clutching it. Together, you use the stabilizer to fix the accident without breaking time. Elara lives. The timeline is saved.',
            options: { 'play again': 'core.start' }
        },
        true_ending: {
            text: 'You stabilize the Sphere and escape. The timeline remains intact, but Thorne is lost to the void. You are the Master of Time.',
            options: { 'play again': 'core.start' }
        },
        master_of_time_ending: {
            text: 'With the Locket and the Stabilizer, you have achieved the impossible. You are the guardian of all moments.',
            options: { 'play again': 'core.start' }
        },
        paradox_ending: {
            text: 'Reality shatters. You are a memory of a ghost.',
            options: { 'start over': 'core.start' }
        },
        antagonist_wins_ending: {
            text: 'Thorne pushes you into the void. He saves Elara, but the world you knew is gone.',
            options: { 'start over': 'core.start' }
        }
    },
    dino: {
        intro: {
            text: 'A humid jungle. A path leads into the "tall grass", a "strange clearing" lies ahead, and a "murky swamp" is to the west.',
            options: {
                'tall grass': 'dino.tall_grass',
                'strange clearing': 'dino.strange_clearing',
                'murky swamp': 'dino.swamp',
                'return': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is ten feet high. You hear rustling. You must be silent.',
            options: {
                'move forward': 'dino.tall_grass_move',
                'listen': () => {
                    lastResponse = "You hear heavy breathing to the right.";
                    return 'dino.tall_grass';
                }
            },
            onEnter: () => {
                noiseLevel = 0;
            }
        },
        tall_grass_move: {
            text: 'You creep forward.',
            options: {
                'move left': 'dino.tall_grass_move',
                'move right': 'dino.tall_grass_move',
                'search ground': 'dino.find_locket'
            },
            onEnter: () => {
                noiseLevel++;
                if (noiseLevel > 3) {
                    navigateToState('dino.tall_grass_fail');
                }
            }
        },
        find_locket: {
            text: 'You find a silver locket. It says "Elara".',
            options: {
                'take locket': () => {
                    if (!hasItem("Elara's Locket")) {
                        inventory.push("Elara's Locket");
                        lastResponse = "You took the locket.";
                    }
                    return 'dino.intro';
                }
            }
        },
        tall_grass_fail: {
            text: 'You made too much noise. A raptor finds you.',
            options: { 'start over': 'core.start' }
        },
        swamp: {
            text: 'A weeping tree oozes "Prehistoric Sap". A "pulsating crystal" glimmers in a skeleton\'s eye.',
            options: {
                'take sap': () => {
                    if (!hasItem('Prehistoric Sap')) {
                        inventory.push('Prehistoric Sap');
                        lastResponse = "Collected the sap.";
                    }
                    return 'dino.swamp';
                },
                'take crystal': () => {
                    if (!hasItem('Pulsating Crystal')) {
                        inventory.push('Pulsating Crystal');
                        lastResponse = "Extracted the crystal.";
                    }
                    return 'dino.swamp';
                },
                'leave': 'dino.intro'
            }
        },
        strange_clearing: {
            text: 'A star map is carved here. Dr. Thorne is watching you.',
            options: {
                'talk to Thorne': 'dino.antagonist_confrontation',
                'study map': () => {
                    if (!journal.includes('Star map found.')) {
                        journal.push('Star map found.');
                        if (!hasItem('Temporal Core (Dino)')) {
                            inventory.push('Temporal Core (Dino)');
                            lastResponse = "The constellations reveal a hidden compartment! You found the Temporal Core (Dino).";
                        } else {
                            lastResponse = "The constellations point to a specific date.";
                        }
                    }
                    return 'dino.strange_clearing';
                },
                'leave': 'dino.intro'
            }
        },
        antagonist_confrontation: {
            text: '"Stop following me," Thorne whispers. He vanishes in a blue light.',
            options: { 'leave': 'dino.intro' },
            onEnter: () => { paradoxScore += 10; }
        }
    },
    past: {
        intro: {
            text: 'A medieval market. The "Monastery" is on the hill, but the gates are closed. A "Tavern" is nearby.',
            options: {
                'tavern': 'past.tavern',
                'monastery': () => {
                    if (rumorsCollected.includes('singer') && rumorsCollected.includes('innkeeper')) {
                        return 'past.monastery';
                    }
                    return 'past.monastery_locked';
                },
                'blacksmith': 'past.blacksmith',
                'return': 'core.sphere'
            }
        },
        monastery_locked: {
            text: 'The monks only admit those who know the local troubles. You need more information.',
            options: { 'back': 'past.intro' }
        },
        tavern: {
            text: 'The "singer" is performing. The "innkeeper" is busy.',
            options: {
                'talk to singer': 'past.singer',
                'talk to innkeeper': 'past.innkeeper',
                'leave': 'past.intro'
            }
        },
        singer: {
            text: 'She sings of a "man with blue eyes" who came from the sky.',
            options: {
                'compliment her': () => {
                    reputation += 15;
                    if (!rumorsCollected.includes('singer')) rumorsCollected.push('singer');
                    lastResponse = "She blushes and tells you more about the stranger.";
                    return 'past.tavern';
                }
            }
        },
        innkeeper: {
            text: 'He grumbles about "strange metal" the blacksmith found.',
            options: {
                'buy a drink': () => {
                    if (!rumorsCollected.includes('innkeeper')) rumorsCollected.push('innkeeper');
                    lastResponse = "He mentions the stranger was looking for a way to save someone.";
                    return 'past.tavern';
                }
            }
        },
        blacksmith: {
            text: 'He has an "Ancient CPU". He also speaks of a "Temporal Core (Past)" hidden in the monastery library.',
            options: {
                'trade for CPU': () => {
                    if (reputation >= 10) {
                        if (!hasItem('ancient cpu')) inventory.push('ancient cpu');
                        lastResponse = "He gives it to you, trusting your word.";
                        return 'past.intro';
                    }
                    lastResponse = "He doesn't trust you enough.";
                    return 'past.blacksmith';
                },
                'leave': 'past.intro'
            }
        },
        monastery: {
            text: 'The monks show you "Dr. Thorne\'s Study" and the "Library".',
            options: {
                'inspect study': 'past.hidden_chamber',
                'visit library': 'past.library',
                'leave': 'past.intro'
            }
        },
        library: {
            text: 'A dusty library. A locked chest sits here with a riddle: "I have a spine, but no bones. What am I?"',
            options: {
                'a book': () => {
                    if (!hasItem('Temporal Core (Past)')) {
                        inventory.push('Temporal Core (Past)');
                        lastResponse = "You found the Temporal Core (Past)!";
                    }
                    return 'past.monastery';
                },
                'back': 'past.monastery'
            }
        },
        hidden_chamber: {
            text: 'You find a textbook. A value is scrawled: "1.618". It mentions his "daughter".',
            options: { 'leave': 'past.monastery' },
            onEnter: () => {
                if (!journal.includes('Thorne wants to save his daughter.')) {
                    journal.push('Thorne wants to save his daughter.');
                }
                memory.push('1.618');
            }
        }
    },
    future: {
        intro: {
            text: 'A neon city. The "Cyber Market" is bustling. The "AI Tower" looms ahead.',
            options: {
                'market': 'future.cyber_market',
                'ai tower': 'future.ai_tower',
                'tech lab': 'future.tech_lab',
                'return': 'core.sphere'
            }
        },
        cyber_market: {
            text: 'A vendor sells "Temporal Dust" for an "Ancient CPU".',
            options: {
                'buy dust': () => {
                    if (hasItem('ancient cpu')) {
                        removeItem('ancient cpu');
                        if (!hasItem('temporal dust')) inventory.push('temporal dust');
                        lastResponse = "Purchased Temporal Dust.";
                    } else {
                        lastResponse = "You need an Ancient CPU.";
                    }
                    return 'future.cyber_market';
                },
                'leave': 'future.intro'
            }
        },
        tech_lab: {
            text: 'The lab is full of tools. You can "craft" here.',
            options: {
                'craft stabilizer': () => {
                    if (handleCrafting('temporal stabilizer')) {
                        return 'future.tech_lab';
                    }
                    return 'future.tech_lab';
                },
                'leave': 'future.intro'
            }
        },
        ai_tower: {
            text: 'The AI core is protected by three gates.',
            options: {
                'hack gate 1': 'future.hacking_gate_1',
                'leave': 'future.intro'
            }
        },
        hacking_gate_1: {
            text: 'Gate 1: Sequence. 2, 3, 5, 7, 11, 13, ?',
            options: {
                '15': 'future.ai_fail',
                '17': 'future.hacking_gate_2',
                '19': 'future.ai_fail'
            }
        },
        hacking_gate_2: {
            text: 'Gate 2: Fibonacci. 1, 1, 2, 3, 5, ?',
            options: {
                '6': 'future.ai_fail',
                '8': 'future.hacking_gate_3',
                '10': 'future.ai_fail'
            }
        },
        hacking_gate_3: {
            text: 'Gate 3: The Constant. Enter the value found in the past.',
            options: {
                '1.414': 'future.ai_fail',
                '1.618': 'future.hacking_success',
                '3.141': 'future.ai_fail'
            }
        },
        ai_fail: {
            text: 'Access Denied. Suspicion rising.',
            options: { 'back': 'future.ai_tower' },
            onEnter: () => { suspicion += 20; }
        },
        hacking_success: {
            text: 'Access Granted. You found the "Temporal Core (Future)"!',
            options: { 'leave': 'future.intro' },
            onEnter: () => {
                if (!hasItem('Temporal Core (Future)')) inventory.push('Temporal Core (Future)');
            }
        },
        antagonist_encounter: {
            text: 'Thorne is here. "You are too close," he says. Drones surround you.',
            options: { 'fight': 'core.antagonist_wins_ending' }
        }
    }
};
