const gameData = {
    core: {
        start: {
            text: 'You awaken in a sterile, white room. In the center, a pedestal holds the Chronos Sphere, a pulsating crystalline device. A geometric circle symbol is etched into the pedestal. A voice echoes: "The Sphere requires calibration. Enter the constant of the circle to initialize."',
            puzzle: {
                answer: '3141',
                nextState: 'core.sphere'
            }
        },
        sphere: {
            text: 'The Chronos Sphere hums with life. It is your key and your prison. The timeline awaits. Where will you focus your temporal energy?',
            options: {
                'prehistoric era': 'dino.intro',
                'medieval era': 'past.intro',
                'cyberpunk future': 'future.intro'
            }
        },
        vortex: {
            text: 'You are suspended in the Temporal Vortex. Reality bleeds around you. You must synchronize your temporal frequency to reach your destination safely. Failure to sync will result in temporal instability (Paradox).',
            options: {
                'sync': 'core.vortex_sync'
            }
        },
        vortex_sync: {
            text: () => `Synchronization level: ${window.state.syncLevel}%. The currents of time are turbulent.`,
            options: {
                'sync': 'core.vortex_sync'
            }
        },
        vortex_final: {
            text: 'Temporal frequency stabilized. Your destination awaits.',
            options: {
                'continue': () => window.state.destination || 'core.sphere'
            }
        },
        reset: {
            text: 'Temporal engine resetting...',
            onEnter: () => {
                location.reload();
            }
        },
        // Ending placeholders
        redemption_ending: {
            text: 'You show Thorne the locket. The air goes still. "Elara..." he whispers, the blue fire in his eyes fading to a soft, human glow. You hand him the Stabilizing Agent. Together, you anchor the timeline, not through force, but through reconciliation. The Rifts close. The world settles. You are a Master of Time, but more importantly, you have saved a soul from the void.',
            options: { 'play again': 'core.reset' }
        },
        master_of_time_ending: {
            text: 'With the cores gathered and the stabilizer active, you take control of the Sphere. You see the entire tapestry of time. You nudge a moment here, a memory there. Dr. Thorne remains a brilliant scientist, but the accident never happens. Elara grows up. You step out into a world that is whole, your work as a silent guardian just beginning.',
            options: { 'play again': 'core.reset' }
        },
        true_ending: {
            text: 'The Chronos Sphere stabilizes. You have escaped the loop and preserved the timeline. Dr. Thorne is gone, but the world remains. You are free.',
            options: { 'play again': 'core.reset' }
        },
        paradox_ending: {
            text: 'Reality shatters. Your meddling has reached a critical mass, and the timeline can no longer support itself. You are erased from existence.',
            options: { 'restart': 'core.reset' }
        },
        antagonist_wins_ending: {
            text: 'Thorne has won. He collapses the timeline to save a single moment, and the rest of the universe fades into shadow. You are trapped in his perfect, frozen world.',
            options: { 'restart': 'core.reset' }
        }
    },
    dino: {
        intro: {
            text: 'The air is thick with humidity and the scent of primordial earth. Colossal ferns tower above you. A distant roar shakes the ground. A narrow path leads into the "tall grass", while a "murky swamp" lies to the east. You see "ancient ruins" on a nearby ridge.',
            options: {
                'tall grass': 'dino.tall_grass',
                'murky swamp': 'dino.swamp',
                'ancient ruins': 'dino.ancient_ruins',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is ten feet tall and razor-sharp. Something is moving nearby. Do you go "forward", "left", or "right"?',
            options: {
                'forward': 'dino.tall_grass_1',
                'left': 'dino.intro',
                'right': 'dino.intro'
            }
        },
        tall_grass_1: {
            text: 'You push deeper. The rustling is louder. "forward", "left", or "right"?',
            options: {
                'forward': 'dino.tall_grass_2',
                'left': 'dino.intro',
                'right': 'dino.intro'
            }
        },
        tall_grass_2: {
            text: 'You reach a dense thicket. "forward", "left", or "right"?',
            options: {
                'forward': 'dino.tall_grass_death',
                'left': 'dino.intro',
                'right': 'dino.tall_grass_3'
            }
        },
        tall_grass_3: {
            text: 'The path narrows. "forward", "left", or "right"?',
            options: {
                'forward': 'dino.tall_grass_death',
                'left': 'dino.intro',
                'right': 'dino.find_locket_intro'
            }
        },
        find_locket_intro: {
            text: 'You find a small clearing. Half-buried in the mud is a silver locket. You "take it" or "leave" it.',
            options: {
                'take it': 'dino.find_locket',
                'leave': 'dino.intro'
            }
        },
        find_locket: {
            text: 'You brush off the mud. Inside the locket is a holographic photo of a young girl. The name "Elara" is engraved on the back. You feel a heavy sense of importance.',
            onEnter: () => {
                if (!window.state.inventory.includes("Elara's Locket")) {
                    window.state.inventory.push("Elara's Locket");
                    window.state.journal.push("Found Elara's Locket in the prehistoric era.");
                }
            },
            options: { 'leave': 'dino.intro' }
        },
        tall_grass_death: {
            text: 'A pack of raptors emerges from the grass. You are cornered. Your journey ends here.',
            options: { 'restart': 'core.reset' }
        },
        ancient_ruins: {
            text: 'The ruins are carved from a stone that doesn\'t belong in this era. A riddle is etched into the altar: "I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I?"',
            puzzle: {
                answer: 'echo',
                nextState: 'dino.core_acquired'
            },
            options: { 'leave': 'dino.intro' }
        },
        core_acquired: {
            text: () => window.state.inventory.includes('Temporal Core (Dino)') ? 'The altar is empty.' : 'The altar slides open, revealing a pulsating gem: the Temporal Core (Dino).',
            onEnter: () => {
                if (!window.state.inventory.includes('Temporal Core (Dino)')) {
                    window.state.inventory.push('Temporal Core (Dino)');
                }
            },
            options: { 'leave': 'dino.intro' }
        },
        swamp: {
            text: 'The swamp is bubbling with noxious gases. A "weeping tree" oozes a thick, amber sap. In the center of a pool, a skeleton holds a "pulsating crystal".',
            options: {
                'collect sap': 'dino.sap_acquired',
                'take crystal': 'dino.crystal_acquired',
                'leave': 'dino.intro'
            }
        },
        sap_acquired: {
            text: 'You collect the Prehistoric Sap. It is warm and glowing.',
            onEnter: () => {
                if (!window.state.inventory.includes('Prehistoric Sap')) {
                    window.state.inventory.push('Prehistoric Sap');
                }
            },
            options: { 'leave': 'dino.intro' }
        },
        crystal_acquired: {
            text: 'You retrieve the Pulsating Crystal. It hums with raw energy.',
            onEnter: () => {
                if (!window.state.inventory.includes('Pulsating Crystal')) {
                    window.state.inventory.push('Pulsating Crystal');
                }
            },
            options: { 'leave': 'dino.intro' }
        }
    },
    past: {
        intro: {
            text: 'A medieval marketplace surrounds you. The smell of roasted meat and sewage is overwhelming. To the north is a "monastery gate". Nearby is an "alchemist shop" and a "bustling tavern".',
            options: {
                'monastery gate': 'past.monastery_gate',
                'alchemist shop': 'past.alchemist_shop',
                'tavern': 'past.tavern',
                'return to sphere': 'core.sphere'
            }
        },
        monastery_gate: {
            text: 'The heavy oak doors are locked with a numeric dial. A carving nearby depicts the "Divine Proportion".',
            puzzle: {
                answer: '161',
                nextState: 'past.monastery_intro'
            },
            options: {
                'leave': 'past.intro'
            }
        },
        monastery_intro: {
            text: 'The courtyard is silent. You find a "hidden study" and a "library".',
            options: {
                'hidden study': 'past.hidden_study',
                'library': 'past.library',
                'leave': 'past.intro'
            }
        },
        hidden_study: {
            text: 'This was Dr. Thorne\'s sanctuary. You find a journal entry: "I have failed. The experiment took Elara. I will find her, even if I have to tear time apart."',
            onEnter: () => {
                if (!window.state.journal.includes("Dr. Thorne lost his daughter Elara in a temporal accident.")) {
                    window.state.journal.push("Dr. Thorne lost his daughter Elara in a temporal accident.");
                }
            },
            options: { 'leave': 'past.monastery_intro' }
        },
        library: {
            text: 'The library contains ancient scrolls. One describes a "Temporal Core" hidden within the monastery\'s sanctum. "solve the riddle of the pages: What has a spine but no bones?"',
            puzzle: {
                answer: 'book',
                nextState: 'past.core_acquired'
            },
            options: { 'leave': 'past.monastery_intro' }
        },
        core_acquired: {
            text: 'You find the Temporal Core (Past) hidden inside a hollowed-out tome.',
            onEnter: () => {
                if (!window.state.inventory.includes('Temporal Core (Past)')) {
                    window.state.inventory.push('Temporal Core (Past)');
                }
            },
            options: { 'leave': 'past.monastery_intro' }
        },
        alchemist_shop: {
            text: 'The alchemist eyes you warily. "I deal only with the Order. What is the password?"',
            puzzle: {
                answer: 'aurum',
                nextState: 'past.secret_room'
            },
            options: {
                'leave': 'past.intro'
            }
        },
        secret_room: {
            text: 'The alchemist nods and leads you to a back room. "You seek to stabilize the impossible. I can help, but I need the Prehistoric Sap and the energy of a Temporal Core."',
            options: {
                'give components': 'past.agent_success',
                'leave': 'past.intro'
            }
        },
        agent_success: {
            text: 'The alchemist synthesizes the components into a Stabilizing Agent. He returns the Temporal Core (Dino) to you, mentioning its energy was only needed to spark the reaction.',
            onEnter: () => {
                if (window.state.inventory.includes('Prehistoric Sap') && window.state.inventory.includes('Temporal Core (Dino)')) {
                    window.state.inventory = window.state.inventory.filter(i => i !== 'Prehistoric Sap');
                    if (!window.state.inventory.includes('Stabilizing Agent')) {
                        window.state.inventory.push('Stabilizing Agent');
                    }
                }
            },
            options: { 'leave': 'past.intro' }
        },
        tavern: {
            text: 'The tavern is full of travelers. You "eavesdrop" on a group of knights or "talk to the innkeeper".',
            options: {
                'eavesdrop': 'past.tavern_clue',
                'talk to innkeeper': 'past.innkeeper',
                'leave': 'past.intro'
            }
        },
        tavern_clue: {
            text: 'You hear a knight whispering: "The alchemist only speaks to those who know the word for gold in the old tongue: Aurum."',
            onEnter: () => {
                if (!window.state.journal.includes('The alchemist\'s password is "aurum".')) {
                    window.state.journal.push('The alchemist\'s password is "aurum".');
                }
            },
            options: { 'leave': 'past.intro' }
        },
        innkeeper: {
            text: '"Seen a hooded man lately," the innkeeper says. "He was asking about a locket. Seemed desperate."',
            options: { 'leave': 'past.intro' }
        }
    },
    future: {
        intro: {
            text: 'Neon lights and flying cars. The air is metallic. You are in the "cyber-market". In the distance, the "AI Tower" looms.',
            options: {
                'cyber-market': 'future.market',
                'ai tower': 'future.ai_tower',
                'return to sphere': 'core.sphere'
            }
        },
        market: {
            text: 'Vendors offer bio-implants and black-market data. You see a "data broker" and a "tech lab".',
            options: {
                'data broker': 'future.data_broker',
                'tech lab': 'future.tech_lab',
                'leave': 'future.market_leave'
            }
        },
        market_leave: {
            text: 'Returning to the city center...',
            onEnter: () => {
                navigateToState('future.intro');
            }
        },
        data_broker: {
            text: '"I have the bypass codes for the AI Tower," the broker whispers. "But knowledge has a price." (Requires a memory or item to trade - currently free for testing).',
            onEnter: () => {
                window.state.journal.push('AI Tower Node 1 Code: 4 (First composite number).');
                window.state.journal.push('AI Tower Node 2 Code: 34 (10th Fibonacci).');
            },
            options: { 'leave': 'future.market' }
        },
        tech_lab: {
            text: 'The lab contains a "temporal assembly station".',
            options: {
                'assemble core': 'future.core_acquired',
                'leave': 'future.market'
            }
        },
        core_acquired: {
            text: 'You use the lab equipment to stabilize a raw energy cell into the Temporal Core (Future).',
            onEnter: () => {
                if (!window.state.inventory.includes('Temporal Core (Future)')) {
                    window.state.inventory.push('Temporal Core (Future)');
                }
            },
            options: { 'leave': 'future.market' }
        },
        ai_tower: {
            text: 'The tower security is formidable. "Enter bypass code for Node 1: (First single-digit composite number)"',
            puzzle: {
                answer: '4',
                nextState: 'future.ai_node_2'
            },
            options: { 'leave': 'future.intro' }
        },
        ai_node_2: {
            text: 'Node 1 bypassed. "Enter bypass code for Node 2: (10th Fibonacci number: 0, 1, 1, 2, 3, 5, 8, 13, 21...)"',
            puzzle: {
                answer: '34',
                nextState: 'future.ai_success'
            },
            options: { 'leave': 'future.intro' }
        },
        ai_success: {
            text: 'Security systems deactivated. You find a terminal with Thorne\'s name on it. "I will rewrite the moment she died. The paradox doesn\'t matter. Only Elara matters."',
            onEnter: () => {
                window.state.journal.push("Thorne is willing to sacrifice reality to save Elara.");
            },
            options: { 'leave': 'future.intro' }
        }
    },
    rifts: {
        rift_1: {
            text: 'The walls of the hub are cracking. Through the rifts, you see the jungle blending with the neon city. Thorne stands before the Sphere, his form flickering. "I have the cores," he says, his voice a chorus of timelines. "It ends now."',
            options: {
                'confront him': 'rifts.confrontation'
            }
        },
        confrontation: {
            text: () => {
                let txt = 'Thorne turns to you, his eyes burning with blue temporal fire. "You don\'t understand the pain of loss. I can fix it all."';
                if (window.state.inventory.includes("Elara's Locket")) {
                    txt += ' He notices the locket in your hand and hesitates.';
                }
                return txt;
            },
            options: {
                'show locket': () => {
                    if (window.state.inventory.includes("Elara's Locket")) {
                        window.state.redemptionPath = true;
                        return 'core.redemption_ending';
                    }
                    return 'rifts.confrontation_fail';
                },
                'use stabilizer': () => {
                    if (window.state.inventory.includes('Stabilizing Agent')) {
                        return 'core.master_of_time_ending';
                    }
                    return 'rifts.confrontation_fail';
                },
                'fight': 'core.true_ending'
            }
        },
        confrontation_fail: {
            text: '"You have nothing to stop me," Thorne snarls. He activates the Sphere, and the timeline collapses.',
            options: { 'restart': 'core.reset' }
        }
    }
};
