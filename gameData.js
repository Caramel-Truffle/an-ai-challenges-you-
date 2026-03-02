const gameData = {
    core: {
        start: {
            text: 'You find yourself in a sterile, white room. A single pedestal stands in the center, upon which rests a pulsating, crystalline sphere. A voice echoes in your mind: "The Chronos Sphere is your key and your prison. To escape, you must navigate the currents of time. But be warned, another traveler is lost in time. They will try to stop you, twisting the past to their own design. Do not let them." A faint, feminine whisper echoes in your mind as the voice fades: "He lies..."',
            options: {
                'inspect pedestal': 'core.initialization',
                'touch sphere': 'core.sphere'
            }
        },
        initialization: {
            text: 'The pedestal contains a complex interface for the Chronos Sphere. It requires calibration before use.',
            options: {
                'calibrate chronos': () => {
                    memory.push('calibrated');
                    lastResponse = "Calibration complete. Era selectors active.";
                    return 'core.sphere';
                },
                'back': 'core.start'
            }
        },
        sphere: {
            text: 'As you touch the sphere, your vision blurs. You have activated the Chronos Sphere. Where will you go?',
            options: {
                'prehistoric era': () => {
                    if (!memory.includes('calibrated')) return 'core.initialization';
                    pendingDestination = 'dino.intro';
                    syncLevel = 0;
                    return 'core.vortex';
                },
                'medieval era': () => {
                    if (!memory.includes('calibrated')) return 'core.initialization';
                    pendingDestination = 'past.intro';
                    syncLevel = 0;
                    return 'core.vortex';
                },
                'cyberpunk future': () => {
                    if (!memory.includes('calibrated')) return 'core.initialization';
                    pendingDestination = 'future.intro';
                    syncLevel = 0;
                    return 'core.vortex';
                }
            }
        },
        vortex: {
            text: 'You are suspended in a kaleidoscopic tunnel of light. Temporal sync required to stabilize the jump.',
            options: {
                'sync': () => {
                    syncLevel += 25;
                    if (syncLevel >= 100) return pendingDestination;
                    lastResponse = `Syncing... ${syncLevel}%`;
                    return 'core.vortex';
                }
            }
        },
        paradox_ending: {
            text: 'The world around you shatters into a million crystalline fragments. Your meddling with time has created a paradox that has unraveled reality itself. You are lost in the void between moments.',
            options: { 'start over': 'core.start' }
        },
        end: {
            text: 'You insert the key into the pedestal. The Chronos Sphere flares with a brilliant light, and the room dissolves around you. You have escaped. Congratulations!',
            options: { 'play again': 'core.start' }
        },
        true_ending: {
            text: 'You insert the key into the pedestal. The components you collected resonate with the Sphere, stabilizing the temporal energies. You step out into a world that is finally stable. Dr. Thorne\'s daughter, Elara, is seen in the distance, a reminder of the choice you didn\'t have to make.',
            options: { 'play again': 'core.start' }
        },
        master_of_time_ending: {
            text: 'The Temporal Stabilizer and Elara\'s locket resonate together. You see the entire timeline as a beautiful tapestry. You have not only escaped, but you have ensured Elara grows up and Thorne remains happy. Time is no longer a prison, but a canvas.',
            options: { 'play again': 'core.start' }
        },
        final_choice: {
            text: 'You stand before the Chronos Sphere with the three Cores. You understand Thorne\'s desperation. A choice remains.',
            options: {
                'stabilize timeline': 'core.true_ending',
                'appeal to Thorne': () => hasItem("Elara's Locket") ? 'core.reconciliation_ending' : 'core.final_choice_fail'
            }
        },
        reconciliation_ending: {
            text: 'You show Thorne the locket. The recognition breaks his resolve. Together, you use the Cores to fix the accident without shattering the timeline. Peace is restored.',
            options: { 'play again': 'core.start' }
        },
        final_choice_fail: {
            text: 'You have nothing to appeal to him with. He continues his desperate plan.',
            options: { 'stabilize timeline': 'core.true_ending' }
        },
        rift_1: {
            text: 'The world bleeds. Prehistoric ferns meet holographic billboards. A robotic drone scans a Stegosaurus.',
            options: { 'stabilize rift': () => hasItem('temporal dust') ? 'core.rift_2' : 'core.paradox_ending' }
        },
        rift_2: {
            text: 'Medieval market meets prehistoric moss. A T-Rex knocks over an anvil.',
            options: { 'stabilize rift': () => hasItem('Prehistoric Sap') ? 'core.rift_3' : 'core.paradox_ending' }
        },
        rift_3: {
            text: 'Cyberpunk towers reclaimed by jungle. The Sphere sits at the center of this chaos.',
            options: { 'reach the sphere': 'core.final_choice' }
        }
    },
    dino: {
        intro: {
            text: 'Humidity and ozone fill the air. You are in a lush, prehistoric jungle. Roars echo in the distance.',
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
            text: 'Towering grass restricts your vision. Rustling is everywhere. You must be quiet.',
            listen: () => {
                if (noiseLevel === 0) return "You hear a faint metallic clinking to the right and heavy rustling to the left.";
                if (noiseLevel === 1) return "The rustling to the left is getting closer. Move carefully.";
                if (noiseLevel === 2) return "A low growl vibrates through the ground. One more loud step and it's over.";
                return "Too late.";
            },
            options: {
                'move right': 'dino.find_toy',
                'move left': 'dino.tall_grass_move',
                'move forward': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            }
        },
        tall_grass_move: {
            text: 'You move through the grass. Your footsteps are audible.',
            onEnter: () => {
                noiseLevel++;
                if (noiseLevel > 3) navigateToState('dino.tall_grass_fail');
            },
            options: {
                'move left': 'dino.tall_grass_move',
                'move right': 'dino.tall_grass_move',
                'listen': 'dino.tall_grass',
                'leave': 'dino.intro'
            }
        },
        tall_grass_fail: {
            text: 'You made too much noise. A Utahraptor pounces from the shadows.',
            options: { 'start over': 'core.start' }
        },
        find_toy: {
            text: 'You find a silver locket half-buried. It reads "Elara".',
            onEnter: () => {
                if (!hasItem("Elara's Locket")) {
                    inventory.push("Elara's Locket");
                    journal.push('Found a silver locket with the name "Elara".');
                }
            },
            options: { 'leave': 'dino.intro' }
        },
        ancient_ruins: {
            text: 'An altar stands here with a riddle: "I speak without a mouth and hear without ears. I have no body, but I come alive with wind."',
            puzzle: {
                answer: 'an echo',
                successResponse: 'The altar glows and reveals a core.',
                nextState: 'dino.ruins_success',
                failResponse: 'Nothing happens.'
            },
            options: { 'leave': 'dino.intro' }
        },
        ruins_success: {
            text: 'You have acquired the Temporal Core (Dino).',
            onEnter: () => { if (!hasItem('Temporal Core (Dino)')) inventory.push('Temporal Core (Dino)'); },
            options: { 'leave': 'dino.intro' }
        },
        strange_clearing: {
            text: 'A star map is carved into the ground. Dr. Thorne stands here, watching you.',
            onEnter: () => { moveAntagonist(); },
            options: {
                'talk to Thorne': 'dino.thorne_dialogue',
                'remember symbol': 'dino.remember_symbol',
                'leave': 'dino.intro'
            }
        },
        thorne_dialogue: {
            dialogue: {
                start: {
                    text: '"You are making things worse," Thorne says. "Leave this era while you still can."',
                    options: {
                        'why are you doing this?': 'motive',
                        'i won\'t stop': 'hostile'
                    }
                },
                motive: {
                    text: '"To save her. To save Elara. You wouldn\'t understand."',
                    onChoose: () => { journal.push("Thorne is trying to save someone named Elara."); },
                    nextState: 'dino.intro'
                },
                hostile: {
                    text: 'He glares at you and disappears in a flash.',
                    onChoose: () => { paradoxScore += 5; },
                    nextState: 'dino.intro'
                }
            }
        },
        remember_symbol: {
            text: 'You commit the star map to memory.',
            onEnter: () => { if (!memory.includes('symbol')) memory.push('symbol'); },
            options: { 'leave': 'dino.intro' }
        },
        crashed_ship: {
            text: 'Inside the damaged scout ship, a console flickers.',
            options: {
                'access console': () => memory.includes('symbol') ? 'dino.ship_success' : 'dino.ship_fail',
                'leave': 'dino.intro'
            }
        },
        ship_success: {
            text: 'Using the star map, you unlock the console and retrieve an Ancient CPU.',
            onEnter: () => { if (!hasItem('ancient cpu')) inventory.push('ancient cpu'); },
            options: { 'leave': 'dino.intro' }
        },
        ship_fail: {
            text: 'The symbols are incomprehensible. You need a reference.',
            options: { 'leave': 'dino.intro' }
        },
        swamp: {
            text: 'Murky water and glowing fungi. A massive skeleton rests in a pool. A tree nearby oozes sap.',
            options: {
                'collect prehistoric sap': 'dino.collect_sap',
                'swing to skeleton': 'dino.crystal_hunt',
                'leave': 'dino.intro'
            }
        },
        collect_sap: {
            text: 'You collect the thick, glowing Prehistoric Sap.',
            onEnter: () => { if (!hasItem('Prehistoric Sap')) inventory.push('Prehistoric Sap'); },
            options: { 'leave': 'dino.swamp' }
        },
        crystal_hunt: {
            text: 'You find a Pulsating Crystal in the skeleton\'s eye socket.',
            onEnter: () => { if (!hasItem('Pulsating Crystal')) inventory.push('Pulsating Crystal'); },
            options: { 'leave': 'dino.intro' }
        },
        jungle_path: {
            text: 'Dinosaurs are communicating here. A Stegosaurus, Triceratops, and Raptor.',
            options: {
                'approach Stegosaurus': 'dino.path_stego',
                'leave': 'dino.intro'
            }
        },
        path_stego: {
            text: 'The Stegosaurus seems calm. The Triceratops watches you.',
            options: { 'approach Triceratops': 'dino.path_tri', 'leave': 'dino.intro' }
        },
        path_tri: {
            text: 'The Triceratops bows. The Raptor observes you.',
            options: { 'approach Raptor': 'dino.path_raptor', 'leave': 'dino.intro' }
        },
        path_raptor: {
            text: 'The Raptor clicks approvingly. You find a Fern-Seed.',
            onEnter: () => { if (!hasItem('Chronos-Fern')) inventory.push('Chronos-Fern'); },
            options: { 'leave': 'dino.intro' }
        },
        cliff_face: {
            text: 'A T-Rex blocks the cave entrance.',
            options: {
                'distract with flare': () => hasItem('Stealth Decoy') ? 'dino.cave_entry' : 'dino.cliff_fail',
                'leave': 'dino.intro'
            }
        },
        cave_entry: {
            text: 'Inside the cave, you find a Sonic Resonator.',
            onEnter: () => { if (!hasItem('Sonic Resonator')) inventory.push('Sonic Resonator'); },
            options: { 'leave': 'dino.intro' }
        },
        cliff_fail: {
            text: 'The T-Rex spots you. You have to run!',
            nextState: 'dino.intro'
        }
    },
    past: {
        intro: {
            text: 'Marketplace buzzes with life. Blacksmith, Alchemist, Tavern, and a Monastery on the hill.',
            options: {
                'blacksmith': 'past.blacksmith',
                'alchemist': 'past.alchemist',
                'tavern': 'past.tavern',
                'monastery': () => rumorsCollected.length >= 2 ? 'past.monastery' : 'past.monastery_locked',
                'return to sphere': 'core.sphere'
            }
        },
        monastery_locked: {
            text: 'The monks are reclusive. You need more social standing or rumors to enter.',
            options: { 'leave': 'past.intro' }
        },
        tavern: {
            text: 'Noise and music. A singer, some knights, and an innkeeper are here.',
            options: {
                'talk to singer': 'past.singer',
                'talk to innkeeper': 'past.innkeeper',
                'eavesdrop on knights': 'past.knights',
                'leave': 'past.intro'
            }
        },
        singer: {
            text: 'The singer tells a story of a traveler and his lost daughter.',
            onEnter: () => { if (!rumorsCollected.includes('singer')) rumorsCollected.push('singer'); reputation += 5; },
            options: {
                'compliment her voice': () => { reputation += 10; lastResponse = "She blushes and thanks you."; return 'past.tavern'; },
                'leave': 'past.tavern'
            }
        },
        innkeeper: {
            text: 'The innkeeper mentions a "Dr. Thorne" visiting the monastery.',
            onEnter: () => { if (!rumorsCollected.includes('innkeeper')) rumorsCollected.push('innkeeper'); },
            options: {
                'buy a round for the house': () => { reputation += 15; lastResponse = "The tavern cheers!"; return 'past.tavern'; },
                'leave': 'past.tavern'
            }
        },
        knights: {
            text: 'The knights mention a secret password "Aurum" for the alchemist.',
            onEnter: () => { if (!memory.includes('Aurum')) memory.push('Aurum'); },
            options: { 'leave': 'past.tavern' }
        },
        alchemist: {
            text: 'Potions and dust line the shelves.',
            options: {
                'trade Fern-Seed': () => hasItem('Chronos-Fern') ? 'past.alchemist_fern' : 'past.alchemist_no_fern',
                'say "Aurum"': () => memory.includes('Aurum') ? 'past.alchemist_secret' : 'past.alchemist_confused',
                'ask about synthesis': 'past.alchemist_synthesis',
                'leave': 'past.intro'
            }
        },
        alchemist_no_fern: {
            text: '"You have no exotic flora to trade, traveler," the alchemist says with a sigh.',
            options: { 'back': 'past.alchemist' }
        },
        alchemist_confused: {
            text: '"Aurum? Yes, gold is beautiful, but I am not buying today."',
            options: { 'back': 'past.alchemist' }
        },
        alchemist_fern: {
            text: 'He is delighted and gives you Temporal Dust.',
            onEnter: () => { removeItem('Chronos-Fern'); inventory.push('temporal dust'); reputation += 20; },
            options: { 'leave': 'past.alchemist' }
        },
        alchemist_secret: {
            text: 'He gives you a Temporal Catalyst.',
            onEnter: () => { inventory.push('Temporal Catalyst'); reputation += 5; },
            options: { 'leave': 'past.alchemist' }
        },
        alchemist_synthesis: {
            text: 'Use "craft stabilizing agent" command if you have the materials.',
            options: { 'leave': 'past.alchemist' }
        },
        blacksmith: {
            text: 'The smith has an Ancient CPU he found.',
            options: {
                'buy CPU': () => { if (reputation >= 10) { inventory.push('ancient cpu'); return 'past.intro'; } lastResponse = "He doesn't trust you."; return 'past.blacksmith'; },
                'help him with the forge': () => { reputation += 10; lastResponse = "He appreciates the help."; return 'past.blacksmith'; },
                'leave': 'past.intro'
            }
        },
        monastery: {
            text: 'The monks welcome you. A library and a hidden stone door are here.',
            options: {
                'visit library': 'past.library',
                'examine stone door': 'past.stone_door',
                'leave': 'past.intro'
            }
        },
        library: {
            text: 'Ancient scrolls. One riddle: "I have a spine but no bones, pages but no age."',
            puzzle: {
                answer: 'a book',
                successResponse: 'A compartment opens with a core.',
                nextState: 'past.library_success',
                failResponse: 'The chest stays shut.'
            },
            options: { 'read journal': 'past.thorne_journal', 'leave': 'past.monastery' }
        },
        library_success: {
            text: 'Acquired Temporal Core (Past).',
            onEnter: () => { if (!hasItem('Temporal Core (Past)')) inventory.push('Temporal Core (Past)'); },
            options: { 'leave': 'past.monastery' }
        },
        thorne_journal: {
            text: 'Thorne\'s journal: "The AI tower in the future holds the final piece. I must use the constant 1.618 to bypass it."',
            onEnter: () => { journal.push("Temporal constant is 1.618."); },
            options: { 'leave': 'past.library' }
        },
        stone_door: {
            text: 'A door with no handles. It resonates with a low frequency.',
            options: {
                'use Sonic Resonator': () => hasItem('Sonic Resonator') ? 'past.hidden_chamber' : 'past.door_locked',
                'leave': 'past.monastery'
            }
        },
        door_locked: {
            text: 'The door remains sealed. It needs a specific frequency to open.',
            options: { 'leave': 'past.monastery' }
        },
        hidden_chamber: {
            text: 'Thorne\'s secret study. You find an Encryption Key.',
            onEnter: () => { if (!hasItem('Encryption Key')) inventory.push('Encryption Key'); },
            options: { 'leave': 'past.monastery' }
        }
    },
    future: {
        intro: {
            text: 'Chrome and neon. AI Tower, Cyber Market, and Tech Lab.',
            onEnter: () => { if (hasItem('Bio-ID Chip')) suspicion = Math.max(0, suspicion - 10); },
            options: {
                'market': 'future.market',
                'tech lab': 'future.lab',
                'AI tower': 'future.ai_tower',
                'return to sphere': 'core.sphere'
            }
        },
        market: {
            text: 'Vendors and data brokers.',
            options: {
                'buy Temporal Dust': () => { if (removeItem('ancient cpu')) { inventory.push('temporal dust'); return 'future.market_success'; } return 'future.market_fail'; },
                'buy Stealth Decoy': () => { inventory.push('Stealth Decoy'); return 'future.market'; },
                'buy Bio-ID Chip': () => { if (reputation >= 20) { inventory.push('Bio-ID Chip'); return 'future.market'; } lastResponse = "You aren't well-known enough for that tech."; return 'future.market'; },
                'leave': 'future.intro'
            }
        },
        market_success: {
            text: 'You traded the CPU for a pouch of Temporal Dust.',
            options: { 'leave': 'future.market' }
        },
        market_fail: {
            text: 'You have nothing valuable to trade for the dust.',
            options: { 'leave': 'future.market' }
        },
        lab: {
            text: 'Advanced equipment for crafting.',
            options: {
                'use terminal': 'future.lab_info',
                'craft stabilizer': 'future.lab_craft',
                'leave': 'future.intro'
            }
        },
        lab_info: {
            text: 'The terminal lists requirements for the Temporal Stabilizer: Ancient CPU, Stabilizing Agent, and Prehistoric Sap.',
            options: { 'back': 'future.lab' }
        },
        lab_craft: {
            text: 'Use "craft temporal stabilizer" command.',
            options: { 'leave': 'future.lab' }
        },
        ai_tower: {
            text: 'The AI core. Three security gates block the way.',
            options: {
                'hack Gate 1': () => hasItem('Encryption Key') ? 'future.hacking_1' : 'future.ai_fail',
                'leave': 'future.intro'
            }
        },
        ai_fail: {
            text: 'The interface remains dark. You need a physical access key.',
            options: { 'leave': 'future.intro' }
        },
        hacking_1: {
            text: 'Gate 1: Sequence 2, 3, 5, 7, 11, 13, ...',
            puzzle: {
                answer: '17',
                successResponse: 'Gate 1 bypassed.',
                nextState: 'future.hacking_2',
                failResponse: 'Access denied.'
            }
        },
        hacking_2: {
            text: 'Gate 2: Next Fibonacci number after 5?',
            puzzle: {
                answer: '8',
                successResponse: 'Gate 2 bypassed.',
                nextState: 'future.hacking_3',
                failResponse: 'Access denied.'
            }
        },
        hacking_3: {
            text: 'Gate 3: Enter the Temporal Constant.',
            puzzle: {
                answer: '1.618',
                successResponse: 'Full access granted.',
                nextState: 'future.ai_core',
                failResponse: 'Security alerted.'
            }
        },
        ai_core: {
            text: 'The final Temporal Core and the Temporal Key are here.',
            onEnter: () => {
                if (!hasItem('Temporal Core (Future)')) inventory.push('Temporal Core (Future)');
                if (!hasItem('temporal key')) inventory.push('temporal key');
                paradoxScore += 30;
            },
            options: { 'leave': 'future.intro' }
        },
        antagonist_encounter: {
            text: 'Thorne confronts you. "You don\'t understand the cost!"',
            options: {
                'use key': 'core.rift_1',
                'surrender': 'core.paradox_ending'
            }
        }
    }
};
