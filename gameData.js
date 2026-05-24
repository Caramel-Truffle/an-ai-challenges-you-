const gameData = {
    core: {
        start: {
            text: 'You find yourself in a sterile, white room. A single pedestal stands in the center, upon which rests a pulsating, crystalline sphere. It hums with a dissonant frequency, requiring calibration before use. A faint, feminine whisper echoes in your mind: "He lies... use the first four digits."',
            puzzle: {
                answer: '3141',
                successResponse: 'The Sphere glows with a steady, blue light. Calibration successful.',
                nextState: 'core.sphere'
            },
            options: {
                'look around': 'core.room'
            }
        },
        room: {
            text: 'The room is bare, with no discernible doors or windows. The walls hum with a faint energy. The only object of interest is the Chronos Sphere.',
            options: {
                'touch sphere': 'core.start'
            }
        },
        sphere: {
            text: 'The Chronos Sphere is active. You feel the weight of countless timelines pressing against your mind. Where will you focus your intent?',
            options: {
                'prehistoric era': 'dino.intro',
                'medieval era': 'past.intro',
                'future era': 'future.intro'
            },
            onEnter: () => {
                window.state.syncLevel = 0;
            }
        },
        vortex: {
            text: 'You are suspended in the temporal vortex, the boundary between eras. Reality is fluid here, and your presence is causing significant strain on the timeline. You must synchronize your temporal signature to proceed safely.',
            options: {
                'sync': 'core.vortex'
            }
        },
        end: {
            text: 'You insert the key into the pedestal. The Chronos Sphere flares with a brilliant light, and the room dissolves around you. You have escaped, but at what cost? The timeline remains fractured.',
            options: {
                'play again': 'core.start'
            }
        },
        master_of_time_ending: {
            text: 'You stand before the Chronos Sphere. You have gathered the tokens of a life lost—Elara\'s locket—and the tools of a scientist\'s obsession. You use the Stabilizing Agent to anchor the timeline and present the locket to the sphere. The resonance is perfect. You see Dr. Thorne in the distance, his eyes widening as he sees the locket. For the first time, he stops fighting. The timeline stabilizes. You are no longer a prisoner, but the Master of Time.',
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
            text: 'You are trapped in a timeless void, a prison of Dr. Thorne\'s making. He has won. He rewrites the past, but the resulting timeline is a fragile, hollow shell. You fade into non-existence.',
            options: {
                'start over': 'core.start'
            }
        },
        rift_1: {
            text: 'As you activate the key, the world bleeds. You see the prehistoric jungle and the future city overlapping. Dinosaurs wander through neon-lit streets.',
            options: {
                'stabilize': 'core.master_of_time_ending'
            }
        }
    },
    dino: {
        intro: {
            text: 'The air is thick and humid. You stand in a prehistoric jungle. Massive ferns tower over you, and the ground vibrates with the footsteps of giants. You see a path into the "tall grass", a murky "swamp", and some "ancient ruins".',
            options: {
                'tall grass': 'dino.tall_grass',
                'swamp': 'dino.swamp',
                'ancient ruins': 'dino.ancient_ruins',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is twice your height. Rustling sounds come from every direction. You need to move carefully.',
            options: {
                'forward': 'dino.tall_grass_move',
                'listen': 'dino.tall_grass',
                'leave': 'dino.intro'
            }
        },
        tall_grass_move: {
            text: 'You push through the stalks. The rustling gets louder.',
            options: {
                'left': 'dino.predator_nearby',
                'right': 'dino.find_locket',
                'forward': 'dino.tall_grass_fail'
            }
        },
        predator_nearby: {
            text: 'A low growl vibrates in your chest. Something is very close.',
            options: {
                'back': 'dino.tall_grass',
                'right': 'dino.find_locket'
            }
        },
        find_locket: {
            text: 'You find a small silver locket snagged on a thorn. Inside is a photo of a young girl. The back is engraved: "Elara".',
            options: {
                'take locket': 'dino.locket_acquired',
                'leave': 'dino.intro'
            }
        },
        locket_acquired: {
            text: 'You tuck the locket away. It feels strangely warm.',
            onEnter: () => {
                if (!window.state.inventory.includes("Elara's Locket")) window.state.inventory.push("Elara's Locket");
                if (!window.state.journal.includes("Found Elara's Locket in the prehistoric era.")) window.state.journal.push("Found Elara's Locket in the prehistoric era.");
            },
            options: {
                'leave': 'dino.intro'
            }
        },
        tall_grass_fail: {
            text: 'A pair of raptors spring from the grass. You never had a chance.',
            options: {
                'restart': 'core.start'
            }
        },
        swamp: {
            text: 'The swamp is filled with glowing fungi. A massive skeleton lies half-submerged. In its eye socket, something pulses.',
            options: {
                'climb skeleton': 'dino.swamp_crystal',
                'collect sap': 'dino.collect_sap',
                'leave': 'dino.intro'
            }
        },
        collect_sap: {
            text: 'You collect thick, amber sap from a weeping tree. It seems chemically potent.',
            onEnter: () => {
                if (!window.state.inventory.includes('Prehistoric Sap')) window.state.inventory.push('Prehistoric Sap');
            },
            options: {
                'leave': 'dino.swamp'
            }
        },
        swamp_crystal: {
            text: 'You carefully retrieve a pulsating crystal from the skull.',
            onEnter: () => {
                if (!window.state.inventory.includes('Temporal Core (Dino)')) window.state.inventory.push('Temporal Core (Dino)');
            },
            options: {
                'leave': 'dino.intro'
            }
        },
        ancient_ruins: {
            text: 'The ruins are carved with starmaps that don\'t match any known era. An altar poses a riddle: "I have no voice, but I speak of the past. I have no legs, but I travel through time. What am I?"',
            puzzle: {
                answer: 'memory',
                successResponse: 'The altar slides back, revealing a glowing chamber.',
                nextState: 'dino.ruins_success'
            },
            options: {
                'leave': 'dino.intro'
            }
        },
        ruins_success: {
            text: 'The chamber contains a data-slate from the future. It mentions Dr. Thorne\'s daughter, Elara.',
            onEnter: () => {
                if (!window.state.journal.includes('Thorne lost his daughter, Elara, in a temporal accident.')) window.state.journal.push('Thorne lost his daughter, Elara, in a temporal accident.');
            },
            options: {
                'leave': 'dino.intro'
            }
        }
    },
    past: {
        intro: {
            text: 'A bustling medieval marketplace. Smells of roasted meat and livestock fill the air. You see an "alchemist", a "tavern", and a "monastery" on the hill.',
            options: {
                'alchemist': 'past.alchemist_shop',
                'tavern': 'past.tavern',
                'monastery': 'past.monastery_blocked',
                'return to sphere': 'core.sphere'
            }
        },
        monastery_blocked: {
            text: 'The monastery gates are locked. A monk tells you they only admit those who know the "word of opening".',
            options: {
                'leave': 'past.intro'
            }
        },
        alchemist_shop: {
            text: 'The shop is cluttered with vials and scrolls. The alchemist looks at you curiously. "Are you here for the secret recipe?"',
            options: {
                'ask about agent': 'past.alchemist_agent',
                'say "AURUM"': 'past.alchemist_secret',
                'leave': 'past.intro'
            }
        },
        alchemist_agent: {
            text: '"I can make a Stabilizing Agent, but I need Prehistoric Sap and the Pulsating Crystal from the swamp."',
            options: {
                'give materials': () => {
                    if (inventory.includes('Prehistoric Sap') && inventory.includes('Temporal Core (Dino)')) {
                        return 'past.agent_success';
                    }
                    return 'past.agent_fail';
                },
                'leave': 'past.alchemist_shop'
            }
        },
        agent_success: {
            text: 'The alchemist crafts the Stabilizing Agent. "Handle with care," he warns.',
            onEnter: () => {
                window.state.inventory = window.state.inventory.filter(i => i !== 'Prehistoric Sap');
                if (!window.state.inventory.includes('Stabilizing Agent')) window.state.inventory.push('Stabilizing Agent');
            },
            options: {
                'leave': 'past.intro'
            }
        },
        agent_fail: {
            text: '"You lack the necessary components."',
            options: {
                'leave': 'past.alchemist_shop'
            }
        },
        alchemist_secret: {
            text: 'He whispers: "So you know the code. The monk at the monastery seeks the Golden Ratio. The code is 161."',
            onEnter: () => {
                if (!journal.includes('Monastery code is 161.')) journal.push('Monastery code is 161.');
                gameData.past.intro.options['visit monastery'] = 'past.monastery';
            },
            options: {
                'leave': 'past.intro'
            }
        },
        tavern: {
            text: 'The tavern is noisy. You eavesdrop on two merchants.',
            options: {
                'eavesdrop': 'past.eavesdrop',
                'leave': 'past.intro'
            }
        },
        eavesdrop: {
            text: 'They mention that the alchemist is obsessed with "AURUM".',
            onEnter: () => {
                if (!journal.includes('Alchemist password is AURUM.')) journal.push('Alchemist password is AURUM.');
            },
            options: {
                'leave': 'past.intro'
            }
        },
        monastery: {
            text: 'The monastery is quiet. A large stone door stands at the back. It requires a three-digit code.',
            puzzle: {
                answer: '161',
                successResponse: 'The door grinds open.',
                nextState: 'past.monastery_inner'
            },
            options: {
                'leave': 'past.intro'
            }
        },
        monastery_inner: {
            text: 'Inside you find the Temporal Core (Past).',
            onEnter: () => {
                if (!window.state.inventory.includes('Temporal Core (Past)')) window.state.inventory.push('Temporal Core (Past)');
            },
            options: {
                'leave': 'past.intro'
            }
        }
    },
    future: {
        intro: {
            text: 'A city of chrome and neon. Drones buzz overhead. You see a "cyber-market", a "tech lab", and the "AI Tower".',
            options: {
                'cyber-market': 'future.cyber_market',
                'tech lab': 'future.tech_lab',
                'AI Tower': 'future.ai_tower',
                'return to sphere': 'core.sphere'
            }
        },
        cyber_market: {
            text: 'The market is full of holographic ads. A dealer offers a "data spike".',
            options: {
                'buy spike': 'future.buy_spike',
                'talk to broker': 'future.broker_dialogue',
                'leave': 'future.intro'
            }
        },
        buy_spike: {
            text: 'You acquire the data spike.',
            onEnter: () => {
                if (!inventory.includes('data spike')) inventory.push('data spike');
            },
            options: {
                'leave': 'future.intro'
            }
        },
        broker_dialogue: {
            text: 'The broker whispers: "Thorne is in the AI Tower. He\'s trying to bypass the final lock."',
            options: {
                'leave': 'future.cyber_market'
            }
        },
        ai_tower: {
            text: 'The tower is heavily guarded. You need to hack the terminals.',
            options: {
                'hack terminal': 'future.hack_1',
                'leave': 'future.intro'
            }
        },
        hack_1: {
            text: 'Node 1: Clue: "The smallest prime greater than 11."',
            options: {
                '13': 'future.hack_2',
                '15': 'future.hack_fail',
                '17': 'future.hack_fail'
            }
        },
        hack_2: {
            text: 'Node 2: Clue: "The 6th Fibonacci number (1, 1, 2, 3, 5...)."',
            options: {
                '8': 'future.hack_3',
                '13': 'future.hack_fail'
            }
        },
        hack_3: {
            text: 'Node 3: Clue: "Square of the number of sides on a hexagon."',
            options: {
                '36': 'future.hack_final',
                '25': 'future.hack_fail'
            }
        },
        hack_final: {
            text: 'Final Lock: Enter the code found in Thorne\'s notes.',
            puzzle: {
                answer: '793',
                successResponse: 'System breached.',
                nextState: 'future.ai_core'
            }
        },
        ai_core: {
            text: 'You find the Temporal Core (Future) and a journal. "I will save her, no matter the cost. - Aris"',
            onEnter: () => {
                if (!window.state.inventory.includes('Temporal Core (Future)')) window.state.inventory.push('Temporal Core (Future)');
                if (!window.state.inventory.includes('temporal key')) window.state.inventory.push('temporal key');
                if (!window.state.journal.includes('Aris Thorne is the lead scientist.')) window.state.journal.push('Aris Thorne is the lead scientist.');
            },
            options: {
                'leave': 'future.intro'
            }
        },
        hack_fail: {
            text: 'Security alerted! You are forced to retreat.',
            onEnter: () => {
                suspicion += 30;
            },
            options: {
                'leave': 'future.intro'
            }
        }
    }
};