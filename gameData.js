const gameData = {
    core: {
        start: {
            text: 'You awaken in a chamber of white light. A pedestal holds a crystalline sphere. A voice resonates: "Welcome, Traveler. The Chronos Sphere is active, but uncalibrated. To initialize the temporal link, you must provide the geometric constant of the circle." A symbol of a circle with its diameter is etched onto the pedestal.',
            puzzle: {
                answer: '3141',
                successResponse: 'The sphere flares with a brilliant light. Calibration complete. "Be warned," the voice continues, "another is lost in time, weaving paradoxes for a desperate purpose. Do not let Dr. Thorne unravel reality."',
                nextState: 'core.sphere'
            }
        },
        sphere: {
            text: () => `The Chronos Sphere pulses with energy. Current Focus: ${window.state.gameState.split('.')[0]}. Where will you focus your temporal reach?`,
            options: {
                'prehistoric': 'dino.intro',
                'medieval': 'past.intro',
                'cyberpunk': 'future.intro'
            }
        },
        vortex: {
            text: 'You are suspended in the Temporal Vortex. Reality is a blur of shifting eras. You must "sync" your temporal signature to stabilize your journey to the destination.',
            options: {
                'return to hub': 'core.sphere'
            }
        },
        vortex_sync: {
            text: () => `Synchronizing... [${window.state.syncLevel}%] The winds of time howl around you. Stay focused.`
        },
        true_ending: {
            text: 'With the three cores united, the Sphere stabilizes. You step through a rift into your own time. The paradoxes fade, and the timeline heals. You have escaped.',
            options: { 'restart': 'core.start' }
        },
        master_of_time_ending: {
            text: 'You have done the impossible. By gathering the locket, the agent, and Elara\'s name, you reach out to Dr. Thorne during the final synchronization. He sees his daughter\'s memory and the stabilizing power of your compassion. Instead of fighting, you work together. The timeline is not just fixed; it is perfected. Dr. Thorne is reunited with Elara in a stable reality, and you remain the Master of Time, a guardian of the ages.',
            options: { 'restart': 'core.start' }
        },
        paradox_ending: {
            text: 'The weight of your choices collapses reality. You are lost in the static between moments. Existence itself unspools.',
            options: { 'restart': 'core.start' }
        }
    },
    dino: {
        intro: {
            text: 'Prehistoric era. The air is thick, the ground vibrates with the footsteps of giants. A metallic glint comes from a crashed drone in a swamp. Tall grass rustles nearby.',
            options: {
                'explore swamp': 'dino.swamp',
                'enter tall grass': 'dino.tall_grass',
                'ancient ruins': 'dino.ruins',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is high and sharp. You hear clicking sounds. Navigation is key: left, right, or forward?',
            options: {
                'right': 'dino.tall_grass_move',
                'forward': 'dino.tall_grass_death',
                'leave': 'dino.intro'
            }
        },
        tall_grass_move: {
            text: 'You move deeper. The clicking is closer. One more turn.',
            options: {
                'right': 'dino.find_locket',
                'left': 'dino.tall_grass_death'
            }
        },
        find_locket: {
            text: 'In a small clearing, you find a silver locket. It doesn\'t belong here. Inside is a holographic photo of a girl and the name "Elara".',
            onEnter: () => {
                if (!window.inventory.includes("Elara's Locket")) {
                    window.inventory = [...window.inventory, "Elara's Locket"];
                    window.journal = [...window.journal, "Found Elara's locket in the prehistoric era."];
                }
            },
            options: { 'leave': 'dino.intro' }
        },
        tall_grass_death: {
            text: 'A Utahraptor leaps from the grass. Your journey ends here.',
            options: { 'restart': 'core.start' }
        },
        swamp: {
            text: 'A crashed probe from the future is sinking. It leaks a glowing sap from a nearby tree it crashed into.',
            options: {
                'collect sap': 'dino.sap_acquired',
                'leave': 'dino.intro'
            }
        },
        sap_acquired: {
            text: 'You collect the Prehistoric Sap. It hums with a raw, stabilizing energy.',
            onEnter: () => {
                if (!window.inventory.includes('Prehistoric Sap')) {
                    window.inventory = [...window.inventory, 'Prehistoric Sap'];
                }
            },
            options: { 'leave': 'dino.intro' }
        },
        ruins: {
            text: 'Ancient stone structures. A riddle is carved: "The more of me there is, the less you see. What am I?"',
            puzzle: {
                answer: 'darkness',
                successResponse: 'The stones shift, revealing the Temporal Core (Dino).',
                nextState: 'dino.core_acquired'
            }
        },
        core_acquired: {
            text: 'You have the first core.',
            onEnter: () => {
                if (!window.inventory.includes('Temporal Core (Dino)')) {
                    window.inventory = [...window.inventory, 'Temporal Core (Dino)'];
                }
            },
            options: { 'leave': 'dino.intro' }
        }
    },
    past: {
        intro: {
            text: 'Medieval era. A bustling market. A mysterious monastery stands on the hill. An alchemist\'s shop smells of sulfur.',
            options: {
                'monastery': 'past.monastery_intro',
                'alchemist': 'past.alchemist_shop',
                'tavern': 'past.tavern',
                'return to sphere': 'core.sphere'
            }
        },
        tavern: {
            text: 'The tavern is full of rumors. You overhear knights talking about the Abbot\'s obsession with the "Divine Proportion".',
            onEnter: () => {
                if (!window.journal.includes("The Abbot is obsessed with the Divine Proportion (1.61).")) {
                    window.journal = [...window.journal, "The Abbot is obsessed with the Divine Proportion (1.61)."];
                }
            },
            options: { 'leave': 'past.intro' }
        },
        monastery_intro: {
            text: 'The monastery gate is locked with a numerical code. A carving of a golden spiral is above the lock.',
            puzzle: {
                answer: '161',
                successResponse: 'The gate clicks open. You enter the inner sanctum.',
                nextState: 'past.monastery_inner'
            }
        },
        monastery_inner: {
            text: 'Inside the sanctum, you find the Temporal Core (Past) resting on an altar.',
            onEnter: () => {
                if (!window.inventory.includes('Temporal Core (Past)')) {
                    window.inventory = [...window.inventory, 'Temporal Core (Past)'];
                }
            },
            options: { 'leave': 'past.intro' }
        },
        alchemist_shop: {
            text: 'The alchemist can brew a Stabilizing Agent, but he needs "The Blood of the Earth" (Sap).',
            options: {
                'give sap': () => {
                    if (window.inventory.includes('Prehistoric Sap')) {
                        return 'past.agent_success';
                    }
                    return 'past.agent_fail';
                },
                'leave': 'past.intro'
            }
        },
        agent_success: {
            text: 'The alchemist brews the Stabilizing Agent. "This will calm even the most fractured soul," he says.',
            onEnter: () => {
                window.inventory = window.inventory.filter(i => i !== 'Prehistoric Sap');
                if (!window.inventory.includes('Stabilizing Agent')) {
                    window.inventory = [...window.inventory, 'Stabilizing Agent'];
                    window.journal = [...window.journal, "Acquired the Stabilizing Agent."];
                }
            },
            options: { 'leave': 'past.intro' }
        },
        agent_fail: {
            text: '"I cannot help you without the ingredients, traveler."',
            options: { 'leave': 'past.intro' }
        }
    },
    future: {
        intro: {
            text: 'Cyberpunk era. Neon rain falls on chrome streets. The AI Tower looms over the city. A cyber-market offers illegal tech.',
            options: {
                'ai tower': 'future.ai_tower',
                'market': 'future.market',
                'return to sphere': 'core.sphere'
            }
        },
        market: {
            text: 'A data broker whispers: "Thorne\'s daughter... Elara. He couldn\'t save her. That\'s why he\'s doing this."',
            onEnter: () => {
                if (!window.journal.includes("Thorne's daughter is named Elara.")) {
                    window.journal = [...window.journal, "Thorne's daughter is named Elara."];
                }
                if (window.inventory.includes("Elara's Locket") && window.inventory.includes("Stabilizing Agent")) {
                    window.state.redemptionPath = true;
                }
            },
            options: { 'leave': 'future.intro' }
        },
        ai_tower: {
            text: 'Node 1: Entry Security. Clue: "The highest single-digit composite number."',
            puzzle: {
                answer: '9',
                successResponse: 'Node 1 Bypassed.',
                nextState: 'future.ai_tower_node2'
            }
        },
        ai_tower_node2: {
            text: 'Node 2: System Core. Clue: "The 10th number in the Fibonacci sequence (1, 1, 2, 3, 5, 8, 13, 21, 34...)"',
            puzzle: {
                answer: '55',
                successResponse: 'AI Tower Decrypted. The final core is yours.',
                nextState: 'future.core_acquired'
            }
        },
        core_acquired: {
            text: 'You have the Temporal Core (Future). The endgame is near.',
            onEnter: () => {
                if (!window.inventory.includes('Temporal Core (Future)')) {
                    window.inventory = [...window.inventory, 'Temporal Core (Future)'];
                }
            },
            options: { 'leave': 'future.intro' }
        },
        antagonist_encounter: {
            text: 'Dr. Thorne appears before you. "You don\'t understand! I can bring her back! I just need more time!" His presence causes the timeline to fracture.',
            options: {
                'surrender': 'core.paradox_ending',
                'use key': 'future.use_key_check'
            }
        },
        use_key_check: {
            text: 'You activate the key. The three cores begin to orbit...',
            onEnter: () => {
                // Redirection handled by script.js 'use key' command logic,
                // but we can force it here for convenience if they use the option
            },
            options: {
                'finalize': () => {
                     const hasAllCores = window.inventory.includes('Temporal Core (Dino)') &&
                                        window.inventory.includes('Temporal Core (Past)') &&
                                        window.inventory.includes('Temporal Core (Future)');
                     if (hasAllCores) {
                         return window.state.redemptionPath ? 'core.master_of_time_ending' : 'core.true_ending';
                     }
                     return 'core.paradox_ending';
                }
            }
        }
    }
};
