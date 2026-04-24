const gameData = {
    core: {
        start: {
            text: 'You awaken in a sterile chamber. A pedestal holds a pulsating crystalline sphere. A voice resonates in your mind: "The Chronos Sphere is your key. Navigate the currents of time, but beware the traveler who twists the past." A faint whisper follows: "He lies..."',
            options: {
                'inspect pedestal': 'core.initialization',
                'look around': 'core.room'
            }
        },
        initialization: {
            text: 'The pedestal requires a calibration code. A small screen displays: "Pi (first 4 digits)".',
            puzzle: {
                answer: '3141',
                successResponse: 'Calibration successful. The Sphere is ready.',
                nextState: 'core.sphere'
            },
            options: {
                'back': 'core.start'
            }
        },
        room: {
            text: 'The walls hum with temporal energy. There are no doors, only the Sphere.',
            options: {
                'inspect pedestal': 'core.initialization'
            }
        },
        sphere: {
            text: 'The Sphere glows. You can now bridge to different eras. Where will you jump? (Requires 3 Temporal Cores to ACTIVATE CORES)',
            options: {
                'prehistoric': 'dino.intro',
                'medieval': 'past.intro',
                'future': 'future.intro'
            }
        },
        vortex: {
            text: 'You are suspended in a swirling tunnel of chronons. The transition is unstable! You must SYNC with the target era to arrive safely.',
            options: {
                'sync': 'sync' // Handled in script.js
            }
        },
        paradox_ending: {
            text: 'Reality shatters. Your actions have torn the tapestry of time beyond repair.',
            options: { 'START OVER': 'core.start' }
        },
        confrontation: {
            text: 'You stand before the Chronos Sphere. Dr. Aris Thorne blocks your path. "I cannot let you stabilize it! If the timeline is fixed, my daughter is lost forever!" He looks desperate, clutching a device of his own.',
            options: {
                'reason with him': () => {
                    const hasLocket = window.state.inventory.includes("Elara's Locket");
                    const knowsMotive = window.state.journal.some(j => j.includes('Elara') && j.includes('Thorne'));
                    return (hasLocket && knowsMotive) ? 'core.redemption_ending' : 'core.confrontation_fail';
                },
                'force stabilization': 'core.true_ending'
            }
        },
        redemption_ending: {
            text: 'You show Thorne the locket. He freezes. "This... her locket. Where did you find it?" You explain that you found it in the prehistoric jungle—a sign that Elara is still part of the timeline, even if she is lost. You offer to help him find her without shattering reality. Thorne weeps, then lowers his device. Together, you stabilize the Sphere and begin a new quest: to rescue Elara from the ripples of time.',
            options: { 'PLAY AGAIN': 'core.start' }
        },
        true_ending: {
            text: 'You force the stabilization. Thorne is thrown back by the energy surge as the timeline locks into place. Reality is safe, but the look of despair on Thorne\'s face haunts you. You have escaped, but at what cost?',
            options: { 'PLAY AGAIN': 'core.start' }
        },
        confrontation_fail: {
            text: '"I don\'t believe you!" Thorne screams. He activates his device, causing a massive temporal surge that consumes you both.',
            options: { 'START OVER': 'core.start' }
        }
    },
    dino: {
        intro: {
            text: 'Humidity clings to your skin. Towering ferns and the roar of distant titans greet you. A narrow path leads into the depths, while a swamp beckons to the east. To the west, a field of towering grass rustles ominously.',
            options: {
                'jungle path': 'dino.jungle_path',
                'swamp': 'dino.swamp',
                'enter tall grass': 'dino.tall_grass',
                'medieval': 'past.intro',
                'future': 'future.intro',
                'return to core': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is twice your height. Vision is near zero. Every step creates Noise. You can "LISTEN" for threats.',
            options: {
                'move forward': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!window.state.journal.includes('Stealth is key in the tall grass. LISTEN for threats.')) {
                    window.state.journal.push('Stealth is key in the tall grass. LISTEN for threats.');
                }
            }
        },
        tall_grass_move: {
            text: 'You push through the stalks.',
            options: {
                'move forward': 'dino.tall_grass_move',
                'move left': 'dino.predator_nearby',
                'move right': 'dino.find_locket',
                'leave': 'dino.intro'
            },
            onEnter: () => {
                window.state.noiseLevel++;
                if (window.state.noiseLevel > 3) {
                    navigateToState('dino.tall_grass_fail');
                }
            }
        },
        predator_nearby: {
            text: 'A low hiss. Clicking sounds. A predator is inches away. Moving forward is certain death.',
            options: {
                'move forward': 'dino.tall_grass_fail',
                'move right': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            }
        },
        tall_grass_fail: {
            text: 'A Utahraptor lunges from the shadows. Your journey ends here.',
            options: { 'START OVER': 'core.start' }
        },
        find_locket: {
            text: 'You find a silver locket on the ground, glowing with a faint, out-of-place light. Inside is a photo of a young girl.',
            options: {
                'take locket': {
                    text: 'You take the locket. The name "Elara" is engraved on the back.',
                    onChoose: () => {
                        if (!window.state.inventory.includes("Elara's Locket")) {
                            window.state.inventory.push("Elara's Locket");
                        }
                        if (!window.state.journal.includes("Found Elara's locket in the prehistoric era.")) {
                            window.state.journal.push("Found Elara's locket in the prehistoric era.");
                        }
                    },
                    nextState: 'dino.intro'
                },
                'leave': 'dino.intro'
            }
        },
        swamp: {
            text: 'Murky water and glowing fungi. A massive skeleton rests in the center, a Temporal Core wedged in its skull.',
            options: {
                'use vines to swing': {
                    text: 'You swing across and grab the core!',
                    onChoose: () => {
                        if (!window.state.inventory.includes('Temporal Core (Dino)')) {
                            window.state.inventory.push('Temporal Core (Dino)');
                        }
                    },
                    nextState: 'dino.intro'
                },
                'leave': 'dino.intro'
            }
        }
    },
    past: {
        intro: {
            text: 'A medieval marketplace. Merchants shout, and guards patrol. To the north lies a Monastery, but the guards won\'t let any "uninformed" travelers through.',
            options: {
                'monastery': () => {
                    const clues = window.state.journal.filter(j => j.includes('rumor') || j.includes('password') || j.includes('clue')).length;
                    return clues >= 2 ? 'past.monastery' : 'past.monastery_blocked';
                },
                'tavern': 'past.tavern',
                'alchemist': 'past.alchemist',
                'prehistoric': 'dino.intro',
                'future': 'future.intro',
                'return to core': 'core.sphere'
            }
        },
        monastery: {
            text: 'You follow a winding path to a secluded monastery. The elderly monk greets you at the gate.',
            options: { 'LEAVE': 'past.intro' }
        },
        monastery_blocked: {
            text: '"Only those who know the rumors of this land may enter," the guard says sternly.',
            options: { 'BACK': 'past.intro' }
        },
        tavern: {
            text: 'Laughter and smoke. Knights gamble in the corner.',
            options: {
                'eavesdrop on knights': {
                    text: 'You overhear: "The alchemist loves his gold. Mention \'Aurum\' to see his true collection."',
                    onChoose: () => {
                        if (!window.state.journal.includes('Rumor: The alchemist\'s password is "Aurum".')) {
                            window.state.journal.push('Rumor: The alchemist\'s password is "Aurum".');
                        }
                    },
                    nextState: 'past.tavern'
                },
                'talk to innkeeper': {
                    text: '"The monastery? Bah. They only let in those who know the local rumors," the innkeeper grunts.',
                    onChoose: () => {
                        if (!window.state.journal.includes('Clue: The monastery is gated by rumors.')) {
                            window.state.journal.push('Clue: The monastery is gated by rumors.');
                        }
                    },
                    nextState: 'past.tavern'
                },
                'leave': 'past.intro'
            }
        },
        alchemist: {
            text: 'Shelves of powders and vials. The alchemist eyes you.',
            options: {
                'say "Aurum"': 'past.alchemist_secret',
                'leave': 'past.intro'
            }
        },
        alchemist_secret: {
            text: 'He whispers: "A friend of the order? Take this." He hands you a Temporal Core.',
            onEnter: () => {
                if (!window.state.inventory.includes('Temporal Core (Past)')) {
                    window.state.inventory.push('Temporal Core (Past)');
                }
            },
            options: { 'LEAVE': 'past.intro' }
        },
        monastery: {
            text: 'You follow a winding path to a secluded monastery. The elderly monk greets you. He mentions a scientist, Dr. Aris Thorne, who once sought peace here.',
            onEnter: () => {
                if (!window.state.journal.includes('Dr. Aris Thorne once visited this monastery.')) {
                    window.state.journal.push('Dr. Aris Thorne once visited this monastery.');
                }
            },
            options: { 'LEAVE': 'past.intro' }
        }
    },
    future: {
        intro: {
            text: 'Neon skyscrapers and flying drones. An AI Tower looms in the distance.',
            options: {
                'approach tower': 'future.ai_tower',
                'cyber-market': 'future.market',
                'prehistoric': 'dino.intro',
                'medieval': 'past.intro',
                'return to core': 'core.sphere'
            }
        },
        ai_tower: {
            text: 'A holographic terminal blocks the way. "Solve the sequence: 4, 9, 16, 25, ?"',
            puzzle: {
                answer: '36',
                successResponse: 'Sequence accepted. Node 2 online.',
                nextState: 'future.node_2'
            },
            options: { 'LEAVE': 'future.intro' }
        },
        node_2: {
            text: 'Node 2: "What is the next prime after 11?"',
            puzzle: {
                answer: '13',
                successResponse: 'Security bypassed.',
                nextState: 'future.tower_core'
            },
            options: { 'LEAVE': 'future.intro' }
        },
        tower_core: {
            text: 'You find the Temporal Core (Future) in the AI server room. A log file is open: "I am the lead scientist. My daughter Elara was lost in a temporal accident. I will save her, no matter the cost."',
            onEnter: () => {
                if (!window.state.inventory.includes('Temporal Core (Future)')) {
                    window.state.inventory.push('Temporal Core (Future)');
                    window.state.journal.push("Dr. Aris Thorne's motive: save his daughter Elara.");
                }
            },
            options: { 'LEAVE': 'future.intro' }
        }
    }
};
