const gameData = {
    core: {
        start: {
            text: 'You find yourself in a sterile, white room. A single pedestal stands in the center, upon which rests a pulsating, crystalline sphere. A voice echoes in your mind: "The Chronos Sphere is your key and your prison. To escape, you must navigate the currents of time. But be warned, another traveler is lost in time. They will try to stop you, twisting the past to their own design. Do not let them." A faint, feminine whisper echoes in your mind as the voice fades: "He lies..."',
            options: {
                'touch sphere': 'core.sphere',
                'look around': 'core.room',
                'inspect pedestal': 'core.initialization'
            }
        },
        initialization: {
            text: 'The pedestal is covered in fine engravings. It seems the Chronos Sphere needs to be calibrated before it can be used safely. There is a command interface here.',
            options: {
                'calibrate chronos': 'core.sphere',
                'back': 'core.start'
            }
        },
        room: {
            text: 'The room is bare, with no discernible doors or windows. The walls hum with a faint energy. The only object of interest is the Chronos Sphere.',
            options: {
                'touch sphere': 'core.sphere'
            }
        },
        sphere: {
            text: 'As you touch the sphere, your vision blurs. You feel a disorienting pull, and the world around you dissolves into a vortex of light and color. You have activated the Chronos Sphere. Where will you go? (dino/past/future)',
            options: {
                'dino': 'dino.intro',
                'past': 'past.intro',
                'future': 'future.intro'
            },
            onEnter: () => {
                if (!calibrated) {
                    lastResponse = "The sphere pulses violently! Without calibration, the jump is turbulent.";
                    paradoxScore += 10;
                }
            }
        },
        vortex: {
            text: 'You are caught in the temporal vortex. You must synchronize your frequency to emerge at your destination.',
            onEnter: () => {
                syncLevel = 0;
            },
            options: {
                'sync': () => {
                    syncLevel += 25;
                    if (syncLevel >= 100) {
                        return pendingDestination || 'core.sphere';
                    }
                    lastResponse = `Synchronization at ${syncLevel}%...`;
                    return 'core.vortex';
                }
            }
        },
        end: {
            text: 'You insert the key into the pedestal. The Chronos Sphere flares with a brilliant light, and the room dissolves around you. You have escaped. But the timeline... it feels fragile.',
            options: {
                'play again': 'core.start'
            }
        },
        master_of_time_ending: {
            text: 'You insert the key into the pedestal. The Temporal Stabilizer in your inventory activates, humming with a powerful energy. Beside it, Elara\'s locket begins to glow with a soft, comforting light. The Chronos Sphere resonates with these tokens of science and love. You see the past, present, and future laid out before you as a beautiful, intricate tapestry. You have not only escaped, but you have become a master of time, a guardian of the timeline. You see Dr. Thorne\'s path and gently nudge it, ensuring both safety and stability. In this corrected timeline, the accident never happens. Elara grows up, and Thorne remains a brilliant, happy man. Time is no longer a prison, but a canvas for your design.',
            options: {
                'play again': 'core.start'
            }
        },
        true_ending: {
            text: 'You insert the key into the pedestal. The Temporal Stabilizer components in your inventory resonate with the Sphere, stabilizing the temporal energies. The room dissolves into a serene landscape of swirling nebulae. You have escaped and mastered the currents of time. You step out into a world that is finally stable. Dr. Thorne\'s daughter, Elara, is seen in the distance, a reminder of the choice you didn\'t have to make. You are the master of your own time now.',
            options: {
                'play again': 'core.start'
            }
        },
        reconciliation_ending: {
            text: 'You show Dr. Thorne the locket and appeal to his humanity. Tears stream down his face as he realizes the cost of his obsession. Together, you use the stabilizer and the cores to mend the rift. The timeline settles into a new, stable path. Thorne is reunited with Elara in a corrected past, and you return to a world that is whole. You have found a way to save both the world and a family.',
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
            text: 'You stand before the Chronos Sphere, the three Temporal Cores orbiting around it. Dr. Thorne stands across from you, his hand trembling as he reaches for the controls. "Please," he whispers. "I just want my daughter back."',
            options: {
                'escape': 'core.true_ending',
                'help Thorne': 'core.sacrifice_ending',
                'appeal to Thorne': () => {
                    if (hasItem("Elara's Locket")) return 'core.reconciliation_ending';
                    lastResponse = "You try to reason with him, but without a token of his past, your words fall on deaf ears.";
                    return 'core.final_choice';
                }
            }
        },
        sacrifice_ending: {
            text: 'You choose to help the antagonist. You pour the energy of the Temporal Cores into the Chronos Sphere, not to escape, but to rewrite the past and save the antagonist\'s daughter. The world dissolves into a brilliant light. You remain in the void, a silent guardian of the world you gave everything to save.',
            options: {
                'play again': 'core.start'
            }
        },
        rift_1: {
            text: 'As you activate the key, the world doesn\'t dissolve. Instead, it bleeds. You are standing in the prehistoric jungle, but flickering holographic neon billboards advertising bio-implants are interspersed with the ferns. A robotic drone hums overhead, scanning a passing Stegosaurus.',
            options: {
                'stabilize rift': () => {
                    if (hasItem('temporal dust')) {
                        removeItem('temporal dust');
                        lastResponse = "The holographic billboards flicker and vanish as the dust settles the temporal friction.";
                        return 'core.rift_2';
                    }
                    lastResponse = "The rift is too unstable! You need something to settle the temporal dust.";
                    return 'core.rift_1';
                },
                'move forward': 'core.rift_2'
            }
        },
        rift_2: {
            text: 'The scene shifts. You are in the medieval marketplace, but the cobblestones are cracked and overgrown with massive prehistoric moss. A Tyrannosaurus Rex wanders through the stalls, while a confused knight watches from a distance.',
            options: {
                'stabilize rift': () => {
                    if (hasItem('Prehistoric Sap')) {
                        removeItem('Prehistoric Sap');
                        lastResponse = "The ancient sap binds the temporal layers together, anchoring the marketplace in its own time.";
                        return 'core.rift_3';
                    }
                    lastResponse = "The prehistoric growth is spreading! You need something from that era to bind it.";
                    return 'core.rift_2';
                },
                'move forward': 'core.rift_3'
            }
        },
        rift_3: {
            text: 'Finally, you reach the future city. Neon towers are being reclaimed by the jungle. Vines wrap around the skyscrapers, and the artificial sky is filled with volcanic smoke. The Chronos Sphere sits at the center, pulsating with a frantic rhythm.',
            options: {
                'reach the sphere': 'core.final_choice'
            }
        }
    },
    dino: {
        intro: {
            text: 'The air is thick with humidity and the smell of ozone. You stand in a lush, prehistoric jungle. Towering ferns and strange, colossal flowers surround you. A deep, guttural roar echoes through the trees.',
            options: {
                'jungle path': 'dino.jungle_path',
                'cliff face': 'dino.cliff_face',
                'swamp': 'dino.swamp',
                'investigate glint': 'dino.crashed_ship',
                'strange clearing': 'dino.strange_clearing',
                'ancient ruins': 'dino.ancient_ruins',
                'enter tall grass': 'dino.tall_grass',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'You enter a field of towering, prehistoric grass. It\'s thick and restricts your vision. You can hear rustling all around you. You need to be careful. Every step makes noise.',
            options: {
                'forward': 'dino.tall_grass_move',
                'left': 'dino.tall_grass_move',
                'right': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!journal.includes('Lost in the tall grass. Something is stalking me.')) {
                    journal.push('Lost in the tall grass. Something is stalking me.');
                }
            }
        },
        predator_nearby: {
            text: 'The rustling is much louder now. A low growl vibrates through the ground. You are very close to a predator. Which way now?',
            options: {
                'forward': 'dino.tall_grass_fail',
                'left': 'dino.tall_grass_move',
                'right': 'dino.tall_grass_move'
            }
        },
        tall_grass_move: {
            text: 'You move through the grass. The rustling continues.',
            onEnter: () => {
                noiseLevel++;
                if (noiseLevel > 3) {
                    navigateToState('dino.tall_grass_fail');
                }
            },
            options: {
                'forward': 'dino.tall_grass_move',
                'left': 'dino.predator_nearby',
                'right': 'dino.find_toy',
                'leave': 'dino.intro'
            }
        },
        find_toy: {
            text: 'You emerge into a small, sunlit patch in the grass. There, half-buried in the soil, is a small, tarnished silver locket. It seems entirely out of place here.',
            options: {
                'take locket': () => {
                    if (!hasItem("Elara's Locket")) {
                        inventory.push("Elara's Locket");
                        journal.push('Found a silver locket with the name "Elara" in the prehistoric era.');
                        lastResponse = "You take the locket. It feels strangely heavy. On the back, a name is engraved: 'Elara'.";
                    }
                    return 'dino.intro';
                },
                'leave': 'dino.intro'
            }
        },
        tall_grass_fail: {
            text: 'You made too much noise. A Utahraptor lunges from the grass. You don\'t stand a chance.',
            options: {
                'start over': 'core.start'
            }
        },
        ancient_ruins: {
            text: 'You discover ancient ruins. A stone altar stands in the center with a riddle: "I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I?"',
            options: {
                'an echo': 'dino.ruins_puzzle_success',
                'a ghost': 'dino.ruins_puzzle_fail',
                'music': 'dino.ruins_puzzle_fail',
                'leave': 'dino.intro'
            }
        },
        ruins_puzzle_success: {
            text: 'The altar glows. A hidden compartment opens, revealing a pulsating gem. You have found the Temporal Core (Dino).',
            options: {
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!hasItem('Temporal Core (Dino)')) {
                    inventory.push('Temporal Core (Dino)');
                }
            }
        },
        ruins_puzzle_fail: {
            text: 'The altar remains silent. The answer is incorrect.',
            options: {
                'leave': 'dino.intro'
            }
        },
        strange_clearing: {
            text: 'A strange symbol is carved into the ground - a star map with wrong constellations. A hooded figure watches you.',
            options: {
                'remember symbol': 'dino.remember_symbol',
                'talk to hooded figure': 'dino.antagonist_encounter',
                'leave': 'dino.intro'
            }
        },
        remember_symbol: {
            text: 'You commit the symbol to memory. It feels important.',
            options: {
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!memory.includes('symbol')) {
                    memory.push('symbol');
                    journal.push('A strange symbol, a star map with unfamiliar constellations.');
                }
            }
        },
        antagonist_encounter: {
            text: 'The hooded figure raises a hand. "You are not supposed to be here," it says. "Every jump weakens reality." You feel a sharp pain and black out.',
            options: {
                'return to sphere': 'core.sphere'
            },
            onEnter: () => {
                paradoxScore += 10;
            }
        },
        crashed_ship: {
            text: 'A damaged alien scout ship is half-buried in the mud. The entry hatch is open.',
            options: {
                'enter ship': 'dino.ship_console',
                'leave': 'dino.intro'
            }
        },
        ship_console: {
            text: 'The console displays alien symbols: Zorp, Gleep, Floop. It needs a memory to activate.',
            options: {
                'press zorp gleep floop': () => {
                    if (memory.includes('symbol')) return 'dino.ship_puzzle_success';
                    return 'dino.ship_puzzle_no_memory';
                },
                'leave': 'dino.intro'
            }
        },
        ship_puzzle_success: {
            text: 'You insert the memory of the star map. The console whirs to life and opens a compartment with an Ancient CPU.',
            options: {
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!hasItem('Ancient CPU')) {
                    inventory.push('Ancient CPU');
                }
            }
        },
        ship_puzzle_no_memory: {
            text: 'You press the symbols, but the console remains dark. It seems to be missing a key piece of data.',
            options: {
                'leave': 'dino.intro'
            }
        },
        jungle_path: {
            text: 'A Stegosaurus, a Triceratops, and a Velociraptor are gathered around a pulsating plant.',
            options: {
                'approach stegosaurus': 'dino.dino_puzzle_stegosaurus',
                'approach triceratops': 'dino.dino_puzzle_fail',
                'approach raptor': 'dino.dino_puzzle_fail',
                'leave': 'dino.intro'
            }
        },
        dino_puzzle_stegosaurus: {
            text: 'The Stegosaurus watches you calmly. The Triceratops looks expectant.',
            options: {
                'approach triceratops': 'dino.dino_puzzle_triceratops',
                'approach raptor': 'dino.dino_puzzle_fail',
                'leave': 'dino.intro'
            }
        },
        dino_puzzle_triceratops: {
            text: 'The Triceratops lowers its head in respect. The Velociraptor observes you.',
            options: {
                'approach raptor': 'dino.dino_puzzle_success',
                'leave': 'dino.intro'
            }
        },
        dino_puzzle_success: {
            text: 'The Velociraptor clicks and whistles. You take the pulsating plant: a Dino-Lure.',
            options: {
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!hasItem('dino-lure')) {
                    inventory.push('dino-lure');
                }
            }
        },
        dino_puzzle_fail: {
            text: 'The dinosaurs become agitated. You are forced to retreat.',
            options: {
                'leave': 'dino.jungle_path'
            }
        },
        cliff_face: {
            text: 'A massive T-Rex blocks your path to a cave.',
            options: {
                'use dino-lure': () => {
                    if (hasItem('dino-lure')) {
                        removeItem('dino-lure');
                        return 'dino.trex_distracted';
                    }
                    return 'dino.trex_no_lure';
                },
                'sneak past': 'dino.trex_fail',
                'leave': 'dino.intro'
            }
        },
        trex_distracted: {
            text: 'The T-Rex lumbers away to investigate the lure. The path to the cave is clear.',
            options: {
                'enter cave': 'dino.cave',
                'leave': 'dino.intro'
            }
        },
        trex_no_lure: {
            text: 'You have nothing to distract the beast with.',
            options: {
                'leave': 'dino.intro'
            }
        },
        trex_fail: {
            text: 'The T-Rex spots you. It\'s over.',
            options: {
                'start over': 'core.start'
            }
        },
        cave: {
            text: 'Inside you find a piece of the Chronos Sphere. It pulses with intense energy.',
            options: {
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!hasItem('sphere piece')) {
                    inventory.push('sphere piece');
                }
                paradoxScore += 40;
            }
        },
        swamp: {
            text: 'A murky swamp with glowing fungi. A massive skeleton has a pulsating light in its eye socket. A weeping tree nearby oozes thick sap.',
            options: {
                'use vines': 'dino.swing_to_skeleton',
                'collect prehistoric sap': () => {
                    if (!hasItem('Prehistoric Sap')) {
                        inventory.push('Prehistoric Sap');
                        lastResponse = "You collect the warm, glowing sap.";
                    }
                    return 'dino.swamp';
                },
                'leave': 'dino.intro'
            }
        },
        swing_to_skeleton: {
            text: 'You swing out and land on the skull, grabbing the Pulsating Crystal.',
            options: {
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!hasItem('Pulsating Crystal')) {
                    inventory.push('Pulsating Crystal');
                }
            }
        }
    },
    past: {
        intro: {
            text: 'A bustling medieval marketplace. Merchants hawk wares, and a guard eyes you suspiciously. You see a forge, an alchemist shop, a tavern, and a path to a monastery.',
            options: {
                'blacksmith': 'past.blacksmith',
                'alchemist': 'past.alchemist_shop',
                'tavern': 'past.tavern',
                'visit monastery': () => {
                    if (rumorsCollected.includes('singer') && rumorsCollected.includes('innkeeper')) {
                        return 'past.monastery';
                    }
                    return 'past.monastery_locked';
                },
                'return to sphere': 'core.sphere'
            }
        },
        monastery_locked: {
            text: 'The path to the monastery is guarded. "No strangers allowed unless they have business with the Brothers," the guard says. You need to know more about what\'s going on here.',
            options: {
                'back': 'past.intro'
            }
        },
        monastery: {
            text: 'A secluded monastery on a hill. A stone door in the courtyard pulses with frequency.',
            options: {
                'visit library': 'past.library',
                'examine stone door': 'past.stone_door',
                'leave': 'past.intro'
            }
        },
        stone_door: {
            text: 'The granite door has no keyhole. It hums at a specific frequency.',
            options: {
                'use sonic resonator': () => {
                    if (hasItem('Sonic Resonator')) return 'past.hidden_chamber';
                    return 'past.stone_door_fail';
                },
                'leave': 'past.monastery'
            }
        },
        stone_door_fail: {
            text: 'The door doesn\'t budge. You need something to resonate with its frequency.',
            options: {
                'leave': 'past.monastery'
            }
        },
        hidden_chamber: {
            text: 'The door slides open. Inside is a study with a nameplate: "Dr. Aris Thorne". A notebook here mentions a "Temporal Constant" of 1.618 and a heartbreaking letter to his daughter, Elara.',
            options: {
                'leave': 'past.monastery'
            },
            onEnter: () => {
                if (!journal.includes("Dr. Aris Thorne's study found. Constant: 1.618. He is trying to save his daughter.")) {
                    journal.push("Dr. Aris Thorne's study found. Constant: 1.618. He is trying to save his daughter.");
                }
            }
        },
        library: {
            text: 'Ancient scrolls and books. A chest has a riddle: "I have a spine, but no bones. I have pages, but no age. What am I?"',
            options: {
                'a book': 'past.library_puzzle_success',
                'read journal': 'past.antagonist_journal_1',
                'take encryption key': () => {
                    if (!hasItem('Encryption Key')) {
                        inventory.push('Encryption Key');
                        lastResponse = "You find an ancient encryption key hidden in a hollowed-out book.";
                    }
                    return 'past.library';
                },
                'leave': 'past.monastery'
            }
        },
        library_puzzle_success: {
            text: 'The chest opens, revealing the Temporal Core (Past).',
            options: {
                'leave': 'past.monastery'
            },
            onEnter: () => {
                if (!hasItem('Temporal Core (Past)')) {
                    inventory.push('Temporal Core (Past)');
                }
            }
        },
        antagonist_journal_1: {
            text: '"I can save her. They will call me a monster, but they don\'t understand. I\'m fixing the timeline for my daughter."',
            options: {
                'leave': 'past.library'
            },
            onEnter: () => {
                if (!journal.includes('Antagonist wants to save his daughter.')) {
                    journal.push('Antagonist wants to save his daughter.');
                }
            }
        },
        alchemist_shop: {
            text: 'Potions and herbs. The alchemist greets you.',
            options: {
                'ask for challenge': 'past.alchemist_riddle',
                'trade chronos-fern': () => {
                    if (hasItem('Chronos-Fern')) {
                        removeItem('Chronos-Fern');
                        reputation += 20;
                        inventory.push('temporal dust');
                        lastResponse = "The alchemist is delighted! 'This is rare indeed!' He gives you Temporal Dust and respects you more.";
                    } else {
                        return 'past.alchemist_no_fern';
                    }
                    return 'past.alchemist_shop';
                },
                'say "Aurum"': () => {
                    if (memory.includes('alchemist_password')) return 'past.alchemist_secret';
                    return 'past.alchemist_confused';
                },
                'leave': 'past.intro'
            }
        },
        alchemist_no_fern: {
            text: '"A Chronos-Fern? I haven\'t seen one in years. They used to grow near prehistoric swamps, or so the legends say."',
            options: {
                'back': 'past.alchemist_shop'
            }
        },
        alchemist_secret: {
            text: 'He beckons you closer. "A friend of the order. Take this Temporal Catalyst."',
            options: {
                'leave': 'past.alchemist_shop'
            },
            onEnter: () => {
                if (!hasItem('Temporal Catalyst')) {
                    inventory.push('Temporal Catalyst');
                }
            }
        },
        alchemist_riddle: {
            text: '"I have cities, but no houses. Mountains, but no trees. What am I?"',
            options: {
                'a map': 'past.alchemist_riddle_success',
                'leave': 'past.intro'
            }
        },
        alchemist_riddle_success: {
            text: 'He hands you Temporal Dust. "It can mend small paradoxes."',
            options: {
                'leave': 'past.intro'
            },
            onEnter: () => {
                if (!hasItem('temporal dust')) {
                    inventory.push('temporal dust');
                }
            }
        },
        blacksmith: {
            text: 'The air is hot. The blacksmith grunts, "What do you want?"',
            options: {
                'ask about metal': () => {
                    if (reputation >= 10) return 'past.blacksmith_metal';
                    return 'past.blacksmith_cold';
                },
                'leave': 'past.intro'
            }
        },
        blacksmith_cold: {
            text: '"I don\'t talk to strangers who haven\'t made a name for themselves. Go help someone in the tavern first."',
            options: {
                'leave': 'past.intro'
            }
        },
        blacksmith_metal: {
            text: 'He shows you a humming metal object. "Found this in a crater. Yours for a price."',
            options: {
                'buy cpu': () => {
                    inventory.push('ancient cpu');
                    journal.push('Acquired Ancient CPU from blacksmith.');
                    return 'past.intro';
                },
                'leave': 'past.intro'
            }
        },
        tavern: {
            text: 'Music and shouting. A singer, knights, an innkeeper, and a mysterious stranger are here.',
            options: {
                'talk to singer': 'past.singer',
                'talk to innkeeper': 'past.innkeeper',
                'talk to stranger': 'past.stranger_start',
                'eavesdrop': 'past.eavesdrop',
                'leave': 'past.intro'
            }
        },
        singer: {
            text: 'She sings a sad song. "Hello, traveler."',
            options: {
                'compliment song': () => {
                    reputation += 15;
                    rumorsCollected.push('singer');
                    lastResponse = "She blushes. 'Thank you, kind soul. People here have forgotten how to listen.'";
                    return 'past.tavern';
                },
                'leave': 'past.tavern'
            }
        },
        innkeeper: {
            text: '"What can I get you? Rumors are free, but drinks cost coins."',
            options: {
                'ask about rumors': () => {
                    rumorsCollected.push('innkeeper');
                    lastResponse = '"They say a hooded figure was looking for a strange metal at the forge."';
                    return 'past.tavern';
                },
                'leave': 'past.tavern'
            }
        },
        eavesdrop: {
            text: 'You hear a knight mention the alchemist\'s password: "Aurum".',
            onEnter: () => {
                if (!memory.includes('alchemist_password')) memory.push('alchemist_password');
            },
            options: {
                'back': 'past.tavern'
            }
        },
        stranger_start: {
            text: 'The stranger has sharp eyes. "Not from around here, are you?"',
            dialogue: {
                start: {
                    text: '"I see the threads of time on you. Why are you here?"',
                    options: {
                        'save the world': 'world',
                        'show locket': 'locket'
                    }
                },
                world: {
                    text: '"Noble but naive. Interference only makes it worse."',
                    nextState: 'past.tavern'
                },
                locket: {
                    text: 'His eyes widen. "Elara\'s locket... My Elara. Where did you find this?"',
                    onChoose: () => {
                        journal.push('The stranger is Dr. Thorne. He recognized the locket.');
                    },
                    nextState: 'past.tavern'
                }
            }
        }
    },
    future: {
        intro: {
            text: 'A city of chrome and neon. Drones scan the populace. You see a market, a tech lab, and a massive AI tower.',
            options: {
                'market': 'future.cyber_market',
                'enter lab': 'future.tech_lab',
                'approach tower': 'future.ai_tower',
                'leave': 'core.sphere'
            }
        },
        tech_lab: {
            text: 'Advanced equipment hums. A terminal shows temporal equations.',
            options: {
                'use terminal': 'future.use_terminal',
                'craft stabilizer': () => {
                    if (hasItem('ancient cpu') && hasItem('Stabilizing Agent') && hasItem('Prehistoric Sap')) {
                        removeItem('ancient cpu');
                        removeItem('Stabilizing Agent');
                        removeItem('Prehistoric Sap');
                        inventory.push('temporal stabilizer');
                        lastResponse = "You successfully crafted the Temporal Stabilizer!";
                    } else {
                        lastResponse = "Missing components: Ancient CPU, Stabilizing Agent, or Prehistoric Sap.";
                    }
                    return 'future.tech_lab';
                },
                'take resonator': () => {
                    if (!hasItem('Sonic Resonator')) {
                        inventory.push('Sonic Resonator');
                        lastResponse = "You take the Sonic Resonator.";
                    }
                    return 'future.tech_lab';
                },
                'leave': 'future.intro'
            }
        },
        use_terminal: {
            text: 'The terminal scans your items. It suggests a Stabilizing Agent can be crafted from a Pulsating Crystal and Temporal Dust.',
            options: {
                'leave': 'future.tech_lab'
            }
        },
        cyber_market: {
            text: 'Holographic ads everywhere. A vendor wants an Ancient CPU. A shady dealer sells decoys. A broker offers info.',
            options: {
                'buy temporal dust': () => {
                    if (hasItem('ancient cpu')) {
                        removeItem('ancient cpu');
                        inventory.push('temporal dust');
                        lastResponse = "You trade the CPU for Temporal Dust.";
                    } else {
                        lastResponse = "You have no Ancient CPU to trade.";
                    }
                    return 'future.cyber_market';
                },
                'buy decoy': () => {
                    inventory.push('Stealth Decoy');
                    return 'future.cyber_market';
                },
                'talk to data broker': 'future.data_broker',
                'leave': 'future.intro'
            }
        },
        data_broker: {
            text: '"I have info, but I need a Bio-ID chip from the AI tower first."',
            options: {
                'leave': 'future.cyber_market'
            }
        },
        ai_tower: {
            text: 'The monolithic tower of the city AI. Security is tight.',
            options: {
                'use encryption key': () => {
                    if (hasItem('Encryption Key')) return 'future.hacking_gate_1';
                    lastResponse = "The first security gate is too complex for standard hacking.";
                    return 'future.ai_tower';
                },
                'leave': 'future.intro'
            }
        },
        hacking_gate_1: {
            text: 'Gate 1: Sequence Completion. 2, 3, 5, 7, 11, 13... What is next?',
            options: {
                '15': 'future.hacking_fail',
                '17': 'future.hacking_gate_2',
                '19': 'future.hacking_fail'
            }
        },
        hacking_gate_2: {
            text: 'Gate 2: Logic Deduction. If A then B. B is false. Therefore?',
            options: {
                'A is true': 'future.hacking_fail',
                'A is false': 'future.hacking_gate_3',
                'B is true': 'future.hacking_fail'
            }
        },
        hacking_gate_3: {
            text: 'Gate 3: Mathematical Constant. Enter the Temporal Constant found in the study.',
            options: {
                '3.141': 'future.hacking_fail',
                '1.618': 'future.hacking_success',
                '2.718': 'future.hacking_fail'
            }
        },
        hacking_fail: {
            text: 'Security alerted! A shock resets the system.',
            onEnter: () => { suspicion += 30; },
            options: {
                'back': 'future.ai_tower'
            }
        },
        hacking_success: {
            text: 'Access granted. You find the Temporal Core (Future) and a Temporal Key.',
            onEnter: () => {
                inventory.push('Temporal Core (Future)');
                inventory.push('temporal key');
                journal.push('Obtained Future Core and Temporal Key from AI.');
            },
            options: {
                'leave': 'future.intro'
            }
        },
        antagonist_encounter: {
            text: 'Dr. Thorne corners you. "You don\'t understand the risk you\'re taking." He activates a pulse that drains your energy.',
            onEnter: () => { paradoxScore += 20; },
            options: {
                'try to escape': 'core.antagonist_wins_ending'
            }
        }
    }
};