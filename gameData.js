const gameData = {
    core: {
        start: {
            text: 'The Chronos Sphere sits before you, pulsating with an erratic, crimson rhythm. A geometric circle symbol is etched onto the pedestal, accompanied by a single word: "Constant". To initialize the sphere and begin your journey, you must calibrate the temporal frequency. The voice echoes: "The circle holds the key to all cycles... find its heart to unlock the stream."',
            puzzle: {
                answer: '3141',
                successResponse: 'The sphere turns a brilliant, stable blue. "Calibration successful. Temporal stream stabilized."',
                nextState: 'core.sphere'
            }
        },
        room: {
            text: 'The white room hums. The Sphere is ready.',
            options: { 'touch sphere': 'core.sphere' }
        },
        sphere: {
            text: 'The Chronos Sphere is active. You can now bridge the gaps in time. Which era will you focus on?',
            options: {
                'prehistoric': 'dino.intro',
                'medieval': 'past.intro',
                'cyberpunk future': 'future.intro'
            }
        },
        vortex: {
            text: 'The world dissolves into a blinding kaleidoscope of light. You are caught in the temporal slipstream between eras. The Chronos Sphere vibrates violently; you must "sync" with the target frequency to arrive safely.',
            options: { 'sync': 'GLOBAL_COMMANDS.sync' }
        },
        vortex_sync: {
            text: () => `Synchronization: ${window.state.syncLevel}%. The colors are beginning to coalesce into a stable image. Keep syncing!`,
            options: { 'sync': 'GLOBAL_COMMANDS.sync' }
        },
        vortex_final: {
            text: 'The vortex shatters! You have successfully transitioned through the timestream.',
            options: { 'emerge': () => window.state.destination || 'core.sphere' }
        },
        end: {
            text: 'You insert the key into the pedestal. The Chronos Sphere flares with a brilliant light, and the room dissolves around you. You have escaped. But as you leave, you wonder if you could have done more.',
            options: { 'play again': 'core.start' }
        },
        master_of_time_ending: {
            text: 'You stand before the Sphere, not as a prisoner, but as its master. You have gathered the fragments of Dr. Thorne\'s life: his research, his daughter\'s locket, and the stabilizer he once dreamt of. As you activate the core, the timeline doesn\'t just reset—it heals. You see Thorne reunited with Elara in a corrected past. You have become a guardian of time itself.',
            options: { 'new game': 'core.start' }
        },
        paradox_ending: {
            text: 'The world around you shatters into a million crystalline fragments. Your meddling with time has created a paradox that has unraveled reality itself. You are lost in the void between moments.',
            options: { 'start over': 'core.start' }
        }
    },
    dino: {
        intro: {
            text: 'The air is thick with humidity and the smell of ozone. You stand in a lush, prehistoric jungle. Towering ferns and colossal flowers surround you. To your left is a murky swamp; to your right, a field of tall grass.',
            options: {
                'swamp': 'dino.swamp',
                'enter tall grass': 'dino.tall_grass',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'You enter a field of towering grass. You can hear rustling all around you. You need to be careful. Do you move "forward", "left", or "right"?',
            options: {
                'forward': 'dino.tall_grass_move',
                'left': 'dino.tall_grass_move',
                'right': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            }
        },
        tall_grass_move: {
            text: 'The grass brushes against you. Something is following you.',
            options: {
                'left': 'dino.predator_nearby',
                'right': 'dino.find_locket',
                'forward': 'dino.tall_grass_move'
            }
        },
        predator_nearby: {
            text: 'A low growl vibrates through the ground. A Utahraptor stalks ahead. If you move "forward", it will see you.',
            options: {
                'left': 'dino.tall_grass_move',
                'right': 'dino.find_locket',
                'forward': 'dino.tall_grass_fail'
            }
        },
        find_locket: {
            text: 'You emerge into a small, sunlit patch. There, half-buried in the soil, is a small silver locket. You open it and see a photo of a young girl. The back is engraved with "Elara".',
            options: { 'take it': 'dino.locket_acquired', 'leave': 'dino.intro' }
        },
        locket_acquired: {
            text: 'You take the locket. It feels strangely warm.',
            onEnter: () => {
                if (!inventory.includes("Elara's Locket")) inventory.push("Elara's Locket");
                if (!journal.includes("Found Elara's locket in the prehistoric era.")) journal.push("Found Elara's locket in the prehistoric era.");
            },
            options: { 'leave': 'dino.intro' }
        },
        tall_grass_fail: {
            text: 'The raptor pounces. You have no chance.',
            options: { 'start over': 'core.start' }
        },
        swamp: {
            text: 'Murky water and glowing fungi. A massive weeping tree oozes thick, amber-colored sap.',
            options: { 'collect sap': 'dino.sap_acquired', 'leave': 'dino.intro' }
        },
        sap_acquired: {
            text: 'You collect the Prehistoric Sap. It hums with raw energy.',
            onEnter: () => {
                if (!inventory.includes("Prehistoric Sap")) inventory.push("Prehistoric Sap");
            },
            options: { 'leave': 'dino.swamp' }
        }
    },
    past: {
        intro: {
            text: 'A bustling medieval marketplace. Cobblestones, woodsmoke, and the chatter of merchants. To the north stands a secluded monastery; to the south, an alchemist\'s shop.',
            options: {
                'monastery': 'past.monastery_intro',
                'alchemist': 'past.alchemist_shop',
                'tavern': 'past.tavern',
                'return to sphere': 'core.sphere'
            }
        },
        monastery_intro: {
            text: 'The monastery is silent. An iron gate blocks the path to the inner courtyard. A complex lock with three dials is built into the stone. A plaque reads: "The Divine Proportion—Three digits to unlock the sacred path."',
            puzzle: {
                answer: '161',
                successResponse: 'The gate creaks open, revealing the monastery grounds.',
                nextState: 'past.monastery_courtyard'
            }
        },
        monastery_courtyard: {
            text: 'Inside the courtyard, you find a small study. A nameplate on the desk reads: "Dr. Aris Thorne". A journal entry describes his grief over his daughter, Elara.',
            onEnter: () => {
                if (!journal.includes("Dr. Thorne sought refuge here. He lost Elara in an accident.")) journal.push("Dr. Thorne sought refuge here. He lost Elara in an accident.");
            },
            options: { 'leave': 'past.intro' }
        },
        alchemist_shop: {
            text: 'The alchemist, a wizened man, eyes you. "I can brew a Stabilizing Agent, but I need the sap of a primordial tree and a secret word to prove you are no common thief."',
            options: {
                'give sap': 'past.agent_success',
                'say "Aurum"': 'past.secret_room',
                'leave': 'past.intro'
            }
        },
        agent_success: {
            text: 'He takes the sap. "This will do perfectly." He hands you a vial of swirling, iridescent liquid.',
            onEnter: () => {
                if (inventory.includes("Prehistoric Sap")) {
                    inventory = inventory.filter(i => i !== "Prehistoric Sap");
                    inventory.push("Stabilizing Agent");
                } else {
                    lastResponse = "You don't have the sap.";
                }
            },
            options: { 'leave': 'past.intro' }
        },
        secret_room: {
            text: 'The alchemist nods and opens a hidden door. Inside, a book reveals: "The lead scientist of the future project is Thorne himself. He is the one trying to rewrite time."',
            onEnter: () => {
                if (!journal.includes("Dr. Thorne is the antagonist. He wants to save Elara.")) journal.push("Dr. Thorne is the antagonist. He wants to save Elara.");
            },
            options: { 'leave': 'past.intro' }
        },
        tavern: {
            text: 'A raucous tavern. You overhear knights talking about the alchemist\'s "Golden Word" (Aurum).',
            onEnter: () => {
                if (!memory.includes("Golden Word: Aurum")) memory.push("Golden Word: Aurum");
            },
            options: { 'leave': 'past.intro' }
        }
    },
    future: {
        intro: {
            text: 'Neon lights and chrome. Floating vehicles zoom past monolithic towers. The massive AI Tower looms in the distance.',
            options: {
                'ai tower': 'future.ai_tower',
                'tech lab': 'future.tech_lab',
                'return to sphere': 'core.sphere'
            }
        },
        ai_tower: {
            text: 'The tower\'s holographic security blocks the way. To bypass the first node, you must solve: "The only single-digit composite number whose square root is also its own sibling in prime order."',
            puzzle: {
                answer: '9',
                successResponse: 'Node 1 bypassed.',
                nextState: 'future.ai_node_2'
            }
        },
        ai_node_2: {
            text: 'Node 2: Entry sequence. "The 10th number in the Fibonacci sequence (starting 1, 1, 2...)"',
            puzzle: {
                answer: '55',
                successResponse: 'Node 2 bypassed. Accessing Core.',
                nextState: 'future.ai_core'
            }
        },
        ai_core: {
            text: 'In the AI Core, you find a temporal key. A log confirms: "Thorne has reached the rift. If you have the Agent and the Locket, you can stabilize the ending."',
            onEnter: () => {
                if (!inventory.includes("Temporal Key")) inventory.push("Temporal Key");
                window.state.redemptionPath = true;
            },
            options: { 'leave': 'future.intro' }
        },
        tech_lab: {
            text: 'A sterile lab. You can use the "Temporal Key" here to finalize your escape.',
            options: {
                'use key': () => {
                    if (inventory.includes("Temporal Key")) {
                        if (inventory.includes("Stabilizing Agent") && inventory.includes("Elara's Locket")) return 'core.master_of_time_ending';
                        return 'core.end';
                    }
                    lastResponse = "You need the Temporal Key.";
                    return 'future.tech_lab';
                },
                'leave': 'future.intro'
            }
        }
    }
};