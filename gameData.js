const gameData = {
    core: {
        start: {
            text: 'You find yourself in a sterile, white room. A single pedestal stands in the center, upon which rests a pulsating, crystalline sphere. A voice echoes in your mind: "The Chronos Sphere is your key and your prison. To escape, you must navigate the currents of time. But be warned, another traveler is lost in time. They will try to stop you, twisting the past to their own design. Do not let them." A faint, feminine whisper echoes in your mind as the voice fades: "He lies..." You need to calibrate the sphere before it can be fully initialized. Hint: The first four digits of Pi.',
            puzzle: {
                answer: '3141',
                successResponse: 'Calibration successful. The Chronos Sphere hums with a stable resonance.',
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
            text: 'As you touch the sphere, your vision blurs. You feel a disorienting pull, and the world around you dissolves into a vortex of light and color. You have activated the Chronos Sphere. Where will you go? (dino/past/future). Hint: Gathering all three Temporal Cores will allow you to ACTIVATE CORES here.',
            options: {
                'dino': 'dino.intro',
                'past': 'past.intro',
                'future': 'future.intro'
            }
        },
        vortex: {
            text: 'You are caught in a temporal vortex! The transition between eras is unstable. You must SYNC with the destination to stabilize the jump.',
            onEnter: () => {
                window.state.syncLevel = 0;
            },
            options: {
                'sync': 'core.vortex_sync'
            }
        },
        vortex_sync: {
            text: 'The vortex swirls around you. Keep using the SYNC command or the option below to reach 100% cohesion.',
            options: {
                'sync': () => {
                    window.state.syncLevel = Math.min(100, window.state.syncLevel + 25);
                    if (window.state.syncLevel >= 100) {
                        return window.state.pendingDestination || 'core.sphere';
                    }
                    return 'core.vortex_sync';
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
            text: 'You stand before the Chronos Sphere, Elara\'s locket in one hand and the Stabilizing Agent in the other. Dr. Thorne watches, tears in his eyes. "I just wanted her back," he whispers. You combine the tokens of science and love. The Sphere resonates with a pure, golden light. The timeline ripples and settles. You haven\'t just escaped; you\'ve fixed the broken heart of time. Thorne and Elara are reunited in a corrected past. You are the Master of Time, free to walk the ages as you please.',
            options: {
                'play again': 'core.start'
            }
        },
        true_ending: {
            text: 'You insert the key into the pedestal. The Temporal Stabilizer components in your inventory resonate with the Sphere, stabilizing the temporal energies. The room dissolves, not into a chaotic vortex, but into a serene landscape of swirling nebulae. You have escaped and mastered the currents of time. You step out into a world that is finally stable. Dr. Thorne\'s daughter, Elara, is seen in the distance, a reminder of the choice you didn\'t have to make.',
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
            text: 'You are trapped in a timeless void, a prison of the antagonist\'s making. You have failed. Dr. Thorne has won. Their plan to reshape the past is now unopposed. You can only watch as the timeline is rewritten, your own existence fading into nothingness.',
            options: {
                'start over': 'core.start'
            }
        },
        final_choice: {
            text: 'You stand before the Chronos Sphere, the three Temporal Cores orbiting around it. You now understand Dr. Thorne\'s motivations. He is a desperate parent trying to save his daughter, Elara. You have a choice: use the cores to stabilize the timeline and escape, or use them to help Thorne save his daughter, risking a paradox.',
            options: {
                'escape': 'core.true_ending',
                'help thorne': 'core.sacrifice_ending',
                'reason with thorne': () => {
                    const hasLocket = window.state.inventory.includes("Elara's Locket");
                    const hasAgent = window.state.inventory.includes('Stabilizing Agent');
                    const knowsName = window.state.journal.some(j => j.toLowerCase().includes('elara'));
                    if (hasLocket && hasAgent && knowsName) return 'core.master_of_time_ending';
                    return 'core.antagonist_wins_ending';
                }
            }
        },
        sacrifice_ending: {
            text: 'You choose to help Thorne. You pour the energy of the Temporal Cores into the Chronos Sphere to rewrite the past and save Elara. The world dissolves into a brilliant light. You do not know if you have succeeded, or if you have created a new, terrible timeline. But you have sacrificed your own escape for the sake of another.',
            options: {
                'play again': 'core.start'
            }
        },
        rift_1: {
            text: 'As you activate the cores, the world doesn\'t dissolve. Instead, it bleeds. You are standing in a prehistoric jungle, but flickering holographic neon billboards are interspersed with the ferns. A robotic drone from the future hums overhead.',
            options: {
                'move forward': 'core.rift_2'
            }
        },
        rift_2: {
            text: 'The scene shifts. You are in a medieval marketplace, but the cobblestones are cracked and overgrown with massive prehistoric moss. A Tyrannosaurus Rex wanders through the stalls while a confused knight watches from a distance.',
            options: {
                'move forward': 'core.rift_3'
            }
        },
        rift_3: {
            text: 'Finally, you reach the future city. The neon towers are reclaimed by the jungle. The Chronos Sphere sits at the center of this chaos, pulsating with a frantic rhythm.',
            options: {
                'reach the sphere': 'core.final_choice'
            }
        }
    },
    dino: {
        intro: {
            text: 'The air is thick with humidity and the smell of ozone. You stand in a lush, prehistoric jungle. A deep, guttural roar echoes through the trees. You see a murky swamp and a field of tall grass. You can also return to the sphere.',
            options: {
                'swamp': 'dino.swamp',
                'enter tall grass': 'dino.tall_grass',
                'return to sphere': 'core.sphere',
                'past': 'past.intro',
                'future': 'future.intro'
            }
        },
        tall_grass: {
            text: 'You enter a field of towering, prehistoric grass. It\'s thick and restricts your vision. You can hear rustling all around you. You need to be quiet. Hint: LISTEN for predators. Movement increases Noise Level.',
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
            text: 'You move carefully through the grass.',
            onEnter: () => {
                window.state.noiseLevel += 1;
            },
            options: {
                'move forward': 'dino.tall_grass_move',
                'move left': 'dino.predator_nearby',
                'move right': 'dino.find_toy',
                'leave': 'dino.intro'
            }
        },
        predator_nearby: {
            text: 'The rustling is much louder now. A low growl vibrates through the ground. Movement here will be fatal.',
            onEnter: () => {
                window.state.noiseLevel += 1;
            },
            options: {
                'move forward': 'dino.tall_grass_fail',
                'move left': 'dino.tall_grass_move',
                'move right': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            }
        },
        find_toy: {
            text: 'You emerge into a small, sunlit patch. There, half-buried in the soil, is a small, tarnished silver locket. It seems entirely out of place in this prehistoric world.',
            options: {
                'take locket': 'dino.locket_acquired',
                'leave': 'dino.intro'
            }
        },
        locket_acquired: {
            text: 'You take the locket. On the back, a name is engraved: "Elara". Inside is a photo of a young girl.',
            options: {
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!window.state.inventory.includes("Elara's Locket")) {
                    window.state.inventory.push("Elara's Locket");
                }
                if (!window.state.journal.includes('Found a silver locket with the name "Elara" in the prehistoric era.')) {
                    window.state.journal.push('Found a silver locket with the name "Elara" in the prehistoric era.');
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
            text: 'You enter the swamp. In the middle of a pool, a half-submerged skeleton rests. In one of its eye sockets, you spot a faint, pulsating light.',
            options: {
                'swing to skeleton': 'dino.crystal_acquired',
                'leave': 'dino.intro'
            }
        },
        crystal_acquired: {
            text: 'You carefully pry the Pulsating Crystal from the eye socket. It hums with a powerful energy. You have found the Temporal Core (Dino).',
            options: {
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!window.state.inventory.includes('Temporal Core (Dino)')) {
                    window.state.inventory.push('Temporal Core (Dino)');
                }
            }
        }
    },
    past: {
        intro: {
            text: 'The scent of hay and woodsmoke fills the air. You stand in a bustling medieval marketplace. You see an alchemist\'s shop, a raucous tavern, and a path to a monastery.',
            options: {
                'alchemist': 'past.alchemist_shop',
                'tavern': 'past.tavern',
                'monastery': 'past.monastery_blocked',
                'return to sphere': 'core.sphere',
                'dino': 'dino.intro',
                'future': 'future.intro'
            }
        },
        monastery_blocked: {
            text: 'The path to the monastery is guarded. "The brothers are in seclusion," the guard grunts. You need to find a way to prove you belong or wait for the gates to open.',
            options: {
                'leave': 'past.intro'
            }
        },
        monastery: {
            text: 'You enter the monastery courtyard. An elderly monk greets you. You notice a heavy, sealed stone door at the back. It has a three-digit lock.',
            options: {
                'examine door': 'past.monastery_lock',
                'visit library': 'past.library',
                'leave': 'past.intro'
            }
        },
        monastery_lock: {
            text: 'The lock requires a three-digit code. Hint: The Temporal Constant (first three digits).',
            puzzle: {
                answer: '161',
                successResponse: 'The lock clicks. The door slides open, revealing Dr. Thorne\'s hidden study.',
                nextState: 'past.hidden_chamber'
            }
        },
        hidden_chamber: {
            text: 'Inside the study, you find journals belonging to Dr. Aris Thorne. They detail his grief over his daughter, Elara, and his plan to use the Chronos Sphere to save her.',
            onEnter: () => {
                if (!window.state.journal.includes("Dr. Aris Thorne is trying to save his daughter, Elara.")) {
                    window.state.journal.push("Dr. Aris Thorne is trying to save his daughter, Elara.");
                }
            },
            options: {
                'leave': 'past.monastery'
            }
        },
        library: {
            text: 'The library is filled with ancient scrolls. One scroll catches your eye—it contains a riddle: "I have a spine, but no bones. I have pages, but no age. What am I?"',
            options: {
                'a book': 'past.library_success',
                'leave': 'past.monastery'
            }
        },
        library_success: {
            text: 'As you speak the word, a secret compartment opens, revealing the Temporal Core (Past).',
            onEnter: () => {
                if (!window.state.inventory.includes('Temporal Core (Past)')) {
                    window.state.inventory.push('Temporal Core (Past)');
                }
            },
            options: {
                'leave': 'past.monastery'
            }
        },
        alchemist_shop: {
            text: 'The alchemist is busy with a bubbling cauldron. "I can synthesize a Stabilizing Agent," he says, "but I need the right password to access my secret ingredients."',
            options: {
                'say aurum': () => {
                    if (window.state.memory.includes('alchemist_password')) return 'past.alchemist_success';
                    return 'past.alchemist_confused';
                },
                'leave': 'past.intro'
            }
        },
        alchemist_confused: {
            text: '"I don\'t know what you\'re talking about," the alchemist says.',
            options: {
                'leave': 'past.intro'
            }
        },
        alchemist_success: {
            text: 'The alchemist nods. "Ah, a seeker of truth." He gives you the Stabilizing Agent.',
            onEnter: () => {
                if (!window.state.inventory.includes('Stabilizing Agent')) {
                    window.state.inventory.push('Stabilizing Agent');
                }
            },
            options: {
                'leave': 'past.intro'
            }
        },
        tavern: {
            text: 'The tavern is noisy. You see an innkeeper and a group of knights. You also notice a mysterious stranger in the corner.',
            options: {
                'talk to innkeeper': 'past.innkeeper_dialogue',
                'talk to stranger': 'past.stranger_dialogue',
                'leave': 'past.intro'
            }
        },
        innkeeper_dialogue: {
            text: '"Looking for work? Or rumors?" the innkeeper asks. "I heard the alchemist has a secret password, \'Aurum\'. Also, the monastery guard can be bribed with a good story about the future."',
            onEnter: () => {
                if (!window.state.memory.includes('alchemist_password')) window.state.memory.push('alchemist_password');
                const pastIntro = gameData.past.intro;
                pastIntro.options['monastery'] = 'past.monastery';
            },
            options: {
                'thanks': 'past.tavern'
            }
        },
        stranger_dialogue: {
            text: 'The stranger looks up. It\'s a man with tired eyes. "Time is a cruel master," he says. "I just wanted to see Elara smile again."',
            onEnter: () => {
                if (!window.state.journal.includes('The stranger in the tavern mentioned "Elara".')) {
                    window.state.journal.push('The stranger in the tavern mentioned "Elara".');
                }
            },
            options: {
                'show locket': () => {
                    if (window.state.inventory.includes("Elara's Locket")) return 'past.stranger_locket';
                    return 'past.stranger_no_locket';
                },
                'leave': 'past.tavern'
            }
        },
        stranger_locket: {
            text: 'The man gasps. "This... this was hers! Where did you find it? My name is Aris Thorne. Please, keep it safe. It is the only piece of her I have left in this world."',
            options: {
                'leave': 'past.tavern'
            }
        },
        stranger_no_locket: {
            text: 'He sighs and looks back at his drink.',
            options: {
                'leave': 'past.tavern'
            }
        }
    },
    future: {
        intro: {
            text: 'The city is a symphony of chrome and neon. A hovering drone scans you. You see a cyber-market and a monolithic tower—the AI headquarters.',
            options: {
                'market': 'future.cyber_market',
                'approach tower': 'future.ai_tower',
                'return to sphere': 'core.sphere',
                'dino': 'dino.intro',
                'past': 'past.intro'
            }
        },
        cyber_market: {
            text: 'The market is full of tech. A vendor offers a stealth decoy to lower suspicion.',
            options: {
                'buy decoy': 'future.buy_decoy',
                'leave': 'future.intro'
            }
        },
        buy_decoy: {
            text: 'You acquire a Stealth Decoy. Use the command "USE DECOY" to lower suspicion.',
            onEnter: () => {
                if (!window.state.inventory.includes('Stealth Decoy')) window.state.inventory.push('Stealth Decoy');
            },
            options: {
                'leave': 'future.intro'
            }
        },
        ai_tower: {
            text: 'The AI tower requires identity verification. It presents a logical sequence: 4, 9, 16, 25, ?',
            puzzle: {
                answer: '36',
                successResponse: 'Access granted. Proceed to secondary node.',
                nextState: 'future.ai_node_2'
            }
        },
        ai_node_2: {
            text: 'Secondary security node: 2, 3, 5, 7, 11, ?',
            puzzle: {
                answer: '13',
                successResponse: 'Encryption bypassed. The Future Core is yours.',
                nextState: 'future.ai_success'
            }
        },
        ai_success: {
            text: 'You have acquired the Temporal Core (Future). The AI warns: "Dr. Thorne is approaching. His suspicion of your activities is high."',
            onEnter: () => {
                if (!window.state.inventory.includes('Temporal Core (Future)')) {
                    window.state.inventory.push('Temporal Core (Future)');
                }
            },
            options: {
                'leave': 'future.intro'
            }
        },
        antagonist_encounter: {
            text: 'Dr. Aris Thorne confronts you. "You have meddled enough," he says. "The timeline is mine to fix!" He activates a containment field.',
            options: {
                'try to escape': 'core.antagonist_wins_ending'
            }
        }
    }
};