const gameData = {
    core: {
        start: {
            text: 'The room is silent, save for the hum of the Chronos Sphere. To initialize the temporal link, you must enter the calibration code (the first four digits of Pi).',
            puzzle: {
                answer: '3141',
                successResponse: 'Calibration successful. The Sphere pulses with life.',
                nextState: 'core.sphere'
            }
        },
        sphere: {
            text: 'The Sphere glows with three distinct colors: Emerald (Prehistoric), Amber (Medieval), and Cobalt (Future). Where will you jump? (dino/past/future). Or perhaps you have all the cores to "activate cores"?',
            options: {
                'dino': 'dino.intro',
                'past': 'past.intro',
                'future': 'future.intro'
            }
        },
        vortex: {
            text: 'You are caught in the temporal vortex! The transition between eras is unstable. You must "sync" your frequency to the destination to safely emerge.',
            options: {
                'sync': 'core.vortex' // Handled in script.js
            }
        },
        rift_1: {
            text: 'The timeline is fracturing! Dr. Thorne stands before the Sphere, his hands trembling. "You don\'t understand! I can save her!" he screams as the prehistoric jungle bleeds into a neon city.',
            options: { 'approach': 'core.rift_2' }
        },
        rift_2: {
            text: 'The ground beneath you shifts from damp moss to cold chrome. "The accident... it was my fault! I have to fix it!" Thorne yells. You see a vision of a young girl, Elara, reaching out.',
            options: { 'confront': 'core.confrontation' }
        },
        confrontation: {
            text: 'Thorne is desperate. He is about to sacrifice the entire timeline to save Elara. You have the cores, but do you have the heart to stop him or help him?',
            options: {
                'reason with him': () => {
                    const hasLocket = window.state.inventory.includes("Elara's Locket");
                    const knowsMotive = window.state.journal.some(j => j.toLowerCase().includes('daughter'));
                    return (hasLocket && knowsMotive) ? 'core.redemption_ending' : 'core.antagonist_wins_ending';
                },
                'stop him by force': 'core.true_ending',
                'help him save elara': 'core.sacrifice_ending'
            }
        },
        redemption_ending: {
            text: 'You show Thorne the silver locket. He freezes, tears streaming down his face. "Elara..." he whispers. You convince him that rewriting time won\'t bring her back, but honoring her memory can save the future. Together, you stabilize the Sphere. The timeline heals, and Thorne finds peace as a guardian of time. You have achieved the Master of Time ending.',
            options: { 'play again': 'core.start' }
        },
        true_ending: {
            text: 'You use the cores to forcibly stabilize the timeline, pushing Thorne back into the void. You escape, but at a great cost. The timeline is safe, but Thorne is lost forever.',
            options: { 'play again': 'core.start' }
        },
        sacrifice_ending: {
            text: 'You give Thorne the cores. He saves Elara, but at the cost of your own existence. You fade into the void, a silent hero of a new timeline.',
            options: { 'play again': 'core.start' }
        },
        paradox_ending: {
            text: 'Reality shatters. Your actions have caused a terminal paradox.',
            options: { 'restart': 'core.start' }
        }
    },
    dino: {
        intro: {
            text: 'Humidity clings to your skin. You are in a prehistoric jungle. To your left, a field of "tall grass". To your right, a "murky swamp". In the distance, "ancient ruins".',
            options: {
                'tall grass': 'dino.tall_grass',
                'swamp': 'dino.swamp',
                'ancient ruins': 'dino.ancient_ruins',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is ten feet high. Every movement counts. You must reach the center without alerting predators.',
            options: {
                'move carefully': 'dino.tall_grass_move',
                'search ground': 'dino.find_locket',
                'leave': 'dino.intro'
            }
        },
        tall_grass_move: {
            text: 'You push through the stalks.',
            onEnter: () => {
                window.state.noiseLevel++;
                if (window.state.noiseLevel > 3) {
                    window.state.gameState = 'dino.tall_grass_fail';
                }
            },
            options: {
                'move carefully': 'dino.tall_grass_move',
                'search ground': 'dino.find_locket',
                'leave': 'dino.intro'
            }
        },
        find_locket: {
            text: 'Buried in the mud is a silver locket with the name "Elara" engraved on it. You tuck it away.',
            onEnter: () => {
                if (!window.state.inventory.includes("Elara's Locket")) {
                    window.state.inventory.push("Elara's Locket");
                    window.state.journal.push('Found a locket belonging to someone named Elara.');
                }
            },
            options: { 'leave': 'dino.intro' }
        },
        tall_grass_fail: {
            text: 'A pack of raptors hears your rustling. It\'s over.',
            options: { 'restart': 'core.start' }
        },
        swamp: {
            text: 'A massive skeleton lies half-submerged. You see a core-like energy in its ribs. To reach it, you need to "swing" across.',
            options: {
                'swing': 'dino.swamp_success',
                'leave': 'dino.intro'
            }
        },
        swamp_success: {
            text: 'You grab the Temporal Core (Dino) and swing back to safety.',
            onEnter: () => {
                if (!window.state.inventory.includes('Temporal Core (Dino)')) {
                    window.state.inventory.push('Temporal Core (Dino)');
                }
            },
            options: { 'leave': 'dino.intro' }
        },
        ancient_ruins: {
            text: 'The ruins contain a star map. It looks like a sequence of coordinates: 7-9-3.',
            onEnter: () => {
                window.state.journal.push('Ruins coordinates: 7-9-3.');
            },
            options: { 'leave': 'dino.intro' }
        }
    },
    past: {
        intro: {
            text: 'The smell of woodsmoke and ale. You are in a medieval village. There is a "tavern", an "alchemist shop", and a "monastery".',
            options: {
                'tavern': 'past.tavern',
                'alchemist shop': 'past.alchemist_shop',
                'monastery': 'past.monastery_blocked',
                'return to sphere': 'core.sphere'
            }
        },
        tavern: {
            text: 'The tavern is rowdy. You can "talk to innkeeper" or "eavesdrop".',
            options: {
                'talk to innkeeper': 'past.innkeeper_info',
                'eavesdrop': 'past.eavesdrop',
                'leave': 'past.intro'
            }
        },
        innkeeper_info: {
            text: '"The monastery? Locked tight. They say the abbot uses a code based on the Golden Ratio (1.618). Only the first three digits, though."',
            onEnter: () => {
                window.state.journal.push('Monastery code clue: 1.618 (first 3 digits).');
            },
            options: { 'leave': 'past.tavern' }
        },
        eavesdrop: {
            text: 'You hear two monks whispering about a "Hidden Chamber" where a scientist once studied.',
            onEnter: () => {
                window.state.journal.push('There is a hidden chamber in the monastery.');
            },
            options: { 'leave': 'past.tavern' }
        },
        monastery_blocked: {
            text: 'The monastery gate is locked with a numeric dial (3 digits).',
            puzzle: {
                answer: '161',
                successResponse: 'The lock clicks open.',
                nextState: 'past.monastery_courtyard'
            },
            options: { 'leave': 'past.intro' }
        },
        monastery_courtyard: {
            text: 'Inside the courtyard, you see a statue of a saint holding a Temporal Core (Past).',
            onEnter: () => {
                if (!window.state.inventory.includes('Temporal Core (Past)')) {
                    window.state.inventory.push('Temporal Core (Past)');
                }
            },
            options: {
                'look for clues': 'past.hidden_chamber',
                'leave': 'past.intro'
            }
        },
        hidden_chamber: {
            text: 'You find a dusty journal. "My daughter Elara is my everything. I will save her." Signed, Aris Thorne.',
            onEnter: () => {
                window.state.journal.push('Aris Thorne is trying to save his daughter.');
            },
            options: { 'leave': 'past.intro' }
        },
        alchemist_shop: {
            text: 'The alchemist offers a "Stabilizing Agent" in exchange for "temporal dust".',
            options: {
                'trade': () => {
                    if (window.state.inventory.includes('temporal dust')) {
                        window.state.inventory = window.state.inventory.filter(i => i !== 'temporal dust');
                        window.state.inventory.push('Stabilizing Agent');
                        return 'past.alchemist_success';
                    }
                    return 'past.alchemist_fail';
                },
                'leave': 'past.intro'
            }
        },
        alchemist_success: { text: 'You got the Stabilizing Agent!', options: { 'leave': 'past.intro' } },
        alchemist_fail: { text: 'You have no dust.', options: { 'leave': 'past.intro' } }
    },
    future: {
        intro: {
            text: 'Neon lights and drones. You are in a futuristic city. You see the "AI Tower" and a "cyber-market".',
            options: {
                'ai tower': 'future.ai_tower',
                'cyber-market': 'future.cyber_market',
                'return to sphere': 'core.sphere'
            }
        },
        cyber_market: {
            text: 'A merchant sells "temporal dust".',
            options: {
                'buy dust': () => {
                    window.state.inventory.push('temporal dust');
                    return 'future.cyber_market';
                },
                'leave': 'future.intro'
            }
        },
        ai_tower: {
            text: 'The AI Tower requires a sequence of security overrides.',
            options: {
                'start hack': 'future.hack_1',
                'leave': 'future.intro'
            }
        },
        hack_1: {
            text: 'Node 1: Smallest prime greater than 11?',
            puzzle: {
                answer: '13',
                successResponse: 'Node 1 bypassed.',
                nextState: 'future.hack_2'
            }
        },
        hack_2: {
            text: 'Node 2: Next Fibonacci? 1, 1, 2, 3, 5...',
            puzzle: {
                answer: '8',
                successResponse: 'Node 2 bypassed.',
                nextState: 'future.hack_3'
            }
        },
        hack_3: {
            text: 'Node 3: Square of 6?',
            puzzle: {
                answer: '36',
                successResponse: 'Node 3 bypassed.',
                nextState: 'future.hack_final'
            }
        },
        hack_final: {
            text: 'Final Node: Enter the coordinates from the ruins.',
            puzzle: {
                answer: '793',
                successResponse: 'Systems compromised. Core unlocked.',
                nextState: 'future.core_room'
            }
        },
        core_room: {
            text: 'You have found the Temporal Core (Future).',
            onEnter: () => {
                if (!window.state.inventory.includes('Temporal Core (Future)')) {
                    window.state.inventory.push('Temporal Core (Future)');
                }
            },
            options: { 'leave': 'future.intro' }
        },
        antagonist_encounter: {
            text: 'Dr. Thorne has found you! "Enough games!" he yells as he pulls you into a temporal rift.',
            options: { 'restart': 'core.start' }
        }
    }
};
