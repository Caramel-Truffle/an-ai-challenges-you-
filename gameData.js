const gameData = {
    core: {
        start: {
            text: 'The silence is absolute. You wake in a void of pure white. In the center, a pedestal holds a sphere of shifting light. A voice, ancient and weary, resonates in your mind: "The Chronos Sphere is active, but uncalibrated. To navigate the tides of time, you must first synchronize with its frequency." A small holographic interface flickers to life, showing a geometric circle symbol.',
            options: {
                'calibrate sphere': 'core.calibrate',
                'look around': 'core.room'
            }
        },
        room: {
            text: 'The white space seems to stretch infinitely. There are no walls, only the hum of latent energy. The sphere is the only anchor in this void. Beside it, you notice a faint inscription on the pedestal: "The constant of the circle is the key to the beginning."',
            options: {
                'return to sphere': 'core.start'
            }
        },
        calibrate: {
            text: 'The holographic interface waits for a 4-digit synchronization code. (Hint: The constant of the circle).',
            puzzle: {
                correct: '3141',
                success: {
                    response: 'The sphere flares with a brilliant, golden light. The calibration is successful.',
                    nextState: 'core.sphere'
                },
                fail: {
                    response: 'The interface flashes red. "Synchronization failed. Incorrect frequency."',
                    nextState: 'core.start'
                }
            }
        },
        sphere: {
            text: () => {
                const hasDino = inventory.includes('Temporal Core (Dino)');
                const hasPast = inventory.includes('Temporal Core (Past)');
                const hasFuture = inventory.includes('Temporal Core (Future)');
                let msg = 'The Chronos Sphere is fully operational. You can feel the distinct pull of three different eras. Which era will you focus on?';
                if (hasDino && hasPast && hasFuture) {
                    msg += '<br><br><b>All Temporal Cores detected. The path to the final encounter is open.</b>';
                }
                return msg;
            },
            options: {
                'The Prehistoric Era (Dino)': 'dino.intro',
                'The Medieval Era (Past)': 'past.intro',
                'The Cyberpunk Era (Future)': 'future.intro',
                'Activate Final Convergence': () => {
                    const hasDino = inventory.includes('Temporal Core (Dino)');
                    const hasPast = inventory.includes('Temporal Core (Past)');
                    const hasFuture = inventory.includes('Temporal Core (Future)');
                    return (hasDino && hasPast && hasFuture) ? 'core.convergence' : 'core.insufficient_cores';
                }
            },
            onEnter: () => {
                if (!journal.includes('Calibrated the Chronos Sphere.')) {
                    journal.push('Calibrated the Chronos Sphere.');
                }
            }
        },
        insufficient_cores: {
            text: 'The sphere hums but refuses to transition. You need all three Temporal Cores to initiate the final convergence.',
            options: {
                'back': 'core.sphere'
            }
        },
        convergence: {
            text: 'The three cores begin to orbit the sphere, faster and faster. The white void bleeds into a chaotic montage of all eras. You see Dr. Thorne waiting in the eye of the storm.',
            options: {
                'enter the eye': 'core.final_encounter'
            }
        },
        final_encounter: {
            text: 'Dr. Thorne stands before a massive temporal rift. He holds a device pulsing with the same energy as the cores. "I don\'t want to fight you," he says, his voice breaking. "I just want my daughter back. I have the power to fix the accident. Why do you stand in my way?"',
            options: {
                'reason with him': 'core.reasoning',
                'fight him': 'core.combat_start',
                'give him the cores': 'core.sacrifice_ending',
                'show elara\'s locket': () => {
                    const hasLocket = inventory.includes("Elara's Locket");
                    const hasAgent = inventory.includes('Stabilizing Agent');
                    const knowsName = journal.some(j => j.includes('Elara'));
                    if (hasLocket && hasAgent && knowsName) {
                        return 'core.redemption_path';
                    }
                    return 'core.locket_fail';
                }
            }
        },
        reasoning: {
            text: '"Reason? You speak of reason while the universe unravels! Every jump I make is for her! What would you do in my place?"',
            options: {
                'plead for the timeline': 'core.combat_start',
                'show compassion': 'core.final_choice'
            }
        },
        locket_fail: {
            text: 'You try to show him the locket, but he is too blinded by rage and grief to notice. "Enough talk!"',
            options: {
                'continue': 'core.combat_start'
            }
        },
        combat_start: {
            text: 'Thorne activates his device. Temporal echoes of himself appear, attacking from all sides. You must defend yourself!',
            options: {
                'counter-strike': 'core.combat_win',
                'evade': 'core.combat_win'
            },
            onEnter: () => {
                paradoxScore += 20;
            }
        },
        combat_win: {
            text: 'You manage to stabilize the energy around you, pushing Thorne back. He falls to his knees, his device sputtering. "No... please... I was so close..."',
            options: {
                'finish it': 'core.true_ending',
                'spare him': 'core.final_choice'
            }
        },
        final_choice: {
            text: 'Thorne looks at you, defeated but desperate. The rift is unstable. You have the Master Key (or the cores) and the power to end this.',
            options: {
                'stabilize and escape': 'core.true_ending',
                'help him save Elara': 'core.sacrifice_ending'
            }
        },
        redemption_path: {
            text: 'You hold out the silver locket. Thorne freezes, his eyes widening. "That... that was hers. Where did you find it?" You speak her name: "Elara." You explain that you have a Stabilizing Agent, a way to mend the rift without shattering time. Thorne\'s resolve crumbles. He begins to weep.',
            options: {
                'perform the ritual': 'core.master_of_time_ending'
            }
        },
        master_of_time_ending: {
            text: 'Using the Stabilizing Agent and the energy of the cores, you and Thorne work together to gently nudge the timeline. The accident is averted, not by brute force, but by precise temporal surgery. You watch as Elara is saved in a past that now is. Thorne turns to you, a look of profound gratitude on his face. "Thank you. You are truly the Master of Time." You fade from the scene, becoming a silent guardian of the newly stabilized tapestry of history.',
            options: {
                'play again': 'core.start'
            }
        },
        true_ending: {
            text: 'You use the cores to stabilize the rift and lock the Chronos Sphere. Thorne is defeated, and the timeline is safe, though his daughter remains lost. You step through the exit, returning to your own time as a hero, though the cost of victory weighs heavy on your soul.',
            options: {
                'play again': 'core.start'
            }
        },
        sacrifice_ending: {
            text: 'You give Thorne the cores. He joyfully rewrites history, saving Elara. But the paradox is too great. The world you knew vanishes, replaced by a strange, new reality. You remain in the void, a sacrifice for a father\'s love. You are the master of a world that no longer exists.',
            options: {
                'play again': 'core.start'
            }
        },
        vortex: {
            text: () => `You are caught in the temporal vortex, a chaotic stream of light and sound. You must synchronize with your destination: ${window.state.destination ? window.state.destination.split('.')[0] : 'unknown'}. Type "sync" to stabilize.`,
            options: {
                'sync': 'core.vortex_sync'
            },
            onEnter: () => {
                window.state.syncLevel = 0;
            }
        },
        vortex_sync: {
            text: () => `Synchronization in progress: ${window.state.syncLevel}%. The currents are strong. Continue to "sync".`,
            options: {
                'sync': 'core.vortex_sync'
            }
        },
        vortex_final: {
            text: 'The vortex stabilizes. A rift opens before you, leading to your destination.',
            options: {
                'step through': () => window.state.destination
            }
        },
        reset: {
            text: 'Re-initializing temporal link...',
            onEnter: () => {
                location.reload();
            }
        },
        paradox_ending: {
            text: 'The fabric of reality shatters. Your actions have created a paradox too great for the universe to sustain. You are lost in the crystalline fragments of a broken timeline.',
            options: {
                'restart': 'core.start'
            }
        },
        antagonist_wins_ending: {
            text: 'Captured! Dr. Thorne faces you, his eyes filled with a terrifying resolve. "I tried to warn you," he whispers as he activates a device that locks you into a timeless loop. You watch, helpless, as he rewrites history to his whim.',
            options: {
                'restart': 'core.start'
            }
        }
    },
    dino: {
        intro: {
            text: 'The air is heavy and humid, smelling of damp earth and ancient flora. You stand on a ridge overlooking a vast, primeval jungle. Colossal ferns tower over you, and in the distance, a volcano bleeds smoke into a bruised purple sky. A guttural roar shakes the ground beneath your feet.',
            options: {
                'explore the swamp': 'dino.swamp',
                'enter tall grass': 'dino.tall_grass',
                'climb the ridge': 'dino.ridge',
                'return to hub': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'You enter a field of towering, prehistoric grass. It\'s thick and restricts your vision. You can hear rustling all around you. You need to be careful. Every step could be your last.',
            options: {
                'move forward': 'dino.tall_grass_move',
                'move left': 'dino.predator_nearby',
                'move right': 'dino.tall_grass_move',
                'leave grass': 'dino.intro'
            }
        },
        predator_nearby: {
            text: 'The rustling is much louder now. A low growl vibrates through the ground. You are very close to a predator. Which way now?',
            options: {
                'retreat': 'dino.tall_grass',
                'move forward': 'dino.tall_grass_fail',
                'move right': 'dino.tall_grass_move'
            }
        },
        tall_grass_move: {
            text: 'You move carefully through the grass. The rustling continues. You see a glint of silver in a small clearing ahead.',
            options: {
                'investigate glint': 'dino.find_locket',
                'keep moving': 'dino.tall_grass',
                'leave grass': 'dino.intro'
            }
        },
        find_locket: {
            text: 'You find a small, tarnished silver locket half-buried in the soil. It seems entirely out of place here. You open it and see a holographic photo of a young girl. The name "Elara" is engraved on the back.',
            options: {
                'take locket': 'dino.locket_acquired',
                'leave it': 'dino.intro'
            }
        },
        locket_acquired: {
            text: 'You take the locket. It feels strangely warm. You tuck it away safely.',
            options: {
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!inventory.includes("Elara's Locket")) {
                    inventory.push("Elara's Locket");
                    journal.push('Found a silver locket with the name "Elara" in the prehistoric era.');
                }
            }
        },
        tall_grass_fail: {
            text: 'A Utahraptor leaps from the grass! You have no time to react.',
            options: {
                'start over': 'core.start'
            }
        },
        swamp: {
            text: 'The swamp is a murky maze of glowing fungi and bubbling tar. A massive, half-submerged skeleton of a creature rests in the center. In its eye socket, a faint, pulsating light can be seen.',
            options: {
                'collect sap': 'dino.sap_acquired',
                'retrieve core': 'dino.core_acquired',
                'leave': 'dino.intro'
            }
        },
        sap_acquired: {
            text: 'You collect a vial of thick, glowing prehistoric sap from a weeping tree. It seems to have unique stabilizing properties.',
            options: {
                'retrieve core': 'dino.core_acquired',
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!inventory.includes('Prehistoric Sap')) {
                    inventory.push('Prehistoric Sap');
                }
            }
        },
        core_acquired: {
            text: 'You pry a pulsating gem from the skeleton\'s eye. This must be a Temporal Core (Dino).',
            options: {
                'collect sap': 'dino.sap_acquired',
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Dino)')) {
                    inventory.push('Temporal Core (Dino)');
                }
            }
        },
        ridge: {
            text: 'From the ridge, you see a crashed alien ship in the distance. Its hull is cracked, and strange energy leaks into the atmosphere.',
            options: {
                'investigate ship': 'dino.ship_intro',
                'leave': 'dino.intro'
            }
        },
        ship_intro: {
            text: 'The ship\'s interior is filled with flickering consoles. A central terminal requires a specific sequence of alien symbols to unlock a compartment.',
            options: {
                'input sequence': 'dino.ship_puzzle',
                'leave': 'dino.ridge'
            }
        },
        ship_puzzle: {
            text: 'The terminal shows three symbols: A star, a circle, and a triangle. Input the sequence.',
            puzzle: {
                correct: 'circle star triangle',
                success: {
                    response: 'A compartment opens, revealing an Ancient CPU.',
                    nextState: 'dino.cpu_acquired'
                },
                fail: {
                    response: 'The terminal sparks. "Unauthorized access."',
                    nextState: 'dino.ship_intro'
                }
            }
        },
        cpu_acquired: {
            text: 'You have acquired the Ancient CPU. It hums with a power far beyond its age.',
            options: {
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!inventory.includes('Ancient CPU')) {
                    inventory.push('Ancient CPU');
                }
            }
        }
    },
    past: {
        intro: {
            text: 'The sound of a blacksmith\'s hammer and the smell of roasting meat greet you. You are in a bustling medieval village. Cobblestones click underfoot as merchants hawk their wares. A grand stone monastery sits on a hill overlooking the market.',
            options: {
                'visit monastery': 'past.monastery_intro',
                'go to marketplace': 'past.market',
                'enter the tavern': 'past.tavern',
                'return to hub': 'core.sphere'
            }
        },
        monastery_intro: {
            text: 'The monastery is a place of quiet reflection. An elderly monk guards the entrance to a sealed vault. "Only those who understand the Divine Proportion may enter," he says.',
            options: {
                'try the lock': 'past.monastery_lock',
                'leave': 'past.intro'
            }
        },
        monastery_lock: {
            text: 'The lock is a 3-digit combination. (Hint: The first three digits of the Golden Ratio).',
            puzzle: {
                correct: '161',
                success: {
                    response: 'The vault door creaks open.',
                    nextState: 'past.vault_room'
                },
                fail: {
                    response: 'The lock remains stubborn.',
                    nextState: 'past.monastery_intro'
                }
            }
        },
        vault_room: {
            text: 'Inside the vault, you find a collection of ancient scrolls and a pulsating gem: the Temporal Core (Past).',
            options: {
                'take core': 'past.core_acquired',
                'read scrolls': 'past.scrolls',
                'leave': 'past.intro'
            }
        },
        core_acquired: {
            text: 'You take the Temporal Core (Past). Your inventory feels heavier.',
            options: {
                'read scrolls': 'past.scrolls',
                'leave': 'past.intro'
            },
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Past)')) {
                    inventory.push('Temporal Core (Past)');
                }
            }
        },
        scrolls: {
            text: 'The scrolls mention a scientist from the future who came here seeking peace. His name was Aris Thorne. He spoke often of his daughter, Elara.',
            options: {
                'take core': 'past.core_acquired',
                'leave': 'past.intro'
            },
            onEnter: () => {
                if (!journal.includes('Dr. Aris Thorne visited this monastery. He had a daughter named Elara.')) {
                    journal.push('Dr. Aris Thorne visited this monastery. He had a daughter named Elara.');
                }
            }
        },
        market: {
            text: 'The market is full of life. An alchemist is selling strange potions.',
            options: {
                'talk to alchemist': 'past.alchemist_shop',
                'leave': 'past.intro'
            }
        },
        alchemist_shop: {
            text: 'The alchemist, a wizened old man, eyes you curiously. "You have the look of a traveler. If you seek the hidden truths, you must know the password."',
            options: {
                'say "Aurum"': 'past.secret_room',
                'leave marketplace': 'past.market'
            }
        },
        secret_room: {
            text: 'The alchemist nods and leads you to a back room. "I have something you need." He hands you a vial of Stabilizing Agent.',
            options: {
                'take it': 'past.agent_success',
                'leave': 'past.intro'
            }
        },
        agent_success: {
            text: 'You have acquired the Stabilizing Agent. "Use it to mend what is broken," the alchemist whispers.',
            options: {
                'leave': 'past.intro'
            },
            onEnter: () => {
                if (!inventory.includes('Stabilizing Agent')) {
                    inventory.push('Stabilizing Agent');
                }
            }
        },
        tavern: {
            text: 'The tavern is rowdy. In a dark corner, a group of knights is whispering about a "hooded stranger" who recently bought a piece of "star-metal" from the blacksmith.',
            options: {
                'eavesdrop': 'past.eavesdrop',
                'leave': 'past.intro'
            }
        },
        eavesdrop: {
            text: 'You overhear that the stranger mentioned the alchemist\'s secret password is the Latin word for gold.',
            options: {
                'leave': 'past.intro'
            },
            onEnter: () => {
                if (!journal.includes('The alchemist\'s password is "Aurum".')) {
                    journal.push('The alchemist\'s password is "Aurum".');
                }
            }
        }
    },
    future: {
        intro: {
            text: 'Blinding neon signs and the hum of anti-grav vehicles define this vertical city. Rain falls in a constant, oily drizzle. Security drones swarm overhead like angry hornets. In the center of the district, a monolithic AI tower pierces the smog-filled sky.',
            options: {
                'approach AI tower': 'future.ai_tower',
                'visit cyber-market': 'future.cyber_market',
                'enter tech lab': 'future.tech_lab',
                'return to hub': 'core.sphere'
            }
        },
        ai_tower: {
            text: 'The AI Tower is guarded by a complex holographic firewall. "State your authorization," a synthetic voice demands.',
            options: {
                'hack node 1': 'future.hack_node_1',
                'leave': 'future.intro'
            }
        },
        hack_node_1: {
            text: 'Security Node 1: "The number of planets in the solar system." (Pre-2006 definition).',
            puzzle: {
                correct: '9',
                success: {
                    response: 'Node 1 bypassed.',
                    nextState: 'future.hack_node_2'
                },
                fail: {
                    response: 'Alarm sounded! Suspicion increases.',
                    onChoose: () => { window.state.suspicion += 20; },
                    nextState: 'future.ai_tower'
                }
            }
        },
        hack_node_2: {
            text: 'Security Node 2: "The square of the number 7, plus the number of years in a decade, minus 4."',
            puzzle: {
                correct: '55',
                success: {
                    response: 'Node 2 bypassed. Access granted to Core.',
                    nextState: 'future.core_room'
                },
                fail: {
                    response: 'Lockdown initiated! Suspicion increases.',
                    onChoose: () => { window.state.suspicion += 30; },
                    nextState: 'future.ai_tower'
                }
            }
        },
        core_room: {
            text: 'The AI Core is a pulsing brain of light. Inside, the Temporal Core (Future) is suspended in a containment field.',
            options: {
                'take core': 'future.core_acquired',
                'download logs': 'future.logs',
                'leave': 'future.intro'
            }
        },
        core_acquired: {
            text: 'You have acquired the Temporal Core (Future). The tower vibrates as alarms blare.',
            options: {
                'leave city': 'core.sphere'
            },
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Future)')) {
                    inventory.push('Temporal Core (Future)');
                }
            }
        },
        logs: {
            text: 'The logs reveal that Dr. Thorne was the lead scientist of the Chronos Project. He lost his daughter, Elara, in a temporal accident. He has been jumping through time ever since, trying to find a way to save her.',
            options: {
                'take core': 'future.core_acquired',
                'leave city': 'core.sphere'
            },
            onEnter: () => {
                if (!journal.includes('Dr. Thorne is trying to save Elara. He is the antagonist.')) {
                    journal.push('Dr. Thorne is trying to save Elara. He is the antagonist.');
                }
            }
        },
        cyber_market: {
            text: 'The market is a chaotic blend of organic and synthetic. You can find almost anything here, for a price.',
            options: {
                'buy stealth decoy': 'future.buy_decoy',
                'leave': 'future.intro'
            }
        },
        buy_decoy: {
            text: 'You buy a stealth decoy. It will reduce your suspicion when used.',
            options: {
                'leave': 'future.cyber_market'
            },
            onEnter: () => {
                if (!inventory.includes('Stealth Decoy')) {
                    inventory.push('Stealth Decoy');
                }
            }
        },
        tech_lab: {
            text: 'The tech lab is filled with advanced fabrication units. You see a terminal that can combine temporal components.',
            options: {
                'use terminal': 'future.fabricate',
                'leave': 'future.intro'
            }
        },
        fabricate: {
            text: 'The terminal requires an Ancient CPU and a Stabilizing Agent to create a Master Key.',
            onEnter: () => {
                if (inventory.includes('Ancient CPU') && inventory.includes('Stabilizing Agent')) {
                    inventory = inventory.filter(i => i !== 'Ancient CPU' && i !== 'Stabilizing Agent');
                    inventory.push('Master Key');
                    lastResponse = "Master Key fabricated successfully.";
                } else {
                    lastResponse = "Insufficient components.";
                }
            },
            options: {
                'leave': 'future.tech_lab'
            }
        },
        antagonist_encounter: {
            text: 'The hooded figure blocks your path. "You have what I need," he says, his voice a distorted rasp. "Give me the cores, and I will let you live in the world I create."',
            options: {
                'fight': 'core.antagonist_wins_ending',
                'surrender': 'core.antagonist_wins_ending'
            }
        }
    }
};
