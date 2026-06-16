const gameData = {
    core: {
        start: {
            text: 'You awaken in a blindingly white space. In the center, a pedestal holds a pulsating crystalline sphere: The Chronos Sphere. A holographic message flickers into existence: "SYSTEM OFFLINE. CALIBRATION REQUIRED. ENTER GEOMETRIC CONSTANT OF THE CIRCLE TO INITIALIZE."',
            puzzle: {
                answer: '3141',
                successResponse: 'CALIBRATION SUCCESSFUL. TEMPORAL LINK ESTABLISHED.',
                nextState: 'core.sphere'
            }
        },
        sphere: {
            text: () => {
                let txt = 'The Chronos Sphere hums with power, casting shifting patterns on the white floor. You can feel the weight of three different eras pulling at your consciousness.';
                if (window.state.inventory.includes("Temporal Core (Future)") && window.state.inventory.includes("Stabilizing Agent") && window.state.redemptionPath) {
                    txt += ' The Sphere is glowing with a warm, golden light. You have everything needed to heal the timeline.';
                }
                return txt + ' Where will you focus your energy?';
            },
            options: {
                'prehistoric focus': 'dino.intro',
                'medieval focus': 'past.intro',
                'cybernetic focus': 'future.intro',
                'activate final stabilization': () => {
                    if (window.state.inventory.includes("Temporal Core (Future)") &&
                        window.state.inventory.includes("Stabilizing Agent") &&
                        window.state.inventory.includes("Silver Locket") &&
                        window.state.redemptionPath) {
                        return 'core.master_of_time_ending';
                    } else if (window.state.inventory.includes("Temporal Core (Future)")) {
                        return 'core.standard_ending';
                    }
                    return 'core.sphere';
                }
            }
        },
        vortex: {
            text: 'As you attempt to shift between eras, the world around you dissolves into a chaotic, swirling vortex of temporal energy. The Chronos Sphere is struggling to stabilize your transition. You must manually "SYNC" your signature with the target era.',
            onEnter: () => {
                window.state.syncLevel = 0;
            },
            options: {
                'sync': () => {
                    window.state.syncLevel += 50;
                    window.state.lastResponse = `Synchronization at ${window.state.syncLevel}%...`;
                    if (window.state.syncLevel >= 100) return window.state.destination;
                    return 'core.vortex_sync';
                }
            }
        },
        vortex_sync: {
            text: () => `The vortex screams around you. You are partially synchronized (${window.state.syncLevel}%). Keep going!`,
            options: {
                'sync': () => {
                    window.state.syncLevel += 50;
                    window.state.lastResponse = "Synchronization complete! The vortex stabilizes.";
                    return window.state.destination;
                }
            }
        },
        paradox_ending: {
            text: 'The timeline shatters under the weight of your choices. Reality unravels into a million crystalline shards, and you are lost in the void between moments.',
            options: { 'restart': 'core.reset' }
        },
        reset: {
            text: 'Resetting temporal parameters...',
            onEnter: () => { location.reload(); }
        },
        standard_ending: {
            text: 'You use the Temporal Core to stabilize the Sphere and return to your own time. The world is safe, but the scars of Dr. Thorne\'s grief remain etched into the timeline. You have escaped, but at what cost?',
            options: { 'play again': 'core.reset' }
        },
        master_of_time_ending: {
            text: 'With the Stabilizing Agent and the tokens of Aris Thorne\'s love, you have not just escaped—you have healed the timeline. The Chronos Sphere resonates with a perfect, golden frequency. You see Dr. Thorne reunited with his daughter, Elara, in a world where the accident never happened. You stand as the Master of Time, the silent guardian of a restored reality.',
            options: { 'play again': 'core.reset' }
        },
        antagonist_wins_ending: {
            text: 'Dr. Thorne\'s plan is complete. He has sacrificed the stability of reality to save his daughter. You are left adrift in a dying world, a ghost in a rewritten history.',
            options: { 'try again': 'core.reset' }
        }
    },
    dino: {
        intro: {
            text: 'The air is thick with humidity and the scent of primordial earth. Colossal ferns tower above you, and the distant roar of a predator vibrates in your chest. A narrow path leads into the "jungle", while a murky "swamp" lies to the east. You see something "shimmering" in the tall grass.',
            options: {
                'enter jungle': 'dino.jungle_path',
                'explore swamp': 'dino.swamp',
                'investigate shimmer': 'dino.tall_grass',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is twice your height. You can hear rustling nearby. You need to choose a direction: "left", "right", or "forward"?',
            options: {
                'left': 'dino.predator_nearby',
                'right': 'dino.tall_grass_move',
                'forward': 'dino.tall_grass_move'
            }
        },
        tall_grass_move: {
            text: 'You push through the dense stalks. The rustling continues, following you. "left", "right", or "forward"?',
            options: {
                'left': 'dino.tall_grass_move',
                'right': 'dino.find_toy',
                'forward': 'dino.predator_nearby'
            }
        },
        predator_nearby: {
            text: 'A low, guttural hiss sounds right behind you. If you move now, you might trigger an attack. "left", "right", or "forward"?',
            options: {
                'left': 'dino.tall_grass_move',
                'right': 'dino.tall_grass_move',
                'forward': 'dino.tall_grass_fail'
            }
        },
        find_toy: {
            text: 'You emerge into a small clearing. There, half-buried in the mud, is a silver locket. It seems impossible in this era. Inside is a photo of a young girl.',
            options: {
                'take locket': 'dino.locket_acquired',
                'leave': 'dino.intro'
            }
        },
        locket_acquired: {
            text: 'You take the locket. The name "Elara" is engraved on the back. This must be why Dr. Thorne is here.',
            onEnter: () => {
                if (!window.state.inventory.includes("Silver Locket")) {
                    window.state.inventory.push("Silver Locket");
                }
                if (!window.state.journal.includes("Found a silver locket with the name 'Elara' in the prehistoric era.")) {
                    window.state.journal.push("Found a silver locket with the name 'Elara' in the prehistoric era.");
                }
            },
            options: { 'leave': 'dino.intro' }
        },
        tall_grass_fail: {
            text: 'A Utahraptor leaps from the grass. Your journey ends here.',
            options: { 'start over': 'core.reset' }
        },
        swamp: {
            text: 'The swamp is a graveyard of ancient behemoths. A strange tree here oozes a "glowing sap". Further in, you see a "sunken skeleton" with a glint in its eye.',
            options: {
                'collect sap': 'dino.sap_acquired',
                'reach for glint': 'dino.crystal_puzzle',
                'leave': 'dino.intro'
            }
        },
        sap_acquired: {
            text: 'You collect the thick, amber-colored sap. It hums with a faint biological energy.',
            onEnter: () => {
                if (!window.state.inventory.includes("Prehistoric Sap")) {
                    window.state.inventory.push("Prehistoric Sap");
                }
            },
            options: { 'leave': 'dino.swamp' }
        },
        crystal_puzzle: {
            text: 'The skeleton of a giant mosasaur lies half-submerged. A pulsating crystal is lodged in its ribcage. To reach it, you must navigate the "slippery rocks" or "swim" through the murky water.',
            options: {
                'slippery rocks': 'dino.rocks_move',
                'swim': 'dino.swamp_fail',
                'leave': 'dino.swamp'
            }
        },
        rocks_move: {
            text: 'You carefully balance on the mossy stones. One more step...',
            options: {
                'jump to skeleton': 'dino.crystal_acquired',
                'go back': 'dino.swamp'
            }
        },
        crystal_acquired: {
            text: 'You pry the Pulsating Crystal from the bone. It feels warm and full of raw temporal power.',
            onEnter: () => {
                if (!window.state.inventory.includes("Pulsating Crystal")) {
                    window.state.inventory.push("Pulsating Crystal");
                }
            },
            options: { 'leave': 'dino.intro' }
        },
        swamp_fail: {
            text: 'The water is home to more than just plants. A prehistoric predator pulls you under.',
            options: { 'start over': 'core.reset' }
        },
        jungle_path: {
            text: 'The jungle is a maze of greenery. You find an "ancient altar" covered in vines.',
            options: {
                'examine altar': 'dino.altar_puzzle',
                'leave': 'dino.intro'
            }
        },
        altar_puzzle: {
            text: 'The altar has three depressions: one for the "past", one for the "present", and one for the "future". You realize you need a piece of the Chronos Sphere to activate it.',
            options: {
                'insert sphere piece': () => {
                    if (window.state.inventory.includes("Sphere Piece")) {
                        return 'dino.core_acquired';
                    }
                    return 'dino.altar_puzzle';
                },
                'leave': 'dino.jungle_path'
            }
        },
        core_acquired: {
            text: 'The altar glows with a blinding light, revealing the Temporal Core (Dino).',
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
            text: 'The sounds of a bustling medieval market fill the air. Merchants cry out their prices, and the smell of roasting meat mixes with woodsmoke. You can see an "alchemist" shop, a rowdy "tavern", and a distant "monastery" on the hill.',
            options: {
                'visit alchemist': 'past.alchemist_shop',
                'enter tavern': 'past.tavern',
                'go to monastery': 'past.monastery',
                'return to sphere': 'core.sphere'
            }
        },
        alchemist_shop: {
            text: 'The shop is filled with bubbling retorts and strange herbs. The alchemist looks at you with curiosity. "I can brew a Stabilizing Agent, but I need the essence of the ancient world. Do you have the sap of the weeping tree?"',
            options: {
                'give sap': () => {
                    if (window.state.inventory.includes("Prehistoric Sap")) {
                        window.state.inventory = window.state.inventory.filter(i => i !== "Prehistoric Sap");
                        window.state.inventory.push("Stabilizing Agent");
                        window.state.lastResponse = "The alchemist skillfully mixes the sap with his concoctions. 'Here is your agent, traveler.'";
                        return 'past.agent_success';
                    } else {
                        window.state.lastResponse = "'I cannot help you without the ancient sap.'";
                        return 'past.alchemist_shop';
                    }
                },
                'leave': 'past.intro'
            }
        },
        agent_success: {
            text: 'You have acquired the Stabilizing Agent. This should help you navigate the final confrontation.',
            options: { 'leave': 'past.intro' }
        },
        tavern: {
            text: 'The tavern is crowded and noisy. In a dark corner, a hooded figure is watching you. You could "eavesdrop" on some knights or "talk" to the hooded figure.',
            options: {
                'eavesdrop': 'past.eavesdrop',
                'talk to figure': 'past.antagonist_encounter',
                'leave': 'past.intro'
            }
        },
        eavesdrop: {
            text: 'You hear a merchant whispering about the monastery. "The Abbot is obsessed with the Divine Proportion. He says the key to the monastery lock is 1.61, but he only uses three digits."',
            onEnter: () => {
                if (!window.state.journal.includes("Monastery lock hint: 1.61 (three digits).")) {
                    window.state.journal.push("Monastery lock hint: 1.61 (three digits).");
                }
            },
            options: { 'leave': 'past.tavern' }
        },
        monastery: {
            text: 'The monastery is silent and imposing. The heavy oak door is locked with a numerical mechanism.',
            puzzle: {
                answer: '161',
                successResponse: 'The lock clicks open. You enter the monastery library.',
                nextState: 'past.library'
            },
            options: { 'leave': 'past.intro' }
        },
        library: {
            text: 'The library is filled with ancient scrolls. You find a personal journal of a man named Aris Thorne.',
            options: {
                'read journal': 'past.read_journal',
                'leave': 'past.intro'
            }
        },
        read_journal: {
            text: 'The journal entry reads: "My daughter, Elara... I will find a way to bring you back. If the Council of Time won\'t help me, I will tear the timeline apart myself." You realize Dr. Thorne isn\'t a villain, just a grieving father.',
            onEnter: () => {
                window.state.redemptionPath = true;
                if (!window.state.journal.includes("Dr. Thorne's daughter is named Elara.")) {
                    window.state.journal.push("Dr. Thorne's daughter is named Elara.");
                }
            },
            options: { 'leave': 'past.intro' }
        },
        antagonist_encounter: {
            text: 'The hooded figure stands. It\'s Dr. Thorne. "You shouldn\'t have come here. I am so close to saving her. I won\'t let you stop me!" He vanishes in a flash of temporal energy, leaving you shaken.',
            onEnter: () => {
                window.state.suspicion += 20;
            },
            options: { 'leave': 'past.intro' }
        }
    },
    future: {
        intro: {
            text: 'Neon signs flicker in the perpetual rain of a cyberpunk megalopolis. Drones patrol the skies, scanning for temporal anomalies. You see a "cyber-market", a "tech lab", and the massive "AI Tower" looming above.',
            options: {
                'visit market': 'future.market',
                'go to lab': 'future.lab',
                'approach tower': 'future.tower',
                'return to sphere': 'core.sphere'
            }
        },
        market: {
            text: 'The cyber-market is a sensory overload. You can buy a "decoy" to lower suspicion or look for "rare components".',
            options: {
                'buy decoy': 'future.decoy_acquired',
                'look for components': 'future.components_found',
                'leave': 'future.intro'
            }
        },
        decoy_acquired: {
            text: 'You acquire a Stealth Decoy. It should buy you some time if the drones get too close.',
            onEnter: () => {
                if (!window.state.inventory.includes("Stealth Decoy")) {
                    window.state.inventory.push("Stealth Decoy");
                }
            },
            options: { 'leave': 'future.market' }
        },
        components_found: {
            text: 'You find a Sphere Piece discarded in a bin of junk parts. It looks like it belongs to the altar in the prehistoric era.',
            onEnter: () => {
                if (!window.state.inventory.includes("Sphere Piece")) {
                    window.state.inventory.push("Sphere Piece");
                }
            },
            options: { 'leave': 'future.market' }
        },
        tower: {
            text: 'The AI Tower is the heart of this era\'s security. To enter, you must bypass the hacking terminal.',
            options: {
                'hack terminal': 'future.hacking_1',
                'leave': 'future.intro'
            }
        },
        hacking_1: {
            text: 'HACKING NODE 1: Enter the square of the second prime number.',
            puzzle: {
                answer: '9',
                successResponse: 'NODE 1 BYPASSED.',
                nextState: 'future.hacking_2'
            }
        },
        hacking_2: {
            text: 'HACKING NODE 2: Enter the 10th number in the Fibonacci sequence (starting 1, 1, 2...).',
            puzzle: {
                answer: '55',
                successResponse: 'NODE 2 BYPASSED. ACCESS GRANTED.',
                nextState: 'future.core_room'
            }
        },
        core_room: {
            text: 'Inside the tower\'s core, you find the final component: the Temporal Core (Future). Dr. Thorne appears as a hologram. "Even if you have the core, you cannot win. Unless you understand the price of time."',
            onEnter: () => {
                if (!window.state.inventory.includes("Temporal Core (Future)")) {
                    window.state.inventory.push("Temporal Core (Future)");
                }
            },
            options: {
                'take core and leave': 'future.intro'
            }
        },
        antagonist_encounter: {
            text: 'Security drones swarm you. Dr. Thorne steps from the shadows. "I told you to stay away. Now, you will see what happens to those who meddle in my business."',
            options: {
                'surrender': 'core.antagonist_wins_ending'
            }
        }
    }
};
