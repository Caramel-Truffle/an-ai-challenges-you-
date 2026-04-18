const gameData = {
    core: {
        start: {
            text: 'You awaken in a sterile, white room. A single pedestal stands in the center, upon which rests a pulsating, crystalline sphere. A voice echoes in your mind: "The Chronos Sphere is your key and your prison. To escape, you must navigate the currents of time." You feel a strange sense of deja vu.',
            options: {
                'touch sphere': 'core.sphere',
                'inspect pedestal': 'core.initialization'
            }
        },
        initialization: {
            text: 'A holographic interface flickers to life on the pedestal. "TEMPORAL CALIBRATION REQUIRED," it flashes. "ENTER PRIMARY FREQUENCY CODE."',
            puzzle: {
                answer: '3141',
                successResponse: 'Calibration successful. The Sphere hums with newfound clarity.',
                nextState: 'core.sphere'
            },
            onEnter: () => {
                if (!journal.includes('Calibration required. The answer is the first four digits of the circle constant.')) {
                    journal.push('Calibration required. The answer is the first four digits of the circle constant.');
                }
            }
        },
        sphere: {
            text: 'The Chronos Sphere pulses with light. Where will you navigate? (DINO / PAST / FUTURE)',
            options: {
                'dino': 'dino.intro',
                'past': 'past.intro',
                'future': 'future.intro'
            }
        },
        vortex: {
            text: 'You are caught in the Temporal Vortex. Reality is a blur of colors and sounds. You must "sync" your temporal signature to stabilize the jump.',
            // Logic handled in script.js GLOBAL_COMMANDS['sync']
        },
        paradox_ending: {
            text: 'The timeline shatters. You have meddled too much with the threads of causality. You are erased from existence as reality resets itself without you.',
            options: { 'play again': 'core.start' }
        },
        antagonist_wins_ending: {
            text: 'You are trapped in a pocket dimension. Dr. Thorne has successfully rewritten the past, but at the cost of your future. You watch from the void as a different world unfolds.',
            options: { 'play again': 'core.start' }
        },
        rift_1: {
            text: 'As you activate the cores, the world bleeds. You are standing in the prehistoric jungle, but flickering holographic billboards advertise bio-implants. A robotic drone from the future hums overhead.',
            options: { 'move forward': 'core.rift_2' }
        },
        rift_2: {
            text: 'The scene shifts. A Tyrannosaurus Rex wanders through a medieval marketplace, knocking over a blacksmith\'s anvil while a confused knight watches.',
            options: { 'move forward': 'core.rift_3' }
        },
        rift_3: {
            text: 'Finally, you reach the future city. The neon towers are reclaimed by the jungle. The Chronos Sphere sits at the center of this chaos, pulsating with a frantic rhythm.',
            options: { 'reach the sphere': 'core.final_choice' }
        },
        final_choice: {
            text: 'You stand before the Chronos Sphere. Dr. Thorne is there, looking old and tired. "Please," he says. "The rift is closing. Help me save Elara, or stabilize the world and leave us both to the void."',
            options: {
                'escape': 'core.true_ending',
                'reason with thorne': () => {
                    const hasLocket = inventory.includes("Elara's Locket");
                    const showedLocket = memory.includes('showed locket');
                    if (hasLocket && showedLocket) return 'core.redemption_ending';
                    return 'core.final_choice_fail';
                },
                'help thorne': 'core.sacrifice_ending'
            }
        },
        final_choice_fail: {
            text: 'You try to reason with him, but he is too far gone in his grief. The cores fluctuate wildly.',
            options: {
                'escape': 'core.true_ending',
                'help thorne': 'core.sacrifice_ending'
            }
        },
        true_ending: {
            text: 'You use the cores to stabilize your own path. The Chronos Sphere hums a final song as you step into a stable future. You are free, but Thorne and Elara are lost to time.',
            options: { 'play again': 'core.start' }
        },
        redemption_ending: {
            text: 'You show Thorne the locket one last time. "She wouldn\'t want this chaos, Doctor." He stops, tears in his eyes. Together, you use the cores to gently nudge the timeline. Elara is saved in a past that doesn\'t break the future. You return home, knowing the timeline is safe.',
            options: { 'play again': 'core.start' }
        },
        sacrifice_ending: {
            text: 'You pour all your energy into saving Elara. The world dissolves into white light. You remain in the void, a silent guardian of the joy you created for another.',
            options: { 'play again': 'core.start' }
        }
    },
    dino: {
        intro: {
            text: 'The air is humid and thick with the smell of ozone. You stand in a lush prehistoric jungle. Towering ferns and strange, colossal flowers surround you. To the north lies a murky swamp; to the east, a field of tall grass.',
            options: {
                'swamp': 'dino.swamp',
                'tall grass': 'dino.tall_grass',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'You enter a field of towering prehistoric grass. You can hear rustling all around you. You need to be careful; too much noise will attract predators. (FORWARD / LEFT / RIGHT or LISTEN)',
            options: {
                'forward': 'dino.tall_grass_move',
                'left': 'dino.tall_grass_move',
                'right': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            }
        },
        tall_grass_move: {
            text: 'You move through the grass as quietly as possible.',
            options: {
                'forward': 'dino.tall_grass_move',
                'left': 'dino.predator_nearby',
                'right': 'dino.find_toy',
                'leave': 'dino.intro'
            },
            onEnter: () => {
                state.noiseLevel++;
                if (state.noiseLevel > 3) {
                    navigateToState('dino.tall_grass_fail');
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
        tall_grass_fail: {
            text: 'A Utahraptor leaps from the grass. You are not fast enough to escape.',
            options: { 'restart': 'core.start' }
        },
        find_toy: {
            text: 'You emerge into a small clearing. Half-buried in the soil is a tarnished silver locket. You open it and see a photo of a young girl. Engraved on the back: "Elara".',
            options: {
                'take locket': 'dino.locket_acquired',
                'leave': 'dino.intro'
            }
        },
        locket_acquired: {
            text: 'The locket is heavy. It feels like it belongs in another time.',
            options: { 'leave': 'dino.intro' },
            onEnter: () => {
                if (!inventory.includes("Elara's Locket")) inventory.push("Elara's Locket");
                if (!journal.includes('Found Elara\'s locket in the Cretaceous.')) journal.push('Found Elara\'s locket in the Cretaceous.');
            }
        },
        swamp: {
            text: 'The swamp is treacherous. You spot a pulsating light in the eye socket of a half-submerged skeleton. You also notice a strange, weeping tree nearby, oozing a thick, amber-colored sap.',
            options: {
                'take crystal': 'dino.crystal_acquired',
                'collect sap': 'dino.collect_sap',
                'leave': 'dino.intro'
            }
        },
        collect_sap: {
            text: 'You collect the thick, glowing sap. It feels warm and seems to have unique chemical properties.',
            options: { 'leave': 'dino.intro' },
            onEnter: () => {
                if (!inventory.includes('Prehistoric Sap')) inventory.push('Prehistoric Sap');
            }
        },
        crystal_acquired: {
            text: 'You pry a Pulsating Crystal from the skull. It hums with energy.',
            options: { 'leave': 'dino.intro' },
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Dino)')) {
                    inventory.push('Temporal Core (Dino)');
                }
            }
        }
    },
    past: {
        intro: {
            text: 'The marketplace is a riot of color and sound. A guard eyes your strange clothes. You see an alchemist\'s shop and a tavern. The monastery on the hill looks peaceful.',
            options: {
                'alchemist': 'past.alchemist',
                'tavern': 'past.tavern',
                'monastery': 'past.monastery',
                'return to sphere': 'core.sphere'
            }
        },
        alchemist: {
            text: 'The shop is filled with bubbling flasks. The alchemist asks: "I have cities, but no houses. I have mountains, but no trees. I have water, but no fish. What am I?"',
            options: {
                'a map': 'past.alchemist_success',
                'leave': 'past.intro'
            }
        },
        alchemist_success: {
            text: '"Correct! Take this Temporal Dust; it mends small tears in time."',
            options: { 'leave': 'past.intro' },
            onEnter: () => {
                if (!inventory.includes('Temporal Dust')) inventory.push('Temporal Dust');
            }
        },
        tavern: {
            text: 'The tavern is rowdy. A mysterious stranger sits by the fire.',
            options: {
                'talk to stranger': 'past.stranger_dialogue',
                'leave': 'past.intro'
            }
        },
        stranger_dialogue: {
            text: '"You have the look of a traveler," the stranger says. "What do you seek in this age?"',
            dialogue: {
                start: {
                    text: '"The Chronos Sphere," you answer. The stranger stiffens. "A dangerous artifact. I am Dr. Aris Thorne. I am trying to save what was lost."',
                    options: {
                        'ask about Elara': 'elara',
                        'show locket': 'show_locket'
                    }
                },
                elara: {
                    text: '"Elara... my daughter. She was lost to the vortex. I will rewrite time to bring her back."',
                    options: { 'leave': 'past.intro' },
                    onEnter: () => {
                        if (!journal.includes('Dr. Aris Thorne wants to save his daughter Elara.')) {
                            journal.push('Dr. Aris Thorne wants to save his daughter Elara.');
                        }
                    }
                },
                show_locket: {
                    text: 'Thorne gasps as he sees the locket. "Where did you find this? My girl... she is still out there, somewhere in the currents." He looks at you with desperation.',
                    onChoose: () => {
                        if (!memory.includes('showed locket')) memory.push('showed locket');
                    },
                    nextState: 'past.intro'
                }
            }
        },
        monastery: {
            text: 'The library is vast. A locked chest sits on a table. A carved inscription reads: "The lock yields only to the Golden Ratio of Time." You also see a small door leading to a back room.',
            options: {
                'enter 161': 'past.library_success',
                'look for clues': 'past.hidden_chamber',
                'leave': 'past.intro'
            }
        },
        library_success: {
            text: 'The chest clicks open. You find the Temporal Core (Past).',
            options: { 'leave': 'past.intro' },
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Past)')) inventory.push('Temporal Core (Past)');
            }
        },
        hidden_chamber: {
            text: 'You find a secret study belonging to Dr. Thorne. On the wall is scrawled the number "161" next to a diagram of the Golden Ratio.',
            options: { 'leave': 'past.monastery' },
            onEnter: () => {
                if (!journal.includes('Found the code 161 in Thorne\'s hidden study.')) {
                    journal.push('Found the code 161 in Thorne\'s hidden study.');
                }
            }
        }
    },
    future: {
        intro: {
            text: 'Neon lights and flying cars. The AI Tower looms in the distance. A cyber-market is nearby.',
            options: {
                'market': 'future.market',
                'ai tower': 'future.ai_tower',
                'return to sphere': 'core.sphere'
            }
        },
        market: {
            text: 'A vendor offers a "Data Spike" for 50 paradox points.',
            options: {
                'buy spike': 'future.buy_spike',
                'leave': 'future.intro'
            }
        },
        buy_spike: {
            text: 'You acquired the Data Spike.',
            options: { 'leave': 'future.intro' },
            onEnter: () => {
                if (!inventory.includes('Data Spike')) {
                    inventory.push('Data Spike');
                    paradoxScore += 20;
                }
            }
        },
        ai_tower: {
            text: 'A holographic terminal blocks the way. "ACCESS CODE REQUIRED."',
            options: {
                'use spike': () => inventory.includes('Data Spike') ? 'future.hacking' : 'future.ai_fail',
                'leave': 'future.intro'
            }
        },
        hacking: {
            text: 'Hacking... Sequence required: square of 6.',
            options: {
                '36': 'future.hacking_success',
                'other': 'future.ai_fail'
            }
        },
        hacking_success: {
            text: 'Security down. You find the Temporal Core (Future) and a log: "Dr. Thorne: Project Chronos is my penance for Elara."',
            options: { 'leave': 'future.intro' },
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Future)')) inventory.push('Temporal Core (Future)');
                if (!journal.includes('Dr. Thorne is the project lead.')) journal.push('Dr. Thorne is the project lead.');
            }
        },
        ai_fail: {
            text: 'Security systems triggered! You are forced to retreat.',
            options: { 'leave': 'future.intro' },
            onEnter: () => { suspicion += 20; }
        }
    }
};
