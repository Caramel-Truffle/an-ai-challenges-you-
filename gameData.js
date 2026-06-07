const gameData = {
    core: {
        start: {
            text: 'The Chronos Sphere hums with a faint, rhythmic pulse. You stand in the white void of the hub. Before you, the Sphere awaits calibration. A series of geometric symbols flicker on its surface, seemingly linked to the fundamental constants of the universe.',
            puzzle: {
                answer: '3141',
                successResponse: 'The Sphere resonates as the calibration code is accepted. The temporal gateway is now fully initialized.',
                nextState: 'core.sphere'
            },
            onEnter: () => {
                if (!journal.includes('Calibration hint: The ratio of a circle\'s circumference to its diameter.')) {
                    journal.push('Calibration hint: The ratio of a circle\'s circumference to its diameter.');
                }
            }
        },
        sphere: {
            text: 'The Chronos Sphere is active. You can now focus your mind on a specific era to travel. Which period do you wish to manifest?',
            options: {
                'prehistoric era': 'dino.intro',
                'medieval era': 'past.intro',
                'future era': 'future.intro',
                'activate cores': () => {
                    if (inventory.includes('Temporal Core (Dino)') && inventory.includes('Temporal Core (Past)') && inventory.includes('Temporal Core (Future)')) {
                        return 'core.vortex_final';
                    }
                    window.state.lastResponse = "You lack the necessary Temporal Cores to stabilize the final rift.";
                    return 'core.sphere';
                }
            }
        },
        vortex: {
            text: 'You are suspended in the Temporal Vortex. The transition between eras is unstable. You must "sync" your temporal frequency to reach your destination safely.',
            options: {
                'sync': 'core.vortex_sync'
            },
            onEnter: () => {
                window.state.syncLevel = 0;
            }
        },
        vortex_sync: {
            text: 'The vortex ripples around you. Your focus is deepening. Keep "sync"ing until stabilization.',
            options: {
                'sync': 'core.vortex_sync'
            }
        },
        vortex_final: {
            text: 'The three Temporal Cores begin to orbit the Sphere, creating a blinding white rift. You step through, into the center of the temporal storm. Dr. Aris Thorne stands there, his silhouette flickering against the chaotic backdrop of a thousand possible timelines.',
            options: {
                'confront thorne': 'core.final_confrontation'
            }
        },
        final_confrontation: {
            text: '"Stop," Thorne says, his voice echoing from multiple directions. "You think you are saving the world, but you are only cementing a tragedy. I have the power to fix it all. I just need more time." He looks weary, his eyes reflecting the glow of the silver locket you found.',
            dialogue: {
                start: {
                    text: '"Why are you doing this, Thorne?" you ask.',
                    options: {
                        'reason with him': 'reason',
                        'attack him': 'attack'
                    }
                },
                reason: {
                    onChoose: () => {
                        const hasLocket = inventory.includes("Elara's Locket");
                        const knowsName = journal.includes('The silver locket bears the name "Elara".');
                        const hasAgent = inventory.includes('Stabilizing Agent');
                        if (hasLocket && knowsName && hasAgent) {
                            window.state.redemptionPath = true;
                        }
                    },
                    text: 'You speak of balance, of the risks of paradox, and of the daughter he lost. You show him the locket.',
                    nextState: () => window.state.redemptionPath ? 'redemption' : 'fail'
                },
                redemption: {
                    text: 'Thorne collapses to his knees. "Elara... I... I just wanted her back." He looks at the Stabilizing Agent in your hand. "You... you actually found a way to bridge the gap without shattering reality. If we use this together..."',
                    nextState: 'core.master_of_time_ending'
                },
                attack: {
                    text: 'You try to seize control of the cores by force. The resulting temporal backlash is catastrophic.',
                    nextState: 'core.paradox_ending'
                },
                fail: {
                    text: 'Thorne shakes his head. "You don\'t understand the depth of my loss. You don\'t have the tools to stop me." He pushes you back into the void.',
                    nextState: 'core.antagonist_wins_ending'
                }
            }
        },
        master_of_time_ending: {
            text: 'Together with Thorne, you use the Stabilizing Agent and the Cores to create a controlled ripple. The accident is averted, but the timeline remains intact. Elara is saved, and you emerge as the Master of Time, a guardian of the threads of history. The Chronos Sphere hums a peaceful melody as the void dissolves into a beautiful, stable universe. (REACHED ENDING)',
            options: { 'play again': 'core.reset' }
        },
        paradox_ending: {
            text: 'The timeline shatters under the weight of your choices. Reality unravels, leaving nothing but a silent, crystalline void.',
            options: { 'restart': 'core.reset' }
        },
        antagonist_wins_ending: {
            text: 'Dr. Thorne succeeds in his desperate plan, but at the cost of your existence. You fade into the static of a rewritten past.',
            options: { 'restart': 'core.reset' }
        },
        reset: {
            onEnter: () => { location.reload(); }
        }
    },
    dino: {
        intro: {
            text: 'The Prehistoric Era. The air is thick with the scent of ferns and sulfur. To your left, a vast field of tall grass rustles. To your right, a murky swamp bubbles. In the distance, ancient ruins rise above the canopy.',
            options: {
                'enter tall grass': 'dino.tall_grass',
                'investigate swamp': 'dino.swamp',
                'explore ruins': 'dino.ancient_ruins',
                'return to hub': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is twice your height. You can hear something large moving nearby. You need to be quiet. Every move adds "Noise". If it gets too high, you will be hunted.',
            options: {
                'move forward': () => {
                    window.state.noise += 10;
                    return window.state.noise > 40 ? 'dino.predator_attack' : 'dino.tall_grass_move';
                },
                'sneak': () => {
                    window.state.noise = Math.max(0, window.state.noise - 5);
                    return 'dino.tall_grass_move';
                },
                'leave': 'dino.intro'
            },
            onEnter: () => { window.state.noise = 0; }
        },
        tall_grass_move: {
            text: 'You are deeper in the grass. The rustling is closer. You see a glimmer on the ground.',
            options: {
                'investigate glimmer': 'dino.find_locket',
                'keep moving': 'dino.tall_grass'
            }
        },
        find_locket: {
            text: 'You find a tarnished silver locket. It seems impossibly out of place here. Inside is a holographic photo of a young girl.',
            onEnter: () => {
                if (!inventory.includes("Elara's Locket")) {
                    inventory.push("Elara's Locket");
                    journal.push('Found a silver locket in the prehistoric era.');
                    journal.push('The silver locket bears the name "Elara".');
                }
            },
            options: { 'leave grass': 'dino.intro' }
        },
        predator_attack: {
            text: 'A Utahraptor leaps from the grass! Your noise gave you away.',
            options: { 'restart': 'core.reset' }
        },
        swamp: {
            text: 'The swamp is treacherous. Glowing fungi grow on the trees. You see a pool of thick, amber sap and a skeletal remains with a glowing core.',
            options: {
                'collect sap': 'dino.collect_sap',
                'retrieve core': 'dino.retrieve_core',
                'leave': 'dino.intro'
            }
        },
        collect_sap: {
            text: 'You gather the "Prehistoric Sap". It is incredibly stable.',
            onEnter: () => { if (!inventory.includes('Prehistoric Sap')) inventory.push('Prehistoric Sap'); },
            options: { 'back': 'dino.swamp' }
        },
        retrieve_core: {
            text: 'You swing across the vines and pry the "Temporal Core (Dino)" from the skeleton.',
            onEnter: () => { if (!inventory.includes('Temporal Core (Dino)')) inventory.push('Temporal Core (Dino)'); },
            options: { 'back': 'dino.swamp' }
        },
        ancient_ruins: {
            text: 'The ruins are carved with star maps. A stone altar asks: "I have no voice, but I speak of the past. I have no life, but I am born of the wind. What am I?"',
            puzzle: {
                answer: 'an echo',
                successResponse: 'The altar slides open, revealing ancient knowledge.',
                nextState: 'dino.ruins_success'
            }
        },
        ruins_success: {
            text: 'You have mastered the ruins. There is nothing left here.',
            options: { 'leave': 'dino.intro' }
        }
    },
    past: {
        intro: {
            text: 'Medieval Era. A bustling marketplace filled with the smell of woodsmoke and roasted meat. A tavern beckons, and a secluded monastery sits on a hill. The alchemist\'s shop is nearby.',
            options: {
                'visit tavern': 'past.tavern',
                'alchemist shop': 'past.alchemist_shop',
                'monastery': 'past.monastery_blocked',
                'return to hub': 'core.sphere'
            }
        },
        tavern: {
            text: 'The tavern is rowdy. You can "eavesdrop" on the knights or talk to the "innkeeper".',
            options: {
                'eavesdrop': 'past.eavesdrop',
                'talk to innkeeper': 'past.innkeeper',
                'leave': 'past.intro'
            }
        },
        eavesdrop: {
            text: 'You hear knights whispering: "The alchemist only shows his true wares to those who speak the word \'AURUM\'."',
            onEnter: () => { if (!journal.includes('Alchemist password: AURUM')) journal.push('Alchemist password: AURUM'); },
            options: { 'back': 'past.tavern' }
        },
        innkeeper: {
            text: 'The innkeeper mentions a scientist who once stayed at the monastery. "A strange man, obsessed with proportions," he says.',
            onEnter: () => {
                if (!journal.includes('Monastery clue: The Golden Ratio.')) {
                    journal.push('Monastery clue: The Golden Ratio.');
                }
                window.state.monasteryUnlocked = true;
            },
            options: { 'back': 'past.tavern' }
        },
        monastery_blocked: {
            text: () => window.state.monasteryUnlocked ? 'The monastery is open to you.' : 'The monastery is currently closed to outsiders.',
            options: {
                'enter': () => window.state.monasteryUnlocked ? 'past.monastery' : 'past.intro',
                'leave': 'past.intro'
            }
        },
        monastery: {
            text: 'Inside the monastery, a heavy stone door is locked with a numerical code.',
            puzzle: {
                answer: '161',
                successResponse: 'The door creaks open. Inside, you find a Temporal Core!',
                nextState: 'past.core_acquired'
            }
        },
        core_acquired: {
            text: 'You have the "Temporal Core (Past)".',
            onEnter: () => { if (!inventory.includes('Temporal Core (Past)')) inventory.push('Temporal Core (Past)'); },
            options: { 'leave': 'past.intro' }
        },
        alchemist_shop: {
            text: 'The alchemist eyes you. "Looking for something specific, traveler?"',
            options: {
                'say "AURUM"': 'past.alchemist_secret',
                'ask about agent': 'past.alchemist_agent',
                'leave': 'past.intro'
            }
        },
        alchemist_secret: {
            text: 'He nods and hands you a pouch of "Temporal Dust".',
            onEnter: () => { if (!inventory.includes('temporal dust')) inventory.push('temporal dust'); },
            options: { 'back': 'past.alchemist_shop' }
        },
        alchemist_agent: {
            text: 'I can brew a "Stabilizing Agent", but I need "Prehistoric Sap".',
            options: {
                'give sap': () => {
                    if (inventory.includes('Prehistoric Sap')) {
                        inventory = inventory.filter(i => i !== 'Prehistoric Sap');
                        inventory.push('Stabilizing Agent');
                        return 'past.agent_success';
                    }
                    return 'past.alchemist_shop';
                },
                'back': 'past.alchemist_shop'
            }
        },
        agent_success: {
            text: 'He brews the agent. You now have the "Stabilizing Agent".',
            options: { 'leave': 'past.intro' }
        }
    },
    future: {
        intro: {
            text: 'Future Era. A neon-drenched metropolis. Hover-cars zip between glass towers. A massive AI Tower dominates the skyline. A black-market clinic is tucked in an alley.',
            options: {
                'ai tower': 'future.ai_tower',
                'black market': 'future.clinic',
                'return to hub': 'core.sphere'
            }
        },
        ai_tower: {
            text: 'The AI Tower is guarded by drones. You must bypass three security nodes.',
            options: {
                'hack node 1': 'future.hack_1',
                'leave': 'future.intro'
            }
        },
        hack_1: {
            text: 'Security Node 1: "The smallest prime number larger than 12."',
            puzzle: {
                answer: '13',
                successResponse: 'Node 1 bypassed.',
                nextState: 'future.hack_2'
            }
        },
        hack_2: {
            text: 'Security Node 2: "The 6th number in the Fibonacci sequence (1, 1, 2, 3, 5...)"',
            puzzle: {
                answer: '8',
                successResponse: 'Node 2 bypassed.',
                nextState: 'future.hack_3'
            }
        },
        hack_3: {
            text: 'Security Node 3: "The square of 6."',
            puzzle: {
                answer: '36',
                successResponse: 'All systems bypassed! The Core is yours.',
                nextState: 'future.core_acquired'
            }
        },
        core_acquired: {
            text: 'You have the "Temporal Core (Future)".',
            onEnter: () => { if (!inventory.includes('Temporal Core (Future)')) inventory.push('Temporal Core (Future)'); },
            options: { 'leave': 'future.intro' }
        },
        clinic: {
            text: 'A data broker offers info on Thorne. "He lost Elara in a lab accident. He\'s been trying to rewrite that day ever since."',
            onEnter: () => { if (!journal.includes('Thorne\'s daughter, Elara, died in a temporal accident.')) journal.push('Thorne\'s daughter, Elara, died in a temporal accident.'); },
            options: { 'leave': 'future.intro' }
        },
        antagonist_encounter: {
            text: 'You were detected! Dr. Thorne\'s security drones surround you and drag you into a temporal prison.',
            options: { 'restart': 'core.reset' }
        }
    }
};
