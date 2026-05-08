const gameData = {
    core: {
        start: {
            text: 'You find yourself in a sterile, white room. A single pedestal stands in the center, upon which rests a pulsating, crystalline sphere. A voice echoes in your mind: "The Chronos Sphere is your key and your prison. To escape, you must navigate the currents of time. But be warned, another traveler is lost in time. They will try to stop you, twisting the past to their own design. Do not let them." A faint, feminine whisper echoes in your mind: "He lies... calibrate the sphere to see the truth."',
            options: {
                'touch sphere': () => memory.includes('calibrated') ? 'core.sphere' : 'core.sphere_uncalibrated',
                'look around': 'core.room'
            }
        },
        sphere_uncalibrated: {
            text: 'You touch the sphere, but it rejects you with a sharp static shock. It needs calibration. Perhaps the first four digits of the most famous constant in geometry would work?',
            options: {
                'back': 'core.start'
            }
        },
        room: {
            text: 'The room is bare, with no discernible doors or windows. The walls hum with a faint energy. The only object of interest is the Chronos Sphere.',
            options: {
                'touch sphere': () => memory.includes('calibrated') ? 'core.sphere' : 'core.sphere_uncalibrated'
            }
        },
        sphere: {
            text: 'The Chronos Sphere pulses with a rhythmic, welcoming light. You feel a pull towards three distinct points in time. Where will you go?',
            options: {
                'dino': 'dino.intro',
                'past': 'past.intro',
                'future': 'future.intro'
            }
        },
        vortex: {
            text: 'You are caught in the temporal vortex, the space between eras. Reality is fluid here, and your destination is not yet fixed. You must "sync" with the timeline to stabilize your path.',
            options: {
                'sync': 'core.vortex' // Handled globally in script.js
            }
        },
        end: {
            text: 'You insert the key into the pedestal. The Chronos Sphere flares with a brilliant light, and the room dissolves around you. You have escaped. Congratulations!',
            options: {
                'play again': 'core.start'
            }
        },
        master_of_time_ending: {
            text: 'You stand before the Sphere, armed with the Stabilizing Agent and Elara\'s Locket. As you reason with Dr. Thorne, the tokens of his past and your scientific precision resonate. The timeline doesn\'t just stabilize—it heals. Thorne realizes that his grief doesn\'t have to be a cage. Together, you navigate the Sphere to a moment where the accident is averted. He remains in his own time, a happy man with his daughter, and you... you become the guardian of the Chronos Sphere, a master of time itself.',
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
        paradox_ending: {
            text: 'The world around you shatters into a million crystalline fragments. Your meddling with time has created a paradox that has unraveled reality itself. You are lost in the void between moments.',
            options: {
                'start over': 'core.start'
            }
        },
        antagonist_wins_ending: {
            text: 'You are trapped in a timeless void, a prison of Dr. Thorne\'s making. You have failed. Thorne has rewritten the past to save Elara, but at the cost of the entire future. You can only watch as your own existence fades into nothingness.',
            options: {
                'start over': 'core.start'
            }
        },
        rift_1: {
            text: 'As you activate the cores, the world bleeds. You see the prehistoric jungle merging with medieval markets and neon skyscrapers. At the center of the rift stands Dr. Aris Thorne. "Stop!" he cries. "I am so close to saving her! Why do you fight me?"',
            options: {
                'reason with him': 'core.final_confrontation',
                'fight him': 'core.antagonist_wins_ending'
            }
        },
        final_confrontation: {
            text: 'Thorne is desperate. He needs the cores to complete his ritual. You have a choice. Do you trust his intentions, or do you prioritize the stability of the universe?',
            onEnter: () => {
                const knowsMotive = journal.some(j => j.toLowerCase().includes('daughter')) || journal.some(j => j.toLowerCase().includes('elara'));
                const hasLocket = inventory.includes("Elara's Locket");
                const hasAgent = inventory.includes('Stabilizing Agent');

                if (knowsMotive && hasLocket && hasAgent) {
                    gameState = 'core.master_of_time_ending';
                }
            },
            options: {
                'sacrifice yourself to help him': 'core.sacrifice_ending',
                'stabilize the timeline': 'core.true_ending'
            }
        },
        sacrifice_ending: {
            text: 'You pour the energy of the Temporal Cores into Thorne\'s machine. The world dissolves into a brilliant light. You remain in the void, a silent guardian, while Thorne and Elara are reunited in a past that never was.',
            options: {
                'play again': 'core.start'
            }
        }
    },
    dino: {
        intro: {
            text: 'The air is thick with humidity and the smell of ozone. You stand in a lush, prehistoric jungle. Towering ferns and strange, colossal flowers surround you. To your left is a field of "tall grass", and to your right, a murky "swamp". A narrow "jungle path" leads deeper into the unknown.',
            options: {
                'enter tall grass': 'dino.tall_grass',
                'swamp': 'dino.swamp',
                'jungle path': 'dino.jungle_path',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'You enter a field of towering grass. You can hear rustling all around you. You need to be careful; every move you make creates "noise". If you are too loud, the predators will find you. Which way?',
            options: {
                'forward': 'dino.tall_grass_move',
                'left': 'dino.tall_grass_move',
                'right': 'dino.find_locket',
                'leave': 'dino.intro'
            }
        },
        tall_grass_move: {
            text: 'You move carefully through the grass. The rustling continues, closer now.',
            options: {
                'forward': 'dino.tall_grass_move',
                'left': 'dino.tall_grass_move',
                'right': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            }
        },
        find_locket: {
            text: 'You find a sunlit patch. Half-buried in the mud is a silver locket. You open it to find a holographic photo of a young girl. The name "Elara" is engraved on the back.',
            options: {
                'take locket': 'dino.locket_acquired',
                'leave': 'dino.intro'
            }
        },
        locket_acquired: {
            text: 'You take the locket. It feels strangely heavy with significance.',
            onEnter: () => {
                if (!inventory.includes("Elara's Locket")) inventory.push("Elara's Locket");
                if (!journal.includes('Found a locket belonging to "Elara".')) journal.push('Found a locket belonging to "Elara".');
            },
            options: {
                'leave': 'dino.intro'
            }
        },
        tall_grass_fail: {
            text: 'The noise was too much. A Utahraptor lunges from the grass. You are gone before you can even scream.',
            options: {
                'start over': 'core.start'
            }
        },
        swamp: {
            text: 'The swamp is treacherous. A massive skeleton of a long-dead creature rests in the center, a "temporal core" wedged in its ribcage. You also see a "weeping tree" oozing thick sap.',
            options: {
                'swing to skeleton': 'dino.core_acquired',
                'collect prehistoric sap': 'dino.sap_acquired',
                'leave': 'dino.intro'
            }
        },
        core_acquired: {
            text: 'You swing across and retrieve the Temporal Core (Dino).',
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Dino)')) inventory.push('Temporal Core (Dino)');
            },
            options: { 'leave': 'dino.intro' }
        },
        sap_acquired: {
            text: 'You collect the thick Prehistoric Sap. It seems to have unique chemical properties.',
            onEnter: () => {
                if (!inventory.includes('Prehistoric Sap')) inventory.push('Prehistoric Sap');
            },
            options: { 'leave': 'dino.swamp' }
        },
        jungle_path: {
            text: 'The path leads to a set of ancient ruins. A riddle is carved into the stone: "I speak without a mouth and hear without ears. What am I?"',
            puzzle: {
                answer: 'an echo',
                successResponse: 'The ruins glow, and a hidden compartment opens.',
                nextState: 'dino.ruins_success'
            },
            options: { 'leave': 'dino.intro' }
        },
        ruins_success: {
            text: 'Inside the compartment, you find a map showing a hidden laboratory in the future.',
            onEnter: () => {
                if (!journal.includes('Discovered the location of a hidden lab in the future.')) journal.push('Discovered the location of a hidden lab in the future.');
            },
            options: { 'leave': 'dino.intro' }
        }
    },
    past: {
        intro: {
            text: 'Medieval marketplace. A bustling hub of life. To your left is a "blacksmith", to your right an "alchemist", and straight ahead, a "tavern". High on a hill sits a "monastery".',
            options: {
                'blacksmith': 'past.blacksmith',
                'alchemist': 'past.alchemist_shop',
                'tavern': 'past.tavern',
                'visit monastery': 'past.monastery',
                'return to sphere': 'core.sphere'
            }
        },
        tavern: {
            text: 'The tavern is noisy. You can "talk to the innkeeper" or "eavesdrop" on some knights.',
            options: {
                'talk to innkeeper': 'past.innkeeper_dialogue',
                'eavesdrop': 'past.eavesdrop_knights',
                'leave': 'past.intro'
            }
        },
        eavesdrop_knights: {
            text: 'You hear a knight mention the alchemist\'s password: "AURUM".',
            onEnter: () => {
                if (!memory.includes('alchemist_password')) memory.push('alchemist_password');
            },
            options: { 'leave': 'past.tavern' }
        },
        innkeeper_dialogue: {
            text: '"Seeking the monastery, are you? It\'s locked tight. Only those who know the Golden Ratio\'s first three digits can enter."',
            onEnter: () => {
                if (!journal.includes('The monastery lock code involves the first three digits of the Golden Ratio.')) journal.push('The monastery lock code involves the first three digits of the Golden Ratio.');
            },
            options: { 'leave': 'past.tavern' }
        },
        alchemist_shop: {
            text: 'The alchemist watches you. "What do you want?"',
            options: {
                'say "AURUM"': () => memory.includes('alchemist_password') ? 'past.alchemist_secret' : 'past.alchemist_fail',
                'ask for challenge': 'past.alchemist_riddle',
                'leave': 'past.intro'
            }
        },
        alchemist_secret: {
            text: 'The alchemist nods and hands you a "Stabilizing Agent". "For the girl," he whispers.',
            onEnter: () => {
                if (!inventory.includes('Stabilizing Agent')) inventory.push('Stabilizing Agent');
            },
            options: { 'leave': 'past.intro' }
        },
        alchemist_riddle: {
            text: '"I have cities, but no houses. Mountains, but no trees. What am I?"',
            puzzle: {
                answer: 'a map',
                successResponse: 'The alchemist is impressed and gives you Temporal Dust.',
                nextState: 'past.dust_acquired'
            },
            options: { 'leave': 'past.intro' }
        },
        dust_acquired: {
            text: 'You have Temporal Dust. It can mend small paradoxes.',
            onEnter: () => {
                if (!inventory.includes('Temporal Dust')) inventory.push('Temporal Dust');
            },
            options: { 'leave': 'past.intro' }
        },
        monastery: {
            text: 'The monastery gate has a 3-digit numerical lock.',
            puzzle: {
                answer: '161',
                successResponse: 'The lock clicks open.',
                nextState: 'past.hidden_chamber'
            },
            options: { 'leave': 'past.intro' }
        },
        hidden_chamber: {
            text: 'You find Dr. Thorne\'s hidden study. A journal entry reveals his motive: "I will save Elara. I don\'t care if I have to rewrite the stars."',
            onEnter: () => {
                if (!journal.includes('Dr. Thorne is trying to save his daughter, Elara.')) journal.push('Dr. Thorne is trying to save his daughter, Elara.');
                if (!inventory.includes('Temporal Core (Past)')) inventory.push('Temporal Core (Past)');
            },
            options: { 'leave': 'past.intro' }
        }
    },
    future: {
        intro: {
            text: 'Neon city. Drones patrol the skies. You see a "cyber-market", a "tech lab", and the massive "AI Tower".',
            options: {
                'cyber-market': 'future.cyber_market',
                'tech lab': 'future.tech_lab',
                'approach tower': 'future.ai_tower',
                'return to sphere': 'core.sphere'
            }
        },
        ai_tower: {
            text: 'The AI Tower security requires a multi-stage hack. First node: "Smallest prime greater than 11."',
            options: {
                '13': 'future.ai_tower_node_2',
                '17': 'future.ai_fail',
                'leave': 'future.intro'
            }
        },
        ai_tower_node_2: {
            text: 'Second node: "Next in sequence: 1, 1, 2, 3, 5..."',
            options: {
                '8': 'future.ai_tower_node_3',
                '13': 'future.ai_fail'
            }
        },
        ai_tower_node_3: {
            text: 'Final node: "The square of 6."',
            options: {
                '36': 'future.ai_success',
                '25': 'future.ai_fail'
            }
        },
        ai_success: {
            text: 'You gain access to the core. A data log confirms Thorne\'s identity as the lead scientist. You also find the final core.',
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Future)')) inventory.push('Temporal Core (Future)');
                if (!journal.includes('Dr. Thorne was the lead scientist of the Chronos project.')) journal.push('Dr. Thorne was the lead scientist of the Chronos project.');
            },
            options: { 'leave': 'future.intro' }
        },
        ai_fail: {
            text: 'Security alerted! Your suspicion rises sharply.',
            onEnter: () => { suspicion += 30; },
            options: { 'leave': 'future.intro' }
        },
        tech_lab: {
            text: 'The lab contains a Temporal Key. "The key to everything," the terminal reads.',
            onEnter: () => {
                if (!inventory.includes('Temporal Key')) inventory.push('Temporal Key');
            },
            options: { 'leave': 'future.intro' }
        },
        cyber_market: {
            text: 'A merchant sells "Stealth Decoys" for those who want to lower their suspicion.',
            options: {
                'buy decoy': 'future.decoy_acquired',
                'leave': 'future.intro'
            }
        },
        decoy_acquired: {
            text: 'You have a Stealth Decoy. Use "use decoy" to drop suspicion.',
            onEnter: () => {
                if (!inventory.includes('Stealth Decoy')) inventory.push('Stealth Decoy');
            },
            options: { 'leave': 'future.intro' }
        },
        antagonist_encounter: {
            text: 'Dr. Thorne has found you. "It\'s over," he says. "The timeline is mine to fix."',
            options: { 'surrender': 'core.antagonist_wins_ending' }
        }
    }
};
