const gameData = {
    core: {
        start: {
            text: 'You awaken in a sterile, white room. A single pedestal stands in the center, upon which rests the Chronos Sphere. The air thrums with a low, unnatural frequency. A voice resonates in your mind: "The Chronos Sphere is your key and your prison. To escape, you must reconcile the fractured timeline. But beware—you are not the only one adrift. Dr. Thorne is out there, and his desperation is tearing the world apart."',
            options: {
                'inspect pedestal': 'core.initialization',
                'touch sphere': 'core.sphere'
            }
        },
        initialization: {
            text: 'The pedestal is covered in intricate, shifting glyphs. A small screen flickers: "SYSTEM STATUS: CALIBRATION REQUIRED. TEMPORAL CONSTANT NOT SET." It seems the Sphere cannot be safely used until it is calibrated.',
            options: {
                'calibrate chronos': () => {
                    memory.push('calibrated');
                    lastResponse = "Calibration complete. The Sphere stabilizes.";
                    return 'core.sphere';
                },
                'back': 'core.start'
            }
        },
        sphere: {
            text: 'The Chronos Sphere pulses with an inviting blue light. As you approach, three temporal pathways manifest before you: the distant past of the dinosaurs, the medieval era of the alchemists, and the neon-lit future of the machines. Which path will you choose?',
            options: {
                'dino': 'dino.intro',
                'past': 'past.intro',
                'future': 'future.intro'
            }
        },
        vortex: {
            text: 'You are suspended in a swirling vortex of temporal energy. The colors of a thousand centuries bleed into one another. You must synchronize your frequency to bridge the gap between eras.',
            options: {
                'sync': () => {
                    syncLevel += 25;
                    if (syncLevel >= 100) {
                        const dest = pendingDestination;
                        pendingDestination = null;
                        return dest;
                    }
                    lastResponse = "Synchronization in progress... " + syncLevel + "%";
                    return 'core.vortex';
                }
            }
        },
        rift_1: {
            text: 'The timeline is collapsing. You stand in the Prehistoric era, but a massive holographic billboard towers over the ferns, advertising "Neurolink Upgrades." The sky is a chaotic mess of volcanic ash and neon lightning.',
            options: {
                'stabilize rift': () => {
                    if (hasItem('Temporal Dust')) {
                        removeItem('Temporal Dust');
                        return 'core.rift_2';
                    }
                    lastResponse = "The rift is too unstable! You need 'Temporal Dust' to anchor the timeline.";
                    return 'core.rift_1';
                },
                'restart': 'core.start'
            }
        },
        rift_2: {
            text: 'The scene shifts. You are in the Medieval market, but the cobblestones are being swallowed by glowing prehistoric moss. A Tyrannosaurus Rex casually nudges a blacksmith\'s forge, while futuristic drones buzz around its head like flies.',
            options: {
                'stabilize rift': () => {
                    if (hasItem('Prehistoric Sap')) {
                        removeItem('Prehistoric Sap');
                        return 'core.rift_3';
                    }
                    lastResponse = "The biological instability is too high! You need 'Prehistoric Sap' to anchor it.";
                    return 'core.rift_2';
                }
            }
        },
        rift_3: {
            text: 'Finally, you reach the Future City. The skyscrapers are wrapped in massive vines, and the AI Tower is half-submerged in a lava flow. The Chronos Sphere sits at the center of this nightmare, screaming with a high-pitched frequency.',
            options: {
                'reach the sphere': 'core.final_choice'
            }
        },
        final_choice: {
            text: 'Dr. Thorne is here, standing before the Sphere. He looks exhausted, clutching a terminal that displays his daughter\'s vitals. "You don\'t understand," he whispers. "I can save her. I just need more power... one more jump." The three Temporal Cores you collected orbit the Sphere, waiting for a command.',
            options: {
                'activate cores': 'core.true_ending',
                'appeal to Thorne': () => {
                    if (hasItem("Elara's Locket") && journal.some(j => j.includes('daughter'))) {
                        return 'core.reconciliation_ending';
                    }
                    lastResponse = "He won't listen. You lack the words (daughter's identity) or the proof (locket) to reach him.";
                    return 'core.final_choice';
                }
            }
        },
        true_ending: {
            text: 'You activate the cores. The temporal energy surges, overriding Thorne\'s terminal and stabilizing the timeline. Thorne is pulled back into the stream, and the world resets. You find yourself back in the white room, but the pedestal is empty. You are free, and the timeline is safe. But Thorne remains lost in the void he created.',
            options: { 'play again': 'core.start' }
        },
        reconciliation_ending: {
            text: 'You show Thorne the locket and speak of Elara. He freezes, his eyes filling with tears. "Where did you...?" He looks at the locket, then at the Sphere. "I was going to destroy it all just to see her again." Together, you use the cores to gently nudge the timeline. In this new reality, the accident never happened. You see a vision of Thorne and Elara in a sun-drenched park. You have saved the world, and a family. You step into the light, finally at peace.',
            options: { 'play again': 'core.start' }
        },
        paradox_ending: {
            text: 'The world shatters. Reality itself unravels as the paradox score reaches critical mass. You are lost in the void between moments, a ghost in a timeline that never was.',
            options: { 'restart': 'core.start' }
        }
    },
    dino: {
        intro: {
            text: 'The air is thick with humidity and the scent of damp earth. You stand in a world of giants. Towering ferns block the sun, and the distant roar of a predator echoes through the valley. To your left is a field of "tall grass", and to your right, the "ancient ruins". A "murky swamp" lies ahead.',
            options: {
                'enter tall grass': 'dino.tall_grass',
                'ancient ruins': 'dino.ancient_ruins',
                'murky swamp': 'dino.swamp',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is twice your height and razor-sharp. Every step you take creates a rustle. You can "move carefully", "listen", or "search ground".',
            options: {
                'move carefully': 'dino.tall_grass_move',
                'listen': () => {
                    lastResponse = noiseLevel > 1 ? "A predator is tracking your noise!" : "It's relatively quiet.";
                    return 'dino.tall_grass';
                },
                'search ground': 'dino.find_locket',
                'leave': 'dino.intro'
            }
        },
        tall_grass_move: {
            text: 'You push forward. The rustling continues.',
            onEnter: () => {
                noiseLevel++;
                if (noiseLevel > 3) {
                    navigateToState('dino.tall_grass_fail');
                }
            },
            options: {
                'move forward': 'dino.tall_grass_move',
                'search ground': 'dino.find_locket',
                'leave': 'dino.intro'
            }
        },
        tall_grass_fail: {
            text: 'The rustling was too loud. A pack of Utahraptors bursts from the grass. You never stood a chance.',
            options: { 'restart': 'core.start' }
        },
        find_locket: {
            text: 'Half-buried in the mud, you find a small silver locket. You open it and see a holographic photo of a young girl.',
            options: {
                'take locket': () => {
                    if (!hasItem("Elara's Locket")) {
                        inventory.push("Elara's Locket");
                        journal.push("Found Elara's locket in the prehistoric era.");
                    }
                    return 'dino.intro';
                },
                'leave': 'dino.intro'
            }
        },
        ancient_ruins: {
            text: 'A stone altar in the center poses a riddle: "I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I?"',
            puzzle: {
                answer: 'echo',
                successResponse: 'The altar glows, revealing a core.',
                nextState: 'dino.core_acquired'
            },
            options: { 'leave': 'dino.intro' }
        },
        core_acquired: {
            text: 'You have acquired the Temporal Core (Dino).',
            onEnter: () => { if (!hasItem('Temporal Core (Dino)')) inventory.push('Temporal Core (Dino)'); },
            options: { 'leave': 'dino.intro' }
        },
        swamp: {
            text: 'The swamp is a treacherous mire. A "weeping tree" oozes a thick, glowing sap. You also see a "pulsating crystal" in the center of a pool.',
            options: {
                'collect prehistoric sap': () => {
                    if (!hasItem('Prehistoric Sap')) {
                        inventory.push('Prehistoric Sap');
                        lastResponse = "You collect the glowing sap.";
                    }
                    return 'dino.swamp';
                },
                'take crystal': () => {
                    if (!hasItem('Pulsating Crystal')) {
                        inventory.push('Pulsating Crystal');
                        lastResponse = "You retrieve the Pulsating Crystal.";
                    }
                    return 'dino.swamp';
                },
                'leave': 'dino.intro'
            }
        }
    },
    past: {
        intro: {
            text: 'A medieval marketplace. You see a "blacksmith", a "tavern", and an "alchemist shop". The "monastery" sits on the hill.',
            options: {
                'blacksmith': 'past.blacksmith',
                'tavern': 'past.tavern',
                'alchemist shop': 'past.alchemist',
                'visit monastery': () => {
                    if (rumorsCollected.includes('singer') && rumorsCollected.includes('innkeeper')) {
                        return 'past.monastery';
                    }
                    return 'past.monastery_locked';
                },
                'return to sphere': 'core.sphere'
            }
        },
        monastery_locked: {
            text: 'The guards won\'t let a stranger in. You need rumors from the tavern.',
            options: { 'back': 'past.intro' }
        },
        tavern: {
            text: 'The tavern is full of life. "talk to singer", "talk to innkeeper".',
            options: {
                'talk to singer': 'past.singer',
                'talk to innkeeper': 'past.innkeeper',
                'leave': 'past.intro'
            }
        },
        singer: {
            text: '"The man with glowing eyes... he searches for a daughter lost in time," she whispers.',
            onEnter: () => { if (!rumorsCollected.includes('singer')) rumorsCollected.push('singer'); },
            options: {
                'thank her': () => {
                    journal.push("The stranger is looking for his daughter.");
                    return 'past.tavern';
                }
            }
        },
        innkeeper: {
            text: '"The alchemist only speaks to those who know the golden word," the innkeeper winks.',
            onEnter: () => { if (!rumorsCollected.includes('innkeeper')) rumorsCollected.push('innkeeper'); },
            options: {
                'buy ale': () => {
                    memory.push('Aurum');
                    journal.push("The alchemist's password is 'Aurum'.");
                    return 'past.tavern';
                }
            }
        },
        alchemist: {
            text: 'The alchemist looks up. "Password?"',
            options: {
                'say Aurum': () => {
                    if (memory.includes('Aurum')) {
                        if (!hasItem('Temporal Dust')) inventory.push('Temporal Dust');
                        lastResponse = "He gives you 'Temporal Dust'.";
                        return 'past.intro';
                    }
                    lastResponse = "He ignores you.";
                    return 'past.alchemist';
                },
                'leave': 'past.intro'
            }
        },
        monastery: {
            text: 'The monastery library. A "hidden chamber" is visible behind a shelf.',
            options: {
                'enter hidden chamber': 'past.hidden_chamber',
                'search for core': 'past.library_puzzle',
                'leave': 'past.intro'
            }
        },
        hidden_chamber: {
            text: 'Dr. Thorne\'s study. A note: "The Temporal Constant is 1.618. I must save my daughter."',
            onEnter: () => {
                if (!journal.includes("Dr. Thorne's daughter is Elara. Constant: 1.618"))
                    journal.push("Dr. Thorne's daughter is Elara. Constant: 1.618");
            },
            options: { 'leave': 'past.monastery' }
        },
        library_puzzle: {
            text: 'Riddle: "I have a spine but no bones. I have pages but no age. What am I?"',
            puzzle: {
                answer: 'book',
                successResponse: 'Core found.',
                nextState: 'past.core_acquired'
            }
        },
        core_acquired: {
            text: 'You have acquired the Temporal Core (Past).',
            onEnter: () => { if (!hasItem('Temporal Core (Past)')) inventory.push('Temporal Core (Past)'); },
            options: { 'leave': 'past.monastery' }
        },
        blacksmith: {
            text: 'The blacksmith has an "Ancient CPU".',
            options: {
                'trade for CPU': () => {
                    if (rumorsCollected.length >= 2) {
                        if (!hasItem('Ancient CPU')) inventory.push('Ancient CPU');
                        return 'past.intro';
                    }
                    lastResponse = "Collect more rumors first.";
                    return 'past.blacksmith';
                },
                'leave': 'past.intro'
            }
        }
    },
    future: {
        intro: {
            text: 'A neon city. "cyber market", "tech lab", "ai tower".',
            options: {
                'cyber market': 'future.cyber_market',
                'tech lab': 'future.tech_lab',
                'approach tower': 'future.ai_tower',
                'return to sphere': 'core.sphere'
            }
        },
        cyber_market: {
            text: 'Trade "Ancient CPU" for "data spike".',
            options: {
                'trade CPU for spike': () => {
                    if (removeItem('Ancient CPU')) {
                        inventory.push('data spike');
                        return 'future.cyber_market';
                    }
                    lastResponse = "No CPU.";
                    return 'future.cyber_market';
                },
                'leave': 'future.intro'
            }
        },
        tech_lab: {
            text: 'A fabricator is here. Commands: craft "stabilizing agent", craft "temporal stabilizer".',
            options: { 'leave': 'future.intro' }
        },
        ai_tower: {
            text: 'AI Tower security gates.',
            options: {
                'use data spike': () => {
                    if (hasItem('data spike')) return 'future.gate_1';
                    lastResponse = "Need data spike.";
                    return 'future.ai_tower';
                },
                'leave': 'future.intro'
            }
        },
        gate_1: {
            text: 'GATE 1: SEQUENCE. 2, 3, 5, 7, 11, 13... ?',
            puzzle: {
                answer: '17',
                successResponse: 'Passed Gate 1.',
                nextState: 'future.gate_2'
            }
        },
        gate_2: {
            text: 'GATE 2: FIBONACCI. 1, 1, 2, 3, 5... ?',
            puzzle: {
                answer: '8',
                successResponse: 'Passed Gate 2.',
                nextState: 'future.gate_3'
            }
        },
        gate_3: {
            text: 'GATE 3: THE CONSTANT. (Look in the past library)',
            puzzle: {
                answer: '1.618',
                successResponse: 'Core ejected.',
                nextState: 'future.core_acquired'
            }
        },
        core_acquired: {
            text: 'You have acquired the Temporal Core (Future).',
            onEnter: () => { if (!hasItem('Temporal Core (Future)')) inventory.push('Temporal Core (Future)'); },
            options: { 'leave': 'future.intro' }
        }
    }
};
