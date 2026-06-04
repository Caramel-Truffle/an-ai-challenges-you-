const gameData = {
    core: {
        start: {
            text: 'The Chronos Sphere rests upon its pedestal, cold and dormant. A geometric circle symbol is etched into the stone base. Below it, a terminal blinks expectantly. A voice echoes: "Calibration required. Enter the circle\'s constant to initialize."',
            puzzle: {
                answer: '3141',
                successResponse: 'The Sphere hums to life, pulsating with a brilliant cyan light. Connection established.',
                nextState: 'core.sphere'
            }
        },
        sphere: {
            text: 'The Chronos Sphere is active. You can feel the weight of time pressing against your mind. Where will you focus your intent?',
            options: {
                'Focus on the Prehistoric': 'dino.intro',
                'Focus on the Medieval': 'past.intro',
                'Focus on the Neo-Future': 'future.intro'
            }
        },
        vortex: {
            text: 'You are suspended in the Temporal Vortex. Reality is a chaotic smear of light. You must stabilize your temporal signature before proceeding.',
            options: {
                'sync': 'core.vortex_sync'
            },
            onEnter: () => { window.state.syncLevel = 0; }
        },
        vortex_sync: {
            text: 'The energies are shifting. Continue synchronization.',
            options: {
                'sync': 'core.vortex_sync'
            }
        },
        rift_1: {
            text: 'The Sphere flares. You are standing in a prehistoric jungle, but holographic billboards flicker between the ferns. A robotic drone hums over a grazing Stegosaurus. Reality is bleeding.',
            options: { 'Push forward': 'core.rift_2' }
        },
        rift_2: {
            text: 'A medieval marketplace appears, but the cobblestones are overgrown with massive prehistoric moss. A T-Rex wanders past a confused knight holding a data spike.',
            options: { 'Push forward': 'core.rift_3' }
        },
        rift_3: {
            text: 'The future city is reclaimed by jungle. Neon towers are wrapped in vines thick as tree trunks. Dr. Aris Thorne stands by the central terminal, his hand hovering over a reset switch.',
            options: { 'Confront Thorne': 'core.final_confrontation' }
        },
        final_confrontation: {
            text: 'Dr. Thorne looks at you, his eyes filled with a mix of genius and madness. "You don\'t understand," he whispers. "I can bring her back. Elara... she\'s just one jump away. I just need to reset the core one more time."',
            onEnter: () => {
                const hasLocket = window.state.inventory.includes("Elara's Locket");
                const hasAgent = window.state.inventory.includes("Stabilizing Agent");
                const knowsName = window.state.journal.some(j => j.includes('Elara'));
                if (hasLocket && hasAgent && knowsName) {
                    window.state.redemptionPath = true;
                }
            },
            options: {
                'Reason with him': () => window.state.redemptionPath ? 'core.redemption_ending' : 'core.reason_fail',
                'Stop him by force': 'core.sacrifice_ending',
                'Let him do it': 'core.paradox_ending'
            }
        },
        redemption_ending: {
            text: 'You show him the locket. You speak Elara\'s name. You offer the Stabilizing Agent. Thorne collapses, weeping. "I... I forgot why I started this. I just wanted to see her smile." Together, you use the agent to fix the timeline without erasing the present. Thorne remains a guardian of time, and the paradoxes fade. You are both free.',
            options: { 'Restart': 'core.start' }
        },
        reason_fail: {
            text: 'You try to talk to him, but you have nothing to ground him. He sees you as just another obstacle. He pulls the lever. "For Elara!"',
            options: { 'Continue': 'core.paradox_ending' }
        },
        sacrifice_ending: {
            text: 'You tackle Thorne and overload the cores. The explosion stabilizes the rift, but you are cast out into the void, a silent watcher of a timeline you saved but can never inhabit.',
            options: { 'Restart': 'core.start' }
        },
        paradox_ending: {
            text: 'The timeline shatters. Reality becomes a recursive loop of meaningless noise. You are gone.',
            options: { 'Restart': 'core.start' }
        },
        antagonist_wins_ending: {
            text: 'Thorne traps you in a temporal stasis. You watch helplessly as he rewrites history, his daughter saved, but at the cost of your very existence.',
            options: { 'Restart': 'core.start' }
        }
    },
    dino: {
        intro: {
            text: 'The air is thick with humidity. You are in a prehistoric jungle. You see a murky swamp, a field of tall grass, and ancient ruins.',
            options: {
                'Explore swamp': 'dino.swamp',
                'Enter tall grass': 'dino.tall_grass',
                'Visit ruins': 'dino.ruins',
                'Back to Sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is ten feet tall. You hear rustling. Movement is dangerous.',
            onEnter: () => { window.state.noise = 10; },
            options: {
                'Move carefully': 'dino.tall_grass_move',
                'Run': 'dino.tall_grass_fail',
                'Listen': 'dino.tall_grass_listen'
            }
        },
        tall_grass_listen: {
            text: 'You hear a metallic clicking to the right. Something unnatural is here.',
            options: { 'Move right': 'dino.find_locket', 'Move left': 'dino.tall_grass_move' }
        },
        find_locket: {
            text: 'You find a silver locket in the dirt. It shows a girl and has the name "Elara" on the back.',
            onEnter: () => {
                if (!window.state.inventory.includes("Elara's Locket")) window.state.inventory.push("Elara's Locket");
                if (!window.state.journal.includes("Found Elara's locket.")) window.state.journal.push("Found Elara's locket.");
            },
            options: { 'Leave grass': 'dino.intro' }
        },
        tall_grass_move: {
            text: 'You move forward. The noise increases.',
            onEnter: () => { window.state.noise += 30; if (window.state.noise > 80) navigateToState('dino.tall_grass_fail'); },
            options: { 'Keep moving': 'dino.tall_grass_move', 'Leave': 'dino.intro' }
        },
        tall_grass_fail: {
            text: 'A Utahraptor lunges. You never stood a chance.',
            options: { 'Restart': 'core.start' }
        },
        swamp: {
            text: 'A thick, glowing sap oozes from a weeping tree.',
            options: { 'Collect sap': 'dino.collect_sap', 'Swing over pool': 'dino.skeleton' }
        },
        collect_sap: {
            text: 'You gather the "Prehistoric Sap". It feels incredibly stable.',
            onEnter: () => { if (!window.state.inventory.includes("Prehistoric Sap")) window.state.inventory.push("Prehistoric Sap"); },
            options: { 'Leave': 'dino.intro' }
        },
        skeleton: {
            text: 'A massive skeleton holds a glowing gem in its eye.',
            options: { 'Take gem': 'dino.core_acquired', 'Leave': 'dino.intro' }
        },
        core_acquired: {
            text: 'You have the Temporal Core (Dino).',
            onEnter: () => { if (!window.state.inventory.includes("Temporal Core (Dino)")) window.state.inventory.push("Temporal Core (Dino)"); },
            options: { 'Leave': 'dino.intro' }
        },
        ruins: {
            text: 'An altar asks: "I have cities but no houses, mountains but no trees. What am I?"',
            options: { 'A map': 'dino.ruins_success', 'An echo': 'dino.ruins_fail' }
        },
        ruins_success: {
            text: 'The altar reveals the Ancient CPU.',
            onEnter: () => { if (!window.state.inventory.includes("Ancient CPU")) window.state.inventory.push("Ancient CPU"); },
            options: { 'Leave': 'dino.intro' }
        }
    },
    past: {
        intro: {
            text: 'A medieval marketplace. You see an Alchemist shop, a Tavern, and a hilltop Monastery.',
            options: {
                'Visit Alchemist': 'past.alchemist',
                'Enter Tavern': 'past.tavern',
                'Go to Monastery': 'past.monastery_blocked',
                'Back to Sphere': 'core.sphere'
            }
        },
        tavern: {
            text: 'It is loud. You can eavesdrop or talk to the innkeeper.',
            options: {
                'Eavesdrop': 'past.eavesdrop',
                'Talk to Innkeeper': 'past.innkeeper',
                'Leave': 'past.intro'
            }
        },
        eavesdrop: {
            text: 'You hear a knight mention that the Monastery only opens for those who know the "Divine Proportion" (1.61).',
            onEnter: () => { window.state.journal.push("Monastery code hint: Divine Proportion (1.61)."); },
            options: { 'Leave': 'past.tavern' }
        },
        monastery_blocked: {
            text: 'A heavy stone door blocks the way. A numeric keypad is embedded in the rock.',
            puzzle: {
                answer: '161',
                successResponse: 'The door grinds open.',
                nextState: 'past.monastery'
            }
        },
        monastery: {
            text: 'Inside, you find the Temporal Core (Past) resting on a velvet cushion.',
            onEnter: () => { if (!window.state.inventory.includes("Temporal Core (Past)")) window.state.inventory.push("Temporal Core (Past)"); },
            options: { 'Leave': 'past.intro' }
        },
        alchemist: {
            text: 'The alchemist squint. "I can make a Stabilizing Agent, but I need Prehistoric Sap and an Ancient CPU."',
            options: {
                'Give ingredients': () => {
                    const hasSap = window.state.inventory.includes("Prehistoric Sap");
                    const hasCPU = window.state.inventory.includes("Ancient CPU");
                    if (hasSap && hasCPU) {
                        window.state.inventory = window.state.inventory.filter(i => i !== "Prehistoric Sap" && i !== "Ancient CPU");
                        window.state.inventory.push("Stabilizing Agent");
                        return 'past.alchemist_success';
                    }
                    return 'past.alchemist_fail';
                },
                'Leave': 'past.intro'
            }
        },
        alchemist_success: {
            text: 'He hands you a swirling, iridescent vial. "This should hold reality together."',
            options: { 'Leave': 'past.intro' }
        },
        alchemist_fail: {
            text: '"You lack the materials, traveler."',
            options: { 'Leave': 'past.intro' }
        }
    },
    future: {
        intro: {
            text: 'Neon-drenched streets. The AI Tower looms above.',
            options: {
                'Approach Tower': 'future.ai_tower',
                'Back to Sphere': 'core.sphere'
            }
        },
        ai_tower: {
            text: 'The AI terminal demands a sequence of logical keys.',
            options: { 'Begin hacking': 'future.hack_1' }
        },
        hack_1: {
            text: 'Pattern: 2, 3, 5, 7, 11, ?',
            options: { '13': 'future.hack_2', '12': 'future.hack_fail' }
        },
        hack_2: {
            text: 'Pattern: 1, 1, 2, 3, 5, ?',
            options: { '8': 'future.hack_3', '7': 'future.hack_fail' }
        },
        hack_3: {
            text: 'Pattern: 1, 4, 9, 16, 25, ?',
            options: { '36': 'future.hack_success', '30': 'future.hack_fail' }
        },
        hack_success: {
            text: 'Security offline. The Temporal Core (Future) is yours.',
            onEnter: () => { if (!window.state.inventory.includes("Temporal Core (Future)")) window.state.inventory.push("Temporal Core (Future)"); },
            options: { 'Leave': 'future.intro' }
        },
        hack_fail: {
            text: 'Alarm triggered! Drones are closing in.',
            onEnter: () => { window.state.suspicion += 40; },
            options: { 'Run': 'future.intro' }
        },
        antagonist_encounter: {
            text: 'You are cornered by Dr. Thorne. "You\'ve caused enough trouble." He activates a stasis field.',
            options: { '...': 'core.antagonist_wins_ending' }
        }
    }
};
