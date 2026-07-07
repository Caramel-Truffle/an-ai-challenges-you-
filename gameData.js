const gameData = {
    core: {
        start: {
            text: 'You stand before the Chronos Sphere, a pulsating crystalline artifact. A voice echoes: "To unlock the currents of time, you must first calibrate the hub. Enter the constant of the circle."',
            puzzle: {
                answer: '3141',
                successResponse: 'The Sphere hums in harmony. The timeline is now accessible.',
                successState: 'core.sphere',
                failResponse: 'A jarring dissonance rings out. The calibration failed.'
            }
        },
        sphere: {
            text: 'The Sphere is active. You can now travel to different eras. Where will you go?',
            options: {
                'prehistoric era': 'dino.intro',
                'medieval era': 'past.intro',
                'cyberpunk future': 'future.intro'
            }
        },
        vortex: {
            text: 'You are caught in a temporal vortex! The transition between eras is unstable. You must "sync" your temporal signature to proceed to your destination.',
            options: {
                'sync': 'core.vortex_sync'
            }
        },
        vortex_sync: {
            text: () => {
                if (window.state.syncLevel < 100) {
                    return `Your sync level is at ${window.state.syncLevel}%. The energies around you are still turbulent. Keep syncing.`;
                } else {
                    return 'Your temporal signature is perfectly aligned. The path forward is clear.';
                }
            },
            options: {
                'sync': 'core.vortex_sync',
                'proceed': () => window.state.syncLevel >= 100 ? window.state.destination : 'core.vortex_sync'
            }
        },
        paradox_ending: {
            text: 'The timeline shatters. Your existence is erased by the weight of a thousand paradoxes.',
            options: { 'restart': 'core.reset' }
        },
        reset: {
            onEnter: () => location.reload()
        }
    },
    dino: {
        intro: {
            text: 'The air is hot and humid. Massive ferns tower over you. You are in the prehistoric era. You see tall grass to your right, a volcanic ridge to your left, and ancient ruins in the distance.',
            options: {
                'enter tall grass': 'dino.tall_grass',
                'volcanic ridge': 'dino.ridge',
                'ancient ruins': 'dino.ruins',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is higher than your head. You can hear something large moving nearby. Which way?',
            options: {
                'forward': 'dino.grass_2',
                'back': 'dino.intro'
            }
        },
        grass_2: {
            text: 'You push deeper into the grass. The rustling is closer. Where next?',
            options: {
                'forward': 'dino.grass_3',
                'left': 'dino.predator',
                'back': 'dino.tall_grass'
            }
        },
        grass_3: {
            text: 'You are now deep in the thicket. A small glint catches your eye to the right.',
            options: {
                'right': 'dino.grass_4',
                'forward': 'dino.predator',
                'back': 'dino.grass_2'
            }
        },
        grass_4: {
            text: 'Almost there. The glint is coming from a clearing just a bit further right.',
            options: {
                'right': 'dino.find_locket',
                'left': 'dino.grass_3',
                'back': 'dino.grass_3'
            }
        },
        find_locket: {
            text: 'In a small patch of sunlight, you find a tarnished silver locket. It bears the name "Elara".',
            options: {
                'take it': 'dino.locket_acquired',
                'leave': 'dino.intro'
            }
        },
        locket_acquired: {
            text: 'You have Elara\'s locket. It feels strangely heavy.',
            onEnter: () => {
                if (!window.state.inventory.includes("Elara's Locket")) {
                    window.state.inventory.push("Elara's Locket");
                    window.state.journal.push("Found Elara's locket in the prehistoric era.");
                }
            },
            options: { 'leave': 'dino.intro' }
        },
        predator: {
            text: 'A Utahraptor leaps from the shadows! You have no time to react.',
            options: { 'restart': 'core.reset' }
        },
        ridge: {
            text: 'From the ridge, you see a weeping tree oozing a thick, amber-colored sap.',
            options: {
                'collect prehistoric sap': 'dino.sap_acquired',
                'leave': 'dino.intro'
            }
        },
        sap_acquired: {
            text: 'You collect the glowing sap. It hums with temporal energy.',
            onEnter: () => {
                if (!window.state.inventory.includes("Prehistoric Sap")) {
                    window.state.inventory.push("Prehistoric Sap");
                }
            },
            options: { 'leave': 'dino.intro' }
        },
        ruins: {
            text: 'You find ancient ruins. A stone altar reads: "I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I?"',
            puzzle: {
                answer: 'an echo',
                successResponse: 'The altar glows, revealing a gem.',
                successState: 'dino.core_acquired'
            },
            options: { 'leave': 'dino.intro' }
        },
        core_acquired: {
            text: 'You have found the Temporal Core (Dino).',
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
            text: 'Cobblestones and the smell of roasting meat. You are in a medieval town. You see a monastery up the hill and an alchemist shop in a narrow alley.',
            options: {
                'monastery': 'past.monastery_gate',
                'alchemist': 'past.alchemist',
                'return to sphere': 'core.sphere'
            }
        },
        monastery_gate: {
            text: 'A heavy iron gate bars the way. A numeric keypad seems to have been grafted onto the lock. A inscription reads: "The Golden Ratio is the key (first three digits)."',
            puzzle: {
                answer: '161',
                successResponse: 'The gate creaks open.',
                successState: 'past.monastery_inner',
                failResponse: 'The lock remains motionless.'
            },
            options: { 'leave': 'past.intro' }
        },
        monastery_inner: {
            text: 'Inside the monastery library, you find a chest with a nameplate: "Dr. Aris Thorne". It requires a password. Clue: "I have a spine but no bones..."',
            puzzle: {
                answer: 'a book',
                successResponse: 'The chest opens, revealing a temporal core.',
                successState: 'past.core_acquired'
            },
            options: { 'leave': 'past.intro' }
        },
        core_acquired: {
            text: 'You have found the Temporal Core (Past). A journal entry mentions Dr. Thorne\'s daughter, Elara.',
            onEnter: () => {
                if (!window.state.inventory.includes("Temporal Core (Past)")) {
                    window.state.inventory.push("Temporal Core (Past)");
                    window.state.journal.push("Dr. Thorne was a scientist trying to save his daughter, Elara.");
                }
            },
            options: { 'leave': 'past.intro' }
        },
        alchemist: {
            text: 'The alchemist eyes you. "You look like you\'ve traveled far. If you seek the stabilizer, you must know the secret word."',
            options: {
                'say "aurum"': 'past.secret_room',
                'ask for work': 'past.intro',
                'leave': 'past.intro'
            }
        },
        secret_room: {
            text: 'He nods and leads you to a back room. "So you are one of us. Take this, it will help stabilize your jumps."',
            options: {
                'take agent': 'past.agent_acquired',
                'leave': 'past.intro'
            }
        },
        agent_acquired: {
            text: 'You have acquired the Stabilizing Agent.',
            onEnter: () => {
                if (!window.state.inventory.includes("Stabilizing Agent")) {
                    window.state.inventory.push("Stabilizing Agent");
                }
            },
            options: { 'leave': 'past.intro' }
        }
    },
    future: {
        intro: {
            text: 'Chrome and neon. You are in a cyberpunk future. An AI tower looms in the distance.',
            options: {
                'approach tower': 'future.ai_tower',
                'return to sphere': 'core.sphere'
            }
        },
        ai_tower: {
            text: 'Security Node 1. Enter the first single-digit composite number.',
            puzzle: {
                answer: '4',
                successState: 'future.node_2'
            },
            options: { 'leave': 'future.intro' }
        },
        node_2: {
            text: 'Security Node 2. Enter the 10th number in the Fibonacci sequence (starting 0, 1, 1...).',
            puzzle: {
                answer: '34',
                successState: 'future.core_acquired'
            },
            options: { 'leave': 'future.intro' }
        },
        core_acquired: {
            text: 'You have retrieved the Temporal Core (Future). The systems are alert!',
            onEnter: () => {
                if (!window.state.inventory.includes("Temporal Core (Future)")) {
                    window.state.inventory.push("Temporal Core (Future)");
                }
            },
            options: { 'leave': 'future.intro' }
        },
        antagonist_encounter: {
            text: 'Dr. Thorne is here. "You don\'t understand! I need those cores to save Elara!" He traps you in a time loop.',
            options: { 'restart': 'core.reset' }
        }
    },
    rifts: {
        rift_1: {
            text: 'The timeline is bleeding. You are in a prehistoric jungle, but futuristic billboards flicker in the sky.',
            options: { 'move forward': 'rifts.rift_2' }
        },
        rift_2: {
            text: 'The medieval town is overgrown with giant moss. A T-Rex wanders the market.',
            options: { 'move forward': 'rifts.rift_3' }
        },
        rift_3: {
            text: 'The future city is crumbling into the past. Dr. Thorne stands before the Chronos Sphere.',
            options: { 'confront Thorne': 'rifts.final_encounter' }
        },
        final_encounter: {
            text: () => {
                const hasLocket = window.state.inventory.includes("Elara's Locket");
                const hasAgent = window.state.inventory.includes("Stabilizing Agent");
                if (hasLocket && hasAgent) {
                    return 'You show Dr. Thorne the locket. He breaks down in tears. "Elara..." Using the Stabilizing Agent, you help him stabilize his daughter\'s personal timeline without destroying reality.';
                } else {
                    return 'You try to stop Thorne, but without the right components, the Chronos Sphere overloads.';
                }
            },
            options: {
                'complete journey': () => {
                    const hasLocket = window.state.inventory.includes("Elara's Locket");
                    const hasAgent = window.state.inventory.includes("Stabilizing Agent");
                    return (hasLocket && hasAgent) ? 'rifts.master_ending' : 'core.paradox_ending';
                }
            }
        },
        master_ending: {
            text: 'You have become the Master of Time. Dr. Thorne and Elara are reunited in a stable timeline. You stand guard over the currents of history.',
            options: { 'play again': 'core.reset' }
        }
    }
};
