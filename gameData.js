const gameData = {
    core: {
        start: {
            text: 'You find yourself in a sterile, white room. A single pedestal stands in the center, upon which rests a pulsating, crystalline sphere. A voice echoes: "The Chronos Sphere is your key and your prison. To escape, you must navigate the currents of time." A faint whisper adds: "Inspect the pedestal... the truth is hidden in the numbers."',
            options: {
                'touch sphere': 'core.sphere',
                'look around': 'core.room',
                'inspect pedestal': 'core.initialization'
            }
        },
        room: {
            text: 'The room is bare, with no discernible doors or windows. The walls hum with a faint energy. The only object of interest is the Chronos Sphere and the pedestal it sits upon.',
            options: {
                'touch sphere': 'core.sphere',
                'inspect pedestal': 'core.initialization'
            }
        },
        initialization: {
            text: 'The pedestal contains a numerical input panel. A small inscription reads: "The beginning of the circle (π), first four digits."',
            puzzle: {
                answer: '3141',
                successResponse: 'Calibration successful. The Sphere stabilizes.',
                nextState: 'core.sphere'
            }
        },
        sphere: {
            text: 'The Chronos Sphere is active. You can sense three distinct temporal destination nodes. Where will you jump? (dino/past/future)',
            options: {
                'dino': 'dino.intro',
                'past': 'past.intro',
                'future': 'future.intro'
            }
        },
        vortex: {
            text: 'You are caught in the Temporal Vortex! The transition between eras is unstable. You must "SYNC" your signature to the destination frequency or risk being torn apart by paradox.',
            options: {
                'sync': 'core.vortex'
            }
        },
        final_choice: {
            text: 'You stand before the Sphere, the three Cores orbiting it. Dr. Aris Thorne stands across from you. He looks weary, holding a device similar to yours. "I just want to see Elara again," he whispers. "I can fix the accident. I can save my daughter. Please, don\'t stop me."',
            options: {
                'reason with him': () => {
                    const hasLocket = window.state.inventory.includes("Elara's Locket");
                    const knowsMotive = window.state.journal.some(j => j.toLowerCase().includes('daughter'));
                    if (hasLocket && knowsMotive) return 'core.redemption_ending';
                    return 'core.reason_fail';
                },
                'activate cores': 'core.true_ending',
                'help him': 'core.sacrifice_ending'
            }
        },
        redemption_ending: {
            text: 'You show him the silver locket. "Elara... you found it?" Tears stream down his face. You explain that meddling with the past will only create more pain, but with the cores, you can stabilize the timeline so he can be with her in the present. He relents. Together, you activate the Sphere. The timeline heals. Thorne is reunited with Elara, and you are hailed as the Guardian of Time.',
            options: { 'play again': 'core.start' }
        },
        true_ending: {
            text: 'You ignore his pleas and activate the cores. The Sphere flares, stabilizing the timeline. Thorne is pulled into a temporal rift, lost forever. You escape back to your own time, but the cost of your victory weighs heavy on your soul.',
            options: { 'play again': 'core.start' }
        },
        sacrifice_ending: {
            text: 'You hand the cores to Thorne. He smiles and rewrites the past. Elara is saved, but you are erased from existence, a ghost in a timeline that never knew you.',
            options: { 'play again': 'core.start' }
        },
        reason_fail: {
            text: 'You try to talk to him, but you lack the proof or understanding to reach him. "You don\'t understand!" he screams, activating his device. The lab explodes in a flash of paradox.',
            options: { 'start over': 'core.start' }
        },
        paradox_ending: {
            text: 'The timeline shatters. You are lost in the void between moments, a casualty of your own meddling.',
            options: { 'start over': 'core.start' }
        },
        antagonist_wins_ending: {
            text: 'Dr. Thorne has succeeded. He has rewritten reality, and you are but a footnote in his new history.',
            options: { 'start over': 'core.start' }
        }
    },
    dino: {
        intro: {
            text: 'A humid, prehistoric jungle. The air is thick with the smell of wet earth and ancient plants. You hear a guttural roar in the distance. To your left is a field of tall grass; to your right, a murky swamp. Ahead, ancient ruins crumble under the weight of vines.',
            options: {
                'enter tall grass': 'dino.tall_grass',
                'swamp': 'dino.swamp',
                'ancient ruins': 'dino.ancient_ruins',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is twice your height. Every movement feels loud. You must be stealthy.',
            options: {
                'move forward': 'dino.tall_grass_move',
                'listen': 'dino.tall_grass',
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (window.state.prevState !== 'dino.tall_grass_move' && window.state.prevState !== 'dino.predator_nearby') {
                    window.state.noiseLevel = 0;
                }
            }
        },
        tall_grass_move: {
            text: 'You creep forward. A snap of a twig sounds like a gunshot.',
            options: {
                'move forward': 'dino.tall_grass_move',
                'search ground': 'dino.find_locket',
                'leave': 'dino.intro'
            },
            onEnter: () => {
                window.state.noiseLevel++;
                if (window.state.noiseLevel > 3) navigateToState('dino.tall_grass_fail');
            }
        },
        find_locket: {
            text: 'You find a tarnished silver locket. It contains a picture of a girl and the name "Elara".',
            options: { 'take locket': 'dino.locket_get', 'leave': 'dino.intro' }
        },
        locket_get: {
            text: 'You take the locket. It feels strangely heavy with history.',
            onEnter: () => {
                window.state.inventory.push("Elara's Locket");
                window.state.journal.push("Found a locket belonging to Elara in the Dino era.");
            },
            options: { 'leave': 'dino.intro' }
        },
        tall_grass_fail: {
            text: 'A Utahraptor bursts from the grass. You were too noisy.',
            options: { 'start over': 'core.start' }
        },
        swamp: {
            text: 'The swamp is treacherous. A massive skeleton of a Spinosaurus lies in the water. A glowing crystal is lodged in its skull.',
            options: {
                'swing across': 'dino.swamp_success',
                'swim': 'dino.swamp_fail',
                'leave': 'dino.intro'
            }
        },
        swamp_success: {
            text: 'You grab a vine and swing across. You pry the Temporal Core (Dino) from the skull!',
            onEnter: () => { window.state.inventory.push('Temporal Core (Dino)'); },
            options: { 'leave': 'dino.intro' }
        },
        swamp_fail: {
            text: 'The water ripples. A Deinosuchus drags you under.',
            options: { 'start over': 'core.start' }
        },
        ancient_ruins: {
            text: 'Ruins of a civilization that shouldn\'t exist yet. An altar asks: "I have cities but no houses. I have mountains but no trees. I have water but no fish. What am I?"',
            puzzle: {
                answer: 'map',
                successResponse: 'The altar slides open, revealing temporal dust.',
                nextState: 'dino.ruins_success'
            }
        },
        ruins_success: {
            text: 'You acquired Temporal Dust.',
            onEnter: () => { window.state.inventory.push('temporal dust'); },
            options: { 'leave': 'dino.intro' }
        }
    },
    past: {
        intro: {
            text: 'A bustling medieval marketplace. People are whispering about a "sorcerer" in the old monastery.',
            options: {
                'tavern': 'past.tavern',
                'alchemist': 'past.alchemist',
                'monastery': 'past.monastery_blocked',
                'return to sphere': 'core.sphere'
            }
        },
        tavern: {
            text: 'The tavern is full of rumors. A drunk knight mentions a secret code for the monastery: "The year of the Great Fire, 161."',
            onEnter: () => { window.state.journal.push('Monastery code: 161'); },
            options: { 'leave': 'past.intro' }
        },
        monastery_blocked: {
            text: 'The monastery gate is locked with a three-digit combination dial.',
            puzzle: {
                answer: '161',
                successResponse: 'The gate clicks open.',
                nextState: 'past.monastery'
            }
        },
        monastery: {
            text: 'Inside the monastery, it is quiet. A large library stands ahead.',
            options: {
                'library': 'past.library',
                'look for clues': 'past.hidden_chamber',
                'leave': 'past.intro'
            }
        },
        hidden_chamber: {
            text: 'Behind a tapestry, you find a small room. It looks like a modern scientist lived here. A journal entry mentions: "My daughter, Elara, is the only reason I do this."',
            onEnter: () => { window.state.journal.push("Dr. Thorne's daughter is Elara."); },
            options: { 'leave': 'past.monastery' }
        },
        library: {
            text: 'The library contains the Temporal Core (Past), but it is protected by a riddle: "The more of me there is, the less you see. What am I?"',
            puzzle: {
                answer: 'darkness',
                successResponse: 'The core is yours.',
                nextState: 'past.core_get'
            }
        },
        core_get: {
            text: 'You acquired the Temporal Core (Past).',
            onEnter: () => { window.state.inventory.push('Temporal Core (Past)'); },
            options: { 'leave': 'past.monastery' }
        },
        alchemist: {
            text: 'The alchemist offers a stabilizer if you know the secret password (Aurum).',
            puzzle: {
                answer: 'aurum',
                successResponse: 'He hands you a stabilizing agent.',
                nextState: 'past.alchemist_success'
            }
        },
        alchemist_success: {
            text: 'You acquired the Stabilizing Agent.',
            onEnter: () => { window.state.inventory.push('stabilizing agent'); },
            options: { 'leave': 'past.intro' }
        }
    },
    future: {
        intro: {
            text: 'A neon-drenched cyberpunk city. Drones patrol the skies. Suspicion is high here.',
            options: {
                'cyber market': 'future.market',
                'ai tower': 'future.ai_tower',
                'tech lab': 'future.lab',
                'return to sphere': 'core.sphere'
            }
        },
        market: {
            text: 'A merchant sells stealth decoys for temporal dust.',
            options: {
                'trade dust': () => {
                    if (window.state.inventory.includes('temporal dust')) {
                        window.state.inventory = window.state.inventory.filter(i => i !== 'temporal dust');
                        window.state.inventory.push('Stealth Decoy');
                        return 'future.market_success';
                    }
                    return 'future.market_fail';
                },
                'leave': 'future.intro'
            }
        },
        market_success: { text: 'You got a Stealth Decoy.', options: { 'leave': 'future.intro' } },
        market_fail: { text: 'You have no temporal dust.', options: { 'leave': 'future.intro' } },
        ai_tower: {
            text: 'The AI Tower requires a security override. Sequence: 4, 9, 16, 25, ...?',
            puzzle: {
                answer: '36',
                successResponse: 'Node 1 bypassed. Next sequence: 2, 3, 5, 7, 11, ...?',
                nextState: 'future.ai_node_2'
            }
        },
        ai_node_2: {
            text: 'The final lock: "I am a prime number after 11."',
            puzzle: {
                answer: '13',
                successResponse: 'Access granted.',
                nextState: 'future.ai_core'
            }
        },
        ai_core: {
            text: 'You have reached the core. The Temporal Core (Future) is here!',
            onEnter: () => { window.state.inventory.push('Temporal Core (Future)'); },
            options: { 'leave': 'future.intro' }
        },
        lab: {
            text: 'The lab contains data logs about Dr. Thorne. One log is encrypted with his daughter\'s name.',
            puzzle: {
                answer: 'elara',
                successResponse: 'Log decrypted: "Project Chronos was meant to be a gift for her. Now it is my obsession."',
                nextState: 'future.lab_log'
            }
        },
        lab_log: {
            text: 'You have learned the truth of Thorne\'s obsession.',
            onEnter: () => { window.state.journal.push("Thorne is obsessed with saving Elara."); },
            options: { 'leave': 'future.intro' }
        },
        antagonist_encounter: {
            text: 'Security drones surround you. You are captured by Dr. Thorne.',
            options: { 'start over': 'core.start' }
        }
    }
};
