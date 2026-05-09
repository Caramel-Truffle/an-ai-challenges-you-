const gameData = {
    core: {
        start: {
            text: 'The pedestal hums with a low frequency. A digital display flickers on the Chronos Sphere, showing four blank slots. You need to calibrate the device before full initialization. "Enter the calibration code to proceed."',
            puzzle: {
                answer: '3141',
                successResponse: 'The Sphere pulses with a bright blue light as the calibration sequence completes. You are ready to travel.',
                nextState: 'core.sphere'
            }
        },
        sphere: {
            text: 'You stand before the pulsating Chronos Sphere. The vortex within beckons you. Where will you focus your temporal alignment?',
            options: {
                'prehistoric era': 'dino.intro',
                'medieval era': 'past.intro',
                'future era': 'future.intro'
            },
            onEnter: () => {
                if (!window.state.memory.includes('focus_unlocked')) {
                    window.state.memory.push('focus_unlocked');
                }
            }
        },
        vortex: {
            text: 'You are suspended in a swirling tunnel of light and data. The temporal strain is immense. You must "sync" your signature to stabilize your journey to the intended destination.',
            options: {
                'sync': 'sync'
            },
            onEnter: () => {
                window.state.syncLevel = 0;
            }
        },
        end: {
            text: 'You insert the key into the pedestal. The Chronos Sphere flares with a brilliant light, and the room dissolves around you. You have escaped. Congratulations!',
            options: {
                'play again': 'core.start'
            }
        },
        master_of_time_ending: {
            text: 'You insert the key into the pedestal. The Temporal Stabilizer in your inventory activates, humming with a powerful energy. Beside it, Elara\'s locket begins to glow with a soft, comforting light. The Chronos Sphere resonates with these tokens of science and love, and the room dissolves into a breathtaking vista of the entire timeline. You see the past, present, and future laid out before you, not as a chaotic mess, but as a beautiful, intricate tapestry. You have not only escaped, but you have become a master of time, a guardian of the timeline. You are free to go anywhere, anywhen. The universe unfolds before you like a map, every moment a destination. You see Dr. Thorne\'s path and gently nudge it, ensuring both safety and stability. In this corrected timeline, the accident never happens. Elara grows up, and Thorne remains a brilliant, happy man. Time is no longer a prison, but a canvas for your design.',
            options: {
                'play again': 'core.start'
            }
        },
        true_ending: {
            text: 'You insert the key into the pedestal. The Temporal Stabilizer components in your inventory resonate with the Sphere, stabilizing the temporal energies. The room dissolves, not into a chaotic vortex, but into a serene landscape of swirling nebulae. You have escaped and mastered the currents of time. You are free to choose your own destiny. You step out into a world that is finally stable, the Chronos Sphere humming its final song. Dr. Thorne\'s daughter, Elara, is seen in the distance, a reminder of the choice you didn\'t have to make. You are the master of your own time now.',
            options: {
                'play again': 'core.start'
            }
        },
        paradox_ending: {
            text: 'The world around you shatters into a million crystalline fragments. Your meddling with time has created a paradox that has unraveled reality itself. You are lost in the void between moments.',
            options: {
                'start over': 'core.start'
            }
        },
        antagonist_wins_ending: {
            text: 'You are trapped in a timeless void, a prison of the antagonist\'s making. You have failed. The antagonist has won. Their plan to reshape the past is now unopposed. You can only watch as the timeline is rewritten, your own existence fading into nothingness.',
            options: {
                'start over': 'core.start'
            }
        },
        final_choice: {
            text: 'You stand before the Chronos Sphere, the three Temporal Cores orbiting around it. You now understand the antagonist\'s motivations. They are not a monster, but a desperate parent trying to save their child. You have a choice: use the cores to stabilize the timeline and escape, or use them to help the antagonist save their daughter, risking a paradox of unknown proportions.',
            options: {
                'escape': 'core.true_ending',
                'help the antagonist': 'core.sacrifice_ending'
            }
        },
        sacrifice_ending: {
            text: 'You choose to help the antagonist. You pour the energy of the Temporal Cores into the Chronos Sphere, not to escape, but to rewrite the past and save the antagonist\'s daughter. The world dissolves into a brilliant light. You do not know if you have succeeded, or if you have just created a new, even more terrible timeline. But you do know that you have made a choice. You have sacrificed your own escape for the sake of another. You have become a true master of time. The timeline ripples and settles into a new, unfamiliar shape. Dr. Thorne and Elara are reunited in a past that never was, their joy a faint echo in your mind. You remain in the void, a silent guardian of the world you gave everything to save.',
            options: {
                'play again': 'core.start'
            }
        },
        rift_1: {
            text: 'As you activate the key, the world doesn\'t dissolve. Instead, it bleeds. You are standing in the prehistoric jungle, but the towering ferns are interspersed with flickering holographic neon billboards advertising bio-implants. A robotic drone from the future hums overhead, scanning a passing Stegosaurus.',
            options: {
                'move forward': 'core.rift_2'
            }
        },
        rift_2: {
            text: 'The scene shifts. You are in the medieval marketplace, but the cobblestones are cracked and overgrown with massive prehistoric moss. A Tyrannosaurus Rex wanders through the stalls, casually knocking over a blacksmith\'s anvil while a confused knight watches from a distance, clutching a futuristic data spike.',
            options: {
                'move forward': 'core.rift_3'
            }
        },
        rift_3: {
            text: 'Finally, you reach the future city. The neon towers are still there, but they are being reclaimed by the jungle. Vines thick as tree trunks wrap around the skyscrapers, and the artificial sky is filled with the smoke of a distant volcano. The Chronos Sphere sits at the center of this chaos, pulsating with a frantic, uneven rhythm.',
            options: {
                'reach the sphere': 'core.final_choice'
            }
        }
    },
    dino: {
        intro: {
            text: 'The air is thick with humidity and the smell of ozone. You stand in a lush, prehistoric jungle. Towering ferns and strange, colossal flowers surround you. In the distance, a volcano spews a plume of smoke into the sky. A deep, guttural roar echoes through the trees, a chilling reminder that you are not alone.',
            options: {
                'explore jungle path': 'dino.jungle_path',
                'investigate swamp': 'dino.swamp',
                'enter tall grass': 'dino.tall_grass',
                'ancient ruins': 'dino.ancient_ruins',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'You enter a field of towering, prehistoric grass. It\'s thick and restricts your vision. You can hear rustling all around you. You need to be extremely quiet. Moving carelessly will alert predators.',
            options: {
                'move forward': 'dino.tall_grass_move',
                'move left': 'dino.tall_grass_move',
                'move right': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            }
        },
        tall_grass_move: {
            text: 'You creep through the grass, trying to stay low.',
            options: {
                'move forward': 'dino.tall_grass_move',
                'move left': 'dino.predator_nearby',
                'move right': () => 'dino.find_toy',
                'leave': 'dino.intro'
            },
            onEnter: () => {
                window.state.noiseLevel++;
                if (window.state.noiseLevel > 3) {
                    navigateToState('dino.tall_grass_fail');
                }
            }
        },
        predator_nearby: {
            text: 'The rustling is much louder now. A low growl vibrates through the ground. You are very close to a predator. One more wrong move and it\'s over.',
            options: {
                'move forward': 'dino.tall_grass_fail',
                'move left': 'dino.tall_grass_move',
                'move right': 'dino.tall_grass_move'
            },
            onEnter: () => {
                window.state.noiseLevel++;
            }
        },
        find_toy: {
            text: 'You emerge into a small, sunlit patch in the grass. There, half-buried in the soil, is a small, tarnished silver locket. It seems entirely out of place in this prehistoric world. You open it and see a holographic photo of a young girl.',
            options: {
                'take locket': 'dino.locket_acquired',
                'leave': 'dino.intro'
            }
        },
        locket_acquired: {
            text: 'You take the locket. It feels strangely heavy. On the back, a name is engraved: "Elara".',
            options: {
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!window.state.inventory.includes("Elara's Locket")) {
                    window.state.inventory.push("Elara's Locket");
                }
                if (!window.state.journal.includes('Found a silver locket with the name "Elara" in the prehistoric era.')) {
                    window.state.journal.push('Found a silver locket with the name "Elara" in the prehistoric era.');
                }
            }
        },
        tall_grass_fail: {
            text: 'You walk right into the path of a hungry Utahraptor. You don\'t stand a chance.',
            options: {
                'start over': 'core.start'
            }
        },
        ancient_ruins: {
            text: 'You discover a set of ancient ruins, impossibly old. A stone altar stands in the center, covered in a language you instinctively understand. It reads: "I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I?"',
            puzzle: {
                answer: 'echo',
                successResponse: 'The altar glows. A hidden compartment opens, revealing a pulsating gem.',
                nextState: 'dino.ruins_puzzle_success'
            }
        },
        ruins_puzzle_success: {
            text: 'You have found the Temporal Core (Dino).',
            options: {
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!window.state.inventory.includes('Temporal Core (Dino)')) {
                    window.state.inventory.push('Temporal Core (Dino)');
                }
            }
        },
        jungle_path: {
            text: 'The path leads to a dense area where the trees seem to have a strange, metallic sheen. You find a small, heavily damaged alien scout ship half-buried in the mud.',
            options: {
                'enter ship': 'dino.ship_console',
                'leave': 'dino.intro'
            }
        },
        ship_console: {
            text: 'Inside the ship, a console flickers. It requires an access code. A scrap of paper nearby has the numbers 1, 1, 2, 3, 5, 8, ... written on it.',
            puzzle: {
                answer: '13',
                successResponse: 'The console whirs to life, ejecting an Ancient CPU.',
                nextState: 'dino.ship_puzzle_success'
            }
        },
        ship_puzzle_success: {
            text: 'You take the Ancient CPU. It hums with a faint, steady energy.',
            options: {
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!window.state.inventory.includes('Ancient CPU')) {
                    window.state.inventory.push('Ancient CPU');
                }
            }
        },
        swamp: {
            text: 'You enter the swamp. The air is thick with the smell of decay. Strange, glowing fungi illuminate the murky water. You notice a strange, weeping tree nearby, oozing a thick, amber-colored sap. In the middle of a pool, a skeleton holds a pulsating crystal.',
            options: {
                'collect prehistoric sap': () => 'dino.collect_sap',
                'reach for crystal': () => 'dino.crystal_acquired',
                'leave': 'dino.intro'
            }
        },
        collect_sap: {
            text: 'You use a container to collect the thick, glowing sap. It feels warm and seems to have unique chemical properties.',
            options: {
                'back to swamp': 'dino.swamp',
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!window.state.inventory.includes('Prehistoric Sap')) {
                    window.state.inventory.push('Prehistoric Sap');
                }
            }
        },
        crystal_acquired: {
            text: 'You carefully pry the Pulsating Crystal from the skeleton\'s grasp. It hums with a powerful energy.',
            options: {
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!window.state.inventory.includes('Pulsating Crystal')) {
                    window.state.inventory.push('Pulsating Crystal');
                }
            }
        }
    },
    past: {
        intro: {
            text: 'The scent of hay and woodsmoke fills the air. You stand in a bustling medieval marketplace. Merchants hawk their wares, and the air buzzes with life.',
            options: {
                'visit alchemist': 'past.alchemist_shop',
                'go to tavern': 'past.tavern',
                'approach monastery': 'past.monastery_blocked',
                'return to sphere': 'core.sphere'
            }
        },
        monastery_blocked: {
            text: 'A heavy iron gate blocks the entrance to the monastery. A guard eyes you. "No entry without proof of devotion or a pilgrim\'s pass."',
            options: {
                'leave': 'past.intro'
            },
            onEnter: () => {
                if (window.state.memory.includes('pilgrim_pass')) {
                    navigateToState('past.monastery');
                }
            }
        },
        monastery: {
            text: 'You are within the monastery grounds. The air is silent and holy. A stone door in the back of the courtyard is locked with a numerical keypad - a strange anachronism.',
            puzzle: {
                answer: '161',
                successResponse: 'The stone door slides open silently, revealing Dr. Thorne\'s hidden study.',
                nextState: 'past.hidden_chamber'
            }
        },
        hidden_chamber: {
            text: 'The study is filled with journals. One entry is particularly heartbreaking: "My daughter, Elara... I can save her. I must. The Temporal Stabilizer is the key."',
            options: {
                'take temporal key': 'past.key_acquired',
                'leave': 'past.intro'
            },
            onEnter: () => {
                if (!window.state.journal.includes('Dr. Thorne is trying to save his daughter, Elara.')) {
                    window.state.journal.push('Dr. Thorne is trying to save his daughter, Elara.');
                }
            }
        },
        key_acquired: {
            text: 'You find a Temporal Key on the desk. This is what you need to activate the final sequence.',
            options: {
                'leave': 'past.intro'
            },
            onEnter: () => {
                if (!window.state.inventory.includes('temporal key')) {
                    window.state.inventory.push('temporal key');
                }
            }
        },
        alchemist_shop: {
            text: 'The alchemist looks up from a bubbling cauldron. "Ah, a traveler. I can help you synthesize a Stabilizing Agent, but I need the Prehistoric Sap and a Pulsating Crystal."',
            options: {
                'synthesize agent': 'past.alchemist_synthesis',
                'ask for rumors': 'past.alchemist_riddle',
                'leave': 'past.intro'
            }
        },
        alchemist_synthesis: {
            text: 'The alchemist combines the ingredients into a swirling iridescent liquid.',
            options: {
                'leave': 'past.intro'
            },
            onEnter: () => {
                const hasSap = window.state.inventory.includes('Prehistoric Sap');
                const hasCrystal = window.state.inventory.includes('Pulsating Crystal');
                if (hasSap && hasCrystal) {
                    window.state.inventory = window.state.inventory.filter(i => i !== 'Prehistoric Sap' && i !== 'Pulsating Crystal');
                    window.state.inventory.push('Stabilizing Agent');
                    window.state.lastResponse = "You have acquired the Stabilizing Agent.";
                } else {
                    window.state.lastResponse = "You are missing the components.";
                }
            }
        },
        alchemist_riddle: {
            text: '"Tell me, traveler: I have cities, but no houses. I have mountains, but no trees. I have water, but no fish. What am I?"',
            puzzle: {
                answer: 'map',
                successResponse: '"Correct! The monks in the monastery used to talk about the Temporal Constant... 1.618. Perhaps it is a key of some sort."',
                nextState: 'past.alchemist_shop'
            },
            onEnter: () => {
                if (!window.state.journal.includes('Temporal Constant: 1.618.')) {
                    window.state.journal.push('Temporal Constant: 1.618.');
                }
            }
        },
        tavern: {
            text: 'The tavern is crowded. You overhear the innkeeper talking about the monastery guards being bribable with "news of the outside world."',
            options: {
                'talk to innkeeper': 'past.innkeeper_dialogue',
                'leave': 'past.intro'
            }
        },
        innkeeper_dialogue: {
            dialogue: {
                start: {
                    text: '"Looking for something, traveler? Or just a drink?"',
                    options: {
                        'tell stories of the future': 'future_stories',
                        'ask about the monastery': 'monastery_info'
                    }
                },
                future_stories: {
                    text: 'The innkeeper is enthralled. "Incredible! If you have such knowledge, the monastery guards will surely let you in. Take this pilgrim\'s pass."',
                    onChoose: () => {
                        if (!window.state.memory.includes('pilgrim_pass')) {
                            window.state.memory.push('pilgrim_pass');
                        }
                    },
                    options: {
                        'leave': 'past.intro'
                    }
                },
                monastery_info: {
                    text: '"They are strict, but they love a good story. Or a bribe. But mostly stories."',
                    nextState: 'past.tavern'
                }
            }
        }
    },
    future: {
        intro: {
            text: 'The city is a symphony of chrome and neon. Drones buzz overhead, and the AI Tower looms in the distance.',
            options: {
                'visit tech lab': 'future.tech_lab',
                'approach AI Tower': 'future.ai_tower',
                'leave': 'future.intro'
            }
        },
        tech_lab: {
            text: 'The lab contains advanced fabrication units. You can "craft stabilizer" if you have the Ancient CPU and the Stabilizing Agent.',
            options: {
                'craft stabilizer': 'future.craft_stabilizer',
                'leave': 'future.intro'
            }
        },
        craft_stabilizer: {
            text: 'The machine hums, assembling the components into a sleek device.',
            options: {
                'leave': 'future.intro'
            },
            onEnter: () => {
                const hasCPU = window.state.inventory.includes('Ancient CPU');
                const hasAgent = window.state.inventory.includes('Stabilizing Agent');
                if (hasCPU && hasAgent) {
                    window.state.inventory = window.state.inventory.filter(i => i !== 'Ancient CPU' && i !== 'Stabilizing Agent');
                    window.state.inventory.push('temporal stabilizer');
                    window.state.lastResponse = "You have crafted the Temporal Stabilizer!";
                } else {
                    window.state.lastResponse = "Components missing.";
                }
            }
        },
        ai_tower: {
            text: 'The AI Tower entry terminal glows red. "Access denied. Biometric or logical override required."',
            options: {
                'attempt hack': 'future.hacking_start',
                'leave': 'future.intro'
            }
        },
        hacking_start: {
            text: 'The terminal shows a logical sequence: 2, 3, 5, 7, 11, ...',
            puzzle: {
                answer: '13',
                successResponse: 'Encryption level 1 bypassed.',
                nextState: 'future.hacking_2'
            }
        },
        hacking_2: {
            text: 'Logical sequence: 1, 4, 9, 16, 25, ...',
            puzzle: {
                answer: '36',
                successResponse: 'Encryption level 2 bypassed.',
                nextState: 'future.hacking_3'
            }
        },
        hacking_3: {
            text: 'Final override code required. A clue on the screen reads: "The year the sphere was lost: 793."',
            puzzle: {
                answer: '793',
                successResponse: 'Access granted. AI Tower core unlocked.',
                nextState: 'future.ai_core'
            }
        },
        ai_core: {
            text: 'In the heart of the AI Tower, you find the final core. A data log confirms: "Dr. Thorne... he\'s doing this for his daughter. We can\'t let him destroy reality to save one life."',
            options: {
                'take core': 'future.core_acquired',
                'leave': 'future.intro'
            },
            onEnter: () => {
                if (!window.state.journal.includes('The AI confirms Thorne\'s motive: saving his daughter.')) {
                    window.state.journal.push('The AI confirms Thorne\'s motive: saving his daughter.');
                }
            }
        },
        core_acquired: {
            text: 'You have found the Temporal Core (Future).',
            options: {
                'leave': 'future.intro'
            },
            onEnter: () => {
                if (!window.state.inventory.includes('Temporal Core (Future)')) {
                    window.state.inventory.push('Temporal Core (Future)');
                }
            }
        },
        antagonist_encounter: {
            text: 'Dr. Thorne appears in a flash of light. "You have been a thorn in my side for too long. I will not let you stop me from saving Elara!" He raises a device and the world begins to dissolve.',
            options: {
                'try to reason': 'future.reason_with_thorne',
                'fight': 'core.antagonist_wins_ending'
            }
        },
        reason_with_thorne: {
            text: 'You try to reason with him. You tell him that you know about Elara, and that destroying time isn\'t the answer.',
            options: {
                'give locket': () => {
                    const hasLocket = window.state.inventory.includes("Elara's Locket");
                    const hasStabilizer = window.state.inventory.includes("temporal stabilizer");
                    if (hasLocket && hasStabilizer) {
                        return 'core.master_of_time_ending';
                    } else {
                        return 'core.antagonist_wins_ending';
                    }
                }
            }
        }
    }
};
