const gameData = {
    core: {
        start: {
            text: 'You awaken in a crystalline chamber. In the center, the Chronos Sphere pulses with a rhythmic, golden light. A distorted voice echoes: "The timeline is fracturing. Calibration required before departure. Inspect the pedestal to begin."',
            options: {
                'inspect pedestal': 'core.initialization',
                'look around': 'core.room'
            }
        },
        initialization: {
            text: 'The pedestal displays a sequence of geometric patterns. A prompt appears: "ENTER TEMPORAL CONSTANT (FIRST 4 DIGITS OF PI)".',
            options: {
                '3141': () => {
                    if (!journal.includes('Chronos Sphere calibrated.')) {
                        journal.push('Chronos Sphere calibrated.');
                    }
                    return 'core.sphere';
                },
                '1618': 'core.init_fail',
                '0000': 'core.init_fail'
            }
        },
        init_fail: {
            text: 'Access Denied. The Sphere emits a harsh red glow. Try again.',
            options: { 'inspect pedestal': 'core.initialization' }
        },
        room: {
            text: 'The chamber is circular, its walls humming with a faint, multi-layered energy. You see fragments of different eras flickering in the crystalline surfaces: a jungle canopy, a stone cathedral, a neon-lit spire.',
            options: { 'inspect pedestal': 'core.initialization' }
        },
        sphere: {
            text: 'The Sphere is now calibrated. It hums with a harmonious tone. "Where will you go, Traveler?" (Type: dino / past / future). To trigger the final sequence once you have all Cores and know the truth, type: ACTIVATE CORES.',
            options: {
                'dino': 'dino.intro',
                'past': 'past.intro',
                'future': 'future.intro'
            }
        },
        vortex: {
            text: 'You are suspended in a swirling tunnel of light. The strain of era-to-era travel is immense. You must "SYNC" your temporal signature to stabilize the jump.',
            onEnter: () => {
                state.syncLevel = 0;
            }
        },
        rift_1: {
            text: 'As you activate the cores, the world doesn\'t dissolve. Instead, it bleeds. You are standing in the prehistoric jungle, but holographic neon billboards are interspersed with the ferns. A robotic drone hums overhead, scanning a passing Stegosaurus.',
            options: { 'move forward': 'core.rift_2' }
        },
        rift_2: {
            text: 'The scene shifts. You are in a medieval marketplace, but the cobblestones are overgrown with massive prehistoric moss. A T-Rex wanders through the stalls while a confused knight clutches a futuristic data spike.',
            options: { 'move forward': 'core.rift_3' }
        },
        rift_3: {
            text: 'The future city towers are being reclaimed by the jungle. Vines wrap around skyscrapers, and the artificial sky is filled with volcanic smoke. The Chronos Sphere sits at the center, pulsating frantically.',
            options: { 'reach the sphere': 'core.confrontation' }
        },
        confrontation: {
            text: 'Dr. Aris Thorne stands before the Sphere. He is no longer hooded. His eyes are hollow, filled with a desperate exhaustion. "I only wanted to save her," he whispers. "Elara... she was lost because of my calculations. I can fix it. I just need one more jump."',
            options: {
                'stop him': 'core.antagonist_wins_ending',
                'reason with him': () => {
                    if (inventory.includes("Elara's Locket")) return 'core.redemption_choice';
                    return 'core.reason_fail';
                },
                'help him': 'core.sacrifice_ending'
            }
        },
        redemption_choice: {
            text: 'You show him the locket. He collapses, weeping as he clutches the silver token. "I... I have caused so much damage." He hands you his stabilizer. "Fix it. Please. Save the world, even if I couldn\'t save her."',
            options: {
                'use stabilizer': 'core.master_of_time_ending',
                'sacrifice yourself': 'core.sacrifice_ending'
            }
        },
        reason_fail: {
            text: '"You don\'t understand!" he screams. "You have nothing but your logic! I have my daughter!" He pushes you back into the rift.',
            options: { 'try to escape': 'core.antagonist_wins_ending' }
        },
        master_of_time_ending: {
            text: 'With Thorne\'s cooperation and the three Cores, you stabilize the timeline. The rift closes. You see a vision of a corrected past: Thorne and Elara, happy. You become the Guardian of Time, watching over the tapestry of history.',
            options: { 'restart': 'core.start' }
        },
        sacrifice_ending: {
            text: 'You pour your own energy into the Sphere. The timeline resets. Thorne and Elara are reunited, but you are erased from existence, a silent ghost in a world that never knew you.',
            options: { 'restart': 'core.start' }
        },
        antagonist_wins_ending: {
            text: 'You fail to stop him. Thorne jumps, shattering the timeline. Reality unravels into a thousand pieces.',
            options: { 'restart': 'core.start' }
        },
        paradox_ending: {
            text: 'The Paradox Score reaches critical. Reality collapses under the weight of your contradictions. You are lost in the void.',
            options: { 'restart': 'core.start' }
        }
    },
    dino: {
        intro: {
            text: 'Humid air and the smell of ozone. You are in a lush, prehistoric jungle. A narrow path winds through the ferns, and a murky swamp lies to the east. You see ancient ruins in the distance.',
            options: {
                'jungle path': 'dino.jungle_path',
                'swamp': 'dino.swamp',
                'ancient ruins': 'dino.ancient_ruins',
                'tall grass': 'dino.tall_grass',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is ten feet tall. You can\'t see a thing. Rustling surrounds you. Use "LISTEN" to track movement. Be careful—moving too much will increase your NOISE LEVEL.',
            options: {
                'forward': 'dino.tall_grass_move',
                'left': 'dino.tall_grass_move',
                'right': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (state.prevState !== 'dino.tall_grass_move' && state.prevState !== 'dino.predator_nearby') {
                    state.noiseLevel = 0;
                }
            }
        },
        tall_grass_move: {
            text: 'You creep through the grass.',
            onEnter: () => {
                state.noiseLevel++;
                if (state.noiseLevel >= 4) {
                    navigateToState('dino.tall_grass_fail');
                }
            },
            options: {
                'forward': 'dino.predator_nearby',
                'left': 'dino.tall_grass_move',
                'right': 'dino.find_locket',
                'leave': 'dino.intro'
            }
        },
        predator_nearby: {
            text: 'A low growl vibrates in your chest. Something is right in front of you.',
            options: {
                'forward': 'dino.tall_grass_fail',
                'left': 'dino.tall_grass_move',
                'right': 'dino.tall_grass_move'
            }
        },
        find_locket: {
            text: 'You find a sunlit patch. A silver locket lies in the dirt. Inside is a photo of a girl named "Elara".',
            onEnter: () => {
                if (!inventory.includes("Elara's Locket")) {
                    inventory.push("Elara's Locket");
                    journal.push('Found Elara\'s locket in the Dino era. Why was it there?');
                }
            },
            options: { 'leave': 'dino.intro' }
        },
        tall_grass_fail: {
            text: 'A Utahraptor lunges. Your journey ends here.',
            options: { 'restart': 'core.start' }
        },
        swamp: {
            text: 'Murky water. A massive skeleton of a creature rests in a pool. A "Pulsating Crystal" glows in its eye socket. A weeping tree nearby oozes "Prehistoric Sap".',
            options: {
                'take crystal': 'dino.swamp_get_crystal',
                'collect sap': 'dino.swamp_get_sap',
                'leave': 'dino.intro'
            }
        },
        swamp_get_crystal: {
            text: 'You pry the crystal loose. It hums with energy.',
            onEnter: () => { if (!inventory.includes('Pulsating Crystal')) inventory.push('Pulsating Crystal'); },
            options: { 'leave': 'dino.intro' }
        },
        swamp_get_sap: {
            text: 'You collect the thick, glowing sap.',
            onEnter: () => { if (!inventory.includes('Prehistoric Sap')) inventory.push('Prehistoric Sap'); },
            options: { 'leave': 'dino.intro' }
        },
        ancient_ruins: {
            text: 'Stone ruins of a civilization that shouldn\'t exist yet. An altar asks: "I speak without a mouth... what am I?"',
            options: {
                'an echo': 'dino.ruins_success',
                'a shadow': 'dino.intro',
                'leave': 'dino.intro'
            }
        },
        ruins_success: {
            text: 'The altar opens. You find the Temporal Core (Dino).',
            onEnter: () => { if (!inventory.includes('Temporal Core (Dino)')) inventory.push('Temporal Core (Dino)'); },
            options: { 'leave': 'dino.intro' }
        },
        jungle_path: {
            text: 'The path leads to a cliff. A T-Rex blocks the way to a cave.',
            options: {
                'distract it': () => {
                    if (inventory.includes('Stealth Decoy')) {
                        state.lastResponse = "The decoy lures the beast away.";
                        return 'dino.cave';
                    }
                    return 'dino.trex_fail';
                },
                'leave': 'dino.intro'
            }
        },
        trex_fail: {
            text: 'The T-Rex isn\'t fooled. It lunges.',
            options: { 'restart': 'core.start' }
        },
        cave: {
            text: 'Inside, you find a piece of Dr. Thorne\'s journal: "...the Dino era was supposed to be empty. Why is there a temple here? Is the Sphere bleeding the timeline?"',
            onEnter: () => { journal.push('Thorne noticed the timeline bleeding in the Dino era.'); },
            options: { 'leave': 'dino.intro' }
        }
    },
    past: {
        intro: {
            text: 'The smell of bread and woodsmoke. A medieval marketplace. You see an alchemist\'s shop, a tavern, and a path to a hilltop monastery.',
            options: {
                'alchemist': 'past.alchemist',
                'tavern': 'past.tavern',
                'monastery': 'past.monastery',
                'return to sphere': 'core.sphere'
            }
        },
        monastery: {
            text: 'The monks are silent. A stone door in the back pulses with a low frequency.',
            options: {
                'enter library': 'past.library',
                'inspect door': 'past.monastery_lock',
                'leave': 'past.intro'
            }
        },
        monastery_lock: {
            text: 'The lock has three dials. A scratch on the stone reads: "The Golden Ratio begins..."',
            options: {
                '161': 'past.hidden_chamber',
                '314': 'past.monastery',
                'leave': 'past.monastery'
            }
        },
        hidden_chamber: {
            text: 'You enter Dr. Thorne\'s secret study. Sketches of a young girl, Elara, cover the walls. A note says: "She deserves a world where she lives. I will pay any price."',
            onEnter: () => {
                if (!journal.includes("Dr. Aris Thorne's motive: save his daughter Elara.")) {
                    journal.push("Dr. Aris Thorne's motive: save his daughter Elara.");
                }
            },
            options: { 'leave': 'past.monastery' }
        },
        library: {
            text: 'The library contains the Temporal Core (Past), but it\'s locked in a cage of light.',
            options: {
                'solve riddle': 'past.library_riddle',
                'leave': 'past.monastery'
            }
        },
        library_riddle: {
            text: '"I have a spine, but no bones. I have pages, but no age. What am I?"',
            options: {
                'a book': 'past.library_success',
                'a ghost': 'past.monastery',
                'leave': 'past.monastery'
            }
        },
        library_success: {
            text: 'The cage vanishes. You take the Temporal Core (Past).',
            onEnter: () => { if (!inventory.includes('Temporal Core (Past)')) inventory.push('Temporal Core (Past)'); },
            options: { 'leave': 'past.monastery' }
        },
        alchemist: {
            text: 'The alchemist offers "Temporal Dust" for a price.',
            options: {
                'buy dust': 'past.alchemist_buy',
                'ask about Thorne': 'past.alchemist_thorne',
                'leave': 'past.intro'
            }
        },
        alchemist_buy: {
            text: 'You gain Temporal Dust. It can reduce paradox.',
            onEnter: () => { if (!inventory.includes('Temporal Dust')) inventory.push('Temporal Dust'); },
            options: { 'leave': 'past.intro' }
        },
        alchemist_thorne: {
            text: '"Thorne? He was a regular here. Obsessed with the monastery\'s hidden records. He said something about a \'Temporal Constant\' being 1.618."',
            onEnter: () => { journal.push('The Temporal Constant is 1.618.'); },
            options: { 'leave': 'past.intro' }
        },
        tavern: {
            text: 'A noisy tavern. A mysterious man sips ale in the corner.',
            options: {
                'talk to man': 'past.thorne_dialogue',
                'leave': 'past.intro'
            }
        },
        thorne_dialogue: {
            text: '"You travel like I do," the man says. "But you don\'t have the burden I carry. Leave the Sphere alone. It\'s my only chance."',
            options: {
                'who are you?': {
                    text: '"I am a father," he says, then disappears in a flash of blue light.',
                    onChoose: () => { journal.push('The traveler is a father seeking something.'); }
                },
                'leave': 'past.intro'
            }
        }
    },
    future: {
        intro: {
            text: 'Neon skyscrapers and flying cars. A hovering drone scans you. A Cyber-Market is nearby, and the massive AI Tower looms over the city.',
            options: {
                'market': 'future.market',
                'ai tower': 'future.ai_tower',
                'return to sphere': 'core.sphere'
            }
        },
        market: {
            text: 'A vendor sells "Stealth Decoys" and "Data Spikes".',
            options: {
                'buy decoy': 'future.get_decoy',
                'buy data spike': 'future.get_spike',
                'leave': 'future.intro'
            }
        },
        get_decoy: {
            text: 'You acquired a Stealth Decoy.',
            onEnter: () => { if (!inventory.includes('Stealth Decoy')) inventory.push('Stealth Decoy'); },
            options: { 'leave': 'future.intro' }
        },
        get_spike: {
            text: 'You acquired a Data Spike.',
            onEnter: () => { if (!inventory.includes('Data Spike')) inventory.push('Data Spike'); },
            options: { 'leave': 'future.intro' }
        },
        ai_tower: {
            text: 'The AI Tower entry terminal requires a Data Spike to hack.',
            options: {
                'hack terminal': () => {
                    if (inventory.includes('Data Spike')) return 'future.hack_1';
                    state.lastResponse = "Access Denied. Need Data Spike.";
                    return 'future.ai_tower';
                },
                'leave': 'future.intro'
            }
        },
        hack_1: {
            text: 'Hacking Node 1: "Complete the sequence: 4, 9, 16, 25..."',
            options: {
                '36': 'future.hack_2',
                '30': 'future.hack_fail'
            }
        },
        hack_2: {
            text: 'Hacking Node 2: "Sequence: 2, 3, 5, 7, 11, ..."',
            options: {
                '13': 'future.hack_success',
                '15': 'future.hack_fail'
            }
        },
        hack_fail: {
            text: 'Hack failed! Suspicion increased.',
            onEnter: () => { state.suspicion += 20; },
            options: { 'try again': 'future.ai_tower' }
        },
        hack_success: {
            text: 'Access Granted. Inside the core, you find the Temporal Core (Future) and a log: "Project Chronos - Lead Scientist: Aris Thorne. Subject: Elara Thorne. Status: LOST IN TEMPORAL RIFT."',
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Future)')) inventory.push('Temporal Core (Future)');
                journal.push('Elara Thorne was lost in a temporal rift during Aris Thorne\'s project.');
            },
            options: { 'leave': 'future.intro' }
        }
    }
};