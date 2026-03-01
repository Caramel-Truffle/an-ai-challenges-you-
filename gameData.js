const gameData = {
    core: {
        start: {
            text: 'You find yourself in a sterile, white room. A single pedestal stands in the center, upon which rests a pulsating, crystalline sphere. A voice echoes in your mind: "The Chronos Sphere is your key and your prison. To escape, you must navigate the currents of time. But be warned, another traveler is lost in time. They will try to stop you, twisting the past to their own design. Do not let them." A faint, feminine whisper echoes in your mind as the voice fades: "He lies..."',
            options: {
                'inspect pedestal': 'core.initialization',
                'look around': 'core.room'
            }
        },
        initialization: {
            text: 'The pedestal is covered in ancient, geometric etchings that seem to pulse with a faint light. A digital interface flickers to life, displaying a calibration prompt. It seems the Chronos Sphere requires manual alignment before it can be safely used. Enter "calibrate chronos" to begin the synchronization process.',
            options: {
                'back': 'core.start'
            }
        },
        room: {
            text: 'The room is bare, with no discernible doors or windows. The walls hum with a faint energy. The only object of interest is the Chronos Sphere.',
            options: {
                'inspect pedestal': 'core.initialization'
            }
        },
        sphere: {
            text: 'The Chronos Sphere is now calibrated and humming with a stable energy. As you touch it, your vision blurs. You feel a disorienting pull, and the world around you dissolves into a vortex of light and color. Where will you go? (dino/past/future)',
            options: {
                'dino': () => { pendingDestination = 'dino.intro'; return 'core.vortex'; },
                'past': () => { pendingDestination = 'past.intro'; return 'core.vortex'; },
                'future': () => { pendingDestination = 'future.intro'; return 'core.vortex'; }
            }
        },
        vortex: {
            text: 'You are suspended in a timeless void, a kaleidoscope of moments rushing past you. To stabilize your transition and emerge at your destination, you must synchronize your temporal frequency. Enter "sync" to complete the jump.',
            options: {
                'abort': 'core.start'
            }
        },
        rift_1: {
            text: 'The timeline is fractured! You are in the prehistoric jungle, but flickering holographic billboards advertise bio-implants. A robotic drone scans a Stegosaurus. To stabilize this rift, you must "stabilize rift" using Temporal Dust.',
            options: {
                'stabilize rift': () => {
                    if (hasItem('temporal dust')) {
                        removeItem('temporal dust');
                        return 'core.rift_2';
                    }
                    return 'core.rift_fail';
                }
            }
        },
        rift_2: {
            text: 'The scene shifts. A medieval marketplace is overgrown with massive prehistoric moss. A T-Rex knocks over a blacksmith\'s anvil. You need Prehistoric Sap to seal the temporal leak.',
            options: {
                'stabilize rift': () => {
                    if (hasItem('Prehistoric Sap')) {
                        removeItem('Prehistoric Sap');
                        return 'core.rift_3';
                    }
                    return 'core.rift_fail';
                }
            }
        },
        rift_3: {
            text: 'The future city is being reclaimed by the jungle. The Chronos Sphere at the center is pulsating frantically. You must use the Temporal Key to finalize the stabilization.',
            options: {
                'use key': () => {
                    if (hasItem('temporal key')) {
                        return 'core.final_choice';
                    }
                    return 'core.rift_fail';
                }
            }
        },
        rift_fail: {
            text: 'The temporal pressures are too great! Without the proper items, the rift collapses, taking you with it.',
            options: { 'restart': 'core.start' }
        },
        final_choice: {
            text: 'You stand before the Chronos Sphere. You now understand Dr. Thorne\'s tragic motivation: saving his daughter, Elara. You have a choice: use the cores to stabilize the timeline and escape, or help Thorne save his daughter, risking a massive paradox.',
            options: {
                'escape': 'core.true_ending',
                'help thorne': 'core.sacrifice_ending',
                'appeal to thorne': () => {
                    if (hasItem("Elara's Locket")) return 'core.reconciliation_ending';
                    return 'core.final_choice_fail';
                }
            }
        },
        reconciliation_ending: {
            text: 'You show Thorne the locket. He freezes, tears blurring his eyes. Together, you use the Temporal Stabilizer to nudge the timeline. The accident is averted peacefully. Thorne is no longer a ghost in the machine, and Elara is safe. You have mastered time through compassion.',
            options: { 'play again': 'core.start' }
        },
        true_ending: {
            text: 'You insert the key and the cores. The timeline settles into a serene landscape. You are free, the master of your own destiny.',
            options: { 'play again': 'core.start' }
        },
        sacrifice_ending: {
            text: 'You sacrifice your escape to save Elara. The world settles into an unfamiliar shape, and you remain in the void, a silent guardian.',
            options: { 'play again': 'core.start' }
        },
        paradox_ending: {
            text: 'Reality shatters. Your meddling has created a paradox that unraveled existence. You are lost between moments.',
            options: { 'start over': 'core.start' }
        }
    },
    dino: {
        intro: {
            text: 'The humid prehistoric air is thick with the scent of ferns and ozone. To the north lies the "tall grass", to the east a "swamp", and to the west "ancient ruins". A metallic glint comes from a "crashed ship" in the distance.',
            options: {
                'tall grass': 'dino.tall_grass',
                'swamp': 'dino.swamp',
                'ancient ruins': 'dino.ancient_ruins',
                'crashed ship': 'dino.crashed_ship',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is twice your height. You can\'t see a thing. You must be silent. You can move "forward", "left", or "right", or "listen" for danger.',
            options: {
                'forward': 'dino.tall_grass_move',
                'left': 'dino.tall_grass_move',
                'right': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            }
        },
        tall_grass_move: {
            text: 'You creep through the stalks. Every snap of a twig feels like a thunderclap.',
            onEnter: () => {
                noiseLevel++;
                if (noiseLevel >= 3) {
                    navigateToState('dino.tall_grass_fail');
                }
            },
            options: {
                'forward': 'dino.tall_grass_move',
                'left': 'dino.find_locket',
                'right': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            }
        },
        find_locket: {
            text: 'In a small clearing, you find a silver locket. It contains a holographic photo of a girl named Elara. You also see a rare "Chronos-Fern" growing nearby.',
            options: {
                'take locket': () => {
                    if (!hasItem("Elara's Locket")) {
                        inventory.push("Elara's Locket");
                        journal.push("Found Elara's locket.");
                    }
                    return 'dino.find_locket';
                },
                'take fern': () => {
                    if (!hasItem("Chronos-Fern")) {
                        inventory.push("Chronos-Fern");
                    }
                    return 'dino.find_locket';
                },
                'leave': 'dino.intro'
            }
        },
        tall_grass_fail: {
            text: 'A Utahraptor bursts from the grass, drawn by your noise. You had no chance.',
            options: { 'restart': 'core.start' }
        },
        swamp: {
            text: 'The murky water hides many secrets. A "weeping tree" oozes thick sap, and a massive skeleton rests in a pool.',
            options: {
                'collect sap': () => {
                    if (!hasItem('Prehistoric Sap')) {
                        inventory.push('Prehistoric Sap');
                    }
                    return 'dino.swamp';
                },
                'examine skeleton': 'dino.skeleton',
                'leave': 'dino.intro'
            }
        },
        skeleton: {
            text: 'A pulsating crystal is wedged in the skull\'s eye socket. You reach for it...',
            options: {
                'take crystal': () => {
                    if (!hasItem('Pulsating Crystal')) {
                        inventory.push('Pulsating Crystal');
                    }
                    return 'dino.intro';
                },
                'back': 'dino.swamp'
            }
        },
        ancient_ruins: {
            text: 'Old stone pillars stand here. A riddle is carved: "I speak without a mouth and hear without ears. I have no body, but I come alive with wind."',
            puzzle: {
                solution: 'echo',
                successResponse: 'The ruins glow, revealing the Dino Temporal Core.',
                nextState: 'dino.core_acquired'
            }
        },
        core_acquired: {
            text: 'You have the Dino Temporal Core.',
            onEnter: () => { if (!hasItem('Temporal Core (Dino)')) inventory.push('Temporal Core (Dino)'); },
            options: { 'leave': 'dino.intro' }
        },
        crashed_ship: {
            text: 'A damaged scout ship. A terminal requires an "Ancient CPU" to access.',
            options: {
                'use cpu': () => {
                    if (hasItem('ancient cpu')) {
                        removeItem('ancient cpu');
                        inventory.push('Temporal Core (Dino)');
                        return 'dino.core_acquired';
                    }
                    return 'dino.crashed_ship_fail';
                },
                'leave': 'dino.intro'
            }
        },
        crashed_ship_fail: {
            text: 'You don\'t have a CPU.',
            options: { 'back': 'dino.crashed_ship' }
        }
    },
    past: {
        intro: {
            text: 'Medieval marketplace. To the north is the "monastery", south the "tavern", and east the "blacksmith".',
            options: {
                'monastery': () => {
                    if (journal.includes('Collected rumors from singer') && journal.includes('Collected rumors from innkeeper')) {
                        return 'past.monastery';
                    }
                    return 'past.monastery_locked';
                },
                'tavern': 'past.tavern',
                'blacksmith': 'past.blacksmith',
                'return to sphere': 'core.sphere'
            }
        },
        monastery_locked: {
            text: 'The monks are wary of strangers. You need to gather more information in town before they will let you in.',
            options: { 'back': 'past.intro' }
        },
        monastery: {
            text: 'The monastery is peaceful. In the library, you find Dr. Thorne\'s notes mentioning a "Temporal Constant: 1.618". A stone door at the back seems to vibrate.',
            options: {
                'examine door': 'past.stone_door',
                'leave': 'past.intro'
            }
        },
        stone_door: {
            text: 'The door responds to frequency. A "Sonic Resonator" might open it.',
            options: {
                'use resonator': () => {
                    if (hasItem('Sonic Resonator')) return 'past.hidden_chamber';
                    return 'past.stone_door_fail';
                },
                'leave': 'past.monastery'
            }
        },
        hidden_chamber: {
            text: 'You find Thorne\'s true records. He was a lead scientist trying to save Elara. You find the Past Temporal Core here.',
            onEnter: () => {
                if (!hasItem('Temporal Core (Past)')) inventory.push('Temporal Core (Past)');
                if (!journal.includes('Dr. Thorne is the antagonist.')) journal.push('Dr. Thorne is the antagonist.');
            },
            options: { 'leave': 'past.monastery' }
        },
        tavern: {
            text: 'A lively tavern. A "singer" performs, and the "innkeeper" serves ale.',
            options: {
                'talk to singer': 'past.singer',
                'talk to innkeeper': 'past.innkeeper',
                'leave': 'past.intro'
            }
        },
        singer: {
            text: '"I\'ve seen a hooded man near the monastery," she whispers.',
            onEnter: () => {
                if (!journal.includes('Collected rumors from singer')) {
                    journal.push('Collected rumors from singer');
                    reputation += 5;
                }
            },
            options: { 'back': 'past.tavern' }
        },
        innkeeper: {
            text: '"That stranger was asking about the alchemist," he grunts.',
            onEnter: () => {
                if (!journal.includes('Collected rumors from innkeeper')) {
                    journal.push('Collected rumors from innkeeper');
                }
            },
            options: { 'back': 'past.tavern' }
        },
        blacksmith: {
            text: 'The smith has a strange piece of "ancient cpu". He will trade it for a "Chronos-Fern".',
            options: {
                'trade fern': () => {
                    if (hasItem('Chronos-Fern')) {
                        removeItem('Chronos-Fern');
                        inventory.push('ancient cpu');
                        return 'past.blacksmith_success';
                    }
                    return 'past.blacksmith_fail';
                },
                'leave': 'past.intro'
            }
        },
        blacksmith_success: {
            text: 'You got the Ancient CPU!',
            options: { 'leave': 'past.intro' }
        }
    },
    future: {
        intro: {
            text: 'Neon city. The "AI tower" looms ahead. A "cyber market" is nearby, and a "tech lab" sits in a side street.',
            options: {
                'ai tower': 'future.ai_tower',
                'cyber market': 'future.cyber_market',
                'tech lab': 'future.tech_lab',
                'return to sphere': 'core.sphere'
            }
        },
        tech_lab: {
            text: 'Advanced equipment everywhere. You can "craft" items here or "take resonator".',
            options: {
                'take resonator': () => {
                    if (!hasItem('Sonic Resonator')) {
                        inventory.push('Sonic Resonator');
                    }
                    return 'future.tech_lab';
                },
                'leave': 'future.intro'
            }
        },
        cyber_market: {
            text: 'Vendors hawk illegal tech. One sells "temporal dust" for an "ancient cpu". Another sells "Stealth Decoys".',
            options: {
                'buy dust': () => {
                    if (hasItem('ancient cpu')) {
                        removeItem('ancient cpu');
                        inventory.push('temporal dust');
                        inventory.push('temporal dust');
                        return 'future.cyber_market';
                    }
                    return 'future.market_fail';
                },
                'buy decoy': () => {
                    inventory.push('Stealth Decoy');
                    return 'future.cyber_market';
                },
                'leave': 'future.intro'
            }
        },
        ai_tower: {
            text: 'The tower is heavily guarded. To reach the core, you must bypass three security gates.',
            options: {
                'hack gate 1': 'future.hacking_gate_1',
                'leave': 'future.intro'
            }
        },
        hacking_gate_1: {
            text: 'Gate 1: Sequence completion. 2, 3, 5, 7, 11, 13, ...?',
            puzzle: {
                solution: '17',
                successResponse: 'Gate 1 unlocked.',
                nextState: 'future.hacking_gate_2',
                onFail: () => { suspicion += 20; }
            }
        },
        hacking_gate_2: {
            text: 'Gate 2: Fibonacci. 1, 1, 2, 3, 5, ...?',
            puzzle: {
                solution: '8',
                successResponse: 'Gate 2 unlocked.',
                nextState: 'future.hacking_gate_3',
                onFail: () => { suspicion += 20; }
            }
        },
        hacking_gate_3: {
            text: 'Gate 3: The Temporal Constant (from the monastery).',
            puzzle: {
                solution: '1.618',
                successResponse: 'Access granted!',
                nextState: 'future.ai_core',
                onFail: () => { suspicion += 20; }
            }
        },
        ai_core: {
            text: 'Inside the core, you find the Future Temporal Core and a "temporal key".',
            onEnter: () => {
                if (!hasItem('Temporal Core (Future)')) inventory.push('Temporal Core (Future)');
                if (!hasItem('temporal key')) inventory.push('temporal key');
            },
            options: { 'leave': 'future.intro' }
        },
        antagonist_encounter: {
            text: 'Dr. Thorne confronts you. "You don\'t understand! I can save her!" He sends you to a void.',
            options: { 'restart': 'core.start' }
        }
    }
};
