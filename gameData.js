const gameData = {
    core: {
        start: {
            text: 'THE CHRONOS SPHERE IS OFFLINE. SYSTEM INITIALIZATION REQUIRED. THE DISPLAY FLICKERS WITH A GEOMETRIC SYMBOL OF A CIRCLE. ENTER 4-DIGIT CALIBRATION CODE (FIRST 4 DIGITS OF PI):',
            puzzle: {
                answer: '3141',
                successResponse: 'CALIBRATION SUCCESSFUL. SYSTEM ONLINE. WELCOME, TRAVELER.',
                nextState: 'core.intro'
            }
        },
        intro: {
            text: 'You find yourself in a sterile, white room. A single pedestal stands in the center, upon which rests a pulsating, crystalline sphere. A voice echoes in your mind: "The Chronos Sphere is your key and your prison. To escape, you must navigate the currents of time. But be warned, another traveler is lost in time. They will try to stop you, twisting the past to their own design. Do not let them." A faint, feminine whisper echoes in your mind as the voice fades: "He lies..."',
            options: {
                'touch sphere': 'core.sphere',
                'look around': 'core.room'
            }
        },
        room: {
            text: 'The room is bare, with no discernible doors or windows. The walls hum with a faint energy. The only object of interest is the Chronos Sphere.',
            options: {
                'touch sphere': 'core.sphere'
            }
        },
        sphere: {
            text: 'The Chronos Sphere pulses with infinite potential. Where will you focus your temporal energy?',
            options: {
                'prehistoric era': 'dino.intro',
                'medieval era': 'past.intro',
                'future era': 'future.intro',
                'activate cores': () => {
                    const hasCores = inventory.includes('Temporal Core (Dino)') &&
                                   inventory.includes('Temporal Core (Past)') &&
                                   inventory.includes('Temporal Core (Future)');
                    if (hasCores) return 'core.antagonist_confrontation';
                    return 'core.sphere_insufficient_power';
                }
            }
        },
        sphere_insufficient_power: {
            text: 'The Sphere requires more energy to reach its full potential. You need the three Temporal Cores from across time.',
            options: { 'back': 'core.sphere' }
        },
        vortex: {
            text: 'You are suspended in the Temporal Vortex. Reality is a blur of shifting colors. Your body feels the strain of jumping between eras. You must "sync" with the timeline to stabilize.',
            options: {
                'sync': 'core.vortex',
                'return to hub': 'core.sphere'
            }
        },
        antagonist_confrontation: {
            text: 'As the three cores snap into place, the room shatters. You stand in a fractured reality. Dr. Aris Thorne, no longer hooded, stands before you. "I cannot let you stabilize it," he shouts. "If you do, the accident remains. Elara remains... gone. I have spent centuries trying to find the perfect configuration to save her. Give me the cores!"',
            options: {
                'fight him': 'core.antagonist_wins_ending',
                'reason with him': () => {
                    const hasLocket = inventory.includes("Elara's Locket");
                    const knowsName = journal.includes('Found a silver locket with the name "Elara" in the prehistoric era.');
                    if (hasLocket && knowsName) return 'core.redemption_dialogue';
                    return 'core.reason_fail';
                }
            }
        },
        reason_fail: {
            text: '"You know nothing of my pain!" Thorne screams. He activates a temporal disruptor. You are lost in the void.',
            options: { 'start over': 'core.start' }
        },
        redemption_dialogue: {
            text: 'You hold up the locket. "Aris, stop. I found this. In the tall grass... millions of years ago. It belongs to Elara." Thorne freezes. His eyes well with tears as he sees the holographic photo. "Where... how?"',
            options: {
                'explain the locket': 'core.redemption_success'
            }
        },
        redemption_success: {
            text: '"I am not your enemy, Aris. We can fix this without destroying reality. Use the Stabilizing Agent. It can anchor her existence without unraveling the timeline."',
            options: {
                'save elara together': () => {
                    if (inventory.includes('Stabilizing Agent')) return 'core.master_of_time_ending';
                    return 'core.missing_agent_ending';
                }
            }
        },
        master_of_time_ending: {
            text: 'Together, you and Thorne combine the power of the cores and the Stabilizing Agent. The timeline ripples, then settles into a new, stable shape. In this new world, the accident never happened. Thorne is a happy father, and Elara grows up to be a brilliant scientist. You have become the Guardian of Time, watching over a world you helped heal.',
            options: { 'play again': 'core.start' }
        },
        missing_agent_ending: {
            text: 'Thorne takes the cores, but without the Stabilizing Agent, the energy is too volatile. He saves Elara, but at the cost of his own existence. You are left alone in a restored world, a silent witness to his sacrifice.',
            options: { 'play again': 'core.start' }
        },
        paradox_ending: {
            text: 'The world around you shatters into a million crystalline fragments. Your meddling with time has created a paradox that has unraveled reality itself. You are lost in the void between moments.',
            options: { 'start over': 'core.start' }
        },
        antagonist_wins_ending: {
            text: 'You are trapped in a timeless void, a prison of the antagonist\'s making. You have failed. The antagonist has won. Their plan to reshape the past is now unopposed.',
            options: { 'start over': 'core.start' }
        }
    },
    dino: {
        intro: {
            text: 'Prehistoric Era. The air is thick with humidity and the smell of ozone. Giant ferns tower overhead. You see a murky swamp, a strange clearing, and a field of tall grass.',
            options: {
                'swamp': 'dino.swamp',
                'strange clearing': 'dino.strange_clearing',
                'enter tall grass': 'dino.tall_grass',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'You enter a field of towering, prehistoric grass. You can hear rustling all around you. You need to be "silent". Use "forward", "left", or "right". (Moving adds Noise)',
            options: {
                'forward': 'dino.tall_grass_move',
                'left': 'dino.tall_grass_move',
                'right': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (state.noiseLevel === 0) {
                   if (!journal.includes('Lost in the tall grass. Something is stalking me.')) {
                        journal.push('Lost in the tall grass. Something is stalking me.');
                    }
                }
            }
        },
        tall_grass_move: {
            text: 'You step carefully through the grass. The rustling continues.',
            options: {
                'forward': () => { state.noiseLevel += 10; return state.noiseLevel > 30 ? 'dino.tall_grass_fail' : 'dino.tall_grass_move'; },
                'left': () => { state.noiseLevel += 5; return 'dino.tall_grass_move'; },
                'right': 'dino.find_toy',
                'leave': 'dino.intro'
            }
        },
        find_toy: {
            text: 'You emerge into a small, sunlit patch. There, half-buried in the soil, is a tarnished silver locket. It seems entirely out of place here. You open it and see a holographic photo of a young girl.',
            options: {
                'take locket': 'dino.locket_acquired',
                'leave': 'dino.intro'
            }
        },
        locket_acquired: {
            text: 'You take the locket. On the back, a name is engraved: "Elara".',
            options: { 'leave': 'dino.intro' },
            onEnter: () => {
                if (!inventory.includes("Elara's Locket")) inventory.push("Elara's Locket");
                if (!journal.includes('Found a silver locket with the name "Elara" in the prehistoric era.')) {
                    journal.push('Found a silver locket with the name "Elara" in the prehistoric era.');
                }
            }
        },
        tall_grass_fail: {
            text: 'You made too much noise. A Utahraptor bursts from the grass. You don\'t stand a chance.',
            options: { 'start over': 'core.start' }
        },
        strange_clearing: {
            text: 'In the center of the clearing, an ancient stone altar stands, covered in a language you instinctively understand. "I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I?"',
            puzzle: {
                answer: 'an echo',
                successResponse: 'The altar glows. A hidden compartment opens, revealing a pulsating gem.',
                nextState: 'dino.core_acquired'
            }
        },
        core_acquired: {
            text: 'You have found the Temporal Core (Dino).',
            options: { 'leave': 'dino.intro' },
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Dino)')) inventory.push('Temporal Core (Dino)');
            }
        },
        swamp: {
            text: 'The air is thick with decay. Glowing fungi illuminate the murky water. You see a weeping tree oozing a thick, amber sap, and a half-submerged skeleton in the distance.',
            options: {
                'collect prehistoric sap': 'dino.collect_sap',
                'reach skeleton': 'dino.skeleton_reach',
                'leave': 'dino.intro'
            }
        },
        collect_sap: {
            text: 'You collect the thick, glowing sap. It feels warm and highly reactive.',
            options: { 'back': 'dino.swamp' },
            onEnter: () => {
                if (!inventory.includes('Prehistoric Sap')) inventory.push('Prehistoric Sap');
            }
        },
        skeleton_reach: {
            text: 'You swing across the vines to the skeleton. Inside its eye socket is a faint light.',
            options: {
                'take item': 'dino.cpu_acquired',
                'leave': 'dino.swamp'
            }
        },
        cpu_acquired: {
            text: 'You find an Ancient CPU. Strange tech for this era.',
            options: { 'leave': 'dino.intro' },
            onEnter: () => {
                if (!inventory.includes('Ancient CPU')) inventory.push('Ancient CPU');
            }
        }
    },
    past: {
        intro: {
            text: 'Medieval Era. A bustling marketplace filled with the scent of hay and woodsmoke. You see an alchemist\'s shop, a raucous tavern, and a winding path leading to a monastery.',
            options: {
                'alchemist': 'past.alchemist_shop',
                'tavern': 'past.tavern',
                'monastery': 'past.monastery_blocked',
                'return to sphere': 'core.sphere'
            }
        },
        monastery_blocked: {
            text: 'The path to the monastery is guarded. "No travelers allowed while the Abbot is in meditation," the guard grunts. Maybe someone in the tavern knows a way in.',
            options: { 'back': 'past.intro' }
        },
        monastery: {
            text: 'The monastery is quiet. In the back, you find a heavy, sealed stone door with a sequence of slots. A nameplate nearby reads: "Dr. Aris Thorne". It requires a 3-digit code. A faint inscription at the base reads: "The Golden Ratio: 1.618..."',
            puzzle: {
                answer: '161',
                successResponse: 'The door slides smoothly into the wall. You find a private study.',
                nextState: 'past.hidden_chamber'
            }
        },
        hidden_chamber: {
            text: 'Inside the study, you find a journal entry: "I finally have the key. The Chronos Sphere is within my grasp. I can save her. Elara will live again. I have locked the final security protocols with the code 7-9-3, just in case."',
            options: {
                'take core': 'past.core_acquired',
                'leave': 'past.intro'
            }
        },
        core_acquired: {
            text: 'You have found the Temporal Core (Past).',
            options: { 'leave': 'past.intro' },
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Past)')) inventory.push('Temporal Core (Past)');
                if (!journal.includes("The lead scientist, Dr. Aris Thorne, once sought solace in this monastery.")) {
                    journal.push("The lead scientist, Dr. Aris Thorne, once sought solace in this monastery.");
                }
            }
        },
        alchemist_shop: {
            text: 'The alchemist, a wizened old man, greets you. "Looking for the higher arts, traveler?"',
            options: {
                'ask about agent': () => {
                    if (inventory.includes('Prehistoric Sap')) return 'past.agent_success';
                    return 'past.agent_missing_sap';
                },
                'leave': 'past.intro'
            }
        },
        agent_success: {
            text: '"Ah, Prehistoric Sap! A rare find. I can synthesize the Stabilizing Agent you need."',
            options: { 'take agent': 'past.agent_acquired' },
            onEnter: () => {
                inventory = inventory.filter(i => i !== 'Prehistoric Sap');
            }
        },
        agent_acquired: {
            text: 'You have acquired the Stabilizing Agent.',
            options: { 'leave': 'past.intro' },
            onEnter: () => {
                if (!inventory.includes('Stabilizing Agent')) inventory.push('Stabilizing Agent');
            }
        },
        agent_missing_sap: {
            text: '"I can help you, but I need a potent base. A sap from a time before man, perhaps?"',
            options: { 'back': 'past.alchemist_shop' }
        },
        tavern: {
            text: 'The tavern is crowded. You see an innkeeper and a group of knights.',
            options: {
                'talk to innkeeper': 'past.innkeeper_rumors',
                'eavesdrop on knights': 'past.eavesdrop_knights',
                'leave': 'past.intro'
            }
        },
        innkeeper_rumors: {
            text: '"The monastery? Aye, they say the Abbot is guarding a secret library. But you\'ll need a favor to get past the guards."',
            onEnter: () => {
                gameData.past.intro.options['monastery'] = 'past.monastery';
            },
            options: { 'back': 'past.tavern' }
        },
        eavesdrop_knights: {
            text: '"...the alchemist' + "'" + 's secret? Just say ' + "'" + 'AURUM' + "'" + ' to him. He' + "'" + 'll show you the good stuff."',
            options: { 'back': 'past.tavern' },
            onEnter: () => {
                if (!journal.includes('The alchemist secret password is "AURUM".')) {
                    journal.push('The alchemist secret password is "AURUM".');
                }
            }
        }
    },
    future: {
        intro: {
            text: 'Future Era. A symphony of chrome and neon. Drones hover overhead. You see a cyber-market and a massive monolithic tower.',
            options: {
                'cyber-market': 'future.market',
                'approach tower': 'future.ai_tower',
                'return to sphere': 'core.sphere'
            }
        },
        market: {
            text: 'A shady dealer beckons you. "Need a stealth decoy? Or perhaps a data spike for the AI tower?"',
            options: {
                'buy decoy': 'future.buy_decoy',
                'buy data spike': 'future.buy_spike',
                'leave': 'future.intro'
            }
        },
        buy_decoy: {
            text: 'You trade your Ancient CPU for a Stealth Decoy.',
            options: { 'back': 'future.market' },
            onEnter: () => {
                if (inventory.includes('Ancient CPU')) {
                    inventory = inventory.filter(i => i !== 'Ancient CPU');
                    inventory.push('Stealth Decoy');
                }
            }
        },
        buy_spike: {
            text: 'You trade your Ancient CPU for a Data Spike.',
            options: { 'back': 'future.market' },
            onEnter: () => {
                if (inventory.includes('Ancient CPU')) {
                    inventory = inventory.filter(i => i !== 'Ancient CPU');
                    inventory.push('Data Spike');
                }
            }
        },
        ai_tower: {
            text: 'The AI Tower interface appears. "State your credentials." It seems you can hack it if you have a Data Spike.',
            options: {
                'use data spike': () => {
                    if (inventory.includes('Data Spike')) return 'future.hack_1';
                    return 'future.hack_no_spike';
                },
                'leave': 'future.intro'
            }
        },
        hack_no_spike: {
            text: 'Security drones detect your unauthorized presence. Suspicion rises.',
            onEnter: () => { suspicion += 20; },
            options: { 'back': 'future.ai_tower' }
        },
        hack_1: {
            text: 'Hacking Node 1: "Smallest prime greater than 11."',
            puzzle: {
                answer: '13',
                successResponse: 'Node 1 Bypassed.',
                nextState: 'future.hack_2'
            }
        },
        hack_2: {
            text: 'Hacking Node 2: "Next in sequence: 1, 1, 2, 3, 5..."',
            puzzle: {
                answer: '8',
                successResponse: 'Node 2 Bypassed.',
                nextState: 'future.hack_3'
            }
        },
        hack_3: {
            text: 'Hacking Node 3: "Square of 6."',
            puzzle: {
                answer: '36',
                successResponse: 'Node 3 Bypassed.',
                nextState: 'future.hack_final'
            }
        },
        hack_final: {
            text: 'Final Security Code Required (Dr. Thorne used this code for his study protocols):',
            puzzle: {
                answer: '793',
                successResponse: 'AI SYSTEM OVERRIDDEN. ACCESS GRANTED.',
                nextState: 'future.core_acquired'
            }
        },
        core_acquired: {
            text: 'Inside the AI core, you find the Temporal Core (Future). The AI' + "'" + 's voice fades: "I only wanted to help him... save her..."',
            options: { 'leave': 'future.intro' },
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Future)')) inventory.push('Temporal Core (Future)');
            }
        },
        antagonist_encounter: {
            text: 'The security drones have surrounded you. Dr. Thorne appears via hologram. "You' + "'" + 've made too much noise, traveler. I' + "'" + 'm taking you off the board." You are captured.',
            options: { 'start over': 'core.start' }
        }
    }
};
