const gameData = {
    core: {
        start: {
            text: () => {
                let base = 'You find yourself in a sterile, white room. A single pedestal stands in the center, upon which rests a pulsating, crystalline sphere. A voice echoes in your mind: "The Chronos Sphere is your key and your prison. To escape, you must navigate the currents of time. But be warned, another traveler is lost in time. They will try to stop you, twisting the past to their own design. Do not let them." A faint, feminine whisper echoes in your mind as the voice fades: "He lies..."';
                if (window.state.syncLevel === 0) base += '\n\n(The Sphere seems to require calibration. A geometric circle symbol is etched into the pedestal.)';
                return base;
            },
            puzzle: {
                answer: '3141',
                successResponse: 'The Sphere resonates with the code. Calibration complete.',
                nextState: 'core.sphere'
            },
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
            text: 'The Chronos Sphere pulses with infinite potential. Where will you focus your temporal reach?',
            options: {
                'focus prehistoric': 'dino.intro',
                'focus medieval': 'past.intro',
                'focus future': 'future.intro'
            }
        },
        vortex: {
            text: 'You are caught in a temporal vortex! The transition between eras is unstable. You must synchronize your temporal frequency to survive.',
            options: {
                'sync': 'core.vortex_sync'
            },
            onEnter: () => {
                window.state.syncLevel = 0;
            }
        },
        vortex_sync: {
            text: () => `The temporal winds howl around you. Synchronization: ${window.state.syncLevel}%`,
            options: {
                'sync': 'core.vortex_sync'
            }
        },
        final_confrontation: {
            text: 'The three Temporal Cores orbit the Sphere, tearing a hole in reality. You step through and find yourself on a bridge of light. Dr. Aris Thorne stands at the end, his hand on the final terminal. "You don\'t understand," he shouts over the temporal storm. "I\'m not destroying the world. I\'m saving my daughter!"',
            options: {
                'reason with him': 'core.reasoning',
                'stop him by force': 'core.antagonist_wins_ending'
            }
        },
        reasoning: {
            text: 'How will you convince him?',
            options: {
                'show elara\'s locket': () => {
                    if (window.state.inventory.includes("Elara's Locket")) {
                        return 'core.redemption_path_1';
                    }
                    return 'core.reasoning_fail';
                },
                'mention elara\'s name': () => {
                    if (window.state.journal.some(j => j.includes('Elara'))) {
                        return 'core.redemption_path_1';
                    }
                    return 'core.reasoning_fail';
                },
                'talk about the paradox': 'core.reasoning_fail'
            }
        },
        reasoning_fail: {
            text: '"Words! Just words!" Thorne screams. "You have no idea what I\'ve lost!" He activates the machine, and the timeline shatters.',
            options: {
                'continue': 'core.paradox_ending'
            }
        },
        redemption_path_1: {
            text: 'Thorne freezes. His eyes fixate on the locket. "Where... how did you get that?" The temporal storm begins to calm. "She... she was wearing that the day of the accident."',
            options: {
                'offer the stabilizing agent': () => {
                    if (window.state.inventory.includes('Stabilizing Agent')) {
                        window.state.redemptionPath = true;
                        return 'core.master_of_time_ending';
                    }
                    return 'core.true_ending';
                }
            }
        },
        master_of_time_ending: {
            text: 'You hand him the Stabilizing Agent. Together, you use the Cores not to rewrite the past, but to anchor it. The accident is prevented not by changing history, but by stabilizing the moment it happened. Elara is saved. Thorne looks at you with tears in his eyes. "Thank you." The world dissolves into a brilliant, stable light. You have become a Master of Time.',
            options: {
                'play again': 'core.start'
            }
        },
        true_ending: {
            text: 'Thorne is subdued, but you lack the means to fully stabilize the timeline with him. You use the cores to seal the rift and return to your own time. Thorne is lost to the void, but the world is safe. A bittersweet victory.',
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
            text: 'You are trapped in a timeless void, a prison of Dr. Thorne\'s making. He has succeeded in his desperate plan, but at the cost of your existence and the stability of reality itself.',
            options: {
                'start over': 'core.start'
            }
        }
    },
    dino: {
        intro: {
            text: 'Prehistoric Earth. The air is thick, humid, and smells of primordial life. Giant ferns tower above you, and the distant roar of a predator vibrates in your chest.',
            options: {
                'enter tall grass': 'dino.tall_grass',
                'swamp': 'dino.swamp',
                'ancient ruins': 'dino.ancient_ruins',
                'medieval era': 'past.intro',
                'future era': 'future.intro',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is ten feet tall and razor-sharp. You can hear something moving nearby. You must be silent.',
            options: {
                'move forward': 'dino.tall_grass_move',
                'left': 'dino.tall_grass_move',
                'right': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            },
            onEnter: () => {
                window.state.noise = 0;
            }
        },
        tall_grass_move: {
            text: () => `You creep through the grass. Your noise level is ${window.state.noise}.`,
            options: {
                'forward': 'dino.tall_grass_check',
                'left': 'dino.tall_grass_check',
                'right': 'dino.tall_grass_check'
            },
            onEnter: () => {
                window.state.noise += Math.floor(Math.random() * 3) + 1;
                if (window.state.noise > 10) {
                    navigateToState('dino.tall_grass_fail');
                }
            }
        },
        tall_grass_check: {
            text: 'You stop to listen. The rustling is close...',
            options: {
                'forward': 'dino.tall_grass_move',
                'left': 'dino.tall_grass_move',
                'right': 'dino.find_toy'
            }
        },
        find_toy: {
            text: 'In a small clearing, you find a tarnished silver locket. It bears a holographic photo of a girl and the name "Elara".',
            options: {
                'take locket': 'dino.locket_acquired',
                'leave': 'dino.intro'
            }
        },
        locket_acquired: {
            text: 'You take the locket. It feels heavy with significance.',
            options: {
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!window.state.inventory.includes("Elara's Locket")) {
                    window.state.inventory.push("Elara's Locket");
                    window.state.journal.push('Found Elara\'s locket in the prehistoric era.');
                }
            }
        },
        tall_grass_fail: {
            text: 'Your movements were too loud. A pack of raptors emerges from the grass. There is no escape.',
            options: {
                'start over': 'core.start'
            }
        },
        swamp: {
            text: 'The swamp is a graveyard of giants. You see a pulsating energy signature within a massive ribcage.',
            options: {
                'swing across': 'dino.agent_success',
                'collect sap': 'dino.sap_acquired',
                'leave': 'dino.intro'
            }
        },
        sap_acquired: {
            text: 'You collect a vial of Prehistoric Sap. It is incredibly pure.',
            options: {
                'leave': 'dino.swamp'
            },
            onEnter: () => {
                if (!window.state.inventory.includes('Prehistoric Sap')) {
                    window.state.inventory.push('Prehistoric Sap');
                }
            }
        },
        agent_success: {
            text: 'You recover the Temporal Core (Dino).',
            options: {
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!window.state.inventory.includes('Temporal Core (Dino)')) {
                    window.state.inventory.push('Temporal Core (Dino)');
                }
            }
        },
        ancient_ruins: {
            text: 'The ruins are of no known civilization. A riddle is carved in stone: "I speak without a mouth and hear without ears. I have no body, but I come alive with wind."',
            puzzle: {
                answer: 'echo',
                successResponse: 'The stone shifts, revealing a Temporal Key.',
                nextState: 'dino.key_acquired'
            },
            options: { 'leave': 'dino.intro' }
        },
        key_acquired: {
            text: 'You have the Temporal Key.',
            options: { 'leave': 'dino.intro' },
            onEnter: () => {
                if (!window.state.inventory.includes('Temporal Key')) {
                    window.state.inventory.push('Temporal Key');
                }
            }
        }
    },
    past: {
        intro: {
            text: 'A medieval marketplace. The smell of roasted meat and open sewers is overwhelming. Knights and peasants bustle about.',
            options: {
                'tavern': 'past.tavern',
                'alchemist': 'past.alchemist_shop',
                'monastery': 'past.monastery_blocked',
                'prehistoric era': 'dino.intro',
                'future era': 'future.intro',
                'return to sphere': 'core.sphere'
            }
        },
        monastery_blocked: {
            text: 'The monastery guards turn you away. "Only those with business for the Abbot may enter."',
            options: { 'leave': 'past.intro' }
        },
        tavern: {
            text: 'The tavern is loud and smoky.',
            options: {
                'eavesdrop': 'past.eavesdrop',
                'talk to innkeeper': 'past.innkeeper',
                'leave': 'past.intro'
            }
        },
        eavesdrop: {
            text: 'You overhear two monks discussing the Abbot\'s new lock. "He\'s obsessed with the Divine Proportion," one says. "The code is the first three digits of the Golden Ratio."',
            options: { 'leave': 'past.tavern' },
            onEnter: () => {
                window.state.journal.push('The monastery lock code is related to the Golden Ratio (1.618).');
            }
        },
        innkeeper: {
            text: '"Looking for work? Or just a bed?"',
            options: {
                'ask about monastery': 'past.monastery_hint',
                'leave': 'past.tavern'
            }
        },
        monastery_hint: {
            text: '"The Abbot loves his secrets. Mention \'Aurea\' to the guards, they might let you in."',
            options: { 'leave': 'past.tavern' },
            onEnter: () => {
                window.state.journal.push('Password for monastery: Aurea.');
                gameData.past.intro.options['visit monastery'] = 'past.monastery';
            }
        },
        monastery: {
            text: 'The monastery is peaceful. A heavy iron door blocks the path to the inner sanctum.',
            puzzle: {
                answer: '161',
                successResponse: 'The lock clicks open.',
                nextState: 'past.sanctum'
            },
            options: { 'leave': 'past.intro' }
        },
        sanctum: {
            text: 'In the sanctum, you find the Temporal Core (Past).',
            options: { 'leave': 'past.intro' },
            onEnter: () => {
                if (!window.state.inventory.includes('Temporal Core (Past)')) {
                    window.state.inventory.push('Temporal Core (Past)');
                }
            }
        },
        alchemist_shop: {
            text: 'The alchemist is busy with a bubbling cauldron.',
            options: {
                'ask about stabilization': 'past.alchemist_quest',
                'leave': 'past.intro'
            }
        },
        alchemist_quest: {
            text: '"I can make an agent to stabilize any energy, but I need Prehistoric Sap. Do you have any?"',
            options: {
                'give sap': () => {
                    if (window.state.inventory.includes('Prehistoric Sap')) {
                        return 'past.alchemist_success';
                    }
                    return 'past.alchemist_fail';
                },
                'leave': 'past.alchemist_shop'
            }
        },
        alchemist_success: {
            text: 'He mixes the sap into a glowing blue liquid. "Here is your Stabilizing Agent."',
            options: { 'leave': 'past.intro' },
            onEnter: () => {
                window.state.inventory = window.state.inventory.filter(i => i !== 'Prehistoric Sap');
                if (!window.state.inventory.includes('Stabilizing Agent')) {
                    window.state.inventory.push('Stabilizing Agent');
                }
            }
        },
        alchemist_fail: {
            text: '"Come back when you have the sap."',
            options: { 'leave': 'past.alchemist_shop' }
        }
    },
    future: {
        intro: {
            text: 'Neo-Tokyo, 2142. Neon billboards scream advertisements for products that haven\'t been invented yet. Drones swarm overhead.',
            options: {
                'cyber market': 'future.market',
                'ai tower': 'future.ai_tower',
                'prehistoric era': 'dino.intro',
                'medieval era': 'past.intro',
                'return to sphere': 'core.sphere'
            }
        },
        market: {
            text: 'A merchant offers a "Historical Data Spike".',
            options: {
                'buy spike': 'future.spike_acquired',
                'leave': 'future.intro'
            }
        },
        spike_acquired: {
            text: 'You have the Data Spike.',
            options: { 'leave': 'future.intro' },
            onEnter: () => {
                if (!window.state.inventory.includes('Data Spike')) {
                    window.state.inventory.push('Data Spike');
                }
            }
        },
        ai_tower: {
            text: 'The AI Tower is the tallest building in the city. The security is tight.',
            options: {
                'use data spike': () => {
                    if (window.state.inventory.includes('Data Spike')) {
                        return 'future.hacking_1';
                    }
                    return 'future.ai_tower_fail';
                },
                'leave': 'future.intro'
            }
        },
        ai_tower_fail: {
            text: 'You are scanned and rejected. Your suspicion level rises.',
            options: { 'leave': 'future.intro' },
            onEnter: () => {
                window.state.suspicion += 25;
            }
        },
        hacking_1: {
            text: 'Hacking Security Node 1: Prime numbers. "The smallest prime greater than 10."',
            puzzle: {
                answer: '11',
                successResponse: 'Node 1 bypassed.',
                nextState: 'future.hacking_2'
            },
            options: { 'leave': 'future.intro' }
        },
        hacking_2: {
            text: 'Hacking Security Node 2: Fibonacci sequence. "1, 1, 2, 3, 5, ..."',
            puzzle: {
                answer: '8',
                successResponse: 'Node 2 bypassed.',
                nextState: 'future.hacking_3'
            },
            options: { 'leave': 'future.intro' }
        },
        hacking_3: {
            text: 'Hacking Security Node 3: Square numbers. "The square of 6."',
            puzzle: {
                answer: '36',
                successResponse: 'Node 3 bypassed.',
                nextState: 'future.hacking_final'
            },
            options: { 'leave': 'future.intro' }
        },
        hacking_final: {
            text: 'The final security code is required. Hint: "Total of the previous answers."',
            puzzle: {
                answer: '55',
                successResponse: 'Access granted. Temporal Core (Future) located.',
                nextState: 'future.core_acquired'
            },
            options: { 'leave': 'future.intro' }
        },
        core_acquired: {
            text: 'You have the Temporal Core (Future). You also find a log: "Dr. Thorne... accident... daughter Elara... saving her at any cost."',
            options: { 'leave': 'future.intro' },
            onEnter: () => {
                if (!window.state.inventory.includes('Temporal Core (Future)')) {
                    window.state.inventory.push('Temporal Core (Future)');
                    window.state.journal.push('Dr. Thorne is trying to save his daughter Elara.');
                }
            }
        },
        antagonist_encounter: {
            text: 'You are captured by security drones. Dr. Thorne appears on a screen. "You were a nuisance, but you provided the data I needed. Goodbye."',
            options: { 'start over': 'core.start' }
        }
    }
};
