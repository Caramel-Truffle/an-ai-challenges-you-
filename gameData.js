const gameData = {
    core: {
        start: {
            text: 'The Chronos Sphere sits before you, pulsating with an erratic rhythm. A holographic interface flickers: "UNAUTHORIZED ACCESS DETECTED. INITIALIZING SECURITY LOCK." A voice echoes: "If you wish to command time, you must first prove you understand its foundation. Calibrate the Sphere with the first four digits of the eternal ratio (Pi)." To proceed, you must provide the calibration code.',
            puzzle: {
                answer: '3141',
                successResponse: 'Calibration successful. The Sphere hums with a harmonious frequency.',
                nextState: 'core.sphere'
            }
        },
        sphere: {
            text: 'The Chronos Sphere is now calibrated. It acts as a focal point for temporal travel. You can sense three distinct eras echoing within its crystalline depths: the prehistoric past, the medieval era, and the distant future. Where will you focus your intent?',
            options: {
                'prehistoric focus': 'dino.intro',
                'medieval focus': 'past.intro',
                'future focus': 'future.intro',
                'activate cores': () => {
                    const hasCores = window.state.inventory.includes("Temporal Core (Dino)") &&
                                     window.state.inventory.includes("Temporal Core (Past)") &&
                                     window.state.inventory.includes("Temporal Core (Future)");
                    if (hasCores) return 'future.antagonist_encounter';
                    return 'core.sphere';
                }
            }
        },
        vortex: {
            text: 'You are caught in the Temporal Vortex, the chaotic space between eras. Reality is a blur of shifting timelines. You must synchronize your temporal signature with the destination era to stabilize the transition. Use the "SYNC" command or click the stabilization link below.',
            options: {
                'sync signature': () => {
                    window.state.syncLevel = Math.min(100, window.state.syncLevel + 25);
                    if (window.state.syncLevel >= 100) {
                        const target = window.state.gameState === 'core.vortex' ? (window.state.prevState || 'core.sphere') : window.state.gameState;
                        window.state.syncLevel = 0;
                        return target;
                    }
                    return 'core.vortex';
                },
                'continue': () => {
                    if (window.state.syncLevel >= 100) {
                        const target = window.state.gameState === 'core.vortex' ? (window.state.prevState || 'core.sphere') : window.state.gameState;
                        window.state.syncLevel = 0;
                        return target;
                    }
                    return 'core.vortex';
                },
                'return to hub': 'core.sphere'
            }
        },
        paradox_ending: {
            text: 'The timeline shatters. Your actions have created a paradox too great for reality to sustain. You are lost in the white void of non-existence.',
            options: { 'restart': 'core.start' }
        },
        master_of_time_ending: {
            text: 'With Elara\'s locket and the Stabilizing Agent in hand, you confront Dr. Thorne. The sight of the locket breaks his resolve. Together, you use the agent to stabilize the Chronos Sphere. The timeline ripples and settles. Thorne is reunited with Elara in a stable reality, and you have become a True Master of Time, a guardian of the tapestry of history.',
            options: { 'play again': 'core.start' }
        }
    },
    dino: {
        intro: {
            text: 'The air is thick with humidity and the scent of damp earth. Towering ferns and strange, colossal flora surround you. A distant roar shakes the ground. You have arrived in the Prehistoric Era. A dense field of tall grass lies ahead, and a murky swamp beckons to the west.',
            options: {
                'enter tall grass': 'dino.tall_grass',
                'explore swamp': 'dino.swamp',
                'medieval jump': 'past.intro',
                'future jump': 'future.intro',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The prehistoric grass is twice your height. Every movement feels loud. You must move carefully to avoid detection. You can "listen" to the surroundings or move "forward".',
            options: {
                'move forward': 'dino.tall_grass_move',
                'listen': 'listen',
                'leave': 'dino.intro'
            }
        },
        tall_grass_move: {
            text: 'You push through the thick stalks. Rustling sounds echo from the side.',
            options: {
                'move left': 'dino.find_locket',
                'move right': 'dino.predator_nearby',
                'move forward': 'dino.tall_grass_move'
            },
            onEnter: () => {
                window.state.noiseLevel++;
                if (window.state.noiseLevel > 3) {
                    navigateToState('dino.tall_grass_fail');
                }
            }
        },
        predator_nearby: {
            text: 'A low growl vibrates through your chest. Something big is right next to you.',
            options: {
                'freeze': 'dino.tall_grass_move',
                'run left': 'dino.tall_grass_move',
                'run right': 'dino.tall_grass_fail'
            },
            onEnter: () => {
                window.state.noiseLevel++;
            }
        },
        find_locket: {
            text: 'You stumble into a small clearing. Half-buried in the mud is a silver locket. It seems impossible in this era.',
            options: {
                'take locket': 'dino.locket_acquired',
                'leave': 'dino.intro'
            }
        },
        locket_acquired: {
            text: 'You pry the locket from the mud. It is engraved with the name "Elara". A holographic image of a young girl flickers briefly when you touch it.',
            onEnter: () => {
                if (!window.state.inventory.includes("Elara's Locket")) {
                    window.state.inventory.push("Elara's Locket");
                }
                if (!window.state.journal.includes("Found Elara's Locket in the prehistoric era.")) {
                    window.state.journal.push("Found Elara's Locket in the prehistoric era.");
                }
            },
            options: { 'leave': 'dino.intro' }
        },
        tall_grass_fail: {
            text: 'Your noise has attracted a predator. A Utahraptor leaps from the grass, its talons gleaming. Your journey ends here.',
            options: { 'restart': 'core.start' }
        },
        swamp: {
            text: 'The swamp is a graveyard of ancient giants. A massive skeletal remains of a long-necked dinosaur provides a path across the murky water. A pulsating light glows within its eye socket.',
            options: {
                'swing across': 'dino.swamp_success',
                'collect sap': 'dino.collect_sap',
                'leave': 'dino.intro'
            }
        },
        collect_sap: {
            text: 'A nearby tree oozes a thick, golden sap. It feels warm and highly reactive.',
            onEnter: () => {
                if (!window.state.inventory.includes("Prehistoric Sap")) {
                    window.state.inventory.push("Prehistoric Sap");
                }
            },
            options: { 'back': 'dino.swamp' }
        },
        swamp_success: {
            text: 'You swing across and retrieve the Pulsating Crystal from the skeleton. It hums with a powerful prehistoric energy.',
            onEnter: () => {
                if (!window.state.inventory.includes("Temporal Core (Dino)")) {
                    window.state.inventory.push("Temporal Core (Dino)");
                }
            },
            options: { 'leave': 'dino.intro' }
        }
    },
    past: {
        intro: {
            text: 'The smell of woodsmoke and roasting meat fills the air. You are in a medieval market. Knights and peasants bustle about. A secluded monastery stands on the hill, and an alchemist\'s shop is tucked in a narrow alley.',
            options: {
                'visit monastery': 'past.monastery_gate',
                'visit alchemist': 'past.alchemist_shop',
                'visit tavern': 'past.tavern',
                'dino jump': 'dino.intro',
                'future jump': 'future.intro',
                'return to sphere': 'core.sphere'
            }
        },
        monastery_gate: {
            text: 'The monastery is quiet. A heavy stone door at the back is sealed with a complex mechanical lock. A sequence of three digits is required to pass.',
            puzzle: {
                answer: '161',
                successResponse: 'The mechanism clicks. The Golden Ratio was the key.',
                nextState: 'past.hidden_chamber'
            },
            options: { 'leave': 'past.intro' }
        },
        hidden_chamber: {
            text: 'Inside the chamber, you find a collection of journals belonging to Dr. Aris Thorne. He was obsessed with the Golden Ratio and its connection to temporal stability.',
            onEnter: () => {
                if (!window.state.journal.includes("Dr. Thorne lost his daughter, Elara, in a temporal accident. He seeks to rewrite that moment.")) {
                    window.state.journal.push("Dr. Thorne lost his daughter, Elara, in a temporal accident. He seeks to rewrite that moment.");
                }
                if (!window.state.inventory.includes("Temporal Core (Past)")) {
                    window.state.inventory.push("Temporal Core (Past)");
                }
            },
            options: { 'leave': 'past.intro' }
        },
        alchemist_shop: {
            text: 'The alchemist is a man of secrets. "Looking for stability?" he asks. "I can synthesize an agent, but I need ingredients from throughout time."',
            options: {
                'ask about agent': () => {
                    if (window.state.inventory.includes("Prehistoric Sap") && window.state.memory.includes("AURUM")) {
                        window.state.inventory.push("Stabilizing Agent");
                        return 'past.synthesis_success';
                    }
                    return 'past.synthesis_fail';
                },
                'leave': 'past.intro'
            }
        },
        synthesis_success: {
            text: 'Using the Prehistoric Sap and his secret knowledge of "AURUM", the alchemist creates a Stabilizing Agent.',
            options: { 'leave': 'past.intro' }
        },
        synthesis_fail: {
            text: 'The alchemist shakes his head. "You lack the catalyst or the password. Listen to the whispers in the tavern."',
            options: { 'leave': 'past.intro' }
        },
        tavern: {
            text: 'The tavern is loud. A group of knights are whispering in the corner.',
            options: {
                'eavesdrop': 'past.eavesdrop',
                'leave': 'past.intro'
            }
        },
        eavesdrop: {
            text: 'You hear a knight mention that the alchemist\'s secret password is the Latin word for gold: "AURUM".',
            onEnter: () => {
                if (!window.state.memory.includes("AURUM")) {
                    window.state.memory.push("AURUM");
                }
            },
            options: { 'leave': 'past.intro' }
        }
    },
    future: {
        intro: {
            text: 'A city of chrome and neon. Drones buzz overhead. The AI Tower dominates the skyline, and a high-tech laboratory is hidden in the market district.',
            options: {
                'approach AI tower': 'future.ai_tower',
                'visit tech lab': 'future.tech_lab',
                'dino jump': 'dino.intro',
                'medieval jump': 'past.intro',
                'return to sphere': 'core.sphere'
            }
        },
        ai_tower: {
            text: 'The AI Tower is guarded by a multi-stage security firewall. Stage 1: "Enter the smallest prime number greater than 11."',
            puzzle: {
                answer: '13',
                successResponse: 'Firewall Stage 1 bypassed.',
                nextState: 'future.hacking_stage_2'
            },
            options: { 'leave': 'future.intro' }
        },
        hacking_stage_2: {
            text: 'Stage 2: "The next number in the sequence: 1, 1, 2, 3, 5..."',
            puzzle: {
                answer: '8',
                successResponse: 'Firewall Stage 2 bypassed.',
                nextState: 'future.hacking_stage_3'
            }
        },
        hacking_stage_3: {
            text: 'Stage 3: "A square number whose digits sum to 9 (between 30 and 40)."',
            puzzle: {
                answer: '36',
                successResponse: 'Firewall Stage 3 bypassed.',
                nextState: 'future.ai_core'
            }
        },
        ai_core: {
            text: 'You have breached the AI Core. A data log reveals the final security code: 793. You also find the last Temporal Core.',
            onEnter: () => {
                if (!window.state.inventory.includes("Temporal Core (Future)")) {
                    window.state.inventory.push("Temporal Core (Future)");
                }
                if (!window.state.journal.includes("The security code for the Chronos Sphere is 793.")) {
                    window.state.journal.push("The security code for the Chronos Sphere is 793.");
                }
            },
            options: { 'leave': 'future.intro' }
        },
        tech_lab: {
            text: 'The lab contains advanced equipment for temporal stabilization. "Enter the final security code to activate the core sync."',
            puzzle: {
                answer: '793',
                successResponse: 'Security code accepted. The Chronos Sphere is ready for the final confrontation.',
                nextState: 'future.ready_for_end'
            },
            options: { 'leave': 'future.intro' }
        },
        ready_for_end: {
            text: 'The Chronos Sphere is fully prepared. You have all three cores. Return to the hub to face Dr. Thorne.',
            options: { 'return to hub': 'core.sphere' }
        },
        antagonist_encounter: {
            text: 'Dr. Thorne appears in a flash of blue light. "You have meddled enough!" he shouts. If you have the cores and the motive, you can reason with him. Otherwise, he will cast you into the void.',
            options: {
                'reason with him': () => {
                    const hasCores = window.state.inventory.includes("Temporal Core (Dino)") &&
                                     window.state.inventory.includes("Temporal Core (Past)") &&
                                     window.state.inventory.includes("Temporal Core (Future)");
                    const knowsMotive = window.state.journal.some(j => j.includes("Elara"));
                    if (hasCores && knowsMotive && window.state.inventory.includes("Elara's Locket")) {
                        return 'core.master_of_time_ending';
                    }
                    return 'core.paradox_ending';
                },
                'fight': 'core.paradox_ending'
            }
        }
    }
};
