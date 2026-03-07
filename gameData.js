const gameData = {
    core: {
        start: {
            text: 'You find yourself in a sterile, white room. A single pedestal stands in the center, upon which rests a pulsating, crystalline sphere. A voice echoes in your mind: "The Chronos Sphere is your key and your prison. To escape, you must navigate the currents of time. But be warned, another traveler is lost in time. They will try to stop you, twisting the past to their own design. Do not let them." A faint, feminine whisper echoes in your mind as the voice fades: "He lies..."',
            options: {
                'touch sphere': 'core.sphere',
                'inspect pedestal': 'core.initialization'
            }
        },
        initialization: {
            text: 'The pedestal is covered in ancient, geometric carvings that seem to hum in resonance with the sphere. A small, circular indentation on the side is labeled "CALIBRATION INTERFACE".',
            options: {
                'calibrate chronos': 'core.sphere',
                'back': 'core.start'
            }
        },
        sphere: {
            text: 'As you touch the sphere, your vision blurs. You feel a disorienting pull, and the world around you dissolves into a vortex of light and color. You have activated the Chronos Sphere. Where will you go? (dino/past/future)',
            options: {
                'dino': 'dino.intro',
                'past': 'past.intro',
                'future': 'future.intro'
            }
        },
        vortex: {
            text: 'You are caught in the swirling currents of the temporal vortex. The Chronos Sphere hums as it tries to lock onto your destination. You must synchronize your temporal signature.',
            options: {
                'sync': () => {
                    syncLevel += 25;
                    if (syncLevel >= 100) {
                        const dest = pendingDestination;
                        pendingDestination = null;
                        syncLevel = 0;
                        return dest;
                    }
                    return 'core.vortex';
                }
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
                'help the antagonist': 'core.reconciliation_ending',
                'appeal to thorne': () => {
                    if (hasItem("Elara's Locket")) return 'core.reconciliation_ending';
                    return 'core.final_choice';
                }
            }
        },
        reconciliation_ending: {
            text: 'You choose to help Dr. Thorne. Using Elara\'s locket as a focus, you stabilize the temporal rift while he pulls his daughter from the moment of the accident. The paradox is immense, but the locket acts as a stabilizer. The timeline ripples and settles. You find yourself back in the white room, but it\'s no longer a prison. It\'s an observatory. Dr. Thorne and Elara are safe in a stable pocket of time. You have saved them both, and in doing so, saved the timeline from his desperation.',
            options: {
                'play again': 'core.start'
            }
        },
        true_ending: {
            text: 'You insert the key into the pedestal. The Temporal Stabilizer components in your inventory resonate with the Sphere, stabilizing the temporal energies. The room dissolves, not into a chaotic vortex, but into a serene landscape of swirling nebulae. You have escaped and mastered the currents of time. You are free to choose your own destiny.',
            options: {
                'play again': 'core.start'
            }
        },
        rift_1: {
            text: 'As you activate the key, the world doesn\'t dissolve. Instead, it bleeds. You are standing in the prehistoric jungle, but the towering ferns are interspersed with flickering holographic neon billboards advertising bio-implants. A robotic drone from the future hums overhead, scanning a passing Stegosaurus.',
            options: {
                'stabilize rift': () => {
                    if (hasItem('temporal dust')) {
                        removeItem('temporal dust');
                        return 'core.rift_2';
                    }
                    return 'core.rift_1_fail';
                }
            }
        },
        rift_1_fail: {
            text: 'The rift is too unstable! You need something to mend the local temporal fabric.',
            options: { 'back': 'core.rift_1' }
        },
        rift_2: {
            text: 'The scene shifts. You are in the medieval marketplace, but the cobblestones are cracked and overgrown with massive prehistoric moss. A Tyrannosaurus Rex wanders through the stalls, casually knocking over a blacksmith\'s anvil while a confused knight watches from a distance.',
            options: {
                'stabilize rift': () => {
                    if (hasItem('Prehistoric Sap')) {
                        removeItem('Prehistoric Sap');
                        return 'core.rift_3';
                    }
                    return 'core.rift_2_fail';
                }
            }
        },
        rift_2_fail: {
            text: 'The rift is growing! You need a bonding agent from a more primitive age to seal the leak.',
            options: { 'back': 'core.rift_2' }
        },
        rift_3: {
            text: 'Finally, you reach the future city. The neon towers are still there, but they are being reclaimed by the jungle. Vines thick as tree trunks wrap around the skyscrapers, and the artificial sky is filled with the smoke of a distant volcano.',
            options: {
                'reach the sphere': 'core.final_choice'
            }
        }
    },
    dino: {
        intro: {
            text: 'The air is thick with humidity and the smell of ozone. You stand in a lush, prehistoric jungle. Towering ferns and strange, colossal flowers surround you. In the distance, a volcano spews a plume of smoke into the sky. A deep, guttural roar echoes through the trees, a chilling reminder that you are not alone.',
            options: {
                'jungle path': 'dino.jungle_path',
                'enter tall grass': 'dino.tall_grass',
                'swamp': 'dino.swamp',
                'strange clearing': 'dino.strange_clearing',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'You enter a field of towering, prehistoric grass. It\'s thick and restricts your vision. You can hear rustling all around you. You need to be very quiet. (Use "left", "right", or "forward" to move, or "listen" to detect threats)',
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
        tall_grass_move: {
            text: 'You move carefully through the grass. Each step feels like it could be your last.',
            onEnter: () => {
                noiseLevel++;
                if (Math.random() > 0.7) {
                    gameState = 'dino.predator_nearby';
                } else if (Math.random() > 0.8) {
                    gameState = 'dino.find_locket';
                }
            },
            options: {
                'forward': 'dino.tall_grass_move',
                'left': 'dino.tall_grass_move',
                'right': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            }
        },
        predator_nearby: {
            text: 'A low growl vibrates through the ground. The grass ahead is swaying violently. You are very close to a predator!',
            options: {
                'freeze': () => {
                    noiseLevel = Math.max(0, noiseLevel - 1);
                    return 'dino.tall_grass';
                },
                'forward': 'dino.tall_grass_fail',
                'left': 'dino.tall_grass_move',
                'right': 'dino.tall_grass_move'
            }
        },
        tall_grass_fail: {
            text: 'You walk right into the path of a hungry Utahraptor. You don\'t stand a chance.',
            options: {
                'start over': 'core.start'
            }
        },
        find_locket: {
            text: 'You emerge into a small, sunlit patch in the grass. There, half-buried in the soil, is a small, tarnished silver locket. It seems entirely out of place in this prehistoric world.',
            options: {
                'take locket': () => {
                    if (!hasItem("Elara's Locket")) {
                        inventory.push("Elara's Locket");
                        journal.push('Found a silver locket with the name "Elara" in the prehistoric era.');
                    }
                    return 'dino.intro';
                },
                'leave': 'dino.intro'
            }
        },
        strange_clearing: {
            text: 'You find a strange clearing in the jungle. In the center of the clearing, a strange symbol is carved into the ground - a star map with unfamiliar constellations. A hooded figure stands at the far edge, watching you.',
            options: {
                'approach figure': 'dino.antagonist_encounter',
                'examine symbol': 'dino.examine_symbol',
                'leave': 'dino.intro'
            }
        },
        examine_symbol: {
            text: 'The symbol is complex. You realize it\'s not just a map, but a set of coordinates. You commit it to memory.',
            onEnter: () => {
                if (!memory.includes('symbol')) memory.push('symbol');
                journal.push('Recorded a star map symbol from the Dino era.');
            },
            options: { 'leave': 'dino.strange_clearing' }
        },
        antagonist_encounter: {
            text: 'The hooded figure steps forward. "You are meddling with forces you don\'t understand," they whisper. "I am trying to fix what was broken, and you are just another anomaly." They raise a hand, and you feel a wave of nausea as the timeline ripples.',
            onEnter: () => {
                paradoxScore += 15;
            },
            options: {
                'fight back': 'dino.antagonist_fail',
                'flee': 'dino.intro'
            }
        },
        antagonist_fail: {
            text: 'The figure is faster than you. With a flick of their wrist, they send you tumbling back through time.',
            options: { 'return to sphere': 'core.sphere' }
        },
        swamp: {
            text: 'The swamp is murky and smells of sulfur. Massive, weeping trees ooze a thick, amber sap. In the center of a deep pool, you see a skeletal remain of a prehistoric beast with a pulsating crystal in its eye socket.',
            options: {
                'collect prehistoric sap': () => {
                    if (!hasItem('Prehistoric Sap')) {
                        inventory.push('Prehistoric Sap');
                        return 'dino.sap_success';
                    }
                    return 'dino.swamp';
                },
                'reach for crystal': 'dino.crystal_puzzle',
                'leave': 'dino.intro'
            }
        },
        sap_success: {
            text: 'You collect a jar of the thick, glowing sap. It is warm and seems to have temporal binding properties.',
            options: { 'back': 'dino.swamp' }
        },
        crystal_puzzle: {
            text: 'To reach the crystal, you must balance on the floating logs. It\'s a test of timing and rhythm.',
            options: {
                'jump': 'dino.crystal_success',
                'wait': 'dino.swamp'
            }
        },
        crystal_success: {
            text: 'You successfully grab the Pulsating Crystal. It hums with a powerful energy.',
            onEnter: () => {
                if (!hasItem('Pulsating Crystal')) inventory.push('Pulsating Crystal');
            },
            options: { 'return': 'dino.swamp' }
        },
        jungle_path: {
            text: 'The path leads to a series of ancient ruins, older than any known civilization. A stone altar stands in the center, inscribed with a riddle: "I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I?"',
            puzzle: {
                answer: 'echo',
                successResponse: 'The altar glows. A hidden compartment opens.',
                nextState: 'dino.ruins_success'
            },
            options: { 'leave': 'dino.intro' }
        },
        ruins_success: {
            text: 'Inside the compartment, you find a glowing orb. You have acquired the Temporal Core (Dino).',
            onEnter: () => {
                if (!hasItem('Temporal Core (Dino)')) inventory.push('Temporal Core (Dino)');
            },
            options: { 'leave': 'dino.intro' }
        }
    },
    past: {
        intro: {
            text: 'The scent of hay and woodsmoke fills the air. You stand in a bustling medieval marketplace. Merchants hawk their wares, and the air buzzes with activity. A guard eyes you suspiciously from the corner.',
            options: {
                'talk to singer': 'past.singer',
                'talk to innkeeper': 'past.innkeeper',
                'blacksmith': 'past.blacksmith',
                'alchemist': 'past.alchemist',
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
            text: 'The gates to the monastery are barred. A sign reads: "No strangers allowed without local recommendation." You need to gain the trust of the townspeople.',
            options: { 'back': 'past.intro' }
        },
        singer: {
            text: 'A young woman with a lute is singing a ballad about a traveler lost in time. She looks at you with a curious smile.',
            dialogue: {
                start: {
                    text: '"A coin for a song, traveler? Or perhaps you seek something more... elusive?"',
                    options: {
                        'compliment her': 'compliment',
                        'ask about rumors': 'rumors'
                    }
                },
                compliment: {
                    text: '"You have a kind heart, stranger. Not many appreciate the old songs these days."',
                    onChoose: () => {
                        reputation += 15;
                        if (!rumorsCollected.includes('singer')) rumorsCollected.push('singer');
                    },
                    nextState: 'past.intro'
                },
                rumors: {
                    text: '"They say a great scientist once visited the monastery, seeking a way to bring back what was lost. He spoke of constants and variables, things far beyond my understanding."',
                    onChoose: () => {
                        if (!rumorsCollected.includes('singer')) rumorsCollected.push('singer');
                    },
                    nextState: 'past.intro'
                }
            }
        },
        innkeeper: {
            text: 'The innkeeper is a stout man, busy cleaning the counter. He seems to know everyone in town.',
            dialogue: {
                start: {
                    text: '"Welcome to the Rusty Anchor. What can I get for you?"',
                    options: {
                        'buy a drink': 'drink',
                        'ask about the monastery': 'monastery'
                    }
                },
                drink: {
                    text: '"Here you go. Best ale in the kingdom. If you\'re looking for work, the blacksmith is always short-handed."',
                    onChoose: () => {
                        if (!rumorsCollected.includes('innkeeper')) rumorsCollected.push('innkeeper');
                    },
                    nextState: 'past.intro'
                },
                monastery: {
                    text: '"The monastery? A quiet place, but they have a hidden chamber in the library. They say the lead scientist of the Chronos project left a message there."',
                    onChoose: () => {
                        if (!rumorsCollected.includes('innkeeper')) rumorsCollected.push('innkeeper');
                    },
                    nextState: 'past.intro'
                }
            }
        },
        blacksmith: {
            text: 'The blacksmith is hammering away at a piece of glowing metal. He stops and wipes sweat from his brow.',
            options: {
                'ask for ancient cpu': () => {
                    if (reputation >= 10) return 'past.blacksmith_success';
                    return 'past.blacksmith_fail';
                },
                'leave': 'past.intro'
            }
        },
        blacksmith_success: {
            text: '"Ah, you\'re the one everyone\'s talking about. Here, take this strange piece of metal. Found it in a shooting star years ago."',
            onEnter: () => {
                if (!hasItem('Ancient CPU')) inventory.push('Ancient CPU');
            },
            options: { 'leave': 'past.intro' }
        },
        blacksmith_fail: {
            text: '"I don\'t sell to strangers I don\'t trust. Move along."',
            options: { 'back': 'past.intro' }
        },
        alchemist: {
            text: 'The alchemist\'s shop is filled with bubbling vials and the smell of sulfur.',
            options: {
                'trade ancient cpu for dust': () => {
                    if (hasItem('Ancient CPU')) {
                        removeItem('Ancient CPU');
                        inventory.push('temporal dust');
                        inventory.push('temporal dust');
                        return 'past.alchemist_success';
                    }
                    return 'past.alchemist_fail';
                },
                'leave': 'past.intro'
            }
        },
        alchemist_success: {
            text: 'The alchemist\'s eyes widen as he sees the CPU. "A marvelous specimen! Here, take these pouches of temporal dust. They are far more useful to you than this cold metal."',
            options: { 'leave': 'past.intro' }
        },
        alchemist_fail: {
            text: '"I require rare materials for my research. Come back when you have something interesting."',
            options: { 'back': 'past.intro' }
        },
        monastery: {
            text: 'The monastery is a peaceful place of stone and silence. You find the library at the back.',
            options: {
                'search for hidden chamber': 'past.hidden_chamber',
                'leave': 'past.intro'
            }
        },
        hidden_chamber: {
            text: 'You find a loose brick behind a bookshelf. Inside is a small study. A textbook lies open on the desk, with a value scrawled in the margin: "Temporal Constant = 1.618". A final riddle guards the Temporal Core.',
            onEnter: () => {
                journal.push('The Temporal Constant is 1.618.');
                journal.push('The scientist, Dr. Thorne, sought his daughter here.');
            },
            puzzle: {
                answer: 'book',
                successResponse: 'The desk drawer clicks open.',
                nextState: 'past.core_success'
            },
            options: { 'leave': 'past.monastery' }
        },
        core_success: {
            text: 'You found the Temporal Core (Past)!',
            onEnter: () => {
                if (!hasItem('Temporal Core (Past)')) inventory.push('Temporal Core (Past)');
            },
            options: { 'leave': 'past.monastery' }
        }
    },
    future: {
        intro: {
            text: 'The city of Neon-7 is a dizzying mix of chrome, light, and noise. Drones buzz between skyscrapers while the genetically-enhanced populace moves with mechanical precision. Social stealth is key here; stay too long, and security will flag you.',
            options: {
                'cyber-market': 'future.market',
                'tech lab': 'future.lab',
                'ai tower': 'future.tower',
                'return to sphere': 'core.sphere'
            }
        },
        market: {
            text: 'The market is a chaotic sprawl of illegal bio-mods and black-market data. A shady dealer beckons you from a corner.',
            options: {
                'buy bio-id chip': () => {
                    if (hasItem('Ancient CPU')) {
                        removeItem('Ancient CPU');
                        inventory.push('Bio-ID Chip');
                        return 'future.market_success';
                    }
                    return 'future.market_fail';
                },
                'buy stealth decoy': 'future.buy_decoy',
                'leave': 'future.intro'
            }
        },
        market_success: {
            text: 'You trade the ancient metal for a Bio-ID chip. Your suspicion level will now rise more slowly.',
            options: { 'leave': 'future.intro' }
        },
        market_fail: {
            text: '"I only take rare pre-collapse tech," the dealer grumbles.',
            options: { 'back': 'future.market' }
        },
        buy_decoy: {
            text: 'The dealer hands you a small, silver cylinder. "Deploy this when the heat gets too high."',
            onEnter: () => {
                if (!hasItem('Stealth Decoy')) inventory.push('Stealth Decoy');
            },
            options: { 'leave': 'future.market' }
        },
        lab: {
            text: 'The Temporal Mechanics Lab is a clean, sterile environment. A terminal in the center is active, displaying blueprints for a "Temporal Stabilizer".',
            options: {
                'access blueprints': 'future.blueprints',
                'leave': 'future.intro'
            }
        },
        blueprints: {
            text: 'The blueprints list three components: 1. Ancient CPU, 2. Stabilizing Agent (Crafted from Pulsating Crystal + Temporal Dust), 3. Prehistoric Sap. You can "craft temporal stabilizer" if you have all three.',
            options: { 'leave': 'future.lab' }
        },
        tower: {
            text: 'The Monolithic AI Tower houses the city\'s sentient core. Security is absolute.',
            options: {
                'initiate hack': 'future.hacking_gate_1',
                'leave': 'future.intro'
            }
        },
        hacking_gate_1: {
            text: 'Hacking Gate 1: Sequence Completion. Enter the next number in the sequence: 2, 3, 5, 7, 11, 13...',
            puzzle: {
                answer: '17',
                successResponse: 'Encryption bypassed.',
                nextState: 'future.hacking_gate_2'
            },
            options: { 'abort': 'future.intro' }
        },
        hacking_gate_2: {
            text: 'Hacking Gate 2: Fibonacci Sequence. Enter the next number: 1, 1, 2, 3, 5...',
            puzzle: {
                answer: '8',
                successResponse: 'Internal firewall breached.',
                nextState: 'future.hacking_gate_3'
            },
            options: { 'abort': 'future.intro' }
        },
        hacking_gate_3: {
            text: 'Hacking Gate 3: Temporal Constant. Enter the value found in the past.',
            puzzle: {
                answer: '1.618',
                successResponse: 'Core access granted!',
                nextState: 'future.tower_core'
            },
            options: { 'abort': 'future.intro' }
        },
        tower_core: {
            text: 'You have breached the AI core. In the center, suspended in a magnetic field, is the final component.',
            options: {
                'take core': 'future.core_success',
                'access logs': 'future.lab_info'
            }
        },
        core_success: {
            text: 'You have acquired the Temporal Core (Future)!',
            onEnter: () => {
                if (!hasItem('Temporal Core (Future)')) inventory.push('Temporal Core (Future)');
            },
            options: { 'leave': 'future.intro' }
        },
        lab_info: {
            text: 'You access the project logs. "Thorne was obsessed. He wasn\'t just building a sphere; he was building a door. He wanted to go back to the day of the accident. He wanted his daughter back."',
            onEnter: () => {
                journal.push('The antagonist is the lead scientist. They are trying to save their daughter.');
            },
            options: { 'take core': 'future.core_success' }
        }
    }
};