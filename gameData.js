const gameData = {
    core: {
        start: {
            text: 'You awaken in a sterile, white room. In the center stands a pedestal holding the Chronos Sphere, a pulsating crystalline artifact. A voice echoes: "The Chronos Sphere is your key and your prison. Before we begin, you must calibrate the temporal frequency." A feminine whisper follows: "The first four digits of the circle\'s ratio..."',
            puzzle: {
                answer: '3141',
                successResponse: 'The Sphere glows with a steady, blue light. Calibration complete.',
                nextState: 'core.sphere'
            }
        },
        sphere: {
            text: 'The Chronos Sphere hums with power. It offers three distinct temporal focus points. Where will you direct your energy?',
            options: {
                'Prehistoric Era': 'dino.intro',
                'Medieval Era': 'past.intro',
                'Future Era': 'future.intro'
            }
        },
        vortex: {
            text: 'You are suspended in a swirling vortex of light. The transition between eras is straining your physical form. You must synchronize your frequency to the destination period.',
            options: {
                'Sync Frequency': 'core.vortex_sync'
            },
            onEnter: () => {
                window.state.syncLevel = 0;
            }
        },
        vortex_sync: {
            text: 'The temporal currents are turbulent. Keep syncing until the connection stabilizes.',
            options: {
                'Sync': () => {
                    window.state.syncLevel += 25;
                    if (window.state.syncLevel >= 100) return window.state.pendingDestination || 'core.sphere';
                    return 'core.vortex_sync';
                }
            }
        },
        master_of_time_ending: {
            text: 'You stand before Dr. Aris Thorne. You show him the silver locket and the Stabilizing Agent. "Elara..." he whispers, his eyes filling with tears. He realizes that rewriting the timeline is not the answer, but healing the wounds of the past is. Together, you use the Cores and the Agent to stabilize the Chronos Sphere. The timeline settles into a beautiful, intricate tapestry. Thorne is reunited with his daughter in a corrected timeline where the accident never happened. You have become a Master of Time, a guardian of the tapestry, free to traverse the moments of existence as its protector.',
            options: { 'Start Over': 'core.start' }
        },
        true_ending: {
            text: 'You use the Temporal Cores to stabilize the Sphere and escape the white room. You return to your own time, leaving the Chronos Sphere behind. The timeline is safe, but the weight of your journey remains. You have escaped, but at what cost?',
            options: { 'Start Over': 'core.start' }
        },
        paradox_ending: {
            text: 'The world shatters. Your meddling has created a paradox that reality cannot sustain. You are lost in the void between moments, a silent witness to the end of everything.',
            options: { 'Start Over': 'core.start' }
        },
        antagonist_wins_ending: {
            text: 'Dr. Thorne has succeeded. He has rewritten the timeline to his own design. Your existence fades as the world you knew is replaced by his creation. You are a ghost in a world that no longer remembers you.',
            options: { 'Start Over': 'core.start' }
        }
    },
    dino: {
        intro: {
            text: 'The air is thick with humidity and the smell of ancient growth. Towering ferns and colossal flowers surround you. A deep roar echoes in the distance. You see a murky swamp, a field of tall grass, and a path leading to some ruins.',
            options: {
                'Go to Swamp': 'dino.swamp',
                'Enter Tall Grass': 'dino.tall_grass',
                'Investigate Ruins': 'dino.ancient_ruins',
                'Return to Sphere': 'core.sphere'
            }
        },
        swamp: {
            text: 'The swamp is a graveyard of giants. A massive skeleton rests in a pool of murky water. In its eye socket, a Pulsating Crystal glows. Vines hang from the trees, and a strange tree nearby oozes thick, amber sap.',
            options: {
                'Use Vines to Swing': 'dino.swing_to_skeleton',
                'Collect Prehistoric Sap': 'dino.collect_sap',
                'Back to Intro': 'dino.intro'
            }
        },
        collect_sap: {
            text: 'You carefully collect the glowing amber sap. It is warm and chemically potent.',
            onEnter: () => {
                if (!window.state.inventory.includes('Prehistoric Sap')) {
                    window.state.inventory.push('Prehistoric Sap');
                }
            },
            options: { 'Back to Swamp': 'dino.swamp' }
        },
        swing_to_skeleton: {
            text: 'You swing across the water and land on the skull. You pry the Pulsating Crystal from the bone. This will be vital for stabilization.',
            onEnter: () => {
                if (!window.state.inventory.includes('Pulsating Crystal')) {
                    window.state.inventory.push('Pulsating Crystal');
                }
                if (!window.state.inventory.includes('Temporal Core (Dino)')) {
                    window.state.inventory.push('Temporal Core (Dino)');
                }
            },
            options: { 'Back to Intro': 'dino.intro' }
        },
        tall_grass: {
            text: 'The grass is taller than you. Something is stalking you. You must move quietly. (Noise Level: 0/3)',
            options: {
                'Move Forward': 'dino.tall_grass_move',
                'Listen': () => {
                    window.state.lastResponse = "You hear rustling to the left.";
                    return 'dino.tall_grass';
                },
                'Back to Intro': 'dino.intro'
            }
        },
        tall_grass_move: {
            text: 'You push through the grass. Each step is a risk.',
            onEnter: () => {
                window.state.noiseLevel++;
                if (window.state.noiseLevel >= 3) {
                    navigateToState('dino.tall_grass_fail');
                }
            },
            options: {
                'Go Left': 'dino.tall_grass_safe',
                'Go Right': 'dino.tall_grass_find_locket',
                'Go Forward': 'dino.tall_grass_move'
            }
        },
        tall_grass_safe: {
            text: 'You find a temporary clearing. The predator seems to have lost your scent for now.',
            onEnter: () => { window.state.noiseLevel = Math.max(0, window.state.noiseLevel - 1); },
            options: { 'Move Forward': 'dino.tall_grass_move' }
        },
        tall_grass_find_locket: {
            text: 'In a small patch of sunlight, you find a silver locket. It contains a photo of a young girl. The name "Elara" is engraved on the back.',
            onEnter: () => {
                if (!window.state.inventory.includes("Elara's Locket")) {
                    window.state.inventory.push("Elara's Locket");
                }
                if (!window.state.journal.includes('Found a locket belonging to Elara.')) {
                    window.state.journal.push('Found a locket belonging to Elara.');
                }
            },
            options: { 'Leave Grass': 'dino.intro' }
        },
        tall_grass_fail: {
            text: 'A Utahraptor lunges from the grass. You didn\'t stand a chance.',
            options: { 'Restart': 'core.start' }
        },
        ancient_ruins: {
            text: 'The ruins are carved with star maps. A riddle is etched on an altar: "I speak without a mouth and hear without ears. What am I?"',
            puzzle: {
                answer: 'an echo',
                successResponse: 'The altar slides open, revealing a cache of Temporal Dust.',
                nextState: 'dino.ruins_success'
            }
        },
        ruins_success: {
            text: 'You have gathered Temporal Dust.',
            onEnter: () => {
                if (!window.state.inventory.includes('temporal dust')) {
                    window.state.inventory.push('temporal dust');
                }
            },
            options: { 'Back to Intro': 'dino.intro' }
        }
    },
    past: {
        intro: {
            text: 'You stand in a bustling medieval marketplace. Cobblestones click under heavy boots. You see a blacksmith, an alchemist shop, and a tavern. A path leads up the hill to a monastery.',
            options: {
                'Visit Blacksmith': 'past.blacksmith',
                'Visit Alchemist': 'past.alchemist_shop',
                'Visit Tavern': 'past.tavern',
                'Go to Monastery': 'past.monastery_blocked',
                'Return to Sphere': 'core.sphere'
            }
        },
        monastery_blocked: {
            text: 'The path to the monastery is guarded. "Only those with business or the wisdom of the Golden Ratio may pass," the guard says.',
            puzzle: {
                answer: '161',
                successResponse: '"The first three digits... you are a scholar indeed. Pass."',
                nextState: 'past.monastery'
            }
        },
        monastery: {
            text: 'The monastery is peaceful. In a hidden study, you find a journal. It belongs to Dr. Aris Thorne. It mentions a "daughter" lost to time.',
            onEnter: () => {
                if (!window.state.journal.includes('Dr. Thorne had a daughter named Elara.')) {
                    window.state.journal.push('Dr. Thorne had a daughter named Elara.');
                }
                if (!window.state.inventory.includes('Temporal Core (Past)')) {
                    window.state.inventory.push('Temporal Core (Past)');
                }
            },
            options: { 'Back to Intro': 'past.intro' }
        },
        alchemist_shop: {
            text: 'The alchemist is a wizened man. "I can brew a Stabilizing Agent, but I need Prehistoric Sap and a catalyst. My password? It is the Latin word for Gold."',
            options: {
                'Say "AURUM"': 'past.alchemist_secret',
                'Ask about Agent': 'past.alchemist_craft',
                'Back to Intro': 'past.intro'
            }
        },
        alchemist_secret: {
            text: 'The alchemist nods. "A friend of the order. Take this Temporal Catalyst."',
            onEnter: () => {
                if (!window.state.inventory.includes('Temporal Catalyst')) {
                    window.state.inventory.push('Temporal Catalyst');
                }
            },
            options: { 'Back': 'past.alchemist_shop' }
        },
        alchemist_craft: {
            text: 'He prepares the brew.',
            onEnter: () => {
                if (window.state.inventory.includes('Prehistoric Sap') && window.state.inventory.includes('Temporal Catalyst')) {
                    window.state.inventory = window.state.inventory.filter(i => i !== 'Prehistoric Sap' && i !== 'Temporal Catalyst');
                    window.state.inventory.push('Stabilizing Agent');
                    window.state.lastResponse = "You obtained the Stabilizing Agent!";
                } else {
                    window.state.lastResponse = "You are missing components.";
                }
            },
            options: { 'Back': 'past.alchemist_shop' }
        },
        tavern: {
            text: 'The tavern is full of rumors. You overhear knights talking about "AURUM". A mysterious stranger sits in the corner.',
            options: {
                'Talk to Stranger': 'past.stranger_dialogue',
                'Eavesdrop': () => {
                    window.state.journal.push('The alchemist\'s password is "AURUM".');
                    window.state.lastResponse = "You learned the secret word.";
                    return 'past.tavern';
                },
                'Back to Intro': 'past.intro'
            }
        },
        stranger_dialogue: {
            text: 'The stranger is Dr. Thorne. He looks desperate. "You have no idea what you are interfering with," he growls.',
            options: {
                'Show Locket': () => {
                    if (window.state.inventory.includes("Elara's Locket")) {
                        window.state.lastResponse = "His eyes widen. 'Where did you get that?'";
                        window.state.journal.push('Thorne is looking for his daughter, Elara.');
                        return 'past.stranger_softens';
                    }
                    return 'past.stranger_hostile';
                },
                'Leave': 'past.tavern'
            }
        },
        stranger_softens: {
            text: '"Keep it safe," he whispers. "Perhaps we can find another way."',
            options: { 'Leave': 'past.tavern' }
        },
        stranger_hostile: {
            text: '"Get away from me, meddler!"',
            options: { 'Leave': 'past.tavern' }
        },
        blacksmith: {
            text: 'The blacksmith found a "strange metal object". It looks like an Ancient CPU.',
            options: {
                'Buy CPU': 'past.buy_cpu',
                'Back to Intro': 'past.intro'
            }
        },
        buy_cpu: {
            text: 'You buy the Ancient CPU.',
            onEnter: () => {
                if (!window.state.inventory.includes('Ancient CPU')) {
                    window.state.inventory.push('Ancient CPU');
                }
            },
            options: { 'Back': 'past.intro' }
        }
    },
    future: {
        intro: {
            text: 'The city is a neon maze. Drones swarm overhead. You see a Tech Lab, a Cyber Market, and the towering AI headquarters.',
            options: {
                'Visit Tech Lab': 'future.tech_lab',
                'Visit Market': 'future.market',
                'Approach AI Tower': 'future.ai_tower',
                'Return to Sphere': 'core.sphere'
            }
        },
        tech_lab: {
            text: 'The lab contains a Temporal Fabricator. It requires an Ancient CPU to function.',
            options: {
                'Use Fabricator': 'future.fabricate_stabilizer',
                'Back to Intro': 'future.intro'
            }
        },
        fabricate_stabilizer: {
            text: 'The machine hums...',
            onEnter: () => {
                if (window.state.inventory.includes('Ancient CPU')) {
                    window.state.inventory = window.state.inventory.filter(i => i !== 'Ancient CPU');
                    window.state.inventory.push('Temporal Stabilizer');
                    window.state.lastResponse = "Temporal Stabilizer fabricated!";
                } else {
                    window.state.lastResponse = "You need an Ancient CPU.";
                }
            },
            options: { 'Back': 'future.tech_lab' }
        },
        market: {
            text: 'A shady dealer sells Stealth Decoys.',
            options: {
                'Buy Decoy': () => {
                    window.state.inventory.push('Stealth Decoy');
                    window.state.lastResponse = "You bought a decoy.";
                    return 'future.market';
                },
                'Back to Intro': 'future.intro'
            }
        },
        ai_tower: {
            text: 'The AI Tower security is formidable. To hack it, you must solve a sequence of logic puzzles.',
            options: {
                'Begin Hack': 'future.hack_1',
                'Back to Intro': 'future.intro'
            }
        },
        hack_1: {
            text: 'Hacking... Step 1: "Smallest prime greater than 11."',
            puzzle: {
                answer: '13',
                successResponse: 'Node 1 bypassed.',
                nextState: 'future.hack_2'
            }
        },
        hack_2: {
            text: 'Hacking... Step 2: "Next in sequence: 1, 1, 2, 3, 5, ..."',
            puzzle: {
                answer: '8',
                successResponse: 'Node 2 bypassed.',
                nextState: 'future.hack_3'
            }
        },
        hack_3: {
            text: 'Hacking... Step 3: "6 squared."',
            puzzle: {
                answer: '36',
                successResponse: 'Node 3 bypassed.',
                nextState: 'future.hack_final'
            }
        },
        hack_final: {
            text: 'Hacking... FINAL CODE REQUIRED. Clue: "Seven-Nine-Three".',
            puzzle: {
                answer: '793',
                successResponse: 'SYSTEM COMPROMISED. Core ejected.',
                nextState: 'future.ai_success'
            }
        },
        ai_success: {
            text: 'You secured the Temporal Core (Future). The logs here reveal that Dr. Thorne is the lead scientist and his "daughter" Elara was lost in the initial experiment.',
            onEnter: () => {
                if (!window.state.inventory.includes('Temporal Core (Future)')) {
                    window.state.inventory.push('Temporal Core (Future)');
                }
                if (!window.state.journal.includes('Thorne is the lead scientist. Daughter Elara was lost in an experiment.')) {
                    window.state.journal.push('Thorne is the lead scientist. Daughter Elara was lost in an experiment.');
                }
            },
            options: { 'Back to Intro': 'future.intro' }
        },
        antagonist_encounter: {
            text: 'Dr. Thorne stands before you in the gleaming city center. "I can\'t let you destroy her last chance," he says, activating his temporal gauntlet.',
            options: {
                'Reason with him': () => {
                    const hasLocket = window.state.inventory.includes("Elara's Locket");
                    const hasAgent = window.state.inventory.includes("Stabilizing Agent");
                    const knowsMotive = window.state.journal.some(j => j.includes('daughter'));

                    if (hasLocket && hasAgent && knowsMotive) return 'core.master_of_time_ending';
                    return 'core.antagonist_wins_ending';
                },
                'Fight him': 'core.paradox_ending'
            }
        }
    }
};
