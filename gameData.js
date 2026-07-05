const gameData = {
    core: {
        start: {
            text: 'You find yourself in a sterile, white room. A single pedestal stands in the center, upon which rests a pulsating, crystalline sphere. A voice echoes in your mind: "The Chronos Sphere is your key and your prison. To escape, you must navigate the currents of time. But first, you must calibrate the synchronization matrix. A circle holds the constant..."',
            puzzle: {
                answer: '3141',
                successResponse: 'The Sphere resonates with a perfect harmonic. The calibration is complete.',
                successState: 'core.room',
                failResponse: 'The Sphere emits a discordant hum. The matrix remains unstable.'
            }
        },
        room: {
            text: 'The room is bare, with no discernible doors or windows. The walls hum with a faint energy. The only object of interest is the Chronos Sphere.',
            options: {
                'touch sphere': 'core.sphere'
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
            text: 'Temporal instability detected! You are caught in the Vortex. The currents of time are pulling you apart. You must synchronize your frequency with the Chronos Sphere to stabilize your destination.',
            options: {
                'sync': 'core.vortex_sync'
            }
        },
        vortex_sync: {
            text: () => {
                if (window.state.syncLevel >= 100) {
                    return `Synchronization complete (100%). The temporal currents have stabilized. Your destination awaits: ${window.state.destination}.`;
                }
                return `Synchronizing... (${window.state.syncLevel}%). You must continue to stabilize the frequency.`;
            },
            options: {
                'sync': 'core.vortex_sync',
                'enter destination': () => {
                    if (window.state.syncLevel >= 100) {
                        window.state.syncLevel = 0;
                        return window.state.destination;
                    }
                    window.state.paradoxScore += 10;
                    window.state.lastResponse = "You try to force the transition, but the instability causes a minor paradox.";
                    return 'core.vortex_sync';
                }
            }
        },
        end: {
            text: 'You insert the key into the pedestal. The Chronos Sphere flares with a brilliant light, and the room dissolves around you. You have escaped. Congratulations!',
            options: {
                'play again': 'core.reset'
            }
        },
        master_of_time_ending: {
            text: 'You insert the key into the pedestal. The Temporal Stabilizer in your inventory activates, humming with a powerful energy. Beside it, Elara\'s locket begins to glow with a soft, comforting light. The Chronos Sphere resonates with these tokens of science and love, and the room dissolves into a breathtaking vista of the entire timeline. You see the past, present, and future laid out before you, not as a chaotic mess, but as a beautiful, intricate tapestry. You have not only escaped, but you have become a master of time, a guardian of the timeline. You are free to go anywhere, anywhen. The universe unfolds before you like a map, every moment a destination. You see Dr. Thorne\'s path and gently nudge it, ensuring both safety and stability. In this corrected timeline, the accident never happens. Elara grows up, and Thorne remains a brilliant, happy man. Time is no longer a prison, but a canvas for your design.',
            options: {
                'play again': 'core.reset'
            }
        },
        reset: {
            onEnter: () => {
                location.reload();
            }
        },
        paradox_ending: {
            text: 'The world around you shatters into a million crystalline fragments. Your meddling with time has created a paradox that has unraveled reality itself. You are lost in the void between moments.',
            options: {
                'start over': 'core.reset'
            }
        }
    },
    dino: {
        intro: {
            text: 'The air is thick with humidity and the smell of ozone. You stand in a lush, prehistoric jungle. Towering ferns and strange, colossal flowers surround you. In the distance, a volcano spews a plume of smoke into the sky. A deep, guttural roar echoes through the trees, a chilling reminder that you are not alone.',
            options: {
                'jungle path': 'dino.jungle_path',
                'cliff face': 'dino.cliff_face',
                'swamp': 'dino.swamp',
                'enter tall grass': 'dino.tall_grass',
                'ancient ruins': 'dino.ancient_ruins',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'You enter a field of towering, prehistoric grass. It\'s thick and restricts your vision. You can hear rustling all around you. You need to be careful. Do you move "forward", "left", or "right"?',
            options: {
                'forward': 'dino.tall_grass_move_1',
                'left': 'dino.tall_grass_fail',
                'right': 'dino.tall_grass_fail',
                'leave': 'dino.intro'
            }
        },
        tall_grass_move_1: {
            text: 'You move forward. The rustling is closer. Something is stalking you.',
            options: {
                'forward': 'dino.tall_grass_move_2',
                'left': 'dino.tall_grass_fail',
                'right': 'dino.tall_grass_fail'
            }
        },
        tall_grass_move_2: {
            text: 'You move forward again. You see a glint to your right.',
            options: {
                'right': 'dino.tall_grass_move_3',
                'forward': 'dino.tall_grass_fail',
                'left': 'dino.tall_grass_fail'
            }
        },
        tall_grass_move_3: {
            text: 'You move right. The tall grass opens into a small clearing.',
            options: {
                'right': 'dino.find_locket',
                'forward': 'dino.tall_grass_fail',
                'left': 'dino.tall_grass_fail'
            }
        },
        find_locket: {
            text: 'You find a small, tarnished silver locket half-buried in the soil. It seems entirely out of place here. You open it and see a holographic photo of a young girl. The name "Elara" is engraved on the back.',
            options: {
                'take it': 'dino.locket_acquired',
                'leave': 'dino.intro'
            }
        },
        locket_acquired: {
            text: 'You take the locket. It feels strangely heavy. You return to the jungle edge.',
            onEnter: () => {
                if (!window.state.inventory.includes("Elara's Locket")) {
                    window.state.inventory.push("Elara's Locket");
                    window.state.journal.push('Found a silver locket with the name "Elara" in the prehistoric era.');
                }
            },
            options: {
                'leave': 'dino.intro'
            }
        },
        tall_grass_fail: {
            text: 'A Utahraptor lunges from the grass! You have no time to react.',
            options: {
                'start over': 'core.reset'
            }
        },
        ancient_ruins: {
            text: 'You discover a set of ancient ruins. A stone altar stands in the center. "I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I?"',
            puzzle: {
                answer: 'an echo',
                successResponse: 'The altar glows. A hidden compartment opens.',
                successState: 'dino.core_acquired',
                failResponse: 'The altar remains silent.',
                failState: 'dino.intro'
            }
        },
        core_acquired: {
            text: 'Inside the compartment is a pulsating gem: the Temporal Core (Dino).',
            onEnter: () => {
                if (!window.state.inventory.includes('Temporal Core (Dino)')) {
                    window.state.inventory.push('Temporal Core (Dino)');
                }
            },
            options: {
                'leave': 'dino.intro'
            }
        },
        swamp: {
            text: 'The air is thick and pungent. A weeping tree nearby oozes a thick, amber-colored sap.',
            options: {
                'collect sap': 'dino.sap_acquired',
                'leave': 'dino.intro'
            }
        },
        sap_acquired: {
            text: 'You collect the glowing sap. It feels warm and chemically potent.',
            onEnter: () => {
                if (!window.state.inventory.includes('Prehistoric Sap')) {
                    window.state.inventory.push('Prehistoric Sap');
                }
            },
            options: {
                'leave': 'dino.intro'
            }
        },
        jungle_path: {
            text: 'A winding path leads deeper into the jungle.',
            options: { 'leave': 'dino.intro' }
        },
        cliff_face: {
            text: 'A steep cliff face rises above you.',
            options: { 'leave': 'dino.intro' }
        }
    },
    past: {
        intro: {
            text: () => {
                let base = 'The scent of hay and woodsmoke fills the air. You stand in a bustling medieval marketplace.';
                if (window.state.inventory.includes('monastery_open')) {
                    base += ' The path to the monastery is now open.';
                }
                return base;
            },
            options: {
                'alchemist': 'past.alchemist_shop',
                'tavern': 'past.tavern',
                'visit monastery': 'past.monastery',
                'return to sphere': 'core.sphere'
            }
        },
        alchemist_shop: {
            text: 'You enter the alchemist\'s shop. Strange potions and herbs line the shelves.',
            options: {
                'ask for a challenge': 'past.alchemist_riddle',
                'ask about synthesis': 'past.alchemist_synthesis',
                'leave': 'past.intro'
            }
        },
        alchemist_riddle: {
            text: 'The alchemist smiles. "A seeker of knowledge? What has cities but no houses, mountains but no trees, and water but no fish?"',
            puzzle: {
                answer: 'a map',
                successResponse: 'The alchemist nods. "Wise indeed. Take this Temporal Dust."',
                successState: 'past.dust_acquired',
                failResponse: 'The alchemist sighs. "Not quite, traveler."'
            }
        },
        dust_acquired: {
            text: 'You received Temporal Dust.',
            onEnter: () => {
                if (!window.state.inventory.includes('temporal dust')) {
                    window.state.inventory.push('temporal dust');
                }
            },
            options: { 'leave': 'past.intro' }
        },
        alchemist_synthesis: {
            text: 'The alchemist offers to synthesize a Stabilizing Agent if you have the components.',
            options: {
                'say "aurum"': 'past.alchemist_password',
                'leave': 'past.alchemist_shop'
            }
        },
        alchemist_password: {
            text: 'The alchemist\'s eyes widen at the secret word. He leads you to a secret room.',
            onEnter: () => {
                window.state.journal.push('The alchemist recognized the order\'s password.');
            },
            options: {
                'enter secret room': 'past.secret_room'
            }
        },
        secret_room: {
            text: 'In the secret room, the alchemist hands you a Stabilizing Agent.',
            onEnter: () => {
                if (!window.state.inventory.includes('Stabilizing Agent')) {
                    window.state.inventory.push('Stabilizing Agent');
                }
            },
            options: { 'leave': 'past.intro' }
        },
        tavern: {
            text: 'A raucous tavern with music spilling out. Knights are gambling in the corner.',
            options: {
                'eavesdrop on knights': 'past.eavesdrop',
                'talk to stranger': 'past.stranger_start',
                'leave': 'past.intro'
            }
        },
        eavesdrop: {
            text: 'You hear a knight whisper: "...the alchemist\'s secret stash... just mention \'Aurum\' to him."',
            onEnter: () => {
                window.state.journal.push('The alchemist\'s secret password is "Aurum".');
            },
            options: { 'leave': 'past.tavern' }
        },
        stranger_start: {
            text: 'A mysterious stranger watches you. "I can see the threads of time clinging to you."',
            dialogue: {
                start: {
                    text: '"What do you seek in this forgotten age?"',
                    options: {
                        'i seek the sphere': 'sphere_talk',
                        'i want to help': 'help_talk'
                    }
                },
                sphere_talk: {
                    text: '"The Chronos Sphere... a dangerous toy. Why do you seek it?"',
                    options: {
                        'to save someone': 'save_talk',
                        'to escape': 'escape_talk'
                    }
                },
                save_talk: {
                    text: '"Then we are not so different. I, too, am trying to save my Elara."',
                    onChoose: () => {
                        window.state.journal.push('The stranger is Dr. Aris Thorne. He is trying to save his daughter, Elara.');
                    },
                    options: { 'continue': 'past.tavern' }
                },
                help_talk: { text: '"Help? From a traveler of time? We shall see."', options: { 'continue': 'past.tavern' } },
                escape_talk: { text: '"Selfish. The timeline suffers for your freedom."', options: { 'continue': 'past.tavern' } }
            }
        },
        monastery: {
            text: 'A secluded monastery on a hill. A heavy gate blocks the way.',
            puzzle: {
                answer: '161',
                successResponse: 'The Abbot\'s "Divine Proportion" opens the gate.',
                successState: 'past.monastery_intro',
                onSuccess: () => { window.state.inventory.push('monastery_open'); }
            }
        },
        monastery_intro: {
            text: 'Inside the monastery library. A locked chest sits on a table. Inscribed on the lid is a riddle: "I have a spine, but no bones. I have pages, but no age. What am I?"',
            puzzle: {
                answer: 'a book',
                successResponse: 'The chest clicks open.',
                successState: 'past.core_acquired'
            }
        },
        core_acquired: {
            text: 'You found the Temporal Core (Past).',
            onEnter: () => {
                if (!window.state.inventory.includes('Temporal Core (Past)')) {
                    window.state.inventory.push('Temporal Core (Past)');
                }
            },
            options: { 'leave': 'past.intro' }
        }
    },
    future: {
        intro: {
            text: 'The city is a symphony of chrome and neon. Towering skyscrapers pierce the clouds.',
            options: {
                'market': 'future.market',
                'approach tower': 'future.ai_tower',
                'visit tech lab': 'future.tech_lab',
                'return to sphere': 'core.sphere'
            }
        },
        tech_lab: {
            text: 'A high-tech lab. You can craft a Temporal Stabilizer here.',
            options: {
                'craft stabilizer': () => {
                    const hasComponents = window.state.inventory.includes('Stabilizing Agent') &&
                                          window.state.inventory.includes('Prehistoric Sap');
                    if (hasComponents) {
                        window.state.inventory = window.state.inventory.filter(i => i !== 'Stabilizing Agent' && i !== 'Prehistoric Sap');
                        window.state.inventory.push('Temporal Stabilizer');
                        return 'future.craft_success';
                    }
                    return 'future.craft_fail';
                },
                'leave': 'future.intro'
            }
        },
        craft_success: {
            text: 'Temporal Stabilizer crafted successfully!',
            options: { 'leave': 'future.intro' }
        },
        craft_fail: {
            text: 'You lack the necessary components (Stabilizing Agent and Prehistoric Sap).',
            options: { 'leave': 'future.intro' }
        },
        ai_tower: {
            text: 'The AI tower looms ahead. A security terminal blocks the way.',
            options: {
                'hack node 1': 'future.hacking_1',
                'leave': 'future.intro'
            }
        },
        hacking_1: {
            text: 'Security Node 1: "The first single-digit composite number."',
            puzzle: {
                answer: '4',
                successResponse: 'Node 1 bypassed.',
                successState: 'future.hacking_2'
            }
        },
        hacking_2: {
            text: 'Security Node 2: "The 10th Fibonacci number (starting 0, 1, 1...)"',
            puzzle: {
                answer: '34',
                successResponse: 'Node 2 bypassed. Accessing core...',
                successState: 'future.core_acquired'
            }
        },
        core_acquired: {
            text: 'You retrieved the Temporal Core (Future) from the AI core.',
            onEnter: () => {
                if (!window.state.inventory.includes('Temporal Core (Future)')) {
                    window.state.inventory.push('Temporal Core (Future)');
                }
            },
            options: { 'leave': 'future.intro' }
        },
        market: {
            text: 'A bustling cyber-market.',
            options: {
                'buy key': 'future.buy_key',
                'leave': 'future.intro'
            }
        },
        buy_key: {
            text: 'You acquire the Temporal Key.',
            onEnter: () => {
                if (!window.state.inventory.includes('Temporal Key')) {
                    window.state.inventory.push('Temporal Key');
                }
            },
            options: { 'leave': 'future.intro' }
        }
    },
    rifts: {
        rift_1: {
            text: 'The rifts are merging. Prehistoric jungles overlap with neon cities. You see Dr. Thorne ahead.',
            options: {
                'confront thorne': 'rifts.confrontation'
            }
        },
        confrontation: {
            text: () => {
                const hasLocket = window.state.inventory.includes("Elara's Locket");
                const hasStabilizer = window.state.inventory.includes('Temporal Stabilizer');
                if (hasLocket && hasStabilizer) {
                    return 'Thorne stops. He sees the locket and the stabilizer. "You... you can save her without destroying everything?" He drops his weapon. "Please. Help me."';
                }
                return 'Thorne is desperate. "I won\'t let you stop me! I have to save her!" He activates the Sphere, but the energy is too much.';
            },
            options: {
                'redeem thorne': () => {
                    const hasLocket = window.state.inventory.includes("Elara's Locket");
                    const hasStabilizer = window.state.inventory.includes('Temporal Stabilizer');
                    if (hasLocket && hasStabilizer) return 'core.master_of_time_ending';
                    return 'core.paradox_ending';
                },
                'escape': 'core.end'
            }
        }
    }
};