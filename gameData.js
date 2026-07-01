const gameData = {
    core: {
        start: {
            text: 'You awaken in a white, sterile chamber. In the center, the Chronos Sphere pulses with an erratic, crimson light. A console nearby flickers with a geometric symbol—a circle. A mechanical voice booms: "Temporal calibration required. Enter the fundamental constant of the circle to initialize."',
            puzzle: {
                answer: '3141',
                successResponse: 'Calibration successful. The Sphere settles into a steady, sapphire glow.',
                nextState: 'core.sphere'
            }
        },
        sphere: {
            text: 'The Chronos Sphere is fully active. You feel the pull of different eras. Which period will you focus on?',
            options: {
                'prehistoric': 'dino.intro',
                'medieval': 'past.intro',
                'future': 'future.intro'
            }
        },
        vortex: {
            text: 'You are suspended in a swirling tunnel of light and shadow—the Temporal Vortex. The transition is violent; your temporal signature is out of sync. You must "sync" your frequency to stabilize.',
            options: {
                'sync': 'core.vortex_sync'
            }
        },
        vortex_sync: {
            text: 'The colors around you are still shifting erratically. You need to reach 100% synchronization.',
            options: {
                'sync': 'core.vortex_sync'
            }
        },
        master_of_time_ending: {
            text: 'With Elara\'s locket in hand and the Stabilizing Agent in the Sphere, the timeline doesn\'t just reset—it heals. You see Dr. Thorne in the distance, no longer a desperate antagonist, but a man reunited with his daughter. You have mastered time itself, ensuring a future where the accident never happened. You are the Guardian of Chronos.',
            options: { 'play again': 'core.start' }
        },
        paradox_ending: {
            text: 'The paradox score reaches critical levels. Reality shatters like glass around you. You are lost in the static between moments. The timeline has unraveled.',
            options: { 'start over': 'core.start' }
        }
    },
    dino: {
        intro: {
            text: 'The air is thick with the scent of wet earth and primal growth. You stand at the edge of a vast prehistoric swamp.',
            options: {
                'enter tall grass': 'dino.find_locket',
                'collect sap': 'dino.sap_acquired',
                'return to sphere': 'core.sphere'
            }
        },
        find_locket: {
            text: 'You move through the tall grass. It\'s a maze. After several turns, you spot a silver object half-buried in the mud.',
            options: {
                'take it': 'dino.locket_found',
                'leave': 'dino.intro'
            }
        },
        locket_found: {
            text: 'You brush off the mud. It\'s a locket with the name "Elara" engraved on it. A holographic image of a smiling girl flickers briefly.',
            onEnter: () => {
                if (!window.state.inventory.includes("Elara's Locket")) {
                    window.state.inventory.push("Elara's Locket");
                    window.state.inventory.push("Clue: The girl in the locket is Elara.");
                }
            },
            options: { 'leave': 'dino.intro' }
        },
        sap_acquired: {
            text: 'You collect the glowing, amber sap from a prehistoric tree. It pulses with life energy.',
            onEnter: () => {
                if (!window.state.inventory.includes("Prehistoric Sap")) {
                    window.state.inventory.push("Prehistoric Sap");
                }
            },
            options: { 'leave': 'dino.intro' }
        }
    },
    past: {
        intro: {
            text: 'The bustling sounds of a medieval market surround you. To the north, a secluded monastery sits on a hill. To the south, an alchemist\'s workshop.',
            options: {
                'visit monastery': 'past.monastery_intro',
                'visit alchemist': 'past.alchemist_intro',
                'return to sphere': 'core.sphere'
            }
        },
        monastery_intro: {
            text: 'The monastery is quiet. A heavy iron gate blocks the inner sanctum. A stone plaque depicts the "Divine Proportion". A numeric keypad awaits a three-digit code.',
            puzzle: {
                answer: '161',
                successResponse: 'The gate creaks open, revealing the Abbot\'s private study.',
                onSuccess: () => {
                    window.state.inventory.push("Note: Dr. Thorne's real name is Aris Thorne.");
                },
                nextState: 'past.monastery_study'
            },
            options: { 'leave': 'past.intro' }
        },
        monastery_study: {
            text: 'The study is filled with blueprints of the Chronos Sphere. You find a letter addressed to "Elara".',
            options: { 'leave': 'past.intro' }
        },
        alchemist_intro: {
            text: 'The alchemist is brewing a complex concoction. "I can stabilize your essence," he says, "but I need the life-blood of the ancient world."',
            options: {
                'give sap': 'past.alchemist_success',
                'leave': 'past.intro'
            }
        },
        alchemist_success: {
            text: 'He mixes the Prehistoric Sap with his reagents. "Take this," he says, handing you a shimmering vial. "It will anchor your soul in time."',
            onEnter: () => {
                if (window.state.inventory.includes("Prehistoric Sap")) {
                    window.state.inventory = window.state.inventory.filter(i => i !== "Prehistoric Sap");
                    window.state.inventory.push("Stabilizing Agent");
                }
            },
            options: { 'leave': 'past.intro' }
        }
    },
    future: {
        intro: {
            text: 'Neon lights blind you. Drones buzz overhead. You stand before the massive AI Tower.',
            options: {
                'hack tower': 'future.hack_node_1',
                'return to sphere': 'core.sphere'
            }
        },
        hack_node_1: {
            text: 'Security Node 1. Enter the first single-digit composite number.',
            puzzle: {
                answer: '4',
                successResponse: 'Node 1 bypassed.',
                nextState: 'future.hack_node_2'
            },
            options: { 'leave': 'future.intro' }
        },
        hack_node_2: {
            text: 'Security Node 2. Enter the 10th number in the Fibonacci sequence (starting 0, 1, 1...).',
            puzzle: {
                answer: '34',
                successResponse: 'Tower security neutralized.',
                nextState: 'future.core_chamber'
            },
            options: { 'leave': 'future.intro' }
        },
        core_chamber: {
            text: 'You stand at the center of the future\'s power. A final terminal allows you to stabilize the timeline if you have the right components.',
            options: {
                'finalize timeline': () => {
                    if (window.state.inventory.includes("Elara's Locket") && window.state.inventory.includes("Stabilizing Agent")) {
                        return 'core.master_of_time_ending';
                    }
                    return 'core.sphere';
                },
                'leave': 'future.intro'
            }
        },
        antagonist_encounter: {
            text: 'Dr. Thorne appears in a shimmer of light. "You don\'t understand," he pleads. "I\'m just trying to save her." He sees the locket in your hand.',
            options: {
                'reason with him': () => {
                    if (window.state.inventory.includes("Elara's Locket")) {
                        return 'core.master_of_time_ending';
                    }
                    return 'core.paradox_ending';
                }
            }
        }
    }
};
