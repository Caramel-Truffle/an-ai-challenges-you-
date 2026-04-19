const gameData = {
    core: {
        start: {
            text: 'THE CHRONOS SPHERE PROJECT. ACCESS RESTRICTED. INITIALIZING...',
            options: {
                'inspect pedestal': 'core.initialization'
            }
        },
        initialization: {
            text: 'A numeric keypad flickers on the pedestal. A faint hint is scratched into the metal: "The first four digits of the circle\'s constant."',
            puzzle: {
                answer: '3141',
                successResponse: 'Calibration successful. Temporal resonance detected.',
                nextState: 'core.sphere_calibrated'
            }
        },
        sphere_calibrated: {
            text: 'The Chronos Sphere pulses with a steady blue light. A voice echoes: "Welcome, Traveler. To escape this loop, you must stabilize three divergent eras. Beware the lead scientist, Dr. Aris Thorne. He seeks to rewrite history to save what he lost. He will not let you interfere."',
            options: {
                'touch sphere': 'core.sphere'
            }
        },
        sphere: {
            text: 'The vortex swirls within the sphere. Choose your destination period: (Dino / Past / Future)',
            options: {
                'dino': 'dino.intro',
                'past': 'past.intro',
                'future': 'future.intro'
            }
        },
        vortex: {
            text: 'You are suspended in the temporal rift. Reality is unstable. You must "sync" with the target era to safely arrive. Each jump increases the paradox score.',
            // Logic handled globally in script.js
            options: {}
        },
        rift_1: {
            text: 'The timeline bleeds. Prehistoric ferns tower over holographic neon billboards. A T-Rex roars at a security drone. You must stabilize the rift using a pure substance.',
            options: {
                'use prehistoric sap': () => {
                    if (state.inventory.includes('Prehistoric Sap')) {
                        state.inventory = state.inventory.filter(i => i !== 'Prehistoric Sap');
                        return 'core.rift_2';
                    }
                    return 'core.rift_fail';
                }
            }
        },
        rift_2: {
            text: 'The market of the past is merging with the tech labs of the future. Knights are clashing with robots. You need a temporal stabilizer.',
            options: {
                'use temporal dust': () => {
                    if (state.inventory.includes('temporal dust')) {
                        state.inventory = state.inventory.filter(i => i !== 'temporal dust');
                        return 'core.rift_3';
                    }
                    return 'core.rift_fail';
                }
            }
        },
        rift_3: {
            text: 'Reality is flickering into static. Dr. Aris Thorne stands before the sphere, his hands trembling. "I can save her," he whispers. "I just need one more jump."',
            options: {
                'reason with him': () => {
                    if (state.inventory.includes('locket')) return 'core.redemption_ending';
                    return 'core.antagonist_wins_ending';
                },
                'activate cores': 'core.true_ending'
            }
        },
        rift_fail: {
            text: 'You lack the necessary components to stabilize the rift. The paradox consumes you.',
            options: { 'restart': 'core.start' }
        },
        true_ending: {
            text: 'You activate the cores. The temporal energy surges, sealing the rifts and locking the timeline. Dr. Thorne is pulled back into his own time. You are free, but the cost was high. The timeline is safe.',
            options: { 'play again': 'core.start' }
        },
        redemption_ending: {
            text: 'You show Thorne the locket. He collapses, tears streaming down his face. "Elara..." he whispers. He realizes that rewriting time won\'t bring her back, it only destroys what is left. He helps you stabilize the sphere and accepts his grief. The timeline settles into a peaceful calm.',
            options: { 'play again': 'core.start' }
        },
        paradox_ending: {
            text: 'The Paradox Score has reached critical levels. Reality collapses into a singularity. You cease to exist.',
            options: { 'restart': 'core.start' }
        },
        antagonist_wins_ending: {
            text: 'Thorne pushes you aside and activates the sphere. The world dissolves as he rewrites the past. You are erased from history.',
            options: { 'restart': 'core.start' }
        }
    },
    dino: {
        intro: {
            text: 'A humid jungle of gargantuan ferns. The air vibrates with distant roars. You see a "swamp" to the east and "tall grass" to the north. A "blocked cave" sits to the west.',
            options: {
                'swamp': 'dino.swamp',
                'tall grass': 'dino.tall_grass',
                'blocked cave': 'dino.blocked_cave',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is ten feet high. You can\'t see a thing. Every step you take makes "noise". You should probably "listen" frequently.',
            options: {
                'move forward': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            }
        },
        tall_grass_move: {
            text: 'You creep forward. The rustling continues.',
            options: {
                'move forward': 'dino.tall_grass_move',
                'left': 'dino.tall_grass_move',
                'right': 'dino.find_locket',
                'leave': 'dino.intro'
            },
            onEnter: () => {
                state.noiseLevel++;
                if (state.noiseLevel > 3) navigateToState('dino.tall_grass_fail');
            }
        },
        find_locket: {
            text: 'You find a small, silver locket snagged on a fern. It contains a picture of a young girl named Elara. You record this in your journal.',
            options: { 'take locket': 'dino.locket_acquired', 'leave': 'dino.intro' }
        },
        locket_acquired: {
            text: 'You pocket the locket. It feels strangely heavy.',
            options: { 'leave': 'dino.intro' },
            onEnter: () => {
                if (!state.inventory.includes('locket')) state.inventory.push('locket');
                if (!state.journal.includes('Found a locket belonging to Elara, Thorne\'s daughter.')) {
                    state.journal.push('Found a locket belonging to Elara, Thorne\'s daughter.');
                }
            }
        },
        tall_grass_fail: {
            text: 'A Utahraptor bursts from the grass, attracted by your noise. There is no escape.',
            options: { 'restart': 'core.start' }
        },
        swamp: {
            text: 'A murky mire. A strange "weeping tree" oozes a thick, glowing sap.',
            options: {
                'collect sap': 'dino.sap_acquired',
                'leave': 'dino.intro'
            }
        },
        sap_acquired: {
            text: 'The Prehistoric Sap is incredibly sticky and glows with a faint bioluminescence. This could be useful for stabilization.',
            options: { 'leave': 'dino.intro' },
            onEnter: () => {
                if (!state.inventory.includes('Prehistoric Sap')) state.inventory.push('Prehistoric Sap');
            }
        },
        blocked_cave: {
            text: 'Rocks block the entrance. You find the Temporal Core (Dino) tucked into a crevice, but you\'ll need an "explosive" to fully explore inside.',
            options: {
                'take core': 'dino.core_acquired',
                'leave': 'dino.intro'
            }
        },
        core_acquired: {
            text: 'You have the Temporal Core (Dino). One down, two to go.',
            options: { 'leave': 'dino.intro' },
            onEnter: () => {
                if (!state.inventory.includes('Temporal Core (Dino)')) state.inventory.push('Temporal Core (Dino)');
            }
        }
    },
    past: {
        intro: {
            text: 'A medieval marketplace. You hear rumors of a "monastery" on the hill. The "alchemist" shop is nearby, and the "tavern" is bustling.',
            options: {
                'monastery': 'past.monastery_check',
                'alchemist': 'past.alchemist',
                'tavern': 'past.tavern',
                'return to sphere': 'core.sphere'
            }
        },
        monastery_check: {
            text: 'The monks only admit those who have shown interest in their lore.',
            onEnter: () => {
                const clues = state.journal.filter(j => j.toLowerCase().includes('thorne') || j.toLowerCase().includes('motive')).length;
                if (clues >= 1) navigateToState('past.monastery');
                else state.lastResponse = "You need more clues about Thorne to enter.";
            },
            options: { 'back': 'past.intro' }
        },
        monastery: {
            text: 'The monastery is quiet. A locked study at the back has a keypad. A note says: "The Golden Ratio\'s first three digits."',
            puzzle: {
                answer: '161',
                successResponse: 'The door clicks open.',
                nextState: 'past.hidden_chamber'
            },
            options: { 'leave': 'past.intro' }
        },
        hidden_chamber: {
            text: 'Inside Thorne\'s study, you find his private journals. He lost his daughter Elara in a temporal experiment gone wrong. He blames himself. You take the Temporal Core (Past).',
            options: { 'leave': 'past.intro' },
            onEnter: () => {
                if (!state.inventory.includes('Temporal Core (Past)')) state.inventory.push('Temporal Core (Past)');
                if (!state.journal.includes('Dr. Thorne\'s motive: save his daughter Elara.')) {
                    state.journal.push('Dr. Thorne\'s motive: save his daughter Elara.');
                }
            }
        },
        alchemist: {
            text: 'The alchemist offers "temporal dust" in exchange for a password.',
            puzzle: {
                answer: 'aurum',
                successResponse: 'He nods and hands you the dust.',
                nextState: 'past.dust_acquired'
            },
            options: { 'leave': 'past.intro' }
        },
        dust_acquired: {
            text: 'You have the Temporal Dust.',
            options: { 'leave': 'past.intro' },
            onEnter: () => {
                if (!state.inventory.includes('temporal dust')) state.inventory.push('temporal dust');
            }
        },
        tavern: {
            text: 'You overhear a knight bragging about a secret password he heard at the monastery: "Aurum".',
            options: { 'leave': 'past.intro' },
            onEnter: () => {
                if (!state.journal.includes('Password for alchemist: Aurum')) state.journal.push('Password for alchemist: Aurum');
            }
        }
    },
    future: {
        intro: {
            text: 'A cybernetic metropolis. The "AI Tower" looms over the "market". You should be careful; drones increase your "suspicion".',
            options: {
                'ai tower': 'future.ai_tower',
                'market': 'future.market',
                'return to sphere': 'core.sphere'
            }
        },
        ai_tower: {
            text: 'To access the core, you must bypass the security AI. First lock: "The square of 6."',
            puzzle: {
                answer: '36',
                successResponse: 'Access granted to level 2.',
                nextState: 'future.ai_tower_2'
            },
            options: { 'leave': 'future.intro' }
        },
        ai_tower_2: {
            text: 'Second lock: "The next prime after 11."',
            puzzle: {
                answer: '13',
                successResponse: 'Core access unlocked.',
                nextState: 'future.core_room'
            }
        },
        core_room: {
            text: 'The Temporal Core (Future) is floating here. You also find a log: "Thorne is planning to use the rift to rewrite the day of the accident."',
            options: { 'take core': 'future.core_acquired', 'leave': 'future.intro' }
        },
        core_acquired: {
            text: 'You have the final Temporal Core.',
            options: { 'leave': 'future.intro' },
            onEnter: () => {
                if (!state.inventory.includes('Temporal Core (Future)')) state.inventory.push('Temporal Core (Future)');
            }
        },
        market: {
            text: 'A vendor sells "stealth decoys".',
            options: { 'buy decoy': 'future.decoy_acquired', 'leave': 'future.intro' }
        },
        decoy_acquired: {
            text: 'You have a stealth decoy.',
            options: { 'leave': 'future.intro' },
            onEnter: () => {
                if (!state.inventory.includes('Stealth Decoy')) state.inventory.push('Stealth Decoy');
            }
        }
    }
};
