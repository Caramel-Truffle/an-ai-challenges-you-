const gameData = {
    core: {
        start: {
            text: 'You awaken in a chamber of shimmering glass. In the center, a crystalline pedestal pulses with a rhythmic, azure light. "Calibration required," a synthetic voice echoes. To begin, you must "inspect pedestal" and synchronize with the Chronos Sphere. In the distance, you hear the hum of a machine and a faint, desperate whisper: "Don\'t let him change it... not like this."',
            options: {
                'look around': 'core.room'
            }
        },
        initialization: {
            text: 'The pedestal displays a sequence of geometric patterns. A terminal awaits a numerical code to stabilize the core. A nearby inscription reads: "The beginning of the circle, the first four steps of the infinite path."',
            puzzle: {
                answer: '3141',
                successResponse: 'Sequence accepted. The Chronos Sphere hums to life, its surface swirling with temporal mists.',
                nextState: 'core.sphere'
            }
        },
        room: {
            text: 'The chamber is circular, with walls made of a material that seems to be both stone and data. There are no doors, only the pedestal. The air smells of ozone and ancient dust.',
            options: {
                'inspect pedestal': 'core.initialization'
            }
        },
        sphere: {
            text: 'The Sphere is active. You can feel the weight of centuries pressing against your mind. Three distinct temporal signatures are visible within the mists: the verdant chaos of the Prehistoric, the golden resonance of the Medieval, and the neon static of the Future. Where will you jump?',
            options: {
                'prehistoric': 'dino.intro',
                'medieval': 'past.intro',
                'future': 'future.intro'
            }
        },
        vortex: {
            text: 'You are suspended in the Vortex—the space between moments. The transition between eras is unstable. You must "sync" your temporal signature to match your destination or risk being lost in the void.',
            options: {
                'sync': () => {
                    syncLevel += 25;
                    if (syncLevel >= 100) {
                        return pendingDestination;
                    }
                    return 'core.vortex';
                },
                'abort': 'core.sphere'
            }
        },
        rift_1: {
            text: 'The timeline is fracturing! You stand in a jungle where the trees are wrapped in fiber-optic cables. A robotic drone from the future hums overhead, scanning a passing Stegosaurus. The rift is unstable. You must "move forward" or use an item to stabilize the area.',
            options: {
                'move forward': () => {
                    paradoxScore += 35;
                    return 'core.rift_2';
                },
                'use prehistoric sap': () => {
                    if (inventory.includes('Prehistoric Sap')) {
                        inventory = inventory.filter(i => i !== 'Prehistoric Sap');
                        return 'core.rift_2';
                    }
                    return 'core.rift_1';
                }
            }
        },
        rift_2: {
            text: 'The scene shifts to a medieval market where the cobblestones are overgrown with massive prehistoric moss. A knight clutches a futuristic data spike, staring in horror at a T-Rex wandering through the stalls.',
            options: {
                'move forward': () => {
                    paradoxScore += 35;
                    return 'core.rift_3';
                },
                'use temporal catalyst': () => {
                    if (inventory.includes('Temporal Catalyst')) {
                        inventory = inventory.filter(i => i !== 'Temporal Catalyst');
                        return 'core.rift_3';
                    }
                    return 'core.rift_2';
                }
            }
        },
        rift_3: {
            text: 'You reach the future city center. Skyscrapers are being reclaimed by jungle vines. The Chronos Sphere sits at the epicenter of the chaos, vibrating frantically. Dr. Aris Thorne stands before it, his hands trembling as he reaches for the controls.',
            options: {
                'confront thorne': 'core.final_choice'
            }
        },
        final_choice: {
            text: 'Thorne turns to you, his eyes filled with a mixture of madness and grief. "You don\'t understand! Elara... she was lost because of my pride. The Sphere can bring her back. I just need to rewrite one moment!" He gestures to the Sphere. "Help me, and we can both have what we want. Stop me, and you condemn a child to non-existence."',
            options: {
                'stop him': 'core.true_ending',
                'help him': 'core.sacrifice_ending'
            }
        },
        true_ending: {
            text: 'You tackle Thorne and stabilize the Sphere using the three Cores. The rift collapses, and the timeline snaps back into its proper shape. Thorne is gone, lost to the currents of time. You stand in the white room, the Sphere now silent. You have saved the timeline, but at what cost?',
            options: { 'play again': 'core.start' }
        },
        sacrifice_ending: {
            text: 'You pour the energy of the Cores into Thorne\'s device. The world dissolves into white light. You find yourself in a peaceful garden. A young girl, Elara, runs toward a man who looks like a younger, happier Thorne. You are a ghost in this new timeline, fading away, but they are happy. You have sacrificed your existence for a father\'s love.',
            options: { 'play again': 'core.start' }
        },
        paradox_ending: {
            text: 'The paradox score reaches 100%. Reality cannot sustain the strain. The universe unravels into a million crystalline shards. You are nowhere, and nothing.',
            options: { 'restart': 'core.start' }
        }
    },
    dino: {
        intro: {
            text: 'The air is thick with moisture and the scent of damp earth. Towering ferns block the sun, and the distant roar of a predator vibrates in your chest. To your left is a "murky swamp", to your right is a "field of tall grass". Further ahead, you see "ancient ruins" that shouldn\'t exist.',
            options: {
                'swamp': 'dino.swamp',
                'tall grass': 'dino.tall_grass',
                'ruins': 'dino.ancient_ruins',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is ten feet high. Every step is a gamble. You must be silent. You can move "forward", "left", or "right". Remember to "listen".',
            options: {
                'forward': () => {
                    noiseLevel += 1;
                    if (noiseLevel > 3) return 'dino.tall_grass_fail';
                    return 'dino.predator_nearby';
                },
                'left': 'dino.find_toy',
                'right': 'dino.intro'
            }
        },
        predator_nearby: {
            text: 'A low hiss comes from the grass ahead. Something is watching you.',
            options: {
                'forward': 'dino.tall_grass_fail',
                'left': 'dino.tall_grass',
                'right': 'dino.intro'
            }
        },
        tall_grass_fail: {
            text: 'A Utahraptor lunges from the shadows. You never stood a chance.',
            options: { 'retry': 'dino.intro' }
        },
        find_toy: {
            text: 'In a small clearing, you find a silver locket half-buried in the mud. It feels strangely warm.',
            options: {
                'take locket': () => {
                    inventory.push("Elara's Locket");
                    journal.push("Found a locket with the name 'Elara' in the Prehistoric era.");
                    return 'dino.intro';
                },
                'leave': 'dino.intro'
            }
        },
        swamp: {
            text: 'The swamp is a graveyard of massive bones. A strange, weeping tree oozes a "thick sap". In the center of a pool, a skeleton holds a "pulsating crystal".',
            options: {
                'collect sap': () => {
                    inventory.push('Prehistoric Sap');
                    return 'dino.swamp';
                },
                'take crystal': () => {
                    inventory.push('Pulsating Crystal');
                    return 'dino.swamp';
                },
                'leave': 'dino.intro'
            }
        },
        ancient_ruins: {
            text: 'The ruins are carved with star maps. At the center is a stone altar with a riddle: "I speak without a mouth and hear without ears. I have no body, but I come alive with wind."',
            puzzle: {
                answer: 'echo',
                successResponse: 'The altar slides open, revealing a core.',
                nextState: 'dino.get_core'
            },
            options: { 'leave': 'dino.intro' }
        },
        get_core: {
            text: 'You have acquired the Temporal Core (Dino).',
            onEnter: () => { inventory.push('Temporal Core (Dino)'); },
            options: { 'leave': 'dino.intro' }
        }
    },
    past: {
        intro: {
            text: 'A bustling medieval marketplace. Merchants hawk their wares, and the smell of woodsmoke fills the air. You see an "alchemist shop" and a "monastery" on the hill. A "tavern" nearby seems full of life.',
            options: {
                'alchemist': 'past.alchemist',
                'monastery': () => {
                    const clues = journal.filter(j => j.includes('rumor') || j.includes('password') || j.includes('clue')).length;
                    if (clues >= 1) return 'past.monastery';
                    return 'past.monastery_locked';
                },
                'tavern': 'past.tavern',
                'return to sphere': 'core.sphere'
            }
        },
        monastery_locked: {
            text: 'The monks are suspicious of outsiders. You need more information or a reason to be here.',
            options: { 'back': 'past.intro' }
        },
        tavern: {
            text: 'The tavern is smoky and loud. You can "talk to singer" or "eavesdrop" on a group of knights.',
            options: {
                'eavesdrop': () => {
                    journal.push("Rumor: The alchemist responds to the word 'Aurum'.");
                    return 'past.tavern';
                },
                'talk to singer': 'past.singer',
                'leave': 'past.intro'
            }
        },
        singer: {
            text: 'The singer performs a haunting ballad about a man who lost his daughter to a "rift in the sky". She mentions he was a scholar named Aris Thorne.',
            onEnter: () => { journal.push("Aris Thorne was once a scholar here."); },
            options: { 'leave': 'past.tavern' }
        },
        alchemist: {
            text: 'The alchemist eyes you. "Looking for something special, traveler?"',
            options: {
                'say Aurum': () => {
                    inventory.push('Temporal Catalyst');
                    return 'past.alchemist_reward';
                },
                'leave': 'past.intro'
            }
        },
        alchemist_reward: {
            text: '"Ah, a friend of the craft. Take this catalyst. It can bridge the gaps in time."',
            options: { 'leave': 'past.intro' }
        },
        monastery: {
            text: 'The monks allow you entry. In the library, a locked chest sits under a stained-glass window.',
            puzzle: {
                answer: 'book',
                successResponse: 'The chest clicks open.',
                nextState: 'past.get_core'
            },
            options: {
                'look for clues': 'past.hidden_chamber',
                'leave': 'past.intro'
            }
        },
        hidden_chamber: {
            text: 'Behind a tapestry, you find a small study. A letter on the desk reads: "My dearest Elara, I will find a way. The Sphere is the answer." It is signed by Dr. Aris Thorne.',
            onEnter: () => { journal.push("Dr. Aris Thorne's motive: save his daughter Elara."); },
            options: { 'back': 'past.monastery' }
        },
        get_core: {
            text: 'You have acquired the Temporal Core (Past).',
            onEnter: () => { inventory.push('Temporal Core (Past)'); },
            options: { 'leave': 'past.intro' }
        }
    },
    future: {
        intro: {
            text: 'Neon lights reflect off rain-slicked chrome. Drones buzz like angry insects. A "cyber-market" sits in the shadows of the "AI Tower". A "tech lab" is also nearby.',
            options: {
                'market': 'future.cyber_market',
                'tower': 'future.ai_tower',
                'lab': 'future.tech_lab',
                'return to sphere': 'core.sphere'
            }
        },
        cyber_market: {
            text: 'The market is a maze of holographic stalls. A dealer offers a "data spike" in exchange for a story.',
            options: {
                'take data spike': () => {
                    inventory.push('data spike');
                    return 'future.cyber_market';
                },
                'leave': 'future.intro'
            }
        },
        ai_tower: {
            text: 'The Tower is guarded by laser grids. "State your credentials," the AI demands.',
            options: {
                'use data spike': 'future.hacking_1',
                'leave': 'future.intro'
            }
        },
        hacking_1: {
            text: 'Hacking phase 1: Complete the sequence: 4, 9, 16, 25...',
            puzzle: {
                answer: '36',
                successResponse: 'Layer 1 bypassed.',
                nextState: 'future.hacking_2'
            }
        },
        hacking_2: {
            text: 'Hacking phase 2: The next number in the sequence: 36, 49, ...',
            puzzle: {
                answer: '64',
                successResponse: 'Layer 2 bypassed. Accessing core data.',
                nextState: 'future.get_core'
            }
        },
        get_core: {
            text: 'You have acquired the Temporal Core (Future). You also find a log: "The Subject Dr. Thorne is attempting a Level 5 Paradox Event to retrieve daughter Elara."',
            onEnter: () => {
                inventory.push('Temporal Core (Future)');
                journal.push("Dr. Thorne is planning a Level 5 Paradox for Elara.");
            },
            options: { 'leave': 'future.intro' }
        },
        tech_lab: {
            text: 'The lab is full of advanced machinery. A holographic display shows the "Temporal Rift" currently forming.',
            options: { 'leave': 'future.intro' }
        },
        antagonist_encounter: {
            text: 'You have been detected! Security bots surround you. Thorne\'s voice crackles over the comms: "You are a persistent one. But you are too late."',
            options: { 'start over': 'core.start' }
        }
    }
};
