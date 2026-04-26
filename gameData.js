const gameData = {
    core: {
        start: {
            text: 'You awaken in a white, circular chamber. In the center, a crystalline sphere pulses with an rhythmic indigo light. A cold, synthetic voice fills the room: "The Chronos Sphere is stabilized. You are the First Traveler. Navigate the eras. Collect the Temporal Cores. Do not let the Paradox consume you."',
            options: {
                'inspect pedestal': 'core.initialization',
                'touch sphere': 'core.sphere'
            }
        },
        initialization: {
            text: 'The pedestal has a keypad. A small inscription reads: "The first four digits of the circle\'s constant."',
            onEnter: () => {
                if (!journal.includes('Calibration required: 3.141...')) journal.push('Calibration required: 3.141...');
            },
            options: {
                '3141': 'core.calibrated',
                'back': 'core.start'
            }
        },
        calibrated: {
            text: 'The sphere glows brighter. "Calibration successful. Temporal jumps are now possible."',
            options: {
                'touch sphere': 'core.sphere'
            }
        },
        sphere: {
            text: 'The vortex of time awaits. Choose your destination:',
            options: {
                'prehistoric era': 'dino.intro',
                'medieval era': 'past.intro',
                'neon future': 'future.intro'
            }
        },
        vortex: {
            text: 'You are suspended in a swirling tunnel of colors and sounds. The temporal pressure is mounting. You must SYNC with your destination to arrive safely.',
            options: {
                'sync': () => {
                   // Logic handled in script.js global command
                   window.state.syncLevel += 20;
                   if (window.state.syncLevel >= 100) {
                       window.state.lastResponse = "Temporal synchronization complete. Arriving at destination...";
                       return window.state.pendingDestination;
                   } else {
                       window.state.lastResponse = `Synchronizing... ${window.state.syncLevel}%`;
                       return 'core.vortex';
                   }
                }
            }
        },
        paradox_ending: {
            text: 'The timeline shatters. You become a ghost in a reality that never existed.',
            options: { 'restart': 'core.start' }
        },
        true_ending: {
            text: 'The Chronos Sphere settles into a steady, warm glow. You have returned time to its natural flow. You are the Master of Time.',
            options: { 'restart': 'core.start' }
        }
    },
    dino: {
        intro: {
            text: 'Humidity clings to your skin. Towering ferns and colossal dragonflies fill the air. A distant, earth-shaking thud suggests a massive predator is nearby. To the north lies a murky swamp; to the east, a field of tall grass.',
            options: {
                'swamp': 'dino.swamp',
                'enter tall grass': 'dino.tall_grass',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is taller than you, razor-sharp and dense. Every step counts. You feel watched.',
            options: {
                'move forward': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            }
        },
        tall_grass_move: {
            text: 'You push deeper. The rustling behind you gets louder.',
            options: {
                'move forward': 'dino.tall_grass_move',
                'search ground': 'dino.tall_grass_loot',
                'leave': 'dino.intro'
            }
        },
        tall_grass_loot: {
            text: 'You find a tarnished silver locket buried in the dirt. It looks centuries ahead of this time.',
            onEnter: () => {
                if (!inventory.includes('locket')) inventory.push('locket');
                if (!journal.includes("Found a locket in the prehistoric era. Why is it here?")) journal.push("Found a locket in the prehistoric era. Why is it here?");
            },
            options: { 'leave': 'dino.intro' }
        },
        tall_grass_fail: {
            text: 'A pack of raptors emerges from the grass. You weren\'t quiet enough.',
            options: { 'restart': 'core.start' }
        },
        swamp: {
            text: 'Bubbles rise from the dark water. A skeletal ribcage of some titan forms a bridge to a small island where a glowing core rests.',
            options: {
                'swing across': 'dino.swamp_success',
                'leave': 'dino.intro'
            }
        },
        swamp_success: {
            text: 'You grab a vine and swing across. You claim the Temporal Core (Dino).',
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Dino)')) inventory.push('Temporal Core (Dino)');
            },
            options: { 'leave': 'dino.intro' }
        }
    },
    past: {
        intro: {
            text: 'The smell of roasting meat and woodsmoke. A medieval town square bustling with merchants. A stone monastery looms on a nearby hill. A sign for an "Alchemist" hangs over a shop of bubbling vats.',
            options: {
                'visit alchemist': 'past.alchemist',
                'monastery': 'past.monastery_blocked',
                'return to sphere': 'core.sphere'
            }
        },
        alchemist: {
            text: 'The shop is filled with dusty jars. An old man looks up. "You have the look of a traveler. Seeking the secret of gold? Or something... older?"',
            options: {
                'ask about secrets': 'past.alchemist_quest',
                'say "AURUM"': () => {
                    if (journal.includes('Alchemist password: AURUM')) return 'past.alchemist_secret';
                    return 'past.alchemist_fail';
                },
                'leave': 'past.intro'
            }
        },
        alchemist_secret: {
            text: 'The alchemist\'s eyes widen. "A friend of the Order? I see. Take this. It is a Temporal Dust, capable of mending small tears in reality."',
            onEnter: () => {
                if (!inventory.includes('temporal dust')) inventory.push('temporal dust');
            },
            options: { 'leave': 'past.intro' }
        },
        alchemist_fail: {
            text: '"I don\'t know what you\'re talking about, traveler."',
            options: { 'leave': 'past.intro' }
        },
        alchemist_quest: {
            text: '"There are whispers in the tavern. Eavesdrop on the right people, and you might find the password to my restricted stock."',
            options: {
                'tavern': 'past.tavern',
                'leave': 'past.intro'
            }
        },
        tavern: {
            text: 'The tavern is rowdy. Two knights are arguing about a hidden code. "The monastery lock," one says, "it\'s always the first three digits of the Constant Thorne found."',
            options: {
                'eavesdrop': 'past.tavern_clue',
                'leave': 'past.intro'
            }
        },
        tavern_clue: {
            text: 'You hear them whisper: "161... that was it. The Golden Ratio." You also hear a drunk man mention "AURUM" is the alchemist\'s favorite word.',
            onEnter: () => {
                if (!journal.includes('Monastery code: 161')) journal.push('Monastery code: 161');
                if (!journal.includes('Alchemist password: AURUM')) journal.push('Alchemist password: AURUM');
            },
            options: { 'leave': 'past.intro' }
        },
        monastery_blocked: {
            text: 'A heavy iron gate blocks the monastery entrance. It requires a 3-digit code.',
            options: {
                '161': 'past.monastery',
                'back': 'past.intro'
            }
        },
        monastery: {
            text: 'The library is silent. A central pedestal holds the Temporal Core (Past). A hidden door is slightly ajar.',
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Past)')) inventory.push('Temporal Core (Past)');
            },
            options: {
                'inspect door': 'past.hidden_chamber',
                'leave': 'past.intro'
            }
        },
        hidden_chamber: {
            text: 'A small study. Sketches of a girl named Elara cover the desk. A journal entry: "I will save her, even if I have to break time itself. - Dr. Aris Thorne"',
            onEnter: () => {
                if (!journal.includes("The Antagonist is Dr. Thorne. He wants to save his daughter, Elara.")) journal.push("The Antagonist is Dr. Thorne. He wants to save his daughter, Elara.");
            },
            options: { 'leave': 'past.monastery' }
        }
    },
    future: {
        intro: {
            text: 'Blinding neon lights and humming drones. A sprawling megacity. The AI Tower dominates the skyline. A cyber-market pulses with illegal data trade.',
            options: {
                'cyber-market': 'future.market',
                'ai tower': 'future.tower',
                'return to sphere': 'core.sphere'
            }
        },
        market: {
            text: 'A dealer in a chrome mask beckons. "Data is the only currency here. What do you have?"',
            options: {
                'ask for info': 'future.market_info',
                'leave': 'future.intro'
            }
        },
        market_info: {
            text: '"The AI Tower Core requires logic. Sequence is key. Square your roots, then find the Prime."',
            onEnter: () => {
                if (!journal.includes('AI Clue: Squares and Primes.')) journal.push('AI Clue: Squares and Primes.');
            },
            options: { 'leave': 'future.intro' }
        },
        tower: {
            text: 'The AI interface flashes: "Logic Sequence required. 2, 4, 9, 16, 25, ...?"',
            options: {
                '36': 'future.tower_2',
                'wrong': 'future.tower_fail'
            }
        },
        tower_2: {
            text: '"Sequence 2: 2, 3, 5, 7, 11, ...?"',
            options: {
                '13': 'future.tower_3',
                'wrong': 'future.tower_fail'
            }
        },
        tower_3: {
            text: '"Final Sequence: 1, 1, 2, 3, 5, 8, ...?"',
            options: {
                '13': 'future.tower_success',
                'wrong': 'future.tower_fail'
            }
        },
        tower_success: {
            text: 'The core room opens. You claim the Temporal Core (Future).',
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Future)')) inventory.push('Temporal Core (Future)');
            },
            options: {
                'confront thorn': 'core.confrontation',
                'leave': 'future.intro'
            }
        },
        tower_fail: {
            text: 'Alarms blare! Security drones swarm you.',
            onEnter: () => { suspicion += 30; },
            options: { 'back': 'future.intro' }
        },
        antagonist_encounter: {
            text: 'A squadron of enforcer drones surrounds you, led by a sleek hover-pod. A holographic projection of Dr. Thorne appears. "I warned you not to interfere, Traveler. The city\'s security is now my own. You will be detained until the stabilization is complete."',
            options: {
                'try to escape': 'core.bad_ending',
                'surrender': 'core.bad_ending'
            }
        }
    }
};

// Final Confrontation logic added to core or future
gameData.core.confrontation = {
    text: 'Dr. Aris Thorne stands before the Chronos Sphere. "You don\'t understand," he pleads. "I can fix it all. I can save Elara." He reaches for the sphere. You have all three cores orbiting you, humming with immense power.',
    options: {
        'activate cores': 'core.sphere_activation',
        'leave': 'future.intro'
    }
};

gameData.core.sphere_activation = {
    text: 'The cores dock into the pedestal. Dr. Thorne lunges forward. "No! I need that power!" He is desperate, his eyes filled with years of grief.',
    options: {
        'stop him': 'core.bad_ending',
        'reason with him': () => {
            const knowsDaughter = journal.some(j => j.includes('Elara'));
            const hasLocket = inventory.includes('locket');
            if (knowsDaughter && hasLocket) return 'core.redemption_ending';
            return 'core.bad_ending';
        }
    }
};

gameData.core.redemption_ending = {
    text: 'You show him the locket. He stops, tears in his eyes. "This... this was hers." He realizes the damage he is causing. Together, you use the cores to stabilize the timeline safely. Dr. Thorne finds peace, and you become the guardian of time.',
    options: { 'restart': 'core.start' }
};

gameData.core.bad_ending = {
    text: 'You fight for control of the sphere. The energy is too much. The resulting blast sends Dr. Thorne into the void, and you are left alone in a broken world.',
    options: { 'restart': 'core.start' }
};
