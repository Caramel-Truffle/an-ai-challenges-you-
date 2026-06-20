const gameData = {
    core: {
        start: {
            text: 'You awaken in a sterile, white room. A single pedestal stands in the center, upon which rests a pulsating, crystalline sphere. A voice echoes: "The Chronos Sphere is your key and your prison. To escape, you must calibrate the temporal frequency." A geometric circle symbol is etched onto the pedestal.',
            puzzle: {
                answer: '3141',
                successResponse: 'The Sphere resonates at the frequency of Pi. The temporal link is established.',
                nextState: 'core.sphere'
            },
            options: {
                'look around': 'core.room'
            }
        },
        room: {
            text: 'The room is featureless, save for the pedestal. The walls hum with a faint energy.',
            options: {
                'approach pedestal': 'core.start'
            }
        },
        sphere: {
            text: 'The Chronos Sphere is active. You can feel the weight of three different eras pulling at your consciousness. Where will you focus your energy?',
            options: {
                'prehistoric era': 'dino.intro',
                'medieval era': 'past.intro',
                'cyberpunk future': 'future.intro'
            }
        },
        vortex: {
            text: () => `You are adrift in the Temporal Vortex. The transition between eras has destabilized your signature. You must SYNC to stabilize. Current Sync: ${window.state.syncLevel}%`,
            options: {
                'sync': 'core.vortex' // Handled by global command but also clickable
            }
        },
        vortex_sync: {
            text: 'The vortex stabilizes. Your destination crystallizes before you.',
            options: {
                'enter era': 'core.vortex_final'
            }
        },
        vortex_final: {
            text: 'You are ready to enter the era.',
            options: {
                'proceed': () => window.state.destination
            }
        },
        paradox_ending: {
            text: 'The timeline shatters. Your existence is erased by the weight of your own contradictions. The Chronos Sphere goes dark.',
            options: { 'restart': 'core.start' }
        },
        master_of_time_ending: {
            text: "You stand before the Sphere with the Stabilizing Agent, the Silver Locket, and the knowledge of Elara's name. As Dr. Thorne prepares to shatter the timeline, you call out to him. You show him the locket and speak his daughter's name. The recognition breaks his resolve. Together, you use the agent to stabilize the Sphere without erasing the past. Dr. Thorne is redeemed, and you become the Master of Time, a guardian of the restored tapestry.",
            options: { 'play again': 'core.start' }
        },
        true_ending: {
            text: 'With the Temporal Cores secured, you stabilize the Sphere and return to your own time. The threat is neutralized, and the timeline remains intact.',
            options: { 'play again': 'core.start' }
        }
    },
    dino: {
        intro: {
            text: 'The air is thick and humid. Giant ferns tower over you, and the ground shakes with the footsteps of unseen behemoths. To the north lies a murky swamp; to the east, a field of tall grass.',
            options: {
                'enter swamp': 'dino.swamp',
                'enter tall grass': 'dino.tall_grass',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is twice your height. You can hear rustling nearby. Something is stalking you.',
            options: {
                'move right': 'dino.tall_grass_move',
                'move left': 'dino.tall_grass_fail',
                'leave': 'dino.intro'
            }
        },
        tall_grass_move: {
            text: 'You move deeper into the grass. A metallic glint catches your eye.',
            options: {
                'move right': 'dino.find_locket',
                'move forward': 'dino.tall_grass_fail',
                'leave': 'dino.intro'
            }
        },
        find_locket: {
            text: 'You find a tarnished silver locket half-buried in the mud. It feels out of place here.',
            onEnter: () => {
                if (!window.state.inventory.includes('Silver Locket')) {
                    window.state.inventory = [...window.state.inventory, 'Silver Locket'];
                    window.state.journal = [...window.state.journal, 'Found a Silver Locket in the prehistoric era.'];
                }
            },
            options: {
                'take it': 'dino.intro'
            }
        },
        tall_grass_fail: {
            text: 'A Utahraptor leaps from the grass. You are lost to time.',
            options: { 'restart': 'core.start' }
        },
        swamp: {
            text: 'The swamp is filled with glowing fungi and weeping trees. You see a pool of thick, amber sap.',
            options: {
                'collect sap': 'dino.sap_acquired',
                'leave': 'dino.intro'
            }
        },
        sap_acquired: {
            text: 'You collect a sample of the Prehistoric Sap.',
            onEnter: () => {
                if (!window.state.inventory.includes('Prehistoric Sap')) {
                    window.state.inventory = [...window.state.inventory, 'Prehistoric Sap'];
                }
            },
            options: {
                'leave': 'dino.intro'
            }
        }
    },
    past: {
        intro: {
            text: 'A medieval monastery stands before you. The monks are chanting within. A heavy iron gate is locked with a three-digit combination. The Abbot is obsessed with the "Divine Proportion".',
            puzzle: {
                answer: '161',
                successResponse: 'The lock clicks open. You enter the monastery.',
                nextState: 'past.monastery_inner'
            },
            options: {
                'visit alchemist': 'past.alchemist_shop',
                'return to sphere': 'core.sphere'
            }
        },
        monastery_inner: {
            text: 'Inside the monastery library, you find an old journal. It mentions a scientist named Aris Thorne and his daughter, Elara.',
            onEnter: () => {
                if (!window.state.journal.includes("The scientist's daughter is named Elara.")) {
                    window.state.journal = [...window.state.journal, "The scientist's daughter is named Elara."];
                }
            },
            options: {
                'leave': 'past.intro'
            }
        },
        alchemist_shop: {
            text: 'The alchemist eyes you. "Looking for the secret of Aurum?"',
            options: {
                'say "Aurum"': 'past.alchemist_secret',
                'leave': 'past.intro'
            }
        },
        alchemist_secret: {
            text: 'The alchemist nods. "A seeker of the Great Work. I can brew a Stabilizing Agent if you provide the Prehistoric Sap."',
            options: {
                'give sap': 'past.agent_success',
                'leave': 'past.intro'
            }
        },
        agent_success: {
            text: 'The alchemist mixes the sap and hands you a vial of shimmering liquid.',
            onEnter: () => {
                if (window.state.inventory.includes('Prehistoric Sap')) {
                    window.state.inventory = window.state.inventory.filter(i => i !== 'Prehistoric Sap');
                    window.state.inventory = [...window.state.inventory, 'Stabilizing Agent'];
                }
            },
            options: {
                'leave': 'past.intro'
            }
        }
    },
    future: {
        intro: {
            text: 'Neon lights flicker in the rain. Robots patrol the chrome streets. A massive AI Tower looms over the city center.',
            options: {
                'approach tower': 'future.ai_tower',
                'visit cyber-market': 'future.market',
                'return to sphere': 'core.sphere'
            }
        },
        ai_tower: {
            text: 'Security Node 1. Enter the bypass code (Hint: The largest single-digit composite number).',
            puzzle: {
                answer: '9',
                successResponse: 'Node 1 bypassed.',
                nextState: 'future.ai_node_2'
            },
            options: { 'leave': 'future.intro' }
        },
        ai_node_2: {
            text: 'Security Node 2. Enter the bypass code (Hint: The 10th Fibonacci number, starting with 0, 1, 1...).',
            puzzle: {
                answer: '55',
                successResponse: 'Node 2 bypassed. AI Core accessed.',
                nextState: 'future.ai_core'
            },
            options: { 'leave': 'future.intro' }
        },
        ai_core: {
            text: 'You access the core logs. "My name is Aris Thorne. I will save her. I will rewrite the end of the world."',
            onEnter: () => {
                if (!window.state.journal.includes("The antagonist is Dr. Aris Thorne.")) {
                    window.state.journal = [...window.state.journal, "The antagonist is Dr. Aris Thorne."];
                }
            },
            options: {
                'leave': 'future.intro'
            }
        },
        market: {
            text: 'The market is a maze of holographic stalls.',
            options: {
                'search for clues': 'future.final_confrontation',
                'leave': 'future.intro'
            }
        },
        final_confrontation: {
            text: 'Dr. Aris Thorne stands before the Chronos Sphere, preparing a final jump that will collapse the timeline.',
            options: {
                'reason with him': () => {
                    const hasLocket = window.state.inventory.includes('Silver Locket');
                    const hasAgent = window.state.inventory.includes('Stabilizing Agent');
                    const knowsName = window.state.journal.some(j => j.includes('Elara'));
                    if (hasLocket && hasAgent && knowsName) {
                        return 'core.master_of_time_ending';
                    }
                    return 'core.paradox_ending';
                },
                'stop him by force': 'core.paradox_ending'
            }
        }
    }
};
