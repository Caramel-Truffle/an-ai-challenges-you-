const gameData = {
    core: {
        start: {
            text: 'The Chronos Sphere rests on a pedestal, its surface dark. A geometric circle is etched into the stone base. A faint hum suggests it is waiting for calibration. "Focus your mind on the constant of the circle," a voice echoes.',
            puzzle: {
                answer: '3141',
                successResponse: 'The Sphere flares with blue light as the calibration sequence completes.',
                nextState: 'core.hub'
            }
        },
        hub: {
            text: 'You are in the Temporal Hub. The Chronos Sphere pulses with a steady rhythm. Three eras are accessible from here.',
            options: {
                'prehistoric era': 'dino.intro',
                'medieval era': 'past.intro',
                'future era': 'future.intro'
            }
        },
        vortex: {
            text: 'You are pulled into the Temporal Vortex! The transition between eras is unstable. You must "sync" your temporal signature to proceed.',
            options: {
                'sync': 'sync' // Global command trigger
            }
        },
        vortex_sync: {
            text: () => `The vortex swirls violently. Current synchronization: ${window.state.syncLevel}%.`,
            options: {
                'sync': 'sync'
            }
        },
        vortex_final: {
            text: 'Synchronization complete. The timestream stabilizes.',
            options: {
                'emerge': () => window.state.destination
            }
        },
        rift_1: {
            text: 'The timeline is bleeding. You are in a prehistoric jungle, but neon billboards flicker among the ferns. A robotic drone scans a Stegosaurus.',
            options: { 'move forward': 'core.rift_2' }
        },
        rift_2: {
            text: 'Medieval cobblestones are overgrown with massive prehistoric moss. A knight clutches a futuristic data spike as a T-Rex wanders past.',
            options: { 'move forward': 'core.rift_3' }
        },
        rift_3: {
            text: 'The future city is reclaimed by jungle. The Chronos Sphere sits at the center of the chaos, pulsating frantically.',
            options: { 'approach the sphere': 'core.final_encounter' }
        },
        final_encounter: {
            text: 'Dr. Aris Thorne stands before the Sphere. "Stop," he whispers. "I just want to see Elara again. I can fix the accident. I can save her."',
            onEnter: () => {
                // Determine if redemption path is possible
                window.state.redemptionPath = inventory.includes("Elara's Locket") &&
                                            inventory.includes("Stabilizing Agent") &&
                                            (journal.includes("The daughter's name is Elara.") ||
                                             journal.includes("The daughter's name is Elara Thorne."));
            },
            options: {
                'confront him': 'core.bad_ending',
                'say her name': () => window.state.redemptionPath ? 'core.redemption_ending' : 'core.bad_ending'
            }
        },
        redemption_ending: {
            text: 'You speak her name: "Elara." Thorne freezes. You show him the locket. Using the Stabilizing Agent, you mend the rift without erasing his daughter. The timeline settles. Thorne is no longer a ghost in the machine, but a father reunited. You have become the Master of Time.',
            options: { 'restart': 'core.reset' }
        },
        bad_ending: {
            text: 'You fail to stabilize the timeline. The paradox consumes everything. You are lost in the void.',
            options: { 'restart': 'core.reset' }
        },
        reset: {
            onEnter: () => location.reload()
        }
    },
    dino: {
        intro: {
            text: 'Prehistoric Jungle. The air is thick and humid. To the north lies a murky swamp, and to the east, a field of tall grass. Ancient ruins loom in the west.',
            options: {
                'swamp': 'dino.swamp',
                'enter tall grass': 'dino.tall_grass',
                'ancient ruins': 'dino.ruins',
                'return to hub': 'core.hub'
            }
        },
        swamp: {
            text: 'A bubbling swamp. Glowing fungi illuminate a weeping tree oozing amber sap. A massive skeleton rests in the water.',
            options: {
                'collect sap': {
                    response: 'You collect the Prehistoric Sap.',
                    onChoose: () => { if (!inventory.includes('Prehistoric Sap')) inventory.push('Prehistoric Sap'); },
                    nextState: 'dino.swamp'
                },
                'examine skeleton': 'dino.skeleton',
                'leave': 'dino.intro'
            }
        },
        skeleton: {
            text: 'The skeleton of a long-dead colossus. In its eye socket, a crystal pulses with energy.',
            options: {
                'take crystal': {
                    response: 'You pry the Pulsating Crystal from the bone.',
                    onChoose: () => { if (!inventory.includes('Pulsating Crystal')) inventory.push('Pulsating Crystal'); },
                    nextState: 'dino.swamp'
                },
                'back': 'dino.swamp'
            }
        },
        tall_grass: {
            text: 'The grass is ten feet tall. You are lost. Which way? (left/right/forward)',
            options: {
                'left': 'dino.tall_grass_death',
                'right': 'dino.tall_grass_find',
                'forward': 'dino.tall_grass',
                'leave': 'dino.intro'
            }
        },
        tall_grass_death: {
            text: 'A Utahraptor pounces from the grass. You are dead.',
            options: { 'restart': 'core.reset' }
        },
        tall_grass_find: {
            text: 'You find a small clearing. A silver locket lies in the dirt.',
            options: {
                'take locket': {
                    response: 'You take the locket. It has "Elara" engraved on it.',
                    onChoose: () => {
                        if (!inventory.includes("Elara's Locket")) inventory.push("Elara's Locket");
                        if (!journal.includes("The daughter's name is Elara.")) journal.push("The daughter's name is Elara.");
                    },
                    nextState: 'dino.intro'
                },
                'leave': 'dino.intro'
            }
        },
        ruins: { // Accessible via some secret later or direct if I want
             text: 'Ancient ruins. A stone altar asks: "I have no voice, but I speak to the mind. What am I?"',
             puzzle: {
                 answer: 'an echo',
                 successResponse: 'The altar opens.',
                 onSuccess: () => { if (!inventory.includes('Temporal Core (Dino)')) inventory.push('Temporal Core (Dino)'); },
                 nextState: 'dino.intro'
             }
        }
    },
    past: {
        intro: {
            text: 'Medieval Marketplace. The smell of woodsmoke and horses fills the air. A monastery sits on the hill, and an alchemist\'s shop is nearby.',
            options: {
                'monastery': 'past.monastery',
                'alchemist shop': 'past.alchemist_shop',
                'return to hub': 'core.hub'
            }
        },
        monastery: {
            text: 'The monastery gate is locked with a combination mechanism: three digits. A plaque says: "The Divine Proportion."',
            puzzle: {
                answer: '161',
                successResponse: 'The gate clicks open.',
                onSuccess: () => { window.state.monastery_open = true; },
                nextState: 'past.monastery_inner'
            }
        },
        monastery_inner: {
            text: 'Inside the monastery library. A monk whispers about a traveler who sought redemption here.',
            options: {
                'search library': 'past.library_search',
                'leave': 'past.intro'
            }
        },
        library_search: {
            text: 'You find a hidden compartment in a stone altar.',
            options: {
                'take core': {
                    response: 'You find the Temporal Core (Past).',
                    onChoose: () => { if (!inventory.includes('Temporal Core (Past)')) inventory.push('Temporal Core (Past)'); },
                    nextState: 'past.monastery_inner'
                },
                'back': 'past.monastery_inner'
            }
        },
        alchemist_shop: {
            text: 'The alchemist is busy with bubbling vials. "I can make a stabilizer, but I need the right ingredients: Pulsating Crystal and Prehistoric Sap. And you\'ll need the password for my secret room."',
            options: {
                'give ingredients': () => {
                    if (inventory.includes('Pulsating Crystal') && inventory.includes('Prehistoric Sap')) {
                        inventory = inventory.filter(i => i !== 'Pulsating Crystal' && i !== 'Prehistoric Sap');
                        inventory.push('Stabilizing Agent');
                        return 'past.alchemist_success';
                    }
                    return 'past.alchemist_fail';
                },
                'eavesdrop': 'past.eavesdrop',
                'say password': 'past.alchemist_password',
                'leave': 'past.intro'
            }
        },
        alchemist_password: {
            text: 'The alchemist looks at you expectantly. "Well? What is the word?"',
            puzzle: {
                answer: 'aurum',
                successResponse: 'The alchemist nods and opens a secret door.',
                nextState: 'past.secret_room'
            },
            options: { 'back': 'past.alchemist_shop' }
        },
        alchemist_success: {
            text: 'The alchemist creates the Stabilizing Agent.',
            options: { 'leave': 'past.intro' }
        },
        alchemist_fail: {
            text: 'You don\'t have the ingredients.',
            options: { 'leave': 'past.intro' }
        },
        eavesdrop: {
            text: 'You hear a merchant mention the alchemist\'s password: "Aurum".',
            onEnter: () => { if (!journal.includes('Password: Aurum')) journal.push('Password: Aurum'); },
            options: { 'leave': 'past.intro' }
        },
        secret_room: {
            text: 'A hidden room filled with Dr. Thorne\'s notes. One page mentions his daughter Elara.',
            onEnter: () => { if (!journal.includes("Dr. Thorne sought solace here.")) journal.push("Dr. Thorne sought solace here."); },
            options: { 'leave': 'past.intro' }
        }
    },
    future: {
        intro: {
            text: 'Future City. Neon signs glow in the perpetual twilight. A monolithic AI Tower dominates the skyline. A cyber-market hums below.',
            options: {
                'cyber-market': 'future.market',
                'ai tower': 'future.ai_tower',
                'return to hub': 'core.hub'
            }
        },
        market: {
            text: 'Cyber-Market. You can buy a "Data Spike" here or look for clues.',
            options: {
                'buy data spike': {
                    response: 'You acquired a Data Spike.',
                    onChoose: () => { if (!inventory.includes('Data Spike')) inventory.push('Data Spike'); },
                    nextState: 'future.market'
                },
                'search archives': 'future.archives',
                'leave': 'future.intro'
            }
        },
        archives: {
            text: 'The archives contain a record of a girl lost in a temporal accident: Elara Thorne.',
            onEnter: () => { if (!journal.includes("The daughter's name is Elara Thorne.")) journal.push("The daughter's name is Elara Thorne."); },
            options: { 'leave': 'future.market' }
        },
        ai_tower: {
            text: 'The AI Tower is guarded by heavy encryption. You need a Data Spike to enter.',
            options: {
                'use data spike': () => {
                    if (inventory.includes('Data Spike')) {
                        return 'future.hacking_1';
                    }
                    return 'future.ai_tower_fail';
                },
                'leave': 'future.intro'
            }
        },
        ai_tower_fail: {
            text: 'Security drones block your way.',
            options: { 'leave': 'future.intro' }
        },
        hacking_1: {
            text: 'Hacking Node 1: "The largest single digit prime number."',
            puzzle: {
                answer: '7',
                successResponse: 'Node 1 bypassed.',
                nextState: 'future.hacking_2'
            }
        },
        hacking_2: {
            text: 'Hacking Node 2: "The next in sequence: 1, 1, 2, 3, 5, 8, 13, 21, 34, ..."',
            puzzle: {
                answer: '55',
                successResponse: 'Node 2 bypassed. Core accessed.',
                nextState: 'future.ai_core'
            }
        },
        ai_core: {
            text: 'Inside the AI core. The final Temporal Core is here.',
            options: {
                'take core': {
                    response: 'You acquired the Temporal Core (Future).',
                    onChoose: () => { if (!inventory.includes('Temporal Core (Future)')) inventory.push('Temporal Core (Future)'); },
                    nextState: 'future.intro'
                },
                'leave': 'future.intro'
            }
        }
    }
};
