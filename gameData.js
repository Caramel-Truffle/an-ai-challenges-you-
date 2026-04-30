const gameData = {
    core: {
        start: {
            text: 'You find yourself in a sterile, white room. A single pedestal stands in the center, upon which rests a pulsating, crystalline sphere. To initialize the system, you must enter the first four digits of the Temporal Constant (Pi).',
            puzzle: {
                answer: '3141',
                successResponse: 'The Sphere glows with a steady, blue light. Calibration complete.',
                nextState: 'core.room'
            }
        },
        room: {
            text: 'The room is bare, with no discernible doors or windows. The walls hum with a faint energy. The only object of interest is the Chronos Sphere.',
            options: {
                'touch sphere': 'core.sphere'
            }
        },
        sphere: {
            text: 'As you touch the sphere, your vision blurs. You feel a disorienting pull, and the world around you dissolves into a vortex of light and color. You have activated the Chronos Sphere. Where will you go? (dino/past/future)\n\nHint: Gather all three Temporal Cores to ACTIVATE CORES here.',
            options: {
                'dino': 'dino.intro',
                'past': 'past.intro',
                'future': 'future.intro'
            }
        },
        vortex: {
            text: 'You are suspended in a chaotic vortex of temporal energy. The Chronos Sphere hums with strain as it attempts to bridge the era gap. You must SYNC the temporal frequencies to arrive safely at your destination.',
            options: {
                'sync': 'global.sync'
            }
        },
        end: {
            text: 'The Chronos Sphere flares with a brilliant light, and the room dissolves around you. You have escaped. Congratulations!',
            options: {
                'play again': 'core.start'
            }
        },
        master_of_time_ending: {
            text: 'You hand the locket to Dr. Thorne. He falls to his knees, clutching it. The energy from the three cores stabilizes not just the room, but the entire timeline. Beside it, Elara\'s locket begins to glow with a soft, comforting light. You have not only escaped, but you have become a master of time. In this corrected timeline, the accident never happens. Elara grows up, and Thorne remains a brilliant, happy man. Time is no longer a prison, but a canvas for your design.',
            options: {
                'play again': 'core.start'
            }
        },
        true_ending: {
            text: 'You insert the cores into the pedestal, stabilizing the temporal energies. The room dissolves, into a serene landscape of swirling nebulae. You have escaped and mastered the currents of time. Dr. Thorne\'s daughter, Elara, is seen in the distance, a reminder of the choice you didn\'t have to make. You are the master of your own time now.',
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
            text: 'You stand before the Chronos Sphere, the three Temporal Cores orbiting around it. Dr. Thorne stands before you, his eyes filled with a desperate plea. "Please," he whispers. "I just want my daughter back. I can fix the accident. I can save Elara."',
            options: {
                'stabilize the timeline': 'core.true_ending',
                'help Thorne save Elara': () => {
                    const knowsMotive = window.state.journal.some(j => j.toLowerCase().includes('daughter'));
                    const hasLocket = window.state.inventory.includes("Elara's Locket");
                    if (knowsMotive && hasLocket) {
                        return 'core.master_of_time_ending';
                    }
                    return 'core.paradox_ending';
                }
            }
        },
        rift_1: {
            text: 'The world bleeds. Prehistoric jungle meets holographic neon billboards. A robotic drone hums overhead, scanning a passing Stegosaurus.',
            options: {
                'move forward': 'core.rift_2'
            }
        },
        rift_2: {
            text: 'The scene shifts. Medieval marketplace, but overgrown with prehistoric moss. A T-Rex wanders through the stalls.',
            options: {
                'move forward': 'core.rift_3'
            }
        },
        rift_3: {
            text: 'Future city, reclaimed by the jungle. The Chronos Sphere sits at the center, pulsating frantically.',
            options: {
                'reach the sphere': 'core.final_choice'
            }
        }
    },
    dino: {
        intro: {
            text: 'The air is thick with humidity and the smell of ozone. You stand in a lush, prehistoric jungle. You see a murky swamp, a strange clearing, and a field of tall grass.',
            options: {
                'swamp': 'dino.swamp',
                'strange clearing': 'dino.strange_clearing',
                'enter tall grass': 'dino.tall_grass',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'You enter a field of towering prehistoric grass. You need to be careful. Do you move "forward", "left", or "right"? Or perhaps you should LISTEN first?\n\nHint: Too much noise will attract predators.',
            options: {
                'move forward': 'dino.tall_grass_move',
                'move left': 'dino.tall_grass_move',
                'move right': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!window.state.journal.includes('Lost in the tall grass. Something is stalking me.')) {
                    window.state.journal.push('Lost in the tall grass. Something is stalking me.');
                }
            }
        },
        tall_grass_move: {
            text: 'You move through the grass. The rustling continues.',
            options: {
                'move forward': 'dino.tall_grass_move',
                'move left': 'dino.predator_nearby',
                'find locket': 'dino.find_toy',
                'leave': 'dino.intro'
            },
            onEnter: () => {
                window.state.noiseLevel++;
                if (window.state.noiseLevel > 3) navigateToState('dino.tall_grass_fail');
            }
        },
        predator_nearby: {
            text: 'A low growl vibrates through the ground. You are very close to a predator. Which way now?',
            options: {
                'move forward': 'dino.tall_grass_fail',
                'move left': 'dino.tall_grass_move',
                'move right': 'dino.tall_grass_move'
            }
        },
        find_toy: {
            text: 'You find a small, tarnished silver locket half-buried in the soil. You open it and see a holographic photo of a young girl.',
            options: {
                'take locket': 'dino.locket_acquired',
                'leave': 'dino.intro'
            }
        },
        locket_acquired: {
            text: 'You take the locket. On the back, a name is engraved: "Elara".',
            options: {
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!window.state.inventory.includes("Elara's Locket")) {
                    window.state.inventory.push("Elara's Locket");
                }
                if (!window.state.journal.includes('Found a locket with the name "Elara".')) {
                    window.state.journal.push('Found a locket with the name "Elara".');
                }
            }
        },
        tall_grass_fail: {
            text: 'You walk right into the path of a hungry Utahraptor. You don\'t stand a chance.',
            options: {
                'start over': 'core.start'
            }
        },
        swamp: {
            text: 'You enter the swamp. Sturdy vines hang from the trees overhead. In a deep pool, you see a half-submerged skeleton with a pulsating gem in its eye socket.',
            options: {
                'use vines': 'dino.swing_to_skeleton',
                'leave': 'dino.intro'
            }
        },
        swing_to_skeleton: {
            text: 'You swing across and land on the skull.',
            options: {
                'take core': 'dino.core_acquired',
                'leave': 'dino.intro'
            }
        },
        core_acquired: {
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
        strange_clearing: {
            text: 'A strange symbol is carved into the ground. A hooded figure watches you from the edge.',
            options: {
                'talk to hooded figure': 'dino.antagonist_encounter',
                'leave': 'dino.intro'
            }
        },
        antagonist_encounter: {
            text: '"You are meddling with forces you do not understand," the figure whispers. You feel a sharp pain, and the world fades.',
            options: {
                'return to sphere': 'core.sphere'
            },
            onEnter: () => {
                window.state.paradoxScore += 15;
            }
        }
    },
    past: {
        intro: {
            text: 'The scent of hay and woodsmoke fills the air. You stand in a bustling medieval marketplace.',
            options: {
                'tavern': 'past.tavern',
                'alchemist': 'past.alchemist',
                'visit monastery': () => {
                    return window.state.memory.includes('innkeeper_clue') ? 'past.monastery_open' : 'past.monastery';
                },
                'return to sphere': 'core.sphere'
            }
        },
        tavern: {
            text: 'The tavern is crowded. You see an innkeeper polishing a mug.',
            options: {
                'talk to innkeeper': 'past.innkeeper_dialogue',
                'leave': 'past.intro'
            }
        },
        innkeeper_dialogue: {
            dialogue: {
                start: {
                    text: '"Welcome, traveler. Seeking rumors or just a drink?"',
                    options: {
                        'ask about rumors': 'rumors',
                        'ask about the hooded figure': 'hooded'
                    }
                },
                rumors: {
                    text: '"Whispers say an old scientist visited the monastery lately. He seemed... broken."',
                    options: {
                        'ask about monastery': 'hooded',
                        'thank you': 'success'
                    }
                },
                hooded: {
                    text: '"The hooded man? He was looking for his lost daughter, Elara. Said the monastery held the key to her memory."',
                    options: {
                        'thank you': 'success'
                    }
                },
                success: {
                    text: 'You have gathered valuable information.',
                    onEnter: () => {
                        if (!window.state.memory.includes('innkeeper_clue')) window.state.memory.push('innkeeper_clue');
                        if (!window.state.journal.includes('Thorne lost his daughter, Elara.')) window.state.journal.push('Thorne lost his daughter, Elara.');
                    },
                    nextState: 'past.tavern'
                }
            }
        },
        alchemist: {
            text: 'The shop is filled with strange concoctions. A riddle is carved into the counter: "I have cities, but no houses. Mountains, but no trees. What am I?"',
            options: {
                'a map': 'past.alchemist_success',
                'leave': 'past.intro'
            }
        },
        alchemist_success: {
            text: 'The alchemist nods. "Wise. Take this Temporal Dust; it can mend small paradoxes."',
            onEnter: () => {
                if (!window.state.inventory.includes('Temporal Dust')) window.state.inventory.push('Temporal Dust');
            },
            options: {
                'leave': 'past.intro'
            }
        },
        monastery: {
            text: 'The monastery path is blocked. You need a rumor or a reason to be here.',
            options: {
                'leave': 'past.intro'
            }
        },
        monastery_open: {
            text: 'The elderly monk greets you. "Welcome, seeker." You see a library and a sealed stone door.',
            options: {
                'visit library': 'past.library',
                'examine stone door': 'past.stone_door',
                'leave': 'past.intro'
            }
        },
        library: {
            text: 'The monk leads you to a vast library. "A gift for the wise: What has a spine but no bones?"',
            options: {
                'a book': 'past.library_success',
                'leave': 'past.monastery_open'
            }
        },
        library_success: {
            text: 'You have found the Temporal Core (Past).',
            options: {
                'leave': 'past.monastery_open'
            },
            onEnter: () => {
                if (!window.state.inventory.includes('Temporal Core (Past)')) {
                    window.state.inventory.push('Temporal Core (Past)');
                }
            }
        },
        stone_door: {
            text: 'A keypad is embedded in the stone. Inscription: "The first three digits of the Temporal Constant (1.618...)"',
            puzzle: {
                answer: '161',
                successResponse: 'The stone door slides open silently.',
                nextState: 'past.hidden_chamber'
            },
            options: {
                'leave': 'past.monastery_open'
            }
        },
        hidden_chamber: {
            text: 'Inside, you find Dr. Aris Thorne\'s study. A journal entry reads: "My daughter Elara... she was everything. The accident at the lab... I must fix it."',
            options: {
                'leave': 'past.monastery_open'
            },
            onEnter: () => {
                if (!window.state.journal.includes('Dr. Thorne seeks to save his daughter Elara.')) {
                    window.state.journal.push('Dr. Thorne seeks to save his daughter Elara.');
                }
            }
        }
    },
    future: {
        intro: {
            text: 'Chrome and neon. AI towers and flying vehicles. A market is nearby.',
            options: {
                'market': 'future.market',
                'approach tower': 'future.ai_tower',
                'return to sphere': 'core.sphere'
            }
        },
        market: {
            text: 'A merchant offers a data spike in exchange for knowledge of the prehistoric era.',
            options: {
                'describe prehistoric era': () => {
                    return window.state.journal.some(j => j.includes('tall grass')) ? 'future.market_success' : 'future.market_fail';
                },
                'leave': 'future.intro'
            }
        },
        market_success: {
            text: 'The merchant is fascinated. "Take this data spike. It can disrupt AI firewalls."',
            onEnter: () => {
                if (!window.state.inventory.includes('Data Spike')) window.state.inventory.push('Data Spike');
            },
            options: {
                'leave': 'future.intro'
            }
        },
        market_fail: {
            text: '"You know nothing of the ancient world," the merchant sneers.',
            options: {
                'leave': 'future.intro'
            }
        },
        ai_tower: {
            text: 'A holographic interface appears. "State your purpose."',
            options: {
                'hack security': () => {
                    return window.state.inventory.includes('Data Spike') ? 'future.hacking_node_1' : 'future.ai_tower_denied';
                },
                'leave': 'future.intro'
            }
        },
        ai_tower_denied: {
            text: '"Access denied. Unauthorized signature detected."',
            options: {
                'leave': 'future.intro'
            }
        },
        hacking_node_1: {
            text: 'Node 1: Encryption clue: "Next prime after 11."',
            puzzle: {
                answer: '13',
                successResponse: 'Node 1 bypassed.',
                nextState: 'future.hacking_node_2'
            }
        },
        hacking_node_2: {
            text: 'Node 2: Encryption clue: "What is 6 squared?"',
            puzzle: {
                answer: '36',
                successResponse: 'Node 2 bypassed.',
                nextState: 'future.hacking_success'
            }
        },
        hacking_success: {
            text: 'Access granted. Inside the AI core, you find the final Temporal Core.',
            options: {
                'take core': 'future.core_acquired',
                'leave': 'future.intro'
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
        }
    },
    global: {
        sync: {
            text: 'SYNC in progress...',
            options: {}
        }
    }
};
