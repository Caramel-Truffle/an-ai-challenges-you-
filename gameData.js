const gameData = {
    core: {
        start: {
            text: 'You awaken in a chamber of shimmering glass. Before you, a pedestal holds the Chronos Sphere, pulsing with a rhythmic, golden light. A geometric symbol is etched into the glass floor: a perfect circle. A digital display on the pedestal flashes: "CALIBRATION REQUIRED. ENTER CONSTANT OF THE CIRCLE."',
            puzzle: {
                answer: '3141',
                successResponse: 'The pedestal hums as the input is accepted. The Chronos Sphere flares, its golden light stabilizing into a deep, sapphire blue. The path through time is open.',
                nextState: 'core.sphere'
            },
            options: {
                'hint': () => { window.state.lastResponse = "The circle's constant... the ratio of its circumference to its diameter, to four significant digits."; return 'core.start'; }
            }
        },
        sphere: {
            text: 'The Chronos Sphere rotates slowly, projecting holographic windows into three distinct eras. You feel a pull towards each. Where will you focus your intent?',
            options: {
                'prehistoric': 'dino.intro',
                'medieval': 'past.intro',
                'cyberpunk': 'future.intro'
            }
        },
        vortex: {
            text: 'You are suspended in a kaleidoscope of roaring colors and screaming winds. The temporal stream is turbulent. You must synchronize your frequency to the destination era.',
            options: {
                'sync': 'core.vortex_sync'
            },
            onEnter: () => { window.state.syncLevel = 0; }
        },
        vortex_sync: {
            text: () => `The vortex buffetting you is intense. Synchronization at ${window.state.syncLevel}%. Keep going!`,
            options: {
                'sync': () => {
                    window.state.syncLevel += 25;
                    if (window.state.syncLevel >= 100) return window.state.destination || 'core.sphere';
                    return 'core.vortex_sync';
                }
            }
        },
        paradox_ending: {
            text: 'CRITICAL FAILURE: Paradox levels at 100%. Reality shatters around you like glass. You see infinite versions of yourself screaming in the void before everything goes black.',
            options: { 'RESTART': 'core.reset' }
        },
        reset: { text: 'Resetting temporal matrix...', onEnter: () => { location.reload(); } }
    },
    dino: {
        intro: {
            text: 'The air is thick, humid, and smells of sulfur and primal growth. Giant ferns tower overhead, and the distant roar of a predator vibrates in your chest. To the north, a murky swamp; to the east, a field of impossibly tall grass.',
            options: {
                'go to swamp': 'dino.swamp',
                'enter tall grass': 'dino.tall_grass',
                'return to hub': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass here is twelve feet high, razor-edged and thick. You can hear something large moving nearby. You need to navigate carefully.',
            options: {
                'left': 'dino.tall_grass_move',
                'right': 'dino.tall_grass_move',
                'listen': () => { window.state.lastResponse = "Rustling to the left. Something heavy and multi-legged."; return 'dino.tall_grass'; }
            }
        },
        tall_grass_move: {
            text: 'You push through the stalks. The sounds of the jungle are muffled here.',
            options: {
                'left': 'dino.predator_nearby',
                'right': 'dino.find_toy',
                'back': 'dino.intro'
            }
        },
        predator_nearby: {
            text: 'A low, vibrating growl comes from the grass ahead. You see a flash of striped scales.',
            options: {
                'move forward': 'dino.tall_grass_fail',
                'retreat': 'dino.tall_grass'
            }
        },
        find_toy: {
            text: 'In a small clearing, you find a metallic glint. It is a silver locket, tarnished but familiar. You open it to find a holographic portrait of a girl with bright eyes.',
            options: {
                'take locket': 'dino.locket_acquired',
                'leave': 'dino.intro'
            }
        },
        locket_acquired: {
            text: 'The locket is heavy. Engraved on the back: "ELARA". You tuck it away.',
            onEnter: () => {
                if (!inventory.includes("Elara's Locket")) {
                    inventory.push("Elara's Locket");
                    journal.push("Found a locket belonging to 'Elara' in the prehistoric era. How did it get here?");
                }
            },
            options: { 'leave': 'dino.intro' }
        },
        tall_grass_fail: {
            text: 'You walk straight into the jaws of a Utahraptor. It is the last thing you see.',
            options: { 'RESTART': 'core.reset' }
        },
        swamp: {
            text: 'The swamp is a graveyard of giants. Massive ribcages rise from the black water like bleached arches. On a distant skeleton, something glows with a fierce, blue light. A weeping tree nearby oozes thick, amber sap.',
            options: {
                'swing across': 'dino.core_acquired',
                'collect sap': 'dino.sap_acquired',
                'leave': 'dino.intro'
            }
        },
        sap_acquired: {
            text: 'You collect a vial of the glowing prehistoric sap. It is warm and smells of ancient resin.',
            onEnter: () => { if (!inventory.includes("Prehistoric Sap")) inventory.push("Prehistoric Sap"); },
            options: { 'leave': 'dino.swamp' }
        },
        core_acquired: {
            text: 'You swing across the ribcage and pry a pulsating crystal from the skull of a titan. It is the Temporal Core (Dino).',
            onEnter: () => { if (!inventory.includes("Temporal Core (Dino)")) inventory.push("Temporal Core (Dino)"); },
            options: { 'leave': 'dino.intro' }
        }
    },
    past: {
        intro: {
            text: 'Bells toll in the distance. The air smells of baking bread, livestock, and woodsmoke. You are in a bustling market square. A stone monastery sits on a hill overlooking the town, its gates currently barred. A local tavern hums with chatter.',
            options: {
                'visit tavern': 'past.tavern',
                'monastery': () => {
                    if (window.state.memory.includes('monastery_unlocked')) return 'past.monastery';
                    return 'past.monastery_blocked';
                },
                'alchemist shop': 'past.alchemist_shop',
                'return to hub': 'core.sphere'
            }
        },
        monastery_blocked: {
            text: 'The heavy oak doors of the monastery are shut tight. A sign reads: "Closed for the Feast of Saint Elara. Only those with the Abbot\'s blessing may enter."',
            options: { 'back': 'past.intro' }
        },
        tavern: {
            text: 'The tavern is warm and dimly lit. An innkeeper polishes mugs, and a group of travelers huddle in the corner whispering.',
            options: {
                'talk to innkeeper': 'past.innkeeper_rumors',
                'eavesdrop': 'past.eavesdrop',
                'leave': 'past.intro'
            }
        },
        innkeeper_rumors: {
            text: '"Seeking the monastery, are you? The Abbot is a strange one. Obsessed with the Divine Proportion, he is. Says everything in God\'s creation follows a specific ratio. If you want in, you\'ll need to speak his language."',
            onEnter: () => {
                if (!window.state.memory.includes('monastery_unlocked')) {
                    window.state.memory.push('monastery_unlocked');
                    journal.push("The Abbot is obsessed with the 'Divine Proportion'. This might be the key to the monastery.");
                }
            },
            options: { 'leave': 'past.tavern' }
        },
        eavesdrop: {
            text: 'You catch fragments of a conversation: "...the old alchemist... his secret stash... says the word is \'AURUM\'. If you tell him that, he\'ll show you the real goods."',
            onEnter: () => {
                if (!window.state.memory.includes('alchemist_secret')) {
                    window.state.memory.push('alchemist_secret');
                    journal.push("The alchemist's secret password is 'AURUM'.");
                }
            },
            options: { 'leave': 'past.intro' }
        },
        monastery: {
            text: 'The monastery is silent and cool. A large, complex brass lock secures the inner sanctum. It has a three-digit dial.',
            puzzle: {
                answer: '161',
                successResponse: 'The lock clicks open. Inside, you find a golden orb resting on a velvet cushion.',
                nextState: 'past.core_acquired'
            },
            options: {
                'hint': () => { window.state.lastResponse = "The Divine Proportion... Phi... approximately 1.618."; return 'past.monastery'; },
                'leave': 'past.intro'
            }
        },
        core_acquired: {
            text: 'The golden orb is the Temporal Core (Past). It hums with a steady, ancient frequency.',
            onEnter: () => { if (!inventory.includes("Temporal Core (Past)")) inventory.push("Temporal Core (Past)"); },
            options: { 'leave': 'past.intro' }
        },
        alchemist_shop: {
            text: 'The shop is filled with bubbling retorts and shelves of strange powders. An alchemist looks up as you enter. "Greetings. Are you here for the common cures, or do you seek something... rarer?"',
            options: {
                'ask about Agent': 'past.agent_recipe',
                'say "AURUM"': () => {
                    if (window.state.memory.includes('alchemist_secret')) return 'past.alchemist_secret';
                    return 'past.alchemist_confused';
                },
                'leave': 'past.intro'
            }
        },
        alchemist_confused: {
            text: '"Gold? I have none to give, stranger. Only knowledge and elixirs."',
            options: { 'back': 'past.alchemist_shop' }
        },
        alchemist_secret: {
            text: 'The alchemist freezes, then beckons you into a back room. "So, you know the word. I can prepare a Stabilizing Agent for your journey, but I need a rare ingredient: Prehistoric Sap. Find that, and bring me a Dino Core to power the reaction."',
            options: { 'back': 'past.alchemist_shop' }
        },
        agent_recipe: {
            text: 'The alchemist looks at your supplies.',
            onEnter: () => {
                if (inventory.includes("Prehistoric Sap") && inventory.includes("Temporal Core (Dino)")) {
                    window.state.lastResponse = "The alchemist combines the sap and the core's energy. A shimmering vial is produced: the Stabilizing Agent.";
                    inventory = inventory.filter(item => item !== "Prehistoric Sap");
                    if (!inventory.includes("Stabilizing Agent")) inventory.push("Stabilizing Agent");
                } else {
                    window.state.lastResponse = "You lack the Prehistoric Sap or the Dino Core required for the synthesis.";
                }
            },
            options: { 'back': 'past.alchemist_shop' }
        }
    },
    future: {
        intro: {
            text: 'Neon rain slicks the chrome streets. Massive holographic koi swim through the air between skyscrapers. Drones swarm overhead like angry bees. In the distance, the monolith of the AI Tower looms.',
            options: {
                'visit market': 'future.market',
                'approach tower': 'future.tower_gates',
                'return to hub': 'core.sphere'
            }
        },
        market: {
            text: 'The market is a sensory overload of flickering advertisements and synthetic smells. A data-broker operates from a converted shipping container.',
            options: {
                'talk to data-broker': 'future.broker',
                'leave': 'future.intro'
            }
        },
        broker: {
            text: 'The broker leans out, eyes glowing with cybernetic implants. "Seeking the core? It\'s in the Tower, locked behind the AI\'s own logic gates. I can give you the sequence if you give me something... old. A relic of the past."',
            options: {
                'show locket': () => {
                    if (inventory.includes("Elara's Locket")) return 'future.broker_locket';
                    return 'future.broker_refusal';
                },
                'leave': 'future.market'
            }
        },
        broker_refusal: {
            text: '"That\'s nothing but junk. Bring me something with a soul, traveler."',
            options: { 'back': 'future.market' }
        },
        broker_locket: {
            text: 'The broker\'s eyes widen as they scan the locket. "Aris Thorne\'s daughter... so the rumors were true. He\'s been trying to reach her for centuries. Take this data-spike. It contains the Tower\'s logic sequence."',
            onEnter: () => {
                if (!window.state.memory.includes('tower_hints')) {
                    window.state.memory.push('tower_hints');
                    journal.push("The antagonist is Dr. Aris Thorne. He lost his daughter, Elara, and is trying to rewrite time to save her.");
                }
            },
            options: { 'leave': 'future.market' }
        },
        tower_gates: {
            text: 'The Tower gates are guarded by heavy security drones. A holographic interface blocks your path, demanding four security codes in sequence.',
            options: {
                'enter code 1': 'future.tower_code_1',
                'leave': 'future.intro'
            }
        },
        tower_code_1: {
            text: 'CODE 1: "The first prime after ten."',
            puzzle: {
                answer: '13',
                successResponse: 'Accepted. Next node active.',
                nextState: 'future.tower_code_2'
            }
        },
        tower_code_2: {
            text: 'CODE 2: "The fifth Fibonacci number (starting from 1, 1, 2...)."',
            puzzle: {
                answer: '5',
                successResponse: 'Accepted. Next node active.',
                nextState: 'future.tower_code_3'
            }
        },
        tower_code_3: {
            text: 'CODE 3: "The square of six."',
            puzzle: {
                answer: '36',
                successResponse: 'Accepted. Final node active.',
                nextState: 'future.tower_code_4'
            }
        },
        tower_code_4: {
            text: 'CODE 4: "The security override (700 + 90 + 3)."',
            puzzle: {
                answer: '793',
                successResponse: 'Gates Unlocked. Welcome, Administrator Thorne.',
                nextState: 'future.core_acquired'
            }
        },
        core_acquired: {
            text: 'Inside the AI\'s neural core, you find the Temporal Core (Future). It pulses with a frantic, electric energy.',
            onEnter: () => { if (!inventory.includes("Temporal Core (Future)")) inventory.push("Temporal Core (Future)"); },
            options: { 'approach terminal': 'future.antagonist_reveal' }
        },
        antagonist_reveal: {
            text: 'A terminal flickers to life. A man\'s face, aged and weary, appears. "I see you have the cores. You think you are saving the timeline, but you are just keeping my daughter dead. If you have all three cores, you can activate the sphere... and then we will see who is right."',
            options: { 'return to hub': 'core.sphere' }
        },
        antagonist_encounter: {
            text: 'The security drones descend. You have been detected. "Intruder neutralized," a metallic voice echoes as you are dragged into the dark.',
            options: { 'RESTART': 'core.reset' }
        }
    }
};

// Endgame Logic
gameData.core.sphere.options['activate cores'] = () => {
    const hasCores = inventory.includes("Temporal Core (Dino)") && inventory.includes("Temporal Core (Past)") && inventory.includes("Temporal Core (Future)");
    if (hasCores) return 'core.vortex_collapse';
    window.state.lastResponse = "You lack the three Temporal Cores required for activation.";
    return 'core.sphere';
};

gameData.core.vortex_collapse = {
    text: 'As the three cores snap into the sphere, reality begins to tear. You are pulled into a central point where all eras bleed together. Standing there, bathed in white light, is Dr. Aris Thorne.',
    options: {
        'confront Thorne': 'core.final_confrontation'
    }
};

gameData.core.final_confrontation = {
    text: () => {
        let txt = 'Thorne looks at you, his eyes filled with a desperate madness. "Give them to me. With the power of the sphere, I can bridge the gap. I can save Elara!"';
        if (inventory.includes("Elara's Locket") && inventory.includes("Stabilizing Agent") && journal.some(j => j.includes("Aris Thorne"))) {
            txt += ' You have the tokens of his past and the means to stabilize the rift. You can choose to reason with him.';
        }
        return txt;
    },
    options: {
        'fight him': 'core.bad_ending',
        'reason with him': () => {
            if (inventory.includes("Elara's Locket") && inventory.includes("Stabilizing Agent")) return 'core.redemption_ending';
            return 'core.reason_fail';
        }
    }
};

gameData.core.reason_fail = {
    text: '"Words! Empty words!" Thorne screams. "You have nothing but theories! I have a daughter to save!" He lunges for the sphere, and everything explodes.',
    options: { 'RESTART': 'core.reset' }
};

gameData.core.bad_ending = {
    text: 'You struggle for control of the sphere. In the chaos, the cores destabilize. A wave of anti-time washes over you both, erasing you from the history books before you were ever born.',
    options: { 'RESTART': 'core.reset' }
};

gameData.core.redemption_ending = {
    text: 'You show him the locket. You offer him the Stabilizing Agent. Thorne falls to his knees, clutching the portrait of his daughter. "Elara... I... I almost destroyed everything for a ghost." Together, you use the agent to fix the rift. Thorne stays behind to guard the timeline, finally at peace, while you are returned to your own time, a Master of Time.',
    options: { 'THE END': 'core.reset' }
};