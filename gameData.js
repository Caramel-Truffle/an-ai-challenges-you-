const gameData = {
    core: {
        start: {
            text: 'You find yourself in a sterile, white room. A single pedestal stands in the center, upon which rests a pulsating, crystalline sphere. A voice echoes in your mind: "The Chronos Sphere is your key and your prison. To escape, you must calibrate the core." You notice a geometric circle symbol on the pedestal.',
            puzzle: {
                answer: '3141',
                successResponse: 'The sphere resonates with the mathematical constant of the circle. Calibration complete.',
                nextState: 'core.sphere'
            }
        },
        sphere: {
            text: 'The Chronos Sphere hums with power. You can now project your consciousness into different eras. Where will you focus?',
            options: {
                'dino': 'dino.intro',
                'past': 'past.intro',
                'future': 'future.intro'
            }
        },
        vortex: {
            text: 'You are caught in a temporal vortex! The fabric of reality is thin here. You must SYNC your signature to the destination era.',
            options: {
                'sync': 'core.vortex'
            },
            onEnter: () => {
                window.state.syncLevel = 0;
                window.state.paradoxScore += 5;
            }
        },
        rift_1: {
            text: 'As you activate the key, the world doesn\'t dissolve. Instead, it bleeds. You are standing in the prehistoric jungle, but the towering ferns are interspersed with flickering holographic neon billboards. A robotic drone from the future hums overhead, scanning a passing Stegosaurus.',
            options: { 'move forward': 'core.rift_2' }
        },
        rift_2: {
            text: 'The scene shifts. You are in the medieval marketplace, but the cobblestones are overgrown with massive prehistoric moss. A Tyrannosaurus Rex wanders through the stalls while a confused knight watches from a distance.',
            options: { 'move forward': 'core.rift_3' }
        },
        rift_3: {
            text: 'Finally, you reach the future city. The neon towers are being reclaimed by the jungle. The Chronos Sphere sits at the center, pulsating with a frantic rhythm. Dr. Aris Thorne stands before it, his eyes filled with madness and grief.',
            options: { 'confront thorne': 'core.final_confrontation' }
        },
        final_confrontation: {
            text: 'Thorne turns to you. "I can save her! I just need more power from the Sphere. I don\'t care if it shatters the timeline! Give me the Cores!"',
            dialogue: {
                start: {
                    text: 'Thorne reaches for the Cores. What will you do?',
                    options: {
                        'reason with him': 'reasoning',
                        'fight him': 'fight',
                        'show the locket': 'redemption'
                    }
                },
                reasoning: {
                    text: '"You don\'t understand! My Elara... she\'s gone because of my work. I have to fix it!" He is too far gone.',
                    options: { 'fight him': 'fight', 'show the locket': 'redemption' }
                },
                fight: {
                    text: 'You struggle for control of the Sphere. The energy is too much! The timeline begins to tear apart.',
                    nextState: 'core.paradox_ending'
                },
                redemption: {
                    text: 'You show him the silver locket. He freezes, his eyes welling with tears. "Elara... how? Where?" You tell him you found it in the grass, a memory preserved by time.',
                    onChoose: () => {
                        if (inventory.includes("Elara's Locket") && journal.some(j => j.includes("Elara"))) {
                            window.state.redemptionPath = true;
                        }
                    },
                    nextState: 'core.master_of_time_ending'
                }
            }
        },
        master_of_time_ending: {
            text: 'Thorne falls to his knees. "I... I was going to destroy everything for a memory. You\'ve shown me she\'s still with me, in a way." Together, you use the Cores and the Stabilizing Agent to mend the rifts. The timeline settles. Thorne finds a new purpose as a guardian, and you... you are free.',
            options: { 'play again': 'core.start' }
        },
        paradox_ending: {
            text: 'The world around you shatters into a million crystalline fragments. Reality itself has unraveled.',
            options: { 'start over': 'core.start' }
        }
    },
    dino: {
        intro: {
            text: 'The air is thick and humid. You are in a prehistoric jungle. You see a path into the "tall grass", a "murky swamp", and a "strange clearing".',
            options: {
                'tall grass': 'dino.tall_grass',
                'murky swamp': 'dino.swamp',
                'strange clearing': 'dino.strange_clearing',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is ten feet tall. You hear rustling. You must move "left" or "right".',
            options: {
                'left': 'dino.tall_grass_move',
                'right': 'dino.tall_grass_move'
            },
            onEnter: () => {
                if (window.state.prevState !== 'dino.tall_grass_move') window.state.noiseLevel = 0;
                window.state.noiseLevel += 5;
            }
        },
        tall_grass_move: {
            text: 'You move through the grass. The rustling gets louder.',
            options: {
                'left': 'dino.tall_grass_fail',
                'right': 'dino.find_toy'
            },
            onEnter: () => { window.state.noiseLevel += 10; }
        },
        find_toy: {
            text: 'You find a silver locket half-buried in the soil. It has the name "Elara" on it.',
            options: { 'take locket': 'dino.locket_acquired', 'leave': 'dino.intro' }
        },
        locket_acquired: {
            text: 'You take the locket.',
            options: { 'leave': 'dino.intro' },
            onEnter: () => {
                if (!inventory.includes("Elara's Locket")) inventory.push("Elara's Locket");
                if (!journal.includes("Found Elara's locket in the prehistoric era.")) journal.push("Found Elara's locket in the prehistoric era.");
            }
        },
        tall_grass_fail: {
            text: 'A predator pounces! You were too noisy.',
            options: { 'start over': 'core.start' }
        },
        swamp: {
            text: 'A murky pool with a massive skeleton. A glowing crystal sits in its eye socket. A "weeping tree" nearby oozes sap.',
            options: {
                'swing to skeleton': 'dino.core_acquired',
                'collect sap': 'dino.sap_acquired',
                'leave': 'dino.intro'
            }
        },
        sap_acquired: {
            text: 'You collect the Prehistoric Sap.',
            options: { 'leave': 'dino.intro' },
            onEnter: () => { if (!inventory.includes('Prehistoric Sap')) inventory.push('Prehistoric Sap'); }
        },
        core_acquired: {
            text: 'You grab the Temporal Core (Dino).',
            options: { 'leave': 'dino.intro' },
            onEnter: () => { if (!inventory.includes('Temporal Core (Dino)')) inventory.push('Temporal Core (Dino)'); }
        },
        strange_clearing: {
            text: 'A quiet clearing with an ancient star map carved into a monolith.',
            options: { 'leave': 'dino.intro' },
            onEnter: () => { if (!journal.includes('Saw an ancient star map in a clearing.')) journal.push('Saw an ancient star map in a clearing.'); }
        }
    },
    past: {
        intro: {
            text: 'A medieval marketplace. You see a "tavern", an "alchemist", and a "monastery".',
            options: {
                'tavern': 'past.tavern',
                'alchemist': 'past.alchemist',
                'monastery': 'past.monastery_gate',
                'return to sphere': 'core.sphere'
            }
        },
        tavern: {
            text: 'The tavern is rowdy. You can "eavesdrop" on some knights.',
            options: { 'eavesdrop': 'past.eavesdrop', 'leave': 'past.intro' }
        },
        eavesdrop: {
            text: 'You hear a knight mention the alchemist\'s secret password: "AURUM".',
            options: { 'leave': 'past.intro' },
            onEnter: () => { if (!journal.includes('Alchemist password: AURUM')) journal.push('Alchemist password: AURUM'); }
        },
        alchemist: {
            text: 'The alchemist eyes you. "What do you want?"',
            options: {
                'ask about agent': 'past.agent_dialogue',
                'say AURUM': 'past.secret_room',
                'leave': 'past.intro'
            }
        },
        secret_room: {
            text: 'He leads you to a back room filled with glowing vials. "You are one of us. Take this catalyst."',
            options: { 'leave': 'past.alchemist' },
            onEnter: () => { if (!inventory.includes('Temporal Catalyst')) inventory.push('Temporal Catalyst'); }
        },
        agent_dialogue: {
            text: '"I can brew a Stabilizing Agent, but I need Prehistoric Sap. Do you have it?"',
            options: {
                'give sap': () => {
                    if (inventory.includes('Prehistoric Sap')) return 'past.agent_success';
                    return 'past.agent_fail';
                },
                'leave': 'past.alchemist'
            }
        },
        agent_success: {
            text: 'He brews the agent. "Use it wisely."',
            options: { 'leave': 'past.intro' },
            onEnter: () => {
                inventory = inventory.filter(i => i !== 'Prehistoric Sap');
                if (!inventory.includes('Stabilizing Agent')) inventory.push('Stabilizing Agent');
            }
        },
        agent_fail: {
            text: '"You have no such thing. Begone!"',
            options: { 'leave': 'past.alchemist' }
        },
        monastery_gate: {
            text: 'The monastery is locked. A heavy bronze door has a 3-digit lock. A sign says: "The Divine Proportion (rounded to two decimal places, prefixed by 1)."',
            puzzle: {
                answer: '161',
                successResponse: 'The lock clicks. You enter the inner sanctum.',
                nextState: 'past.monastery_inner'
            }
        },
        monastery_inner: {
            text: 'Inside, you find the Temporal Core (Past) and a journal of "Aris Thorne".',
            options: { 'leave': 'past.intro' },
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Past)')) inventory.push('Temporal Core (Past)');
                if (!journal.includes('Aris Thorne was a scientist who sought peace here.')) journal.push('Aris Thorne was a scientist who sought peace here.');
            }
        }
    },
    future: {
        intro: {
            text: 'A neon-drenched city. You see a "cyber-market" and a "monolithic tower".',
            options: {
                'cyber-market': 'future.market',
                'monolithic tower': 'future.ai_tower',
                'return to sphere': 'core.sphere'
            }
        },
        market: {
            text: 'The cyber-market is full of holographic ads. You can buy "stealth decoys".',
            options: { 'buy decoy': 'future.buy_decoy', 'leave': 'future.intro' }
        },
        buy_decoy: {
            text: 'You buy a stealth decoy.',
            options: { 'leave': 'future.market' },
            onEnter: () => { if (!inventory.includes('Stealth Decoy')) inventory.push('Stealth Decoy'); }
        },
        ai_tower: {
            text: 'The AI Tower security terminal greets you. "Verify identity via sequence completion."',
            options: { 'start hack': 'future.hack_1', 'leave': 'future.intro' }
        },
        hack_1: {
            text: 'Security Node 1: "The first prime number after 10."',
            puzzle: {
                answer: '11',
                successResponse: 'Correct. Level 1 bypassed.',
                nextState: 'future.hack_2'
            }
        },
        hack_2: {
            text: 'Security Node 2: "The next Fibonacci number: 1, 1, 2, 3, 5..."',
            puzzle: {
                answer: '8',
                successResponse: 'Correct. Level 2 bypassed.',
                nextState: 'future.hack_3'
            }
        },
        hack_3: {
            text: 'Security Node 3: "The square of 6."',
            puzzle: {
                answer: '36',
                successResponse: 'Core access granted.',
                nextState: 'future.core_acquired'
            }
        },
        core_acquired: {
            text: 'You extract the Temporal Core (Future). A data log reveals Thorne\'s daughter was lost in an accident.',
            options: { 'leave': 'future.intro' },
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Future)')) inventory.push('Temporal Core (Future)');
                if (!journal.includes('Thorne\'s daughter Elara was lost in a temporal accident.')) journal.push('Thorne\'s daughter Elara was lost in a temporal accident.');
            }
        },
        antagonist_encounter: {
            text: 'Thorne intercepts you! "You are causing too much noise!" He traps you in a stasis field.',
            options: { 'start over': 'core.start' }
        }
    }
};
